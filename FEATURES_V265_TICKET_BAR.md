# R265 - Ticket hour: faint purple pulsing bar at the goal line, counts as an upgrade

Owner request (15 Dec 2026): a faint purple glowing bar at the same level as the goal line, pulsing, counting as an upgrade. One ticket minimum per hour does this.

## Behaviour
- Hour chart (all modes): an hour with at least 1 ticket entry, or 15+ minutes of ticket time (R264 rule), gets `.r215-tg` - a faint purple (ticket colour) glowing bar from the bottom up to the goal-line height (`max(1, goal)`), slowly pulsing (`r265Tg`, still under Reduce Motion). The hover card says "Ticket hour - counts as goal".
- Such an hour is also drawn as a met-goal bar (`hit`), so "met in X of Y" counts it.
- Upgrade: in `fDay/script-34-r258-orbit.js` `ghCount()` (hours that reached the goal, which sets the rocket tier T and the moon rings) counts ticket hours (`tkHit`). Adding a ticket entry into a ticket hour runs the goal show (bar-to-rocket, tier from `ghCount()`) even when the normal goal is not reached.
- Files: `fDay/script-33-r215-desktop.js`, `fDay/style-21-r215-desktop.css`, `fDay/script-34-r258-orbit.js`.

## Not changed
Ticket timer, entries, other goal rules, Week view, phone shell chart (desktop chart only, as before).

## Status
- Done: purple pulsing bar to the goal line on ticket hours, counted as met, counted in the upgrade tier (`ghCount`), goal show fires on adding a ticket into a ticket hour.
- Tested (headless, desktop chart): new test r265 (bar present only on the ticket hour, pulse animation, height equals goal line, counted as met, no errors) + screenshot checked; r215, r251, r258, r259, r264 pass.
- Not tested: the rocket show actually firing from a ticket entry (code path only, not run); a 15-minute-only hour (no ticket entry); phone shell (chart is desktop only); real iPhone.

- Follow-up: the purple bar now has the same width, centring and corner radius as the normal bar (max 30 px). Checked on a screenshot.
