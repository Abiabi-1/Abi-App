# R440: The World Within, stages, own day tiers, aurora tail, faster new look

First look in the item-by-item round. Only this look changes, except item 16 (loading), which helps every 3D look.

## Stages (permanent shape)
1. **First Coast:** young ocean world with a few islands, clear shallows, waves and foam on the beaches.
2. **Storm Belt:** a storm with height, shadow and a dark eye; rain at its edge; lightning inside the clouds.
3. **Drifting Continents:** wide land, mountains that stand out on the edge, snow, rivers, a smoking volcano, lava along the plate seams.
4. **Long Night:** more night side, cities joined by roads, standing aurora curtains round both poles, a moon that throws a real shadow.
5. **Genesis:** the crust opens into nine floating plates round a small glowing world. Ring of fine ice and rock, second moon. A hard hit closes the plates; they open again. About once a minute they open wider.

## Day tiers (goal hours today), instead of the shared ring, small copy, crown and gold glow
6. T0 Asleep: dim, calm, slow clouds.
7. T1 First light: a warm sunrise line crosses the planet.
8. T2 Wind: clouds stream; thin cloud streaks trail behind it in flight.
9. T3 High tide: bigger (as before, 15 %), waves roll round it.
10. T4 Migration: three flocks of light circle it.
11. T5 Heartbeat: light pulses under sea and land.
12. T6 Great wave: every hit, and every 10 s by itself, sends a wave round the globe.
13. T7 Seven stars: seven stars join into one figure; a hit scatters them and they return.
14. T8 Living world: sea, forests and clouds glow, with the aurora tail.
15. Tiers adapt to the stage: T4 is shoals under water on stages 1-2 and birds from stage 3; T1 puts city lights out where the sun rises; on stage 5 the plates move with the tide (T3) and the wave (T6), the heartbeat comes from the inner world (T5), and the inner world shines like a small sun (T8).

## Loading
16. Cause found in the code: the 3D look was only prepared when it was first drawn, two at a time, and the OLD painting was shown until it was ready. Now everything that is worn is prepared as soon as the app opens; until then the finished picture of the NEW look shows, and it melts into the living look.

## Aurora tail (T8)
Not ribbons: hundreds of fine rays that stand up from a folded lower edge, bright green below, blue, then violet fading upwards. Two curtains, one behind the other, flicker and wander on their own, stay where the planet flew (at least 1.5 seconds; longer in the slow orbit, so the tail keeps its length), widen and fade, with a few small stars inside. The white fire tail is almost off at T8 on this look while it circles, and weaker in a throw.

## Status
- Built and published: items 1 to 16 and the aurora tail. Files: `source/src/hub/script-273-r440-gl-world.js` (planet, tiers, tail), hooks in `script-115`, `146`, `153`, `177`, `255`, `263`, `271`, texts in `script-272`, shop picture `source/cloud/art/sr_world.webp`.
- Also changed on this look only: the shared flames round the rock, the gold glow at T8 and the white streak are gone or weak, because they covered the planet. The power of the hour is a soft blue glow instead.
- Names, ownership, points, tier rules and stage unlocks (200 / 400 / 600 / 800) are unchanged.
- (Changed in R441) Phones without 3D show the finished picture with this look's own tiers in a lighter form.
- The tier-up card and the Tiers tab still use the general tier names ("T8 Gold").
- Tested (test `r440`, simulated phone): 3D compiles, no old painting while loading, no shared parts on this look, other looks keep theirs, tail follows the path, own texts in the shop. Still pictures of all stages and several tiers looked at, also in the real app at T8. Older related tests: remaining failures also happen on the previous version or come and go.
- Drawing cost in the simulation: about half of Heart of the Void.
- Not tested: a real iPhone or PC, the movement watched live, battery, how long loading takes on a real phone.
