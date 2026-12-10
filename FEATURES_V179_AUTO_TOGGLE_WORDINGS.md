# R179 - auto toggle understands many more wordings

## Asked
"Sent them an email." (with a full stop) and other variations must switch the Email / WhatsApp icon on by themselves.

## Done
- `MK_RX` / `MK_RED` (fDay/script-02-day-main.js) rebuilt from word lists; used by Quick Add icons and the entry list alike.
- Green now also for: sent/send/messaged/texted/replied/wrote/forwarded/shared ... email / e-mail / e mail / mail / gmail / outlook; "emailed", "mailed"; "email sent / done / delivered"; WhatsApp spellings (whats app, watsapp, wa, wapp, wtsp), "WhatsApp message sent", "sent over WhatsApp", "texted them", "sent them a text". Full stops and capitals no longer matter.
- Red also for: no / not on / doesn't have WhatsApp, WhatsApp not available, email bounced, invalid / wrong email.
- Plans ("will whatsapp tomorrow", "need to email them") stay off.
- I could not reproduce the exact failing sentence: "sent them an email." already worked in the old rule, so tell me the exact text if one still does not switch.
- Test r175 checks 18 wordings; r134, r113 pass.

## Status
- Done and tested headless. Not tested on a real iPhone.
