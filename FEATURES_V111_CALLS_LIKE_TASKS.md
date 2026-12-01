# Round 111 – Calls, WhatsApp and Tickets work like Tasks (deal link/name, stage, "already won")

Owner's request (summary): the "Use last details" help, link ↔ deal-name recognising, and deal-stage updating that Tasks have must also work for Calls, WhatsApp and Tickets; plus a new button for deals that were **already** in Closed Won All, so they do not go into the Won Deals tracker.

## What changes
1. **Recognise link ↔ deal name.** In Calls, WhatsApp and Tickets (Day End hour blocks and Quick Add): typing / pasting a known HubSpot link fills the deal name; typing a known deal name fills the link; the "Already in Deals · Use last details" bar appears (stage from the last entry); pasting text in the link box keeps only the link (a phone number is never stored). Same rules as Tasks. Boxes now: **HubSpot deal link · Deal name · (Reason / Inquiry / Type + Description) · Deal stage**.
2. **Deal stage from Calls / WhatsApp / Tickets.** The stage row (stage, plan, billing, price, registers) is added to these three sections. A call / message / ticket with a stage updates the deal exactly like a task: Deals board stage, Lost / Churn list, contacts, "merged into deal" notice. Entries without a stage behave as before.
3. **"Already in Closed Won All" button** (shown when the stage is Closed Won All; at the bottom of the stage row, in Calls, WhatsApp, Tickets **and Tasks**). When ticked the entry is not added to the Won Deals tracker (that stays for new wins) and is not counted in the Won numbers (they follow the tracker); the deal is still shown as Closed Won All in Deals. Without the tick, a Closed Won All stage on a call / message / ticket goes to the tracker like a task does. The report line says "Already in Closed Won All". Edit keeps the tick.

## Decisions I made (tell me if you want them different)
- The button is also on **Tasks** (same stage row), not only on Calls / WhatsApp / Tickets.
- A Closed Won All call / WhatsApp / ticket **without** the tick becomes a new Won Deals tracker deal (like a task).
- Old entries are not changed; a call or ticket with no stage is exactly as before.

## Status
- Done: all three parts, in the Day End hour blocks and Quick Add. Built and deployed.
- Tested (fake cloud, PC + phone width): `r111.test` ALL OK – link ↔ name recognising and the "Use last details" bar in Calls, WhatsApp and Tickets; stage row and the already-won button on Tasks, Calls, WhatsApp, Tickets; a stage on a call / WhatsApp / ticket becomes the deal stage; a ticked Closed Won All entry stays out of the Won Deals tracker (and out of the Won numbers) while an unticked one goes in; edit keeps stage and tick; report line. `r109` (updated), `r105`, `r106`, `r100`, `r101`, `r102`, `r99`, `r98`, `r97`, `r93`, `r92`, `r91`, `r88`, `r87`, `r85` pass.
- Fixed on the way: the clean-up of old app lines (R103) now keeps the original order among that hour's entries, so a swept stage is not overridden by a later entry of the same hour.
- Tests made time-proof: `r103` (data sits in the 08:00 hour; it failed before 08:00 and at a month change) now fixes the clock.
- Not done / not verified: `r86` "dropping it on another column" (phone) fails right now on every build including R105, so it depends on the time of day and is not from this round; I did not fix it. `r83`, `check` and `hourly` printed no result in the batch, so they were not confirmed. The Won Deals page's own add form was not changed. A Closed Won All call / ticket without the tick creates a tracker deal with the call text as its note. Not tested on a real iPhone or the real cloud.
