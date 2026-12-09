# R152 – slow start, freeze before it loads, moon loader

## Request (9 Dec 2026)
"It takes very long to start and it freezes before it properly loads. Find the issue and extend the animation if necessary. Use the moon from the Day End on a black screen, and show how it loads up. Write a md to figure out why it freezes and fix that."

## Plan
1. Measure the start-up (CPU long tasks, what runs, how long, what is fetched) on the real built app with realistic data; find what freezes the page.
2. Fix the cause(s) (add / fix only).
3. Loader: the Day End moon (same drawing as the Day End section) on a pure black screen that fills up as the app really loads (real steps: files, saved data, scripts, sections), and keeps animating so it never looks frozen.

## Findings
Measured on the built app in a test browser with 70 days / 2,100 tasks / 300 won deals (about 950 KB of saved data), CPU slowed 4x to mimic a phone. Before the fix the page was blocked for ~7.7 s in 32 long stretches, the worst a single 1.8 s block while the app started.
1. `dmGroups` (deal merging, `hub/script-03-hub-sync.js`) compared every task with every deal group (`dmMatch`): tasks x groups. It runs from `updateBadge` -> `deriveDeals` at start-up and again on changes. About 950 ms of the 6.2 s CPU.
2. Smart text learning (`backfill` -> `learnUnit` -> `fuzzyFind` -> `dice` -> `bigrams`, `hub/script-04-smart-text.js`) re-counted letter pairs for every saved phrase on every comparison, in one block, 2.5 s after opening. About 1.0 s of CPU, run while the page is still settling.
3. All 24 script bundles and both pages are started in one go (`go()` in `hub/shim-idb.js`). That block cannot be split without changing start order, so it was left (add / fix only). It is the remaining freeze (about 1.2 s at 4x).
4. Cold start on the live site is also network: the first open fetches ~2.4 MB of scripts and the service worker serves the old copy once after a deploy. Not changed.

## Changes
- `dmGroups`: groups are indexed by deal name and number; the FIRST matching group still wins (same result, checked by r116, r119, r124).
- `bigrams`: counts kept per text (bounded cache, 6,000).
- First smart-text learning pass moved from 2.5 s to 20 s after opening.
- Opening screen (`tools/build.py`, `hub/shim-idb.js`): the Day End moon (same artwork and blood-red glow, read from `fDay/script-12-moon.js` at build time) on pure black. Its phase fills with real steps: page loaded, update check, saved data read, each script file fetched, scripts started, app ready, then full moon and fade. A slow creep (max 12 % beyond the last step) keeps it moving between steps. The moon pulses with a transform animation, so it keeps pulsing during main-thread blocks. Minimum 0.45 s on the full moon; cap still 45 s. Reduce-motion = still moon.
- Test `r152.test`.

## Status
Done and tested (test browser, fake cloud): start-up CPU 6.2 s -> 5.3 s at 4x, `dmMatch` and `bigrams` gone from the top of the profile; r152 (7 checks), r147, r150, r116, r119, r124 pass; r134 passes except where noted below.
Not fixed: the single start block in `go()` (~1.2 s at 4x) still blocks the page; only the pulse keeps moving then. Cold-start network time is unchanged.
Superseded: `r151.test` checks the old white-moon animation names and now fails by design.
Not tested on a real iPhone or against the real cloud. After the deploy the first open still shows the older copy until "Update now" or a second open.
