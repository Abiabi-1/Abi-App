# R390 – the rest of the Legendary items (3 stages each)

Owner request, 22 Dec 2026: "Finish all the legendaries".

## Audit
After R389 every Legendary from the brief has three stages. 13 Legendary-rarity items did not (they only had their single R352 / R354 look, so no stage chips, no progress, no stage 2 / 3):

| Slot | Items |
| --- | --- |
| Asteroid | Nova rock `ast_nova`, Solar rock `cx_solar`, Pulsar rock `cx_pulsar`, Archivist rock `set_c`, Eternal pearl rock `cg_l1`, Sovereign marble rock `cg_l2` |
| Rocket livery | Violet livery `lv_violet` |
| Portal gun | Solar cannon `gn_solar` |
| Ability | Crown fall `ab_crown`, Hard hitter `ab_storm` |
| Theme | Gothic `th_gothic` |
| Title | Hour legend `ttl_legend`, Living legend `ct_legend` |

## What is added (only add, nothing existing changed)
`hub/script-186-r390-legendary-rest.js` (`hubR390`, id `hubR390t`, `off` flag):
- Each of the 13 gets `hubR351l.count = 3` and stage text, so the stage strip, the unlock rule (stage 2 = 200 entries while equipped, stage 3 = 400) and the Collection line work for them like the others.
- Stage 1 = the look the item has today, untouched.
- Stage 2 = a calm own motion layer (asteroids: rays / flares / beams / glyphs / sheen / veins; Violet livery: violet ember sparks along the hull; cannon: ember sparks off the horns; abilities, theme, titles: moving light on the card art).
- Stage 3 = a reaction layer from `o.react` / `o.ca` / `o.age` (contact point on asteroids, flight end on the livery, shot flare on the cannon, pulse on the others).
- Violet livery is routed through the layered hull (`hubR387.rockets`) like the other Legendary rockets, so cards, showroom and previews show the stage layers.
- Asteroid and livery ids are added to the Legendary tools block.

## Status
**Done**
- 13 Legendary items registered with 3 stages and stage text (strip, unlock rule, progress work for them).
- Stage 2 / 3 layers for all 13; Violet livery routed through the layered hull; asteroid + livery ids in the Legendary tools block.
- Test `r390` (tests/node): every item paints, stage 2 differs from 1, stage 3 differs from 2, stage strip shows 3 chips, no page errors: ALL OK.
- Older tests on this build, all OK: r389 r388 r387 r386 r379 (lag) r373 r381 r356 r351l r372.

**Not done / not verified**
- Stage 1 is deliberately unchanged, so Nova / Solar / Pulsar / Archivist / pearl / marble already react a little at stage 1 (old behaviour).
- Titles, abilities and the theme have no real contact or flight: their stage 3 is a looping card effect, not driven by hits.
- Violet livery stage 3 flight-end is only tested on a still frame (fin 0.7).
- Only synthetic contact angles; still frames, not live motion.
- Not tested on a real iPhone, PC or the Windows app; sounds not added or heard; not tested against the real cloud.
