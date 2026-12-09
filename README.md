# Cheeptan Portfolio

Personal portfolio / resume site for **Cheeptana Yenlad** — IT Infrastructure & Operations Specialist.

**Live site:** https://cheeptan-portfolio.<your-subdomain>.workers.dev (set after the first deploy)

## Features

- Bilingual Thai / English with a persistent language switch (cookie-based)
- Working contact form, sent through the Brevo HTTP API
- Responsive layout, reviewed against WCAG accessibility basics
- Auto-deploys to Cloudflare Workers on every push to `master`
- One-page personal site: profile, experience, selected work, notes (shown when there are entries) and contact on `/`
- Only the home page is served here. Pages that depend on the old InfinityFree site (`portfolio`, `blog`, the PHP URLs) stay on `my-profile` and are not handled by this Worker

## Tech stack

- Cloudflare Workers (JavaScript ES modules), no framework and no build step
- Static assets (CSS, JS, images) served from `assets/` through the Workers assets binding
- Brevo HTTP API for contact-form email
- Tests with the Node.js built-in test runner (`node --test`)
- GitHub Actions for CI (tests on every PR) and deploy (tests, then `wrangler deploy`)

## Project structure

```
src/
  worker.js          Entry point: routing, language selection, legacy URL redirects
  personal-content.js  All one-page copy, split by language (th/en)
  render-personal.js Home page (the whole site), bento layout
  render.js          Shared helpers (esc, nl2br, supported languages)
  content.js         Copy used by the contact form replies (th/en)
  contact.js         Contact form handler (Brevo)
assets/              CSS, JavaScript, images (served at /css, /js, /img)
test/                Test suite
wrangler.jsonc       Worker configuration (bindings, vars, assets)
```

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars   # then fill in BREVO_API_KEY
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

- `CLOUDFLARE_API_TOKEN`: a token with Workers Scripts (Edit) and Account Settings (Read) permissions
- `CLOUDFLARE_ACCOUNT_ID`

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs the tests on every pull request.

## Blog and admin

Removed in the one-page version. The old blog and its admin panel (Cloudflare D1) are no longer in the code. The previous implementation is in git history on branch `cf-migrate/4-admin` if it is ever needed again.

## License

Personal project — not licensed for reuse.
