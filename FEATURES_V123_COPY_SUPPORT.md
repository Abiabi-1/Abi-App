# Round 123 – copy deal name and HubSpot link from calls, WhatsApp and tickets

Owner: from entered calls, WhatsApp and tickets I cannot copy the deal name and HubSpot link; I can with tasks.

## Cause
The hover / tap copy buttons on an entry (`script-17-copy-emails`) only knew a deal name and HubSpot link for tasks. A call / WhatsApp / ticket was treated as plain text (only Reason / Inquiry / Description / Everything), and the HubSpot-link button was limited to tasks.

## Change
- A call, WhatsApp or ticket entry that has a deal name and / or a HubSpot link now shows the same **Deal name** and **↗ HubSpot link** copy buttons as a task (hover on PC, the copy icon on a phone). Plain-text entries without them are unchanged.
- Nothing stored changes.

## Status
- Done and tested (`r123.test`, PC + phone, made-up data): calls / WhatsApp / tickets entries with a deal name and link offer Deal name + HubSpot link copy like tasks; plain-text entries unchanged; r109, r111 OK.
- Not verified: the actual clipboard write, a real iPhone.
