# Round 89 – the original section colours, as glows (Day End + Quick Add)

Request: bring back the colours used before for Tasks, Calls, WhatsApp, Tickets and Other; the current design glows in them, in Quick Add and in Day End. Nothing else changes.

Colours taken from the earlier version (same values as then): Tasks green `#4ade80`, Calls blue `#6d9bff` (light mode `#3b6fe0`), WhatsApp amber `#fbbf24`, Tickets purple `#a78bfa`, Other pink `#ec4899`.

## What changes (colour and glow only)
- **Quick Add → "What is it?":** each type (Task, Call, WhatsApp, Ticket, Other) is drawn in its colour with a soft glow; the chosen one glows strongest.
- **Day End, each section:** icon tile (black, coloured ring and glow), title, and the card edge glow in the section colour.
- **Day End, hour header counters** (Tasks 1 · Calls 1 …): same colours with a glow.
- Phone and PC, dark and light. New file `fDay/style-16-r89-colors.css`; no script or data changes.

## Status
Done and checked by screenshots (PC 1280 and phone 390, dark). Tests r85, r86, r88, check pass (r85 had its known flaky phone "Top" check once, passed on rerun). Not checked: light mode by screenshot, a real iPhone. Won Deals page has no coloured types, so it is unchanged.
