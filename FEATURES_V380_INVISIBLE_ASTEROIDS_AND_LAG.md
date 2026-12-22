# R380 - Invisible asteroids fixed (and dark rocks) + lag check

## Owner report
"Some meteors like aurora are invisible when equipped."

## Cause (found and reproduced)
Since R352 the app treats about 64 older asteroid looks (Aurora, Ice, Basalt, Ember, Frost, Nova, Moss, Iron, Glass, the whole `cx_`, `cg_` and `set_` families, the Legend rings and Pulsar) as "new looks": the old rock picture is hidden. But the in-app draw (`hub/script-146-r349-runtime.js`, `A.frame`) looked the item up in `A.by`, which only holds the newer items. The lookup returned nothing, the draw threw inside a `try` (silent) and nothing was drawn. Result: equip one of those looks and the asteroid disappears.
Test `r380` reproduced it on the previous build for 64 looks.

## Fix
1. `itm(id)` in `script-146` = `A.by[id]` or the shop registry `hubR312.byId[id]` (same fallback the other modules already use). All 78 asteroid looks now draw in the app (390 and 1366 px).
2. Very dark rocks stayed hard to see on the pitch-black page (Basalt, Pine, Rust, Cobalt, Void and others: 22 looks whose lit side is almost black). New `hub/script-175-r380-dark-rock-rim.js` (`hubR380t`): only those rocks get a faint halo and a thin rim light in their own colour, strength by how dark they are. Brighter rocks are untouched. Same painter everywhere (shop card, showroom, app). `hubR349.darkRock(id)` gives the strength.

## Checked, no problem
Rockets, portals and moonlets: every look paints pixels (hull / portal / paint probe).

## Lag
See Status.

## Status
Done and tested in the fake-cloud harness (`r380`). Deployed to `main`. Not seen on a real iPhone or PC. The rim look on the 22 dark rocks was judged from screenshots only, not by the owner.

## Lag check after this round (4x CPU slowdown, 390 px)
Shop open 0.85 s, Looks tab 1.0 s (limit in test `r379` 1.5 s), Daily 0.37 s, Tiers 0.38 s, showroom select 0.18 s: no regression from R379. The new rim light only runs for the 22 dark rocks. Section switches to Tickets / Analytics are still the slowest (page layout, see R379), not fixed.
Other checks: `r349`, `r352` (one flaky page error, `ellipse` negative radius, passed twice on rerun, same family as the known `r341` flake), `r354`, `r356`, `r351rt`, `r378` all OK.
