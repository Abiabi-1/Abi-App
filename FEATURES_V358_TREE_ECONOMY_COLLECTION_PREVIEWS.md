# R358 – skill tree: Economy and Collection previews (second slice of the 250-item brief)

Code: `source/src/hub/script-156-r358-tree-info.js` (`window.hubR358`, script id `hubR358t`), test `r358`. Shown inside the tree detail panel for the selected skill. Read only; nothing is bought, spent or changed. Only loadout names are saved (`hub_r358_cfg`, device-local).

## Built
- Crate luck (31, 86, 131, 181): odds per crate, base vs now vs next level (same rule as the crate code). Pity rules are not shown.
- Theme discount (32, 87, 132, 182): each theme price, discounted price, saving, next level. Past savings were never stored, so none shown.
- Longer undo (33, 88, 133, 183): purchases still undoable, time left, points returned, window now and next level.
- Shard forge (34, 89, 134, 184): shards, cost per rarity now vs base, items not owned, balance after.
- Deal reroll (35, 90, 135, 185): current weekly deal, uses left. No history (never stored).
- Layaway (36, 90, 136, 186): held items, locked price, time left, holds used of 3.
- Ability slots (37, 39, 91, 137, 139, 187, 189): unlocked of 6, items owned, next slot requirement, slot contents.
- Trophy shelf (38, 92): capacity and owned count.
- Loadouts (40, 93, 140, 190): names (up to 16 characters) and a preview of asteroid / rocket / moonlet / portal / abilities of each saved loadout.

## Not built (still open from the 250 items)
Saved flight routes and route editing, formations, missile targeting, dock direction / release point, pin selection, link pulse direction, gravity field shapes, fling formations, lasso direction, deflector prediction, portal pair manager and map, storm focus region, chain order editor, mothership / collapse / reverse / mirror previews, shelf arranging and background, set map (41, 94, 141, 191), showcase composition and export (42, 95, 142, 192), per-skill level-III named moments (143, 193), lean mode for skill effects (52), items 201-250 beyond R355. Real-engine skill effects with equipped skins (1-30 etc.) are not changed; the Practice window only illustrates them.
Not tested on a real iPhone or PC mouse.
