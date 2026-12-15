# R273 - Phone: free drag, flick anywhere, slingshot, big hit, moonlet hits, bigger asteroid

Phone only (phone device and <= 820 px). Nothing changes on desktop. Nothing here is switched off by Reduce Motion (owner rule). Builds on R269-R272 (`hub/script-115-r269-asteroid.js`, `fDay/script-34-r258-orbit.js`). Only add and fix, except where the owner asked for the "fixed flick" to become free (see "Replaced").

## Owner request (15 Dec 2026)
The R272 flick is too fixed and needs precise flicks. She wants to drag the asteroid around the screen and flick it any direction; a hard flick makes it turn big and hit the moon; it must hit moonlets too; more interactions; the asteroid a little bigger and more asteroid-looking.

## Owner choices (all recorded)
Round 1 (18-32)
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
- 28 YES, WITH CONDITIONS - slingshot only when she holds still on the asteroid ("a hard hold") and then pulls back. After the hold the phone vibrates a little so she knows the slingshot is ready. The aim line must be on theme (palette). If she is normally dragging, the free flick stays and works in any direction (no mode switch).
- 29 YES - asteroid bigger: 28 px to about 44 px at rest, a little smaller on the back pass, grows in flight (21).
- 30 A (realistic asteroid, NOT a literal potato) - elongated, irregular outline with 2-3 deep dents and ridges, more craters of different sizes, the whole body tumbling (not just the texture), dark shade side, lit from the moon direction ("and moon light yes").
- 31 (chips from the asteroid) and 32 (colour variation): not chosen, NOT built.

Round 2 (33-47)
- 35 YES, haptic only (NO squash) - touching the flying asteroid stops it instantly with a small buzz.
- 36 YES - moon reacts: wobble and flare in palette colours, settles over about 2 s.
- 37 YES - crater scar on the moon after a big hit, fades after a few seconds.
- 38 YES - debris orbit: 3-5 small rock chips from the impact orbit the moon for about 8 s, then fall in or drift away.
- 39 YES - slow-motion beat: a hard hit freezes the motion for about 0.15 s, then releases the shockwave.
- 40 YES - moonlet pulse: a hit moonlet hums, glows brighter and sends a small ring through the other moonlets.
- 41 YES - gravity swing: a thrown moonlet bends around the moon like the asteroid.
- 42 YES - overload: several moonlets knocked loose in a row briefly orbit the other way before settling.
- 43 CHANGED BY OWNER - NO rings. While pulling the slingshot the asteroid gets brighter, then smokes, then catches fire at full power.
- 44 YES - cancel: pull back and return to the starting spot, release = no shot.
- 46 YES - all of this pauses when Day End is not in front (battery).
- Not chosen, NOT built: 33 (weight squash), 34 (throw preview trail), 45 (edge safe area), 47 (counter pop on hit). 

## Design
- One physics body per object (asteroid, each moonlet): mode `orbit` | `held` | `fly` | `return`. In `orbit` the old orbit code draws it. Free bodies keep the orbit angle running unseen so `return` blends back to where the orbit is now.
- Pointer on a body: down = grab (catch if flying: stop at once + haptic). Finger within 10 px for 450 ms = slingshot armed (small buzz). Moving before that = free drag (elastic follow, velocity from the last ~100 ms) and release = flick any direction. Tap (< 8 px, < 450 ms) = counts card as before. Armed then released without pulling = cancel.
- Slingshot: asteroid follows the finger back (max 150 px), on-theme dotted aim line (palette) from the asteroid through the start spot; power = pull / 150. Charge look: bright (< 35 %), smoke (35-75 %), fire (> 75 %). Release shoots opposite to the pull, speed 500-2800 px/s. Back to the start spot (< 14 px) = cancel.
- Flight: friction, gravity pull toward the moon (and small toward moonlets), soft bounce off the screen edges with spark, rest then return to the orbit after about 3 s. Size 1x to 2.5x and glow follow speed.
- Moon contact by speed: soft bounce, medium = small impact (spark, small ring, flare, scar), hard = fireball: 0.15 s freeze, shockwave ring, flare + wobble, scar, 3-5 orbiting chips, strong buzz, meteor crash of the frame engine when available; asteroid re-forms in its orbit after about 1.5 s.
- Moonlets: circle collisions with any free body (asteroid, thrown moonlet); knocked moonlet flies, bounces, returns after about 3 s; chain hits with other moonlets and the moon; hour label pop; humming glow + ring through the others; 3+ knocked in 2.5 s = overload (reverse spin). Thrown moonlets bend around the moon.
- Combo: bounce / moonlet hit / moon hit within 1.5 s of the previous = x2, x3 ... label by the asteroid, more sparks, brighter sound.
- Art (30 A): new canvas 88 x 80 (box 44 x 40): elongated irregular outline (16 points, 3 dents), 9 craters, ridges, whole body tumbling (rotation + axis flip), dark shade side and rim light from the moon direction. Goal cracks and heat kept.
- Pauses completely when Day End is hidden (existing `active()` plus no frames while `document.hidden`).
- New export in the frame engine: `__r258.goalHrKeys()` (hour label per goal hour, same order as `goalHrs()`).

## Replaced (owner asked for it)
R272 "flick spins the asteroid faster on its orbit" and "throw straight at the moon = meteor" are replaced by free flight and the tiered moon hit. Flicking a moonlet no longer spins it on its orbit; it flies. The header rim swipe still spins all moonlets. A long press on the asteroid without moving now arms the slingshot instead of opening the counts card (the card still opens on a normal tap). The r272 test was updated for this.

## Status
DONE and deployed (phone only), tested headless (Chromium, 390 px, mouse events with touch context; test `r273`, ALL OK; `r272` updated for the replaced flick, ALL OK; r270 r269 r268 r191 r192 r126 r258 r262 r266 r215 r251 r211 pass):
- 18 free drag + flick any direction (elastic follow, catch mid-flight with a buzz, no squash), 19 gravity pull toward the moon and moonlets (weak when slow, so a resting body does not fall in), 20 edge bounce + return to orbit after ~3 s, 21 size up to 2.5x and heat with speed, 22 moon hit in 3 tiers (soft < 400 px/s bounce, medium < 1000 small impact, hard fireball: 0.15 s freeze, rings, flare + wobble, scar, 3-5 orbiting chips, boom + thud, asteroid re-forms after ~1.7 s).
- 23-26, 40-42 moonlets: knocked out of orbit, chain hits, grab + throw, hour label ("9 am"), hum + ring through the others, overload (3 knocks in 2.5 s reverse the others for ~1.8 s).
- 27 combo (x2, x3 label, more sparks, louder clink), 28/43/44 slingshot (hold still 450 ms + small buzz, pull back up to 150 px, on-theme dotted aim line + cancel ring; charge = brighter, then smoke (> 35 %), then fire (> 75 %); back on the start spot = cancel), 29/30 asteroid 44 px, realistic elongated tumbling rock with dents, craters, ridges, lit from the moon, 46 pauses when Day End is not shown.
- Works with Reduce Motion (tested). Desktop untouched (tested).
Changes to existing behaviour (owner request): see "Replaced". Particle cap raised 160 to 240. Moon impact is own drawing (the frame engine's meteor is no longer used for the hit).
NOT tested: a real iPhone (real finger speed, pointer capture, vibration, sound after a gesture); gravity / friction / thresholds (400 / 1000 px/s) may need tuning from her feedback; other palettes, two-colour, custom colour and Dark mode looks; battery and lag with many effects at once; more than 6 moonlets (+n body); tiers of the goal show on the phone. The moon wobble uses the CSS `scale` property (iOS 14.5+).
Not built (not chosen): 31 chips from the asteroid, 32 colour variation, 33 squash, 34 throw preview, 45 safe-area edges, 47 counter pop.