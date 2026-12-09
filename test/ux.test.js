import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { personalContent } from '../src/personal-content.js';

const env = { CONTACT_FROM_EMAIL: 'sender@example.test' };
const get = (path) => worker.fetch(new Request(`https://example.test${path}`), env);
const page = async (path) => (await get(path)).text();

test('the floating button jumps to the contact form while LINE has no link', async () => {
    const th = await page('/?lang=th');
    const en = await page('/?lang=en');
    assert.match(th, /class="p-chat-fab" href="#contact">ส่งข้อความ</);
    assert.match(en, /class="p-chat-fab" href="#contact">Send a message</);
    assert.doesNotMatch(th, />ทักแชท</);
    assert.doesNotMatch(en, />Chat with me</);
});

test('the main nav is labelled as the main menu, not "About"', async () => {
    assert.match(await page('/?lang=th'), /<nav class="p-nav" aria-label="เมนูหลัก">/);
    assert.match(await page('/?lang=en'), /<nav class="p-nav" aria-label="Main menu">/);
});

test('only the active language link carries aria-current', async () => {
    const en = await page('/?lang=en');
    assert.match(en, /<a href="\/\?lang=en"[^>]*aria-current="true"[^>]*>EN</);
    assert.doesNotMatch(en, /<a href="\/\?lang=th"[^>]*aria-current/);
});

test('the theme toggle starts with aria-pressed and the script keeps it in sync', async () => {
    assert.match(await page('/'), /id="theme-toggle"[^>]*aria-pressed="false"/);
    const js = await (await import('node:fs/promises')).readFile(new URL('../assets/js/theme.js', import.meta.url), 'utf8');
    assert.match(js, /aria-pressed/);
});

test('Open Graph tags use absolute URLs from the request origin', async () => {
    const en = await page('/?lang=en');
    assert.match(en, /<meta property="og:title" content="Cheeptana Yenlad · IT Infrastructure &amp; Support">/);
    assert.match(en, /<meta property="og:description" content="[^"]+">/);
    assert.match(en, /<meta property="og:url" content="https:\/\/example\.test\/\?lang=en">/);
    assert.match(en, /<meta property="og:image" content="https:\/\/example\.test\/img\/profile-600\.jpg">/);
    assert.match(en, /<meta property="og:locale" content="en_US">/);
    assert.match(en, /<meta name="twitter:card" content="summary">/);
    assert.match(await page('/'), /<meta property="og:url" content="https:\/\/example\.test\/">/);
});

test('the floating contact button is driven by a deferred script', async () => {
    const html = await page('/');
    assert.match(html, /<script src="\/js\/fab\.js" defer><\/script>/);
    assert.match(html, /class="p-chat-fab"/);
});

test('personal content no longer carries the unused blog nav key', () => {
    for (const lang of ['th', 'en']) {
        assert.equal('nav_blog' in personalContent[lang].ui, false, lang);
    }
});
