# Round 125 – interactive boxes: only the writing glows

Owner: I did not ask for the whole box to light up on interactive boxes – only the text. Especially in Day End.

## Cause
R122 gave interactive boxes the full What's-next look on hover: glow fill, edge line, outer glow **and** glowing writing. Only the glowing writing was wanted.

## Fix
- Hovering (a phone: pressing) an interactive box – deal card, task / ticket card, list row, tile, Day End entry / hour header / stat tile / activity row – now makes **only its writing glow**. No fill, no edge, no outer glow. Still only the one box under the mouse, each item separately.
- The coloured glow that the card hover lift (R117) added around a card / entry is removed too; the card still rises 2 px with a plain dark shadow.
- Containers still do not light their writing. Cursor glow rules are unchanged (none in Day End; much lighter on interactive boxes elsewhere).
- The What's next boxes keep their own look (not part of this change).

## Status
(filled after tests)
