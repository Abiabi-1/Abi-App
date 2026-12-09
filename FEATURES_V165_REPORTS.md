# R165 – Reports section, speed, cleanup

## Asked
- A whole **Reports** section: different types of reports, saved reports, export after choosing any day or date period.
- Use the reference POS back-office for ideas (could not be opened in this session: report types below are standard sales / activity reports, to be extended when screenshots are shared).
- **Speed and cleanup**, test every new feature on the live site after updating, and test for lag.

## Plan
**Reports section** (new tab "Reports", own view, phone and PC, in the menu drawer, Customize sections and bottom-bar "More").
- Report types: Day End summary (per day / week / month), Hourly activity, Calls & WhatsApp, Won deals (sales), Revenue by plan and billing, Pipeline by stage, Lost & churn, Tickets, Follow-ups, Weekly summary.
- Period: Today, Yesterday, 7 days, 30 days, This month, Last month, This year, All time, Custom from / to (one day = same date twice). Group by Day / Week / Month where it makes sense.
- Each report: summary tiles, table, totals row.
- Saved reports: name + type + period + options, stored in `hub_r165_saved` (synced), one tap to reopen; dates like "Last 7 days" stay relative, a custom range stays fixed.
- Export: Excel, CSV, PDF, copy, print. Only deal names, stages, plans, prices, dates and counts (privacy rule: no contact data).
**Speed**
- Measure open time of every section and of Analytics / Reports on a ~3,100 deal account; report numbers.
- Analytics report builder: cache the row list per data version (it was rebuilt on every change, 350 ms on the live account).
- No timers in Reports; table capped at 300 rows on screen (export has everything).
**Cleanup**
- Remove the old preview deployments of the 8 finished test branches on Vercel (storage 3.8 / 10 GB) after asking nothing else; production untouched.
- Delete merged `claude/r1xx` branches on GitHub only if they exist and are fully merged.
**Tests**: `r165.test` (each report has rows, period / custom / day filters, saved report round trip, exports produce files, lag budget), plus nav tests.
**Live**: update the live site, open Reports, run each report, measure.

## Status
(filled after implementation)
