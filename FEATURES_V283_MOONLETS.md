# R283 - Moonlet upgrades (phone only)

Owner picks (16 Dec 2026): 105, 106, 107, 108, 109, 110, 112, 113, 114, 115, 116, 119 = YES. 111 and 118 = NO. 104 and 117 were not answered: not built.

## What is built
- 105 Colour by performance: a moonlet looks as it does now. If its hour went well above the goal (2x or more) it turns gold.
- 106 Ticket hour: the moonlet slowly blinks purple from its normal colour (about 3.6 s per blink).
- 107 Already works: a new moonlet is dropped off by the rocket and drifts out to its orbit (R272). Nothing changed.
- 108 Each moonlet has its own craters and its own roll speed / direction. Moonlets are 25% bigger (12 px to 15 px).
- 109 A moonlet passing in front of the moon, close to its edge, lights that edge softly in its own colour.
- 110 From tier 3 up the moonlets leave a short fading trail while orbiting (same tier as the asteroid trail).
- 112 Hold/drag a moonlet out of orbit; on letting go it springs back (small overshoot) and rings like a bell (soft bell tone, ring pulse, haptic).
- 113 A hard knock chips the moonlet (rock bits, it shrinks) and it slowly re-forms over about 9 s.
- 114 Two moonlets that pass very close nudge each other and swap lanes (smoothly). 7 s cool-down per pair.
- 115 Three moonlets on one line from the moon's centre: small pulse + chord. Four or more: bigger pulse, fuller chord, wider halo. 9 s cool-down.
- 116 Perfect day (every hour of the shift at the goal): all moonlets turn gold and one slow gold ring travels around the moon, once per day.
- 119 Reports > Day End > "Moonlets": one line per day with the number of moonlets (hours at goal) and whether the day was perfect. Uses the goal you have set now for every past day.

## Status
- Done and tested (test `r283`, Chromium, phone width 390, mocked goal-hour data): gold (2x goal or perfect day), purple slow blink on ticket hours, 15 px size, own craters and roll, spring-back with bell ring, chip and re-form, lane swap, three-on-a-line chord + halo, perfect-day ring once per day, Reports > Day End > Moonlets, no page errors. Screenshot checked by eye: gold, red and purple moonlets.
- Regression: r282, r273, r272, r270, r269, r258, r165, r166 pass (r165/r166 now expect 15 report types).
- Not tested: on a real iPhone; the moon-edge light (109) and the trails (110) only checked for errors, not by eye; alignment is rare by itself in real use (tested by forcing the angles); perfect day is judged over the shift hours (start to end) with your current goal, so it can only happen once the last shift hour is done; Reports uses the goal set now for past days.
- Not built (no answer): 104 (hour number on a moonlet) and 117 (+n ring). Not built (No): 111, 118.
