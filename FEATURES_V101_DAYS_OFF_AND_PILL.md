# Round 101 – Fridays are off everywhere, and the white pill can never show

Dark only. Phone (≤ 820 px) and PC.

## 1. White pill when switching sections
I could not reproduce it, so this round removes every way it could be drawn, instead of one guess:
- Nav buttons (top bar, bottom bar, the Deals / Tickets / Lost tabs and the small tab groups) can no longer take keyboard focus from a mouse click, and a section change drops focus from whatever had it.
- Every non-selected tab / chip is forced to "no outline, no border, no ring" in CSS **and** a small safety check on every section change clears any outline, border or ring shadow left on them (inline, so no older style can win).
- The selected section is shown only with the soft glow.
If you still see it after reloading, tell me and send a screenshot.

## 2. Fridays are off (changeable)
One setting, **Days off** (Settings → Overview; Friday is on by default, you can switch other days on/off). Friday stays fully usable: you can add anything to a Friday.
- **Streaks (Today page, Analytics goals streak, achievements):** an off day with no entries does not break a streak and counts as a day in it ("it should be there including Friday"). A streak made only of off days is 0. A Friday with entries counts normally.
- **Achievements:** streak-type ones (activity streaks, days at target in a row, winning days in a row, days sent in a row) treat off days as free; "A full week" becomes "A full working week" (every non-off day).
- **Reminders:** the Day End reminder and the end-of-day recap do not fire on an off day.
- **Repeating tasks:** "every day" skips off days. Weekly / monthly are unchanged.
- **Quick scheduling:** "next working day", best-time-to-call "next try" and the Today page use the off days (they had Friday hard-coded; now they follow the setting).
- **Automations:** the "weekdays" repeat now means every working day (not off).
- **Goal pacing, weekly report:** days left in the month and "Day End sent: x of N" count working days only. HR work week: an off day is not a working day unless you set that date as worked.
- **Looks:** the week strip, the task calendar, the task day chips and the Day End date show a small "off" marker on Fridays.
Not changed: deals, tickets, analytics totals and averages (they only count days with data), and any task you give a Friday date.

## Status
Built 30 Nov 2026: `hub/script-00a-off.js` (`window.hubOff`, key `hub_r101_off`, synced), `hub/script-89-r101.js`, `hub/style-35-r101.css`, and edits in script-06, 39, 53, 54, 55, 58, 60, 75, 76, 80, 81, 88. Test `r101.test` (PC + phone) passes; all older suites pass (r86 failed once in a parallel run, passed alone).
**Tested:** Friday off by default; a streak with no Friday entries is counted through the Fridays (Today page, best streak, Analytics goals streak, achievements) and breaks without the setting; recap does not fire on a day off and does on a working day; "every day" task skips the day off; Settings "Days off" card saves; week strip and Day End show the off marker; clicking a tab leaves no focus and no non-selected tab has an outline, border or ring.
**Done, checked by code only:** Day End reminder skip (same check as the recap), HR work week, best-time "next try", "next working day" scheduling, automation "weekdays" (now every working day), goal pacing, weekly report "x of N working days", task calendar and task day-chip markers, "A full working week" achievement.
**Not reproduced / honest:** the white pill. I never saw it in my tests; the fix removes every way it could be drawn (no focus from mouse clicks, no outline or ring on non-selected tabs, plus a clean-up on every section change). If it still shows, send a screenshot and what you pressed just before.
**Notes:** off days with no entries count as streak days ("including Friday"); a streak made only of off days is 0. If you would rather have Fridays neither count nor break, say so. The automation "weekdays" repeat used to mean Mon–Fri; it now means every day that is not off (so it includes Saturday and Sunday). Not tested on a real iPhone.
