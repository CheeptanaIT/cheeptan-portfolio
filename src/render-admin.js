/**
 * HTML ของ admin panel — ย้ายมาจาก admin/*.php
 * ใช้ class เดิมจาก admin.css ทั้งหมด และคง UI เป็นภาษาอังกฤษเหมือนเดิม
 */
import { esc } from './render.js';
import { formatDate } from './render-blog.js';

function shell(title, body) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>${esc(title)}</title>
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/admin.css">
</head>
<body>
${body}
</body>
</html>
`;
}

export function renderLogin({ csrf, error }) {
    return shell('Admin Login', `<div class="admin-login-wrap">
    <form class="admin-login-card" method="post" action="/admin/login" novalidate>
        <h1 class="admin-login-title">Admin Login</h1>
        <input type="hidden" name="csrf_token" value="${esc(csrf)}">
        <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" required autofocus>
        </div>
        ${error ? `<p class="form-note error">${esc(error)}</p>` : ''}
        <button type="submit" class="btn btn-primary btn-block">Log in</button>
    </form>
</div>`);
}

export function renderPostList({ posts, csrf, notice, error }) {
    const noticeHtml = notice === 'saved'
        ? '<p class="form-note success">Post saved.</p>'
        : notice === 'deleted'
            ? '<p class="form-note success">Post deleted.</p>'
            : '';

    const table = posts.length === 0
        ? '<p>No posts yet.</p>'
        : `<table class="admin-table">
            <thead>
                <tr>
                    <th>Title (TH)</th>
                    <th>Slug</th>
                    <th>Status</th>
                    <th>Published</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                ${posts.map((post) => `<tr>
                    <td>${esc(post.title_th)}</td>
                    <td>${esc(post.slug)}</td>
                    <td>
                        <span class="admin-badge ${post.status === 'published' ? 'published' : 'draft'}">${esc(post.status)}</span>
                    </td>
                    <td>${post.published_at ? esc(formatDate(post.published_at)) : '—'}</td>
                    <td>
                        <div class="admin-actions">
                            <a class="btn btn-outline" href="/admin/posts/${Number(post.id)}/edit">Edit</a>
                            <form method="post" action="/admin/posts/${Number(post.id)}/delete" onsubmit="return confirm('Delete this post? This cannot be undone.');">
                                <input type="hidden" name="csrf_token" value="${esc(csrf)}">
                                <button type="submit" class="btn btn-outline">Delete</button>
                            </form>
                        </div>
                    </td>
                </tr>`).join('\n                ')}
            </tbody>
        </table>`;

    return shell('Admin — Blog Posts', `<div class="admin-shell">
    <div class="admin-topbar">
        <h1 class="admin-title">Blog Posts</h1>
        <div class="admin-actions">
            <a class="btn btn-primary" href="/admin/posts/new">+ New post</a>
            <form method="post" action="/admin/logout">
                <input type="hidden" name="csrf_token" value="${esc(csrf)}">
                <button type="submit" class="btn btn-outline">Log out</button>
            </form>
        </div>
    </div>
    ${error ? `<p class="form-note error">${esc(error)}</p>` : ''}
    ${noticeHtml}
    ${table}
</div>`);
}

const EMPTY_POST = {
    slug: '', title_th: '', title_en: '', excerpt_th: '', excerpt_en: '',
    content_th: '', content_en: '', status: 'draft', published_at: '',
};

/** post = ข้อมูลที่จะแสดงในฟอร์ม; id = null เมื่อเป็นการสร้างใหม่ */
export function renderPostForm({ id, post, csrf, error }) {
    const p = { ...EMPTY_POST, ...post };
    const isEdit = id !== null;
    const action = isEdit ? `/admin/posts/${Number(id)}/edit` : '/admin/posts/new';
    const heading = isEdit ? 'Edit Post' : 'New Post';

    const field = (name, label, type = 'text', extra = '') =>
        `<div class="form-group">
                <label for="${name}">${label}</label>
                <input type="${type}" id="${name}" name="${name}" ${extra} value="${esc(p[name])}">
            </div>`;
    const area = (name, label, cls = '') =>
        `<div class="form-group">
                <label for="${name}">${label}</label>
                <textarea id="${name}" name="${name}" ${cls ? `class="${cls}"` : ''} required>${esc(p[name])}</textarea>
            </div>`;

    return shell(`${heading} — Admin`, `<div class="admin-shell">
    <div class="admin-topbar">
        <h1 class="admin-title">${heading}</h1>
        <a class="btn btn-outline" href="/admin">&larr; Back to list</a>
    </div>

    ${error ? `<p class="form-note error">${esc(error)}</p>` : ''}

    <form method="post" action="${action}" novalidate>
        <input type="hidden" name="csrf_token" value="${esc(csrf)}">

        <div class="form-group">
            <label for="slug">Slug (URL)</label>
            <input type="text" id="slug" name="slug" pattern="[a-z0-9-]+" required value="${esc(p.slug)}">
        </div>

        <div class="admin-form-grid">
            ${field('title_th', 'Title (TH)', 'text', 'required')}
            ${field('title_en', 'Title (EN)', 'text', 'required')}
        </div>

        <div class="admin-form-grid">
            ${area('excerpt_th', 'Excerpt (TH)')}
            ${area('excerpt_en', 'Excerpt (EN)')}
        </div>

        <div class="admin-form-grid">
            ${area('content_th', 'Content (TH)', 'admin-content-area')}
            ${area('content_en', 'Content (EN)', 'admin-content-area')}
        </div>

        <div class="admin-form-grid">
            <div class="form-group">
                <label for="status">Status</label>
                <select id="status" name="status">
                    <option value="draft" ${p.status === 'draft' ? 'selected' : ''}>Draft</option>
                    <option value="published" ${p.status === 'published' ? 'selected' : ''}>Published</option>
                </select>
            </div>
            <div class="form-group">
                <label for="published_at">Published at (leave blank = now, when publishing)</label>
                <input type="datetime-local" id="published_at" name="published_at" value="${esc(p.published_at)}">
            </div>
        </div>

        <button type="submit" class="btn btn-primary">Save</button>
    </form>
</div>`);
}
