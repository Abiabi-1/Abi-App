# Round 106 – plan (not built yet)

Owner's picks from the combined suggestion list. Numbers are the list's numbers. Rejected: 6, 7, 9–16, 18, 21, 23, 24.

## Finish Round 105
1. **Fix from the Day End check** – tap an entry in the "missing details" list to jump to it, or set its stage right there.
2. **Fake-clock test** – prove the wrap-up, clock-in, forgotten-days and Thursday weekly-hours notices with a controlled clock (phone + PC).
3. **Bulk edit on deal cards** – long-press to select several deal cards, then set stage / follow-up date (app-only, not Day End).
4. **Undo restores the old stage** – undoing a stage change made in the app puts the previous stage back (instead of clearing it).

## Calls and follow-ups
5. **Snooze inside Do next and the Call queue** – "Not today" and "Remind me in 2 days" on each item (days off skipped).
8. **Best weekday as well as best hour** – the call-back suggestion also learns which weekday each deal answers on.

## Planning
17. **Morning briefing (best-hour focused)** – one card at shift start: who to call first and at which best hour, then follow-ups and tickets due.
19. **Move tasks to any day** – select tasks (or drag) and move them to any date in one go; "carry over yesterday's unfinished" is just the shortcut for it.
20. **Pace to goal** – "N more wins in M working days" for the month goal, counting days off, using the existing target.

## HR
22. **Weekly shortfall and early leaves** – weekly hours against the target, with a note on days left early.

## Safety
25. **Restore point before big actions** – automatic restore point before a merge, bulk edit or clean-up.
26. **Merge history** – list of every merge with an unmerge button.

## Status
- Done: 1 Day End check fix list (pick a stage in the preview, or "Go to entry"), 2 fake-clock test, 3 bulk edit on deal cards (☑ Select button in Deals: stage + follow-up date), 4 undo restores the previous stage, 5 snooze (Not today / +2 days) in Do next and the Call queue, 8 best weekday in the call-back suggestion (needs 4+ calls on that deal), 17 morning briefing grouped by each deal's best hour (notice at shift start + Tools → Today's plan), 19 move tasks to any day (Do next per task and "Move all overdue to", Week plan), 20 pace to goal (Analytics goals + briefing), 22 weekly shortfall and early leaves (HR dashboard), 25 restore point before merge, bulk edits, clean-up and task moves (existing Restore points), 26 merge history with Unmerge.
- Tested (fake cloud, PC + phone width, fixed clock for the date-dependent ones): `r106.test` ALL OK.
- Not done / not verified: the Day End "Go to entry" scroll is best-effort (no automated check); select mode has no long-press (a ☑ Select button instead); weekday choice needs enough call history, otherwise it falls back to the next working day. Not tested on a real iPhone or the real cloud.
