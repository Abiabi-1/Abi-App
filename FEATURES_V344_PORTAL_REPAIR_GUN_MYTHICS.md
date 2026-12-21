# R344 - Portal repair (A-D), new gun with G5, mythics R9 / R14 / R15

Date: 21 Dec 2026. Her answers: A elaborate, B-D yes, default portals only, both sides, original black gun, G5 colours part, R9 / R14 / R15 yes.

## A - what it means (explained)
Before, a portal fired only when the rock's centre was within about 34 px of the ring at the moment a frame was drawn. A fast rock (or a slow frame, up to 0.06 s) can be on one side of the ring in one frame and on the other side in the next, so it never "touched" it. Now the app checks the whole line the rock travelled since the last frame against the portal's opening (swept crossing). Also the old 450 ms wait after any portal blocked every other portal; now only the exit portal the rock just used is ignored until the rock has flown clear of it (or 2.5 s), so a chain and a real return trip both work.

## Built
- `hub/script-120-r312-portal.js`: `sweep()`, per-exit guard `b.__pg`, `nrm/halfL`, `step()` wrapper (old `stepOld()` kept for portals without a saved angle, and for Mirror).
  - Each portal faces back towards the gun (normal = opposite of the shot); the opening is a line of half length 0.9 x ring radius.
  - Either side works: front entry leaves the partner's front, back entry its back. Velocity turns with the two facings (Vout = -vn x Nz - vt x Tz), sideways offset is mirrored, the rest of the frame is flown from the exit.
  - Kept as approved: speed x0.85 until Asteroid skill p2 layer III, Reverse flow p10, Chain p7, section portals p3, Mirror p11 (unpaired ends still bounce by distance).
- Portal look (Event Horizon): dark lens along the opening, bright thin rim, flowing plasma, 3 orbiting sparks, face flecks when paired, broken dim rim when alone, 240 ms open / 200 ms close, ripple on a crossing, small dots = pair number when more than one pair.
- New gun (original, no copied look): black curved shell, graphite edge, crescent engraving, glowing chamber, two colour lights, floating ring muzzle on claw prongs; turns to the aim, kicks back 200 ms, 85 ms muzzle flash; the dotted line and the bolt start at the muzzle; ghost ring at the target faces the gun.
- G5: two colour lights (next one bright, other dim); switch = Q, mouse wheel over the gun, click / tap on the gun (gun area wins over buttons under it). The small `#r312Pg` button still works.
- `hub/script-139-r343-mythics.js` (+ two shop categories Moonlets and Portal skins in script-116): mythic crate items
  - Pulsar (asteroid look, red): heartbeat glow + shock rings, 40 + 8 x entries of the latest hour bpm (40-150), rings widen with entries.
  - Seed moonlet: the first moonlet carries a seed, one light branch per goal hour today (max 12).
  - Mirror gate: portals show mirrored stars and moon, silver rim.
  - Items are crate-only (Mythic crate pool) like Prism.
- Tests: new `r343` (geometry fixtures, fast jump, back entry, miss, guard, gun, G5, mythics); `r341` and `r312portal` updated on purpose (a body must now cross the opening, it no longer teleports for just standing in it).

## Status
Done and tested here (headless Chromium, PC 1366 and phone 390): r343, r341, r312portal, r312, r337, r312batch2 all OK; screenshots checked.
NOT done: hold-Alt (G1), phone drag-to-fire (G2), drag gun (G3), sound / haptics (G4), pair dots on the gun (G6), red blocked line (G7), partner exit in the aim line (G9), gun skins (G10); real partner view, front-only mode; mythic fire effects of other items; Pulsar uses the asteroid's screen position (not tested with the live moving asteroid); Seed moonlet only tested with a fake moonlet element; portal shot while the rock already overlaps does nothing until it crosses.
NOT tested: a real iPhone, a real PC mouse, the cloud, the Windows app. Sounds none.
Reduce Motion: portal / gun animations are not switched off by it (owner rule for the orbit work).
Deployed to main after tests: web app needs "Update now".
