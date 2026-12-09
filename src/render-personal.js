/**
 * หน้า personal page แบบหน้าเดียว (หน้าแรก "/") จัดวางเป็น bento grid
 * ลำดับ (เล่าว่าเป็นใครก่อนเล่าว่าทำงานอะไร): header → hero → เกี่ยวกับผม → วิธีคิด
 *       → บันทึก (แสดงเมื่อมี) → งานตอนนี้ → เส้นทาง → footer (ติดต่อ + งานเสริม) + ปุ่มติดต่อลอยบนมือถือ
 */
import { esc } from './render.js';
import { personalContent } from './personal-content.js';

const SUPPORTED = ['th', 'en'];

/** ขนาดที่รูปแสดงจริงในแต่ละความกว้างจอ (ใช้ให้เบราว์เซอร์เลือกไฟล์ที่เล็กพอ) */
const PHOTO_SIZES = '(max-width: 640px) calc(100vw - 40px), 340px';

/** favicon แบบ inline เพื่อไม่ให้เบราว์เซอร์ขอ /favicon.ico แล้วได้ 404 */
const FAVICON =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23a85a31'/%3E%3Ctext x='16' y='22' font-size='16' font-family='Arial,sans-serif' font-weight='700' text-anchor='middle' fill='%23ffffff'%3ECY%3C/text%3E%3C/svg%3E";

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
    <script src="/js/motion.js" defer></script>
    <script src="/js/contact-form.js" defer></script>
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
            <li><a href="#me">${esc(ui.nav_me)}</a></li>
            <li><a href="#how">${esc(ui.nav_how)}</a></li>
            <li><a href="#work">${esc(ui.nav_work)}</a></li>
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

/** ปุ่มลอยบนมือถือ: ถ้ามีลิงก์ LINE ให้ทักแชท ไม่งั้นพาไปฟอร์มส่งข้อความท้ายหน้า */
function renderFab(ui, channels) {
    const line = channels.find((ch) => ch.key === 'line');
    return line
        ? `<a class="p-chat-fab" href="${esc(line.url)}" target="_blank" rel="noopener">${esc(ui.chat_line)}</a>`
        : `<a class="p-chat-fab" href="#contact">${esc(ui.chat_form)}</a>`;
}

/** ไอคอนของช่องทางที่แสดงใน hero (SVG inline ใช้สีตามตัวอักษร) */
const ICONS = {
    github:
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
    linkedin:
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1.5 5.5h3V15h-3zM3 1a1.75 1.75 0 110 3.5A1.75 1.75 0 013 1zm3.5 4.5h2.9v1.3h.04c.4-.76 1.39-1.56 2.86-1.56 3.06 0 3.62 2.01 3.62 4.63V15h-3v-4.6c0-1.1-.02-2.51-1.53-2.51-1.53 0-1.77 1.2-1.77 2.43V15h-3z"/></svg>',
    email:
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M1.5 3.5h13v9h-13zM1.8 3.8L8 9l6.2-5.2"/></svg>',
    line:
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1.5C4.13 1.5 1 4.02 1 7.13c0 2.79 2.47 5.12 5.81 5.56.23.05.53.15.61.34.07.17.05.44.02.62l-.1.6c-.03.17-.14.69.6.37.74-.31 3.99-2.35 5.44-4.02C14.4 9.5 15 8.37 15 7.13 15 4.02 11.87 1.5 8 1.5z"/></svg>',
};

function renderIconLinks(channels) {
    return channels
        .filter((ch) => ICONS[ch.key])
        .map((ch) => {
            const external = ch.url.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
            return `<a class="p-icon" href="${esc(ch.url)}"${external} aria-label="${esc(ch.label)}">${ICONS[ch.key]}</a>`;
        })
        .join('');
}

function renderHero(c, channels) {
    const h = c.hero;
    const ui = c.ui;
    const [lead, mark, rest] = h.intro;
    return `
<section class="p-hero" id="top">
    <div class="p-wrap p-hero-grid">
        <div class="p-hero-text">
            <p class="p-hello">${esc(h.hello[0])}<b>${esc(h.hello[1])}</b></p>
            <p class="p-headline">${esc(lead)}<mark>${esc(mark)}</mark>${esc(rest)}</p>
            <p class="p-now">${esc(h.now)}</p>
            <div class="p-actions">
                ${renderIconLinks(channels)}
                <a class="p-btn" href="#contact">${esc(ui.contact_link)}</a>
            </div>
        </div>
        <figure class="p-tile p-profile">
            <picture>
                <source type="image/webp" srcset="/img/profile-400.webp 400w, /img/profile-600.webp 600w" sizes="${PHOTO_SIZES}">
                <img src="/img/profile-600.jpg" srcset="/img/profile-400.jpg 400w, /img/profile-600.jpg 600w" sizes="${PHOTO_SIZES}" alt="${esc(h.photo_alt)}" width="600" height="750" fetchpriority="high">
            </picture>
            <figcaption>
                <h1>${esc(h.name)}</h1>
                ${h.name_th ? `<p class="p-name-th">${esc(h.name_th)}</p>` : ''}
                <p class="p-typed"><span class="sr-only">${esc(h.typed)}</span><span aria-hidden="true" data-typed="${esc(h.typed)}">${esc(h.typed)}</span></p>
                <p class="p-meta">${esc(h.location)}</p>
            </figcaption>
        </figure>
    </div>
</section>`;
}

/** เกี่ยวกับผม: เรื่องเล่าสั้นๆ ซ้าย ป้ายตัวตนขวา */
function renderMe(c) {
    const ui = c.ui;
    return `
<section class="p-section" id="me">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.me_eyebrow)}</p>
        <h2>${esc(ui.me_title)}</h2>
        <div class="p-me">
            <div class="p-story">
                ${c.me.story.map((p) => `<p>${esc(p)}</p>`).join('\n                ')}
            </div>
            <div class="p-tile p-likes-tile">
                <h3>${esc(ui.likes_label)}</h3>
                <ul class="p-likes">
                    ${c.me.likes.map((l) => `<li>${esc(l)}</li>`).join('')}
                </ul>
            </div>
        </div>
    </div>
</section>`;
}

function renderHow(c) {
    const ui = c.ui;
    return `
<section class="p-section p-section-alt" id="how">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.how_eyebrow)}</p>
        <h2>${esc(ui.how_title)}</h2>
        <p class="p-intro">${esc(ui.how_intro)}</p>
        <ol class="p-trio">
            ${c.how.map((s, i) => `<li class="p-tile">
                <span class="p-num" aria-hidden="true">${i + 1}</span>
                <h3>${esc(s.title)}</h3>
                <p class="p-muted">${esc(s.text)}</p>
            </li>`).join('\n            ')}
        </ol>
    </div>
</section>`;
}

/** งานตอนนี้: ตัวเลข → แต่ละวัน + ระบบที่ตั้งค่าเอง → ระบบที่เขียนเอง (หัวข้อการ์ดเป็น h4 อยู่ใต้ h3) */
function renderWork(c) {
    const ui = c.ui;
    const w = c.work;
    return `
<section class="p-section p-section-alt" id="work">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.work_eyebrow)}</p>
        <h2>${esc(ui.work_title)}</h2>
        <p class="p-intro">${esc(w.intro)}</p>
        <dl class="p-stats">
            ${w.stats.map((s) => `<div><dt>${esc(s.value)}</dt><dd>${esc(s.label)}</dd></div>`).join('')}
        </dl>
        <div class="p-bento">
            <article class="p-tile span-2">
                <h3>${esc(ui.day_title)}</h3>
                <p class="p-muted">${esc(w.day)}</p>
            </article>
            <article class="p-tile span-2">
                <h3>${esc(ui.systems_title)}</h3>
                <p class="p-muted">${esc(w.systems)}</p>
            </article>
        </div>
        <h3 class="p-sub">${esc(ui.made_title)}</h3>
        <div class="p-bento">
            ${c.made.map((m) => `<article class="p-tile span-2">
                <h4>${esc(m.title)}</h4>
                <p class="p-label">${esc(m.label)}</p>
                <p class="p-muted">${esc(m.text)}</p>
            </article>`).join('\n            ')}
        </div>
    </div>
</section>`;
}

/** เส้นทาง: เรียงจากเก่าไปใหม่ ขั้นที่ไม่มีปีจะไม่มีป้ายปี */
function renderAbout(c) {
    const ui = c.ui;
    return `
<section class="p-section" id="about">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.about_eyebrow)}</p>
        <h2>${esc(ui.about_title)}</h2>
        <ul class="p-timeline">
            ${c.journey.map((e) => `<li>
                ${e.period ? `<span class="p-year">${esc(e.period)}</span>` : ''}
                <strong>${esc(e.title)}</strong>
                <span class="p-muted">${esc(e.org)}</span>
            </li>`).join('\n            ')}
        </ul>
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

/**
 * ฟอร์มส่งข้อความ: contact-form.js ส่งแบบไม่ออกจากหน้าแล้วแสดงผลใน role="status"
 * ช่อง website ซ่อนจากคน ใช้ดักบอต (src/contact.js ทิ้งข้อความที่กรอกช่องนี้)
 */
function renderForm(ui, lang) {
    return `<form class="p-tile p-form" action="/contact-handler.php" method="post" data-sending="${esc(ui.form_sending)}" data-failed="${esc(ui.form_failed)}">
                <input type="hidden" name="lang" value="${esc(lang)}">
                <div class="p-hp" aria-hidden="true">
                    <label for="cf-website">Website</label>
                    <input type="text" id="cf-website" name="website" tabindex="-1" autocomplete="off">
                </div>
                <label for="cf-name">${esc(ui.form_name)}</label>
                <input type="text" id="cf-name" name="name" maxlength="100" autocomplete="name" required>
                <label for="cf-email">${esc(ui.form_email)}</label>
                <input type="email" id="cf-email" name="email" maxlength="254" autocomplete="email" required>
                <label for="cf-message">${esc(ui.form_message)}</label>
                <textarea id="cf-message" name="message" rows="5" maxlength="2000" required></textarea>
                <button type="submit" class="p-btn p-btn-solid">${esc(ui.form_send)}</button>
                <p class="p-form-status" role="status" aria-live="polite"></p>
                <p class="p-muted p-form-note">${esc(ui.form_note)}</p>
            </form>`;
}

function renderFooter(c, channels, lang) {
    const ui = c.ui;
    const year = new Date().getFullYear();
    return `
</main>
${renderFab(ui, channels)}
<footer class="p-footer" id="contact">
    <div class="p-wrap">
        <p class="p-eyebrow">${esc(ui.contact_eyebrow)}</p>
        <h2>${esc(ui.contact_title)}</h2>
        <div class="p-contact">
            <div>
                <p class="p-intro">${esc(ui.contact_invite)}</p>
                <p class="p-muted">${esc(ui.contact_elsewhere)}</p>
                <div class="p-actions p-contact-icons">
                    ${renderIconLinks(channels)}
                </div>
            </div>
            ${renderForm(ui, lang)}
        </div>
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
    return (
        renderHead(c, safeLang, origin) +
        renderHeader(c, safeLang) +
        '\n<main>' +
        renderHero(c, channels) +
        renderMe(c) +
        renderHow(c) +
        renderNotes(c) +
        renderWork(c) +
        renderAbout(c) +
        renderFooter(c, channels, safeLang)
    );
}
