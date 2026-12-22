# R391 - Item quality brief: real-app check (items 210, 215, 280) + first fixes

Owner request, 22 Dec 2026: "continue with the item quality brief".

## What was done
Equipped ten Legendary asteroids in the real app (headless Chrome, PC 1366 wide, Day End moon, asteroid fully visible) and looked at screenshots of the live object next to the showroom paint (items 210, 215: live object vs showroom, real setting; 280: icon vs real item).

## Finding
Every asteroid keeps its own recognisable overlay in the app and matches its showroom stage. Three do not match their own description in either place:
- Nova rock ("a star that agreed to be small"): a dark brown rock, no bright core.
- Solar rock (solar disc with bright rim): dark rock with gold cracks, no rim light.
- Pulsar rock (dark star with a pulse in the core): dark rock with arcs, no pulsing core.

## Fix (adds only)
`hub/script-187-r391-star-cores.js` (`hubR391`, id `hubR391t`, `off` flag): an additive layer on top of `A.paint` for these three at every stage: Nova warm white core + halo, Solar gold rim + corona, Pulsar blue-white core pulse (static in lean mode). Nothing else changes.

## Status
**Done + tested**
- Real-app look at 10 Legendary asteroids (PC, Day End moon, screenshots reviewed): overlays present and matching the showroom; 3 mismatches found and fixed (Nova, Solar, Pulsar cores).
- Test `r391`: layer brighter than without it and visible at sizes 15 and 40, stages 1-3, no page errors: ALL OK.
- Older tests on this build, all OK: r390 r389 r387 r379 (lag) r373 r372 r381 r380 r356 r351l r382.

**Not done / not verified**
- Only asteroids were looked at in the real app, on PC. Rockets in flight, moonlets in orbit, portals entry / exit and the phone layout were NOT looked at (items 210 / 215 / 280 stay open for those).
- The asteroid is about 30 px at the moon on PC, so fine detail of stage layers is not readable there; judged from stills only, not live motion.
- 243 / 244 / 273 not done this round. Not tested on a real iPhone, PC mouse or the Windows app.
