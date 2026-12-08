/**
 * route ของ admin panel — แทน admin/index.php, login.php, logout.php,
 * post-form.php และ delete.php
 *
 * URL ใหม่: /admin, /admin/login, /admin/logout,
 *           /admin/posts/new, /admin/posts/<id>/edit, /admin/posts/<id>/delete
 */
import { renderLogin, renderPostForm, renderPostList } from '../render-admin.js';
import {
    CSRF_COOKIE,
    SESSION_COOKIE,
    checkPassword,
    cookieHeader,
    createSession,
    csrfTokenFrom,
    csrfValid,
    isAuthenticated,
} from './auth.js';
import { clearFailures, clientKey, lockedFor, nowSeconds, recordFailure } from './rate-limit.js';

const SLUG_PATTERN = /^[a-z0-9-]+$/;
const TEXT_FIELDS = [
    'slug', 'title_th', 'title_en', 'excerpt_th', 'excerpt_en',
    'content_th', 'content_en',
];

function html(body, status = 200, cookies = []) {
    const headers = new Headers({
        'Content-Type': 'text/html; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
    });
    for (const c of cookies) headers.append('Set-Cookie', c);
    return new Response(body, { status, headers });
}

function redirect(location, cookies = []) {
    const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
    for (const c of cookies) headers.append('Set-Cookie', c);
    return new Response(null, { status: 303, headers });
}

/** cookie CSRF ที่ต้องส่งคืนทุกครั้งที่แสดงฟอร์ม (ถ้าเป็น token ใหม่ต้องตั้ง cookie) */
function csrfCookies(csrf) {
    return csrf.isNew ? [cookieHeader(CSRF_COOKIE, csrf.token, 60 * 60 * 8)] : [];
}

/** เวลาปัจจุบันของไทย (UTC+7) รูปแบบ YYYY-MM-DD HH:MM:SS ให้ตรงกับที่ admin กรอกใน datetime-local */
function bangkokNow() {
    return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ');
}

/** แปลงค่าจาก datetime-local (YYYY-MM-DDTHH:MM) เป็น YYYY-MM-DD HH:MM:SS */
function normalizeDateTime(value) {
    if (!value) return null;
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return undefined;
    return `${value.replace('T', ' ')}:00`;
}

async function readForm(request) {
    try {
        return await request.formData();
    } catch {
        return new FormData();
    }
}

async function handleLogin(request, env) {
    const csrf = csrfTokenFrom(request);
    if (request.method === 'GET') {
        return html(renderLogin({ csrf: csrf.token }), 200, csrfCookies(csrf));
    }

    const form = await readForm(request);
    if (!csrfValid(request, form)) {
        return html(renderLogin({ csrf: csrf.token, error: 'Session expired, please try again.' }), 403, csrfCookies(csrf));
    }
    const ip = clientKey(request);
    const now = nowSeconds();

    let remaining;
    try {
        remaining = await lockedFor(env.DB, ip, now);
    } catch {
        return html(renderLogin({ csrf: csrf.token, error: 'Login is temporarily unavailable. Please try again later.' }), 503, csrfCookies(csrf));
    }
    if (remaining > 0) {
        return lockedResponse(csrf, remaining);
    }

    if (await checkPassword(env, form.get('password'))) {
        try {
            await clearFailures(env.DB, ip);
        } catch {
            // ล้างตัวนับไม่สำเร็จไม่ควรขัดขวางการ login ที่รหัสถูกต้อง
        }
        try {
            const session = await createSession(env);
            return redirect('/admin', [cookieHeader(SESSION_COOKIE, session.value, session.maxAge)]);
        } catch {
            // ตั้งค่า SESSION_SECRET ไม่ครบ: แจ้งให้รู้ชัดๆ แทนที่จะ crash
            return html(renderLogin({ csrf: csrf.token, error: 'Server is not configured (SESSION_SECRET missing).' }), 500, csrfCookies(csrf));
        }
    }

    let lockedAfter;
    try {
        lockedAfter = await recordFailure(env.DB, ip, now);
    } catch {
        return html(renderLogin({ csrf: csrf.token, error: 'Incorrect password.' }), 401, csrfCookies(csrf));
    }
    if (lockedAfter > 0) {
        return lockedResponse(csrf, lockedAfter);
    }
    return html(renderLogin({ csrf: csrf.token, error: 'Incorrect password.' }), 401, csrfCookies(csrf));
}

/** 429 พร้อม Retry-After (วินาที) เมื่อ IP นี้ถูกล็อกจากการล้มเหลวหลายครั้ง */
function lockedResponse(csrf, seconds) {
    const minutes = Math.ceil(seconds / 60);
    const res = html(
        renderLogin({ csrf: csrf.token, error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` }),
        429,
        csrfCookies(csrf)
    );
    res.headers.set('Retry-After', String(seconds));
    return res;
}

async function handleList(request, env, url) {
    const csrf = csrfTokenFrom(request);
    let posts = [];
    let error = null;
    try {
        const { results } = await env.DB.prepare(
            `SELECT id, slug, title_th, status, published_at
             FROM blog_posts
             ORDER BY updated_at DESC`
        ).bind().all();
        posts = results;
    } catch {
        error = 'Could not load posts. Please try again.';
    }
    const notice = url.searchParams.get('saved') !== null ? 'saved'
        : url.searchParams.get('deleted') !== null ? 'deleted'
            : null;
    return html(renderPostList({ posts, csrf: csrf.token, notice, error }), 200, csrfCookies(csrf));
}

/** อ่าน field ของฟอร์มโพสต์และตรวจความถูกต้อง คืน { error } หรือ { values } */
function validatePost(form) {
    const values = {};
    for (const key of TEXT_FIELDS) values[key] = String(form.get(key) ?? '').trim();
    values.status = String(form.get('status') ?? '').trim();
    values.published_at = String(form.get('published_at') ?? '').trim();

    const required = [
        'slug', 'title_th', 'title_en', 'excerpt_th', 'excerpt_en', 'content_th', 'content_en',
    ];
    if (required.some((key) => values[key] === '')) {
        return { error: 'Please fill in all fields.', values };
    }
    if (!SLUG_PATTERN.test(values.slug)) {
        return { error: 'Slug may only contain lowercase letters, numbers, and hyphens.', values };
    }
    if (!['draft', 'published'].includes(values.status)) {
        return { error: 'Invalid status.', values };
    }
    const publishedAt = normalizeDateTime(values.published_at);
    if (publishedAt === undefined) {
        return { error: 'Invalid published date.', values };
    }
    let published = publishedAt;
    if (values.status === 'published' && published === null) {
        published = bangkokNow();
    }
    return { values, publishedAt: published };
}

async function handleNewPost(request, env) {
    const csrf = csrfTokenFrom(request);
    if (request.method === 'GET') {
        return html(renderPostForm({ id: null, post: null, csrf: csrf.token }), 200, csrfCookies(csrf));
    }

    const form = await readForm(request);
    if (!csrfValid(request, form)) {
        return html(renderPostForm({ id: null, post: null, csrf: csrf.token, error: 'Session expired, please try again.' }), 403, csrfCookies(csrf));
    }

    const result = validatePost(form);
    if (result.error) {
        return html(renderPostForm({ id: null, post: result.values, csrf: csrf.token, error: result.error }), 422, csrfCookies(csrf));
    }

    try {
        const v = result.values;
        await env.DB.prepare(
            `INSERT INTO blog_posts
             (slug, title_th, title_en, excerpt_th, excerpt_en, content_th, content_en, status, published_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(v.slug, v.title_th, v.title_en, v.excerpt_th, v.excerpt_en, v.content_th, v.content_en, v.status, result.publishedAt).run();
    } catch (err) {
        const message = /UNIQUE/i.test(String(err?.message))
            ? 'That slug is already in use — please choose another.'
            : 'Could not save the post. Please try again.';
        return html(renderPostForm({ id: null, post: result.values, csrf: csrf.token, error: message }), 422, csrfCookies(csrf));
    }
    return redirect('/admin?saved=1', csrfCookies(csrf));
}

async function handleEditPost(request, env, id) {
    const csrf = csrfTokenFrom(request);
    let row;
    try {
        row = await env.DB.prepare(
            'SELECT id, slug, title_th, title_en, excerpt_th, excerpt_en, content_th, content_en, status, published_at FROM blog_posts WHERE id = ? LIMIT 1'
        ).bind(id).first();
    } catch {
        return html('<p>Could not load the post. Please try again.</p>', 500, csrfCookies(csrf));
    }
    if (!row) return redirect('/admin');

    if (request.method === 'GET') {
        return html(renderPostForm({ id, post: toFormValues(row), csrf: csrf.token }), 200, csrfCookies(csrf));
    }

    const form = await readForm(request);
    if (!csrfValid(request, form)) {
        return html(renderPostForm({ id, post: toFormValues(row), csrf: csrf.token, error: 'Session expired, please try again.' }), 403, csrfCookies(csrf));
    }

    const result = validatePost(form);
    if (result.error) {
        return html(renderPostForm({ id, post: result.values, csrf: csrf.token, error: result.error }), 422, csrfCookies(csrf));
    }

    try {
        const v = result.values;
        await env.DB.prepare(
            `UPDATE blog_posts SET slug = ?, title_th = ?, title_en = ?, excerpt_th = ?, excerpt_en = ?,
             content_th = ?, content_en = ?, status = ?, published_at = ?, updated_at = datetime('now')
             WHERE id = ?`
        ).bind(v.slug, v.title_th, v.title_en, v.excerpt_th, v.excerpt_en, v.content_th, v.content_en, v.status, result.publishedAt, id).run();
    } catch (err) {
        const message = /UNIQUE/i.test(String(err?.message))
            ? 'That slug is already in use — please choose another.'
            : 'Could not save the post. Please try again.';
        return html(renderPostForm({ id, post: result.values, csrf: csrf.token, error: message }), 422, csrfCookies(csrf));
    }
    return redirect('/admin?saved=1', csrfCookies(csrf));
}

function toFormValues(row) {
    return {
        ...row,
        published_at: row.published_at ? row.published_at.slice(0, 16).replace(' ', 'T') : '',
    };
}

async function handleDelete(request, env, id) {
    if (request.method !== 'POST') return redirect('/admin');
    const form = await readForm(request);
    if (!csrfValid(request, form)) return redirect('/admin');
    await env.DB.prepare('DELETE FROM blog_posts WHERE id = ?').bind(id).run();
    return redirect('/admin?deleted=1');
}

async function handleLogout(request) {
    if (request.method !== 'POST') return redirect('/admin/login');
    const form = await readForm(request);
    if (!csrfValid(request, form)) return redirect('/admin');
    return redirect('/admin/login', [cookieHeader(SESSION_COOKIE, '', 0)]);
}

/**
 * คืน Response ถ้า path อยู่ใต้ /admin, คืน null ถ้าไม่ใช่
 * ทุก route ที่ไม่ใช่ login ต้องมี session ที่ถูกต้อง
 */
export async function handleAdmin(request, env, url) {
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path !== '/admin' && !path.startsWith('/admin/')) return null;

    if (path === '/admin/login') return handleLogin(request, env);

    if (!(await isAuthenticated(env, request))) {
        return redirect('/admin/login');
    }

    if (path === '/admin' && request.method === 'GET') return handleList(request, env, url);
    if (path === '/admin/logout') return handleLogout(request);
    if (path === '/admin/posts/new') return handleNewPost(request, env);

    const match = /^\/admin\/posts\/(\d+)\/(edit|delete)$/.exec(path);
    if (match) {
        const id = Number(match[1]);
        return match[2] === 'edit' ? handleEditPost(request, env, id) : handleDelete(request, env, id);
    }

    return new Response('Not Found', { status: 404 });
}
