/**
 * การอ่านข้อมูล blog จาก D1 — แทน get_db() + PDO ใน blog.php / blog-post.php
 *
 * คอลัมน์ของภาษาเลือกจาก map คงที่ ไม่ได้ต่อ string จาก input ผู้ใช้เข้า SQL
 * ค่า slug ส่งผ่าน bind parameter เสมอ
 */

const COLUMNS = {
    th: { title: 'title_th', excerpt: 'excerpt_th', content: 'content_th' },
    en: { title: 'title_en', excerpt: 'excerpt_en', content: 'content_en' },
};

/** รายการบทความที่เผยแพร่แล้ว เรียงใหม่สุดก่อน */
export async function listPublishedPosts(db, lang) {
    const c = COLUMNS[lang];
    const { results } = await db
        .prepare(
            `SELECT slug, ${c.title} AS title, ${c.excerpt} AS excerpt, published_at
             FROM blog_posts
             WHERE status = 'published'
             ORDER BY published_at DESC`
        )
        .bind()
        .all();
    return results;
}

/** บทความเดียวตาม slug — เฉพาะที่ status = published */
export async function getPublishedPost(db, lang, slug) {
    const c = COLUMNS[lang];
    const row = await db
        .prepare(
            `SELECT slug, ${c.title} AS title, ${c.content} AS content, published_at
             FROM blog_posts
             WHERE slug = ? AND status = 'published'
             LIMIT 1`
        )
        .bind(slug)
        .first();
    return row ?? null;
}
