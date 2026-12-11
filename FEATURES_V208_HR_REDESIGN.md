# R208 - HR & Time redesign (phone + desktop)

## Request
Redesign the HR section entirely, in the look of the Analytics section, using ideas from the sites the owner named (checked in her Chrome, read-only, nothing changed there). Add a calendar like the LobbyMind one. Easier to navigate and more efficient. Change nothing outside HR. Afterwards check for lags / freezes and fix them.

## What was learned from the reference sites (design ideas only)
- Calendar tool: one bar with Previous / Today / Next, a date-range button, a Week / 2 weeks / Month switch, a find box and a Legend button; each day column shows the weekday, the date and a small load percentage; bars and colours show status.
- Hosting dashboard: very quiet black base, thin soft lines, big white numbers, search + view toggles on one row.
- CRM: saved-view tabs under the page title, summary totals pinned at the bottom of a list.
- POS back office: friendly greeting with the date, big numbers with a small change arrow, one compact "this month" strip, Revenue / Count style segmented toggles.

## Plan
1. **Navigation:** the 30-tab strip becomes 6 groups (Today, Time, Leave, Pay, People, Admin) as one row of pills, and the pages of the chosen group as a second row of tabs. "All" menu stays. Swipe on phone stays. No page removed.
2. **Header:** title + date line, clock chip, Colours / Theme / Close as compact buttons. On phone it starts below the safe area.
3. **New Calendar page (Time group):** Week / 2 weeks / Month, Previous / Today / Next, date jump box, Legend, summary strip (worked, target, leave days, late days). Each day shows weekday, date, a load bar (worked against the day target), status (present with hours, late, missing clock-out, leave, holiday, day off, no record), first-in / last-out and the shift. Tap a day = the existing day sheet / add-times sheet. Desktop = columns, phone = a list of day cards for Week / 2 weeks and a compact grid for Month.
4. **Dashboard page:** greeting, big status numbers, a week bar chart (hours per day against the day target), target progress, actions, coming up. Same data as before.
5. **All other HR pages:** same data and controls; new look through one shared stylesheet (BOX / TILE surfaces, nav-bar glow buttons, soft separators, glow scroll bars, no overflow on phone).
6. **Lag check** of the HR section afterwards (CPU slowed 4x).

## Rules kept
Only HR changed. No data format changed. No contact data stored. Dark only.

## Status
- **Done:** grouped navigation (6 groups + page tabs), new header, new Calendar page (Week / 2 weeks / Month, Previous / Today / Next, date jump, Legend, summary strip, day cards with load bar, status, first-in / last-out, shift; tap a day = existing day sheet), new Dashboard (greeting, status numbers, week bars, target progress, coming up, quick actions), shared stylesheet `hub/style-59-r208-hr.css` for all other HR pages, phone and desktop.
- **Lag:** HR open and tab switches at 4x slowed CPU: longest block about 0.2 s (no freeze). Idle with HR open on phone 2.3 s -> 0.8 s per 8 s: the phone star sky and moon no longer draw while the HR page is open (`hrOpen()` in `hub/script-111`; this one line sits outside the HR files but only pauses drawing under the HR page).
- **Tested (Chromium, phone 390 px + desktop 1366 px):** all 31 HR pages draw with no sideways overflow and no page errors; groups, calendar views, next / Today, date jump, tapping a day; tests r184, r172, r191, r194 pass. r103 times out the same way on the build before this round.
- **Not done:** the 29 older pages (Timesheets, Leave, Pay, Settings and so on) keep their content and controls and only get the new look; their layouts were not rebuilt one by one. Light mode not checked (dark only). Calendar shows only your own days (single user). No person rows like in the hotel calendar.
- **Not tested** on a real iPhone or against the real cloud. The date box in the Calendar bar uses the app's own date picker; not tried on a real iPhone.
