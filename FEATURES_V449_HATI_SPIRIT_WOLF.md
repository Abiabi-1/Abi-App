# R449: Hati as a see-through spirit

## Asked 24 Dec 2026
"Maybe make the wolf translucent and less obvious. But other formations are good."

## What changed
- At stages 4 and 5 (and the young wolves at T8) the wolf is a spirit of northern light: dark fur lets the sky, the rock and the crystals through; bright hair, edges and eyes stay visible. His feet or chin fade out.
- Nothing else is changed: rock, crystals, sky, trail, day tiers and the stage change. Stage 3 (asleep in the ice) is as before.
- Painted wolf only (not live): a little smaller and higher, so his face floats above the snow, and at stage 4 the whole face stands in the opening. The long locks over the rock from R448 are switched off, they do not suit a see-through head.

## How
`ghost()` in both 274 files replaces `put()` for the wolf. `OPQ` value = how solid the dark fur is (0.40 live wolf, 0.46 painted wolf).

## Status
- Live with the wolf that was live before. Shop pictures redrawn.
- Tested on the live version: `r437`, `r440`, `r442` to `r449` pass. Painted version: `r442`, `r444`, `r448`, `r449` pass; `r443` fails in one check, because the yawn at stage 4 now changes very little of the picture. To be made stronger before the painted wolf goes live.
- Looked at still pictures and at real size in the app. At real size the live wolf is a soft shimmer above the rock; the painted wolf stays recognisable by his eyes. Not watched moving, not on a real iPhone or PC.
