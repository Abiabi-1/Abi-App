# R372 - Item quality brief 201-280: card finish + honest status

## Built this round
`hub/script-172-r372-card-stage.js` (`hubR372`, id `hubR372t`): every Legendary / Mythic card shows "Stage n of N" with one pip per stage (filled = unlocked, ring = selected, dim = locked) in the text row under the rarity line, separate from the asteroid tier badge; every such card gets the full name, rarity and stage as title / aria-label text. Nothing saved, art unchanged. Test `r372` (phone 390, tablet 820, PC 1366): chip on every staged card, pips, locked pip, no overflow, card art not clipped at the canvas edge; lean mode keeps at least 55 % of the normal picture for all 29 staged items; stage preview does not change saved data; selected stage is saved. Brief items 238, 260, 261, 262, 278 done by this; 220, 223, 224, 242, 246 checked by the test.

## Status 201-280 (honest)
Done + tested (fake cloud, canvas / DOM checks only): 201, 202, 204, 209 (R351c, R365e), 220, 223, 224, 238, 241, 242, 246, 260, 261, 262, 278, 225, 250 (this file).
Partly built (overlays and reactions exist, not every named detail, not watched live): 203, 205, 206, 207, 208, 211, 212, 213, 214, 216, 217, 218, 219, 221, 222, 226-237, 239, 240, 243-245, 247-249, 251-259, 263-277, 279.
Not done / not verified: 210 and 215 (no live orbit / held / flight / contact observation of the three first items in the real app), 280 (every icon reviewed on real phone and PC), 243 and 244 (simultaneous looks and sound balance judged by ear / eye), 273 (low-contrast palette check), all real-device items.
Reason for the gap: no real iPhone / PC mouse here, no way to hear sounds or watch motion over time; items marked partly built have the art and parts of the brief but were only checked as pictures.

## Prior briefs
Legendary / Mythic 1-200: parts for all 29 staged items built in R351-R371 (see `FEATURES_V370_...`, `FEATURES_V371_...`). Shop effects 1-170: about 120 items still unbuilt. Unlock economy: stages unlock by entries while equipped (+200 per stage, R357), no currency charged.
