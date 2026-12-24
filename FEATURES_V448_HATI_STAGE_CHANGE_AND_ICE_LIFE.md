# R448: Hati's stage change, wolf and rock joined, living ice

## Approved 24 Dec 2026 ("The transition still needs more improvement. Yes to all.")
"Transition" was not explained further. Both meanings were improved:
- **Stage change:** before, the old form faded into the new one in 1.1 s. Now light cracks run through it, it breaks from the middle outwards, the pieces freeze to ice and circle a small light, and the new form grows together out of them (2.4 s). Same in the shop, the unlock scene, the stage slider and the sky, and between any two stages.
- **Wolf and rock:** crystals melt into the ice at their foot. The painted wolf has long locks of mane over the rock, and the front crystals stand before it.

Items 46 to 52: 46 = the stage change above. 47 one more crystal cluster per goal hour of the day (stages 1 to 3 and 5; at stage 4 only the ones behind the ice). 48 frost spreads over a card he passes, then melts after 3.4 s; never while typing. 49 his breath freezes on the ice near his mouth (stages 4 and 5, not while running). 50 prints stay in the snow for 25 s after he wakes. 51 warm light on the ice in the last hour of the shift (fixed shift first, also over midnight, not on a day off). 52 a deep ice groan on a hard throw, at most every 6 s, noise only; own switch in Settings > Rocket.

Choices made: 2.4 s, 3.4 s, 25 s, 6 s and the strength of the warm light.

## How
- `hubGL`: new uniform `EX` = (prints, warm light, progress of a stage change, from * 10 + to). A look with `morph: ms` handles its own stage change, also in the sky.
- `script-274`: `form()` = one stage, `scene()` = the change. `Sg` = the stage being drawn (G2..G5 use it). `step4`, `warm`, `drift`, `frost`, `creak`, `lastHour`. The painted version also has `collar`. Both 274 files must be edited alike.

## Status
- Live with the wolf that was live before. The licensed painted wolf is not in the repository; it waits for the owner's address, a private repository and the owner's own download.
- Tested: `r448` (both wolves), `r437`, `r349`, `r440`, `r442` to `r447`, `r126`, `r352` pass. `r268` fails in 3 checks, the same on the version before.
- Drawing at T8 takes longer than before (software renderer: stage 5 58 to 75 ms, stage 1 22 to 43 ms); Heart of the Void takes 110 ms there. Not measured on a real phone.
- Still pictures only. Not watched moving, the creak was not heard, not on a real iPhone or PC. The prints are small and mostly hidden behind the wolf.

## More ideas (not approved, nothing built)
53 each stage change breaks in its own way: 1 to 2 frost flowers, 2 to 3 spires shoot up, 3 to 4 the ice shell bursts, 4 to 5 he jumps out. 54 he appears as a shape of light in the middle before his fur grows in. 55 sound for the change: crack, swirl, silence, howl. 56 the moon and moonlets catch the light of the change. 57 day tier change: a ring of frost runs over the ice. 58 arrival when the app opens: he steps out of snowfall. 59 the same kind of own stage change for Heart of the Void (falls in and is thrown out) and The World Within (plates close and open).
