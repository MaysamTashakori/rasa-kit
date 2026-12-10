// Rasa Kit · market.js — the small live pieces of a stock screen: quote tape, order book, sector heat. MIT.
// Needs tokens.css + kit.css + market.css. Numbers follow the page language (Persian digits by default).
//
// ticker(el, [{ symbol:"فولاد", price:8420, change:1.8 }])
// orderBook(el, { price:8420, bids:[{price, qty}], asks:[{price, qty}], onPick })
// sectorHeat(el, [{ name:"فلزات", change:2.4 }, …])

import { t, register, num, lang } from "./i18n.js";

register({
  fa: { mkBuy: "خرید", mkSell: "فروش", mkPrice: "قیمت", mkQty: "حجم", mkDepth: "عمق", mkSector: "گروه", mkNoData: "داده‌ای نیست" },
  ar: { mkBuy: "شراء", mkSell: "بيع", mkPrice: "السعر", mkQty: "الحجم", mkDepth: "العمق", mkSector: "القطاع", mkNoData: "لا بيانات" },
  en: { mkBuy: "Buy", mkSell: "Sell", mkPrice: "Price", mkQty: "Qty", mkDepth: "Depth", mkSector: "Sector", mkNoData: "No data" },
});

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const sign = (n) => (n > 0 ? "up" : n < 0 ? "down" : "flat");
const pc = () => (lang() === "en" ? "%" : "٪");
const pct = (n) => `${n > 0 ? "+" : ""}${num(n, 1)}${pc()}`;

/** a quote tape that loops without a library; duplicated once so the seam is invisible */
export function ticker(el, items = []) {
  const row = items.map((q) => `<span class="mk-tape-i ${sign(q.change)}"><b>${esc(q.symbol)}</b><span>${num(q.price)}</span><em>${pct(q.change)}</em></span>`).join("");
  el.classList.add("mk-tape");
  el.innerHTML = `<div class="mk-tape-track" aria-hidden="false">${row}${row}</div>`;
  return { destroy() { el.innerHTML = ""; } };
}

/** bids and asks with a depth bar; asks sit above the last price, bids below it */
export function orderBook(el, o = {}) {
  const bids = o.bids || [], asks = o.asks || [], max = Math.max(1, ...bids.concat(asks).map((x) => +x.qty || 0));
  const line = (x, side) => `<div class="mk-book-row ${side}" data-p="${x.price}">
      <span class="p">${num(x.price)}</span><span class="q">${num(x.qty)}</span>
      <i class="bar" style="--w:${Math.max(4, Math.round(((x.qty || 0) / max) * 100))}%"></i></div>`;
  el.classList.add("mk-book");
  el.innerHTML = `<div class="mk-book-head"><span>${t("mkPrice")}</span><span>${t("mkQty")}</span></div>
    <div class="mk-book-side asks">${asks.length ? asks.map((x) => line(x, "ask")).join("") : `<p class="mk-empty">${t("mkNoData")}</p>`}</div>
    <div class="mk-book-mid"><b>${num(o.price ?? 0)}</b><small>${o.label || ""}</small></div>
    <div class="mk-book-side bids">${bids.length ? bids.map((x) => line(x, "bid")).join("") : `<p class="mk-empty">${t("mkNoData")}</p>`}</div>`;
  if (o.onPick) el.querySelectorAll(".mk-book-row").forEach((r) => r.addEventListener("click", () => o.onPick({ price: +r.dataset.p, side: r.classList.contains("bid") ? "bid" : "ask" })));
  return { destroy() { el.innerHTML = ""; } };
}

/** sector heat: one tile per group, tinted by change, readable at phone width */
export function sectorHeat(el, items = []) {
  el.classList.add("mk-heat");
  el.innerHTML = items.map((s) => {
    const v = Math.max(-6, Math.min(6, +s.change || 0)), a = Math.min(1, Math.abs(v) / 6);
    return `<div class="mk-heat-cell ${sign(v)}" style="--a:${(a * 0.55 + 0.08).toFixed(2)}">
      <b>${esc(s.name)}</b><em>${pct(v)}</em></div>`;
  }).join("");
  return { destroy() { el.innerHTML = ""; } };
}
