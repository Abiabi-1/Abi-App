---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Lost Deals

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Lost and churned deals from Day End plus hand-added ones.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- script-11 `hubLost.entries()`: `list` = lost/churn rows, `won` = Won Deals list (Round 83).
- Empty message: script-38 (`.es-box`) and script-60 (`.es59`). Round 83 fixed a loop where `.es59` counted itself and blinked every 0.5 s.

## Files
- `source/src/hub/script-11-lost-deals.js`, `script-38-polish.js`, `script-60-workflow2.js`

## Open Questions
- None recorded.

## Round 86
- `entries()` keeps ONE lost (or churn) entry per deal name (the latest); manual entries are never merged.
