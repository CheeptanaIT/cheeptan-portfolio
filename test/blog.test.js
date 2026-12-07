import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/worker.js';
import { formatDate } from '../src/render-blog.js';

const MIGRATION = new URL('../migrations/0001_blog_posts.sql', import.meta.url);

/** ห่อ node:sqlite ให้มี API แบบ D1 (prepare().bind().all()/first()) */
function makeD1(db) {
    return {
        prepare(sql) {
            const stmt = db.prepare(sql);
            return {
                bind(...params) {
                    return {
                        all: async () => ({ results: stmt.all(...params) }),
                        first: async () => stmt.get(...params) ?? null,
                    };
                },
            };
        },
    };
}

let db;
let env;

function insert(post) {
    db.prepare(
        `INSERT INTO blog_posts (slug, title_th, title_en, excerpt_th, excerpt_en, content_th, content_en, status, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
        post.slug,
        post.title_th ?? 'หัวข้อ',
        post.title_en ?? 'Title',
        post.excerpt_th ?? 'สรุป',
        post.excerpt_en ?? 'Excerpt',
        post.content_th ?? 'เนื้อหา',
        post.content_en ?? 'Content',
        post.status ?? 'published',
        post.published_at ?? '2025-06-01 09:00:00'
    );
}

beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(readFileSync(MIGRATION, 'utf8'));
    env = { DB: makeD1(db) };
});

const get = (path, init = {}) => worker.fetch(new Request(`https://example.test${path}`, init), env);

test('migration applies and rejects invalid status values', () => {
    assert.throws(() => insert({ slug: 'bad', status: 'bogus' }), /CHECK constraint/);
});

test('blog list shows only published posts, newest first', async () => {
    insert({ slug: 'old', title_th: 'เก่า', published_at: '2025-01-10 09:00:00' });
    insert({ slug: 'new', title_th: 'ใหม่', published_at: '2025-08-15 09:00:00' });
    insert({ slug: 'hidden', title_th: 'ฉบับร่าง', status: 'draft', published_at: null });

    const html = await (await get('/blog')).text();
    assert.ok(html.indexOf('ใหม่') < html.indexOf('เก่า'), 'newest should come first');
    assert.doesNotMatch(html, /ฉบับร่าง/);
    assert.match(html, /href="\/blog\/new"/);
    assert.match(html, /15 Aug 2025/);
});

test('blog list uses English titles when lang=en', async () => {
    insert({ slug: 'a', title_th: 'ไทย', title_en: 'English title' });
    const html = await (await get('/blog?lang=en')).text();
    assert.match(html, /English title/);
    assert.match(html, /Read more/);
});

test('empty blog shows the empty-state message', async () => {
    const html = await (await get('/blog')).text();
    assert.match(html, /ยังไม่มีบทความในตอนนี้/);
});

test('database failure shows the error-state message with status 200', async () => {
    env = {
        DB: {
            prepare() {
                throw new Error('D1 unavailable');
            },
        },
    };
    const res = await get('/blog');
    assert.equal(res.status, 200);
    assert.match(await res.text(), /ไม่สามารถโหลดบทความได้ในขณะนี้/);
});

test('missing DB binding is treated as a database error, not a crash', async () => {
    env = {};
    const res = await get('/blog');
    assert.equal(res.status, 200);
    assert.match(await res.text(), /ไม่สามารถโหลดบทความได้/);
});

test('published post renders title, escaped content and line breaks', async () => {
    insert({
        slug: 'vmware-notes',
        title_th: 'บันทึก VMware',
        content_th: 'บรรทัดแรก\n<script>x</script>',
    });
    const res = await get('/blog/vmware-notes');
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /<h1 class="section-title">บันทึก VMware<\/h1>/);
    assert.match(html, /บรรทัดแรก<br \/>\n&lt;script&gt;x&lt;\/script&gt;/);
    assert.doesNotMatch(html, /<script>x/);
});

test('post page uses the language from ?lang=', async () => {
    insert({ slug: 'p', content_th: 'เนื้อหาไทย', content_en: 'English body' });
    assert.match(await (await get('/blog/p?lang=en')).text(), /English body/);
    assert.match(await (await get('/blog/p?lang=th')).text(), /เนื้อหาไทย/);
});

test('draft post is not found (404)', async () => {
    insert({ slug: 'draft-one', status: 'draft', published_at: null });
    const res = await get('/blog/draft-one');
    assert.equal(res.status, 404);
    assert.match(await res.text(), /ไม่พบบทความที่ต้องการ/);
});

test('unknown slug is not found (404)', async () => {
    const res = await get('/blog/does-not-exist');
    assert.equal(res.status, 404);
});

test('malformed percent-encoding in the slug returns 404, not 500', async () => {
    const res = await get('/blog/%E0%A4%A');
    assert.equal(res.status, 404);
});

test('nested blog paths are not treated as a post', async () => {
    const res = await get('/blog/a/b');
    assert.equal(res.status, 404);
});

test('HEAD on a post returns headers without a body', async () => {
    insert({ slug: 'h' });
    const res = await get('/blog/h', { method: 'HEAD' });
    assert.equal(res.status, 200);
    assert.equal(await res.text(), '');
});

test('legacy PHP URLs redirect permanently to the new paths', async () => {
    const cases = [
        ['/index.php', '/'],
        ['/portfolio.php?lang=en', '/portfolio?lang=en'],
        ['/blog.php', '/blog'],
        ['/blog.php?lang=en', '/blog?lang=en'],
        ['/blog-post.php?slug=vmware-notes&lang=en', '/blog/vmware-notes?lang=en'],
        ['/blog-post.php?slug=vmware-notes', '/blog/vmware-notes'],
        ['/blog-post.php', '/blog'],
        ['/blog-post.php?slug=../secret', '/blog'],
    ];
    for (const [from, to] of cases) {
        const res = await get(from, { redirect: 'manual' });
        assert.equal(res.status, 301, from);
        assert.equal(new URL(res.headers.get('location'), 'https://example.test').pathname + new URL(res.headers.get('location'), 'https://example.test').search, to, from);
    }
});

test('formatDate matches PHP date("d M Y") and does not shift by timezone', () => {
    assert.equal(formatDate('2025-06-01 09:00:00'), '01 Jun 2025');
    assert.equal(formatDate('2025-12-31 23:59:59'), '31 Dec 2025');
    assert.equal(formatDate(null), '');
});
