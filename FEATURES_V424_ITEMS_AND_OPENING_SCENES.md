# R424: R10, R12, R16 (handoff 5.3)

| Item | What |
|---|---|
| R10 | Shard asteroid (Rare, 780): loose crystal blades round a bright core |
| R12 | Origami rocket (Epic, 2300): folded white paper |
| R16 | First time a Mythic item is equipped: a 10 s opening scene (stars gather, ring, the item, its name). Tap or Escape skips |

One shared opening scene, coloured and drawn per item. It is not a different story for each Mythic. Names, rarities and prices of the two new items were chosen by me.

## Status
Built (`hub/script-144`, `hub/script-248`). `tests/node/r424.test.cjs` passes at 1366 and 390 px with r312, r312crates, r336, r337, r349, r349rt, r360, r362, r373, r378, r423. `r349` counts updated on purpose; `r373` now reads `textContent` for an off-screen card. Art not looked at, not tested on a real device.
