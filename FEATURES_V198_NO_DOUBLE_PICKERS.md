# R198 - No double date / time pickers on the iPhone (clock-in time + all date pickers)

Owner (11 Dec 2026): on the phone the clock-in time picker and the date pickers show twice (the iPhone's own picker beside the app's). The hour list in Day End is fine. Find a proper solution.

## Cause (read from the code, `hub/script-83-r92.js`)
The app's own picker opens on a tap, but the same handler then calls `el.focus()` on the real `<input type=date|time|month>`. On iPhone, focusing such an input opens iOS's native picker, so two pickers appear. The Day End hour list is a `<select>`: focusing a select opens nothing, which is why it never doubled. The R194 pointer-events guard only covered the finger touch, not that focus call, nor focus calls from other app code.

## Fix (phone / touch / <= 820 px only; desktop mouse unchanged)
1. Never focus a date / time / month input from the app's picker handlers on phone.
2. `HTMLInputElement.focus()` is a no-op for date / time / month inputs while the page is in phone mode (`html.r92-np`), so no other code (dialogs, chips) can open the native picker by focusing.
3. Those inputs get `pointer-events:none` permanently in phone mode (CSS, shared into both pages), so a tap can never reach the native control. A tap on the box is found by position (`hit()` in script-83) and opens the app's own picker.
4. Selects are not touched (they already work).

## Tests
`r198.test`: in a phone-size touch page, taps on a date box and a time box open exactly one app picker, `document.activeElement` is never the native input, native `focus()` does nothing, picking a value writes the input and fires change. r92, r194, r191, r192 stay green.

## Status
**Done and tested (headless Chromium, touch + phone size):** r198.test 0 fails (native focus does nothing, native box untouchable, one tap = one app picker, native box never focused, picking writes the value, a time box added later is covered too); r92, r184, r186, r191, r192, r194 pass (r183 skips: time of day). r133 "Deals card ends above the bottom bar" still differs by design (no bottom bar).
**Not verified:** on a real iPhone. Chromium does not open a native picker on focus, so the test proves the cause is removed (no focus, no touch reaching the native box) but cannot show iOS's own picker staying away. If a double picker still shows, say which box (clock-in time, which date) and use the 5-tap error log on the section title.
**Side effect to know:** on phone, date and time boxes cannot be typed into (they never could usefully); the app's picker is the only way. Selects are unchanged. Desktop mouse behaviour is unchanged.
