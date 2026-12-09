# R151 – moon loading animation while the app opens

## Request (9 Dec 2026)
"When I first load in, it takes a bit – a loading animation of the moon while everything loads up."

## Today
The opening screen (R130, `tools/build.py` head, `html:not(.r128-ready)::before`) is a static white dot on black and is removed after at most 2.2 s – on a cold first open the app (24 files + saved data) needs 10–40 s, so the half-built app was visible.

## Changes (add / fix only)
1. The static dot becomes an animated moon: a white moon with a soft pulsing glow whose shadow slowly passes over it (full → new → full, ~5 s loop). Pure CSS on `html::after` (no script cost). Pitch-black base. With "reduce motion" on it is a still full moon with no animation.
2. The opening screen stays until the app has really started, not for a fixed 2.2 s: the app start-up (`__hubGo` in `hub/shim-idb.js`) records `window.__r151Ran` when its scripts have run; the screen lifts 0.5 s after that. Safety cap 45 s so it can never trap the screen. When there is no gate (`__hubGo` missing) it behaves as before.
3. Works on phone and PC; no text, so nothing to translate.

## Not changed
The version check / auto-update, the lift-off fade, `file:` mode, the R147 gating.

## Status
- Done: animated moon (`html::after`, `tools/build.py` head), the opening screen waits for the app start (`window.__r151Ran` set in `hub/shim-idb.js` `go()`), 45 s safety cap, reduce-motion = still moon.
- Tested (Playwright, scripts delayed by 3.5 s on purpose, `tests/node/r151.test.cjs`, 6 checks pass): moon animates while loading, is still there at 3 s (the old screen left after 2.2 s), lifts after the app started, is gone afterwards, reduce motion = no animation. Screenshots of 4 phases checked by eye (full → crescent → crescent → full, clean full moon at the ends). `r150` and `fuzz` pass; `r147` passes alone (it failed once in a parallel run only).
- Not verified: the feel on a real phone (iPhone not tested); the real first-open time. The first open after this deploy still shows the OLDER copy (no moon) until "Update now" / a second open.
- Not changed: version check, fade-out, `file:` mode.
