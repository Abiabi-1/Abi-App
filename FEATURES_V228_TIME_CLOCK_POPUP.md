# R228 – Time clock pop-up: edit punches + mini moon

## Asked (12 Dec 2026)
In the pop-up that opens from the moon on desktop: (1) change today's clock in / out and break times, (2) the ring becomes a mini moon (same moon as Day End) with the information already shown, (3) change nothing else, (4) test for lags / freezes.

## Done
- Every line in "Today's punches" now has its time as a button with a pencil. Tap it, set the time (and an optional reason), Save. Same rules as the HR day page: a time that would put the punches out of order is refused with the usual message, a time in the future is refused, locked weeks are refused, the change is written to the audit log. Delete (double-click ✕) is unchanged. `editPunch` in `hub/script-39-hr.js`.
- The ring (`hrRing` in `hub/script-76-r85.js`) is now a mini moon: the Day End moon drawing (`window.hubMoonDraw`, exposed from `hub/script-29-moon.js`, same artwork and palette), phase = hours worked / day hours, with the same "9.3h / of 8h today" text over it. Styling: `hub/style-62-r227-clock.css` (`hubR227`).
- Nothing else in the pop-up changed.

## Status
- Tested (Chromium, fake cloud): test `r228` FAILS 0: 3 punch buttons, moon painted and text shown, ring gone, break end changed and the list refreshed, out-of-order time refused, future time refused, no long task over 400 ms in 12 s at 4x CPU slowdown, opening the pop-up 20 times averages under 120 ms at 4x slowdown, no errors. `r184`, `r210cal`, `r227` pass. `r85` has 6 failures that are the same on the previous build.
- Not tested: a real iPhone / Android; the phone clock sheet (a different pop-up, not changed); seconds of an edited time are set to :00.
