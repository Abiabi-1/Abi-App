# R405b-d: Link I/II pulse, missile target, wingmen second formation, pinned moonlet placement

Owner request (23 Dec 2026): finish the missing work from `MISSING_EVERYTHING_23DEC2026.md`. This md covers the first batch built after the default-meteorite fix (R405, from branch `codex/meteor-trail-fix`, reviewed and deployed as `a97d398`).

## Built
- **R405b Link lines I / II tap pulse** (`hub/script-212`, edited; test `r405l`): a tap on an orbiting moonlet sends a pulse along the open chain to its end and back (Link I / II draw an open chain, so no closed loop). Tapping the end moonlet turns the pulse round. The direction choice is shown from level I. Level III is unchanged (closed loop).
- **R405c Missiles III target + Wingmen III second formation** (`hub/script-229`, id `hubR405wmt`, key `hub_r405_cfg`, test `r405w`; two small hooks in `hub/script-125`): in the Missiles panel, 'Tap the moon' arms a one-shot pick; the next tap on the moon stores the point (as a fraction of the moon radius, so it follows the moon size); Esc, the button or a tap outside cancels. 'Moon centre' restores the default. 'Spread round it' puts the missiles on different points round the target instead of one. In the Wingmen panel, 'In-flight formation' changes the shape part-way to the moon (line, wider V, single file, wide line). Defaults change nothing.
- **R405d Pin orbit III placement (164)** (`hub/script-230`, id `hubR405pdt`, key `hub_r405_pins`, test `r405p`; hook in the moonlet loop of `hub/script-115`, `m.pin` flag): drag a pinned moonlet along its orbit; where you let go it stays until 'Free all placed' in the Pin panel. Placed angles are saved per moonlet index on this device.

## Defaults I chose
- Link I / II pulse: out to the end of the chain and back.
- In-flight wider V = offset 52 px (start V uses a delay, not a wider offset).
- Missile spread radius = 55 % of the moon radius.

## Status
- Automated checks only (fake cloud, 1366 and 390 px): `r405l`, `r405w`, `r405p` pass; `r404t`, `r312rocket`, `r364`, `r404r`, `r404ad`, `r404n`, `r363`, `r312skills2`, lag test `r379` pass.
- `r273` ("overload: moonlets briefly reverse", "moonlet can be grabbed and thrown") fails in some runs on the build BEFORE these changes too (3 of 4 runs on the R405 baseline), so it is flaky, not a regression from this batch.
- NOT done / not verified: no recording watched, no real phone or mouse test. The one-shot moon tap and the pinned-moonlet drag were checked by calling their functions, not with real pointer input on a real device. The drag does not change scrolling, but a drag that starts on a pinned moonlet may also reach the old slingshot code (pinned moonlets are forced back to orbit each frame, so nothing is thrown). Pin positions are not part of the saved loadouts. Wingmen as copies of the equipped rocket look, wingmen split / reform (161), coordinated missile arrival, and a pre-launch formation picker are still not built.

## R405e: shop asteroid light direction (brief 124)
`hub/script-231-r405-light-direction.js` (`hubR405l`, id `hubR405lt`, `off` flag, test `r405d`); `script-115` feedAst now also passes `lx` / `ly` (unit vector towards the header moon). An equipped shop asteroid gets a soft shade on the far side and a faint rim on the side facing the moon, drawn through `A.post`. Status: automated pixel check on an offscreen canvas, plus `r400`, `r399`, `r403`, `r349`, lag test `r379` pass. NOT verified: no picture or recording of the real moving asteroid was viewed, so how it looks on each of the ~64 skins is unchecked (the shade may be too strong or too weak on very dark or very bright looks); not tested on a real device.

## R405f-g
Wingmen wear the equipped rocket look (`r405h`); Missiles III "Arrive together" (`r405w`). Automated checks only; not watched, not on a real device.
