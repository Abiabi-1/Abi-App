# R328 - Shop uses the box design, section cracks removed

## What
- Shop cards, tree panel, crate result, collection card, tier cards and the small tiles inside them now use the same BOX (radius 22, filigree, soft glow) and TILE (radius 16) as Analytics / Dashboard. Declared once in `hub/style-55-r173-base.css` (shop selectors added to the shared lists).
- Section cracks removed: the stretched crack pictures on the shift card and hour chart (R300 `renderDmg` in `fDay/script-35-r300-power.js`, nothing stored any more, old ones removed on load) and the Day End box damage of R312 (`wallsOn()` false in `hub/script-134`). The slingshot openings are untouched.

## Status
- Done and tested on the fake cloud: tests `r312`, `r312batch2`, `r300` pass (two tests updated to expect no cracks).
- Not tested on a real iPhone or PC. Rarity is now shown by the text colour only; the card glow is the standard one.
- Skill tree prices: NOT changed, waits for the discussion.
