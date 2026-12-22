# R374 - Item quality brief 201-280, round 3: showroom stage buttons fix + checks

## Request
Abi: "Next round of the quality brief."

## Found and fixed
The click handler of the showroom (`hub/script-145-r349-showroom.js`) only accepted buttons whose action starts with `r349_`. The Legendary / Mythic buttons added in R351 (`r351_stage` stage chips, `r351_use` "use this stage", `r351_cut` "Open shell") start with `r351_`, so a real click on them did nothing (only the stage sound played). The test helpers called the stage functions directly, which hid it. Fix: the handler now accepts `r349_` and `r351_` (one regex). Affects brief items 203, 209, 212, 219, 220, 233, 240, 242 (they could not be used by hand before).

## Test
`tests/node/r374.test.cjs` (390 / 820 / 1366 px, real mouse clicks): chip 2 shows stage 2 (marker moves, description says Stage 2) without changing saved data; locked stage 5 shows "Preview only"; "Use" saves the chosen stage; saved stage survives reload; "Open shell" toggles to "Close shell"; no page errors.

## Status (honest)
Fixed + tested (fake cloud, simulated viewports). Not tested on a real iPhone or PC mouse. Everything else open in 201-280 is unchanged from R373.
