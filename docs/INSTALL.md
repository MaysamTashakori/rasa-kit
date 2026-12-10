# نصب رسا کیت · Install

رسا کیت یک کیت بدون build است: CSS، ماژول‌های ES و فونت‌های محلی. برای استفاده لازم نیست React، Tailwind یا باندلر داشته باشی؛ ولی داخل هر کدام هم می‌نشیند.

## ۱. سریع‌ترین راه: کلون و سرور محلی

```sh
git clone https://github.com/MaysamTashakori/rasa-kit
cd rasa-kit
python -m http.server 8812
# http://localhost:8812
```

> ماژول‌های ES از `file://` اجرا نمی‌شوند. برای دیدن نمونه‌ها به یک سرور ساده نیاز است. هر سرور استاتیکی کار می‌کند.

## ۲. نصب از گیت‌هاب (npm)

```sh
npm install github:MaysamTashakori/rasa-kit
# یا یک نسخهٔ مشخص:
npm install github:MaysamTashakori/rasa-kit#v0.3.0
```

```js
// Vite / Next / Astro / SvelteKit
import "rasa-kit/fonts.css";
import "rasa-kit/tokens.css";
import "rasa-kit/kit.css";
import "rasa-kit/layout.css";
import "rasa-kit/theme";        // موتور تم سراسری
import "rasa-kit/branding";     // پنل سوپر ادمین
import { shell } from "rasa-kit/layout";
import { gantt } from "rasa-kit/gantt";
import { exportXLSX } from "rasa-kit/export";
```

نکته‌ها:

- `package.json` همهٔ CSS و ماژول‌ها را با `exports` معرفی می‌کند؛ مسیرهای زیرمجموعه (`rasa-kit/market`, `rasa-kit/palettes-iran.css`, `rasa-kit/fonts/*`) هم باز هستند.
- فونت‌ها با مسیر نسبی داخل `fonts/fonts.css` سرو می‌شوند. اگر باندلر مسیرها را بازنویسی کرد، پوشهٔ `fonts` را در `public/` بگذار یا `fonts.css` را با مسیر خودت کپی کن.
- ECharts و Three.js اختیاری‌اند و داخل `vendor/` هستند؛ برای نمودارها `vendor/echarts.min.js` را خودت سرو کن. هیچ CDN لازم نیست.
- اگر فقط چند ماژول می‌خواهی، همان‌ها را import کن؛ درخت وابستگی هر ماژول کوچک است.

## ۳. کپی مستقیم (بدون npm)

فقط این دو پوشه را کنار پروژه‌ات بگذار:

```
your-app/
├── kit/        ← CSS + JS
├── fonts/      ← ۱۶ فونت با مجوز
└── index.html
```

```html
<html lang="fa" dir="rtl" data-theme="light" data-palette="firouzeh">
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="kit/tokens.css">
<link rel="stylesheet" href="kit/kit.css">
<link rel="stylesheet" href="kit/layout.css">
<script type="module">
  import "kit/theme.js";
  import "kit/branding.js";
  import { shell } from "kit/layout.js";
  import { brand, superAdmin } from "kit/branding.js";
  superAdmin({ page: "home" });
</script>
```

## ۴. خروجی تک‌فایل و رمزدار

```sh
node scripts/build-offline.mjs templates/report.html dist/report.html
node scripts/build-offline.mjs templates/report.html dist/board.html --password "1234" --title "گزارش هیئت‌مدیره"
```

- CSS، فونت، تصویر و گراف ماژول‌ها داخل یک HTML می‌روند.
- با `--password` کل صفحه با AES-256-GCM و PBKDF2-SHA256 (۲۱۰٬۰۰۰ تکرار) قفل می‌شود.
- خروجی از فلش، واتساپ یا ایمیل باز می‌شود؛ هیچ درخواستی به اینترنت ندارد.

## ۵. انتشار

| محل | کار |
|---|---|
| GitHub Pages | مخزن را وصل کن؛ همان فایل‌ها منتشر می‌شوند |
| Netlify / Cloudflare Pages | پوشهٔ ریشه، بدون build command |
| سرور خودت | Nginx/Apache با MIME درست برای `.js` (`text/javascript`) و `.woff2` (`font/woff2`) |
| داخل محصول | پوشهٔ `kit` را نگه دار و از مسیر نسبی import کن |

برای کش: فایل‌های `fonts/` و `vendor/` را بلندمدت کش کن؛ CSS و JS را با نسخه (`?v=0.3.0`) یا هش محتوا سرو کن.

## ۶. برند و تم سراسری

دو لایه داری:

1. **پالت‌های آماده** — `data-palette="rasa|isfahan|firouzeh|zaferan|anar|pesteh|yazd|gol|kerman|lapis|night|men|women|jahesh|sepah"`.
2. **موتور تم** — یک رنگ برند بده، بقیهٔ توکن‌ها ساخته می‌شوند:

```js
import { setTheme } from "rasa-kit/theme";
setTheme({ custom: true, seed: "#0b6f76", accent: "#e7c66a", surface: 34, contrast: "high", mode: "auto", motion: "calm", read: 70 });
```

همه‌چیز در `localStorage` می‌ماند و در همهٔ صفحه‌هایی که `layout.js` یا `superAdmin` را دارند اعمال می‌شود. پنل کامل: دکمهٔ «برند و کنترل» پایین صفحه.

- خروجی CSS: از تب «رنگ» → «دریافت CSS».
- بازگشت به پالت: `resetTheme()`.

## ۷. ساختار مخزن

```
kit/            توکن، کامپوننت، نمودار، داده، تم، برند
fonts/          ۱۶ فونت + مجوز
vendor/         ECharts، Three.js
templates/      قالب‌های کامل: سایت، فرم‌ها، گزارش، سوپر ادمین
pages/          صفحه‌های نمونه
dashboards/     ۶ داشبورد
brand/          نشان‌ها و کتاب برند
docs/           نصب، کامپوننت‌ها، دسترس‌پذیری، ابزارها
scripts/        check، build-offline
skill/ agents/  اسکیل و ایجنت برای Claude Code
```

## ۸. به‌روزرسانی

```sh
git pull            # یا
npm update rasa-kit
node scripts/check.mjs
```

`CHANGELOG.md` مرجع تغییرهاست. نسخه‌ها semver‌اند: `0.x` ممکن است API را تغییر دهد؛ برای تولید نسخه را pin کن.

## مجوز

کد و مستندات MIT. فونت‌ها OFL یا مالکیت عمومی (فایل مجوز کنار هر فونت). ECharts با Apache-2.0 و Three.js با MIT. نشان و نام «رسا استودیو» جزو MIT نیست.
