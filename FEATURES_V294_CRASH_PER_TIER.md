# R294 - Crash per tier + crash sounds instead of bell-like sounds

Owner approved picks 1-9 (17 Dec 2026) and asked to change the bell sounds to crash sounds.

## Crash into the moon, per tier (phone + computer, `moonHit` in `hub/script-115-r269-asteroid.js`)
1. Fireball and rings grow with the tier (T0 normal, T8 about 2.5x).
2. T1-2: ember shower falls from the impact.
3. T3: hot crater with cracks spreading over the moon face (scar lasts 30 s, from R293).
4. T4: the companion rock hits a beat later (second, smaller impact).
5. T5: second-colour shockwave ring + the moon pulses.
6. T6: the moon shakes and all moonlets are knocked outward harder.
7. T7: crown shards burst out and fall back into orbit (more debris chips).
8. T8: gold explosion, gold flash on the moon, ghost twin hits again 0.5 s later.
9. Impact sound builds with tier: rumble tail, debris rain, glass-like crack (T3+), sub boom (T6+), second thump (T8).

## Sounds (`fDay/script-34-r258-orbit.js`)
Tone sounds that read as bells are replaced by crash sounds, realistic noise + thumps only, no tones: twinkle (rings formed, level-up, star sweep) = falling debris, chord (moonlet alignment, perfect day, T8 landing) = low rolling crash, milestone shimmer = debris rain. New kind `crash` (tier).

## Status
**Deployed to main** (tap "Update now"). Tested in headless Chromium, fake cloud only; test `r293` has 5 new crash checks (sound at every tier, fireball growth, cracks from T3, second-colour and gold halos). Not tested on a real iPhone or PC; sounds were never heard, only checked by name and count.
- Done: picks 1-9 and the sound change. Fireball and ring size grow with the tier; T1-2 ember shower; T3 cracked hot crater; T4 second smaller impact 0.34 s later; T5 second-colour shock halo + moon pulse; T6 moon shake + stronger moonlet knock-out; T7 more debris chips and crown burst; T8 gold halo and flare, second hit 0.5 s later. Sound `crash` builds with tier (rumble tail, debris rain, crack from T3, sub boom from T6, second thump at T8).
- Bell-like tone sounds replaced by noise-based crash sounds: twinkle (rings formed, level-up, star sweep), chord (alignment, perfect day, T8), milestone shimmer. The remaining tones are low thumps and the hum.
- Not done: the T8 "ghost twin" hit is a second ring/flare/sound at the same spot, not a drawn twin body.
- `r273` "overload" check is timing-flaky (failed once, passed twice).
