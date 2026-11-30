# Round 94 – text boxes and date boxes: back to the black glowing look, borderless

Request: the boxes looked better before Round 93 (black with a glow); the Round 93 fill looked grey. Only text boxes and date selectors; borderless.

## What changes
- Text boxes, text areas and date / time / month boxes: pure black fill (no grey), no border, a soft red glow around them plus a faint inner glow. Focus glow (Round 91) stays stronger.
- Drop-down boxes (select) are no longer touched by the Round 93 rule (they keep their earlier look).
- Phone and PC, hub and both pages. Dark only.

## Status
Done 30 Nov 2026 in `hub/style-28-r93.css` (rule 4 replaced). Checked by screenshot (PC, Day End): black boxes, no border, soft red glow. Tests r93, r91, r92, r87, r88, check pass. Not checked: phone screenshot of the boxes, a real iPhone, light mode. Drop-down (select) boxes keep their earlier bordered look, as asked ("text boxes and date selectors" only).

## Round 94b (owner, 30 Nov 2026)
- **Glow when selected:** at rest a text / date box is black, borderless, with only a faint glow; when selected (cursor in it, or its picker open) it glows fully, like before.
- **Smart text suggestions:** the suggestion list gets the same black glass, glow rows and no border as the pickers. In our tests (PC, notes box and Quick Add notes) picking a suggestion already closes the list straight away and it does not reopen; if it stays open for the owner somewhere, we need to know where (which box / which screen) – not reproduced.
Status 94b: done and checked by computed style (rest glow 0.10, selected 0.62) and tests r93, r91 (passed alone; failed once in a parallel run), r92, r87, r88, check. Smart-text list restyled; the "does not close" problem was NOT reproduced (it closes on pick in our tests). Not checked: phone, real iPhone.
