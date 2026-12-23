# R419: six approved skills (picks 19a-d, 32, 45)

| Skill | What it does | II | III |
|---|---|---|---|
| Tether sling | With Gravity assist, the rocket slings the tethered asteroid | faster | fastest |
| Well orbit | The assist whips round your gravity well | faster | fastest |
| Portal relay | The assist goes through your portal | faster | fastest |
| Moonlet assist | The rocket also flings a moonlet | two | all |
| Singularity | "Singularity" chip: a permanent black hole for the day (where your well is) | stronger pull | throws swallowed bodies back out |
| Orbit lanes | Moonlets sit in two lanes; different lanes pass each other | "Shift lanes" chip | three lanes |

Speeds and lane rules were chosen by me; the picks did not give numbers. Going back to an earlier Singularity day is not built (the days are stored).

## Status
Built (`hub/script-243`, one line in `script-115` collide). `tests/node/r419.test.cjs` passes at 1366 and 390 px with r312, r337, r406t, r406w, r407, r412, r413, r418. r312 "hard bounce spawns pieces" and r273 "held" failed once; both are known to fail now and then. Not watched in motion, not tested on a real device.
