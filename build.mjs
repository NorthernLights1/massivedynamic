// Turns src/ and public/ into dist/. Run: npm run build
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { normalisePhone } from "./functions/api/request.js";
import { T } from "./src/content.mjs";
import { CATEGORIES, SMALLER, WORK } from "./src/work.mjs";
import { BUDGETS, PHONE, PHONE_LABEL, SERVICES, SITE, WHATSAPP, esc } from "./src/site.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
cpSync(join(root, "public"), dist, { recursive: true });
cpSync(join(root, "src/style.css"), join(dist, "style.css"));
// The form checks phone numbers with the same rule as the server.
writeFileSync(join(dist, "site.js"), `${normalisePhone}\n${readFileSync(join(root, "public/site.js"), "utf8")}`);

// Browsers keep these files for hours, so the address changes whenever the content does.
const fresh = (html) => html.replace(/(\/(?:style\.css|site\.js|og\.png|img\/[\w-]+\.webp|film\/[\w-]+\.(?:js|webp)))"/g, (_, file) =>
  `${file}?v=${createHash("sha256").update(readFileSync(join(dist, file))).digest("hex").slice(0, 8)}"`);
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
function page(lang, path, { title, desc, body, ld = [], both = true, index = true, film = false }) {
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
<html lang="${lang}"${film ? ' data-film="/film/film.js"' : ""}>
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
<meta name="theme-color" content="#0b132b">
<link rel="icon" href="/icon.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/${lang === "am" ? "ethiopic" : "inter"}.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js"${film ? ', ...(matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType) ? [] : ["film"])' : ""})</script>
<link rel="stylesheet" href="/style.css">
<script src="/site.js" defer onerror="document.documentElement.classList.remove('js', 'film')"></script>
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap">
<a class="brand" href="${b}/"><img src="/img/logo-light.webp" width="658" height="168" alt="Massive Dynamic"></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t.nav.menu}"><i></i><i></i></button>
<nav id="nav" aria-label="${t.nav.menu}">${nav}<a href="${switchTo}" hreflang="${other}" lang="${other}">${other === "am" ? "አማርኛ" : "English"}</a><a class="tel" href="tel:${PHONE}">${PHONE_LABEL}</a></nav>
<a class="btn mini" href="${WHATSAPP}">${t.whatsapp}</a>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="wrap">
<div><strong>Massive Dynamic</strong><p>${t.footer}</p></div>
<ul>${Object.entries(t.services).map(([slug, s]) => `<li><a href="${b}/services/${slug}/">${s.name}</a></li>`).join("")}</ul>
<ul><li><a href="tel:${PHONE}">${PHONE_LABEL}</a></li><li><a href="${WHATSAPP}">WhatsApp</a></li><li><a href="${b}/contact/">${t.quote}</a></li></ul>
</div></footer>
</body>
</html>
`;
  const file = path === "/404" ? "404.html" : join(b, path, "index.html");
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), fresh(html));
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
<p><label for="f-phone">${f.phone}</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" placeholder="09…" aria-describedby="f-phone-error" required><span class="error" id="f-phone-error" role="alert" data-text="${esc(f.phoneError)}"></span></p>
<p><label for="f-service">${f.service}</label><select id="f-service" name="service">${services}</select></p>
<p><label for="f-budget">${f.budget}</label><select id="f-budget" name="budget">${options(BUDGETS, lang)}</select></p>
<p class="wide"><label for="f-message">${f.message}</label><textarea id="f-message" name="message" rows="5" maxlength="4000" required></textarea></p>
<p class="wide actions"><button class="btn">${f.send}</button> <button class="btn quiet" type="button" data-send-wa hidden>${f.wa}</button></p>
<p class="wide small">${f.privacy}</p>
</form>`;
}

const contactButtons = (lang) =>
  `<p class="actions"><a class="btn" href="${WHATSAPP}">${T[lang].whatsappLong}</a><a class="btn quiet" href="tel:${PHONE}">${T[lang].call} ${PHONE_LABEL}</a></p>`;

const caseLink = (w) => `/work/${w.slug}/`;
const shot = (i, eager) => `<img src="/img/${i.file}.webp" width="${i.w}" height="${i.h}" alt="${esc(i.alt)}"${eager ? "" : ' loading="lazy"'}>`;
const device = (i, eager) => `<div class="${i.device} ${i.file}"><div class="glass">${shot(i, eager)}</div></div>`;
const glyph = (i) => `<svg class="glyph" viewBox="0 0 48 48" aria-hidden="true"><path transform="translate(12 12)" d="${icons[i]}"/></svg>`;
const work = (slug) => WORK.find((w) => w.slug.startsWith(slug));

/** One apple-style tile: name, one line, buttons, product. */
const tile = ({ name, line, links, art, dark, cls = "", tag = "h2", note = "" }) => `<article class="tile ${cls}${dark ? " dark" : ""}">
<div class="tile-text"><${tag}>${name}</${tag}><p>${line}</p>${links ? `<p class="actions">${links}</p>` : ""}${note ? `<small>${note}</small>` : ""}</div>
<div class="art">${art}</div></article>`;
const workTile = (lang, w, tag) => tile({
  name: esc(w.name), line: esc(w.line[lang]), dark: w.dark, tag, note: T[lang].englishOnly,
  links: `<a class="btn" href="${caseLink(w)}" aria-label="${T[lang].learn}: ${esc(w.name)}">${T[lang].learn}</a>`,
  art: w.image ? device(w.image) : glyph(w.icon),
});
const smallTile = (lang, w, tag) => tile({ name: w.name[lang], line: w.text[lang], tag, links: "", art: glyph(w.icon) });

/** Industries that have at least one project, in the order of CATEGORIES. */
const industries = Object.entries(CATEGORIES)
  .map(([key, c]) => ({ key, ...c, work: WORK.filter((w) => w.category === key), small: SMALLER.filter((w) => w.category === key) }))
  .filter((c) => c.work.length + c.small.length);

const filmPictures = ["suqrx", null, "servepoint", null];
const filmScenes = [[0, 0.35], [0.5, 0.64], [0.73, 0.86], [0.92, 1]];
const film = (lang) => `<div class="track"><div class="stage"><canvas aria-hidden="true"></canvas>
${T[lang].film.map(([title, text], i) => {
  const img = filmPictures[i] && work(filmPictures[i]).image;
  return `<section class="beat${i === 1 ? " side" : ""}" data-from="${filmScenes[i][0]}" data-to="${filmScenes[i][1]}"><h2>${title}</h2><p>${text}</p>${i === 3 ? contactButtons(lang) : ""}${img ? device(img) : ""}</section>`;
}).join("\n")}
</div></div>`;

/** Small working samples of three products. public/site.js makes them respond. */
const samples = {
  servepoint: ({ add, table, total, pay, drawer, unit, items }) => `<div class="sample till">
<div class="keys" role="group" aria-label="${add}"><p>${add}</p>${items.map(([name, price]) => `<button type="button">${name}<span>${price} ${unit}</span></button>`).join("")}</div>
<div class="bill"><p><strong>${table}</strong></p><ul>${items.map(([name, price, n]) => `<li data-price="${price}"${n ? "" : " hidden"}><span><b>${n}</b> × ${name}</span><span class="sum">${price * n}</span></li>`).join("")}</ul>
<p class="total"><span>${total}</span><output><b>${items.reduce((sum, [, price, n]) => sum + price * n, 0)}</b> ${unit}</output></p><button type="button" class="btn">${pay}</button>
<p class="drawer"><span>${drawer}</span><output><b>0</b> ${unit}</output></p></div></div>`,
  suqrx: ({ move, today, one, many, states, items }) => `<div class="sample shelf" data-words="${esc(JSON.stringify([today, one, many, ...states]))}">
<label for="months">${move}</label><output for="months">${today}</output><input id="months" type="range" min="0" max="12" value="0" aria-valuetext="${today}">
<ul>${items.map(([name, left]) => `<li data-left="${left}" data-state="${left > 3 ? 0 : 1}" style="--left:${left / 14}"><span>${name}</span><b>${states[left > 3 ? 0 : 1]}</b><i></i></li>`).join("")}</ul></div>`,
  clinic: ({ label, hint, none, items }) => `<div class="sample finder"><label for="patient">${label}</label><input id="patient" type="search" autocomplete="off" spellcheck="false" placeholder="${hint}">
<ul>${items.map(([card, name]) => `<li><b>${card}</b> ${name}</li>`).join("")}</ul><p role="status" data-none="${none}"></p></div>`,
};

/** One project on the home page: how it was done before, how it is now, and a sample to try. */
const change = (lang, slug, key) => {
  const t = T[lang], w = work(slug);
  return `<article class="change ${key}-band"><div class="wrap"><div><h3>${esc(w.name)}</h3>
<dl><dt>${t.before}</dt><dd>${esc(w.before[lang])}</dd><dt>${t.now}</dt><dd class="now">${esc(w.line[lang])}</dd></dl>
${w.status ? `<p class="small">${esc(w.status[lang])}</p>` : ""}<a href="${caseLink(w)}" aria-label="${t.readCase}: ${esc(w.name)}">${t.readCase}</a> ${t.englishOnly}</div>
${samples[slug](t.samples[key])}</div></article>`;
};

const icons = [
  "M5 20V10M12 20V4M19 20v-7",
  "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  "M4 7h16v11H4zM4 11h16M8 15h3",
  "M4 5h2l2 10h10l2-7H7M9 19h.01M17 19h.01",
  "M4 5h16v11H4zM9 20h6M12 16v4",
  "M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5",
  "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500z",
  "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4",
  "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18c5-5 5-13 0-18",
];
const picker = (lang) => {
  const k = T[lang].pick;
  return `<section class="picker" data-wa="${WHATSAPP}" data-text="${esc(k.text)}" data-none="${esc(k.none)}" data-few="${esc(k.few)}" data-many="${esc(k.many)}"><div class="wrap">
<h2>${k.h}</h2><p class="lead">${k.lead}</p>
<div class="switches">${k.items.map(([name, text], i) => `<label class="switch"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><input type="checkbox" role="switch" value="${esc(name)}"${i < 2 ? " checked" : ""}><b>${name}</b><span>${text}</span></label>`).join("")}</div>
<p class="verdict"><span aria-live="polite">${k.few}</span> <a class="btn" href="${WHATSAPP}">${k.ask}</a></p></div></section>`;
};

const talk = (lang, chosen, tag = "h2") => `<section class="talk"><div class="wrap"><div><${tag}>${T[lang].contact.h1}</${tag}><p class="lead">${T[lang].contact.lead}</p>${contactButtons(lang)}</div>${form(lang, chosen)}</div></section>`;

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
    body: `<section class="front"><div class="wrap"><div class="say"><h1>${t.front}</h1><p class="twin" lang="${lang === "en" ? "am" : "en"}">${T[lang === "en" ? "am" : "en"].front}</p><p class="lead">${t.footer}</p>
<p class="actions"><a class="btn" href="${WHATSAPP}">${t.whatsappLong}</a><a class="btn quiet" href="${b}/work/">${t.seeWork}</a></p></div>
<figure><div class="art">${device(work("servepoint").image, true)}${device(work("suqrx").image, true)}</div><figcaption>${t.shown}</figcaption></figure></div></section>
<section class="wrap offer" id="services"><h2>${t.servicesH}</h2><ul>${[
  ["custom-software-development-ethiopia", h.h1, h.lead],
  ["erp-implementation-ethiopia", t.services["erp-implementation-ethiopia"].name, h.erp[1]],
  ["cloud-it-support-ethiopia", t.services["cloud-it-support-ethiopia"].name, h.cloudLine],
].map(([slug, name, line]) => `<li><a href="${b}/services/${slug}/"><strong>${name}</strong><span>${line}</span></a></li>`).join("")}</ul></section>
<section class="changes" data-motion="/film/motion.js"><div class="wrap"><h2>${h.workH}</h2><p class="lead">${t.samples.lead}</p></div>
${[["servepoint", "till"], ["suqrx", "shelf"], ["clinic", "finder"]].map(([slug, key]) => change(lang, slug, key)).join("\n")}
<p class="wrap"><a class="btn quiet" href="${b}/work/">${t.seeWork}</a></p></section>
<section class="steps"><div class="wrap"><h2>${h.stepsH}</h2><ol>${h.steps.map(([a, c]) => `<li><h3>${a}</h3><p>${c}</p></li>`).join("")}</ol></div></section>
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
<section class="wrap bento">${s.sections.map(([title, items]) => `<div><h2>${title}</h2>${list(items)}</div>`).join("")}${s.after ? `<p class="lead wide">${s.after}</p>` : ""}</section>
${chosen === "erp" ? picker(lang) : ""}
<section><h2 class="wrap">${h.workH}</h2><div class="grid">${s.related.map((r) => (work(r) ? workTile(lang, work(r), "h3") : smallTile(lang, SMALLER.find((w) => w.name.en === r), "h3"))).join("\n")}</div></section>
<section class="wrap faq"><h2>${s.faqH}</h2>${s.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
${talk(lang, chosen)}`,
    });
  }

  page(lang, "/work/", {
    ...t.work,
    film: true,
    ld: [crumbs([["Massive Dynamic", `${b}/`], [t.nav.work, `${b}/work/`]])],
    body: `<section class="wrap intro"><h1>${t.work.h1}</h1><p class="lead">${t.work.lead}</p></section>
<nav class="chips" aria-label="${t.industries[0]}">${industries.map((c) => `<a href="#${c.key}">${c.name[lang]}</a>`).join("")}</nav>
${industries.map((c) => `<section class="part" id="${c.key}"><div class="wrap"><h2>${c.name[lang]}</h2><p class="lead">${c.line[lang]}</p></div>
<div class="grid">${[...c.work.map((w) => workTile(lang, w, "h3")), ...c.small.map((w) => smallTile(lang, w, "h3"))].join("\n")}</div></section>`).join("\n")}
${film(lang)}`,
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
  const path = caseLink(w);
  page("en", path, {
    title: w.title,
    desc: w.desc,
    both: false,
    ld: [crumbs([["Massive Dynamic", "/"], ["Work", "/work/"], [w.name, path]])],
    body: `<article class="case"><header class="tile hero dark"><div class="tile-text"><h1>${esc(w.name)}</h1><p>${esc(w.summary.en)}</p></div><div class="art">${w.image ? device(w.image, true) : glyph(w.icon)}</div></header>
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
