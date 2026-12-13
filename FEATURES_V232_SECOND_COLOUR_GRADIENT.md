# R232 – second colour only as a gradient with the first

## Request
The second colour (custom colour picker, R231) must appear only where the first colour appears, always as a gradient of both. Nothing else changes.

## Design
- With a custom palette, tokens `--t0..--t4` come from the FIRST colour only. The second colour never stands alone.
- `paint()` (hub/script-31-palette.js) sets `--g2` (+ lighter/darker variants) and 15 mix variables `--mx{b,l,d}{0..4}-rgb` (first to second at 0, 25, 50, 75, 100 %).
- `hub/script-114-r232-gradient.js` reads the page's own `<style>` text and writes an `<style id="r232g">` sheet of `!important` overrides for every rule that paints first-colour tokens in `background`, `background-image`, `background-color` or `box-shadow`: gradient lists blend first to second layer by layer; solid fills become a 135 deg first-to-second gradient; single glows split left (first) / right (second). Text-clip titles use `background-image` only, so `background-clip:text` stays.
- Built once per document (re-built if `<style>` count changes), removed when no second colour is set. The 8 palettes and the single-colour mode are untouched (no `data-grad`, no sheet).

## Status
- Done: PC and phone, hub + Day End + Deals frames; picker unchanged.
- Tested: `r232` (FAILS 0), `r231` (assertion updated: the second colour no longer sets `--t3`), `r231scan`, `r169pal`, `r230` all FAILS 0. Scan with green + pink: second colour standing alone = 0 elements.
- Lag at 4x CPU: longest task 656 ms with a second colour vs 543 ms with one colour (30 live drags); override sheet is built once, not per drag.
- Not done: tiny decorative stars (`i.on`), a few pills (`#cloudPill`, `.hb-a.on`, `button.active`, `.day-chip.active`), solid text colours, borders, SVG strokes, canvases (moon/sky) and inline/JS-painted elements stay first-colour only.
- Not tested on a real iPhone or against the real cloud.

## R232b – fix after owner feedback (13 Dec)
Problem: the first R232 build showed bordered pills / lobes in the second colour. Cause: split glows used up to 10 px offsets with full strength each, so they added up to a brighter rim.
- Split glows: offset at most 4 px, each half 55 % strength (together as strong as the old single glow) – no rim, no border.
- Moon: the tinted moon artwork (`tint()` in script-31) is now painted first colour (top left) to second colour (bottom right); the phone moon photo (`photoSurface`, script-111) the same, via `window.__palG2`.
- Tested: `r232`, `r231`, `r169pal`, `r191` FAILS 0; screenshots on phone width checked. Lag at 4x CPU: longest task 645 ms (second colour) vs 479 ms (one colour), caused by the one-time style recalculation of the override sheet.
- Not done: the moon's outer corona glow (drawn live from the palette) and chips painted by inline/JS styles stay first-colour only. Not tested on a real iPhone.

## R233 – second colour as a hue gradient layer (replaces the R232 override sheet)
The per-rule override sheet missed places and made rims. Now `ovOn()` (hub/script-31-palette.js) adds `#r232Ov`: a fixed, click-through layer with `mix-blend-mode:hue`, a gradient from the first colour (top left) to the second (bottom right). It keeps every brightness, glow and shadow and only moves the hue of coloured pixels, so every place the first colour is (buttons, glows, Add bar, moon and its glow, icons, text) follows the gradient. Layer sits under pop-ups/pickers (z 2147480500). The old sheet builder is no longer called.
- Also: buttons `.plus-btn.open-link`, `.sn-btn`, `.mn-x`, update banner + "Apply now" borderless with glow (`style-64-r233-borderless.css`, both pages). The "update from your other device" notice waits 3 min on phone (20 s on PC) before showing.
- Side effect: section colours (green/blue/amber headings and glows) also take the gradient hue while a second colour is on.
- Tested: r232, r231, r169pal, r191 FAILS 0; lag at 4x CPU 562 ms vs 587 ms one colour. Not tested on a real iPhone (blend over iframes is the main thing to check).

## R235 – gradient shows both colours, moons, buttons, sign-in
- Gradient layer: first colour holds its own side, second colour the other side, blend in the middle, angle 100 deg (left to right). Layer now sits above every pop-up/button except the colour picker (z 2147483400), so buttons follow it too.
- Moons: the Day End moon and the desktop hub moon get their own copy of the gradient across the disc (`#r232Mn`); the phone moon spans the screen so the main layer already shows both colours.
- Sign-in: a second copy of the session is kept in IndexedDB (`hubSess`) and restored at start if the browser cleared normal storage; the token is no longer refreshed while the app is in the background (a refresh cut off by locking the phone loses the single-use token and forced a sign-in). Test `r235`.
- Not tested: real iPhone (lock/unlock behaviour), real cloud. If sign-in is still asked, the cause is the server side (token lifetime in Supabase settings).

## R236 – black / grey picks
Black, white and greys have no hue (the layer used hue 0 = red). `isAch()` flags them: both colours black/grey = no colour layer at all; one black/grey + one colour = hue layer in the colour's hue plus a `saturation` layer (`#r232Sat`) that keeps the black/grey side colourless. Test `r232` (both black, black + colour).
Not done: a few hard-coded reddish labels and the moon tint stay slightly warm with both colours black (about 80 px on a PC screen). Lag at 4x CPU is 540-1050 ms longest task across runs, one-colour runs show the same spread (machine noise).

## R237 – moon as before, own colours untouched
- Moon: the extra moon art changes are removed; the moon keeps its normal one-colour look (craters, shading, glow). Only the hue follows the gradient. The per-moon layers were being flattened by a wrapper element; they are now separate layers (`.r232m`) over the Day End and PC hub moons, slightly larger than the disc.
- Own colours stay as they were: the colour layers have holes (`exTick`, mask) over Tasks green / WhatsApp amber / Tickets purple / Other pink icons and tabs (`.section-icon`, `.qa-type.active`), the phone section title (`#r191T`, `#r191Sec`) and the Won / Lost / Churn / Overdue deal stages. Calls (the app colour) follows the gradient as before. Holes follow scrolling.
- Not done: other one-off own-coloured spots that are not in the list (status dots, badges) may still take the gradient hue; add their selector to `EXS` / `EXF` in hub/script-31-palette.js.
- Tests r232, r231, r235, r191, r169pal FAILS 0; lag at 4x CPU longest task 648 ms.

- R238: moon glow layers now cover the whole moon canvas with a soft radial mask (no ring around the disc).
