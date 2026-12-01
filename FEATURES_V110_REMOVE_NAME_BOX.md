# Round 110 – remove the "Deal / ticket name" box from Calls and WhatsApp

Owner: the Deal / ticket name box is only needed in Tickets.

## What changes
- **Support Calls**: boxes are now HubSpot deal link · Deal name · Reason. **Whatsapp Inquiries**: HubSpot deal link · Deal name · Inquiry. (Day End hour blocks and Quick Add.)
- **Tickets Attended** is not touched (HubSpot deal link · Deal name · Type · Description) – the ticket name stays where it is needed.
- Nothing already saved is changed or deleted. Editing an old call / WhatsApp entry that was saved as "Name: text" puts the name into **Deal name** and the text into **Reason / Inquiry**, so nothing is lost.
- A call or WhatsApp with no deal name and no link is saved as just its reason / inquiry (as plain text).

## Status
- Done: the Deal / ticket name box is gone from Support Calls and Whatsapp Inquiries (Day End hour blocks and Quick Add); Tickets unchanged. Old "Name: text" entries edit into Deal name + Reason / Inquiry. Built and deployed.
- Tested (fake cloud, PC + phone width): `r109.test` updated and ALL OK (box lists, save, plain entry, edit round-trip, old-entry edit mapping, privacy); r100 and r105 pass; r88 passes alone (flaky when run in parallel).
- Not done / not verified: an old call saved as only a name (no colon) now edits into the Reason box instead of Deal name. `behaviour.test` errors in this container on the previous build too, so it was not used. Not tested on a real iPhone or the real cloud.
