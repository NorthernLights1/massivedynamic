// Movement on the home page. Bundled into public/film/motion.js (see README).
// The page is complete without it; build.mjs only loads it when the visitor allows movement.
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger, SplitText);

const $ = (s) => document.querySelector(s);
const all = (s) => gsap.utils.toArray(s);
const root = document.documentElement;
// The first screen waits hidden for at most 1.2 s (see style.css). After that the visitor is already reading it.
let first = true; // false once the page has been set up, so a resize does not jump
const inTime = () => performance.now() < 1200;

if (document.readyState === "loading") await new Promise((r) => addEventListener("DOMContentLoaded", r, { once: true }));
await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))]);

const media = gsap.matchMedia();
const play = () => media.add({ wide: "(min-width: 52.01rem)", narrow: "(max-width: 52rem)", ok: "(prefers-reduced-motion: no-preference)" }, ({ conditions: { wide, ok } }) => {
  if (!ok) return;
  root.classList.add("moving");
  const undo = [() => root.classList.remove("moving")];

  // 1. The headline rises and the screens fly in
  gsap.set(".stack img", { z: (i) => i * 90 });
  if (inTime() && scrollY < 50) {
    const title = SplitText.create(".opening h1", { type: "words,chars", mask: "chars" });
    undo.push(() => title.revert());
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(title.chars, { yPercent: 110, duration: 1.1, stagger: 0.018 })
      .from(".stack img", { z: -1600, y: 500, rotationX: 50, rotationZ: (i) => [-14, 12, -20][i], autoAlpha: 0, duration: 1.5, stagger: 0.11 }, 0.15)
      .from(".opening .say > :not(h1)", { y: 26, autoAlpha: 0, stagger: 0.08, duration: 0.8 }, 0.5);
  }
  root.classList.add("arrived");
  gsap.to(".tilt", { rotationZ: -5, yPercent: -14, scale: 1.12, ease: "none", scrollTrigger: { trigger: ".opening", start: "top top", end: "bottom top", scrub: 0.6 } });
  if (wide) {
    const [rx, ry] = ["rotationX", "rotationY"].map((p) => gsap.quickTo(".tilt", p, { duration: 0.7, ease: "power3" }));
    const move = (e) => { rx((0.5 - e.clientY / innerHeight) * 14); ry((e.clientX / innerWidth - 0.5) * 20); };
    $(".opening").addEventListener("pointermove", move);
    undo.push(() => $(".opening").removeEventListener("pointermove", move));
  }

  // 2. Scattered slips fall into an orderly bill
  const slips = all(".slip"), sum = $(".slips .total span"), end = Number(sum.dataset.sum), shown = sum.textContent;
  const reach = wide ? 1 : 0.35, count = { n: 0 };
  undo.push(() => { sum.textContent = shown; });
  gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: ".slips", start: "top top", end: "+=120%", pin: true, scrub: 0.5 } })
    .from(slips, { x: (i) => [-40, 70, -60, 50, -30, 60, -50][i] * reach, y: (i, el) => ([3, 0, 5, 1, 6, 2, 4][i] - i) * el.offsetHeight, rotation: (i) => [-9, 8, 7, -8, 3, -7, 8][i] * (wide ? 1 : 0.8), stagger: 0.07, duration: 1.2 }, 0.05)
    .fromTo(slips, { backgroundColor: "#ffffff" }, { backgroundColor: "rgba(255,255,255,0)", stagger: 0.07, duration: 0.4 }, 0.85)
    .to(".slip .by-hand", { autoAlpha: 0, stagger: 0.07, duration: 0.3 }, 0.85)
    .from(".slip .typed", { autoAlpha: 0, stagger: 0.07, duration: 0.3 }, 0.95)
    .to(".swap p", { yPercent: -60, autoAlpha: 0, duration: 0.4 }, 0.75)
    .from(".swap h2", { yPercent: 60, autoAlpha: 0, duration: 0.5 }, 1)
    .fromTo(count, { n: 0 }, { n: end, duration: 0.9, ease: "none", onUpdate: () => { sum.textContent = Math.round(count.n).toLocaleString("en"); } }, 0.85)
    .to({}, { duration: 0.25 });

  if (wide) {
    // 3. The projects slide sideways while the page scrolls
    const reel = $(".reel"), strip = $(".strip"), far = () => strip.scrollWidth - innerWidth;
    const pan = gsap.to(strip, { x: () => -far(), ease: "none", scrollTrigger: { trigger: reel, start: "top top", end: () => `+=${far() * 0.55}`, pin: true, scrub: 0.5, invalidateOnRefresh: true } });
    all(".strip img").forEach((img) => gsap.fromTo(img, { rotation: 9, yPercent: 16, scale: 0.86 }, { rotation: -3, yPercent: -4, scale: 1.04, ease: "none", scrollTrigger: { trigger: img, containerAnimation: pan, start: "left right", end: "right left", scrub: true } }));
    const bring = (project, behavior) => {
      const { start, end: stop } = pan.scrollTrigger;
      const left = project.offsetLeft - (innerWidth - project.offsetWidth) / 2;
      scrollTo({ top: start + gsap.utils.clamp(0, 1, left / far()) * (stop - start), behavior });
    };
    // Tabbing to a link that is off to the side brings its project into view
    const follow = (e) => e.target.matches(":focus-visible") && bring(e.target.closest("article, .title"), "instant");
    // The project names under the strip
    const pick = (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      e.preventDefault();
      bring(document.getElementById(link.hash.slice(1)), "smooth");
    };
    strip.addEventListener("focusin", follow);
    $(".jump").addEventListener("click", pick);
    undo.push(() => { strip.removeEventListener("focusin", follow); $(".jump").removeEventListener("click", pick); });

    // 4. A line joins the four steps
    gsap.from(".route path", { drawSVG: 0, ease: "none", scrollTrigger: { trigger: ".route svg", start: "top 80%", end: "top 25%", scrub: 0.5 } });
    gsap.from(".route circle", { scale: 0, transformOrigin: "center", stagger: 0.25, ease: "back.out(2)", scrollTrigger: { trigger: ".route svg", start: "top 75%", end: "top 30%", scrub: 0.5 } });
  }

  // Opening a service moves everything below it
  let wait;
  const grown = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => ScrollTrigger.refresh(), 200); });
  grown.observe($(".do"));
  undo.push(() => grown.disconnect());

  // Pinning makes the page taller, so a visitor arriving at /#services needs taking there again
  const target = first && location.hash && document.getElementById(location.hash.slice(1));
  if (target && performance.getEntriesByType("navigation")[0]?.type === "navigate") {
    const arrive = () => { ScrollTrigger.refresh(); target.scrollIntoView({ behavior: "instant" }); };
    if (document.readyState === "complete") arrive(); else addEventListener("load", () => setTimeout(arrive), { once: true });
  }
  first = false;
  return () => undo.forEach((f) => f());
});
if (!root.classList.contains("still")) play();
// The visitor stops or restarts movement in the accessibility options
addEventListener("movement", ({ detail: on }) => {
  media.revert();
  if (on) play();
});
