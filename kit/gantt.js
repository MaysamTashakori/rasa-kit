// Rasa Kit · gantt.js — a Jalali timeline that fits the width and never scrolls sideways. MIT.
// Needs tokens.css + kit.css + gantt.css.
//
// gantt(el, {
//   start, end,                     // Date | "YYYY-MM-DD"; default: whole months around the rows
//   today: new Date(),              // false hides the line
//   rows: [
//     { section: "بهره‌برداری", note: "۳ پروژه" },
//     { id, label, start, end, progress: 0.42, status: "live|ok|warn|bad|muted",
//       milestone: false, owner: "تیم فنی", note: "اختیاری" },
//   ],
//   onPick(row)                     // click / Enter on a bar, a milestone or a row
// }) → { update(rows), destroy() }
//
// Month labels and digits follow the page language (fa: Persian months, en/ar: Intl months).

import { t, register, num, conf, lang, dateFmt } from "./i18n.js";
import { toJalali, toGregorian, monthLength, MONTHS } from "./jalali.js";

register({
  fa: { gToday: "امروز", gMilestone: "نقطه‌ی عطف", gProgress: "پیشرفت", gHead: "فعالیت", gLegend: "راهنما" },
  ar: { gToday: "اليوم", gMilestone: "محطة", gProgress: "التقدم", gHead: "النشاط", gLegend: "الدليل" },
  en: { gToday: "Today", gMilestone: "Milestone", gProgress: "Progress", gHead: "Activity", gLegend: "Key" },
});

const DAY = 86400000;
const asDate = (v) => {
  if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
  if (typeof v === "number") { const d = new Date(v); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v ?? ""));
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(v);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
const dayNum = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
const diff = (a, b) => dayNum(b) - dayNum(a);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** month cells between two dates, with the exact number of days each covers */
function months(a, b) {
  const out = [];
  if (lang() === "fa") {
    let { jy, jm } = toJalali(a), cur = a;
    while (diff(cur, b) >= 0) {
      const last = toGregorian(jy, jm, monthLength(jy, jm));
      const end = dayNum(last) > dayNum(b) ? b : last;
      out.push({ label: MONTHS[jm - 1], year: num(jy), days: diff(cur, end) + 1, first: jm === 1 });
      cur = addDays(end, 1); jm += 1; if (jm > 12) { jm = 1; jy += 1; }
    }
  } else {
    const mf = dateFmt({ month: "short" });
    let cur = a, y = a.getFullYear(), mo = a.getMonth();
    while (diff(cur, b) >= 0) {
      const last = new Date(y, mo + 1, 0);
      const end = dayNum(last) > dayNum(b) ? b : last;
      out.push({ label: mf.format(last), year: num(y), days: diff(cur, end) + 1, first: mo === 0 });
      cur = addDays(end, 1); mo += 1; if (mo > 11) { mo = 0; y += 1; }
    }
  }
  return out;
}

/** first day of the page calendar's month */
function monthStart(d) {
  const { jy, jm } = toJalali(d);
  return lang() === "fa" ? toGregorian(jy, jm, 1) : new Date(d.getFullYear(), d.getMonth(), 1);
}
/** last day of the page calendar's month */
function monthEnd(d) {
  const { jy, jm } = toJalali(d);
  return lang() === "fa" ? toGregorian(jy, jm, monthLength(jy, jm)) : new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

const TONE = new Set(["ok", "live", "warn", "bad", "muted"]);

/** draw (or redraw) a Gantt board into el; returns update/destroy */
export function gantt(el, o = {}) {
  let opts = { ...o }, rows = o.rows || [];
  el.classList.add("rk-gantt");
  el.setAttribute("dir", conf().dir);
  const fmt = () => dateFmt({ month: "short", day: "numeric" });

  el.innerHTML = "";

  const render = () => {
    const f = fmt();
    const items = rows.filter((r) => r && !r.section && r.start);
    const dates = items.flatMap((r) => [asDate(r.start), asDate(r.end || r.start)]);
    if (!dates.length) {
      el.innerHTML = `<div class="g-foot">${t("empty")}</div>`;
      return;
    }
    let from = opts.start ? asDate(opts.start) : new Date(Math.min(...dates));
    let to = opts.end ? asDate(opts.end) : new Date(Math.max(...dates));
    if (!opts.start) from = monthStart(from);
    if (!opts.end) to = monthEnd(to);
    if (dayNum(to) < dayNum(from)) [from, to] = [to, from];
    const total = diff(from, to) + 1;
    const pos = (d) => Math.max(0, Math.min(100, (diff(from, d) / total) * 100));
    const today = opts.today === false ? null : opts.today ? asDate(opts.today) : new Date();
    const showToday = today && dayNum(today) >= dayNum(from) && dayNum(today) <= dayNum(to);
    const monthCells = months(from, to);
    const todayPct = showToday ? pos(today) : 0;

    const head = `<div class="g-head"><div class="g-label">${esc(opts.label || t("gHead"))}</div>
      <div class="g-months">${monthCells.map((m, i) => `<span style="--n:${m.days}" title="${esc(m.label)} ${esc(m.year)}">${i === 0 || m.first ? `<b>${esc(m.year)}</b>` : ""}${esc(m.label)}</span>`).join("")}</div></div>`;

    const body = rows.map((r, i) => {
      if (!r || r.section) return `<div class="g-row sec"><div class="g-label">${esc(r?.section || "")}${r?.note ? `<small>${esc(r.note)}</small>` : ""}</div></div>`;
      const s = asDate(r.start), e = asDate(r.end || r.start);
      const left = pos(s), width = Math.max((diff(s, e) + 1) / total * 100, 0.9);
      const tone = TONE.has(r.status) ? r.status : "";
      const prog = Math.max(0, Math.min(100, Math.round((r.progress || 0) * 100)));
      const range = `${f.format(s)} تا ${f.format(e)}`;
      const label = r.label || "";
      const aria = `${label}، ${range}${prog ? `، ${t("gProgress")} ${num(prog)}٪` : ""}${r.milestone ? `، ${t("gMilestone")}` : ""}`;
      const mark = r.milestone
        ? `<span class="g-mile" style="--s:${left.toFixed(2)}" title="${esc(`${label} · ${f.format(s)} · ${t("gMilestone")}`)}" aria-hidden="true"></span>`
        : `<span class="g-bar ${tone}" style="--s:${left.toFixed(2)};--w:${width.toFixed(2)};--p:${prog}" title="${esc(`${label} · ${range} · ${t("gProgress")} ${num(prog)}٪`)}" aria-hidden="true">
            <i class="g-fill"></i>${width > 14 ? `<em class="g-pct">${num(prog)}٪</em>` : ""}${tone === "live" ? '<i class="g-beat"></i>' : ""}
          </span>`;
      return `<div class="g-row${tone ? " " + tone : ""}" role="listitem" data-i="${i}" tabindex="0" aria-label="${esc(aria)}">
        <div class="g-label"><b>${esc(label)}</b>${r.owner || r.note ? `<small>${esc(r.owner || r.note)}</small>` : ""}</div>
        <div class="g-track">${mark}</div></div>`;
    }).join("");

    el.innerHTML = `${head}<div class="g-body"><div class="g-lines" aria-hidden="true">${monthCells.map((m) => `<i style="--n:${m.days}"></i>`).join("")}</div>${body}
      ${showToday ? `<div class="g-nowlayer" aria-hidden="true"><span class="g-now" style="--s:${todayPct.toFixed(2)}"><b>${t("gToday")}</b></span></div>` : ""}</div>
      <div class="g-foot"><span class="g-key"><i></i>${t("gProgress")}</span><span class="g-key mile"><i></i>${t("gMilestone")}</span>${showToday ? `<span class="g-key"><i class="now"></i>${t("gToday")} · ${f.format(today)}</span>` : ""}</div>
      <div class="g-tip" hidden></div>`;

    // one tooltip for the whole board: label, range, progress, owner
    const tip = el.querySelector(".g-tip");
    const showTip = (ev, row) => {
      if (!tip || !row || row.section) return;
      const s = asDate(row.start), e = asDate(row.end || row.start);
      const prog = Math.max(0, Math.min(100, Math.round((row.progress || 0) * 100)));
      tip.innerHTML = `<b>${esc(row.label || "")}</b>
        <span>${f.format(s)} – ${f.format(e)}</span>
        <span class="bar"><i style="--v:${prog}%"></i></span>
        <small>${t("gProgress")} ${num(prog)}٪${row.owner ? " · " + esc(row.owner) : ""}</small>`;
      tip.hidden = false;
      const box = el.getBoundingClientRect();
      const x = Math.max(78, Math.min(box.width - 78, ev.clientX - box.left));
      const y = Math.max(56, Math.min(box.height - 96, ev.clientY - box.top));
      tip.style.setProperty("--x", x + "px");
      tip.style.setProperty("--y", y + "px");
    };
    el.querySelectorAll(".g-row[data-i]").forEach((rowEl) => {
      rowEl.addEventListener("pointerenter", (ev) => showTip(ev, rows[+rowEl.dataset.i]));
      rowEl.addEventListener("pointermove", (ev) => showTip(ev, rows[+rowEl.dataset.i]));
      rowEl.addEventListener("pointerleave", () => { if (tip) tip.hidden = true; });
    });

    el.onclick = (ev) => {
      const row = ev.target.closest(".g-row[data-i]");
      if (row && opts.onPick) opts.onPick(rows[+row.dataset.i], ev);
    };
    el.onkeydown = (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      const row = ev.target.closest(".g-row[data-i]");
      if (!row) return;
      ev.preventDefault();
      opts.onPick?.(rows[+row.dataset.i], ev);
    };
  };

  const onLang = () => render();
  document.addEventListener("rk:lang", onLang);
  render();
  return {
    /** replace the rows and redraw */
    update(next = []) { rows = next; render(); },
    /** remove listeners and content */
    destroy() { document.removeEventListener("rk:lang", onLang); el.innerHTML = ""; },
  };
}
