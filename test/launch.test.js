import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

// env ตอนเปิดใช้งาน: ไม่มี binding อื่นนอกจากค่าที่ไม่ใช่ความลับ
const env = { CONTACT_FROM_EMAIL: 'sender@example.test' };

const get = (path, init = {}) => worker.fetch(new Request(`https://example.test${path}`, init), env);

test('the home page works and has no blog links', async () => {
    const res = await get('/');
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /Cheeptana Yenlad/);
    assert.doesNotMatch(html, /href="\/blog/);
});

test('/blog and /blog/<slug> return 404', async () => {
    assert.equal((await get('/blog')).status, 404);
    assert.equal((await get('/blog/any-post')).status, 404);
});

test('/admin is not found', async () => {
    assert.equal((await get('/admin')).status, 404);
    assert.equal((await get('/admin/login')).status, 404);
});

test('old PHP URLs are not served here (they stay on my-profile)', async () => {
    for (const from of ['/blog.php', '/blog-post.php?slug=old-post', '/index.php']) {
        assert.equal((await get(from)).status, 404, from);
    }
});

test('the contact endpoint still answers', async () => {
    const res = await get('/contact-handler.php');
    assert.equal(res.status, 405);
});

test('robots.txt allows crawling and does not reference the removed admin', async () => {
    const res = await get('/robots.txt');
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'User-agent: *\nAllow: /\n');
});
