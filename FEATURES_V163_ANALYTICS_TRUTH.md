# R163 – Analytics shows true data only; other broken tools fixed

Owner request (9 Dec 2026): the pipeline funnel must be accurate, nowhere in Analytics may there be false data, everything must match, and any other tool that does not work must be fixed.

## What was checked
Every Analytics card was compared with the raw Day End data and the deals list on the live account (3,098 deals, 2,541 of them manual / imported).

## False data found
1. **Wins over time / Main chart / Billing cycle / Revenue by plan** (report builder): the 1,953 deals imported from HubSpot as Closed Won All are dated on the day they were imported, so "Wins over time" shows ~2,000 wins on 7-9 Dec. They are real wins, but their date is unknown. Billing cycle shows "— 1994".
2. **Why deals are lost** says "No lost deals recorded" although the app holds 17 lost entries and 45 Closed Lost All deals: the code treats the lost list as an array when it is an object (same mistake in a second card in `script-58`).
3. **Entries per day / Goals / Streak / Activity chart / month totals** count only entries that carry a deal name. Day End has more: e.g. 2 Dec shows 30 in Analytics, 51 in Day End; 3 Dec 18 vs 31; 7 Dec 54 vs 72. The Dashboard uses the Day End count, so the two screens disagree.
4. **Best hours to call** uses the same deal-only entries.
5. **Missing info** lists "missing email" for every deal (e-mails are never stored by design) and lists imported deals as missing a plan.
6. **Pipeline funnel**: imported Interested / Demo / Going Live deals (58) are counted in "last 90 days" with the import date; imported No response deals too.
7. In the builder, undated rows are let through every period filter for the Deals source, and undated groups appear as "—" bars inside time charts.

## Fix
- Imported HubSpot deals carry a flag `imp` (set on all existing imports, and by any future import through `hubDeals.create`). A flagged deal has **no date**: it counts in all-time totals, never in a dated period, week, month or day.
- Time charts leave out undated rows and say how many were left out; other charts name them "Not set".
- Entries per day = the same count as the Dashboard (tasks + calls + WhatsApp + tickets counted once per day + other).
- Best hours: all tasks / calls / WhatsApp with text, not only deal-named ones.
- Lost reasons: from the lost list, one per deal, plus Closed Lost All deals that have no lost entry ("No reason noted").
- Funnel: dated periods use only deals with a real history; "All time" also counts imported deals by their stage (never Closed Won All, which is not in the funnel).
- Missing info: no e-mail check; imported Closed Won All deals skipped.
- Test `r163.test`; then a sweep of the other tools (list in Status).

## Status
(filled after implementation)
