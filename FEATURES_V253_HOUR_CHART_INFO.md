# R253 - Hour chart: info line, blended glow, goal glow, week numbers

## What changed (owner request)
1. **No pop-up:** the hover details (hour, total, count per type with its colour, usual vs today, goal, "not reached yet" etc.) now show on the header line of the chart, next to the title. Nothing is covered. When nothing is hovered the line shows the day total.
2. **Blended glow:** the rectangular glow behind a hovered bar came from the app-wide button hover glow; it is replaced by a soft round glow under the bar.
3. **Goal reached:** a bar that reaches the goal has a soft glow (always on).
4. **Goal line:** a faint glowing line, always visible (a little brighter when you hover the chart).
5. **Week map:** every cell now shows its average number (not only today's row); empty cells stay blank.

## Not changed
Colours, stacking on hover, Show usual, goal stepper, Count / Tickets / Week switch.

## Status
- Done: `fDay/script-33-r215-desktop.js`, `fDay/style-21-r215-desktop.css`.
- Tested: `r251` (updated for the info line and week numbers), `r215`, `r191` pass; screenshots of hover and week view checked. `r122` has one failing check about Deals stage colours; it fails the same way on the previous build, so it is not from this change.
- Not tested: real iPhone (chart is desktop only), real cloud. The week map only has numbers where days with entries exist (older days with no data stay blank).
