# R417 – Ticket times were lost on every app start

Cause: `cleanDay()` (fDay/script-02) rebuilt each day with only shift times and hours, dropping `day.tt` (the ticket timer with start/finish times). Since R181. Fixed: all other day fields are kept.

## Status
Done. Tested: r417 (fails on the old build, passes now), r416b, r411, r181 (fake cloud). sync.test crashes in this container as it did before. Recovery of lost times: separate step.

Recovery (script-239): on app start, lost ticket times are searched for in the local hourly copy, restore points, IndexedDB copy, conflict log and all cloud backup copies, and put back if found. Where none has them, the report shows the start time kept on the entry. Tested: r417r.
