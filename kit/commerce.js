// Rasa Kit · commerce.js — products, cart, wallet, checkout and invoices (demo, integer toman). MIT.
//   catalog() · cart() · add(id) · setQty(id, n) · clearCart()
//   totals(code) · setCode(code) · pay({ method }) → { ok, order } · topUp(amount)
//   wallet() · orders() · invoice(order) · toman(n)
//
// All state lives in localStorage "rkShop"; every change emits "rk:shop".
// Payment is a local simulation: no gateway, no card data is stored or sent. Label it demo in the UI.

import { num, lang } from "./i18n.js";

export const VAT_RATE = 0.09;
export const CODES = { RASA10: 10, STUDIO20: 20, TEAM15: 15 };

export const CATEGORIES = [
  { id: "template", name: "قالب", icon: "layers" },
  { id: "agent", name: "ایجنت", icon: "bot" },
  { id: "report", name: "گزارش", icon: "chart" },
  { id: "brand", name: "برند", icon: "palette" },
  { id: "learn", name: "آموزش", icon: "book" },
];

export const PRODUCTS = [
  { id: "site", cat: "template", name: "بستهٔ قالب سایت", price: 2400000, was: 3200000, motif: "toranj", badge: "پرفروش", rating: 4.9, sales: 312, desc: "هیرو، خدمات، نمونه‌کار، قیمت، نظرها و پرسش‌ها؛ آمادهٔ برند خودت." },
  { id: "forms", cat: "template", name: "قالب شش فرم", price: 1200000, motif: "boteh", rating: 4.8, sales: 208, desc: "ورود، ثبت‌نام، تسویه، نظرسنجی، ویزارد و تنظیمات با اعتبارسنجی فارسی." },
  { id: "report", cat: "report", name: "قالب گزارش تعاملی", price: 3900000, was: 4900000, motif: "shamseh", badge: "سازمانی", rating: 5.0, sales: 96, desc: "خلاصه، روند، پل سود، ریسک، گانت، سناریو، A4 و اکسل." },
  { id: "market", cat: "report", name: "داشبورد بازار", price: 2900000, motif: "windcatcher", rating: 4.7, sales: 74, desc: "شمعی، عمق بازار، سیگنال، رادار و پرتفوی؛ راست‌به‌چپ." },
  { id: "agent-pro", cat: "agent", name: "لایسنس ایجنت حرفه‌ای", price: 1450000, motif: "girih", badge: "AI", rating: 4.8, sales: 412, desc: "یکی از ایجنت‌های حرفه‌ای: نویسا، سازنده، کاوش، پشتیبان یا فروش." },
  { id: "agent-bundle", cat: "agent", name: "بستهٔ کامل ایجنت‌ها", price: 9800000, was: 12900000, motif: "pomegranate", badge: "بهترین ارزش", rating: 5.0, sales: 58, desc: "هر ۹ ایجنت با یک لایسنس، همهٔ به‌روزرسانی‌ها." },
  { id: "icons", cat: "brand", name: "کتابخانهٔ آیکن رسا", price: 690000, motif: "khataei", rating: 4.9, sales: 187, desc: "۷۵ آیکن ۲۴×۲۴ در شش گروه، SVG و قابل تغییر رنگ." },
  { id: "print", cat: "template", name: "نسخهٔ چاپی A4", price: 890000, motif: "arch", rating: 4.7, sales: 131, desc: "سربرگ، KPI، جدول، امضا و خروجی PDF؛ آمادهٔ چاپ." },
  { id: "course", cat: "learn", name: "کارگاه ساخت گزارش", price: 1900000, motif: "dome", badge: "ویدئو", rating: 4.8, sales: 143, desc: "سه جلسه: داده، روایت، طراحی؛ روی همین کیت." },
];

const KEY = "rkShop";
const blank = () => ({
  cart: {}, code: "", wallet: { balance: 2500000, tx: [{ at: Date.now() - 86400000, kind: "in", amount: 2500000, note: "شارژ هدیهٔ نمونه" }] },
  orders: [], seq: 1042, demo: true,
});
function read() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
  catch { return blank(); }
}
let S = read();
const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); document.dispatchEvent(new CustomEvent("rk:shop", { detail: S })); };

export const catalog = () => ({ categories: CATEGORIES, products: PRODUCTS });
export const product = (id) => PRODUCTS.find((p) => p.id === id);
export const cart = () => ({ ...S.cart });
export const cartCount = () => Object.values(S.cart).reduce((n, q) => n + q, 0);
export const wallet = () => ({ ...S.wallet, tx: [...S.wallet.tx] });
export const orders = () => [...S.orders];

export function add(id, n = 1) {
  if (!product(id)) return;
  S.cart[id] = Math.max(1, (S.cart[id] || 0) + n);
  save();
}
export function setQty(id, n) {
  if (n <= 0) delete S.cart[id]; else S.cart[id] = n;
  save();
}
export function clearCart() { S.cart = {}; S.code = ""; save(); }

export function setCode(code) {
  const c = String(code || "").trim().toUpperCase();
  S.code = CODES[c] ? c : "";
  save();
  return CODES[c] || 0;
}
export const codePct = () => CODES[S.code] || 0;
export const currentCode = () => S.code;

/** integer toman math: discount on subtotal, then 9% VAT on the discounted sum */
export function totals(code = S.code) {
  const items = Object.entries(S.cart).map(([id, qty]) => ({ ...product(id), qty })).filter((x) => x.id);
  const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0);
  const pct = CODES[String(code || "").toUpperCase()] || 0;
  const discount = Math.round((subtotal * pct) / 100);
  const taxable = subtotal - discount;
  const vat = Math.round(taxable * VAT_RATE);
  return { items, count: items.reduce((n, x) => n + x.qty, 0), subtotal, pct, discount, vat, total: taxable + vat, shipping: 0 };
}

/** the money format used on invoices (full grouping, no unit) */
export const toman = (n) => num(Math.round(Number(n) || 0));
export const tomanText = (n) => `${toman(n)} تومان`;

export function topUp(amount, note = "شارژ کیف پول") {
  const a = Math.max(0, Math.round(Number(amount) || 0));
  if (!a) return wallet();
  S.wallet.balance += a;
  S.wallet.tx.unshift({ at: Date.now(), kind: "in", amount: a, note });
  save();
  return wallet();
}

/** simulate paying the current cart; method = "wallet" | "card" */
export function pay({ method = "card", card = null, buyer = null } = {}) {
  const t = totals();
  if (!t.items.length) return { ok: false, reason: "empty" };
  if (method === "wallet" && S.wallet.balance < t.total) return { ok: false, reason: "balance" };
  if (method === "wallet") {
    S.wallet.balance -= t.total;
    S.wallet.tx.unshift({ at: Date.now(), kind: "out", amount: t.total, note: `پرداخت فاکتور` });
  } else if (method === "card") {
    // 1% cashback on card payments, kept in the demo wallet
    const back = Math.round(t.total * 0.01);
    S.wallet.balance += back;
    S.wallet.tx.unshift({ at: Date.now(), kind: "in", amount: back, note: "بازگشت ۱٪ پرداخت کارتی" });
  }
  S.seq += 1;
  const order = {
    id: `RS-${S.seq}`, at: Date.now(), items: t.items.map(({ id, name, price, qty, motif }) => ({ id, name, price, qty, motif })),
    subtotal: t.subtotal, discount: t.discount, vat: t.vat, total: t.total, method,
    card: method === "card" && card ? { last4: String(card.number || "").replace(/\D/g, "").slice(-4), bank: card.bank || "" } : null,
    buyer, status: "paid", demo: true,
  };
  S.orders.unshift(order);
  S.cart = {}; S.code = "";
  save();
  return { ok: true, order, wallet: wallet() };
}

/** a clean invoice model for print / xlsx / receipt */
export function invoice(order) {
  return {
    no: order.id,
    at: order.at,
    seller: { name: "رسا استودیو", tax: "۱۴۰۵۲۴۸۹۶۳۲", address: "تهران · رسا استودیو" },
    buyer: order.buyer || { name: "مشتری", phone: "", email: "" },
    items: order.items,
    subtotal: order.subtotal, discount: order.discount, vat: order.vat, total: order.total,
    method: order.method === "wallet" ? "کیف پول" : "کارت بانکی",
    status: "پرداخت‌شده",
  };
}

/** reset the demo shop (wallet, orders, cart) */
export function resetShop() {
  S = blank();
  save();
}

export const isDemo = () => true;
void lang;
