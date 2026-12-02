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
- Done and tested (`r122.test`, PC + phone, made-up data): container hover does not light writing (Day End hour block, hub container); one Day End entry / one hub list item lights alone; interactive cursor glow is the lighter one; Deals stage colours (green / rose / app colour / grey); three rings in one row beside the header; Deals | Tickets pill is a sliding-glow pill with accent frame.
- Regression OK: r117, r116, r113, r112, r100, r98, r97, r93, r91, r88, r87, r85, r105, r106, r111, r109, r120, r119, hourly, check, session. `r118`/`r121` tests were changed to the new rule (containers do not light their writing). `r86` phone "drop on another column" fails (known, depends on the time of day, not from this round).
- Not done / not verified: stage colour on the deal record page badge; what colours look like on a non-red theme was not checked; layout checked from PC and phone-width screenshots, not a real iPhone.
