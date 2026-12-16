# R282 - asteroid tiers T0-T8 (phone only)

Owner picks 88-102 (16 Dec 2026), 103 = NO (it keeps its tier until the day actually ends). Phone only; nothing here is switched off by Reduce Motion.

Tier = the number of hours today that reached the goal (`__r258.ghCount()`, same tier as the rockets, 0..8). It follows today's data, so it stays until the day ends and starts again at T0 the next day.

## Look per tier (cumulative)
- T0 (88): grey, dull rock (no glow, no tail on its orbit), slow tumble.
- T1 (89): embers glow in the craters, short warm tail.
- T2 (90): lava lines in the cracks, a thin dust ring circles it.
- T3 (91): 15 % bigger, steady fire tail, a short glowing trail along its orbit.
- T4 (92): a small companion rock orbits the asteroid.
- T5 (93): two-tone flame (first + second colour), a low hum with a soft haptic pulse every ~6 s.
- T6 (94): a shock ring pulses out every ~10 s and the moonlets lean slightly toward it.
- T7 (95): a crown of 7 bright fragments orbits it; a hit scatters them and they re-form.
- T8 (96): white-hot and gold, 25 % bigger, long comet tail; a hard hit on the moon also flashes the whole screen and the combo counts double.

## Play effects
- 97: the soft/medium/hard hit thresholds fall with the tier (hard 800 px/s at T0 -> 500 at T8, medium 400 -> 300).
- 98: from T1 every moon hit adds a deeper, fuller layer of sound (`hit` in the orbit engine). No bell.
- 99: from T5 three moonlet knocks within 3 s draw the constellation; at T8 five knocks within 4 s send up a small rocket from the moon.
- 100: the flick / flight trail gets longer with the tier (1,100 ms + 150 ms per tier, more points).

## Moments and info
- 101: on reaching a new tier: flare, two rings, a "Tier N" label, a haptic pattern and a twinkle (not when the app just opened).
- 102: a small "T3" badge on the asteroid; the details card shows the tier and what the next tier gives.

## Status
- Done and tested (test `r282`, Chromium, phone width 390): tier follows hours at goal today (0-8); T0 grey dull rock with slow tumble, T1 embers, T2 lava lines + dust ring, T3 15% bigger + steady tail + orbit trail, T4 companion rock, T5 two-tone flame + hum + haptic, T6 shock ring + moonlets lean, T7 crown fragments that re-form, T8 gold, long comet tail, flash on hard hit, bigger combo; hit thresholds fall with tier; deeper hit sounds per tier (no bell); longer trails per tier; level-up flash + "Tier N" label; tier badge; card shows the tier and what the next tier gives; tier is kept until the day ends (no cool-down).
- Regression: r273, r272, r270, r269 (test adjusted for the badge text), r268, r258, r191, r126, r211 pass.
- Not tested: on a real iPhone; the chain -> constellation (T5+) and the T8 chain -> small rocket from the moon (coordinates of the rocket start are a best guess); the hard-hit full-screen flash and shock ring only checked for errors, not by eye; all palettes / gradient colours not checked by eye (only the red palette).
