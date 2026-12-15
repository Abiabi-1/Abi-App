# R266 - Ticket time pop-up on Start / Pause / Finish, and a rocket for every finished ticket (+ R267 copy-button font)

Owner request (15 Dec 2026): when starting, pausing or finishing a ticket, show a small pop-up (phone and desktop) to pick the start / pause / finish time. A setting can switch it off, but it is ON by default. Finishing a ticket plays the rocket animation at the matching tier; every ticket upgrades one tier.

## 1. Time pop-up
- Where: `fDay/script-31-r181-tickets.js`. The Start, Pause and Finish buttons (`start()`, `pause()`, `finish()`) first open the existing time dialog `ask()` (same look as the clock dialog, R183/R186) with the time set to "now". Save runs the action at that time; Cancel does nothing (the ticket is not started/paused/finished).
- Rules reused from the chip editing: not in the future; pause/finish not before the start of the running part; start not before the previous part of the same ticket.
- Titles: "Start at", "Pause at", "Finish at". Small box: one time field + Cancel / Save. Enter saves, Esc cancels. The field is selected so it can be typed over.
- Phone (<= 820 px): the same box as a small card at the bottom of the screen, above the keyboard area, never covering the ticket form. Desktop: small centred box. Same classes, one atom.
- Not used for: Continue, Continue later, Reopen (not asked for). The chips (tap Start/Pause/Finish time) keep working as now.
- Setting: Settings > the Quick Add / Tickets area gets one switch "Ask for the time on Start / Pause / Finish" (key `hub_r266_tkask`, default ON, synced like the other settings). OFF = buttons act immediately as today.

## 2. Rocket on Finish
- On `finish()` (after the time pop-up) the R258 rocket show runs through `window.__r258.go()`.
- Tier = number of tickets finished on that day (1st finished = T1, 2nd = T2 ... capped at T8, the highest tier that exists). So each finished ticket is one tier up. It restarts the next day.
- It launches from the ticket's hour bar in the chart (purple ticket bar when visible), otherwise from the Finish button / ticket strip. If the moon is not in view the page scrolls to it first (R261 behaviour). Phone shell: falls back to the old short flight like other entries.
- Sound, moon ring, trail and tier look are the existing ones (R259-R263). Respects the Rocket settings card (`hub_r126_cfg`: sound / reduced motion) and days off.
- Finishing from the chip (edited finish time) or "Reopen then finish" counts again only if the ticket had not been finished before that day (no double count for the same ticket id).

## Files
`fDay/script-31-r181-tickets.js` (pop-up + finish hook), `fDay/style-19-r181-tickets.css` (small/phone placement), `fDay/script-34-r258-orbit.js` (a `ticket` kind entry in `go()` with tier from the count), `hub/script-96-r126.js` or the Quick Add settings card (the switch), test `r266`.

## Questions I am assuming (tell me if wrong)
1. Tier = tickets finished that day (not the hour's ticket count).
2. Pop-up applies to Start, Pause and Finish only.
3. Cancel really cancels the action.

## R267 - copy buttons (added by the owner in the same message)
- Copy buttons that select the text of a visible box (Quick Add) and use the browser copy command only gave plain text, so the Segoe UI font never applied. `hub/script-112-r214-plaincopy.js`: any copy within 1 s after a button press now writes plain + formatted text; copying by hand (Ctrl+C / selecting) stays plain as before.
- The formatted text carries a font name only, never a font size (`<span style="font-family:...">`), so the place you paste keeps its own size.

## Decision on question 3 (Cancel)
Implemented as: Cancel (or tapping outside the box) closes it and does NOTHING - the ticket is not started / paused / finished and the form keeps what you typed. Open for discussion: see the reply.

## Status
- Done: time pop-up on Start / Pause / Finish (not on Continue, Continue later, Reopen); small box on desktop, bottom card on phone; Settings card "Ticket times" (`hub_r266_tkask`, default ON, synced); rocket on Finish with tier = tickets finished that day (cap T8); R267 copy fix.
- Tested (headless Chrome): new test r266 (pop-ups, Cancel, Save, tier 1 then tier 2, switch off, copy output); r181, r183, r185, r186, r214, r216, r123, r126, r258, r261, r264, r265 pass. The old ticket tests r181/r183/r185/r186 now switch the pop-up off first because they press the buttons directly. Screenshots of the pop-up on desktop and a 390 px phone width checked.
- Not tested: a real iPhone; the clipboard writing itself on a secure page (the test page is not a secure context, so I checked what the copy handler writes, not what Word/Docs shows after pasting); the rocket on the phone shell (falls back to the old short flight like other entries); the rocket when the finish hour bar is not on the chart.
