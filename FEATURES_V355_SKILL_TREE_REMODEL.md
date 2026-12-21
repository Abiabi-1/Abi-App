# R355: Skill tree remodel (items 1-250), first slice

Code: `source/src/hub/script-154-r355-skills.js` (`window.hubR355`, script id `hubR355t`), CSS at the end of `style-73`, test `r355`. Hooks: `script-118` (pieces), `script-128` (Magnet key), `script-132` (Boost III). Node ids, levels, costs, prerequisites, storage `hub_r312_tree` untouched. New key `hub_r355_cfg` (switches off, Magnet key), device-local, not synced.

## Built
- 148 / 243: each learned skill can be switched off and on in its tree panel; the level and points stay (`hubR312tree.lv` returns 0 while off, `rawLv` keeps the real level).
- 50 / 197 / 198 / 247: Magnet key rebindable (Alt, Ctrl, Shift, Meta), default Alt; the panel explains the Alt + click portal gun conflict. Controls and cancel text for all 41 skills in the panel.
- 245: "Works with" notes for the skills that depend on others.
- 146 / 147: branch overview and skill history in the tree panel (learned layers, points spent; no dates, none were ever stored).
- 45 / 49 / 149 / 244: Practice window for 30 skills (asteroid, rocket, moon, portals), levels I-III, tier T0-T8, optional second skill, Reset. Drawn on its own canvas with the equipped looks. Writes nothing (test checks the tree). Economy and Collection skills show an info panel only.
- Split / Multiply / Shatter pieces now wear the equipped asteroid look (sprite).
- 159 / 209: Boost III cracked-box effect replaced by a light wake that lights nearby moonlets and portals.

## Not built (honest)
Items not listed above are NOT built, including: saved flight routes (108), wingman formations beyond the demo picture, missile targeting choice, flag partner preview, pin selection UI, gravity field shape and fling fan editors, portal pair manager and map, storm focus region, chain order editor, crate odds / theme price / undo list previews, slot manager, shelf arrange, loadout naming, set map, showcase export, lean mode (52), most level-III mechanics in 151-250. Practice demos are illustrations of the described effect, not the live engine. Unresolved gun G2 / G5 / G7 and the item 194 proposals are not treated as approved.

## Status
- Automated: `r355` (all demos x 3 levels x default + equipped look draw, switch, rebind, isolation, no page errors) ALL OK.
- Viewed: frame sheet of 10 demos at level III with the Solar look, tier T5 (checked by eye, simulated viewport only).
- Not tested on a real iPhone or PC mouse. Not tested against the real cloud.
- "All skins ready": Heart of the Void and Sleeping Titan do not exist in the registry; not invented.
