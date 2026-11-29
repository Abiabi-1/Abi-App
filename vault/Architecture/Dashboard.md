---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Dashboard

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Overview of the day, pipeline, win rate, MRR, renewals, follow-ups; Round 83 added the Today subsection.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- `#dashView` rendered by script-17 into `#dbMain`.
- Round 83 (script-75-r83): sub-tabs Overview | Today (`#r83Sub`, choice kept per device in `hub_r83_dtab`), weekly summary card `#r83Week` under the title, Today page `#r83Today`: target ring (shared goal `hub_goals_v1.day`), today vs any day, high scores, averages per active day, all-time totals, streaks, Day End reminder settings.

## Files
- `source/src/hub/script-17-dashboard.js`, `script-75-r83.js`, `style-21-r83.css`

## Open Questions
- None recorded.

## Round 86
- `#r86Next` What's next (3 cards: overdue / due-today tasks, overdue tickets, follow-ups, stuck deals), `#r86Sat` Saturday check-in (Sun–Sat week vs the week before), tiles can be dragged after a 450 ms hold (writes `hub_dtile_v1` like the old Arrange mode).
