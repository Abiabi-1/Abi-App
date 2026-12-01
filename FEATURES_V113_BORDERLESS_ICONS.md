# Round 113 – WhatsApp, tick and e-mail icons: no borders, glow when toggled

Owner: the WhatsApp, tick and e-mail icons should not have borders; they should just glow when toggled, like the other buttons.

## What changes
- **No border, no box, no fill** on the icon buttons: the WhatsApp and e-mail marks and ticks on Day End entries, the WhatsApp / e-mail / tick filter icons at the top of Day End, the contact icons and ticks in Quick Add and the hub, and the ticks on Deals cards. Off = just the dim icon.
- **Toggled on = the icon glows** (green when confirmed, red when "not possible"), no frame around it. This also covers the small "Already in Closed Won All" tile (it is a tick button).
- Same size and tap area as before; nothing else is restyled (chips, filters and other buttons keep their look). Phone ≤ 820 px and PC, dark only.
- One shared style (the Round 112 glow sheet), so it applies everywhere at once.

## Status
- Done: the WhatsApp / e-mail marks and ticks on Day End entries, the filter icons at the top of Day End, the contact icons and ticks (Quick Add, hub) and the Deals-card ticks now have no border, box or fill. Off = dim icon; on = the icon glows (green confirmed, red not possible). The Closed Won All tile follows the same look. Built and deployed.
- Tested (fake cloud, PC + phone width): `r113.test` ALL OK (computed border 0, transparent fill, no box shadow when off; glow only when on; Closed Won All tile; Deals-card ticks). `r112` (glow check updated to the new glow), `r111`, `r109`, `r98`, `r97`, `r93`, `r91`, `r88`, `r85` pass.
- Not done / not verified: the Quick Add contact-row icons and the hub ticket ticks use the same rule but were not checked one by one; the glow is a soft halo around the icon (not a box). Not tested on a real iPhone or the real cloud.
