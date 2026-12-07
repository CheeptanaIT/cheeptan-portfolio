import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

// env ที่ไม่มี D1 binding (สถานะตอนเปิดใช้งานครั้งแรก)
const noD1 = { CONTACT_FROM_EMAIL: 'sender@example.test' };

const get = (path, env, init = {}) => worker.fetch(new Request(`https://example.test${path}`, init), env);

test('without D1 the home page works and has no blog links', async () => {
    const res = await get('/', noD1);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /Cheeptan Yenlad/);
    assert.doesNotMatch(html, /href="\/blog/);
});

test('without D1 the portfolio page works and has no blog links', async () => {
    const res = await get('/portfolio?lang=en', noD1);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.doesNotMatch(html, /href="\/blog/);
});

test('without D1 /blog and /blog/<slug> return 404', async () => {
    assert.equal((await get('/blog', noD1)).status, 404);
    assert.equal((await get('/blog/any-post', noD1)).status, 404);
});

test('without D1 /admin is not found, so the admin panel is invisible', async () => {
    assert.equal((await get('/admin', noD1)).status, 404);
    assert.equal((await get('/admin/login', noD1)).status, 404);
    assert.equal((await get('/admin/posts/new', noD1)).status, 404);
});

test('without D1 old blog URLs redirect to the home page instead of a 404', async () => {
    for (const from of ['/blog.php', '/blog-post.php?slug=old-post']) {
        const res = await get(from, noD1, { redirect: 'manual' });
        assert.equal(res.status, 301, from);
        assert.equal(new URL(res.headers.get('location'), 'https://example.test').pathname, '/', from);
    }
});

test('the contact endpoint still answers without D1', async () => {
    const res = await get('/contact-handler.php', noD1);
    assert.equal(res.status, 405);
});

test('with the D1 binding present the blog links come back', async () => {
    const fakeDb = { prepare: () => ({ bind: () => ({ all: async () => ({ results: [] }), first: async () => null }) }) };
    const html = await (await get('/', { ...noD1, DB: fakeDb })).text();
    assert.match(html, /href="\/blog"/);
});
