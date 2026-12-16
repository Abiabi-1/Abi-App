# R287 - Android: pages cannot be scrolled

## Reason found (by reading the code, NOT reproduced on a device)
Day End phone pages set `overflow-x:hidden` on `html` AND `body` together (Deal breakdown page, `html.r191d.r191-bd`), and `body{overflow-x:hidden}` on every Day End phone page. On Android Chrome, hidden on both html and body turns the body into its own scroll container, and touch scrolling then stops or feels dead (the body is not the thing the finger scrolls). iPhone and desktop Chrome do not do this, which fits "Android only". R284 had already found this for the Hours page only, so the other pages kept the bug.

## Fix
`fDay/style-20-r191-day.css`: Deal breakdown rule and a new rule for all Day End phone pages use `overflow-x:clip` on html and body (same hiding of sideways overflow, no scroll container). Nothing else changed.

## Checked
- Android-like Chrome (Pixel UA, mobile, touch, 412x915), real touch swipes on every section and every Day End page: scrolling works before and after (the bug does not show in Chrome desktop/emulation, which is why it was never reproduced).
- Looked for other causes: touch handlers that block scroll (all `preventDefault` on touchmove only act during a card/tile drag and are cleared on touchend/touchcancel), `touch-action:none` (only on the asteroid, moonlets), the hub shell (`html, body` hidden, but views scroll inside their own boxes and scroll fine). None found.

## Status
See bottom of this file.
**Done:** CSS fix deployed. Tests r191, r284 pass; Android-emulated touch swipes scroll on all sections and Day End pages after the change.
**Not verified:** the problem itself was never reproduced (headless Chrome does not show it), so this is the most likely cause from the code and a known Android Chrome behaviour, not a confirmed one. Not tested on a real Android phone. If it still does not scroll: tell me which page, and 5 taps on the page title (phone) opens the error log to send me.
