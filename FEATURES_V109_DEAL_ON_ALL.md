# Round 109 – deal name + HubSpot link on Calls, WhatsApp and Tickets

Owner: "Allow me to put deal name and HubSpot link to calls, WhatsApp and Tickets as well, otherwise I am unable to track them properly."

## What changes
- **Support Calls, Whatsapp Inquiries and Tickets Attended** (Day End hour blocks **and** Quick Add) get two optional boxes: **HubSpot deal link** and **Deal name** (deal names suggest from your known deals). The existing boxes stay exactly as they are.
- Nothing typed in the new boxes → the entry is saved exactly as before (plain text).
- With a deal name and/or link → the entry also remembers them: the deal name shows first in the entry and in the report line; the link shows as a ↗ button on the entry (opens the HubSpot deal) and is added to the report only if "link in report" is on, exactly like Tasks.
- Calls and WhatsApp with a deal name or link count on that deal everywhere the app already reads them (deal record timeline, call history / best hour, "Calls today" lists, tickets list). With a link they use the same deal key as tasks.
- **Edit** loads all boxes back; saving updates the entry.
- Privacy unchanged: only a HubSpot link is kept in the link box (phone numbers / e-mails are cut out, as for Tasks); the privacy sweep keeps the link.
- Phone ≤ 820 px and PC.

## Status
- Done: Calls, WhatsApp and Tickets (Day End hour blocks and Quick Add) have the two new optional boxes; entries keep the deal name and link; Edit loads them; the link shows as a ↗ button; report line carries the deal name.
- Tested (fake cloud, PC + phone width): `r109.test` ALL OK – boxes present, saved with deal + link, plain entry unchanged, ticket and WhatsApp saved, entry display + report, edit round-trip and update, phone number in the link box not stored, call history reads the entries, Quick Add boxes. `r100`, `r105`, `r106` still pass; phone layout checked by screenshot (boxes stack like Tasks, no overflow).
- Not done / not verified: the deal record page finds these entries by deal name (as before for calls / WhatsApp); a link-only entry without a deal name is saved with the link but is not matched to a deal by the link alone. Old entries are not changed. Not tested on a real iPhone or the real cloud.
