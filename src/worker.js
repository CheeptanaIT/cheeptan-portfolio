/**
 * Cloudflare Worker — จุดเข้าของเว็บไซต์ (one-page personal site)
 * ไฟล์ static ใน assets/ จะถูกเสิร์ฟโดย assets binding ก่อนเสมอ
 * Worker นี้รับเฉพาะ route ที่ไม่มีไฟล์ static ตรงกัน
 */
import { DEFAULT_LANGUAGE, SITE_LANGUAGES } from './render.js';
import { renderPersonal } from './render-personal.js';
import { handleContact } from './contact.js';

const LANG_COOKIE = 'site_lang';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * URL เดิมให้ redirect ไปยังส่วนที่เทียบเท่าบนหน้าเดียว (301) เพื่อไม่ให้ลิงก์เก่าพัง
 * หน้า portfolio และ blog ถูกรวมอยู่ในหน้าแรกแล้ว จึงไม่มีหน้าแยกอีก
 */
const LEGACY_REDIRECTS = {
    '/index.php': '/',
    '/portfolio.php': '/#works',
    '/portfolio': '/#works',
    '/blog.php': '/',
    '/blog-post.php': '/',
};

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

function notFound(request) {
    return htmlResponse(
        request,
        '<!DOCTYPE html><meta charset="utf-8"><title>404</title><h1>404 — Not Found</h1>',
        404,
        null
    );
}

/** คืน URL ปลายทางของ redirect เดิม หรือ null ถ้าไม่ใช่ URL เก่า; คง ?lang= ไว้ */
function legacyRedirectTarget(path, url) {
    const target = LEGACY_REDIRECTS[path];
    if (!target) return null;
    const [pathname, hash] = target.split('#');
    const lang = url.searchParams.get('lang');
    const query = lang && SITE_LANGUAGES.includes(lang) ? `?lang=${lang}` : '';
    return `${pathname}${query}${hash ? `#${hash}` : ''}`;
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;

        // URL ของฟอร์มติดต่อคงเดิม จึงไม่ต้องแก้ JS ฝั่งหน้าเว็บ
        if (path === '/contact-handler.php') {
            return handleContact(request, env);
        }

        if (path === '/robots.txt' && (request.method === 'GET' || request.method === 'HEAD')) {
            return new Response(request.method === 'HEAD' ? null : 'User-agent: *\nAllow: /\n', {
                headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            });
        }

        if (request.method !== 'GET' && request.method !== 'HEAD') {
            return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
        }

        const target = legacyRedirectTarget(path, url);
        if (target) {
            return Response.redirect(new URL(target, url).toString(), 301);
        }

        if (path === '/') {
            const { lang, setCookie } = resolveLanguage(request, url);
            return htmlResponse(request, renderPersonal(lang), 200, setCookie);
        }

        return notFound(request);
    },
};
