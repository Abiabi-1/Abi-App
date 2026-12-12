# R215 - Day End desktop: "Needs you" strip, hour chart, customize layout

Owner picks (12 Dec 2026): desktop items 1, 3 and 7 from the suggestion list. Desktop only (not shown in the phone shell). Only adds; nothing existing is changed.

## 1. "Needs you" strip
- A card under the shift card in Day End (`#r215Needs`).
- Lists what is still open on the chosen day, each line with a count and a tap that jumps to the first matching hour (opens it):
  - entries with a deal name but no HubSpot link;
  - entries with a deal name and link but no stage;
  - tickets still running or paused (from the ticket registry);
  - hours already over inside the shift with no entry (today only, not on a day off, `hubOff`).
- Nothing open = one quiet "All clear" line. Refreshes by itself when entries change.
- Privacy: only counts and hour labels; no contact data stored or shown.

## 3. Hour chart
- A card (`#r215Chart`) with one bar per hour of the shift: number of entries in that hour (all four types). The current hour is marked, empty hours are drawn as a thin line.
- Click a bar: that hour opens and scrolls into view. Tooltip = hour + count.
- Switch Count / Tickets (ticket entries only).

## 7. Customize layout
- A "Layout" button in the Day End header opens a small list of the panels: Day and date, Shift, Needs you, Hour chart, Hours, Deal Stage Breakdown, Final Report, Period report.
- Each panel can be hidden (eye) and moved (drag, or up / down arrows). "Reset" restores the old layout.
- Stored on this device only (`hub_r215_layout`, not synced). Until it is used, the page is exactly as before (no flex, no order).

## Status (filled after the build)
See the end of this file.

## Status (12 Dec 2026)
- Done: all three features, in `fDay/script-33-r215-desktop.js` + `fDay/style-21-r215-desktop.css` (registered in `manifest.json` and `fDay/index.template.html`).
- Tested (headless Chromium, desktop 1400 px): `r215.test` - needs lines, chart counts, bar click opens the hour, Count/Tickets switch, page unchanged before Layout is used, hide a panel, move a panel, Reset. Regression r174, r192, r121, r181 pass. 4x CPU slowdown with 3,200 deals: Day End longest task 0 ms (PC), 65 ms (phone shell, where the new cards are hidden).
- Not done on purpose: nothing shows in the phone shell (you picked desktop only). Phone versions are separate picks.
- The layout choice is stored on this device only (not synced between devices).
- "Needs you" lines jump to the first matching hour; they do not fill the missing data for you.
- Not tested: a real browser window on your PC against real data; the empty-hours line only runs for today.
