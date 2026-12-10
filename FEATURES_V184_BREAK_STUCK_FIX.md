# R184 - Clock stays "on break" after the break time was edited

## Cause (found in the owner's real data, read-only)
Today's punches: In 09:44, Break 23:11 (edited), Back 14:28. The Break time was moved to 11:11 PM instead of AM, so it sits AFTER the Back time. The clock reads punches in time order: In, Back (ignored, no break open), Break (opens a break that never ends) = "on break" for ever. Nothing validated the edited time. This is old behaviour of the HR clock (not caused by the ticket rounds); the ticket code does not touch the clock.

## Fix (only the clock, nothing else)
1. A hand-edited Break start that lies after its Back time is treated as a zero-length break, so the clock shows working again (repairs today's data without touching it).
2. Editing any clock time so that the punches would be out of order (Break after Back, In after Break, ...) is refused with a message "... would be out of order with the other times of the day. Check AM / PM." The old value stays.

## Status
Done and tested headless (`r184.test`: the owner's exact case, normal work/break/work, out-of-order edit refused with value unchanged, valid edit accepted; r181, r182, r105 still pass). `r103.test` crashes with a click timeout on the previous build too (not related).
Not tested: the real iPhone, the real cloud. Your saved times are not changed: after the update the clock shows working; open the Break time and set 11:11 AM if you want the report to show the right break.
