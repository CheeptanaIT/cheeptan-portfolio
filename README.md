# Cheeptan Portfolio

Personal portfolio / resume site for **Cheeptan Yenlad** — IT Infrastructure & Operations Specialist.

**Live site:** https://cheeptan-portfolio.<your-subdomain>.workers.dev (set after the first deploy)

## Features

- Bilingual Thai / English with a persistent language switch (cookie-based)
- Working contact form, sent through the Brevo HTTP API
- Responsive layout, reviewed against WCAG accessibility basics
- Auto-deploys to Cloudflare Workers on every push to `master`
- Blog and `/admin` panel: **hidden for now** (they need Cloudflare D1, which is not enabled yet). See [Blog and admin (D1)](#blog-and-admin-d1)

## Tech stack

- Cloudflare Workers (JavaScript ES modules), no framework and no build step
- Static assets (CSS, JS, images) served from `assets/` through the Workers assets binding
- Brevo HTTP API for contact-form email
- Cloudflare D1 (SQLite) for blog posts and login-attempt counters — optional, see below
- Tests with the Node.js built-in test runner (`node --test`)
- GitHub Actions for CI (tests on every PR) and deploy (tests, then `wrangler deploy`)

## Project structure

```
src/
  worker.js          Entry point: routing, language selection, legacy URL redirects
  content.js         All site copy, split by language (th/en)
  render.js          Home and portfolio pages, shared layout
  render-blog.js     Blog list and post pages (D1)
  blog.js            Blog queries (D1)
  contact.js         Contact form handler (Brevo)
  admin/             Admin auth, session, CSRF, rate limit, routes (D1)
  render-admin.js    Admin pages (D1)
migrations/          D1 schema migrations, applied in filename order
assets/              CSS, JavaScript, images (served at /css, /js, /img)
test/                Test suite
wrangler.jsonc       Worker configuration (bindings, vars, assets)
```

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars   # then fill in BREVO_API_KEY (and the admin keys once D1 is enabled)
npm run dev                      # http://127.0.0.1:8787
```

Run the tests:

```bash
npm test
```

## Secrets

`BREVO_API_KEY` is kept in GitHub Actions secrets. The deploy workflow copies it to the Worker as a Worker secret on every deploy, so you don't need to run `wrangler secret put` for it.

If you change the key, update the GitHub secret and push to `master` (or run the deploy workflow manually).

`CONTACT_FROM_EMAIL` is a plain variable in `wrangler.jsonc`. It must be a sender address that is verified in Brevo.

## Deployment

Pushing to `master` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. `npm test`
2. `wrangler deploy`

It needs two GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`: a token with Workers Scripts (Edit) and Account Settings (Read) permissions. Add D1 (Edit) once the blog is enabled
- `CLOUDFLARE_ACCOUNT_ID`

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs the tests on every pull request.

## Blog and admin (D1)

Blog and admin are off while the Worker has no `DB` binding. In that state `/blog`, `/blog/<slug>` and `/admin/*` return 404, the nav and footer hide the blog link, and old `blog.php` links redirect to the home page.

To turn them on:

1. Create the database and add the binding to `wrangler.jsonc`:
   ```jsonc
   "d1_databases": [
     { "binding": "DB", "database_name": "cheeptan-portfolio-blog", "database_id": "<id from wrangler d1 create>" }
   ]
   ```
2. Apply the migrations: `npm run db:migrate:remote`
3. Set the admin secrets:
   ```bash
   npx wrangler secret put ADMIN_PASSWORD     # the admin login password
   npx wrangler secret put SESSION_SECRET     # any long random string, used to sign admin sessions
   ```
4. Add a step to `deploy.yml` that runs `npx wrangler d1 migrations apply <name> --remote` before `wrangler deploy`
5. Add `D1 (Edit)` to the `CLOUDFLARE_API_TOKEN` permissions

Blog posts live in D1, not in git. To move posts from the old MySQL database, export the `blog_posts` table and import it into D1 with the same columns (the schema is in `migrations/0001_blog_posts.sql`).

The admin panel is protected by a password with a login rate limit (5 failed attempts per 15 minutes per IP, then a 15-minute lock). It is excluded from search engines by `robots.txt` and by a `noindex` meta tag.

## License

Personal project — not licensed for reuse.
