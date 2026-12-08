/**
 * ฟังก์ชันกลางที่ใช้ร่วมกันทุกหน้า: ภาษาที่รองรับ และการ escape HTML
 * หน้าเว็บทั้งหมดอยู่ใน render-personal.js (one-page)
 */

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
