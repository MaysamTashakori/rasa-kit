# رسا کیت · Rasa Kit

**کیت متن‌باز طراحی وب فارسی، عربی و انگلیسی: هنر ایرانی، زنده و مدرن.**

ترنج فرش، شمسه، گل شاه‌عباسی، بته‌جقه، اسلیمی اصفهان و گره‌چینی خاتم، همه با کد کشیده می‌شوند و مثل قلم روی صفحه جان می‌گیرند. کنارشان تقویم شمسی، ۱۶ فونت فارسی رایگان، نمودارهای خلاق راست‌به‌چپ، کارت‌های متقارن، کاشی سه‌بعدی و پالت‌های ایرانی آمده است. همه بدون فریم‌ورک کار می‌کند و همه‌چیز روی سرور خودت است، بدون CDN.

![ایران زنده](docs/hero.png)

## در کیت چه هست

| بخش | فایل | کار |
|---|---|---|
| نشان گره | `kit/knot.js` · `knot.html` | `<rasa-knot>`؛ گره درهم‌بافته از یک دایره با تقارن چندگانه و بافت رو و زیر؛ استودیو گره برای ساختن نشان |
| کتاب نشان | `kit/brand.*` · `pages/brand.html` | برگه‌ی ساخت و حریم نشان، نمونه‌رنگ با HEX و CMYK، مهر، ترکیب نشان و نام، ماکت کارت ویزیت و سربرگ، خروجی SVG و PNG |
| پالت لاجورد | `kit/palettes-extra.css` | لاجورد و زر به قاعده‌ی ۶۰ ۳۰ ۱۰؛ عاج در حالت روشن، مشکی واقعی در حالت تیره |
| نقش‌های ایرانی | `kit/islimi.js` | `<rasa-motif kind="toranj" draw spin>`؛ ترنج، شمسه، شاه‌عباسی، بته، برگ اسلیمی، ختایی، ساقه‌ی اسلیمی، گره‌چینی، حاشیه‌ی فرش |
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
