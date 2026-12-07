# Cheeptan Portfolio

Personal portfolio / resume site for **Cheeptan Yenlad** — IT Infrastructure & Operations Specialist.

**Live site:** https://cheeptan-portfolio.<your-subdomain>.workers.dev (set after the first deploy)

## Features

- Bilingual Thai / English with a persistent language switch (cookie-based)
- Working contact form, sent through the Brevo HTTP API
- Blog stored in Cloudflare D1, with a password-protected `/admin` panel for writing and editing posts
- Login rate limit: an IP is locked for 15 minutes after 5 failed attempts within 15 minutes
- Responsive layout, reviewed against WCAG accessibility basics
- Auto-deploys to Cloudflare Workers on every push to `master`

## Tech stack

- Cloudflare Workers (JavaScript ES modules), no framework and no build step
- Cloudflare D1 (SQLite) for blog posts and login-attempt counters
- Static assets (CSS, JS, images) served from `assets/` through the Workers assets binding
- Brevo HTTP API for contact-form email
- Tests with the Node.js built-in test runner (`node --test`)
- GitHub Actions for CI (tests on every PR) and deploy (tests, D1 migrations, `wrangler deploy`)

## Project structure

```
src/
  worker.js          Entry point: routing, language selection, legacy URL redirects
  content.js         All site copy, split by language (th/en)
  render.js          Home and portfolio pages, shared layout
  render-blog.js     Blog list and post pages
  blog.js            Blog queries (D1)
  contact.js         Contact form handler (Brevo)
  admin/             Admin auth, session, CSRF, rate limit, routes
  render-admin.js    Admin pages
migrations/          D1 schema migrations, applied in filename order
assets/              CSS, JavaScript, images (served at /css, /js, /img)
test/                Test suite
wrangler.jsonc       Worker configuration (bindings, vars, assets)
```

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars   # then fill in ADMIN_PASSWORD, SESSION_SECRET, BREVO_API_KEY
npm run db:migrate:local         # create the local D1 schema
npm run dev                      # http://127.0.0.1:8787
```

Run the tests:

```bash
npm test
```

## Secrets

Set these once per environment (they are not stored in git):

```bash
npx wrangler secret put ADMIN_PASSWORD     # the admin login password (plain text, stored encrypted)
npx wrangler secret put SESSION_SECRET     # any long random string, used to sign admin sessions
npx wrangler secret put BREVO_API_KEY      # Brevo API key (SMTP & API > API keys)
```

`CONTACT_FROM_EMAIL` is a plain variable in `wrangler.jsonc`. It must be a sender address that is verified in Brevo.

## Deployment

Pushing to `master` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. `npm test`
2. `wrangler d1 migrations apply cheeptan-portfolio-blog --remote`
3. `wrangler deploy`

It needs two GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN`: a token with Workers Scripts (Edit), D1 (Edit) and Account Settings (Read) permissions
- `CLOUDFLARE_ACCOUNT_ID`

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs the tests on every pull request.

## Blog data

Blog posts live in D1, not in git. To move posts from the old MySQL database, export the `blog_posts` table and import it into D1 with the same columns (the schema is in `migrations/0001_blog_posts.sql`).

## Admin panel

Open `/admin` and log in with `ADMIN_PASSWORD`. Posts can be created, edited and deleted. Drafts are not shown on the public blog. The admin area is excluded from search engines by `robots.txt` and by a `noindex` meta tag.

## License

Personal project — not licensed for reuse.
