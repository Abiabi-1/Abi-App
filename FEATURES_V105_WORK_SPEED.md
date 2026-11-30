# Round 105 – work-speed helpers, duplicates that merge, deals open full page

Owner's picks from the suggestion list (numbers = that list). Already in the app, not rebuilt: 3 repeat last entry, 5 paste HubSpot link fills the Add form, 8 search from anywhere, 10 Day End draft. Not wanted: 1, 4, 9.

## Deals
- Tap a deal card → the **full page** record (the existing record page; the quick side panel no longer opens for deal cards). The **⋯** button still opens the same pop-up menu with all the other options.

## 2. Smart call-back suggestion
- After you log "No answer / Busy / Voicemail / Call back", a notice offers: *Call back <day> at <best hour>?* (best hour from that deal's call history; Friday/days off skipped; 10 AM if there is no history). One tap adds the task.

## 6. Do next  ·  7. Call queue
- **Do next** (Tools menu + Dashboard button): one ordered list – overdue tasks, today's tasks, tickets due, deal follow-ups, deals with no stage, deals with no HubSpot link, stuck deals. Tap to open, tick tasks off.
- **Call queue**: steps through today's follow-ups one by one, best-fit hour first. Each card: deal, stage, last note, best time, outcome buttons (logs the call), Done, Skip, Open.

## 11. Day End check before sending
- The Day End preview lists entries missing a stage, plan/price on Closed Won, or deal name/link, so you can fix them before you copy.

## 12. End-of-day wrap-up · 13. Clock suggestions · 14. Weekly hours (Thursday)
- After the shift ends (working days only, never on days off): wrap-up notice – entries, wins, follow-ups for tomorrow, clock-out missing?, Day End sent?
- Not clocked in 20 min after the shift start: *Add 09:00?* one tap. Days without times: *Fill N days with the shift times* (or choose in HR).
- Thursday after the shift ends: this week's hours, days present, days missing times; Open HR / Fill missing. The weekday can be changed in Settings; all three can be switched off there.

## 15. Bulk edit deals
- Deals table selection bar now also sets **stage** for Sales (app-only, not Day End) and a **follow-up date**, next to Add tag / Delete.

## 16. Duplicate finder that works
- Groups deals with the same HubSpot link or the same name. Pick which one to keep, **Merge** puts the others into it (their notes/entries join it, undo available), or **Not duplicates** to hide the group for good.

## Status
- Done: all items above, built and deployed.
- Tested (fake cloud, PC + phone width): `r105.test` ALL OK – deal card opens the full-page record and ⋯ still opens the pop-up; call-back suggestion + task; Do next; Call queue; duplicate merge; Day End preview warning; clock / forgotten-day suggestion and Fill with shift times. r86 (updated: deal card now opens the record), r88, r98, r99, r100, r101, r102, r103 pass.
- Not done / not verified: the wrap-up, clock-in and weekly-hours notices depend on the real clock and your shift times – only the clock-in / forgotten-days path ran in the test; the Thursday summary and the wrap-up were not triggered. Bulk edit (stage / follow-up date in the Deals table selection bar) is built but has no automated test. In the Day End check, entries are listed but cannot be fixed from the list. "Paste a HubSpot link" (5) was not touched because the Add form already does it. Not tested on a real iPhone or the real cloud.
