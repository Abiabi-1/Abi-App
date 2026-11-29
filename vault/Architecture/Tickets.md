---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Tickets

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Support tickets with pipelines, types, board and list views.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- script-12; list rows are `.tc-tr[data-id]`. Round 83: the empty-state helpers now see list rows, so the list no longer jumps.

## Files
- `source/src/hub/script-12-tickets.js`

## Open Questions
- None recorded.

## Round 86
- Due today / overdue: `data-due` on the card (glow) and sorted first in the column. `hubTickets.close(id, note)` + menu "Close ticket…".
- Card tap still opens the ticket record page (script-30), not the new panel.
