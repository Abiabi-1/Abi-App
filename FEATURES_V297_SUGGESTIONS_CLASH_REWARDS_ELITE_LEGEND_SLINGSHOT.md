# R297 – SUGGESTIONS ONLY (nothing built): clash fix, moonlet rewards, Elite / Legend hours, tier / 50 / 100 upgrades, useful slingshot

Owner request (17 Dec 2026): moonlets and asteroid still clash by themselves (moonlets orbit faster than the asteroid); moonlets should feel like rewards; special upgrades for 20 entries per hour (2 tickets) and 30 per hour (3 tickets), much better than the normal ones; bigger upgrades at 50 and 100 entries (asteroid, moonlets, the way the box cracks and breaks through; now every break looks the same); upgrades for every tier; the slingshot / flick feels purposeless: make it fun and useful; include earlier suggestions. Pick by number.

Likely cause of the clash (not reproduced): the near-miss code in `moonlets()` (`hub/script-115-r269-asteroid.js`) fires a spark, a clink and a speed kick every time a faster moonlet passes within 38 px of the asteroid on the same front pass, so every overtaking looks like a crash.

## A. Stop the clashing (and make future interactions safe)
1. Own lanes: the asteroid orbits in its own lane (radius / tilt) that moonlets never use, so passing never overlaps.
2. Passing is quiet: replace the spark / clink / kick with a soft light and a faint whoosh. Real contact only when you throw something.
3. Formation: moonlets orbit as one group at one speed, with fixed gaps; only the asteroid orbits freely.
4. One rule table for who can knock whom, who can crash, how often (earlier suggestion).
5. Origin on every motion: you / system / body itself; only "you" can start a crash chain (earlier).
6. Chain budget: one throw = at most 3 knocks and 1 crash; extra knocks only play light and sound (earlier).
7. 2 s calm period after each crash (earlier).
8. "Chain x2, x3" counter for the allowed chain (earlier).
9. Safety stop: loose for more than 12 s = everything goes home (earlier).

## B. Moonlets as rewards
10. Each moonlet shows what you did: colour = the hour's top type, size = entries in that hour, hover / tap = that hour's card.
11. Tap a moonlet = jump to that hour's box (useful).
12. Birth ceremony: the goal bar streaks to the moon and a moonlet is born with a ring pulse; size of the show follows the count.
13. Day streak: consecutive goal days give moonlets a comet tail; 7 days = a week crown.
14. Moon shelf: past days' moonlets are kept in Reports (date, best hour, count).
15. Shield: 6 or more moonlets form a faint shield ring around the moon.
16. Wave: every new entry lights the moonlets in a wave along the orbit.
17. End-of-shift farewell: moonlets line up and flare once as a recap.

## C. Elite hour (20 entries or 2 tickets) and Legend hour (30 entries or 3 tickets)
18. Elite rocket: twin rockets in formation joined by a light ribbon, figure-eight flight, ring burst that spins the moon rings twice.
19. Elite moonlet: bigger, own ring and two tiny satellites, glow in the section colour, crackle on birth.
20. Elite asteroid: glowing core and a ring of orbiting debris for the rest of the day.
21. Elite moon: aurora ribbon across the moon face for 60 s; the hour bar turns into a light pillar.
22. Legend rocket: three-rocket squadron with comet tails, a supernova ring across the whole Day End box, stars regroup into a constellation for that hour.
23. Legend moonlet: a miniature moon with craters and a gold crown, permanent gold trail all day, own lane.
24. Legend asteroid: crystal / gold asteroid with orbiting shards; its crash leaves light veins on the moon for the day.
25. Legend moon: corona / eclipse light when the Legend moonlet crosses in front; "Legend" badge on the counter.
26. Sounds, realistic only (no bell): deep rumble, rising wind, crackle, distant thunder-like boom.
27. Tickets version: same visuals in the ticket purple.

## D. Upgrades for every tier (T1-T8)
28. A different crack when the asteroid opens the box, per tier: T1 one line, T2 three radiating cracks, T3 branching lightning, T4 spider web with glass shards, T5 frost crystals, T6 glowing veins in the second colour, T7 gold seams, T8 the box tiles shatter and reassemble.
29. A different asteroid silhouette per tier (lumpy rock, molten, ice, crystal, ...) on top of today's glow upgrades.
30. A different moonlet look per tier (shape, trail, ring).
31. Rocket extras not built yet: T2 white core and flicker, T3 side jets and escort trails, T4 pulsing arches, T6 mirrored ghost rockets, T7 crown shards drawn on the rocket.
32. A drawn T8 ghost twin for the crash (today it is a ring, flare and sound only).

## E. 50 and 100 entries per day
33. 50 "Hatch": the top of the box swings open like a hatch with a light beam; the asteroid passes through in a blast ring and reappears from the bottom edge (so it never leaves the screen); the hatch closes with a latch thud.
34. 50: asteroid gets a plasma shell and double tail; moonlets escort it in a V for one lap.
35. 50: the crack stays as a thin glowing seam for the day.
36. 100 "Portal": the Day End box splits along a crack showing a starfield behind; the asteroid becomes a comet-sun with a corona; every moonlet turns gold with a trail; the box mends with gold seams that stay for the day.
37. 100: moonlet fireworks (they burst into sparks and re-form).
38. Above 100, every 10: one more gold seam in the box.
39. Break-through only from 50 entries: before that the ceiling only bounces, so breaking through is a reward.

## F. Slingshot / flick: fun and useful
40. Pointer: throw the asteroid at an hour bar or moonlet = opens that hour; at the Quick Add tab = opens it.
41. Direction picks the type: pull towards one of four directions = Quick Add opens on tasks / calls / WhatsApp / tickets.
42. Ammo from work: each entry charges a shot; reaching the goal gives a super-shot; throws feel earned.
43. Bullseye: hitting the moon centre = "Perfect" with a daily best; bank shots off the edges count more.
44. Daily mini challenges (3 perfect hits, hit all moonlets in one throw); the reward is a day-long glow colour or trail.
45. Stardust: crashes drop dust counted per day (shown in Reports); it unlocks cosmetic trails and skins.
46. Focus throw: throw the asteroid into a corner = a 25-minute focus timer, the asteroid parks as a timer ring and comes back when done.

## G. Rocket and app
47. Thin rim light on the rocket hull. 48. Brighter rocket at high tiers only.
49. Install as a desktop app window (PWA) with a Settings button. 50. Performance setting (fewer stars, lower frame rate, pause when hidden). 51. Offline pill. 52. Keyboard shortcuts (Space = all home, T = throw at the moon). 53. Scroll wind (gentle drift while scrolling). 54. Soft edge glow where the ceiling / floor pushes the asteroid. 55. Moonlet trails fade by tier. 56. Crash count and best chain in Reports.

## Status
Suggestions only. Nothing built. Not asked yet: Elite / Legend thresholds when the goal is not 20 or 30 (suggest fixed 20 / 30 entries and 2 / 3 tickets, independent of the goal setting).
