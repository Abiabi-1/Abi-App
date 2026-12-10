# R191 – Phone remake (moon top, night-sky bottom, glass Day End pager)

Phone only (window ≤ 820 px). Desktop is untouched. Nothing is removed: the old phone layout stays in the code and comes back with `hubR191.set(false)` (or `?r191=0` in the address once).

## What changes on the phone
1. **Night sky everywhere** – a fixed star layer behind the whole app (pure black, small stars that twinkle slowly; star colour follows the palette). No automatic light/dark.
2. **Moon header (top)** – the moon from the picture: a big round moon cut off by the top edge, same artwork as the desktop Day End moon, in the palette colours.
   - It gets brighter and fuller as the shift goes (same phase rule as desktop: shift start → shift end of today). Before the shift it is a dark new moon, after the shift a full moon.
   - A small glass pill on the moon shows clock state: `Clock in` (out), `● 3:12:05` (in), `☕ 0:04:10` (break), updated every second.
   - **Tap the moon** → glass pop-up: Clock in / Break / Back from break / Clock out buttons (only the ones that make sense) and the day's times (Clock in, Break start, Break end, Clock out). **Every time is editable** (time box; saved through the same HR code as desktop, so out-of-order times are refused with the same message), missing times can be added, double-tap ✕ deletes one (same rule as desktop).
3. **Menu button** (top left) – very faint glow, no border; opens the existing side menu (same menu as desktop, drawn as a sheet on the phone).
4. **Bottom bar** – seamless: no box, no line, black night sky behind the 4 sections + the + button; only the active item glows in the palette colour.
5. **Day End = swipe pager** (all existing Quick Add features stay, they are the same boxes): pages in order **Tasks → Calls → WhatsApp → Tickets → Other → Breakdown**.
   - Swipe right-to-left for the next page, left-to-right for the previous one. A glass strip of page names with dots shows where you are (tap a name to jump).
   - Top of every page: **day selector** (‹ date › arrows, tap the date to pick), **Today** button, **hour pop-down** (own glass list – the iPhone picker does not open).
   - Then the page's boxes: HubSpot link, Deal name, Reason/Notes, Quick notes, stage chips, WhatsApp/email icons, ticket timer etc. (the real Quick Add form: autofill from the deal name / pool / link works as before), then the **Add** button.
   - All boxes are **clear glass** (see-through, soft light edge, no border, no grey line), the stars show through.
   - **Add** button glows in the palette colour; after an Add the stars and the moon twinkle/pulse for ~2.5 s (reduce-motion: no animation).
   - **Breakdown** page (last) = the Deal Stage Breakdown (All time / Day / Month / Year) as glass tiles in the Dashboard box style.
   - Entries of the day: a small **Log** chip on the pager opens the old Day End page (hour blocks, edit, delete, report) and **Add** brings the pager back. Nothing of the old page is removed.
6. Other sections (Dashboard, Deals, Tasks, Analytics …) keep their own pages; they get the sky, moon, menu and bottom bar. Their own glass redesign comes with the next pictures.

## How
- Hub: `hub/script-111-r191-phone.js`, `hub/style-56-r191-phone.css` (class `html.r191`, `window.hubR191` {on, set, burst, phase}).
- Day End frame: `fDay/script-32-r191-day.js`, `fDay/style-20-r191-day.css` (class `html.r191d`, set from the hub).
- Build: `tools/build.py` fills `@@MOONSRC@@` in the hub script with the same moon artwork file the desktop uses.
- Palette: colours come from `--accent`/`--accent-rgb` and `__palRGB`; checked on all 8 palettes.
- Performance rules: stars are ~48 CSS-animated dots (opacity only), moon is drawn once a minute and on palette change, clock pill updates text only when it changes, no timers while the page is hidden.

## Tests
`tests/node/r191.test.cjs`: phone-only, moon+pill+menu present, phase rises with shift time, clock pop-up (in / break / back / out, edit a time, add, refuse out-of-order), pager order and swipe, page names, day arrows + Today, hour pop-down without a native select, entry added through the pager ends up in the day, Add glow/burst, breakdown page, Log/Add toggle, desktop unchanged at 1400 px, 8 palettes, lag budget (long-task count and frame cost while swiping), no page errors. Regressions: r187, r188, r174, r167, r170b.

## Status
**Done and tested** (headless Chromium, 390x844, fake cloud; `tests/node/r191.test.cjs`, 44 checks, all pass):
- Sky (52 twinkling stars), moon header with phase from the shift (checked 0 < half < full), clock pill, menu button, seamless bottom bar, frames start under the moon.
- Clock pop-up: Clock in, Meal / Prayer break, End break, Clock out; every time editable (saved through the HR code, out-of-order time refused), add a time (4 chips, no native select), delete = tap twice.
- Day End pager: Tasks, Calls, WhatsApp, Tickets, Other, Breakdown; swipe both ways, tap a name; day arrows, Today, own hour pop-down (no `<select>`); Add saves the entry, stars burst and the Add button glows; Log opens the old page and + Add comes back; Quick Add opened from another section is still a sheet with a close button.
- Tickets page fits (no overflow, every box and the Add button on screen). Breakdown tiles in glass.
- All 8 palettes: no overflow, the moon colour changes with the palette.
- Lag: no long task over 250 ms (normal CPU); with the CPU slowed 4x the longest task was 90 ms and idle was 56 fps.
- Desktop 1400 px: nothing of this is on.
- Regression runs on the new build vs the build before it: r174, r167, r170b, r153, r181, r187, r188, r189 = same (0 fails).

**Differences from before (expected, not bugs):**
- `r131` (old phone Day End hour pager / pop-down checks) now fails 3 more checks because on the phone Day End opens on the pager instead of the old page; the old page is still there under **Log**.
- `r133` "Deals card ends above the bottom bar": on a 780 px high screen the Deals board is about 25 px taller than the gap (the page scrolls). The moon header is taller than the old top bar. On an 844 px screen there is room.
- `r126` (rocket) fails the PC checks on the old build as well (not caused by this round). On the phone the rocket now flies toward the top edge where the moon header is (not looked at on a real phone).
- The floating mini moon of the old phone look (`#hbMoon`) is hidden while the new look is on (the header moon replaces it).

**Not done / not verified:**
- Not tested on a real iPhone (touch swipe is tested with synthetic touch events; keyboard, the safe-area at the top and the own date picker on iOS are unverified).
- Not tested against the real cloud.
- The moon uses the same artwork as the desktop Day End moon, stretched to the width of the phone; it looks softer than the sharp moon in the picture you sent (needs a larger artwork file for that).
- Only Day End and the shell (moon, menu, bottom bar, sky) are redone. Dashboard, Deals, Tasks, Analytics, Settings, HR keep their old phone design with the new sky, moon and bar; their glass redesign waits for your pictures.
- The side menu is the existing menu (desktop design) made frosted and borderless; it is not redrawn like the third picture.
- No Settings switch for the new look yet: `hubR191.set(false)` in the console, or `?r191=0` in the address, brings the old phone look back (`?r191=1` turns it on again).
