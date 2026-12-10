// Rasa Kit · i18n.js · one kit, three languages: فارسی (rtl), العربية (rtl), English (ltr). MIT.
// setLang("ar") flips dir, font, digits, calendar and every [data-i18n] string, then fires "rk:lang".
// Components read lang() / num() / dateFmt() so they follow the page language automatically.

export const LANGS = {
  fa: { name: "فارسی", dir: "rtl", locale: "fa-IR", nu: "arabext", calendar: "persian", weekStart: 6, font: '"Vazirmatn",system-ui,sans-serif' },
  ar: { name: "العربية", dir: "rtl", locale: "ar", nu: "arab", calendar: "gregory", weekStart: 6, font: '"Noto Kufi Arabic","Vazirmatn",system-ui,sans-serif' },
  en: { name: "English", dir: "ltr", locale: "en-US", nu: "latn", calendar: "gregory", weekStart: 1, font: '"Outfit","Vazirmatn",system-ui,sans-serif' },
};
// weekStart uses JS Date.getDay(): 0 Sun … 6 Sat

const DICT = {
  fa: { search: "جست‌وجو", go: "برو به…", theme: "تم", lang: "زبان", today: "امروز", prev: "قبلی", next: "بعدی", from: "از", to: "تا", days: "روز",
    pickRange: "بازه را انتخاب کن", pickEnd: "پایان را انتخاب کن", save: "ذخیره", cancel: "انصراف", close: "بستن", submit: "ثبت", edit: "ویرایش", delete: "حذف",
    filter: "فیلتر", columns: "ستون‌ها", export: "خروجی", all: "همه", empty: "چیزی پیدا نشد", loading: "در حال بارگذاری", copy: "کپی", copied: "کپی شد",
    vs: "در برابر", yesterday: "دیروز", lastMonth: "ماه قبل", required: "لازم است", invalid: "درست نیست", step: "مرحله", of: "از", more: "بیشتر", home: "خانه",
    notFound: "صفحه پیدا نشد", back: "بازگشت", rows: "ردیف", page: "صفحه", total: "جمع", status: "وضعیت", name: "نام", date: "تاریخ", amount: "مبلغ" },
  ar: { search: "بحث", go: "انتقل إلى…", theme: "السمة", lang: "اللغة", today: "اليوم", prev: "السابق", next: "التالي", from: "من", to: "إلى", days: "يوم",
    pickRange: "اختر الفترة", pickEnd: "اختر النهاية", save: "حفظ", cancel: "إلغاء", close: "إغلاق", submit: "إرسال", edit: "تعديل", delete: "حذف",
    filter: "تصفية", columns: "الأعمدة", export: "تصدير", all: "الكل", empty: "لا توجد نتائج", loading: "جارٍ التحميل", copy: "نسخ", copied: "تم النسخ",
    vs: "مقابل", yesterday: "أمس", lastMonth: "الشهر الماضي", required: "مطلوب", invalid: "غير صالح", step: "الخطوة", of: "من", more: "المزيد", home: "الرئيسية",
    notFound: "الصفحة غير موجودة", back: "رجوع", rows: "صف", page: "صفحة", total: "المجموع", status: "الحالة", name: "الاسم", date: "التاريخ", amount: "المبلغ" },
  en: { search: "Search", go: "Go to…", theme: "Theme", lang: "Language", today: "Today", prev: "Previous", next: "Next", from: "From", to: "To", days: "days",
    pickRange: "Pick a range", pickEnd: "Pick the end", save: "Save", cancel: "Cancel", close: "Close", submit: "Submit", edit: "Edit", delete: "Delete",
    filter: "Filter", columns: "Columns", export: "Export", all: "All", empty: "Nothing found", loading: "Loading", copy: "Copy", copied: "Copied",
    vs: "vs", yesterday: "yesterday", lastMonth: "last month", required: "Required", invalid: "Not valid", step: "Step", of: "of", more: "More", home: "Home",
    notFound: "Page not found", back: "Back", rows: "rows", page: "Page", total: "Total", status: "Status", name: "Name", date: "Date", amount: "Amount" },
};

const html = () => document.documentElement;
/** current language code */
export const lang = () => (LANGS[html().dataset.lang] ? html().dataset.lang : LANGS[html().lang] ? html().lang : "fa");
/** settings of a language: dir, locale, digits, calendar, week start, font */
export const conf = (l = lang()) => LANGS[l];

/** merge your own strings: register({fa:{hello:"سلام"}, ar:{hello:"مرحبا"}, en:{hello:"Hello"}}) */
export function register(dict) { for (const l in dict) DICT[l] = { ...(DICT[l] || {}), ...dict[l] }; }
/** translate a key; {name} placeholders are filled from vars */
export function t(key, vars = {}, l = lang()) {
  const s = DICT[l]?.[key] ?? DICT.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
}

const nfc = new Map();
/** number in the page's digits: ۱۲۳ / ١٢٣ / 123 */
export function num(n, dec = 0, l = lang()) {
  const k = l + dec;
  if (!nfc.has(k)) nfc.set(k, new Intl.NumberFormat(`${LANGS[l].locale}-u-nu-${LANGS[l].nu}`, { minimumFractionDigits: dec, maximumFractionDigits: dec }));
  return nfc.get(k).format(n);
}
/** any digits → the page's digits (for strings that already contain numbers) */
export function digits(s, l = lang()) {
  const map = { arabext: "۰۱۲۳۴۵۶۷۸۹", arab: "٠١٢٣٤٥٦٧٨٩", latn: "0123456789" }[LANGS[l].nu];
  return String(s).replace(/[0-9۰-۹٠-٩]/g, (d) => map[("0123456789".indexOf(d) + 1 || "۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 1 || "٠١٢٣٤٥٦٧٨٩".indexOf(d) + 1) - 1]);
}
/** Intl.DateTimeFormat in the page's language, digits and calendar */
export function dateFmt(opts = {}, l = lang(), calendar = LANGS[l].calendar) {
  return new Intl.DateTimeFormat(`${LANGS[l].locale}-u-ca-${calendar}-nu-${LANGS[l].nu}`, opts);
}
/** signed comparison: «▲ ۱۲٪» */
export const delta = (n, dec = 0, l = lang()) => (n >= 0 ? "▲ " : "▼ ") + num(Math.abs(n), dec, l) + (l === "en" ? "%" : "٪");

/** fill [data-i18n="key"] text and [data-i18n-ph="key"] placeholders / [data-i18n-title] titles */
export function applyI18n(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  root.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute("aria-label", el.title); });
  root.querySelectorAll("[data-num]").forEach((el) => (el.textContent = num(+el.dataset.num, +el.dataset.dec || 0)));
  root.querySelectorAll(".latin:not([lang])").forEach((el) => (el.lang = "en")); // Latin codes and names are read in English
}
/** switch the whole page language */
export function setLang(l) {
  if (!LANGS[l]) return;
  const h = html(), c = LANGS[l];
  h.lang = l; h.dir = c.dir; h.dataset.lang = l;
  if (!h.dataset.font) h.style.setProperty("--font", c.font); // <html data-font="own"> keeps the project's font
  try { localStorage.rkLang = l; } catch { /* private mode */ }
  applyI18n();
  document.dispatchEvent(new CustomEvent("rk:lang", { detail: { lang: l, ...c } }));
}
/** restore the saved language (call once on load) */
export function initLang(fallback = html().lang || "fa") {
  let l = fallback; try { l = localStorage.rkLang || fallback; } catch { /* */ }
  setLang(LANGS[l] ? l : "fa");
}
