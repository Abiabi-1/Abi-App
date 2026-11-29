---
date: 2026-11-29
type: architecture
tags:
  - architecture
ai-first: true
project: "[[Projects/Abi App]]"
---

# Tasks

## For future agent

One section of the Abi App (single-file web app, source in `source/src/`, build with `source/tools/build.py`). Read with `graphify explain` before opening the files.

## Problem
Follow-up tasks with folders, message tasks, automations.

## Constraints
- Phone (≤ 820 px) and PC; pitch-black base; nav-bar glow look for buttons (add buttons stay solid).
- No phone numbers, e-mails or other contact data stored anywhere: deal names, ticket names and the HubSpot deal link only.
- Only add and fix; never remove a feature that was not named; never destroy data.

## Design
- script-06; data `followTasks_v1` (`tasks[]`, `doneAt` when completed).
- Round 83: hover copy icons (script-44) sit beside the Edit/Move/Delete buttons, never on them; phones show one Filters button; Owner box no longer cut off.

## Files
- `source/src/hub/script-06-tasks-and-scroll-nav.js`, `script-44-rowcopy.js`, `style-21-r83.css`

## Open Questions
- None recorded.
