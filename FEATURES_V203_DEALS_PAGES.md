# R203 - Deals as stage pages (fixes the freeze), no pipelines

## Plan
- Deals: no pipeline selector. "Stages" view = chips per stage with counts (like the Ticket types). Computer: the chosen stage shows 40 deals per page with a page bar. Phone: swipe left/right between stages, 25 deals per stage, "Show 25 more" for the rest; only the visited stage is built.
- List view like HubSpot: 25 / 50 / 100 rows per page (kept on the device), page bar, count "1-25 of N". Only one page of rows is ever built (the old list built every row and froze the phone).
- Tickets: pipeline selector removed.

## Status
- Done, tested in Chromium with 3,268 deals (phone size, CPU slowed 4x): stages open, list 25 rows, 100 per page works, swipe to a stage fills only that stage.
- Board columns / drag-and-drop between columns are gone (use the "Move to…" on each card).
- Older tests that expect the Deals board columns will fail on purpose.
- Not tested on a real iPhone; not tested against the real cloud.
