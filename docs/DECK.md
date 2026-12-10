# Deck (ارائه)

`<rasa-deck>` turns `<section class="rk-slide">` children into a 16:9 presentation. The board is 1440×810 and is scaled to fit the screen with no scroll. Under 700px it becomes a vertical feed of readable cards. It prints one slide per A4-landscape page and follows `data-palette`, `data-theme` and the page language (fa · ar · en, RTL and LTR). Live demo: `pages/deck.html`.

```html
<link rel="stylesheet" href="../kit/kit.css">
<link rel="stylesheet" href="../kit/deck.css">
<script type="module" src="../kit/islimi.js"></script>
<script type="module" src="../kit/deck.js"></script>

<rasa-deck>
  <div data-deck-tools><!-- optional: your buttons, moved into the bar --></div>
  <section class="rk-slide" data-layout="cover">…</section>
  <section class="rk-slide" data-layout="kpis">
    <header class="rk-sh"><div><h2>عنوان</h2><span class="rk-kick">زیرعنوان</span></div></header>
    <div class="rk-kcards">
      <div class="rk-k" data-step><span class="ic">…svg…</span><span><span class="v" data-count="12"></span><span class="u">رنگ</span></span><span class="l">برچسب</span></div>
    </div>
    <aside class="notes">یادداشت گوینده</aside>
  </section>
</rasa-deck>
```

## Layouts (`data-layout`)

| Layout | Body |
|---|---|
| `cover` | `.rk-dcopy` (pill, `h1` with `<em>`, lead, `.rk-dfoot` with presenter and `.rk-gold` credit) + `.rk-dmedal` motif |
| `chapter` | `.rk-dring` motif, `.rk-cnum[data-chapter="1"]`, `h2`, lead. Night surface. |
| `statement` | one `h2` with `<em>`, `.rk-divider` |
| `bignum` | `.rk-big` > `.v[data-count]` + `.u`, then `h2` and lead; `.rk-ghost` watermark |
| `kpis` | `.rk-kcards` > `.rk-k` (icon, value, unit, label), always centred and symmetric |
| `split` | `.rk-body` > `.rk-text` (lead + `.rk-list`) + `.rk-visual` |
| `compare` | `.rk-cols` > two `.rk-col` (h3 + ul); the deck adds the «در برابر» chip between them in the page language |
| `steps` | `ol.rk-steps` > `li` (`h3`, `p`); the deck numbers the connected circles; vertical in the feed |
| `timeline` | `ol.rk-line` > `li` (`b` era, `h3`, `p`); glowing stations |
| `table` | `table.rk-dtable`; `.n` cells for numbers, `.bar[style="--w:60%"]` for an inline bar. On phones rows become cards (labels from `th`). |
| `chart` | `.rk-chart` (any kit/charts.js preset wrapped in `bigChart()`) + `.rk-dside` facts |
| `quote` | `blockquote` (put «» in the text) + `cite` |
| `grid` | `.rk-dtiles` > tiles with a motif, `b`, `small`; numbered per language |
| `formula` | `.rk-formula` > `.eq` (`.op`, `mark`) + `.cap`; `.rk-def` below |
| `quiz` | `.rk-quiz` > `.rk-q`, `.rk-opts` > `button.rk-opt` (`data-ok` on the right one), `.rk-qfoot` > `.rk-reveal` + `.rk-why`. Letters follow the language (الف ب ج د · أ ب ج د · A B C D). |
| `summary` | `ol.rk-sum` > `li`; big gradient numbers |
| `end` | `h2 > em`, lead, presenter `.rk-fl-slot` + credit |

The deck adds the slide-number badge (`.rk-sn`, inside `.rk-sh`) and the outlined watermark number (`.rk-wm`) by itself. Both use the page's digits.

## Builds, numbers and motion

- `data-step` reveals an item on next. Use `data-step="2"` to group items; otherwise DOM order is used. Next reveals before it moves on, and prev hides before it goes back.
- `data-count="64000"` counts up when the slide opens (`data-dec="1"` for decimals). `data-num` only localises the digits.
- `data-words` on a title makes it arrive word by word. It never splits letters, so Persian stays joined.
- Each slide's parts rise in turn. The entering slide comes from the side you travel to. Chains grow from station to station, the newest timeline station breathes, table bars grow, and motifs with `draw` are drawn by pen (again on each step). Reduced motion turns all of this off.

## Keys and controls

| Key | Action |
|---|---|
| → ← | next/prev, following the page direction (in RTL ← is next) |
| ↓ ↑, PageDown/Up, Space, Shift+Space | next / prev |
| Home / End | first / last slide |
| G or Esc | overview grid |
| F | fullscreen |
| N | speaker notes (from `<aside class="notes">`) |
| 1–6 | pick a quiz option |

There are also click zones on the board edges, swipe, and the bar (prev, progress «۴ / ۱۹», next, overview, notes, fullscreen, print). The URL hash follows the slide (`#s4`, or the slide's own `id`). Keys use `e.code`, so they work with a Persian keyboard layout.

## JS API

```js
const d = document.querySelector("rasa-deck");
d.next(); d.prev(); d.go(5, { end: true });   // end: show all steps
d.index;                                       // current slide
d.overview(true); d.notes(true); d.fullscreen();
d.addEventListener("rk:slide", (e) => e.detail); // { index, slide, step }
import { bigChart, flowerSVG, pad2, BOARD } from "../kit/deck.js";
```

Attributes on `<rasa-deck>`: `feed-below="700"` sets the feed breakpoint, and `no-hash` stops hash updates. Items marked `data-deck-wide` in the tools slot hide on tablet-width boards.

## Phone feed and print

- **Feed** (width < 700, or a tall narrow screen): slides become stacked cards with the phone type scale. Steps and timelines turn vertical, tables become cards, and every step is shown. Each card plays its entrance once as it scrolls in, and the sticky bar tracks the card in view. Zero sideways scroll at 375.
- **Print**: `@page A4 landscape`, one slide per page, all steps shown, animations finished, bar hidden.
