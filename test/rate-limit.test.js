import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { makeD1, openMigratedDb } from './helpers.js';
import { LOCK_SECONDS, MAX_FAILURES, WINDOW_SECONDS } from '../src/admin/rate-limit.js';

const PASSWORD = 'correct horse battery';
const WRONG = 'wrong-password';

let db;
let env;

beforeEach(() => {
    db = openMigratedDb();
    env = { DB: makeD1(db), ADMIN_PASSWORD: PASSWORD, SESSION_SECRET: 'test-session-secret' };
});

function formBody(fields) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    return form;
}

function cookieValue(res, name) {
    const found = res.headers.getSetCookie().find((c) => c.startsWith(`${name}=`));
    return found ? found.split(';')[0] : null;
}

/** ส่ง login หนึ่งครั้งจาก IP ที่กำหนด (ดึง CSRF ใหม่ทุกครั้ง) */
async function attempt(password, ip = '203.0.113.10', extraHeaders = {}) {
    const page = await worker.fetch(new Request('https://example.test/admin/login', {
        headers: { 'CF-Connecting-IP': ip, ...extraHeaders },
    }), env);
    const csrfCookie = cookieValue(page, 'admin_csrf');
    return worker.fetch(new Request('https://example.test/admin/login', {
        method: 'POST',
        headers: { Cookie: csrfCookie, 'CF-Connecting-IP': ip, ...extraHeaders },
        body: formBody({ password, csrf_token: csrfCookie.split('=')[1] }),
    }), env);
}

function row(ip = '203.0.113.10') {
    return db.prepare('SELECT * FROM login_attempts WHERE ip = ?').get(ip);
}

test('the limit is MAX_FAILURES wrong passwords, then the account is locked', async () => {
    for (let i = 0; i < MAX_FAILURES; i++) {
        assert.equal((await attempt(WRONG)).status, i === MAX_FAILURES - 1 ? 429 : 401, `attempt ${i + 1}`);
    }
    const res = await attempt(PASSWORD);
    assert.equal(res.status, 429);
    assert.equal(cookieValue(res, 'admin_session'), null);
});

test('the locked response has Retry-After and a clear message', async () => {
    for (let i = 0; i < MAX_FAILURES; i++) await attempt(WRONG);
    const res = await attempt(WRONG);
    assert.equal(res.status, 429);
    const retryAfter = Number(res.headers.get('Retry-After'));
    assert.ok(retryAfter > LOCK_SECONDS - 5 && retryAfter <= LOCK_SECONDS, `Retry-After was ${retryAfter}`);
    assert.match(await res.text(), /Too many failed attempts\. Try again in 15 minutes\./);
});

test('a locked IP cannot log in even with the correct password', async () => {
    for (let i = 0; i < MAX_FAILURES; i++) await attempt(WRONG);
    assert.equal((await attempt(PASSWORD)).status, 429);
});

test('a successful login before the limit clears the failure counter', async () => {
    for (let i = 0; i < MAX_FAILURES - 1; i++) await attempt(WRONG);
    const ok = await attempt(PASSWORD);
    assert.equal(ok.status, 303);
    assert.equal(row(), undefined, 'counter row should be deleted');

    // หลัง login สำเร็จ ต้องนับใหม่ตั้งแต่ศูนย์
    for (let i = 0; i < MAX_FAILURES - 1; i++) {
        assert.equal((await attempt(WRONG)).status, 401);
    }
});

test('the lock expires and the correct password works again', async () => {
    for (let i = 0; i < MAX_FAILURES; i++) await attempt(WRONG);
    db.prepare('UPDATE login_attempts SET locked_until = ? WHERE ip = ?').run(Math.floor(Date.now() / 1000) - 1, '203.0.113.10');
    assert.equal((await attempt(PASSWORD)).status, 303);
});

test('failures outside the window do not accumulate', async () => {
    for (let i = 0; i < MAX_FAILURES - 1; i++) await attempt(WRONG);
    const old = Math.floor(Date.now() / 1000) - WINDOW_SECONDS - 1;
    db.prepare('UPDATE login_attempts SET window_start = ? WHERE ip = ?').run(old, '203.0.113.10');

    assert.equal((await attempt(WRONG)).status, 401);
    assert.equal(row().failures, 1, 'a new window should start at 1');
});

test('limits are per IP: one locked IP does not lock another', async () => {
    for (let i = 0; i < MAX_FAILURES; i++) await attempt(WRONG, '198.51.100.1');
    assert.equal((await attempt(PASSWORD, '198.51.100.2')).status, 303);
});

test('X-Forwarded-For cannot be used to dodge the limit', async () => {
    for (let i = 0; i < MAX_FAILURES; i++) {
        await attempt(WRONG, '203.0.113.10', { 'X-Forwarded-For': `10.0.0.${i}` });
    }
    const res = await attempt(PASSWORD, '203.0.113.10', { 'X-Forwarded-For': '10.9.9.9' });
    assert.equal(res.status, 429);
});

test('if the limiter cannot read D1 the login page returns 503 and never checks the password', async () => {
    env = {
        ...env,
        DB: {
            prepare(sql) {
                if (sql.includes('login_attempts')) throw new Error('D1 unavailable');
                return makeD1(db).prepare(sql);
            },
        },
    };
    const res = await attempt(PASSWORD);
    assert.equal(res.status, 503);
    assert.equal(cookieValue(res, 'admin_session'), null);
});
