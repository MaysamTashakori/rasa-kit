// Rasa Kit · calendar.js — <rasa-calendar>: any Intl calendar (persian, gregory, islamic-umalqura) in fa / ar / en. MIT.
// <rasa-calendar mode="single|range" calendar="persian"></rasa-calendar>   (calendar defaults to the page language's)
// el.heat = {"YYYY-M-D": value} keyed in the SHOWN calendar; el.holidays = {"M-D": "name"}; listen to "change".
import { lang, conf, num, dateFmt, t } from "./i18n.js";
import { SOLAR_HOLIDAYS } from "./jalali.js";

const DAY = 864e5;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a, b) => a && b && a.toDateString() === b.toDateString();
const partsCache = new Map();
/** {y, m, d} of a date in a calendar (numbers parsed from latn digits) */
export function calParts(date, calendar) {
  if (!partsCache.has(calendar)) partsCache.set(calendar, new Intl.DateTimeFormat(`en-u-ca-${calendar}-nu-latn`, { year: "numeric", month: "numeric", day: "numeric" }));
  const o = {};
  for (const p of partsCache.get(calendar).formatToParts(date)) if (p.type === "year" || p.type === "month" || p.type === "day") o[p.type] = parseInt(p.value, 10);
  return { y: o.year, m: o.month, d: o.day };
}
/** first day + length of the calendar month that contains `date` */
export function monthOf(date, calendar) {
  const { d } = calParts(date, calendar);
  const first = addDays(date, 1 - d);
  let len = 28; while (calParts(addDays(first, len), calendar).d !== 1) len++;
  return { first, len };
}

const ICON = (flip) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${flip ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}"/></svg>`;

class RasaCalendar extends HTMLElement {
  constructor() { super(); this.cursor = new Date(); this.start = null; this.end = null; this.heat = null; this.holidays = {}; this.months = false; }
  connectedCallback() {
    this.classList.add("rk-cal");
    this.addEventListener("click", (e) => this.onClick(e));
    this.addEventListener("keydown", (e) => this.onKey(e));
    this._lang = () => this.render();
    document.addEventListener("rk:lang", this._lang);
    this.render();
  }
  disconnectedCallback() { document.removeEventListener("rk:lang", this._lang); }
  get mode() { return this.getAttribute("mode") || "single"; }
  get calendar() { return this.getAttribute("calendar") || conf().calendar; }
  set value(d) { this.start = d; this.end = null; this.cursor = d; this.render(); }
  go(delta) {
    const { first, len } = monthOf(this.cursor, this.calendar);
    this.cursor = delta > 0 ? addDays(first, len + 1) : addDays(first, -2);
    this.render(delta > 0 ? "sliden" : "slidep");
  }
  render(anim = "") {
    const cal = this.calendar, l = lang(), c = conf();
    const rtl = c.dir === "rtl";
    const { first, len } = monthOf(this.cursor, cal);
    const head = dateFmt({ month: "long", year: "numeric" }, l, cal).formatToParts(first);
    const mName = head.filter((p) => p.type === "month").map((p) => p.value).join(""), yName = head.filter((p) => p.type === "year").map((p) => p.value).join("");
    const top = `<div class="rk-cal-head">
      <button type="button" class="rk-icon-btn" data-go="-1" aria-label="${t("prev")}">${ICON(!rtl)}</button>
      <button type="button" class="rk-cal-title" data-months>${mName} <span>${yName}</span></button>
      <button type="button" class="rk-icon-btn" data-go="1" aria-label="${t("next")}">${ICON(rtl)}</button></div>`;
    if (this.months) {
      // 12 months of the current year: walk forward from the year's first month
      let d = first, y = calParts(first, cal).y; while (calParts(addDays(monthOf(d, cal).first, -1), cal).y === y) d = addDays(monthOf(d, cal).first, -1);
      const list = []; d = monthOf(d, cal).first;
      for (let i = 0; i < 13 && calParts(d, cal).y === y; i++) { list.push(d); d = addDays(d, monthOf(d, cal).len); }
      const mf = dateFmt({ month: "long" }, l, cal);
      this.innerHTML = top + `<div class="rk-cal-months">${list.map((x) => `<button type="button" data-cursor="${x.getTime()}" aria-pressed="${same(x, first)}">${mf.format(x)}</button>`).join("")}</div>`;
      return;
    }
    const ws = c.weekStart, wf = dateFmt({ weekday: "narrow" }, l, cal), wl = dateFmt({ weekday: "long" }, l, cal), full = dateFmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }, l, cal);
    const weekend = l === "en" ? [0, 6] : [5]; // Friday off in Iran and most Arab countries
    let week = "";
    for (let i = 0; i < 7; i++) { const d = addDays(first, ((ws - first.getDay() + 7) % 7) + i - 7); week += `<span title="${wl.format(d)}"${weekend.includes(d.getDay()) ? ' class="off"' : ""}>${wf.format(d)}</span>`; }
    let cells = "";
    for (let i = 0; i < (first.getDay() - ws + 7) % 7; i++) cells += "<i></i>";
    // roving tab stop: one day sits in the tab order (selected, else today, else the 1st); arrow keys move between days
    const inMonth = (d) => d && d >= first && d < addDays(first, len);
    const stop = [this.start, new Date()].find(inMonth) || first;
    const max = this.heat ? Math.max(1, ...Object.values(this.heat)) : 0, today = new Date();
    for (let i = 0; i < len; i++) {
      const d = addDays(first, i), p = calParts(d, cal);
      const hol = (cal === "persian" ? SOLAR_HOLIDAYS[`${p.m}-${p.d}`] : "") || this.holidays[`${p.m}-${p.d}`] || "";
      const v = this.heat?.[`${p.y}-${p.m}-${p.d}`];
      const cls = ["rk-day", weekend.includes(d.getDay()) || hol ? "off" : "", same(d, today) ? "today" : "", same(d, this.start) || same(d, this.end) ? "sel" : "",
        this.start && this.end && d > this.start && d < this.end ? "mid" : "", v != null ? "heat" : ""].filter(Boolean).join(" ");
      const name = `${full.format(d)}${hol ? " · " + hol : ""}${v != null ? " · " + num(v) : ""}`;
      cells += `<button type="button" class="${cls}" data-t="${d.getTime()}" title="${name}" aria-label="${name}" aria-pressed="${cls.includes("sel")}" tabindex="${same(d, stop) ? 0 : -1}"${v != null ? ` style="--heat:${Math.round((v / max) * 45)}%"` : ""}>${num(p.d)}${hol ? "<b></b>" : ""}</button>`;
    }
    this.innerHTML = top + `<div class="rk-cal-week" aria-hidden="true">${week}</div><div class="rk-cal-grid ${anim}">${cells}</div>`;
  }
  onClick(e) {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go) return this.go(+b.dataset.go);
    if (b.hasAttribute("data-months")) { this.months = !this.months; return this.render(); }
    if (b.dataset.cursor) { this.cursor = new Date(+b.dataset.cursor); this.months = false; return this.render(); }
    if (!b.dataset.t) return;
    const d = new Date(+b.dataset.t);
    if (this.mode === "range" && this.start && !this.end && d > this.start) this.end = d;
    else { this.start = d; this.end = null; }
    this.render();
    this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { start: this.start, end: this.end, parts: calParts(d, this.calendar) } }));
    this.querySelector(`[data-t="${d.getTime()}"]`)?.focus();
  }
  onKey(e) {
    const b = e.target.closest(".rk-day"); if (!b) return;
    const rtl = conf().dir === "rtl";
    const step = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowDown: 7, ArrowUp: -7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const d = addDays(new Date(+b.dataset.t), step);
    if (!this.querySelector(`[data-t="${d.getTime()}"]`)) { this.cursor = d; this.render(); }
    const to = this.querySelector(`[data-t="${d.getTime()}"]`); if (!to) return;
    this.querySelectorAll(".rk-day[tabindex='0']").forEach((x) => (x.tabIndex = -1));
    to.tabIndex = 0; to.focus();
  }
}
if (!customElements.get("rasa-calendar")) customElements.define("rasa-calendar", RasaCalendar);
