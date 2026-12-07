-- ตาราง blog — แปลงจาก schema.sql (MySQL) มาเป็น SQLite/D1
-- ไม่มี seed ข้อมูลตัวอย่างในไฟล์นี้: บทความจริงต้องย้ายจาก InfinityFree แยกต่างหาก
-- updated_at ไม่มี ON UPDATE ใน SQLite: ฝั่งแอดมิน (PR ถัดไป) ต้องตั้งค่าเองตอน UPDATE

CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title_th TEXT NOT NULL,
    title_en TEXT NOT NULL,
    excerpt_th TEXT NOT NULL,
    excerpt_en TEXT NOT NULL,
    content_th TEXT NOT NULL,
    content_en TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    published_at TEXT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS blog_posts_status_published_idx
    ON blog_posts (status, published_at);
