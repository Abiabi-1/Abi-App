# R185 - Ticket fixes (only the ticket timer, nothing else changed)

1. **Autofill from a ticket name**: a paused ticket found by its name (typed in the deal box or pasted in the type box) now fills the Deal name box with the deal name only (no [Type] tag), the type box with the type, and the link / stage / note.
2. **Delete on a timed ticket entry**: pressing the ✕ shows a pop-up with two choices, "Delete this entry" and "Delete all entries" (plus Cancel). Holding the ✕ deletes all entries of that ticket in every hour (and the ticket itself). "Delete this entry" keeps the ticket's time and stops that hour being re-created. Normal entries keep the old ✕.
3. **Paused tickets picker**: a second arrow next to the type picker lists only paused tickets (never closed or running) with their time so far; picking one fills everything.
4. **Pause clears the form** like Finish does. The ticket stays paused; continue it by typing its name or with the paused picker, then Continue.
5. **Continue in the same hour**: no second entry is made; the hour entry stays one, the new part is recorded (shown in the ⏱ badge tooltip as the list of parts) and tracking starts again.

## Status
Done and tested headless (`r185.test`, 14 checks: autofill gives deal name only, pause clears the form, continue in the same hour keeps 3 entries and records 2 parts, paused picker shows only the paused ticket, picking fills deal + type, ✕ dialog with two options, delete this entry removes one and the timer does not bring it back, delete all removes the ticket everywhere and leaves other tickets, holding ✕ deletes all with no dialog). r181 (two old expectations changed because Pause now clears the form), r182, r183, r134 pass.
Not tested: real touch long-press on a phone (simulated pointer events only), real iPhone, real cloud. The hold time is 0.65 s. "Delete this entry" keeps the ticket time and the hour stays removed (it is not re-created); deleting all entries removes the ticket and its time.
Autofill: I read "ticket name" as the full name like [Online Demo] Abi typed in the deal box or pasted in the type box. If you meant another box, tell me which.
