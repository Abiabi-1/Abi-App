# R243 - No squares round items or the moon (real browser)

## Problem (owner photo, live site)
Own-colour items kept their first colour through rectangular holes in the hue layer. In a real browser the unshifted backdrop inside a hole differs from the shifted surroundings, so a rectangle showed: round the Synced pill, round the hub moon (the moon's element box was treated as an own-colour item), and as a wide band under the green "+1" (the element box, wider than the text). The headless leak test could not see this: it compares item pixels, not edges.

## Change (hub/script-31-palette.js)
- Holes are soft ellipses (opaque over the item, smooth fade 4-9 px), not rectangles.
- Text-only own colours (arrows, numbers, emoji) use the line boxes of the writing, not the element box.
- The moon element and anything holding a canvas are never own-colour items; the moon keeps its radial soft hole and baked gradient.
- Test r239 hole check updated.

## Status
- Done: built, deployed to main, viewed on the live site in Chrome (box round moon gone, band under +1 gone). Leak detector 0 on PC; r239 passes.
- Left, by design: a small soft halo of the first colour round green / blue own-colour items (the backdrop inside the hole).
- Not tested: real iPhone, finger scroll.
