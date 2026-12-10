# Design rules (قواعد طراحی)

These rules come from the owner's feedback across many projects: dashboards, booking flows, landing pages, reports and storefronts.
Each one exists because a design was rejected or praised. Client names are left out on purpose.

## Look and feel
- **Show, don't write.** Titles 1–3 words. No helper paragraphs, no disclaimers, no English eyebrows. If a sentence explains the UI, redesign the UI.
- **Symmetric.** «کارت‌های ایرانی باید متقارن باشه». A card never has its text on one side and an empty half. Centre on one axis, or give both halves real content. Card counts fill rows (4, 2×2, 3×3), and an odd last card spans the row.
- **Modern, not fantasy.** Stacking glows, gradients, 3D objects and effects reads as «فانتزی». One strong idea per screen beats ten effects. When the look is rejected twice, stop: show 2–3 direction boards first.
- **Alive = minimal.** A breathing dot, a faint wave, a pen drawing once, a number that counts up or pops when it changes. Light sweeps and shine overlays were rejected.
- **Crisp corners.** Tiles .875rem, cards 1rem, inputs .75rem. Pills only for chips and switches. «گوشه‌ها خیلی گرد هستند».
- **Colour discipline.** The brand colour carries everything. Red and amber only as a small dot for a real problem, plus red notification counts. One yellow spark per screen at most. No red in charts.
- **Per-business palettes.** Each business gets its own palette. Men's: navy and gold. Women's: aubergine and gold. Mixed businesses get a switch. Dark mode is true black, never grey.
- **Iranian art, done properly.** Use real motifs (ترنج، شمسه، اسلیمی، ختایی، بته، گره) with symmetric construction, and gold used as light (hairlines, ticks, numbers). Avoid cartoon ornaments.

## Layout
- **Zero horizontal scroll**, ever: «اسکرول افقی …». Wrap chips, turn table rows into cards on phones, scale trees to fit.
- **Phone-ready is designed, not squeezed.** Bottom bar with at most 5 tabs (centre orb for search or the main action). Test 375, 768 and 1366 widths.
- **No dead space.** A page is a web app: one framed canvas plus a side card, sections close together.
- **Dashboards say something at a glance.** At most 4 headline KPIs, then one picture per question: a health ring, ranked alarms, a heat matrix, a flow. Not rows of equal cards («خسته‌کننده و تکراری»). Bento cells of different sizes.
- **Every number has its period.** «۱۴۰۵ در برابر ۱۴۰۴: ▲ ۲۵٪», never just «نسبت به قبل». Label the start and end of every sparkline.
- **Gateway to detail.** Go from the big picture to the detail: group, then branch, then record. Lists can be drilled into and filtered, with the plain table one click away.

## Forms
- Every control is a designed object: icon square + tiny label + big value + unit. Never a bare label-over-input.
- 2–5 choices → tiles with an icon and one word, not a dropdown. Many choices → chips.
- One step on screen at a time, a live summary card beside it, and steps never pre-ticked.
- Submit = full-width brand button with an icon and one word, `type="submit"`. Every other button is `type="button"`.

## Persian
- Persian digits, ZWNJ (می‌شود، کسب‌وکار)، «گیومه», «،» between numbers, no em dashes, no ezafe kasra in UI text.
- Vazirmatn by default. A display face only for titles. Never a font without a licence file.
- Animate Persian text word by word, never letter by letter.
- Public codes (receipts, tracking) are Latin characters in a monospace face, like `K7Q-M4X`.

## Reports and presentations
- Big number first, then the label, then the caption. Formal short titles with a unit line (e.g. «ارقام به میلیارد ریال»).
- Chapter dividers with a centred medallion. Numbered summaries. Never truncate with «…».
- Client decks explain what the client gets in plain words. No engineering chapters, no internal jargon.

## Process
- Test in a real browser at both widths and in both themes. Click every control. Screenshots are proof.
- Self-host fonts and libraries (no CDN).
- Write the owner's words verbatim in the changelog. Add every new lesson here, with the date.

## Lessons log (newest first)
- 2026-12-10: «تم رنگی باید ۶۰ ۳۰ ۱۰ با زیباترین ترکیب‌ها باشه» → every palette follows 60/30/10: 60% calm base (background and cards), 30% the brand colour (surfaces, buttons, charts), 10% accent gold only as light (ticks, active marks, one spark). Tokens `--c60`, `--c30`, `--c10` per palette.
- 2026-12-10: 3D must be «ظریف، خلاقانه، ابستکت … ویوها، نوارهای نورانی» → thin outlines instead of chunky solid tiles, faint light ribbons with one soft light travelling along them, front/angle/top views, one strong object per view.
- 2026-12-10: the hero toranj logo was replaced, on the owner's request, by an original interlaced knot (one circle, four-fold symmetry, over/under weaving) in the spirit of his brand-book work; client marks never go into the public kit.
- 2026-12-10: KPI cards with everything on the start edge → «کارت‌های ایرانی باید متقارن باشه چرا یه طرفه و بقیه خالیه». `.rk-kpi` is centred by default.
- 2026-12-10: «طراحی زنده ایران را بهتر کن، از اسلیمی اصفهان، گل فرش و هنر اصیل ایرانی استفاده کن» → the islimi module and the «ایران زنده» hero (toranj + mirrored vines + girih + carpet border).
