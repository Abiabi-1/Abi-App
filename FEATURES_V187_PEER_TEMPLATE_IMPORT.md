# R187 - Paste import: the peer "Day end report" template

Paste import (Day End > Import) now also reads the template used by a colleague:
`Day end report 9/12/26`, hour blocks like `11:00 – 12:00 PM`, sections `Support Calls`, `Completed Tasks`, `WhatsApp Inquiries`, `Meetings Attended`, items with `•` or `-`.

## Rules
- Date = d/m/yy from the title (9/12/26 = 9 Dec 2026); no date = the day open in the app.
- An hour block goes to its START hour (11:00 – 12:00 PM = 11 AM, 12:00 – 1:00 PM = 12 PM, 7:00 – 9:30 PM = 7 PM; entries of a longer block all land in its first hour). Break blocks and empty placeholders (`[Client Name] ([Issue])`, `[Task Description – Client Name]`, `[Meeting Type – if any]`) are ignored.
- Support Calls -> Calls, WhatsApp Inquiries -> WhatsApp, Completed Tasks -> Tasks, Meetings Attended -> Other.
- Phone numbers are NEVER imported: a leading number is dropped (`+960... - explained X` becomes `explained X`) and any other long digit run is removed.
- Tasks: `deal name - result`. The deal name is matched to your deals and the shared pool: exact, ignoring case / punctuation / words like pvt ltd private limited, then containment, then small spelling differences (only when exactly one deal fits). A match fills the deal name (as stored), the HubSpot link and the latest stage. No match = the name as typed, no link.
- Entries already in the app are skipped (same as the other imports). The toast says how many were linked and how many deals were not found.

## Status
- Done: template detection (`tplLooks`), parser `importTemplateText`, fuzzy deal match `tplFind` (existing exact/containment match first, then ignore pvt/ltd/private/limited, then 1-2 letter typos only when exactly one deal fits), Paste import accepts the format. Old formats untouched (checked by r155, r170).
- Tested: `r187.test` (13 checks, fake cloud, dummy numbers): hours, break skipped, placeholders skipped, phone numbers not stored, `wellco pvt ltd` and typo `moolu mrat` linked with link + latest stage, unknown deal kept by name, meetings to Other, 7 PM block, paste twice adds nothing.
- Not tested: your real deal list (fuzzy matches may miss very different spellings or link wrongly in rare near-duplicate names: a name that fits two deals is never linked), real iPhone, real cloud.
- Note: an item with no ` - ` in Completed Tasks is treated as the deal name only. Support call / WhatsApp / meeting text is kept as plain text (no deal link).
