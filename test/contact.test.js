import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const env = { BREVO_API_KEY: 'test-key', CONTACT_FROM_EMAIL: 'sender@example.test' };
let calls;
let brevoStatus;
let brevoThrows;
const originalFetch = globalThis.fetch;

beforeEach(() => {
    calls = [];
    brevoStatus = 201;
    brevoThrows = false;
    globalThis.fetch = async (url, init) => {
        calls.push({ url, init });
        if (brevoThrows) throw new Error('network down');
        return new Response('{}', { status: brevoStatus });
    };
});

afterEach(() => {
    globalThis.fetch = originalFetch;
});

function submit(fields, method = 'POST', headers = {}) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    return worker.fetch(
        new Request('https://example.test/contact-handler.php', { method, body: form, headers }),
        env
    );
}

const valid = { lang: 'th', name: 'สมชาย', email: 'someone@example.com', message: 'สวัสดี' };

test('GET is rejected with a JSON 405', async () => {
    const res = await worker.fetch(new Request('https://example.test/contact-handler.php'), env);
    assert.equal(res.status, 405);
    assert.equal((await res.json()).success, false);
    assert.equal(calls.length, 0);
});

test('missing fields returns the Thai message and sends nothing', async () => {
    const res = await submit({ ...valid, message: '' });
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.message, 'กรุณากรอกข้อมูลให้ครบทุกช่อง');
    assert.equal(calls.length, 0);
});

test('missing fields returns the English message when lang=en', async () => {
    const res = await submit({ ...valid, lang: 'en', name: '' });
    assert.equal((await res.json()).message, 'Please fill in all fields');
});

test('name over 100 characters is rejected', async () => {
    const res = await submit({ ...valid, name: 'a'.repeat(101) });
    assert.equal((await res.json()).message, 'ข้อมูลที่กรอกยาวเกินไป');
    assert.equal(calls.length, 0);
});

test('invalid email is rejected', async () => {
    const res = await submit({ ...valid, email: 'not-an-email' });
    assert.equal((await res.json()).message, 'รูปแบบอีเมลไม่ถูกต้อง');
    assert.equal(calls.length, 0);
});

test('newlines in name are stripped to prevent header injection', async () => {
    await submit({ ...valid, name: 'Eve\r\nBcc: x@example.com' });
    const payload = JSON.parse(calls[0].init.body);
    assert.equal(payload.replyTo.name, 'EveBcc: x@example.com');
    assert.equal(payload.subject, '[Contact Form] New message from EveBcc: x@example.com');
    assert.ok(!payload.subject.includes('\n'));
});

test('valid submission is sent through Brevo with the right fields', async () => {
    const res = await submit(valid);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, { success: true, message: 'ส่งข้อความเรียบร้อยแล้ว ขอบคุณที่ติดต่อมา' });

    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://api.brevo.com/v3/smtp/email');
    assert.equal(calls[0].init.method, 'POST');
    assert.equal(calls[0].init.headers['api-key'], 'test-key');

    const payload = JSON.parse(calls[0].init.body);
    assert.deepEqual(payload.sender, { email: 'sender@example.test', name: 'Cheeptana Yenlad' });
    assert.deepEqual(payload.to, [{ email: 'Cheeptana.boy@gmail.com' }]);
    assert.deepEqual(payload.replyTo, { email: 'someone@example.com', name: 'สมชาย' });
    assert.match(payload.textContent, /Email: someone@example.com/);
    assert.match(payload.textContent, /สวัสดี/);
});

test('Brevo rejection returns 500 with the send_failed message', async () => {
    brevoStatus = 400;
    const res = await submit(valid);
    assert.equal(res.status, 500);
    assert.equal((await res.json()).message, 'ไม่สามารถส่งข้อความได้ในขณะนี้ กรุณาลองใหม่ภายหลัง');
});

test('network failure returns 500 instead of throwing', async () => {
    brevoThrows = true;
    const res = await submit({ ...valid, lang: 'en' });
    assert.equal(res.status, 500);
    assert.equal((await res.json()).message, 'Unable to send your message right now. Please try again later');
});

test('a filled honeypot looks like success to the bot but sends nothing', async () => {
    const res = await submit({ ...valid, website: 'http://spam.example' });
    assert.equal((await res.json()).success, true);
    assert.equal(calls.length, 0);
});

test('posts from another site are refused', async () => {
    const res = await submit(valid, 'POST', { Origin: 'https://evil.example' });
    assert.equal(res.status, 403);
    assert.equal(calls.length, 0);
});

test('posts from the page itself are accepted', async () => {
    const res = await submit(valid, 'POST', { Origin: 'https://example.test' });
    assert.equal((await res.json()).success, true);
    assert.equal(calls.length, 1);
});
