# R271 – phone: asteroid redesign (look A "Rough stone")

Phone only (the asteroid exists only in the phone shell). Desktop unchanged.
Status: DONE and deployed (see ## Status).

## Owner choices (15 Dec 2026)
- Redesign the asteroid because it did not look like one. Chosen look: **A. Rough stone**. Implement phone only.

## Plan (look A)
- Shape: uneven lumpy outline (12 points, softened), no outline stroke, not a clean polygon. Size about 28 px (was 24) so the count stays readable.
- Lighting: drawn on a small canvas each tick; the rock tumbles slowly but the light always comes from the moon, so shading stays put.
- Surface: dark stone tinted with the palette colour (like the rockets), craters with inner shadow and a thin lit rim, a few specks.
- Rim light in the palette colour on the side facing the moon (not an outline, no neon outer glow).
- Short fading dust trail behind it while it moves (more when the tap card has been open, before the crash).
- The count stays upright and does not tumble.
- Unchanged: orbit path, tap card, meteor crash, moonlets, hit area.

## Status
Done: `hub/script-115-r269-asteroid.js` (`paintRock`, `rockPath`, `trail`, `cols`) + end of `hub/style-65-r269-asteroid.css`. Canvas rock (12-point lumpy outline, palette-tinted dark stone, 4 craters with lit rim, specks), fixed light from the moon, rim light on the lit side only, 28 px, count upright, dust trail (denser once the tap card has been open 0.5 s). Orbit, card, meteor crash, moonlets untouched.
Tested headless (Chromium 390 px): r270, r269, r268, r191 pass; close-up screenshots looked at (rock on the front pass and moving with dust).
Not tested: real iPhone; other palettes and two-colour look of the new rock; battery (rock + trail redraw at about 30 fps); Reduce Motion look; Dark mode.
