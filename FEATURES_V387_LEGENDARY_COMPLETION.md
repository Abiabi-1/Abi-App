# R387 – Legendary completion

## What
1. **Fix:** the Legendary rockets (Celestial Harrier, Starbreaker, Ember Phoenix) and gates (Gilded Threshold, Ashen Door, Frost Mirror) were drawn by the plain painters on shop cards, the showroom and previews, so their stage layers (R356 / R365 / R371) never showed there. They now go through the layered hull / flame / portal, like the Mythics since R383.
2. **Ember Phoenix stage 2** looked the same as stage 1 on a still (its stage 2 was only the flight trail). The flame now gains two ember feather tongues from stage 2.
3. **Stage 3 flight forms** (from flight speed) for the four staged Legendary asteroids (Solar Reliquary, Abyssal Crown, Frozen Sentinel, Crimson Foundry) and the two Legendary moonlets (Clockwork Eclipse, Crystal Halo).

4. **Own trails** in the app for Solar Reliquary, Abyssal Crown, Frozen Sentinel, Crimson Foundry, Clockwork Eclipse and Crystal Halo (item trail hook).
5. **Legendary tools block** in the showroom for the 12 staged Legendaries (moments, spotlights, 3-stage strip, showcase, Hear it); the themed-lighting switch is shown for Mythics only (the brief gives Mythics the transformed showroom).

Files: `source/src/hub/script-183-r387-legendary-complete.js` (`hubR387`, id `hubR387t`), test `r387`.

## Status
- Done and tested (test `r387`, all OK): every Legendary rocket / gate / asteroid / moonlet stage differs from the stage before in several states; flight forms appear only from stage 3; rocket card paint is close to the layered hull path.
- Re-run OK on the new build: r383, r356, r351l, r371, r379 (lag), r373, r381, r386.
- Also tested: Legendary showroom opens with its tools block, 3 stages, own trails registered; r386, r382, r379, r381, r373 re-run OK (r386 count check relaxed on purpose: 29 items now).
- Not done: Sleeping-style special moments per Legendary beyond what R356 / R371 built, Legendary themed showroom lighting (Mythic only by design), sr_phoenix (older Phoenix rocket, no stages), in-app live check of the new forms.
- Not watched live, only still images in tests. Not tested on a real iPhone, PC, the Windows app or the real cloud. Sounds not heard.
