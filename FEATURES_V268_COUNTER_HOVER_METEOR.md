# R268 - Moon counter hover card + meteor

## What
1. The small counter pill on the Day End moon (`.rk-count`) shows a small card when the pointer is on the pill itself: Total, Tasks, Calls, WhatsApp, Tickets, Other (section colour dot + number, zero rows dimmed).
   - Counts = entries of the shown day in the five lists. A ticket that runs over several hours counts once (by ticket id) in the Tickets row, so the card total can be lower than the pill when that happens.
   - Opens after about 120 ms, only on the pill (not the moon, not the area around it). Keyboard focus on the pill opens it too.
   - Phone / touch: a tap on the pill opens it; it closes after about 2.5 s or on the next tap anywhere.
2. When the card closes after being open at least 0.5 s, the pill turns into a meteor in the app colours (follows the palette, incl. two-colour). It spirals round the moon (about 1.25 laps, getting closer), crashes into it (flash, ring, sparks, moon pulse, soft thud), then the pill fades back.
   - Not while a rocket is flying, a new entry cancels it, at most once every 3 s, skipped under Reduce Motion (desktop), skipped when the moon is not on screen.
3. Settings > Rocket card: new switch "Counter meteor" (On by default) in `hub_r126_cfg` (`met`). The hover card has no switch.

## Files
- `fDay/script-29-r126-rocket.js` (card, hover/tap logic, calls the engine), `fDay/style-17-r126-rocket.css` (card + pill hover, `#rk268`)
- `fDay/script-34-r258-orbit.js` (`meteor()` actor, drawn on `#r258Cv`, exported as `__r258.meteor`)
- `hub/script-96-r126.js` (switch)
- Test `tests/node/r268.test.cjs`

## Not changed
Rocket, goal animation, the counter's own pop, other boxes.

## Status
Done and tested headless (Chromium, desktop 1280 px): `r268` FAILS 0 (card only on the pill, not on the moon; counts 2/1/1/1/1 with a two-hour ticket counted once; card inside the window; closes on leave; meteor after a 0.5 s+ hover; crash = pill back, moon pulse, thud; short brush = no meteor; switch off = no meteor; tap opens / second tap closes / tap elsewhere closes; no page errors). Regression: r126, r258, r262, r266 pass. Screenshots of the card and of the meteor in flight viewed.
- The old native tooltip "Entries today" on the pill was removed (it would double the card).
- The pill shows the raw entry count; the card total counts a multi-hour ticket once, so it can be lower by that difference.
Not done / not tested: real iPhone (tap path only simulated with touch pointer events), keyboard focus path not tested, phone shell (<= 820 px) layout of the card not looked at, two-colour / custom palettes not looked at, meteor sound not heard.
