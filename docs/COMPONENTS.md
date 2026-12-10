# فهرست کامپوننت‌ها · Components

هر ردیف: چه هست، از کجا می‌آید، و کجا زنده ببینی. همه با RTL، ارقام فارسی، سه زبان و `prefers-reduced-motion` کار می‌کنند.

## پایه‌ها

| کامپوننت | فایل | نمونه / API |
|---|---|---|
| توکن‌ها (رنگ، فاصله، گوشه، حرکت) | `kit/tokens.css` | `data-theme`, `data-palette`, `--r-card`, `--ease` |
| نشان رسمی | `brand/` | `rasa-symbol-light/dark.svg`, `rasa-mark-mono.svg`, `rasa-logo-motion.svg` + `LOGO.md` |
| موتور تم سراسری | `kit/theme.js` | `setTheme({ seed, accent, surface, contrast, mode, motion })` · `themeCss()` |
| پالت‌های ایرانی | `palettes-iran.css`, `palettes-extra.css`, `palettes-business.css` | فیروزه، زعفران، انار، پسته، یزد، گل، لاجورد، جهش، سپه |
| فونت‌ها | `fonts/fonts.css` | ۱۶ خانواده، OFL |
| سه زبان و جهت | `kit/i18n.js` | `t`, `num`, `digits`, `setLang`, `register` |
| ارقام/پول/نوشتار فارسی | `kit/fa.js` | `faDigits`, `money`, `words`, `zwnj` |
| تقویم شمسی | `kit/jalali.js` + `kit/calendar.js` | `toJalali`, `toGregorian`, `<rasa-calendar mode="range">` |
| حرکت | `kit/motion.js` | `countUp`, `reveal`, `toast`, `themeReveal`, `typeInto` |

## پوسته و ناوبری

| کامپوننت | فایل | نمونه |
|---|---|---|
| پوستهٔ پنل (سایدبار، نوار بالا، تب‌بار موبایل) | `kit/layout.js` · `layout.css` | `shell({ active })` — `pages/dashboard.html` |
| هدر/فوتر سایت | `kit/layout.js` | `site({ links, cta })` — `templates/site.html` |
| فهرست گزارش + نوار پیشرفت | `kit/layout.js` | `docToc()` · `templates/report.html` |
| شخصی‌سازی (پالت/تم/زبان/فونت/تراکم) | `kit/layout.js` | `customizer()` |
| تب | `kit/ui.js` | `<rasa-tabs>` |
| منو | `kit/ui.js` | `<rasa-menu>` |
| استپر | `kit/ui.js` | `<rasa-stepper>` |
| صفحه‌بند | `kit/ui.js` | `<rasa-pager>` |
| پالت فرمان | `kit/palette.js` | `commandPalette(items)` — `Ctrl K` |
| بردکرامب | `kit.css` | `.rk-crumbs` |

## لایه‌ها و بازخورد

| کامپوننت | فایل | نمونه |
|---|---|---|
| دیالوگ | `kit/ui.js` | `openDialog()`, `closeDialog()` |
| دیالوگ تأیید | `kit/ui.js` | `confirmDialog({ title, icon })` |
| شیت/کشو | `kit/ui.js` · `layout.js` | `sheet(el)` |
| پاپ‌اور | `kit/ui.js` | `<rasa-popover>` |
| اعلان | `kit/motion.js` | `toast(text, { text })` — `components.html` |
| حلقه | `kit/ui.js` | `<rasa-ring>` |
| خالی | `kit/ui.js` | `<rasa-empty>` |
| امتیاز | `kit/ui.js` | `<rasa-rating>` |
| کپی | `kit/ui.js` | `<rasa-copy>` |

## داده و نمودار

| کامپوننت | فایل | API |
|---|---|---|
| جدول پیشرفته | `kit/table.js` | `<rasa-table>`: ستون‌ها، فیلتر، جست‌وجو، مرتب‌سازی، کارت موبایل، انتخاب گروهی |
| میله/سطح/رز/حلقه/رادار/سنکی/حرارتی/شمعی/واترفال/تری‌مپ/اسکتر | `kit/charts.js` | `bars`, `area`, `radialBars`, `rose`, `ring`, `flow`, `heatGrid`, `radar`, `treemap`, `scatter`, `candles` |
| گانت شمسی | `kit/gantt.js` | `gantt(el, { rows, today, onPick })` · تولتیپ، پیشرفت، نقطهٔ عطف، خط امروز |
| ماتریس ریسک | `kit/matrix.js` | `riskMatrix(el, { cells, onPick })` |
| نوار بازار | `kit/market.js` | `ticker`, `orderBook`, `sectorHeat` |
| جرقه | `kit/spark.js` | `sparkSVG(values)` |
| داشبورد | `kit/dash.js` | `dashboard`, `kpi`, `plot`, `trendOpt`, `waterfallOpt`, `heatOpt`, `provinceMap` |
| نقشهٔ ایران | `kit/dash.js` + `data/iran-provinces.json` | `provinceMap(el)` |

## فرم‌ها

| کامپوننت | فایل | کار |
|---|---|---|
| فیلد با آیکن | `kit/kit.css` | `.rk-field` + `.rk-field .body` |
| چک‌باکس/رادیو | `kit/ui.css` | `.rk-check`, `.rk-seg` |
| سوییچ | `kit/kit.css` | `.rk-switch` |
| کاشی انتخاب | `kit/kit.css` | `.rk-tile`, `.rk-tiles` |
| OTP | `kit/ui.js` | `<rasa-otp length="6">` |
| تاریخ | `kit/form.js` | `<rasa-datefield name="date">` |
| آپلود | `kit/ui.js` | `<rasa-upload accept max>` |
| اعتبارسنجی | `kit/form.js` | `<form data-rk-validate>`؛ موبایل، کد ملی، شبا، ایمیل، پول |
| ویزارد | `pages/wizard.html`, `templates/forms.html` | سه مرحله با اعتبارسنجی هر مرحله |

**قالب‌های کامل فرم:** `templates/forms.html` · ورود، ثبت‌نام، تسویه، نظرسنجی، ویزارد، تنظیمات و نوار کنترل‌ها.

## گزارش و خروجی

| کامپوننت | فایل | کار |
|---|---|---|
| ارائهٔ ۱۶:۹ | `kit/deck.js` · `pages/deck.html` | `<rasa-deck>`، نمای کلی، یادداشت، چاپ |
| گزارش سندی | `kit/layout.js` | `.rk-doc` + `docToc()` |
| CSV | `kit/export.js` | `exportCSV(name, cols, rows)` با BOM |
| XLSX واقعی | `kit/export.js` | `exportXLSX(name, sheets)`؛ شیت RTL، عدد واقعی، بدون وابستگی |
| PNG | `kit/export.js` | `exportPNG(canvasOrECharts)` |
| چاپ یک بلوک | `kit/export.js` | `printBlock(el, title)` |
| PDF | `kit/export.js` | `exportPDF(el, title)` · چاپ A4، «ذخیره به PDF» |
| قالب‌بندی عدد و پول | `kit/format.js` | `group`, `moneySmart`, `moneyParts` |
| تاریخ شمسی و نسبی | `kit/format.js` | `jalali`, `fromJalali`, `relative`, `monthGrid` |
| مودال پیشرفته | `kit/modal.js` | `modal`, `confirmModal`, `formModal`, `drawer` |
| قالب‌های صفحه | `templates/gallery.html`, `prompts.html`, `agents.html`, `mindmap.html`, `colors.html`, `hr.html`, `print.html` | گالری و لایت‌باکس، کتابخانهٔ پرامپت، فضای ایجنت، نقشهٔ فکری SVG، استودیوی رنگ، منابع انسانی، A4 چاپی |
| فروشگاه | `kit/commerce.js` · `commerce.css` · `templates/store.html` | محصول، سبد، کد تخفیف، مالیات، کیف پول، پرداخت، فاکتور، رسید |
| ایجنت پولی | `kit/agents.js` · `agents/catalog.json` | کاتالوگ، پلن، قفل، لایسنس نمایشی، خرید GitHub |
| مرکز فرماندهی | `templates/command.html` · `kit/command.css` | ساعت، KPI، ایجنت‌ها، SLA، چت، رویداد |
| شبکه‌ها | `templates/social.html` | حساب‌ها، روند، بهترین زمان، پیام، زمان‌بندی |
| ربات‌ها | `templates/bots.html` | قالب، گام‌ها، ویرایش، شبیه‌ساز |
| اسکیل/کد | `kit/code.css` · `templates/skills.html` | بلوک کد، ترمینال، دیف، آزمایشگاه |
| حرکت | `templates/motion.html` | خط، تیلت، گذار، پترن، شمارش |
| صندوق/CRM | `templates/inbox.html` | چند کانال، گفت‌وگو، قیف درگ، مخاطبین |
| لایسنس/پرداخت | `server/license.mjs` · `gateways.mjs` · `index.mjs` | HMAC، زرین‌پال/آیدی‌پی، checkout/callback |
| تک‌فایل رمزدار | `scripts/build-offline.mjs` | AES-256-GCM + PBKDF2 |

## برند و کنترل

| کامپوننت | فایل | کار |
|---|---|---|
| نشان و کتاب برند | `kit/brand.*` · `pages/brand.html` | ساخت، حریم، خروجی |
| گره | `kit/knot.js` · `knot.html` | `<rasa-knot>` و استودیو |
| آیکن‌های رسا | `kit/icons-rasa.js` | ۷۵ آیکن ۲۴×۲۴ در شش گروه |
| سوپر ادمین | `kit/branding.js` · `branding.css` | `superAdmin({ page })`: هویت، رنگ، زبان، خروجی، قفل |
| گره‌چینی | `kit/girih.js` | `fiveTilesSVG()` · `tileSVG()` · `tilePoints()` · `straps()` · `girihSVG("4.8.8")` |
| هندسهٔ ریاضی | `kit/mathart.js` | `goldenSpiral()` · `phyllotaxis()` · `spirograph()` · `harmonograph()` · `chladni()` · `epicycles()` · `sierpinski()` · `koch()` · `ulam()` |
| نقشه | `kit/map.js` · `map.css` | `iranMap(el, { provinces, divisions, value, onPick })` · `mapSearch()` · `districts()` · `crumbs()` |
| سالن | `kit/venue.js` · `venue.css` | `seatMap(el, { kind, rows, cols, prices, taken, onSelect })` · `isoFloor(el, { floors })` · `takenFrom()` |
| نمودار | `kit/diagram.js` · `diagram.css` | `flowchart()` · `fnPlot()` · `molecule()` · `lesson()` · `periodic()` |
| برد | `kit/circuit.js` · `circuit.css` | `pcbBoard(el, { links })` · `bootBoards()` |
| کاور | `kit/cover.js` · `cover.css` | `orb()` · `neural()` · `particles()` · `agentFace(seed)` · `botCard(a)` |
| CRM | `kit/crm.js` · `crm.css` | `customer360()` · `dealPipeline()` · `socialProfile()` |
| ناوبری | `kit/nav.js` · `nav.css` | `island()` · `mega()` · `rail()` · `snav()` · `hnav()` · `dock()` · `sheet()` · `bootNav()` |
| پول | `kit/calc.js` · `calc.css` | `calculator()` · `loanPlan()` · `billSplit()` · `calc(expr)` |
| کارت‌پیکر | `kit/pick.js` · `pick.css` | `picker(el, { items, onPick })` |
| قالب‌ها | `templates/` | سایت، فرم‌ها، گزارش، سوپر ادمین، نقشه، آزمایشگاه، ناوبری، مشتری |

## چه چیزی هنوز نیست (صادقانه)

این‌ها در نقشهٔ راه‌اند و الان در کیت نیستند:

- ویرایشگر متن غنی (rich text) با چسباندن از Word.
- دیتاگرید مجازی‌سازی‌شده برای ۱۰۰٬۰۰۰ ردیف (جدول فعلی برای هزاران ردیف خوب است).
- بیلدر کشیدن‌واگذاشتن صفحه (استودیو پرامپت جای آن را گرفته).
- توکن‌های Figma و پلاگین.
- تست بصری خودکار و اسکرین‌شات مرجع در CI.
- قالب ایمیل HTML و قالب PDF سمت سرور.
- SSR/Web Componentهای سایه‌ای برای Next.js RSC (ماژول‌ها وانیلا و قابل سوارشدن‌اند، ولی نسخهٔ سرور ندارد).

اگر یکی از این‌ها برای محصول بعدی لازم است، بگو تا در همان جهت ساخته شود.
