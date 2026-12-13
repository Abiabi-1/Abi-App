# R246 - No circle round the hub moon

## What
The ring / circle round the moon came from the moon being a hole in the second-colour layer: the hole showed the page behind it in the first colour only. The hub moon (`#hbMoon`) is now raised above the colour layer while nothing covers it (`mirror()` in `hub/script-31-palette.js`), so it is no hole at all. Its glow keeps both colours baked into its own pixels and the page behind it is recoloured normally: no ring, wherever it is dragged. If a pop-up covers the moon centre it drops back to its normal level.

## Status
- Done: hub moon (all sections, PC and phone widths).
- Tested: `r239`, `r232`, `r231`, `r191` pass; screenshots of the moon dragged to the page centre with red/blue, green/purple, purple/yellow show no ring.
- Not done: the Day End moon (inside the Day End page) is still a hole in the layer; it sits on the card at the left where the page is first-colour, so no ring shows there, but it is unverified in other layouts.
- Not changed / not found: the "odd white glow" on a button in some pairs and the clock-timer colour could not be located from the photo; send a photo of that pair if it remains.
- Not tested on a real iPhone; not yet checked on the live site.
