/**
 * หน้า personal page แบบหน้าเดียว (หน้าแรก "/") จัดวางเป็น bento grid
 * ลำดับ: header (มีปุ่มสลับ light/dark) → hero → about & focus → selected works
 *       → notes & log (แสดงเมื่อมีบันทึก) → footer (ช่องทางติดต่อ) + ปุ่มทักแชทลอยบนมือถือ
 */
import { esc } from './render.js';
import { personalContent } from './personal-content.js';

const SUPPORTED = ['th', 'en'];

/** ขนาดที่รูปแสดงจริงในแต่ละความกว้างจอ (ใช้ให้เบราว์เซอร์เลือกไฟล์ที่เล็กพอ) */
const PHOTO_SIZES = '(max-width: 640px) 200px, (max-width: 980px) 280px, 260px';

/** favicon แบบ inline เพื่อไม่ให้เบราว์เซอร์ขอ /favicon.ico แล้วได้ 404 */
const FAVICON =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%232f6f5e'/%3E%3Ctext x='16' y='22' font-size='16' font-family='Arial,sans-serif' font-weight='700' text-anchor='middle' fill='%23ffffff'%3ECY%3C/text%3E%3C/svg%3E";

function renderHead(c, lang) {
    return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <title>${esc(c.site_title)}</title>
    <meta name="description" content="${esc(c.meta_description)}">
    <link rel="icon" href="${FAVICON}">
    <link rel="preload" href="/fonts/plex-thai-${lang === 'th' ? 'thai' : 'latin'}-400.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/personal.css">
    <script src="/js/theme.js"></script>
</head>
<body>`;
}

function renderHeader(c, lang, showBlog) {
    const ui = c.ui;
    const langLink = (code) => `/?lang=${code}`;
    const langClass = (code) => (lang === code ? ' is-active' : '');
    return `
<header class="p-header">
    <nav class="p-nav" aria-label="${esc(ui.nav_about)}">
        <a class="p-brand" href="#top">Cheeptan Yenlad</a>
        <ul class="p-links">
            <li><a href="#about">${esc(ui.nav_about)}</a></li>
            <li><a href="#works">${esc(ui.nav_works)}</a></li>
            ${c.notes.length ? `<li><a href="#notes">${esc(ui.nav_notes)}</a></li>` : ''}
            ${showBlog ? `<li><a href="/blog">${esc(ui.nav_blog)}</a></li>` : ''}
            <li><a href="#contact">${esc(ui.nav_contact)}</a></li>
        </ul>
        <div class="p-tools">
            <div class="p-lang" aria-label="${esc(ui.lang_label)}">
                <a href="${langLink('th')}" class="${langClass('th').trim()}" hreflang="th">TH</a>
                <span aria-hidden="true">/</span>
                <a href="${langLink('en')}" class="${langClass('en').trim()}" hreflang="en">EN</a>
            </div>
            <button type="button" class="p-theme" id="theme-toggle" aria-label="${esc(ui.theme_label)}" title="${esc(ui.theme_label)}"></button>
        </div>
    </nav>
</header>`;
}

/** ช่องทางแชท: ใช้ LINE ก่อน ถ้ายังไม่ได้ใส่ลิงก์จะใช้อีเมลแทน */
function chatChannel(channels) {
    return channels.find((ch) => ch.key === 'line') ?? channels.find((ch) => ch.key === 'email') ?? null;
}

function chatAttrs(chat) {
    return chat.url.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
}

function renderHero(c, chat) {
    const h = c.hero;
    const ui = c.ui;
    return `
<section class="p-hero" id="top">
    <div class="p-wrap p-bento">
        <div class="p-tile p-identity">
            <p class="p-status"><span class="p-dot" aria-hidden="true"></span>${esc(h.status)}</p>
            <p class="p-role">${esc(h.role)}</p>
            <h1>${esc(h.name)}</h1>
            ${h.name_th ? `<p class="p-name-th">${esc(h.name_th)}</p>` : ''}
            <p class="p-bio">${esc(h.bio)}</p>
            <ul class="p-chips">
                ${c.about.focus.map((f) => `<li>${esc(f.title)}</li>`).join('')}
            </ul>
            <p class="p-meta">${esc(h.location)}</p>
            <div class="p-actions">
                ${chat ? `<a class="p-btn p-btn-primary" href="${esc(chat.url)}"${chatAttrs(chat)}>${esc(ui.chat)}</a>` : ''}
                <a class="p-btn" href="#works">${esc(ui.view_works)}</a>
            </div>
        </div>
        <figure class="p-tile p-photo">
            <picture>
                <source type="image/webp" srcset="/img/profile-400.webp 400w, /img/profile-600.webp 600w" sizes="${PHOTO_SIZES}">
                <img src="/img/profile-600.jpg" srcset="/img/profile-400.jpg 400w, /img/profile-600.jpg 600w" sizes="${PHOTO_SIZES}" alt="${esc(h.photo_alt)}" width="600" height="750" fetchpriority="high">
            </picture>
        </figure>
    </div>
</section>`;
}

function renderAbout(c) {
    const ui = c.ui;
    const a = c.about;
    return `
<section class="p-section" id="about">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.about_eyebrow)}</p>
        <div class="p-bento">
            <div class="p-tile span-2">
                <h2>${esc(ui.experience_title)}</h2>
                <ul class="p-timeline">
                    ${a.experience.map((e) => `<li>
                        <strong>${esc(e.title)}</strong>
                        <span class="p-muted">${esc(e.org)} · ${esc(e.period)}</span>
                    </li>`).join('\n                    ')}
                </ul>
            </div>
            <div class="p-tile span-2">
                <h2>${esc(ui.focus_title)}</h2>
                <ul class="p-focus">
                    ${a.focus.map((f) => `<li>
                        <strong>${esc(f.title)}</strong>
                        <span class="p-muted">${esc(f.text)}</span>
                    </li>`).join('\n                    ')}
                </ul>
            </div>
        </div>
    </div>
</section>`;
}

function renderWorks(c) {
    const ui = c.ui;
    return `
<section class="p-section p-section-alt" id="works">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.works_eyebrow)}</p>
        <h2>${esc(ui.works_title)}</h2>
        <p class="p-intro">${esc(ui.works_intro)}</p>
        <div class="p-bento">
            ${c.works.map((w) => `<article class="p-tile p-hoverable p-work span-2">
                <h3>${esc(w.title)}</h3>
                <ul class="p-tags">
                    ${w.tags.map((t) => `<li>${esc(t)}</li>`).join('')}
                </ul>
                <dl>
                    <dt>${esc(ui.label_problem)}</dt>
                    <dd>${esc(w.problem)}</dd>
                    <dt>${esc(ui.label_solution)}</dt>
                    <dd>${esc(w.solution)}</dd>
                    <dt>${esc(ui.label_result)}</dt>
                    <dd>${esc(w.result)}</dd>
                </dl>
            </article>`).join('\n            ')}
        </div>
    </div>
</section>`;
}

/** ซ่อนทั้ง section ถ้ายังไม่มีบันทึกจริง */
function renderNotes(c) {
    if (!c.notes.length) return '';
    const ui = c.ui;
    return `
<section class="p-section" id="notes">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.notes_eyebrow)}</p>
        <h2>${esc(ui.notes_title)}</h2>
        <p class="p-intro">${esc(ui.notes_intro)}</p>
        <div class="p-bento">
            ${c.notes.map((n, i) => `<article class="p-tile p-hoverable${i === 0 ? ' span-2' : ''}">
                <h3>${esc(n.title)}</h3>
                <p class="p-muted">${esc(n.summary)}</p>
                ${n.url ? `<a class="p-card-link" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(ui.read_more)} &rarr;</a>` : ''}
            </article>`).join('\n            ')}
        </div>
    </div>
</section>`;
}

function renderFooter(c, channels, chat) {
    const ui = c.ui;
    const year = new Date().getFullYear();
    const external = (url) => (url.startsWith('http') ? ' target="_blank" rel="noopener"' : '');
    const fab = chat ? `<a class="p-chat-fab" href="${esc(chat.url)}"${chatAttrs(chat)}>${esc(ui.chat)}</a>` : '';
    return `
</main>
${fab}
<footer class="p-footer" id="contact">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.contact_eyebrow)}</p>
        <h2>${esc(ui.contact_title)}</h2>
        <ul class="p-channels">
            ${channels.map((ch) => `<li>
                <a class="p-tile p-hoverable" href="${esc(ch.url)}"${external(ch.url)}>
                    <strong>${esc(ch.label)}</strong>
                    <span>${esc(ch.value || ch.label)}</span>
                </a>
            </li>`).join('\n            ')}
        </ul>
        <p class="p-copy">&copy; ${year} Cheeptan Yenlad · ${esc(ui.footer_role)} · ${esc(ui.rights)}</p>
    </div>
</footer>
</body>
</html>
`;
}

/** ช่องทางที่ยังไม่มีลิงก์จะไม่แสดง */
function visibleChannels(c) {
    return c.channels.filter((ch) => ch.url);
}

export function renderPersonal(lang, { showBlog = false } = {}) {
    const safeLang = SUPPORTED.includes(lang) ? lang : 'th';
    const c = personalContent[safeLang];
    const channels = visibleChannels(c);
    const chat = chatChannel(channels);
    return (
        renderHead(c, safeLang) +
        renderHeader(c, safeLang, showBlog) +
        '\n<main>' +
        renderHero(c, chat) +
        renderAbout(c) +
        renderWorks(c) +
        renderNotes(c) +
        renderFooter(c, channels, chat)
    );
}
