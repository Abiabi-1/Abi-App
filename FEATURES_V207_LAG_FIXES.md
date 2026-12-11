# R207 - Lag and freeze fixes

## Request
"Check for any lags or freezes and fix that."

## How it was measured
Headless Chromium, fake cloud, 3,200 seeded deals, CPU slowed 4x to imitate a phone (390 px wide). Long tasks (> 50 ms) counted while idle and while opening sections. CPU profile used to find the code.

## Causes found and fixed
1. Phone "readable labels" scan (`labels()` in `hub/script-99-r128-phone.js`) ran `getComputedStyle` on every element of Deals / Tickets / Tasks / Dashboard every 2.5 s. Each element is now checked once.
2. Deals: `hubDeals.placeOf` / `followOf` parsed the whole ~1 MB deals store on every call (once per deal). They now use the cached read-only copy. `repairMerges` skips at once when there are no merges. (`hub/script-13-deals.js`)
3. "Days ago" (`workingSince`, `hub/script-102-r138.js`) walked day by day for every deal on every redraw. Results are now cached for 60 s.
4. Deal card chips (`paintCards`) rebuilt a name index of all deals each time; now built only when a card needs a chip and kept while the deal list is unchanged. "Going cold" list is cached for 30 s.
5. Phone star sky: reduced-motion check cached (was asked every frame); frame gap 62 ms -> 95 ms (slow twinkle looks the same).

## Result (4x slow CPU, 3,200 deals, phone width)
- Idle 20 s: 26 long tasks / 1,836 ms -> 13 / 813 ms.
- Longest freeze when opening Deals: 1,449 ms -> about 1,000 ms (still noticeable).
- Switching Deals stage page: 731 ms -> 271 ms.

## Status
- Done: items 1-5. Nothing removed; no look changed.
- Tested: Chromium only. Tests r191 (0 fails), r138 (0 fails). r141 (1), r130 (2), r105 (2) fail exactly the same on the build before this round.
- NOT done: opening Deals / Tickets / HR with 3,200 deals still takes about 1 s of work at 4x slowdown; Tickets (~1.2 s) and Tasks (~0.7 s) opens not reduced; first start still has a ~1.5 s block.
- Not tested on a real iPhone. Not tested against the real cloud.
