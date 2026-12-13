# R239 - moon glow edge + lag, Filter label, palette popup colours

## Asked
1. "Filter · Today" sits at an odd place: show it only on hover.
2. A box showed around the moon (Day End and other sections): blend it in. The gradient glow must follow the moon smoothly (it lagged).
3. The colour palette popup changed colours with the second colour: it must not.

## Done
- Moon layer mask used the default radial size (farthest corner), so at the canvas edge it was still about half strength: that was the square. Now `closest-side` with a longer soft fall-off, ending at zero exactly at the canvas edge (`MASKM` in `hub/script-31-palette.js`).
- Moon layer follows the moon: position by `transform`, updated every animation frame while the page or the Day End frame scrolls, resizes, is clicked or finishes a transition (plus a few frames after), instead of only every 400 ms. The 400 ms timer stays as a safety net.
- Palette popups keep their own colours: `#hbPalPop`, the phone popup card `#nvPalPop .nvp-card`, the side-menu swatch and the Settings Look swatches are holes in the colour layer (`EXS`). Holes refresh on click / transition end.
- Filter label (`.cx-t`, `fDay/script-21-reach.js`): hidden until the pointer is over the filter block on devices with a pointer; touch screens keep it.

## Status
- Done and deployed to `main`.
- Tested: `r239` (new), `r232`, `r231`, `r191` all FAILS 0 on PC build; screenshot of the open palette popup with yellow + pink (own swatch colours, no box round the moon).
- Not tested: a real iPhone, the real cloud, the PC hub moon (`#hbMoon`) and phone moon visually; frame-by-frame smoothness was checked by position after a scroll (0 px difference), not by eye.
