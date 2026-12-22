# R397 - Shop effects brief, round 4: item art and motion overlays

## What this adds
`source/src/hub/script-192-r397-item-art.js` (`hubR397`, id `hubR397t`, `off` flag). Additive overlays drawn after the existing painters; lean mode skips particles.

- Asteroids (12): Basalt cracks warm on impact; Froststone mineral patches; Ironstone flecks flash as it turns; Glacier seams with travelling light; Ember Forge per-crack glow plus embers and a soft impact glow; Verdant veins lit from the centre outward plus orbiting fragments; Storm front-fragment shadow; Bloom blades open in sequence on impact; Quiet varied craters. (Eclipse, Halo and Orrery overlays were reviewed on a contact sheet and removed: they doubled existing art.)
- Rockets: Dust Trail cloud, Comet streak, Twinflare sequential ignition.
- Gates: brighter at the real crossing point, Tidal layered ripples, Horizon fragments.
- Works in cards, showroom, previews and the app (same painters).

## Status
- Done: all of the above.
- Tested: `r397` (every overlay paints, reacts to impact, moves over time, no page errors) ALL OK. Contact sheet of idle / default / impact states looked at.
- Regression on this build: r379 (lag), r373, r374, r375, r394, r395, r396 ALL OK. r349 "every item shows a painted big view" passes on some runs and fails on others with a different item each time (items I did not touch too): timing flake, passed on the previous build once, not proven fixed. r396 had one flaky "strip hides" failure, then passed.
- Not done: brief items 17, 22, 23, 24, 37, 52-60, 62+, 79-82, 85-88, 109-112, 124, 147-158, 162, 166, 168, 170, per-action replays, landscape tuning.
- Not tested on a real iPhone, a PC mouse, the Windows app or the real cloud. Motion not watched live.
