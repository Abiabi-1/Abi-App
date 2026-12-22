# R367: engine-level skill choices + item sounds timed to the animation

Code: `source/src/hub/script-167-r367-engine-choices.js` (`window.hubR367`, script id `hubR367t`). Key `hub_r367_cfg` (device-local). Defaults = old behaviour. Panels appear in the skill tree panel (selected node) like the R364 ones.

## Built
- Flight route (node r1): Default / Loop / Figure eight / Comet sweep for the launch flight. Hook in `onLaunch`, `script-132`.
- Dock side (node r3): Random / Top / Right / Left / Bottom on the moon rim. Hook in `onLand`, `script-132`.
- Storm focus (node p4): All ends / Nearest the moon / Last placed pair / Left half / Right half. Hook in `stormTick`, `script-132`.
- Chain order (node p7): Order placed / Reverse / Nearest next. Hook in `chainEnd`, `script-120`.
- Saved drawn routes (brief 108): with the Flight route skill at layer III, each path you draw after a launch is saved (max 6, newest first, stored relative to the moon so it fits any screen, key `hub_r367_routes`). In the route panel pick one as the launch flight, or delete it with x.
- Item sounds: a rising sweep that peaks when the 0.9 s stage open ramp ends, plus one tick per reached stage. Switch "Timed: on / off" (off = the old short blips). Hook in `sfx`, `script-155`.

## Status
- Done: all five above. Helper logic checked (route, dock angle, storm filters, both chain orders, defaults restored). Tests `r364`, `r312portal`, `r312batch2`, `r356`, `r365` pass.
- Not tested: on a real iPhone or PC mouse; the choices were not watched running in the live engine; sounds never heard (only that the audio code runs without error). Saved routes: save / replay / cap checked by script; the drawing itself not watched.

- Live site check (22 Dec 2026, real browser): the live site ran R364-R367, all 58 Legendary / Mythic / shop looks painted with 0 errors (offscreen canvas, no data written).
