# R177 - icons switch on by themselves, ticks only by hand

## Asked
WhatsApp icon, WhatsApp tick, Email icon, Email tick are 4 separate buttons. The WhatsApp / Email icons switch on by themselves from the note; each tick is set only by the user.

## Done
- Removed the R175 auto-setting of the confirmation ticks (`autoMk`, fDay/script-21-reach.js). The icons still light from the note (also "sent a message").
- Tapping an icon no longer toggles the tick; each tick toggles on its own (empty, ✓, ✗, empty).
- Test r175 rewritten for this; r134, r113 pass.

## Status
- Done and tested headless. Not tested on a real iPhone.
