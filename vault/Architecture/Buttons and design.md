---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Buttons and design

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Owner wants the top nav bar look on most buttons: borderless, glow on hover, glowing when pressed/chosen. Add buttons stay solid.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- Round 83: `style-21-r83.css` applies it in Dashboard, Analytics, Deals, Lost, Tickets, Tasks, Contacts and the Deals trail. Add buttons are tagged `.r83-keep` by script-75 (text starting "+ New"/"+ Add"/"New"/"Add", not "Folders").
- Section switch: soft fade (`.r83-in`) instead of the old skeleton bars.

## Files
- `source/src/hub/style-21-r83.css`, `script-75-r83.js`, `script-38-polish.js`

## Open Questions
- Inside the embedded Day End and Won Deals pages and in pop-ups the old button look is unchanged (not asked yet).

## Round 86
- One card design: title, one info line, chips, ⋯ menu, side panel (drawer on PC, bottom sheet ≤ 820 px). `style-23-r86.css`.

## Round 87
- Scroll bars: the glow bar is `::-webkit-scrollbar` styling (style-15-glass). In Chrome ANY `scrollbar-width` other than `auto` (or `none` to hide) turns it off and shows the plain bar. R85 had set `thin` on sideways rows; fixed. `r87.test` audits every scroller.
- Number boxes: native spinners hidden; `#r87Step` pill (script-79) floats under the box (above on touch); copy float hidden on number boxes < 120 px.

