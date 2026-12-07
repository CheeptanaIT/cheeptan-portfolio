/**
 * การยืนยันตัวตนของ admin — แทน includes/admin-auth.php และ admin/login.php
 *
 * - รหัสผ่านเก็บเป็น Worker secret ชื่อ ADMIN_PASSWORD (ตรวจด้วย SHA-256 เทียบแบบ constant-time)
 * - session เป็น cookie ที่มี HMAC ลงนามด้วย SESSION_SECRET (ไม่มีการเก็บ state ฝั่ง server)
 * - CSRF ใช้วิธี double-submit: cookie admin_csrf ต้องตรงกับ field csrf_token ในฟอร์ม
 */

export const SESSION_COOKIE = 'admin_session';
export const CSRF_COOKIE = 'admin_csrf';
const SESSION_TTL_SECONDS = 60 * 60 * 8;

const encoder = new TextEncoder();

function toBase64Url(bytes) {
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** เปรียบเทียบสตริงแบบไม่รั่วข้อมูลจากเวลาที่ใช้ */
export function timingSafeEqual(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
        diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
}

async function hmac(secret, data) {
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
    return toBase64Url(new Uint8Array(sig));
}

export function parseCookies(header) {
    const out = {};
    for (const part of (header || '').split(';')) {
        const idx = part.indexOf('=');
        if (idx === -1) continue;
        const key = part.slice(0, idx).trim();
        if (key) out[key] = part.slice(idx + 1).trim();
    }
    return out;
}

/** ตรวจรหัสผ่านโดยเทียบ SHA-256 ของทั้งสองฝั่ง เพื่อให้ความยาวไม่รั่วออกไป */
export async function checkPassword(env, given) {
    if (!env.ADMIN_PASSWORD || typeof given !== 'string') return false;
    const digest = async (value) =>
        toBase64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));
    return timingSafeEqual(await digest(given), await digest(env.ADMIN_PASSWORD));
}

export async function createSession(env) {
    if (!env.SESSION_SECRET) throw new Error('SESSION_SECRET is not set');
    const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
    const sig = await hmac(env.SESSION_SECRET, `session:${exp}`);
    return { value: `${exp}.${sig}`, maxAge: SESSION_TTL_SECONDS };
}

export async function isAuthenticated(env, request) {
    if (!env.SESSION_SECRET) return false;
    const token = parseCookies(request.headers.get('Cookie'))[SESSION_COOKIE];
    if (!token) return false;

    const [expRaw, sig] = token.split('.');
    const exp = Number(expRaw);
    if (!Number.isInteger(exp) || exp <= Math.floor(Date.now() / 1000) || !sig) return false;

    const expected = await hmac(env.SESSION_SECRET, `session:${exp}`);
    return timingSafeEqual(sig, expected);
}

/** token CSRF จาก cookie; ถ้ายังไม่มีให้สร้างใหม่ */
export function csrfTokenFrom(request) {
    const existing = parseCookies(request.headers.get('Cookie'))[CSRF_COOKIE];
    if (existing && /^[A-Za-z0-9_-]{43}$/.test(existing)) {
        return { token: existing, isNew: false };
    }
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return { token: toBase64Url(bytes), isNew: true };
}

export function csrfValid(request, form) {
    const cookie = parseCookies(request.headers.get('Cookie'))[CSRF_COOKIE];
    const submitted = form.get('csrf_token');
    return typeof cookie === 'string' && typeof submitted === 'string' && timingSafeEqual(cookie, submitted);
}

/** Set-Cookie สำหรับ admin: HttpOnly, Secure, SameSite=Strict และจำกัดที่ /admin */
export function cookieHeader(name, value, maxAge) {
    return `${name}=${value}; Path=/admin; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}
