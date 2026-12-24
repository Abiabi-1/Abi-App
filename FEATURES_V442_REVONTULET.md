# R442: Aurora rock becomes "Revontulet" (Mythic)

Approved by the owner on 24 Dec 2026: all 19 items. Idea: in Finnish legend the northern lights are sparks from a fox's tail sweeping the snow ("revontulet" = fox fires).

**Same item id (`ast_aurora`)**: whoever has it keeps it, and it stays equipped.

## Stages (unlock at 200 / 400 / 600 / 800 entries while worn)
1. **Night Stone:** black polished ice with frost edges, moving northern light deep inside.
2. **Frozen Sky:** the stone clears, every face shows another part of the aurora, ice horns, drifting snow.
3. **Crown of Lights:** tall ice spires with curtains of light between them, a fox asleep in the ice.
4. **The Stirring:** the ice is open, a fox of light looks out, its tail round the rock.
5. **Fire Fox:** the fox runs round the floating core and its tail is the aurora. About every 46 seconds it stops and sweeps the sky.

## Day tiers (own, nothing shared)
6. T0 Polar night. 7. T1 First glow. 8. T2 Snowfall. 9. T3 Curtains. 10. T4 Paw prints. 11. T5 Colour shift. 12. T6 Ice crack. 13. T7 Polar star. 14. T8 Solar storm with a fox-tail trail.

## Extras
15. Tiers fit the stage (prints are frost stars until the fox wakes at stage 4).
16. Impact: ice chips, powder snow and a dry ice crack made of noise only, no bell.
17. Matching set with both Aurora rockets and the Aurora ability.
18. New name. The shop search still finds "Aurora rock".
19. New owners get it from crates only.

## Choices made while building
- Anyone who had reached three different tiers by 25 Dec 2026 but never claimed the old rock is given it automatically.
- Entries already counted for the item count towards its stages.
- At stage 4 the hour number sits under the fox's chin, not on its face.
- Generated crate items are filled up per rarity. The old rarity is still used for that count, otherwise "Hands of Creation" would have disappeared.

## Status
- Done: all 19 items. Files: `script-274` (look, tiers, trail, prints, chips, sound), small changes in `script-116`, `134`, `146`, `271`, `272`, `tools/gl/stills.cjs`.
- Without 3D the finished picture is shown with 2D versions of the same tiers.
- Tested: `r442` (new) and the related older tests. `r437` and `r430motion` had their counts updated (one more staged look). `r381` and one cutaway check in `r351l` fail; both checks fail on older versions too, because they look for replaced artwork.
- Looked at: still pictures of every stage and most tiers, the shop, and the phone sky at tier 8 with and without 3D.
- Not done / not tested: live motion not watched, sound never heard, no real iPhone or PC, no battery measurement. When it flies, the paw prints lie on the screen and do not move with a scrolling page.
