# Status of the 23 Dec "complete missing work" request

**Not everything is done.** "Tested" means an automated check against a fake cloud. Nothing below was watched in motion by a person or run on a real iPhone, Android, Windows mouse or Electron; no sound was heard.

| Item | Status | Code | Test |
|---|---|---|---|
| Default meteorite false rings | Fixed and deployed; your photo not reproduced | script-120, 146, 200 | r403 |
| A1 Wingmen use equipped rocket | Built (hull and flame; own trail not copied) | script-229 | r405h |
| A2 Missile target on the moon, spread, arrive together | Built | script-229 | r405w |
| A3 Wingmen formations | Second in-flight formation built. Start-formation picker is the older formation setting; split into separate paths not built | script-229, 161 | r405w |
| A4 Drag pinned moonlet | Built; loadouts keep the pin choice, not dragged positions | script-230, 227 | r405p |
| A5 Link pulse I/II | Built | script-212 | r405l |
| A6 Economy/Collection previews (31-42, 86-95, 131-142, 181-192, 231-242) | Partly (R358, R360, R404); not audited item by item | script-156, 157 | r358, r360 |
| A7 All skill items 1-250 verified | Not done | | |
| B 124 Shop asteroid light direction | Built | script-231 | r405d |
| B 17, 24, 54, 59, 147-149, 52/53, 60/157/158, all looks | Not checked in this round | | |
| C Gun G2 phone aiming, G7 invalid target | Built | script-232, 120 | r406 |
| C Gun G10 skins | Already built (R352) | script-151 | r352 |
| C Tether (several ropes) | Built | script-233 | r406t |
| C Picks 3 Gravity well, 10 Home gate, 12 Echo | Built | script-234 | r406w |
| C Picks 13 Bounty board, 14 Time capsule | Built | script-235 | r406e |
| C Picks 15-18, 19 and 19a-d, 27, 29, 30-33 | Not built | | |
| C R334/R335 skills (Second rock, Cargo, Pilot, Day replay skill, Fusion, Raid picks, Expedition skill, Black hole, Warp travel, Trick book, Rocket garage, Trait stones, Orbit lanes) | Not built as tree skills (Sky tab already has Day replay, Expedition and Raid from R341) | script-138 | r341 |
| C R1-R16 rare items, special crate items | Only R9, R14, R15 (R344) built | script-139 | r343 |
| C Parked items (slingshot effects, rocket extra, deal drawer, analytics skeletons, "last updated") | Not built | | |
| C R352 Q13/Q14, Collection/Wishlist progress | Not built | | |
| C R300 livery, section travel, Elite/Legend ladders | Not built | | |
| C R295 1-12, R292 47-71, R277 64-68 and 71-75, R336 rocket types | Not audited; not built in this round | | |
| C R346 narrow PC bottom bar | Row hidden (R369), automated check passes; real Windows window not checked | style-75 | r346, r369 |
| E r337 failures | Cause found: the test did not expect the card state words; test corrected | | r337 |
| E Negative canvas radius | Not reproduced in 5 runs; one likely source (raid burst) clamped | script-138 | r341 |
| E r285perf, r351, r341, r349, r312skills2, r363, r273 flakiness | Not investigated further (r273 also fails on the older build) | | |
| E Overlay ID check | No clashing new IDs found | | |
