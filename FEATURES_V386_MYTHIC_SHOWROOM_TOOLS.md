# R386 – Mythic showroom tools and the last Mythic part

Owner request (22 Dec 2026, 17:50): "Finish everything in the md related to mythics."
Scope: the 17 Mythic looks, the brief's shared items that still had no screen.

## Checked first
Already in the showroom before this round: stage gallery with locked / unlocked / equipped marks (191, 197, 83, 98), "Stage N adds" text (81, 196), stage compare in the same impact (82, 192, for the items of R351 / R356), compare with default (97), actual size (91), replay idle-action-reaction (93), pause / zoom / turn / slow (92), progress per stage (144, R352), stage sound on pick / use / try (15, 88).

## To build (`hub/script-182-r386-mythic-tools.js`, `window.hubR386`, id `hubR386t`)
A block "Mythic tools" under the stage gallery, only for the 17 Mythics:
| Brief | Part |
|---|---|
| 142, 195 | Replay buttons for single moments: Idle, Flight, Impact, Return, and for gates Traversal (entry then exit), for moonlets / gates Alignment. One canvas plays the chosen moment on loop at the chosen stage. |
| 193 | Spotlights: Whole, Core, Outer parts, Detail (the view moves closer to that part) |
| 198 | Progression strip: stages 1 to 5 side by side, locked stages dimmed |
| 194, 200 | "Play showcase": entrance, idle, flight, impact, return in one 10 s run with a label per phase |
| 147 | "Normal lighting" switch for the themed scene (`hubR385.scene`) |
| 199 | "Hear it" button for the item sound (existing sound setting respected) |
| 124 | Sleeping Titan: plates lift one after another before the impact ring (body layer, stage 4+) |

## Not part of this round
Unlock economy decisions beyond the owner rule of 22 Dec (entries, +200 per stage) and sounds I cannot hear.

## Test
`tests/node/r386.test.cjs`: block appears for a Mythic and not for a Common; each moment, spotlight and the showcase draw something different from Idle; strip has 5 canvases; scene switch flips `hubR385.scene`; Titan plate lift differs from `off`; no page errors.

## Status
**Done and tested (fake cloud, headless Chrome):** all rows above. Test `r386` ALL OK: 17 Mythics listed, the tools block appears in the real showroom for Sleeping Titan with a 5-stage strip, the moments (flight / impact / traversal / alignment / return / showcase) differ from idle for a body, a rocket, a gate and a moonlet, the lighting switch turns the scene off. Regression r385, r384, r383, r381, r362, r356, r351l, r373, r379 (lag): ALL OK. I looked at a screenshot of the block.

**Not done / not verified:**
- Titan plate lift (124) is drawn but the test does not isolate it from the other Titan layers; I did not look at it on its own.
- Rockets have no Impact / Traversal / Alignment buttons (not meaningful for them); their moments are Idle, Flight, Return.
- The "Hear it" button uses the existing item sound; sounds were never heard by me.
- The unlock economy is still the owner rule only (entries, +200 per stage); nothing new there.
- Nothing watched live or on a real iPhone, PC or the Windows app. Phone layout of the block (320 px column) not checked.
