/**
 * HTML ของหน้า blog — ย้ายมาจาก blog.php และ blog-post.php
 */
import { content } from './content.js';
import { esc, nl2br, page } from './render.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * เทียบเท่า date('d M Y', strtotime($published_at)) ของ PHP
 * อ่านวันที่จากส่วน YYYY-MM-DD ตรงๆ เพื่อไม่ให้เลื่อนวันตาม timezone
 */
export function formatDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ''));
    if (!match) return '';
    const [, year, month, day] = match;
    return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

export function renderBlogList(lang, { posts, dbError }) {
    const data = content[lang];
    const blog = data.blog;

    let listing;
    if (dbError) {
        listing = `<p class="blog-state">${esc(blog.error_state)}</p>`;
    } else if (posts.length === 0) {
        listing = `<p class="blog-state">${esc(blog.empty_state)}</p>`;
    } else {
        listing = `<div class="blog-grid">
                ${posts.map((post, i) => `<a class="blog-card reveal" href="/blog/${encodeURIComponent(post.slug)}" style="--reveal-delay: ${i * 70}ms">
                    <span class="blog-card-date">${esc(formatDate(post.published_at))}</span>
                    <h3 class="blog-card-title">${esc(post.title)}</h3>
                    <p class="blog-card-excerpt">${esc(post.excerpt)}</p>
                    <span class="blog-card-link">${esc(blog.read_more)} &rarr;</span>
                </a>`).join('\n                ')}
            </div>`;
    }

    const body = `
<section class="page-hero">
    <div class="container">
        <a class="back-link" href="/">&larr; ${esc(data.portfolio.back_to_home)}</a>
        <span class="section-eyebrow">${esc(blog.eyebrow)}</span>
        <h1 class="section-title">${esc(blog.title)}</h1>
        <p class="page-hero-subtitle">${esc(blog.subtitle)}</p>
    </div>
</section>

<section class="blog-section">
    <div class="container">
        ${listing}
    </div>
</section>
`;
    return page({ lang, currentPage: 'blog', path: '/blog', body, showBlog: true });
}

/** post = null หมายถึงไม่พบบทความ (หรือยังไม่เผยแพร่) */
export function renderBlogPost(lang, { post, dbError, slug }) {
    const data = content[lang];
    const blog = data.blog;
    const path = `/blog/${encodeURIComponent(slug)}`;

    let header = '';
    let article;
    if (dbError) {
        article = `<p class="blog-state">${esc(blog.error_state)}</p>`;
    } else if (!post) {
        article = `<p class="blog-state">${esc(blog.not_found)}</p>`;
    } else {
        header = `
            <h1 class="section-title">${esc(post.title)}</h1>
            <p class="page-hero-subtitle">${esc(formatDate(post.published_at))}</p>`;
        article = `<article class="blog-post-content">
                ${nl2br(post.content)}
            </article>`;
    }

    const body = `
<section class="page-hero">
    <div class="container">
        <a class="back-link" href="/blog">&larr; ${esc(blog.back_to_list)}</a>${header}
    </div>
</section>

<section class="blog-post-section">
    <div class="container">
        ${article}
    </div>
</section>
`;
    return page({ lang, currentPage: 'blog', path, body, showBlog: true });
}

