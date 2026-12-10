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
      const base = r.baseline
        ? `<span class="g-base" style="--s:${pos(asDate(r.baseline.start)).toFixed(2)};--w:${Math.max((diff(asDate(r.baseline.start), asDate(r.baseline.end || r.baseline.start)) + 1) / total * 100, 0.6).toFixed(2)}" aria-hidden="true"></span>`
        : "";
      const mark = r.milestone
        ? `<span class="g-mile" style="--s:${left.toFixed(2)}" title="${esc(`${label} · ${f.format(s)} · ${t("gMilestone")}`)}" aria-hidden="true"></span>`
        : `<span class="g-bar ${tone}${r.critical ? " crit" : ""}${opts.draggable ? " grabbable" : ""}" style="--s:${left.toFixed(2)};--w:${width.toFixed(2)};--p:${prog}" title="${esc(`${label} · ${range} · ${t("gProgress")} ${num(prog)}٪`)}" aria-hidden="true">
            <i class="g-fill"></i>${width > 14 ? `<em class="g-pct">${num(prog)}٪</em>` : ""}${tone === "live" ? '<i class="g-beat"></i>' : ""}
          </span>`;
      return `<div class="g-row${tone ? " " + tone : ""}" role="listitem" data-i="${i}"${r.id != null ? ` data-id="${esc(r.id)}"` : ""}${opts.draggable ? ' data-drag="1"' : ""} tabindex="0" aria-label="${esc(aria)}">
        <div class="g-label"><b>${esc(label)}</b>${r.owner || r.note ? `<small>${esc(r.owner || r.note)}</small>` : ""}</div>
        <div class="g-track">${base}${mark}</div></div>`;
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
      if (el.dataset.dragged === "1") { delete el.dataset.dragged; return; }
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

    /* ── dependencies: one connector per link, redrawn on resize ── */
    const deps = (opts.deps || []).filter((d) => Array.isArray(d) && d.length >= 2);
    if (deps.length) {
      const layer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      layer.setAttribute("class", "g-deps");
      layer.setAttribute("aria-hidden", "true");
      const body = el.querySelector(".g-body");
      body.prepend(layer);
      const draw = () => {
        const box = body.getBoundingClientRect();
        // only redraw when the width really changed: writing height back into the
        // stage would otherwise feed a ResizeObserver loop
        if (layer.dataset.w === String(Math.round(box.width))) return;
        layer.dataset.w = String(Math.round(box.width));
        const h = body.scrollHeight;
        layer.setAttribute("viewBox", `0 0 ${box.width} ${h}`);
        layer.style.width = `${box.width}px`;
        layer.style.height = `${h}px`;
        const rtl = getComputedStyle(el).direction === "rtl";
        layer.replaceChildren();
        const rowOf = (id) => el.querySelector(`.g-row[data-id="${String(id).replace(/"/g, '\\"')}"]`);
        for (const [a, b] of deps) {
          const ra = rowOf(a), rb = rowOf(b);
          const ba = ra?.querySelector(".g-bar, .g-mile"), bb = rb?.querySelector(".g-bar, .g-mile");
          if (!ba || !bb) continue;
          const A = ba.getBoundingClientRect(), B = bb.getBoundingClientRect();
          const x1 = (rtl ? A.left : A.right) - box.left;
          const y1 = A.top + A.height / 2 - box.top;
          const x2 = (rtl ? B.right : B.left) - box.left;
          const y2 = B.top + B.height / 2 - box.top;
          const mid = x1 + (rtl ? -8 : 8);
          const d = `M${x1} ${y1} H${mid} V${y2} H${x2}`;
          const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
          p.setAttribute("d", d);
          p.setAttribute("class", "g-dep");
          layer.append(p);
          const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          dot.setAttribute("cx", x2); dot.setAttribute("cy", y2); dot.setAttribute("r", "2.6");
          dot.setAttribute("class", "g-dep-dot");
          layer.append(dot);
        }
      };
      draw();
      if (typeof ResizeObserver !== "undefined") {
        let t0 = 0;
        new ResizeObserver(() => { clearTimeout(t0); t0 = setTimeout(() => { delete layer.dataset.w; draw(); }, 90); }).observe(body);
      }
      requestAnimationFrame(draw);
    }

    /* ── drag a bar to reschedule; the caller decides whether to keep it ── */
    if (opts.draggable) {
      el.querySelectorAll('.g-row[data-drag] .g-bar').forEach((bar) => {
        bar.addEventListener("pointerdown", (ev) => {
          const rowEl = bar.closest(".g-row");
          const row = rows[+rowEl.dataset.i];
          if (!row || row.milestone) return;
          const track = bar.parentElement.getBoundingClientRect();
          const startX = ev.clientX;
          const perDay = track.width / total;
          let days = 0;
          bar.setPointerCapture?.(ev.pointerId);
          const move = (e) => {
            days = Math.round((e.clientX - startX) / perDay) * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
            bar.style.translate = `${e.clientX - startX}px 0`;
            bar.dataset.days = String(days);
          };
          const up = () => {
            bar.removeEventListener("pointermove", move);
            bar.removeEventListener("pointerup", up);
            bar.removeEventListener("pointercancel", up);
            bar.style.translate = "";
            if (!days) return;
            const s = asDate(row.start), e = asDate(row.end || row.start);
            const next = { ...row, start: addDays(s, days), end: addDays(e, days) };
            rows[+rowEl.dataset.i] = next;
            el.dataset.dragged = "1";
            setTimeout(() => { delete el.dataset.dragged; }, 0);
            opts.onMove?.(next, { days, from: s, to: addDays(s, days) });
            render();
          };
          bar.addEventListener("pointermove", move);
          bar.addEventListener("pointerup", up);
          bar.addEventListener("pointercancel", up);
        });
      });
    }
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
