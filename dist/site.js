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
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (n) => Math.min(1, Math.max(0, n));

// The 3D film is large, so it loads only when the visitor comes near it
if (root.classList.contains("film")) {
  new IntersectionObserver((entries, near) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    near.disconnect();
    import(root.dataset.film).catch(() => root.classList.remove("film"));
  }, { rootMargin: "1500px" }).observe(document.querySelector(".track"));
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

// Samples on the home page. They answer at once; GSAP only adds the movement, and loads when they are near.
const changes = document.querySelector(".changes");
if (changes) {
  let motion;
  if (!calm && !navigator.connection?.saveData) {
    new IntersectionObserver((entries, near) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      import(changes.dataset.motion).then((m) => { motion = m; }).catch(() => {});
    }, { rootMargin: "600px" }).observe(changes);
  }
  /** Rows slide to their new places instead of jumping. */
  const rearrange = (rows, change) => {
    const before = motion?.Flip.getState(rows);
    change();
    if (before) motion.Flip.from(before, { duration: 0.3, ease: "power3.out", onEnter: (els) => motion.gsap.fromTo(els, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.3, ease: "power3.out" }) });
  };

  const till = changes.querySelector(".till");
  const lines = [...till.querySelectorAll("li")];
  const [total, drawer] = till.querySelectorAll("output b");
  const pay = till.querySelector(".bill .btn");
  const count = (line, n) => {
    line.hidden = n === 0;
    line.querySelector("b").textContent = n;
    line.querySelector(".sum").textContent = n * line.dataset.price;
  };
  const add = () => {
    total.textContent = lines.reduce((sum, l) => sum + Number(l.querySelector(".sum").textContent), 0);
    pay.disabled = total.textContent === "0";
  };
  till.querySelectorAll(".keys button").forEach((key, i) => key.addEventListener("click", () => {
    rearrange(lines, () => count(lines[i], Number(lines[i].querySelector("b").textContent) + 1));
    add();
  }));
  pay.addEventListener("click", () => {
    drawer.textContent = Number(drawer.textContent) + Number(total.textContent);
    lines.forEach((l) => count(l, 0));
    add();
    // The money drops from the bill into the drawer
    motion?.gsap.fromTo(drawer, { y: -56, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out", overwrite: true });
  });

  const shelf = changes.querySelector(".shelf");
  const [today, one, many, ...states] = JSON.parse(shelf.dataset.words);
  const months = shelf.querySelector("input");
  const showMonth = () => {
    const n = Number(months.value);
    const label = n === 0 ? today : n === 1 ? one : many.replace("#", n);
    shelf.querySelector("output").textContent = label;
    months.setAttribute("aria-valuetext", label);
    for (const row of shelf.querySelectorAll("li")) {
      const left = row.dataset.left - n;
      row.dataset.state = left <= 0 ? 2 : left <= 3 ? 1 : 0;
      row.style.setProperty("--left", Math.max(0, left) / 14);
      row.querySelector("b").textContent = states[row.dataset.state];
    }
  };
  months.addEventListener("input", showMonth);
  showMonth(); // the browser may bring back an earlier position

  const finder = changes.querySelector(".finder");
  const patients = [...finder.querySelectorAll("li")];
  const search = finder.querySelector("input");
  const find = () => {
    const words = search.value.toLowerCase().split(/\s+/);
    rearrange(patients, () => patients.forEach((p) => { p.hidden = !words.every((w) => p.textContent.toLowerCase().includes(w)); }));
    const none = finder.querySelector("[data-none]");
    none.textContent = patients.every((p) => p.hidden) ? none.dataset.none : "";
  };
  search.addEventListener("input", find);
  if (search.value) find();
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
