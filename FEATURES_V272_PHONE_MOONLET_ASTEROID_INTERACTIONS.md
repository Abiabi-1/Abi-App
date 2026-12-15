# R272 – phone: moonlet and asteroid interactions

Phone only. Desktop unchanged.
Status: IMPLEMENTED and deployed (see ## Status
Done (phone only), test `tests/node/r272.test.cjs` ALL OK in headless Chromium at 390 px (mouse events, not real touch):
- `hub/script-115-r269-asteroid.js` (flick `drag/flick/boostFrom`, rim swipe, throw, near miss + chain in `moonlets()`, heat/cracks in `paintRock`, spark/trail in `spawn/spark/drawParts`, capture + goal wave in `moonlets()`), `hub/style-65` (touch zones, wave flash), `fDay/script-34-r258-orbit.js` (`goalInfo`, `sfx`, sounds `whoosh`/`clink`).
- Flick: boost up to 2.2 rad/s, fades with a 1.6 s time constant; tap (< 8 px) still opens the card; header rim swipe spins all moonlets the same way and swallows the click that follows it; throw = flick > 520 px/s within about 35 degrees of the moon (needs the Counter meteor switch on).
- Orbits changed a little so near misses can happen: asteroid half-width 44 % of the screen (max 176 px, was 46 %/190), moonlet half-widths 146 + 6 per moonlet (were 112 + 9). Near miss radius 30 px (same front pass), 1.8 s cool-down per moonlet.
- Heat = 0.75 x (current hour entries / goal, 1 for a ticket hour) + 0.3 x spin; cracks light at the goal (looked at a screenshot).
- Capture: only when a rocket was active in the last 3.5 s, else the moonlet pops in place; goal wave on every new goal hour after the first 6 s.
- Reduce Motion: flick, trail, sparks, heat all work (tested). The slow resting orbit under Reduce Motion is unchanged (asteroid rests on the front pass).
- Regression ALL OK: r270, r269 (one position check loosened), r268, r191, r192, r126, r258, r262, r266, r215, r251.
Not tested: real iPhone (real touch swipes, pointer capture, whether the header rim swipe is eaten by the browser, haptics, sound after a swipe); 6+ moonlets with the "+n" one flicked; other palettes / two-colour for the cracks and sparks; battery; whether the rim swipe can clash with anything in the header on a real phone.
Not built (not chosen): tap a moonlet for its hour card, moonlet colour by type, asteroid card button, calm on days off.
