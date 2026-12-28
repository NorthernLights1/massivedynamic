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

Third version. The owner asked for a site based on apple.com and rejected two that only borrowed effects from it.

- **Structure:** apple.com's home page. Full-width tiles, then a two-column grid with thin white gaps. Each tile is a
  name, one line, one or two pill buttons and the product.
- **Product first:** real screens in drawn devices, never invented ones. A system without a screenshot gets an app icon.
- **Colour:** `#f5f5f7`, white and black. Cobalt `#1B59F8` from the brand sheet for links and buttons only.
- **Type:** the system font on Apple devices, Inter elsewhere, Noto Sans Ethiopic for Amharic.
- **Motion:** the laptop opens once on arrival and products settle in. Nothing follows the scroll.

## Calls made by the builder

- Case studies are English only; every other page is in both languages.
- The form works without JavaScript.
- Email goes through Resend, already used by SuqRx on this domain. Recipient and key are Cloudflare settings, not code.
- Budget ranges are proposed values for the owner to change (`src/site.mjs`).
