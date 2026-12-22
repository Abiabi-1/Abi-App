# R379 - Lag and freeze fixes (shop, sky, section switch)

## Why
Owner asked to fix any lags or freezes. Measured with Chrome at 4x CPU slowdown (phone-like), long tasks per action, then profiled the worst ones.

## Found and fixed
1. **Looks tab: one 2.9 s freeze** (both 390 px and 1366 px). Cause: 78 cards each ran the entrance animation and were laid out and painted at once. Fix (`hub/style-74-r351-shopux.css`, end): only the first 12 cards play the entrance animation; cards off screen use `content-visibility:auto` (`contain-intrinsic-size:auto 160px`, measured card height 143-169 px). Now the longest block is about 0.6 s.
2. **Daily tab 1.6 s, opening the shop 1.7 s**: same fix, now 0.3 s and 0.8 s.
3. **Starry sky behind the shop**: the hub sky (760 stars, about 25 frames a second) kept drawing while the full-screen shop covered it. `skyFrame` (`hub/script-111`) now waits while `#r312Shop` is open and resumes within 0.6 s after it closes (same pattern as the HR page).
4. **Shop's own star canvas** (`hub/script-145`): `getComputedStyle` and `clientWidth/Height` were read on every redraw, forcing a style and layout pass. Now cached for 1.5 s; redraw every 0.5 s instead of 0.25 s (stars twinkle slowly).
5. **Section switch**: `hubShow` in `hub/script-26-subnav.js` sent two `resize` events (each wakes about 45 listeners). Now one.

## Not fixed (measured, honest)
- Switching to Tickets (about 1.2 s), Analytics (about 1.3 s), Tasks and Dashboard still block at 4x. The profile shows forced page layout of the whole section after it is shown (one `getBoundingClientRect` or `offsetParent` read pays for it), not one slow function. Needs fewer DOM nodes per section; not attempted.
- The Day End page idles at a high share of the main thread at 4x (about 96 %, mostly browser painting of the moving layers); not reduced.
- Nothing measured on a real iPhone or Windows PC. 4x slowdown in headless Chrome is an estimate.

## Tests
- New `r379`: 4x freeze limits for Looks and Daily, card CSS, sky pauses while the shop is open and resumes, resize count per section switch.
- Updated on purpose: `r373` and `r372` read `textContent` instead of `innerText` (off-screen cards skipped by `content-visibility` return empty `innerText`; the text is still in the page).
- Regression run on this build: r349, r356, r372, r373, r374, r375, r376, r377, r347 all OK. `r337` fails the same two checks before and after this round (R359 crate-only category, existing).

## Status
Done and tested in the fake-cloud harness. Deployed to `main`. Not tested on a real device.
