# Open questions for Codex to suggest answers

Context: Abi's app (repo Abiabi-1/Abi-App, source in `source/`). Shop, asteroid, rocket, moonlet and portal items are drawn by `hub/script-144` (art), `script-145` (showroom), `script-146` (in-app), `script-148` (Legendary/Mythic stages). Rules: only add and fix, phone and PC, pitch-black design, no contact data stored, Reduce Motion never switches the asteroid work off. For each question please give a recommended answer and a short reason. Abi picks.

## A. Stage unlock economy (Legendary / Mythic stages 2 and up)
Stages 2+ are locked and preview-only now. Nothing can unlock them.
1. How should a stage unlock: shop points, a new material, achievements, tier or milestone progress, or a mix?
2. Should each stage cost more than the one before? Suggested price curve?
3. Should unlocks be permanent per item, or can a stage be lost?
4. Should crate duplicates give stage progress instead of shards?
5. Should the unlocked stage sync across devices (it already syncs inside `hub_r312_shop`)? Any anti-abuse concern?

## B. What to build next (pick an order)
6. Remaining items from brief 201-280: 203, 205, 207, 208, 210-250 and 251-280 (icon and default-look finish).
7. The 23 remaining Legendary/Mythic concepts (stages, in-app look, trail, reactions, entrance, sound).
8. The 120 unbuilt items from the 1-170 brief (default asteroid redesign, assembly entrances, rocket launch variants, portal reactions, full-screen inspection, sounds, wishlist and Collection labels).
9. Sounds for new items: one family per rarity, or per item? How loud when several play together? Respect the existing sound switch.

## C. Portal gun
10. Improvements G1-G4 and G6-G10 (listed in `FEATURES_V342_GUN_LOOKS_IMPROVEMENTS_AND_NOTES.md`): which are worth building, in what order?
11. Gun look options 1-4 (same file): which one?

## D. Rare items and parked items
12. Next rare items: phoenix rocket, new Legendary rules, R4, R5, R6, R8, R13 (see `FEATURES_V340_...md`): which first?
13. What should each parked item do? (list in `FEATURES_V341_...md`)

## E. Quality and checks
14. A reliable way to review motion by eye without a real phone (screen recordings? frame sheets?). What should be the minimum review for each new item?
15. Real-device testing: what is the cheapest way for Abi to confirm iPhone and Windows behaviour (a checklist she can run in 5 minutes)?
16. Frame-time budgets for the overlay and showroom on a real iPhone (currently p95 <= 90 ms, max <= 400 ms in headless tests): are these right?

## F. Open bugs
17. Safari "A problem repeatedly occurred" crash: still not found or reproduced. She should try `?lean=1` and send `hubR348.log()` or the Copy report. Suggest extra diagnostics (memory, canvas count, long tasks) and which suspects to check first (overlay canvas size at 3x DPR, sky canvas, many canvases at once).
18. Stormheart skin misalignment: two code causes fixed, not confirmed on a real phone. How to verify?
19. Narrow-PC bottom-bar labels overlap (not touched).

## G. Process
20. Should we write `CODEX_CLAUDE_WORKFLOW.md` (who builds what, branch rules, review checklist) and a first Codex audit task?
21. Design rules to add to `AGENTS.md` for item art (readability at 15-60 px, dark and bright moon areas, stage distinctness, lean-mode behaviour).
22. Showroom follow-ups: real card pictures for old items, bigger moonlet skins, "Try in app" preview, rarity sounds, a Compare stats strip.
