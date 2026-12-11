# R201 - borderless real-looking moon, darker realistic sky, borderless Add

## Plan
1. Moon: no outline (rim lines removed, edge feathered); fine real-moon detail (regolith grain + craters) blended over the artwork at full screen resolution; softer, darker glow.
2. Sky: darker base, 430 stars (mostly tiny, cool white / blue / warm), fainter clouds, faint milky-way band.
3. Add button: the pulsing rectangle edge (`::after` from R100) removed on the phone Quick Add; glow only.

## Status
- Done, checked in Chromium screenshots at phone size; tests r191, r192, r194, r171: 0 fails.
- The surface is the existing moon picture plus generated craters and grain, not a photograph (no photo available here). A real high-resolution moon photo would look better: send one and I will use it.
- Not tested on a real iPhone; not tested against the real cloud.
