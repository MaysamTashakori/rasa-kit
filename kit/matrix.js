// Rasa Kit · matrix.js — a 5×5 risk / priority matrix with a live detail strip. MIT.
// Needs tokens.css + kit.css + matrix.css.
//
// riskMatrix(el, {
//   title: "ماتریس ریسک", sub: "از دفتر ریسک ۱۴۰۵",
//   xLabel: "احتمال", yLabel: "اثر",
//   x: ["کم", "", "متوسط", "", "زیاد"],   // 5 ticks, empty strings are skipped
//   y: ["کم", "", "متوسط", "", "زیاد"],
//   cells: [{ x: 4, y: 5, items: [{ label: "تأخیر تأمین", meta: "ریسک ۱۲" }] }],
//   onPick({ x, y, items, level })
// }) → { update(cells), destroy() }

import { t, register, num } from "./i18n.js";

register({
  fa: { mxLikely: "احتمال", mxImpact: "اثر", mxLow: "کم", mxMid: "متوسط", mxHigh: "زیاد", mxEmpty: "سلول را انتخاب کن", mxCount: "{n} مورد" },
  ar: { mxLikely: "الاحتمال", mxImpact: "الأثر", mxLow: "منخفض", mxMid: "متوسط", mxHigh: "مرتفع", mxEmpty: "اختر خلية", mxCount: "{n} عنصر" },
  en: { mxLikely: "Likelihood", mxImpact: "Impact", mxLow: "Low", mxMid: "Medium", mxHigh: "High", mxEmpty: "Pick a cell", mxCount: "{n} items" },
});

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const level = (x, y) => (x + y >= 8 ? "high" : x + y >= 5 ? "mid" : "low");

/** draw a 5×5 matrix into el; cells carry the count and the detail strip lists them */
export function riskMatrix(el, o = {}) {
  let opts = { ...o }, cells = o.cells || [];
  const defaultX = [t("mxLow"), "", t("mxMid"), "", t("mxHigh")];

  const render = () => {
    const xs = opts.x || defaultX, ys = opts.y || defaultX;
    const find = (x, y) => cells.find((c) => c.x === x && c.y === y);
    const rows = [];
    // y axis reads top → bottom as high → low
    for (let y = 5; y >= 1; y--) {
      const tiles = [];
      for (let x = 1; x <= 5; x++) {
        const cell = find(x, y), n = cell?.items?.length || 0, lv = level(x, y);
        const label = cell?.label || (n ? t("mxCount", { n: num(n) }) : "");
        tiles.push(`<button type="button" class="mx-cell ${lv} ${n ? "has" : "zero"}" data-x="${x}" data-y="${y}" aria-label="${esc(`${t("mxLikely")} ${num(x)}، ${t("mxImpact")} ${num(y)}${n ? `، ${num(n)}` : ""}`)}" ${n ? "" : 'tabindex="-1"'}>
          ${n ? `<b>${num(n)}</b>` : ""}${n ? "<i></i>" : ""}<span hidden>${esc(label)}</span></button>`);
      }
      rows.push(`<div class="mx-row">${tiles.join("")}</div>`);
    }
    const xrow = `<div class="mx-xrow">${xs.map((s, i) => `<span title="${esc(s)}">${esc(s)}</span>`).join("")}</div>`;

    el.classList.add("rk-mx");
    el.innerHTML = `<div class="mx-title"><b>${esc(opts.title || "")}</b>${opts.sub ? `<small>${esc(opts.sub)}</small>` : ""}</div>
      <div class="mx-wrap"><div class="mx-yaxis">${esc(opts.yLabel || t("mxImpact"))}</div>
        <div class="mx-plot">${xrow}${rows.join("")}</div></div>
      <div class="mx-detail" aria-live="polite">${esc(opts.hint || t("mxEmpty"))}</div>
      <div class="mx-key"><span><i></i>${t("mxLow")}</span><span><i class="mid"></i>${t("mxMid")}</span><span><i class="high"></i>${t("mxHigh")}</span>
        <span>${esc(opts.xLabel || t("mxLikely"))}</span></div>`;

    el.querySelectorAll(".mx-cell").forEach((btn) => {
      btn.addEventListener("click", () => {
        const x = +btn.dataset.x, y = +btn.dataset.y, cell = find(x, y), items = cell?.items || [];
        const lv = level(x, y);
        const detail = el.querySelector(".mx-detail");
        if (!items.length) { detail.textContent = t("mxEmpty"); return; }
        detail.innerHTML = `<ul>${items.map((it) => `<li>${esc(typeof it === "string" ? it : it.label)}${it.meta ? `<em>${esc(it.meta)}</em>` : ""}</li>`).join("")}</ul>`;
        opts.onPick?.({ x, y, items, level: lv });
      });
    });
  };

  const onLang = () => render();
  document.addEventListener("rk:lang", onLang);
  render();
  return {
    /** replace cells and redraw */
    update(next = []) { cells = next; render(); },
    /** remove listeners and content */
    destroy() { document.removeEventListener("rk:lang", onLang); el.innerHTML = ""; },
  };
}
