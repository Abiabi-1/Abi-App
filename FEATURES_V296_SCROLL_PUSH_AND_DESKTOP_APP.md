# R296 – asteroid stays on screen while scrolling; desktop app question; more upgrade ideas

## Owner answers (to V295 suggestions 1-4)
1 yes, 2 keep it until the view is visible, 3 yes, 4 no: the asteroid must stay on screen even when scrolling. It should look like the ceiling pushes it down and it comes down as the page scrolls.

## Built (computer)
- `dkEdge` in `source/src/hub/script-115-r269-asteroid.js`: scrolling never breaks through the top/bottom any more. Scrolling down: the ceiling pushes the free asteroid / moonlet down (speed from the scroll speed, 120-900 px/s). Scrolling up: the floor pushes it up. Big jumps (Page Down, End, scroll-bar drag) are clamped the same way.
- Only a second throw at the edge (not scrolling) still breaks through (kept from R293).
- The body stays free until you have scrolled back to the box (box in view) or 7 s untouched, as before.
- Test `r293` updated on purpose (old "breaks through while scrolling" checks became "stays on screen").

## Desktop app (answer, nothing built)
See the reply. Options: (A) installable PWA window (no browser bars, own icon, same code), (B) Electron/Tauri wrapper, (C) native rewrite.

## More upgrade ideas (pick by number)
1. Install as a desktop app window (PWA) with an install button in Settings.
2. Desktop mode setting "Performance": lower sky star count and canvas frame rate when the window is in the background.
3. Offline mode check: all app files cached, a clear "offline, will sync" pill.
4. Keyboard shortcuts for asteroid: Space = send everything home, T = throw asteroid at the moon.
5. Asteroid wind: scrolling gives a gentle drift to loose bodies in the scroll direction.
6. Edge glow where the ceiling pushes the body (soft light on the top edge while pushing).
7. Moonlet trails fade by tier.
8. Daily "crash count" and best chain in Reports.
9. Safety stop: loose for 12 s = all home (V295 pick 10).
10. Rule table for interactions (V295 pick 5).

## Status
- Done: scroll push behaviour, test r293 updated.
- Not done: everything under "More upgrade ideas"; desktop app packaging.
- Not tested on a real PC mouse / trackpad or a real iPhone.
