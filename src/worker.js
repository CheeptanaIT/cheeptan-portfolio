/**
 * Cloudflare Worker — จุดเข้าของเว็บไซต์ (แทนไฟล์ .php เดิม)
 * ไฟล์ static ใน assets/ จะถูกเสิร์ฟโดย assets binding ก่อนเสมอ
 * Worker นี้รับเฉพาะ route ที่ไม่มีไฟล์ static ตรงกัน
 */
import { DEFAULT_LANGUAGE, SITE_LANGUAGES, renderHome, renderPortfolio } from './render.js';
import { handleContact } from './contact.js';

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

function htmlResponse(body, status, setCookieLang) {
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
    return new Response(body, { status, headers });
}

const PAGES = {
    '/': renderHome,
    '/portfolio': renderPortfolio,
};

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;

        // URL ของฟอร์มติดต่อคงเดิม (main.js เรียก contact-handler.php) จึงไม่ต้องแก้ JS
        if (path === '/contact-handler.php') {
            return handleContact(request, env);
        }

        if (request.method !== 'GET' && request.method !== 'HEAD') {
            return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
        }

        const render = PAGES[path];
        if (render) {
            const { lang, setCookie } = resolveLanguage(request, url);
            const html = render(lang);
            return htmlResponse(request.method === 'HEAD' ? null : html, 200, setCookie);
        }

        return htmlResponse('<!DOCTYPE html><meta charset="utf-8"><title>404</title><h1>404 — Not Found</h1>', 404, null);
    },
};
