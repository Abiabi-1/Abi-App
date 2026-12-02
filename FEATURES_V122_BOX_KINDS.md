# Round 122 – two kinds of box, Day End stage colours in Deals, rings in the header, themed Deals | Tickets pill

Owner: use the Day End stage colours in the Deals section; rings in a row next to the header; the Deals | Tickets pill on theme; only the box under the mouse lights up (like What's next), each list item separately; interactive boxes get a much lighter cursor glow.

## Understanding
- **Container box** (a group: a card with a chart, a list holder, an hour block, a report card): never lights its writing and never gets an edge glow when you hover it. Outside Day End it keeps only the normal soft cursor glow.
- **Interactive box** (one thing you can press: deal card, task / ticket card, list row, tile, achievement, a Day End entry / hour header / stat tile / activity row): lights up like What's next – glow fill, edge, outer glow and glowing writing – **only the one under the mouse** (on a phone: while pressed). Its cursor glow is much lighter (about a third). In Day End there is still no cursor glow, but its interactive items light up like What's next.
- Previous round (R118) lit the writing of every box on hover, so hovering one hour block lit everything inside it. That is what is removed.

## Changes
1. Box base rewritten with the two lists (`style-40-r118.css`, `script-95-r118.js`): container list, interactive list, Day End interactive list. Rule for new boxes is in CLAUDE.md.
2. Deals stage colours = Day End colours: Closed Won All green; Closed Lost All / Churn / Overdue rose; Interested / Demo Completed / Going Live the app colour (Day End's "blue" chip is the app colour); other stages neutral grey. Used on deal card bars, board column colours and list rows (`style-41-r122.css`).
3. The three rings sit in one row next to the Deals header on the same line (PC and phone), number inside the ring, short label under it.
4. The Deals | Tickets pill: app-colour frame and glow, chosen side lit like the nav bar.

## Status
(filled after tests)
