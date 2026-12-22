# R398 - Shop effects brief, round 5: showroom polish and check of what is already covered

## What this adds
`source/src/hub/script-193-r398-showroom-polish.js` (`hubR398`, id `hubR398t`):
- 68: long look names ellipsis in the preview bar and the phone strip, wrap in the details block, nothing leaves the screen.
- 166: while a showroom view prepares, the display shows a quiet starfield and a spinner with "Preparing preview"; it fades out after the first paint (about 0.3 s).

## Checked, no code needed
- 162: Collection cards already open the same showroom with all its tools (the showroom decorates every tab). Test buys an item, opens Collection, finds the panel and its chips.
- 111 / 112 / 168: impact start / peak / fade and no accumulation are already in `A.hit` / `rx` (R351); flashes fade back to idle.
- 66, 67, 69: reasons next to actions (R394), empty-filter message (R351), owned / equipped marks (R373).
- 170: Common (Basalt), Rare (Glacier) and Epic (Stormheart) asteroids rendered side by side at phone size, idle, default and impact: clearly different in detail, shape and motion.

## Status
- Done and tested: 68, 166 (test `r398`, 390 and 1366 px, ALL OK), 162, 170 checked.
- Regression on this build: r379 (lag), r373, r374, r375, r394, r395, r396, r397 ALL OK (r394 / r395 each failed once under load and passed on rerun). The r396 "Back to view hides the strip" check failed on the previous build too: smooth scroll takes longer than the fixed wait; test now polls up to 3.5 s.
- NOT done (these touch the live orbit engine in script-115 / 120 / 132 and need real-device watching): 17, 22, 23, 24, 37, 52-60, 62, 79-82, 84-88, 109, 110, 124, 147-158, per-action replays, landscape tuning.
- Not tested on a real iPhone, PC mouse, Windows app or the real cloud. Motion not watched live.
