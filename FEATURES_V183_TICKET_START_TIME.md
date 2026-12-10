# R183 - Choose the ticket start time; edit times freely

## Plan
- Before pressing Start, a "Start at" chip (default "now") opens a date + time dialog. Start uses that time; the first hour entry is created in that hour with the exact time.
- Editing Start / Pause / Finish uses the same date + time dialog. Moving the start earlier or later adds or removes hour entries, and the exact start time stays on the first hour only. A ticket whose start moves to another day moves its record to that day.
- Not allowed (message shown): a time in the future, a start before the previous part of the same ticket, a start after its pause time.

## Status
Done and tested headless (`r183.test`, 8 checks: dialog, chip, start 2 h ago fills 3 hours, move earlier gives 4, move later gives 2, pause at a time, future refused). r181, r182, r134 still pass.
Not tested: moving a start to another day (code is there, no test), real iPhone, real cloud. Finished (closed) tickets cannot have their times edited until Reopen.
