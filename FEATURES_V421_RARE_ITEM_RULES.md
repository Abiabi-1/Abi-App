# R421: rare item rules (handoff 5.3)

| Item | What happens |
|---|---|
| R1 Epic asteroid | Leaves a glowing trail; moonlets it passes light up |
| R4 Legendary asteroid ("Echo hit") | A second moon hit within 2 s sends a ring that pushes the moonlets; they return |
| R7 Legendary crate | Also gives an unowned ability item (Common to Epic) |
| R8 Mythic asteroid (comet) | While flying: a growing glow and an ion tail pointing away from the moon |
| R13 Mythic moonlet (eclipse) | Once a minute the moon is darkened for 3 s with a corona ring |

R4 and R13 use the proposals from the notes; she had asked for new ideas, so these can be swapped. R7 gives the ability as a second item so the Legendary looks stay reachable.
Not built: R2, R3, R5, R6, R10, R11, R12, R16.

## Status
Built (`hub/script-245`, one line in `script-119`). `tests/node/r421.test.cjs` passes at 1366 and 390 px with r312, r312crates, r337, r373, r420. Not watched in motion, not tested on a real device.
