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
            'id="me"',
            'id="how"',
            'id="notes"',
            'id="work"',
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

const between = (html, from, to) => html.slice(html.indexOf(from), html.indexOf(to));
const heroOf = (html) => between(html, 'class="p-hero"', 'id="me"');
const text = (html) => html.replace(/<[^>]+>/g, '');

test('English hero has the same headline and description shape', async () => {
    const html = await (await get('/?lang=en')).text();
    const hero = text(heroOf(html));
    const head = hero.indexOf('Technical problem solving by tracing root causes');
    const desc = hero.indexOf('I look after servers, computers, printers and networks');
    assert.ok(head > -1, 'English headline');
    assert.ok(desc > head, 'English description follows the headline');
    assert.match(heroOf(html), /<mark>Technical problem solving<\/mark>/);
});

test('hero headline says what he does, then the description', async () => {
    const html = await (await get('/')).text();
    const hero = text(heroOf(html));
    const head = hero.indexOf('การแก้ปัญหาทางเทคนิค ตรวจหาต้นตอพร้อมวางแผนแนวทางป้องกัน');
    const desc = hero.indexOf('ดูแล server คอมพิวเตอร์');
    assert.ok(head > -1, 'headline');
    assert.ok(desc > head, 'description follows the headline');
    assert.match(heroOf(html), /<mark>การแก้ปัญหาทางเทคนิค<\/mark>/);
    assert.match(heroOf(html), /class="p-btn" href="#contact"/);
    assert.doesNotMatch(html, /p-status|p-role|p-chips|เปิดรับงานฟรีแลนซ์/);
});

test('hero has a longer intro and one line of short facts', async () => {
    for (const [path, facts] of [
        ['/', ['2 โปรเจกต์ที่เขียนเอง', 'ทักษะ 6 ด้าน', 'ป.ตรี IT 2564–2568']],
        ['/?lang=en', ['2 projects I built myself', '6 skill areas', '2021–2025']],
    ]) {
        const hero = heroOf(await (await get(path)).text());
        assert.match(hero, /class="p-now"/, path);
        const line = hero.slice(hero.indexOf('class="p-facts"'), hero.indexOf('</p>', hero.indexOf('class="p-facts"')));
        for (const f of facts) assert.ok(line.includes(f), `${path}: ${f}`);
        assert.doesNotMatch(hero, /class="p-stats"/, path);
    }
});

test('hero has labelled icon links but no work stats', async () => {
    const hero = heroOf(await (await get('/')).text());
    assert.doesNotMatch(hero, /p-stats/);
    for (const label of ['GitHub', 'LinkedIn', 'Email']) {
        assert.match(hero, new RegExp(`class="p-icon" href="[^"]+"[^>]*aria-label="${label}"`));
    }
});

test('the about-me section tells his story and what he is like outside work', async () => {
    for (const [path, words] of [
        ['/', ['ปวช.', 'ตอนที่หาสาเหตุเจอ', 'ขี้เกียจ', 'ติดบ้าน']],
        ['/?lang=en', ['vocational school', 'find the cause', 'laziness', 'homebody']],
    ]) {
        const me = between(await (await get(path)).text(), 'id="me"', 'id="how"');
        for (const w of words) assert.match(me, new RegExp(w, 'i'), `${path}: ${w}`);
        const likes = me.slice(me.indexOf('class="p-likes"'));
        assert.equal((likes.slice(0, likes.indexOf('</ul>')).match(/<li>/g) || []).length, 4, path);
    }
});

test('the menu links to about, how I work, work and contact', async () => {
    const nav = between(await (await get('/')).text(), 'class="p-links"', '</ul>');
    assert.deepEqual([...nav.matchAll(/href="(#[a-z]+)"/g)].map((m) => m[1]), ['#me', '#how', '#work', '#contact']);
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
    assert.equal((how.match(/class="p-lead"/g) || []).length, 2, 'two method paragraphs, each with a lead');
    assert.equal((how.match(/<li/g) || []).length, 0, 'no numbered cards');
});

test('side work shows only as a status badge in the hero, not as a list', async () => {
    for (const [path, badge] of [['/', 'เปิดรับงานเสริม'], ['/?lang=en', 'Open for side jobs']]) {
        const html = await (await get(path)).text();
        const hero = between(html, 'class="p-hero"', 'id="me"');
        assert.match(hero, new RegExp(`<a class="p-badge" href="#contact">.*${badge}</a>`), path);
        assert.doesNotMatch(html, /class="p-side"/, path);
        assert.doesNotMatch(html, /แก้ปัญหาเครื่องและระบบแบบรีโมท|งานแก้ปัญหาด่วนนอกเวลางาน|Urgent fixes/, path);
    }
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

test('work tells what he can do in prose, then the two projects he built himself', async () => {
    for (const path of ['/', '/?lang=en']) {
        const work = between(await (await get(path)).text(), 'id="work"', 'id="about"');
        assert.equal((work.match(/class="p-tile span-2"/g) || []).length, 2, `${path}: the 2 projects only`);
        assert.equal((work.match(/class="p-lead"/g) || []).length, 6, `${path}: six keyword-led paragraphs`);
        assert.doesNotMatch(work, /class="p-stats"/, path);
        assert.match(work, /CMMS/);
        assert.match(work, /ITAM/);
    }
});

test('the page does not name the employer, its size, or internal security tools', async () => {
    for (const path of ['/', '/?lang=en']) {
        const html = await (await get(path)).text();
        assert.doesNotMatch(html, /บี\.ซี\.เอฟ|แกรนด์วู้ด|B\.C\.F|Grandwood/, path);
        assert.doesNotMatch(html, /ทีม IT 4 คน|people in the IT team|~200|ราว 200|about 200|users I look after/, path);
        assert.doesNotMatch(html, /MDVR|CCTV|สแกนนิ้ว|fingerprint|VMware|Fortinet|Active Directory|\bGPO\b/i, path);
        assert.doesNotMatch(html, /องค์กร|บริษัท|company|organi[sz]ation|employer/i, path);
    }
});

test('the journey runs oldest first, from college to the current job', async () => {
    for (const [path, steps] of [
        ['/', ['วิทยาลัยเทคโนโลยีราชดำเนิน', 'เทคโนโลยีสารสนเทศ', 'เจ้าหน้าที่ IT']],
        ['/?lang=en', ['Ratchadamnoen', 'Information Technology', 'IT Officer']],
    ]) {
        const about = between(await (await get(path)).text(), 'id="about"', 'id="contact"');
        const at = steps.map((s) => about.indexOf(s));
        assert.ok(at.every((p, i) => p > -1 && (i === 0 || p > at[i - 1])), `${path}: ${at}`);
    }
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

test('the contact section has a form that sends to the mail handler', async () => {
    for (const [path, lang] of [['/', 'th'], ['/?lang=en', 'en']]) {
        const html = await (await get(path)).text();
        const contact = html.slice(html.indexOf('id="contact"'));
        assert.match(contact, /<form class="[^"]*\bp-form"[^>]*action="\/contact-handler\.php" method="post"/, path);
        for (const field of ['name', 'email', 'message']) {
            assert.match(contact, new RegExp(`<label[^>]*for="cf-${field}"`), `${path}: label ${field}`);
            assert.match(contact, new RegExp(`id="cf-${field}" name="${field}"[^>]*required`), `${path}: ${field}`);
        }
        assert.match(contact, new RegExp(`<input type="hidden" name="lang" value="${lang}">`));
        assert.match(contact, /name="website"[^>]*tabindex="-1"[^>]*autocomplete="off"/, 'honeypot');
        assert.match(contact, /role="status" aria-live="polite"/);
        assert.match(html, /<script src="\/js\/contact-form\.js" defer><\/script>/);
    }
});

test('contact channels are icons, not big cards', async () => {
    const html = await (await get('/')).text();
    const contact = html.slice(html.indexOf('id="contact"'));
    assert.doesNotMatch(html, /class="p-channels"/);
    for (const label of ['GitHub', 'LinkedIn', 'Email']) {
        assert.match(contact, new RegExp(`class="p-icon" href="[^"]+"[^>]*aria-label="${label}"`));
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
