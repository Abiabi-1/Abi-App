# R385 – Mythic layers: the parts that were still missing

Owner request (22 Dec 2026, 17:37): "Finish all the mythic layers first."
Scope: the 17 Mythic looks only. Legendary is not touched.

## Method
Every Mythic-specific number of brief items 35-200 was compared with what the code draws (R370 depth layer, R366, R368, R383, R384). The ones not drawn yet are built here in one new layer.

## To build (file `hub/script-181-r385-mythic-remaining.js`, `window.hubR385`, script id `hubR385t`)
Bodies and gates are drawn over the existing painters (card, showroom, app use the same ones). Each part switches on at its own stage. Lean mode keeps the main shape and drops small particles.

| Brief no. | Look | Part |
|---|---|---|
| 111 | World Within | slow day / night light band across the inner world (stage 3+) |
| 163 | World Within | thin atmosphere ring visible between shell pieces (stage 2+) |
| 55 | Heart of the Void | shards pass in front of and behind the core (front lit edge; behind hidden by the core) (stage 2+) |
| 165 | Heart of the Void | idle streaks curve toward the core and vanish at its edge |
| 166 | Heart of the Void | slow uneven idle pulse on the core rim |
| 56 | Heart of the Void | impact: light contracts, holds briefly, then releases outward (stage 5) |
| 122 | Celestial Forge | outer metal glows orange after impact and cools to dark idle (stage 4+) |
| 73, 132 | Garden Moon | light travels from each branch base to its tip, tips light last |
| 131 | Garden Moon | branches of varied height |
| 74 | Garden Moon | part of the bloom particles return as the branches fold (stage 4+) |
| 185 | Broken Crown | a distinct jewel on one point as the assembled focal point |
| 76 | Broken Crown | on interaction pieces travel curved paths around the moonlet, never through it (stage 4+) |
| 137, 138 | Timekeeper | slender hands: idle each has its own speed; during traversal they sweep together, then return gradually (stage 4+) |
| 14, 84, 147 | all 17 | themed showroom scene behind the big view (colour + motif per item). A button to compare with normal lighting (147) is NOT built; only the flag `hubR385.scene` exists |

Already drawn before this round (checked, not rebuilt): 51, 52, 54, 57-60, 61, 63-65, 67, 69-72, 77, 79-80, 113-114, 117-120, 123-130, 133-135, 164, 167-171, 173-177, 179-182, 186-190, R366 / R368 joints, R383 stages, R384 fold and travel.

## Test
`tests/node/r385.test.cjs`: each new part is compared by pixel difference with the same draw with `hubR385.off = true`, at the stage where it should appear, and must be identical one stage below. Showroom scene: a canvas with class `r349-big` differs with scene on / off. No page errors.

## Status
**Done and tested (fake cloud, headless Chrome, pixel difference per part):** all rows of the table above except the button for normal lighting. Test `r385`: ALL OK. Regression: r384, r383, r381, r382, r373, r365, r356, r372, r349, r379 (lag limits): ALL OK. I looked at a still sheet of the new parts.

**Not done:**
- Button to compare the themed scene with normal lighting (147): only the flag `hubR385.scene` exists.
- The Mythic brief list is now drawn for every number I could map to a visible part. Items that are about the unlock economy (144), sounds (15, 88, 145, 146, 199) and 'replay individual moments' (142, 195) are not part of this round.
- Titan 124 (plates lift in sequence before the ring) stays as built in R370; I did not add a second version.
- Not watched live, no sounds heard, not tested on a real iPhone or PC, Windows app or real cloud. The scene is drawn in the showroom big view only (class `r349-big`), not in the app.
