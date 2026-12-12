# R230 – Clock out on Copy + overtime fix

## Overtime bug (cause)
A day counted ALL its hours as overtime when HR thought it was not a work day. The default work week is Sun–Thu, so on an account whose week was never saved in HR Settings, every Saturday (or any other worked day outside the week) was 100% overtime. Days off (`hubOff`, default Friday) and holidays still count fully as overtime, as designed.

## Fix
- `isWork(key)` in `hub/script-39-hr.js`: if the work week was never saved in HR Settings (`S.set.weekSet` absent), a weekday also counts as a work day when the Day End has entries on 3 or more different dates of that weekday in the last 10 weeks (`usualDays()`, cached 60 s).
- Saving the HR work week sets `weekSet`; from then on the saved week is the only rule.
- Days off and holidays unchanged. Fixed shift (R227) unchanged.

## Clock out on Copy
- Copying TODAY's day report (Copy → Preview → Copy) while the clock is running or on a break clocks you out at that moment (an open break is ended first by the normal clock-out), regenerates the report so "Clock out: <time>" is in the copied text, and the toast says "Copied · clocked out at <time>".
- Cancel in the preview does nothing. Copying again adds no punches. Other days, period and all-days copies are untouched.
- `copyNow` in `hub/script-78-r86b.js` calls `r230AutoOut()` (`fDay/script-02-day-main.js`); the same function also runs from the plain Copy handler when the preview is off.

## Status
- Done and tested: `tests/node/r230.test.cjs` (FAILS 0): Saturday with entries on 4 dates not overtime, Friday still all overtime, one Saturday only stays off, saved week respected, copy clocks out and report holds the time, no double punches. r227, r184, r210cal, r229 pass; r228 passed on rerun.
- Not done: a day with a forgotten clock-out in the past (e.g. 15 h worked) is not corrected; edit its punches in HR.
- Not tested on a real iPhone or against the real cloud. `r86` has a time-dependent failure from before.

## Update: default work week Saturday–Thursday
Only Friday is off. Default week is now Sat–Sun–Mon–Tue–Wed–Thu (`DEF.week` and the empty-save fallback in `hub/script-39-hr.js`); accounts that never saved their work week treat Saturday as a work day too. A week saved in HR Settings is still respected. Tested: r230 (Saturday default), r227, r184.
