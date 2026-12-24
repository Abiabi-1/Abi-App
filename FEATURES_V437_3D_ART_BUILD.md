# R437: 3D art for 65 of the 66 Mythic and Legendary looks

Owner, 24 Dec 2026: "Yes to all. Suggest more refinements and improvements. No day tiers. Just improve and refine the artwork and animation."
Builds `FEATURES_V435_3D_ART_PROPOSAL.md` (1 to 75) and `FEATURES_V436_STAGE_AND_TIER_DETAILS.md` (77 to 80). Item 76 (new day tiers) and the T0 to T8 switch in 79 are dropped.

## More refinements added (81 to 96)
81. Tiny surface detail: scratches, grain, engraving.
82. Soft contact shadows between parts.
83. Light from inside colours its own shell.
84. Crystal and glass bend what is behind them.
85. Gold, silver, brass and steel look different.
86. Feathers, scales and petals overlap one by one.
87. Loose parts follow with a delay.
88. Nothing starts or stops suddenly.
89. Hits show at the place of contact.
90. Every ship has its own engine flame.
91. Idle movement does not visibly loop.
92. Launch: the ship stretches for a moment.
93. Smooth edges, no cartoon outlines.
94. One main colour and one accent per look.
95. Stages grow into each other.
96. Shop pictures are posed.

## How it works
- `hub/script-263-r437-gl.js` (`hubGL`): one shared WebGL canvas, one shader per look, compiled when first needed, copied into the existing 2D canvases.
- `script-264` to `270`: the 65 looks. `script-271` (`hubGLfx`): light, neighbours, pairs, slider, unlock, aurora. `script-272`: stage names and texts.
- `hubMotion.draw` asks `hubGL.drawOn` first. The painted looks stay as the stand-in: no WebGL, software 3D, lighter mode, shader still loading, or a phone that stays too slow for 8 seconds.
- Shop cards and stage buttons use finished pictures in `art/` (65 files, 2.4 MB, loaded only when seen). After changing a look run `node tools/gl/stills.cjs [id]`.
- Tools: `tools/gl/sheet.cjs` draws looks without the app.
- Switch for tests: `__r437off` (off), `__r437soft` (allow software 3D).

## Choices made
- **Phoenix is not changed.** The owner likes the current painted Phoenix (24 Dec 2026): it keeps today's art; only small refinements after her approval.
- Unlocks stay at 200 / 400 / 600 / 800 entries. Names, ownership and points unchanged.
- Tree of Life: the stage sets a minimum number of branches, goal hours add more, up to 9.
- Rare shows wait while a text box is in use.
- Pairs that answer each other for about two seconds: Phoenix with Primordial garnet, Sunlance with Solar Reliquary, Eclipse Vessel with Clockwork Eclipse (all at launch), Void cannon with Heart of the Void (at a shot).
- Rare show: a look without its own scene plays its touch reaction once every 46 seconds at stage 5.

## Status
- Built: all 65 looks at every stage, items 1 to 75 and 77 to 96 (Phoenix keeps its painted art, see `FEATURES_V438_EVERYTHING_APPROVED.md`). Item 76 was dropped by the owner.
- Tested automatically: `r437` (right slot and stages, no shader errors, stand-in art, card pictures, portal, rolling, stage slider, unlock steps) plus the whole older test suite. The tests that still fail also fail, or come and go, on the version that was live before, or check the old artwork.
- Looked at as still pictures: every stage of every look, live-size compositions, shop on phone and PC, unlock scene, rare shows.
- Not tested: motion watched live, a real iPhone or Windows PC, speed and battery with a real graphics chip.
- Simpler than planned: rockets do not light their neighbours; the abilities Hard hitter and Crown fall have new art in the shop only, their effect in the app is unchanged; titles in the app header stay text; the Windows app gets new art pictures only with a new installer.
