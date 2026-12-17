# R295 – endless T8 animation, chain crashes, invisible rocket, scroll particles (fixes + suggestions)

## What the owner reported
1. The animation repeats non-stop without a new entry, worst at tier 8.
2. At higher tiers the moonlets and the asteroid crash into each other and into the moon by themselves, and it never stops.
3. When scrolling, particles appear instead of the asteroid.
4. The rocket is invisible.

## Causes found
1. **T8 loop:** at touch-down a T8 rocket starts a second "twin" flight. That second flight was an ordinary goal flight again, so when it landed it started another twin (the 9-second guard is shorter than a T8 flight, about 12 s). The milestone rockets (50 / 100 / every 10) had the same problem. Result: a rocket flies for ever.
2. **Chain crashes:** a hard crash pushes every moonlet outward (`shock`). Those moonlets fly, hit the asteroid, the asteroid is knocked into the moon, another hard crash, another shock, and so on. The T6 star sweep also launched moonlets.
3. **Scroll particles:** a thrown asteroid that hits the top edge of the Day End area breaks through and rides with the page. Above the area it is clipped away, so only the break-through debris is visible. Repeated touches made a new debris cloud every time.
4. **Invisible rocket:** not reproduced as a missing sprite (screenshots at T0, T3, T8 show it). The hull is drawn dark on purpose and on the black sky it almost disappears, so I treat this as "too dark to see".

## Fixes in this round (done)
1. `go({twin:true})` marks the second flight and the milestone rockets; a twin flight never starts another twin.
2. Chain depth `cd` on every body: user throws = 0, a body knocked by another = depth + 1, a body pushed by a crash / shock / star sweep = passive (9). Passive bodies pass through everything (no knocks, no crash, only a soft bounce on the moon). A knocked asteroid can crash into the moon at most once per 3.5 s; a body you throw yourself always can.
3. Break-through debris: no new debris cloud within 1.8 s of the last one.
4. Rocket: a soft glow in the palette colour behind the hull so the dark hull always reads. Hull, fins, flame and sizes unchanged.

## Not fixed yet – suggestions (pick by number)
**Scroll**
1. After the asteroid breaks through the top, keep it visible: it rides along the top edge of the Day End area (sticks there) until you scroll back to the box, then it flies home. Recommended.
2. After the break-through, send it home automatically after 2.5 s if the box is out of view (it flies a short loop to the moon, then orbits again).
3. No break-through while scrolling at all: the asteroid just bounces on the edge, no debris. Break-through only when you throw it at the edge.
4. A small arrow marker at the top of the area that shows "asteroid above" and sends it home on tap.

**Interactions between moonlets and asteroid (so more can be added later)**
5. One small rule table (who can knock whom, who can crash, how many times per second) in one place, so new effects only add a row. Today the rules are spread over `collide`, `moonHit`, `hitMl`, `shock`.
6. "Origin" on every motion: you (thrown / flicked), the system (shock, star sweep, milestone), or the body itself (return, orbit). Only "you" can start a crash chain; system motion is decoration.
7. Chain budget: one user throw may cause at most 3 knocks and 1 crash; the extra knocks only play the sound and light, without moving anything.
8. A calm period of 2 s after any crash where nothing new can be knocked, so the show can finish.
9. A short "Chain!" counter (x2, x3 …) for the allowed chain, so higher tiers feel rewarding without running away.
10. A safety stop: if any body has been loose (not in orbit) for more than 12 s, everything goes home at once with the existing return flight.

**Rocket**
11. A thin rim light on the hull edge (instead of only the glow).
12. Rocket brighter at high tiers only.

## Status
- Done: fixes 1–4 above, test `r295`.
- Not done: suggestions 1–12 (waiting for the owner's picks).
- Not tested on a real iPhone or PC mouse. The invisible rocket was not reproduced; the halo is the fix for "too dark". If it is truly missing for you, tell me when it happens (Quick Add, goal hour, tier, phone or computer).
- Test results are in the reply of this round.
