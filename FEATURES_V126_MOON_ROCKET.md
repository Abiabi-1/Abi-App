# Round 126 – a little rocket lands on the moon when you add an entry

Owner choices: moon catches the entry; a rocket ship lands on the moon from the button you pressed (Add button in an hour block, or the Quick Add button); stars move past while it flies; small size; a very small counter; sound and vibration; carefully made, really nice quality.

## Look and motion (Day End section, phone and PC)
- **Launch:** the rocket lifts off from the exact button that was pressed (hour-block Add, Quick Add panel / side panel on a phone). Tiny (about 16 px), **in the app's theme colours** (body, fins, nose, flame and trail follow the palette chosen under Colours); only the little window and the landing glow use the **section colour** (tasks green, calls app colour, WhatsApp amber, tickets purple, other pink).
- **Flight:** a smooth curved path to the moon, the rocket turns to face where it is going, a short glowing trail in the section colour, tiny sparks fall away, the flame flickers. About 1–1.5 s.
- **Stars:** while it flies a layer of fine stars streaks past in the opposite direction, near stars faster and far stars slower (depth); it speeds up in the middle and settles when the rocket slows down.
- **Landing:** the rocket slows, shrinks a little, turns nose-out and settles on the moon's edge facing it; a soft ring of light spreads, a few specks of moon dust lift, the moon glows once in the section colour, the rocket fades out.
- **Counter:** a very small pill at the moon's lower right shows today's number of entries (the day you are looking at). It changes when the rocket lands (with a small bump), not before.
- **Sound + vibration:** a very soft whoosh at launch and a soft thud + ping at landing (quiet); a tiny buzz at launch and a short double-tap at landing on phones that allow it (iPhone browsers do not allow web vibration). Both can be switched off in Settings (Rocket card), as can the animation.
- **Rules:** never blocks typing or taps (drawn above the page, ignores touches); quick adds queue (a short gap, at most 4 flying, extra ones just count); no rocket, sound or vibration on days off (the counter still counts); with "reduce motion" on a computer only the moon glow and the counter show (phones keep the animation, as for the night sky). It always flies to the real Day End moon. If the moon is scrolled out of view the rocket flies off the top of the screen towards it, and the moon still glows and counts when it arrives. Editing an entry does not launch a rocket.
- Nothing stored changes; only the three switches (`hub_r126_cfg`, synced and included in the backups).

## Status
- Done and tested (`r126.test`, PC + phone, made-up data): adding an entry launches a rocket from the pressed button, counter waits for the landing, moon glows, overlay ignores touches; quick adds queue (max 4) and all count; editing launches nothing; animation switch off, day off, and reduce-motion on a computer behave as written. Looked at screenshots of the flight (themed red rocket, trail, streaking stars) and the landing.
- Regression OK: r123, r122, r121, r118, r117, r113, r112, r111, r109, r105, r103, r101, r100, r106, r97, r93, r92, r88, hourly, check, session.
- Not verified: sound and vibration on a real phone (not heard / felt here; iPhone browsers do not vibrate); the Settings → Rocket card was added but not clicked in a test; landing effects when the moon is scrolled out of view are not visible (the moon still glows / counts); not tested on a real iPhone.
