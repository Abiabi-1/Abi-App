# R348: "A problem repeatedly occurred" on the iPhone, idle load

## What she reported
Safari on the iPhone shows "A problem repeatedly occurred on abi-app-nine.vercel.app" often. She asked for the cause, a fix, and for lags / freezes to be resolved.

## What I found (honest)
- **The crash itself is NOT reproduced.** I cannot run a real iPhone, and no memory or loop problem showed in the fake-cloud tests: JS memory stayed flat (about 21-23 MB after repeated section changes, 3,200 deals + 120 days), no growing node or listener counts, no page errors. The live site was not reachable from this session, so the live copy was not checked.
- That Safari message means the page process was killed twice in a row (usually the phone running out of memory for the page, or the page unresponsive). The page is heavy at all times: with an iPhone-sized window and 3,200 deals the main thread is ~80-90 % busy even when nothing is happening, mostly style recalculation and painting (moon, star sky, moonlets, asteroid, two embedded pages).
- **Measured cause of part of that load:** `geo()` (phone moon geometry, `hub/script-111`) and `lw()/lh()` (asteroid layer, `hub/script-115`) read `getComputedStyle` / `clientWidth` on every animation frame, forcing a style recalculation each time. ~11 % of the main thread.
- The rest of the idle cost is the moonlet / asteroid animation itself (style updates for each moonlet every frame, more with many goal hours). I did not change that animation.

## What was built
1. **Per-frame reads cached** (same numbers, dropped on resize / rotation): `geo()` 200 ms, `lw()/lh()` 150 ms. Idle main-thread busy time in my test went from ~91 % to ~78 % (same data, headless, one run each; numbers vary).
2. **Crash net ("lighter mode")**: a boot script in the page head (`tools/build.py`) keeps a flag in `sessionStorage` while the page is visible and clears it on page hide / tab hidden. If the next open still finds the flag, the page was killed while visible: that browser tab opens in lighter mode: star sky is still (no frame loop), no extra star layer, no rocket loader, no streak / swipe-follow motion. A short notice shows once. Crashes are logged (time, count, last 10) in local key `hub_r348_log` (not synced); `hubR348.log()` shows them, `hubR348.reset()` clears the count. Closing the tab ends lighter mode. Nothing is removed for normal opens, and the asteroid / moonlets are untouched.
3. Test `r348` (flag set / not counted on reload / not counted when hidden / lighter mode on after a simulated crash / notice / no extra star layer / still sky / app works).

## Status
- Done and tested on the fake cloud: items 1-3 (`r348`, `r347`, `r347c`, `r191` pass). `r270` has one failing check ("tap on the asteroid on the front pass opens the card") that fails the same on the build before this round (R277 changed taps to double tap).
- NOT done: the real crash cause is not confirmed. NOT tested on a real iPhone, in the Windows app, or against the real cloud. Whether the crashes stop is unknown; if they continue, the next step is to read `hubR348.log()` after a crash (it shows how long the page lived) and to try Settings > Look > calm mode.
- Not changed: moonlet animation cost, startup work with 3,200 deals (still several hundred ms to 1 s of busy time at start in the test).
