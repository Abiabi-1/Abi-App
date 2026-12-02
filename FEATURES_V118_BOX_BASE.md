# Round 118 – one base for every box: cursor glow + glowing writing

Owner: I like how a box glows around the mouse on the Dashboard and Analytics, and how the writing glows up in What's next. The newer boxes don't do that. Make those the base for boxes everywhere (Achievements and the rest), analyse the features properly, write it down and keep it in memory.

## Analysis (what the two looks really are)
1. **Cursor spotlight** (older boxes: Dashboard tiles/cards, Analytics boxes, Lost, Deals cards, Contacts): the box gets a soft accent glow that follows the mouse. Built from a `::after` layer drawn from `--mx/--my`, which a small script (`script-27-ambient`) sets on pointer move, for a fixed list of old class names (`.db-tile .db-card .an-c .an-k .ld-tile .ld-card .cm-pc .cm-stat .cm-card`). Boxes made later (Settings cards, Achievements, Do next, Week plan, task / ticket cards, HR cards, Day End cards …) were never added to that list, so they have no spotlight.
2. **Glowing writing** (What's next): on hover the box lights up (soft fill, thin edge, outer glow) and its text gets a soft glow (`text-shadow`, which every word inside inherits).

## What changes
- **One shared box base** (new sheet + one script, also given to Day End and Won Deals): every box gets both looks – cursor spotlight on a computer, text glow + edge glow on hover (on a phone the same on press). Applies to the old list **and** the newer boxes (task / ticket cards, Settings cards, Achievements cards and tiles, Do next / Queue / Duplicates / Week plan rows and cards, weekly and HR cards, dashboard widgets, Day End hour blocks and cards, Won Deals cards).
- **Rule for the future:** any new box just gets the class `r118-box` (or is added to the box list in one place) and inherits the base. Written into `DESIGN_ATOMIC.md` and `CLAUDE.md` (standing rule 11).
- Nothing is re-laid-out or removed; the spotlight and glow are decoration only, off for reduced motion, never on touch scrolling. Dark only; phone and PC.

## Status
- Done: `hub/style-40-r118.css` + `hub/script-95-r118.js` (spotlight handler for hub and both pages, hover/press text glow + edge glow, injected into Day End and Won Deals via script-84 as `r118Fr`).
- Tested (`r118.test`, PC + phone, made-up data): nine newer box kinds follow the cursor, writing glows, old dashboard tiles unchanged, both pages get the sheet, no page errors. r117, r112 pass with it.
- Not done / not verified: boxes whose class is not in the list (any class invented later) need `r118-box`; Day End / Won Deals boxes only checked that the sheet arrives, not box by box; touch has no cursor spotlight (only the press glow); not tested on a real iPhone.
