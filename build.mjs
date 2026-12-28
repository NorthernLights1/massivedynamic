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
  logo: `${SITE}/icon.png`,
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
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/icon.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/${lang === "am" ? "ethiopic" : "inter"}.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js")</script>
<link rel="stylesheet" href="/style.css">
<script src="/site.js" defer onerror="document.documentElement.classList.remove('js')"></script>
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap">
<a class="brand" href="${b}/"><img src="/img/logo.webp" width="675" height="168" alt="Massive Dynamic"></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t.nav.menu}</button>
<nav id="nav" aria-label="${t.nav.menu}">${nav}<a href="${switchTo}" hreflang="${other}" lang="${other}">${other === "am" ? "አማርኛ" : "English"}</a></nav>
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
</form>`;
}

const contactButtons = (lang) =>
  `<p class="actions"><a class="btn" href="${WHATSAPP}">${T[lang].whatsappLong}</a><a class="btn quiet" href="tel:${PHONE}">${T[lang].call} ${PHONE_LABEL}</a></p>`;

// The papers these systems take over from. Decoration only, so hidden from screen readers.
const papers = {
  card: `<div class="paper card"><b>Patient card</b><span class="no">No. 1204</span><dl><dt>Name</dt><dd>Hana Tesfaye</dd><dt>Phone</dt><dd>0900 000 010</dd><dt>City</dt><dd>Mekelle</dd></dl></div>`,
  slip: `<div class="paper slip"><b>Bar slip</b><span class="no">BR-00412</span><table><tr><td>2</td><td>Lager beer</td></tr><tr><td>1</td><td>Ambo</td></tr><tr><td>3</td><td>Macchiato</td></tr></table><p>Table 7, Kaleb</p></div>`,
  consignment: `<div class="paper note"><b>Consignment note</b><span class="no">CN-0087</span><table><tr><th>Item</th><th>Expiry</th><th>Qty</th></tr><tr><td>Amoxicillin 500 mg</td><td>06/2027</td><td>40</td></tr><tr><td>Paracetamol 500 mg</td><td>11/2027</td><td>120</td></tr><tr><td>Exam gloves, M</td><td></td><td>25</td></tr></table></div>`,
  ledger: `<div class="paper card"><b>Stock ledger</b><span class="no">Page 31</span><table><tr><th>Item</th><th>In</th><th>Out</th><th>Expiry</th></tr><tr><td>Ibuprofen</td><td>90</td><td>31</td><td>04/2027</td></tr><tr><td>Amoxicillin</td><td>60</td><td>42</td><td><mark>02/2027</mark></td></tr><tr><td>ORS sachets</td><td>200</td><td>155</td><td>09/2027</td></tr></table></div>`,
};

// The opening scene: each paper flies into the phone and becomes one row.
const phone = (p) => `<div class="device"><div class="screen"><p class="day">${p.today}</p>
<div class="total"><span>${p.sales}</span><b>${p.total}</b><i class="bars">${[38, 52, 44, 66, 58, 81, 100].map((h) => `<i style="--h:${h}%"></i>`).join("")}</i></div>
${p.rows.map(([a, c, d], i) => `<div class="row r${i + 1}"><i></i><span><b>${a}</b>${c}</span><em>${d}</em></div>`).join("")}</div></div>`;

const caseLink = (lang, w) => `/work/${w.slug}/`;
const picture = (w, eager) => {
  if (!w.image) return `<div class="visual drawn" aria-hidden="true">${papers[w.paper]}</div>`;
  const img = `<img src="/img/${w.image.file}.webp" width="${w.image.w}" height="${w.image.h}" alt="${esc(w.image.alt)}"${eager ? "" : ' loading="lazy"'}>`;
  return `<div class="visual">${w.image.phone ? `<div class="device">${img}</div>` : `<div class="window">${img}</div>`}</div>`;
};

const sheet = (lang, w, tag = "h3") => `<article class="sheet ${w.world}"><div class="sheet-text">
<p class="kind">${esc(w.kind[lang])}</p><${tag}>${esc(w.name)}</${tag}><p>${esc(w.summary[lang])}</p>
<p><a class="btn" href="${caseLink(lang, w)}" aria-label="${T[lang].readCase}: ${esc(w.name)}">${T[lang].readCase}</a>${T[lang].englishOnly ? ` <small>${T[lang].englishOnly}</small>` : ""}</p></div>${picture(w)}</article>`;

const icons = [
  "M5 20V10M12 20V4M19 20v-7",
  "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  "M4 7h16v11H4zM4 11h16M8 15h3",
  "M4 5h2l2 10h10l2-7H7M9 19h.01M17 19h.01",
  "M4 5h16v11H4zM9 20h6M12 16v4",
  "M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5",
];
const picker = (lang) => {
  const k = T[lang].pick;
  return `<section class="picker" data-wa="${WHATSAPP}" data-text="${esc(k.text)}" data-none="${esc(k.none)}" data-few="${esc(k.few)}" data-many="${esc(k.many)}"><div class="wrap">
<h2>${k.h}</h2><p class="lead">${k.lead}</p>
<div class="tiles">${k.items.map(([name, text], i) => `<label class="tile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><input type="checkbox" role="switch" value="${esc(name)}"${i < 2 ? " checked" : ""}><b>${name}</b><span>${text}</span></label>`).join("")}</div>
<p class="verdict"><span aria-live="polite">${k.few}</span> <a class="btn" href="${WHATSAPP}">${k.ask}</a></p></div></section>`;
};

const talk = (lang, chosen, tag = "h2") => `<section class="talk"><div class="wrap"><div><img class="mark" src="/img/mark.webp" width="466" height="367" alt="" loading="lazy"><${tag}>${tag === "h1" ? T[lang].contact.h1 : T[lang].home.contactH}</${tag}><p class="lead">${T[lang].contact.lead}</p>${contactButtons(lang)}</div>${form(lang, chosen)}</div></section>`;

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
    body: `<section class="hero" data-scene><div class="stage">
<div class="hero-copy"><h1>${h.h1}</h1><p class="lead">${h.lead}</p><p class="actions"><a class="btn" href="${WHATSAPP}">${t.whatsappLong}</a><a class="btn quiet" href="${b}/contact/">${t.quote}</a></p></div>
<p class="hero-after">${h.after}</p>
<div class="props" aria-hidden="true">${phone(h.phone)}${papers.consignment}${papers.card}${papers.slip}</div>
</div></section>
<section class="wrap" id="services"><h2 class="say" data-read>${h.say.split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ")}</h2>
<div class="ways">${h.ways.map(([slug, name, text, link]) => `<a class="rise" href="${b}/services/${slug}/"><h3>${name}</h3><p>${text}</p><span class="more">${link}</span></a>`).join("")}
<a class="rise wide" href="${b}/services/cloud-it-support-ethiopia/"><h3>${h.waysNote[2]}</h3><p>${h.waysNote[0]} ${h.waysNote[1]}</p></a></div></section>
<section class="works"><div class="wrap"><h2>${h.workH}</h2><p class="lead">${h.workLead}</p></div>
<div class="stack">${WORK.map((w) => sheet(lang, w)).join("\n")}</div>
<p class="wrap center"><a class="btn quiet" href="${b}/work/">${t.seeWork}</a></p></section>
${picker(lang)}
<section class="wrap steps"><h2>${h.stepsH}</h2><ol data-read>${h.steps.map(([a, c]) => `<li class="rise"><h3>${a}</h3><p>${c}</p></li>`).join("")}</ol></section>
${talk(lang)}`,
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
<section class="wrap bento">${s.sections.map(([title, items]) => `<div class="rise"><h2>${title}</h2>${list(items)}</div>`).join("")}${s.after ? `<p class="lead wide rise">${s.after}</p>` : ""}</section>
${chosen === "erp" ? picker(lang) : ""}
<section class="works"><div class="wrap"><h2>${h.workH}</h2></div><div class="grid">${s.related.map((r) => sheet(lang, WORK.find((w) => w.slug === r))).join("\n")}</div></section>
<section class="wrap faq"><h2>${s.faqH}</h2>${s.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
${talk(lang, chosen)}`,
    });
  }

  page(lang, "/work/", {
    ...t.work,
    ld: [crumbs([["Massive Dynamic", `${b}/`], [t.nav.work, `${b}/work/`]])],
    body: `<section class="wrap intro"><h1>${t.work.h1}</h1><p class="lead">${t.work.lead}</p></section>
<section class="works"><div class="grid">${WORK.map((w) => sheet(lang, w, "h2")).join("\n")}</div></section>
<section class="wrap"><h2>${t.work.smallerH}</h2><div class="bento">${SMALLER.map((s) => `<div class="rise"><h3>${s.name[lang]}</h3><p>${s.text[lang]}</p></div>`).join("")}</div>${contactButtons(lang)}</section>`,
  });

  page(lang, "/contact/", {
    ...t.contact,
    ld: [business],
    body: talk(lang, undefined, "h1"),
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
    body: `<article class="case"><header class="sheet ${w.world}"><div class="sheet-text"><p class="kind">${esc(w.kind.en)}</p><h1>${esc(w.name)}</h1><p>${esc(w.summary.en)}</p></div>${picture(w, true)}</header>
<dl class="facts wrap">${w.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
<div class="wrap story"><h2>${c.problem}</h2><p class="lead">${esc(w.problem)}</p></div>
<div class="wrap story"><h2>${c.built}</h2>${list(w.built)}<p>${esc(w.note)}</p></div>
<div class="wrap story end"><h2>${c.cta}</h2>${contactButtons("en")}<p><a href="/contact/">${T.en.quote}</a></p><p><a href="/work/">${c.back}</a></p></div></article>`,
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
