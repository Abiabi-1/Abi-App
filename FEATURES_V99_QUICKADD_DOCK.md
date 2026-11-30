# Round 99 – Quick Add that docks (nothing overlapped), closes with the moon, no old pull tab

Dark only. Phone (≤ 820 px) and PC. Same behaviour as the Day End section and the left navigation menu.

## What changes (owner, 30 Nov 2026)
1. **Docks instead of overlaying.** When a Quick Add opens (the moon-hold one on any page, and the Deals / Tickets / Lost Deals ones), the top bar, the notice bar and the whole page shrink to make room, exactly like the left navigation menu does. The panel sits in the freed column, so it never covers the navigation bar or anything else. Everything stays usable. On phone the page shrinks above the panel and the panel sits above the bottom bar.
2. **Hold the moon again to close it.** Holding the moon while the Day End Quick Add is open closes it (also on the Day End page).
3. **Old pull tab replaced.** The Quick Add tab in Deals, Tickets and Lost Deals now looks like the Day End one (edgeless glow, no solid red fill).
4. Closing puts the page back to full size; the panel stays open while you work in the page.

## Status
Built 30 Nov 2026: `hub/style-33-r99.css`, `hub/script-87-r99.js` (measures the open panel and shrinks the bar / notice bar / page, 160 ms poll), `script-63-moonhold.js` (hold again = close; phone sheet above the bottom bar, 58 vh). Test `r99.test` (PC + phone) passes; r85, r86, r88, r91 (failed once under parallel load, passed alone), r92, r93, r97, r98, check pass.
**Done and tested:** moon Quick Add docks (bar and page end where the panel starts; phone: page above the sheet, sheet above the bottom bar), hold the moon again closes it and the page is back to full size, Deals Quick Add docks the same way and restores on close, Deals pull tab has the Day End look. Checked by screenshot (PC, Tasks page).
**Checked by shared rule only:** Tickets and Lost Deals Quick Add (same panel class, only Deals opened in the test). Holding the moon on the Day End page itself closes it (code path added, not opened in the test).
**Not tested:** a real iPhone; very narrow PC windows (under about 900 px the panel takes most of the width).
