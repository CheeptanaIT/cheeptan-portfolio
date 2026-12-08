/**
 * Render HTML ของหน้าเว็บ — ย้ายมาจาก includes/header.php, footer.php,
 * includes/icons.php, index.php และ portfolio.php
 */
import { content } from './content.js';

export const SITE_LANGUAGES = ['th', 'en'];
export const DEFAULT_LANGUAGE = 'th';

/** เทียบเท่า htmlspecialchars() ของ PHP (ENT_QUOTES) */
export function esc(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/** เทียบเท่า nl2br(htmlspecialchars()) — ใช้กับข้อความที่ escape แล้วเท่านั้น */
export function nl2br(value) {
    return esc(value).replace(/\r?\n/g, '<br />\n');
}

const ICONS = {
    server: '<path d="M4 4h16v6H4z"/><path d="M4 14h16v6H4z"/><path d="M8 7h.01"/><path d="M8 17h.01"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 7.5-8 9-4.8-1.5-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    database: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    mail: '<path d="M4 5h16v14H4z"/><path d="M4.5 5.5l7.5 7 7.5-7"/>',
    folder: '<path d="M3 6.5a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
    document: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4"/><path d="M9 12h6"/><path d="M9 15.5h6"/><path d="M9 19h3"/>',
};

/** ไอคอนคงที่จากชุดข้างบนเท่านั้น ไม่รับ input จากผู้ใช้ */
export function icon(name) {
    const path = ICONS[name] ?? '';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

function header(data, lang, currentPage, path, showBlog) {
    const ui = data.ui;
    const brandHref = currentPage === 'home' ? '#top' : '/';
    const blogActive = currentPage === 'blog' ? ' is-active' : '';
    const langLink = (code) => `${path}?lang=${code}`;
    const langActive = (code) => (lang === code ? ' is-active' : '');

    return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(data.site_title)}</title>
    <meta name="description" content="${esc(data.hero.tagline)}">
    <link rel="stylesheet" href="/css/style.css">
</head>
<body>
<header class="site-header">
    <nav class="nav">
        <a class="nav-brand" href="${brandHref}">${esc(data.site_name)}</a>
        <button class="nav-toggle" aria-label="${esc(ui.nav_toggle_label)}" aria-expanded="false" aria-controls="nav-links">&#9776;</button>
        <ul class="nav-links" id="nav-links">
            <li><a href="/#about">${esc(ui.nav_about)}</a></li>
            <li><a href="/#competencies">${esc(ui.nav_competencies)}</a></li>
            <li><a href="/#achievements">${esc(ui.nav_achievements)}</a></li>
            ${showBlog ? `<li><a href="/blog" class="${blogActive.trim()}">${esc(ui.nav_blog)}</a></li>` : ''}
            <li><a href="/#contact">${esc(ui.nav_contact)}</a></li>
            <li class="nav-lang-switch">
                <a href="${langLink('th')}" class="${langActive('th').trim()}">TH</a>
                <span aria-hidden="true">/</span>
                <a href="${langLink('en')}" class="${langActive('en').trim()}">EN</a>
            </li>
        </ul>
    </nav>
</header>
<main id="top">
`;
}

function footer(data, showBlog) {
    const ui = data.ui;
    return `</main>
<footer class="site-footer-wrap">
    <div class="footer-main">
        <div class="container footer-columns">
            <div class="footer-col">
                <h3 class="footer-brand">${esc(data.site_name)}</h3>
                <p>${esc(data.footer_about)}</p>
            </div>
            <div class="footer-col">
                <h3 class="footer-col-title">${esc(ui.footer_menu_title)}</h3>
                <nav class="footer-nav">
                    <a href="/#about">${esc(ui.nav_about)}</a>
                    <a href="/#competencies">${esc(ui.nav_competencies)}</a>
                    <a href="/#achievements">${esc(ui.nav_achievements)}</a>
                    ${showBlog ? `<a href="/blog">${esc(ui.nav_blog)}</a>` : ''}
                    <a href="/#contact">${esc(ui.nav_contact)}</a>
                </nav>
            </div>
        </div>
        <div class="container footer-bottom">
            <p>&copy; ${new Date().getFullYear()} ${esc(data.site_name)}. ${esc(ui.footer_rights)}</p>
        </div>
    </div>
</footer>
<script src="/js/main.js"></script>
</body>
</html>
`;
}

/** ประกอบ layout ทั้งหน้า (header + body + footer) */
// showBlog = true เฉพาะตอนมี D1 binding (blog และ admin เปิดใช้งาน)
export function page({ lang, currentPage, path, body, showBlog = false }) {
    const data = content[lang];
    return header(data, lang, currentPage, path, showBlog) + body + footer(data, showBlog);
}

export function renderHome(lang, { showBlog = false } = {}) {
    const data = content[lang];
    const ui = data.ui;

    const body = `
<section class="hero">
    <div class="container hero-inner">
        <div class="hero-content">
            <span class="hero-role">${esc(data.hero.role)}</span>
            <h1>${esc(data.hero.name)}</h1>
            ${data.hero.name_th ? `<p class="hero-name-th">${esc(data.hero.name_th)}</p>` : ''}
            <p class="tagline">${esc(data.hero.tagline)}</p>
            <div class="hero-actions">
                <a class="btn btn-primary" href="#achievements">${esc(data.hero.cta_primary)}</a>
                <a class="btn btn-outline" href="#contact">${esc(data.hero.cta_secondary)}</a>
            </div>
        </div>
        <div class="hero-photo-wrap">
            <div class="hero-photo-frame">
                <img src="/img/profile.jpg" alt="${esc(data.hero.name)}">
            </div>
            <span class="hero-badge">${esc(data.hero.badge)}</span>
        </div>
    </div>
    <div class="hero-stats-bar">
        <div class="container hero-stats">
            ${data.hero.stats.map((stat) => `<div class="hero-stat">
                    <span class="hero-stat-value">${esc(stat.value)}</span>
                    <span class="hero-stat-label">${esc(stat.label)}</span>
                </div>`).join('\n            ')}
        </div>
    </div>
</section>

<section id="about">
    <div class="container about-grid">
        <div>
            <span class="section-eyebrow">${esc(ui.eyebrow_about)}</span>
            <h2 class="section-title">${esc(ui.about_title)}</h2>
            <p>${nl2br(data.about.text)}</p>
        </div>
        <dl class="about-facts reveal">
            <dt>${esc(ui.about_label_position)}</dt>
            <dd>${esc(data.about.position)}</dd>
            <dt>${esc(ui.about_label_company)}</dt>
            <dd>${esc(data.about.company)} (${esc(data.about.period)})</dd>
        </dl>
    </div>
</section>

<section id="education">
    <div class="container">
        <span class="section-eyebrow">${esc(ui.eyebrow_education)}</span>
        <h2 class="section-title">${esc(ui.education_title)}</h2>
        <div class="education-grid">
            ${data.education.map((edu, i) => `<div class="education-card reveal" style="--reveal-delay: ${i * 90}ms">
                    <h3 class="education-title">${esc(edu.title)}</h3>
                    <p class="education-institution">${esc(edu.institution)}</p>
                    <p class="education-period">${esc(edu.period)}</p>
                </div>`).join('\n            ')}
        </div>
    </div>
</section>

<section id="competencies">
    <div class="container">
        <span class="section-eyebrow">${esc(ui.eyebrow_competencies)}</span>
        <h2 class="section-title">${esc(ui.competencies_title)}</h2>
        <div class="competency-rows">
            ${data.competencies.map((group, i) => `<div class="competency-row reveal" style="--reveal-delay: ${i * 90}ms">
                    <div class="competency-icon">${icon(group.icon)}</div>
                    <div class="competency-body">
                        <h3 class="competency-group-title">${esc(group.group)}</h3>
                        <ul class="competency-list">
                            ${group.items.map((item) => `<li>${esc(item)}</li>`).join('\n                            ')}
                        </ul>
                    </div>
                </div>`).join('\n            ')}
        </div>
    </div>
</section>

<section class="cta-banner">
    <img class="cta-banner-image" src="/img/server-room.jpg" alt="${esc(data.banner.image_alt)}">
    <div class="cta-banner-overlay"></div>
    <div class="container cta-banner-inner">
        <div class="cta-content">
            <h2>${esc(data.banner.title)}</h2>
            <p>${esc(data.banner.text)}</p>
            <a class="btn btn-primary" href="${esc(data.banner.cta_link)}">${esc(data.banner.cta_label)}</a>
        </div>
    </div>
    <p class="cta-banner-credit">${esc(ui.image_credit_prefix)} <a href="https://commons.wikimedia.org/wiki/File:Cern_datacenter.jpg" target="_blank" rel="noopener">Hugovanmeijeren</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0" target="_blank" rel="noopener">CC BY-SA 3.0</a></p>
</section>

<section id="achievements" class="section-alt">
    <div class="container">
        <span class="section-eyebrow">${esc(ui.eyebrow_achievements)}</span>
        <h2 class="section-title">${esc(ui.achievements_title)}</h2>
        <div class="achievements-grid">
            ${data.achievements.map((a, i) => `<div class="achievement-card reveal${i === 0 ? ' achievement-card--featured' : ''}" style="--reveal-delay: ${i * 90}ms">
                    <h3 class="achievement-title">${esc(a.title)}</h3>
                    <p class="achievement-desc">${esc(a.description)}</p>
                </div>`).join('\n            ')}
        </div>
    </div>
</section>

<section id="contact" class="contact-section">
    <div class="container">
        <span class="section-eyebrow">${esc(ui.eyebrow_contact)}</span>
    </div>
    <div class="container">
        <div class="contact-panel">
            <div class="contact-info">
                <h2 class="contact-info-title">${esc(data.cta_strip.title)}</h2>
                <p class="contact-info-sub">${esc(data.cta_strip.text)}</p>
                <dl class="contact-info-list">
                    <div>
                        <dt>${esc(ui.about_label_email)}</dt>
                        <dd>${esc(data.about.email)}</dd>
                    </div>
                    <div>
                        <dt>${esc(ui.about_label_phone)}</dt>
                        <dd>${esc(data.about.phone)}</dd>
                    </div>
                    <div>
                        <dt>${esc(ui.about_label_location)}</dt>
                        <dd>${esc(data.about.location)}</dd>
                    </div>
                </dl>
                <div class="contact-info-follow">
                    <span class="contact-info-follow-label">${esc(ui.follow_label)}</span>
                    <div class="social-badges social-badges--sm">
                        ${data.socials.map((s) => `<a class="social-badge" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}">
                                ${s.icon ? icon(s.icon) : `<span>${esc(s.short)}</span>`}
                            </a>`).join('\n                        ')}
                    </div>
                </div>
            </div>
            <div class="contact-form-col">
                <form id="contact-form" data-sending-text="${esc(ui.form_sending)}" data-submit-text="${esc(ui.form_submit)}" data-error-text="${esc(ui.form_error)}">
                    <input type="hidden" name="lang" value="${esc(lang)}">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="name">${esc(ui.form_label_name)}</label>
                            <input type="text" id="name" name="name" placeholder="${esc(ui.form_placeholder_name)}" required maxlength="100">
                        </div>
                        <div class="form-group">
                            <label for="email">${esc(ui.form_label_email)}</label>
                            <input type="email" id="email" name="email" placeholder="${esc(ui.form_placeholder_email)}" required maxlength="150">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="message">${esc(ui.form_label_message)}</label>
                        <textarea id="message" name="message" placeholder="${esc(ui.form_placeholder_message)}" required maxlength="2000"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block">${esc(ui.form_submit)}</button>
                    <p id="form-note" class="form-note"></p>
                </form>
            </div>
        </div>
    </div>
</section>
`;
    return page({ lang, currentPage: 'home', path: '/', body, showBlog });
}

export function renderPortfolio(lang, { showBlog = false } = {}) {
    const data = content[lang];
    const p = data.portfolio;

    const body = `
<section class="page-hero">
    <div class="container">
        <a class="back-link" href="/">&larr; ${esc(p.back_to_home)}</a>
        <span class="section-eyebrow">${esc(p.eyebrow)}</span>
        <h1 class="section-title">${esc(p.title)}</h1>
        <p class="page-hero-subtitle">${esc(p.subtitle)}</p>
    </div>
</section>

<section class="portfolio-section">
    <div class="container">
        <div class="portfolio-filters">
            <button type="button" class="filter-btn is-active" data-filter="all">${esc(p.filter_all)}</button>
            <button type="button" class="filter-btn" data-filter="project">${esc(p.filter_project)}</button>
            <button type="button" class="filter-btn" data-filter="document">${esc(p.filter_document)}</button>
        </div>

        <div class="portfolio-grid">
            ${p.items.map((item, i) => `<div class="portfolio-card reveal" data-type="${esc(item.type)}" style="--reveal-delay: ${i * 70}ms">
                    <div class="portfolio-card-top">
                        <div class="portfolio-card-icon">${icon(item.type === 'project' ? 'folder' : 'document')}</div>
                        <span class="portfolio-badge portfolio-badge--${esc(item.type)}">
                            ${item.type === 'project' ? esc(p.filter_project) : esc(p.filter_document)}
                        </span>
                    </div>
                    <h3 class="portfolio-card-title">${esc(item.title)}</h3>
                    <p class="portfolio-card-desc">${esc(item.description)}</p>
                    ${item.tags?.length ? `<ul class="portfolio-tags">
                        ${item.tags.map((t) => `<li>${esc(t)}</li>`).join('\n                        ')}
                    </ul>` : ''}
                    <div class="portfolio-card-footer">
                        <span class="portfolio-date">${esc(item.date)}</span>
                        <a class="portfolio-link" href="${esc(item.link)}">${esc(p.view_label)} &rarr;</a>
                    </div>
                </div>`).join('\n            ')}
        </div>
    </div>
</section>
`;
    return page({ lang, currentPage: 'portfolio', path: '/portfolio', body, showBlog });
}
