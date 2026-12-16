# R284 - Swipe-back fix + Hours page scroll hardening (phone)

## Problem 1 (reproduced)
A quick swipe to the right that starts in the left 22 px of the screen in the hub header area (where the moon rim, moonlets and asteroid are flicked) counted as "swipe back" and jumped to the previous section (the Dashboard). The rule ran in Day End too.

## Fix 1
- Swipe-back is ignored in Day End.
- It is also ignored for any touch that starts on the asteroid layer, a moonlet, the asteroid or the header moon.
- All other sections keep swipe-back from the left edge.

## Problem 2 (NOT reproduced; Android only)
Reported: the Hours page cannot be scrolled on Android. In a phone-size Chromium with an Android identity and real touch swipes it scrolls. No touch handler blocks vertical scroll.

## Fix 2 (defensive, cause unconfirmed)
Hours page only (`html.r191d.r191-hrs`): `overflow-x: clip` instead of `hidden` on html and body (with `hidden` on both, body also becomes a scroll container, a known cause of dead touch scrolling on Android Chrome), `touch-action: pan-y` on the page and the chart, `overscroll-behavior-y: auto`.

## Change 3 (owner, 16 Dec 13:06)
Moonlets no longer have drawn craters: each wears a patch of the big moon's own texture (taken from the same surface the big moon is painted from, in the same palette colours, mirrored so it rolls without a seam). Rebuilt when the moon's colours change. Gold moonlets keep the moon's light/dark pattern in gold.

## Status
- Fix 1 done and tested (test `r284`): in Day End a left-edge flick in the header / on the moon rim no longer goes back; other sections still swipe back.
- Fix 2: the Hours scroll problem was NOT reproduced, so this is a defensive change only (cause unconfirmed, not tested on Android). In the test the page scrolls by touch before and after.
- Note found while testing: a quick swipe from the very left edge also opens the side menu (existing design, R167/script-24). That is not changed. If a flick near the edge opens the menu, the page behind it cannot be scrolled until the menu is closed.
- Change 3 done and tested (`r283`), checked by eye in a screenshot at 4x zoom; the texture is subtle at 15 px. Not tested on a real iPhone or Android.
- Regression: r282, r273, r191, r269, r270, r283 pass.
