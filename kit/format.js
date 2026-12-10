// Rasa Kit · format.js — Persian grouping, smart money, Jalali dates and relative time. MIT.
//   group(1250000) → «۱٬۲۵۰٬۰۰۰»
//   moneySmart(1250000) → { value:"۱٫۲۵", unit:"میلیون تومان", text:"۱٫۲۵ میلیون تومان" }
//   jalali(new Date()) → { jy, jm, jd, iso:"۱۴۰۵/۰۹/۱۹", short:"۱۹ آذر", long:"۱۹ آذر ۱۴۰۵", month:"آذر ۱۴۰۵", weekday:"پنجشنبه" }
//   fromJalali("۱۴۰۵/۰۹/۱۹") → Date · relative(date) → «۳ روز پیش»
//
// Dates follow the page language: fa → Jalali, ar → Hijri, en → Gregorian (Intl).
import { lang, num, dateFmt, digits } from "./i18n.js";
import { toJalali, toGregorian, MONTHS } from "./jalali.js";
import { money } from "./fa.js";

/** a number with grouping in the page's digits */
export const group = (n, dec = 0) => num(Number(n) || 0, dec);

/** any digits → Number (Persian, Arabic or Latin) */
export const value = (s) => Number(String(s ?? "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d.-]/g, "")) || 0;

/** group with a custom separator (default: the locale's «٬») */
export function groupSep(n, sep = "٬", dec = 0) {
  return group(n, dec).replace(/[٬,]/g, sep);
}

/**
 * money with a unit that fits the number:
 *   moneySmart(850) → ۸۵۰ تومان
 *   moneySmart(1_250_000) → ۱٫۲۵ میلیون تومان
 *   moneySmart(3_400_000_000) → ۳٫۴ میلیارد تومان
 */
export function moneySmart(toman, { unit = "auto", dec, lang: l = lang() } = {}) {
  const n = Number(toman) || 0, a = Math.abs(n);
  const units = l === "en"
    ? [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]]
    : [[1e12, "هزار میلیارد"], [1e9, "میلیارد"], [1e6, "میلیون"], [1e3, "هزار"]];
  let scale = 1, label = "";
  const cur = l === "en" ? "toman" : "تومان";
  if (unit !== "toman") {
    if (unit !== "auto") { const hit = units.find(([, u]) => u === unit); if (hit) { scale = hit[0]; label = hit[1]; } }
    else { const hit = units.find(([v]) => a >= v); if (hit) { scale = hit[0]; label = hit[1]; } }
  }
  const v2 = n / scale;
  const d = dec ?? (scale > 1 ? (Number.isInteger(v2) ? 0 : Number.isInteger(v2 * 10) ? 1 : 2) : 0);
  const text = `${num(v2, d)}${label ? " " + label : ""} ${cur}`;
  return { value: num(v2, d), unit: `${label ? label + " " : ""}${cur}`.trim(), text, scale, raw: n };
}

/** just the small unit line (for a big number + muted unit layout) */
export function moneyParts(toman, opts) {
  const m = moneySmart(toman, opts);
  return { value: m.value, unit: m.unit.replace(/\s*تومان\s*$/, "").trim() || "تومان" };
}

/* ---------------- Jalali ---------------- */
const FA_MONTHS = MONTHS || ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const pad = (n) => String(n).padStart(2, "0");

/** full Jalali breakdown of a Date; labels respect the page language */
export function jalali(date = new Date(), l = lang()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  if (l !== "fa") {
    const iso = dateFmt({ year: "numeric", month: "2-digit", day: "2-digit" }, l).format(d);
    return {
      jy: d.getFullYear(), jm: d.getMonth() + 1, jd: d.getDate(), iso,
      short: dateFmt({ day: "numeric", month: "short" }, l).format(d),
      long: dateFmt({ day: "numeric", month: "long", year: "numeric" }, l).format(d),
      month: dateFmt({ month: "long", year: "numeric" }, l).format(d),
      weekday: dateFmt({ weekday: "long" }, l).format(d), date: d,
    };
  }
  const { jy, jm, jd } = toJalali(d);
  return {
    jy, jm, jd, date: d,
    iso: `${digits(String(jy))}/${digits(pad(jm))}/${digits(pad(jd))}`,
    short: `${num(jd)} ${FA_MONTHS[jm - 1]}`,
    long: `${num(jd)} ${FA_MONTHS[jm - 1]} ${digits(String(jy))}`,
    month: `${FA_MONTHS[jm - 1]} ${digits(String(jy))}`,
    weekday: dateFmt({ weekday: "long" }, "fa").format(d),
  };
}

/** parse «۱۴۰۵/۰۹/۱۹» or «1405-9-19» into a local Date */
export function fromJalali(input) {
  const s = String(input ?? "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const m = /^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/.exec(s.trim());
  if (!m) return null;
  const [, y, mo, d] = m.map(Number);
  return toGregorian(y, mo, d);
}

/** «۳ روز پیش» · «دیروز» · «۲ ساعت پیش» */
export function relative(date, { now = new Date(), l = lang() } = {}) {
  const d = date instanceof Date ? date : new Date(date);
  const sec = Math.round((d - now) / 1000), abs = Math.abs(sec);
  const fa = (n, u) => (sec < 0 ? `${num(n)} ${u} پیش` : `${num(n)} ${u} بعد`);
  const en = (n, u) => (sec < 0 ? `${num(n)} ${u} ago` : `in ${num(n)} ${u}`);
  const f = l === "fa" ? fa : en;
  const pick = (n, uFa, uEn) => (l === "fa" ? f(n, uFa) : f(n, uEn));
  if (abs < 60) return pick(1, "لحظه", "a moment");
  if (abs < 3600) return pick(Math.round(abs / 60), "دقیقه", "min");
  if (abs < 86400) return pick(Math.round(abs / 3600), "ساعت", "hour");
  if (abs < 86400 * 30) return pick(Math.round(abs / 86400), "روز", "day");
  if (abs < 86400 * 365) return pick(Math.round(abs / 2592000), "ماه", "month");
  return pick(Math.round(abs / 31536000), "سال", "year");
}

/** a Jalali month grid: weeks start Saturday; returns [{date, jd, inMonth, today}] */
export function monthGrid(date = new Date(), l = lang()) {
  const base = l === "fa" ? toJalali(date) : { jy: date.getFullYear(), jm: date.getMonth() + 1, jd: date.getDate() };
  let first;
  if (l === "fa") first = toGregorian(base.jy, base.jm, 1);
  else first = new Date(base.jy, base.jm - 1, 1);
  const start = new Date(first); start.setDate(start.getDate() - ((start.getDay() + 1) % 7));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const j = l === "fa" ? toJalali(d) : { jy: d.getFullYear(), jm: d.getMonth() + 1, jd: d.getDate() };
    return { date: d, jd: j.jd, jm: j.jm, inMonth: j.jm === base.jm, today: d.getTime() === today.getTime() };
  });
}

void money; // keep the fa money helper re-exported by consumers who want the raw object
export { money };
