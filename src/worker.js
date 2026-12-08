/**
 * Cloudflare Worker — จุดเข้าของเว็บไซต์ (แทนไฟล์ .php เดิม)
 * ไฟล์ static ใน assets/ จะถูกเสิร์ฟโดย assets binding ก่อนเสมอ
 * Worker นี้รับเฉพาะ route ที่ไม่มีไฟล์ static ตรงกัน
 */
import { DEFAULT_LANGUAGE, SITE_LANGUAGES, renderPortfolio } from './render.js';
import { renderPersonal } from './render-personal.js';
import { renderBlogList, renderBlogPost } from './render-blog.js';
import { listPublishedPosts, getPublishedPost } from './blog.js';
import { handleContact } from './contact.js';
import { handleAdmin } from './admin/routes.js';

const LANG_COOKIE = 'site_lang';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * เลือกภาษาปัจจุบัน: ?lang= ก่อน (แล้วจำไว้ใน cookie) จากนั้น cookie, ไม่งั้นใช้ค่าเริ่มต้น
 * เทียบเท่า includes/lang.php ของเดิม
 */
function resolveLanguage(request, url) {
    const fromQuery = url.searchParams.get('lang');
    if (fromQuery && SITE_LANGUAGES.includes(fromQuery)) {
        return { lang: fromQuery, setCookie: fromQuery };
    }

    const cookies = parseCookies(request.headers.get('Cookie') || '');
    const fromCookie = cookies[LANG_COOKIE];
    if (fromCookie && SITE_LANGUAGES.includes(fromCookie)) {
        return { lang: fromCookie, setCookie: null };
    }

    return { lang: DEFAULT_LANGUAGE, setCookie: null };
}

function parseCookies(header) {
    const out = {};
    for (const part of header.split(';')) {
        const idx = part.indexOf('=');
        if (idx === -1) continue;
        const key = part.slice(0, idx).trim();
        const value = part.slice(idx + 1).trim();
        if (key) out[key] = decodeURIComponent(value);
    }
    return out;
}

/** ตอบ HTML; HEAD ได้ header เหมือน GET แต่ไม่มี body */
function htmlResponse(request, html, status, setCookieLang) {
    const headers = new Headers({
        'Content-Type': 'text/html; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
    });
    if (setCookieLang) {
        headers.append(
            'Set-Cookie',
            `${LANG_COOKIE}=${setCookieLang}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax; Secure`
        );
    }
    return new Response(request.method === 'HEAD' ? null : html, { status, headers });
}

/** decodeURIComponent ที่ไม่ throw กับ % ที่ผิดรูป (คืน null แทน) */
function safeDecode(value) {
    try {
        return decodeURIComponent(value);
    } catch {
        return null;
    }
}

function notFound(request) {
    return htmlResponse(
        request,
        '<!DOCTYPE html><meta charset="utf-8"><title>404</title><h1>404 — Not Found</h1>',
        404,
        null
    );
}

/**
 * URL เดิมจาก PHP ให้ redirect ไปยัง URL ใหม่ (301) เพื่อไม่ให้ลิงก์เก่าพัง
 * คง query ?lang= ไว้ด้วย
 */
function legacyRedirect(url) {
    const lang = url.searchParams.get('lang');
    const suffix = lang && SITE_LANGUAGES.includes(lang) ? `?lang=${lang}` : '';
    const slug = url.searchParams.get('slug');

    switch (url.pathname) {
        case '/index.php':
            return `/${suffix}`;
        case '/portfolio.php':
            return `/portfolio${suffix}`;
        case '/blog.php':
            return `/blog${suffix}`;
        case '/blog-post.php':
            return slug && /^[a-z0-9-]+$/.test(slug)
                ? `/blog/${slug}${suffix}`
                : `/blog${suffix}`;
        default:
            return null;
    }
}

const PAGES = {
    '/': renderPersonal,
    '/portfolio': renderPortfolio,
};

async function handleBlogList(request, env, url) {
    const { lang, setCookie } = resolveLanguage(request, url);
    let posts = [];
    let dbError = false;
    try {
        posts = await listPublishedPosts(env.DB, lang);
    } catch {
        dbError = true;
    }
    return htmlResponse(request, renderBlogList(lang, { posts, dbError }), 200, setCookie);
}

async function handleBlogPost(request, env, url, slug) {
    const { lang, setCookie } = resolveLanguage(request, url);
    let post = null;
    let dbError = false;
    try {
        post = await getPublishedPost(env.DB, lang, slug);
    } catch {
        dbError = true;
    }
    const html = renderBlogPost(lang, { post, dbError, slug });
    return htmlResponse(request, html, post || dbError ? 200 : 404, setCookie);
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;

        // blog และ admin ต้องใช้ D1 (binding DB) ถ้ายังไม่ได้ตั้งค่า จะซ่อนทั้งหมด
        const dbEnabled = Boolean(env.DB);

        // URL ของฟอร์มติดต่อคงเดิม (main.js เรียก contact-handler.php) จึงไม่ต้องแก้ JS
        if (path === '/contact-handler.php') {
            return handleContact(request, env);
        }

        // admin panel ใช้ POST ด้วย จึงต้องตรวจก่อนเช็ค method ของหน้าสาธารณะ
        const adminResponse = dbEnabled ? await handleAdmin(request, env, url) : null;
        if (adminResponse) return adminResponse;

        // robots.txt ไม่อยู่ใน assets/ (ไฟล์ของ PHP site ยังอยู่ที่ root) จึงตอบจาก Worker
        if (path === '/robots.txt' && (request.method === 'GET' || request.method === 'HEAD')) {
            return new Response(request.method === 'HEAD' ? null : 'User-agent: *\nDisallow: /admin/\n', {
                headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            });
        }

        if (request.method !== 'GET' && request.method !== 'HEAD') {
            return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
        }

        const target = legacyRedirect(url);
        if (target) {
            // ลิงก์ blog เก่าที่ยังใช้ไม่ได้ ให้กลับไปหน้าแรกแทน
            const safeTarget = !dbEnabled && target.startsWith('/blog') ? '/' : target;
            return Response.redirect(new URL(safeTarget, url).toString(), 301);
        }

        const render = PAGES[path];
        if (render) {
            const { lang, setCookie } = resolveLanguage(request, url);
            return htmlResponse(request, render(lang, { showBlog: dbEnabled }), 200, setCookie);
        }

        if (dbEnabled && path === '/blog') {
            return handleBlogList(request, env, url);
        }

        if (dbEnabled && path.startsWith('/blog/')) {
            const rest = path.slice('/blog/'.length);
            if (rest !== '' && !rest.includes('/')) {
                const slug = safeDecode(rest);
                if (slug !== null) return handleBlogPost(request, env, url, slug);
            }
        }

        return notFound(request);
    },
};
