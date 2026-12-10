// Rasa Kit · scroll.js — the small engine behind scroll.css. MIT.
//   readProgress()          → a 3px reading line at the top of the page
//   pinScene(el)            → sets --p 0..1 while el is pinned
//   hRail(el)               → vertical scroll drives a horizontal track
//   parallax(scope)         → [data-par="-0.12"] layers
//   story(el)               → .rk-story-step lights up as it reaches the middle
// All of it is rAF-throttled; with reduced motion nothing is transformed.
import { reduced } from "./motion.js";

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const raf = (fn) => {
  let queued = 0;
  return () => {
    if (queued) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      fn();
    });
  };
};

/** a thin progress line; returns {stop} */
export function readProgress(el) {
  const bar = el || document.querySelector(".rk-read");
  if (!bar) return { stop() {} };
  if (!bar.querySelector("i")) bar.innerHTML = "<i></i>";
  const update = raf(() => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--read", h > 0 ? clamp01(scrollY / h).toFixed(4) : "0");
  });
  update();
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  return { stop: () => { removeEventListener("scroll", update); removeEventListener("resize", update); } };
}

/** a sticky scene: --p goes 0 → 1 across the pinned scroll */
export function pinScene(el) {
  if (!el) return { stop() {} };
  const update = raf(() => {
    const total = el.offsetHeight - innerHeight;
    const p = total > 0 ? clamp01(-el.getBoundingClientRect().top / total) : 0;
    el.style.setProperty("--p", p.toFixed(4));
    el.dispatchEvent(new CustomEvent("pin", { detail: { p } }));
  });
  update();
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  return { stop: () => { removeEventListener("scroll", update); removeEventListener("resize", update); } };
}

/** vertical scroll → horizontal travel; wrapper grows to the track's real width */
export function hRail(el) {
  if (!el) return { stop() {} };
  const track = el.querySelector(".rk-hrail-track") || el.firstElementChild;
  if (!track) return { stop() {} };

  const measure = () => {
    const extra = Math.max(0, track.scrollWidth - innerWidth);
    el.style.height = reduced.matches ? "" : `${innerHeight + extra}px`;
  };

  const update = raf(() => {
    if (reduced.matches) { track.style.transform = ""; el.style.setProperty("--p", "0"); return; }
    const extra = Math.max(1, track.scrollWidth - innerWidth);
    const total = Math.max(1, el.offsetHeight - innerHeight);
    const p = clamp01(-el.getBoundingClientRect().top / total);
    track.style.transform = `translate3d(${(-p * extra).toFixed(1)}px,0,0)`;
    el.style.setProperty("--p", p.toFixed(4));
  });

  const onResize = () => { measure(); update(); };
  onResize();
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", onResize);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(onResize).observe(track);
  return { stop: () => { removeEventListener("scroll", update); removeEventListener("resize", onResize); } };
}

/** layers at different speeds; the value is the fraction of travel (negative = slower/against) */
export function parallax(scope = document) {
  const layers = [...scope.querySelectorAll("[data-par]")];
  if (!layers.length) return { stop() {} };
  const update = raf(() => {
    const mid = innerHeight / 2;
    for (const el of layers) {
      if (reduced.matches) { el.style.transform = ""; continue; }
      const r = el.getBoundingClientRect();
      const speed = parseFloat(el.dataset.par) || 0.1;
      el.style.transform = `translate3d(0,${((r.top + r.height / 2 - mid) * speed).toFixed(1)}px,0)`;
    }
  });
  update();
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  return { stop: () => { removeEventListener("scroll", update); removeEventListener("resize", update); } };
}

/** steps light up when they cross the middle of the viewport */
export function story(el) {
  if (!el) return { stop() {} };
  const steps = [...el.querySelectorAll(".rk-story-step")];
  if (!steps.length) return { stop() {} };
  if (typeof IntersectionObserver === "undefined") {
    steps.forEach((s) => s.classList.add("on"));
    return { stop() {} };
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.target.classList.toggle("on", e.isIntersecting);
    },
    { rootMargin: "-42% 0px -42% 0px", threshold: 0 },
  );
  steps.forEach((s) => io.observe(s));
  return { stop: () => io.disconnect() };
}

/** boot everything declared with a data attribute */
export function bootScroll(scope = document) {
  if (scope.querySelector(".rk-read") || scope.querySelector("[data-read]")) readProgress(scope.querySelector(".rk-read"));
  scope.querySelectorAll("[data-pin]").forEach((el) => pinScene(el));
  scope.querySelectorAll("[data-hrail]").forEach((el) => hRail(el));
  scope.querySelectorAll("[data-story]").forEach((el) => story(el));
  parallax(scope);
}

if (typeof document !== "undefined") {
  const boot = () => bootScroll(document);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
}
