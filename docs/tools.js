// Rasa Kit · the curated toolbox (shown on the docs page and in TOOLS.md). inKit = shipped or used inside this kit.
export const TOOLS = [
  // فارسی
  { cat: "فارسی", name: "Vazirmatn", role: "فونت متغیر اصلی", lic: "OFL", url: "https://github.com/rastikerdar/vazirmatn", inKit: 1 },
  { cat: "فارسی", name: "Estedad · Sahel · Samim · Shabnam", role: "فونت‌های رایگان متن", lic: "OFL", url: "https://github.com/rastikerdar", inKit: 1 },
  { cat: "فارسی", name: "Lalezar · Reem Kufi · Aref Ruqaa", role: "فونت تیتر و خوشنویسی", lic: "OFL", url: "https://fontsource.org", inKit: 1 },
  { cat: "فارسی", name: "Intl (fa-IR, persian)", role: "تقویم شمسی و ارقام، داخل مرورگر", lic: "Web", url: "https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl", inKit: 1 },
  { cat: "فارسی", name: "persian-tools", role: "کد ملی، شبا، عدد به حروف", lic: "MIT", url: "https://github.com/persian-tools/persian-tools" },
  { cat: "فارسی", name: "date-fns-jalali", role: "محاسبه‌ی تاریخ شمسی", lic: "MIT", url: "https://github.com/date-fns-jalali/date-fns-jalali" },
  { cat: "فارسی", name: "react-multi-date-picker", role: "انتخاب تاریخ شمسی در React", lic: "MIT", url: "https://shahabyazdi.github.io/react-multi-date-picker" },
  // پایه
  { cat: "پایه", name: "shadcn/ui", role: "کامپوننت‌هایی که مال خودت است", lic: "MIT", url: "https://ui.shadcn.com" },
  { cat: "پایه", name: "Radix UI", role: "رفتار و دسترس‌پذیری", lic: "MIT", url: "https://www.radix-ui.com" },
  { cat: "پایه", name: "Base UI", role: "پایه‌ی بدون استایل", lic: "MIT", url: "https://base-ui.com" },
  { cat: "پایه", name: "Tailwind CSS 4", role: "استایل با توکن", lic: "MIT", url: "https://tailwindcss.com" },
  // حرکت
  { cat: "حرکت", name: "Motion", role: "انیمیشن React", lic: "MIT", url: "https://motion.dev" },
  { cat: "حرکت", name: "GSAP", role: "تایم‌لاین و اسکرول", lic: "Free (GSAP)", url: "https://gsap.com" },
  { cat: "حرکت", name: "Lenis", role: "اسکرول نرم", lic: "MIT", url: "https://lenis.darkroom.engineering" },
  { cat: "حرکت", name: "Rive", role: "انیمیشن تعاملی سبک", lic: "MIT runtime", url: "https://rive.app" },
  { cat: "حرکت", name: "Magic UI", role: "افکت لندینگ", lic: "MIT", url: "https://magicui.design" },
  { cat: "حرکت", name: "React Bits", role: "متن و پس‌زمینه‌ی متحرک", lic: "MIT + Commons Clause", url: "https://reactbits.dev" },
  // سه‌بعدی
  { cat: "سه‌بعدی", name: "Three.js", role: "WebGL و WebGPU", lic: "MIT", url: "https://threejs.org", inKit: 1 },
  { cat: "سه‌بعدی", name: "React Three Fiber + Drei", role: "Three در React", lic: "MIT", url: "https://r3f.docs.pmnd.rs" },
  { cat: "سه‌بعدی", name: "postprocessing", role: "درخشش و افکت نهایی", lic: "Zlib", url: "https://github.com/pmndrs/postprocessing" },
  { cat: "سه‌بعدی", name: "OGL", role: "WebGL خیلی سبک", lic: "Unlicense", url: "https://oframe.github.io/ogl" },
  // گزارش
  { cat: "گزارش", name: "Apache ECharts", role: "نمودار، نقشه، سنکی", lic: "Apache-2.0", url: "https://echarts.apache.org", inKit: 1 },
  { cat: "گزارش", name: "Observable Plot", role: "نمودار تحلیلی سریع", lic: "ISC", url: "https://observablehq.com/plot" },
  { cat: "گزارش", name: "visx", role: "نمودار سفارشی با D3", lic: "MIT", url: "https://airbnb.io/visx" },
  { cat: "گزارش", name: "deck.gl + MapLibre", role: "نقشه‌ی داده‌ی سه‌بعدی", lic: "MIT · BSD-3", url: "https://deck.gl" },
  { cat: "گزارش", name: "TanStack Table", role: "جدول پیشرفته", lic: "MIT", url: "https://tanstack.com/table" },
  // هوشمند
  { cat: "هوشمند", name: "Claude API", role: "مغز دستیار", lic: "API", url: "https://docs.claude.com" },
  { cat: "هوشمند", name: "Vercel AI SDK", role: "استریم پاسخ مدل", lic: "Apache-2.0", url: "https://ai-sdk.dev" },
  { cat: "هوشمند", name: "assistant-ui", role: "رابط چت آماده", lic: "MIT", url: "https://www.assistant-ui.com" },
  { cat: "هوشمند", name: "cmdk", role: "پالت فرمان React", lic: "MIT", url: "https://cmdk.paco.me" },
  // اسکیل
  { cat: "اسکیل", name: "rasa-kit", role: "همین کیت، برای Claude Code", lic: "MIT", url: "https://github.com/MaysamTashakori/rasa-kit", inKit: 1 },
  { cat: "اسکیل", name: "frontend-design", role: "اسکیل رسمی Anthropic", lic: "Anthropic", url: "https://github.com/anthropics/skills" },
  { cat: "اسکیل", name: "taste-skill", role: "ضد طراحی تکراری", lic: "MIT", url: "https://github.com/Leonxlnx/taste-skill" },
  { cat: "اسکیل", name: "Impeccable", role: "نقد و صیقل طراحی", lic: "Apache-2.0", url: "https://github.com/pbakaus/impeccable" },
  { cat: "اسکیل", name: "UI/UX Pro Max", role: "بانک سبک و پالت", lic: "MIT", url: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill" },
  // ایجنت
  { cat: "ایجنت", name: "rasa-kit-builder", role: "صفحه را با کیت می‌سازد", lic: "MIT", url: "https://github.com/MaysamTashakori/rasa-kit/tree/main/agents", inKit: 1 },
  { cat: "ایجنت", name: "rasa-kit-auditor", role: "تقارن، اسکرول، ارقام، نیم‌فاصله", lic: "MIT", url: "https://github.com/MaysamTashakori/rasa-kit/tree/main/agents", inKit: 1 },
  { cat: "ایجنت", name: "Playwright MCP", role: "مرورگر برای تست ایجنت", lic: "Apache-2.0", url: "https://github.com/microsoft/playwright-mcp" },
  { cat: "ایجنت", name: "shadcn MCP", role: "نصب کامپوننت با ایجنت", lic: "MIT", url: "https://ui.shadcn.com/docs/mcp" },
  { cat: "ایجنت", name: "Figma MCP", role: "طرح فیگما به کد", lic: "Figma", url: "https://help.figma.com/hc/en-us/articles/32132100833559" },
];
