# Round 120 – calls, WhatsApp and tickets are listed as what they are

Owner: tickets, calls and WhatsApp are not saved as tickets / calls / WhatsApp in the deal overview and All activities; everything is listed as a task.

## Cause
Since R111 a call / WhatsApp / ticket that carries a deal stage is read like a task (`eachTask`), so `deals()` put it into the deal's entries without saying which list it came from. The deal record (All activities) and the old deal pop-up showed every entry as "Task completed" / "Day End". The Tickets / Calls / WhatsApp filters and counts never saw them.

## Fix
- `eachTask` tells which list an entry came from (`tasks`, `calls`, `whatsapp`, `tickets`); `deals()` keeps it on each entry (`sk`).
- All activities (record page, side panel, counts, filters): a staged call shows as **Call**, WhatsApp as **WhatsApp**, a ticket as **Ticket** (stage kept as the tag); only real tasks show as Task. A call / WhatsApp that is also found by the call index is shown once, not twice.
- Old deal pop-up timeline: same labels.
- Nothing stored changes; old data is fixed on display.

## Status
(filled after tests)
