/**
 * rate limit ของหน้า login: ล็อก IP หนึ่งๆ หลังล้มเหลวครบ MAX_FAILURES ครั้งภายใน WINDOW
 * แล้วล็อกต่อ LOCK_SECONDS. การ login สำเร็จจะล้างตัวนับของ IP นั้น
 *
 * เก็บใน D1 (ตาราง login_attempts) เพื่อไม่ต้องสร้าง resource เพิ่ม
 * ข้อจำกัด: จำกัดรายต่อ IP เท่านั้น ผู้โจมตีที่เปลี่ยน IP ได้ยังลองได้เรื่อยๆ
 */

export const MAX_FAILURES = 5;
export const WINDOW_SECONDS = 15 * 60;
export const LOCK_SECONDS = 15 * 60;

export function nowSeconds() {
    return Math.floor(Date.now() / 1000);
}

/** IP ของผู้ส่งจริงจาก Cloudflare (ไม่ใช้ X-Forwarded-For ซึ่งปลอมได้) */
export function clientKey(request) {
    return request.headers.get('CF-Connecting-IP') || 'unknown';
}

async function load(db, ip) {
    return db
        .prepare('SELECT failures, window_start, locked_until FROM login_attempts WHERE ip = ?')
        .bind(ip)
        .first();
}

/** จำนวนวินาทีที่ยังถูกล็อกอยู่ (0 = ไม่ได้ล็อก) */
export async function lockedFor(db, ip, now) {
    const row = await load(db, ip);
    if (!row) return 0;
    return Math.max(0, row.locked_until - now);
}

/** บันทึกการล้มเหลวหนึ่งครั้ง คืนจำนวนวินาทีที่ถูกล็อกหลังบันทึก (0 = ยังไม่ล็อก) */
export async function recordFailure(db, ip, now) {
    const row = await load(db, ip);
    const windowExpired = !row || row.window_start + WINDOW_SECONDS <= now;
    const failures = windowExpired ? 1 : row.failures + 1;
    const windowStart = windowExpired ? now : row.window_start;
    const lockedUntil = failures >= MAX_FAILURES ? now + LOCK_SECONDS : 0;

    await db
        .prepare(
            `INSERT INTO login_attempts (ip, failures, window_start, locked_until)
             VALUES (?, ?, ?, ?)
             ON CONFLICT(ip) DO UPDATE SET
                 failures = excluded.failures,
                 window_start = excluded.window_start,
                 locked_until = excluded.locked_until`
        )
        .bind(ip, failures, windowStart, lockedUntil)
        .run();

    return Math.max(0, lockedUntil - now);
}

export async function clearFailures(db, ip) {
    await db.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
}
