# Massive Dynamic website: design

Approved in conversation on 2026-12-28.

## Intent

Win clients in Ethiopia. A visitor should understand what the firm does, see real work, and get in touch by
WhatsApp, phone or a request form.

**Lead offer:** custom software. **Second:** choosing and implementing ready-made systems (ERP, accounting, HR,
assets, learning). **Third:** cloud and IT support.

## Goals

- Home, three service pages, portfolio with five case studies, contact page.
- Call and WhatsApp (+251 966 923 563) always on screen on phones.
- Request form: name, phone, service, budget range, message. Delivered by email, with WhatsApp as the alternative.
- Search: one page per service aimed at Ethiopian searches, English and Amharic, business details for Google,
  real sitemap and robots files, fast on mobile data.

## Anti-goals

- No invented clients, results, testimonials, partnerships or office address.
- No client named without the owner's OK. Screenshots use sample data only.
- Not published: confidential or unfinished projects, bids, coursework, forks.

## Approaches

1. **Small Node build script, static pages, one Cloudflare Pages function (chosen).** No dependencies, stays on the
   current host, very small pages. Trade-off: content changes are made in files, not in an admin screen.
2. **Astro or Next.js.** Nicer for a big team, but adds a dependency tree for about 18 static pages.
3. **WordPress.** Has an admin screen, but needs paid hosting, updates and security care, and is slower on mobile data.

## Look

The projects share one theme: each takes over from a paper record. The page is built from that.

- **Signature:** a stack of the paper records the software replaces (clinic card, bar slip, consignment note), drawn in HTML.
- **Colour:** carbon-copy receipt books and stamp ink. Ink `#1c1650`, stamp violet `#4a2fbd`, white `#ffffff`,
  copy pink `#ffd3de`, copy yellow `#ffe98f`, copy blue `#cfe4ff`.
- **Type:** Archivo (one family, narrow bold for headings) and Noto Sans Ethiopic for Amharic. Self-hosted.
- **Layout:** left aligned, few boxes, colour used in large flat sheets. No scroll animation.

## Calls made by the builder

- Case studies are English only; every other page is in both languages.
- The form works without JavaScript.
- Email goes through Resend, already used by SuqRx on this domain. Recipient and key are Cloudflare settings, not code.
- Budget ranges are proposed values for the owner to change (`src/site.mjs`).
