# R227 – Fixed shift: overtime = every second after the shift end

## What the owner asked (approved 12 Dec 2026)
Her shift is 9 AM – 5 PM. Whatever she sets as the shift in Day End, every second worked after 5 PM is overtime, everywhere: HR, all reports, Day End exports. The other accounts (11 AM – 7 PM) must not change.

## Design
- New setting `fixed` {on, s, e} inside the HR settings (`S.set.fixed`, synced with the HR data). **Off by default**, so no other account changes. HR > Settings: tick "Fixed shift", set start / end (09:00 – 17:00). The page also says which shift the Day End entries mostly use.
- When on:
  - Overtime of a day = all worked seconds after the fixed end (breaks taken after the end are taken off). Off days / holidays stay fully overtime (as before). Replaces the old "hours beyond 8 a day" rule only while the setting is on.
  - Late / left-early checks use the fixed shift; the Day End shift boxes no longer move the overtime point.
  - HR: Today, Attendance, Calendar, Timesheets (OT column, CSV), Pay estimate / payslip, 30-day analytics, week totals all use the same number (they share `otMs`).
  - Day End export text (day, period, All days report, every backup): the "Time Clock" block already prints `Overtime: …` with seconds; it now shows the new value. Hour headers from the fixed end on are written "5pm - 6pm · Overtime". The paste import understands that header.
  - Reports > Day End summary gets an "Overtime (h)" column.
  - Moon countdown (desktop, phone, Day End card) turns to "overtime" at the fixed end even if the Day End shift ends later.
  - "Overtime started" reminder fires at the fixed end, not after 8 h.
- A day without clock in / out: nothing is invented, no overtime line (as asked).
- Pay estimate keeps the existing overtime rates.

## Status
- Done: everything in Design above. Switch it on: HR & Time > Admin > Settings > tick "Fixed shift" (09:00 – 17:00) > Save settings. Not switched on by me for any account (the owner's PC tab is signed out).
- Tested (Chromium, fake cloud): test `r227` FAILS 0 (overtime 1h 15m with a break after 5 PM taken off; old rule unchanged when off; Day End shift 7 PM does not move the overtime point; hour header "· Overtime" in the report; paste import accepts it; settings boxes save). `r184`, `r210cal`, `r187`, `r155`, `r222` pass. `r105` has 2 weekday-dependent failures on the previous build too.
- Not tested: the new Overtime column in Reports > Day End summary (code added, no automated check); phone layout of the new Settings boxes (same form as the other boxes); a real iPhone / Android; the real cloud.
- Left as it is: days without clock in / out show no overtime; pay rates unchanged.
