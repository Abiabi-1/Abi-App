# R364 – wingmen formation and missile launch side

Code: `hub/script-161-r364-rocket-choices.js` (`hubR364`, script id `hubR364t`), `wing()` / `missiles()` / `step()` in `hub/script-125` (defaults = old behaviour), test `r364` (+ `r312rocket`). Key `hub_r364_cfg`, device-local.

## Built
- Wingmen (layer II or III): Line (default), V shape, Single file, Wide line.
- Missiles: Both sides (default), Left, Right, From below.
- Missile target: Moon (default) or the moonlets of today (falls back to the moon when none).
- Chosen in the tree panel of the skill.
- Light effects switch (brief item 52): button under the skill tree, key `hub_r364_lean`; the opening script in `tools/build.py` treats it like `?lean=1` (html.r348lean, the lighter mode of the crash net), from the next start.

## Not done
Nearest-body target, dock direction, release point, saved flight routes, route drawing editor. Formation looks only checked by counts and no errors, not watched. Not tested on a real device.
