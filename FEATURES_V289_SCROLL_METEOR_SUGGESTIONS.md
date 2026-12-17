# R289 - Scroll glitch with the meteor (computer): cause + suggestions

Status: SUGGESTIONS ONLY. Nothing is built yet. Pick numbers and I build them.

## What you saw
Scrolling down in Day End: a fan of thin pink flame rays shoots out of one point near the top of the page and cuts across the boxes (your photo: rays from the top of "Note" down over "1pm - 2pm").

## Cause (reproduced headless, 1366 x 800, fake cloud)
1. The top edge of the Day End area (`dkView` in `hub/script-115-r269-asteroid.js`) is a hard wall.
2. When the page scrolls down, the box and the meteor move up and hit that wall.
3. The wall adds the scroll speed to the meteor (`b.vy += k * 0.9`). Measured: the speed jumps from 0 to about 700, then 1,700, then 2,300 px/s, and the meteor is flung across the whole screen (y 120 -> 764).
4. `drawTail` makes the flame length and the number of flame tongues from that speed, pointing opposite to it. A 2,000 px/s speed = the long fan of rays in your photo.
5. An asteroid that is just orbiting is also knocked out of its orbit by the same wall (speed -950 after the first 120 px of scroll).
Not tested on a real PC mouse / wheel: the numbers come from scripted scrolling.

## Fix options for the glitch
1. **Break through (your idea, recommended).** Scrolling never bounces the meteor. It breaks through the top / bottom edge (short crack flash + rock crack sound at the edge, same as the box edge) and goes with the page, out of view. Scrolling back up shows it where it was. The wall stays only for a meteor you throw yourself.
2. **No scroll kick.** Remove the `k * 0.9` speed push from the top / bottom wall. Smallest change, removes the fling but not the bounce.
3. **Tail uses speed relative to the page.** Take the page scroll speed out of the speed that sets the tail, and cap the tail and tongues while the page is scrolling. Stops the rays even if something else adds speed.
4. **Orbit is never pushed by the scroll edge.** An orbiting asteroid sleeps / fades with its box when the box leaves the area, instead of being knocked out of orbit.
5. **Big scroll jumps.** A jump of more than one screen in one tick (Page Down, Space, End key, scroll bar drag) moves the bodies with the page without any wall contact or kick.
6. **Off-screen meteor comes home.** If a meteor stays out of view for 7 s (same rule as the box), it flies home when the box is back in view; it does not wait for you to scroll to it.

Recommended: 1 + 3 + 4 + 5 + 6 (1 does the job, 3-6 make sure no other path brings the glitch back).

## More improvements (other areas, all computer only unless you say so)
7. **Edge arrow.** While the meteor is out of view, a small glowing arrow sits on the edge of the area where it is; click = send it home.
8. **Scroll lag.** The meteor trails the page a little while you scroll (soft inertia), then settles. Looks like depth.
9. **Fast scroll = lighter drawing.** While the wheel is scrolling fast the layer draws at a lower frame rate and skips tail glow, then resumes. Less lag on big days.
10. **Smoother tail.** The number of flame tongues grows with speed and fades in / out, so a fast throw never starts with a full fan.
11. **Settings > Rocket.** New switches: "Break through on scroll" (default on) and a Meteor size slider (the current 0.62 is the default).
12. **Keyboard / touchpad scroll check.** Same behaviour with the wheel, touchpad, arrow keys, Page Down and scroll-bar drag, with tests for each.
13. **Sound.** Soft whoosh when the meteor passes the edge and when it comes back in (same WebAudio helpers, no bell).

## Not done / not verified
- Nothing above is built, tested on a real PC or deployed. Only the cause was reproduced (headless).
- Phone is not affected (the desktop layer is behind `DKS.on`).
