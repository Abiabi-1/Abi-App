# R259 - Goal rocket: light trail, shockwave, bar glow, sound, tiers

Owner request (14 Dec 2026): make the hourly-goal animation (R258) stand out from the normal Add rocket.
Agreed: light trail, shockwave, bar glow hand-off, sound, tiers. NOT wanted: "mission complete" label.
Extra rule from the owner: every 5th entry after the goal also gets the shockwave. If goal hours keep coming, more upgrades per extra hour.

## What gets built (all in `fDay/script-34-r258-orbit.js`, `fDay/style-22-r258-orbit.css`)
- **Light trail**: the orbit leaves a glowing ring around the moon (behind the moon it is hidden by the disc). Fresh part is bright, the ring stays while the rocket flies and fades about 2.3 s after landing. Two-colour palettes: ring runs first colour -> second colour left to right.
- **Shockwave**: on touch-down a ring of light spreads from the moon across the page; stars it passes brighten (dots drawn over the real stars, positions read once per wave).
- **Bar glow hand-off**: while the rocket is away the bar's slot keeps a soft pulsing glow; at touch-down the bar comes back with one bright pulse.
- **Sound** (same switch as the rocket sound, `hub_r126_cfg.sound`): soft rising tone at lift-off, soft chime at landing (louder on shockwave entries).
- **Entry tiers inside one hour**: the entry that reaches the goal = full show (3 laps, trail, shockwave). Every later entry in that hour = 2 laps with trail, no shockwave, except every 5th entry after the goal (goal+5, goal+10 ...) which also gets the shockwave. Below goal = normal Add rocket (unchanged).
- **Day tiers (goal hours today, `gh`)**: T = min(5, gh).
  - T1: trail, shockwave, 3 laps on the goal hit, 2 shooting stars.
  - T2: 2nd shockwave ring, brighter trail, 3 shooting stars.
  - T3: twin trail (white-hot inner line), stronger star wave, 4 shooting stars.
  - T4: 3rd shockwave ring, moon bloom flash, 4 laps on the goal hit, 5 shooting stars.
  - T5+: lingering moon halo, spark burst at touch-down, 6 shooting stars.
- Phone shell, moon out of view, more than 3 rockets at once: old flight as before (unchanged).

## Status
Done and tested (headless Chrome, made-up data):
- Light trail ring (bright fresh part, stays while flying, fades ~2.3 s after landing, hidden behind the moon, two-colour palettes blend first -> second colour), shockwave ring + star wave, bar slot glow while away + bar returns with one pulse at touch-down, rising tone at lift-off + chime at landing (follows the rocket sound switch), entry tiers, day tiers T1-T5 (2nd/3rd ring, twin trail, bloom flash, halo + spark burst, more shooting stars, 4 laps from T4).
- Tests: `r259` FAILS 0 (rules, tiers, laps, waves per tier, bar back at touch-down, cleanup, gradient palette + sound off, no page errors); `r258`, `r126`, `r127`, `r171`, `r215`, `r251` still pass.
- Frames looked at: red palette goal hit (trail ring, shockwave with star dots), tier 5 (bloom, ring). Tiers 2-4 checked by the test log only, not by eye.
- Lag at 4x CPU slowdown: own canvas frame ~23 ms average (~6 ms real) on a goal hit with trail + shockwave (was ~17 ms before the trail); one slow first frame (~140 ms at 4x).
Not done / not verified: real iPhone (phone shell still uses the old flight), sound heard by a person (only checked that it runs without errors and respects the switch), motion in real time (stills only), real cloud. Goal-hour count (`gh`) is computed from today's entries, so deleting entries lowers the tier.
