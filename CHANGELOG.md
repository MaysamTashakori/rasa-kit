# تغییرات · Changelog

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
