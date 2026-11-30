# Round 98 – white pill, tidy deal cards, Quick Add look everywhere, moon Quick Add that does not block the page

Dark only. Phone (≤ 820 px) and PC. Atoms styled once (see `DESIGN_ATOMIC.md`).

## Fixes (owner, 30 Nov 2026, photo of Deals)
1. **White pill around the previous section's tab.** It is the browser's own keyboard-focus ring (white + blue) on the tab you used last. Round 97 removed it everywhere in the hub; this round makes sure it can never show: an outline kill in the very first style of the page, and every top-bar / bottom-bar button is un-focused right after it is clicked. (If you still see it, reload once – the app shows "Update now" when a new version is online.)
2. **Best-time icon missing on deals.** My Round 93 chip style painted over the small clock icon. The icon is back (glows when it is a good time to call), same on every card.
3. **Deal cards messy / things overlapping / dots in different places.** Every deal card now has a fixed grid, the same on every card, nothing can overlap:
   - row 1: name (left) · days in stage · best-time clock (right, always the same spot)
   - row 2: "stuck" badge (only when stuck), always under the name, never beside it
   - row 3: HubSpot / WhatsApp / e-mail buttons, one row, same size and spacing
   - row 4: plan / price / tags / follow-up chips, wrap inside the card
   - row 5: "Move to…" full width
4. **Quick Add in Deals, Tickets and Lost Deals** gets the Day End Quick Add look: black filigree panel, no border, soft glow edge, glowing title and close button, glowing black inputs, filled pulsing "Add" button.
5. **Moon-hold Quick Add (Day End Quick Add on any page).** It no longer covers the page. It opens as a side panel (phone: a bottom sheet about two thirds high) and the rest of the page stays fully usable: click, type, scroll, switch sections. No dimming, no click-outside-to-close; close it with its Close button or Esc. The nav bar stays visible.

## Status
Built 30 Nov 2026: `hub/style-32-r98.css`, early `#hubFocusKill` style in the page head (also injected into both pages), edits in `script-63-moonhold.js` (moon sheet), `script-86-r97.js` (blur nav buttons after a click), `style-28-r93.css` (clock icon no longer painted over). Test `r98.test` (PC + phone) passes; r83, r85, r86, r87, r88, r91, r92, r93, r97, check pass (r88 and r91 failed once under parallel load and passed alone).

**Done and tested:** deal card grid (nothing overlaps or leaves the card, clock icon on every card and in the same place), Deals Quick Add look, moon Quick Add covers only its panel (PC right side, phone bottom sheet), the page behind stays usable and the panel stays open, Close restores the layout, focus-ring kill is in the page.
**Done, checked by screenshot only:** Tickets and Lost Deals Quick Add use the same rule as Deals (opened Deals only in the test); the "stuck" badge row (placed in the grid, but no stuck deal was in the test data).
**Not reproduced:** the white pill. I could not make it appear in my tests; the explanation above (browser focus ring) is the likely cause and is now blocked three ways. If it still shows after a reload, send a screenshot and tell me what you pressed just before.
**Not tested:** a real iPhone; the Tickets and Won Deals cards (only Deals cards were rearranged).
