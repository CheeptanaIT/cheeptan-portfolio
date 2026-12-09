/**
 * หน้า personal page แบบหน้าเดียว (หน้าแรก "/") จัดวางเป็น bento grid
 * ลำดับ: header → hero (ตัวคน) → วิธีคิด → บันทึก (แสดงเมื่อมี) → งานประจำวัน
 *       → ระบบที่เขียนเอง → เกี่ยวกับ → footer (ติดต่อ + งานเสริม) + ปุ่มติดต่อลอยบนมือถือ
 */
import { esc } from './render.js';
import { personalContent } from './personal-content.js';

const SUPPORTED = ['th', 'en'];

/** ขนาดที่รูปแสดงจริงในแต่ละความกว้างจอ (ใช้ให้เบราว์เซอร์เลือกไฟล์ที่เล็กพอ) */
const PHOTO_SIZES = '(max-width: 640px) 200px, (max-width: 980px) 280px, 260px';

/** favicon แบบ inline เพื่อไม่ให้เบราว์เซอร์ขอ /favicon.ico แล้วได้ 404 */
const FAVICON =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%232f6f5e'/%3E%3Ctext x='16' y='22' font-size='16' font-family='Arial,sans-serif' font-weight='700' text-anchor='middle' fill='%23ffffff'%3ECY%3C/text%3E%3C/svg%3E";

const OG_LOCALE = { th: 'th_TH', en: 'en_US' };

/**
 * Open Graph / Twitter card: ใช้ตอนแชร์ลิงก์ใน LINE, Facebook, LinkedIn
 * og:url และ og:image ต้องเป็น URL เต็ม จึงต้องรู้ origin ของ request (ถ้าไม่มีจะข้ามสองค่านี้)
 */
function renderSocialMeta(c, lang, origin) {
    const other = lang === 'th' ? 'en' : 'th';
    const tags = [
        `<meta property="og:type" content="website">`,
        `<meta property="og:site_name" content="Cheeptan Yenlad">`,
        `<meta property="og:title" content="${esc(c.site_title)}">`,
        `<meta property="og:description" content="${esc(c.meta_description)}">`,
        `<meta property="og:locale" content="${OG_LOCALE[lang]}">`,
        `<meta property="og:locale:alternate" content="${OG_LOCALE[other]}">`,
    ];
    if (origin) {
        const pageUrl = lang === 'th' ? `${origin}/` : `${origin}/?lang=${lang}`;
        tags.push(
            `<meta property="og:url" content="${esc(pageUrl)}">`,
            `<meta property="og:image" content="${esc(origin)}/img/profile-600.jpg">`,
            `<meta property="og:image:width" content="600">`,
            `<meta property="og:image:height" content="750">`,
            `<meta property="og:image:alt" content="${esc(c.hero.photo_alt)}">`
        );
    }
    tags.push(`<meta name="twitter:card" content="summary">`);
    return tags.map((t) => `    ${t}`).join('\n');
}

function renderHead(c, lang, origin) {
    return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <title>${esc(c.site_title)}</title>
    <meta name="description" content="${esc(c.meta_description)}">
${renderSocialMeta(c, lang, origin)}
    <link rel="icon" href="${FAVICON}">
    <link rel="preload" href="/fonts/plex-thai-${lang === 'th' ? 'thai' : 'latin'}-400.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/personal.css">
    <script src="/js/theme.js"></script>
    <script src="/js/fab.js" defer></script>
</head>
<body>`;
}

function renderHeader(c, lang) {
    const ui = c.ui;
    const langLink = (code) => `/?lang=${code}`;
    const langAttrs = (code) => (lang === code ? ' class="is-active" aria-current="true"' : '');
    return `
<header class="p-header">
    <nav class="p-nav" aria-label="${esc(ui.nav_label)}">
        <a class="p-brand" href="#top">Cheeptan Yenlad</a>
        <ul class="p-links">
            <li><a href="#how">${esc(ui.nav_how)}</a></li>
            ${c.notes.length ? `<li><a href="#notes">${esc(ui.nav_notes)}</a></li>` : ''}
            <li><a href="#care">${esc(ui.nav_care)}</a></li>
            <li><a href="#contact">${esc(ui.nav_contact)}</a></li>
        </ul>
        <div class="p-tools">
            <div class="p-lang" aria-label="${esc(ui.lang_label)}">
                <a href="${langLink('th')}"${langAttrs('th')} hreflang="th">TH</a>
                <span aria-hidden="true">/</span>
                <a href="${langLink('en')}"${langAttrs('en')} hreflang="en">EN</a>
            </div>
            <button type="button" class="p-theme" id="theme-toggle" aria-label="${esc(ui.theme_label)}" aria-pressed="false" title="${esc(ui.theme_label)}"></button>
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

/** ป้ายปุ่มตามช่องทางจริง: LINE เป็นแชท ส่วนอีเมลบอกตรงๆ ว่าเป็นอีเมล */
function chatLabel(ui, chat) {
    return chat.key === 'line' ? ui.chat_line : ui.chat_email;
}

function renderHero(c) {
    const h = c.hero;
    const ui = c.ui;
    return `
<section class="p-hero" id="top">
    <div class="p-wrap p-bento">
        <div class="p-tile p-identity">
            <h1>${esc(h.name)}</h1>
            ${h.name_th ? `<p class="p-name-th">${esc(h.name_th)}</p>` : ''}
            <p class="p-bio">${esc(h.intro)}</p>
            <p class="p-muted">${esc(h.why)}</p>
            <p class="p-meta">${esc(h.location)}</p>
            <div class="p-actions">
                <a class="p-btn" href="#contact">${esc(ui.contact_link)}</a>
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

/** การ์ดหัวข้อ + ข้อความสั้น (ใช้ทั้งวิธีคิดและงานประจำวัน) */
function textTile(item, cls) {
    return `<article class="p-tile ${cls}">
                <h3>${esc(item.title)}</h3>
                <p class="p-muted">${esc(item.text)}</p>
            </article>`;
}

function renderHow(c) {
    const ui = c.ui;
    return `
<section class="p-section" id="how">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.how_eyebrow)}</p>
        <h2>${esc(ui.how_title)}</h2>
        <p class="p-intro">${esc(ui.how_intro)}</p>
        <ol class="p-trio">
            ${c.how.map((s) => `<li class="p-tile">
                <h3>${esc(s.title)}</h3>
                <p class="p-muted">${esc(s.text)}</p>
            </li>`).join('\n            ')}
        </ol>
    </div>
</section>`;
}

function renderCare(c) {
    const ui = c.ui;
    return `
<section class="p-section p-section-alt" id="care">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.care_eyebrow)}</p>
        <h2>${esc(ui.care_title)}</h2>
        <p class="p-intro">${esc(ui.care_intro)}</p>
        <div class="p-bento">
            ${c.care.map((d) => textTile(d, 'span-2')).join('\n            ')}
        </div>
        <p class="p-intro p-after">${esc(ui.care_systems)}</p>
    </div>
</section>`;
}

function renderMade(c) {
    const ui = c.ui;
    return `
<section class="p-section" id="made">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.made_eyebrow)}</p>
        <h2>${esc(ui.made_title)}</h2>
        <div class="p-bento">
            ${c.made.map((m) => `<article class="p-tile span-2">
                <h3>${esc(m.title)}</h3>
                <p class="p-label">${esc(m.label)}</p>
                <p class="p-muted">${esc(m.text)}</p>
            </article>`).join('\n            ')}
        </div>
    </div>
</section>`;
}

function renderAbout(c) {
    const ui = c.ui;
    const a = c.about;
    return `
<section class="p-section p-section-alt" id="about">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.about_eyebrow)}</p>
        <div class="p-bento">
            <div class="p-tile span-2">
                <h2>${esc(ui.personal_title)}</h2>
                ${a.personal.map((p) => `<p class="p-muted">${esc(p)}</p>`).join('\n                ')}
            </div>
            <div class="p-tile span-2">
                <h2>${esc(ui.experience_title)}</h2>
                <ul class="p-timeline">
                    ${a.experience.map((e) => `<li>
                        <strong>${esc(e.title)}</strong>
                        <span class="p-muted">${esc(e.org)} · ${esc(e.period)}</span>
                    </li>`).join('\n                    ')}
                </ul>
            </div>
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
        <div class="p-bento">
            ${c.notes.map((n, i) => `<article class="p-tile${i === 0 ? ' span-4' : ' span-2'}">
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
    const fab = chat ? `<a class="p-chat-fab" href="${esc(chat.url)}"${chatAttrs(chat)}>${esc(chatLabel(ui, chat))}</a>` : '';
    return `
</main>
${fab}
<footer class="p-footer" id="contact">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.contact_eyebrow)}</p>
        <h2>${esc(ui.contact_title)}</h2>
        <p class="p-intro">${esc(ui.contact_invite)}</p>
        <ul class="p-channels">
            ${channels.map((ch) => `<li>
                <a class="p-tile p-hoverable" href="${esc(ch.url)}"${external(ch.url)}>
                    <strong>${esc(ch.label)}</strong>
                    <span>${esc(ch.value || ch.label)}</span>
                </a>
            </li>`).join('\n            ')}
        </ul>
        <div class="p-side">
            <h3>${esc(ui.side_title)}</h3>
            <ul>
                ${c.side.items.map((s) => `<li>${esc(s)}</li>`).join('\n                ')}
            </ul>
            <p class="p-muted">${esc(c.side.terms)}</p>
        </div>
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

/** origin เช่น "https://example.com" ใช้ทำ URL เต็มใน Open Graph (ไม่ส่งมาก็ได้) */
export function renderPersonal(lang, origin = '') {
    const safeLang = SUPPORTED.includes(lang) ? lang : 'th';
    const c = personalContent[safeLang];
    const channels = visibleChannels(c);
    const chat = chatChannel(channels);
    return (
        renderHead(c, safeLang, origin) +
        renderHeader(c, safeLang) +
        '\n<main>' +
        renderHero(c) +
        renderHow(c) +
        renderNotes(c) +
        renderCare(c) +
        renderMade(c) +
        renderAbout(c) +
        renderFooter(c, channels, chat)
    );
}
