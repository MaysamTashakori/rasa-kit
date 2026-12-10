// Rasa Kit · motion.js — small, dependency-free motion that confirms. MIT.
// Every helper honours prefers-reduced-motion (the end state appears at once).
//   countUp(el, to, {from, dec, duration}) · pop(el) · reveal(root)  ([data-reveal] children rise, [data-count] numbers count up)
//   scrollWords(el) · themeReveal(apply, x, y) · toast(text, ms, {announce}) · typeInto(el, html, {speed}) · reduced()
import { num as nf } from "./i18n.js";

/** true when the user asked for reduced motion */
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t) => 1 - Math.pow(1 - t, 3);

/** count a number up in Persian digits; returns a Promise */
export function countUp(el, to, { from = 0, dec = 0, duration = 1400 } = {}) {
  if (reduced()) { el.textContent = nf(to, dec); return Promise.resolve(); }
  return new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      el.textContent = nf(from + (to - from) * ease(p), dec);
      p < 1 ? requestAnimationFrame(step) : res();
    };
    requestAnimationFrame(step);
  });
}
/** pop a changed value (use after you set new text) */
export const pop = (el) => !reduced() && el.animate([{ transform: "translateY(6px)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.23,1,.32,1)" });

/** reveal children with a rise + stagger when they scroll into view: <div data-reveal> … */
export function reveal(root = document) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    [...e.target.children].forEach((c, i) => c.animate(
      [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
      { duration: reduced() ? 0 : 620, delay: i * 60, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" }));
  }), { threshold: 0.12 });
  root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
  root.querySelectorAll("[data-count]").forEach((el) => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); countUp(el, +el.dataset.count, { dec: +el.dataset.dec || 0 }); } });
    o.observe(el);
  });
}

/** split text into WORDS (never letters: Persian letters must stay joined) and light them as you scroll */
export function scrollWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="rk-w">${w}</span>`).join(" ");
  const spans = [...el.children];
  if (reduced()) { spans.forEach((s) => (s.style.opacity = 1)); return; }
  const on = () => {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    spans.forEach((s, i) => (s.style.opacity = i / spans.length < p ? 1 : 0.14));
  };
  addEventListener("scroll", on, { passive: true }); on();
}

/** switch theme with a circular reveal from (x, y) via the View Transitions API */
export function themeReveal(apply, x = innerWidth / 2, y = innerHeight / 2) {
  if (!document.startViewTransition || reduced()) return apply();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() =>
    document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(.23,1,.32,1)", pseudoElement: "::view-transition-new(root)" }));
}

/** a small toast: one breathing dot + one line. Polite status; pass {announce:false} for ambient demo events */
let toastEl;
export function toast(text, ms = 2600, { announce = true } = {}) {
  if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "rk-toast"; toastEl.setAttribute("role", "status"); document.body.append(toastEl); }
  toastEl.setAttribute("aria-live", announce ? "polite" : "off");
  toastEl.innerHTML = `<i class="rk-dot"></i><span></span>`; toastEl.querySelector("span").textContent = text;
  toastEl.classList.add("on"); clearTimeout(toastEl.t); toastEl.t = setTimeout(() => toastEl.classList.remove("on"), ms);
}

/** type a reply like a live assistant (HTML-aware). Swap the source for a real token stream later. */
export function typeInto(el, html, { speed = 18 } = {}) {
  clearInterval(el._typing); let i = 0;
  if (reduced()) { el.innerHTML = html; return; }
  el.setAttribute("aria-busy", "true"); // a live region reads the whole reply once, not every letter
  el._typing = setInterval(() => {
    i = html[i] === "<" ? html.indexOf(">", i) + 1 : i + 1;
    el.innerHTML = html.slice(0, i) + '<span class="rk-caret" aria-hidden="true"></span>';
    if (i >= html.length) { clearInterval(el._typing); el.innerHTML = html; el.removeAttribute("aria-busy"); }
  }, speed);
}
