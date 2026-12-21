# R351 - Shop and rarity improvements (brief of 170 items)

## What was asked
Implement the 170 numbered improvements (attached brief) for the shop showroom and the Common / Rare / Epic looks, diagnose the Stormheart misalignment seen on the phone, and test for lags and freezes.

## Honest summary
This round is a first part, not all 170 items. Built and tested: the misalignment fix, the shop usability set (preview controls, sort, zoom / pause / slow / reset, descriptions, countdown, remembered selection) and a lag / freeze check. Most visual redesign items (new materials, assembly entrances, rocket launch variants, portal reactions, a normal-asteroid redesign, full-screen inspection, sounds, wishlist / Collection / Daily changes) are NOT built. See the checklist.

## Stormheart diagnosis
Not reproduced as a still offset in my headless runs: in orbit the drawn skin centre matched the asteroid within 1-2 px. Two real defects found in the code that fit the phone picture, both fixed:
1. The skin overlay read element rectangles in its own animation frame, while the asteroid moves in its own throttled loop (16-45 ms). During a fast flight the skin could trail the real body by up to one tick. Now script-115 feeds the position and draws the overlay right after it moved the element (`hubR349.feedAst/feedMl/frame`), no layout reads at all.
2. The overlay canvas was sized with 100vw / 100vh, while its bitmap used innerWidth / innerHeight. On an iPhone with a moving toolbar these differ, which stretches everything on the canvas vertically. It is now sized in px from innerWidth / innerHeight and re-read on resize and visualViewport resize.
Not confirmed on a real iPhone; I cannot tell which of the two (or something else) produced your screenshot.

## Lag and freeze check (headless Chromium, no GPU, fake cloud)
- Showroom open: frame time p95 <= 90 ms, max <= 400 ms (passes, test r351). Card canvases now repaint every third frame and nothing paints while the page is hidden.
- Skinned asteroid + moonlets + a crash: same budget (passes).
- 60 impacts in 2.5 s: heap growth <= 15 MB, no task over 400 ms (passes, r351rt).
- Not measured: a real iPhone, a real GPU, devices with 3x pixel ratio, your real data size.
The earlier Safari crash is separate and still not found (R348 / R350).

## Build
- `hub/script-146-r349-runtime.js` rewritten (feed + draw from the asteroid tick, trail, spin from distance, impact, counter).
- `hub/script-115-r269-asteroid.js`: 3 hook lines (feedAst, frame, feedMl) and the contact point passed to `hit`.
- `hub/script-144-r349-art.js`: Stormheart fragment lag (`o.lx/o.ly`).
- `hub/script-145-r349-showroom.js`: zoom / pause / slow / reset, descriptions, throttled card painting.
- `hub/script-147-r351-shopux.js` + `hub/style-74-r351-shopux.css` (style id `hubR351st`): sort, empty message, session memory, Daily countdown, slim preview bar, landscape.
- `hub/script-116-r312-shop.js`: `preview()` now has Pause / +10 s / Back and restores scroll.
- `fDay/script-29-r126-rocket.js`: skin trail on the Add flight.
No change to prices, balances, ownership, equipment, rarity, portal physics, skills or daily rules.

## Checklist (D = built and tested by a script, B = built, not tested by a script or not looked at on a device, P = partly, N = not done in this round; some may already behave that way from R349 but I did not re-check them)
- 1: D - skin is drawn from the asteroid own update step with that frame position; fed position vs element centre <= 3 px (test r351rt)
- 2: B - skin trail from the real path: starts at the rock edge, shrinks and fades with age, cleared by a jump; only looked at through test runs, not on a real phone
- 3: B - counter always at the rock centre with a dark outline; tier badge NOT handled
- 4: B - impact: quick rise, fade, a second hit restarts the peak instead of adding up; flash and sparks at the real contact point (even off-screen), brief squash along the contact line; Stormheart core brightens
- 5: N
- 6: N
- 7: N
- 8: N
- 9: D - skin is drawn from the asteroid own update step with that frame position; fed position vs element centre <= 3 px (test r351rt)
- 10: D - slim bar (height <= 52 px, in view); on phones at the top edge so it does not cover the item or Add. Overlap with the phone header not checked visually
- 11: D - Pause/Resume, +10 s, Back to shop; saved look untouched (test r351)
- 12: N
- 13: N - not built in this round
- 14: N - not built in this round
- 15: B - preview end restores shop, category, rarity filter, selection and scroll; scroll restore and the inspection angle/zoom carry-over not covered by a test
- 16: N - not built in this round
- 17: N - not built in this round
- 18: N - not built in this round
- 19: N - not built in this round
- 20: N - not built in this round
- 21: N - not built in this round
- 22: B - Add-flight rocket now draws the skin trail behind it; not looked at on screen
- 23: N
- 24: N
- 25: B - skin rotation follows the travelled distance; only for equipped asteroid skins, the default asteroid is unchanged
- 26: B - skin trail from the real path: starts at the rock edge, shrinks and fades with age, cleared by a jump; only looked at through test runs, not on a real phone
- 27: N
- 28: B - impact: quick rise, fade, a second hit restarts the peak instead of adding up; flash and sparks at the real contact point (even off-screen), brief squash along the contact line; Stormheart core brightens
- 29: B - Stormheart fragments lag on acceleration and ease back (offset capped)
- 30: N - not built in this round
- 31: N - not built in this round
- 32: N - not built in this round
- 33: N - not built in this round
- 34: N - not built in this round
- 35: N - not built in this round
- 36: N - not built in this round
- 37: N - not built in this round
- 38: D - Zoom - / +, Pause (turn by dragging while paused), Slow (0.25x), Reset view; keys + - 0 (test r351)
- 39: N
- 40: N
- 41: D - one accurate sentence per new look: what it changes and when it shows (text written from the painters)
- 42: N
- 43: N
- 44: N
- 45: B - preview end restores shop, category, rarity filter, selection and scroll; scroll restore and the inspection angle/zoom carry-over not covered by a test
- 46: N
- 47: N
- 48: D - lean mode keeps the equipped asteroid skin (test r351rt); simpler effect: no trail and no sparks
- 49: B - skin rotation follows the travelled distance; only for equipped asteroid skins, the default asteroid is unchanged
- 50: B - skin trail from the real path: starts at the rock edge, shrinks and fades with age, cleared by a jump; only looked at through test runs, not on a real phone
- 51: B - impact: quick rise, fade, a second hit restarts the peak instead of adding up; flash and sparks at the real contact point (even off-screen), brief squash along the contact line; Stormheart core brightens
- 52: N
- 53: N
- 54: N
- 55: N
- 56: N
- 57: N
- 58: B - counter always at the rock centre with a dark outline; tier badge NOT handled
- 59: N
- 60: N
- 61: N
- 62: N
- 63: N
- 64: D - Zoom - / +, Pause (turn by dragging while paused), Slow (0.25x), Reset view; keys + - 0 (test r351)
- 65: N
- 66: N
- 67: B - empty-result message with "Show all rarities"; the test could not produce an empty result, so only the code path exists
- 68: N
- 69: N
- 70: D - category, rarity and the selected item per category are kept in sessionStorage for the visit (test r351)
- 71: D - live Daily countdown (test r351)
- 72: N
- 73: N
- 74: N
- 75: B - preview end restores shop, category, rarity filter, selection and scroll; scroll restore and the inspection angle/zoom carry-over not covered by a test
- 76: B - skin rotation follows the travelled distance; only for equipped asteroid skins, the default asteroid is unchanged
- 77: B - skin trail from the real path: starts at the rock edge, shrinks and fades with age, cleared by a jump; only looked at through test runs, not on a real phone
- 78: N
- 79: B - impact: quick rise, fade, a second hit restarts the peak instead of adding up; flash and sparks at the real contact point (even off-screen), brief squash along the contact line; Stormheart core brightens
- 80: N
- 81: N
- 82: N
- 83: D - overlay drawn once per asteroid tick, sparks capped at 40, 60 rapid impacts: heap growth and long tasks within budget (r351rt)
- 84: N
- 85: N
- 86: N
- 87: N
- 88: N
- 89: N
- 90: N
- 91: N
- 92: P - reset exists; momentum after drag not added
- 93: N
- 94: N
- 95: P - description, category, rarity, ownership and price were already in the panel; acquisition method unchanged
- 96: N
- 97: N
- 98: N
- 99: D - Sort: default / rarity / name / price / owned first, keeps category and rarity filter (test r351)
- 100: N
- 101: N
- 102: N
- 103: N
- 104: N
- 105: B - preview end restores shop, category, rarity filter, selection and scroll; scroll restore and the inspection angle/zoom carry-over not covered by a test
- 106: D - one accurate sentence per new look: what it changes and when it shows (text written from the painters)
- 107: N
- 108: D - overlay drawn once per asteroid tick, sparks capped at 40, 60 rapid impacts: heap growth and long tasks within budget (r351rt)
- 109: B - trail history is cleared on a jump larger than 150 px, so no line between portals or across a screen edge; not exercised with a real portal pass
- 110: B - trail history is cleared on a jump larger than 150 px, so no line between portals or across a screen edge; not exercised with a real portal pass
- 111: B - impact: quick rise, fade, a second hit restarts the peak instead of adding up; flash and sparks at the real contact point (even off-screen), brief squash along the contact line; Stormheart core brightens
- 112: B - impact: quick rise, fade, a second hit restarts the peak instead of adding up; flash and sparks at the real contact point (even off-screen), brief squash along the contact line; Stormheart core brightens
- 113: N
- 114: N
- 115: N
- 116: N
- 117: N
- 118: N
- 119: N
- 120: N
- 121: N
- 122: N
- 123: N
- 124: N
- 125: N
- 126: N
- 127: D - Zoom - / +, Pause (turn by dragging while paused), Slow (0.25x), Reset view; keys + - 0 (test r351)
- 128: D - one accurate sentence per new look: what it changes and when it shows (text written from the painters)
- 129: N
- 130: N
- 131: N
- 132: N
- 133: N
- 134: N
- 135: N
- 136: P - countdown near the refresh time only; owned/available/unaffordable/expired marks not added
- 137: N
- 138: D - showroom card canvases painted every third frame, paused while the page is hidden; frame-time budget test passes (r351)
- 139: B - phone landscape CSS for the showroom panel; not tested
- 140: N
- 141: N
- 142: N
- 143: N
- 144: N
- 145: N
- 146: N
- 147: B - trail history is cleared on a jump larger than 150 px, so no line between portals or across a screen edge; not exercised with a real portal pass
- 148: B - overlay position and page scroll use the same viewport box; not tested while scrolling
- 149: N
- 150: N
- 151: N
- 152: N
- 153: N
- 154: N
- 155: N
- 156: N
- 157: N
- 158: N
- 159: N
- 160: N
- 161: D - category, rarity and the selected item per category are kept in sessionStorage for the visit (test r351)
- 162: N
- 163: N
- 164: N
- 165: D - Zoom - / +, Pause (turn by dragging while paused), Slow (0.25x), Reset view; keys + - 0 (test r351)
- 166: N
- 167: N
- 168: B - impact flash, sparks and squash fade to idle by themselves
- 169: N
- 170: N

## Status
- Tests added: `tests/node/r351.test.cjs` (shop usability + frame budgets), `tests/node/r351rt.test.cjs` (alignment, repeated impacts, lean mode). Regression results are in the final message.
- NOT tested on a real iPhone, a Windows window or the real cloud. Looks were not compared visually after this round except through test runs.
- Default asteroid improvements (52, 53, 56, 57, 80 and the default part of the others) are NOT built; they need changes inside the old rock painter, which I left alone.
- Decisions made: preview bar on phones sits at the top edge; sort is remembered per visit only.
