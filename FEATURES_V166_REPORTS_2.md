# R166 – Reports, second round (detail, per deal, performance, search, download panel)

Owner asked for all five items after the Ewity Reports screen was looked at (list of reports by topic, a panel with the date and "what to include", a download list).

## What gets built (all in the Reports section, phone and PC)
1. **Day End detailed** – every single entry in the period: date, hour, type (task / call / WhatsApp / ticket / other), deal or text, stage. Choose which types to include. Exports have every row.
2. **Deal history** – a deal search box. With a deal chosen: its full timeline (Day End entries with date, hour, kind, stage, text) in the period. With no deal chosen: one row per deal with entries in the period (entries, first and last day, current stage). Only deal name, ticket name and the HubSpot deal link; never contact data (digit runs of 7+ and e-mail addresses in note text are masked in the report and exports).
3. **Performance** – by weekday or by hour: days worked, entries, average a day, calls, WhatsApp, answered %, wins (weekday view). Totals equal the Day End summary.
4. **Search and topic groups** – search box above the report list; reports sit under headings (Day End, Sales, Deals, Support); search matches name and description.
5. **Download panel** – a "What to include" card (period, custom dates, grouping, include-totals switch, and the options of the chosen report) and a "Download" list: Excel, CSV, PDF, Copy, Print rows each with a Download button and what is in it. The Save-report row stays.

Saved reports keep the new options (`hub_r165_saved`, synced). Existing 10 reports are unchanged.

## Rules kept
Only add; no contact data; no timers; lag budget on 3,000+ deals; dark base, same atoms as R165.

## Status
**Done and tested (`r166.test`, 27 checks incl. phone 390 px and lag on 3,000+ deals; r165, r85, r99, r100, r105, r117, r164 still pass):**
1. Day End detailed: every entry (date, hour, type, deal, notes, stage), tick which types; rows equal the Day End summary entries (8 = 8 in the test).
2. Deal history: search box (matches deals with Day End entries), pick one for its timeline, or overview of all deals with activity in the period with the HubSpot link column. Notes are masked (7+ digit runs, e-mails); HubSpot links kept. The deal is stored by name, never by key (R116 rule).
3. Performance: by weekday (entries total equals the Day End summary) or by hour (tickets per line, noted on screen).
4. Search box and topic headings (Day End, Sales, Deals, Support); search matches report name and topic.
5. "What to include" card (period, custom dates, grouping, include-types, total-row switch) and a Download list (Excel, CSV, PDF, extra "Detailed entries" CSV on Day End reports, Copy, Print). Saved reports keep the new options.
- Speed: new reports build in 4-7 ms on 3,000+ deals; deal search 4 ms; longest long task 0 ms during that run.

**Not done / not verified:**
- Not tested on a real iPhone; not tested against the real cloud until the live check below.
- The Ewity per-outlet choice, Layaway, tax, inventory, gift card reports do not apply to Day End and were not built.
- Ticket counts: the detailed report lists every ticket line; the summary counts a ticket over several hours once a day (shown on screen).
- r83, r86, r131 baseline failures unchanged.
