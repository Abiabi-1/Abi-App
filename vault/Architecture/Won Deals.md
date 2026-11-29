---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Won Deals

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
One record per customer that was won; the number every "won" count must match.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- Embedded page `fDeals`, data key `dealsTracker_v1` (array). Built from Day End by `deriveDeals()` (script-03): the FIRST Closed Won All per deal name/number is the deal, later tasks go into its history.
- Round 83: `hubLib.won(from, to)` (script-11a-lib) is the one source for every won count (Dashboard, Lost Deals win rate, Analytics, Today, weekly card, workflow goals). Before, other sections counted every won Day End task (66 vs 37).
- Round 83: building this page later at start-up was tried and measured: no gain (start is slow because of the hub's own scripts), so it was taken out again.

## Files
- `source/src/fDeals/*`
- `source/src/hub/script-03-hub-sync.js`, `script-11a-lib.js`

## Open Questions
- None recorded.

## Round 86
- Frame `fDeals`: the parent script adds a 12-month chart, ⋯ menu and side panel to each `.entry` (the original buttons stay, hidden).
