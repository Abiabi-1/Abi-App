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

## R240 - moon colours no longer lag or leak (follow-up, same md)
Cause: the moon's second colour was a separate layer laid over the page. A layer cannot keep exact pace with a scrolling or moving page, so the colour trailed behind and spilled outside the moon.
- The gradient is now painted into the moon glow's own pixels (`bake` in `hub/script-31-palette.js`, called from `moonDraw` in `fDay/script-12-moon.js` and `hub/script-29-moon.js`): it cannot lag, because it is part of the moon picture.
- The separate moon layers `.r232m` are gone. Where the page-wide colour layer meets the moon canvas there is a soft round hole (`exRects/exTick`) so the two blend without an edge.
- The glow is redrawn once a second, so a palette change shows on the moon within about a second.
- Tests: `r239` (updated), `r232`, `r231`, `r191` FAILS 0. Not tested: real iPhone, phone moon (unchanged, full-width), the page-wide layer's holes for own-colour items (Tasks green etc.) still follow scrolling one frame late.

## R241 - all leaks (follow-up, same md)
Owner: moon is one colour again, leaks remain, "fix all the leaks".
- Moon: the gradient is baked into the WHOLE moon picture (disc + glow) in `moonDraw` (fDay/script-12, hub/script-29), so the moon looks like before (two colours) and cannot lag.
- Own-colour items are now FOUND by what they paint (hue far from the palette, plus pseudo-elements, text/box shadows, emoji) in `ownTest/ownRun/ownStart` (hub/script-31-palette.js), instead of only a fixed list: green/amber/blue badges, ticks, numbers, `On Shift`, the Quick Add bolt, dashboard arrows, Tasks title on phone. The old lists (`EXS/EXF`, Won/Lost/Churn/Overdue etc.) stay for same-hue items.
- Holes have soft edges (3 nested steps, `mask-composite: subtract/add`), size follows the item's own glow, so no box shows round an item.
- Tracking: holes refresh every frame during wheel / touch / scroll / resize / click.
- New test tool `tests/node/r241leak.test.cjs`: renders each section with one and with two colours and lists pixels of own colour that changed hue. Result on this build: 0 leaks on PC (Day End, Deals, Tasks, Dashboard, Analytics, Reports, Tickets, Lost) and phone (Day End, Deals, Tasks, Dashboard, Analytics, Reports), made-up data.
- Not tested: real iPhone / finger scroll (holes are updated per frame, but a compositor scroll can still be one frame ahead), HR, Settings, Won Deals pages, items that appear later than ~1 s after a section opens.
