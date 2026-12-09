# R156 – Settings cards redesign

Owner request (9 Dec 2026): "Redesign the settings cards with the design in the app. Make it look much nicer and more organized."

## Problems seen today (PC 1300 px and phone 390 px)
1. Titles are tiny red upper-case mono text; cards look alike and are hard to tell apart.
2. Two cards are both called "Look" and two "Storage" / "Reminders"; nothing groups them.
3. PC: the 2-column grid stretches short cards to the height of tall ones, leaving large empty black areas.
4. Sub-labels, button rows and rows inside cards have different spacing from card to card (each round added its own).
5. Phone: a long flat list of 20 folded cards with no structure.

## Plan (atomic, see DESIGN_ATOMIC.md)
Only add. No existing script or card is rewritten; no card is removed or renamed. One new sheet `hub/style-52-r156-cards.css` + one small script `hub/script-105-r156-cards.js` (both registered in `index.template.html`).

- **Tokens** (`--r156-*`): card radius, padding, gap, icon-tile size, label size, separator colour (soft neutral), muted text.
- **Atoms**
  - card head = icon tile (same black glowing tile as the left menu) + sentence-case white title (replaces tiny red upper-case).
  - group label inside a card (`.st6-d` sub-labels) = small muted caption with even spacing.
  - button row (`.r101-days`, `.r86-btns`, `.r86-segb`) = one even pill group, wraps cleanly.
  - row = even padding, soft hairline separator, last one without line.
- **Molecules**: card head + body; row with title / hint / control.
- **Organisms**: Overview page grouped in 5 labelled groups (headings between the cards, order set with CSS `order`, cards are not moved in the DOM so the existing `place()` code of every card keeps working):
  1. Look and comfort – Look, Look (glow colour), Look and comfort
  2. Sync and data – Sync & backup, Data protection & app, Storage ×2, Recently deleted, Undo history, Shared pool
  3. Day End and tasks – Day End, Tasks, Follow-up, App changes and Day End, Rocket
  4. Reminders and days – Reminders, Reminders: wrap-up…, Days off
  5. Privacy and help – Privacy, Help & extras
- PC: cards no longer stretch (`align-items:start`), group headings span both columns.
- Phone (≤ 820 px): same cards, same fold/unfold (R128 accordion untouched); heading row gets the icon tile; group headings shown; while the search box has text the group headings hide.
- Dark mode and the other looks keep winning where they already set colours (this sheet uses variables and does not use `!important` on colours).
- Dark only; no light-mode work (owner rule).

## Not changing
Card content, buttons, ids, saved settings, left menu, the filigree surface, the cursor glow (cards stay container boxes: soft glow only).

## Status
**Done and tested (r156.test, 13 checks, PC 1300 px + phone 390 px; r126/r122/r154 pass when run alone):**
- Icon tile + sentence-case title on every card; even caption / button-row / row spacing; soft separators.
- 5 labelled groups in Overview (order by CSS, cards never moved); PC cards no longer stretch; phone fold/unfold unchanged; group headings hide while searching.
- Screenshots checked on PC and phone.

**Not done / not verified:** not tested on a real iPhone; the glow-colour swatch row in the second "Look" card looks empty on black (existing, not changed); on PC the right column can still leave empty space under a short card (no masonry); cards that other rounds add later fall into a "More" group; dark-mode look sheets were not re-screenshotted.
