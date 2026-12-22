# R382 - Mythic trails + Legendary card effects

Owner (22 Dec 2026): "Complete the mythic ones first and then start with legendary."

## What is built
- Hook `ST.fn(cx, p, k, u, R, x, y, now)` in `trailFor` (`hub/script-146-r349-runtime.js`): an item trail may draw its own bits for every step of the path.
- `hub/script-177-r382-mythic-trails.js` (`hubR382`, id `hubR382t`): own trail for World Within (cloud puffs + a green fleck), Heart of the Void (expanding bent-light rings), Forge (molten drops that fall), Titan (heavy grey chunks that sag), Prism (spectrum dots). Pulsar keeps its own canvas.
- Mythic rockets already have their own trails (twin / geo / seg / feather / stars / eclipse); not changed.

## Legendary (started, owner order)
- `hub/script-178-r382-legendary-card-fx.js` (`hubR382l`, id `hubR382lt`): each of 13 Legendary shop card icons (Solar Reliquary, Abyssal Crown, Frozen Sentinel, Crimson Foundry, Celestial Harrier, Starbreaker, Ember Phoenix, Phoenix, Clockwork Eclipse, Crystal Halo, Gilded Threshold, Ashen Door, Frost Mirror) has its own moving effect (same method as R381; ids are added to `hubR381.ids`).

## Not in this round
- Legendary flight trails, Legendary in-app / impact detail, items 35-200 detail for both rarities.
- Mythic moonlet and portal "trails" do not exist as a concept.

## Status
- DONE + TESTED (fake cloud): `r382` (5 Mythic trail drawers draw, all differ, the app calls them while the rock flies; 390 + 1366 px, stable 3 runs), `r382l` (13 Legendary card effects present and all different). Looked at still sheets of both. Regressions r381 r379 (lag) r373 r376 r380 r356 pass.
- NOT DONE: Legendary flight trails; Mythic moonlet / portal have no trail concept; live motion not watched, only stills; real iPhone / PC not tested.
