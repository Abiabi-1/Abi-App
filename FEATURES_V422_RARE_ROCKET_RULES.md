# R422: more rare item rules (handoff 5.3)

| Item | What happens |
|---|---|
| R2 Epic rocket | Its path stays on screen 10 s as a waving ribbon |
| R3 Epic theme | Slow drifting sparks at the screen edges (no shape changes) |
| R5 Legendary rocket ("Afterburn") | The path stays 20 s and fades star by star |
| R6 Legendary moonlet ("Binary") | Each moonlet has a small partner circling it (looks only) |
| R11 Phoenix rocket | Bursts into embers where the flight ends, then re-forms |

R5 and R6 use proposals from the notes. R6 is a simpler form of "two moonlets orbit each other".

## Status
Built (`hub/script-246`, one line in `fDay/script-34`). `tests/node/r422.test.cjs` passes at 1366 and 390 px, including a real flight feeding the path, with r126, r258, r262, r312, r312rocket, r421. Not watched in motion, not tested on a real device.
