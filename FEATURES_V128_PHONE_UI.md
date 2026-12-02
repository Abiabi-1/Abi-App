# Round 128 – Day End hour boxes stay closed until their hour + phone look suggestions

## 1. Day End hour boxes (done)
Owner: the hour boxes in Day End that open and close should stay closed until their time hits, unless I open them myself – especially on a phone. Holding an hour in Quick Add (the shortcut to that time slot) must open it.

Found: the page file carried a pre-drawn copy of the hour list with the hours 9am–7pm baked in as OPEN. The first draw took that copy as "what you had open", so every fresh start opened 9am–7pm. On a phone a second script folded only empty hours, so hours with entries stayed open too. During the day the clock also opened each new hour without ever closing the one that had passed, so open hours piled up.

Now:
- Start: only the current hour is open; past and future hours are closed.
- When the hour changes the new hour opens by itself and the one that passed closes again (unless you opened it yourself).
- Tap an hour to open / close it: your choice is remembered for that day on this device (also after a reload) and always wins over the clock.
- Holding an hour (or a type) in Quick Add jumps to it **and opens it**; adding an entry opens its hour; jumping from search / reach also opens it – these count as "you opened it" and stay open.
- The phone's old "fold empty hours" step no longer overrides an hour you opened or closed.

## 2. Phone look – the big update (owner's picks, 2 Dec 2026)
Owner: "my UI is way too complicated right now; a phone UI is supposed to look very simple. Make it a big update. Keep the design; desktop gets the same where it fits."

### Picked (all 12 from the first list)
1. **Depth** – cards get a faint top highlight and deeper shadow on black (phone and desktop).
2. **Bottom-sheet feel** – Quick Add and pop-ups become real bottom sheets on a phone: drag handle, rounded top, swipe down to close, they follow the keyboard and never cover the box being typed in.
3. **Thumb zone** – done by adjusting the bottom bar so it fits this look (same design, no redesign): main actions in the lower half, big tap areas, a "Now" jump.
4. **Calmer spacing** – one spacing rhythm and one text-size scale; typed text is 16 px so iPhones do not zoom.
5. **Clearer hour headers** – hour, coloured count dots, "now" marker, a little more room; sticky header while scrolling inside an open hour.
6. **Entry cards** – bigger tap targets for icons, optional swipe actions with Undo.
7. **Smooth transitions** – hours slide open with an eased motion; sections slide with direction.
8. **Placeholder states** – friendly empty states and calm placeholders instead of blank flashes.
9. **Haptics** on key taps (add, save, switch section, open an hour).
10. **Dock polish** – clear active glow, readable labels, room above the home bar.
11. **Header on scroll** – the top header shrinks on scroll; pull-down reveals search.
12. **Form comfort** – small label above a box once it has text, keyboard "next", right keyboard per box.
(Also kept from before: hold / tap behaviour of hours, section colours, days off, etc. – see FEATURE_LIST.md.)

### Audit of the phone screens today (screenshots of Day End, Dashboard, Tasks at 390 px) – why it feels complicated
- A permanent notice bar (backup due) sits on top of every screen, a "What's new" box floats over the content, and the moon bubble sits over the list.
- Day End top: header + clock-in + date pill + date card (the date is written three times) + shift card (moon, start / end, "23 hours", status, a second Clock in, In / Break / Back / Out, filter) before the first hour appears.
- Tasks: four toolbar rows (Select / Scan / New task, All days, day chips, search, Open / Done / All, Filters, calendar and two more icons) plus a quick-add bar.
- Deals / Tickets: header, sub-links (Won Deals, Lost Deals, Saved views, Owner), rings, three buttons, board / list, search, filters, stage chips.
- Bottom bar: five names squeezed, labels cut ("Analyt…").
- Small mono upper-case labels ("WON DEALS", "LAST WEEK 0") are hard to read on a phone.

### Suggestions to simplify (13+): owner picks
(list in the chat message; picked ones are added here)

## Picked (second round)
(none yet)

## Status
- Part 1 (hour boxes): done, tested, deployed (R128 part 1).
- Part 2: not built yet (waiting for the owner's picks of the new suggestions). Web search for research failed (the search tool's key is invalid), so research is from the UI UX Pro Max guideline database plus an audit of the app's own phone screens – said honestly.
