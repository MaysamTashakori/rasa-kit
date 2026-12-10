# رسا کیت · Rasa Kit

**کیت متن‌باز طراحی وب فارسی، عربی و انگلیسی: هنر ایرانی، زنده و مدرن.**

ترنج فرش، شمسه، گل شاه‌عباسی، بته‌جقه، اسلیمی اصفهان و گره‌چینی خاتم، همه با کد کشیده می‌شوند و مثل قلم روی صفحه جان می‌گیرند. کنارشان تقویم شمسی، ۱۶ فونت فارسی رایگان، نمودارهای خلاق راست‌به‌چپ، کارت‌های متقارن، کاشی سه‌بعدی و پالت‌های ایرانی آمده است. همه بدون فریم‌ورک کار می‌کند و همه‌چیز روی سرور خودت است، بدون CDN.

![ایران زنده](docs/hero.png)

## در کیت چه هست

| بخش | فایل | کار |
|---|---|---|
| نشان گره | `kit/knot.js` · `knot.html` | `<rasa-knot>`؛ گره درهم‌بافته از یک دایره با تقارن چندگانه و بافت رو و زیر؛ استودیو گره برای ساختن نشان |
| یک استایل‌شیت | `kit/rasa.css` · `kit/rasa.js` | همهٔ لایه‌ها با ترتیب درست: توکن → جزء → چیدمان → المان → بخش → برند → حرکت. یک `<link>` کافی است |
| ممیزی | `scripts/audit.mjs` · `docs/AUDIT.md` | ۱۸۴ فایل: پیوندها، ایمپورت‌ها، کدگذاری، شناسهٔ تکراری، نسخه، حجم؛ `npm run audit` |
| مقیاس نوع | `kit/tokens.css` · `docs/TYPOGRAPHY.md` | نردبان ۱۳ تا ۴۸ پیکسل؛ `scripts/type-scale.mjs` و کف ۱۳ پیکسل برای متن خواندنی |
| گره‌چینی | `kit/girih.js` · `templates/girih-lab.html` | پنج کاشی با زاویه‌های مستند و تسمهٔ ۵۴ درجه (هانکین/کاپلان)، پنج شبکهٔ کلاسیک |
| هندسهٔ ریاضی | `kit/mathart.js` · `templates/math.html` | مارپیچ طلایی، گل‌آفتاب، اسپیروگراف، هارمونوگراف، چلادنی، فوریه، فراکتال، اعداد اول |
| نقشهٔ ایران | `kit/map.*` · `data/iran-divisions.json` · `templates/map.html` | ۳۱ استان با شکل واقعی، کد ISO، مرکز و ۷۰+ شهر؛ انتخاب، بزرگ‌نمایی، رنگ‌آمیزی داده و جست‌وجو |
| سالن و ساختمان | `kit/venue.*` | نقشهٔ صندلی سینما/تئاتر/ورزشگاه با انتخاب و «بهترین صندلی»؛ نقشهٔ ایزومتریک طبقه |
| نمودار و درسنامه | `kit/diagram.*` | فلوچارت با تصمیم، نمودار تابع، مولکول، جدول تناوبی و تختهٔ درس با پرسش |
| برد مداری | `kit/circuit.*` | مسیر مسی، پد، چیپ و سیگنال متحرک؛ سیم‌ها خودکار از جای گره‌ها |
| کاور و ایجنت | `kit/cover.*` | سه کاور، گوی هوش مصنوعی، میدان عصبی و چهرهٔ ایجنت از هش نام |
| قاب اپ | `kit/device.css` | آیفون، اندروید، تبلت، مرورگر و ساعت؛ نوار وضعیت، تب‌بار، کارت بانک |
| CRM و پروفایل | `kit/crm.*` · `templates/crm.html` | پروندهٔ ۳۶۰، قیف با درگ، پروفایل اجتماعی |
| ناوبری | `kit/nav.*` · `templates/nav.html` | هدر شناور، مگامنو، ریل، سایدبار تاشو، نوار افقی، داک، فوتر بزرگ و شیت |
| پول | `kit/calc.*` | ماشین‌حساب امن بدون `eval`، برنامهٔ اقساط، تقسیم صورتحساب |
| کارت‌پیکر | `kit/pick.*` | پشتهٔ کارت با کشیدن و کلید |
| حرکت فرایند | `kit/flow.*` · `templates/flow.html` | `<rasa-process>`، `<rasa-roadmap>`، عمق سه‌بعدی و مکعب |
| اسکرول خلاق | `kit/scroll.*` | خط خواندن، صحنهٔ میخ‌شده، ریل افقی، کارت روی هم و داستان |
| کتاب نشان | `kit/brand.*` · `pages/brand.html` | برگه‌ی ساخت و حریم نشان، نمونه‌رنگ با HEX و CMYK، مهر، ترکیب نشان و نام، ماکت کارت ویزیت و سربرگ، خروجی SVG و PNG |
| پالت لاجورد | `kit/palettes-extra.css` | لاجورد و زر به قاعده‌ی ۶۰ ۳۰ ۱۰؛ عاج در حالت روشن، مشکی واقعی در حالت تیره |
| نقش‌های ایرانی | `kit/islimi.js` | `<rasa-motif kind="toranj" draw spin>`؛ ترنج، شمسه، شاه‌عباسی، بته، برگ اسلیمی، ختایی، ساقه‌ی اسلیمی، گره‌چینی، حاشیه‌ی فرش |
| آیکن‌های رسا | `kit/icons-rasa.js` | ۷۵ آیکن ۲۴×۲۴ در شش گروه: نقش، محصول، هوش مصنوعی، رسانه، مردم، رابط |
| موتور تم | `kit/theme.js` | یک رنگ برند بده؛ همهٔ توکن‌ها ساخته می‌شوند؛ کنتراست، سطح، حالت خودکار، حرکت آرام، خروجی CSS |
| سوپر ادمین | `kit/branding.js` · `branding.css` | دکمهٔ «برند و کنترل»: هویت، ۱۵ پالت، رنگ سفارشی، فونت، گوشه، تراکم، زبان، خروجی JSON/CSS، قفل |
| نشان رسمی | `brand/` · `brand/LOGO.md` | نشان طلا و شب رسا استودیو، نسخهٔ روشن/تیره/تک‌رنگ و موشن رسمی؛ در هدر، هیرو، واترمارک و کتاب برند |
| گانت شمسی | `kit/gantt.js` · `gantt.css` | بازه‌ی کامل، پیشرفت، نقطه‌ی عطف، خط امروز، تولتیپ زنده، بدون اسکرول افقی |
| ماتریس ریسک | `kit/matrix.js` | ۵×۵ با شمارش، جزئیات زنده و کلید رنگ |
| خروجی | `kit/export.js` | CSV با BOM، XLSX واقعی و راست‌به‌چپ، PNG، چاپ یک بلوک |
| بازار | `kit/market.js` · `market.css` | نوار نمادها، عمق بازار، نقشهٔ گروه‌ها؛ به‌همراه نمودار شمعی و رادار |
| تک‌فایل رمزدار | `scripts/build-offline.mjs` | همه‌چیز در یک HTML + AES-256-GCM با رمز |
| قالب‌ها | `templates/` | سایت، فرم‌ها، گزارش، سوپر ادمین، بلوک‌ها، گالری، پرامپت‌ها، ایجنت‌ها، نقشهٔ فکری، رنگ، منابع انسانی و نسخهٔ چاپی |
| قالب گزارش | `templates/report.html` | خلاصه، روند، پل سود، ریسک، گانت، سناریوساز، جدول و اکسل |
| قالب فرم | `templates/forms.html` | ورود، ثبت‌نام، تسویه، نظرسنجی، ویزارد و کنترل‌ها |
| فروشگاه | `kit/commerce.*` · `templates/store.html` | سبد، کیف پول، پرداخت کارتی، مالیات، فاکتور و رسید |
| ایجنت‌ها | `kit/agents.js` · `agents/catalog.json` · `templates/agent-store.html` | ۹ ایجنت، سه پلن، لایسنس و تحویل از GitHub |
| فرماندهی | `templates/command.html` | ساعت زنده، KPI، ایجنت‌های زنده، SLA، گفت‌وگو و رویداد |
| شبکه‌ها | `templates/social.html` | پنج حساب، روند، بهترین زمان، صندوق پیام و زمان‌بندی |
| ربات‌ها | `templates/bots.html` | شش قالب، سازندهٔ گام و شبیه‌ساز |
| اسکیل و کد | `kit/code.css` · `templates/skills.html` | قطعه‌کد، کپی، آزمایشگاه QR/پول |
| حرکت | `templates/motion.html` | خطوط، تیلت، ظهور، گذار نما و پترن |
| فضای دانش | `templates/rag.html` | منابع، قطعه‌ها، پاسخ با ارجاع و top-k |
| صندوق و CRM | `templates/inbox.html` | چند کانال، گفت‌وگو، پرونده، قیف فروش و مخاطبین |
| لایسنس و پرداخت | `server/` · `kit/agents.js` | زرین‌پال/آیدی‌پی، HMAC، checkout/callback/verify و دموی محافظت‌شده |
| بلوک‌ها | `kit/sections.js` · `sections.css` · `templates/blocks.html` | لوگو، نوبار، هیرو، خدمات، آمار، قدم‌ها، قیمت، نظر، پرسش، CTA و فوتر |
| قالب‌بندی | `kit/format.js` | گروه سه‌رقمی، پول هوشمند، تاریخ شمسی، تبدیل و زمان نسبی |
| مودال | `kit/modal.js` | مودال، تأیید، فرم و کشو؛ همه با Promise و تلهٔ فوکوس |
| خروجی PDF | `kit/export.js` | `exportPDF` روی چاپ A4؛ کنار XLSX/CSV/PNG |
| تقویم شمسی | `kit/calendar.js` · `kit/jalali.js` | `<rasa-calendar mode="range">`، حالت حرارتی، تعطیلات، صفحه‌کلید؛ تبدیل تاریخ با Intl مرورگر |
| اعداد فارسی | `kit/fa.js` | ارقام فارسی، پول با واحد خودکار، عدد به حروف، درصد، نیم‌فاصله |
| نمودار خلاق | `kit/charts.js` | میله، سطح، میله‌ی شعاعی، گل (رز)، حلقه، مسیر (سنکی)، نقشه‌ی حرارتی؛ راست‌به‌چپ و هماهنگ با تم |
| حرکت | `kit/motion.js` | شمارش، ظهور، متن اسکرولی کلمه‌به‌کلمه، تغییر تم دایره‌ای، اعلان، تایپ زنده |
| سه‌بعدی | `kit/scene3d.js` | حیاط کاشی با شمسه‌ی طلایی روی Three.js |
| پالت فرمان | `kit/palette.js` | Ctrl+K |
| توکن‌ها | `kit/tokens.css` | پالت‌های رسا، اصفهان، کرمان، شب و زر، آقایان، بانوان؛ روشن و تیره |
| کامپوننت‌ها | `kit/kit.css` | کارت KPI متقارن، بنتو، کاشی انتخاب، فیلد، سوییچ، نوار پایین موبایل |
| فونت‌ها | `fonts/` | وزیرمتن، استعداد، ساحل، صمیم، شبنم، پرستو، تنها، گندم، نوتو کوفی، نوتو نسخ، مرکزی، امیری، لاله‌زار، ریم کوفی، عارف رقعه، نوتو نستعلیق |
| سه زبان | `kit/i18n.js` | فارسی، عربی، انگلیسی؛ جهت، فونت، رقم و تقویم با یک کلید |
| استودیو پرامپت | `studio.html` | انتخاب صفحه، پالت، نقش و بخش‌ها با پیش‌نمایش زنده؛ خروجی پرامپت نهایی فارسی و انگلیسی |
| سه‌بعدی | `3d.html` · `kit/three/` | نقشه‌ی سه‌بعدی ایران، گنبد شمسه، دیوار گره، فرش پرنده، برج داده، نوار نور |
| لی‌اوت | `kit/layout.*` | پوسته‌ی پنل با سایدبار، نوار بالا، شخصی‌سازی؛ سایت، ورود، سند |
| کامپوننت | `kit/ui.*` · `kit/table.js` · `kit/form.js` | جدول پیشرفته، فرم با اعتبارسنجی کد ملی و شبا، ویزارد، دیالوگ، OTP، آپلود |
| داشبورد | `dashboards/` · `kit/dash.*` | ۶ داشبورد کامل با بازه‌ی زمانی، مقایسه و جزئیات |
| صفحه‌ها | `pages/` | داشبورد، لندینگ، ورود، قیمت، پروفایل، تنظیمات، گزارش، تقویم، کانبان، ۴۰۴ |
| ارائه | `kit/deck.*` | اسلاید ۱۶:۹ با ۱۷ چیدمان، حالت موبایل و چاپ |
| دسترس‌پذیری | `docs/ACCESSIBILITY.md` | صفحه‌کلید، کنتراست دست‌کم ۴٫۵ به ۱ در همه‌ی پالت‌ها، نام نمودارها و صحنه‌ها، احترام به حرکت کم |
| قواعد طراحی | `RULES.md` | تجربه‌های واقعی: تقارن، بدون اسکرول افقی، متن کم، عدد قهرمان |
| اسکیل و ایجنت | `skill/` · `agents/` | برای Claude Code: `rasa-kit`، `rasa-kit-builder`، `rasa-kit-auditor` |

## شروع

```sh
git clone https://github.com/MaysamTashakori/rasa-kit
cd rasa-kit
python -m http.server 8812   # سپس http://localhost:8812
```

```html
<html lang="fa" dir="rtl" data-theme="light" data-palette="isfahan">
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="kit/tokens.css">
<link rel="stylesheet" href="kit/kit.css">
<script type="module">import "./kit/islimi.js"; import "./kit/calendar.js";</script>

<rasa-motif kind="toranj" draw spin style="width:320px"></rasa-motif>
<rasa-calendar mode="range"></rasa-calendar>
```

## نصب

- از گیت‌هاب: `npm install github:MaysamTashakori/rasa-kit`
- کپی پوشه‌های `kit/` و `fonts/` کنار پروژه
- تک‌فایل آفلاین و رمزدار با `node scripts/build-offline.mjs`
- راهنمای کامل (npm، باندلر، فونت، انتشار، تم سراسری): [`docs/INSTALL.md`](docs/INSTALL.md)
- فهرست کامل کامپوننت‌ها و آنچه هنوز نیست: [`docs/COMPONENTS.md`](docs/COMPONENTS.md)

## تم و برند سراسری

```js
import { setTheme } from "./kit/theme.js";
setTheme({ custom: true, seed: "#0b6f76", accent: "#e7c66a", surface: 34, contrast: "high", mode: "auto" });
```

```js
import { superAdmin } from "./kit/branding.js";
superAdmin({ page: "my-page" });   // هویت، رنگ، زبان، خروجی، قفل
```

همه‌چیز روی همان دستگاه ذخیره می‌شود؛ هر صفحه‌ای که `layout.js` یا `superAdmin` را داشته باشد، همان برند را نشان می‌دهد.

## نصب به‌عنوان اسکیل Claude Code

```powershell
./install.ps1
```

```sh
./install.sh
```

اسکیل در `~/.claude/skills/rasa-kit` و دو ایجنت در `~/.claude/agents` نصب می‌شوند.

## مجوز

کد و مستندات با مجوز MIT منتشر شده‌اند. فونت‌ها مجوز خودشان را دارند (OFL یا مالکیت عمومی). ECharts با Apache-2.0 و Three.js با MIT منتشر شده‌اند. نشان و نام رسا استودیو جزو مجوز MIT نیست.

---

## English

Rasa Kit is an open-source, framework-free kit for Persian (RTL) websites, dashboards and interactive reports:

- Iranian motifs generated in code (carpet medallion, shamseh, Shah Abbasi palmette, boteh, islimi arabesque, khatam girih, carpet border), drawn with a pen animation
- A Jalali calendar web component
- 16 free self-hosted Persian fonts
- Persian number utilities
- RTL ECharts presets
- Symmetric KPI cards
- A Three.js tile court
- Palettes, light/dark themes and a phone tab bar

It also ships a Claude Code skill and two agents. Code is MIT; fonts, vendor libraries and the Rasa Studio marks keep their own licences.

`<Made with={♥} by="Maysam Tashakori" />`
