# R180 - revert R179 wordings, icons show their colour

## Asked
Smart text in quick notes stopped working and the auto toggle did not show. Revert to the previous version; only allow full stops in a few wordings.

## Done
- Reverted the R179 word-list regexes (`MK_RX` / `MK_RED` in fDay/script-02) to the R178 version. Only change: the "sent ... email" and "sent ... whatsapp" patterns now accept a full stop followed by a space inside the phrase ("Sent them. Email." style).
- Real cause of the icon "not toggling": the state was set (`data-m` green/red) but a theme rule (`html :is(...)`, specificity 0,2,1) painted the icon grey over it, also in builds before R175. Added `html body .cx-pr .cx-pi[data-m=g|r]` (green / red with a soft glow). The two old rules that tinted the icon from the tick are removed so icon and tick stay separate.
- Smart text: I could not reproduce a failure in headless (typing "Loyalty pr" in the Quick Add note shows the phrase popup on the R179, R178 and pre-R175 builds). R179 touched nothing in smart text, so if it still fails after this update, tell me where (Quick Add note, entry note, or the quick-note chips) and what you typed.
- Test r175 updated.

## Status
- Done, tested headless (icon colour green, popup shows, full-stop wording). Smart text failure NOT reproduced, so not confirmed fixed. Not tested on a real iPhone or with the real data set.
