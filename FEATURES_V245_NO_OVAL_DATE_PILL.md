# R245 - No oval behind the colour popup, borderless date pill

## What
- Colour palette popups (`#hbPalPop`, `#nvPalPop`) are no longer holes in the second-colour layer as a whole (that left a big first-colour oval behind them). Only the swatch circles keep their true colours.
- Remaining holes (small items, glyph boxes) are tight rectangles with a 2 px soft edge instead of ellipses larger than the item.
- Day End date pill: no border, glow only (phone and PC).

## Status
- Done: all three changes (`script-31-palette.js`, `style-64-r233-borderless.css`).
- Tested: `r239` (updated for swatch holes), `r232`, `r231`, `r191` pass; PC screenshots (red + blue) with the popup open show no oval.
- Not tested: real iPhone, every colour pair, the clock-pill patch in the Day End header on the live site (green status colour is kept on purpose).
