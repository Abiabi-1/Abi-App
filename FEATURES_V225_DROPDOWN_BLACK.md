# R225 – pop-downs: pure black, Deal stage selector design

## Done
- All own pop-downs (`.r92-pop`: Deal stage and every other select, date, month, time, hours; `hub/style-27-r92.css`) are pure black (`#000`, no blur) instead of the dark grey. Nothing else about them changed (glow, radius, rows, font, hover).
- The deal-name pop-down (`#r128Sug`, `fDay/style-18-r128-day.css`) uses exactly the same design as the Deal stage selector: borderless, same glow, radius 14, rows 10px 14px / radius 10, same font, same hover glow; the stage sits at the right of each name. Colour pure black.
- Test `r219` checks the values (black, glow, radius); `r92` still passes.

## Status
- Done, tested headless (r219, r92). Not tested on a real iPhone.
- Native browser controls that the app does not replace (for example the date picker of a browser that is not using the app's own pickers) keep the browser's look.
