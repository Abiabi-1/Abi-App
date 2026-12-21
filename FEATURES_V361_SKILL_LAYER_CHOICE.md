# R361 – choose the active layer of each skill + panel fix

Code: `hub/script-158-r361-layers.js` (`hubR361`, script id `hubR361t`), test `r361`, key `hub_r361_cfg` (local).

## Built
- Skills with 2+ layers owned get "Active layer": pick layer I, II or III of what you own; the app uses that layer (wraps `hubR312tree.lv` after the on/off switch). The bought level is never changed; the off switch still wins. Covers every skill in the tree (fewer pieces, fewer missiles, smaller showers etc. by choosing a lower layer).
- FIX: the skill guide (R355), Economy / Collection previews (R358) and this chooser did not show for maxed or locked skills (the panel was found through its Buy button). They now read the selected node.

## Not done
Per-mechanic choices that need new engine behaviour (route drawing/saving, formation shapes, missile target choice, pair manager/map, storm focus area, chain order, dock direction) are NOT built. Not tested on a real device.
