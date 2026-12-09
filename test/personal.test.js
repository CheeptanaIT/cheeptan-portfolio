import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import { personalContent } from '../src/personal-content.js';
import { renderPersonal } from '../src/render-personal.js';

const noD1 = { CONTACT_FROM_EMAIL: 'sender@example.test' };
const get = (path, env = noD1) => worker.fetch(new Request(`https://example.test${path}`), env);

test('home is the personal page with its sections in order', async () => {
    for (const path of ['/', '/?lang=en']) {
        const html = await (await get(path)).text();
        const order = [
            'class="p-header"',
            'class="p-hero"',
            'id="how"',
            'id="notes"',
            'id="care"',
            'id="made"',
            'id="about"',
            'id="contact"',
        ].map((marker) => html.indexOf(marker));

        for (const [i, pos] of order.entries()) {
            assert.ok(pos > -1, `${path}: missing section marker #${i}`);
            if (i > 0) assert.ok(pos > order[i - 1], `${path}: section #${i} is out of order`);
        }
    }
});

test('header has the light/dark toggle and the theme script loads before the body', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<button[^>]+id="theme-toggle"/);
    assert.ok(html.indexOf('/js/theme.js') < html.indexOf('<body>'));
});

test('hero shows the profile photo', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<source type="image\/webp" srcset="\/img\/profile-400\.webp 400w, \/img\/profile-600\.webp 600w"/);
    assert.match(html, /srcset="\/img\/profile-400\.jpg 400w, \/img\/profile-600\.jpg 600w"/);
    assert.match(html, /<img src="\/img\/profile-600\.jpg"[^>]*alt="[^"]+" width="600" height="750"/);
});

const heroOf = (html) => html.slice(html.indexOf('class="p-hero"'), html.indexOf('id="how"'));

test('hero tells who he is, without freelance badge, role or chips', async () => {
    const html = await (await get('/')).text();
    const hero = heroOf(html);
    assert.match(hero.replace(/<[^>]+>/g, ''), /ทำงานเป็น IT ดูแล server เครื่องคอม และเครื่องพิมพ์/);
    assert.match(hero, /<mark>server<\/mark>/);
    assert.match(hero, /class="p-btn" href="#contact"/);
    assert.doesNotMatch(html, /p-status|p-role|p-chips|เปิดรับงานฟรีแลนซ์/);
});

test('hero has the stats row and labelled icon links', async () => {
    const hero = heroOf(await (await get('/')).text());
    const stats = hero.slice(hero.indexOf('class="p-stats"'));
    assert.equal((stats.slice(0, stats.indexOf('</dl>')).match(/<dt>/g) || []).length, 3);
    for (const label of ['GitHub', 'LinkedIn', 'Email']) {
        assert.match(hero, new RegExp(`class="p-icon" href="[^"]+"[^>]*aria-label="${label}"`));
    }
});

test('the typed role keeps its full text for screen readers', async () => {
    const hero = heroOf(await (await get('/')).text());
    assert.match(hero, /<span class="sr-only">IT · Support<\/span>/);
    assert.match(hero, /aria-hidden="true" data-typed="IT · Support">IT · Support</);
});

test('motion script is deferred and the timeline carries year pills', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<script src="\/js\/motion\.js" defer><\/script>/);
    assert.equal((html.match(/class="p-year"/g) || []).length, 2);
    const how = html.slice(html.indexOf('id="how"'), html.indexOf('id="notes"'));
    assert.equal((how.match(/class="p-num"/g) || []).length, 3);
});

test('side work is mentioned only in the contact section', async () => {
    const html = await (await get('/')).text();
    const contactAt = html.indexOf('id="contact"');
    assert.ok(html.indexOf('Excel') > contactAt);
    assert.ok(html.indexOf('นอกเวลางาน') > contactAt);
});

test('the page never mentions company plans for the meeting room or ERP', async () => {
    for (const path of ['/', '/?lang=en']) {
        assert.doesNotMatch(await (await get(path)).text(), /\bERP\b|ห้องประชุม|meeting room/i);
    }
});

test('the ITAM repo is named but not linked while it is private', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /it-asset-management/);
    assert.doesNotMatch(html, /href="[^"]*it-asset-management/);
});

test('the Windows 11 story is on the page in both languages', async () => {
    for (const path of ['/', '/?lang=en']) {
        assert.match(await (await get(path)).text(), /25H2/);
    }
});

test('a working day is told in four parts, and the team size is honest', async () => {
    const html = await (await get('/')).text();
    const care = html.slice(html.indexOf('id="care"'), html.indexOf('id="made"'));
    assert.equal((care.match(/<h3>/g) || []).length, 4);
    assert.match(care, /ทีม IT 4 คน/);
});

test('notes section and its menu link stay hidden while there are no notes', () => {
    const saved = personalContent.th.notes;
    personalContent.th.notes = [];
    try {
        const html = renderPersonal('th');
        assert.doesNotMatch(html, /id="notes"/);
        assert.doesNotMatch(html, /href="#notes"/);
    } finally {
        personalContent.th.notes = saved;
    }
});

test('channels without a link are not shown in the footer', async () => {
    const html = await (await get('/')).text();
    assert.doesNotMatch(html, /Fastwork/);
    assert.match(html, /href="https:\/\/github\.com\/CheeptanaIT"/);
    assert.match(html, /href="https:\/\/www\.linkedin\.com\/in\/cheeptana-yenlad-53944931b"/);
    assert.match(html, /href="mailto:Cheeptana\.boy@gmail\.com"/);
});

test('English version is served with ?lang=en', async () => {
    const html = await (await get('/?lang=en')).text();
    assert.match(html, /<html lang="en">/);
    assert.match(html, /How I work/);
});

test('personal page has no blog link (blog removed in the one-page version)', async () => {
    assert.doesNotMatch(await (await get('/')).text(), /href="\/blog/);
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

test('the Thai font is preloaded from the site itself, not Google', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /<link rel="preload" href="\/fonts\/plex-thai-thai-400\.woff2"/);
    assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
});

test('the stylesheet for the personal page is linked', async () => {
    const html = await (await get('/')).text();
    assert.match(html, /href="\/css\/personal\.css"/);
});
