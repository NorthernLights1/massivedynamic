// Turns src/ and public/ into dist/. Run: npm run build
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { T } from "./src/content.mjs";
import { SMALLER, WORK } from "./src/work.mjs";
import { BUDGETS, PHONE, PHONE_LABEL, SERVICES, SITE, WHATSAPP, esc } from "./src/site.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
cpSync(join(root, "public"), dist, { recursive: true });
cpSync(join(root, "src/style.css"), join(dist, "style.css"));

const base = (lang) => (lang === "am" ? "/am" : "");
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const pages = [];

const business = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE}/#business`,
  name: "Massive Dynamic",
  alternateName: "ማሲቭ ዳይናሚክ",
  url: `${SITE}/`,
  image: `${SITE}/og.png`,
  telephone: PHONE,
  address: { "@type": "PostalAddress", addressCountry: "ET" },
  areaServed: { "@type": "Country", name: "Ethiopia" },
  knowsLanguage: ["en", "am"],
  description: T.en.home.desc,
};

/** path is language-neutral ("/work/"); both=false means the page exists in English only. */
function page(lang, path, { title, desc, body, ld = [], both = true, index = true }) {
  const t = T[lang];
  const b = base(lang);
  const url = `${SITE}${b}${path}`;
  const other = lang === "en" ? "am" : "en";
  const switchTo = both ? `${base(other)}${path}` : "/am/work/";
  const alternates = both && index
    ? `<link rel="alternate" hreflang="en" href="${SITE}${path}"><link rel="alternate" hreflang="am" href="${SITE}/am${path}"><link rel="alternate" hreflang="x-default" href="${SITE}${path}">`
    : "";
  const nav = [["services", `${b}/#services`], ["work", `${b}/work/`], ["contact", `${b}/contact/`]]
    .map(([k, href]) => `<a href="${href}"${href === `${b}${path}` ? ' aria-current="page"' : ""}>${t.nav[k]}</a>`)
    .join("");
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | Massive Dynamic</title>
<meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}${alternates}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Massive Dynamic">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:locale" content="${lang === "am" ? "am_ET" : "en_US"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#4a2fbd">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/${lang === "am" ? "ethiopic" : "archivo"}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap">
<a class="brand" href="${b}/">Massive Dynamic</a>
<nav aria-label="${t.nav.menu}">${nav}<a href="${switchTo}" hreflang="${other}" lang="${other}">${other === "am" ? "አማርኛ" : "English"}</a></nav>
<a class="tel" href="tel:${PHONE}">${PHONE_LABEL}</a>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="wrap">
<div><strong>Massive Dynamic</strong><p>${t.footer}</p></div>
<ul>${Object.entries(t.services).map(([slug, s]) => `<li><a href="${b}/services/${slug}/">${s.name}</a></li>`).join("")}</ul>
<ul><li><a href="tel:${PHONE}">${PHONE_LABEL}</a></li><li><a href="${WHATSAPP}">WhatsApp</a></li><li><a href="${b}/contact/">${t.quote}</a></li></ul>
</div></footer>
<div class="bar"><a href="tel:${PHONE}">${t.call}</a><a href="${WHATSAPP}">${t.whatsapp}</a></div>
</body>
</html>
`;
  const file = path === "/404" ? "404.html" : join(b, path, "index.html");
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), html);
  if (index) pages.push({ url, both, path });
}

const options = (set, lang) => Object.entries(set).map(([k, v]) => `<option value="${k}">${esc(v[lang])}</option>`).join("");

function form(lang, chosen) {
  const f = T[lang].form;
  const services = options(SERVICES, lang).replace(`value="${chosen}"`, `value="${chosen}" selected`);
  return `<form class="request" method="post" action="/api/request" data-wa="${WHATSAPP}">
<input type="hidden" name="lang" value="${lang}">
<p class="trap" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></p>
<p><label for="f-name">${f.name}</label><input id="f-name" name="name" autocomplete="name" maxlength="100" required></p>
<p><label for="f-phone">${f.phone}</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" placeholder="09…" required></p>
<p><label for="f-service">${f.service}</label><select id="f-service" name="service">${services}</select></p>
<p><label for="f-budget">${f.budget}</label><select id="f-budget" name="budget">${options(BUDGETS, lang)}</select></p>
<p class="wide"><label for="f-message">${f.message}</label><textarea id="f-message" name="message" rows="5" maxlength="4000" required></textarea></p>
<p class="wide actions"><button class="btn">${f.send}</button> <button class="btn quiet" type="button" data-send-wa hidden>${f.wa}</button></p>
<p class="wide small">${f.privacy}</p>
</form><script src="/form.js" defer></script>`;
}

const contactButtons = (lang) =>
  `<p class="actions"><a class="btn" href="${WHATSAPP}">${T[lang].whatsappLong}</a><a class="btn quiet" href="tel:${PHONE}">${T[lang].call} ${PHONE_LABEL}</a></p>`;

// The papers these systems take over from. Decoration only, so hidden from screen readers.
const papers = {
  card: `<div class="paper card"><b>Patient card</b><span class="no">No. 1204</span><dl><dt>Name</dt><dd>Hana Tesfaye</dd><dt>Phone</dt><dd>0900 000 010</dd><dt>City</dt><dd>Mekelle</dd></dl></div>`,
  slip: `<div class="paper slip"><b>Bar slip</b><span class="no">BR-00412</span><table><tr><td>2</td><td>Lager beer</td></tr><tr><td>1</td><td>Ambo</td></tr><tr><td>3</td><td>Macchiato</td></tr></table><p>Table 7, Kaleb</p></div>`,
  consignment: `<div class="paper note"><b>Consignment note</b><span class="no">CN-0087</span><table><tr><th>Item</th><th>Expiry</th><th>Qty</th></tr><tr><td>Amoxicillin 500 mg</td><td>06/2027</td><td>40</td></tr><tr><td>Paracetamol 500 mg</td><td>11/2027</td><td>120</td></tr><tr><td>Exam gloves, M</td><td></td><td>25</td></tr></table></div>`,
  ledger: `<div class="paper card"><b>Stock ledger</b><span class="no">Page 31</span><table><tr><th>Item</th><th>In</th><th>Out</th><th>Expiry</th></tr><tr><td>Amoxicillin</td><td>60</td><td>42</td><td>02/2027</td></tr><tr><td>ORS sachets</td><td>200</td><td>155</td><td>09/2027</td></tr><tr><td>Ibuprofen</td><td>90</td><td>31</td><td>04/2027</td></tr></table></div>`,
};
const stamp = `<div class="stamp" lang="am">ተመዝግቧል</div>`;

const caseLink = (lang, w) => `/work/${w.slug}/`;
const picture = (w, eager) =>
  w.image
    ? `<img src="/img/${w.image.file}.webp" width="${w.image.w}" height="${w.image.h}" alt="${esc(w.image.alt)}"${eager ? "" : ' loading="lazy"'}>`
    : `<div aria-hidden="true">${papers[w.paper]}</div>`;

const workItem = (lang, w) => `<article class="work">
<div class="shot${w.image?.phone ? " phone" : ""}${w.image ? "" : " drawn"}">${picture(w)}</div>
<div><h3><a href="${caseLink(lang, w)}">${esc(w.name)}</a></h3><p class="kind">${esc(w.kind[lang])}</p><p>${esc(w.summary[lang])}</p>
<p><a href="${caseLink(lang, w)}" aria-label="${T[lang].readCase}: ${esc(w.name)}">${T[lang].readCase}</a> ${T[lang].englishOnly}</p></div>
</article>`;

const crumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});

for (const lang of ["en", "am"]) {
  const t = T[lang];
  const b = base(lang);
  const h = t.home;

  page(lang, "/", {
    ...h,
    ld: [business],
    body: `<section class="hero"><div class="wrap">
<div><h1>${h.h1}</h1><p class="lead">${h.lead}</p>${contactButtons(lang)}<p><a href="${b}/contact/">${t.quote}</a></p></div>
<div class="stack" aria-hidden="true">${papers.consignment}${papers.card}${papers.slip}${stamp}</div>
</div></section>
<section class="wrap" id="services"><h2>${h.waysH}</h2>
<div class="ways">${h.ways.map(([slug, name, text, link]) => `<div><h3>${name}</h3><p>${text}</p><p><a href="${b}/services/${slug}/">${link}</a></p></div>`).join("")}</div>
<p class="also"><strong>${h.waysNote[0]}</strong> ${h.waysNote[1]} <a href="${b}/services/cloud-it-support-ethiopia/">${h.waysNote[2]}</a></p></section>
<section class="wrap"><h2>${h.workH}</h2><p class="lead">${h.workLead}</p>
${WORK.slice(0, 3).map((w) => workItem(lang, w)).join("\n")}
<p><a class="btn quiet" href="${b}/work/">${t.seeWork}</a></p></section>
<section class="steps"><div class="wrap"><h2>${h.stepsH}</h2><ol>${h.steps.map(([a, c]) => `<li><h3>${a}</h3><p>${c}</p></li>`).join("")}</ol></div></section>
<section class="wrap talk"><div><h2>${h.contactH}</h2><p>${t.contact.lead}</p>${contactButtons(lang)}</div>${form(lang)}</section>`,
  });

  for (const [slug, s] of Object.entries(t.services)) {
    const path = `/services/${slug}/`;
    const chosen = { "custom-software-development-ethiopia": "custom", "erp-implementation-ethiopia": "erp" }[slug] ?? "cloud";
    page(lang, path, {
      ...s,
      ld: [
        { "@context": "https://schema.org", "@type": "Service", name: s.h1, description: s.desc, url: `${SITE}${b}${path}`, areaServed: { "@type": "Country", name: "Ethiopia" }, provider: { "@type": "ProfessionalService", "@id": business["@id"], name: business.name, telephone: PHONE } },
        crumbs([["Massive Dynamic", `${b}/`], [s.name, `${b}${path}`]]),
      ],
      body: `<section class="wrap intro"><h1>${s.h1}</h1><p class="lead">${s.lead}</p>${contactButtons(lang)}</section>
<section class="wrap cols">${s.sections.map(([title, items]) => `<div><h2>${title}</h2>${list(items)}</div>`).join("")}</section>
${s.after ? `<section class="wrap"><p class="lead">${s.after}</p></section>` : ""}
<section class="wrap"><h2>${h.workH}</h2>${s.related.map((r) => workItem(lang, WORK.find((w) => w.slug === r))).join("\n")}</section>
<section class="wrap faq"><h2>${s.faqH}</h2>${s.faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("")}</section>
<section class="wrap talk"><div><h2>${h.contactH}</h2><p>${t.contact.lead}</p></div>${form(lang, chosen)}</section>`,
    });
  }

  page(lang, "/work/", {
    ...t.work,
    ld: [crumbs([["Massive Dynamic", `${b}/`], [t.nav.work, `${b}/work/`]])],
    body: `<section class="wrap intro"><h1>${t.work.h1}</h1><p class="lead">${t.work.lead}</p></section>
<section class="wrap">${WORK.map((w) => workItem(lang, w).replaceAll("h3>", "h2>")).join("\n")}</section>
<section class="wrap"><h2>${t.work.smallerH}</h2><div class="cols">${SMALLER.map((s) => `<div><h3>${s.name[lang]}</h3><p>${s.text[lang]}</p></div>`).join("")}</div>${contactButtons(lang)}</section>`,
  });

  page(lang, "/contact/", {
    ...t.contact,
    ld: [business],
    body: `<section class="wrap talk intro"><div><h1>${t.contact.h1}</h1><p class="lead">${t.contact.lead}</p>${contactButtons(lang)}</div>${form(lang)}</section>`,
  });

  page(lang, "/contact/sent/", {
    ...t.sent,
    index: false,
    body: `<section class="wrap intro"><h1>${t.sent.h1}</h1><p class="lead">${t.sent.lead}</p>${contactButtons(lang)}</section>`,
  });
}

const c = T.en.caseLabels;
for (const w of WORK) {
  const path = caseLink("en", w);
  page("en", path, {
    title: w.title,
    desc: w.desc,
    both: false,
    ld: [crumbs([["Massive Dynamic", "/"], ["Work", "/work/"], [w.name, path]])],
    body: `<article class="wrap case"><p><a href="/work/">${c.back}</a></p><h1>${esc(w.name)}</h1><p class="lead">${esc(w.kind.en)}. ${esc(w.summary.en)}</p>
<div class="case-top"><div class="shot${w.image?.phone ? " phone" : ""}${w.image ? "" : " drawn"}">${picture(w, true)}</div>
<dl class="facts">${w.facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>
<h2>${c.problem}</h2><p>${esc(w.problem)}</p><h2>${c.built}</h2>${list(w.built)}<p>${esc(w.note)}</p>
<h2>${c.cta}</h2>${contactButtons("en")}<p><a href="/contact/">${T.en.quote}</a></p></article>`,
  });
}

page("en", "/404", {
  title: "Page not found",
  desc: "This page does not exist.",
  index: false,
  both: false,
  body: `<section class="wrap intro"><h1>This page does not exist</h1><p class="lead">The address may have changed. <a href="/">Go to the home page</a> or <a href="/work/">see our work</a>.</p><p lang="am">ይህ ገጽ የለም። <a href="/am/">ወደ መነሻ ገጽ ይሂዱ</a></p></section>`,
});

writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map((p) => `<url><loc>${p.url}</loc>${p.both ? `<xhtml:link rel="alternate" hreflang="en" href="${SITE}${p.path}"/><xhtml:link rel="alternate" hreflang="am" href="${SITE}/am${p.path}"/>` : ""}</url>`).join("\n")}
</urlset>
`,
);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into dist/`);
