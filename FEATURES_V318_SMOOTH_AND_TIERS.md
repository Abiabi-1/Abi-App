# V318 - smoothness picks (part) + tier specials (part)

## Built
- `hub/style-68-r312-smooth.css` + `hub/script-121-r312-smooth.js`: motion tokens (`--ease`, `--t-fast/base/slow`, defined only, nothing migrated), number nudge on menu badges, top-bar badges and shop counters (0.18 s, 3 px), skeleton atom class `r312-sk` (shimmer, 6 loops), tiny 4 px entrances and card hover raise for the shop. Reduced motion switches the shop entrances off.
- Shop tab "Tiers": T1-T8 with names and one-line look (TS1), mastery frame by days reached (Bronze 1 / Silver 5 / Gold 15 / Prismatic 30 days, TS4), first-reached date, and a 30-day tier timeline (TS5 in the shop).

## Status
- Tested in the harness (tab renders 8 cards + 30 cells, no errors). Not on a real device.
- NOT done from the smoothness picks: migrating existing popups / sections to the tokens (#1), skeletons on Deals / Tickets / Reports / Analytics (#3, #21, #35), draw-on charts (#5, #41), side-menu flyout (#9), deal record drawer (#10), perf test (#19), sub-link column (#23), card hover and popup timings on existing boxes (#37, #38), stage pills darker (#43), number nudge on Day End counts.
- NOT done from tier specials: TS2 signature moves, TS3 Eclipse, TS5 inside Reports / Analytics, TS6 tier ritual.
