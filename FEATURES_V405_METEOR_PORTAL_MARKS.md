# Meteor trail portal marks

## Scope

The default meteorite showed portal-like marks while moving with portals off. The R403 effect previously treated any movement greater than 150 pixels between updates as a portal exit. It now receives a notification from the portal engine after an actual same-section asteroid traversal, for both swept and older angle-less portals. Its streak uses the real exit position and outgoing velocity. Fast ordinary movement and moonlet crossings do not create an asteroid exit mark.

When only default moonlets are rendered, the shared look overlay formerly cleared a small moonlet region while later effects could draw outside it. It now clears the full overlay whenever post-draw effects are present. This can cost more drawing time than the prior partial clear.

## Status

- Built from main commit `bfd683c` on a separate branch. The screenshot itself has not been reproduced, so whether these changes explain every ring in the photograph remains unverified.
- The source build succeeded with output in `/tmp/dcodex405-fixed`.
- `r403.test.cjs` passed in headless Chromium. It covers a fast movement without portal traversal, real swept and legacy asteroid traversals, excluding moonlet marks, overlay cleanup outside moonlet bounds and existing opacity behaviour.
- `r312portal.test.cjs` and `r343.test.cjs` passed in headless Chromium at desktop and 390 px viewports.
- `r285perf.test.cjs` failed on both the original and changed builds in a heavily loaded environment. The asteroid-on idle script-time limit failed on both. The original also exceeded the tested long-task threshold, while the changed run passed that threshold for idle and thrown bodies. This does not establish real-device performance or prove the full-canvas clear has no cost.
- Not visually reviewed during real motion, tested on a real phone or Windows device, tested against real cloud, merged or deployed. The remaining-work handoff is separate from this code fix.
