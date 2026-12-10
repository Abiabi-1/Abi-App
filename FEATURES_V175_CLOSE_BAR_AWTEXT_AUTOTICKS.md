# R175 - no long Close bar, "Already in Closed Won All" written out, auto ticks

## Asked
1. The long Close bar next to Quick Add (other sections) goes; a simple close button like Day End.
2. "Already in Closed Won All": the tick tile becomes the written words, same design, glows when on.
3. Writing that a message / WhatsApp / email is being sent switches the matching button on in Quick Add before adding.
4. A deal that is already in Closed Won All switches that button on by itself when it autofills.

## Done
- Close bar: Day End / Won Deals (`.qa-tab[aria-expanded=true]`) and Deals / Tickets / Lost Deals (`.ld-qa.open .ld-qatab`) hide the tab while open; the panel's own ✕ closes it. (`style-38-r112.css`, `style-55-r173-base.css`)
- Written button: `.aw-btn` shows "Already in Closed Won All"; dim when off, green glowing writing when on (`style-38-r112.css`, `fDay/script-02`).
- Auto ticks: `autoMk` (`fDay/script-21-reach.js`) switches the WhatsApp / Email tick on (or the cross for "unable to ...") from the note; "sent a message" counts as WhatsApp (`MK_RX`, script-02, so the entry list marks follow the same words). Clearing the note switches auto ticks off; a tick tapped by hand is never changed.
- Autofill: a deal whose stage autofills to Closed Won All switches "Already in Closed Won All" on (`fDay/script-02`); switching it off by hand sticks.

## Status
- Tested: `r175.test` (close bars in 4 sections, ticks from note, manual wins, written button, autofill), r174, r134, r113, r111 pass (r134 / r113 expectations updated to the new behaviour).
- Not tested: real iPhone; "message" is read as WhatsApp (not SMS) because that is the wording asked for.
