# R447: Hati's crystals, rock, sky and snow

## Approved 24 Dec 2026 ("Yes to all"), items 29 to 45
Crystals: 29 six-sided uneven ice in clusters. 30 clear inside with cracks, bubbles and trapped aurora light. 31 frost at the base. 32 glints, and a green tint on the wolf's fur beside them. 33 a hard hit chips the tips; they grow back.
Rock: 34 rough dark stone with chips and ledges. 35 few deep, branching cracks with moving light. 36 snow on the top edges, icicles below. 37 stage 1 = deep black ice with stars and aurora inside. 38 stage 3 = clearer ice, the sleeper is easy to see. 39 stage 4 = thick broken plates of ice round the opening. 40 stage 5 = wider rock, the mane falls over it.
Around: 41 the sky whirls fade out in tatters. 42 light mist rolls off the rock. 43 broken halo of ice dust at T7 and T8. 44 young wolves softer and further back. 45 real snowfall, near and far.

## How
- Same rock and crystal code in `source/src/hub/script-274-r442-gl-revontulet.js` (the wolf that is live) and `source/tools/wolf2d/script-274-hati2d.js` (the painted wolf). Edit both alike; test `r447` checks it.
- `stn` dark stone (ray-marched, 26 steps), `crk` cracks, `xt` / `clus` crystals, `ice`, `rim` plates, `mist`, `dust`, `flakes`, `fac` faces of the ice block. `chip` = hit strength (`HS`) that heals within 5 seconds.
- The green tint on the fur (32), the shade under the mane (40) and item 44 exist only with the painted wolf.

## Status
- Live since R448 with the wolf that was live before (picture approved 24 Dec 2026).
- Tested on the live-wolf build: `r447`, `r442`, `r443`, `r444`, `r446`, `r437`, `r349`, `r440`, `r445` pass. Painted build: `r442`, `r443`, `r444` pass (`r442` failed once with other tests running beside it, then passed three times alone).
- Drawing takes about as long as Heart of the Void in the software renderer. Speed and battery on a real phone are not measured.
- Still pictures only. Not watched moving, not on a real iPhone or PC. At the small size in the sky, items 30, 33 and 45 barely show.
- The painted wolf still waits for a private repository and the owner's own download of the picture.

## More ideas (approved 24 Dec 2026, built in R448)
46 the rock breaks open when a new stage unlocks and the next form grows out of the pieces. 47 ice grows with the day: one more crystal cluster for each goal hour. 48 frost spreads from the rock over the card it passes, then melts. 49 his breath freezes on the nearest crystals. 50 footprints in the snow on the rock when he wakes. 51 dawn colours: in the last hour of the shift the ice takes a warm rim. 52 a deep ice creak when the rock is thrown hard, with the ice sound switch.
