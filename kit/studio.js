// Rasa Kit · studio.js · the Prompt Studio logic (استودیو پرامپت). MIT.
// Pure module: no DOM work at import time, so it runs in the browser and in Node.
//   buildPrompt(state, "fa"|"en")  → the final prompt for an AI agent (Markdown text)
//   buildSpec(state)               → a compact Markdown design spec
//   buildJSON(state)               → the resolved spec as a JSON string
//   buildPreview(state, baseHref)  → srcdoc HTML of a mini page drawn with the real kit
//   encodeState / decodeState      → URL-hash sharing · normalize(state) · DEFAULT_STATE · PRESETS · OPTIONS · label()

const o = (id, ic, fa, ar, en, x = {}) => ({ id, ic, fa, ar, en, ...x });
const FENCE = "```";
// the owner's signature, as a designed pill (mirrors credit() in layout.js)
const CREDIT = '<span class="rk-credit" dir="ltr" lang="en" title="Made with ♥ by Maysam Tashakori"><span class="rk-credit-in"><span class="made">Made with</span><i class="heart" aria-hidden="true">♥</i><span class="by">by</span><b class="name">Maysam Tashakori</b></span><span class="sr">Made with love by Maysam Tashakori</span></span>';
const FA_D = "۰۱۲۳۴۵۶۷۸۹", AR_D = "٠١٢٣٤٥٦٧٨٩";
/** Latin digits → Persian (fa) or Arabic-Indic (ar) digits */
export const digitsFor = (s, l) => (l === "en" ? String(s) : String(s).replace(/[0-9]/g, (d) => (l === "ar" ? AR_D : FA_D)[d]));
const fd = (n) => digitsFor(n, "fa");

/* ------------------------------------------------------------------ options */
export const OPTIONS = {
  lang: [o("fa", "g:فا", "فارسی", "الفارسية", "Persian"), o("ar", "g:ع", "عربی", "العربية", "Arabic"),
    o("en", "g:En", "انگلیسی", "الإنجليزية", "English"), o("multi", "g:۳", "سه‌زبانه", "ثلاث لغات", "All three")],
  page: [
    o("landing", "rocket", "لندینگ", "صفحة هبوط", "Landing", { faL: "لندینگ", enL: "landing page" }),
    o("dashboard", "grid", "داشبورد", "لوحة تحكم", "Dashboard", { faL: "داشبورد مدیریتی", enL: "management dashboard" }),
    o("report", "chart", "گزارش", "تقرير", "Report", { faL: "گزارش تعاملی", enL: "interactive report" }),
    o("admin", "sliders", "پنل", "إدارة", "Admin", { faL: "پنل مدیریت", enL: "admin panel" }),
    o("store", "bag", "فروشگاه", "متجر", "Store", { faL: "فروشگاه آنلاین", enL: "storefront" }),
    o("booking", "calcheck", "رزرو", "حجز", "Booking", { faL: "فرایند رزرو نوبت", enL: "booking flow" }),
    o("auth", "lock", "ورود", "دخول", "Sign in", { faL: "صفحه ورود و ثبت‌نام", enL: "sign-in and sign-up page" }),
    o("pricing", "tag", "تعرفه", "الأسعار", "Pricing", { faL: "صفحه تعرفه‌ها", enL: "pricing page" }),
    o("portfolio", "image", "نمونه‌کار", "أعمال", "Portfolio", { faL: "صفحه نمونه‌کارها", enL: "portfolio" }),
    o("article", "doc", "مقاله", "مقال", "Article", { faL: "مقاله وبلاگ", enL: "blog article" }),
    o("e404", "compass", "۴۰۴", "٤٠٤", "404", { faL: "صفحه ۴۰۴", enL: "404 page" }),
  ],
  kind: [
    o("salon", "scissors", "سالن", "صالون", "Salon", { faL: "سالن زیبایی", enL: "beauty salon" }),
    o("clinic", "pulse", "کلینیک", "عيادة", "Clinic", { faL: "کلینیک", enL: "clinic" }),
    o("realestate", "home", "املاک", "عقارات", "Real estate", { faL: "مشاور املاک", enL: "real-estate agency" }),
    o("restaurant", "cup", "رستوران", "مطعم", "Restaurant", { faL: "رستوران و کافه", enL: "restaurant or café" }),
    o("education", "cap", "آموزش", "تعليم", "Education", { faL: "آموزشگاه", enL: "school or course platform" }),
    o("finance", "coins", "مالی", "مالية", "Finance", { faL: "شرکت یا گروه مالی", enL: "finance company or group" }),
    o("generic", "spark", "عمومی", "عام", "Generic", { faL: "کسب‌وکار", enL: "business" }),
  ],
  gender: [o("women", "flower", "بانوان", "نساء", "Women"), o("men", "diamond", "آقایان", "رجال", "Men"), o("mixed", "users", "هر دو", "مختلط", "Mixed")],
  tone: [o("formal", "", "رسمی", "رسمي", "Formal"), o("warm", "", "گرم", "دافئ", "Warm"), o("luxury", "", "لوکس", "فاخر", "Luxury"),
    o("minimal", "", "مینیمال", "بسيط", "Minimal"), o("bold", "", "جسور", "جريء", "Bold"), o("technical", "", "فنی", "تقني", "Technical")],
  palette: [
    o("rasa", "", "رسا", "رسا", "Rasa", { sw: ["#11644C", "#37EE94", "#FBCB2F"], faL: "سبز رسا با جرقه زرد", enL: "Rasa green with one yellow spark" }),
    o("isfahan", "", "اصفهان", "أصفهان", "Isfahan", { sw: ["#1f4fbf", "#1fb5b0", "#e7c66a"], faL: "لاجوردی، فیروزه‌ای و طلایی کاشی نقش جهان", enL: "lapis, turquoise and gold of Naqsh-e Jahan tiles" }),
    o("kerman", "", "کرمان", "كرمان", "Kerman", { sw: ["#9c2238", "#f4ead5", "#2b3f8f"], faL: "لاکی فرش، عاجی و نیلی", enL: "carpet crimson, ivory and indigo" }),
    o("night", "", "شب و زر", "ليل وذهب", "Night", { sw: ["#000000", "#d8b25a", "#f6e2a2"], faL: "مشکی واقعی و طلایی", enL: "true black and gold" }),
    o("men", "", "آقایان", "رجال", "Men", { sw: ["#1c2f5e", "#d8b25a", "#8aa4e0"], faL: "سرمه‌ای و طلایی", enL: "navy and gold" }),
    o("women", "", "بانوان", "نساء", "Women", { sw: ["#5a2550", "#e3c37a", "#e8a7c8"], faL: "بادمجانی و طلایی", enL: "aubergine and gold" }),
  ],
  theme: [o("light", "sun", "روشن", "فاتح", "Light"), o("dark", "moon", "تیره", "داكن", "Dark")],
  font: ["Vazirmatn", "Estedad", "Sahel", "Samim", "Shabnam", "Parastoo", "Tanha", "Gandom", "Noto Kufi Arabic", "Noto Naskh Arabic", "Markazi Text", "Amiri", "Outfit"],
  display: ["Vazirmatn", "Estedad", "Lalezar", "Reem Kufi", "Aref Ruqaa", "Noto Nastaliq", "Noto Kufi Arabic", "Markazi Text", "Outfit"],
  density: [o("compact", "dense", "فشرده", "مضغوط", "Compact"), o("cozy", "rows", "متعادل", "متوازن", "Cozy"), o("airy", "airy", "باز", "واسع", "Airy")],
  corners: [o("sharp", "sq0", "تیز", "حاد", "Sharp"), o("crisp", "sq1", "دقیق", "دقيق", "Crisp"), o("soft", "sq2", "نرم", "ناعم", "Soft")],
  motif: [
    o("toranj", "", "ترنج", "ترنج", "Toranj", { faL: "ترنج فرش", enL: "carpet medallion", centre: 1 }),
    o("shamseh", "", "شمسه", "شمسة", "Shamseh", { faL: "شمسه", enL: "sun rosette", centre: 1 }),
    o("shah-abbasi", "", "شاه‌عباسی", "شاه عباسي", "Shah-Abbasi", { faL: "گل شاه‌عباسی", enL: "Shah-Abbasi palmette", centre: 1 }),
    o("boteh", "", "بته", "بته", "Boteh", { faL: "بته‌جقه", enL: "paisley", centre: 1 }),
    o("leaf", "", "اسلیمی", "إسليمي", "Islimi", { faL: "برگ اسلیمی", enL: "islimi split leaf", centre: 1 }),
    o("khataei", "", "ختایی", "ختائي", "Khataei", { faL: "گل ختایی", enL: "khataei blossom", centre: 1 }),
    o("girih", "", "گره", "عقدة", "Girih", { faL: "گره‌چینی خاتم", enL: "khatam lattice" }),
    o("border", "", "حاشیه", "إطار", "Border", { faL: "حاشیه فرش", enL: "carpet border band" }),
    o("vine", "", "ساقه", "ساق", "Vine", { faL: "ساقه اسلیمی", enL: "islimi vine scroll" }),
  ],
  place: [o("hero", "layout", "هیرو", "الواجهة", "Hero"), o("dividers", "divider", "جداکننده", "فواصل", "Dividers"),
    o("backgrounds", "pattern", "پس‌زمینه", "خلفيات", "Backgrounds"), o("cards", "card", "کارت‌ها", "بطاقات", "Cards")],
  intensity: [o("subtle", "i1", "ملایم", "خفيف", "Subtle"), o("medium", "i2", "متوسط", "متوسط", "Medium"), o("bold", "i3", "پررنگ", "قوي", "Bold")],
  motion: [o("calm", "flat", "آرام", "هادئ", "Calm"), o("alive", "pulse", "زنده", "حي", "Alive"), o("cinematic", "film", "سینمایی", "سينمائي", "Cinematic")],
  d3: [o("none", "none", "بدون", "بدون", "None"), o("court", "cube", "حیاط کاشی", "فناء البلاط", "Tile court"),
    o("map", "map", "نقشه ایران", "خريطة إيران", "Iran map"), o("dome", "dome", "گنبد شمسه", "قبة الشمسة", "Shamseh dome")],
  section: [
    o("hero", "layout", "هیرو", "الواجهة", "Hero"), o("features", "grid4", "خدمات", "الخدمات", "Features"), o("kpi", "hash", "شاخص", "مؤشرات", "KPIs"),
    o("charts", "chart", "نمودار", "رسوم", "Charts"), o("calendar", "cal", "تقویم", "تقويم", "Calendar"), o("table", "table", "جدول", "جدول", "Table"),
    o("forms", "edit", "فرم", "نماذج", "Forms"), o("pricing", "tag", "تعرفه", "الأسعار", "Pricing"), o("testimonials", "quote", "نظرها", "آراء", "Reviews"),
    o("faq", "help", "پرسش", "أسئلة", "FAQ"), o("ai", "sparkles", "دستیار", "مساعد", "AI"), o("footer", "footer", "فوتر", "التذييل", "Footer"),
    o("tabbar", "phone", "نوار پایین", "شريط سفلي", "Tab bar"), o("cmdk", "command", "پالت فرمان", "لوحة أوامر", "Ctrl K"),
  ],
  chart: [o("bars", "bars", "ستونی", "أعمدة", "Bars"), o("rose", "rose", "گل‌برگ", "وردة", "Rose"), o("radial", "radial", "شعاعی", "شعاعي", "Radial"),
    o("flow", "flow", "جریان", "تدفق", "Flow"), o("heat", "heat", "حرارتی", "حراري", "Heat")],
  stack: [o("html", "code", "HTML", "HTML", "HTML"), o("react", "atom", "React", "React", "React"), o("offline", "file", "تک‌فایل", "ملف واحد", "One file")],
};
const SECTION_ORDER = OPTIONS.section.map((x) => x.id);
const find = (group, id) => OPTIONS[group].find((x) => x.id === id);
/** UI label of an option in a language */
export const label = (group, id, l = "fa") => find(group, id)?.[l] ?? id;

/* built-in must-have / must-avoid chips (from RULES.md); custom chips are stored as plain text */
export const RULE_CHIPS = {
  must: {
    symmetric: ["کارت‌های متقارن", "بطاقات متناظرة", "Symmetric cards"],
    noScroll: ["بدون اسکرول افقی", "بلا تمرير أفقي", "Zero sideways scroll"],
    digits: ["ارقام فارسی", "أرقام اللغة", "Native digits"],
    zwnj: ["نیم‌فاصله", "نصف مسافة", "ZWNJ"],
    themes: ["هر دو تم", "السمتان", "Both themes"],
    crisp: ["گوشه تیز", "زوايا حادة", "Crisp corners"],
    brand: ["فقط رنگ برند", "ألوان الهوية", "Brand colours only"],
    periods: ["دوره هر عدد", "فترة كل رقم", "Every number has a period"],
    selfHost: ["بدون CDN", "بلا CDN", "Self-hosted"],
    phone: ["طراحی موبایل", "تصميم الجوال", "Designed for phones"],
  },
  avoid: {
    hScroll: ["اسکرول افقی", "تمرير أفقي", "Sideways scroll"],
    sweeps: ["نور و برق متحرک", "لمعان متحرك", "Shine sweeps"],
    bubbly: ["گوشه خیلی گرد", "زوايا مستديرة جدا", "Bubbly corners"],
    redBlocks: ["بلوک قرمز و زرد", "كتل حمراء وصفراء", "Red or yellow blocks"],
    dropdowns: ["دراپ‌داون برای ۲ تا ۵ گزینه", "قوائم منسدلة قصيرة", "Dropdowns for 2–5 options"],
    helper: ["متن توضیحی", "نص توضيحي", "Helper paragraphs"],
    emDash: ["خط تیره بلند", "الشرطة الطويلة", "Em dashes"],
    letters: ["انیمیشن حرف‌به‌حرف", "تحريك حرف بحرف", "Letter-by-letter animation"],
    oneSided: ["کارت یک‌طرفه", "بطاقة بنصف فارغ", "One-sided cards"],
    fantasy: ["افکت فانتزی", "مؤثرات خيالية", "Fantasy effects"],
    eyebrows: ["تیترک انگلیسی", "عناوين إنجليزية صغيرة", "English eyebrows"],
    cdn: ["CDN", "CDN", "CDN links"],
  },
};
const chipText = (kind, v, l) => {
  if (!v.startsWith("@")) return v;
  const row = RULE_CHIPS[kind][v.slice(1)];
  return row ? row[{ fa: 0, ar: 1, en: 2 }[l] ?? 0] : v.slice(1);
};
export const chipLabel = chipText;

/* ------------------------------------------------------------------ state */
const PAGE_SECTIONS = {
  landing: ["hero", "features", "kpi", "testimonials", "faq", "footer", "tabbar"],
  dashboard: ["kpi", "charts", "table", "calendar", "ai", "tabbar", "cmdk"],
  report: ["hero", "kpi", "charts", "table", "footer"],
  admin: ["kpi", "table", "forms", "calendar", "tabbar", "cmdk"],
  store: ["hero", "features", "testimonials", "faq", "footer", "tabbar", "cmdk"],
  booking: ["hero", "calendar", "forms", "faq", "tabbar"],
  auth: ["hero", "forms"],
  pricing: ["hero", "pricing", "testimonials", "faq", "footer"],
  portfolio: ["hero", "features", "testimonials", "footer"],
  article: ["hero", "footer"],
  e404: ["hero"],
};
/** the sections a page type starts with */
export const sectionsFor = (page) => [...(PAGE_SECTIONS[page] || PAGE_SECTIONS.landing)];

export const DEFAULT_STATE = Object.freeze({
  v: 1, lang: "fa", page: "landing", kind: "salon", gender: "women", tone: ["warm", "minimal"], audience: "",
  palette: "women", custom: "", theme: "light", font: "Vazirmatn", display: "Vazirmatn", density: "cozy", corners: "crisp",
  motifs: ["toranj", "vine", "border"], place: ["hero", "dividers"], intensity: "medium", motion: "alive", d3: "none",
  sections: sectionsFor("landing"), charts: ["bars", "rose"], brand: "", logo: "", notes: "",
  must: ["@symmetric", "@noScroll", "@digits", "@zwnj", "@themes", "@periods"],
  avoid: ["@hScroll", "@sweeps", "@bubbly", "@redBlocks", "@dropdowns", "@helper", "@emDash", "@letters"],
  stack: "html",
});

const pick = (group, v, d) => (OPTIONS[group].some((x) => (x.id ?? x) === v) ? v : d);
const pickMany = (group, arr, d) => (Array.isArray(arr) ? arr.filter((v) => OPTIONS[group].some((x) => x.id === v)) : [...d]);
const text = (v, max = 600) => (typeof v === "string" ? v.slice(0, max) : "");
/** fill gaps and drop unknown values: always returns a complete, safe state */
export function normalize(s = {}) {
  const D = DEFAULT_STATE;
  const fonts = (v, list, d) => (list.includes(v) ? v : d);
  const chips = (arr, d) => (Array.isArray(arr) ? arr.filter((x) => typeof x === "string" && x.trim()).map((x) => x.slice(0, 80)).slice(0, 30) : [...d]);
  return {
    v: 1, lang: pick("lang", s.lang, D.lang), page: pick("page", s.page, D.page), kind: pick("kind", s.kind, D.kind),
    gender: pick("gender", s.gender, D.gender), tone: pickMany("tone", s.tone, D.tone), audience: text(s.audience, 200),
    palette: pick("palette", s.palette, D.palette), custom: /^#[0-9a-f]{6}$/i.test(s.custom || "") ? s.custom.toLowerCase() : "",
    theme: pick("theme", s.theme, D.theme), font: fonts(s.font, OPTIONS.font, D.font), display: fonts(s.display, OPTIONS.display, D.display),
    density: pick("density", s.density, D.density), corners: pick("corners", s.corners, D.corners),
    motifs: pickMany("motif", s.motifs, D.motifs), place: pickMany("place", s.place, D.place), intensity: pick("intensity", s.intensity, D.intensity),
    motion: pick("motion", s.motion, D.motion), d3: pick("d3", s.d3, D.d3),
    sections: SECTION_ORDER.filter((id) => (Array.isArray(s.sections) ? s.sections : D.sections).includes(id)),
    charts: pickMany("chart", s.charts, D.charts), brand: text(s.brand, 80), logo: text(s.logo, 300), notes: text(s.notes, 2000),
    must: chips(s.must, D.must), avoid: chips(s.avoid, D.avoid), stack: pick("stack", s.stack, D.stack),
  };
}

/* URL-hash sharing: only keys that differ from the default, JSON → UTF-8 → base64url */
const b64e = (str) => { const b = new TextEncoder().encode(str); let s = ""; b.forEach((x) => (s += String.fromCharCode(x))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const b64d = (str) => { const s = atob(str.replace(/-/g, "+").replace(/_/g, "/")); return new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0))); };
/** studio state → a short URL-safe hash */
export function encodeState(state) {
  const s = normalize(state), out = {};
  for (const k in s) if (JSON.stringify(s[k]) !== JSON.stringify(DEFAULT_STATE[k])) out[k] = s[k];
  return b64e(JSON.stringify(out));
}
/** URL hash → studio state (null when invalid) */
export function decodeState(hash) {
  try { return normalize({ ...DEFAULT_STATE, ...JSON.parse(b64d(String(hash).replace(/^#?(s=)?/, ""))) }); } catch { return null; }
}

/* ------------------------------------------------------------------ presets */
export const PRESETS = [
  { id: "salon", ic: "flower", fa: "لندینگ سالن زنانه", ar: "صفحة صالون نسائي", en: "Women's salon landing",
    state: { page: "landing", kind: "salon", gender: "women", palette: "women", theme: "light", tone: ["warm", "luxury"], display: "Vazirmatn",
      motifs: ["toranj", "khataei", "vine", "border"], place: ["hero", "dividers", "cards"], intensity: "medium", motion: "alive",
      sections: ["hero", "features", "kpi", "calendar", "pricing", "testimonials", "faq", "footer", "tabbar"], stack: "html" } },
  { id: "dash", ic: "grid", fa: "داشبورد مدیریتی", ar: "لوحة إدارية", en: "Management dashboard",
    state: { page: "dashboard", kind: "finance", palette: "rasa", theme: "dark", tone: ["formal", "minimal"], motifs: ["shamseh", "girih"],
      place: ["dividers", "backgrounds"], intensity: "subtle", motion: "alive", sections: ["kpi", "charts", "table", "calendar", "ai", "tabbar", "cmdk"],
      charts: ["bars", "radial", "heat", "flow"], stack: "react" } },
  { id: "report", ic: "chart", fa: "گزارش تعاملی", ar: "تقرير تفاعلي", en: "Interactive report",
    state: { page: "report", kind: "finance", palette: "night", theme: "dark", tone: ["formal", "luxury"], motifs: ["toranj", "shamseh", "border"],
      place: ["hero", "dividers"], intensity: "medium", motion: "cinematic", d3: "map", sections: ["hero", "kpi", "charts", "table", "footer"],
      charts: ["bars", "rose", "flow"], stack: "offline" } },
  { id: "store", ic: "bag", fa: "فروشگاه", ar: "متجر", en: "Storefront",
    state: { page: "store", kind: "generic", palette: "isfahan", theme: "light", tone: ["warm", "bold"], motifs: ["shamseh", "girih", "border"],
      place: ["hero", "backgrounds", "cards"], intensity: "subtle", motion: "alive", sections: ["hero", "features", "pricing", "testimonials", "faq", "footer", "tabbar", "cmdk"],
      stack: "react" } },
];
/** a starter preset merged over the default state */
export const presetState = (p) => normalize({ ...DEFAULT_STATE, ...p.state });

/* ------------------------------------------------------------------ content banks */
// [fa, ar, en, value, decimals, unit] — unit: "" | "%" | "of5" | "min" | "m"
const KPIS = {
  salon: [["رزرو امروز", "حجوزات اليوم", "Bookings today", 342, 0, ""], ["مشتری تازه", "عملاء جدد", "New clients", 1284, 0, ""], ["رضایت", "الرضا", "Rating", 4.8, 1, "of5"], ["ظرفیت پر", "الإشغال", "Capacity filled", 76, 0, "%"]],
  clinic: [["ویزیت امروز", "زيارات اليوم", "Visits today", 128, 0, ""], ["زمان انتظار", "وقت الانتظار", "Wait time", 14, 0, "min"], ["رضایت", "الرضا", "Satisfaction", 4.7, 1, "of5"], ["نوبت آزاد", "مواعيد متاحة", "Free slots", 22, 0, ""]],
  realestate: [["آگهی فعال", "إعلانات نشطة", "Active listings", 486, 0, ""], ["بازدید هفته", "زيارات الأسبوع", "Visits this week", 312, 0, ""], ["قرارداد ماه", "عقود الشهر", "Deals this month", 38, 0, ""], ["قیمت متر", "سعر المتر", "Price per m²", 94, 0, "m"]],
  restaurant: [["سفارش امروز", "طلبات اليوم", "Orders today", 418, 0, ""], ["میانگین فاکتور", "متوسط الفاتورة", "Average bill", 1.6, 1, "m"], ["میز پر", "الطاولات المشغولة", "Tables filled", 82, 0, "%"], ["امتیاز", "التقييم", "Rating", 4.6, 1, "of5"]],
  education: [["دانشجو", "طلاب", "Learners", 2140, 0, ""], ["حضور", "الحضور", "Attendance", 91, 0, "%"], ["تکمیل دوره", "إكمال الدورة", "Completion", 68, 0, "%"], ["رضایت", "الرضا", "Satisfaction", 4.5, 1, "of5"]],
  finance: [["درآمد", "الإيرادات", "Revenue", 842, 0, "m"], ["حاشیه سود", "هامش الربح", "Profit margin", 18, 0, "%"], ["بازده سرمایه", "العائد على الحقوق", "ROE", 24, 0, "%"], ["نقدینگی", "السيولة", "Cash", 126, 0, "m"]],
  generic: [["کاربر فعال", "مستخدمون نشطون", "Active users", 12400, 0, ""], ["درآمد", "الإيرادات", "Revenue", 386, 0, "m"], ["نرخ تبدیل", "معدل التحويل", "Conversion", 4.2, 1, "%"], ["رضایت", "الرضا", "Satisfaction", 4.7, 1, "of5"]],
};
// [fa, ar, en, icon]
const FEATURES = {
  salon: [["کوتاهی", "قص", "Haircut", "scissors"], ["رنگ", "صبغة", "Colour", "drop"], ["ناخن", "أظافر", "Nails", "flower"], ["پوست", "بشرة", "Skin", "spark"]],
  clinic: [["ویزیت", "كشف", "Visit", "pulse"], ["آزمایش", "تحاليل", "Lab", "drop"], ["نوبت", "موعد", "Booking", "calcheck"], ["پرونده", "ملف", "Records", "doc"]],
  realestate: [["خرید", "شراء", "Buy", "home"], ["اجاره", "إيجار", "Rent", "key"], ["کارشناسی", "تقييم", "Valuation", "chart"], ["بازدید", "زيارة", "Visit", "calcheck"]],
  restaurant: [["منو", "القائمة", "Menu", "doc"], ["ارسال", "توصيل", "Delivery", "bag"], ["رزرو میز", "حجز طاولة", "Tables", "calcheck"], ["مراسم", "مناسبات", "Events", "spark"]],
  education: [["دوره‌ها", "دورات", "Courses", "cap"], ["استادها", "أساتذة", "Teachers", "users"], ["برنامه", "الجدول", "Schedule", "cal"], ["مدرک", "شهادة", "Certificate", "doc"]],
  finance: [["درآمد", "إيرادات", "Revenue", "coins"], ["هزینه", "تكاليف", "Cost", "chart"], ["نقدینگی", "سيولة", "Cash", "drop"], ["ریسک", "مخاطر", "Risk", "pulse"]],
  generic: [["سرعت", "سرعة", "Speed", "rocket"], ["امنیت", "أمان", "Security", "lock"], ["پشتیبانی", "دعم", "Support", "users"], ["قیمت", "سعر", "Price", "tag"]],
};
const TABLE_COLS = {
  salon: ["مشتری، خدمت، آرایشگر، ساعت، وضعیت", "client, service, stylist, time, status"],
  clinic: ["بیمار، پزشک، نوبت، بیمه، وضعیت", "patient, doctor, slot, insurance, status"],
  realestate: ["ملک، محله، متراژ، قیمت، مشاور", "property, area, size, price, agent"],
  restaurant: ["سفارش، میز، اقلام، مبلغ، وضعیت", "order, table, items, amount, status"],
  education: ["دانشجو، دوره، حضور، نمره، وضعیت", "learner, course, attendance, score, status"],
  finance: ["شرکت، درآمد، سود، حاشیه، روند", "company, revenue, profit, margin, trend"],
  generic: ["نام، دسته، تاریخ، مبلغ، وضعیت", "name, category, date, amount, status"],
};
const CHART_BRIEF = {
  bars: ["`bars`: روند این دوره در برابر دوره قبل (خط‌چین)", "`bars`: this period against the previous one (dashed line)"],
  rose: ["`rose`: سهم هر دسته", "`rose`: share by category"],
  radial: ["`radialBars`: پنج مورد برتر به ترتیب", "`radialBars`: top five, ranked"],
  flow: ["`flow` (سنکی): مسیر از کانال تا پرداخت", "`flow` (sankey): the path from channel to payment"],
  heat: ["`heatGrid`: ساعت‌های شلوغ، روز هفته در برابر ساعت", "`heatGrid`: busy hours, weekday against hour"],
};

/* ------------------------------------------------------------------ prompt */
const L2 = (l, fa, en) => (l === "fa" ? fa : en);
const list = (arr, l) => (l === "fa" ? arr.join("، ") : arr.join(", "));
const optL = (group, id, l) => { const x = find(group, id); return x ? (l === "fa" ? x.faL || x.fa : x.enL || x.en.toLowerCase()) : id; };
const fontStack = (f) => (f === "Outfit" ? `"Outfit","Vazirmatn",system-ui,sans-serif` : `"${f}","Vazirmatn",system-ui,sans-serif`);
const R = { sharp: [".375rem", ".5rem", ".625rem", ".75rem"], crisp: [".75rem", ".875rem", "1rem", "1.25rem"], soft: ["1rem", "1.125rem", "1.375rem", "1.625rem"] };
const PAD = { compact: ["10px", "16px", "40px"], cozy: ["14px", "20px", "64px"], airy: ["18px", "28px", "96px"] };
const INT = { subtle: [".06", "1"], medium: [".11", "2"], bold: [".16", "3"] };

/** the CSS a page needs on top of the kit for these choices */
export function overridesCSS(s) {
  const lines = [];
  const root = [];
  if (s.font !== "Vazirmatn") root.push(`--font:${fontStack(s.font)};`);
  if (s.display !== "Vazirmatn") root.push(`--font-display:${fontStack(s.display)};`);
  if (s.corners !== "crisp") { const r = R[s.corners]; root.push(`--r-in:${r[0]}; --r-tile:${r[1]}; --r-card:${r[2]}; --r-hero:${r[3]};`); }
  if (root.length) lines.push(`:root{ ${root.join(" ")} }`);
  if (s.custom) {
    const c = s.custom;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), ink = 0.2126 * r + 0.7152 * g + 0.0722 * b > 150 ? "#111" : "#fff";
    lines.push(`html[data-palette][data-theme]{ --pri:${c}; --pri-ink:${ink}; --on-live:${ink}; --pri-2:color-mix(in oklch,${c} 72%,#fff); --live-1:color-mix(in oklch,${c} 70%,#fff); --live-2:${c}; --live-3:color-mix(in oklch,${c} 70%,#000); --night-1:color-mix(in oklch,${c} 35%,#000); --night-2:color-mix(in oklch,${c} 70%,#000); }`);
  }
  return lines.join("\n");
}

function snippet(s, l) {
  const hasCharts = s.sections.includes("charts"), has3d = s.d3 !== "none", lang = s.lang === "multi" ? "fa" : s.lang;
  const dir = lang === "en" ? "ltr" : "rtl";
  const css = overridesCSS(s);
  const imports = [`import "./kit/islimi.js";`];
  if (s.sections.includes("calendar")) imports.push(`import "./kit/calendar.js";`);
  imports.push(`import { initLang${s.lang === "multi" ? ", setLang, register" : ""} } from "./kit/i18n.js";`);
  imports.push(`import { reveal, countUp, pop, toast${s.motion === "cinematic" ? ", scrollWords, themeReveal" : ""} } from "./kit/motion.js";`);
  if (s.sections.includes("cmdk")) imports.push(`import { commandPalette } from "./kit/palette.js";`);
  const body = [`initLang("${lang}");`];
  if (s.font !== "Vazirmatn") body.push(`// i18n.js sets --font per language: re-apply the chosen face after it\nconst face = () => document.documentElement.style.setProperty("--font", '${fontStack(s.font)}');\nface(); document.addEventListener("rk:lang", face);`);
  body.push("reveal();");
  if (hasCharts) body.push(`addEventListener("load", async () => {\n  const C = await import("./kit/charts.js");\n  // ${s.charts.map((c) => ({ bars: "C.bars(el, labels, values, compare)", rose: "C.rose(el, items)", radial: "C.radialBars(el, items)", flow: "C.flow(el, nodes, links)", heat: "C.heatGrid(el, rows, cols, data)" })[c]).join(" · ")}\n});`);
  if (s.d3 === "court") body.push(`// 3D: lazy-load when visible\nnew IntersectionObserver(async ([e], io) => { if (!e.isIntersecting) return; io.disconnect();\n  const { tileCourt } = await import("./kit/scene3d.js"); await tileCourt(document.querySelector("#court")); }).observe(document.querySelector("#court"));`);
  if (s.stack === "react") {
    return [
      L2(l, "پوشه‌های `kit/`، `vendor/` و فقط فونت‌های استفاده‌شده از `fonts/` را در `public/rasa-kit/` کپی کن.", "Copy `kit/`, `vendor/` and only the font files you use from `fonts/` into `public/rasa-kit/`."),
      "",
      FENCE + "tsx",
      `// app/layout.tsx`,
      `<html lang="${lang}" dir="${dir}" data-theme="${s.theme}" data-palette="${s.palette}">`,
      `  <head>`,
      `    <link rel="stylesheet" href="/rasa-kit/fonts/fonts.css" />`,
      `    <link rel="stylesheet" href="/rasa-kit/kit/tokens.css" />`,
      `    <link rel="stylesheet" href="/rasa-kit/kit/kit.css" />`,
      hasCharts ? `    <script src="/rasa-kit/vendor/echarts.min.js" defer />` : null,
      has3d ? `    <script type="importmap" dangerouslySetInnerHTML={{ __html: '{"imports":{"three":"/rasa-kit/vendor/three.module.min.js"}}' }} />` : null,
      `  </head>`,
      `  <body${s.sections.includes("tabbar") ? ' className="has-tabbar"' : ""}><RasaKitBoot />{children}</body>`,
      `</html>`,
      ``,
      `// components/rasa-kit-boot.tsx`,
      `"use client";`,
      `import { useEffect } from "react";`,
      `const load = (p: string) => import(/* webpackIgnore: true */ p);`,
      `export function RasaKitBoot() {`,
      `  useEffect(() => {`,
      `    load("/rasa-kit/kit/islimi.js");${s.sections.includes("calendar") ? `\n    load("/rasa-kit/kit/calendar.js");` : ""}`,
      `    load("/rasa-kit/kit/i18n.js").then((m) => m.initLang("${lang}"));`,
      `    load("/rasa-kit/kit/motion.js").then((m) => m.reveal());`,
      `  }, []);`,
      `  return null;`,
      `}`,
      ``,
      `// types: custom elements in JSX`,
      `declare module "react" { namespace JSX { interface IntrinsicElements { "rasa-motif": any; "rasa-calendar": any } } }`,
      FENCE,
      css ? "\n" + L2(l, "این بلوک را بعد از `tokens.css` بگذار (مثلاً در `globals.css`):", "Put this after `tokens.css` (for example in `globals.css`):") + "\n\n" + FENCE + "css\n" + css + "\n" + FENCE : "",
      hasCharts ? "\n" + L2(l, "هر نمودار یک کامپوننت کلاینت با `ref` است: در `useEffect` تابع `charts.js` را صدا بزن و موقع unmount نمودار را `dispose` کن.", "Each chart is a client component with a `ref`: call the `charts.js` preset in `useEffect` and `dispose()` it on unmount.") : "",
    ].filter((x) => x !== null).join("\n");
  }
  const html = [
    FENCE + "html",
    `<!DOCTYPE html>`,
    `<html lang="${lang}" dir="${dir}" data-theme="${s.theme}" data-palette="${s.palette}">`,
    `<head>`,
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`,
    `<link rel="stylesheet" href="fonts/fonts.css">`,
    `<link rel="stylesheet" href="kit/tokens.css">`,
    `<link rel="stylesheet" href="kit/kit.css">`,
    hasCharts ? `<script src="vendor/echarts.min.js" defer></script>` : null,
    has3d ? `<script type="importmap">{ "imports": { "three": "./vendor/three.module.min.js" } }</script>` : null,
    css ? `<style>\n${css}\n</style>` : null,
    `</head>`,
    `<body${s.sections.includes("tabbar") ? ' class="has-tabbar"' : ""}>`,
    `  <!-- sections, in the order below -->`,
    `<script type="module">`,
    ...imports,
    ...body,
    `</script>`,
    `</body>`,
    `</html>`,
    FENCE,
  ].filter((x) => x !== null).join("\n");
  if (s.stack === "offline") {
    return html + "\n\n" + L2(l,
      "خروجی نهایی یک فایل HTML تنها و بدون اینترنت است: `tokens.css` و `kit.css` را داخل `<style>` بگذار، ماژول‌های JS را در یک `<script type=\"module\">` ادغام کن (بدون import)، فقط یک یا دو فونت استفاده‌شده را به شکل base64 در `@font-face` بگذار" + (hasCharts ? "، `echarts.min.js` را هم inline کن" : "") + (has3d ? "، three.js را هم inline کن" : "") + ". فایل باید با دوبار کلیک (file://) باز شود و زیر حدود ۳ مگابایت بماند.",
      "The final output is ONE offline HTML file: inline `tokens.css` and `kit.css` in a `<style>`, merge the JS modules into one `<script type=\"module\">` (no imports), embed only the one or two fonts you use as base64 `@font-face`" + (hasCharts ? ", inline `echarts.min.js`" : "") + (has3d ? ", inline three.js" : "") + ". It must open by double-click (file://) and stay under about 3 MB.");
  }
  return L2(l, "صفحه را روی یک سرور محلی باز کن (ماژول‌ها از file:// بار نمی‌شوند). اسکلت:", "Serve over http (ES modules do not load from file://). Skeleton:") + "\n\n" + html;
}

function heroBrief(s, l) {
  const k = optL("kind", s.kind, l), b = s.brand || (l === "fa" ? "نام برند" : "the brand name");
  const H = {
    landing: [`نام «${b}» و یک وعده کوتاه برای ${k}، دکمه اصلی و یک دکمه دوم`, `“${b}” and one short promise for the ${k}, a primary button and one secondary`],
    dashboard: ["نوار باریک بالای صفحه: عنوان، انتخاب بازه شمسی و یک نقطه زنده. هیروی تبلیغاتی نگذار", "a slim top band: title, Jalali period picker and one live dot. No marketing hero"],
    report: ["جلد گزارش: عنوان رسمی، دوره گزارش و سه عدد اصلی", "report cover: formal title, the reporting period and three headline numbers"],
    admin: ["نوار باریک: عنوان، جست‌وجو (Ctrl+K) و دکمه اقدام اصلی", "a slim band: title, search (Ctrl+K) and the main action button"],
    store: ["محصول یا مجموعه شاخص با قیمت به‌عنوان عدد بزرگ و دکمه «افزودن به سبد»", "a featured product or collection, price as the big number, and Add to cart"],
    booking: ["وعده خدمت و قدم اول رزرو که همان‌جا دیده شود", "the service promise with the first booking step already visible"],
    auth: ["دو نیمه: یک نیمه نقش ایرانی، نیمه دیگر کارت ورود. در موبایل نقش به یک نوار کوچک تبدیل می‌شود", "split screen: one half the motif, the other the sign-in card. On phones the motif becomes a small band"],
    pricing: ["عنوان کوتاه و سوییچ ماهانه و سالانه", "a short title and a monthly/yearly switch"],
    portfolio: ["نام، نقش و یک کار شاخص", "name, role and one featured work"],
    article: ["عنوان، نویسنده، تاریخ شمسی، زمان مطالعه و نقش جلد. بدنه مقاله با عرض خواندنی (حدود ۶۸ کاراکتر)، تیترهای کوتاه و نقل‌قول در «»", "title, author, date, reading time and a cover motif. The body at a readable width (about 68 characters), short headings, quotes in guillemets"],
    e404: ["عدد ۴۰۴ با ارقام زبان صفحه وسط یک ترنج، یک خط کوتاه و دکمه بازگشت به خانه", "a big 404 in the page's digits inside a toranj, one short line, and a Back home button"],
  }[s.page];
  return L2(l, `یک ایده قوی: ${H[0]}. تیتر یک تا سه کلمه با یک کلمه در گرادیان (\`.rk-grad\`).`, `One strong idea: ${H[1]}. Title of 1–3 words with one word in the gradient (\`.rk-grad\`).`);
}

function sectionBrief(id, s, l) {
  const k = KPIS[s.kind], f = FEATURES[s.kind];
  const kpiNames = k.map((x) => (l === "fa" ? x[0] : x[2]));
  const B = {
    hero: () => heroBrief(s, l),
    features: () => L2(l, `چهار کاشی متقارن (۴ در دسکتاپ، ۲×۲ در موبایل): مربع آیکن، عنوان یک تا سه کلمه، یک خط کوتاه. برای ${optL("kind", s.kind, l)}: ${list(f.map((x) => x[0]), l)}.`,
      `Four symmetric tiles (4 across on desktop, 2×2 on phones): icon square, a 1–3 word title, one short line. For the ${optL("kind", s.kind, l)}: ${list(f.map((x) => x[2]), l)}.`),
    kpi: () => L2(l, `حداکثر چهار کارت \`.rk-kpi\` متقارن: ${list(kpiNames, l)}. هر کارت: آیکن، برچسب، عدد بزرگ با count-up، واحد، و مقایسه‌ای که دوره‌اش را می‌گوید، مثل «▲ ۱۲٪ در برابر آبان». کارت \`.split\` فقط وقتی هر دو نیمه محتوا دارند (عدد و حلقه).`,
      `At most four symmetric \`.rk-kpi\` cards: ${list(kpiNames, l)}. Each: icon, label, big number with count-up, unit, and a comparison that names its period, e.g. “▲ 12% vs November”. Use \`.split\` only when both halves carry content (number and ring).`),
    charts: () => L2(l, `هر نمودار جواب یک پرسش است، در \`.rk-bento\` با خانه‌های هم‌اندازه‌نبودن: ${list(s.charts.map((c) => CHART_BRIEF[c][0]), l)}. هر نمودار عنوان رسمی کوتاه و خط واحد و دوره دارد (مثل «میلیون تومان · آذر ۱۴۰۵»). رنگ سری‌ها فقط از برند؛ قرمز در نمودار ممنوع.`,
      `Each chart answers one question, in a \`.rk-bento\` with cells of different sizes: ${list(s.charts.map((c) => CHART_BRIEF[c][1]), l)}. Every chart has a short formal title, a unit line and its period (e.g. “million toman · Azar 1405”). Series colours come from the brand only; no red in charts.`),
    calendar: () => L2(l, "تقویم `<rasa-calendar mode=\"range\">` برای انتخاب بازه، یا حالت heat برای بار هر روز. تعطیلی‌ها با یک نقطه قرمز کوچک.", "`<rasa-calendar mode=\"range\">` for picking a range, or heat mode for load per day. Holidays get one small red dot."),
    table: () => L2(l, `جدول پیشرفته: جست‌وجو، مرتب‌سازی، چیپ فیلتر، انتخاب ستون، خروجی. ستون‌ها: ${TABLE_COLS[s.kind][0]}. در موبایل هر ردیف کارت می‌شود؛ اسکرول افقی هرگز. وضعیت با کلمه، نه فقط رنگ.`,
      `Advanced data table: search, sort, filter chips, column picker, export. Columns: ${TABLE_COLS[s.kind][1]}. On phones each row becomes a card; never sideways scroll. Status is a word, not only a colour.`),
    forms: () => L2(l, "فرم طراحی‌شده: هر فیلد `.rk-field` (مربع آیکن، برچسب ریز، مقدار بزرگ، واحد). دو تا پنج گزینه با `.rk-tiles`، بیشتر با چیپ. یک قدم روی صفحه، کارت خلاصه زنده کنارش، هیچ قدمی از قبل تیک نخورده. دکمه ثبت تمام‌عرض با آیکن و یک کلمه و `type=\"submit\"`.",
      "Designed forms: every field is `.rk-field` (icon square, tiny label, big value, unit). 2–5 choices as `.rk-tiles`, more as chips. One step on screen, a live summary card beside it, no step pre-ticked. Submit is full width with an icon and one word, `type=\"submit\"`."),
    pricing: () => L2(l, "حداکثر سه پلن در کارت‌های متقارن؛ پلن وسط روی گرادیان زنده. قیمت عدد قهرمان با واحد. سوییچ ماهانه و سالانه. فهرست امکانات با تیک و تعداد ردیف برابر در هر کارت.", "At most three plans as symmetric cards; the middle one on the live gradient. Price is the hero number with its unit. A monthly/yearly switch. Feature lists with ticks and the same row count in every card."),
    testimonials: () => L2(l, "سه یا چهار نظر کوتاه در «» با نام، نقش و یک نقش کوچک. تعداد زوج یا پرکننده ردیف. اسلایدر افقی نه؛ اگر چرخش لازم است، محو و ظاهر شدن.", "Three or four short quotes with name, role and a small motif. Counts that fill rows. No sideways slider; if they rotate, cross-fade."),
    faq: () => L2(l, "پنج تا هفت پرسش با `details/summary`، هر بار یکی باز، پاسخ یک تا دو خط.", "Five to seven questions as `details/summary`, one open at a time, answers of one or two lines."),
    ai: () => L2(l, "کارت دستیار: سه پرسش پیشنهادی به شکل دکمه، پاسخ با `typeInto()` تایپ شود. فعلاً پاسخ نمایشی؛ بعداً Claude API از مسیر سرور (کلید هرگز در صفحه نباشد).", "Assistant card: three suggested questions as buttons, the answer typed with `typeInto()`. Demo answers for now; later the Claude API behind a server route (never a key in the page)."),
    footer: () => L2(l, "نوار حاشیه فرش (`border`) در بالا، نام برند، سه ستون لینک، و امضای «Made with ♥ by Maysam Tashakori» به شکل یک نشان گرد (`.rk-credit`)، نه کد خام.", "A carpet `border` band on top, the brand, three link columns, and the signature «Made with ♥ by Maysam Tashakori» as a small pill (`.rk-credit`), never raw JSX."),
    tabbar: () => L2(l, "نوار پایین موبایل `.rk-tabbar`: حداکثر پنج تب، گوی وسط برای جست‌وجو یا اقدام اصلی، `body.has-tabbar`.", "Phone bottom bar `.rk-tabbar`: at most five tabs, a centre orb for search or the main action, `body.has-tabbar`."),
    cmdk: () => L2(l, "پالت فرمان Ctrl/⌘+K با `commandPalette()` از `kit/palette.js`: همه بخش‌ها و اقدام‌ها، به‌علاوه تغییر تم.", "Ctrl/⌘+K command palette with `commandPalette()` from `kit/palette.js`: every section and action, plus theme switch."),
  };
  return B[id]();
}

function artBrief(s, l) {
  if (!s.motifs.length) return [L2(l, "بدون نقش ایرانی. فقط سطح تخت، خط مو و فاصله آرام.", "No Iranian motifs. Flat surfaces, hairlines and calm spacing only.")];
  const centre = s.motifs.filter((m) => find("motif", m)?.centre), [op, n] = INT[s.intensity];
  const main = centre[0] || "shamseh", second = centre[1] || main;
  const out = [L2(l, `نقش‌ها: ${list(s.motifs.map((m) => `${optL("motif", m, l)} (\`${m}\`)`), l)}. همه با \`<rasa-motif kind="…">\` و رنگ از \`--motif-1/2/3\`؛ طلایی مثل نور (خط مو، تیک، عدد)، نه تزیین کارتونی.`,
    `Motifs: ${list(s.motifs.map((m) => `${optL("motif", m, l)} (\`${m}\`)`), l)}. All via \`<rasa-motif kind="…">\`, coloured by \`--motif-1/2/3\`; gold used as light (hairlines, ticks, numbers), never cartoon ornament.`)];
  const P = {
    hero: L2(l, `هیرو با دستور «ایران زنده»: پس‌زمینه شب (\`--grad-night\`)${s.motifs.includes("girih") ? `، گره‌چینی کم‌رنگ (opacity ${op}) با ماسک شعاعی` : ""}${s.motifs.includes("vine") ? "، دو ساقه قرینه (یکی با `scaleX(-1)`)" : ""}، \`${main}\` با \`draw spin\` در مرکز و یک درخشش نفس‌کشنده پشتش${s.motifs.includes("border") ? "، نوار حاشیه فرش در پایین" : ""}.${s.motifs.includes("vine") ? " در موبایل ساقه‌ها پنهان." : ""}`,
      `Hero uses the “Living Iran” recipe: night gradient (\`--grad-night\`)${s.motifs.includes("girih") ? `, a faint girih (opacity ${op}) under a radial mask` : ""}${s.motifs.includes("vine") ? ", two mirrored vines (one with `scaleX(-1)`)" : ""}, \`${main}\` with \`draw spin\` in the centre and one breathing glow behind it${s.motifs.includes("border") ? ", a carpet border band at the bottom" : ""}.${s.motifs.includes("vine") ? " Hide the vines on phones." : ""}`),
    dividers: L2(l, `جداکننده بین بخش‌ها: \`.rk-divider\` با \`${second}\` وسط (خط، نقش، خط)؛ سرتیتر بخش‌ها \`.rk-head\` با مدال کوچک.`, `Dividers between sections: \`.rk-divider\` with \`${second}\` in the middle (line, motif, line); section heads use \`.rk-head\` with a small medal.`),
    backgrounds: L2(l, `پس‌زمینه: \`${s.motifs.includes("girih") ? "girih" : main}\` بسیار کم‌رنگ (opacity ${op}) با ماسک، پشت محتوا و بی‌حرکت یا با دریفت خیلی کند. متن همیشه خوانا.`, `Backgrounds: a very faint \`${s.motifs.includes("girih") ? "girih" : main}\` (opacity ${op}) under a mask, behind content, still or drifting very slowly. Text always stays readable.`),
    cards: L2(l, `کارت‌ها: یک نقش کوچک و کم‌رنگ وسط پایین کارت یا مدال بالای عنوان، همیشه روی محور وسط تا تقارن بماند.`, `Cards: a small faint motif centred at the bottom of the card or as a medal above the title, always on the centre axis so the card stays symmetric.`),
  };
  s.place.forEach((p) => out.push(P[p]));
  out.push(L2(l, `شدت: ${optL("intensity", s.intensity, l)} (حداکثر ${fd(n)} نقش هم‌زمان در دید).`, `Intensity: ${optL("intensity", s.intensity, l)} (at most ${n} motif${n > 1 ? "s" : ""} in view at once).`));
  return out;
}

function motionBrief(s, l) {
  const M = {
    calm: L2(l, "آرام: هیچ حرکت محیطی. فقط ظاهر شدن بخش‌ها با `reveal()` و count-up اعداد.", "Calm: no ambient motion. Only section reveal with `reveal()` and number count-up."),
    alive: L2(l, "زنده (طبق RULES.md یعنی کوچک): یک نقطه یا درخشش نفس‌کشنده، کشیده شدن نقش با قلم فقط یک بار، count-up، و `pop()` وقتی عددی عوض می‌شود. چیز دیگری حرکت نمی‌کند.", "Alive (per RULES.md this means small): one breathing dot or glow, motifs drawn by pen once, count-up, and `pop()` when a number changes. Nothing else moves."),
    cinematic: L2(l, "سینمایی: همه موارد «زنده»، به‌علاوه ورود مرحله‌ای هیرو، روشن شدن کلمه‌به‌کلمه متن با اسکرول (`scrollWords`)، تغییر تم با `themeReveal` و دریفت بسیار کند پس‌زمینه. باز هم بدون نور متحرک و ذرات.", "Cinematic: everything in Alive, plus a staged hero entrance, word-by-word scroll lighting (`scrollWords`), `themeReveal` for theme switches and a very slow background drift. Still no light sweeps or particles."),
  };
  const D = {
    none: null,
    court: L2(l, "سه‌بعدی: حیاط کاشی با `tileCourt(canvas)` از `kit/scene3d.js`، فقط وقتی دیده شد بار شود، با `pulse()` روی رویداد زنده.", "3D: the tile court via `tileCourt(canvas)` from `kit/scene3d.js`, lazy-loaded when visible, `pulse()` on live events."),
    map: L2(l, "سه‌بعدی: نقشه ایران از `data/iran-provinces.json` (چندضلعی استان‌ها) که با Three.js برجسته می‌شود و ارتفاع هر استان عدد آن است. کیت هنوز سازنده آماده ندارد؛ آن را تمیز و جدا بنویس و فقط وقتی دیده شد بار کن. در موبایل نسخه تخت.", "3D: an Iran map from `data/iran-provinces.json` (province polygons) extruded with Three.js, each province's height = its value. The kit has no ready builder yet: write it cleanly as its own module and lazy-load it. Flat version on phones."),
    dome: L2(l, "سه‌بعدی: گنبد شمسه با Three.js (نقش شمسه روی نیم‌کره، چرخش خیلی آرام). کیت هنوز سازنده آماده ندارد؛ جدا بنویس، فقط وقتی دیده شد بار کن و `prefers-reduced-motion` را رعایت کن.", "3D: a shamseh dome with Three.js (the shamseh pattern on a half-sphere, very slow rotation). The kit has no ready builder yet: write it as its own module, lazy-load it and respect `prefers-reduced-motion`."),
  };
  return [M[s.motion], D[s.d3]].filter(Boolean);
}

function langBrief(s, l) {
  const fa = L2(l, "فارسی: ارقام فارسی همه‌جا (`num()`/`nf()`)، نیم‌فاصله (می‌شود، کسب‌وکار)، «گیومه»، «،» بین اعداد، بدون خط تیره بلند، بدون کسره اضافه در متن رابط. متن متحرک کلمه‌به‌کلمه، هرگز حرف‌به‌حرف. کدهای عمومی لاتین و تک‌فاصله مثل `K7Q-M4X`.",
    "Persian: Persian digits everywhere (`num()`/`nf()`), ZWNJ (می‌شود، کسب‌وکار), «guillemets», “،” between numbers, no em dash, no ezafe kasra in UI text. Animate text word by word, never letter by letter. Public codes stay Latin monospace like `K7Q-M4X`.");
  const ar = L2(l, "عربی: فصیح و کوتاه، ارقام عربی-هندی (٠١٢) با `num()`، قلم Noto Kufi Arabic (i18n خودش می‌گذارد)، ي و ك عربی، علامت‌های ، ؛ ؟.", "Arabic: short Modern Standard Arabic, Arabic-Indic digits (٠١٢) via `num()`, Noto Kufi Arabic (i18n sets it), Arabic ي and ك, punctuation ، ؛ ؟.");
  const en = L2(l, "انگلیسی: جمله‌های ساده، حروف بزرگ فقط اول جمله، ارقام لاتین، قلم Outfit.", "English: plain sentences, sentence case, Latin digits, Outfit.");
  const multi = L2(l, "سه‌زبانه: همه رشته‌ها با `register({fa,ar,en})` از `kit/i18n.js` و `data-i18n` روی عنصرها. سوییچ زبان سه‌کاشی (فا / ع / En) در سربرگ با `setLang()`؛ جهت، قلم، ارقام و تقویم خودشان عوض می‌شوند. فقط ویژگی‌های منطقی CSS (`inline-start`، `margin-inline`). هر سه زبان را تست کن.",
    "Multilingual: every string goes through `register({fa,ar,en})` from `kit/i18n.js` with `data-i18n` on elements. A three-tile language switch (فا / ع / En) in the header calls `setLang()`; direction, font, digits and calendar follow. Logical CSS properties only (`inline-start`, `margin-inline`). Test all three.");
  if (s.lang === "multi") return [multi, fa, ar, en];
  return [{ fa, ar, en }[s.lang], L2(l, "فقط ویژگی‌های منطقی CSS تا صفحه در هر دو جهت درست بماند.", "Logical CSS properties only, so the page holds in both directions.")];
}

const OWNER_RULES = {
  fa: [
    "نشان بده، ننویس: تیتر یک تا سه کلمه، بدون پاراگراف توضیحی و تیترک انگلیسی. اگر جمله‌ای رابط را توضیح می‌دهد، رابط را دوباره طراحی کن.",
    "متقارن: هیچ کارتی نیمه خالی ندارد. همه چیز روی یک محور وسط، یا هر دو نیمه محتوا. تعداد کارت‌ها ردیف را پر کند (۴، ۲×۲، ۳×۳) و کارت فرد آخر کل ردیف را بگیرد.",
    "مدرن، نه فانتزی: یک ایده قوی در هر صفحه. درخشش و گرادیان و افکت روی هم نچین.",
    "زنده یعنی کوچک: نقطه نفس‌کشنده، موج کم‌رنگ، کشیدن نقش یک بار، عددی که بالا می‌شمارد یا موقع تغییر می‌پرد.",
    "گوشه‌ها تیز با توکن‌های `--r-*`؛ قرص کامل فقط برای چیپ و سوییچ.",
    "رنگ برند همه چیز را حمل می‌کند. قرمز و کهربایی فقط یک نقطه کوچک برای مشکل واقعی (و شماره اعلان). در هر صفحه حداکثر یک جرقه زرد.",
    "تم تیره مشکی واقعی است، نه خاکستری.",
    "اعداد قهرمان‌اند (`.num`، وزن ۹۰۰، tabular) و هر عدد دوره‌اش را می‌گوید.",
    "داشبورد در یک نگاه چیزی می‌گوید: حداکثر چهار KPI، بعد برای هر پرسش یک تصویر، در بنتو با خانه‌های ناهم‌اندازه. ردیف کارت‌های یکسان ممنوع.",
    "از کلان به جزئیات: گروه، شاخه، رکورد. جدول ساده یک کلیک فاصله دارد.",
    "فرم: هر کنترل شیء طراحی‌شده است. دو تا پنج گزینه کاشی است، نه دراپ‌داون.",
    "موبایل طراحی می‌شود، نه فشرده: نوار پایین حداکثر پنج تب. ۳۷۵ و ۷۶۸ و ۱۳۶۶ را تست کن.",
    "همه چیز روی سرور خودت (فونت و کتابخانه)، بدون CDN.",
  ],
  en: [
    "Show, don't write: titles of 1–3 words, no helper paragraphs, no English eyebrows. If a sentence explains the UI, redesign the UI.",
    "Symmetric: no card has an empty half. Everything on one centre axis, or both halves carry content. Card counts fill rows (4, 2×2, 3×3); an odd last card spans the row.",
    "Modern, not fantasy: one strong idea per screen. Do not stack glows, gradients and effects.",
    "Alive means small: a breathing dot, a faint wave, a motif drawn once, a number that counts up or pops when it changes.",
    "Crisp corners from the `--r-*` tokens; full pills only for chips and switches.",
    "The brand colour carries everything. Red and amber only as a small dot for a real problem (and notification counts). At most one yellow spark per screen.",
    "Dark theme is true black, never grey.",
    "Numbers are heroes (`.num`, weight 900, tabular) and every number names its period.",
    "Dashboards say something at a glance: at most four KPIs, then one picture per question, in a bento of different cell sizes. No rows of equal cards.",
    "From the big picture to the detail: group, branch, record. The plain table is one click away.",
    "Forms: every control is a designed object. 2–5 choices are tiles, never a dropdown.",
    "Phones are designed, not squeezed: bottom bar with at most five tabs. Test 375, 768 and 1366.",
    "Self-host everything (fonts, libraries); no CDN.",
  ],
};

function dataBrief(s, l) {
  const needs = [];
  if (s.sections.includes("kpi")) needs.push(L2(l, `چهار KPI با مقدار فعلی، مقدار دوره قبل و نام هر دو دوره (${list(KPIS[s.kind].map((x) => x[0]), l)})`, `four KPIs with current value, previous value and both period names (${list(KPIS[s.kind].map((x) => x[2]), l)})`));
  if (s.sections.includes("charts")) needs.push(L2(l, `سری هر نمودار (${list(s.charts.map((c) => label("chart", c, "fa")), l)}) با واحد و دوره`, `a series for each chart (${list(s.charts.map((c) => label("chart", c, "en").toLowerCase()), l)}) with unit and period`));
  if (s.sections.includes("table")) needs.push(L2(l, `حدود ۲۰ ردیف برای جدول (${TABLE_COLS[s.kind][0]})`, `about 20 table rows (${TABLE_COLS[s.kind][1]})`));
  if (s.sections.includes("calendar")) needs.push(L2(l, "بار هر روز ماه برای حالت حرارتی و فهرست تعطیلی‌ها", "load per day of the month for heat mode, and the holidays"));
  if (s.sections.includes("pricing")) needs.push(L2(l, "سه پلن با قیمت ماهانه و سالانه و امکانات", "three plans with monthly and yearly price and features"));
  if (s.d3 === "map") needs.push(L2(l, "یک عدد برای هر استان", "one value per province"));
  const head = L2(l, "همه داده‌ها در یک شیء `DATA` بالای اسکریپت تا بعداً با API عوض شود. داده نمایشی واقع‌گرا باشد و در فوتر بنویس «عددها نمایشی‌اند». اگر داده واقعی در یادداشت‌ها آمده، همان را بگذار.",
    "Keep all data in one `DATA` object at the top of the script so an API can replace it later. Use realistic demo data and say “figures are demo” in the footer. If real data is given in the notes, use it.");
  return [head, ...needs.map((x) => "- " + x)];
}

function checklist(s, l) {
  const multi = s.lang === "multi";
  const c = l === "fa" ? [
    "در ۳۷۵، ۷۶۸ و ۱۳۶۶ پیکسل: `document.documentElement.scrollWidth === innerWidth` (صفر اسکرول افقی).",
    "هیچ عنصری با `overflow-x:auto|scroll` بیرون نزده؛ جدول‌ها در موبایل کارت شده‌اند.",
    "همه کارت‌ها متقارن‌اند و ردیف‌ها پر.",
    s.lang === "en" ? "ارقام لاتین و یکدست." : "ارقام زبان صفحه همه‌جا (حتی محور نمودار و تقویم)، نیم‌فاصله و «» درست، بدون خط تیره بلند.",
    `تم روشن و تیره هر دو تست شده‌اند${s.theme === "dark" ? " (پیش‌فرض: تیره)" : " (پیش‌فرض: روشن)"}.`,
    multi ? "هر سه زبان و هر دو جهت تست شده‌اند؛ هیچ `left`/`right` فیزیکی در CSS نیست." : "فقط ویژگی‌های منطقی CSS.",
    "کنسول تمیز است: بدون خطا و هشدار.",
    "هر کنترل یک بار کلیک شده و کار می‌کند؛ دکمه‌ها `type` درست دارند.",
    "`prefers-reduced-motion` رعایت شده.",
    "اسکرین‌شات در ۳۷۵ و ۱۳۶۶، در هر دو تم، ضمیمه گزارش.",
  ] : [
    "At 375, 768 and 1366 px: `document.documentElement.scrollWidth === innerWidth` (zero sideways scroll).",
    "No element with `overflow-x:auto|scroll` spills; tables become cards on phones.",
    "Every card is symmetric and rows are full.",
    s.lang === "en" ? "Latin digits, consistent." : "The page's digits everywhere (chart axes and calendar too), correct ZWNJ and «», no em dash.",
    `Light and dark themes both checked${s.theme === "dark" ? " (default: dark)" : " (default: light)"}.`,
    multi ? "All three languages and both directions checked; no physical `left`/`right` in CSS." : "Logical CSS properties only.",
    "Console is clean: no errors, no warnings.",
    "Every control clicked once and works; buttons have the right `type`.",
    "`prefers-reduced-motion` respected.",
    "Screenshots at 375 and 1366, in both themes, attached to the report.",
  ];
  return c.map((x) => "- [ ] " + x);
}

/** the final prompt. l = "fa" | "en" */
export function buildPrompt(state, l = "fa") {
  const s = normalize(state);
  l = l === "en" ? "en" : "fa";
  const page = optL("page", s.page, l), kind = optL("kind", s.kind, l);
  const brand = s.brand || L2(l, "برند", "the brand");
  const gender = s.kind === "salon" ? { women: L2(l, " بانوان", " for women"), men: L2(l, " آقایان", " for men"), mixed: L2(l, " (بانوان و آقایان، با سوییچ پالت men/women)", " (women and men, with a men/women palette switch)") }[s.gender] : "";
  const langDesc = { fa: L2(l, "فارسی، راست‌به‌چپ", "Persian, right to left"), ar: L2(l, "عربی، راست‌به‌چپ", "Arabic, right to left"), en: L2(l, "انگلیسی، چپ‌به‌راست", "English, left to right"), multi: L2(l, "فارسی، عربی و انگلیسی با سوییچ زبان (پیش‌فرض فارسی)", "Persian, Arabic and English with a language switch (default Persian)") }[s.lang];
  const stackDesc = { html: L2(l, "HTML ساده با خود کیت", "plain HTML with the kit as-is"), react: L2(l, "React / Next.js با المنت‌های سفارشی و توکن‌های کیت", "React / Next.js using the kit's custom elements and tokens"), offline: L2(l, "یک فایل HTML آفلاین", "one offline HTML file") }[s.stack];
  const pal = find("palette", s.palette);
  const N = (i) => (l === "fa" ? fd(i) : String(i));
  const out = [];
  const H = (t) => out.push("", `## ${t}`, "");

  const an = (w) => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
  out.push(l === "fa" ? `# ساخت ${page} برای «${brand}» با رسا کیت` : `# Build ${an(page)} for “${brand}” with Rasa Kit`);
  H(L2(l, "نقش", "Role"));
  out.push(L2(l, "تو طراح و برنامه‌نویس ارشد فرانت‌اند هستی و با «رسا کیت» کار می‌کنی؛ کیت متن‌باز و بدون فریم‌ورک طراحی وب فارسی، عربی و انگلیسی (https://github.com/MaysamTashakori/rasa-kit). این بریف را دقیق اجرا کن. هر جا بریف چیزی نگفته، `RULES.md` کیت ملاک است. اگر چیزی مبهم بود، یک فرض روشن بنویس و ادامه بده.",
    "You are a senior front-end designer-engineer working with Rasa Kit, an open-source, framework-free Persian/Arabic/English web design kit (https://github.com/MaysamTashakori/rasa-kit). Follow this brief exactly. Where it is silent, the kit's `RULES.md` decides. If something is unclear, write down one clear assumption and carry on."));
  H(L2(l, "هدف", "Goal"));
  out.push(L2(l, `یک ${page} برای ${kind}${gender} بساز.`, `Build ${an(page)} for ${an(kind)}${gender}.`));
  out.push(`- ${L2(l, "برند", "Brand")}: ${s.brand || L2(l, "هنوز انتخاب نشده؛ یک نام موقت کوتاه بگذار", "not chosen yet; use a short placeholder")}`);
  out.push(`- ${L2(l, "مخاطب", "Audience")}: ${s.audience || (["dashboard", "report", "admin"].includes(s.page) ? L2(l, `مدیران و کارکنان ${kind}`, `managers and staff of the ${kind}`) : L2(l, `مشتری‌های ${kind}`, `customers of the ${kind}`))}`);
  if (s.tone.length) out.push(`- ${L2(l, "لحن", "Tone")}: ${list(s.tone.map((t) => label("tone", t, l === "fa" ? "fa" : "en").toLowerCase()), l)}`);
  out.push(`- ${L2(l, "زبان رابط", "Interface language")}: ${langDesc}`);
  out.push(`- ${L2(l, "خروجی", "Output")}: ${stackDesc}`);

  H(L2(l, "اول این‌ها را بخوان", "Read first"));
  out.push(`${N(1)}. \`skill/SKILL.md\` ${L2(l, "و", "and")} \`RULES.md\``);
  out.push(`${N(2)}. \`index.html\`: ${L2(l, "کاتالوگ زنده؛ هر بخشش نمونه آماده کپی است", "the live catalogue; every section is a copy-paste example")}`);
  out.push(`${N(3)}. \`kit/tokens.css\` ${L2(l, "(پالت و توکن)", "(palettes and tokens)")} ${L2(l, "و", "and")} \`kit/kit.css\` ${L2(l, "(کامپوننت‌ها)", "(components)")}`);

  H(L2(l, "بارگذاری کیت", "Load the kit"));
  out.push(snippet(s, l));

  H(L2(l, "ظاهر", "Look"));
  out.push(`- ${L2(l, "پالت", "Palette")}: \`data-palette="${s.palette}"\` (${l === "fa" ? pal.faL : pal.enL})${s.custom ? L2(l, `، با رنگ اصلی سفارشی \`${s.custom}\` (بلوک CSS بالا؛ بقیه رنگ‌ها از آن با color-mix ساخته می‌شوند)`, `, with a custom primary \`${s.custom}\` (CSS block above; the other shades derive from it with color-mix)`) : ""}.`);
  out.push(`- ${L2(l, "تم", "Theme")}: ${L2(l, s.theme === "dark" ? "پیش‌فرض تیره (مشکی واقعی)" : "پیش‌فرض روشن", s.theme === "dark" ? "dark by default (true black)" : "light by default")}${L2(l, "؛ تم دیگر هم باید همان‌قدر زیبا باشد. دکمه تغییر تم با `themeReveal`.", "; the other theme must be just as good. A theme toggle using `themeReveal`.")}`);
  out.push(`- ${L2(l, "قلم", "Fonts")}: ${L2(l, "متن", "body")} ${s.font}${L2(l, "، تیترها", ", titles")} ${s.display} ${L2(l, "(از `fonts/fonts.css`؛ فقط فایل‌های همین‌ها را کپی کن)", "(from `fonts/fonts.css`; copy only these files)")}.`);
  out.push(`- ${L2(l, "تراکم", "Density")}: ${optL("density", s.density, l)} ${L2(l, `(فاصله کارت‌ها ${fd(PAD[s.density][0])}، داخل کارت ${fd(PAD[s.density][1])}، بین بخش‌ها حدود ${fd(PAD[s.density][2])})`, `(card gap ${PAD[s.density][0]}, card padding ${PAD[s.density][1]}, about ${PAD[s.density][2]} between sections)`)}.`.replace(/px/g, l === "fa" ? " پیکسل" : "px"));
  out.push(`- ${L2(l, "گوشه‌ها", "Corners")}: ${optL("corners", s.corners, l)} ${s.corners === "crisp" ? L2(l, "(توکن‌های پیش‌فرض `--r-*`)", "(the default `--r-*` tokens)") : L2(l, "(بلوک CSS بالا `--r-*` را عوض می‌کند)", "(the CSS block above changes `--r-*`)")}.`);

  H(L2(l, "هنر ایرانی", "Iranian art"));
  artBrief(s, l).forEach((x) => out.push("- " + x));

  H(L2(l, "حرکت", "Motion"));
  motionBrief(s, l).forEach((x) => out.push("- " + x));
  out.push("- " + L2(l, "مدت ۲۰۰ تا ۳۰۰ میلی‌ثانیه با `var(--ease)`، و `prefers-reduced-motion` همه را خاموش می‌کند.", "200–300 ms with `var(--ease)`; `prefers-reduced-motion` turns it all off."));

  H(L2(l, "بخش‌ها به ترتیب", "Sections, in order"));
  s.sections.forEach((id, i) => out.push(`${N(i + 1)}. **${label("section", id, l)}**: ${sectionBrief(id, s, l)}`));
  if (s.d3 !== "none") out.push(L2(l, `صحنه سه‌بعدی (${optL("d3", s.d3, "fa")}) یک بخش جدا بعد از بخش‌های عددی است، با ارتفاع حداکثر ۷۰٪ صفحه.`, `The 3D scene (${optL("d3", s.d3, "en")}) is its own section after the number sections, at most 70% of the viewport tall.`));

  H(L2(l, "داده", "Data"));
  dataBrief(s, l).forEach((x) => out.push(x));

  H(L2(l, "قواعد متن", "Copy rules"));
  langBrief(s, l).forEach((x) => out.push("- " + x));

  H(L2(l, "قواعد طراحی مالک (خلاصه RULES.md)", "The owner's design rules (RULES.md, condensed)"));
  OWNER_RULES[l].forEach((x) => out.push("- " + x));

  if (s.must.length) { H(L2(l, "حتماً داشته باشد", "Must have")); s.must.forEach((x) => out.push("- " + chipText("must", x, l))); }
  if (s.avoid.length) { H(L2(l, "هرگز", "Never")); s.avoid.forEach((x) => out.push("- " + chipText("avoid", x, l))); }

  if (s.logo || s.notes) {
    H(L2(l, "برند و محتوای واقعی", "Brand and real content"));
    if (s.logo) out.push(`- ${L2(l, "لوگو", "Logo")}: ${s.logo}`);
    if (s.notes) out.push(`- ${L2(l, "یادداشت‌ها", "Notes")}:`, "", s.notes.split("\n").map((x) => "  " + x).join("\n"));
  }

  H(L2(l, "چک‌لیست پذیرش", "Acceptance checklist"));
  checklist(s, l).forEach((x) => out.push(x));

  H(L2(l, "تحویل", "Deliver"));
  out.push(L2(l, "قبل از کد، نقشه صفحه را در پنج تا ده خط بنویس (یک ایده هیرو، بخش‌ها، داده). بعد بساز، در مرورگر واقعی تست کن و گزارش کوتاه بده: فایل‌ها، اسکرین‌شات‌ها، نتیجه چک‌لیست، و هر چیزی که نتوانستی تأیید کنی. بدون اجازه commit و deploy نکن.",
    "Before coding, write the page plan in 5–10 lines (one hero idea, the sections, the data). Then build it, test it in a real browser and send a short report: files, screenshots, the checklist result, and anything you could not verify. Do not commit or deploy without permission."));
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/** compact Markdown design spec (English keys, values in both languages where useful) */
export function buildSpec(state) {
  const s = normalize(state);
  const row = (k, v) => `| ${k} | ${v} |`;
  return [
    `# Rasa Kit design spec`, ``, `| Key | Value |`, `|---|---|`,
    row("Language", label("lang", s.lang, "en")), row("Page", `${label("page", s.page, "en")} · ${label("page", s.page, "fa")}`),
    row("Business", `${label("kind", s.kind, "en")}${s.kind === "salon" ? " · " + label("gender", s.gender, "en") : ""}`),
    row("Tone", s.tone.map((t) => label("tone", t, "en")).join(", ") || "-"), row("Audience", s.audience || "-"),
    row("Palette", `\`${s.palette}\`${s.custom ? ` + primary \`${s.custom}\`` : ""}`), row("Theme", s.theme),
    row("Fonts", `${s.font} / ${s.display}`), row("Density", s.density), row("Corners", s.corners),
    row("Motifs", s.motifs.map((m) => `\`${m}\``).join(", ") || "-"), row("Motif placement", s.place.join(", ") || "-"), row("Intensity", s.intensity),
    row("Motion", s.motion), row("3D", s.d3), row("Sections", s.sections.join(" → ")), row("Charts", s.sections.includes("charts") ? s.charts.join(", ") : "-"),
    row("Stack", s.stack), row("Brand", s.brand || "-"), row("Logo", s.logo || "-"),
    row("Must", s.must.map((x) => chipText("must", x, "en")).join("; ") || "-"), row("Never", s.avoid.map((x) => chipText("avoid", x, "en")).join("; ") || "-"),
    ``, s.notes ? `## Notes\n\n${s.notes}\n` : "",
  ].join("\n").trim() + "\n";
}

/** the resolved spec as pretty JSON */
export function buildJSON(state) {
  const s = normalize(state);
  return JSON.stringify({
    $schema: "rasa-kit/studio@1", state: s,
    resolved: {
      html: { lang: s.lang === "multi" ? "fa" : s.lang, dir: s.lang === "en" ? "ltr" : "rtl", "data-theme": s.theme, "data-palette": s.palette },
      css: overridesCSS(s) || null,
      must: s.must.map((x) => chipText("must", x, "en")), never: s.avoid.map((x) => chipText("avoid", x, "en")),
    },
  }, null, 2) + "\n";
}

/* ------------------------------------------------------------------ preview */
const PV = {
  fa: { cta: "شروع", more: "بیشتر", feat: "خدمات", kpi: "امروز", charts: "روند", cal: "تقویم", table: "رکوردها", form: "رزرو", name: "نام", phone: "تلفن", submit: "ثبت", pricing: "تعرفه",
    plans: ["پایه", "حرفه‌ای", "ویژه"], perMonth: "در ماه", reviews: "نظرها", q: ["«عالی و دقیق بود»", "«دوباره می‌آیم»"], who: ["نگار", "سارا"], faq: "پرسش‌ها",
    faqs: ["چطور رزرو کنم؟", "هزینه چقدر است؟", "لغو رزرو؟"], ai: "دستیار", aiq: ["شلوغ‌ترین روز؟", "پیشنهاد ماه"], aia: "پنجشنبه ۱۷ تا ۱۹ شلوغ‌ترین بازه است.",
    vs: "در برابر آبان", foot: "عددها نمایشی‌اند", tabs: ["خانه", "نمودار", "تقویم", "من"], e404: "صفحه پیدا نشد", back: "خانه", signin: "ورود", period: "آذر ۱۴۰۵",
    of5: "از ۵", min: "دقیقه", m: "میلیون", unitM: "میلیون تومان", d3: "سه‌بعدی", status: ["تأیید", "در انتظار"], promise: "دقیق و زنده" },
  ar: { cta: "ابدأ", more: "المزيد", feat: "الخدمات", kpi: "اليوم", charts: "الاتجاه", cal: "التقويم", table: "السجلات", form: "الحجز", name: "الاسم", phone: "الهاتف", submit: "إرسال", pricing: "الأسعار",
    plans: ["أساسي", "احترافي", "مميز"], perMonth: "شهريا", reviews: "آراء", q: ["«دقيق ورائع»", "«سأعود مجددا»"], who: ["ليلى", "سارة"], faq: "أسئلة",
    faqs: ["كيف أحجز؟", "كم التكلفة؟", "إلغاء الحجز؟"], ai: "المساعد", aiq: ["أكثر الأيام ازدحاما؟", "اقتراح الشهر"], aia: "الخميس من ٥ إلى ٧ مساء هو الأكثر ازدحاما.",
    vs: "مقابل الشهر الماضي", foot: "الأرقام للعرض فقط", tabs: ["الرئيسية", "رسوم", "تقويم", "حسابي"], e404: "الصفحة غير موجودة", back: "الرئيسية", signin: "دخول", period: "ديسمبر ٢٠٢٦",
    of5: "من ٥", min: "دقيقة", m: "مليون", unitM: "مليون", d3: "ثلاثي الأبعاد", status: ["مؤكد", "قيد الانتظار"], promise: "دقيق وحي" },
  en: { cta: "Start", more: "More", feat: "Services", kpi: "Today", charts: "Trend", cal: "Calendar", table: "Records", form: "Booking", name: "Name", phone: "Phone", submit: "Submit", pricing: "Pricing",
    plans: ["Basic", "Pro", "Premium"], perMonth: "per month", reviews: "Reviews", q: ["“Precise and lovely”", "“I'll be back”"], who: ["Negar", "Sara"], faq: "Questions",
    faqs: ["How do I book?", "What does it cost?", "Cancelling?"], ai: "Assistant", aiq: ["Busiest day?", "Idea of the month"], aia: "Thursday 5 to 7 pm is the busiest window.",
    vs: "vs November", foot: "Figures are demo", tabs: ["Home", "Charts", "Calendar", "Me"], e404: "Page not found", back: "Home", signin: "Sign in", period: "December 2026",
    of5: "of 5", min: "min", m: "M", unitM: "million", d3: "3D", status: ["Confirmed", "Pending"], promise: "Precise and alive" },
};
const PV_ICONS = {
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
  drop: '<path d="M12 3c3 4 5 6.5 5 10a5 5 0 01-10 0c0-3.5 2-6 5-10z"/>', flower: '<circle cx="12" cy="12" r="3"/><path d="M12 2a4 4 0 014 4 4 4 0 01-4 3 4 4 0 01-4-3 4 4 0 014-4zM12 22a4 4 0 01-4-4 4 4 0 014-3 4 4 0 014 3 4 4 0 01-4 4z"/>',
  spark: '<path d="M12 2l2.4 5.6L20 8l-4.2 4 1.2 6L12 15l-5 3 1.2-6L4 8l5.6-.4z"/>', pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  calcheck: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M9 16l2 2 4-4"/>', doc: '<path d="M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>', chart: '<path d="M3 3v18h18M7 15l4-4 4 4 5-6"/>',
  bag: '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2"/>', cap: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>', users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0114 0M17 11a4 4 0 000-8M22 21a7 7 0 00-5-6.7"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>', coins: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  rocket: '<path d="M5 15c-1 2-1 4-1 4s2 0 4-1M9 15l-3-3c2-6 7-9 13-9 0 6-3 11-9 13z"/><circle cx="14" cy="10" r="2"/>', lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
  tag: '<path d="M3 12V3h9l9 9-9 9zM7.5 7.5h.01"/>', star: '<path d="M12 2l3 6.5 7 .9-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.9z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const pvIc = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PV_ICONS[k] || PV_ICONS.spark}</svg>`;
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** srcdoc HTML of a mini page drawn with the real kit. baseHref = the kit root URL (ends with /) */
export function buildPreview(state, baseHref = "./") {
  const s = normalize(state), l = s.lang === "multi" ? "fa" : s.lang, T = PV[l], D = (n, dec = 0) => digitsFor(dec ? n.toFixed(dec) : n.toLocaleString("en-US"), l).replace(/,/g, l === "en" ? "," : "٬").replace(/\./g, l === "en" ? "." : "٫");
  const has = (id) => s.sections.includes(id), [op, nMot] = INT[s.intensity], pad = PAD[s.density];
  const centre = s.motifs.filter((m) => find("motif", m)?.centre), main = centre[0] || "", second = centre[1] || main || "shamseh";
  const motifs = s.motifs.length > 0, place = (p) => motifs && s.place.includes(p);
  const brand = esc(s.brand || label("kind", s.kind, l));
  const compact = ["dashboard", "admin"].includes(s.page);
  const kpis = KPIS[s.kind], feats = FEATURES[s.kind], li = { fa: 0, ar: 1, en: 2 }[l];
  const unit = (u) => ({ "": "", "%": l === "en" ? "%" : "٪", of5: T.of5, min: T.min, m: T.m })[u];
  const drawA = s.motion === "calm" ? "" : " draw";
  const cardMotif = place("cards") ? `<rasa-motif class="cm" kind="${second}"></rasa-motif>` : "";
  const divider = place("dividers") ? `<div class="rk-divider"><rasa-motif kind="${second}"${drawA}></rasa-motif></div>` : "";
  const head = (t, k = second) => `<div class="rk-head">${place("dividers") || place("cards") ? `<rasa-motif class="rk-medal" kind="${k}"></rasa-motif>` : ""}<h2>${t}</h2></div>`;
  const parts = [];

  // top bar
  parts.push(`<header class="top"><b>${s.logo ? '<span class="logo"></span>' : ""}${brand}</b><span class="sp"></span>${has("cmdk") ? `<span class="kbd">${pvIc("search")}<kbd>Ctrl K</kbd></span>` : ""}${s.lang === "multi" ? '<span class="langs"><i aria-pressed="true">فا</i><i>ع</i><i>En</i></span>' : ""}<span class="rk-icon-btn">${pvIc(s.theme === "dark" ? "spark" : "clock")}</span></header>`);

  if (has("hero")) {
    if (compact) {
      parts.push(`<section class="band">${place("hero") && main ? `<rasa-motif class="bm" kind="${main}"${drawA}></rasa-motif>` : ""}<div><h1>${esc(label("page", s.page, l))} <span class="rk-grad">${brand}</span></h1><span class="rk-tag"><i class="rk-dot"></i> ${T.period}</span></div></section>`);
    } else {
      const big = s.page === "e404" ? `<div class="n404 num">${digitsFor(404, l)}</div>` : "";
      const vines = place("hero") && s.motifs.includes("vine") && s.intensity !== "subtle";
      const med = place("hero") && (main || s.page === "e404") ? `<div class="medw">${s.motion !== "calm" ? '<i class="glow"></i>' : ""}<rasa-motif class="med" kind="${main || "toranj"}"${drawA}${s.motion === "calm" ? "" : " spin"}></rasa-motif>${big}</div>` : big;
      const title = s.page === "e404" ? T.e404 : s.page === "auth" ? T.signin : `${brand}`;
      const sub = s.page === "e404" ? "" : s.page === "auth" ? "" : `<p>${esc(T.promise)}</p>`;
      const cta = s.page === "e404" ? `<a class="rk-btn primary">${T.back}</a>` : s.page === "auth" ? "" : `<a class="rk-btn primary">${T.cta}</a><a class="rk-btn ghost">${T.more}</a>`;
      const authCard = s.page === "auth" ? `<div class="rk-card authc">${fieldH("users", T.name, "")}${fieldH("lock", T.phone, "")}<a class="rk-btn primary block">${T.signin}</a></div>` : "";
      parts.push(`<section class="hero${s.page === "auth" ? " auth" : ""}">${place("hero") && s.motifs.includes("girih") ? '<rasa-motif class="bg" kind="girih" tiles="10"></rasa-motif>' : ""}
<div class="stage">${vines ? `<rasa-motif class="vine l" kind="vine"${drawA}></rasa-motif>` : "<span></span>"}${med}${vines ? `<rasa-motif class="vine" kind="vine"${drawA}></rasa-motif>` : "<span></span>"}</div>
<div class="copy"><h1>${s.page === "e404" || s.page === "auth" ? title : `<span class="rk-grad-n">${title}</span>`}</h1>${sub}<div class="cta">${cta}</div></div>${authCard}
${place("hero") && s.motifs.includes("border") ? '<rasa-motif class="border" kind="border"></rasa-motif>' : ""}</section>`);
    }
  }
  const sec = (inner, cls = "") => parts.push(`${parts.length > 1 ? divider : ""}<section class="sec ${cls}">${inner}</section>`);
  function fieldH(ic, lab, val, u = "") { return `<label class="rk-field"><span class="ic">${pvIc(ic)}</span><span class="body"><small>${lab}</small><input value="${esc(val)}"></span>${u ? `<span class="unit">${u}</span>` : ""}</label>`; }

  if (has("features")) sec(`${head(T.feat, main || second)}<div class="rk-grid g4">${feats.map((f) => `<div class="rk-card tick feat"><span class="ic">${pvIc(f[3])}</span><b>${f[li]}</b>${cardMotif}</div>`).join("")}</div>`);
  if (has("kpi")) sec(`${compact && !has("hero") ? "" : head(T.kpi)}<div class="rk-grid g4">${kpis.map((k, i) => `<div class="rk-card rk-kpi${i === 0 ? " rk-live" : " tick"}"><span class="label">${k[li]}</span><span class="value"><span class="num" data-count="${k[3]}" data-dec="${k[4]}">${D(k[3], k[4])}</span>${k[5] ? `<span class="unit">${unit(k[5])}</span>` : ""}</span><span class="cmp">${digitsFor("▲ 12", l)}${l === "en" ? "%" : "٪"} <small>${T.vs}</small></span>${i ? cardMotif : ""}</div>`).join("")}</div>`);
  if (has("charts") && s.charts.length) {
    const cs = s.charts.slice(0, 3);
    sec(`${head(T.charts)}<div class="rk-bento">${cs.map((c, i) => `<div class="rk-card ${cs.length === 1 ? "w12" : i === 0 ? "w7 wide" : i === 1 ? "w5" : "w12 wide"}"><div class="cht">${esc(label("chart", c, l))} <small>${T.unitM} · ${T.period}</small></div><div class="chart" data-chart="${c}"></div></div>`).join("")}</div>`);
  }
  if (s.d3 !== "none") sec(`<div class="court">${s.d3 === "court" ? '<canvas id="court"></canvas>' : `<rasa-motif class="dome" kind="${s.d3 === "dome" ? "shamseh" : "girih"}" ${s.d3 === "dome" ? "spin" : 'tiles="6"'}></rasa-motif>`}<span class="rk-tag accent">${T.d3} · ${esc(label("d3", s.d3, l))}</span></div>`);
  if (has("calendar")) sec(`${head(T.cal)}<div class="rk-grid g2"><div class="rk-card tick"><rasa-calendar mode="range"></rasa-calendar></div>${has("forms") ? `<div class="rk-card tick frm">${fieldH("users", T.name, l === "en" ? "Negar" : l === "ar" ? "ليلى" : "نگار")}${fieldH("clock", T.phone, digitsFor("0912 000 0000", l))}<a class="rk-btn primary block">${T.submit}</a></div>` : `<div class="rk-card tick rk-kpi"><span class="label">${kpis[0][li]}</span><span class="value num">${D(kpis[0][3])}</span><span class="cmp"><small>${T.period}</small></span></div>`}</div>`);
  if (has("table")) sec(`${head(T.table)}<div class="rk-card tbl"><table><thead><tr>${(l === "fa" ? TABLE_COLS[s.kind][0].split("، ") : TABLE_COLS[s.kind][1].split(", ")).slice(0, 3).map((c) => `<th>${c}</th>`).join("")}<th></th></tr></thead><tbody>${[0, 1, 2, 3].map((r) => `<tr><td>${T.who[r % 2]}</td><td>${feats[r][li]}</td><td class="num">${D(120 + r * 37)}</td><td><span class="rk-tag ${r === 3 ? "plain" : ""}">${T.status[r === 3 ? 1 : 0]}</span></td></tr>`).join("")}</tbody></table></div>`);
  if (has("forms") && !has("calendar") && s.page !== "auth") sec(`${head(T.form)}<div class="rk-grid g2"><div class="rk-card tick frm">${fieldH("users", T.name, l === "en" ? "Negar" : l === "ar" ? "ليلى" : "نگار")}${fieldH("coins", T.pricing, digitsFor("250,000", l).replace(/,/g, l === "en" ? "," : "٬"))}<a class="rk-btn primary block">${T.submit}</a></div><div class="rk-card tick frm"><div class="rk-tiles">${feats.map((f, i) => `<span class="rk-tile" aria-pressed="${i === 0}">${pvIc(f[3])}${f[li]}</span>`).join("")}</div></div></div>`);
  if (has("pricing")) sec(`${head(T.pricing)}<div class="rk-grid g3">${T.plans.map((p, i) => `<div class="rk-card ${i === 1 ? "rk-live" : "tick"} plan"><b>${p}</b><span class="value num">${D([9, 19, 39][i])}</span><small>${T.m} · ${T.perMonth}</small></div>`).join("")}</div>`);
  if (has("testimonials")) sec(`${head(T.reviews)}<div class="rk-grid g2">${T.q.map((q, i) => `<figure class="rk-card tick quote"><p>${q}</p><figcaption>${T.who[i]}</figcaption>${cardMotif}</figure>`).join("")}</div>`);
  if (has("faq")) sec(`${head(T.faq)}<div class="faq">${T.faqs.map((q, i) => `<details class="rk-card"${i === 0 ? " open" : ""}><summary>${q}</summary><p class="mute">${T.aia}</p></details>`).join("")}</div>`);
  if (has("ai")) sec(`${head(T.ai)}<div class="rk-grid g2"><div class="rk-card qs">${T.aiq.map((q) => `<span class="rk-btn">${q}</span>`).join("")}</div><div class="rk-card tick ans">${T.aia}</div></div>`);
  if (has("footer")) parts.push(`<footer>${motifs && s.motifs.includes("border") ? '<rasa-motif kind="border" style="height:32px;margin-bottom:12px"></rasa-motif>' : ""}<b>${brand}</b><div class="mute">${T.foot}</div>${CREDIT}</footer>`);
  if (has("tabbar")) parts.push(`<nav class="rk-tabbar"><a aria-current="true">${pvIc("home")}${T.tabs[0]}</a><a>${pvIc("chart")}${T.tabs[1]}</a><span class="orb">${pvIc("search")}</span><a>${pvIc("cal")}${T.tabs[2]}</a><a>${pvIc("users")}${T.tabs[3]}</a></nav>`);

  const charts = has("charts") && s.charts.length;
  const css = `
body{font-family:var(--font)}
h1,h2,.rk-head h2{font-family:var(--font-display)}
.top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:8px;height:52px;padding-inline:14px;background:color-mix(in oklch,var(--bg) 82%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.top b{display:flex;align-items:center;gap:8px;font-weight:900;font-size:15px}.top .logo{width:26px;height:26px;border-radius:8px;background:var(--grad-live)}
.top .sp{flex:1}.top .rk-icon-btn{width:34px;height:34px}.top .rk-icon-btn svg{width:16px;height:16px}
.kbd{display:flex;align-items:center;gap:6px;height:34px;padding-inline:10px;border:1px solid var(--line);border-radius:var(--r-in);color:var(--mute);font-size:12px}.kbd svg{width:14px;height:14px}.kbd kbd{font-family:var(--font-mono);font-size:10px}
.langs{display:flex;gap:2px;padding:2px;border:1px solid var(--line);border-radius:var(--r-in)}.langs i{font-style:normal;font-size:11px;font-weight:800;padding:3px 7px;border-radius:calc(var(--r-in) - 4px)}.langs i[aria-pressed=true]{background:var(--pri);color:var(--pri-ink)}
.hero{position:relative;isolation:isolate;overflow:hidden;background:var(--grad-night);color:#fff;display:flex;flex-direction:column;align-items:center;gap:10px;padding:${pad[2]} 16px calc(${pad[2]} + 24px);text-align:center}
.hero .bg{position:absolute;inset:0;z-index:-1;opacity:${op};--motif-1:var(--motif-2);-webkit-mask:radial-gradient(closest-side,#000 30%,transparent);mask:radial-gradient(closest-side,#000 30%,transparent)}
.hero .stage{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;max-width:900px}
.hero .vine{height:clamp(60px,12vw,120px);--m-sw:1.6}.hero .vine.l{transform:scaleX(-1)}
.medw{position:relative;display:grid;place-items:center}
.hero .med{width:${[0, 140, 180, 220][nMot]}px;max-width:52vw;aspect-ratio:520/660;--m-sw:1.3}
.glow{position:absolute;inset:22%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in oklch,var(--motif-1) 32%,transparent),transparent);animation:g 5s ease-in-out infinite}
@keyframes g{50%{transform:scale(1.12);opacity:.6}}
.n404{position:absolute;font-size:clamp(34px,9vw,64px);color:#fff;text-shadow:0 4px 30px #000a}.medw:not(:has(.med)) .n404{position:static;font-size:96px}
.hero h1{font-size:clamp(30px,7vw,60px);font-weight:900;line-height:1.1}
.rk-grad-n{background:linear-gradient(100deg,var(--motif-1),var(--motif-2));-webkit-background-clip:text;background-clip:text;color:transparent}
.hero p{opacity:.8;font-size:15px}.hero .cta{display:flex;gap:8px;justify-content:center;margin-top:8px}
.hero .ghost{background:color-mix(in oklch,#fff 8%,transparent);border-color:color-mix(in oklch,#fff 18%,transparent);color:#fff}
.hero .border{position:absolute;inset-inline:0;bottom:0;height:40px;--motif-2:var(--motif-1)}
.hero.auth{display:grid;grid-template-columns:1fr 1fr;align-items:center;text-align:center;color:#fff}.hero.auth .stage{grid-template-columns:0 auto 0}.hero.auth .copy{grid-column:1}.hero.auth .stage{grid-row:1/3}.authc{grid-column:2;grid-row:1/3;display:grid;gap:10px;padding:16px;color:var(--ink);text-align:start}
.band{display:flex;align-items:center;justify-content:center;gap:14px;padding:${pad[1]} 16px;text-align:center}.band>div{display:flex;flex-direction:column;align-items:center;gap:6px}.band h1{font-size:22px;font-weight:900}.band .bm{width:48px;height:48px}
.sec{padding:${pad[1]} 14px;max-width:1100px;margin-inline:auto}
.sec .rk-head{margin-bottom:${pad[0]}}.sec .rk-head h2{font-size:clamp(20px,3.6vw,28px)}.rk-grid,.rk-bento{gap:${pad[0]}}
.rk-divider{max-width:1100px;margin-inline:auto;padding-inline:14px}
.feat{display:flex;flex-direction:column;align-items:center;gap:8px;padding:${pad[1]} 10px;text-align:center}.feat .ic{display:grid;place-items:center;width:44px;height:44px;border-radius:var(--r-tile);background:color-mix(in oklch,var(--pri) 12%,transparent);color:var(--pri)}.feat .ic svg{width:22px}
.cm{position:absolute;inset-inline:calc(50% - 14px);bottom:-8px;width:28px;height:28px;opacity:.22}
.rk-kpi{padding:${pad[1]} 10px}
.chart{height:200px}.cht{display:flex;justify-content:center;gap:6px;align-items:baseline;padding:10px 10px 0;font-weight:800;font-size:13px}.cht small{color:var(--mute);font-weight:500;font-size:11px}
.court{position:relative;height:240px;border-radius:var(--r-hero);overflow:hidden;background:var(--grad-night);display:grid;place-items:center}.court canvas{position:absolute;inset:0;width:100%;height:100%}.court .dome{width:180px;height:180px;opacity:.85}.court .rk-tag{position:absolute;bottom:12px}
.frm{display:grid;gap:10px;padding:14px;align-content:center}.frm .rk-tiles{grid-template-columns:repeat(2,1fr)}
.tbl{padding:6px}.tbl table{width:100%;border-collapse:collapse;font-size:13px}.tbl th{color:var(--mute);font-weight:700;font-size:11px;text-align:start;padding:8px}.tbl td{padding:8px;border-top:1px solid var(--line)}
.plan{display:flex;flex-direction:column;align-items:center;gap:2px;padding:${pad[1]} 10px}.plan .value{font-size:36px}.plan small{opacity:.75}
.quote{margin:0;padding:${pad[1]};text-align:center;display:grid;gap:6px}.quote p{font-weight:700}.quote figcaption{color:var(--mute);font-size:12px}
.faq{display:grid;gap:8px}.faq details{padding:12px 14px}.faq summary{font-weight:800;cursor:pointer}.faq p{font-size:13px;margin-top:6px}
.qs{display:grid;gap:8px;padding:12px}.ans{padding:16px;display:grid;place-items:center;text-align:center;line-height:2}
footer{border-top:1px solid var(--line);margin-top:${pad[1]};padding:20px 14px 24px;text-align:center;display:grid;gap:6px;font-size:13px}
footer code{font-family:var(--font-mono);font-size:12px}.rk-tabbar .orb svg{width:24px;height:24px}footer .a{color:#8a3aa8}footer .b{color:#8a5a00}footer .c{color:#36702a}footer .h{color:#b23a48}[data-theme=dark] footer .a{color:#c678dd}[data-theme=dark] footer .b{color:#e5c07b}[data-theme=dark] footer .c{color:#98c379}[data-theme=dark] footer .h{color:#e06c75}
@media (max-width:560px){.hero.auth{grid-template-columns:1fr}.hero.auth .stage,.hero.auth .copy,.authc{grid-column:1;grid-row:auto}.hero .vine{display:none}.hero .stage{grid-template-columns:0 auto 0}.tbl th:nth-child(3),.tbl td:nth-child(3){display:none}}
${overridesCSS(s)}`;
  const font = s.font !== "Vazirmatn" ? fontStack(s.font) : l === "ar" ? `"Noto Kufi Arabic","Vazirmatn",system-ui,sans-serif` : l === "en" ? `"Outfit","Vazirmatn",system-ui,sans-serif` : "";
  const script = `
import "./kit/islimi.js";${has("calendar") ? '\nimport "./kit/calendar.js";' : ""}
import { reveal } from "./kit/motion.js";
${s.motion === "calm" ? "" : "reveal();"}
${charts ? `addEventListener("load", async () => {
  const C = await import("./kit/charts.js"), L = ${JSON.stringify({ fa: ["ش", "ی", "د", "س", "چ", "پ", "ج"], ar: ["سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"], en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] }[l])}, N = ${JSON.stringify(feats.map((f) => f[li]))};
  const run = { bars: (el) => C.bars(el, L, [42,58,51,66,73,89,61], [38,45,49,55,60,70,64]), rose: (el) => C.rose(el, N.map((name, i) => ({ name, value: [34,22,18,12][i] }))),
    radial: (el) => C.radialBars(el, N.map((name, i) => ({ name, value: [920,610,540,480][i] })).reverse()),
    flow: (el) => C.flow(el, [N[0], N[1], N[2], N[3]], [{source:N[0],target:N[2],value:420},{source:N[1],target:N[2],value:260},{source:N[2],target:N[3],value:560}]),
    heat: (el) => { const d = []; L.forEach((_, r) => [0,1,2,3,4,5].forEach((c) => d.push([c, r, Math.round(10 + 40 * Math.exp(-((c - 3.5) ** 2) / 3) + ((r * 7 + c * 3) % 9))]))); C.heatGrid(el, L, ["9","11","13","15","17","19"], d); } };
  document.querySelectorAll("[data-chart]").forEach((el) => run[el.dataset.chart]?.(el));
});` : ""}
${s.d3 === "court" ? `import("./kit/scene3d.js").then((m) => m.tileCourt(document.querySelector("#court"))).catch(() => {});` : ""}
`;
  return `<!DOCTYPE html>
<html lang="${l}" data-lang="${l}" dir="${l === "en" ? "ltr" : "rtl"}" data-theme="${s.theme}" data-palette="${s.palette}"${font ? ` style='--font:${font}'` : ""}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<base href="${esc(baseHref)}">
<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="kit/tokens.css"><link rel="stylesheet" href="kit/kit.css">
${charts ? '<script src="vendor/echarts.min.js" defer></script>' : ""}
${s.d3 === "court" ? '<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>' : ""}
<style>${css}</style></head>
<body${has("tabbar") ? ' class="has-tabbar"' : ""}>
${parts.join("\n")}
<script type="module">${script}</script>
</body></html>`;
}
