# R242 - No boxes round buttons and the moon

## Problem
Own-colour items (Synced pill, clock pills, status chips) were exempt from the second-colour layer through holes padded 16-44 px, so a rectangle of first colour showed against the shifted surroundings. The moon canvas edge also differed from the page gradient, which drew a square.

## Change (hub/script-31-palette.js)
- Holes are tight: 3 px round the item, soft 3-step edge (4/2/0 px). The item's own glow now takes the gradient like everything around it.
- Moon bake: inside the disc the gradient is the moon's own; toward the canvas edge each pixel blends into the page's screen-position gradient (also for grey/black ends), so no square shows round the moon in Day End or any section.
- Test r239 hole check updated to the 3 px pad.

## Status
- Done: built, PC screenshots of Day End and Dashboard (no rectangles seen), leak detector 0 leaks on PC (day, deals, tasks, dashboard, analytics, reports, tickets, lost) and phone (day, deals, tasks, dashboard, analytics, reports).
- Tests: r239, r232, r231, r191 pass. Lag check (4x CPU, drag) max long task 671 ms, same as before (noise range 480-1050 ms); no new freeze seen.
- Not done / not tested: real iPhone, finger scroll, HR/Settings/Won Deals pages, items that appear later than ~1 s after a section opens, real cloud.
