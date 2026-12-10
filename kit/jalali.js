// Rasa Kit · jalali.js — Persian (Jalali / solar hijri) dates on top of the browser's own Intl calendar. MIT.
// No conversion tables to maintain: the browser's ICU does the astronomy.
//   toJalali(date) → {jy, jm, jd} · toGregorian(jy, jm, jd) → Date · isLeap · monthLength · weekday · addDays · sameDay
//   holiday(jm, jd) · formatLong / formatShort / formatNumeric(date) · relative(date) · monthGrid(jy, jm)
//   MONTHS · WEEKDAYS · WEEKDAYS_SHORT · SOLAR_HOLIDAYS

export const MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
export const WEEKDAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
export const WEEKDAYS_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

const fmt = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
const DAY = 864e5;
const utc = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());

/** Gregorian Date (local day) → {jy, jm (1-12), jd} */
export function toJalali(date = new Date()) {
  const o = {};
  for (const p of fmt.formatToParts(new Date(utc(date)))) if (p.type !== "literal") o[p.type] = parseInt(p.value, 10);
  return { jy: o.year, jm: o.month, jd: o.day };
}
/** {jy, jm, jd} → Gregorian Date (local midnight) */
export function toGregorian(jy, jm, jd) {
  // 1 Farvardin is 20–22 March (Gregorian year jy+621); start at 21 March and correct.
  const doy = (m, d) => (m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d; // day of year, 1-based
  let t = Date.UTC(jy + 621, 2, 20) + doy(jm, jd) * DAY;
  for (let i = 0; i < 5; i++) {
    const g = new Date(t), j = toJalali(new Date(g.getUTCFullYear(), g.getUTCMonth(), g.getUTCDate()));
    const diff = (jy - j.jy) * 365 + doy(jm, jd) - doy(j.jm, j.jd);
    if (!diff) break;
    t += diff * DAY;
  }
  const g = new Date(t);
  return new Date(g.getUTCFullYear(), g.getUTCMonth(), g.getUTCDate());
}
/** true when the Jalali year has 30 days in Esfand */
export const isLeap = (jy) => toJalali(new Date(toGregorian(jy + 1, 1, 1) - DAY)).jd === 30;
/** days in a Jalali month */
export const monthLength = (jy, jm) => (jm <= 6 ? 31 : jm <= 11 ? 30 : isLeap(jy) ? 30 : 29);
/** 0 = Saturday … 6 = Friday */
export const weekday = (date) => (date.getDay() + 1) % 7;
/** a new Date n days later (local midnight) */
export const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
/** true when two dates fall on the same local day */
export const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** fixed solar holidays (lunar religious holidays move every year: pass them in yourself) */
export const SOLAR_HOLIDAYS = { "1-1": "نوروز", "1-2": "نوروز", "1-3": "نوروز", "1-4": "نوروز", "1-12": "روز جمهوری اسلامی", "1-13": "سیزده‌به‌در", "3-14": "رحلت امام خمینی", "3-15": "قیام ۱۵ خرداد", "11-22": "پیروزی انقلاب", "12-29": "ملی شدن صنعت نفت" };
/** name of the solar holiday on a Jalali month/day, or "" */
export const holiday = (jm, jd, extra = {}) => extra[`${jm}-${jd}`] || SOLAR_HOLIDAYS[`${jm}-${jd}`] || "";

const long = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const short = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long" });
/** «چهارشنبه ۱۹ آذر ۱۴۰۵» */
export const formatLong = (d) => long.format(d);
/** «۱۹ آذر» */
export const formatShort = (d) => short.format(d);
/** «۱۴۰۵/۰۹/۱۹» */
export const formatNumeric = (d) => { const { jy, jm, jd } = toJalali(d); return `${jy}/${String(jm).padStart(2, "0")}/${String(jd).padStart(2, "0")}`.replace(/\d/g, (x) => "۰۱۲۳۴۵۶۷۸۹"[x]); };
/** «۳ روز پیش» / «۲ ساعت دیگر» */
const rtf = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });
/** Persian relative time («۳ روز پیش») */
export function relative(date, now = new Date()) {
  const s = (date - now) / 1000, a = Math.abs(s);
  const [v, u] = a < 60 ? [s, "second"] : a < 3600 ? [s / 60, "minute"] : a < 86400 ? [s / 3600, "hour"] : a < 2592000 ? [s / 86400, "day"] : a < 31536000 ? [s / 2592000, "month"] : [s / 31536000, "year"];
  return rtf.format(Math.round(v), u);
}
/** Gregorian dates of every day in a Jalali month, plus the Saturday-first offset of day 1 */
export function monthGrid(jy, jm) {
  const first = toGregorian(jy, jm, 1), len = monthLength(jy, jm);
  return { offset: weekday(first), days: Array.from({ length: len }, (_, i) => addDays(first, i)) };
}
