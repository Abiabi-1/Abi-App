# R400 - Shop effects brief, round 7: edge light (56) and moonlet pips (85)

## What this adds
`hub/script-195-r400-edge-and-pips.js` (`hubR400`, id `hubR400t`, `off` flag), chained onto the `A.post` hook from R399. Drawing only.
- 56: a thin edge ring in the look's own colour around an equipped shop asteroid, so it stays readable over bright and dark moon areas.
- 85: with two or more moonlets, each gets 1-3 small pips under it (by index) so they can be told apart while orbiting.

## Status
- Done and tested: both (test `r400`: ring drawn, pips drawn, off flag, no errors). Regression r379, r351, r399, r397 ALL OK.
- Only while a shop asteroid / moonlet look is equipped (the effect canvas is idle otherwise). Not watched live, not tested on a real device.
- NOT done (orbit-engine items that need real-device watching or a seen defect): 17, 22-24, 37, 52-55, 57, 59, 62, 79-82, 84, 87-88, 109-110, 124, 147-156, per-action replays, landscape tuning, and the skill tree remodel.
