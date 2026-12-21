# R362 – compare with default, actual size, replay, crate-only items can be opened

Code: `hub/script-159-r362-default-compare.js` (`hubR362`, script id `hubR362t`), small change in `card()` of `hub/script-116`, test `r362`.

## Built
- Crate-only (not owned) cards now have a wishlist star, so they get an id and open the showroom (before: no click did anything, so the stage view / next-stage / compare of R351/R356 could not be reached for items you did not own). Brief 84, 92.
- Legendary / Mythic showroom block "Compare with the default": the item (current viewed stage) next to the default asteroid / rocket / moonlet / portal, enlarged and at actual size (brief 91, 97), with "Replay idle, action, reaction" (93: idle 0.5 s, action, reaction fade, idle).

## Not done
Brief refinements 35-80 and 99-200 are item-by-item art details; they were written into the R351/R356 painters as far as the first pass reached, not audited one by one. Not tested on a real device. Painters of old non-staged crate items (R343) not touched.
