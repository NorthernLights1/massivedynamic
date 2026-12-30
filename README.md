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

Every push to `main` goes live. Cloudflare serves the committed `dist/` folder and runs no build, so rebuild first:

```bash
npm test && git add -A && git commit -m "Describe the change" && git push
```

The form needs two settings in Cloudflare (Workers & Pages > the project > Settings > Variables and Secrets).
Without them visitors see "Your request was not sent" and a WhatsApp link.

| Name | Value |
|---|---|
| `RESEND_API_KEY` (secret) | A Resend key allowed to send from `massivedynamic.dev` |
| `REQUEST_TO` (secret) | The email address that should receive requests |

Then add the site to Google Search Console and submit `https://massivedynamic.dev/sitemap.xml`.

Why it is built this way: [design](docs/superpowers/specs/2026-12-28-website-redesign-design.md).

## Adding a project

Add it to `WORK` (with a case study) or `SMALLER` in `src/work.mjs` and give it a `category` from `CATEGORIES`.
The home page and `/work/` pick it up. A new industry is one new line in `CATEGORIES`.

## The 3D film that opens the home page

`src/film.js` uses three.js. Visitors who stop movement, use the largest text, save data or have a very low screen get the same scenes as plain sections. The site build does not bundle it, so after a change run:

```sh
npx -y -p esbuild -p three sh -c 'NODE_PATH="$(dirname "$(dirname "$(command -v esbuild)")")" esbuild src/film.js --bundle --minify --format=esm --outfile=public/film/film.js'
```

## Movement on the home page

`src/motion.js` uses GSAP. After a change run the command above with `-p gsap` in place of `-p three`, `src/motion.js` as input and `public/film/motion.js` as output. The page works without it: visitors who ask for less movement, or save data, get the same content standing still.

## Accessibility options

The round button in the header sets text size, contrast, spacing and movement. `start` in `build.mjs` applies the saved choices before the page is drawn, `public/site.js` handles changes, and the looks are the `.size-*`, `.contrast`, `.spacing` and `.still` rules in `src/style.css`.
The `/accessibility/` page says what was checked. Keep it true when the site changes.
