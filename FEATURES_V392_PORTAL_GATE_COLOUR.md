# R392 - Item quality brief: portals and rockets in the real app (items 210 / 215)

Owner request, 22 Dec 2026: "Continue with the quality brief".

## What was checked in the real app (PC, headless Chrome, screenshots reviewed)
- Celestial Harrier in an actual rocket flight (6 frames): dark hull, wing arcs and light streams show, no detached parts. OK.
- The three Legendary gates (Gilded Threshold, Ashen Door, Frost Mirror) with an orange and a blue portal placed.

## Findings and fixes
1. For every gate skin except the default one, the orange and the blue portal looked identical (the engine only gave the default gate its colour), so a pair could not be told apart.
2. The Ashen Door was very dark and nearly invisible on the black page (item 273 low contrast).

Fix (adds only): `script-120` now sets `W.__r392c` ('o' / 'b') while a gate skin is drawn; `hub/script-188-r392-gate-colour.js` (`hubR392`, id `hubR392t`, `off` flag) wraps `A.portal` and adds a thin additive rim in that colour (orange / blue) plus a faint outer glow. The default gate is untouched.

## Status
**Done + tested:** test `r392` (6 gate skins: orange differs from blue, rim added, nothing added without a colour, orange rim warm, blue rim cool): ALL OK. Older tests on this build, all OK: r312portal r343 r383 r388 r387 r389 r391 r379 (lag) r356 r381. Screenshots of the three gates reviewed after the fix.

**Not done / not verified:** only the Harrier rocket in flight and three gates were looked at; other rockets, moonlets in orbit, the phone layout, portal entry / exit while a body crosses, and live motion were not. 243 / 244 / 273 (rest) still open. Not tested on a real iPhone, PC mouse or the Windows app.
