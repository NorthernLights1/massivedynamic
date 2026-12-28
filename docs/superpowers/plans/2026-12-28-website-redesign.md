# Website Redesign Implementation Plan

**Goal:** Replace the placeholder page with a bilingual marketing site and a request form that reaches the owner.

**Architecture:** `node build.mjs` turns content modules into static HTML in `dist/`. One Cloudflare Pages function
receives the form and sends it through Resend.

**Tech Stack:** Node 18+, no dependencies. Tests use `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-28-website-redesign-design.md`

## Global Constraints

- Phone `+251966923563`; WhatsApp `https://wa.me/251966923563`; site `https://massivedynamic.dev`.
- No client names. No invented results.
- Secrets and the recipient address never appear in the repo.

## Review Focus

- Phone typed as `0966...`, `+251 966...` or with dashes: accepted, and the WhatsApp reply link is right.
- Resend down or not configured: the visitor is told it did not send and gets a WhatsApp link holding their message.
- HTML or line breaks in the name: harmless in the email and the error page.
- Amharic text: survives form, email and WhatsApp link.
- Unknown address: a real 404, not the homepage.

## Tasks

- [ ] **1. Request function.** `functions/api/request.js` exports `onRequestPost({request, env})`,
  `normalisePhone(raw)`. Test: `test/request.test.mjs`, covering the first four Review Focus lines, the honeypot, and
  a post from another site.
- [ ] **2. Pages and build.** `src/site.mjs` (constants), `src/content.en.mjs`, `src/content.am.mjs`, `src/work.mjs`,
  `src/layout.mjs`, `src/style.css`, `build.mjs`. Test: `test/build.test.mjs` checks every internal link resolves, every
  page has a unique title and description, language links are reciprocal, structured data parses, and no
  placeholder or client name appears.
- [ ] **3. Look check.** Screenshots at phone and desktop width in both languages.
- [ ] **4. README.** How to build, set the two settings, and publish.
