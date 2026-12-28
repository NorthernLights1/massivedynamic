// Everything here is an extra: the pages read, link and send without it.
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (n) => Math.min(1, Math.max(0, n));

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

// Scroll sets one number from 0 to 1 per scene; style.css turns it into movement.
const scene = document.querySelector("[data-scene]");
const reads = [...document.querySelectorAll("[data-read]")];
const cards = [...document.querySelectorAll(".stack .sheet")];
for (const el of reads) el.style.setProperty("--n", el.children.length);
let queued = false;
function draw() {
  queued = false;
  const vh = innerHeight;
  let sceneOn = false;
  if (scene) {
    const box = scene.getBoundingClientRect();
    const p = clamp(-box.top / Math.max(1, box.height - vh));
    if (!calm) scene.style.setProperty("--p", p.toFixed(4));
    sceneOn = calm ? scrollY < vh * 0.35 : box.bottom > vh * 1.02; // the bar would cover the phone
  }
  root.classList.toggle("bar-off", sceneOn);
  if (calm) return;
  const boxes = reads.map((el) => el.getBoundingClientRect());
  const tops = cards.map((el) => el.offsetTop);
  const stackTop = cards.length ? cards[0].parentElement.getBoundingClientRect().top : 0;
  reads.forEach((el, i) => el.style.setProperty("--p", clamp((vh * 0.85 - boxes[i].top) / (boxes[i].height + vh * 0.3)).toFixed(3)));
  if (stackTop < vh && cards.length) {
    // offsetTop of a stuck card moves with the scroll, so the distance to the next card says how covered it is.
    cards.forEach((el, i) => {
      const covered = i + 1 < cards.length ? clamp(1 - (tops[i + 1] - tops[i]) / el.offsetHeight) : 0;
      el.style.setProperty("--c", covered.toFixed(3));
    });
  }
}
const queue = () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(draw);
  }
};
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
draw();

// Blocks rise once as they come into view
if (!calm && "IntersectionObserver" in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.remove("wait");
      seen.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const el of document.querySelectorAll(".rise")) {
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
  form.addEventListener("submit", () => send.setAttribute("aria-busy", "true"));
  addEventListener("pageshow", () => send.removeAttribute("aria-busy"));
}
