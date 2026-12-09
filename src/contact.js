/**
 * ตัวจัดการฟอร์มติดต่อ (ฟอร์มอยู่ท้ายหน้าแรก ส่งด้วย assets/js/contact-form.js) — ย้ายมาจาก contact-handler.php
 * ส่งอีเมลผ่าน Brevo HTTP API แทน SMTP (Workers ไม่รองรับ PHPMailer/SMTP ตรงๆ)
 *
 * ต้องตั้งค่า secret ก่อนใช้งาน:
 *   npx wrangler secret put BREVO_API_KEY
 * และ CONTACT_FROM_EMAIL ใน wrangler.jsonc ต้องเป็นอีเมลที่ verify ไว้ใน Brevo แล้ว
 */
import { content } from './content.js';

const MESSAGES = {
    th: {
        bad_method: 'วิธีการร้องขอไม่ถูกต้อง',
        missing_fields: 'กรุณากรอกข้อมูลให้ครบทุกช่อง',
        too_long: 'ข้อมูลที่กรอกยาวเกินไป',
        invalid_email: 'รูปแบบอีเมลไม่ถูกต้อง',
        success: 'ส่งข้อความเรียบร้อยแล้ว ขอบคุณที่ติดต่อมา',
        send_failed: 'ไม่สามารถส่งข้อความได้ในขณะนี้ กรุณาลองใหม่ภายหลัง',
    },
    en: {
        bad_method: 'Invalid request method',
        missing_fields: 'Please fill in all fields',
        too_long: 'Submitted text is too long',
        invalid_email: 'Invalid email format',
        success: 'Your message has been sent. Thank you for reaching out',
        send_failed: 'Unable to send your message right now. Please try again later',
    },
};

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

/** เทียบเท่า clean_field() ของเดิม: ตัดขึ้นบรรทัดใหม่กัน header injection */
function cleanField(value) {
    return String(value ?? '').replace(/[\r\n]/g, '').trim();
}

/** ใกล้เคียง FILTER_VALIDATE_EMAIL สำหรับใช้งานทั่วไป */
function isValidEmail(value) {
    return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function json(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
}

async function sendWithBrevo(env, { to, fromName, replyTo, subject, text }) {
    const res = await fetch(BREVO_ENDPOINT, {
        method: 'POST',
        headers: {
            'api-key': env.BREVO_API_KEY,
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({
            sender: { email: env.CONTACT_FROM_EMAIL, name: fromName },
            to: [{ email: to }],
            replyTo,
            subject,
            textContent: text,
        }),
    });
    return res.ok;
}

export async function handleContact(request, env) {
    if (request.method !== 'POST') {
        return json({ success: false, message: MESSAGES.th.bad_method }, 405);
    }

    // เบราว์เซอร์ส่ง Origin มาเสมอกับ POST: ถ้ามาจากเว็บอื่นให้ปฏิเสธ (กันเว็บอื่นใช้ฟอร์มนี้ส่งเมล)
    const origin = request.headers.get('Origin');
    if (origin && origin !== new URL(request.url).origin) {
        return json({ success: false, message: MESSAGES.th.bad_method }, 403);
    }

    let form;
    try {
        form = await request.formData();
    } catch {
        form = new FormData();
    }

    const lang = form.get('lang') === 'en' ? 'en' : 'th';
    const m = MESSAGES[lang];
    const data = content[lang];

    // ช่องดักบอต (ซ่อนจากคน): ถ้ามีค่า ตอบเหมือนสำเร็จแต่ไม่ส่งอีเมล บอตจะได้ไม่ลองใหม่
    if (cleanField(form.get('website')) !== '') {
        return json({ success: true, message: m.success });
    }

    const name = cleanField(form.get('name'));
    const email = cleanField(form.get('email'));
    const message = String(form.get('message') ?? '').trim();

    if (name === '' || email === '' || message === '') {
        return json({ success: false, message: m.missing_fields });
    }

    // mb_strlen ของ PHP นับเป็น code point ซึ่งตรงกับ [...str].length
    if ([...name].length > 100 || [...message].length > 2000) {
        return json({ success: false, message: m.too_long });
    }

    if (!isValidEmail(email)) {
        return json({ success: false, message: m.invalid_email });
    }

    let sent = false;
    try {
        sent = await sendWithBrevo(env, {
            to: data.contact_receiver_email,
            fromName: data.site_name,
            replyTo: { email, name },
            subject: `[Contact Form] New message from ${name}`,
            text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n`,
        });
    } catch {
        sent = false;
    }

    if (sent) {
        return json({ success: true, message: m.success });
    }
    return json({ success: false, message: m.send_failed }, 500);
}
