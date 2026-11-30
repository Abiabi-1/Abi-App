# Round 103 – app changes stay out of Day End; HR day times; forgotten days

## 1. In-app changes no longer go into the Day End report
- Today the app wrote a Day End entry when you changed a deal stage on the Deals board (Sales), or set a stage / HubSpot link from the Tasks fix lists ("Stage set to … (from Tasks)", "HubSpot link added (from Tasks)").
- Now those changes are saved **in the app only** (deal placement / extra link), shown everywhere the deal shows, undoable. Nothing is added to Day End.
- Settings → Overview → "App changes and Day End": *Keep out of Day End* (default) / *Also write to Day End* (old behaviour, only if you choose it). Synced across devices (`hub_r103_today`).
- Day End keeps updating everything else (it still feeds Deals, Won, Contacts, tasks). A stage moved only in the app does not create a Won Deals row (Won Deals comes from Day End).

## 1b. Clean up what the app already put into Day End
- On start (only while the switch is "Keep out of Day End"), lines the app itself wrote are found by their exact text: `Stage set to … (from Tasks)`, `HubSpot link added (from Tasks)`, `Stage changed from … to … (Deals board)`.
- Their stage / HubSpot link is first saved in the app (same date/time order as before, so the deal keeps the same stage and link), then the line is removed from Day End. A copy of every removed line is kept in `hub_r103_removed`.
- A short notice says how many lines were moved. Nothing else in Day End is touched.

## 2. HR: edit a whole day's times
- New sheet **Edit times**: Clock in · Break out · Break in · Clock out in one place, ‹ › to step through days, "Use shift times", "Same as the day before", "Clear all", reason kept in the audit log, validated order, locked weeks respected.
- Attendance calendar: tapping a *No record* or *Missing out* day opens it directly; other days open the day sheet, which now has an **Edit times** button.
- **Forgot to clock?** strip under the calendar: the last working days (45 days back) with no punches, one tap each.
- Existing times are edited in place (marked edited); cleared fields remove that punch.

## Status
- Done: parts 1, 1b and 2, built and deployed.
- Tested (fake cloud, PC + phone width): `r103.test` ALL OK (stage/link from Tasks add no Day End entry and stay on the deal; earlier app lines are removed, own notes stay, stage kept, copy saved; HR forgotten-days strip, 4-time sheet, save, edit in place, clear break). r100/r101/r102/r83/r99 pass; r86 passes alone (flaky in parallel, as before).
- Not done / not verified: the worked-time figure of the HR sheet is only checked through saved punches (no calc export). Undo of an app stage change drops the placement instead of restoring an older one. A stage moved only in the app does not create a Won Deals row. The clean-up matches lines by their exact generated text; removed copies are kept in `hub_r103_removed` but there is no restore button. Not tested on a real iPhone or the real cloud.
