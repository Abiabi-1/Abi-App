# R133 – Phone fixes (picker + Deals cards)

## 1. One picker only (iPhone)
Problem: tapping a drop-down opened the iPhone's own picker AND the app picker.
Fix: on touch, a clean tap (finger moves under 10 px) on a select/date/month/time box now cancels the native picker (`touchend` preventDefault) and opens only the app picker (`hub/script-83-r92.js`, all pages: hub, Day End, Deals, new Quick Add selectors). Scrolling past a box does not open anything.

## 2. Deals = one set card per stage, fits the screen (phone only)
Problem: each stage page was taller than the screen; the whole page scrolled.
Fix: the board gets a measured height (screen − board top − bottom bar). Each stage card keeps its header fixed; deals scroll **inside** the card. Swipe sideways = next stage; past the edge = next/previous pipeline (as before). Height re-measured on rotate/resize.
Files: `hub/script-99-r128-phone.js`, `hub/style-43-r128-phone.css`. PC unchanged.

## Status
- Done: both changes, built.
- Tested: see test `r133.test` (phone viewport: card height fits screen, inner scroll, touch tap opens app picker only).
- Not tested on a real iPhone (only emulated touch). Not tested against the real cloud.
