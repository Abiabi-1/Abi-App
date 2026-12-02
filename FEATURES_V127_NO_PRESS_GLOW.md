# Round 127 – no glowing pill when a button is pressed

Owner: when I click buttons it creates a glowing pill; I did not ask for that – I asked for buttons and everything to be borderless.

## Cause
R117 item 2 ("one pressed feel for every button") drew an inset accent glow inside every button while it was pressed. On round buttons that shows as a glowing pill.

## Fix
- The pressed-button glow rule is removed. A pressed button now shows nothing extra (no glow, no border, no pill).
- Not touched: the sliding pill behind the chosen side of toggles (R85) and the lift / glow of the phone bottom bar icons – tell me if you want these gone as well.

## Status
- Done and tested (`r127.test`): a pressed button has no inset glow (the old build fails this check, the new one passes); r117, r113, r112, r122, r126 OK.
- Not changed: sliding pill behind the chosen side of toggles (R85, and the Deals | Tickets pill I added in R122), bottom-bar icon lift / glow on press (R117). Say if these should go too.
