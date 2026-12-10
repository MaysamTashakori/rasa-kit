// Rasa Kit · form.js — validation, money in words, date field and the step wizard for fa / ar / en. MIT.
// Needs ui.js + ui.css.
//
// Validation  <form data-rk-validate> (auto) or attach(form) · validateForm(root) → boolean (root can be one wizard step)
//   required · data-rule="mobile|ncode|sheba|email" · min / max (numbers, any digit script) · minlength
//   Errors appear live under the field (.rk-err, aria-invalid, aria-describedby); red is only the small dot.
//   Also validates <rasa-otp required>, <rasa-upload required>, <rasa-datefield required>, required radio groups (tiles).
//   Pure checks: mobile(s) → "09…" | null · nationalCode(s) · sheba(s) · email(s) · clean(s)
// Money       <input data-rk-money data-words="#out"> groups digits as you type (page digits) and writes the amount in
//   words into #out (or the next .rk-words): fa = words() from fa.js, ar / en = Intl compact long («2.5 million»).
//   moneyValue(input) → number · moneyWords(n) → string
// Date field  <rasa-datefield name="date" label="تاریخ" label-key="i18nKey" required min="today">
//   a designed field (icon + label + big value) that opens <rasa-calendar> in a popover, or a bottom sheet on phones.
//   el.value → "YYYY-MM-DD" · el.date → Date · event "change" {date, value}
// Wizard      <rasa-wizard> <section data-step="i18nKey|label">…</section> … <aside slot="summary">…</aside> </rasa-wizard>
//   one step on screen, numbered stepper (never pre-ticked), prev / next, the step is validated before moving on,
//   last step's button is a full-width type="submit" when the wizard sits in a <form>; submit-label="i18nKey|text".
//   el.go(i) · el.index · events "step" {index}, "complete" (when not in a form)

import { t, register, num, conf, dateFmt, digits } from "./i18n.js";
import { enDigits, words } from "./fa.js";
import { icon, place, openDialog, closeDialog, esc } from "./ui.js";
import "./calendar.js";

register({
  fa: { fmRequired: "این بخش لازم است", fmMobile: "شماره‌ی همراه ۱۱ رقمی با ۰۹", fmNcode: "کد ملی درست نیست", fmSheba: "شماره‌ی شبا درست نیست",
    fmEmail: "ایمیل درست نیست", fmMin: "دست‌کم {n}", fmMax: "حداکثر {n}", fmMinLen: "دست‌کم {n} نویسه", fmPick: "یکی را انتخاب کن", fmOtp: "کد کامل نیست",
    fmFile: "فایل را بارگذاری کن", fmDate: "روز را انتخاب کن", fmPast: "روز گذشته است", fmPickDate: "انتخاب روز" },
  ar: { fmRequired: "هذا الحقل مطلوب", fmMobile: "رقم الجوال ١١ خانة يبدأ بـ ٠٩", fmNcode: "الرقم الوطني غير صحيح", fmSheba: "رقم الآيبان غير صحيح",
    fmEmail: "البريد الإلكتروني غير صحيح", fmMin: "على الأقل {n}", fmMax: "على الأكثر {n}", fmMinLen: "على الأقل {n} أحرف", fmPick: "اختر واحدًا", fmOtp: "الرمز غير مكتمل",
    fmFile: "ارفع الملف", fmDate: "اختر اليوم", fmPast: "هذا اليوم مضى", fmPickDate: "اختيار اليوم" },
  en: { fmRequired: "Required", fmMobile: "11-digit mobile starting 09", fmNcode: "National code is not valid", fmSheba: "IBAN is not valid",
    fmEmail: "Email is not valid", fmMin: "At least {n}", fmMax: "At most {n}", fmMinLen: "At least {n} characters", fmPick: "Pick one", fmOtp: "Code is incomplete",
    fmFile: "Upload a file", fmDate: "Pick a day", fmPast: "That day has passed", fmPickDate: "Pick a day" },
});

// ---------- pure checks ----------
/** any digits → Latin, spaces / ZWNJ / dashes removed */
export const clean = (s) => enDigits(String(s ?? "")).replace(/[\s‌_-]/g, "");
/** Iranian mobile in any digit script → "09xxxxxxxxx", else null (+98 / 0098 / 9xxxxxxxxx accepted) */
export function mobile(s) {
  let d = clean(s).replace(/^(\+98|0098|98)(?=9\d{9}$)/, "0");
  if (/^9\d{9}$/.test(d)) d = "0" + d;
  return /^09\d{9}$/.test(d) ? d : null;
}
/** Iranian national code (کد ملی) checksum */
export function nationalCode(s) {
  const d = clean(s);
  if (!/^\d{10}$/.test(d) || /^(\d)\1{9}$/.test(d)) return false;
  const r = [...d.slice(0, 9)].reduce((a, c, i) => a + +c * (10 - i), 0) % 11;
  return r < 2 ? +d[9] === r : +d[9] === 11 - r;
}
/** IR IBAN (شبا): IR + 24 digits, ISO 13616 mod-97 */
export function sheba(s) {
  let d = clean(s).toUpperCase();
  if (/^\d{24}$/.test(d)) d = "IR" + d;
  if (!/^IR\d{24}$/.test(d)) return false;
  let m = 0; for (const ch of d.slice(4) + "1827" + d.slice(2, 4)) m = (m * 10 + +ch) % 97; // I=18, R=27
  return m === 1;
}
/** true when the text looks like an e-mail address */
export const email = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s ?? "").trim());
const numOf = (s) => +clean(s).replace(/[٬,]/g, "");

// ---------- money ----------
/** the number inside a money input (any digit script) */
export const moneyValue = (inp) => +clean(inp.value).replace(/\D/g, "") || 0;
/** a toman amount in words, in the page language */
export function moneyWords(n) {
  if (!n) return "";
  const c = conf();
  if (document.documentElement.lang === "fa" || c.locale === "fa-IR") return `${words(n)} ${t("toman")}`;
  return `${new Intl.NumberFormat(`${c.locale}-u-nu-${c.nu}`, { notation: "compact", compactDisplay: "long", maximumFractionDigits: 2 }).format(n)} ${t("toman")}`;
}
function money(inp) {
  const n = moneyValue(inp);
  inp.value = n ? num(n) : "";
  inp.dataset.value = n || "";
  const out = inp.dataset.words ? document.querySelector(inp.dataset.words) : (inp.closest(".rk-field") || inp).nextElementSibling;
  if (out && (inp.dataset.words || out.classList.contains("rk-words"))) out.textContent = moneyWords(n);
}

// ---------- validation ----------
const hostOf = (el) => {
  const h = el.closest(".rk-field,.rk-tiles,.rk-seg,rasa-otp,rasa-upload,rasa-datefield,rasa-rating") || el;
  // inside a two-column row the message must sit under its own field, not in the next grid cell
  if (h.parentElement?.classList.contains("rk-row2")) { const c = document.createElement("div"); c.className = "rk-cell"; h.before(c); c.append(h); }
  return h;
};
function message(el) {
  const tag = el.localName;
  if (tag === "rasa-otp") { const n = el.value.length; return !n && el.hasAttribute("required") ? t("fmRequired") : n && n < el.boxes.length ? t("fmOtp") : ""; }
  if (tag === "rasa-upload") return el.hasAttribute("required") && !el.files.length ? t("fmFile") : "";
  if (tag === "rasa-datefield") {
    if (!el.value) return el.hasAttribute("required") ? t("fmDate") : "";
    if (el.getAttribute("min") === "today") { const d = new Date(); d.setHours(0, 0, 0, 0); if (el.date < d) return t("fmPast"); }
    return "";
  }
  if (el.type === "radio" || el.type === "checkbox") {
    if (!el.required) return "";
    const scope = el.form || el.closest("rasa-wizard,form,section") || document;
    return scope.querySelector(`input[name="${CSS.escape(el.name)}"]:checked`) ? "" : t(el.type === "checkbox" ? "fmRequired" : "fmPick");
  }
  const v = el.value.trim();
  if (!v) return el.required ? t("fmRequired") : "";
  const rule = el.dataset.rule;
  if (rule === "mobile" && !mobile(v)) return t("fmMobile");
  if (rule === "ncode" && !nationalCode(v)) return t("fmNcode");
  if (rule === "sheba" && !sheba(v)) return t("fmSheba");
  if (rule === "email" && !email(v)) return t("fmEmail");
  const n = el.hasAttribute("data-rk-money") ? moneyValue(el) : numOf(v);
  if (el.getAttribute("min") && n < +el.getAttribute("min")) return t("fmMin", { n: num(+el.getAttribute("min")) });
  if (el.getAttribute("max") && n > +el.getAttribute("max")) return t("fmMax", { n: num(+el.getAttribute("max")) });
  if (el.minLength > 0 && v.length < el.minLength) return t("fmMinLen", { n: num(el.minLength) });
  return "";
}
/** check one control and show / clear its message; returns true when valid */
export function validateField(el) {
  const msg = message(el), host = hostOf(el);
  let err = host.nextElementSibling?.classList.contains("rk-err") ? host.nextElementSibling : null;
  if (!err && msg) { err = document.createElement("div"); err.className = "rk-err"; err.id = `err-${Math.random().toString(36).slice(2, 8)}`; err.setAttribute("aria-live", "polite"); host.after(err); } // polite: typing never interrupts the reader
  if (err) err.textContent = msg;
  const target = el.localName === "rasa-datefield" ? el.querySelector("button") : el.localName === "rasa-otp" ? el : el;
  target.setAttribute("aria-invalid", msg ? "true" : "false");
  if (msg) target.setAttribute("aria-describedby", err.id); else if (err) target.removeAttribute("aria-describedby");
  if (el.localName === "rasa-otp") msg ? el.setAttribute("invalid", "") : el.removeAttribute("invalid");
  return !msg;
}
const FIELDS = "input:not([type=hidden]):not([type=file]):not([type=range]):not([type=search]),textarea,select,rasa-otp,rasa-upload,rasa-datefield";
const isRule = (el) => el.required || el.hasAttribute("required") || el.dataset?.rule || el.getAttribute?.("min") || el.getAttribute?.("max") || el.minLength > 0;
/** validate every rule-bearing control under root; focuses the first invalid one */
export function validateForm(root) {
  const seen = new Set(); let first = null;
  for (const el of root.querySelectorAll(FIELDS)) {
    if (el.closest("rasa-otp") && el.localName !== "rasa-otp") continue;
    if (el.closest("[hidden]") || !isRule(el)) continue;
    if (el.type === "radio") { if (seen.has(el.name)) continue; seen.add(el.name); }
    el.dataset.touched = "1";
    if (!validateField(el) && !first) first = el;
  }
  if (first) {
    const f = first.localName === "rasa-otp" ? first.querySelector("input") : first.localName === "rasa-datefield" ? first.querySelector("button") : first.localName === "rasa-upload" ? first.querySelector(".rk-drop") : first;
    f?.focus(); hostOf(first).scrollIntoView?.({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  return !first;
}
const live = (el) => el.dataset?.touched && isRule(el) && validateField(el);
/** wire live validation + submit blocking on a form (done automatically for form[data-rk-validate]) */
export function attach(form) {
  if (form._rk) return; form._rk = 1; form.noValidate = true;
  form.querySelectorAll(".rk-row2 > .rk-field").forEach((f) => hostOf(f.querySelector("input") || f));
  form.addEventListener("focusout", (e) => {
    const el = e.target.closest?.(FIELDS); if (!el || el.closest("rasa-otp,rasa-datefield")) return;
    if (el.value || el.dataset.touched) { el.dataset.touched = "1"; isRule(el) && validateField(el); }
  });
  form.addEventListener("input", (e) => live(e.target.closest?.("rasa-otp") || e.target));
  form.addEventListener("change", (e) => {
    const el = e.target.closest?.("rasa-upload,rasa-datefield") || e.target;
    if (el.type === "radio") { el.dataset.touched = "1"; return validateField(form.querySelector(`input[name="${CSS.escape(el.name)}"][required]`) || el); }
    live(el);
  });
  form.addEventListener("submit", (e) => { if (!validateForm(form)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}

// live formatting: money, digits for mobile / national code
document.addEventListener("input", (e) => {
  const el = e.target;
  if (!el.matches?.("input")) return;
  if (el.hasAttribute("data-rk-money")) return money(el);
  if (el.dataset.rule === "mobile" || el.dataset.rule === "ncode" || el.hasAttribute("data-rk-digits")) {
    const p = el.selectionStart, v = digits(el.value); if (v !== el.value) { el.value = v; el.setSelectionRange(p, p); }
  }
});
document.addEventListener("rk:lang", () => {
  document.querySelectorAll("input[data-rk-money]").forEach(money);
  document.querySelectorAll('input[data-rule=mobile],input[data-rule=ncode],input[data-rk-digits]').forEach((el) => (el.value = digits(el.value)));
  document.querySelectorAll("[aria-invalid=true]").forEach((x) => { const el = x.closest("rasa-datefield,rasa-otp") || x; if (el.dataset?.touched || el.localName) validateField(el); });
});

// ---------- date field ----------
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
class RasaDatefield extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    const name = this.getAttribute("name");
    this.innerHTML = `${name ? `<input type="hidden" name="${esc(name)}">` : ""}
      <button type="button" class="rk-field rk-datebtn" aria-haspopup="dialog"><span class="ic">${icon("calendar", 20)}</span><span class="body"><small></small><b class="ph"></b></span>${icon("chevDown", 18)}</button>
      <div class="rk-popover rk-datepop" role="dialog"></div>
      <dialog class="rk-sheet"><div class="rk-dlg-box"></div></dialog>`;
    this.btn = this.querySelector("button"); this.pop = this.querySelector(".rk-datepop"); this.sheet = this.querySelector("dialog");
    if ("popover" in HTMLElement.prototype) this.pop.setAttribute("popover", "auto"); else this.pop.hidden = true;
    this.cal = document.createElement("rasa-calendar");
    this.btn.addEventListener("click", () => this.open());
    this.pop.addEventListener("toggle", (e) => this.btn.setAttribute("aria-expanded", e.newState === "open"));
    this.cal.addEventListener("change", (e) => {
      e.stopPropagation();
      this.date = e.detail.start; this.paint();
      this.close();
      this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { date: this.date, value: this.value } }));
      this.dataset.touched = "1"; if (this.closest("form,rasa-wizard")) validateField(this);
    });
    this._lang = () => this.paint(); document.addEventListener("rk:lang", this._lang);
    this.paint();
  }
  disconnectedCallback() { document.removeEventListener("rk:lang", this._lang); this._ok = 0; }
  get value() { return this.date ? iso(this.date) : ""; }
  set value(v) { this.date = v ? new Date(`${v}T00:00`) : null; this.paint(); }
  paint() {
    const lbl = this.getAttribute("label-key") ? t(this.getAttribute("label-key")) : this.getAttribute("label") || t("date");
    this.querySelector(".body small").textContent = lbl;
    this.btn.setAttribute("aria-label", lbl + (this.date ? `: ${dateFmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(this.date)}` : ""));
    const b = this.querySelector(".body b");
    b.className = this.date ? "num" : "ph";
    b.textContent = this.date ? dateFmt({ weekday: "long", day: "numeric", month: "long" }).format(this.date) : t("fmPickDate");
    const h = this.querySelector("input[type=hidden]"); if (h) h.value = this.value;
    this.sheet.setAttribute("aria-label", lbl); this.pop.setAttribute("aria-label", lbl);
  }
  open() {
    if (this.date) this.cal.value = this.date;
    if (matchMedia("(max-width:639px)").matches) {
      this.sheet.querySelector(".rk-dlg-box").append(this.cal); openDialog(this.sheet);
      this.cal.render(); (this.cal.querySelector(".sel") || this.cal.querySelector(".today") || this.cal.querySelector(".rk-day"))?.focus();
    } else {
      this.pop.append(this.cal);
      if (this.pop.showPopover) this.pop.showPopover(); else this.pop.hidden = false;
      this.cal.render(); place(this.btn, this.pop);
      (this.cal.querySelector(".sel") || this.cal.querySelector(".today") || this.cal.querySelector(".rk-day"))?.focus();
    }
  }
  close() {
    if (this.sheet.open) closeDialog(this.sheet);
    if (this.pop.matches?.(":popover-open")) this.pop.hidePopover(); else if (!this.pop.showPopover) this.pop.hidden = true;
    this.btn.focus();
  }
}

// ---------- wizard ----------
class RasaWizard extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = 1;
    this.steps = [...this.querySelectorAll(":scope > [data-step]")];
    const summary = this.querySelector(":scope > [slot=summary]");
    const main = document.createElement("div"); main.className = "rk-wz-main";
    const card = document.createElement("div"); card.className = "rk-wz-card";
    this.stepper = document.createElement("rasa-stepper");
    this.nav = document.createElement("div"); this.nav.className = "rk-wz-nav";
    this.nav.innerHTML = `<button type="button" class="rk-btn" data-prev></button><button type="button" class="rk-btn primary block" data-next></button>`;
    card.append(this.stepper, ...this.steps, this.nav); main.append(card);
    this.prepend(main); if (summary) this.append(summary);
    this.prev = this.nav.querySelector("[data-prev]"); this.next = this.nav.querySelector("[data-next]");
    this.prev.addEventListener("click", () => this.go(this.index - 1));
    this.next.addEventListener("click", (e) => {
      // preventDefault first: go() may turn this very button into type=submit before the click's default action runs
      if (this.index < this.steps.length - 1) { e.preventDefault(); return this.go(this.index + 1); }
      if (this.closest("form")) return; // type=submit: the form handles it
      e.preventDefault(); if (validateForm(this.steps[this.index])) this.dispatchEvent(new CustomEvent("complete", { bubbles: true }));
    });
    this.steps.forEach((s) => s.setAttribute("role", "group"));
    this._lang = () => this.paint(); document.addEventListener("rk:lang", this._lang);
    this.index = 0; this.show(0);
  }
  disconnectedCallback() { document.removeEventListener("rk:lang", this._lang); }
  go(i) {
    if (i < 0 || i >= this.steps.length || i === this.index) return;
    if (i > this.index && !validateForm(this.steps[this.index])) return;
    const back = i < this.index; this.index = i; this.show(i, back);
    this.dispatchEvent(new CustomEvent("step", { bubbles: true, detail: { index: i } }));
    const top = this.getBoundingClientRect().top; if (top < 0) this.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    (this.steps[i].querySelector("input:not([type=hidden]):not(.sr),button:not([disabled])") || this.next).focus({ preventScroll: true });
  }
  show(i, back = false) {
    this.steps.forEach((s, k) => { s.hidden = k !== i; s.classList.remove("rk-step-in", "back"); });
    const s = this.steps[i]; void s.offsetWidth; s.classList.add("rk-step-in"); if (back) s.classList.add("back");
    this.paint();
  }
  paint() {
    const last = this.index === this.steps.length - 1, inForm = !!this.closest("form");
    this.stepper.steps = this.steps.map((s) => s.dataset.step);
    this.stepper.current = this.index;
    this.steps.forEach((s, k) => s.setAttribute("aria-label", `${t(s.dataset.step)} · ${t("uiStepOf", { a: num(k + 1), b: num(this.steps.length) })}`));
    this.prev.hidden = this.index === 0;
    this.prev.innerHTML = `<span class="${conf().dir === "rtl" ? "" : "flip"}">${icon("chev", 18)}</span>${t("prev")}`;
    this.next.type = last && inForm ? "submit" : "button";
    this.next.innerHTML = last ? `${icon("check", 20)}${esc(t(this.getAttribute("submit-label") || "submit"))}` : `${t("next")}<span class="${conf().dir === "rtl" ? "flip" : ""}">${icon("chev", 18)}</span>`;
  }
}

for (const [n, c] of [["rasa-datefield", RasaDatefield], ["rasa-wizard", RasaWizard]]) if (!customElements.get(n)) customElements.define(n, c);
document.querySelectorAll("form[data-rk-validate]").forEach(attach);
document.querySelectorAll("input[data-rk-money]").forEach(money);
