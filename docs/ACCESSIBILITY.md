# Accessibility (دسترس‌پذیری)

Rasa Kit targets **WCAG 2.2 level AA** in Persian, Arabic and English, in both themes and in every palette.
This page says what the kit guarantees and how to keep it that way when you change it.

## What the kit guarantees

### Keyboard
- Every control is a native `button`, `a`, `input` or `dialog`, or a custom element with the matching role and keys.
- A visible focus ring everywhere: `:focus-visible { outline: 2px solid var(--pri) }` in `kit/kit.css`. Controls built on hidden inputs (tiles, switches, segmented controls) draw the ring on their visible part.
- Overlays:
  - **Dialogs and bottom sheets** (`dialog.rk-dialog`, `dialog.rk-sheet`, `confirmDialog()`, the Ctrl+K palette) are modal `<dialog>`s. Focus moves in and stays in, Esc closes, and focus returns to the opener.
  - **Drawers and the phone menu** (`sheet()` in `layout.js`, the dashboard drill drawer) move focus in. Esc or the scrim closes them, and focus returns to the opener. A closed drawer is `visibility: hidden`, so it never takes focus.
  - **Menus and popovers** use the top layer. Arrow keys, Home and End move between items. Esc or Tab closes them, and focus returns to the trigger.
- Composite widgets have one tab stop and arrow keys inside:
  - tabs (`<rasa-tabs>`);
  - the rating radio group;
  - OTP boxes;
  - the calendar (arrows move by day and week and cross months).
- `<rasa-deck>` runs from the keyboard: arrows, Space, G or Esc for the overview, N for notes, F for fullscreen.

### Names, roles and states
- Icon-only buttons carry `aria-label`. `data-i18n-title="key"` sets both `title` and `aria-label` in the page language.
- Tabs, menus, dialogs, switches, the pager, the stepper and the rating use the correct roles. They also set the matching states: `aria-selected`, `aria-expanded`, `aria-pressed`, `aria-current`, `aria-checked`.
- **Charts**: `charts.js` gives every chart `role="img"` and a name. The name is built from the card heading plus the first values, or the peak cell of a heat grid, and it is rebuilt after a language switch. If you write your own `aria-label`, the kit keeps it. Use `data-label` to replace the heading.
- **3D canvases**: every scene gets `role="img"` and a name. The Iran map's name also lists its five highest provinces and updates on `setValues()`.
- Calendar days are named with the full date, plus the holiday and heat value when there is one.
- Decorative SVG (icons, motifs, the brand mark) is `aria-hidden`.

### Contrast
Measured with real computed colours (see "How to keep it"). The table below holds for all 9 palettes × 2 themes: `rasa`, `isfahan`, `kerman`, `night`, `men`, `women`, `lapis`, `firouzeh` and `nil`.

| Pair | Minimum |
|---|---|
| `--ink` on `--bg`, `--bg-2` and `--card` | 15:1 |
| `--mute` on `--bg`, `--bg-2` and `--card` | 4.8:1 |
| `--pri` as text on `--card` and `--bg` | 4.5:1 |
| `--pri-ink` on `--pri` (filled buttons) | 4.5:1 |
| `--on-live` on `--live-1`, `--live-2` and `--live-3` (live surfaces) | 4.5:1 |
| `--accent-ink` on `--accent` | 7:1 |
| white on `--bad-fill` (red count badges) | 4.5:1 |

Gold used as small text deepens toward the ink by day: `--rb-gold-ink` in `brand.css`. Logos and lockups are exempt, as WCAG allows.

### Motion
`prefers-reduced-motion: reduce` turns motion off everywhere:
- CSS animations and transitions (a switch at the end of `kit.css`) and smooth scrolling;
- count-ups (the final number appears at once);
- `drawOn` and the knot drawing;
- reveals and typing;
- ECharts animation;
- every 3D scene (time stops, and the scene still renders);
- the deck's builds and transitions.

### Language and direction
- `setLang()` sets `lang` and `dir` on `<html>`, and every component follows `rk:lang`.
- Latin fragments inside Persian or Arabic are marked:
  - `.latin` elements get `lang="en"`;
  - language buttons carry their own `lang`;
  - the credit line is `lang="en" dir="ltr"`.

### Forms
- `form.js` sets `aria-invalid` and links each error with `aria-describedby`. Errors are polite live text, so typing never interrupts the reader. On submit, focus moves to the first invalid field.
- Inputs use `autocomplete` (`name`, `tel`, `email`, `one-time-code`, `organization`) and `inputmode` (`numeric`, `tel`).
- Red is never the only signal: every error has text.

### Live regions
- Toasts are `role="status"` (polite). Pass `toast(text, ms, { announce: false })` for ambient demo events, so screen readers are not flooded.
- `typeInto()` marks the target `aria-busy` while it types, so a live region reads the reply once.
- Activity feeds and tickers are not live regions on purpose: they would talk every few seconds.

## How to keep it
1. `node scripts/check.mjs`: every `<button>` has a `type`, every `<img>` has `alt`, no CDN.
2. Never dim `--mute` text with `opacity`, and never mix the brand colour lighter for text. If a colour must change, change the token and measure it.
3. Measure contrast from computed colours, not by eye. Paint each colour on a 1×1 canvas to get its sRGB value, then use the WCAG formula. This handles `oklch()` and `color-mix()` too. Check the token pairs above for every palette in both themes.
4. Tab through each page at 375 and 1366 px. Check four things:
   - the ring is visible;
   - the order follows the reading order (right to left in fa and ar);
   - Esc closes what opened;
   - focus comes back to the opener.
5. Turn on "reduce motion" in the OS and reload. Nothing should move except what the user drags.
6. Do a short pass with a screen reader (NVDA on Windows, VoiceOver on macOS or iOS) on the flow you changed.
7. New icon-only button: `aria-label` or `data-i18n-title`. New chart: give its card a heading. New canvas: `role="img"` and `aria-label`.

## Known limits
- Clicking a chart to drill down works with a pointer only. Keyboard users reach the same data through each cell's tools (CSV, full screen) and the tables.
- Picking a province on the 3D map works with a pointer only. The canvas name lists the top provinces.
- The QR in `<rasa-qr>` is a placeholder and cannot be scanned.
