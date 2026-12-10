// Rasa Kit · nav.js — behaviour for the header, rail, sidebar, dock and sheet. MIT.
// Load nav.css after kit.css. Every pattern also works with no JS; JS only makes it alive.
//
//   island(el)      compact the floating header after 40px of scroll
//   mega(el)        a header where one panel opens at a time (button + aria-expanded)
//   rail(el)        widen on hover, pin on click, close on Escape
//   snav(el)        collapse/expand the sidebar and remember it in localStorage
//   hnav(el)        slide the active pill under the current link
//   dock(el)        keyboard support for the bottom dock
//   sheet(el)      the phone menu: open/close, focus trap, Escape
//   crumbs(el)      aria-current on the last crumb
//   bootNav(scope)  everything declared with a data attribute

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ── island ── */
export function island(el) {
  if (!el) return { destroy() {} };
  const on = () => el.classList.toggle("compact", scrollY > 40);
  on();
  addEventListener("scroll", on, { passive: true });
  return { destroy: () => removeEventListener("scroll", on) };
}

/* ── mega menu ── */
export function mega(el) {
  if (!el) return { destroy() {} };
  const triggers = $$(".rk-mega-trigger", el);
  const panels = $$(".rk-mega-panel", el);
  const close = (except) => {
    triggers.forEach((t) => { if (t !== except) t.setAttribute("aria-expanded", "false"); });
    panels.forEach((p) => { if (p.id !== except?.getAttribute("aria-controls")) p.classList.remove("open"); });
  };
  triggers.forEach((t) => {
    t.addEventListener("click", () => {
      const open = t.getAttribute("aria-expanded") === "true";
      close(t);
      t.setAttribute("aria-expanded", String(!open));
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel?.classList.toggle("open", !open);
    });
    t.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); t.focus(); } });
  });
  el.addEventListener("pointerleave", () => close());
  return { close, destroy() {} };
}

/* ── rail ── */
export function rail(el) {
  if (!el) return { destroy() {} };
  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-pin]")) { el.classList.toggle("open"); return; }
  });
  const esc = (e) => { if (e.key === "Escape") el.classList.remove("open"); };
  addEventListener("keydown", esc);
  return { destroy: () => removeEventListener("keydown", esc) };
}

/* ── sidebar with memory ── */
export function snav(el, key = "rk-snav") {
  if (!el) return { destroy() {} };
  const btn = $("[data-collapse]", el);
  const read = () => { try { return localStorage.getItem(key) === "1"; } catch { return false; } };
  const apply = (c) => {
    el.classList.toggle("collapsed", c);
    btn?.setAttribute("aria-expanded", String(!c));
    try { localStorage.setItem(key, c ? "1" : "0"); } catch { /* private mode */ }
    el.dispatchEvent(new CustomEvent("nav:collapse", { detail: { collapsed: c } }));
  };
  if (read()) el.classList.add("collapsed");
  btn?.addEventListener("click", () => apply(!el.classList.contains("collapsed")));
  const open = $("[data-open]", el);
  open?.addEventListener("click", () => el.classList.add("open"));
  return { el, collapse: (c) => apply(c ?? !el.classList.contains("collapsed")), destroy() {} };
}

/* ── sliding pill ── */
export function hnav(el) {
  if (!el) return { destroy() {} };
  let pill = $(".pill", el);
  if (!pill) {
    pill = document.createElement("span");
    pill.className = "pill";
    el.append(pill);
  }
  const move = () => {
    const cur = $('a[aria-current="page"]', el) || $("a", el);
    if (!cur) { pill.style.width = "0"; return; }
    const r = cur.getBoundingClientRect();
    const host = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    const x = rtl ? host.right - r.right : r.left - host.left;
    pill.style.insetInlineStart = `${x + el.scrollLeft}px`;
    pill.style.width = `${r.width}px`;
  };
  requestAnimationFrame(move);
  addEventListener("resize", move);
  el.addEventListener("scroll", move, { passive: true });
  el.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    $$("a", el).forEach((x) => x.removeAttribute("aria-current"));
    a.setAttribute("aria-current", "page");
    move();
  });
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(move).observe(el);
  return { move, destroy() {} };
}

/* ── dock ── */
export function dock(el) {
  if (!el) return { destroy() {} };
  const btns = $$("button", el);
  btns.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener("keydown", (e) => {
      const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      const next = (i + dir + btns.length) % btns.length;
      btns.forEach((x, k) => { x.tabIndex = k === next ? 0 : -1; });
      btns[next].focus();
    });
  });
  return { destroy() {} };
}

/* ── phone sheet ── */
export function sheet(el) {
  if (!el) return { destroy() {} };
  let last = null;
  const open = (trigger) => {
    last = trigger || document.activeElement;
    el.classList.add("open");
    el.querySelector(".panel a, .panel button")?.focus();
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    el.classList.remove("open");
    document.body.style.overflow = "";
    if (last && typeof last.focus === "function") last.focus();
  };
  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]") || e.target.classList.contains("scrim")) close();
  });
  addEventListener("keydown", (e) => {
    if (!el.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") {
      const f = $$("a, button", el).filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }
  });
  return { open, close, destroy() {} };
}

/* ── breadcrumbs ── */
export function crumbs(el) {
  if (!el) return { destroy() {} };
  const links = $$("a", el);
  if (links.length) {
    links.forEach((a) => a.removeAttribute("aria-current"));
    links[links.length - 1].setAttribute("aria-current", "page");
  }
  return { destroy() {} };
}

/* ── boot ── */
export function bootNav(scope = document) {
  island($("[data-island]", scope));
  mega($("[data-mega]", scope));
  rail($("[data-rail]", scope));
  $$("[data-snav]", scope).forEach((el) => snav(el));
  $$("[data-hnav]", scope).forEach((el) => hnav(el));
  dock($("[data-dock]", scope));
  crumbs($("[data-crumbs]", scope));
  const s = $("[data-sheet]", scope);
  if (s) {
    const api = sheet(s);
    $$("[data-sheet-open]", scope).forEach((b) => b.addEventListener("click", () => api.open(b)));
  }
}

if (typeof document !== "undefined") {
  const boot = () => bootNav(document);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
}
