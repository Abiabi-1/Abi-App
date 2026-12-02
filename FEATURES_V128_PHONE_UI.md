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

### Picked (second list, 13–27; 28 = no)
13. **One job per screen** (phone): each section = title, one main action, content; everything else in a "⋯" sheet. **Day End: Quick Add first** – an entry is saved with only the essentials; the details (stage, plan, price, notes…) are opened and filled in later from the entry ("finish later" mark on entries that are missing details).
14. **Compact Today card in Day End** (date with arrows, shift countdown, one Clock in button; shift times, In/Break/Back/Out and filters behind a closed "Shift details" fold). **Swipe through cards for details – also in Analytics and Dashboard** – instead of scrolling down: horizontal card pager with dots and a peek of the next card.
15. **Notices as dots** (backup reminder, What's new) on the menu icon, not a permanent bar / floating box.
16. **Moon bubble** small and out of the way (still works everywhere).
17. **Bottom bar**: 4 sections + the + button, short labels never cut, the rest under "More".
18. **Tasks in two rows**: search + filter button; Open / Done / All; day chips scroll sideways; + is the only "new" button.
19. **Deals as swipe cards**: one page per stage – swipe left / right to move between stages; inside a stage one column of cards scrolls vertically through all deals of that stage; switching pipeline is a horizontal swipe too; one card per row, three key facts, details in a sheet.
20. **Cards** show at most 3 lines; the rest opens on tap.
21. **Readable labels** (sentence case, larger, no tiny mono upper-case) on the phone.
22. **One page template**: title left, one icon button right, at most one switch row under the title.
23. **Settings as a plain grouped list** with a search box.
24. **Dashboard shows Today first** with three big numbers; the week comparison folds away.
25. **Glow budget**: only the active / main thing on a screen glows, the rest is flat.
26. **Calm mode** (stars / particles still or slow) with a **button in Settings**.
27. **Swipe back** to go back + pull to refresh.

### Everything decided so far, for the next sessions (kept in CLAUDE.md State and FEATURE_LIST.md as well)
- Day End hour boxes: closed until their hour (R128 part 1, deployed); your open / close choice wins; hold-an-hour in Quick Add opens it.
- Rocket on the Day End moon (R126), no press glow on buttons (R127), interactive boxes light only their writing (R125), no cursor glow in Day End (R121), plan details stay on the first Closed Won All (R119), calls / WhatsApp / tickets keep their kind (R120), copy deal name + link from calls / WhatsApp / tickets (R123), deal merger finder + chains (R124), Day End stage colours in Deals (R122).
- Phone is simple: fewer rows, one main action, details on demand; the design (black base, red glow, rounded boxes) stays.

### Picked (third list, 29–44)
29. **Swipe between sections** (Day End, Tasks, Deals, Tickets as full-screen pages; the bottom bar follows).
30. **Day End by hour, in a better way**: a "Now" card with the current hour, previous / next arrows and an hour dropdown to jump; swipe between hours; a list icon opens all hours (and the hour boxes stay closed until their time, R128).
31. no. 32. no.
33. **Card pagers with a peek** of the next card and dots (Analytics, Dashboard, Deals).
34. **One big number per card** in Dashboard / Analytics – built from the UI UX Pro Max stat-card designs, but in our theme (black, red glow, same fonts and radius).
35. no – instead: **Quick Add uses pop-down selectors**: the type (Task / Call / WhatsApp / Ticket / Other) and the hour are chosen from a compact pop-down list instead of rows of big buttons, to save space; same colours and design.
36. no.
37. **Full-screen search sheet** with recent searches and filter chips (pull down to open).
38. **One Undo bar** above the bottom bar, **on desktop too**, **plus an Undo / Redo button** for the last action (redo what was undone).
   **Autofill fix (done, R129):** if both HubSpot link and deal name are filled, clearing one of them no longer refills it; "Use last details" puts the link and the name back.
39. **Tiny sync dot** in the header (synced / syncing / offline).
40. **Large titles that shrink** on scroll.
41. **Focus mode** per section (only the list).
42. no.
43. **Home-screen shortcuts** (long-press the app icon: Add task, Today) – needs the installed app (Android Chrome; iOS Safari does not show web shortcuts for web apps).
44. **Share a HubSpot link from the phone into Quick Add** – only possible where the browser supports Web Share Target (installed app on Android Chrome); iPhone Safari does not support it – said honestly.

### Dark mode look (owner, 2 Dec 2026) – for desktop AND phone (the features 13–44 above are phone only)
The button is named **Dark mode** – nothing is labelled "Pro" anywhere. It replaces the old light / dark button in the same place and switches a clean, all-black look on and off. All features stay; only the look changes.
- Pure black (#000000) base, **pure white** accent and text (secondary text a soft off-white, never dark grey), no palette colours, no glow, no stars, no filigree, no gradients.
- **Borderless and clean**: no outlines, no grey lines. Boxes are separated by spacing and a barely lighter black surface, not by borders (this is the "no hairlines" answer to 47). Same for charts (48): bars and rings in white / off-white, no frames.
- Moon: a clean white moon with soft shading. Rocket (R126): a thin white rocket and white trail in this mode.
- Stage markers (49): small white / off-white dots and labels instead of colours; a setting can keep green / rose for won / lost.
- Typography (46): one clean system font (Inter-style), tabular numbers, sentence-case labels.
- Reports (50): the exported PDF and copy-report get a clean layout in this look.
- Accent (45): pure white on pure black.
- Auto (51): the mode can follow the phone's own dark setting – **off by default** and never by time of day.
- Density (52): a Compact option (in normal and dark mode).
- 53 (black app icon): no.
- Quiet mode (54): one switch that turns off sounds, vibration, the rocket and animations.
- 55 (Quick Add remembers the last type and hour): when Quick Add opens, the type and hour you used last are already selected, so fewer taps. Owner asked what it means – explained in chat.
UI UX Pro Max basis: "Dark Mode (OLED)" + "Minimalism & Swiss": background #000000, text #FAFAFA, muted #94A3B8-style soft text kept at 4.5:1 contrast, no shadows or gradients, 8 pt grid, Inter / system font.

### Also picked (fourth list, 35–55 answers)
35 Quick Add type + hour as pop-down selectors (phone). 38 undo bar + Undo / Redo button, also on desktop, with the Undo / Redo at the bottom of Quick Add. 43 home-screen shortcuts (installed app). 44 share a HubSpot link into Quick Add (where the browser allows; not iPhone Safari). 45–52, 54, 55 yes (above). 53 no.

### Fifth round answers (56–75)
56 yes: no layout jumping; **plus a fix for the mobile app showing an older version and glitching before it opens properly** (cause below). 57 no. 58 yes (visible focus ring, desktop + phone). 59 yes, **not instead of typing**: suggestions while typing, and typing "Test" when the deal is "[SIGNUP] Test" saves it as "[SIGNUP] Test". 60 yes: recent deals as a **horizontal scrollable bar at the bottom of Quick Add**, PC and phone. 61 no. 62 yes (only where useful). 63 no – **long-press an entry to move / arrange it or move it to another hour**, PC and phone. 64 yes (that way). 65 yes. 66 no. 67 no. 68–70 yes (**no rocket in dark mode**). 71 yes: **no pill, borderless**. 72–75 yes (73 also in normal mode).

## IMPLEMENTATION PLAN (R130 onward) – everything below is built, tested and deployed, in this order
Scope: items marked [P] are phone only (≤ 820 px); [A] = phone and desktop; [D] = the Dark mode look (desktop + phone).
### Stage A – foundation, fixes, Dark mode
A1 [A] **Open-glitch fix**: the app showed the older copy first and then jumped. Cause: the service worker serves the cached page first (stale-while-revalidate, R104) and the page then reloads / shows "Update now". Fix: a black splash (white moon) covers the page while the app starts; at start it checks the newest version (no cache) and, if newer, reloads once behind the splash; the splash leaves only when the page is stable (min 350 ms, max 2.5 s). Layout space is reserved so nothing jumps (56).
A2 [D] **Dark mode** (named "Dark mode", never "Pro"): button replaces the old light / dark button (same place + in Settings); stored as `hub_r128_look` (synced); pure black, pure white accent and text, borderless, no glow / stars / filigree / gradients, white moon, no rocket, white stage dots, surfaces by depth (#000 page, #0A0A0A cards, #111 sheets), one thin line icon set, calm motion (fades and slides only), selected = white text on soft black surface (no pill, no border), contrast ≥ 4.5:1, clean inputs (flat dark surface, white caret, label above), tabular numbers + Inter / system font, clean PDF / copy-report layout, optional "follow the phone's dark setting" (off by default, never time of day), Compact density, Quiet mode.
A3 [A] Visible focus ring (58), quiet thin scrollbars (73, also in normal modes), Calm mode button in Settings (26), Quiet mode (54), haptics helper (9), sync dot in the header (39), offline marker (65).
### Stage B – Day End
B1 [A] Quick Add: **recent deals bar** at the bottom (horizontal scroll) (60); **Undo / Redo buttons** at the bottom of Quick Add + one Undo bar above the bottom bar on desktop too (38); remembers the last type + hour (55); deal-name **suggestions while typing** and bracket match "[SIGNUP] Test" (59).
B2 [P] Quick Add type + hour as **pop-down selectors** (35); bottom-sheet feel with drag handle, swipe down to close, follows the keyboard (2).
B3 [A] **Long-press an entry** → sheet: move up / down, move to another hour (63, 64).
B4 [P] Day End top: **compact Today card**, shift details fold (14); **Now card** with ‹ › and an hour dropdown, swipe between hours, list icon for all hours (30); entry "finish later": Quick Add saves the essentials, details are filled in later from the entry (13); hour headers with coloured count dots + "now" marker + sticky header in an open hour (5); bigger tap targets + swipe-left delete with Undo (6); form comfort: label above filled boxes, keyboard "next", right keyboard (12).
### Stage C – the rest of the phone app
C1 [P] Bottom bar 4 sections + the + button + More, short labels (17, 3, 10); notices as dots (15); moon bubble small (16); header shrinks on scroll, pull-down reveals search (11, 40); swipe back + pull to refresh where useful (27, 62); swipe between sections (29); full-screen search sheet (37); focus mode per section (41).
C2 [P] Tasks in two rows (18); Deals as swipe pages (stage pages, vertical list, pipelines horizontal) (19); Dashboard Today first (24); card pagers with peek + dots in Analytics / Dashboard (14, 33); one big number per card (34); cards max 3 lines (20); readable labels (21); one page template (22); Settings as a grouped list with search (23); glow budget (25); depth (1); calmer spacing + type scale, 16 px inputs (4); transitions (7); empty / placeholder states (8); no layout jumping (56).
C3 [A] home-screen shortcuts + share target (43, 44) in the manifest (installed app on Android Chrome; not iPhone Safari).
### Step order for each stage: write CSS / JS in new files (tokens → atoms → molecules), register in the template, test on phone and PC widths with Playwright, run the regression batch, fix, deploy, tick the Status.

## Status (built 2 Dec 2026, rounds R130 stage A, R131 stage B, R132 stage C)
Tests: `r130.test` (stage A), `r131.test` (stage B), `r132.test` (stage C), plus `r128`, `r129`; made-up data, PC + phone widths; checked with screenshots at 390 px and 1280 px.

**Done and tested**
- A1 opening splash + check for a newer version before the page shows (reloads once behind the splash); A2 Dark mode (button replaces the old light / dark button in the hub bar, the Day End page and the menu; Settings "Look and comfort" card; pure black / white, borderless, no glow / stars / filigree, white moon, no rocket, white stage markers, depth surfaces, clean inputs, tabular numbers, Inter-style font, follow-the-phone option (off by default), Compact, Quiet, Calm); A3 visible focus ring, thin scrollbars only while scrolling, haptics helper, sync dot.
- B: recent deals bar (bottom of Quick Add, horizontal scroll), Undo / Redo buttons at the bottom of Quick Add (+ the undo toast; redo restores the data and reloads), last type + hour remembered, deal-name suggestions while typing, "Test" saved as "[SIGNUP] Test", long-press an entry → move up / down / to another hour (PC + phone), phone: type + hour pop-down selectors, compact Today card with "Shift details", hour pager (Now card, ‹ ›, hour dropdown, ☰ all hours, swipe between hours), "+ details" chip on entries without details, 16 px inputs, "next" keyboard key, bigger tap targets.
- C: bottom bar 4 sections + + + More (short labels), notices as a numbered dot, small moon bubble, readable labels, card pagers with dots (Dashboard / Analytics / Lost tiles), one big number per card, Deals as swipe pages (one per stage, vertical list inside, sideways between stages, a swipe past the last / first stage goes to the next / previous pipeline), Tasks in two rows with a ⋯ for the rest, Dashboard opens on Today, Settings as a grouped list with search, cards max 3 lines, header shrinks on scroll, swipe between sections, edge swipe = back, pull-down at the top = search, focus mode button, pop-ups as bottom sheets with a handle and swipe-down to close (also Quick Add), section slide animation, pull to refresh now on Dashboard + Deals + Tickets, share target (`?url=`) and "Add task" shortcut in the manifest, Undo bar above the bottom bar on the phone (bottom centre on desktop), depth shadows, glow budget on the phone, empty-list hint in Day End on the phone.
- The mobile "older version then jump" glitch: fixed by A1 (not tested on a real phone).

**Regression**: the full batch (r85–r132 incl. hourly, check, session) passes on the final build. `r88` has an old timing flake in its "Today: three target rings" check – the build that was already live failed it 1 time in 6 runs too, the final build passed 6 / 6. Tests changed on purpose: `r86` (Tasks bar is now two rows; the old More button sits behind ⋯), `r118`/`r121`/`r122` (earlier rounds).
**Found and fixed while testing (my own bugs):** page dots inside the Dashboard made the Dashboard redraw in a loop; page observers saw a class rewrite on every pass; the hour pager could jump away from the hour being typed in; a syntax error from a late edit (caught by the test run, never deployed).

**Not done / only partly done (honest list)**
- 12 label above a filled box (only the keyboard key, keyboard type and 16 px were done); 5 coloured count dots on hour headers (only the sticky header + Now marker); 8 other empty states than Day End lists; 22 one page template (only done through the folds, ⋯ menus and the simplified rows); 37 recent searches and filter chips in search (search is a bottom sheet now, content unchanged); 49 setting to keep green / rose for won / lost in Dark mode; 50 clean PDF / copy-report layout for Dark mode; 65 per-entry offline marker (only the sync dot with a count in its tooltip); 36 / 61 etc. were declined.
- Not tested on a real iPhone: swipes, haptics (iPhone browsers do not vibrate), sheets, safe areas, the opening splash, share target (iPhone Safari does not support it), home-screen shortcuts (installed Android app only).
- Dark mode was checked by screenshots; some pop-ups and rare screens may still show a colour from the normal theme.
- The Chrome MCP is not connected (no connector found); testing used the container's Chromium.
