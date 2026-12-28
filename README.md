# Massive Dynamic website

The site at https://massivedynamic.dev: static pages in English and Amharic, plus one Cloudflare Pages function
that emails the request form.

## Change something

| What | Where |
|---|---|
| Phone, WhatsApp, form choices, budget ranges | `src/site.mjs` |
| Page text, both languages | `src/content.mjs` |
| Portfolio | `src/work.mjs` |
| Look | `src/style.css` |

```bash
npm run build   # writes dist/
npm test        # builds, then checks links, titles, translations and the form
```

No packages to install; needs Node 18 or newer.

## Publish

Run from this folder, so the `functions/` folder is included:

```bash
npm test && npx wrangler pages deploy dist --project-name <your Pages project>
```

The form needs two settings in Cloudflare (Workers & Pages > the project > Settings > Variables and Secrets).
Without them visitors see "Your request was not sent" and a WhatsApp link.

| Name | Value |
|---|---|
| `RESEND_API_KEY` (secret) | A Resend key allowed to send from `massivedynamic.dev` |
| `REQUEST_TO` (secret) | The email address that should receive requests |

Then add the site to Google Search Console and submit `https://massivedynamic.dev/sitemap.xml`.

Why it is built this way: [design](docs/superpowers/specs/2026-12-28-website-redesign-design.md).
