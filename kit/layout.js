// Rasa Kit · layout.js — app shell, site header, auth, document layout, customizer. MIT.
// One import builds the chrome around your <main>; every string goes through i18n, every side is logical.
//
// STABLE API (other kit folders such as dashboards/ build on it):
//   shell({ active, nav = NAV, tabs, notifications, home })  app shell around <main>: sidebar (full | rail | top |
//        phone bottom sheet), sticky top bar (search → Ctrl K palette, language, theme, customizer, bell, avatar),
//        footer credit, phone tab bar (≤ 5). Returns { side, top, palette, notify }.
//   site({ links:[{href,key}], cta:{href,key}, home, footer, footerCols })  top-nav site header + carpet footer.
//   docToc({ root, toc })    TOC rail + scroll spy + reading progress for .rk-doc (sheet + button on phones).
//   controls(host, { custom, onNight })   language / theme / customizer buttons for pages without chrome.
//   customizer() → { open, close }   drawer: palette, theme, language, font, density, sidebar (localStorage).
//   initPrefs(), prefs(), setPref(key, value, event?)   keys: theme palette font density side.
//   notify({ ic, key, n })   push into the shell bell.  sheet(el, on?)  popover(btn, panel)
//   icon(name), hydrateIcons(root) for <i data-ic="bell">, mark(root) for [data-rk-mark] (emblem in currentColor),
//   credit(), href(path), NAV, ICONS, PALETTES, FONTS.
// Paths in NAV / links / cta are relative to the kit root («pages/dashboard.html», «dashboards/sales.html»)
// and are resolved through href(), so the same shell works from pages/, dashboards/ or any other folder.
// Events: "rk:lang" (from i18n.js), "rk:pref" {key, value}. Active item: shell({active:"d-sales"}) or <body data-page>.
//
//   import { shell } from "../kit/layout.js";
//   register({...});                       // your page strings first
//   shell({ active: "dashboard" });
import { register, t, num, setLang, initLang, lang, conf, applyI18n, LANGS } from "./i18n.js";
import { commandPalette } from "./palette.js";
import { themeReveal, pop as popNum } from "./motion.js";
import "./islimi.js";
import "./theme.js"; // one global colour engine: applies the saved theme before the shell paints

const html = document.documentElement;
const BRAND = new URL("../brand/", import.meta.url).href;
const ROOT = new URL("../", import.meta.url).href;
/** resolve a kit-root path ("pages/dashboard.html") from any folder; absolute/hash hrefs pass through */
export const href = (p) => (/^(#|[a-z]+:|\/)/i.test(p) ? p : ROOT + p);

/* ------------------------------------------------------------------ icons (24×24, stroke) */
export const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 4 4 5-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  kanban: '<path d="M6 5v11M12 5v6M18 5v14"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0114 0M17 11a4 4 0 000-8M22 21a7 7 0 00-5-6.7"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3M18 5l2 2"/>',
  wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M3 21l9-9M12.2 6.2L11 5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M16 8l-2 6-6 2 2-6z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers: '<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 000 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A5.6 5.6 0 0022 10c0-4.4-4.5-8-10-8z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  chevDown: '<path d="M6 9l6 6 6-6"/>',
  logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  star: '<path d="M12 2l3 6.5 7 .9-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.9z"/>',
  wallet: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"/>',
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  message: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
  trend: '<path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  zap: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  camera: '<path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 010-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 010 5"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  rows: '<path d="M3 5h18M3 10h18M3 15h18M3 20h18"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  insta: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  refresh: '<path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  home: '<path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 002 1.6h8.8a2 2 0 002-1.6L22 7H6"/>',
truck: '<path d="M3 6h11v11H3zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
box: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  flower: '<circle cx="12" cy="12" r="3"/><path d="M12 9a3 3 0 113-3 3 3 0 11-3 3zM12 15a3 3 0 11-3 3 3 3 0 113-3zM9 12a3 3 0 11-3-3 3 3 0 113 3zM15 12a3 3 0 113 3 3 3 0 11-3-3z"/>',
  quote: '<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>',
  book: '<path d="M4 4h6a2 2 0 012 2v14a2 2 0 00-2-2H4zM20 4h-6a2 2 0 00-2 2v14a2 2 0 012-2h6z"/>',
};
const FLIP = new Set(["chev", "arrow"]); // direction-aware icons mirror in RTL (see .rk-flip in layout.css)
/** svg markup for an icon name */
export const icon = (name, cls = "") =>
  `<svg class="rk-ic${FLIP.has(name) ? " rk-flip" : ""}${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.sparkle}</svg>`;
/** <i data-ic="bell"></i> → inline svg */
export function hydrateIcons(root = document) {
  root.querySelectorAll("i[data-ic]").forEach((i) => { i.outerHTML = icon(i.dataset.ic, i.className); });
}

/* ------------------------------------------------------------------ brand mark (one colour, currentColor) */
let markSVG;
/** fill [data-rk-mark] elements with the Rasa Studio emblem drawn in currentColor (no disc) */
export async function mark(root = document) {
  const els = root.querySelectorAll("[data-rk-mark]:not([data-rk-marked])");
  if (!els.length) return;
  if (!markSVG) markSVG = fetch(BRAND + "rasa-mark-mono.svg").then((r) => r.text()).then((s) =>
    s.replace(/<title>.*?<\/title>/, "").replace(/\s(?:id|width|height|inkscape:[\w-]+)="[^"]*"/g, "")
      .replace("<svg ", '<svg aria-hidden="true" focusable="false" ').replace(/role="img"/, "")).catch(() => "");
  const s = await markSVG;
  els.forEach((e) => { e.innerHTML = s; e.setAttribute("data-rk-marked", ""); });
}

/* ------------------------------------------------------------------ strings */
register({
  fa: {
    "rk.g.dash": "داشبوردها", "rk.nav.d-all": "همه داشبوردها", "rk.nav.d-analytics": "تحلیل", "rk.nav.d-sales": "فروش", "rk.nav.d-crm": "مشتریان", "rk.nav.d-finance": "مالی", "rk.nav.d-salon": "سالن", "rk.nav.d-observatory": "رصدخانه",
    "rk.brand": "رسا کیت", "rk.brandSub": "طراحی زنده", "rk.g.app": "اپ", "rk.g.account": "حساب", "rk.g.pages": "صفحه‌ها",
    "rk.nav.dashboard": "داشبورد", "rk.nav.report": "گزارش", "rk.nav.calendar": "تقویم", "rk.nav.kanban": "کارها", "rk.nav.list": "فهرست",
    "rk.nav.profile": "پروفایل", "rk.nav.settings": "تنظیمات", "rk.nav.pricing": "پلن‌ها", "rk.nav.landing": "سایت", "rk.nav.auth": "ورود",
    "rk.nav.wizard": "مرحله‌ای", "rk.nav.e404": "۴۰۴", "rk.nav.soon": "به‌زودی", "rk.nav.gallery": "همه صفحه‌ها",
    "rk.notif": "اعلان‌ها", "rk.markRead": "خواندم", "rk.customize": "سفارشی‌سازی", "rk.signout": "خروج", "rk.collapse": "جمع کردن منو", "rk.menu": "منو",
    "rk.role": "مدیر", "rk.user": "نگار احمدی", "rk.palette": "پالت", "rk.font": "فونت", "rk.density": "تراکم", "rk.side": "منوی کناری", "rk.reset": "بازنشانی",
    "rk.light": "روشن", "rk.dark": "تیره", "rk.compact": "فشرده", "rk.cozy": "معمولی", "rk.roomy": "باز", "rk.full": "کامل", "rk.rail": "باریک", "rk.top": "بالا", "rk.auto": "خودکار",
    "rk.p.rasa": "رسا", "rk.p.isfahan": "اصفهان", "rk.p.kerman": "کرمان", "rk.p.night": "شب و زر", "rk.p.men": "آقایان", "rk.p.women": "بانوان",
    "rk.n1": "رزرو تازه از شیراز", "rk.n2": "پرداخت {n} تومان", "rk.n3": "نظر پنج‌ستاره", "rk.n4": "لغو یک نوبت", "rk.ago": "{n} دقیقه پیش",
    "rk.toc": "فهرست", "rk.license": "رسا کیت · MIT", "rk.allRead": "همه خوانده شد", "rk.themeFlip": "تغییر تم",
  },
  ar: {
    "rk.g.dash": "لوحات القيادة", "rk.nav.d-all": "كل اللوحات", "rk.nav.d-analytics": "التحليلات", "rk.nav.d-sales": "المبيعات", "rk.nav.d-crm": "العملاء", "rk.nav.d-finance": "المالية", "rk.nav.d-salon": "الصالون", "rk.nav.d-observatory": "المرصد",
    "rk.brand": "رسا كيت", "rk.brandSub": "تصميم حي", "rk.g.app": "التطبيق", "rk.g.account": "الحساب", "rk.g.pages": "الصفحات",
    "rk.nav.dashboard": "لوحة القيادة", "rk.nav.report": "التقرير", "rk.nav.calendar": "التقويم", "rk.nav.kanban": "المهام", "rk.nav.list": "القائمة",
    "rk.nav.profile": "الملف", "rk.nav.settings": "الإعدادات", "rk.nav.pricing": "الباقات", "rk.nav.landing": "الموقع", "rk.nav.auth": "الدخول",
    "rk.nav.wizard": "المعالج", "rk.nav.e404": "٤٠٤", "rk.nav.soon": "قريبًا", "rk.nav.gallery": "كل الصفحات",
    "rk.notif": "الإشعارات", "rk.markRead": "تمت القراءة", "rk.customize": "تخصيص", "rk.signout": "خروج", "rk.collapse": "طي القائمة", "rk.menu": "القائمة",
    "rk.role": "المديرة", "rk.user": "نكار أحمدي", "rk.palette": "الألوان", "rk.font": "الخط", "rk.density": "الكثافة", "rk.side": "الشريط الجانبي", "rk.reset": "إعادة الضبط",
    "rk.light": "فاتح", "rk.dark": "داكن", "rk.compact": "مضغوط", "rk.cozy": "عادي", "rk.roomy": "واسع", "rk.full": "كامل", "rk.rail": "ضيق", "rk.top": "علوي", "rk.auto": "تلقائي",
    "rk.p.rasa": "رسا", "rk.p.isfahan": "أصفهان", "rk.p.kerman": "كرمان", "rk.p.night": "ليل وذهب", "rk.p.men": "رجالي", "rk.p.women": "نسائي",
    "rk.n1": "حجز جديد من شيراز", "rk.n2": "دفعة {n} تومان", "rk.n3": "تقييم خمس نجوم", "rk.n4": "إلغاء موعد", "rk.ago": "قبل {n} دقيقة",
    "rk.toc": "المحتويات", "rk.license": "رسا كيت · MIT", "rk.allRead": "تمت قراءة الكل", "rk.themeFlip": "تبديل السمة",
  },
  en: {
    "rk.g.dash": "Dashboards", "rk.nav.d-all": "All dashboards", "rk.nav.d-analytics": "Analytics", "rk.nav.d-sales": "Sales", "rk.nav.d-crm": "CRM", "rk.nav.d-finance": "Finance", "rk.nav.d-salon": "Salon", "rk.nav.d-observatory": "Observatory",
    "rk.brand": "Rasa Kit", "rk.brandSub": "Live design", "rk.g.app": "App", "rk.g.account": "Account", "rk.g.pages": "Pages",
    "rk.nav.dashboard": "Dashboard", "rk.nav.report": "Report", "rk.nav.calendar": "Calendar", "rk.nav.kanban": "Tasks", "rk.nav.list": "List",
    "rk.nav.profile": "Profile", "rk.nav.settings": "Settings", "rk.nav.pricing": "Pricing", "rk.nav.landing": "Website", "rk.nav.auth": "Sign in",
    "rk.nav.wizard": "Wizard", "rk.nav.e404": "404", "rk.nav.soon": "Soon", "rk.nav.gallery": "All pages",
    "rk.notif": "Notifications", "rk.markRead": "Mark read", "rk.customize": "Customize", "rk.signout": "Sign out", "rk.collapse": "Collapse menu", "rk.menu": "Menu",
    "rk.role": "Owner", "rk.user": "Negar Ahmadi", "rk.palette": "Palette", "rk.font": "Font", "rk.density": "Density", "rk.side": "Sidebar", "rk.reset": "Reset",
    "rk.light": "Light", "rk.dark": "Dark", "rk.compact": "Compact", "rk.cozy": "Cozy", "rk.roomy": "Roomy", "rk.full": "Full", "rk.rail": "Rail", "rk.top": "Top", "rk.auto": "Auto",
    "rk.p.rasa": "Rasa", "rk.p.isfahan": "Isfahan", "rk.p.kerman": "Kerman", "rk.p.night": "Night gold", "rk.p.men": "Men", "rk.p.women": "Women",
    "rk.n1": "New booking from Shiraz", "rk.n2": "Payment of {n} toman", "rk.n3": "Five-star review", "rk.n4": "A booking was cancelled", "rk.ago": "{n} min ago",
    "rk.toc": "Contents", "rk.license": "Rasa Kit · MIT", "rk.allRead": "All read", "rk.themeFlip": "Switch theme",
  },
});

/* ------------------------------------------------------------------ preferences (persisted) */
export const PALETTES = [["rasa", ["#11644C", "#37EE94", "#FBCB2F"]], ["isfahan", ["#1f4fbf", "#1fb5b0", "#e7c66a"]], ["kerman", ["#9c2238", "#f4ead5", "#2b3f8f"]],
  ["night", ["#000", "#d8b25a", "#f6e2a2"]], ["men", ["#1c2f5e", "#d8b25a", "#8aa4e0"]], ["women", ["#5a2550", "#e3c37a", "#e8a7c8"]]];
export const FONTS = ["auto", "Vazirmatn", "Estedad", "Sahel"];
const OPTS = { theme: ["light", "dark"], palette: PALETTES.map((p) => p[0]), font: FONTS, density: ["compact", "cozy", "roomy"], side: ["full", "rail", "top"] };
const KEY = { theme: "rkTheme", palette: "rkPal", font: "rkFont", density: "rkDensity", side: "rkSide" };
const store = { get: (k) => { try { return localStorage[k]; } catch { return undefined; } }, set: (k, v) => { try { localStorage[k] = v; } catch { /* private mode */ } } };

/** current preferences */
export function prefs() {
  const p = {};
  for (const k in OPTS) p[k] = OPTS[k].includes(store.get(KEY[k])) ? store.get(KEY[k]) : null;
  p.theme ??= matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; // no saved choice: follow the system
  p.palette ??= html.dataset.palette || "rasa"; p.font ??= "auto"; p.density ??= "cozy"; p.side ??= "full";
  return p;
}
function applyFont(f) { html.style.setProperty("--font", f === "auto" ? conf().font : `"${f}",${conf().font}`); }
function apply(p = prefs()) {
  html.dataset.theme = p.theme; html.dataset.palette = p.palette; html.dataset.density = p.density; html.dataset.side = p.side;
  applyFont(p.font);
  document.querySelectorAll("[data-rk-pref]").forEach((b) => b.setAttribute("aria-pressed", String(p[b.dataset.rkPref] === b.dataset.v)));
  document.querySelectorAll("[data-rk-lang]").forEach((b) => b.setAttribute("aria-pressed", String(lang() === b.dataset.rkLang)));
  document.querySelectorAll("[data-rk-theme-ic]").forEach((b) => { b.innerHTML = icon(p.theme === "dark" ? "sun" : "moon"); });
}
/** set one preference: setPref("palette","isfahan"); pass a click event to reveal it from the pointer */
export function setPref(k, v, ev) {
  if (!OPTS[k]?.includes(v)) return;
  const go = () => { store.set(KEY[k], v); apply(); document.dispatchEvent(new CustomEvent("rk:pref", { detail: { key: k, value: v } })); };
  (k === "theme" || k === "palette") && ev ? themeReveal(go, ev.clientX, ev.clientY) : go();
}
let prefsReady = false;
/** apply saved language + theme + palette + font + density + sidebar once (shell/site/controls call it) */
export function initPrefs() {
  if (prefsReady) return; prefsReady = true;
  initLang(html.lang || "fa"); apply();
  document.addEventListener("rk:lang", () => apply());
}

/* ------------------------------------------------------------------ small DOM helpers */
const h = (tag, cls, inner = "") => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = inner; return e; };
const pops = new Set();
function closePops(except) { pops.forEach(([b, p]) => { if (p !== except) { p.removeAttribute("data-open"); b.setAttribute("aria-expanded", "false"); } }); }
/** a button that toggles a popover panel (closes on outside click / Esc) */
export function popover(btn, panel) {
  pops.add([btn, panel]); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-haspopup", "true");
  btn.addEventListener("click", (e) => { e.stopPropagation(); const open = panel.hasAttribute("data-open"); closePops(); if (!open) { panel.setAttribute("data-open", ""); btn.setAttribute("aria-expanded", "true"); } });
  panel.addEventListener("click", (e) => e.stopPropagation());
}
document.addEventListener("click", () => closePops());
let scrim;
const openSheets = new Set();
function getScrim() {
  if (!scrim) { scrim = h("div", "rk-scrim"); document.body.append(scrim); scrim.addEventListener("click", () => [...openSheets].forEach((s) => sheet(s, false))); }
  return scrim;
}
/** open / close a sheet or drawer (anything with .rk-sheet / .rk-drawer / .rk-side) */
export function sheet(el, on = !el.classList.contains("open")) {
  const was = el.classList.contains("open");
  el.classList.toggle("open", on); on ? openSheets.add(el) : openSheets.delete(el);
  getScrim().classList.toggle("on", openSheets.size > 0);
  document.body.classList.toggle("rk-locked", openSheets.size > 0);
  if (on && !was) el._from = document.activeElement; // focus goes back to the opener on close
  if (on) requestAnimationFrame(() => el.querySelector("button,a,input")?.focus({ preventScroll: true }));
  else if (was && (el.contains(document.activeElement) || document.activeElement === document.body)) { el._from?.focus?.({ preventScroll: true }); el._from = null; }
}
addEventListener("keydown", (e) => { if (e.key === "Escape") { closePops(); [...openSheets].forEach((s) => sheet(s, false)); } });

/* ------------------------------------------------------------------ controls: language · theme · customizer */
const langMenu = () => Object.entries(LANGS).map(([k, c]) =>
  `<button type="button" class="rk-menu-item" data-rk-lang="${k}" lang="${k}"><span class="rk-lang-code latin">${k.toUpperCase()}</span><span>${c.name}</span></button>`).join("");
/** render lang / theme / customizer buttons into a container (for pages without the shell) */
export function controls(host, { custom = true, onNight = false } = {}) {
  initPrefs();
  const wrap = h("div", "rk-controls" + (onNight ? " on-night" : ""), `
    <div class="rk-pop-wrap"><button type="button" class="rk-icon-btn" data-i18n-title="lang">${icon("globe")}</button><div class="rk-pop rk-pop-sm">${langMenu()}</div></div>
    <button type="button" class="rk-icon-btn" data-rk-theme-ic data-i18n-title="rk.themeFlip"></button>
    ${custom ? `<button type="button" class="rk-icon-btn" data-rk-custom data-i18n-title="rk.customize">${icon("palette")}</button>` : ""}`);
  host.append(wrap);
  const [lb, lp] = [wrap.querySelector(".rk-pop-wrap button"), wrap.querySelector(".rk-pop")];
  popover(lb, lp);
  lp.addEventListener("click", (e) => { const b = e.target.closest("[data-rk-lang]"); if (b) { setLang(b.dataset.rkLang); closePops(); } });
  wrap.querySelector("[data-rk-theme-ic]").addEventListener("click", (e) => setPref("theme", prefs().theme === "dark" ? "light" : "dark", e));
  wrap.querySelector("[data-rk-custom]")?.addEventListener("click", () => customizer().open());
  applyI18n(wrap); apply();
  return wrap;
}

/* ------------------------------------------------------------------ customizer drawer */
let cz;
/** the customizer drawer: palette, theme, language, font, density, sidebar. Returns {open, close} */
export function customizer() {
  if (cz) return cz;
  initPrefs();
  const tiles = (k, items) => `<div class="rk-cz-tiles">${items.map(([v, label, art]) =>
    `<button type="button" class="rk-tile" data-rk-pref="${k}" data-v="${v}">${art}<span data-i18n="${label}"></span></button>`).join("")}</div>`;
  const fontArt = (f) => `<span class="rk-cz-font" style="font-family:${f === "auto" ? "inherit" : `'${f}'`}">ابجد Aa</span>`;
  const sideArt = (v) => `<span class="rk-cz-side ${v}"><i></i><i></i></span>`;
  const d = h("aside", "rk-drawer", `
    <div class="rk-drawer-head"><b data-i18n="rk.customize"></b><button type="button" class="rk-icon-btn" data-close data-i18n-title="close">${icon("x")}</button></div>
    <div class="rk-drawer-body">
      <section><h3>${icon("palette")}<span data-i18n="rk.palette"></span></h3>${tiles("palette", PALETTES.map(([k, c]) => [k, "rk.p." + k, `<span class="rk-swatch">${c.map((x) => `<i style="background:${x}"></i>`).join("")}</span>`]))}</section>
      <section><h3>${icon("sun")}<span data-i18n="theme"></span></h3>${tiles("theme", [["light", "rk.light", icon("sun")], ["dark", "rk.dark", icon("moon")]])}</section>
      <section><h3>${icon("globe")}<span data-i18n="lang"></span></h3><div class="rk-cz-tiles">${Object.entries(LANGS).map(([k, c]) =>
        `<button type="button" class="rk-tile" data-rk-lang="${k}" lang="${k}"><span class="rk-lang-code latin">${k.toUpperCase()}</span><span>${c.name}</span></button>`).join("")}</div></section>
      <section><h3>${icon("type")}<span data-i18n="rk.font"></span></h3>${tiles("font", FONTS.map((f) => [f, f === "auto" ? "rk.auto" : "rk.f." + f, fontArt(f)]))}</section>
      <section><h3>${icon("rows")}<span data-i18n="rk.density"></span></h3>${tiles("density", [["compact", "rk.compact", '<span class="rk-cz-den c"><i></i><i></i><i></i><i></i></span>'], ["cozy", "rk.cozy", '<span class="rk-cz-den"><i></i><i></i><i></i></span>'], ["roomy", "rk.roomy", '<span class="rk-cz-den r"><i></i><i></i></span>']])}</section>
      <section><h3>${icon("panel")}<span data-i18n="rk.side"></span></h3>${tiles("side", [["full", "rk.full", sideArt("full")], ["rail", "rk.rail", sideArt("rail")], ["top", "rk.top", sideArt("top")]])}</section>
    </div>
    <div class="rk-drawer-foot"><button type="button" class="rk-btn block" data-reset>${icon("refresh")}<span data-i18n="rk.reset"></span></button></div>`);
  d.setAttribute("aria-label", t("rk.customize")); d.setAttribute("role", "dialog");
  document.body.append(d);
  d.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.rkPref) setPref(b.dataset.rkPref, b.dataset.v, e);
    else if (b.dataset.rkLang) setLang(b.dataset.rkLang);
    else if (b.hasAttribute("data-close")) sheet(d, false);
    else if (b.hasAttribute("data-reset")) { Object.values(KEY).forEach((k) => { try { localStorage.removeItem(k); } catch { /* */ } }); setLang("fa"); apply(); }
  });
  applyI18n(d); apply();
  cz = { el: d, open: () => sheet(d, true), close: () => sheet(d, false) };
  return cz;
}
register({ fa: { "rk.f.Vazirmatn": "وزیرمتن", "rk.f.Estedad": "استعداد", "rk.f.Sahel": "ساحل" }, ar: { "rk.f.Vazirmatn": "وزيرمتن", "rk.f.Estedad": "استعداد", "rk.f.Sahel": "ساحل" },
  en: { "rk.f.Vazirmatn": "Vazirmatn", "rk.f.Estedad": "Estedad", "rk.f.Sahel": "Sahel" } });

/* ------------------------------------------------------------------ navigation model */
/** the kit's demo navigation; pass your own to shell({nav}) */
export const NAV = [
  { group: "rk.g.app", items: [
    { id: "dashboard", ic: "grid", href: "pages/dashboard.html" }, { id: "report", ic: "chart", href: "pages/report.html" },
    { id: "calendar", ic: "calendar", href: "pages/calendar.html", badge: 3 }, { id: "kanban", ic: "kanban", href: "pages/kanban.html", badge: 5 },
    { id: "list", ic: "list", href: "pages/list.html" }] },
  { group: "rk.g.dash", items: [
    { id: "d-all", ic: "layers", href: "dashboards/index.html" }, { id: "d-analytics", ic: "trend", href: "dashboards/analytics.html" },
    { id: "d-sales", ic: "wallet", href: "dashboards/sales.html" }, { id: "d-crm", ic: "users", href: "dashboards/crm.html" },
    { id: "d-finance", ic: "card", href: "dashboards/finance.html" }, { id: "d-salon", ic: "scissors", href: "dashboards/salon.html" },
    { id: "d-observatory", ic: "target", href: "dashboards/observatory.html" }] },
  { group: "rk.g.account", items: [
    { id: "profile", ic: "user", href: "pages/profile.html" }, { id: "settings", ic: "sliders", href: "pages/settings.html" }, { id: "pricing", ic: "tag", href: "pages/pricing.html" }] },
  { group: "rk.g.pages", items: [
    { id: "landing", ic: "globe", href: "pages/landing.html" }, { id: "auth", ic: "key", href: "pages/auth.html" }, { id: "wizard", ic: "wand", href: "pages/wizard.html" },
    { id: "e404", ic: "compass", href: "pages/404.html" }, { id: "soon", ic: "clock", href: "pages/coming-soon.html" }, { id: "gallery", ic: "layers", href: "pages/index.html" }] },
];
const label = (it) => it.key || "rk.nav." + it.id;
const flat = (nav) => nav.flatMap((g) => g.items);

/** the owner's signature: a designed line, never raw JSX on the page */
export const credit = () => `<span class="rk-credit" dir="ltr" lang="en" title="Made with ♥ by Maysam Tashakori"><span class="rk-credit-in"><span class="made">Made with</span><i class="heart" aria-hidden="true">♥</i><span class="by">by</span><b class="name">Maysam Tashakori</b></span><span class="sr">Made with love by Maysam Tashakori</span></span>`;
const logo = () => `<img class="rk-logo-l" src="${BRAND}rasa-symbol-light.svg" alt=""><img class="rk-logo-d" src="${BRAND}rasa-symbol-dark.svg" alt="">`;

let palette;
function paletteFor(nav) {
  if (palette) return palette;
  const items = flat(nav).map((it) => ({ get label() { return t(label(it)); }, icon: icon(it.ic), hint: "", run: () => { location.href = href(it.href); } }));
  items.push({ get label() { return t("rk.themeFlip"); }, icon: icon("moon"), hint: "T", run: () => setPref("theme", prefs().theme === "dark" ? "light" : "dark") },
    { get label() { return t("rk.customize"); }, icon: icon("palette"), run: () => customizer().open() },
    ...Object.entries(LANGS).map(([k, c]) => ({ label: c.name, keywords: k, icon: icon("globe"), hint: k.toUpperCase(), run: () => setLang(k) })));
  palette = commandPalette(items, { placeholder: t("go") });
  document.addEventListener("rk:lang", () => { const i = document.querySelector(".rk-palette input"); if (i) { i.placeholder = t("go"); i.setAttribute("aria-label", t("go")); } });
  return palette;
}

/* ------------------------------------------------------------------ app shell */
/**
 * Build the app shell around the page's <main class="rk-main">.
 * shell({ active:"dashboard", nav:NAV, tabs:["dashboard","calendar","search","kanban","more"], notifications:[…] })
 * Sidebar: full (icon + word) · rail (icons) · top (horizontal strip) · phone bottom sheet. Returns {side, top, palette}.
 */
export function shell(o = {}) {
  initPrefs();
  const body = document.body, nav = o.nav || NAV, active = o.active || body.dataset.page;
  body.setAttribute("data-rk-shell", ""); body.classList.add("has-tabbar");
  const main = body.querySelector("main") || body.appendChild(h("main", "rk-main"));
  main.classList.add("rk-main"); main.id ||= "main";

  // sidebar
  const side = h("aside", "rk-side", `
    <a class="rk-side-brand" href="${href(o.home || "pages/dashboard.html")}">${logo()}<span><b data-i18n="rk.brand"></b><small><i class="rk-dot"></i><span data-i18n="rk.brandSub"></span></small></span></a>
    <button type="button" class="rk-icon-btn rk-side-close" data-i18n-title="close">${icon("x")}</button>
    <nav class="rk-nav">${nav.map((g) => `<div class="rk-nav-group"><span class="rk-nav-title" data-i18n="${g.group}"></span>${g.items.map((it) =>
      `<a class="rk-nav-link" href="${href(it.href)}" data-i18n-title="${label(it)}"${it.id === active ? ' aria-current="page"' : ""}>${icon(it.ic)}<span class="rk-nav-label" data-i18n="${label(it)}"></span>${it.badge ? `<b class="rk-nav-badge num" data-num="${it.badge}"></b>` : ""}</a>`).join("")}</div>`).join("")}</nav>
    <div class="rk-side-foot">
      <a class="rk-user" href="${href("pages/profile.html")}"><span class="rk-ava">ن</span><span class="rk-nav-label"><b data-i18n="rk.user"></b><small data-i18n="rk.role"></small></span></a>
      <button type="button" class="rk-icon-btn rk-collapse" data-i18n-title="rk.collapse">${icon("panel")}</button>
    </div>`);
  side.id = "rkSide"; side.setAttribute("aria-label", t("rk.menu"));

  // top bar
  const notes = o.notifications || [
    { ic: "calendar", key: "rk.n1", min: 2 }, { ic: "wallet", key: "rk.n2", n: 480000, min: 14 }, { ic: "star", key: "rk.n3", min: 38 }, { ic: "x", key: "rk.n4", min: 52, read: true }];
  const top = h("header", "rk-top", `
    <button type="button" class="rk-icon-btn rk-menu-btn" data-i18n-title="rk.menu">${icon("menu")}</button>
    <a class="rk-top-brand" href="${href(o.home || "pages/dashboard.html")}" data-i18n-title="home">${logo()}</a>
    <button type="button" class="rk-search"><span>${icon("search")}</span><span class="rk-search-label" data-i18n="search"></span><kbd class="latin">Ctrl K</kbd></button>
    <span class="rk-sp"></span>
    <div class="rk-top-ctl"></div>
    <div class="rk-pop-wrap"><button type="button" class="rk-icon-btn rk-bell" data-i18n-title="rk.notif">${icon("bell")}<b class="rk-count num"></b></button>
      <div class="rk-pop rk-notes"><div class="rk-pop-head"><b data-i18n="rk.notif"></b><button type="button" class="rk-link" data-read data-i18n="rk.markRead"></button></div><ul></ul></div></div>
    <div class="rk-pop-wrap"><button type="button" class="rk-ava-btn" aria-label="${t("rk.user")}"><span class="rk-ava">ن</span></button>
      <div class="rk-pop rk-pop-sm">
        <div class="rk-pop-user"><span class="rk-ava lg">ن</span><b data-i18n="rk.user"></b><small data-i18n="rk.role"></small></div>
        <a class="rk-menu-item" href="${href("pages/profile.html")}">${icon("user")}<span data-i18n="rk.nav.profile"></span></a>
        <a class="rk-menu-item" href="${href("pages/settings.html")}">${icon("sliders")}<span data-i18n="rk.nav.settings"></span></a>
        <button type="button" class="rk-menu-item" data-rk-custom>${icon("palette")}<span data-i18n="rk.customize"></span></button>
        <a class="rk-menu-item" href="${href("pages/auth.html")}">${icon("logout")}<span data-i18n="rk.signout"></span></a>
      </div></div>`);

  // footer + phone tab bar
  const foot = h("footer", "rk-foot", `<span data-i18n="rk.license"></span>${credit()}`);
  const tabIds = o.tabs || ["dashboard", "calendar", "search", "kanban", "more"];
  const byId = Object.fromEntries(flat(nav).map((it) => [it.id, it]));
  const tabbar = h("nav", "rk-tabbar", tabIds.map((id) => id === "search"
    ? `<button type="button" class="orb" data-search data-i18n-title="search">${icon("search")}</button>`
    : id === "more" ? `<button type="button" class="rk-tab" data-more>${icon("dots")}<span data-i18n="more"></span></button>`
      : `<a class="rk-tab" href="${href(byId[id].href)}"${id === active ? ' aria-current="true"' : ""}>${icon(byId[id].ic)}<span data-i18n="${label(byId[id])}"></span></a>`).join(""));
  tabbar.setAttribute("aria-label", t("rk.menu"));

  body.prepend(side, top);
  main.after(foot); body.append(tabbar);

  // behaviour
  const pal = paletteFor(nav);
  const phone = () => matchMedia("(max-width:760px)").matches;
  top.querySelector(".rk-search").addEventListener("click", pal.open);
  tabbar.querySelector("[data-search]")?.addEventListener("click", pal.open);
  tabbar.querySelector("[data-more]")?.addEventListener("click", () => sheet(side, true));
  side.querySelector(".rk-side-close").addEventListener("click", () => sheet(side, false));
  top.querySelector(".rk-menu-btn").addEventListener("click", () => phone() ? sheet(side, true) : setPref("side", prefs().side === "rail" ? "full" : "rail"));
  side.querySelector(".rk-collapse").addEventListener("click", () => setPref("side", prefs().side === "rail" ? "full" : "rail"));
  controls(top.querySelector(".rk-top-ctl"), { custom: true });
  top.querySelectorAll(".rk-pop-wrap").forEach((w) => { const [b, p] = [w.querySelector("button"), w.querySelector(".rk-pop")]; if (b && p && !w.closest(".rk-controls")) popover(b, p); });
  top.querySelector("[data-rk-custom]").addEventListener("click", () => { closePops(); customizer().open(); });

  // notifications (red count: the one place red is allowed)
  const bell = top.querySelector(".rk-count"), ul = top.querySelector(".rk-notes ul");
  const drawNotes = () => {
    const unread = notes.filter((n) => !n.read).length;
    bell.textContent = unread ? num(unread) : ""; bell.hidden = !unread;
    ul.innerHTML = notes.map((n) => `<li class="${n.read ? "" : "new"}"><span class="ic">${icon(n.ic)}</span><span><b>${t(n.key, { n: num(n.n || 0) })}</b><small>${t("rk.ago", { n: num(n.min) })}</small></span>${n.read ? "" : '<i class="rk-dot"></i>'}</li>`).join("");
  };
  top.querySelector("[data-read]").addEventListener("click", () => { notes.forEach((n) => (n.read = true)); drawNotes(); });
  document.addEventListener("rk:lang", drawNotes); drawNotes();
  shellNotify = (n) => { notes.unshift({ read: false, min: 0, ...n }); notes.length = Math.min(notes.length, 6); drawNotes(); popNum(bell); };

  addEventListener("resize", () => { if (!phone() && side.classList.contains("open")) sheet(side, false); });
  side.addEventListener("click", (e) => { if (e.target.closest("a") && phone()) sheet(side, false); });

  hydrateIcons(); applyI18n(); mark(); apply();
  return { side, top, palette: pal, notify: (n) => shellNotify(n) };
}
let shellNotify = () => {};
/** push a notification into the shell bell: notify({ic:"calendar", key:"rk.n1"}) */
export const notify = (n) => shellNotify(n);

/* ------------------------------------------------------------------ site layout (horizontal menu) */
/**
 * Top-nav layout for sites: site({ links:[{href:"#features", key:"…"}], cta:{href, key}, brand:"rk.brand" })
 * Builds the sticky header (menu collapses into a sheet on phones) and, unless footer:false, the carpet-border footer.
 */
export function site(o = {}) {
  initPrefs();
  const links = o.links || [];
  const head = h("header", "rk-site-top", `<div class="rk-wrap">
    <a class="rk-site-brand" href="${href(o.home || "pages/landing.html")}">${logo()}<b data-i18n="${o.brand || "rk.brand"}"></b></a>
    <nav class="rk-hmenu">${links.map((l) => `<a href="${href(l.href)}" data-i18n="${l.key}"${l.active ? ' aria-current="page"' : ""}></a>`).join("")}</nav>
    <span class="rk-sp"></span><div class="rk-site-ctl"></div>
    ${o.cta ? `<a class="rk-btn primary rk-site-cta" href="${href(o.cta.href)}"><span data-i18n="${o.cta.key}"></span>${icon("arrow")}</a>` : ""}
    <button type="button" class="rk-icon-btn rk-burger" data-i18n-title="rk.menu">${icon("menu")}</button></div>`);
  const sh = h("aside", "rk-sheet", `<div class="rk-sheet-grip"></div><nav class="rk-sheet-nav">${links.map((l) => `<a href="${href(l.href)}" data-i18n="${l.key}"></a>`).join("")}</nav>
    ${o.cta ? `<a class="rk-btn primary block" href="${href(o.cta.href)}"><span data-i18n="${o.cta.key}"></span>${icon("arrow")}</a>` : ""}`);
  document.body.prepend(head); document.body.append(sh);
  controls(head.querySelector(".rk-site-ctl"));
  head.querySelector(".rk-burger").addEventListener("click", () => sheet(sh, true));
  sh.addEventListener("click", (e) => { if (e.target.closest("a")) sheet(sh, false); });
  // scroll state: header gets a hairline once the page moves
  const onScroll = () => head.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  // highlight the section in view
  const targets = links.map((l) => l.href.startsWith("#") && document.querySelector(l.href)).filter(Boolean);
  if (targets.length) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) head.querySelectorAll(".rk-hmenu a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach((x) => io.observe(x));
  }
  if (o.footer !== false) document.body.append(siteFooter(o.footerCols));
  hydrateIcons(); applyI18n(); mark(); apply();
  return { head, sheet: sh };
}
/** carpet-border footer: border motif band, link columns, credit line */
export function siteFooter(cols = [["rk.g.app", ["dashboard", "report", "calendar", "kanban"]], ["rk.g.account", ["profile", "settings", "pricing"]], ["rk.g.pages", ["landing", "auth", "gallery"]]]) {
  const by = Object.fromEntries(flat(NAV).map((i) => [i.id, i]));
  const f = h("footer", "rk-site-foot", `<rasa-motif kind="border" class="rk-site-band"></rasa-motif><div class="rk-wrap">
    <div class="rk-site-foot-grid">
      <div class="rk-site-foot-brand">${logo()}<b data-i18n="rk.brand"></b><small data-i18n="rk.brandSub"></small></div>
      ${cols.map(([g, ids]) => `<div class="rk-site-foot-col"><b data-i18n="${g}"></b>${ids.map((id) => `<a href="${href(by[id].href)}" data-i18n="${label(by[id])}"></a>`).join("")}</div>`).join("")}
    </div>
    <div class="rk-site-foot-line"><span data-i18n="rk.license"></span>${credit()}</div></div>`);
  return f;
}

/* ------------------------------------------------------------------ document layout (reports, articles) */
/**
 * Table-of-contents rail + scroll spy + reading progress for <div class="rk-doc">.
 * Chapters: <section class="rk-chapter" id="…"><h2 data-i18n="…">…</h2>. TOC host: <nav class="rk-toc">.
 * On phones the rail becomes a floating «فهرست» button that opens a sheet.
 */
export function docToc({ root = document.querySelector(".rk-doc"), toc = root?.querySelector(".rk-toc") } = {}) {
  if (!root || !toc) return;
  const chapters = [...root.querySelectorAll(".rk-chapter[id]")];
  const item = (c, i) => { const hd = c.querySelector("h2[data-i18n], h2 [data-i18n]"); return `<a href="#${c.id}"><span class="n num" data-num="${i + 1}"></span><span data-i18n="${hd?.dataset.i18n || ""}">${hd?.textContent || c.id}</span></a>`; };
  toc.innerHTML = `<b class="rk-toc-title" data-i18n="rk.toc"></b>${chapters.map(item).join("")}`;
  const sh = h("aside", "rk-sheet", `<div class="rk-sheet-grip"></div><nav class="rk-sheet-nav rk-toc">${chapters.map(item).join("")}</nav>`);
  const fab = h("button", "rk-toc-fab", `${icon("list")}<span data-i18n="rk.toc"></span>`); fab.type = "button";
  const bar = h("div", "rk-progress"); bar.setAttribute("aria-hidden", "true");
  document.body.append(sh, fab, bar);
  fab.addEventListener("click", () => sheet(sh, true));
  sh.addEventListener("click", (e) => { if (e.target.closest("a")) sheet(sh, false); });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    document.querySelectorAll(".rk-toc a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-35% 0px -60% 0px" });
  chapters.forEach((c) => io.observe(c));
  const prog = () => { const r = root.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); bar.style.transform = `scaleX(${p})`; };
  addEventListener("scroll", prog, { passive: true }); prog();
  applyI18n(); hydrateIcons();
}
