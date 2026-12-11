// Rasa Kit · dash.js — dashboard building blocks for fa / ar / en. MIT.
// Load kit/dash.css after kit/layout.css.
// Every string goes through i18n.js, every number through num(), every colour through tokens.css, every chart through charts.js.
//
//   const d = dashboard({ seed: "sales", period: "30d", palette: "rasa" });   // toolbar, period, range, compare, skeletons
//   const trend = plot(el, () => ({}), (p) => d.drill({...}));               // ECharts via charts.chart(), click → drill
//   d.add((c) => { kpi(kEl, {...c.pair("rev", 4e8), money: true, label: t("x")}); trend.set((tk) => trendOpt(tk, c, {...})); });
//
// ── Controller ──────────────────────────────────────────────────────────────────────────────────
// dashboard({root, seed, period:"today|7d|30d|year", palette, compare}) → d
//   d.add(fn(ctx, first))   register a renderer; every period / range / compare / language change re-runs it
//   d.render() · d.setPeriod(p) · d.every(ms, fn) (skips hidden tabs) · d.drill(opts) · d.cell(el, {chart, csv, name})
//   ctx: {period, compare, n, labels, dates, ends:[start,end], span, cmp, full(i), series(key, perDay, o), pair(key, perDay, o),
//         ratio(key, base, spread), gen(key), rows(key, n, fn)}
// ── Widgets (all re-callable: call again with new data and they animate) ─────────────────────────
// kpi(el, {label, value, prev, dec, unit, money, spark, ends, cmp, invert, icon})   symmetric, count-up, labelled sparkline
// ranked(el, items[{name, value, sub, tag}], {fmt, onPick})   ranked list with bars, the leader is bigger
// healthRing(el, {value, max, label, unit, parts[{label, value, fmt}]})   ring + 2-column parts
// alarms(el, items[{sev:"bad|warn|ok", title, sub, value, weight}], {onPick})   ranked by weight, healthy ones collapse
// feed(el, events[{at, icon, title, sub, value}], {max}) · feedPush(el, ev)   grouped by day, time since
// goal(el, {value, target, label, fmt, pace})   progress to target with an expected-pace marker
// ticker(el) → {push(html)}   one live line that slides
// drill({title, chip, cols[{key, label, type}], rows})   side drawer with a filtered table (<rasa-table> when loaded)
// exportPNG(chartEntry, name) · exportCSV(name, cols, rows) · moneyParts(toman) · moneyText(toman) · short(n) · ago(date)
// Option builders for plot(): trendOpt, barsH, funnelOpt, sankeyOpt, heatOpt, roseOpt, donutOpt, waterfallOpt
// provinceMap(el, {values, onPick, onHover}) → Promise<{setValues, pulse, focus}>   3D map (kit/three/iran-map.js), flat SVG fallback
// rng(seed) · gen(seed) · hash(s): deterministic data (same seed → same numbers)
import { t, register, num, lang, conf, dateFmt, LANGS } from "./i18n.js";
import { chart, tokens, alpha } from "./charts.js";
import { countUp, pop, reduced } from "./motion.js";
import { sheet, popover, icon } from "./layout.js";
import "./calendar.js";

const html = document.documentElement;
/** true when the page language is right-to-left */
export const rtl = () => conf().dir === "rtl";
/** escape text for safe use inside HTML */
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const THUMB = new URLSearchParams(location.search).has("thumb");
if (THUMB) html.classList.add("rk-thumb");

/* ------------------------------------------------------------------ icons the shell set lacks */
const IC = {
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  csv: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
  cmp: '<path d="M3 17l6-6 4 4 8-8"/><path d="M3 21h18" stroke-dasharray="2 3"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 002 1.6h8.6a2 2 0 002-1.6L22 7H6"/>',
  funnel: '<path d="M3 4h18l-7 9v6l-4 2v-8z"/>', chair: '<path d="M6 10V5a2 2 0 012-2h8a2 2 0 012 2v5M4 10h16v5H4zM6 15v6M18 15v6"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>', box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
};
/** a dashboard icon as inline SVG (decorative, aria-hidden) */
export const ic = (n) => IC[n] ? `<svg class="rk-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>` : icon(n);

/* ------------------------------------------------------------------ strings */
register({
  fa: {
    "d.p.today": "امروز", "d.p.7d": "۷ روز", "d.p.30d": "۳۰ روز", "d.p.year": "سال", "d.p.custom": "بازه",
    "d.cmp.today": "در برابر دیروز", "d.cmp.7d": "در برابر ۷ روز قبل", "d.cmp.30d": "در برابر ۳۰ روز قبل", "d.cmp.year": "در برابر ۱۲ ماه قبل", "d.cmp.custom": "در برابر بازه قبل",
    "d.span.today": "امروز، ساعت به ساعت", "d.span.7d": "۷ روز اخیر", "d.span.30d": "۳۰ روز اخیر", "d.span.year": "۱۲ ماه اخیر", "d.span.custom": "{from} تا {to}",
    "d.compare": "مقایسه", "d.range": "بازه دلخواه", "d.full": "تمام‌صفحه", "d.png": "تصویر", "d.csv": "خروجی CSV", "d.periodPick": "دوره",
    "d.rows": "{n} ردیف", "d.live": "زنده", "d.now": "همین حالا", "d.healthy": "{n} مورد سالم", "d.target": "هدف", "d.prev": "دوره قبل", "d.this": "این دوره",
    "d.yesterday": "دیروز", "d.todayW": "امروز", "d.pace": "مسیر", "d.of": "{a} از {b}", "d.search": "جست‌وجو در ردیف‌ها", "d.empty": "ردیفی نیست",
    "d.mapAttr": "© OpenStreetMap · ODbL · geoBoundaries", "d.map2d": "نقشه ساده", "d.hour": "ساعت {h}", "d.other": "سایر",
    "d.g.dash": "داشبوردها", "d.g.kit": "کیت", "d.nav.gallery": "همه داشبوردها", "d.nav.analytics": "تحلیل وب", "d.nav.sales": "فروش", "d.nav.crm": "مشتریان",
    "d.nav.finance": "مالی", "d.nav.salon": "سالن", "d.nav.observatory": "رصدخانه", "d.nav.kit": "صفحه اصلی کیت",
    "d.nav.shop": "فروشگاه", "d.nav.clinic": "مطب", "d.nav.realestate": "املاک", "d.nav.school": "آموزش", "d.nav.agentos": "ایجنت‌ها", "d.nav.automation": "خودکارسازی",
    "d.nav.car": "خودرو", "d.nav.market": "بازار", "d.nav.student": "دانش‌آموز", "d.nav.map": "نقشه", "d.nav.scraper": "اسکرپ", "d.nav.verticals": "صنف‌ها", "d.nav.process": "فرایندها",
    "d.nav.storefront": "ویترین", "d.nav.tickets": "بلیط", "d.nav.cafe": "کافه", "d.nav.gym": "باشگاه", "d.nav.art": "گالری", "d.nav.sport": "مسابقات", "d.nav.news": "خبرگزاری", "d.nav.farm": "گلخانه",
    "d.st.ok": "سالم", "d.st.warn": "پیگیری", "d.st.bad": "هشدار", "d.st.info": "در جریان",
  },
  ar: {
    "d.p.today": "اليوم", "d.p.7d": "٧ أيام", "d.p.30d": "٣٠ يومًا", "d.p.year": "سنة", "d.p.custom": "فترة",
    "d.cmp.today": "مقابل أمس", "d.cmp.7d": "مقابل الأيام السبعة السابقة", "d.cmp.30d": "مقابل الثلاثين يومًا السابقة", "d.cmp.year": "مقابل الأشهر الاثني عشر السابقة", "d.cmp.custom": "مقابل الفترة السابقة",
    "d.span.today": "اليوم، ساعة بساعة", "d.span.7d": "آخر ٧ أيام", "d.span.30d": "آخر ٣٠ يومًا", "d.span.year": "آخر ١٢ شهرًا", "d.span.custom": "{from} إلى {to}",
    "d.compare": "مقارنة", "d.range": "فترة مخصصة", "d.full": "ملء الشاشة", "d.png": "صورة", "d.csv": "تصدير CSV", "d.periodPick": "الفترة",
    "d.rows": "{n} صف", "d.live": "مباشر", "d.now": "الآن", "d.healthy": "{n} سليمة", "d.target": "الهدف", "d.prev": "الفترة السابقة", "d.this": "هذه الفترة",
    "d.yesterday": "أمس", "d.todayW": "اليوم", "d.pace": "الوتيرة", "d.of": "{a} من {b}", "d.search": "بحث في الصفوف", "d.empty": "لا توجد صفوف",
    "d.mapAttr": "© OpenStreetMap · ODbL · geoBoundaries", "d.map2d": "خريطة مبسطة", "d.hour": "الساعة {h}", "d.other": "أخرى",
    "d.g.dash": "لوحات القيادة", "d.g.kit": "الطقم", "d.nav.gallery": "كل اللوحات", "d.nav.analytics": "تحليلات الويب", "d.nav.sales": "المبيعات", "d.nav.crm": "العملاء",
    "d.nav.finance": "المالية", "d.nav.salon": "الصالون", "d.nav.observatory": "المرصد", "d.nav.kit": "الصفحة الرئيسية",
    "d.nav.shop": "المتجر", "d.nav.clinic": "العيادة", "d.nav.realestate": "العقارات", "d.nav.school": "التعليم", "d.nav.agentos": "الإيجنت", "d.nav.automation": "الأتمتة",
    "d.nav.car": "السيارات", "d.nav.market": "السوق", "d.nav.student": "الطالب", "d.nav.map": "الخريطة", "d.nav.scraper": "الاستخراج", "d.nav.verticals": "القطاعات", "d.nav.process": "العمليات",
    "d.nav.storefront": "الواجهة", "d.nav.tickets": "التذاكر", "d.nav.cafe": "المقهى", "d.nav.gym": "النادي", "d.nav.art": "المعرض", "d.nav.sport": "المسابقات", "d.nav.news": "الأخبار", "d.nav.farm": "الدفيئة",
    "d.st.ok": "سليم", "d.st.warn": "متابعة", "d.st.bad": "تنبيه", "d.st.info": "قيد التنفيذ",
  },
  en: {
    "d.p.today": "Today", "d.p.7d": "7 days", "d.p.30d": "30 days", "d.p.year": "Year", "d.p.custom": "Range",
    "d.cmp.today": "vs yesterday", "d.cmp.7d": "vs previous 7 days", "d.cmp.30d": "vs previous 30 days", "d.cmp.year": "vs previous 12 months", "d.cmp.custom": "vs previous range",
    "d.span.today": "Today, hour by hour", "d.span.7d": "Last 7 days", "d.span.30d": "Last 30 days", "d.span.year": "Last 12 months", "d.span.custom": "{from} to {to}",
    "d.compare": "Compare", "d.range": "Custom range", "d.full": "Full screen", "d.png": "Image", "d.csv": "Export CSV", "d.periodPick": "Period",
    "d.rows": "{n} rows", "d.live": "Live", "d.now": "just now", "d.healthy": "{n} healthy", "d.target": "Target", "d.prev": "Previous period", "d.this": "This period",
    "d.yesterday": "Yesterday", "d.todayW": "Today", "d.pace": "Pace", "d.of": "{a} of {b}", "d.search": "Search rows", "d.empty": "No rows",
    "d.mapAttr": "© OpenStreetMap · ODbL · geoBoundaries", "d.map2d": "Flat map", "d.hour": "{h}:00", "d.other": "Other",
    "d.g.dash": "Dashboards", "d.g.kit": "Kit", "d.nav.gallery": "All dashboards", "d.nav.analytics": "Web analytics", "d.nav.sales": "Sales", "d.nav.crm": "Customers",
    "d.nav.finance": "Finance", "d.nav.salon": "Salon", "d.nav.observatory": "Observatory", "d.nav.kit": "Kit home",
    "d.nav.shop": "Shop", "d.nav.clinic": "Clinic", "d.nav.realestate": "Real estate", "d.nav.school": "School", "d.nav.agentos": "Agents", "d.nav.automation": "Automation",
    "d.nav.car": "Cars", "d.nav.market": "Market", "d.nav.student": "Student", "d.nav.map": "Map", "d.nav.scraper": "Scraper", "d.nav.verticals": "Verticals", "d.nav.process": "Processes",
    "d.nav.storefront": "Storefront", "d.nav.tickets": "Tickets", "d.nav.cafe": "Cafe", "d.nav.gym": "Gym", "d.nav.art": "Gallery", "d.nav.sport": "Sports", "d.nav.news": "News", "d.nav.farm": "Greenhouse",
    "d.st.ok": "Healthy", "d.st.warn": "Follow up", "d.st.bad": "Alert", "d.st.info": "In progress",
  },
});

/** shell navigation for the dashboards folder */
export const DASH_NAV = [
  { group: "d.g.dash", items: [
    { id: "gallery", key: "d.nav.gallery", ic: "grid", href: "index.html" },
    { id: "analytics", key: "d.nav.analytics", ic: "chart", href: "analytics.html" },
    { id: "sales", key: "d.nav.sales", ic: "tag", href: "sales.html" },
    { id: "crm", key: "d.nav.crm", ic: "users", href: "crm.html" },
    { id: "finance", key: "d.nav.finance", ic: "wallet", href: "finance.html" },
    { id: "salon", key: "d.nav.salon", ic: "scissors", href: "salon.html" },
    { id: "shop", key: "d.nav.shop", ic: "gift", href: "shop.html" },
    { id: "storefront", key: "d.nav.storefront", ic: "eye", href: "storefront.html" },
    { id: "tickets", key: "d.nav.tickets", ic: "tag", href: "tickets.html" },
    { id: "cafe", key: "d.nav.cafe", ic: "grid", href: "cafe.html" },
    { id: "gym", key: "d.nav.gym", ic: "target", href: "gym.html" },
    { id: "art", key: "d.nav.art", ic: "palette", href: "art.html" },
    { id: "sport", key: "d.nav.sport", ic: "target", href: "sport.html" },
    { id: "news", key: "d.nav.news", ic: "book", href: "news.html" },
    { id: "farm", key: "d.nav.farm", ic: "home", href: "farm.html" },
    { id: "clinic", key: "d.nav.clinic", ic: "plus", href: "clinic.html" },
    { id: "realestate", key: "d.nav.realestate", ic: "home", href: "realestate.html" },
    { id: "school", key: "d.nav.school", ic: "book", href: "school.html" },
    { id: "agentos", key: "d.nav.agentos", ic: "sparkle", href: "agentos.html" },
    { id: "automation", key: "d.nav.automation", ic: "zap", href: "automation.html" },
    { id: "car", key: "d.nav.car", ic: "target", href: "auto.html" },
    { id: "market", key: "d.nav.market", ic: "globe", href: "market.html" },
    { id: "student", key: "d.nav.student", ic: "book", href: "student.html" },
    { id: "map", key: "d.nav.map", ic: "globe", href: "map.html" },
    { id: "scraper", key: "d.nav.scraper", ic: "download", href: "scraper.html" },
    { id: "verticals", key: "d.nav.verticals", ic: "layers", href: "verticals.html" },
    { id: "process", key: "d.nav.process", ic: "flow", href: "process.html" },
    { id: "observatory", key: "d.nav.observatory", ic: "globe", href: "observatory.html" }] },
  { group: "d.g.kit", items: [{ id: "kit", key: "d.nav.kit", ic: "home", href: "../index.html" }] },
];
export const DASH_TABS = ["analytics", "sales", "search", "observatory", "more"];

/* ------------------------------------------------------------------ deterministic data */
/** FNV-1a string hash */
export function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
/** mulberry32: same seed → same sequence */
export function rng(seed) {
  let a = typeof seed === "number" ? seed : hash(seed);
  return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** helpers over one seeded stream */
export function gen(seed) {
  const r = rng(seed);
  const g = {
    r, float: (a = 0, b = 1) => a + r() * (b - a), int: (a, b) => Math.floor(a + r() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(r() * arr.length)], chance: (p) => r() < p,
    /** weighted pick: items [{w, ...}] */
    weighted: (items) => { const tot = items.reduce((s, x) => s + x.w, 0); let v = r() * tot; for (const x of items) if ((v -= x.w) <= 0) return x; return items.at(-1); },
    /** public code like «K7Q-M4X» (Latin, monospace) */
    code: () => Array.from({ length: 6 }, (_, i) => (i === 3 ? "-" : "") + CODE[Math.floor(r() * CODE.length)]).join(""),
    shuffle: (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };
  return g;
}

/* fictional people and places, in the three languages */
const PEOPLE = [["نگار احمدی", "Negar Ahmadi"], ["آرش کیانی", "Arash Kiani"], ["سارا موسوی", "Sara Mousavi"], ["مهسا رحیمی", "Mahsa Rahimi"], ["کیان فرهادی", "Kian Farhadi"],
  ["الهام نوری", "Elham Nouri"], ["پریسا شریفی", "Parisa Sharifi"], ["رها صالحی", "Raha Salehi"], ["امید کاظمی", "Omid Kazemi"], ["بهار یزدانی", "Bahar Yazdani"],
  ["سپیده جعفری", "Sepideh Jafari"], ["یلدا حسینی", "Yalda Hosseini"], ["بردیا امینی", "Bardia Amini"], ["هستی مرادی", "Hasti Moradi"], ["نیما رضایی", "Nima Rezaei"],
  ["ترانه باقری", "Taraneh Bagheri"], ["سینا قاسمی", "Sina Ghasemi"], ["مریم توکلی", "Maryam Tavakoli"], ["دانیال اکبری", "Danial Akbari"], ["آیدا کریمی", "Aida Karimi"]];
const CITIES = [["تهران", "Tehran", "طهران"], ["مشهد", "Mashhad", "مشهد"], ["اصفهان", "Isfahan", "أصفهان"], ["شیراز", "Shiraz", "شيراز"], ["تبریز", "Tabriz", "تبريز"],
  ["کرج", "Karaj", "كرج"], ["اهواز", "Ahvaz", "الأهواز"], ["رشت", "Rasht", "رشت"], ["یزد", "Yazd", "يزد"], ["کرمان", "Kerman", "كرمان"], ["قم", "Qom", "قم"], ["ساری", "Sari", "ساري"]];
/** a person's name in the page language */
export const person = (i) => { const p = PEOPLE[((i % PEOPLE.length) + PEOPLE.length) % PEOPLE.length]; return lang() === "en" ? p[1] : p[0]; };
/** demo city name in the page language */
export const city = (i) => { const c = CITIES[((i % CITIES.length) + CITIES.length) % CITIES.length]; return lang() === "en" ? c[1] : lang() === "ar" ? c[2] : c[0]; };
export const PEOPLE_N = PEOPLE.length, CITIES_N = CITIES.length;
/** pick the page language from a [fa, ar, en] triple (for data names) */
export const L = (a) => (Array.isArray(a) ? a[lang() === "en" ? 2 : lang() === "ar" ? 1 : 0] : a);

/** province weights (urban demand, roughly by population) */
export const PROV_W = { Tehran: 100, "Razavi Khorasan": 64, Isfahan: 58, Fars: 52, "East Azerbaijan": 44, Khuzestan: 40, Alborz: 42, Mazandaran: 36, Gilan: 31, Kerman: 27,
  "West Azerbaijan": 26, Hamadan: 18, Kermanshah: 19, Qom: 20, Yazd: 22, Hormozgan: 24, Golestan: 17, Markazi: 15, Qazvin: 16, Lorestan: 13, Ardabil: 12, Zanjan: 11,
  Kurdistan: 13, Semnan: 10, Bushehr: 14, "Sistan and Baluchestan": 12, "South Khorasan": 8, "North Khorasan": 8, Ilam: 6, "Kohgiluyeh and Boyer-Ahmad": 7, "Chaharmahal and Bakhtiari": 8 };
/** Arabic province names (same as kit/three/iran-map.js NAMES_AR, copied so lists work before Three.js loads) */
const PROV_AR = { "Tehran": "طهران", "Razavi Khorasan": "خراسان رضوي", "Isfahan": "أصفهان", "Fars": "فارس", "Khuzestan": "خوزستان", "East Azerbaijan": "أذربيجان الشرقية",
  "West Azerbaijan": "أذربيجان الغربية", "Mazandaran": "مازندران", "Kerman": "كرمان", "Sistan and Baluchestan": "سيستان وبلوشستان", "Alborz": "البرز", "Gilan": "جيلان",
  "Kermanshah": "كرمانشاه", "Golestan": "كلستان", "Lorestan": "لرستان", "Hamadan": "همدان", "Hormozgan": "هرمزكان", "Kurdistan": "كردستان", "Markazi": "المركزية",
  "Ardabil": "أردبيل", "Qazvin": "قزوين", "Qom": "قم", "Yazd": "يزد", "Zanjan": "زنجان", "Bushehr": "بوشهر", "Chaharmahal and Bakhtiari": "جهارمحال وبختياري",
  "North Khorasan": "خراسان الشمالية", "South Khorasan": "خراسان الجنوبية", "Kohgiluyeh and Boyer-Ahmad": "كهكيلويه وبوير أحمد", "Semnan": "سمنان", "Ilam": "إيلام" };
let provData = null, provFa = {};
/** province shapes [{k, fa, polys}] from data/iran-provinces.json (cached) */
export const provinces = () => (provData ||= fetch(new URL("../data/iran-provinces.json", import.meta.url)).then((r) => r.json()).then((d) => { d.forEach((p) => (provFa[p.k] = p.fa)); return d; }));
/** province name in the page language (call after provinces() resolved for Persian names) */
export const provName = (k) => (lang() === "en" ? k : lang() === "ar" ? PROV_AR[k] || k : provFa[k] || k);

/* ------------------------------------------------------------------ numbers */
const cmpCache = new Map();
/** compact number: ۱۲ هزار / 12K */
export function short(n) {
  const l = lang();
  if (Math.abs(n) < 1000) return num(Math.round(n), 0, l);
  if (!cmpCache.has(l)) cmpCache.set(l, new Intl.NumberFormat(`${LANGS[l].locale}-u-nu-${LANGS[l].nu}`, { notation: "compact", maximumFractionDigits: 1 }));
  return cmpCache.get(l).format(n);
}
const MONEY = {
  fa: [[1e12, "هزار میلیارد"], [1e9, "میلیارد"], [1e6, "میلیون"], [1e3, "هزار"]],
  ar: [[1e12, "ألف مليار"], [1e9, "مليار"], [1e6, "مليون"], [1e3, "ألف"]],
  en: [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]],
};
const CUR = { fa: "تومان", ar: "تومان", en: "toman" };
/** toman auto-scaled: {n, dec, unit} → the unit stays small and muted */
export function moneyParts(toman) {
  const l = lang();
  const a = Math.abs(toman);
  for (const [v, u] of MONEY[l]) if (a >= v) { const n = toman / v; const dec = Math.abs(n) < 100 ? 1 : 0; return { n, dec, unit: `${u} ${CUR[l]}` }; }
  return { n: toman, dec: 0, unit: CUR[l] };
}
/** toman amount as short text with its unit, in the page language */
export const moneyText = (toman) => { const m = moneyParts(toman); return `${num(m.n, m.dec)} ${m.unit}`; };
/** percent in the page digits and sign */
export const pctText = (v, dec = 1) => num(v, dec) + (lang() === "en" ? "%" : "٪");
/** «▲ ۱۲٫۴٪» */
export const deltaText = (ch) => (ch >= 0 ? "▲ " : "▼ ") + pctText(Math.abs(ch), Math.abs(ch) < 10 ? 1 : 0);
const rtfCache = new Map();
/** time since: «۵ دقیقه پیش» */
export function ago(date) {
  const s = (Date.now() - +date) / 1000, l = lang();
  if (s < 45) return t("d.now");
  if (!rtfCache.has(l)) rtfCache.set(l, new Intl.RelativeTimeFormat(`${LANGS[l].locale}-u-nu-${LANGS[l].nu}`, { numeric: "auto" }));
  const f = rtfCache.get(l);
  if (s < 3600) return f.format(-Math.round(s / 60), "minute");
  if (s < 86400) return f.format(-Math.round(s / 3600), "hour");
  return f.format(-Math.round(s / 86400), "day");
}

/* ------------------------------------------------------------------ periods and buckets */
export const PERIODS = ["today", "7d", "30d", "year"];
const DAY = 864e5;
const sod = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const HOURS = Array.from({ length: 24 }, (_, h) => (h < 8 ? 0.05 + (h < 1 ? 0.08 : 0) : 0.35 + 1.25 * Math.exp(-((h - 11) ** 2) / 5) + 1.6 * Math.exp(-((h - 19) ** 2) / 7)));
const HSUM = HOURS.reduce((a, b) => a + b, 0);
const WEEK = [1.0, 1.02, 1.0, 0.98, 1.08, 0.72, 1.12]; // Sun … Sat: Saturday busy, Friday quiet
const SEASON = (d) => 1 + 0.1 * Math.cos(((d.getMonth() - 11) / 12) * 2 * Math.PI) + (d.getMonth() === 2 ? 0.16 : d.getMonth() === 1 ? 0.08 : 0);

/** the buckets of a period: {n, unit, dates, labels, ends, full(i)} */
export function buckets(period, range) {
  const today = sod(new Date());
  const D = (o) => dateFmt(o);
  if (period === "today") {
    const dates = Array.from({ length: 24 }, (_, h) => new Date(+today + h * 36e5));
    return { n: 24, unit: "hour", dates, labels: dates.map((_, h) => num(h)), ends: [t("d.hour", { h: num(0) }), t("d.hour", { h: num(23) })], full: (i) => t("d.hour", { h: num(i) }) };
  }
  if (period === "year") {
    const dates = Array.from({ length: 12 }, (_, i) => new Date(today.getFullYear(), today.getMonth() - 11 + i, 15));
    const my = D({ month: "short", year: "numeric" });
    return { n: 12, unit: "month", dates, labels: dates.map((d) => D({ month: "short" }).format(d)), ends: [my.format(dates[0]), my.format(dates[11])], full: (i) => D({ month: "long", year: "numeric" }).format(dates[i]) };
  }
  let start, n;
  if (period === "custom" && range?.start && range?.end) { start = sod(range.start); n = Math.min(366, Math.round((sod(range.end) - start) / DAY) + 1); }
  else { n = period === "7d" ? 7 : 30; start = new Date(+today - (n - 1) * DAY); }
  const dates = Array.from({ length: n }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  const lab = n <= 7 ? D({ weekday: "short" }) : D({ day: "numeric", month: "short" });
  const end = D({ day: "numeric", month: "short" });
  return { n, unit: "day", dates, labels: dates.map((d) => lab.format(d)), ends: [end.format(dates[0]), end.format(dates[n - 1])], full: (i) => D({ weekday: "long", day: "numeric", month: "long" }).format(dates[i]) };
}

function makeCtx(seed, st) {
  const b = buckets(st.period, st.range);
  const rk = st.period === "custom" && st.range?.start ? `${+sod(st.range.start)}-${b.n}` : st.period;
  const scale = (d, i) => (b.unit === "hour" ? (HOURS[i] / HSUM) : b.unit === "month" ? 30.4 * SEASON(d) : WEEK[d.getDay()]);
  const growth = (key) => -0.07 + rng(`${seed}|${key}|g`)() * 0.31; // most metrics grow, some shrink
  const c = {
    ...b, period: st.period, compare: st.compare, range: st.range,
    span: st.period === "custom" ? t("d.span.custom", { from: b.ends[0], to: b.ends[1] }) : t("d.span." + st.period),
    cmp: t("d.cmp." + st.period),
    /** a seeded stream for this period */
    gen: (key) => gen(`${seed}|${key}|${rk}`),
    /** per-bucket values from a per-day base: shape (hour / weekday / season) + trend + noise */
    series(key, perDay, { noise = 0.14, trend = b.unit === "month" ? 0.18 : 0.04, shape = true, prev = false, dec = 0 } = {}) {
      const r = rng(`${seed}|${key}|${rk}|${prev ? "p" : "c"}`), base = prev ? perDay / (1 + growth(key)) : perDay;
      const p = 10 ** dec;
      return b.dates.map((d, i) => {
        const s = shape ? scale(d, i) : b.unit === "hour" ? 1 / 24 : b.unit === "month" ? 30.4 : 1;
        const v = base * s * (1 + trend * (i / Math.max(1, b.n - 1) - 0.5)) * (1 + noise * (r() - 0.5) * 2);
        return Math.max(0, Math.round(v * p) / p);
      });
    },
    /** {value, prev, spark, ends} for a summed KPI */
    pair(key, perDay, o = {}) {
      const s = c.series(key, perDay, o), p = c.series(key, perDay, { ...o, prev: true });
      return { value: s.reduce((a, v) => a + v, 0), prev: p.reduce((a, v) => a + v, 0), spark: s, prevSpark: p, ends: b.ends };
    },
    /** {value, prev, spark, ends} for a ratio KPI around `base` (a percent or an average) */
    ratio(key, base, spread = base * 0.08, { dec = 1 } = {}) {
      const r = rng(`${seed}|${key}|${rk}|r`), p = 10 ** dec;
      const spark = b.dates.map((_, i) => Math.round((base + spread * (Math.sin(i / 2.3 + r() * 2) * 0.6 + (r() - 0.5))) * p) / p);
      const value = Math.round((spark.reduce((a, v) => a + v, 0) / spark.length) * p) / p;
      return { value, prev: Math.round((value - spread * (r() * 1.4 - 0.45)) * p) / p, spark, ends: b.ends };
    },
    /** n generated rows: fn(g, i, ctx) → row object */
    rows(key, n, fn) { const g = c.gen("rows|" + key); return Array.from({ length: n }, (_, i) => fn(g, i, c)); },
    /** a random moment inside bucket i (for generated rows) */
    at(g, i = g.int(0, b.n - 1)) {
      const d = b.dates[i], len = b.unit === "hour" ? 36e5 : b.unit === "month" ? 28 * DAY : DAY;
      const base = b.unit === "month" ? new Date(d.getFullYear(), d.getMonth(), 1) : d;
      return new Date(Math.min(Date.now(), +base + (b.unit === "day" ? (9 + g.float(0, 12)) * 36e5 : g.float(0, len))));
    },
  };
  return c;
}

/* ------------------------------------------------------------------ the controller */
/**
 * dashboard({root, seed, period, palette, compare}) builds the toolbar inside [data-dash-tools], fills [data-span] / [data-cmp]
 * labels, removes skeletons after the first render, and re-renders on period / range / compare / language change.
 */
export function dashboard(o = {}) {
  const root = o.root || document.querySelector("[data-dash]") || document.body;
  const st = { period: o.period || "30d", range: null, compare: !!o.compare };
  const fns = [];
  const d = { st, root, seed: o.seed || "rasa", ctx: null };
  d.add = (fn) => { fns.push(fn); if (d.ctx) fn(d.ctx, true); return d; };
  d.render = (first = false) => {
    const c = (d.ctx = makeCtx(d.seed, st));
    root.querySelectorAll("[data-span]").forEach((e) => (e.textContent = c.span));
    root.querySelectorAll("[data-cmp]").forEach((e) => (e.textContent = c.cmp));
    root.querySelectorAll("[data-today]").forEach((e) => (e.textContent = dateFmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())));
    for (const fn of fns) { try { fn(c, first); } catch (err) { console.error(err); } }
    syncTools();
    root.dispatchEvent(new CustomEvent("rk:dash", { detail: { period: st.period } }));
  };
  d.setPeriod = (p, range) => { st.period = p; st.range = range || null; d.render(); };
  d.every = (ms, fn) => setInterval(() => { if (!document.hidden) fn(d.ctx); }, ms);
  d.drill = drill;
  d.cell = cellTools;

  // palette: the business keeps its own colours unless the visitor picks one in the customizer
  if (o.palette) {
    let mine = true;
    const set = () => { if (mine) html.dataset.palette = o.palette; };
    set();
    document.addEventListener("rk:pref", (e) => { if (e.detail?.key === "palette") mine = false; });
    document.addEventListener("rk:lang", set);
    d.palette = (p) => { o.palette = p; mine = true; set(); };
  }

  // toolbar
  const host = root.querySelector("[data-dash-tools]");
  let syncTools = () => {};
  if (host) {
    host.classList.add("rk-dash-tools");
    host.innerHTML = `<div class="rk-dash-seg" role="group">${PERIODS.map((p) => `<button type="button" data-p="${p}" data-i18n="d.p.${p}">${t("d.p." + p)}</button>`).join("")}</div>
      <div class="rk-pop-wrap"><button type="button" class="rk-icon-btn rk-dash-rangebtn" data-i18n-title="d.range" title="${t("d.range")}" aria-label="${t("d.range")}">${icon("calendar")}</button>
        <div class="rk-pop rk-dash-calpop"><rasa-calendar mode="range"></rasa-calendar></div></div>
      <label class="rk-dash-cmp" title="${t("d.compare")}">${ic("cmp")}<span data-i18n="d.compare">${t("d.compare")}</span><input type="checkbox"${st.compare ? " checked" : ""}><i></i></label>`;
    host.querySelector(".rk-dash-seg").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b && (b.dataset.p !== st.period)) d.setPeriod(b.dataset.p); });
    const btn = host.querySelector(".rk-dash-rangebtn"), pop1 = host.querySelector(".rk-dash-calpop");
    popover(btn, pop1);
    pop1.querySelector("rasa-calendar").addEventListener("change", (e) => {
      if (e.detail.start && e.detail.end) { pop1.removeAttribute("data-open"); btn.setAttribute("aria-expanded", "false"); d.setPeriod("custom", { start: e.detail.start, end: e.detail.end }); }
    });
    host.querySelector(".rk-dash-cmp input").addEventListener("change", (e) => { st.compare = e.target.checked; d.render(); });
    syncTools = () => {
      host.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === st.period)));
      btn.classList.toggle("on", st.period === "custom");
    };
  }
  root.querySelectorAll("[data-cell]").forEach((c) => c.classList.add("is-loading"));
  document.addEventListener("rk:lang", () => d.render());
  requestAnimationFrame(() => {
    d.render(true);
    setTimeout(() => root.querySelectorAll(".is-loading").forEach((c) => c.classList.remove("is-loading")), THUMB ? 0 : 420);
  });
  return d;
}

/* ------------------------------------------------------------------ charts */
/** ECharts on charts.chart(): `build(tokens)` → option; onClick(params) for drill. Returns the entry + set(build) (morphs) */
export function plot(el, build, onClick) {
  const e = chart(el, build);
  // series clicks drill directly; on line/area charts a click anywhere in the plot drills the nearest category
  const bind = () => {
    if (!onClick || !e.chart) return;
    const c = e.chart; let hit = 0;
    c.off("click"); c.on("click", (p) => { hit = Date.now(); onClick(p); });
    c.getZr().off("click"); c.getZr().on("click", (ev) => setTimeout(() => {
      if (Date.now() - hit < 120) return;
      const o = c.getOption(), x = o.xAxis?.[0];
      if (!x || x.type !== "category" || !/^(line|bar)$/.test(o.series?.[0]?.type) || !o.grid?.length || !c.containPixel({ gridIndex: 0 }, [ev.offsetX, ev.offsetY])) return;
      const i = c.convertFromPixel({ gridIndex: 0 }, [ev.offsetX, ev.offsetY])?.[0];
      if (i == null || i < 0 || i >= x.data.length) return;
      const s = o.series?.[0];
      onClick({ componentType: "series", seriesIndex: 0, dataIndex: Math.round(i), name: x.data[Math.round(i)], value: s?.data?.[Math.round(i)], data: s?.data?.[Math.round(i)] });
    }, 0));
    el.classList.add("rk-clickable");
  };
  bind();
  const redraw = e.redraw;
  e.redraw = () => { redraw(); bind(); };
  e.set = (b) => { e.build = b; if (!e.chart || e.chart.isDisposed()) return e.redraw(); e.chart.setOption(b(tokens()), { replaceMerge: ["series", "xAxis", "yAxis", "visualMap"] }); };
  return e;
}
const tip = (tk, extra = {}) => ({ backgroundColor: tk.card, borderColor: tk.line, textStyle: { color: tk.ink, fontFamily: tk.font, fontSize: 12 }, ...extra });
const grid = (o = {}) => ({ left: 6, right: 6, top: 30, bottom: 4, containLabel: true, ...o });
const legend = (tk) => ({ top: 0, [rtl() ? "right" : "left"]: 0, align: rtl() ? "right" : "left", icon: "roundRect", itemWidth: 12, itemHeight: 4, itemGap: 14, textStyle: { color: tk.mute, fontSize: 11, fontFamily: tk.font } });
const catAxis = (tk, data, o = {}) => ({ type: "category", inverse: rtl(), data, axisLine: { lineStyle: { color: tk.line } }, axisTick: { show: false }, axisLabel: { color: tk.mute, fontSize: 10, hideOverlap: true }, ...o });
const valAxis = (tk, fmt = short) => ({ type: "value", position: rtl() ? "right" : "left", splitLine: { lineStyle: { color: tk.line, type: "dashed" } }, axisLabel: { color: tk.mute, fontSize: 10, formatter: fmt } });
/** value formatter: money text or plain number */
export const fmtFor = (money) => (money ? moneyText : (v) => num(v));

/**
 * time trend: lines [{name, data, kind:"area|line|bar", color}] over ctx labels; prev (array) draws the previous period dashed
 * when ctx.compare is on. money:true formats tooltips in toman units.
 */
export function trendOpt(tk, c, { lines = [], prev, money = false, stack = false } = {}) {
  const cols = [tk.pri, tk.m2, tk.l1, tk.m1];
  const showPrev = c.compare && prev;
  const series = lines.map((s, i) => {
    const col = s.color || cols[i % cols.length];
    const kind = s.kind || (i === 0 ? "area" : "line");
    if (kind === "bar") return { name: s.name, type: "bar", data: s.data, stack: stack ? "s" : undefined, barMaxWidth: 22, itemStyle: { color: col, borderRadius: stack && i < lines.length - 1 ? 0 : [4, 4, 0, 0] }, emphasis: { focus: "series" } };
    return { name: s.name, type: "line", data: s.data, smooth: 0.35, symbol: "circle", symbolSize: 7, showSymbol: c.n <= 12, lineStyle: { width: 2, color: col }, itemStyle: { color: col, borderColor: tk.card, borderWidth: 2 },
      areaStyle: kind === "area" ? { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: alpha(col, 0.28) }, { offset: 1, color: alpha(col, 0) }]) } : undefined };
  });
  if (showPrev) series.push({ name: t("d.prev"), type: "line", data: prev, smooth: 0.35, symbol: "none", lineStyle: { width: 1.5, type: "dashed", color: tk.mute }, itemStyle: { color: tk.mute }, z: 1 });
  return {
    grid: grid({ top: series.length > 1 ? 34 : 16 }), legend: series.length > 1 ? legend(tk) : { show: false },
    tooltip: { trigger: "axis", ...tip(tk), valueFormatter: fmtFor(money), axisPointer: { type: lines[0]?.kind === "bar" ? "shadow" : "line", lineStyle: { color: tk.line } } },
    xAxis: catAxis(tk, c.labels, { boundaryGap: lines.some((s) => s.kind === "bar") }), yAxis: valAxis(tk, money ? (v) => short(v) : short), series,
  };
}
/** horizontal bars (ranked categories); items [{name, value}] */
export function barsH(tk, items, { money = false, color } = {}) {
  return {
    grid: rtl() ? { left: 64, right: 8, top: 6, bottom: 6, containLabel: true } : { left: 8, right: 64, top: 6, bottom: 6, containLabel: true },
    tooltip: { trigger: "item", ...tip(tk), valueFormatter: fmtFor(money) },
    xAxis: { type: "value", inverse: rtl(), show: false }, yAxis: { type: "category", inverse: true, position: rtl() ? "right" : "left", data: items.map((x) => x.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: tk.ink, fontSize: 12 } },
    series: [{ type: "bar", data: items.map((x) => x.value), barWidth: 12, showBackground: true, backgroundStyle: { color: tk.bg, borderRadius: 4 }, itemStyle: { color: color || tk.pri, borderRadius: 4 },
      label: { show: true, position: rtl() ? "left" : "right", color: tk.mute, fontSize: 11, formatter: (p) => (money ? moneyText(p.value) : short(p.value)) } }],
  };
}
/** funnel with step conversion in the label */
export function funnelOpt(tk, steps) {
  const cols = [tk.pri, tk.pri2, tk.l1, tk.m2, tk.l3, tk.m1];
  return {
    tooltip: { trigger: "item", ...tip(tk), formatter: (p) => `${esc(p.name)}<br><b>${num(p.value)}</b> · ${pctText((p.value / steps[0].value) * 100)}` },
    series: [{ type: "funnel", left: "6%", right: "6%", top: 6, bottom: 6, minSize: "22%", gap: 3, sort: "descending", funnelAlign: "center",
      label: { show: true, position: "inside", color: tk.onLive, fontFamily: tk.font, fontSize: 12, fontWeight: 700, formatter: (p) => `${p.name}  ${short(p.value)}` },
      itemStyle: { borderColor: tk.card, borderWidth: 0 }, emphasis: { label: { fontSize: 13 } },
      data: steps.map((s, i) => ({ ...s, itemStyle: { color: cols[i % cols.length] } })) }],
  };
}
/** sankey flow; links [{source, target, value}]. In RTL the flow runs right → left (links are mirrored, tooltips keep the real direction) */
export function sankeyOpt(tk, nodes, links) {
  const cols = [tk.pri, tk.m2, tk.l1, tk.m1, tk.l3, tk.pri2], R = rtl();
  const L2 = links.map((l) => (R ? { source: l.target, target: l.source, value: l.value, os: l.source, ot: l.target } : { ...l, os: l.source, ot: l.target }));
  // nodes without outgoing links sit on the far edge (justify): their labels go inside
  const out = new Set(L2.map((l) => l.source)), arrow = R ? " ← " : " → ";
  return {
    tooltip: { trigger: "item", ...tip(tk), formatter: (p) => p.dataType === "edge" ? `${esc(p.data.os)}${arrow}${esc(p.data.ot)}<br><b>${num(p.data.value)}</b>` : `${esc(p.name)}<br><b>${num(p.value)}</b>` },
    series: [{ type: "sankey", left: 8, right: 8, top: 8, bottom: 8, nodeWidth: 10, nodeGap: 12, nodeAlign: "justify", draggable: false, layoutIterations: 32, orient: "horizontal",
      data: nodes.map((n, i) => ({ name: n, itemStyle: { color: cols[i % cols.length], borderWidth: 0 }, label: { position: out.has(n) ? "right" : "left" } })),
      links: L2, emphasis: { focus: "adjacency" }, lineStyle: { color: "gradient", opacity: 0.28, curveness: 0.5 },
      label: { color: tk.ink, fontSize: 11, fontFamily: tk.font, fontWeight: 700, textBorderColor: tk.card, textBorderWidth: 3 } }],
  };
}
/** heat matrix: rows × cols, data [[col, row, value]]; label shows the value when cells are big enough */
export function heatOpt(tk, rows, cols, data, { fmt = (v) => num(v), labels = false, max } = {}) {
  return {
    grid: (() => { const w = Math.max(...rows.map((r) => String(r).length)) * 7 + 14; return rtl() ? { left: 6, right: w, top: 6, bottom: 24 } : { left: w, right: 6, top: 6, bottom: 24 }; })(),
    tooltip: { ...tip(tk), formatter: (p) => `${esc(rows[p.value[1]])} · ${esc(cols[p.value[0]])}<br><b>${fmt(p.value[2])}</b>` },
    xAxis: { type: "category", inverse: rtl(), data: cols, position: "bottom", axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: tk.mute, fontSize: 10, interval: 0, hideOverlap: true }, splitArea: { show: false } },
    yAxis: { type: "category", inverse: true, position: rtl() ? "right" : "left", data: rows, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: tk.mute, fontSize: 11 } },
    visualMap: { show: false, min: 0, max: max ?? Math.max(1, ...data.map((d) => d[2])), inRange: { color: [tk.bg, alpha(tk.pri, 0.45), tk.pri] } },
    series: [{ type: "heatmap", data, itemStyle: { borderColor: tk.card, borderWidth: 2, borderRadius: 3 },
      label: { show: labels, fontSize: 10, color: tk.ink, formatter: (p) => fmt(p.value[2]) }, emphasis: { itemStyle: { borderColor: tk.ink, borderWidth: 1.5 } } }],
  };
}
/** nightingale rose (shares as petals) */
export function roseOpt(tk, items, { money = false } = {}) {
  const cols = [tk.pri, tk.m2, tk.l1, tk.m1, tk.l3, tk.pri2, tk.l2];
  return {
    tooltip: { trigger: "item", ...tip(tk), formatter: (p) => `${esc(p.name)}<br><b>${money ? moneyText(p.value) : num(p.value)}</b> · ${pctText(p.percent, 0)}` },
    series: [{ type: "pie", roseType: "area", radius: ["14%", "62%"], center: ["50%", "52%"], padAngle: 2, itemStyle: { borderRadius: 4, borderColor: tk.card, borderWidth: 1 },
      label: { color: tk.mute, fontSize: 11, fontFamily: tk.font, overflow: "none", lineHeight: 14, formatter: (p) => `${p.name}\n${pctText(p.percent, 0)}` },
      labelLine: { length: 6, length2: 6, lineStyle: { color: tk.line } }, labelLayout: { hideOverlap: false },
      data: items.map((x, i) => ({ ...x, itemStyle: { color: cols[i % cols.length] } })) }],
  };
}
/** donut with the total in the hole */
export function donutOpt(tk, items, { center = "", sub = "" } = {}) {
  const cols = [tk.pri, tk.m2, tk.l1, tk.m1, tk.l3];
  return {
    tooltip: { trigger: "item", ...tip(tk), formatter: (p) => `${esc(p.name)}<br><b>${num(p.value)}</b> · ${pctText(p.percent, 0)}` },
    title: { text: center, subtext: sub, left: "center", top: "38%", textStyle: { color: tk.ink, fontSize: 24, fontWeight: 900, fontFamily: tk.font }, subtextStyle: { color: tk.mute, fontSize: 11, fontFamily: tk.font }, itemGap: 2 },
    series: [{ type: "pie", radius: ["62%", "84%"], center: ["50%", "50%"], padAngle: 2, itemStyle: { borderRadius: 3 }, label: { show: false },
      data: items.map((x, i) => ({ ...x, itemStyle: { color: cols[i % cols.length] } })) }],
  };
}
/** waterfall from steps [{name, value, total?:true}]: totals are full bars, steps float; losses are muted, never red */
export function waterfallOpt(tk, steps, { money = true } = {}) {
  let run = 0; const base = [], up = [], down = [], tot = [];
  for (const s of steps) {
    if (s.total) { run = s.value; base.push(0); tot.push(s.value); up.push("-"); down.push("-"); }
    else if (s.value >= 0) { base.push(run); up.push(s.value); down.push("-"); tot.push("-"); run += s.value; }
    else { run += s.value; base.push(run); down.push(-s.value); up.push("-"); tot.push("-"); }
  }
  const f = fmtFor(money);
  const lab = (pos) => ({ show: true, position: pos, color: tk.mute, fontSize: 10, formatter: (p) => (p.value === "-" ? "" : short(p.value)) });
  return {
    grid: grid({ top: 18, bottom: 40 }),
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, ...tip(tk), formatter: (ps) => { const i = ps[0].dataIndex; return `${esc(steps[i].name)}<br><b>${f(steps[i].value)}</b>`; } },
    xAxis: catAxis(tk, steps.map((s) => s.name), { axisLabel: { color: tk.mute, fontSize: 10, interval: 0, rotate: 0, width: 64, overflow: "break", lineHeight: 13 } }), yAxis: valAxis(tk),
    series: [
      { type: "bar", stack: "w", data: base, itemStyle: { color: "transparent" }, emphasis: { disabled: true }, tooltip: { show: false }, silent: true },
      { name: "+", type: "bar", stack: "w", data: up, barMaxWidth: 34, itemStyle: { color: tk.pri2, borderRadius: 3 }, label: lab("top") },
      { name: "−", type: "bar", stack: "w", data: down, barMaxWidth: 34, itemStyle: { color: alpha(tk.mute, 0.55), borderRadius: 3 }, label: lab("bottom") },
      { name: "=", type: "bar", stack: "w", data: tot, barMaxWidth: 34, itemStyle: { color: tk.pri, borderRadius: 3 }, label: lab("top") },
    ],
  };
}

/* ------------------------------------------------------------------ sparkline */
/** svg sparkline (newest value at the reading end: left in RTL) */
export function sparkSVG(vals, { w = 120, h = 34, mark = -1 } = {}) {
  const v = vals.filter((x) => x != null);
  if (v.length < 2) return "";
  const mn = Math.min(...v), mx = Math.max(...v), sx = w / (vals.length - 1), R = rtl();
  const pts = vals.map((x, i) => [R ? w - i * sx : i * sx, h - 3 - ((x - mn) / (mx - mn || 1)) * (h - 8)]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`; }
  const last = pts.at(-1), m = mark >= 0 ? pts[mark] : null;
  return `<svg class="rk-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <path class="a" d="${d} L${last[0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z"/><path class="l" d="${d}" vector-effect="non-scaling-stroke"/>
    ${m ? `<line class="m" x1="${m[0]}" x2="${m[0]}" y1="0" y2="${h}" vector-effect="non-scaling-stroke"/>` : ""}</svg>
    <i class="rk-spark-dot" style="inset-inline-end:0;top:${((last[1] / h) * 100).toFixed(1)}%"></i>`;
}

/* ------------------------------------------------------------------ KPI */
/** symmetric KPI: label · big number + small unit · «▲ ۱۲٪ در برابر …» · sparkline labelled at both ends */
export function kpi(el, o) {
  let val = o.value, unit = o.unit || "", dec = o.dec ?? 0;
  if (o.money) { const m = moneyParts(o.value); val = m.n; unit = m.unit; dec = m.dec; }
  if (!el._built) {
    el.classList.add("rk-card", "rk-dkpi");
    el.innerHTML = `<span class="lbl">${o.icon ? `<span class="ic">${ic(o.icon)}</span>` : ""}<span class="t"></span></span>
      <span class="val"><b class="num">${num(0, dec)}</b><small class="u"></small></span>
      <span class="cmp"></span><span class="sp"></span><span class="ends"><small></small><small></small></span>`;
    el._built = true;
  }
  el.querySelector(".lbl .t").textContent = o.label || "";
  el.querySelector(".u").textContent = unit;
  const b = el.querySelector(".val b");
  const same = el._unit === unit;
  if (el._v == null || !same) countUp(b, val, { dec, duration: el._v == null ? 1300 : 700 });
  else if (el._v !== val) { countUp(b, val, { from: el._v, dec, duration: 650 }); pop(b); }
  el._v = val; el._unit = unit;
  const ch = o.prev ? ((o.value - o.prev) / Math.abs(o.prev)) * 100 : 0, good = o.invert ? ch <= 0 : ch >= 0;
  el.querySelector(".cmp").innerHTML = o.prev == null ? "" : `${good ? "" : '<i class="rk-sdot bad"></i>'}<b>${deltaText(ch)}</b> <small>${esc(o.cmp || "")}</small>`;
  el.querySelector(".sp").innerHTML = o.spark ? sparkSVG(o.spark) : "";
  const ends = el.querySelectorAll(".ends small");
  ends[0].textContent = o.ends?.[0] || ""; ends[1].textContent = o.ends?.[1] || "";
  el.classList.toggle("no-spark", !o.spark);
}

/* ------------------------------------------------------------------ ranked list */
/** ranked list with proportional bars; the leader is bigger. items [{name, value, sub, tag, key}] */
export function ranked(el, items, { fmt = (v) => num(v), onPick, max } = {}) {
  el.classList.add("rk-rank");
  const top = max ?? Math.max(1, ...items.map((x) => x.value));
  if (el.children.length !== items.length || el._n !== items.length) {
    el.innerHTML = items.map((_, i) => `<li><button type="button" data-i="${i}"><span class="n num"></span><span class="nm"><b></b><small></small></span><span class="v num"></span><i class="bar"><i></i></i></button></li>`).join("");
    el._n = items.length;
    if (!el._wired) { el._wired = true; el.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b && el._pick) el._pick(el._items[+b.dataset.i], +b.dataset.i); }); }
  }
  el._items = items; el._pick = onPick;
  [...el.children].forEach((li, i) => {
    const x = items[i];
    li.classList.toggle("lead", i === 0);
    li.querySelector(".n").textContent = num(i + 1);
    li.querySelector(".nm b").textContent = x.name;
    li.querySelector(".nm small").innerHTML = x.sub ? esc(x.sub) : "";
    const v = li.querySelector(".v"), nv = fmt(x.value, x);
    if (v.textContent !== nv) { v.textContent = nv; pop(v); }
    requestAnimationFrame(() => (li.querySelector(".bar i").style.inlineSize = ((x.value / top) * 100).toFixed(1) + "%"));
  });
}

/* ------------------------------------------------------------------ health ring */
/** ring with a big centred number + parts in two columns (keep parts even for symmetry) */
export function healthRing(el, { value, max = 100, label = "", unit, parts = [], dec = 0 }) {
  const R = 52, C = 2 * Math.PI * R, p = Math.max(0, Math.min(1, value / max));
  if (!el._built) {
    el.classList.add("rk-health");
    el.innerHTML = `<div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="${R}"/><circle class="fg" cx="60" cy="60" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg>
      <span class="c"><b class="num">${num(0, dec)}</b><small></small></span></div><ul class="parts"></ul>`;
    el._built = true;
  }
  requestAnimationFrame(() => (el.querySelector(".fg").style.strokeDashoffset = String(C * (1 - p))));
  const b = el.querySelector(".c b");
  countUp(b, value, { from: el._v ?? 0, dec, duration: el._v == null ? 1200 : 600 }); if (el._v != null && el._v !== value) pop(b);
  el._v = value;
  el.querySelector(".c small").textContent = label + (unit ? " · " + unit : "");
  el.querySelector(".parts").innerHTML = parts.map((x) => `<li><span>${esc(x.label)}</span><b class="num">${x.fmt ? x.fmt(x.value) : num(x.value)}</b><i class="bar"><i style="inline-size:${Math.min(100, x.pct ?? 0).toFixed(0)}%"></i></i></li>`).join("");
}

/* ------------------------------------------------------------------ alarms */
/** alarms ranked by weight: the heaviest is biggest; healthy items collapse to one quiet line. sev = bad | warn | ok */
export function alarms(el, items, { onPick } = {}) {
  el.classList.add("rk-alarms");
  const live = items.filter((x) => x.sev !== "ok").sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
  const ok = items.filter((x) => x.sev === "ok");
  el._items = live; el._pick = onPick;
  el.innerHTML = `<ul>${live.map((x, i) => `<li class="${i === 0 ? "lead" : ""}"><button type="button" data-i="${i}"><i class="rk-sdot ${x.sev}" title="${esc(t("d.st." + x.sev))}"></i>
    <span class="tx"><b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</span><span class="v num">${esc(x.value ?? "")}</span></button></li>`).join("")}</ul>
    ${ok.length ? `<p class="ok"><i class="rk-sdot ok"></i>${esc(t("d.healthy", { n: num(ok.length) }))}<span>${ok.map((x) => esc(x.title)).join("، ")}</span></p>` : ""}`;
  if (!el._wired) { el._wired = true; el.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b && el._pick) el._pick(el._items[+b.dataset.i]); }); }
}

/* ------------------------------------------------------------------ activity feed */
const feeds = new Set();
function dayLabel(d) {
  const s = sod(new Date()), x = sod(d);
  if (+x === +s) return t("d.todayW");
  if (+x === +s - DAY) return t("d.yesterday");
  return dateFmt({ weekday: "long", day: "numeric", month: "long" }).format(d);
}
function drawFeed(el) {
  const evs = el._events.slice(0, el._max);
  const groups = [];
  for (const e of evs) { const k = dayLabel(e.at); (groups.at(-1)?.k === k ? groups.at(-1) : (groups[groups.length] = { k, items: [] })).items.push(e); }
  el.innerHTML = groups.map((g) => `<section><h4>${esc(g.k)}</h4><ul>${g.items.map((e) => `<li data-k="${+e.at}"><span class="ic">${ic(e.icon || "activity")}</span>
    <span class="tx"><b>${esc(e.title)}</b>${e.sub ? `<small>${esc(e.sub)}</small>` : ""}</span><span class="end">${e.value != null ? `<b class="num">${esc(e.value)}</b>` : ""}<time>${esc(ago(e.at))}</time></span></li>`).join("")}</ul></section>`).join("");
}
/** grouped-by-day feed; events [{at:Date, icon, title, sub, value}] newest first */
export function feed(el, events, { max = 8 } = {}) {
  el.classList.add("rk-feed");
  el._events = [...events].sort((a, b) => b.at - a.at); el._max = max;
  drawFeed(el); feeds.add(el);
}
/** push one live event on top (animated) */
export function feedPush(el, ev) {
  el._events = [ev, ...(el._events || [])].slice(0, 40);
  drawFeed(el);
  const li = el.querySelector("li");
  if (li && !reduced()) li.animate([{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" });
}
setInterval(() => feeds.forEach((el) => el.isConnected && el.querySelectorAll("li[data-k]").forEach((li) => (li.querySelector("time").textContent = ago(new Date(+li.dataset.k))))), 30000);

/* ------------------------------------------------------------------ goal */
/** progress to a target: big percent, a bar with the expected-pace marker, «x از y» */
export function goal(el, { value, target, label = "", fmt = (v) => num(v), pace }) {
  const p = target ? (value / target) * 100 : 0;
  if (!el._built) {
    el.classList.add("rk-goal");
    el.innerHTML = `<span class="lbl"></span><b class="pc num">${num(0)}</b><span class="bar"><i></i><em></em></span><span class="of"></span>`;
    el._built = true;
  }
  el.querySelector(".lbl").textContent = label;
  const b = el.querySelector(".pc");
  const show = (v) => (b.textContent = pctText(v, 0));
  if (reduced()) show(p); else { const from = el._p ?? 0, t0 = performance.now(); const step = (n) => { const k = Math.min(1, (n - t0) / 900); show(from + (p - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  el._p = p;
  requestAnimationFrame(() => (el.querySelector(".bar i").style.inlineSize = Math.min(100, p).toFixed(1) + "%"));
  const em = el.querySelector(".bar em");
  em.hidden = pace == null; if (pace != null) { em.style.insetInlineStart = (Math.min(1, pace) * 100).toFixed(1) + "%"; em.title = t("d.pace"); }
  el.querySelector(".of").textContent = t("d.of", { a: fmt(value), b: fmt(target) });
  el.classList.toggle("behind", pace != null && p / 100 < pace - 0.04);
}

/* ------------------------------------------------------------------ ticker */
/** one live line: push(html) slides the new line in */
/* ------------------------------------------------------------------ day rail
   A real timeline for one day: one row per person, an hour grid, status blocks and a live now line.
     dayRail(el, [{key, name, sub, avatar, blocks:[{start, len, label, sub, tone:"done|ns|ghost"}]}],
             {from:9, to:21, step:2, onPick(row, block)})
   start/len are minutes from `from`; every label and number still goes through i18n and num().
   A block that is too narrow for its label keeps the label as a tooltip only (data-w). */
export function dayRail(el, rows, o = {}) {
  const from = o.from ?? 9, to = o.to ?? 21, step = o.step ?? 2, span = (to - from) * 60;
  const pph = o.pph ?? 190;
  const pos = (m) => ((m / span) * 100).toFixed(3) + "%";
  const now = new Date(), nm = (now.getHours() - from) * 60 + now.getMinutes();
  const hm = (m) => dateFmt({ hour: "2-digit", minute: "2-digit" }).format(new Date(2026, 0, 1, from + Math.floor(m / 60), m % 60));
  const width = (len) => { const px = (len * pph) / 60; return px >= 140 ? "l" : px >= 76 ? "m" : px >= 46 ? "s" : "xs"; };
  el.classList.add("rk-dayrail");
  el.style.setProperty("--cols", to - from);
  el.style.setProperty("--w", (to - from) * pph + "px");
  const ticks = Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => `<span style="inset-inline-start:${pos(i * step * 60)}">${num(from + i * step)}</span>`).join("");
  el.innerHTML = `<div class="who-col"><div class="hd"></div>${rows.map((r) => `
      <div class="who"><span class="av">${esc(r.avatar ?? [...String(r.name)][0])}</span>
        <span class="nm"><b>${esc(r.name)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</span></div>`).join("")}
    </div><div class="rail" tabindex="0" aria-label="${esc(o.label ?? "")}"><div class="hd tk">${ticks}</div>${rows.map((r, ri) => `
      <div class="track">${(r.blocks || []).map((b, bi) => `<button type="button" class="bk${b.tone ? " " + b.tone : ""}" data-r="${ri}" data-b="${bi}" data-w="${width(b.len)}"
        style="inset-inline-start:${pos(b.start)};inline-size:calc(${pos(b.len)} - 3px)"
        title="${esc(b.label)} · ${hm(b.start)}${b.sub ? " · " + esc(b.sub) : ""}"><b>${esc(b.label)}</b>${b.sub ? `<small>${esc(b.sub)}</small>` : ""}</button>`).join("")}
      ${nm > 0 && nm < span ? `<i class="now" data-t="${hm(nm)}" style="inset-inline-start:${pos(nm)}"></i>` : ""}</div>`).join("")}
    </div>`;
  if (o.onPick) el.onclick = (e) => { const b = e.target.closest(".bk"); if (!b) return; const r = rows[+b.dataset.r]; o.onPick(r, r.blocks[+b.dataset.b]); };
  // start the rail at the live hour, not at 09:00
  const rail = el.querySelector(".rail");
  if (rail && nm > 60 && !o.noScroll) requestAnimationFrame(() => {
    const total = rail.scrollWidth, frac = nm / span;
    rail.scrollLeft = (rail.dir === "rtl" || getComputedStyle(rail).direction === "rtl" ? -1 : 1) * Math.max(0, total * frac - rail.clientWidth * 0.4);
  });
  return el;
}

/* ------------------------------------------------------------------ list rows
   listRows(el, [{title, sub, value, meta, avatar, icon, tone:"ok|warn|bad"}], {onPick(item, i)}) */
export function listRows(el, items, o = {}) {
  el.classList.add("rk-list");
  el.innerHTML = items.map((x, i) => `<li data-i="${i}" tabindex="0"${x.tone ? ` class="is-${x.tone}"` : ""}>
    <span class="av">${x.icon ? ic(x.icon) : esc(x.avatar ?? [...String(x.title)][0])}</span>
    <span class="tx"><b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</span>
    <span class="mt">${x.value != null ? `<b>${esc(String(x.value))}</b>` : ""}${x.meta ? `<small>${esc(x.meta)}</small>` : ""}</span></li>`).join("");
  if (o.onPick) el.onclick = (e) => { const li = e.target.closest("[data-i]"); if (li) o.onPick(items[+li.dataset.i], +li.dataset.i); };
  el.onkeydown = (e) => { if (e.key !== "Enter" && e.key !== " ") return; const li = e.target.closest("[data-i]"); if (!li) return; e.preventDefault(); o.onPick?.(items[+li.dataset.i], +li.dataset.i); };
  return el;
}

/* ------------------------------------------------------------------ dossier
   dossier(el, {name, sub, avatar, badge, fields:[{label, value, raw}], tags:[], actions:html}) */
export function dossier(el, { name, sub = "", avatar, badge, fields = [], tags = [], actions = "" }) {
  el.classList.add("rk-dossier");
  el.innerHTML = `<div class="hd"><span class="av">${esc(avatar ?? [...String(name)][0])}${badge ? `<i class="bg">${esc(badge)}</i>` : ""}</span>
      <span class="id"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${actions ? `<span class="acts">${actions}</span>` : ""}</div>
    ${fields.length ? `<div class="kv">${fields.map((f) => `<div><small>${esc(f.label)}</small><b>${f.raw ?? esc(String(f.value))}</b></div>`).join("")}</div>` : ""}
    ${tags.length ? `<div class="tags">${tags.map((x) => `<span class="rk-tag">${esc(x)}</span>`).join("")}</div>` : ""}`;
  return el;
}

export function ticker(el) {
  el.classList.add("rk-ticker");
  el.innerHTML = `<i class="rk-dot"></i><span class="lv" data-i18n="d.live">${t("d.live")}</span><span class="win"></span>`;
  const win = el.querySelector(".win");
  return {
    push(htmlStr) {
      const old = win.firstElementChild, line = document.createElement("span");
      line.className = "line"; line.innerHTML = htmlStr; win.append(line);
      if (old) { if (reduced()) old.remove(); else old.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-100%)", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.23,1,.32,1)" }).onfinish = () => old.remove(); }
      if (!reduced()) line.animate([{ transform: "translateY(100%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" });
    },
  };
}

/* ------------------------------------------------------------------ exports */
const download = (href, name) => { const a = document.createElement("a"); a.href = href; a.download = name; document.body.append(a); a.click(); a.remove(); };
/** PNG of a chart: re-renders the same option on a canvas renderer (page fonts) at 2× */
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && fullCell) fullscreen(fullCell, false); });
/** download a chart entry as a PNG */
export function exportPNG(entry, name = "chart") {
  const src = entry?.chart; if (!src) return null;
  const w = src.getWidth(), h = src.getHeight();
  const tmp = document.createElement("div");
  tmp.style.cssText = `position:fixed;top:0;inset-inline-start:0;width:${w}px;height:${h}px;visibility:hidden;pointer-events:none`;
  document.body.append(tmp);
  const c = echarts.init(tmp, null, { renderer: "canvas", width: w, height: h });
  c.setOption({ ...src.getOption(), animation: false });
  const url = c.getDataURL({ type: "png", pixelRatio: 2, backgroundColor: tokens().card });
  c.dispose(); tmp.remove();
  download(url, name + ".png");
  return url;
}
const csvCell = (v) => { const s = v instanceof Date ? v.toISOString() : String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
/** CSV (UTF-8 with BOM so Excel reads Persian); cols [{key, label}] */
export function exportCSV(name, cols, rows) {
  const lines = [cols.map((c) => csvCell(c.label)).join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c.key])).join(","))];
  const url = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  download(url, name + ".csv"); setTimeout(() => URL.revokeObjectURL(url), 4000);
  return lines.length - 1;
}

/* ------------------------------------------------------------------ cell tools: fullscreen · PNG · CSV */
/**
 * cellTools(cell, {chart: entry | () => entry, csv: () => ({cols, rows}), name}) puts the buttons into the cell head
 * (.rk-cell-head .tools). Fullscreen works for any cell, PNG only when a chart is given.
 */
export function cellTools(cell, { chart: ch, csv, name = cell.dataset.cell || "chart" } = {}) {
  const head = cell.querySelector(".rk-cell-head");
  if (!head) return;
  let tools = head.querySelector(".tools");
  if (!tools) { tools = document.createElement("div"); tools.className = "tools"; head.append(tools); }
  const btn = (k, icn) => `<button type="button" class="rk-tool" data-tool="${k}" data-i18n-title="d.${k}" title="${t("d." + k)}" aria-label="${t("d." + k)}">${ic(icn)}</button>`;
  tools.innerHTML = (ch ? btn("png", "image") : "") + (csv ? btn("csv", "csv") : "") + btn("full", "expand");
  tools.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tool]"); if (!b) return;
    const k = b.dataset.tool;
    if (k === "png") exportPNG(typeof ch === "function" ? ch() : ch, name);
    if (k === "csv") { const x = csv(); exportCSV(name, x.cols, x.rows); }
    if (k === "full") fullscreen(cell);
  });
}
let fullCell = null;
function fullscreen(cell, on = !cell.classList.contains("is-full")) {
  if (fullCell && fullCell !== cell) fullscreen(fullCell, false);
  cell.classList.toggle("is-full", on); document.body.classList.toggle("rk-locked", on);
  fullCell = on ? cell : null;
  const b = cell.querySelector('[data-tool="full"]'); if (b) b.innerHTML = ic(on ? "shrink" : "expand");
  requestAnimationFrame(() => dispatchEvent(new Event("resize")));
}
addEventListener("keydown", (e) => { if (e.key === "Escape" && fullCell) fullscreen(fullCell, false); });

/* ------------------------------------------------------------------ drill drawer */
let dr;
const fmtCell = (c, v) => {
  if (v == null || v === "") return "";
  switch (c.type) {
    case "money": return `<span class="num">${esc(moneyText(v))}</span>`;
    case "num": return `<span class="num">${esc(num(v, c.dec || 0))}</span>`;
    case "pct": return `<span class="num">${esc(pctText(v, c.dec ?? 1))}</span>`;
    case "date": return esc(dateFmt({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(v));
    case "day": return esc(dateFmt({ day: "numeric", month: "short" }).format(v));
    case "code": return `<span class="latin">${esc(v)}</span>`;
    case "status": return `<span class="rk-st"><i class="rk-sdot ${esc(v.tone || "info")}"></i>${esc(v.label)}</span>`;
    default: return esc(v);
  }
};
const sortVal = (v) => (v instanceof Date ? +v : typeof v === "object" && v ? v.label : v);
/**
 * open the drill drawer: drill({title, chip, cols:[{key,label,type:"text|num|money|pct|date|day|code|status"}], rows, name})
 * Uses <rasa-table> when kit/table.js is loaded on the page, otherwise a built-in sortable table that becomes cards on phones.
 */
export function drill({ title = "", chip = "", cols = [], rows = [], name = "detail" }) {
  if (!dr) {
    dr = document.createElement("aside");
    dr.className = "rk-drawer rk-drill"; dr.setAttribute("role", "dialog");
    dr.innerHTML = `<div class="rk-drawer-head"><div class="t"><b></b><span class="chips"></span></div><button type="button" class="rk-icon-btn" data-close data-i18n-title="close" aria-label="${t("close")}">${icon("x")}</button></div>
      <div class="rk-drawer-body"><label class="rk-drill-q">${icon("search")}<input type="search" data-i18n-ph="d.search" placeholder="${t("d.search")}"></label><div class="rk-drill-table"></div></div>
      <div class="rk-drawer-foot"><span class="cnt num"></span><button type="button" class="rk-btn" data-csv>${ic("csv")}<span data-i18n="d.csv">${t("d.csv")}</span></button></div>`;
    document.body.append(dr);
    dr.querySelector("[data-close]").addEventListener("click", () => sheet(dr, false));
    dr.querySelector("input").addEventListener("input", () => drawRows());
    dr.querySelector("[data-csv]").addEventListener("click", () => exportCSV(dr._s.name, dr._s.cols, filtered()));
    dr.addEventListener("click", (e) => { const th = e.target.closest("th[data-k]"); if (!th) return; const s = dr._s; s.dir = s.sort === th.dataset.k ? -s.dir : -1; s.sort = th.dataset.k; drawRows(); });
  }
  dr._s = { title, chip, cols, rows, name, sort: null, dir: -1 };
  dr.querySelector(".t b").textContent = title;
  dr.querySelector(".chips").innerHTML = [].concat(chip).filter(Boolean).map((c) => `<span class="rk-tag">${esc(c)}</span>`).join("");
  dr.querySelector("input").value = "";
  dr.setAttribute("aria-label", title);
  const host = dr.querySelector(".rk-drill-table");
  if (customElements.get("rasa-table")) toTable(host, cols, rows);
  else {
    dr.querySelector(".rk-drill-q").hidden = false; drawRows();
    loadTable().then((ok) => { if (ok && dr._s.rows === rows) toTable(host, cols, rows); });
  }
  sheet(dr, true);
  return dr;
}
/* <rasa-table> (kit/table.js + ui.css) is loaded on the first drill; the built-in table shows until it is ready */
let tableP;
function loadTable() {
  if (!document.querySelector('link[href$="ui.css"]')) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: new URL("./ui.css", import.meta.url).href }));
  return (tableP ||= import("./table.js").then(() => true, (e) => { console.warn("rasa-table unavailable, using the built-in table", e); return false; }));
}
const TONE = { ok: "ok", warn: "wait", bad: "bad", info: "info" };
function toTable(host, cols, rows) {
  dr.querySelector(".rk-drill-q").hidden = true;
  const tb = document.createElement("rasa-table");
  tb.setAttribute("page-size", "12"); tb.setAttribute("label", dr._s.title);
  const statuses = {};
  const tc = cols.map((c, i) => {
    const o = { key: c.key, label: c.label, sortable: true };
    if (c.type === "money") o.type = "money";
    else if (c.type === "num") o.type = "number";
    else if (c.type === "pct") { o.type = "number"; o.label = c.label + (lang() === "en" ? " (%)" : " (٪)"); }
    else if (c.type === "date") { o.type = "date"; o.fmt = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }; }
    else if (c.type === "day") { o.type = "date"; o.fmt = { day: "numeric", month: "short", year: "numeric" }; }
    else if (c.type === "status") o.type = "status";
    if (i > 2 && c.type !== "status" && c.type !== "money") o.hideOn = i > 4 ? "md" : "sm";
    return o;
  });
  const data = rows.map((r) => { const x = { ...r };
    cols.forEach((c) => { const v = r[c.key];
      if (c.type === "status" && v && typeof v === "object") { statuses[v.label] ||= { label: v.label, tone: TONE[v.tone] || "info" }; x[c.key] = v.label; }
      else if (c.type === "pct") x[c.key] = Math.round(v * 10) / 10; });
    return x; });
  tb.statuses = statuses;
  host.innerHTML = ""; host.append(tb);
  try { tb.columns = tc; tb.rows = data; } catch (e) { console.warn(e); }
  dr.querySelector(".cnt").textContent = t("d.rows", { n: num(rows.length) });
}
function filtered() {
  const s = dr._s, q = dr.querySelector("input").value.trim().toLowerCase();
  let r = q ? s.rows.filter((row) => s.cols.some((c) => String(sortVal(row[c.key]) ?? "").toLowerCase().includes(q))) : [...s.rows];
  if (s.sort) r.sort((a, b) => { const x = sortVal(a[s.sort]), y = sortVal(b[s.sort]); return (x > y ? 1 : x < y ? -1 : 0) * s.dir; });
  return r;
}
function drawRows() {
  const s = dr._s, r = filtered();
  const host = dr.querySelector(".rk-drill-table");
  host.innerHTML = r.length ? `<table class="rk-dtable"><thead><tr>${s.cols.map((c) => `<th data-k="${c.key}" class="${/num|money|pct/.test(c.type) ? "n" : ""}" aria-sort="${s.sort === c.key ? (s.dir > 0 ? "ascending" : "descending") : "none"}">${esc(c.label)}</th>`).join("")}</tr></thead>
    <tbody>${r.slice(0, 200).map((row) => `<tr>${s.cols.map((c, i) => `<td data-l="${esc(c.label)}" class="${/num|money|pct/.test(c.type) ? "n" : ""}${i === 0 ? " first" : ""}">${fmtCell(c, row[c.key])}</td>`).join("")}</tr>`).join("")}</tbody></table>`
    : `<p class="rk-drill-empty">${esc(t("d.empty"))}</p>`;
  dr.querySelector(".cnt").textContent = t("d.rows", { n: num(r.length) });
}
document.addEventListener("rk:lang", () => { if (dr) { dr.querySelector("input").placeholder = t("d.search"); if (dr.classList.contains("open") && !customElements.get("rasa-table")) drawRows(); } });

/* ------------------------------------------------------------------ Iran map (3D with a flat fallback) */
/** flat SVG map of the provinces (used for thumbnails and when WebGL is missing) */
export async function flatMap(el, { values = {}, onPick, onHover } = {}) {
  const data = await provinces();
  const P = (lon, lat) => [(lon - 44) * 10 * 0.84, (39.8 - lat) * 10];
  const max = Math.max(1, ...Object.values(values));
  el.classList.add("rk-flatmap");
  el.innerHTML = `<svg viewBox="0 0 ${(63.4 - 44) * 10 * 0.84} ${(39.8 - 25) * 10}" role="img">${data.map((p) => `<path data-k="${esc(p.k)}" d="${p.polys.map((poly) => "M" + poly.map(([x, y]) => P(x, y).map((n) => n.toFixed(1)).join(",")).join("L") + "Z").join("")}" style="--v:${(((values[p.k] || 0) / max) * 85 + 8).toFixed(0)}%"><title>${esc(provName(p.k))}</title></path>`).join("")}</svg>`;
  const api = {
    setValues(v) { values = v; const m = Math.max(1, ...Object.values(v)); el.querySelectorAll("path").forEach((p) => p.style.setProperty("--v", (((v[p.dataset.k] || 0) / m) * 85 + 8).toFixed(0) + "%")); },
    pulse(k) { const p = el.querySelector(`path[data-k="${CSS.escape(k)}"]`); if (p && !reduced()) p.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 600 }); },
    focus(k) { api.pulse(k); }, dispose() { el.innerHTML = ""; }, flat: true,
  };
  el.addEventListener("click", (e) => { const p = e.target.closest("path[data-k]"); if (p) onPick?.({ k: p.dataset.k, value: values[p.dataset.k] }); });
  el.addEventListener("pointermove", (e) => { const p = e.target.closest("path[data-k]"); const r = el.getBoundingClientRect(); onHover?.(p ? { k: p.dataset.k, value: values[p.dataset.k], x: e.clientX - r.left, y: e.clientY - r.top } : null); });
  el.addEventListener("pointerleave", () => onHover?.(null));
  return api;
}
/** 3D province map, loaded when it scrolls into view. Needs the "three" import map on the page. */
export function provinceMap(el, opts = {}) {
  return new Promise((res) => {
    const go = async () => {
      await provinces();
      if (THUMB || opts.flat) return res(await flatMap(el, opts));
      try {
        const { iranMap } = await import("./three/iran-map.js");
        const api = await iranMap(el, { values: opts.values, onPick: opts.onPick, onHover: opts.onHover, top: opts.top ?? 6 });
        res(api);
      } catch (err) { console.warn("3D map unavailable, flat map shown", err); res(await flatMap(el, opts)); }
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: "200px" });
    io.observe(el);
  });
}
