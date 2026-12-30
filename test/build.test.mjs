import { before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const SITE = "https://massivedynamic.dev";
let pages;

before(() => {
  execFileSync("node", ["build.mjs"], { cwd: root });
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name)));
  pages = walk(dist).filter((f) => f.endsWith(".html")).map((file) => ({ file: file.slice(dist.length), html: readFileSync(file, "utf8") }));
});

test("styles, script and pictures carry a version, so browsers never mix old and new", () => {
  for (const { file, html } of pages) assert.doesNotMatch(html, /\/(?:style\.css|site\.js|img\/[^"]+\.webp)"/, file);
});

test("every project has an industry and appears on the work page", async () => {
  const { CATEGORIES, SMALLER, WORK } = await import("../src/work.mjs");
  for (const lang of ["en", "am"]) {
    const html = readFileSync(join(dist, lang === "am" ? "am/work/index.html" : "work/index.html"), "utf8");
    for (const w of [...WORK, ...SMALLER]) {
      assert.ok(CATEGORIES[w.category], `${w.slug ?? w.name.en} has no known industry`);
      assert.ok(html.includes(`>${w.slug ? w.name : w.name[lang]}</h3>`), `${w.slug ?? w.name.en} is missing in ${lang}`);
    }
  }
});

test("every internal link, image and script exists", () => {
  for (const { file, html } of pages) {
    for (const [, target] of html.matchAll(/(?:href|src)="(\/[^"?]*)(?:\?v=[0-9a-f]{8})?"/g)) {
      const [path, id] = target.split("#");
      const found = path.endsWith("/") ? join(dist, path, "index.html") : join(dist, path);
      assert.ok(existsSync(found), `${file} points to missing ${target}`);
      if (id) assert.match(readFileSync(found, "utf8"), new RegExp(`id="${id}"`), `${file}: ${target}`);
    }
  }
});

test("titles and descriptions are unique and a sensible length", () => {
  const seen = new Set();
  for (const { file, html } of pages.filter((p) => !p.html.includes("noindex"))) {
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const desc = html.match(/name="description" content="(.*?)"/)[1];
    assert.ok(title.length <= 75, `${file} title is ${title.length}`);
    assert.ok(desc.length >= 50 && desc.length <= 175, `${file} description is ${desc.length}`);
    for (const text of [title, desc]) {
      assert.ok(!seen.has(text), `${file} repeats: ${text}`);
      seen.add(text);
    }
    assert.equal(html.match(/<h1/g).length, 1, `${file} needs one h1`);
  }
});

test("language versions point at each other", () => {
  for (const { file, html } of pages) {
    for (const [, lang, href] of html.matchAll(/rel="alternate" hreflang="(en|am)" href="(.*?)"/g)) {
      const other = readFileSync(join(dist, href.slice(SITE.length), "index.html"), "utf8");
      assert.match(other, new RegExp(`<html lang="${lang}"`), file);
      assert.ok(other.includes(html.match(/rel="canonical" href="(.*?)"/)[1]), `${href} does not link back to ${file}`);
    }
  }
});

test("structured data parses and carries the right phone number", () => {
  const blocks = pages.flatMap((p) => [...p.html.matchAll(/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1])));
  const business = blocks.filter((b) => b["@type"] === "ProfessionalService");
  assert.ok(business.length >= 4);
  for (const b of business) assert.equal(b.telephone, "+251966923563");
});

test("every page offers a call, WhatsApp, Telegram and email", () => {
  for (const { file, html } of pages) {
    assert.ok(html.includes('href="tel:+251966923563"') && html.includes("https://wa.me/251966923563"), file);
    assert.ok(html.includes("https://t.me/+251966923563") && html.includes("mailto:temesgen.gebrekidan@massivedynamic.dev"), file);
  }
});

test("every page has the accessibility options and a link to what was checked", () => {
  for (const { file, html } of pages) {
    assert.match(html, /popovertarget="view" aria-label="[^"]+"/, file);
    for (const name of ["size", "contrast", "spacing", "still"]) assert.ok(html.includes(`name="${name}"`), `${file} lacks ${name}`);
    assert.match(html, /href="(\/am)?\/accessibility\/"/, file);
  }
});

test("no placeholder text or private names", () => {
  // .private-names is not in git: one client or confidential name per line that must never be published.
  const list = join(root, ".private-names");
  const names = existsSync(list) ? readFileSync(list, "utf8").split("\n").map((n) => n.trim().toLowerCase()).filter(Boolean) : [];
  for (const { file, html } of pages) {
    assert.doesNotMatch(html, /undefined|\[object|lorem|\.example|gmail/i, file);
    for (const name of names) assert.ok(!html.toLowerCase().includes(name), `${file} contains a private name`);
  }
});

test("sitemap lists every indexable page and robots points to it", () => {
  const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const canonicals = pages.flatMap((p) => p.html.match(/rel="canonical" href="(.*?)"/)?.[1] ?? []);
  assert.deepEqual(locs.sort(), canonicals.sort());
  assert.ok(readFileSync(join(dist, "robots.txt"), "utf8").includes(`${SITE}/sitemap.xml`));
  assert.ok(existsSync(join(dist, "404.html")));
});
