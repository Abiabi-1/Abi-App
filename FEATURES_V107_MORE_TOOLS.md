# Round 107 – more tools (owner's picks from the last list)

Picked: 4 Going-live tracker, 6 Week view, 10 PDF export (nothing else removed or changed), 11 Weekly review card, 14 Storage check. Built together with Round 106 (see FEATURES_V106_PLAN.md).

- **Going Live tracker** (Tools menu): deals at "Going Live" with the days since that stage began; flagged "Slow" after N days (3 / 5 / 7 / 10 / 14, default 7); set a follow-up date from the list; slow ones also show in **Do next**.
- **Week plan** (Tools menu, also from the briefing): Sunday–Saturday, tasks, deal follow-ups and tickets per day, days off greyed; **Move** any task or follow-up to another day; ‹ Previous / This week / Next ›.
- **Save report as PDF** (Tools menu): Day End on screen, this month, this year or all days, made on the device as a plain-text PDF. Nothing is sent anywhere. Nothing else in the report area changes.
- **Week review**: won this week, lost, entries, open deals and the three to start next week with (best hour shown). Opens from the Thursday weekly-hours notice and from the Tools menu.
- **Storage check**: Settings card shows how full the browser storage is and what restore points take; a notice appears at 70 %; one tap keeps only the newest restore point.

## Status
- Done: Going Live tracker, Week plan, Save report as PDF, Week review, Storage check (all in the Tools menu; storage also in Settings), built and deployed.
- Tested: `r106.test` ALL OK covers the Going Live flag, week plan (7 days, no overflow, move), week review, PDF file structure, storage numbers. 
- Not verified: the PDF was checked for structure and text only, not opened in a PDF viewer; non-Latin letters in a report print as "?" in the PDF. Week plan has move buttons but no drag. Not tested on a real iPhone.
