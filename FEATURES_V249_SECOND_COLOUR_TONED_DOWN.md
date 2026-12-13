# R249 - Second colour colourful, not brighter; same design as red

## Finding
Checked the Day End page with Quick Add open: red default vs a two-colour pick. Structure is identical: 0 differences in border, radius, shadow, background image, filter, display on all 4,359 elements (only star twinkle differs). What made the custom pick look like the "old design" (strong pattern, bright outlines and bubbles) was the R248 brightness lift on the second-colour side: it multiplies every pixel there, so the faint pattern, hairlines and bubbles were amplified up to 1.6x.

## Fix
The lift is capped at 1.2x (was up to 2.6x, 1.57x for blue) in `ovOn`, `hub/script-31-palette.js`: the second colour is a little more colourful than before R248 but not brighter than the first.

## Status
- Done: cap; `r239`, `r232`, `r231` pass; Quick Add screenshot with red/blue looks like the red design with the gradient.
- Not verified: on her screen (the photos were from a real monitor; I could not reproduce any layout difference in my test browser). If the Quick Add still looks different after updating, a photo with the Colour set back to the red palette next to it would show whether it is colour or layout.
- Not tested on a real iPhone or the live site.
