# R262 - Gothic rocket look + real rocket sounds

Owner picks (15 Dec 2026): 1, 2 (gothic, not full bat wings), 3, 4 (light trail stays), 7, 9 (escorts = same rocket as 1), 10 (rocket sounds, ring twinkle).
Declined: moon-ring tracery, stained-glass shockwave, gargoyle finale. Kept here as ideas for a later **themes** feature (Gothic theme etc.).

## Look (all rockets drawn by the orbit engine: goal rocket, escorts, Add rocket; phone shell keeps the old flight)
- Cathedral hull: lancet (pointed-arch) body and nose, centre rib, row of small pointed arches near the base, thin filigree edge line in the palette colour, rose-window porthole (ring, 6 spokes, glow). Painted once per palette in `sprite(P)`.
- Fins: pointed buttress shards with a small pointed-arch cut-out. Tier 2+ adds two pinnacle spikes on the hull, tier 4+ longer outer fin shards.
- Flame: ember flame = three flickering tongues (centre + two licks) and more drifting ember sparks. Light trail unchanged.
- Tier 6+: crown = ring of 12 slowly turning spikes around the rocket (inside the T4 halo).
- Tier 8: a ghost twin rocket (about 40 % opacity) orbits on the opposite side of the moon.
- Escorts use the same hull (no ghost look).

## Sound (WebAudio, no files; same switch `hub_r126_cfg.sound`)
Bell and pentatonic chime run are no longer played (functions stay, LOG entry `bell` stays).
- Launch: ignition roar (noise sweeping up) + low thrust + crackle; booster layer from T3. A quieter engine rumble follows through the orbit.
- Landing: retro-thrust hiss falling in pitch during the landing phase, then a soft touch-down thud with a short hiss tail.
- Shockwave (goal hit / every 5th entry): deep boom with a filtered-noise tail; T5+ adds a delayed echo boom.
- Ring formed on the moon: twinkle (a few short high pings) and glints along the new ring.
- All sounds go through one master gain + compressor per audio context.

## Not changed
Goal/tier logic, orbit paths, trails, shockwaves, rings, finale, scroll-to-moon (R261), old R126 flight.

## Test
`r262.test.cjs`: sprite built, tier 6/8 draw without errors, sounds rendered offline (not silent, peak under 1), twinkle fires only when a ring is added, no page errors; regressions r258/r259/r260/r261/r126.

## Status
Done and tested (headless Chrome, made-up data):
- Gothic hull, fins, rose window, pinnacles (T2+), outer shards (T4+), crown (T6+), ember flame, ghost twin (T8): drawn and checked on a still of every tier. Escorts use the same hull.
- Sounds: launch, thud, boom, twinkle. Checked by rendering each offline: not silent, no clipping, no NaN. Order in a real show: launch, thud, boom, twinkle (once, when the ring forms; none at page load).
- Tests: r262 (FAILS 0), r126, r127, r258, r259, r260, r261 all pass. 4x CPU slowdown: about 21 ms per frame, same as before.
Not tested: how the sounds actually sound (levels are set blind: please listen and tell me louder / quieter / different), real iPhone, motion in real time (stills only), real cloud.
Phone shell keeps the old flight and its own sound.
