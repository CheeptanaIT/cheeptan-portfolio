import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const noD1 = { CONTACT_FROM_EMAIL: 'sender@example.test' };
const get = (path, env = noD1) => worker.fetch(new Request(`https://example.test${path}`), env);

test('home is the personal page with its sections in order', async () => {
    const html = await (await get('/')).text();
    const order = [
        'class="p-header"',
        'class="p-hero"',
        'id="about"',
        'id="works"',
        'id="contact"',
    ].map((marker) => html.indexOf(marker));

    for (const [i, pos] of order.entries()) {
        assert.ok(pos > -1, `missing section marker #${i}`);
        if (i > 0) assert.ok(pos > order[i - 1], `section #${i} is out of order`);
    }
});

test('header has the light/dark toggle and the theme script loads before the body', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<button[^>]+id="theme-toggle"/);
    assert.ok(html.indexOf('/js/theme.js') < html.indexOf('<body>'));
});

test('hero shows the profile photo and a chat button', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<source type="image\/webp" srcset="\/img\/profile-400\.webp 400w, \/img\/profile-600\.webp 600w"/);
    assert.match(html, /srcset="\/img\/profile-400\.jpg 400w, \/img\/profile-600\.jpg 600w"/);
    assert.match(html, /<img src="\/img\/profile-600\.jpg"[^>]*alt="[^"]+" width="600" height="750"/);
    assert.match(html, /class="p-btn p-btn-primary"[^>]*>ทักแชท</);
});

test('chat button falls back to email while LINE has no link yet', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /href="mailto:Cheeptana\.boy@gmail\.com"[^>]*>ทักแชท</);
});

test('channels without a link are not shown in the footer', async () => {
    const html = await (await get('/')).text();
    assert.doesNotMatch(html, /Fastwork/);
    assert.match(html, /href="https:\/\/github\.com\/cheeptana"/);
    assert.match(html, /href="https:\/\/www\.linkedin\.com\/in\/cheeptana-yenlad-53944931b"/);
});

test('English version is served with ?lang=en', async () => {
    const html = await (await get('/?lang=en')).text();
    assert.match(html, /<html lang="en">/);
    assert.match(html, /Selected work/);
});

test('personal page has no blog link without D1 and shows it with D1', async () => {
    assert.doesNotMatch(await (await get('/')).text(), /href="\/blog"/);
    const fakeDb = { prepare: () => ({ bind: () => ({ all: async () => ({ results: [] }), first: async () => null }) }) };
    assert.match(await (await get('/', { ...noD1, DB: fakeDb })).text(), /href="\/blog"/);
});

test('hero shows the availability status and the three focus chips', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /class="p-status"[^>]*><span[^>]*><\/span>เปิดรับงานฟรีแลนซ์</);
    assert.match(html, /<ul class="p-chips">[\s\S]*Virtualization &amp; Systems[\s\S]*Network &amp; Security[\s\S]*Backup &amp; Recovery/);
});

test('bento layout: hero tiles and works use the grid classes', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /class="p-wrap p-bento"/);
    assert.equal((html.match(/class="p-tile p-hoverable p-work span-2"/g) || []).length, 4);
});

test('notes section and its menu link stay hidden while there are no notes', async () => {
    for (const path of ['/', '/?lang=en']) {
        const html = await (await get(path)).text();
        assert.doesNotMatch(html, /id="notes"/);
        assert.doesNotMatch(html, /href="#notes"/);
    }
});

test('the page never claims the Specialist title', async () => {
    for (const path of ['/', '/?lang=en']) {
        assert.doesNotMatch(await (await get(path)).text(), /Specialist/);
    }
});

test('the page declares an inline favicon so the browser does not request /favicon.ico', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<link rel="icon" href="data:image\/svg\+xml,/);
});

test('the floating chat button is rendered for mobile', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<a class="p-chat-fab" href="mailto:Cheeptana\.boy@gmail\.com"[^>]*>ทักแชท<\/a>/);
});

test('the Thai font is preloaded from the site itself, not Google', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<link rel="preload" href="\/fonts\/plex-thai-thai-400\.woff2"/);
    assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
});

test('the stylesheet for the personal page is linked', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /href="\/css\/personal\.css"/);
});
