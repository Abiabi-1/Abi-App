# R286 - Smaller asteroid on computer, impact sounds

## Asked
1. Asteroid too big on the computer: make it smaller on computer only.
2. Replace the bell sounds with sounds like real impacts, on computer and phone.

## Plan
- `szK()` in `hub/script-115-r269-asteroid.js` is x0.62 while the computer layer is on (look, hit size and tail scale together). Phone and moonlets unchanged.
- `sClink` (the metallic ping used for every hit, wall crack, edge, moonlet knock) = rock impact: low thump + short crack + debris rumble, louder and sharper with harder hits.
- `sRing` (moonlet springs back, was a bell) = dull knock.
- Kept as they were (not bells of impact type): launch, thud, boom, hit/hitx, hum, whoosh, the ring-formation twinkle and the alignment chord. Say if you want those changed too.

## Status
**Done and tested (headless Chrome, fake cloud):** asteroid x0.62 on the computer only (r285 all ok; r273 phone all ok, so phone size unchanged); impact sounds for every hit on computer and phone (r262, r272, r273, r283, r285 pass; the sound-order test in r262 now ignores impact sounds, because the desktop asteroid adds its own).
**Not verified:** how the new sounds actually sound (only checked that they play, by name; I cannot hear audio). Not tested with real speakers, a real PC or an iPhone. The 0.62 size is a guess: tell me bigger or smaller.
**Revert:** size = the `0.62` in `szK()`; sounds = `sClink` / `sRing` in `fDay/script-34-r258-orbit.js`.
