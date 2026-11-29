---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Cloud sync and backups

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Sync through Supabase `kv` table; hourly backup; restore.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- script-10. SYNC_KEYS are synced; rows starting `hourly_alldays_` are backups and never pulled into storage.
- Hourly backup: `hourly_alldays_<device>` (latest), `hourly_alldays_best_<device>` (fullest), Round 83: `hourly_alldays_day<0-13>_<device>` = one copy per day for 14 days, holding ALL synced keys. Restore only ADDS what is missing (`hbUnion`, `hbUnionWon`, `hbUnionAny`).
- Device copy (`hub_hourly_v1`) keeps Day End + Won Deals only, so it fits in browser storage.

## Files
- `source/src/hub/script-10-cloud-sync.js`, `script-69-settings.js` (Settings → Sync & devices)

## Open Questions
- Never tested against the real cloud project; tests use a fake Supabase only.

## Round 86
- `hubCloudBackup.get(key)`; Settings → Sync & devices → Pick items… restores single tasks / tickets / deals from a daily copy (adds only what is missing; phone numbers and e-mails are stripped). Settings → Overview shows a health card.
