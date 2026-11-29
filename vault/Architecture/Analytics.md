---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Analytics

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Reports, insights, funnel, goals.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- script-23 (builder, source "won" = `hubLost.entries().won` = Won Deals list), script-53 (insights; "Closed this month" uses `hubLib.won`), script-58 (insights 2; period won uses `hubLib.won`).

## Files
- `source/src/hub/script-23-analytics.js`, `script-53-insights.js`, `script-58-insights2.js`

## Open Questions
- None recorded.
