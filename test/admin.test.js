import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/worker.js';

const MIGRATION = new URL('../migrations/0001_blog_posts.sql', import.meta.url);
const PASSWORD = 'correct horse battery';
const SECRET = 'test-session-secret';

/** ห่อ node:sqlite ให้มี API แบบ D1 (prepare().bind().all()/first()/run()) */
function makeD1(db) {
    return {
        prepare(sql) {
            const stmt = db.prepare(sql);
            return {
                bind(...params) {
                    return {
                        all: async () => ({ results: stmt.all(...params) }),
                        first: async () => stmt.get(...params) ?? null,
                        run: async () => {
                            const r = stmt.run(...params);
                            return { success: true, meta: { last_row_id: Number(r.lastInsertRowid), changes: r.changes } };
                        },
                    };
                },
            };
        },
    };
}

let db;
let env;

beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(readFileSync(MIGRATION, 'utf8'));
    env = { DB: makeD1(db), ADMIN_PASSWORD: PASSWORD, SESSION_SECRET: SECRET };
});

const call = (path, init = {}) => worker.fetch(new Request(`https://example.test${path}`, init), env);

function cookieValue(res, name) {
    const found = res.headers.getSetCookie().find((c) => c.startsWith(`${name}=`));
    return found ? found.split(';')[0] : null;
}

/** เข้าสู่ระบบจริงผ่าน GET /admin/login + POST /admin/login */
async function login() {
    const page = await call('/admin/login');
    const csrfCookie = cookieValue(page, 'admin_csrf');
    const token = csrfCookie.split('=')[1];
    const res = await call('/admin/login', {
        method: 'POST',
        headers: { Cookie: csrfCookie },
        body: formBody({ password: PASSWORD, csrf_token: token }),
    });
    assert.equal(res.status, 303);
    return { csrfCookie, token, session: cookieValue(res, 'admin_session') };
}

function formBody(fields) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    return form;
}

/** POST แบบมี session และ csrf cookie ครบ */
function authedPost(auth, path, fields) {
    return call(path, {
        method: 'POST',
        headers: { Cookie: `${auth.session}; ${auth.csrfCookie}` },
        body: formBody({ csrf_token: auth.token, ...fields }),
    });
}

function validPost(overrides = {}) {
    return {
        slug: 'first-post',
        title_th: 'บทความแรก',
        title_en: 'First post',
        excerpt_th: 'สรุป',
        excerpt_en: 'Summary',
        content_th: 'เนื้อหา',
        content_en: 'Body',
        status: 'published',
        published_at: '2025-06-01T09:00',
        ...overrides,
    };
}

test('admin pages redirect to login without a session', async () => {
    const res = await call('/admin', { redirect: 'manual' });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/admin/login');
});

test('login page sets a CSRF cookie and embeds the same token', async () => {
    const res = await call('/admin/login');
    const csrf = cookieValue(res, 'admin_csrf');
    assert.match(csrf, /^admin_csrf=[A-Za-z0-9_-]{43}$/);
    const token = csrf.split('=')[1];
    assert.match(await res.text(), new RegExp(`name="csrf_token" value="${token}"`));
});

test('wrong password is rejected with 401', async () => {
    const page = await call('/admin/login');
    const csrfCookie = cookieValue(page, 'admin_csrf');
    const res = await call('/admin/login', {
        method: 'POST',
        headers: { Cookie: csrfCookie },
        body: formBody({ password: 'nope', csrf_token: csrfCookie.split('=')[1] }),
    });
    assert.equal(res.status, 401);
    assert.match(await res.text(), /Incorrect password\./);
    assert.equal(cookieValue(res, 'admin_session'), null);
});

test('login with a missing or wrong CSRF token is rejected with 403', async () => {
    const page = await call('/admin/login');
    const csrfCookie = cookieValue(page, 'admin_csrf');
    const res = await call('/admin/login', {
        method: 'POST',
        headers: { Cookie: csrfCookie },
        body: formBody({ password: PASSWORD, csrf_token: 'forged' }),
    });
    assert.equal(res.status, 403);
    assert.equal(cookieValue(res, 'admin_session'), null);
});

test('successful login sets a hardened session cookie', async () => {
    const page = await call('/admin/login');
    const csrfCookie = cookieValue(page, 'admin_csrf');
    const res = await call('/admin/login', {
        method: 'POST',
        headers: { Cookie: csrfCookie },
        body: formBody({ password: PASSWORD, csrf_token: csrfCookie.split('=')[1] }),
    });
    const raw = res.headers.getSetCookie().find((c) => c.startsWith('admin_session='));
    assert.equal(res.status, 303);
    assert.match(raw, /Path=\/admin/);
    assert.match(raw, /HttpOnly/);
    assert.match(raw, /Secure/);
    assert.match(raw, /SameSite=Strict/);
});

test('missing SESSION_SECRET gives a clear 500 instead of crashing', async () => {
    const page = await call('/admin/login');
    const csrfCookie = cookieValue(page, 'admin_csrf');
    env = { ...env, SESSION_SECRET: undefined };
    const res = await call('/admin/login', {
        method: 'POST',
        headers: { Cookie: csrfCookie },
        body: formBody({ password: PASSWORD, csrf_token: csrfCookie.split('=')[1] }),
    });
    assert.equal(res.status, 500);
    assert.match(await res.text(), /SESSION_SECRET missing/);
});

test('a forged session cookie does not grant access', async () => {
    const res = await call('/admin', {
        redirect: 'manual',
        headers: { Cookie: `admin_session=${Math.floor(Date.now() / 1000) + 3600}.forged` },
    });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/admin/login');
});

test('an expired session cookie with a valid signature is rejected', async () => {
    const exp = Math.floor(Date.now() / 1000) - 10;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = Buffer.from(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`session:${exp}`))).toString('base64url');
    const res = await call('/admin', { redirect: 'manual', headers: { Cookie: `admin_session=${exp}.${sig}` } });
    assert.equal(res.status, 303);
});

test('list shows drafts too, with escaped titles', async () => {
    db.prepare("INSERT INTO blog_posts (slug,title_th,title_en,excerpt_th,excerpt_en,content_th,content_en,status) VALUES ('d','<b>ร่าง</b>','x','x','x','x','x','draft')").run();
    const auth = await login();
    const res = await call('/admin', { headers: { Cookie: `${auth.session}; ${auth.csrfCookie}` } });
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /admin-badge draft/);
    assert.match(html, /&lt;b&gt;ร่าง&lt;\/b&gt;/);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
});

test('creating a published post without a date stamps the current time', async () => {
    const auth = await login();
    const res = await authedPost(auth, '/admin/posts/new', validPost({ published_at: '' }));
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/admin?saved=1');
    const row = db.prepare("SELECT status, published_at FROM blog_posts WHERE slug = 'first-post'").get();
    assert.equal(row.status, 'published');
    assert.match(row.published_at, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
});

test('creating a post with a chosen date stores it as local time', async () => {
    const auth = await login();
    await authedPost(auth, '/admin/posts/new', validPost());
    const row = db.prepare("SELECT published_at FROM blog_posts WHERE slug = 'first-post'").get();
    assert.equal(row.published_at, '2025-06-01 09:00:00');
});

test('duplicate slug is rejected with the friendly message', async () => {
    const auth = await login();
    await authedPost(auth, '/admin/posts/new', validPost());
    const res = await authedPost(auth, '/admin/posts/new', validPost());
    assert.equal(res.status, 422);
    assert.match(await res.text(), /That slug is already in use/);
});

test('invalid slug and missing fields are rejected', async () => {
    const auth = await login();
    const bad = await authedPost(auth, '/admin/posts/new', validPost({ slug: 'Not Valid!' }));
    assert.equal(bad.status, 422);
    assert.match(await bad.text(), /lowercase letters, numbers, and hyphens/);

    const missing = await authedPost(auth, '/admin/posts/new', validPost({ content_en: '' }));
    assert.match(await missing.text(), /Please fill in all fields\./);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM blog_posts').get().n, 0);
});

test('editing a post updates it and bumps updated_at', async () => {
    const auth = await login();
    await authedPost(auth, '/admin/posts/new', validPost());
    const id = db.prepare("SELECT id FROM blog_posts WHERE slug = 'first-post'").get().id;

    const form = await call(`/admin/posts/${id}/edit`, { headers: { Cookie: `${auth.session}; ${auth.csrfCookie}` } });
    assert.match(await form.text(), /value="บทความแรก"/);

    const res = await authedPost(auth, `/admin/posts/${id}/edit`, validPost({ title_en: 'Renamed', status: 'draft' }));
    assert.equal(res.status, 303);
    const row = db.prepare('SELECT title_en, status FROM blog_posts WHERE id = ?').get(id);
    assert.equal(row.title_en, 'Renamed');
    assert.equal(row.status, 'draft');
});

test('editing a missing post redirects back to the list', async () => {
    const auth = await login();
    const res = await call('/admin/posts/999/edit', {
        redirect: 'manual',
        headers: { Cookie: `${auth.session}; ${auth.csrfCookie}` },
    });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/admin');
});

test('delete needs a valid CSRF token', async () => {
    const auth = await login();
    await authedPost(auth, '/admin/posts/new', validPost());
    const id = db.prepare("SELECT id FROM blog_posts WHERE slug = 'first-post'").get().id;

    const forged = await call(`/admin/posts/${id}/delete`, {
        method: 'POST',
        headers: { Cookie: `${auth.session}; ${auth.csrfCookie}` },
        body: formBody({ csrf_token: 'forged' }),
    });
    assert.equal(forged.status, 303);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM blog_posts').get().n, 1);

    const res = await authedPost(auth, `/admin/posts/${id}/delete`, {});
    assert.equal(res.headers.get('location'), '/admin?deleted=1');
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM blog_posts').get().n, 0);
});

test('logout needs a valid CSRF token and clears the session', async () => {
    const auth = await login();
    const forged = await call('/admin/logout', {
        method: 'POST',
        redirect: 'manual',
        headers: { Cookie: `${auth.session}; ${auth.csrfCookie}` },
        body: formBody({ csrf_token: 'forged' }),
    });
    assert.equal(forged.headers.get('location'), '/admin');

    const res = await authedPost(auth, '/admin/logout', {});
    assert.equal(res.headers.get('location'), '/admin/login');
    assert.match(res.headers.getSetCookie().find((c) => c.startsWith('admin_session=')), /Max-Age=0/);
});

test('robots.txt disallows the admin area', async () => {
    const res = await call('/robots.txt');
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'User-agent: *\nDisallow: /admin/\n');
});
