// Rasa Kit · calendar.js — <rasa-calendar>: Jalali month view, single or range pick, heat mode (MIT).
// <rasa-calendar mode="range"></rasa-calendar>
// el.heat = {"1405-9-19": 12, ...}; el.holidays = {"9-25": "…"}; el.addEventListener("change", e => e.detail)
import { MONTHS, WEEKDAYS, WEEKDAYS_SHORT, toJalali, toGregorian, monthGrid, weekday, sameDay, holiday, formatLong } from "./jalali.js";
import { faDigits } from "./fa.js";

const ICON = {
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>',
};

class RasaCalendar extends HTMLElement {
  constructor() {
    super();
    const t = toJalali(new Date());
    this.view = { jy: t.jy, jm: t.jm };
    this.start = null; this.end = null;
    this.heat = null; this.holidays = {};
    this.picking = false; this.months = false;
  }
  connectedCallback() {
    this.classList.add("rk-cal");
    this.addEventListener("click", (e) => this.onClick(e));
    this.addEventListener("keydown", (e) => this.onKey(e));
    this.render();
  }
  set value(d) { this.start = d; this.end = null; const j = toJalali(d); this.view = { jy: j.jy, jm: j.jm }; this.render(); }
  get mode() { return this.getAttribute("mode") || "single"; }
  go(delta) {
    let { jy, jm } = this.view; jm += delta;
    if (jm < 1) { jm = 12; jy--; } if (jm > 12) { jm = 1; jy++; }
    this.view = { jy, jm }; this.render("slide" + (delta > 0 ? "n" : "p"));
  }
  render(anim = "") {
    const { jy, jm } = this.view, today = new Date();
    const head = `<div class="rk-cal-head">
      <button type="button" class="rk-icon-btn" data-go="-1" aria-label="ماه قبل">${ICON.prev}</button>
      <button type="button" class="rk-cal-title" data-months>${MONTHS[jm - 1]} <span>${faDigits(jy)}</span></button>
      <button type="button" class="rk-icon-btn" data-go="1" aria-label="ماه بعد">${ICON.next}</button></div>`;
    if (this.months) {
      this.innerHTML = head + `<div class="rk-cal-months">${MONTHS.map((m, i) =>
        `<button type="button" data-m="${i + 1}" aria-pressed="${i + 1 === jm}">${m}</button>`).join("")}</div>`;
      return;
    }
    const { offset, days } = monthGrid(jy, jm);
    const max = this.heat ? Math.max(1, ...Object.values(this.heat)) : 0;
    let cells = "";
    for (let i = 0; i < offset; i++) cells += "<i></i>";
    for (const d of days) {
      const { jd } = toJalali(d), wd = weekday(d), hol = holiday(jm, jd, this.holidays);
      const inRange = this.start && this.end && d > this.start && d < this.end;
      const sel = sameDay(d, this.start) || sameDay(d, this.end);
      const v = this.heat?.[`${jy}-${jm}-${jd}`];
      const style = v != null ? ` style="--heat:${Math.round((v / max) * 100)}%"` : "";
      cells += `<button type="button" class="rk-day${wd === 6 || hol ? " off" : ""}${sameDay(d, today) ? " today" : ""}${sel ? " sel" : ""}${inRange ? " mid" : ""}${v != null ? " heat" : ""}"
        data-t="${d.getTime()}" title="${formatLong(d)}${hol ? " · " + hol : ""}${v != null ? " · " + faDigits(v) : ""}"${style}>${faDigits(jd)}${hol ? "<b></b>" : ""}</button>`;
    }
    this.innerHTML = head + `<div class="rk-cal-week">${WEEKDAYS_SHORT.map((w, i) => `<span title="${WEEKDAYS[i]}"${i === 6 ? ' class="off"' : ""}>${w}</span>`).join("")}</div>` +
      `<div class="rk-cal-grid ${anim}">${cells}</div>`;
  }
  onClick(e) {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go) return this.go(+b.dataset.go);
    if (b.hasAttribute("data-months")) { this.months = !this.months; return this.render(); }
    if (b.dataset.m) { this.view.jm = +b.dataset.m; this.months = false; return this.render(); }
    if (!b.dataset.t) return;
    const d = new Date(+b.dataset.t);
    if (this.mode === "range") {
      if (!this.start || this.end || d < this.start) { this.start = d; this.end = null; }
      else this.end = d;
    } else this.start = d;
    this.render();
    this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { start: this.start, end: this.end, jalali: toJalali(d) } }));
    this.querySelector(`[data-t="${d.getTime()}"]`)?.focus();
  }
  onKey(e) {
    const b = e.target.closest(".rk-day"); if (!b) return;
    const step = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; // RTL: left = next day
    if (!step) return;
    e.preventDefault();
    const d = new Date(+b.dataset.t); d.setDate(d.getDate() + step);
    const j = toJalali(d);
    if (j.jm !== this.view.jm) { this.view = { jy: j.jy, jm: j.jm }; this.render(); }
    this.querySelector(`[data-t="${d.getTime()}"]`)?.focus();
  }
}
if (!customElements.get("rasa-calendar")) customElements.define("rasa-calendar", RasaCalendar);
export { toGregorian };
