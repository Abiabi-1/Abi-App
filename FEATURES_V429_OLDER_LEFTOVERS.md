# R429: older leftovers

## Built (`hub/script-253`, `fDay/script-34`, `hub/script-115`)
- R295 7-10: one throw knocks at most 3 moonlets, "Chain x2" label, 2 s calm after the third, anything loose over 35 s goes home.
- R295 11: thin rim light on the default rocket hull.
- R292: T2 hot core, T3 side jets on the default rocket flight.
- V298 E1: an Elite day launches a twin rocket (desktop).
- Parked items: dots in the asteroid's colour while you pull the slingshot; record page starts with name, stage and next step, with "Fold details" (remembered; details show by default); Settings storage card shows last change here and last successful sync.
- Section travel: a very hard throw at a side edge goes to the next section. **Off** until you turn on "Travel" beside the Moves chip.
- Collection and Wishlist progress bars. "View week card" in Analytics with "Save picture".

## Not built
- Analytics loading skeletons: the page draws at once, there is no loading gap to fill.
- R295 5 (moving the hit rules into one table): internal change only, nothing you would see. R295 12 (bright rocket only at high tiers): it works against 11.
- Elite ringed moonlet / debris ring were built in R425.

## Status
The new checks run only while something is flying or held. Tested: `r429`, `r258`, `r262`, `r126`, `r259`, `r260`, `r261`, `r425`, `r164`, `r295`, fake cloud. Failing the same way on the previous published build: `r86` (timeout on the "?" tip), `r273` ("held"), `r293` (one tier scroll check). Not tested: watched in motion, real device, the Elite twin seen in flight.
