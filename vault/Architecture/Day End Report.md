---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Day End Report

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Hourly log of the day: tasks (deal updates with stage), calls, WhatsApp, tickets, other. The base data of almost every other section.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- Embedded page `fDay` (iframe). Data key `dayEndReport_v6` = `{v:6, days:{YYYY-MM-DD:{shiftStart, shiftEnd, hours:{HH:00:{tasks,calls,whatsapp,tickets,other}}}}}`.
- A task with stage "Closed Won All" becomes a Won Deal (see [[Architecture/Won Deals]]).

## Files
- `source/src/fDay/*`
- `source/src/hub/script-03-hub-sync.js` (hub side: Day End ↔ Won Deals)

## Open Questions
- None recorded.

## Round 86
- Copy shows a preview first (frame `fDay`, switch off in Settings → Overview), then marks the day as sent (`hub_r86_sent_v1`, synced). Sent feeds the Day End reminder and the weekly cards.
