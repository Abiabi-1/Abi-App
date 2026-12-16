# R279 - phone: loading moon grows into the Day End moon, rocket takes off and laps it

Owner request (16 Dec 2026). Phone only. Desktop keeps the current hand-over.

## Problem
The loading moon (~170 px) shrinks into the header, but the Day End moon on the phone is a big disc (about 500 px across) whose centre is above the screen, so only its lower part shows. The two never matched.

## Owner decisions
1. Rocket: lands first as today. When the moon starts to grow the rocket takes off, flies a lap around the Day End moon, and leaves beyond the screen.
2. Duration: slower than 1.5 s but not too slow (about 2.1 s for the move).
3. Phone only.
4. Loading moon starts bigger (about 225 px on a 390 px phone instead of 172).
5. Soft glow pulse when the moon locks into place.

## Design
- Target = the real Day End moon: `hubR191.geo()` (radius R, centre above the screen, lower rim at safe area + 144 px). Read after the app is ready, so it fits every phone.
- The moon clone is drawn at its final size (2R) and starts scaled down to the loading size, so it is sharp when it arrives. Its centre travels up and off the top; the bottom half ends exactly on the Day End moon's rim. The colour-gradient layer follows it.
- Rocket: takes off straight up, swings round the top left, comes back under the rim (hugging the Day End moon's lower edge), crosses in front and exits to the right beyond the screen, with its flame and spark trail.
- Stars drift down a little while the moon rises.
- The real header moon and the asteroid / moonlets stay hidden until the end, then fade in under the clone (about 0.35 s crossfade) with a glow flash and a soft ring along the rim, plus one haptic tick.
- Reduce Motion: no growth and no flight, just a short crossfade. Tapping to skip works as before. A quick second load (within 2 minutes) runs about 25 % faster.
- If the Day End header is not on screen (another section opens first) or this is not a phone, the old hand-over runs.

## Status
Done and tested (headless Chromium, 390 x 844, touch): `tools/r256_loader.js` (`phGeo`, `phHandoff`), `tools/r256_loader.css`, test `r279` (all pass). On a phone the loading moon starts at about 226 px, grows to exactly the Day End moon size (clone width = 2R) and its lower edge lands on the real moon rim (within 8 px); the real moon, clock and asteroid layer fade in under it, with a glow flash, a ring and a haptic tick. The rocket takes off when the growth starts, goes round the top left, under the rim, and leaves on the right. Cleanup removes everything afterwards. Desktop loading size unchanged. `r256`, `r191`, `r152`, `r211` pass; `r151` is the superseded test and fails as before.
Not done / not tested: real iPhone (haptics, frame rate, the exact look of the lap), other palettes and the two-colour gradient on a phone (code follows the old path, not checked by eye), Reduce Motion by eye (code path only), quick-reload timing.
