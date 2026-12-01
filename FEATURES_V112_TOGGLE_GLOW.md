# Round 112 – small "already in Closed Won All" toggle + glowing toggled buttons

Owner: the "Already in Closed Won All" button is too big with all that text and does not always work. Keep only a toggle button; on hover it says "Already in Closed Won All". Every toggled-on button should glow – WhatsApp, e-mail, the ticks, the others too.

## What changes
1. **Small toggle.** The long text button is replaced by one small tile (same size and look as the tick buttons next to entries). No words on it. Hover / long-press shows "Already in Closed Won All" (tooltip + screen-reader label). Off = dim tick, on = glowing tick. It is on Tasks, Calls, WhatsApp, Tickets, in the Day End blocks and in Quick Add.
2. **Reliability fixes.** The tile's on/off state now lives in one place and is re-drawn after anything that rebuilds the form (hour change, saving, editing, switching type in Quick Add, changing stage or plan). Turning the stage away from Closed Won All clears it. Covered by a test for all four sections in both places, including a rebuild in the middle.
3. **Glow for every toggled-on button** (one shared style, also given to the Day End and Won Deals pages):
   - WhatsApp / e-mail marks and ticks: green glow when confirmed, red glow when not possible (Day End entries, Deals cards, Quick Add contact row, hub tickets).
   - Contact chips (WhatsApped / Emailed …), filter toggles, the new Closed Won All tile: soft glow in the theme colour.
   - Nothing else is restyled; buttons that are off look as before.
- Phone ≤ 820 px and PC. Dark only.

## Status
- Done: small "Already in Closed Won All" tile (no words, tooltip + label "Already in Closed Won All", same size/look as the tick buttons) on Tasks, Calls, WhatsApp, Tickets in the Day End blocks and Quick Add; one shared glow style for toggled-on buttons (green / red ticks and marks, contact chips, filter toggles, the new tile, any `aria-pressed` button), also given to the Day End and Won Deals pages. Built and deployed.
- Tested (fake cloud, PC + phone width): `r112.test` ALL OK – tile hidden until Closed Won All, small and wordless, tooltip/label, glow when on, survives a rebuild of the blocks and a plan change, cleared by another stage, saved with / without the tick, Quick Add tile on all four types and kept when switching type and back, WhatsApp tick glows green and the off state does not; layout check: no overflow in the stage row, tile 32 px. `r111`, `r109`, `r106`, `r105`, `r103`, `r102`, `r101`, `r100`, `r99`, `r98`, `r97`, `r93`, `r92`, `r91`, `r88`, `r87` pass; `r85` passes alone (failed once in a parallel run).
- About "not functioning at times": I could not reproduce a failure in any of these cases; the old long button wrapped over several lines and was hard to hit, and its state is now drawn from one place after every rebuild. If it still misbehaves, tell me which section and what you did.
- Not done / not verified: the glow was checked on the Day End ticks and the new tile by test; the hub-side ticks (Deals cards, Quick Add contact row) share the same style but were not individually checked. Not tested on a real iPhone or the real cloud.
