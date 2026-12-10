# R172 - side menu top button, themed HR list, hover without pill, twitch fix, overlaps

## Asked
1. Open/close the side menu from the top too (glowing button on hover, no overlap).
2. Items under HR / time not in theme.
3. No pill when hovering a menu item; borderless, slight glow.
4. Dark mode + colour palette buttons twitch with a white half button.
5. Find and fix overlaps.

## Done
- `hub/script-108-r172-top.js` + `style-54-r172-side.css`: button `#r172Side` at the left of the top bar (docked menu only, PC). Click = fold to rail / open (`hubR167.toggle`). Borderless, glows on hover/focus. Folded: page name keeps min width, right side may shrink (no collision).
- Menu hover: no background, no pill, no border; the writing glows.
- HR sub-list: borderless, same font/weight/colour as the menu, dot marker that glows on hover / when chosen.
- HR full page now opens beside the menu (was sliding under it); duplicate HR hamburger hidden while docked.
- Twitch: header round buttons no longer rotate/scale on hover (the moving hit area could flip hover on/off at the edge); only the icon turns. Needless repeated attribute writes (clock chip `data-clk`, cloud pill title) now only when the value changes.
- Overlap scan (hub + frames, 1400/1000/390 px, 7 sections): menu/HR/top bar clear.

## Status
- Tested: `r172.test` (0 fails), `r167.test` (0), `r168.test` (0); overlap scan.
- Twitch: NOT reproduced in a headless browser, so the cause is not confirmed. Fixes are the likely causes. Tell me if it still happens (which page, mouse or touch).
- Found, not fixed (phone 390 px): Reports filter select touches the focus button; Analytics day-picker buttons touch each other.
- Not tested on a real iPhone.
