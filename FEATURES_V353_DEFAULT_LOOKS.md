# R353 - New default looks (asteroid, moonlets, rocket)

Owner: "Build it completely" (answer to: switch the live default looks to the new art, behind an off switch).

## What it does
- When no asteroid is equipped, the default asteroid is painted by the new material painter (`hubR352.defPaint`, material `M.def`) inside the old rock canvas (`paintRock`, script-115). Same size, same lumpy silhouette, same tier glow (T1+ rim, heat, fast-edge glow, goal crack pulse).
- Default moonlet = `def_moonlet` painter on the shared overlay (same pipeline as equipped moonlets). Default rocket = `def_liv` hull / flame / trail, accent follows the app colour (`--t4-rgb`).
- Equipped shop items always win (per slot).
- Switch: `localStorage hub_r352_def` ('0' = old art). Settings > Rocket > "New default looks" On / Off. This device only, not synced.
- NOT switched: the default portal. The new portal painter has one fixed colour; the live portal needs orange / blue identity (Z4). Old portal stays.

## Files
`hub/script-149-r352-remodel.js` (`defOn/defSlot/defPaint/defAcc`), `hub/script-115-r269-asteroid.js` (hook at the start of `paintRock`), `hub/script-146-r349-runtime.js` (`eqSlot` falls back to `def_mlt` / `def_liv`), `hub/script-96-r126.js` (Settings switch).

## Status
- Done and tested (headless Chromium, fake cloud, phone and PC viewports): default on / equipped wins / switch off (`r352`); `r349`, `r349rt`, `r351rt`, `r351l`, `r269`, `r270`, `r273`, `r282`, `r283`, `r293`, `r300`, `r126`, `r258`, `r262`, `r312`, `r312portal`, `r337` all pass.
- `r272` "fast asteroid kicks the moonlet (chain reaction)" fails; it also fails with the switch off, so it is not caused by this round.
- Found and fixed on the way: an always-on full-screen moonlet overlay slowed the asteroid physics tests, so the overlay now clears only the box it drew. `r349rt` now switches the new default off before checking the old default.
- Looked at in still pictures only (tier 0 / 1 / 3 / 6 asteroid). The default moonlet and rocket were not looked at in motion.
- NOT done: default portal stays old (the new painter has one colour; orange / blue must stay). NOT tested on a real iPhone or Windows app; frame times on a real phone unknown. Sounds not heard.
- Use `hub_r352_def` = '0' (Settings > Rocket > New default looks > Off) to go back to the old art.
