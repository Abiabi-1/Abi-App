# R251 - Entries by hour chart (Day End, desktop)

## What was added (owner picks 1, 3, 6, 7, 8)
1. **Usual line:** a thin tick on each hour = average of the last 4 earlier days with the same weekday that had entries.
3. **Stacked by type:** each bar is split into Tasks (green), Calls (app colour), WhatsApp (amber), Tickets (purple), Other (pink). Hovering a bar shows a small card with the count per type.
6. **Week view:** third switch "Week" = weekday x hour heat map (average over the last 8 weeks, days with entries only) with the best hour named.
7. **Shift awareness:** hours with no entry that are already over are marked amber; hours later today are dimmed; hours outside the shift are dimmed (the page only shows shift hours, so this is rare).
8. **Goal:** goal per hour with - / + (default 1, 0 = off), dashed goal line, bars that reach it glow, "Met in X of Y shift hours".

Not built (owner said no): hour share/busiest label (2), morning/afternoon totals (5). Item 4 (richer hover card with deal names) waits for the owner's decision; the hover card here is the simple version.

## Not changed
Count / Tickets switch, click on a bar opens that hour, layout menu, phone (chart stays hidden in the phone shell). No contact data is read or shown.

## Status
- Done: `fDay/script-33-r215-desktop.js`, `fDay/style-21-r215-desktop.css`.
- Tested: new test `r251` (stacking, usual, goal, hover card, week map) and `r215`, `r191` pass in Chromium with fake cloud; screenshots checked.
- Not done: break time is not shaded (Day End has no break data); goal is stored on this device only (not synced); not tested on a real iPhone (chart is desktop only); not tested against the real cloud.
