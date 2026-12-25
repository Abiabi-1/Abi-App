# R450: the seven transition ideas (53 to 59)

## Asked 24 Dec 2026
"Yes to all. Implement it fully." (answer to ideas 53 to 59)

## To build
53. Own break per stage (Hati): to stage 2 frost flowers bloom over the old form; to stage 3 ice spires rise in front of it; to stage 4 the shell bursts; to stage 5 it bursts and he leaps out. Stage 1 keeps the old break.
54. Light wolf: he first appears as a shape of light, then his fur grows in.
55. Sound of a stage change: crack, swirl, silence, howl. Noise only, no bells. Uses the existing switches (creak for crack and swirl, howl for the howl). Never while typing.
56. The moon and the moonlets catch the light of the change.
57. Day tier up: a ring of frost runs over the ice.
58. Arrival: once per app open, he steps out of snowfall.
59. Heart of the Void and The World Within get their own stage changes: the Void swallows the old form into a point and unfolds the new one; on the World a sunrise line sweeps across and leaves the new stage behind it.

Not included: the 12 level III skill ideas (still only noted).

## Status
- Done: 53 to 59. Live with the current wolf; the painted wolf file has the same code.
- How: `scene()` in both 274 files (breaks, leap, light); `EX.w` > 0 = frost ring, < 0 = arrival; `hubGL.onMorph` (263 calls it, 271 lights moon and moonlets and plays the sound); own `scene()` in 273 and 275.
- Stage 1 keeps the old break. A change now lasts 3.4 s (Hati) and 2.6 s (Void, World).
- Sound: uses the creak and howl switches, no new switch. Silent while typing, so a stage gained by typing an entry is silent.
- Tested: new `r450` passes on the live and the painted build. `r126 r349 r352 r437 r440 r442` to `r449` pass on the live build; one timing check in `r448` rewritten because the break now ends earlier. `r268` and `r351l` fail as they did before. Painted build: `r443` still fails on the weak yawn, to be fixed before it goes live.
- Looked at: still pictures of every change, and a live stage change in the app. Not watched moving, sound not heard, moonlet glow not seen (none in the test data), not on a real iPhone or PC.

- R451: no. 59 was declined and taken out again (see FEATURES_V451_NO_59.md).
