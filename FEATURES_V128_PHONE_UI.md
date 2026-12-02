# Round 128 – phone UI improvements (design stays the same) + Day End time slots stay closed

Status of this file: draft. The owner picks from the suggestions below; the picked ones are added under "Picked" and implemented.

## Asked directly: Day End time slots closed until their time
- Future hour slots are **closed** when Day End opens; **the slot opens by itself when its time hits** (the current hour opens at the hour change); a slot you open yourself stays open until you close it; slots you closed stay closed. Past hours are closed unless you open them. Especially on a phone, no long page of open slots.
- Nothing is lost or hidden: the slot's header still shows its entry count / section chips, and the Quick Add and the Add buttons still work for any slot (adding an entry to a slot opens it).
- Open / closed state is remembered per day on the device (not synced), and "Open all / Close all" stays as is.
- Assumptions to confirm: the slot that is "now" opens by itself only the first time its hour starts while the app is open; your own open/close choice always wins over the automatic one.

## Suggestions (researched with the UI/UX plugin guidance: touch size and spacing, progressive disclosure, mobile keyboards, undo over confirmation, gesture conflicts, loading feedback, safe areas)
(see the chat message; picked items are listed below)

## Picked
(none yet)

## Status
(filled after tests)
