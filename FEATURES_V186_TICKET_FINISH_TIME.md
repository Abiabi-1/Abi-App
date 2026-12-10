# R186 - Finish at a chosen time; time-only picker (ticket timer only)

1. The Finish chip: pick a time and the ticket is finished at that time (running: the part ends at that time; paused: it is closed with that finish time, never before its pause time, never in the future). Also available on a paused ticket that was picked / autofilled (it shows a Finish chip next to Continue / Start new).
2. All ticket time dialogs (Start at, Start, Pause, Finish) ask only for the time, not the date. The date is the date of the time being edited (today for a new time).
Nothing else is changed.

## Status
Done and tested headless (`r186.test`, 6 checks: dialog is time only, running ticket finished at the chosen time and form cleared, paused ticket shows a Finish chip and closes with the chosen finish time, finish before the start refused). r181, r182, r183, r185 pass (r183 / r185 tests adapted to the time-only dialog; r183 had one step left over from R185 that I fixed in the test only).
Moving a ticket's start to another DAY is no longer possible from the dialog (time only, as asked); the earlier R183 day-move code stays but is not reachable from the dialog.
Not tested: real iPhone time input, real cloud.
