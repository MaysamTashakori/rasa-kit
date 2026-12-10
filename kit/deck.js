// Rasa Kit · deck.js — <rasa-deck>: lesson and report decks on a 16:9 board. MIT.
// A 1440×810 board scaled to the screen, step builds (data-step), keyboard / swipe / click zones,
// overview (G, Esc), speaker notes (N), fullscreen (F), a hash per slide, A4 print, and below 700px
// a real phone feed of readable cards. Follows data-theme, data-palette and the page language.
import { t, num, lang, conf, register } from "./i18n.js";
import { countUp, reduced } from "./motion.js";

register({
  fa: { deckOverview: "نمای کلی", deckFull: "تمام‌صفحه", deckNotes: "یادداشت‌ها", deckPrint: "چاپ", deckAnswer: "پاسخ",
    deckUp: "بعدی", deckNoNotes: "یادداشتی ندارد", deckSlide: "اسلاید", deckRight: "درست", deckWrong: "نادرست" },
  ar: { deckOverview: "نظرة عامة", deckFull: "ملء الشاشة", deckNotes: "الملاحظات", deckPrint: "طباعة", deckAnswer: "الإجابة",
    deckUp: "التالي", deckNoNotes: "لا توجد ملاحظات", deckSlide: "شريحة", deckRight: "صحيح", deckWrong: "خطأ" },
  en: { deckOverview: "Overview", deckFull: "Fullscreen", deckNotes: "Notes", deckPrint: "Print", deckAnswer: "Answer",
    deckUp: "Next", deckNoNotes: "No notes", deckSlide: "Slide", deckRight: "Right", deckWrong: "Wrong" },
});

export const BOARD = { w: 1440, h: 810 };
const LETTERS = { fa: ["الف", "ب", "ج", "د", "ه", "و"], ar: ["أ", "ب", "ج", "د", "هـ", "و"], en: ["A", "B", "C", "D", "E", "F"] };
const NO_WM = new Set(["cover", "chapter", "end", "statement", "quote", "bignum"]);
const SKIP_CLICK = "a,button,input,select,textarea,label,summary,details,[contenteditable],[data-noclick],.rk-chart,rasa-calendar";

const svg = (d, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  prev: svg('<path d="M15 6l-6 6 6 6"/>', "rk-flip"),
  next: svg('<path d="M9 6l6 6-6 6"/>', "rk-flip"),
  grid: svg('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
  notes: svg('<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6M9 18h3"/>'),
  full: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  print: svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
};

/** two-digit number in the page's digits: ۰۱, ٠١, 01 */
export const pad2 = (n, l = lang()) => (n < 10 ? num(0, 0, l) : "") + num(n, 0, l);

/** interlaced flower (six woven petals): a medallion for covers, chapters and avatars */
export function flowerSVG(petals = 6) {
  let g = "";
  for (let i = 0; i < petals; i++) {
    const r = (360 / petals) * i;
    g += `<ellipse class="k" cx="0" cy="-62" rx="44" ry="66" transform="rotate(${r})"/><ellipse class="l" cx="0" cy="-62" rx="44" ry="66" transform="rotate(${r})"/>`;
  }
  return `<svg class="rk-fl" viewBox="-140 -140 280 280" aria-hidden="true">${g}<circle class="c" r="15"/></svg>`;
}

/** make an ECharts preset readable on the board: bigger labels and margins (re-applied on every redraw) */
const bigCharts = new Set();
/** enlarge a charts.js entry's fonts and grid margins (×k) so it reads on a slide board */
export function bigChart(entry, k = 2.5) {
  const base = entry.build;
  const scale = (o, f) => {
    if (Array.isArray(o)) return o.map((x) => scale(x, f));
    if (!o || typeof o !== "object" || o.constructor !== Object) return o;
    const r = {};
    for (const key in o) {
      const v = o[key];
      if (key === "fontSize" && typeof v === "number") r[key] = Math.round(v * f);
      else if (key === "grid" && v && typeof v === "object" && !Array.isArray(v)) r[key] = Object.fromEntries(Object.entries(v).map(([a, b]) => [a, typeof b === "number" ? Math.round(b * f) : b]));
      else r[key] = scale(v, f);
    }
    return r;
  };
  entry.build = (tk) => {
    const deck = entry.el.closest("rasa-deck");
    const f = deck?.hasAttribute("feed") ? 1.15 : k;
    const o = scale(base(tk), f);
    o.textStyle = { ...(o.textStyle || {}), fontSize: Math.round(12 * f) };
    [o.xAxis, o.yAxis, o.radiusAxis, o.angleAxis].flat().forEach((ax) => { if (ax && typeof ax === "object") ax.axisLabel = { fontSize: Math.round(12 * f), ...(ax.axisLabel || {}) }; });
    return o;
  };
  bigCharts.add(entry);
  entry.redraw();
  return entry;
}

/** split an element's text into word spans (never letters: Persian letters stay joined).
    A gradient <em> moves as one word so its clipped background stays intact. */
function words(el) {
  let w = 0;
  const walk = (node) => [...node.childNodes].forEach((c) => {
    if (c.nodeType === 3) {
      if (!c.textContent.trim()) return;
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) return f.append(p);
        const sp = Object.assign(document.createElement("span"), { className: "rk-w", textContent: p });
        sp.style.setProperty("--w", w++);
        f.append(sp);
      });
      c.replaceWith(f);
    } else if (c.nodeType === 1 && !c.classList.contains("rk-w")) {
      if (c.matches("em,mark,.num")) { c.classList.add("rk-w"); c.style.setProperty("--w", w++); } else walk(c);
    } else if (c.nodeType === 1) { c.style.setProperty("--w", w++); }
  });
  walk(el);
}

class RasaDeck extends HTMLElement {
  connectedCallback() {
    if (this._ready) { document.addEventListener("keydown", this._key); return; }
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", () => this.connectedCallback(), { once: true }); return; }
    this._ready = true;
    this.i = 0;
    this.slides = [...this.querySelectorAll(":scope > section.rk-slide")];
    this.build();
    this.slides.forEach((s, i) => this.prepare(s, i));
    this.localize();
    this.listen();
    this.fit();
    const h = decodeURIComponent(location.hash.slice(1));
    const at = this.slides.findIndex((s) => s.id === h);
    this.go(at > -1 ? at : 0, { quiet: true, scroll: at > 0 });
  }

  /* ---------- structure ---------- */
  build() {
    this.setAttribute("role", "region");
    this.setAttribute("aria-roledescription", "slide deck");
    this.stage = Object.assign(document.createElement("div"), { className: "rk-deck-stage" });
    this.stage.append(...this.slides);
    this.progress = Object.assign(document.createElement("div"), { className: "rk-deck-progress", innerHTML: "<i></i>" });
    this.bar = document.createElement("nav");
    this.bar.className = "rk-deck-bar";
    this.bar.innerHTML = `
      <div class="rk-deck-tools">
        <button type="button" class="rk-deck-btn" data-act="overview">${ICONS.grid}</button>
        <button type="button" class="rk-deck-btn" data-act="notes">${ICONS.notes}</button>
        <button type="button" class="rk-deck-btn" data-act="full">${ICONS.full}</button>
        <button type="button" class="rk-deck-btn" data-act="print">${ICONS.print}</button>
      </div>
      <div class="rk-deck-nav">
        <button type="button" class="rk-deck-btn" data-act="prev">${ICONS.prev}</button>
        <div class="rk-deck-meter"><b class="rk-deck-count"></b><i><span></span></i></div>
        <button type="button" class="rk-deck-btn main" data-act="next">${ICONS.next}</button>
      </div>
      <div class="rk-deck-slot"></div>`;
    this.querySelectorAll(":scope > [data-deck-tools]").forEach((el) => this.bar.querySelector(".rk-deck-slot").append(el));
    this.notesEl = Object.assign(document.createElement("aside"), { className: "rk-deck-notes" });
    this.notesEl.setAttribute("aria-live", "polite");
    this.ov = Object.assign(document.createElement("div"), { className: "rk-deck-ov" });
    this.ov.setAttribute("role", "dialog");
    this.live = Object.assign(document.createElement("div"), { className: "rk-deck-sr" });
    this.live.setAttribute("aria-live", "polite");
    this.append(this.progress, this.stage, this.bar, this.notesEl, this.ov, this.live);
  }

  prepare(s, i) {
    if (!s.id) s.id = "s" + (i + 1);
    s.setAttribute("role", "group");
    s.setAttribute("aria-roledescription", "slide");
    const layout = s.dataset.layout || "";
    const head = s.querySelector(":scope > .rk-sh");
    if (head && !head.querySelector(".rk-sn")) head.prepend(Object.assign(document.createElement("b"), { className: "rk-sn" }));
    if (!NO_WM.has(layout) && s.dataset.wm !== "off" && !s.querySelector(":scope > .rk-wm")) s.prepend(Object.assign(document.createElement("i"), { className: "rk-wm", ariaHidden: "true" }));
    s.querySelectorAll(".rk-kcards,.rk-cols,.rk-steps,.rk-line,.rk-dtiles").forEach((g) => { g.style.setProperty("--n", g.children.length); g.dataset.n = g.children.length; });
    s.querySelectorAll(".rk-fl-slot").forEach((el) => { if (!el.firstElementChild) el.innerHTML = flowerSVG(+el.dataset.petals || 6); });
    // steps: data-step="" follows DOM order; equal numbers reveal together
    let auto = 0;
    const map = new Map();
    s.querySelectorAll("[data-step]").forEach((el) => {
      const v = parseFloat(el.dataset.step);
      const key = Number.isNaN(v) ? ++auto : v;
      auto = Math.max(auto, key);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(el);
    });
    s._steps = [...map.keys()].sort((a, b) => a - b).map((k) => map.get(k));
    // entrance: head, lead and each block rise in turn (step items have their own reveal)
    const BOX = ".rk-body,.rk-text,.rk-dcopy,.rk-quiz";
    const parts = [...s.querySelectorAll(`:scope > :not(.rk-wm,.rk-bg,.rk-band,aside,.rk-ghost,.rk-vine), :scope :is(${BOX}) > *`)]
      .filter((el) => !el.matches(`${BOX},[data-step],aside`) && !el.parentElement.closest(".rk-opts,.rk-qfoot,[data-step]"));
    parts.forEach((el, k) => { el.classList.add("rk-a"); el.style.setProperty("--i", k); });
    s._shown = 0;
    s.querySelectorAll(".rk-quiz").forEach((q) => this.quiz(q));
  }

  quiz(q) {
    const opts = [...q.querySelectorAll(".rk-opt")];
    opts.forEach((o) => {
      o.type = "button";
      if (!o.querySelector(".l")) o.prepend(Object.assign(document.createElement("b"), { className: "l" }));
      o.addEventListener("click", () => this.answer(q, opts.indexOf(o)));
    });
    q.querySelector(".rk-reveal")?.addEventListener("click", () => this.answer(q, -1));
  }
  answer(q, pick) {
    if (q.classList.contains("done")) return;
    const opts = [...q.querySelectorAll(".rk-opt")];
    const right = opts.findIndex((o) => o.hasAttribute("data-ok"));
    opts.forEach((o, i) => {
      o.classList.toggle("ok", i === right);
      o.classList.toggle("no", i === pick && i !== right);
      o.setAttribute("aria-disabled", "true");
    });
    q.classList.add("done");
    q.classList.toggle("won", pick === right);
    if (pick > -1) this.live.textContent = t(pick === right ? "deckRight" : "deckWrong");
  }

  /* ---------- language: digits, letters, labels ---------- */
  localize() {
    const l = lang();
    this.slides.forEach((s, i) => {
      s.setAttribute("aria-label", `${t("deckSlide")} ${num(i + 1)}`);
      s.querySelectorAll(":scope > .rk-sh > .rk-sn, :scope > .rk-wm").forEach((el) => (el.textContent = pad2(i + 1, l)));
      s.querySelectorAll(".rk-quiz").forEach((q) => q.querySelectorAll(".rk-opt > .l").forEach((b, k) => (b.textContent = (LETTERS[l] || LETTERS.en)[k] || num(k + 1))));
      s.querySelectorAll(".rk-sum > li").forEach((li, k) => { let n = li.querySelector(":scope > .rk-n"); if (!n) { n = Object.assign(document.createElement("b"), { className: "rk-n" }); li.prepend(n); } n.textContent = pad2(k + 1, l); });
      s.querySelectorAll(".rk-steps > li").forEach((li, k) => { let n = li.querySelector(":scope > .rk-n"); if (!n) { n = Object.assign(document.createElement("b"), { className: "rk-n" }); li.prepend(n); } n.textContent = num(k + 1, 0, l); });
      s.querySelectorAll(".rk-cnum[data-chapter]").forEach((el) => (el.textContent = pad2(+el.dataset.chapter, l)));
      s.querySelectorAll(".rk-cols").forEach((c) => (c.dataset.vs = t("vs")));
      s.querySelectorAll("table").forEach((tb) => {
        const heads = [...tb.querySelectorAll("thead th")].map((th) => th.textContent.trim());
        tb.querySelectorAll("tbody tr").forEach((tr) => [...tr.children].forEach((td, k) => (td.dataset.label = heads[k] || "")));
      });
      s.querySelectorAll("[data-count]").forEach((el) => (el.textContent = num(+el.dataset.count, +el.dataset.dec || 0, l)));
      s.querySelectorAll("[data-words]").forEach(words);
    });
    const lab = { overview: "deckOverview", notes: "deckNotes", full: "deckFull", print: "deckPrint", prev: "prev", next: "next" };
    this.bar.querySelectorAll("[data-act]").forEach((b) => { const s = t(lab[b.dataset.act]); b.title = s; b.setAttribute("aria-label", s); });
    this.ov.setAttribute("aria-label", t("deckOverview"));
    this.querySelectorAll(".rk-reveal").forEach((b) => { if (!b.dataset.i18n) b.textContent = t("deckAnswer"); });
    this.paint();
  }

  /* ---------- events ---------- */
  listen() {
    this.bar.addEventListener("click", (e) => {
      const a = e.target.closest("[data-act]")?.dataset.act;
      if (a === "prev") this.prev(); else if (a === "next") this.next();
      else if (a === "overview") this.overview(); else if (a === "notes") this.notes();
      else if (a === "full") this.fullscreen(); else if (a === "print") print();
    });
    this._key = (e) => this.key(e);
    document.addEventListener("keydown", this._key);
    // click zones: the start third goes back, the rest goes forward
    this.stage.addEventListener("click", (e) => {
      if (this.feed || this._swiped || e.target.closest(SKIP_CLICK) || getSelection()?.toString()) { this._swiped = false; return; }
      const r = this.stage.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
      const back = conf().dir === "rtl" ? f > 0.7 : f < 0.3;
      back ? this.prev() : this.next();
    });
    let p0 = null;
    this.stage.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") p0 = { x: e.clientX, y: e.clientY }; });
    this.stage.addEventListener("pointerup", (e) => {
      if (!p0 || this.feed) return (p0 = null);
      const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0 = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      this._swiped = true; setTimeout(() => (this._swiped = false), 400);
      (dx > 0) === (conf().dir === "rtl") ? this.next() : this.prev();
    });
    new ResizeObserver(() => this.fit()).observe(this);
    addEventListener("resize", () => this.fit());
    addEventListener("hashchange", () => { const k = this.slides.findIndex((s) => s.id === decodeURIComponent(location.hash.slice(1))); if (k > -1 && k !== this.i) this.go(k, { scroll: true }); });
    document.addEventListener("rk:lang", () => this.localize());
    addEventListener("beforeprint", () => { this.toggleAttribute("printing", true); this.slides.forEach((s) => this.show(s, s._steps.length)); this.getAnimations?.({ subtree: true }).forEach((x) => x.finish?.()); });
    addEventListener("afterprint", () => { this.removeAttribute("printing"); this.fit(); });
    this.ov.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { this.overview(false); this.go(+b.dataset.go, { scroll: true }); } else if (e.target === this.ov) this.overview(false); });
    // feed: the card in view is the current slide
    this.io = new IntersectionObserver((es) => {
      if (!this.feed) return;
      es.forEach((en) => {
        if (!en.isIntersecting) return;
        const k = this.slides.indexOf(en.target);
        if (!en.target._seen) { en.target._seen = true; this.count(en.target); }
        if (k !== this.i) { this.i = k; this.paint(); this.hash(); }
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    this.slides.forEach((s) => this.io.observe(s));
    this.io2 = new IntersectionObserver((es) => es.forEach((en) => {
      // cards skipped by a fast fling (and everything above) are switched on too, never left blank
      if (this.feed && en.isIntersecting) this.slides.slice(0, this.slides.indexOf(en.target) + 1).forEach((x) => { if (!x.classList.contains("on")) { x.classList.add("on"); this.io2.unobserve(x); } });
    }), { threshold: 0.12 });
    this.slides.forEach((s) => this.io2.observe(s));
  }

  key(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !this.isConnected) return;
    if (e.target.closest?.("input,textarea,select,[contenteditable]")) return;
    const rtl = conf().dir === "rtl";
    const c = e.code, k = e.key;
    if (c === "KeyG" || k === "Escape") { if (k === "Escape" && !this.hasAttribute("overview") && document.fullscreenElement) return; e.preventDefault(); return this.overview(); }
    if (this.feed) return; // the phone feed scrolls natively
    if (this.hasAttribute("overview")) return;
    const go = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[k];
    if (go) { e.preventDefault(); return go > 0 ? this.next() : this.prev(); }
    if (k === " " || c === "Space") { e.preventDefault(); return e.shiftKey ? this.prev() : this.next(); }
    if (k === "Home") { e.preventDefault(); return this.go(0); }
    if (k === "End") { e.preventDefault(); return this.go(this.slides.length - 1, { end: true }); }
    if (c === "KeyF") return this.fullscreen();
    if (c === "KeyN") return this.notes();
    const d = /^Digit([1-6])$/.exec(c);
    if (d) this.slides[this.i].querySelectorAll(".rk-quiz .rk-opt")[+d[1] - 1]?.click();
  }

  /* ---------- layout ---------- */
  fit() {
    if (this.hasAttribute("printing")) return;
    const w = this.clientWidth || innerWidth, h = innerHeight;
    const below = +(this.getAttribute("feed-below") || 700);
    const feed = w < below || (w < 1000 && w / h < 0.8);
    if (feed !== this.feed) {
      this.toggleAttribute("feed", feed);
      this.feed = feed;
      this.slides.forEach((s) => this.show(s, feed ? s._steps.length : s === this.slides[this.i] ? s._shown : 0));
      if (feed) this.overview(false);
      bigCharts.forEach((c) => this.contains(c.el) && c.redraw());
      if (feed) requestAnimationFrame(() => this.slides[this.i]?.scrollIntoView({ block: "start" }));
    }
    if (!feed) {
      const sw = this.stage.clientWidth, sh = this.stage.clientHeight;
      const k = Math.max(0.1, Math.min((sw - 24) / BOARD.w, (sh - 20) / BOARD.h));
      this.style.setProperty("--k", k.toFixed(4));
    }
  }

  /* ---------- navigation ---------- */
  get index() { return this.i; }
  show(s, n, draw = false) {
    const was = s._shown;
    s._shown = Math.max(0, Math.min(n, s._steps.length));
    s._steps.forEach((g, k) => g.forEach((el) => el.classList.toggle("rk-shown", k < s._shown)));
    if (draw && s._shown > was) s._steps[s._shown - 1].forEach((el) => el.querySelectorAll("rasa-motif").forEach((m) => m.redraw?.()));
  }
  next() {
    const s = this.slides[this.i];
    if (!this.feed && s._shown < s._steps.length) { this.show(s, s._shown + 1, true); this.emit(); return; }
    if (this.i < this.slides.length - 1) this.go(this.i + 1, { scroll: true });
  }
  prev() {
    const s = this.slides[this.i];
    if (!this.feed && s._shown > 0) { this.show(s, s._shown - 1); this.emit(); return; }
    if (this.i > 0) this.go(this.i - 1, { end: true, scroll: true });
  }
  go(i, { end = false, quiet = false, scroll = false } = {}) {
    i = Math.max(0, Math.min(this.slides.length - 1, i | 0));
    const was = this.i;
    this.i = i;
    const s = this.slides[i];
    if (this.feed) {
      if (scroll) s.scrollIntoView({ behavior: reduced() || quiet ? "auto" : "smooth", block: "start" });
    } else {
      const dir = (i >= was ? 1 : -1) * (conf().dir === "rtl" ? -1 : 1);
      this.style.setProperty("--dx", quiet ? "0px" : dir * 56 + "px");
      this.slides.forEach((x, k) => { x.classList.toggle("on", k === i); x.inert = k !== i; x.setAttribute("aria-hidden", k !== i); });
      this.show(s, end ? s._steps.length : 0);
      if (!quiet && was !== i) {
        this.count(s);
        s.querySelectorAll("rasa-motif[draw]").forEach((m) => m.redraw?.());
      } else if (quiet) this.count(s);
    }
    this.paint();
    this.hash();
    this.emit();
    if (this.hasAttribute("notes")) this.fillNotes();
  }
  count(s) { s.querySelectorAll("[data-count]").forEach((el) => countUp(el, +el.dataset.count, { dec: +el.dataset.dec || 0, duration: 1200 })); }
  hash() {
    if (this.hasAttribute("no-hash")) return;
    try { history.replaceState(null, "", "#" + this.slides[this.i].id); } catch { /* file:// */ }
  }
  emit() { this.dispatchEvent(new CustomEvent("rk:slide", { bubbles: true, detail: { index: this.i, slide: this.slides[this.i], step: this.slides[this.i]._shown } })); }
  paint() {
    const n = this.slides.length, i = this.i ?? 0, p = ((i + 1) / n) * 100;
    this.style.setProperty("--p", p.toFixed(2) + "%");
    this.bar.querySelector(".rk-deck-count").textContent = `${num(i + 1)} / ${num(n)}`;
    this.bar.querySelector('[data-act="prev"]').disabled = i === 0 && !this.slides[0]?._shown;
    this.bar.querySelector('[data-act="next"]').disabled = i === n - 1 && this.slides[i]._shown >= this.slides[i]._steps.length;
  }

  /* ---------- views ---------- */
  overview(on = !this.hasAttribute("overview")) {
    this.toggleAttribute("overview", on);
    if (!on) { this.ov.innerHTML = ""; this.stage.inert = false; return; }
    this.stage.inert = true;
    this.ov.innerHTML = `<div class="rk-deck-ovgrid">${this.slides.map((s, k) =>
      `<button type="button" data-go="${k}" class="${k === this.i ? "on" : ""}"><span class="rk-deck-thumb"></span><b>${pad2(k + 1)}</b></button>`).join("")}</div>`;
    const thumbs = this.ov.querySelectorAll(".rk-deck-thumb");
    this.slides.forEach((s, k) => {
      const c = s.cloneNode(true);
      c.removeAttribute("id"); c.inert = true; c.removeAttribute("aria-hidden");
      c.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
      c.querySelectorAll("rasa-motif[draw]").forEach((m) => m.removeAttribute("draw"));
      c.querySelectorAll("[data-step]").forEach((x) => x.classList.add("rk-shown"));
      c.classList.add("on", "rk-clone");
      thumbs[k].append(c);
    });
    requestAnimationFrame(() => {
      const w = thumbs[0]?.clientWidth || 240;
      this.ov.style.setProperty("--tk", (w / BOARD.w).toFixed(4));
      this.ov.querySelector("button.on")?.focus({ preventScroll: false });
    });
  }
  notes(on = !this.hasAttribute("notes")) { this.toggleAttribute("notes", on); if (on) this.fillNotes(); }
  fillNotes() {
    const s = this.slides[this.i], nx = this.slides[this.i + 1];
    const body = s.querySelector("aside.notes");
    const title = (x) => x?.querySelector("h1,h2,.rk-q")?.textContent.trim() || "";
    this.notesEl.innerHTML = `<header><b>${t("deckNotes")}</b><span>${num(this.i + 1)} / ${num(this.slides.length)}</span></header>
      <div class="rk-deck-nb"></div>${nx ? `<footer><small>${t("deckUp")}</small> <span></span></footer>` : ""}`;
    const nb = this.notesEl.querySelector(".rk-deck-nb");
    if (body) nb.innerHTML = body.innerHTML; else nb.textContent = t("deckNoNotes");
    const f = this.notesEl.querySelector("footer span"); if (f) f.textContent = title(nx);
  }
  fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else this.requestFullscreen?.().catch(() => {});
  }
  disconnectedCallback() { document.removeEventListener("keydown", this._key); }
}
if (!customElements.get("rasa-deck")) customElements.define("rasa-deck", RasaDeck);
