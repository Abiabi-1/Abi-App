# R278 - phone: press and hold arms the slingshot; Day End no longer swipes to Dashboard

## Owner request (16 Dec 2026)
1. Double tap is hard to do: press and hold (hard) on the asteroid should turn on the slingshot.
2. In Day End, swiping took the app to the Dashboard. It must only change section from the side menu.

## Change (phone only)
- `hub/script-115-r269-asteroid.js`: holding the asteroid for 320 ms (finger drift up to 30 px) arms the slingshot, also on a moving asteroid. On phones that report touch pressure, a hard press (>= 0.85) arms at once. Double tap still works. Same haptic, clink and ring.
- `hub/script-99-r128-phone.js`: the swipe-to-next-section gesture does nothing while in Day End (likely cause: swipes that start on the hub header / asteroid layer, outside the Day End frame, counted as a section swipe). Other sections keep their swipe; edge swipe back unchanged.

## Status
- Done and tested: `r273` (hold arms; swipes left / right from header and body height leave Day End on 'day', and the same check fails on the previous build); `r272`, `r191`, `r269`, `r211` pass (`r272` flick-right is timing-flaky: failed once, passed on re-run). `r132` crashes in this container on the previous build too (not caused by this).
- Not tested: real iPhone. iPhone Safari usually reports no real touch pressure, so there the 320 ms hold is what arms it; 320 ms / 30 px may need tuning. A press-and-hold released without pulling cancels (no card opens); tap still opens the card.
- Not found / not verified: whether swipes INSIDE the Day End frame (the pager) also reached the Dashboard on a real phone; the fix covers the hub-level gesture only.
