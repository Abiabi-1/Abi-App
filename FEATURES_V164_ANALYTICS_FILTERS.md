# R164 – Analytics: filters, December wins, more insights

## Asked
1. Best hours: filter by task calls, support calls, WhatsApp.
2. "Won this month" must show how many were won in the current month (December).
3. Choose last 30 days or any date range.
4. Excel sheet of the stage differences (the 28 deals).
5. Leave THAMBI SHOP and the duplicates alone.
6. Improve existing analytics and add missing features (compared with a sales/POS-style analytics screen); no outside app named anywhere in the app.

## Plan
- One period bar at the top of Pipeline & insights: Today, 7 days, 30 days, This month, Last month, 90 days, This year, All time, Custom (from / to date boxes). Saved in `hub_ins_per` / `hub_ins_range`. It drives funnel, wins, lost reasons, best hours, activity chart, plans, entries and goals comparison. Phone and PC.
- "Won this month" KPI and goal bar = deals won in the calendar month (name shows the month, e.g. "Won in December"), counted with the same list as the Dashboard (tracker rows + deals set to Closed Won All in the app, dated). Previous-month number beside it.
- New "Won in period" KPI that follows the period bar.
- Best hours: type chips All / Tasks / Calls / Support (tickets) / WhatsApp, plus a switch Answered / All entries. Follows the period. Shows the best hour on top.
- Activity chart follows the period (up to 60 bars), with average per working day (days off skipped) and the busiest day.
- Compare with the previous period for entries and wins (▲/▼ %).
- Conversion between stages stays; funnel Won stays the Won Deals list (imported wins have no history).
- New cards: Wins per weekday, Entries per type (tasks / calls / WhatsApp / tickets) for the period, Win rate (won vs lost in the period).
- Excel "Stage differences": deal name, HubSpot link, stage in HubSpot, stage in the app. Only names, stage and the HubSpot deal link (privacy rule). Built from HubSpot read in your own Chrome.
- Not touched: THAMBI SHOP, the 116 duplicate groups.

## Status
**Done, tested, deployed (test `r164.test`, 15 checks; `r163`, `r105` pass):**
- Period bar (Today, 7 days, 30 days, This month, Last month, 90 days, This year, All time, Custom from/to) on Pipeline & insights; saved on the device; phone and PC. Drives funnel, wins, entries, activity chart, best hours, wins per weekday, entries by type, win rate, with a ▲/▼ % vs the period before.
- "Won in December" (month name changes) = wins dated in the calendar month, same number as the Dashboard; goal bar uses it; last month beside it. New "Won, <period>" and "Entries, <period>" tiles with working-day average.
- Best hours: All / Tasks / Calls / Support / WhatsApp, All entries / Answered, best hour on top, follows the period (hours need 3+ entries only when there is a lot of data).
- New cards: Entries by type, Wins per weekday, Win rate (won ÷ (won + lost)); the activity chart shows up to 60 days and the busiest day.
- Fixed on the way: switching between two filters whose pages had the same length did not redraw (now compared by content).
- Stage differences Excel: 22 deals found (Churn 9, Going Live 5, No response 6, Lost 1, Lead 1). HubSpot read in your Chrome: 2,068 of 2,086 Closed Won All deals; the other 6 of the earlier 28 were not found (maybe in the 18 unread rows, maybe merged or changed since). Nothing changed in the app or in HubSpot.

**Not done / not verified:**
- I did not open the reference app's analytics screen; the new features are common sales-analytics ones, not a copy. Tell me which screens to match and I will add them.
- Funnel "Won" stays the Won Deals list (imported wins have no history); Win rate lost count only includes lost deals that carry a date.
- Not tested on a real iPhone.
- THAMBI SHOP and duplicates untouched, as asked.
