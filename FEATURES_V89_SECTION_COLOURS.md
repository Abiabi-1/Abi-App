# Round 89 – the original section colours, as glows (Day End + Quick Add)

Request: bring back the colours used before for Tasks, Calls, WhatsApp, Tickets and Other; the current design glows in them, in Quick Add and in Day End. Nothing else changes.

Colours taken from the earlier version (same values as then): Tasks green `#4ade80`, Calls red (theme red), WhatsApp amber `#fbbf24`, Tickets purple `#a78bfa`, Other pink `#ec4899`.

## Adjustment (owner, 30 Nov 2026, with the reference photo)
- **Day End:** the box border is no longer coloured. Only the name part (icon tile + title) is in the section colour. Hour-header counters back to how they were.
- **Quick Add:** the types look as before (neutral) until one is selected; the selected type then glows in its own colour instead of red.

## Status
Done; checked by screenshot (PC and phone, dark) and by the computed colour of the selected type for all five (green, blue, amber, purple, pink). Tests below. Not checked: light mode by screenshot, a real iPhone.

## Adjustment 2
Support Calls uses the theme red (as in the reference photo). Icon tile and the selected Quick Add type are borderless: glow only. Checked by screenshot, PC and phone (dark); r85/r86/r88/check re-run below.
