// Rasa Kit · fa.js — Persian numbers, money, words and spacing. MIT.
//   faDigits(s) · enDigits(s) · nf(n, dec) · pct(n, dec) · delta(n, dec) · money(toman, dec) · words(n) · ordinal(n) · zwnj(s) · faTree(root)

const FA = "۰۱۲۳۴۵۶۷۸۹", AR = "٠١٢٣٤٥٦٧٨٩";
/** any digits → Persian digits */
export const faDigits = (s) => String(s).replace(/[0-9]/g, (d) => FA[+d]).replace(/[٠-٩]/g, (d) => FA[AR.indexOf(d)]);
/** Persian/Arabic digits → Latin (for parsing input) */
export const enDigits = (s) => String(s).replace(/[۰-۹]/g, (d) => FA.indexOf(d)).replace(/[٠-٩]/g, (d) => AR.indexOf(d));

const nfCache = new Map();
/** number with Persian digits and «٬» grouping */
export function nf(n, dec = 0) {
  if (!nfCache.has(dec)) nfCache.set(dec, new Intl.NumberFormat("fa-IR", { minimumFractionDigits: dec, maximumFractionDigits: dec }));
  return nfCache.get(dec).format(n);
}
/** signed percent: «+۱۲٫۵٪» / «−۳٪» */
export const pct = (n, dec = 1) => (n > 0 ? "+" : n < 0 ? "−" : "") + nf(Math.abs(n), dec) + "٪";
/** arrow + percent for comparisons: «▲ ۱۲٪» */
export const delta = (n, dec = 0) => (n >= 0 ? "▲ " : "▼ ") + nf(Math.abs(n), dec) + "٪";

/** toman auto-scaled: {value:"۱۸۶٫۴", unit:"میلیون تومان"} so the unit can be small and muted */
export function money(toman, dec = 1) {
  const a = Math.abs(toman);
  const steps = [[1e12, "هزار میلیارد"], [1e9, "میلیارد"], [1e6, "میلیون"], [1e3, "هزار"]];
  for (const [v, u] of steps) if (a >= v) return { value: nf(toman / v, toman % v ? dec : 0), unit: u + " تومان" };
  return { value: nf(toman), unit: "تومان" };
}

// ---------- number to words ----------
const ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه", "ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"];
const TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
const HUND = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"];
const BIG = ["", "هزار", "میلیون", "میلیارد", "هزار میلیارد"];
const three = (n) => {
  const h = Math.floor(n / 100), r = n % 100, out = [];
  if (h) out.push(HUND[h]);
  if (r < 20) { if (r) out.push(ONES[r]); } else { out.push(TENS[Math.floor(r / 10)]); if (r % 10) out.push(ONES[r % 10]); }
  return out.join(" و ");
};
/** ۱۲۵۰ → «یک هزار و دویست و پنجاه» (integers up to 10^15) */
export function words(n) {
  n = Math.trunc(Number(enDigits(n)));
  if (!n) return "صفر";
  if (n < 0) return "منفی " + words(-n);
  const parts = [];
  for (let i = 0; n > 0; i++, n = Math.floor(n / 1000)) {
    const c = n % 1000;
    if (c) parts.unshift(three(c) + (BIG[i] ? " " + BIG[i] : ""));
  }
  return parts.join(" و ");
}
/** ۳ → «سوم», ۱ → «یکم» */
export const ordinal = (n) => { const w = words(n); return w.endsWith("سه") ? w.slice(0, -2) + "سوم" : w + "م"; };

// ---------- spacing ----------
const Z = "‌";
/** conservative ZWNJ fixer: «می شود» → «می‌شود», «کتاب ها» → «کتاب‌ها» */
export const zwnj = (s) =>
  String(s)
    .replace(/(^|[\s«(])(ن?می) (?=[آ-ی])/g, `$1$2${Z}`)
    .replace(/([آ-ی]) (ها|های|هایی|هایم|هایت|هایش|ترین|تر)(?=[\s.،؛!؟»)]|$)/g, `$1${Z}$2`);
/** render a whole subtree's digits in Persian (skips <code>, <kbd>, [data-latin]) */
export function faTree(root = document.body) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (t) => (t.parentElement?.closest("code,kbd,script,style,[data-latin]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let t; (t = w.nextNode()); ) if (/[0-9]/.test(t.data)) t.data = faDigits(t.data);
}
