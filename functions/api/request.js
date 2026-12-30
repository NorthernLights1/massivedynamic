import { BUDGETS, PHONE, PHONE_LABEL, SERVICES, WHATSAPP, esc } from "../../src/site.mjs";

const TEXT = {
  en: {
    home: "/",
    contact: "/contact/",
    sent: "/contact/sent/",
    invalid: "Please check the form",
    invalidBody: "We need your name, a phone number we can call, and a short message. Go back to fix it; what you typed should still be there.",
    failed: "Your request was not sent",
    failedBody: "Something went wrong on our side. Send the same message on WhatsApp, or call us.",
    back: "Go back to the form",
    whatsapp: "Send it on WhatsApp",
    call: "Call",
  },
  am: {
    home: "/am/",
    contact: "/am/contact/",
    sent: "/am/contact/sent/",
    invalid: "እባክዎ ቅጹን ያስተካክሉ",
    invalidBody: "ስምዎን፣ የምንደውልበት ስልክ ቁጥር እና አጭር መልእክት ያስፈልገናል። ወደ ቅጹ ተመልሰው ያስተካክሉ፤ የጻፉት አይጠፋም።",
    failed: "ጥያቄዎ አልተላከም",
    failedBody: "በእኛ በኩል ችግር አጋጥሟል። ይህንኑ መልእክት በWhatsApp ይላኩ ወይም ይደውሉልን።",
    back: "ወደ ቅጹ ተመለስ",
    whatsapp: "በWhatsApp ላክ",
    call: "ደውል",
  },
};

/** Digits with country code, ready for wa.me, or null when it cannot be a phone number. */
export function normalisePhone(raw) {
  let d = String(raw).replace(/[^\d+]/g, "");
  const international = d.startsWith("+") || d.startsWith("00");
  d = d.replace(/\+/g, "").replace(/^00/, "");
  if (!international && /^0[1-9]\d{8}$/.test(d)) return "251" + d.slice(1);
  if (!international && /^[79]\d{8}$/.test(d)) return "251" + d;
  if (d.startsWith("251")) return /^251[1-9]\d{8}$/.test(d) ? d : null;
  return international && /^[1-9]\d{7,14}$/.test(d) ? d : null;
}

function page(status, lang, title, body, buttons) {
  const t = TEXT[lang];
  return new Response(
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Massive Dynamic</title><link rel="stylesheet" href="/style.css"></head><body><main class="wrap notice"><a class="brand" href="${t.home}"><img src="/img/logo.webp" width="658" height="168" alt="Massive Dynamic"></a><h1>${title}</h1><p class="lead">${body}</p><p class="actions">${buttons}</p></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });

  let form;
  try {
    form = await request.formData();
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const get = (key, max) => String(form.get(key) ?? "").trim().slice(0, max);

  const lang = get("lang", 2) === "am" ? "am" : "en";
  const t = TEXT[lang];
  const done = () => new Response(null, { status: 303, headers: { location: t.sent } });

  // Hidden field that people never see; bots fill it in.
  if (get("website", 100)) return done();

  const name = get("name", 100).replace(/\s+/g, " ");
  const phoneRaw = get("phone", 40);
  const phone = normalisePhone(phoneRaw);
  const message = get("message", 4000);
  const service = SERVICES[get("service", 20)] ?? SERVICES.unsure;
  const budget = BUDGETS[get("budget", 20)] ?? BUDGETS.unsure;

  if (!name || !phone || !message) {
    return page(400, lang, t.invalid, t.invalidBody, `<a class="btn" href="${t.contact}">${t.back}</a>`);
  }

  let code = "network"; // shown on the failure page, so the owner can tell what to fix
  try {
    for (const [key, short] of [["RESEND_API_KEY", "no-key"], ["REQUEST_TO", "no-recipient"]]) {
      if (env[key]) continue;
      code = short;
      throw new Error(`${key} is not set`);
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", "user-agent": "massivedynamic-website" }, // Resend refuses requests without a user-agent
      body: JSON.stringify({
        from: "Massive Dynamic website <requests@massivedynamic.dev>",
        to: [env.REQUEST_TO],
        subject: `Website request: ${service.en}, from ${name}`,
        text: [
          `Name: ${name}`,
          `Phone: +${phone}`,
          `Reply on WhatsApp: https://wa.me/${phone}`,
          `Service: ${service.en}`,
          `Budget: ${budget.en}`,
          `Page language: ${lang === "am" ? "Amharic" : "English"}`,
          "",
          message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      code = `mail-${res.status}`;
      throw new Error(`Resend answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }
  } catch (error) {
    console.error("request form:", error.message);
    // Keep the link short enough for every browser; the visitor can add the rest in the chat.
    const text = `${name}, ${phoneRaw}\n${service[lang]}\n${budget[lang]}\n\n${[...message].slice(0, 500).join("")}`;
    return page(
      500, // not 502: Cloudflare replaces 502 pages with its own, hiding the WhatsApp link
      lang,
      t.failed,
      t.failedBody,
      `<a class="btn" href="${esc(`${WHATSAPP}?text=${encodeURIComponent(text.toWellFormed?.() ?? text)}`)}">${t.whatsapp}</a> <a class="btn quiet" href="tel:${PHONE}">${t.call} ${PHONE_LABEL}</a></p><p class="small">${code}`,
    );
  }
  return done();
}
