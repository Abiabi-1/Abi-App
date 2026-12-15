# R264 - Ticket goal: minimum 1 per hour (or 15+ minutes of ticket time)

Owner request (15 Dec 2026): for tickets, 1 ticket in an hour, or a ticket taking more than 15 minutes, counts as reaching the goal. So the ticket goal is 1 at minimum.

## Behaviour
- In the hour chart's Tickets mode (`hub_r215_mode` = `tk`) the goal is never below 1: the goal line, the "met" count and the hit bars use `max(1, goal)`. The saved goal and the other modes are not changed (goal 0 = off still works outside Tickets mode).
- An hour counts as reaching the ticket goal when it has at least 1 ticket entry, or when ticket time (timer segments, `window.__r181.mins(day, hour)`) inside that hour is 15 minutes or more (counted as 1 ticket).
- The rocket goal show (R258+) uses the same rule when the chart is in Tickets mode: `getGoal()/count()` in `fDay/script-34-r258-orbit.js`.
- Files: `fDay/script-33-r215-desktop.js`, `fDay/script-34-r258-orbit.js`, `fDay/script-31-r181-tickets.js` (adds `mins`).

## Not changed
All-modes goal, Week mode, ticket timer, entries, sync.

## Status
- Done: Tickets-mode goal min 1 in chart and rocket show; 15+ min ticket time in an hour counts as 1 ticket.
- Tested (headless): new test r264 (goal 0 saved shows 1 in Tickets mode, All mode still off, mins() exists, no errors); r251, r215, r181, r258, r261 pass.
- Not tested: a real running ticket crossing 15 minutes (only the function's zero case and wiring); a goal rocket firing from ticket time alone; real iPhone. The chart/rocket refresh when ticket time reaches 15 min depends on the normal redraw tick.
