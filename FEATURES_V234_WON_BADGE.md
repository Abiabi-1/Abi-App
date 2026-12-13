# R234 – Won Deals number in the side menu
Problem: the menu number was computed from the Day End entries while Day End was open (132) but from the Won Deals list otherwise (58).
Fix: `updateBadge()` (hub/script-03-hub-sync.js) always uses `hubLib.won()` = the Won Deals page list, so the menu number equals the page in every section.
## Status
Done. Test r234 below. Not tested on a real iPhone or against the real cloud.
