# R375 - Item quality brief, round 4: real-click check of every shop button + kind in card labels

## Request
Abi: "Next round of the quality brief" (after R374 found buttons that tests had hidden).

## What was done
- New test `tests/node/r375.test.cjs` clicks the shop with a real mouse (390 and 1366 px, fake cloud, points raised in the test only): Buy, Equip, Equipped (unequip), Undo, wishlist star, category buttons, rarity filter, Pause / Resume, Slow, Zoom in / out, Reset view, Try effect, Compare, and all eight tabs (Looks, Daily, Crates, Skill tree, Tiers, Sky, Wishlist, Collection). Result: no further dead button found; zoom grows the big view, zoom out never goes below normal (by design), Reset returns.
- Fix in `hub/script-173-r373-card-states.js`: the card title / aria-label now really includes the kind (Asteroid / Rocket / Moonlet / Portal) as R373's md said; the card face shows no kind in category view.

## Status (honest)
Done + tested (simulated viewports, fake cloud): the clicks above. Not clicked by test: Daily "buy" buttons, crate opening, tier chips T0-T8, skill tree buying (other tests cover these by function calls). Not tested on a real iPhone or PC mouse. Open in 201-280: unchanged (210, 215, 243, 244, 273, 280, real devices).
