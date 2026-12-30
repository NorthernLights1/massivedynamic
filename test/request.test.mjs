import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { normalisePhone, onRequestPost } from "../functions/api/request.js";

const env = { RESEND_API_KEY: "test-key", REQUEST_TO: "owner@example.com" };
const good = { lang: "en", name: "Hana", phone: "0966 923 563", service: "erp", budget: "m", message: "We need an ERP." };
const realFetch = globalThis.fetch;
const realError = console.error;
let sent;

beforeEach(() => {
  sent = [];
  console.error = () => {};
  globalThis.fetch = async (url, init) => {
    sent.push({ url, ...init, body: JSON.parse(init.body) });
    return new Response("{}", { status: 200 });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

function post(fields, { headers = {}, environment = env } = {}) {
  const request = new Request("https://massivedynamic.dev/api/request", {
    method: "POST",
    headers,
    body: new URLSearchParams(fields),
  });
  return onRequestPost({ request, env: environment });
}

test("phone numbers people actually type", () => {
  for (const raw of ["0966923563", "0966 92 35 63", "+251 966-923-563", "251966923563", "00251966923563", "966923563"]) {
    assert.equal(normalisePhone(raw), "251966923563", raw);
  }
  assert.equal(normalisePhone("0111234567"), "251111234567");
  assert.equal(normalisePhone("+1 (202) 555-0143"), "12025550143");
  for (const raw of ["", "abc", "12345", "09669235", "+2519669235631"]) assert.equal(normalisePhone(raw), null, raw);
});

test("a good request is emailed and the visitor sees the sent page", async () => {
  const res = await post(good, { headers: { origin: "https://massivedynamic.dev" } });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("location"), "/contact/sent/");
  assert.equal(sent.length, 1);
  assert.ok(sent[0].headers["user-agent"], "Resend refuses requests without one");
  assert.deepEqual(sent[0].body.to, ["owner@example.com"]);
  assert.match(sent[0].body.text, /https:\/\/wa\.me\/251966923563/);
  assert.match(sent[0].body.text, /ERP or other ready-made system/);
  assert.match(sent[0].body.text, /100,000 to 500,000 birr/);
});

test("Amharic survives, and the visitor stays in Amharic", async () => {
  const res = await post({ ...good, lang: "am", name: "ሃና ተስፋዬ", message: "ሶፍትዌር እንፈልጋለን።" });
  assert.equal(res.headers.get("location"), "/am/contact/sent/");
  assert.match(sent[0].body.subject, /ሃና ተስፋዬ/);
  assert.match(sent[0].body.text, /ሶፍትዌር እንፈልጋለን።/);
});

test("line breaks in the name cannot reach the subject", async () => {
  await post({ ...good, name: "Hana\r\nBcc: x@example.com" });
  assert.doesNotMatch(sent[0].body.subject, /[\r\n]/);
});

test("missing details are refused and nothing is sent", async () => {
  for (const bad of [{ name: " " }, { phone: "123" }, { message: "" }]) {
    assert.equal((await post({ ...good, ...bad })).status, 400);
  }
  assert.equal(sent.length, 0);
});

test("when email fails the visitor is told and gets a WhatsApp link with the message", async () => {
  const failures = [
    { environment: {} },
    { fetch: async () => new Response("no", { status: 500 }) },
    { fetch: async () => { throw new Error("network"); } },
  ];
  for (const { environment, fetch } of failures) {
    if (fetch) globalThis.fetch = fetch;
    const res = await post({ ...good, name: "<script>x</script>", message: "ሰላም" + "😀".repeat(600) }, { environment });
    const html = await res.text();
    assert.equal(res.status, 500);
    assert.match(html, /was not sent/);
    assert.doesNotMatch(html, /<script/);
    const link = html.match(/https:\/\/wa\.me\/251966923563\?text=([^"]+)/)[1];
    assert.match(decodeURIComponent(link.replace(/&#39;/g, "'")), /ሰላም/);
  }
});

test("bots and other sites do not reach the inbox", async () => {
  assert.equal((await post({ ...good, website: "spam" })).status, 303);
  assert.equal((await post(good, { headers: { origin: "https://evil.example" } })).status, 403);
  assert.equal(sent.length, 0);
});

test("the failure page says what to fix, without giving away the secret", async () => {
  const code = async (environment) => (await (await post(good, { environment })).text()).match(/class="small">([^<]*)</)[1];
  assert.equal(await code({ REQUEST_TO: "owner@example.com" }), "no-key");
  assert.equal(await code({ RESEND_API_KEY: "test-key" }), "no-recipient");
  globalThis.fetch = async () => new Response("{}", { status: 403 });
  assert.equal(await code(env), "mail-403");
});
