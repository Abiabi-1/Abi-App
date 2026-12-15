# R273 - Phone: free drag, flick anywhere, slingshot, big hit, bigger asteroid (PLAN)

Phone only (<= 820 px phone device). Nothing changes on desktop. Works with Reduce Motion (owner rule: nothing here may be switched off by it). Builds on R269-R272 (`hub/script-115-r269-asteroid.js`, `fDay/script-34-r258-orbit.js`). Only add and fix.

## Owner request (15 Dec 2026)
The R272 flick is too fixed and needs precise flicks. She wants to drag the asteroid around the screen and flick it any direction; a hard flick makes it turn big and hit the moon; it must hit moonlets too; more interactions; the asteroid a little bigger and more asteroid-looking.

## Owner choices (all recorded)
- 18 YES - pick up anywhere: asteroid leaves its orbit, follows the finger with a slight elastic lag, flies on release in the direction and speed of the last moments of movement. No aiming zone.
- 19 YES - gravity assist: moon and moonlets pull the flying asteroid a little so rough flicks bend toward them (trail visibly curves).
- 20 YES - roams the whole screen: soft bounce off the screen edges with a spark, friction, drifts back to its orbit after about 3 s; can be grabbed again mid-flight and re-thrown.
- 21 YES - bigger with speed: swells up to about 2.5x and glows hotter with a longer tail. Soft = bounce, medium = small impact on the moon, hard = fireball.
- 22 YES - big moon hit: shockwave ring across the moon, flash, debris, stronger buzz; strength depends on size (builds on the meteor crash).
- 23 YES - knock moonlets out of orbit: flash, they fly, bounce, return to orbit after about 3 s.
- 24 YES - billiards chain: a knocked moonlet can hit other moonlets or the moon.
- 25 YES - moonlets can be grabbed and thrown at the asteroid or the moon (smaller impacts), then return to orbit.
- 26 SURE - a hit moonlet briefly shows its hour label.
- 27 YES - combo: several bounces/hits in one throw show x2, x3 and add sparks and a stronger sound.
- 28 YES, WITH CONDITIONS - slingshot only when she holds still on the asteroid ("a hard hold") and then pulls back. After the hold the phone vibrates a little so she knows the slingshot is ready. The aim line must be on theme (palette). If she is normally dragging, the free flick stays and works in any direction (no mode switch needed).
- 29 YES - asteroid bigger: 28 px to about 44 px at rest, a little smaller on the back pass, grows in flight (21).
- 30 A (realistic, NOT a literal potato) - elongated, irregular outline with 2-3 deep dents and ridges, more craters of different sizes, the whole body tumbling (not just the texture), dark shade side, lit from the moon direction ("and moon light yes").
- 31 (option B chips) and 32 (colour variation): not chosen, not to be built unless she says yes.

## Design (to implement after her go-ahead)
- Pointer capture on the asteroid; position follows the finger with a spring (lag). Velocity from the last ~80 ms of samples. Hold = finger inside 10 px for about 450 ms, then a short vibration and the slingshot arms; pulling back draws an on-theme aim line (palette colours, dotted, length = power); release fires opposite to the pull. Moving before the hold time = normal drag/flick.
- Flight: friction, soft edge bounce with spark, gentle pull toward the moon and moonlets (cap so it never orbits forever), return to orbit after about 3 s of rest, grab again any time.
- Size and heat scale with speed; tiers soft / medium / hard decide the moon impact (reuse `__r258.meteor`, extra shockwave, debris).
- Collisions: circle tests against moonlets (their orbit position) every frame; hit moonlet gets velocity, bounces, springs back; chain tests moonlet-moonlet and moonlet-moon; hour label pop on hit; combo counter reset 1.5 s after the last hit.
- Moonlets draggable with the same drag logic (smaller mass).
- Asteroid art: new outline with elongation + dents, more craters, 2D tumbling rotation of the whole body, shade side from the moon direction.
- Test `r273` (headless 390 px, touch): drag follows, flick any direction, bounce, return, hard flick hits the moon, moonlet knocked and returns, hold + vibrate + slingshot fires, desktop untouched, Reduce Motion works, no page errors.

## Status
PLAN ONLY. Nothing implemented yet. Waiting for the owner's go-ahead on the extra suggestions (see chat) and then implementation. Not tested on a real iPhone (real touch feel, vibration, gravity and friction tuning will need her feedback).
