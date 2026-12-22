# R399 - Shop effects brief, round 6: asteroid / moonlet meeting glow (item 86)

## What this adds
- `A.post` hook at the end of the frame in `hub/script-146-r349-runtime.js` (one line, in the existing try block): later scripts can draw extra layers on the effect canvas.
- `hub/script-194-r399-meeting-glow.js` (`hubR399`, id `hubR399t`, `off` flag): when the asteroid is within about 2.8 radii of a moonlet, both get a soft warm glow that grows as they get closer and is gone when apart. Drawing only; physics untouched.

## Checked on the live site (R398, 22 Dec evening)
Default asteroid, counter "50", tier badge, orbit ring and moonlets all rendered and readable in Day End at 980 px; no errors. Counter text already has a dark outline (item 58). Fine motion, behind-moon passes, off-screen trails, impacts and portals could not be judged from still screenshots.

## Status
- Done and tested: item 86 (test `r399`: glow near, none far, off flag, no errors). The hook runs only while an asteroid or moonlet shop look is equipped (the effect canvas is idle otherwise), so the glow is not drawn for the default look.
- Regression: r379 ALL OK; r351 frame-time check is flaky (failed on the previous build, passed on this one); r349 painted-view check flaky (random item).
- NOT done: 17, 22-24, 37, 52-57, 59, 62, 79-82, 84, 85, 87-88, 109-110, 124, 147-158 and the skill tree remodel. They change the orbit engine and need a visible defect or real-device watching to do safely.
- Not tested on a real device; motion not watched live.
