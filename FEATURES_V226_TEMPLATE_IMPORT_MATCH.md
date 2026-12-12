# R226 – old template import: one-letter-shorter deal names

## Why
A report in the old template ("Day end report d/m/yy", "11:00 – 12:00 PM", Completed Tasks lines "name - note") was checked against the real deal list (3,217 deals, read-only). 37 of 40 names were found with link and stage. "univia pvt ltd" was missed because the deal is saved as "univa pvt ltd" (one letter shorter) and the fuzzy match skipped deal names under 6 characters.

## Change
`tplFind` in `fDay/script-02-day-main.js`: the fuzzy match (one or two letters different, only when exactly one deal fits) now also looks at deal names of 5 characters (was 6). Nothing else changed.

## Left as it is on purpose
- "lab smoke owner": two deals (Lab Smoke 862227 and 862442) fit, the app does not guess. Entry is saved by name without a link.
- "mono mart": no deal with this name exists. Entry is saved by name without a link.

## Status
- Done: the change above. Test `r226` FAILS 0; `r187`, `r155` FAILS 0.
- Real list check (read-only, no data written): 37 of 40 names found; with this fix 38.
- Not tested on a real iPhone. Not run against the real cloud.
