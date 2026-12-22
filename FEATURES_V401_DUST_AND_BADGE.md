# R401 - Shop effects brief, round 8: rock dust (80), readable badge and counter (57, 58)

## What this adds
`hub/script-196-r401-dust-and-badge.js` (`hubR401`, id `hubR401t`, `off` flag):
- 80: when the default asteroid (no shop asteroid look equipped) hits the moon, a short rock-dust burst scatters from the real contact point; size scales with its tier (8 + 3 per tier, max 32; half in lean mode). Own small canvas `#r401Fx`, drawn only while dust exists, cleared afterwards.
- 57 / 58: tier badge gets a dark backing, the counter a dark text shadow, so both stay readable over any effect.

## Status
- Done and tested: `r401` ALL OK (burst appears, clears, none on launch, shadow and backing present). Regression: r379, r400, r273 ALL OK.
- r351 frame-time check and r285perf idle-load checks fail under the current machine load on both this build and the previous one (r285perf failed identically on R400), so they are not caused by this round; not proven fixed.
- NOT done: 17, 22-24, 37, 52-55, 59, 62, 79, 81, 82, 84, 87-88, 109-110, 124, 147-156, per-action replays, landscape tuning, skill tree remodel. These change the live orbit engine and I cannot watch it move from here.
- Not tested on a real device; not watched live.
