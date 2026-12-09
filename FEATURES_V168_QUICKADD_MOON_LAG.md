# R168 - Quick Add at half screen, moon everywhere, loading screen, sky, lag

## Asked
1. Quick Add must be visible and must not cover anything when the app uses half the screen (side menu open), and compress the page like before. Nicer icons.
2. The interactive moon is missing in the other sections (more so in other colour palettes).
3. Loading screen: moon exactly like the Day End moon, with stars around it; stars move more there and in Day End, especially toward the end of the shift.
4. Find and fix whatever causes lag / freezing.

## Cause and fix
- Quick Add: with the side menu docked the Day End page is only ~724 px wide at half screen, below the 820 px phone breakpoint inside the page, so it switched to the phone sheet (pull tab hidden, panel over the page, no squeeze). `fDay/script-30` now tells the page when the REAL window is wide (`html.r168w`) and `fDay/style-18` keeps the side panel, the pull tab and the page squeeze in that case. `hub/script-107` folds the side menu to the icon rail while any Quick Add is open on windows under 1400 px and opens it again afterwards (a rail you chose yourself stays).
- Icons: menu icons redrawn (clipboard, tiles, board, trophy, chart, report), soft rose idle, white + glow selected (`hub/style-53`).
- Moon: R141 hid it outside Day End; removed (`hub/script-105`). Its small label follows the palette.
- Loading screen (`tools/build.py` `_r152_css`): stars around the moon + two drifting layers of far stars + twinkle, limb darkening, soft shadow edge.
- Day End sky: 270 stars (65 more light up in the second half of the shift), drift + twinkle, faster the closer to the end (`--moon-lit`); a third of the stars stay still to keep it light. The floating moon sky drifts too.
- Lag: `hubBus` (hub/script-104) now times every watcher; one that costs more than 6 ms is slowed (next run after 8x its cost, max 2 s) and gets the missed changes later. The Tasks timer no longer forces a page layout while Tasks is hidden. Found on the live app: the Dashboard change-arrows watcher (`hub/script-103`, `chips()`) recomputed all dashboard numbers on EVERY page change (about 135 ms each); it now computes them only when a tile still needs its arrow. Measured on the live app before the fix: the shared watcher frame cost ~1.5 s per section switch, and the Tasks timer showed 8 s of layout after the Deals board opened.

- Tasks freeze (found on the live app with the browser's frame profiler): the Tasks timer in `hub/script-88-r100.js` ran `scan()` (parses every task and looks up each deal) twice every 1.5 s while Tasks is open: 1.8-3.9 s per run. The result is now reused for 8 s while the task list is unchanged and dropped on any click/change.

## Status
Done and tested (own test `r168.test`, plus r167, r99, r98, r100, r126, r141, r152 pass; r141 check 10 changed on purpose, the moon is no longer hidden):
- Quick Add side panel + tab + squeeze at 960 px with the menu open (Day End and Deals), menu folds to the rail and comes back, phone unchanged, 1500 px keeps the menu open.
- Moon visible in Deals in red / blue / green palettes; label follows the palette.
- Loading screen stars checked in a still render only; the animation (drift, twinkle) was not watched on a real phone.
- Lag: the watcher throttle is generic and measured locally only (the synthetic 3,100-deal data did not freeze before either); the real effect has to be measured on the live app after this deploy.
Live check after deploy (real data, browser frame profiler, same four section switches): Deals board 13.2 s -> 2.6 s of blocked time, Tasks timer 8 s -> about 1 s per run; Dashboard still about 4.8 s over 6 s (the shared watcher ~1 s, timers ~0.6 s) - not solved, next round.
Not done: Deals page re-layout (her answers '1' and '3': one toolbar row and one slim stats line) - next round (needs its own round); not tested on a real iPhone; not tested against the real cloud.
