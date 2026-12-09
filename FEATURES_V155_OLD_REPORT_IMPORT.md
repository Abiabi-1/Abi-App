# R155 – paste an OLD Day End report: link every entry to its HubSpot deal, use the latest stage

## Request (9 Dec 2026)
Let her paste previous Day End reports in the old format (the old entries began with a phone number / e-mail, deals were not linked). The import must find the deal by its DEAL NAME, put the HubSpot link (not the number) and the latest deal stage on the entry, and enter every detail correctly in the new format. Sample: old report of Tuesday 8 December 2026 (old template page + its copied text).

## The old format (read from the old template page)
- Header `Day End Report — <weekday, d month yyyy>`, `Shift: 11am – 7pm`, hours `11am - 12pm`, sections `Tasks Completed / Support Calls / Whatsapp Inquiries / Tickets Attended / Other` with `• ` lines, totals after a line of dashes.
- Task line = `<number>: <deal>, <notes>` (number = phone, e-mail or a 7-digit local number), the deal often starts with a tag like `[SIGNUP]`, `[Training]`, `[Physical Demo]`.
- Ticket line = `[<TYPE>] <description>` where the old Type box held `[TAG] DEAL NAME`, so it reads `[[PHYSICAL DEMO] AHMED IBRAHIM DIDI] description` (deal name in capitals).
- Calls / WhatsApp = `<number>: <reason>`.

## Check of the CURRENT paste import with that sample (before the fix)
Day, shift, 8 hour boxes, all 11 entries and all counts came in correctly (3 tasks, 4 tickets, 4 other; 0 calls / WhatsApp). But:
1. No entry got a HubSpot link or a stage; a task whose line began with an e-mail stayed one unsplit text line (no deal / notes boxes).
2. Tasks kept the tag inside the deal name (`[Training] House of Cakes`), so the deal could not match its real deal.
3. Tickets stayed one text line `[[TYPE] DEAL] text`: no Deal name box, no HubSpot link, no stage.
4. The stray words `Edit the following text:` (left by an edit prompt in the old text) were stored in two entries.

## Design
- Applies only to old-format lines (task head is not an `http(s)://` link, no ` | Stage:` tags; tickets with the double bracket). New-format reports import exactly as before.
- Tasks: contact head dropped (never stored: privacy rule), `[TAG] Deal, notes` -> Deal name = Deal, notes = `[TAG] notes` (the tag is kept, nothing is lost). If there is no comma, the text is the deal only when it matches a known deal, otherwise it goes to notes.
- Tickets: `[[TYPE] DEAL] text` -> Deal name = DEAL, Type = TYPE, text = `[TYPE] text` (same as a ticket typed in the new Quick Add). Calls / WhatsApp: contact head dropped, text kept.
- Matching by deal name only: known deals (Deals list incl. every day already in the app) and shared-pool names. Exact name (capitals, spaces, punctuation and a leading tag ignored); otherwise one-contains-the-other (name >= 6 letters) only when exactly ONE deal fits. Several fits = not linked (never guess). A match gives: the deal's proper name, its HubSpot link in the link box, its LATEST stage; when that stage is Closed Won All the entry is marked "already in Closed Won All" so the deal is not counted won again and no plan is invented.
- No match: the entry is still imported (name as written, no link, no stage). The result message says how many were linked, e.g. `Imported 11 entries, linked 4 to a HubSpot deal, 3 not found`.
- `Edit the following text:` at the start of notes / description is dropped.
- Importing the same report twice still skips the entries already there.
- Code: `fDay/script-02-day-main.js` (`enrichOld`, hooks in `importReportText`). Test `r155.test`.

## Changes
- `fDay/script-02-day-main.js`: `oldIndex / oldFind / oldFmt` (+ small helpers) and a hook in `importReportText`; the result message adds "Linked N to a HubSpot deal, M deals not found". Nothing else changed; new-format reports and Excel import take the same path as before.
- A tag that is itself a stage name (e.g. `[Lead]`, `[Demo]`) becomes the stage when no deal is found; any other tag stays in the notes. Pasting the same old report twice gives the same entries (second paste: all skipped).
- Test `r155.test` (17 checks, dummy contact heads only).

## Status
Done and tested (test browser, test data with the same deals as the sample): the sample's structure imports completely (day, shift 11am-7pm, 8 hour boxes, 3 tasks, 4 tickets, 4 other); tasks and tickets are linked by deal name to the HubSpot link and latest stage; Closed Won All deals are marked already-won with no plan; no phone or e-mail is stored; stray "Edit the following text:" removed; second paste adds nothing; new-format reports unchanged; r154, r111 pass.
Probed with the owner's real 8 December text against test deals named Snapbite, House of Cakes and Ahmed Ibrahim Didi: all 3 tasks and the 2 tickets of those deals got their link and stage; "HAW Investments Pvt Ltd" and "Sandy Sips By Dual Force" were imported without a link because no deal with those names exists yet in the test data.
Not verified: matching against the owner's REAL deals (she must paste it in the app: the message tells how many were linked / not found). Deal names that differ in spelling (typos, extra words) are not guessed: they stay unlinked unless exactly one deal contains the other name. Calls and WhatsApp lines have no deal name in the old format, so they keep the text only. Entries are dated by the report, but get the deal's CURRENT latest stage (as asked), so "days in stage" for an old day can look shorter. The text `Edit the following text:` was removed from the imported notes. Not tested on a real iPhone.
