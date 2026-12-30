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

  // 1. The headline rises while the phone turns round (src/film.js)
  if (inTime() && scrollY < 50) {
    const title = SplitText.create(".opening h1", { type: "words,chars", mask: "chars" });
    undo.push(() => title.revert());
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(title.chars, { yPercent: 110, duration: 1.1, stagger: 0.018 })
      .from(".opening .say > :not(h1)", { y: 26, autoAlpha: 0, stagger: 0.08, duration: 0.8 }, 0.5);
  }
  root.classList.add("arrived");

  if (wide) {
    // 2. The projects slide sideways while the page scrolls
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

    // 3. A line joins the four steps
    gsap.from(".route path", { drawSVG: 0, ease: "none", scrollTrigger: { trigger: ".route svg", start: "top 80%", end: "top 25%", scrub: 0.5 } });
    gsap.from(".route circle", { scale: 0, transformOrigin: "center", stagger: 0.25, ease: "back.out(2)", scrollTrigger: { trigger: ".route svg", start: "top 75%", end: "top 30%", scrub: 0.5 } });
  }

  // Opening a service, or switching the film, moves everything below it
  let wait;
  const grown = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => ScrollTrigger.refresh(), 200); });
  grown.observe($(".do"));
  grown.observe($(".track"));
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
