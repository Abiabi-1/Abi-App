# R270 – phone: orbit path, moonlets, roomy Hours page, star twinkle + shooting stars

Phone only (`html.r191`, <= 820 px phone device). Desktop must not change.
Status: IMPLEMENTED and deployed (see ## Status
Done and tested headless (Chromium, 390 px phone + desktop), test `tests/node/r270.test.cjs` ALL OK:
- Orbit: asteroid path = wide ellipse around the header moon (`hub/script-115-r269-asteroid.js`), front pass about 150 px below the header, behind the moon it fades out where the disc covers it, comes out at the screen sides. Items live in the fixed layer `#r270Lay` (z 6, above the page, never blocks taps except the asteroid). Rockets / shows use the deep path (`pA/pB` in `phoneGeo`, `orb()` in `fDay/script-34-r258-orbit.js`, about a third of the screen height). Reduce Motion: asteroid rests on the front pass, moonlets still.
- Moonlets replace the phone rings: one per goal hour (max 6 drawn, the 6th shows `+n`), own orbit and speed, brighter + halo when the hour is at 2x goal or more, appears at touch-down (`rings()` count). `__r258.goalHrs()` is new. Desktop rings unchanged.
- Hours page (phone only): rows from `drawRows` in `fDay/script-33-r215-desktop.js` (shift hours + hours with entries, "Other hours" note), summary tiles, goal line, purple ticket bar, tap row = breakdown + "Open this hour in the log", week view with taller cells. Desktop bars unchanged.
- Stars: `skyFrame` in `hub/script-111-r191-phone.js`: about 25 fps, twinkle 1.9x faster, mid/big stars sparkle + flare (brightness only; star sizes, counts, positions untouched), shooting stars `hubR191.shoot(n)` every 5-11 s and on every entry.
- Regression ALL OK: r269 (updated), r191, r192 (Hours page may scroll), r126, r258-r262, r264, r265, r266, r268, r215, r251, r194, r211.
- Looked at screenshots: Hours page, asteroid on the front pass, rocket crossing the page, blue and green palette.
Not done / not tested: real iPhone; battery and lag of 25 fps sky + 30 fps orbit on a real phone; two-colour / custom colour look; Dark mode look; tiers 5-8 on the phone; moonlets with 10 goal hours; the "+n" moonlet label; goal show started from the Hours page (Add is hidden there).
