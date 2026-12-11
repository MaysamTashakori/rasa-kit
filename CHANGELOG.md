## 0.9.0 · ۲۰ آذر ۱۴۰۵ (2026-12-11)

**هشت داشبورد تازه، یک گالری محصول، و برندینگ جدا برای هر بخش.**

### Added
- **`dashboards/clinic.html`** — مطب پزشکان: نوبت پزشکان، صف انتظار، ساعت‌های پیک، پیگیری‌ها و جریان زنده.
- **`dashboards/shop.html`** — ویترین فروشگاه: قیف خرید، پیک خرید، پرفروش‌ها و ویترین زندهٔ محصول.
- **`dashboards/realestate.html`** — دستیار مشاور املاک: فایل، لید داغ، قیف تا قرارداد و کمیسیون.
- **`dashboards/school.html`** — دستیار معلم: برنامهٔ کلاس، حضور، تکالیف و دانش‌آموزان در خطر.
- **`dashboards/agentos.html`** — اتاق فرمان: ۱۳ ایجنت در ۵ تیم، جریان کار، صف تأیید انسانی، ربات‌ها و دستیار فرمان.
- **`dashboards/automation.html`** — کارگاه خودکارسازی: شش قاعدهٔ فایل، جست‌وجوی ایندکس، زمان آزادشده و گزارش اجرا.
- **`apps/index.html`** — گالری «رسا اپس» با شش افکت: کارت‌های شیشه‌ای، کاروسل، شبکهٔ مایل، لوگوی شیشهٔ مایع، نمودار اوج و فوتر.
- **`kit/dash.js`** — `dayRail()` (خط زمان روز با اسکرول افقی و خط «الان»)، `listRows()` و `dossier()`.
- **`kit/branding.js`** — `brandScope()`: هر بخش برند خودش را جدا ذخیره می‌کند.
- ناوبری داشبوردها: فروشگاه، مطب، املاک، آموزش، ایجنت‌ها و خودکارسازی (fa / ar / en).

### Changed
- **`kit/dash.css`** — قطعه‌های تازهٔ `.rk-dayrail`، `.rk-list` و `.rk-dossier`؛ `align-content:start` روی بنتو تا کارت کوتاه به ارتفاع همسایه کشیده نشود؛ هر کارت در ستون خودش می‌ماند.
- **`dashboards/salon.html`** — نام برند و بلوک برندینگ.
- **`dashboards/index.html`** — گالری از ۶ به ۱۲ داشبورد.
- **`index.html`** — کاشی «رسا اپس» و شمار تازهٔ داشبوردها.

### Fixed
- تداخل نام `.rk-day` با تقویم هفتگی کیت (`kit.css`) که نقطه‌های قرمز روی بلوک‌ها می‌گذاشت.

## 0.8.3 · ۲۰ آذر ۱۴۰۵ (2026-12-11)

**گره واقعی در همه‌جا، و دروازهٔ کیفیت روی گیت‌هاب.**

### Changed
- **`<rasa-motif kind="girih">`** حالا از `kit/girih.js` می‌آید: کاشی‌های مستند ۴٫۸٫۸ با تسمهٔ ۵۴ درجه، به‌جای تقریب قبلی ستاره و صلیب. هر صفحه‌ای که گره را پس‌زمینه دارد (خانه، ۴۰۴، ورود، معرفی، ارائه) نقش واقعی می‌گیرد. صفت `tiles` چگالی را می‌دهد: هرچه بیشتر، ریزتر.
- **`kit/rasa.js`**: `girih` و `mathart` به بشکه اضافه شدند.
- **`docs/COMPONENTS.md`** و **`README.md`**: ردیف گره‌چینی و هندسهٔ ریاضی.

### Added
- **`.github/workflows/quality.yml`**: سه دروازه روی هر push و PR: `check`، `audit`، `type-scale --check`.

## 0.8.2 · ۲۰ آذر ۱۴۰۵ (2026-12-11)

**ممیزی کامل پروژه و رفع ۱۰ دسته ایراد.**

### Added
- **`scripts/audit.mjs`**: ممیزی بدون وابستگی برای کل پروژه: پیوندها و `url()` و `@import`، ایمپورت و نام‌های صادرشده، `lang/dir/title/viewport/icon`، شناسهٔ تکراری، متغیرهای CSS، JSON، هم‌خوانی نسخه با چنج‌لاگ، mojibake، خط تیرهٔ بلند در فارسی، و گزارش حجم. `npm run audit`.
- **`docs/AUDIT.md`**: چه چیزی سنجیده می‌شود، نتیجه، و اینکه چه چیزهایی عمداً خطا نیستند.

### Fixed
- **۱۴ فایل با متن دوبارکدگذاری‌شده**: هدرهای CSS و JS که با کدپیج ویندوز خوانده و بازنویسی شده بودند؛ همه ترمیم و سرصفحه‌ها از نو نوشته شد.
- **BOM در `package.json`** که JSON را نامعتبر می‌کرد.
- **سه پیوند شکسته** در `pages/use.html` و **شناسهٔ تکراری `map`** در `templates/map.html`.
- **۲۶ صفحه بدون `description`** و **۲ صفحه بدون فاوآیکن**.
- **۱۵ خط تیرهٔ بلند** در متن فارسی، تبدیل‌شده به «·».
- خطای خود ممیزی: کدهای نمونهٔ `<pre>` و رشته‌های `${…}` به‌عنوان پیوند واقعی شمرده می‌شدند.

### Changed
- `npm run check`، `npm run audit` و `npm run type` در کنار `npm run serve` و `npm run server`.

# تغییرات · Changelog

## 0.8.1 · ۲۰ آذر ۱۴۰۵ (2026-12-11)

**گره‌چینی با هندسهٔ مستند، و هندسهٔ ریاضی به‌شکل تصویر.**

### Added
- **`kit/girih.js`**: پنج کاشی گره (طبل ۱۴۴°، شش‌بند ۲×[۷۲،۱۴۴،۱۴۴]، سرمه‌دان ۲×[۷۲،۷۲،۲۱۶]، ترنج ۲×[۷۲،۱۰۸]، پنج ۱۰۸°) که با راه‌رفتن روی یال‌های برابر ساخته می‌شوند، و تسمه‌های ۵۴ درجه با روش هنکین/کاپلان. پنج شبکهٔ مستند: ۴٫۸٫۸، ۴٫۴٫۴٫۴، ۶٫۶٫۶، ۴٫۶٫۱۲، ۳٫۱۲٫۱۲.
- **`templates/girih-lab.html`**: پنج کاشی با زاویه و تعداد گوشه، پنج الگوی تکرارشونده، و منبع‌ها.
- **`kit/mathart.js`**: نه شکل ریاضی با ساخت واقعی: مارپیچ طلایی، گل‌آفتاب (زاویهٔ ۱۳۷٫۵۰۷۷)، اسپیروگراف، هارمونوگراف، صفحهٔ چلادنی، چرخ‌دندهٔ فوریه، زیگپینسکی، دانهٔ برف کخ و مارپیچ اعداد اول.
- **`templates/math.html`**: گالری نه شکل با رابطه و کد هر کدام.
- کلاس‌های `.g-line`، `.g-fill`، `.g-star` در `kit.css` برای کاشی‌ها.

### Removed
- تلاش قبلی برای بازنویسی اسلیمی با هندسهٔ اختراعی حذف شد؛ نقش‌های تزئینی قبلی در `kit/islimi.js` سر جای خود ماندند تا وقتی منبع دقیق برایشان پیدا شود.

### Fixed
- نوار ناوبری با ۱۶ پیوند از صفحه بیرون می‌زد؛ حالا داخل خودش اسکرول می‌شود و لبهٔ محو دارد.

## 0.8.0 · ۲۰ آذر ۱۴۰۵ (2026-12-11)

**خوانایی، یکپارچگی و لایهٔ خلاق: مقیاس نوع، یک استایل‌شیت، نقشهٔ ایران، نمودار و درسنامه، برد مداری، کاور، اپ، ایجنت، ناوبری، CRM و ماشین‌حساب.**

### Added
- **مقیاس نوع** (`kit/tokens.css`): نردبان `--fs-2xs` تا `--fs-4xl` با کف ۱۳ پیکسل برای متن خواندنی؛ `scripts/type-scale.mjs` ۹۹۷ اعلان را در ۷۲ فایل بالا آورد و با `--check` نگهبان است. `docs/TYPOGRAPHY.md`.
- **یک استایل‌شیت** (`kit/rasa.css`): ترتیب توکن → جزء → چیدمان → المان → بخش → برند → حرکت؛ ۵۳ صفحه به آن منتقل شد. `kit/rasa.js` هم برای ماژول‌ها.
- **حرکت** (`kit/flow.css`, `kit/flow.js`): `<rasa-process>` با ریل اندازه‌گیری‌شده، `<rasa-roadmap>` با ریل پرشونده، `.rk-depth` تیلت سه‌بعدی و `<rasa-cube>`؛ `templates/flow.html`.
- **اسکرول خلاق** (`kit/scroll.css`, `kit/scroll.js`): خط خواندن، صحنهٔ میخ‌شده، ریل افقی، کارت‌های روی هم، داستان با تصویر ثابت و پارالاکس.
- **برد مداری** (`kit/circuit.css`, `kit/circuit.js`): سطوح، مسیرهای مسی، پد، چیپ و سیگنال متحرک؛ مسیرها خودکار از جای گره‌ها کشیده می‌شوند.
- **کاور و هنر هوش مصنوعی** (`kit/cover.css`, `kit/cover.js`): سه کاور، گوی زنده، میدان عصبی، ذرات و **چهرهٔ ایجنت** از هش نام (شش طرح، همیشه یکسان).
- **قاب اپ** (`kit/device.css`): آیفون، اندروید، تبلت، مرورگر و ساعت؛ نوار وضعیت، تب‌بار، دکمهٔ شناور، کارت بانک و ردیف‌های لیست.
- **نمودار و درسنامه** (`kit/diagram.css`, `kit/diagram.js`): فلوچارت با تصمیم و برچسب، نمودار تابع با مساحت زیر منحنی، مولکول (بنزن/آب/اتانول)، جدول تناوبی فشرده و **تختهٔ درس** با فرمول و پرسش.
- **نقشهٔ ایران** (`kit/map.css`, `kit/map.js`, `data/iran-divisions.json`): ۳۱ استان از دادهٔ geoBoundaries، کد ISO 3166-2، مرکز و ۷۰+ شهر؛ انتخاب، بزرگ‌نمایی، رنگ‌آمیزی داده، جست‌وجو، breadcrumb. `templates/map.html`.
- **سالن و ساختمان** (`kit/venue.css`, `kit/venue.js`): نقشهٔ صندلی سینما/تئاتر/ورزشگاه با انتخاب، کلید جهت‌دار و «بهترین صندلی»؛ نقشهٔ ایزومتریک طبقه‌ها.
- **CRM و پروفایل** (`kit/crm.css`, `kit/crm.js`): پروندهٔ ۳۶۰ با امتیاز و خط زمان، قیف با درگ، پروفایل اجتماعی. `templates/crm.html`.
- **ناوبری** (`kit/nav.css`, `kit/nav.js`): هدر شناور، مگامنو، ریل عمودی، سایدبار تاشو با حافظه، نوار افقی با قرص لغزان، داک، فوتر بزرگ و شیت موبایل. `templates/nav.html`.
- **پول** (`kit/calc.css`, `kit/calc.js`): ماشین‌حساب با تاریخچه و صفحه‌کلید (ارزیاب امن، بدون `eval`)، برنامهٔ اقساط با جدول، تقسیم صورتحساب.
- **کارت‌پیکر** (`kit/pick.css`, `kit/pick.js`): پشتهٔ کارت با کشیدن، کلید ← → و بازگشت.
- **گانت پیشرفته** (`kit/gantt.js`): وابستگی با فلش، نقشهٔ پایه، مسیر بحرانی و جابه‌جایی نوار با درگ.
- **پالت تازه** (`kit/palettes-creative.css`): aurora، kish، tabriz، neon، dusk، shiraz.
- **آیکن‌های تازه**: `x`، `undo`، `arrow-*`، `plus`، `minus`، `menu`، `close`، `chevron-down`، `more`، `scissors`، `camera`.

### Fixed
- **امضای سازنده**: `<Made with={♥} by="Maysam Tashakori" />` به‌صورت کد خام نمایش داده می‌شد؛ حالا یک نشان گرد خوانا است و در `kit.css` زندگی می‌کند.
- **اسکرول افقی**: ریل افقی در گرید، عرض ذاتی ۱۷۵۵ پیکسل می‌ساخت؛ با `min-width:0` رفع شد.
- **گانت**: حلقهٔ ResizeObserver ارتفاع را تا ۲۲۰٬۰۰۰ پیکسل بزرگ می‌کرد؛ حالا فقط با تغییر عرض دوباره رسم می‌شود.
- **اسکرول‌بار ویندوز** در بلوک‌های کد و فهرست‌ها با یک استایل نازک و تم‌پذیر جایگزین شد.
- فلوچارت روی موبایل به یک ستون خوانا تبدیل می‌شود تا متن زیر ۱۱ پیکسل نرود.

## 0.7.0 · ۱۹ آذر ۱۴۰۵ (2026-12-10)

**صندوق چندکاناله + CRM و سرور واقعی لایسنس/پرداخت.**

### Added
- **صندوق و CRM** (`templates/inbox.html`): اینستاگرام، تلگرام، بله، واتساپ، ایمیل و وب؛ گفت‌وگو، پاسخ سریع، پروندهٔ مشتری، قیف فروش با درگ و مخاطبین.
- **سرور لایسنس** (`server/`): `license.mjs` با HMAC-SHA256، `gateways.mjs` برای زرین‌پال و آیدی‌پی، `index.mjs` با checkout/callback/verify و درگاه دموِ محافظت‌شده.
- **کلید سروری در کلاینت**: `kit/agents.js` کلید `RASA.<payload>.<sig>` را برای نمایش باز می‌کند؛ اعتبارسنجی امضا سمت سرور می‌ماند.
- `npm run server` و `server/README.md` با env، جریان پرداخت و قواعد امنیتی.

### Security
- قیمت و پلن فقط سمت سرور؛ کلاینت مقدار نمی‌فرستد.
- Secret در مرورگر نیست؛ در production اجباری است.
- دمو فقط با `PAYMENT_DEMO=1` و همه‌چیز `demo: true`.

## 0.6.0 · ۱۹ آذر ۱۴۰۵ (2026-12-10)

**پوستهٔ یکپارچه، فضای دانش، اتصال ربات و رفع دکمهٔ سفید روی سفید.**

### Added
- **فضای RAG** (`templates/rag.html`): منابع، قطعه‌ها با امتیاز، پاسخ با ارجاع، تنظیم top-k/مدل و افزودن منبع.
- **اتصال ربات** (`templates/bots.html`): پیکربندی تلگرام/بله/وب، ذخیرهٔ محلی توکن، پیش‌نمایش webhook و **جابه‌جایی گام‌ها با درگ**.
- **پوستهٔ مشترک**: `mountSite` در `sitebar.js` برای صفحه‌هایی که قبلاً `site()` داشتند (هدر + فوتر یکسان)؛ گالری، پرامپت‌ها، رنگ و سایت.
- **پالت واحد**: همهٔ صفحه‌ها روی `lapis`؛ قابل تغییر سراسری از سوپر ادمین.

### Fixed
- **دکمهٔ سفید روی سفید**: دکمه‌های ثانویه در هیروی تیره (صفحهٔ اصلی، `sections.hero`، `cta-band` و `motion`) حالا شیشه‌ای تیره با متن روشن‌اند؛ دیگر متن سفید روی سطح سفید نیست.
- حذف شنوندهٔ `st-nav` بعد از جایگزینی هدر فروشگاه.

## 0.5.0 · ۱۹ آذر ۱۴۰۵ (2026-12-10)

**یک زبان طراحی: لوگوی رسمی، یک پالت، مرکز فرماندهی، شبکه‌ها، ربات‌ها، اسکیل‌ها و حرکت.**

### Added
- **یکپارچگی رنگ**: همهٔ صفحه‌ها و داشبوردها روی پالت «لاجورد و زر» (`lapis`) قفل شدند؛ لوگوی رسمی طلا/شب در هدرها، هیرو، فاوآیکن و واترمارک.
- **مرکز فرماندهی** (`templates/command.html`): ساعت زنده، درآمد امروز، چهار چراغ، جریان کار، KPI، ایجنت‌های زنده، SLA، گفت‌وگوی ایجنت و رویدادها.
- **شبکه‌های اجتماعی** (`templates/social.html`): پنج حساب، روند دسترسی، بهترین زمان، صندوق پیام، زمان‌بندی و ساخت پست.
- **ربات‌ها** (`templates/bots.html`): شش قالب، سازندهٔ گام‌به‌گام، ویرایش گام و شبیه‌ساز زنده.
- **اسکیل‌ها و کد** (`templates/skills.html`, `kit/code.css`): نُه قطعه‌کد، کپی، آزمایشگاه QR/پول/جرقه و دموی زنده.
- **حرکت و خط** (`templates/motion.html`): خطوط زنده، تیلت، ظهور، گذار نما، پترن و شمارش؛ با کلید «حرکت آرام».
- **هدر مشترک** (`templates/sitebar.js`): یک نوبار برای فروشگاه، ایجنت‌استور، فرماندهی، شبکه‌ها، ربات‌ها و اسکیل‌ها.
- **قفل حرکت آرام** در `kit.css` برای `html[data-motion=calm]`.

### Notes
- پالت صفحات قابل تغییر با سوپر ادمین است؛ `lapis` فقط پیش‌فرض یکپارچه است.

## 0.4.0 · ۱۹ آذر ۱۴۰۵ (2026-12-10)

**فروشگاه، کیف پول، پرداخت، فاکتور و ایجنت‌های پولی روی GitHub.**

### Added
- **نشان رسمی** (`brand/`): نشان طلا و شب رسا استودیو از موشن اصلی؛ `rasa-symbol-light/dark.svg`، `rasa-mark-mono.svg` برای واترمارک، `rasa-logo-motion.svg` برای جلد، و `brand/LOGO.md` با قواعد. هدرها، هیرو، فاوآیکن و کتاب برند به آن وصل شدند.
- **فروشگاه** (`kit/commerce.js`, `commerce.css`, `templates/store.html`): ۹ محصول در ۵ دسته، جست‌وجو، سبد خرید، کد تخفیف، مالیات ۹٪، کیف پول، شارژ، پرداخت کارتی، بازگشت ۱٪، سفارش‌ها، فاکتور A4 و رسید با QR.
- **ایجنت‌های رسا** (`kit/agents.js`, `agents/catalog.json`, `agents/README.md`, `templates/agent-store.html`): ۹ ایجنت در سه پلن؛ ویترین با مدار متحرک، جزئیات، قفل دستور و فعال‌سازی لایسنس نمایشی.
- **فضای کار ایجنت** به کاتالوگ وصل شد؛ ایجنت‌های پولی قفل‌اند و با لایسنس باز می‌شوند.
- **مجوز و تحویل**: GitHub Sponsors + مخزن خصوصی؛ کلیدهای `RASA-PRO-DEMO`، `RASA-STUDIO-DEMO` و `RASA-BUNDLE-DEMO` برای تست رابط.
- آیکن `play` و به‌روزرسانی `package.json` به ۰٫۴٫۰.

### Notes
- پرداخت و کیف پول **دمو** هستند؛ هیچ کارت یا تراکنش واقعی انجام نمی‌شود.
- اعتبارسنجی لایسنس سمت مرورگر نمایشی است؛ تولید باید سمت سرور باشد.

## 0.3.0 · ۱۹ آذر ۱۴۰۵ (2026-12-10)

**پایهٔ همهٔ محصولات رسا: تم سراسری، سوپر ادمین، بازار، گانت، QR واقعی، خروجی اکسل و قالب‌های کامل.**

### Added
- **موتور تم سراسری** (`kit/theme.js`): یک رنگ برند → همهٔ توکن‌ها؛ سطح، کنتراست، حالت روز/شب/خودکار، حرکت آرام، عرض خواندن؛ خروجی `theme.css`؛ ذخیره روی دستگاه و اعمال در همهٔ صفحه‌ها.
- **سوپر ادمین** (`kit/branding.js`, `branding.css`): دکمهٔ شناور «برند و کنترل» با چهار تب (هویت، ظاهر، رنگ، زبان، خروجی)؛ ۱۵ پالت ایرانی، رنگ سفارشی، فونت، گوشه، تراکم، قفل کنترل، دریافت/بارگذاری JSON.
- **قالب‌های کامل** (`templates/`):  - `site.html`: هیرو شبانه، خدمات، چهار قدم، گالری فیلترشو، قیمت با دوره، نظرها، پرسش‌ها و خبرنامه؛
  - `forms.html`: ورود، ثبت‌نام با قدرت رمز، تسویه با جمع زنده، نظرسنجی، ویزارد سه‌مرحله‌ای و نوار کنترل‌ها؛
  - `report.html`: خلاصه، روند، پل سود، ماتریس ریسک، گانت، سناریوساز زنده، جدول و CSV/XLSX/چاپ؛
  - `admin.html`: استودیوی برند، نقش‌ها، پرچم‌های ویژگی، کاربران و رویدادها؛
  - `index.html`: فهرست قالب‌ها.
- **بلوک‌های صفحه** (`kit/sections.js`, `sections.css`, `templates/blocks.html`): لوگو، نوبار واکنش‌گرا، سایدبار، سرصفحه، هیرو، خدمات، آمار، چهار قدم، قیمت، نظرها، پرسش‌ها، CTA و فوتر · همه به‌صورت تابع و با توکن.
- **هفت قالب تازه** (`templates/`): گالری با لایت‌باکس و صفحه‌کلید، کتابخانهٔ پرامپت با سازنده، فضای کار ایجنت با گام‌های اجرا، نقشهٔ فکری شعاعی با خروجی SVG/PNG، استودیوی رنگ و کنتراست AA/AAA، داشبورد منابع انسانی با پروندهٔ همکاران، و نسخهٔ چاپی A4 با سربرگ و امضا.
- **قالب‌بندی** (`kit/format.js`): گروه سه‌رقمی، پول هوشمند (هزار/میلیون/میلیارد)، تاریخ شمسی کوتاه/بلند/ISO، تبدیل از شمسی و زمان نسبی.
- **مودال پیشرفته** (`kit/modal.js`): `modal`, `confirmModal`, `formModal`, `drawer`؛ Promise، فوکوس، Esc و انیمیشن خروج.
- **خروجی PDF** (`kit/export.js`): `exportPDF` روی چاپ A4، در کنار XLSX/CSV/PNG.
- **رسا سنج** (`pages/market.html`, `kit/market.js`): نوار نمادها، عمق بازار، نقشهٔ گروه‌ها، شمعی با حجم و میانگین، رادار، دیده‌بان، سیگنال‌ها، پرتفوی و سفارش نمونه.
- **نمودارها**: شمعی (`candles`)، رادار، واترفال و تری‌مپ؛ تولتیپ فارسی، رنگ‌های معنادار و انیمیشن ورود.
- **گانت شمسی** (`kit/gantt.js`, `gantt.css`): بازهٔ کامل، نوارهای رنگی، پیشرفت، نقطهٔ عطف با پالس، خط امروز یکپارچه، تولتیپ زنده و چیدمان موبایل.
- **ماتریس ریسک** (`kit/matrix.js`): ۵×۵ با شمارش، جزئیات زنده و کلید.
- **خروجی** (`kit/export.js`): CSV با BOM، XLSX واقعی (ZIP/OOXML بدون وابستگی، شیت RTL، عدد واقعی)، PNG و چاپ یک بلوک.
- **QR واقعی** (`kit/qr.js`): رمزگذار کامل بایت‌مود، نسخه ۱–۱۰، ECC M، هشت ماسک؛ ۱۱۲/۱۱۲ مورد با مرجع پایتون مطابق.
- **روزشمار** (`kit/countdown.js`): روز/ساعت/دقیقه/ثانیه، کاهش حرکت.
- **آیکن‌های رسا** (`kit/icons-rasa.js`): ۷۵ آیکن ۲۴×۲۴ در شش گروه.
- **پالت‌های ایرانی** (`kit/palettes-iran.css`): فیروزه، زعفران، انار، پسته، یزد، گل محمدی؛ و پالت‌های برند جهش و سپه.
- **قالب تک‌فایل رمزدار** (`scripts/build-offline.mjs`): درج CSS/فونت/تصویر و باندل ماژول‌ها، قفل AES-256-GCM با PBKDF2.
- **کارت زنده** (`.rk-card.alive`): یک نور آرام و یک خط تأکید نفس‌کش، با احترام به کاهش حرکت.
- **امضای سازنده**: `<Made with={♥} by="Maysam Tashakori" />` به‌شکل یک نشان طراحی‌شده، با قلب تپنده.

### Changed
- `tokens.css` اکنون پالت‌های ایرانی و برند را import می‌کند.
- پیام‌های نمودار و گانت به i18n منتقل شدند.
- `package.json` به ۰٫۳٫۰، با `exports` کامل برای CSS/JS جدید و `templates/`.
- `README.md` با بخش نصب، تم و برند؛ `docs/INSTALL.md` و `docs/COMPONENTS.md` تازه.

### Fixed
- QR: الگوهای تراز روی خط زمان به‌درستی رسم می‌شوند.
- گانت: خط «امروز» یک‌بار رسم می‌شود، نه در هر ردیف.
- نمودار شمعی: محورها و حجم در چیدمان RTL.
- درصد نوار بازار با ارقام و علامت درست.

## 0.2.0 · ۱۹ آذر ۱۴۰۵ (2026-12-10)

**سه زبان، سه‌بعدی، استودیو پرامپت، داشبوردها، کامپوننت‌ها، صفحه‌ها، ارائه و نشان گره.**

### Added
- `kit/i18n.js`: فارسی، العربية و English with one switch (direction, font, digits, calendar). Every module follows `rk:lang`.
- `<rasa-calendar>` handles any Intl calendar (Persian solar, Gregorian, Hijri) in all three languages.
- **3D studio** (`3d.html`, `kit/three/`):
  - 3D Iran map with province heights, light pillars and arcs from Tehran;
  - shamseh dome, girih wall lit by the pointer, flying carpet, data towers and light ribbons;
  - thin outlines and light ribbons, with front/angle/top views.
- **Prompt studio** (`studio.html`, `kit/studio.js`): design a page visually and get the final prompt in Persian and English, plus Markdown and JSON specs.
- **Components** (`kit/ui.*`, `kit/table.js`, `kit/form.js`, `components.html`):
  - tabs, dialog, bottom sheet, menu, popover, tooltip, stepper, timeline, upload, OTP, rating and slider;
  - advanced table: search, sort, chips, column picker, CSV, phone cards;
  - form validation for mobile, national code and Sheba;
  - wizard.
- **Layouts and pages** (`kit/layout.*`, `pages/`): app shell, site, auth, document layouts and a customizer; 13 pages.
- **Dashboards** (`kit/dash.*`, `dashboards/`):
  - analytics, sales, CRM, finance, salon and a live observatory;
  - each has a period switch, range calendar, comparison, drill drawer, and PNG/CSV export.
- **Slides** (`kit/deck.*`, `pages/deck.html`, `docs/DECK.md`): 16:9 boards in 17 layouts, a phone feed, print and speaker notes.
- **Knot mark and brand book** (`kit/knot.js`, `kit/brand.*`, `knot.html`, `pages/brand.html`):
  - an original interlaced knot replaces the toranj in the hero;
  - lapis and gold palette.
- Outfit font for English UI.
- `package.json` with module exports.
- `scripts/check.mjs` quality gate.

### Changed
- **Palettes follow the 60/30/10 rule:** a palette-tinted calm base, the brand colour, and gold only as light (`--c60`, `--c30`, `--c10`).
- **Charts:**
  - follow the page language: digits, percent sign, LTR/RTL axes;
  - resolve any colour token;
  - labels no longer clip or overlap in RTL.
- Holiday days are muted with a small dot instead of red.
- A lone last card in a grid spans its row.

### Accessibility (WCAG 2.2 AA, see `docs/ACCESSIBILITY.md`)
- Owner's words: «کدها باید در دسترس و زیبا و با قواعد رسا استودیو نوشته و بسته‌بندی باشند».
- **Contrast**, measured from computed colours in all 9 palettes × 2 themes:
  - muted text and live surfaces now pass 4.5:1;
  - the dark brand colours of isfahan, kerman, men, women and lapis are lighter, with dark ink on filled buttons;
  - night by day uses a bronze gold;
  - new tokens `--grad-text` (gradient words) and `--bad-fill` (red count badges).
- **Names:**
  - every chart is `role="img"` with a name from its heading and first values;
  - every 3D canvas has a name, and the Iran map lists its top provinces;
  - calendar days carry the full date.
- **Keyboard:**
  - the calendar has one tab stop and arrow keys;
  - drawers and the phone menu return focus to their opener.
- **Motion:** reduced motion also stops ECharts animation, smooth scrolling and page-level animations.
- **Forms and live text:**
  - autocomplete hints and polite error text;
  - ambient toasts can stay silent;
  - typed replies are read once.
- **Code:**
  - one header style in every kit file;
  - one-line JSDoc on every exported function.

### Rules learned (see `RULES.md`)
- «کارت‌های ایرانی باید متقارن باشه»
- «تم رنگی باید ۶۰ ۳۰ ۱۰ با زیباترین ترکیب‌ها باشه»
- «ظریف، خلاقانه، ابستکت … نوارهای نورانی»

## 0.1.0 · ۱۹ آذر ۱۴۰۵ (2026-12-10)
- First release:
  - Iranian motifs in code with a pen-drawing animation;
  - Jalali calendar;
  - 16 free Persian fonts;
  - Persian numbers;
  - RTL ECharts presets;
  - symmetric KPI cards;
  - 3D tile court;
  - palettes;
  - command palette;
  - phone tab bar;
  - Claude Code skill and agents.
