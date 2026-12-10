---
name: rasa-kit
description: >
  «رسا کیت», the open-source Persian web design kit: Iranian motifs drawn in code (ترنج فرش، شمسه، گل شاه‌عباسی،
  بته‌جقه، اسلیمی اصفهان، گل ختایی، گره‌چینی خاتم، حاشیه‌ی فرش) with pen-drawing animation, a Jalali calendar
  web component, 16 free self-hosted Persian fonts, Persian numbers/money/words, creative RTL ECharts presets,
  a 3D tile court on Three.js, symmetric KPI cards, palettes (rasa, isfahan, kerman, night, men, women),
  light/dark, command palette and a phone tab bar. Use it for ANY Persian/RTL site, landing page, dashboard,
  interactive report or prototype, and whenever the owner asks for «طراحی ایرانی»، «اسلیمی»، «ترنج»، «کاشی»،
  «فرش»، «تقویم شمسی»، «فونت فارسی رایگان»، «نمودار خلاقانه»، «متقارن»، «موبایل ردی»، «زنده»، «رسا کیت» or a
  «قالب» for Iranian web design. Framework-free (vanilla ES modules + custom elements), so it drops into static
  HTML, offline reports, React, Next.js or Vue. Works with maysam-design (structure rules), rasa-studio-ui
  (Rasa Studio product pages) and persian-writing (copy).
---

# Rasa Kit (رسا کیت)

Everything lives next to this file. Open `index.html` through a local server first: it is the live catalogue,
and every section is a copy-paste example. Repo: https://github.com/MaysamTashakori/rasa-kit

| Path | What |
|---|---|
| `kit/tokens.css` | The only file you edit to rebrand. Palettes via `<html data-palette>`, `data-theme="light|dark"`. |
| `kit/kit.css` | Components: card, KPI (symmetric), bento, tiles, field, switch, calendar, palette, toast, tab bar, divider. |
| `kit/islimi.js` | Motifs + `drawOn()` + `<rasa-motif>`. |
| `kit/calendar.js` | `<rasa-calendar mode="single|range">`, heat mode, holidays, keyboard. |
| `kit/jalali.js` | `toJalali`, `toGregorian`, `monthLength`, `isLeap`, `formatLong/Short/Numeric`, `relative`. Uses Intl (no tables). |
| `kit/fa.js` | `faDigits`, `enDigits`, `nf`, `pct`, `delta`, `money` (auto unit), `words` (عدد به حروف), `ordinal`, `zwnj`, `faTree`. |
| `kit/charts.js` | ECharts presets: `bars`, `area`, `radialBars`, `rose`, `ring`, `flow` (sankey), `heatGrid`. Auto RTL, Persian digits, re-theme on palette change. Needs `vendor/echarts.min.js`. |
| `kit/motion.js` | `countUp`, `pop`, `reveal` (`data-reveal`, `data-count`), `scrollWords`, `themeReveal`, `toast`, `typeInto`. |
| `kit/palette.js` | `commandPalette(items)` for Ctrl/⌘+K. |
| `kit/scene3d.js` | `tileCourt(canvas)` 3D tiles + golden shamseh; `pulse()` on live events. Lazy-load it. |
| `fonts/fonts.css` | 16 free fonts (OFL / public domain), licences in `fonts/licenses`. |
| `vendor/` | ECharts 6, Three.js r182 (local copies, no CDN). |
| `brand/` | Rasa Studio marks (not MIT: only for Rasa Studio work). |
| `RULES.md` | The owner's design rules learned across projects. **Read before designing.** |
| `agents/` | `rasa-kit-builder`, `rasa-kit-auditor` (installed to ~/.claude/agents). |

## Start a page

```html
<html lang="fa" dir="rtl" data-theme="light" data-palette="isfahan">
<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="kit/tokens.css"><link rel="stylesheet" href="kit/kit.css">
<script src="vendor/echarts.min.js" defer></script>
<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>
<script type="module">
  import "./kit/islimi.js"; import "./kit/calendar.js";
  import { reveal } from "./kit/motion.js"; reveal();
</script>
<rasa-motif kind="toranj" draw spin style="width:320px"></rasa-motif>
<div class="rk-grid g4" data-reveal>
  <div class="rk-card tick rk-kpi"><span class="label">رزرو امروز</span><span class="value num" data-count="342">۰</span><span class="cmp">▲ ۱۸٪ <small>در برابر دیروز</small></span></div>
</div>
<rasa-calendar mode="range"></rasa-calendar>
```

Copy `kit/`, `fonts/` (only the families you use), `vendor/` into the project. Serve over http (ES modules do not load from file://).
For a single offline HTML report, inline the CSS and JS and base64 the one or two fonts you use.

## Motifs

`<rasa-motif kind="…" draw spin tiles="14" label="…">`. Kinds: `toranj` (carpet medallion, centre rosette spins),
`shamseh`, `shah-abbasi`, `boteh`, `leaf` (islimi), `khataei`, `vine` (islimi scroll), `girih` (khatam pattern, `tiles` = density),
`border` (carpet border band, fills any width). Colours: `--motif-1` lines/gold, `--motif-2` petals, `--motif-3` cores; set them on
any ancestor to recolour. `--m-sw` = line width. `el.redraw()` replays the pen. Mirror a vine with `transform:scaleX(-1)` so
both sides match (symmetry). Builders (`toranj(R)`, `shamseh(R,n)`, `petal`, `starPath`, `girihPattern`, `borderPattern`, `vine`)
return SVG strings for your own compositions.

Hero recipe «ایران زنده» (see `index.html`): night gradient → faint `girih` (opacity .13, radial mask, slow drift) → mirrored `vine`
| `toranj draw spin` | `vine` → title with one gradient word → `border` band at the bottom. One breathing glow behind the toranj.
Nothing else moves. On phones hide the vines.

## Rules that bite (full list in RULES.md)

1. **Symmetric cards.** Centre label, number and comparison on one axis (`.rk-kpi`), or fill both halves (`.rk-kpi.split`).
   Never start-aligned text with an empty half. Grids 4→2→1, odd last item spans the row.
2. **Zero horizontal scroll** at 375, 768, 1366: `document.documentElement.scrollWidth === innerWidth`.
3. **Persian:** Persian digits everywhere (`nf`, `faTree`), ZWNJ (`zwnj`), «گیومه», no em dash, no ezafe kasra in UI text.
   Split animated text by words, never letters (letters must stay joined). Codes and kbd stay Latin (`.latin`).
4. **Numbers are heroes** (`.num`, 900 weight, tabular). Every comparison names its period: «▲ ۱۲٪ در برابر آبان».
5. **Brand colours carry everything.** Red/amber only as a small dot or the notification count. No red in charts.
6. **Alive = small:** one breathing dot or glow, a pen drawing once, count-up, pop on change. No shine sweeps, no particle storms.
7. **Crisp corners** (tokens `--r-*`), pills only for chips. Tiles instead of dropdowns for 2–5 choices.
8. **Minimal text:** titles 1–3 words, no helper paragraphs.
9. **Self-host everything** (fonts, libraries): Iranian networks and offline reports.

## Before you call it done

Run the `rasa-kit-auditor` agent (or do its checklist yourself): console clean, scroll check at 375/1366, both themes,
symmetry of every card, Persian digits, ZWNJ, screenshots. Log the owner's praise or rejection in RULES.md with his words
and the date, then copy the line into the maysam-design lessons log.
