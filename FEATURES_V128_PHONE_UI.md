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

## 2. Phone look: researched suggestions (with the UI UX Pro Max guidance) – owner picks, picked ones are added here and built
(list in the chat message)

## Picked
(none yet)

## Status
- Part 1: done and tested (`r128.test`, PC + phone, made-up data, with a mocked clock for the hour change): only the current hour is open on start; tapping opens; an opened hour survives a reload; a closed current hour stays closed after a redraw; holding an hour in Quick Add opens it; at 10:59 → 11:00 the new hour opens and the old one closes.
- Not tested on a real iPhone. Open / closed choices are per device (not synced).
- Regression OK with part 1: r126, r123, r111, r109, r105, r103, r100, r98, r99, r97, r92, r88, r113, r112, hourly, check, session.
- Part 2: nothing built yet (waiting for the owner's picks).
