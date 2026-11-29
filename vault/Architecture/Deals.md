---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Deals

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Deal board/list built live from Day End plus hand-added deals (`deals_v1`).

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- script-13 `hubDeals.deals()`: one record per (last 9 digits of number/link | name). Stage follows the latest task or note.

## Files
- `source/src/hub/script-13-deals.js`

## Open Questions
- None recorded.

## Round 86
- Cards: WhatsApp / Email / call = one row of 3 small icons (the ✓/✗ button is an invisible overlay on the icon), best-time pill = clock icon (text kept as tip), Move to = ⋯ menu. Header: pipeline and Order are moved into the Filters panel, the note line is a `?` tip.
- Duplicate fix (`deals()`): an unlinked deal (key starts with `|`) joins the single linked deal with the same name, display only (nothing in storage changes; notes/meta of the merged key still show).
- Touch drag: long-press 420 ms on a board card (Deals and Tickets), edge auto-scroll, drops by setting the card's own `select.dl-mv` (so the normal move logic runs).
