# R260 - Goal rocket: extra upgrades per goal hour (T1-T8)

Owner picks (14 Dec 2026): all 12 suggestions. Escorts come from the bars of the earlier hours that reached the goal. The colour wash needs a one-colour version.
Builds on R259 (trail, shockwave, bar glow, sound, tiers). Same engine file: `fDay/script-34-r258-orbit.js` (+ `style-22-r258-orbit.css`). Only additions; the R258/R259 behaviour stays.

## Tier = goal hours reached today (`gh`), capped at 8
`T = min(8, gh)`. Per tier everything below is cumulative.

| Tier | What it adds (new in R260 marked **bold**) |
|---|---|
| T1 | trail, shockwave (goal hit + every 5th entry after), 3 laps, 2 shooting stars, **1 moon ring**, **tier bell (first time that day)**, **2-note chime** |
| T2 | 2nd shockwave ring, brighter trail, 3 shooting stars, **longer flame**, **2 moon rings**, **3-note chime** |
| T3 | twin trail, stronger star wave, 4 shooting stars, **two small booster pods on the rocket**, **1 escort rocket**, **counter burst**, **4-note chime** |
| T4 | 3rd ring, moon flash, 4 laps, 5 shooting stars, **halo ring around the rocket**, **figure-eight orbit**, **constellation star in the sky**, **moon colour wash**, **2 escorts**, **5-note chime** |
| T5 | halo on the moon, spark burst, 6 shooting stars, **rocket 18 % bigger**, **tilted-plane double-loop orbit**, **constellation = rocket outline**, **comet crossing the sky**, **3 escorts**, **6-note chime** |
| T6 | **4th shockwave ring**, **4 escorts**, 7-note chime |
| T7 | **5 laps on the goal hit**, **5 escorts**, 8-note chime |
| T8 | **6 escorts = a full ring of 7 rockets**, rocket 25 % bigger |

## The 12 items
1. **Rocket upgrades**: flame length (T2+), two booster pods (T3+), halo ring (T4+), bigger body (T5+).
2. **Escorts**: at T3+ the bars of the earlier goal hours turn into small rockets too (about half size), fly their own orbit (other radii) next to the main rocket, then fly back to their own bar, which pulses on arrival. Count = T-2 (max 6), never more than the earlier goal hours there are. Their bars are hidden while they are away.
3. **Moon rings**: one thin ring around the Day End moon per goal hour today (max 10), kept for the rest of the day. A new ring appears at the landing of the goal hit. Drawn on a small canvas inside the moon box (back half hidden by the moon). Follows the palette, first -> second colour on gradients. Shows the shown day's data (date arrows change it).
4. **Orbit shapes**: figure-eight at T4, tilted double loop at T5+ (the orbit plane swings and returns). Used on the goal hit and every shockwave entry; plain entries keep the ellipse.
5. **Constellation**: at landing (shockwave entries) stars gather and join with lines into a star (T4) or a rocket outline (T5+), then fade (about 2 s).
6. **Comet**: at T5+ one big comet crosses the page once at landing.
7. **Moon colour wash**: at T4+ the moon is washed for about 1.4 s. Two-colour palettes: the second colour. One-colour palettes: a white-hot tint of the palette colour (no second colour exists, so it brightens instead of changing hue).
8. **Counter burst** (T3+): the moon's entry counter pops (scale + glow) and throws sparks. No digit roll-up (not built, see Status).
9. **T6-T8** as in the table.
10. **Day-end finale**: at T5+, the first goal-kind entry of the day that is added in the last hour of the shift (or after the shift end) plays an extended show (+2 laps, extra shockwave ring, comet, star + rocket constellation, big bloom, 8 shooting stars). Once per day (`hub_r260_fin`, local).
11. **Rising chords**: landing chime on shockwave entries has 1+T notes (max 8) as a quick rising run on a pentatonic scale. Other entries keep a 2-note chime.
12. **Tier bell**: a bell sound the first time each tier is reached that day (`hub_r260_bell`, local). Sound uses the existing rocket sound switch.

Phone shell, moon out of view, more than 3 main rockets: old flight (unchanged).

## Status
Done and tested (headless Chrome, made-up data):
- All 12 items built. Tier table as written above is what the code does (T capped at 8).
- Tests: `r260` FAILS 0 (tier cap, T3/T4/T5/T8 orbit shape + laps + escort counts, 7 rockets at T8, moon rings drawn before and after landing, shockwave/constellation/comet/wash/bell flags at the T5 landing, no second bell, entry after the goal stays plain, finale +2 laps once per day, gradient palette). `r259` (tier cap check updated from 5 to 8), `r258`, `r126`, `r171`, `r215`, `r251` still pass.
- Looked at frames (red palette): escorts flying home to their bars with the bar pulse, moon rings, figure/double-loop trails, halo + boosters on the rocket, shockwave with star dots, counter burst sparks, rocket-outline constellation forming.
- Lag at 4x CPU slowdown: tier 8 (7 rockets) own canvas frame ~31 ms average (~8 ms real); tier 1 was ~23 ms.
Not done / not verified:
- Comet and the colour wash were checked through the test log only, not seen in a frame. The single-colour (white-hot) wash and the two-colour wash were not compared by eye.
- Counter burst = pop + sparks only; the digit roll-up was NOT built (it could show a wrong number if two entries land close together).
- Orbit shapes (figure-eight, double loop) apply to goal hits and shockwave entries only; plain entries keep the ellipse.
- Finale = first goal entry in the last hour of the shift (or after it) at T5+, once per day. It cannot know that an entry is "the last of the day".
- Sound only checked to run without errors and to follow the sound switch; not heard by a person. Not tested on a real iPhone (phone shell keeps the old flight), real-time motion only seen as stills.
- Moon rings show the data of the day on screen (date arrows change them).
