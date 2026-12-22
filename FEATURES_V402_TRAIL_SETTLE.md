# R402 - Trail settles on return, clear while aiming (brief items 81, 82)

## What
- 81: while the asteroid returns to orbit, its shop-look trail is cut to the last 140 ms, so it shortens smoothly and does not trail across the page.
- 82: while the asteroid is held for aiming, the trail is cleared, so the aim path stays visible.
- Files: `hub/script-197-r402-trail-settle.js` (`hubR402`, id `hubR402t`, `off` flag). Small additions: `md` (mode) in the `feedAst` call in `script-115`, `A.trim(ms)` in `script-146`.
- Only the equipped shop asteroid look is affected. Nothing removed.

## Status
- Done: built, deployed.
- Tested: `r402` (trim on return and held, not on orbit, off flag works), plus `r401`, `r400`, `r379` (lag) all pass in the fake-cloud harness.
- Not done: items 17, 22-24, 37, 52-55, 59, 62, 79, 84, 87-88, 109-110, 124, 147-156 (orbit-engine / per-look motion), per-action replays, skill tree remodel.
- Not verified: motion never watched live, no real iPhone, PC mouse, Windows app, or real cloud.

## Addition (same round): item 88 portal rim
`hub/script-198-r402-portal-rim.js` (`hubR402p`, id `hubR402pt`, `off` flag): dark outline just outside every gate look plus a pale hairline on its edge, so the rim stays visible on bright glows and on the dark page. Test `r402p` passes (with `r402`, `r392`, `r379`). Not watched live, not tested on a real device. Items 17, 22-24, 37, 52-55, 59, 62, 79, 84, 87, 109-110, 124, 147-156, replays and the skill tree are still not built.
