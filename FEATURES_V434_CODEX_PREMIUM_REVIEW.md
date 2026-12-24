# R434: review and merge of Codex's second Mythic motion update

Source: `codex/mythic-motion` up to `86c9da4` (24 Dec 2026, 03:52 UTC). It already contains R432. Codex's own notes are `FEATURES_V430_MYTHIC_MOTION.md` and `FEATURES_V433_PREMIUM.md`; the second one still says "Implementation in progress".

## What it brings
- New art for the 13 older Legendary looks, new wings and tails for Sunlance, Solar sail, Aurora, Ember Phoenix, Starbreaker, and permanent parts for the higher stages of most Mythics (`script-262`, `script-256` to `script-261`). All 66 staged looks have new art at every stage.
- Portals: the entry and the exit of one crossing share a short matching mark. Closing on entry, lifting on exit.
- Shop: rarity groups that fold, a Featured line, stage changes without rebuilding the panel, press and hold on a card to zoom, a time slider in the stage comparison, lighter scrolling.

## Is it complete?
Nothing in the code is half connected, so nothing was held back. What Codex has not built is simply missing: no visual sign-off per pose, shared camera moves in some opening scenes, still pictures in "Compare artwork", no separate backgrounds per look. Some stage descriptions still describe the earlier drawings (for example Chrono rock, Gravity pearl, Tide moonlet).

## Problems found and fixed in the merge
1. A phone below full speed for some seconds lost the asteroid trail and the impact sparks. An iPhone in Low Power Mode (30 frames per second) counted as slow the whole time. Now 30 is normal, and a slow phone only loses fine detail.
2. Reduce Motion switched off the impact sparks and the lean of the Shard rock in the live sky (owner rule: never).
3. The Mythic lapis rock kept turning in shop previews under Reduce Motion. Codex's own test `r433perf` caught it.

## Status
- Merged, fixed, built.
- Tested: about 170 automated tests (art, shop, portals, skills, asteroid, phone, sync, saving), new test `r434`. Remaining failures also happen on the previous live build or are unstable and passed when repeated alone. Exceptions: `r381` and `r382l` check card effects that painted cards have replaced since R432, and `r372` still fails its old lean-drawing check for four portal looks, as on R432. Tests `r312abil`, `r373`, `r374`, `r391` were updated to the new wording or art.
- Seen on the old and the new build alike: the two-device sync stress test (`fuzz`) ends with entries missing on the second device while the pill says Synced. This update does not touch sync. Not investigated yet.
- Looked at: every stage of all 66 looks as still pictures, eleven looks as motion strips, shop and details panel at 390 and 1366 px.
- Shop speed in the simulated phone against the previous live version: opening 0.11 s (was 0.24), opening a look 0.12 to 0.15 s (was 0.26 to 0.30), scrolling slightly smoother.
- Not done: watched live in motion, real iPhone, real Windows PC, sounds, battery.
