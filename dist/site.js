function normalisePhone(raw) {
  let d = String(raw).replace(/[^\d+]/g, "");
  const international = d.startsWith("+") || d.startsWith("00");
  d = d.replace(/\+/g, "").replace(/^00/, "");
  if (!international && /^0[1-9]\d{8}$/.test(d)) return "251" + d.slice(1);
  if (!international && /^[79]\d{8}$/.test(d)) return "251" + d;
  if (d.startsWith("251")) return /^251[1-9]\d{8}$/.test(d) ? d : null;
  return international && /^[1-9]\d{7,14}$/.test(d) ? d : null;
}
// Everything here is an extra: the pages read, link and send without it.
const root = document.documentElement;
const asksCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const calm = root.classList.contains("still");
const clamp = (n) => Math.min(1, Math.max(0, n));

// The 3D film that opens the home page. Without it the same scenes are ordinary sections with pictures.
const film = () => {
  import(root.dataset.film).catch(() => {
    delete root.dataset.film;
    root.classList.remove("film");
  });
  // Still loading after 4 s: show the plain sections, unless the visitor is already past them
  setTimeout(() => {
    if (!root.classList.contains("filming") && scrollY < document.querySelector(".track").offsetHeight) root.classList.remove("film");
  }, 4000);
};
if (root.classList.contains("film")) film();

// Accessibility options: applied at once, and kept for the next page. The first script in the page reads them back.
const view = document.getElementById("view");
const saved = () => {
  try { return JSON.parse(localStorage.view) || {}; } catch { return {}; }
};
const show = ({ size = 0, contrast, spacing, still }) => {
  view.elements.size.value = size;
  view.elements.contrast.checked = contrast;
  view.elements.spacing.checked = spacing;
  view.elements.still.checked = still || asksCalm;
};
view.elements.still.disabled = asksCalm; // already asked for in the device's own settings
show(saved());
// The film needs movement, and room for its words: not with the largest text or on a very low screen
const setFilm = () => {
  if (!root.dataset.film) return;
  const on = !view.elements.still.checked && view.elements.size.value !== "2" && innerHeight >= 500;
  root.classList.toggle("film", on);
  if (on && !root.classList.contains("filming")) film();
};
// src/film.js is ready. If the plain sections came first, switch only while the visitor is still at the top.
addEventListener("filming", () => scrollY < 50 && setFilm());
const line = navigator.connection;
const slow = line?.saveData || line?.effectiveType === "slow-2g"; // the same rule as in build.mjs
let width = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === width) return; // only a phone's address bar
  width = innerWidth;
  if (!slow) setFilm();
});
const apply = () => {
  const { size, contrast, spacing, still } = view.elements;
  const wasStill = root.classList.contains("still");
  for (const i of [1, 2]) root.classList.toggle(`size-${i}`, size.value === String(i));
  root.classList.toggle("contrast", contrast.checked);
  root.classList.toggle("spacing", spacing.checked);
  root.classList.toggle("still", still.checked);
  try {
    localStorage.view = JSON.stringify({ size: Number(size.value), contrast: contrast.checked, spacing: spacing.checked, still: still.checked && !asksCalm });
  } catch { /* private window: the choice lasts for this page */ }
  if (!slow || wasStill !== still.checked) setFilm();
  if (wasStill === still.checked) return;
  if (root.dataset.motion) {
    if (!still.checked) import(root.dataset.motion).catch(() => {});
    dispatchEvent(new CustomEvent("movement", { detail: !still.checked }));
  }
};
view.addEventListener("change", apply);
view.addEventListener("submit", (e) => e.preventDefault());
view.addEventListener("reset", (e) => {
  e.preventDefault();
  show({});
  apply();
});

// The bar under the projects marks the one in the middle of the screen
const jump = document.querySelector(".jump");
if (jump) {
  const middle = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const link = jump.querySelector(`[href="#${target.id}"]`);
      if (isIntersecting) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }, { rootMargin: "-49% -50%" });
  for (const el of document.querySelectorAll(".strip article")) middle.observe(el);
}

// Menu on phones
const menu = document.querySelector(".menu");
const setMenu = (open) => {
  menu.setAttribute("aria-expanded", open);
  root.classList.toggle("menu-open", open);
};
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.getElementById("nav").addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && root.classList.contains("menu-open")) {
    setMenu(false);
    menu.focus();
  }
});

// Products settle into place once, as they come into view
if (!calm && "IntersectionObserver" in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.remove("wait");
      seen.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const el of document.querySelectorAll(".tile .art")) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add("wait");
    seen.observe(el);
  }
}

// ERP switches write the WhatsApp message
for (const box of document.querySelectorAll(".picker")) {
  const update = () => {
    const on = [...box.querySelectorAll("input:checked")].map((i) => i.value);
    box.querySelector("[aria-live]").textContent = on.length === 0 ? box.dataset.none : on.length < 4 ? box.dataset.few : box.dataset.many;
    box.querySelector(".verdict .btn").href = on.length
      ? `${box.dataset.wa}?text=${encodeURIComponent(`${box.dataset.text} ${on.join(", ")}`)}`
      : box.dataset.wa;
  };
  box.addEventListener("change", update);
  update();
}

// Request form: the same details, sent through WhatsApp instead
const form = document.querySelector(".request");
if (form) {
  const button = form.querySelector("[data-send-wa]");
  button.hidden = false;
  button.addEventListener("click", () => {
    const picked = (name) => form.elements[name].selectedOptions[0].text;
    const text = [form.elements.name.value, picked("service"), picked("budget"), "", form.elements.message.value];
    location.href = `${form.dataset.wa}?text=${encodeURIComponent(text.join("\n").trim())}`;
  });
  const send = form.querySelector("button:not([type])");
  const phone = form.elements.phone;
  const error = document.getElementById("f-phone-error");
  const checkPhone = () => {
    const ok = Boolean(normalisePhone(phone.value)); // from functions/api/request.js, added by the build
    error.textContent = ok ? "" : error.dataset.text;
    if (ok) phone.removeAttribute("aria-invalid");
    else phone.setAttribute("aria-invalid", "true");
    return ok;
  };
  phone.addEventListener("change", () => phone.value && checkPhone());
  phone.addEventListener("input", () => phone.hasAttribute("aria-invalid") && checkPhone());
  form.addEventListener("submit", (e) => {
    if (checkPhone()) return send.setAttribute("aria-busy", "true");
    e.preventDefault();
    phone.focus();
  });
  addEventListener("pageshow", () => send.removeAttribute("aria-busy"));
}
