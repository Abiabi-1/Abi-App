# R376: real-click check of Daily / Crates / tier chips / skill tree + palette contrast (item 273)

## What
1. Test `r376` (real mouse, 390 and 1366 px): Daily item buy, Daily crate buy, Crates buy / Open / OK, tier chips T0 / T3 / T8, Compare with next, skill node select, Learn layer, Free respec.
2. Item 273: test `r376b` measures text contrast (state word, card name, rarity line, buttons, tabs) on all 8 palettes plus a very dark custom colour, minimum 3:1.
3. Fix: on the Black palette the wishlist star on every shop card took a near-black colour (contrast 1.1:1) and was invisible. `html[data-pal="mono"] #r312Shop .r312-w{color:#f4eded}` at the end of `hub/style-74-r351-shopux.css`.

## Status
- Done and tested: all clicks above work, no dead buttons found (nothing to fix there). After the star fix `r376b` passes on all palettes; `r375` and `r376` pass.
- Not done / not tested: real iPhone, real PC mouse, outline contrast of the item art itself (only text and buttons were measured), Wishlist / Collection / Tiers screen text contrast, item 280 icon review, items 210 / 215 / 243 / 244.
