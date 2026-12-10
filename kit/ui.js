// Rasa Kit · ui.js — UI elements for fa / ar / en. MIT.
// Load kit/ui.css after kit/kit.css.
// Every string goes through i18n.js, every number through num(), every colour through tokens.css.
//
// ── Custom elements ────────────────────────────────────────────────────────────────────────────
// <rasa-tabs variant="underline|segmented" selected="0">          children: [data-tab] buttons + [data-panel] blocks (same order)
//     el.select(i) · event "change" {index}
// <rasa-menu> <button data-trigger>…</button> <div data-menu><button data-value="edit">…</button></div> </rasa-menu>
//     opens in the top layer (popover), arrow keys, Esc, outside click · event "select" {value}
// <rasa-popover> <button data-trigger>…</button> <div data-pop>…any content…</div> </rasa-popover>    el.open() / el.close()
// <rasa-stepper steps="a|b|c" current="0">   numbered; only steps before `current` are ticked (never pre-ticked)
// <rasa-timeline>   el.items = [{at: Date|ISO, title, note?, icon?}] → grouped by day, «time since previous» on each item
// <rasa-ring value="72" size="120" label="…" | label-key="i18nKey">   progress ring, number in the centre; set value to animate
// <rasa-avatar name="نگار رضایی" size="40" src?>   initials (ZWNJ keeps Persian letters apart), brand tint from the name
// <rasa-pager pages="8" page="1">   event "change" {page}; pageList(page, pages) is exported
// <rasa-empty kind="boteh" title="…">   motif from islimi.js + title + any children (actions)
// <rasa-rating value="4" max="5" name="rate">   radiogroup of stars, hidden input for forms · event "change" {value}
// <rasa-upload accept="image/*,.pdf" multiple name="docs" max-mb="5">   drop zone + preview tiles + progress
//     el.files (File[]) · el.uploader = async (file, onProgress) => {} (default: simulated) · event "change"
// <rasa-otp length="6" name="otp">   boxes, paste, Latin/Persian/Arabic digits · el.value (Latin) · events "input", "complete"
// <rasa-copy value="IR06…" label="شبا" | label-key="i18nKey" icon="bank">   copy-to-clipboard field
// <rasa-qr text="K7Q-M4X" size="112">   deterministic QR-like PLACEHOLDER (not scannable; swap for a real encoder)
//
// ── Class / data-attribute enhancements (CSS in ui.css, behaviour wired here by delegation) ──────
// .rk-acc[data-rk-accordion="single|multi"] > details > summary + .rk-acc-body     animated open/close
// <dialog class="rk-dialog|rk-sheet"><div class="rk-dlg-box">…</div></dialog>   sheet = bottom sheet on phones, side drawer ≥ 760px
//     [data-rk-open="dialogId"] opens, [data-rk-close] closes, backdrop click and Esc close (animated)
// [data-tip="text"] or [data-tip-key="i18nKey"]   tooltip (hover + keyboard focus, aria-describedby)
// .rk-chip > button[data-rk-remove]   removable chip (event "rk:remove" bubbles from the chip)
// .rk-alert[data-tone="info|ok|warn|bad"] > button[data-rk-dismiss]   brand surface, tone is only a small dot
// .rk-slider (an .rk-field) > input.rk-range + [data-out]   big live value; --p drives the fill
// .rk-seg > label > input[type=radio] + span   segmented control · .rk-bar > i[style="--v:60%"] progress bar
// <i data-icon="calendar" data-size="18"></i>   filled with the kit icon (see icon())
// .rk-crumbs, .rk-badge, .rk-skel, .rk-ticket   CSS only
//
// ── Functions ──────────────────────────────────────────────────────────────────────────────────
// icon(name, size) · openDialog(idOrEl) · closeDialog(el) · confirmDialog({title,text,ok,icon}) → Promise<boolean>
// place(anchor, floating, {align}) · initials(name) · avatarHTML(name, size) · pageList(page, pages) · fileSize(bytes)
// initChrome({lang, theme, palettes}) wires the header: language tiles, theme toggle, palette dots (?lang=&theme=&palette= win)
// enhance(root) re-scans sliders (runs once on import).

import { t, register, num, lang, conf, dateFmt, digits, setLang, initLang, LANGS } from "./i18n.js";
import { enDigits } from "./fa.js";
import { reduced, toast, themeReveal } from "./motion.js";
import "./islimi.js";

register({
  fa: { uiRemove: "حذف", uiDrop: "فایل را اینجا رها کن", uiBrowse: "انتخاب فایل", uiUploaded: "بارگذاری شد", uiTooBig: "حجم زیاد است", uiFiles: "{n} فایل",
    uiOtp: "کد تأیید", uiDigit: "رقم {n}", uiRating: "امتیاز", uiStar: "{n} ستاره", uiPager: "صفحه‌ها", uiCrumbs: "مسیر", uiMenu: "گزینه‌ها", uiLater: "{d} بعد",
    uiQr: "کد QR نمایشی", uiOk: "تأیید", uiDismiss: "بستن پیام", uiLight: "روشن", uiDark: "تیره", uiPalette: "پالت", uiDone: "انجام شد", uiStepOf: "مرحله {a} از {b}", toman: "تومان" },
  ar: { uiRemove: "إزالة", uiDrop: "أفلت الملف هنا", uiBrowse: "اختر ملفًا", uiUploaded: "تم الرفع", uiTooBig: "الحجم كبير", uiFiles: "{n} ملفات",
    uiOtp: "رمز التحقق", uiDigit: "الرقم {n}", uiRating: "التقييم", uiStar: "{n} نجوم", uiPager: "الصفحات", uiCrumbs: "المسار", uiMenu: "خيارات", uiLater: "بعد {d}",
    uiQr: "رمز QR تجريبي", uiOk: "تأكيد", uiDismiss: "إغلاق الرسالة", uiLight: "فاتح", uiDark: "داكن", uiPalette: "اللوحة", uiDone: "تم", uiStepOf: "الخطوة {a} من {b}", toman: "تومان" },
  en: { uiRemove: "Remove", uiDrop: "Drop files here", uiBrowse: "Choose file", uiUploaded: "Uploaded", uiTooBig: "File too large", uiFiles: "{n} files",
    uiOtp: "Verification code", uiDigit: "Digit {n}", uiRating: "Rating", uiStar: "{n} stars", uiPager: "Pages", uiCrumbs: "Breadcrumb", uiMenu: "Options", uiLater: "{d} later",
    uiQr: "Sample QR code", uiOk: "Confirm", uiDismiss: "Dismiss", uiLight: "Light", uiDark: "Dark", uiPalette: "Palette", uiDone: "Done", uiStepOf: "Step {a} of {b}", toman: "Toman" },
});

// ---------- icons (original strokes, 24×24) ----------
const P = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M20 6L9 17l-5-5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  chev: '<path d="M9 6l6 6-6 6"/>', chevDown: '<path d="M6 9l6 6 6-6"/>', more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/>', download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  file: '<path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z"/><path d="M14 3v5h5"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V4a1 1 0 00-1-1H4a1 1 0 00-1 1v11a1 1 0 001 1h4"/>',
  star: '<path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', filter: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
  columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>', rows: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>', users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0114 0M17 11a4 4 0 000-8M22 21a7 7 0 00-5-6.7"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>', id: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M14 10h5M14 14h4"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>', moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>', scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
  drop: '<path d="M12 3c3 4 5 6.5 5 10a5 5 0 01-10 0c0-3.5 2-6 5-10z"/>', sparkle: '<path d="M12 2l2.4 5.6L20 8l-4.2 4 1.2 6L12 15l-5 3 1.2-6L4 8l5.6-.4z"/>',
  nail: '<path d="M8 3h8l-1 7h-6zM9 10l-2 11h10l-2-11"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', map: '<path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  ticket: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
  chart: '<path d="M3 3v18h18M7 15l4-4 4 4 5-6"/>', layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>', code: '<path d="M9 8l-5 4 5 4M15 8l5 4-5 4"/>',
  wallet: '<path d="M3 7a2 2 0 012-2h13v4M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2z"/><path d="M16 14h.01"/>', percent: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
};
/** inline SVG icon; decorative (aria-hidden) */
export const icon = (name, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.info}</svg>`;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let uidN = 0;
const uid = (p = "rk") => `${p}-${++uidN}`;
const rtl = () => conf().dir === "rtl";
const onLang = (el, fn) => { el._lang = fn; document.addEventListener("rk:lang", fn); };
const offLang = (el) => el._lang && document.removeEventListener("rk:lang", el._lang);

// ---------- floating placement (top layer, clamped to the viewport: never widens the page) ----------
/** position a floating element next to its anchor, clamped to the viewport */
export function place(anchor, float, { align = "start", gap = 8 } = {}) {
  const a = anchor.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight;
  float.style.maxWidth = `${vw - 16}px`;
  const fw = float.offsetWidth, fh = float.offsetHeight;
  let top = a.bottom + gap;
  if (top + fh > vh - 8 && a.top - gap - fh > 8) top = a.top - gap - fh;
  let left = align === "center" ? a.left + a.width / 2 - fw / 2 : rtl() ? a.right - fw : a.left;
  left = Math.max(8, Math.min(left, vw - fw - 8));
  Object.assign(float.style, { top: `${Math.max(8, top)}px`, left: `${left}px` });
}
const canPop = typeof HTMLElement !== "undefined" && "popover" in HTMLElement.prototype;

// ---------- tabs ----------
class RasaTabs extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    this.tabs = [...this.querySelectorAll(":scope > [data-tab]")];
    this.panels = [...this.querySelectorAll(":scope > [data-panel]")];
    const list = document.createElement("div");
    list.className = "rk-tablist"; list.setAttribute("role", "tablist");
    this.ink = document.createElement("i"); this.ink.className = "rk-ink"; this.ink.setAttribute("aria-hidden", "true");
    this.tabs.forEach((b, i) => {
      const id = uid("tab"), pid = uid("panel");
      Object.assign(b, { type: "button", id }); b.setAttribute("role", "tab"); b.setAttribute("aria-controls", pid);
      const p = this.panels[i]; if (p) { p.id = pid; p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", id); p.tabIndex = 0; }
      list.append(b);
    });
    list.append(this.ink); this.prepend(list); this.list = list;
    list.addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) this.select(this.tabs.indexOf(b)); });
    list.addEventListener("keydown", (e) => {
      const i = this.tabs.indexOf(document.activeElement); if (i < 0) return;
      const n = this.tabs.length, back = rtl() ? "ArrowRight" : "ArrowLeft", fwd = rtl() ? "ArrowLeft" : "ArrowRight";
      const j = { [fwd]: (i + 1) % n, [back]: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (j == null) return; e.preventDefault(); this.select(j, true);
    });
    new ResizeObserver(() => this.moveInk()).observe(list);
    onLang(this, () => requestAnimationFrame(() => this.moveInk()));
    this.select(+this.getAttribute("selected") || 0, false, true);
  }
  disconnectedCallback() { offLang(this); }
  select(i, focus = false, first = false) {
    if (!this.tabs[i]) return;
    const prev = this.index; this.index = i;
    this.tabs.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
    this.panels.forEach((p, k) => {
      p.hidden = k !== i;
      if (k === i && !first && !reduced()) p.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(.23,1,.32,1)" });
    });
    if (focus) this.tabs[i].focus();
    this.moveInk();
    if (!first && prev !== i) this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { index: i } }));
  }
  moveInk() {
    const b = this.tabs[this.index]; if (!b) return;
    const seg = this.getAttribute("variant") === "segmented";
    Object.assign(this.ink.style, { left: `${b.offsetLeft}px`, width: `${b.offsetWidth}px`,
      top: `${seg ? b.offsetTop : b.offsetTop + b.offsetHeight - 2}px`, height: `${seg ? b.offsetHeight : 2}px` });
  }
}

// ---------- menu + popover (top layer) ----------
class RasaFloat extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    const isMenu = this.localName === "rasa-menu";
    this.trigger = this.querySelector("[data-trigger]");
    this.pop = this.querySelector(isMenu ? "[data-menu]" : "[data-pop]");
    if (!this.trigger || !this.pop) return;
    this.pop.id ||= uid(isMenu ? "menu" : "pop");
    this.pop.classList.add(isMenu ? "rk-menu" : "rk-popover");
    this.pop.setAttribute("role", isMenu ? "menu" : "dialog");
    this.trigger.type = "button";
    this.trigger.setAttribute("aria-haspopup", isMenu ? "menu" : "dialog");
    this.trigger.setAttribute("aria-expanded", "false");
    this.trigger.setAttribute("aria-controls", this.pop.id);
    if (isMenu) this.pop.querySelectorAll("button,a").forEach((b) => { b.setAttribute("role", "menuitem"); b.tabIndex = -1; if (b.localName === "button") b.type = "button"; });
    if (canPop) {
      this.pop.setAttribute("popover", "auto");
      this.trigger.popoverTargetElement = this.pop;
      this.pop.addEventListener("toggle", (e) => this.toggled(e.newState === "open", isMenu));
    } else {
      this.pop.hidden = true;
      this.trigger.addEventListener("click", () => (this.pop.hidden ? this.open() : this.close()));
    }
    addEventListener("resize", () => this.isOpen && place(this.trigger, this.pop));
    if (isMenu) {
      this.pop.addEventListener("click", (e) => {
        const b = e.target.closest("[role=menuitem]"); if (!b) return;
        this.close(); this.trigger.focus();
        this.dispatchEvent(new CustomEvent("select", { bubbles: true, detail: { value: b.dataset.value ?? b.textContent.trim() } }));
      });
      this.pop.addEventListener("keydown", (e) => {
        const items = [...this.pop.querySelectorAll("[role=menuitem]")], i = items.indexOf(document.activeElement);
        const j = { ArrowDown: (i + 1) % items.length, ArrowUp: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
        if (j != null) { e.preventDefault(); items[j].focus(); }
        if (e.key === "Tab") this.close();
      });
    }
  }
  get isOpen() { return canPop ? this.pop.matches(":popover-open") : !this.pop.hidden; }
  toggled(open, isMenu) {
    this.trigger.setAttribute("aria-expanded", open);
    if (!open) return;
    place(this.trigger, this.pop, { align: this.getAttribute("align") || "start" });
    if (!reduced()) this.pop.animate([{ opacity: 0, transform: "translateY(-4px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "cubic-bezier(.23,1,.32,1)" });
    (isMenu ? this.pop.querySelector("[role=menuitem]") : this.pop.querySelector("button,input,[tabindex]"))?.focus();
  }
  open() { if (canPop) this.pop.showPopover(); else { this.pop.hidden = false; this.toggled(true, this.localName === "rasa-menu"); } }
  close() { if (canPop) { if (this.isOpen) this.pop.hidePopover(); } else { this.pop.hidden = true; this.trigger.setAttribute("aria-expanded", "false"); } }
}
class RasaMenu extends RasaFloat {}
class RasaPopover extends RasaFloat {}

// ---------- tooltip (one shared element) ----------
let tipEl;
function showTip(el) {
  const text = el.dataset.tipKey ? t(el.dataset.tipKey) : el.dataset.tip; if (!text) return;
  if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "rk-tip"; tipEl.id = uid("tip"); tipEl.setAttribute("role", "tooltip"); if (canPop) tipEl.setAttribute("popover", "manual"); document.body.append(tipEl); }
  tipEl.textContent = text;
  if (canPop) { if (!tipEl.matches(":popover-open")) tipEl.showPopover(); } else tipEl.hidden = false;
  el.setAttribute("aria-describedby", tipEl.id);
  const a = el.getBoundingClientRect(), vw = document.documentElement.clientWidth;
  tipEl.style.maxWidth = `${Math.min(260, vw - 16)}px`;
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  const top = a.top - h - 8 > 4 ? a.top - h - 8 : a.bottom + 8;
  Object.assign(tipEl.style, { top: `${top}px`, left: `${Math.max(8, Math.min(a.left + a.width / 2 - w / 2, vw - w - 8))}px` });
  tipEl.classList.add("on");
}
function hideTip(el) {
  if (!tipEl) return; tipEl.classList.remove("on");
  if (canPop) { if (tipEl.matches(":popover-open")) tipEl.hidePopover(); } else tipEl.hidden = true;
  el?.removeAttribute("aria-describedby");
}

// ---------- dialogs ----------
const dlgOf = (x) => (typeof x === "string" ? document.getElementById(x) : x);
/** open a <dialog> by id or element as a modal (focus moves in, Esc closes) */
export function openDialog(x) {
  const d = dlgOf(x); if (!d || d.open) return d;
  d.showModal(); d.querySelector("[autofocus]")?.focus();
  return d;
}
/** close a dialog with its exit animation; focus returns to the opener */
export function closeDialog(x, value = "") {
  const d = dlgOf(x); if (!d?.open || d.classList.contains("rk-out")) return;
  const done = () => { d.classList.remove("rk-out"); d.close(value); };
  if (reduced()) return done();
  d.classList.add("rk-out"); setTimeout(done, 200);
}
/** await confirmDialog({title, text, ok, icon}) → true / false */
export function confirmDialog({ title = "", text = "", ok = t("uiOk"), cancel = t("cancel"), icon: ic = "info" } = {}) {
  const d = document.createElement("dialog");
  d.className = "rk-dialog";
  d.innerHTML = `<div class="rk-dlg-box rk-confirm"><span class="rk-dlg-ic">${icon(ic, 24)}</span><h3>${esc(title)}</h3>${text ? `<p class="mute">${esc(text)}</p>` : ""}
    <div class="rk-dlg-actions"><button type="button" class="rk-btn" data-rk-close>${esc(cancel)}</button><button type="button" class="rk-btn primary" data-ok autofocus>${esc(ok)}</button></div></div>`;
  d.setAttribute("aria-label", title);
  document.body.append(d);
  return new Promise((res) => {
    d.querySelector("[data-ok]").addEventListener("click", () => closeDialog(d, "ok"));
    d.addEventListener("close", () => { res(d.returnValue === "ok"); d.remove(); });
    openDialog(d);
  });
}

// ---------- stepper (never pre-ticked) ----------
class RasaStepper extends HTMLElement {
  static get observedAttributes() { return ["current", "steps"]; }
  connectedCallback() { onLang(this, () => this.render()); this.render(); }
  disconnectedCallback() { offLang(this); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  set steps(a) { this._steps = a; this.render(); }
  get steps() { return this._steps || (this.getAttribute("steps") || "").split("|").filter(Boolean); }
  set current(n) { this.setAttribute("current", n); }
  get current() { return +this.getAttribute("current") || 0; }
  render() {
    const s = this.steps, c = this.current;
    this.setAttribute("aria-label", t("uiStepOf", { a: num(c + 1), b: num(s.length) }));
    this.innerHTML = `<ol class="rk-stepper">${s.map((x, i) => `<li class="${i < c ? "done" : i === c ? "cur" : ""}"${i === c ? ' aria-current="step"' : ""}>
      <span class="n">${i < c ? icon("check", 16) : num(i + 1)}</span><b>${esc(t(x))}</b></li>`).join("")}</ol>`;
  }
}

// ---------- timeline ----------
const unitFmt = (n, unit) => new Intl.NumberFormat(`${conf().locale}-u-nu-${conf().nu}`, { style: "unit", unit, unitDisplay: "long" }).format(n);
/** «۲ ساعت» / «٢ ساعة» / «2 hours» from milliseconds */
export function duration(ms) {
  const m = Math.round(ms / 6e4);
  if (m < 60) return unitFmt(Math.max(1, m), "minute");
  if (m < 60 * 24) return unitFmt(Math.round(m / 60), "hour");
  return unitFmt(Math.round(m / 1440), "day");
}
class RasaTimeline extends HTMLElement {
  connectedCallback() { onLang(this, () => this.render()); this.render(); }
  disconnectedCallback() { offLang(this); }
  set items(a) { this._items = a; this.render(); }
  get items() { return this._items || []; }
  render() {
    if (!this.isConnected) return;
    const list = this.items.map((x) => ({ ...x, at: new Date(x.at) })).sort((a, b) => a.at - b.at);
    const dayF = dateFmt({ weekday: "long", day: "numeric", month: "long" }), timeF = dateFmt({ hour: "2-digit", minute: "2-digit" });
    const groups = new Map();
    list.forEach((x, i) => { const k = x.at.toDateString(); if (!groups.has(k)) groups.set(k, []); groups.get(k).push({ ...x, prev: list[i - 1] }); });
    this.innerHTML = [...groups.values()].map((g) => `<section class="rk-tl-day"><h4>${dayF.format(g[0].at)}</h4><ol>${g.map((x) => `
      <li><span class="rk-tl-ic">${icon(x.icon || "check", 16)}</span><div class="rk-tl-body"><b>${esc(x.title)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ""}</div>
      <div class="rk-tl-meta"><time datetime="${x.at.toISOString()}">${timeF.format(x.at)}</time>${x.prev ? `<span class="rk-tag plain">${t("uiLater", { d: duration(x.at - x.prev.at) })}</span>` : ""}</div></li>`).join("")}</ol></section>`).join("");
  }
}

// ---------- ring ----------
class RasaRing extends HTMLElement {
  static get observedAttributes() { return ["value"]; }
  connectedCallback() {
    const s = +this.getAttribute("size") || 120;
    this.style.setProperty("--size", `${s}px`);
    this.setAttribute("role", "progressbar"); this.setAttribute("aria-valuemin", 0); this.setAttribute("aria-valuemax", 100);
    this.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="trk" cx="50" cy="50" r="42"/><circle class="val" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>
      <span class="rk-ring-c"><b class="num"></b><small></small></span>`;
    onLang(this, () => this.update());
    requestAnimationFrame(() => requestAnimationFrame(() => this.update()));
  }
  disconnectedCallback() { offLang(this); }
  attributeChangedCallback() { if (this.querySelector(".val")) this.update(); }
  update() {
    const v = Math.max(0, Math.min(100, +this.getAttribute("value") || 0));
    this.querySelector(".val").style.strokeDashoffset = 100 - v;
    this.querySelector("b").textContent = num(v) + (lang() === "en" ? "%" : "٪");
    this.setAttribute("aria-valuenow", v);
    const l = this.getAttribute("label-key") ? t(this.getAttribute("label-key")) : this.getAttribute("label") || "";
    this.querySelector("small").textContent = l; this.setAttribute("aria-label", l);
  }
}

// ---------- avatar ----------
/** «نگار رضایی» → «ن‌ر» (ZWNJ keeps Persian letters unjoined), «Negar Rezaei» → «NR» */
export function initials(name = "") {
  const w = String(name).trim().split(/\s+/).filter(Boolean);
  const out = [w[0]?.[0], w.length > 1 ? w[w.length - 1][0] : ""].filter(Boolean).join("‌");
  return /[a-z]/i.test(out) ? out.replace(/‌/g, "").toUpperCase() : out;
}
const tone = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 4;
/** avatar markup: initials or photo, with the name for screen readers */
export const avatarHTML = (name, size = 36, src = "") =>
  `<span class="rk-avatar" data-tone="${tone(name)}" style="--s:${size}px" title="${esc(name)}">${src ? `<img src="${esc(src)}" alt="">` : `<span aria-hidden="true">${esc(initials(name))}</span>`}<span class="sr">${esc(name)}</span></span>`;
class RasaAvatar extends HTMLElement {
  static get observedAttributes() { return ["name", "src", "size"]; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() { this.innerHTML = avatarHTML(this.getAttribute("name") || "", +this.getAttribute("size") || 40, this.getAttribute("src") || ""); }
}

// ---------- pagination ----------
/** [1, "gap", 4, 5, 6, "gap", 12] */
export function pageList(page, pages, side = 1) {
  const out = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= side) out.push(i);
    else if (out[out.length - 1] !== "gap") out.push("gap");
  }
  return out;
}
/** pager markup for page of pages */
export function pagerHTML(page, pages) {
  const chev = (back) => `<span class="${(back ? !rtl() : rtl()) ? "flip" : ""}">${icon("chev", 16)}</span>`;
  return `<nav class="rk-pager" aria-label="${t("uiPager")}">
    <button type="button" class="rk-icon-btn" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""} aria-label="${t("prev")}">${chev(true)}</button>
    ${pageList(page, pages, document.documentElement.clientWidth < 480 ? 0 : 1).map((p) => (p === "gap" ? `<span class="gap" aria-hidden="true">⋯</span>` :
      `<button type="button" class="num" data-page="${p}" ${p === page ? 'aria-current="page"' : ""} aria-label="${t("page")} ${num(p)}">${num(p)}</button>`)).join("")}
    <button type="button" class="rk-icon-btn" data-page="${page + 1}" ${page >= pages ? "disabled" : ""} aria-label="${t("next")}">${chev(false)}</button></nav>`;
}
class RasaPager extends HTMLElement {
  static get observedAttributes() { return ["page", "pages"]; }
  connectedCallback() {
    this.addEventListener("click", (e) => {
      const b = e.target.closest("[data-page]"); if (!b || b.disabled) return;
      this.setAttribute("page", b.dataset.page);
      this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { page: +b.dataset.page } }));
      this.querySelector(`[data-page="${b.dataset.page}"].num`)?.focus();
    });
    onLang(this, () => this.render()); this.render();
  }
  disconnectedCallback() { offLang(this); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() { this.innerHTML = pagerHTML(Math.max(1, +this.getAttribute("page") || 1), Math.max(1, +this.getAttribute("pages") || 1)); }
}

// ---------- empty state ----------
class RasaEmpty extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    const kids = [...this.childNodes];
    this.classList.add("rk-empty");
    this.innerHTML = `<rasa-motif kind="${esc(this.getAttribute("kind") || "boteh")}" draw></rasa-motif><b></b><div class="rk-empty-act"></div>`;
    this.querySelector(".rk-empty-act").append(...kids);
    const set = () => (this.querySelector("b").textContent = this.getAttribute("title-key") ? t(this.getAttribute("title-key")) : this.getAttribute("title") || t("empty"));
    onLang(this, set); set();
  }
  disconnectedCallback() { offLang(this); }
}

// ---------- rating ----------
class RasaRating extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    this.max = +this.getAttribute("max") || 5;
    this.value = +this.getAttribute("value") || 0;
    this.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) this.set(+b.dataset.v); });
    this.addEventListener("pointerover", (e) => { const b = e.target.closest("[data-v]"); if (b) this.paint(+b.dataset.v); });
    this.addEventListener("pointerleave", () => this.paint(this.value));
    this.addEventListener("keydown", (e) => {
      const up = rtl() ? "ArrowLeft" : "ArrowRight", down = rtl() ? "ArrowRight" : "ArrowLeft";
      const v = { [up]: this.value + 1, ArrowUp: this.value + 1, [down]: this.value - 1, ArrowDown: this.value - 1, Home: 1, End: this.max }[e.key];
      if (v == null) return; e.preventDefault(); this.set(Math.max(1, Math.min(this.max, v)), true);
    });
    onLang(this, () => this.render()); this.render();
  }
  disconnectedCallback() { offLang(this); }
  render() {
    const name = this.getAttribute("name");
    this.innerHTML = `<div class="rk-stars" role="radiogroup" aria-label="${t("uiRating")}">${Array.from({ length: this.max }, (_, i) =>
      `<button type="button" role="radio" data-v="${i + 1}" aria-label="${t("uiStar", { n: num(i + 1) })}">${icon("star", 26)}</button>`).join("")}</div>
      <b class="num rk-rate-v"></b>${name ? `<input type="hidden" name="${esc(name)}">` : ""}`;
    this.set(this.value, false, true);
  }
  paint(v) { this.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("on", +b.dataset.v <= v)); }
  set(v, focus = false, silent = false) {
    this.value = v; this.paint(v);
    this.querySelectorAll("[data-v]").forEach((b) => { const on = +b.dataset.v === v; b.setAttribute("aria-checked", on); b.tabIndex = on || (!v && b.dataset.v === "1") ? 0 : -1; if (on && focus) b.focus(); });
    this.querySelector(".rk-rate-v").textContent = v ? num(v) : "";
    const h = this.querySelector("input[type=hidden]"); if (h) h.value = v || "";
    if (!silent) this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { value: v } }));
  }
}

// ---------- upload ----------
/** «۲۴۰ کیلوبایت» / «1.2 megabytes» */
export function fileSize(b) {
  const [n, u] = b >= 1048576 ? [b / 1048576, "megabyte"] : [Math.max(1, b / 1024), "kilobyte"];
  return new Intl.NumberFormat(`${conf().locale}-u-nu-${conf().nu}`, { style: "unit", unit: u, unitDisplay: "short", maximumFractionDigits: n < 10 ? 1 : 0 }).format(n);
}
const simulate = (file, onProgress) => new Promise((res) => {
  let p = 0; const step = () => { p = Math.min(100, p + 12 + Math.random() * 22); onProgress(p); p < 100 ? setTimeout(step, reduced() ? 0 : 140) : res(); }; step();
});
class RasaUpload extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    this.list = []; this.uploader = this.uploader || simulate;
    const multiple = this.hasAttribute("multiple");
    this.innerHTML = `<input type="file" class="sr" tabindex="-1" aria-hidden="true" ${multiple ? "multiple" : ""} accept="${esc(this.getAttribute("accept") || "")}" ${this.getAttribute("name") ? `name="${esc(this.getAttribute("name"))}"` : ""}>
      <button type="button" class="rk-drop"><span class="ic">${icon("upload", 22)}</span><b data-k="uiDrop"></b><span class="rk-tag" data-k="uiBrowse"></span></button><ul class="rk-files" aria-live="polite"></ul>`;
    this.input = this.querySelector("input"); const drop = this.querySelector(".rk-drop");
    drop.addEventListener("click", () => this.input.click());
    this.input.addEventListener("change", () => this.add([...this.input.files]));
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (e) => this.add([...e.dataTransfer.files]));
    this.querySelector(".rk-files").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (b) this.remove(+b.dataset.rm); });
    const lbl = () => { this.querySelectorAll("[data-k]").forEach((x) => (x.textContent = t(x.dataset.k))); this.draw(); };
    onLang(this, lbl); lbl();
  }
  disconnectedCallback() { offLang(this); }
  get files() { return this.list.map((x) => x.file); }
  sync() { try { const dt = new DataTransfer(); this.files.forEach((f) => dt.items.add(f)); this.input.files = dt.files; } catch { /* old browsers */ } }
  add(files) {
    const max = (+this.getAttribute("max-mb") || 20) * 1048576;
    if (!this.hasAttribute("multiple")) { this.list.forEach((x) => x.url && URL.revokeObjectURL(x.url)); this.list = []; files = files.slice(0, 1); }
    for (const file of files) {
      const item = { id: ++uidN, file, p: 0, err: file.size > max ? t("uiTooBig") : "", url: file.type.startsWith("image/") ? URL.createObjectURL(file) : "" };
      this.list.push(item);
      if (!item.err) this.uploader(file, (p) => { item.p = p; this.bar(item); }).then(() => { item.p = 100; item.done = true; this.bar(item); });
    }
    this.sync(); this.draw();
    this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { files: this.files } }));
  }
  remove(id) {
    const i = this.list.findIndex((x) => x.id === id); if (i < 0) return;
    const [x] = this.list.splice(i, 1); if (x.url) URL.revokeObjectURL(x.url);
    this.sync(); this.draw();
    this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { files: this.files } }));
  }
  bar(x) {
    const li = this.querySelector(`[data-id="${x.id}"]`); if (!li) return;
    li.querySelector(".rk-bar i").style.setProperty("--v", `${x.p}%`);
    li.classList.toggle("done", !!x.done);
    li.querySelector(".st").textContent = x.done ? t("uiUploaded") : num(Math.round(x.p)) + (lang() === "en" ? "%" : "٪");
  }
  draw() {
    const ul = this.querySelector(".rk-files"); if (!ul) return;
    ul.innerHTML = this.list.map((x) => {
      const ext = (x.file.name.split(".").pop() || "").slice(0, 4).toUpperCase();
      return `<li data-id="${x.id}" class="${x.err ? "err" : ""}"><span class="pv">${x.url ? `<img src="${x.url}" alt="">` : `${icon("file", 22)}<i class="latin">${esc(ext)}</i>`}</span>
        <span class="meta"><b dir="auto">${esc(x.file.name)}</b><small>${fileSize(x.file.size)} · <span class="st">${x.err ? esc(x.err) : ""}</span></small><span class="rk-bar"><i></i></span></span>
        <button type="button" class="rk-icon-btn" data-rm="${x.id}" aria-label="${t("uiRemove")} ${esc(x.file.name)}">${icon("x", 16)}</button></li>`;
    }).join("");
    this.list.forEach((x) => !x.err && this.bar(x));
  }
}

// ---------- OTP ----------
class RasaOtp extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    const n = +this.getAttribute("length") || 6, name = this.getAttribute("name");
    this.setAttribute("role", "group");
    this.innerHTML = `<div class="rk-otp" dir="ltr">${Array.from({ length: n }, (_, i) =>
      `<input inputmode="numeric" maxlength="${n}" ${i ? "" : 'autocomplete="one-time-code"'} class="num" data-i="${i}">`).join("")}</div>${name ? `<input type="hidden" name="${esc(name)}">` : ""}`;
    this.boxes = [...this.querySelectorAll("[data-i]")];
    const label = () => { this.setAttribute("aria-label", t("uiOtp")); this.boxes.forEach((b, i) => { b.setAttribute("aria-label", t("uiDigit", { n: num(i + 1) })); if (b.value) b.value = digits(b.value); }); };
    onLang(this, label); label();
    this.addEventListener("input", (e) => {
      const b = e.target.closest("[data-i]"); if (!b) return;
      e.stopPropagation();
      const ds = enDigits(b.value).replace(/\D/g, "");
      if (ds.length > 1) return this.fill(ds, +b.dataset.i);
      b.value = ds ? digits(ds) : "";
      if (ds) this.boxes[+b.dataset.i + 1]?.focus();
      this.changed();
    });
    this.addEventListener("paste", (e) => {
      const ds = enDigits(e.clipboardData?.getData("text") || "").replace(/\D/g, "");
      if (!ds) return; e.preventDefault(); this.fill(ds, 0);
    });
    this.addEventListener("keydown", (e) => {
      const b = e.target.closest("[data-i]"); if (!b) return;
      const i = +b.dataset.i;
      if (e.key === "Backspace" && !b.value && i) { this.boxes[i - 1].value = ""; this.boxes[i - 1].focus(); this.changed(); e.preventDefault(); }
      if (e.key === "ArrowLeft") { this.boxes[i - 1]?.focus(); e.preventDefault(); }
      if (e.key === "ArrowRight") { this.boxes[i + 1]?.focus(); e.preventDefault(); }
    });
    this.addEventListener("focusin", (e) => e.target.select?.());
  }
  disconnectedCallback() { offLang(this); }
  fill(ds, from) {
    [...ds].forEach((d, k) => { if (this.boxes[from + k]) this.boxes[from + k].value = digits(d); });
    this.boxes[Math.min(from + ds.length, this.boxes.length - 1)].focus();
    this.changed();
  }
  get value() { return this.boxes.map((b) => enDigits(b.value)).join(""); }
  set value(v) { const ds = enDigits(v).replace(/\D/g, ""); this.boxes.forEach((b, i) => (b.value = ds[i] ? digits(ds[i]) : "")); this.changed(true); }
  changed(silent) {
    const v = this.value, h = this.querySelector("input[type=hidden]"); if (h) h.value = v;
    this.classList.toggle("full", v.length === this.boxes.length);
    this.removeAttribute("invalid");
    if (silent) return;
    this.dispatchEvent(new CustomEvent("input", { bubbles: true, detail: { value: v } }));
    if (v.length === this.boxes.length) this.dispatchEvent(new CustomEvent("complete", { bubbles: true, detail: { value: v } }));
  }
}

// ---------- copy field ----------
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: s }); ta.style.cssText = "position:fixed;opacity:0;inset:0";
    document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch { /* */ } ta.remove(); return ok;
  }
}
class RasaCopy extends HTMLElement {
  static get observedAttributes() { return ["value", "label"]; }
  connectedCallback() {
    if (!this._ok) {
      this._ok = 1;
      this.addEventListener("click", async (e) => {
        const b = e.target.closest("button"); if (!b) return;
        await copyText(this.getAttribute("value") || "");
        b.innerHTML = icon("check"); b.classList.add("ok"); toast(t("copied"));
        setTimeout(() => { b.innerHTML = icon("copy"); b.classList.remove("ok"); }, 1600);
      });
      onLang(this, () => this.render());
    }
    this.render();
  }
  disconnectedCallback() { offLang(this); }
  attributeChangedCallback() { if (this._ok) this.render(); }
  render() {
    this.innerHTML = `<div class="rk-field rk-copy"><span class="ic">${icon(this.getAttribute("icon") || "copy", 20)}</span><span class="body"><small>${esc(this.getAttribute("label-key") ? t(this.getAttribute("label-key")) : this.getAttribute("label") || "")}</small>
      <output class="latin">${esc(this.getAttribute("value") || "")}</output></span><button type="button" class="rk-icon-btn" aria-label="${t("copy")}">${icon("copy")}</button></div>`;
  }
}

// ---------- QR placeholder ----------
class RasaQr extends HTMLElement {
  static get observedAttributes() { return ["text"]; }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const N = 25, text = this.getAttribute("text") || "rasa";
    let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
    const finder = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    const inF = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    let cells = "";
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inF(x, y) && rnd() > 0.52) cells += `M${x} ${y}h1v1h-1z`;
    const s = +this.getAttribute("size") || 112;
    this.innerHTML = `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" width="${s}" height="${s}" role="img" aria-label="${t("uiQr")}"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" class="bg"/><g class="fg">${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}<path d="${cells}"/></g></svg>`;
  }
}

// ---------- delegated behaviour ----------
function accordion(sum, e) {
  const det = sum.parentElement, root = det.closest(".rk-acc"); if (!root) return;
  e.preventDefault();
  const body = det.querySelector(".rk-acc-body");
  const close = (d) => {
    const b = d.querySelector(".rk-acc-body");
    if (reduced() || !b) return void (d.open = false);
    const a = b.animate([{ height: `${b.offsetHeight}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 240, easing: "cubic-bezier(.23,1,.32,1)" });
    d.classList.add("closing");
    const done = () => { if (!d.classList.contains("closing")) return; d.open = false; d.classList.remove("closing"); };
    a.onfinish = done; setTimeout(done, 260); // timer fallback: hidden tabs may not finish animations
  };
  if (det.open) return close(det);
  if (root.dataset.rkAccordion === "single") root.querySelectorAll(":scope > details[open]").forEach(close);
  det.open = true;
  if (!reduced() && body) body.animate([{ height: "0px", opacity: 0 }, { height: `${body.offsetHeight}px`, opacity: 1 }], { duration: 260, easing: "cubic-bezier(.23,1,.32,1)" });
}
function slider(r) {
  const p = ((+r.value - +(r.min || 0)) / ((+r.max || 100) - +(r.min || 0))) * 100;
  r.style.setProperty("--p", `${p}%`);
  const out = r.closest(".rk-slider")?.querySelector("[data-out]"); if (out) out.textContent = num(+r.value);
}
/** re-scan sliders under root (call after injecting HTML) */
export function enhance(root = document) {
  root.querySelectorAll(".rk-range").forEach(slider);
  root.querySelectorAll("i[data-icon]:empty").forEach((i) => (i.innerHTML = icon(i.dataset.icon, +i.dataset.size || 18)));
}

if (!window.__rkUi) {
  window.__rkUi = true;
  document.addEventListener("click", (e) => {
    const sum = e.target.closest(".rk-acc > details > summary"); if (sum) return accordion(sum, e);
    const op = e.target.closest("[data-rk-open]"); if (op) return void openDialog(op.dataset.rkOpen);
    const cl = e.target.closest("[data-rk-close]"); if (cl) return closeDialog(cl.closest("dialog"));
    const dlg = e.target.closest("dialog.rk-dialog,dialog.rk-sheet"); if (dlg && e.target === dlg) return closeDialog(dlg);
    const rm = e.target.closest(".rk-chip [data-rk-remove]");
    if (rm) {
      const chip = rm.closest(".rk-chip"); chip.dispatchEvent(new CustomEvent("rk:remove", { bubbles: true }));
      const go = () => chip.remove();
      return reduced() ? go() : (chip.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.85)" }], { duration: 200, easing: "cubic-bezier(.23,1,.32,1)" }).onfinish = go);
    }
    const dm = e.target.closest(".rk-alert [data-rk-dismiss]");
    if (dm) { const a = dm.closest(".rk-alert"); const go = () => a.remove(); return reduced() ? go() : (a.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-6px)" }], { duration: 220 }).onfinish = go); }
  });
  document.addEventListener("cancel", (e) => { if (e.target.matches?.("dialog.rk-dialog,dialog.rk-sheet")) { e.preventDefault(); closeDialog(e.target); } }, true);
  document.addEventListener("input", (e) => { if (e.target.matches?.(".rk-range")) slider(e.target); });
  const tipOf = (e) => e.target.closest?.("[data-tip],[data-tip-key]");
  document.addEventListener("pointerover", (e) => { const el = tipOf(e); if (el) showTip(el); });
  document.addEventListener("pointerout", (e) => { const el = tipOf(e); if (el && !el.contains(e.relatedTarget)) hideTip(el); });
  document.addEventListener("focusin", (e) => { const el = tipOf(e); if (el) showTip(el); });
  document.addEventListener("focusout", (e) => { const el = tipOf(e); if (el) hideTip(el); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideTip(); });
  addEventListener("scroll", () => hideTip(), { passive: true });
  document.addEventListener("rk:lang", () => enhance());
}

// ---------- page chrome: language tiles, theme, palette dots ----------
export const PALETTES = [["rasa", ["#11644C", "#37EE94"]], ["isfahan", ["#1f4fbf", "#1fb5b0"]], ["kerman", ["#9c2238", "#f4ead5"]],
  ["night", ["#000", "#d8b25a"]], ["men", ["#1c2f5e", "#d8b25a"]], ["women", ["#5a2550", "#e3c37a"]]];
/** initChrome({lang:"#langBox", theme:"#themeBtn", palettes:"#palDots"}) — URL ?lang=&theme=&palette= override saved choices */
export function initChrome({ lang: langSel, theme: themeSel, palettes: palSel } = {}) {
  const q = new URLSearchParams(location.search), h = document.documentElement, $ = (s) => (typeof s === "string" ? document.querySelector(s) : s);
  const store = (k, v) => { try { localStorage[k] = v; } catch { /* */ } }, read = (k) => { try { return localStorage[k]; } catch { return ""; } };
  const theme = q.get("theme") || read("rkTheme"); if (theme) h.dataset.theme = theme;
  const setPal = (p) => { h.dataset.palette = p; store("rkPal", p); document.querySelectorAll("[data-pal]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pal === p)); };
  const pb = $(palSel);
  if (pb) {
    pb.innerHTML = PALETTES.map(([k, c]) => `<button type="button" data-pal="${k}" aria-label="${t("uiPalette")} ${k}" style="background:linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)"></button>`).join("");
    pb.addEventListener("click", (e) => { const b = e.target.closest("[data-pal]"); if (b) themeReveal(() => setPal(b.dataset.pal), e.clientX, e.clientY); });
  }
  setPal(q.get("palette") || read("rkPal") || h.dataset.palette || "rasa");
  const tb = $(themeSel);
  if (tb) {
    tb.innerHTML = icon("moon"); tb.type = "button";
    const lbl = () => tb.setAttribute("aria-label", `${t("theme")}: ${h.dataset.theme === "dark" ? t("uiDark") : t("uiLight")}`);
    tb.addEventListener("click", (e) => themeReveal(() => { h.dataset.theme = h.dataset.theme === "dark" ? "light" : "dark"; store("rkTheme", h.dataset.theme); lbl(); }, e.clientX, e.clientY));
    document.addEventListener("rk:lang", lbl); lbl();
  }
  const lb = $(langSel);
  if (lb) {
    const short = { fa: "فا", ar: "ع", en: "EN" };
    lb.classList.add("rk-langs"); lb.setAttribute("role", "group");
    lb.innerHTML = Object.keys(LANGS).map((l) => `<button type="button" data-lang="${l}" lang="${l}" aria-label="${LANGS[l].name}">${short[l]}</button>`).join("");
    lb.addEventListener("click", (e) => { const b = e.target.closest("[data-lang]"); if (b) setLang(b.dataset.lang); });
    document.addEventListener("rk:lang", (e) => { lb.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === e.detail.lang)); lb.setAttribute("aria-label", t("lang")); });
  }
  const ql = q.get("lang");
  if (ql && LANGS[ql]) setLang(ql); else initLang();
}

const defs = { "rasa-tabs": RasaTabs, "rasa-menu": RasaMenu, "rasa-popover": RasaPopover, "rasa-stepper": RasaStepper, "rasa-timeline": RasaTimeline,
  "rasa-ring": RasaRing, "rasa-avatar": RasaAvatar, "rasa-pager": RasaPager, "rasa-empty": RasaEmpty, "rasa-rating": RasaRating, "rasa-upload": RasaUpload,
  "rasa-otp": RasaOtp, "rasa-copy": RasaCopy, "rasa-qr": RasaQr };
for (const [n, c] of Object.entries(defs)) if (!customElements.get(n)) customElements.define(n, c);
enhance();
export { esc, copyText };
