# R426: rocket types, mythic asteroids, mythic moonlets (U4 R1-R12, A1-A6, L1-L6)

## Wanted
Owner, 23 Dec 2026: include the suggestions, choose what the notes leave open, publish.

## Built (`hub/script-250`, painter hooks `B.x` in `hub/script-144`)
- 11 rockets: Comet, Arrow, Lantern (Common, 260/260/280), Swallow, Ion, Spire (Rare, 800/800/850), Prism, Void runner (Epic, 2,300), Solar sail, Aurora (Legendary, crate only), Eclipse (Mythic, crate only). Each has its own hull, flame, trail and a launch ring. Phoenix (R7) already exists as `sr_phoenix`.
- 6 Mythic asteroids (crate only): Singularity core (a moon hit pushes moonlets toward the asteroid), Living geode (more crystals per hit today), Comet heart (2.5 s fire trail), Twin star, Chrono rock (two echoes), Gravity pearl (bends flying moonlets).
- 6 Mythic moonlets (crate only): Orbit crown, Mirror, Seed, Tide (a push wave), Lantern (lights the current hour bar), Echo (repeats the last moon hit).

## Simpler than the list
- Twin star, Orbit crown, Mirror, Seed are looks; no separate physics. Seed shows two babies, not one per goal.
- Comet heart does not light the section boxes. Eclipse rocket does not dim the moon or flare the whole page; it flares on the rocket.
- Geode drops no shards. Mythics have no five-stage upgrades.

## Status
Done: the above. Tested: `r426`, `r349`, `r337`, `r312`, `r365`, `r362`, `r312crates`, `r336`, `r420`, `r373` on phone and PC widths, fake cloud. Not tested: real iPhone, real cloud, watched in motion, art looked at.
