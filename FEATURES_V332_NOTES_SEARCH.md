# R332 - Search: "Notes only" filter

## Built
- Search panel (top bar / side menu / phone search) has a **Notes only** button under the box. Off = the old search, unchanged. On (remembered on this device, key `hub_r332_notes`) = searches ONLY what is written in notes, so deal names, links and stages never match.
- **Exact**: the words you type must appear in the note as written, as one phrase. Capitals do not matter, several spaces count as one, straight and curly quotes count the same. No fuzzy match, no digit matching, no word-order guessing ("log in" does not find "login").
- Where it looks: every entry of every hour in Day End (tasks, calls, WhatsApp, tickets, even entries without a stage; including old plain-text lines), notes added on deals, ticket descriptions and ticket notes, task notes, lost-deal notes and reasons. The same note is listed once.
- Result shows: how many notes match and how many notes were searched, the matching part highlighted with some text around it, the deal / ticket name, date and hour, grouped by place (tap a group chip to jump). Newest first, up to 1,000 shown (it says so if there are more). Tap a result opens its section.
- Phone and PC. Nothing is stored; the index is rebuilt on every search.
- Code: `hub/script-136-r332-notes-search.js` (`hubR332`), small hooks in `hub/script-16-tools.js` (button, notes branch in `run()`, click). Test `r332`.

## Not done / limits
- A result opens the section, not the exact day or entry.
- Phrase search only (no "all of these words anywhere").
- Notes written in a ticket's other fields (subject) are not notes and are not searched.
- Not tested on a real iPhone or against the real cloud (fake cloud + 1366 px / 390 px only).

## Status
Done and tested: `r332` (both widths) and `r88` pass. Deployed after push.

## Kept for later
Skill tree suggestions 1-30 (`FEATURES_V331_SKILL_TREE_NEW_NODES_AND_JOINTS.md`), slingshot-opening effects, "Rocket extra", deal drawer redesign, Analytics skeletons, "last updated" text, old unanswered picks.
