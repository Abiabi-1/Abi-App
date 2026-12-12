# R224 – "Update now" button

## Problem
The Update now button was a flat rectangle that gave no sign that it had been tapped.

## Done
- Same look as the Add button: borderless, glow in the chosen colour, black bar (`hub/style-61-r224-update.css`, included as `hubR224`), press shrink, hover glow, 44 px high.
- Answers the tap at once: the button becomes "Updating…" with a pulsing glow and cannot be tapped twice (plus a short vibration where supported), then "Updated ✓" (green) and the page restarts. If clearing the old copy takes longer than 9 s it restarts anyway (`tools/build.py`, boot script).
- Same refresh steps as before (service worker + old copies cleared, then reload).
- Test `appupdate.test.cjs` now also checks the immediate "Updating…" state.

## Status
- Done; tested headless (appupdate test). Not tested on a real iPhone.
- The bar of a page already open keeps the old button until that page is reloaded once.
