# R407: handoff items, round 1

## Wanted
- Wingmen carry the equipped rocket's trail.
- Wingmen III can split into separate paths and reform (161).
- Loadouts keep dragged pin places (214).

## Status
- Done in source: trail, "Split and reform" (tree panel, Wingmen III, in-flight formation), loadout keeps dragged places (slots saved earlier change nothing).
- Fixed in source: on a phone, Wingmen, Missiles and Landing flag never drew (they looked for the desktop moon). They now use the header moon.
- Already there: the start formation picker is the R364 formation setting.
- Tested: automated r407 (1366 and 390 px), r405w, r312rocket, r379 on the final code; r405p, r405h, r404n before the last phone fix. Fake cloud only.
- Not tested: not watched in motion, not on a real iPhone or PC.
- Not deployed: root build files not updated, `main` unchanged.
