# FEATURES V140 — Dark mode becomes Vercel, and the graphs get rebuilt

Round 140. Three parts: the Vercel dark theme (A), the charts (B), and two chart-adjacent features (C). B and C apply to **both** themes; A is dark mode only and does not touch the normal glow look.

Everything was measured from the live Vercel dashboard and its Analytics page in your browser, not guessed.

---

# Part A — Dark mode is Vercel's design, with nothing of the old one left

You asked for Vercel exactly, nothing kept. So this is not a tweak of the R135 warm look — it replaces it. R135's sheet stays in the repo (nothing is deleted) but is switched off whenever the Vercel look is on, which is the default.

## The palette (measured from Vercel's own `--ds-*` tokens)

| role | Vercel token | value |
|---|---|---|
| page behind everything | `--ds-background-200` | `#000000` |
| card / panel surface | `--ds-background-100` | `#0a0a0a` |
| raised surface, hover | `--ds-gray-100` | `#1a1a1a` |
| hairline border, active nav, inline bar | `--ds-gray-200` | `#1f1f1f` |
| stronger border | `--ds-gray-300` | `#292929` |
| input border | `--ds-gray-400` | `#2e2e2e` |
| disabled, faint | `--ds-gray-500` | `#454545` |
| secondary writing | `--ds-gray-700` | `#8f8f8f` |
| tertiary writing, axis labels | `--ds-gray-900` | `#a1a1a1` |
| main writing | `--ds-gray-1000` | `#ededed` |
| overlay tints | `--ds-gray-alpha-100/200/400` | white at 6% / 9% / 14% |

Accents, used sparingly and only where they mean something:

`--ds-blue-700 #0072f5` · `--ds-blue-800 #0062d1` (the chart line) · `--ds-blue-900 #52a8ff` (focus) · `--ds-green-700 #45a557` · `--ds-green-900 #62c073` · `--ds-amber-700 #ffb224` · `--ds-amber-900 #f2a20d` · `--ds-red-900 #ff6166` · `--ds-purple-700 #8e4ec6` · `--ds-teal-700 #12a594` · `--ds-pink-700 #ea3e83`

## The parts, as Vercel builds them

- **Primary button:** `#ededed` fill, `#0a0a0a` text, no border, radius 6, height 36, padding `0 10px`, weight 500, 14px. This is Vercel's signature — a white button, not a coloured one. The orange from R135 is gone.
- **Secondary button:** transparent fill, 1px `#2e2e2e` border, `#ededed` text, same metrics.
- **Card:** `#0a0a0a` on the `#000` page, 1px `#1f1f1f`, radius 12. Shadow is `0 1px 2px rgba(0,0,0,.16)` — a whisper, not a glow.
- **Nav / tab, active:** `#1f1f1f` fill, radius 6, height 36. Idle is transparent with `#8f8f8f` text.
- **Input:** `#0a0a0a`, 1px `#2e2e2e`, radius 6; focus ring is 1px `#52a8ff`, no outer glow.
- **Focus ring everywhere:** `#52a8ff`, 1px, offset 1. No glow, ever.
- **Row bar** (Vercel's Pages / Referrers list): a `#1f1f1f` block behind the row, radius 6, width = that row's share. Part C puts this to work.

## Type

- Vercel uses **Geist Sans**. It is not bundled — the app is one offline file, and a webfont subset would add 25–40 KB. Dark mode keeps the system stack. Say the word and I will embed it.
- Scale: body 14 / 20, secondary 13 / 18, card title 14 / 20 / 600, big number 30 / 36 / 600, page heading 24 / 32 / 600, axis labels 12 / 400.

## What "nothing kept" means in practice

Switched off inside Vercel dark mode: every glow layer, the cursor spotlight, the text glow on hover, the filigree leaf surface, the stars and pulse layers, the glow scroll bars, the sliding pill backgrounds, the moon glow, the rocket's colour wash, and R135's warm greys and orange accent. The moon itself still works, drawn flat in white, because standing rule 5 says it must work everywhere.

**The switch:** Settings → Look and comfort → **Dark mode style**: **Vercel** (default), **Plain black** (the R128 original), **Warm** (R135). Vercel never mixes with the other two — it is pure. The older two stay reachable because standing rule 1 says nothing is removed.

---

# Part B — the graphs, in both themes

All of it lives in `hubCharts` (`script-22-charts.js`), the one toolkit the Dashboard widgets and Analytics both draw through, so every chart in the app changes at once.

What is wrong today, and what it becomes:

| now | after |
|---|---|
| Bars and columns are filled with a **gradient** | Flat fill. Vercel uses no gradients anywhere. |
| The line is **2.5px with round caps** and a **dot on every point** | 2px, no dots. A single marker appears on the point you hover. |
| Area fill at **16% of the accent** | 8%, and only on `area`; `line` has no fill. |
| **No Y axis at all** — one baseline, no values | 4 horizontal gridlines at 1px `#292929` (dark) / `#eaeaea` (light), each with its value on the left. |
| X labels: **first, middle, last only** | Evenly spaced, thinned to what fits, 12px `#a1a1a1`. |
| Numbers printed in full (`17692`) | Abbreviated on axes and columns: `17.7K`, `1.2M`. Full value in the tooltip. |
| Tooltip is the browser's `<title>` | A real tooltip following the cursor: label, value, and share of total. |
| Empty state says "Nothing matches." | Says what is missing and what to change. |
| Series colours are an ad-hoc list | Vercel's categorical set: blue, green, amber, purple, teal, pink, red — in that order, colour-blind safe enough to tell apart and readable on both themes. |
| Donut stroke 18px, no centre label beyond the total | Stroke 14px, total in the middle, each slice's share in the legend (already there) kept. |
| Columns have **rounded tops** | Radius 2 all round, Vercel-flat. |

Also added:
- **`hubCharts.n(v)`** — the abbreviation helper, exported so the rest of the app can use the same formatting.
- **`hubCharts.delta(cur, prev)`** — the +3% / −7% chip (Part C).
- Charts respect **reduce-motion**: no entry animation when the person has asked for less motion.

---

# Part C — two things Vercel does that are worth copying

**C1 — Row bars in lists.** Vercel's Pages and Referrers lists put a faint bar *behind* each row, width = that row's share, with the value right-aligned. It reads at a glance without a separate chart. The `bars` shape becomes this, and it is also used for the Analytics "top" lists and the deal stage breakdown.

**C2 — Delta chips.** Vercel puts `+3%` / `−7%` beside every headline number, comparing with the previous period of the same length. Added to the Dashboard's Results tiles (won, lost, win rate, churn) and to any Analytics widget with a period: a small pill, green up / red down, grey when flat, with "vs previous 30 days" in the tooltip. Nothing is coloured when the change is under 1%, so noise stays quiet.

**Not doing** (said now rather than discovered later): Vercel's segmented stat row, where clicking Visitors / Page Views / Bounce Rate swaps the chart underneath. It is a good pattern but it rebuilds the Analytics header, and this round is already large.

---

## Files

New:
- `source/src/hub/style-48-r140-vercel.css` — part A.
- `source/src/hub/style-49-r140-charts.css` — part B and C styling, both themes.
- `source/src/hub/script-103-r140.js` — the delta chips, the row-bar wiring, and the Dark mode style switch.
- `source/tests/node/r140.test.cjs`.

Changed (improvements to the named thing):
- `source/src/hub/script-22-charts.js` — the chart toolkit, part B.
- `source/src/hub/script-97-r128-dark.js` — the switch becomes Vercel / Plain black.
- `source/src/index.template.html` — three `@@INCLUDE@@` lines.
- `FEATURE_LIST.md`.

Not touched: `style-44-r135-dark.css` stays in the repo, switched off.

---

## Test (`r140.test.cjs`)

1. Dark mode: page is `#000000`, cards are `#0a0a0a`, hairline `#1f1f1f`, writing `#ededed`.
2. The primary button is `#ededed` with `#0a0a0a` writing — not orange.
3. No element inside dark mode has a coloured outer glow (`box-shadow` with a non-black colour and spread).
4. Plain black still gives the R128 look; the normal glow look is untouched.
5. `hubCharts.n()` abbreviates 17692 → 17.7K and 1234567 → 1.2M.
6. A line chart draws 4 gridlines with value labels, and no per-point dots.
7. `area` has a fill; `line` has none.
8. Columns are flat — no `linear-gradient` in the fill.
9. The bars shape renders a row bar whose width matches the share.
10. `hubCharts.delta(110, 100)` gives +10% and reads as up; equal values read flat.
11. The tooltip appears on hover with the label and the full value.
12. Phone 390px: charts fit, nothing overflows sideways.
13. No page errors.

---

## Status

**Done and tested — `r140.test.cjs`, 26 checks, all pass.** Regression run, all pass: `r139`, `r138`, `r136`, `r135`, `check`.

### Part A — Vercel dark mode
Done. Measured and verified in the built app: page `#000000`, cards `#0a0a0a` at radius 12 with a 1px `#1f1f1f` hairline, writing `#ededed`, the primary button `#ededed` on `#0a0a0a` text (Vercel's white button, not the orange R135 used), tabs and nav active `#1f1f1f`, inputs `#0a0a0a` with `#2e2e2e` borders and a 1px `#52a8ff` focus ring. A test walks the page and fails if **any** element carries a box-shadow that is not plain black — there are none, so no glow survives anywhere.

I looked at real screenshots of the built app and fixed three things the CSS alone had missed: the **moon's red halo** (it is painted into a canvas, so CSS cannot repaint it — it is greyed to a flat white disc instead), the **hour rows**, which read as heavy grey slabs and are now hairline rows, and the **app logo and Quick Add rail**, which were still coloured.

**The switch is three-way, not two:** Vercel (default) · Plain black · Warm. I kept the R135 warm look reachable rather than stranding it — standing rule 1 says nothing is removed, and its test still passes. Vercel itself is pure; nothing of the old design mixes into it.

### Part B — the charts, both themes
Done, all in `hubCharts`, so every chart in the app changed at once: flat fills instead of gradients; a 2px line with no per-point dots and a hover marker instead; 4 horizontal gridlines with abbreviated values on the left; evenly spaced, thinned x labels; `17.7K` / `1.2M` abbreviation (`hubCharts.n`); a real cursor-following tooltip with label, value and share; Vercel's categorical palette; donut stroke 14; and an empty state that says what to change.

One correction found by looking at the result: the chart line was following `--accent`, which in Vercel mode is white. Vercel's buttons are white but its **chart line is blue** (`#0072f5`), so the series now has its own `--hc-1` token and falls back to your app accent in the normal glow look.

### Part C
Done: row bars behind list rows (Vercel's Pages / Referrers pattern), and delta chips (`↑ +3%` / `↓ −7%`, grey when under 1%) on the Dashboard's Results tiles, comparing with the previous period of the same length.

### Not done / not verified
- **Geist is not bundled.** Vercel's font would add 25–40 KB to the single offline file. Dark mode uses the system stack. Say the word.
- **Vercel's segmented stat row** (click Visitors / Page Views to swap the chart below) — named in the md as out of scope, still out.
- Delta chips are on the **Dashboard Results tiles only**, not on Analytics widgets as the md suggested.
- The colour sweep is selector-based. A section I did not name whose markup uses classes none of my lists match could keep an old colour; I checked the Day End page by screenshot, **not** every section one by one.
- **Not tested on a real iPhone.** Phone behaviour checked at 390px in the test browser only.
- **Not tested against the real cloud.**
- `graphify update .` not run — CLI not installed, installs blocked.
- `r83` still fails its reminder check, as it does on `main`; untouched.

**Deployed:** merged to `main` and pushed.
