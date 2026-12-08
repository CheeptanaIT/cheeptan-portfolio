import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { esc, nl2br } from '../src/render.js';

const env = {};
const get = (path, init = {}) => worker.fetch(new Request(`https://example.test${path}`, init), env);

test('esc escapes HTML special characters like htmlspecialchars', () => {
    assert.equal(esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#039;&amp;&#039;&lt;/a&gt;');
});

test('nl2br escapes first, then converts newlines', () => {
    assert.equal(nl2br('a<b\nc'), 'a&lt;b<br />\nc');
});

test('home page defaults to Thai', async () => {
    const res = await get('/');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/html/);
    const html = await res.text();
    assert.match(html, /<html lang="th">/);
    assert.match(html, /ชีพธนา เย็นลับ/);
    assert.equal(res.headers.get('set-cookie'), null);
});

test('?lang=en renders English and sets the site_lang cookie', async () => {
    const res = await get('/?lang=en');
    const html = await res.text();
    assert.match(html, /<html lang="en">/);
    assert.match(html, /Selected work/);
    const cookie = res.headers.get('set-cookie');
    assert.match(cookie, /^site_lang=en;/);
    assert.match(cookie, /HttpOnly|Secure/);
});

test('cookie site_lang is honoured when no query string is given', async () => {
    const res = await get('/', { headers: { Cookie: 'other=1; site_lang=en' } });
    assert.match(await res.text(), /<html lang="en">/);
});

test('unknown ?lang value falls back to default and sets no cookie', async () => {
    const res = await get('/?lang=fr');
    assert.match(await res.text(), /<html lang="th">/);
    assert.equal(res.headers.get('set-cookie'), null);
});

test('/portfolio redirects to the works section on the home page', async () => {
    const res = await get('/portfolio/', { redirect: 'manual' });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), 'https://example.test/#works');
});

test('old portfolio.php link keeps ?lang= in the redirect', async () => {
    const res = await get('/portfolio.php?lang=en', { redirect: 'manual' });
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), 'https://example.test/?lang=en#works');
});

test('HEAD returns headers without a body', async () => {
    const res = await get('/', { method: 'HEAD' });
    assert.equal(res.status, 200);
    assert.equal(await res.text(), '');
});

test('non-GET methods are rejected', async () => {
    const res = await get('/', { method: 'POST' });
    assert.equal(res.status, 405);
    assert.equal(res.headers.get('allow'), 'GET, HEAD');
});

test('unknown route returns 404', async () => {
    const res = await get('/nope');
    assert.equal(res.status, 404);
});
