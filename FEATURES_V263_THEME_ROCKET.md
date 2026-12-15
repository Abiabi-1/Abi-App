# R263 - Rockets on theme (original shape, dark tinted, borderless, blind gothic tracery)

Owner decision (15 Dec 2026, after dry runs v1-v4): keep the ORIGINAL rocket shape (rounded pointed body, swept fins with pointed tips, nozzle, T3 side pods); no spikes ring, no circles (no halo, no porthole), no lit windows. Dark tinted stone in the app theme, borderless (no outlines), soft glow, gothic shapes only as dark recesses. Same sizes everywhere.

## Where
- Orbit engine rockets (goal rocket, escorts, Add rocket, T8 ghost twin): `sprite(P)` + `drawRocket` in `fDay/script-34-r258-orbit.js`.
- Loading screen rocket (two SVG copies): `SVGf(q)` in `tools/r256_loader.js`.
- Short Add flight (phone shell / moon out of view / goal 0 fallback): `drawRocket` in `fDay/script-29-r126-rocket.js`.

## Look
- Body and fins: near-black stone tinted by the first palette colour (second colour on the right side when a two-colour gradient is set), soft palette glow around the shape (no stroke), lit left edge as an inside gradient.
- Gothic: pointed-arch recess panel with engraved cross (tone on tone), band, row of small blind arches at the base, blind arch recesses in the fins, nose tone.
- Engine: nozzle with palette glow, flame as before (palette colours).
- Tiers: T2 stronger glow, T3 two pods, T4 two soft flying arches (replaces the halo ring), T5+ bigger by size only, T8 ghost twin. Removed: pinnacle spikes, outer shards, crown / spike ring, halo circle, porthole, gothic windows.
- Palettes: every built-in palette, a custom colour, a two-colour gradient and a grey (achromatic) pick.

## Not changed
Orbit logic, trails, tiers logic, sounds (R262), sizes, phone flow.

## Status
- Done: all three rocket drawers restyled (orbit engine, loading screen, short Add flight). Original silhouette, no spikes/crown/halo/porthole/windows.
- Tested (headless Chrome): r126, r127, r256, r258, r259, r260, r261, r262 pass. Stills of tiers T1/T3/T4/T8 checked in all 8 built-in palettes. The Black palette got a minimum glow so the hull stays visible. Loader checked in red in frames.
- r171 star twinkle check fails intermittently on the old build too (not related).
- Not verified: custom colour, grey pick and two-colour gradient stills (code path uses the same tint values; the gradient and custom tests in r259/r260 pass without errors, but I did not view their stills). Loader and flight not viewed in the other palettes. Not tested on a real iPhone.
