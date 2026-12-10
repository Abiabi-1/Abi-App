# R174 - Quick Add looks the same at every width, borderless; Won Deals boxes; pulse lag

## Asked
1. Won Deals and Lost Deals use the Dashboard box design.
2. Quick Add: no red lines / borders, no outlined (pill) buttons.
3. Small window: the normal Quick Add (hour grid + type row), not the pop-down pair that did not open. Same when the moon is held in any section.
4. Test for lag / freeze and fix.

## Cause
- Width <= 820 px hid the hour grid and type row and showed two pop-down selectors (`r128QaSel`) - they did not drop down properly.
- The moon Quick Add on small screens was a 58 vh bottom sheet that cut the details off.
- Red lines = borders of the head / section / foot bars and outlined buttons.

## Done
- `fDay/style-18-r128-day.css`: the grid and type row stay at every width; the pop-down pair is never shown.
- `hub/style-55-r173-base.css`: moon sheet is full height above the bottom bar at <= 820 px; the notice dot no longer sits on the close button.
- `hub/style-38-r112.css`: Quick Add head/top/foot/buttons/side tab without borders or red bar; Won Deals page (`html:has(.deals-card)`) uses BOX/TILE atoms, its top box borderless without glow. Lost Deals already uses them (R173).
- Lag: glow pulses (`r152pu`, `r91Pulse`, `r100Pulse`, `badgePulse`, `pulseDot`) pulse 4 times then rest (`hub/script-108`). Headless test: long frames in 20 s dropped from ~150 to ~87.

## Status
- Tested: `r174.test` (1400 / 700 / 390 px: grid + types shown, no borders, hour and type can be chosen, moon sheet full height; Won Deals boxes), r173, r172, r171, r168, r128, r126 pass.
- Old tests now outdated on purpose: `r131` (expects pop-down pair), `r98` / `r99` (expect the 58 vh bottom sheet). `r132` Settings-search failure is not from this round.
- Remaining lag: star twinkle and moon animations still repaint; with ALL animations off the same test shows only ~16 long frames, so these are the rest of the cost. Not measured on a real device or iPhone.
