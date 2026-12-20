# R341 – portal gun with aim line, Reverse flow, Mirror, Singularity, Day replay, Expedition, Raid defence

## Her answers noted (21 Dec 2026, 01:18)
R1 yes. R2 yes (aurora leaves an aurora trail). R3 yes: whole UI shapes change, rarer ones more. R4 / R5 / R6: must NOT reuse existing skills, suggest new ones. R7 yes. R8 no reuse (turns into a comet). R9 "what". R10 one of the skins. R11 yes, a whole animated phoenix, mythics at that level. R12 epic or legendary. R13 suggest better. R14 "what". R15 "hmm". R16 go all out. D6: all items the shop does not sell. D10 yes. D4 yes (ships = n + n x n). D7 yes (shop points). E1 yes. E2 badge. E3 shop points. E4 yes. E5 no multiple: one item per crate. E7 all parked items. Portal gun: not visible yet, wants a dotted aim line and to shoot where she aims. "Implement everything, then suggest and fix imperfections."

## Built
- **Portal gun visible + aim line** (`hub/script-120`): while equipped a gun sits at the bottom centre (phone: above the bottom bar). A dotted aim line runs from the muzzle to the pointer (PC) or the finger (phone, shown while pressing and 0.7-1.5 s after). A bolt flies to the aimed point and the portal opens there. PC: left click = shoot (colours alternate, the small icon switches colour), right click / Shift + right click still shoot orange / blue. Phone: tap = shoot. While equipped, a left click on buttons / links / inputs still works normally; a click on other places shoots. Shift + 1 or the side menu item unequips. Same spot 5 times (Collapse) and clicking an existing portal (removes it) still work. The gun only exists after learning Portal gun in the skill tree (10 skill points).
- **Reverse flow** (tree node p10, portals branch, after Collapse): bodies leave a portal flowing back the way they came. II +15 % speed. III spark burst at the exit.
- **Mirror** (tree node p11): a portal end without a partner bounces bodies back. II uses the angle of the shot that made it. III +10 % speed and a spark per bounce.
- **Sky tab in the Shop** (`hub/script-138-r341-sky.js`, `hubR341`):
  - **Singularity**: an hour with 3 x the hourly goal (goal must be set) collapses the moon into a black hole for 7 s, once per day, live. The day gets a **Singularity badge** (list of days in the Sky tab).
  - **Day replay**: any day with entries as a 30 s film (rockets fly at the moon hour by hour, shooting stars on goal hours, bars grow, Singularity hours collapse the moon), Play / Pause, slider, Close. Phone + PC.
  - **Expedition**: 50 shop points, 30 min. Loot (my choice, not decided): 30 points + 8 per entry made meanwhile (max 21 entries), a Rare crate at 10 entries, an Epic crate at 20.
- **Raid defence** (same file): every new goal hour today sends a wave of n + n x n hostile rocks and ships (n = goal hours reached that day, at most 40 at once). Ships stop in front of the moon and shoot red bolts (looks only). Destroy foes by tapping / clicking them or by hitting them with the flying asteroid. No penalty. Reward (my choice): rock +2, ship +3 shop points, +5 for clearing a wave.

## NOT built in this round (honest list)
- Mythic / legendary / epic rare-item upgrades R1-R16 and the special crate items (D6): nothing built. Needs your decisions below because several were changed (see "Suggestions").
- Several tether ropes (D10), Day replay for a week / two days side by side, Raid boss rock and the skill-tree interactions of raids (magnet, tether, well, black hole), Second rock, Cargo, Pilot, Fusion, Warp travel, Flight plan, Grand orrery, Rocket garage, Collection quests, Trait stones, Orbit lanes, E1-E31.
- All parked items (slingshot-opening effects, rocket extra, deal drawer redesign, Analytics skeletons, "last updated"): she said all, but still no details: not built.
- Themes that change all shapes (R3): not built.

## Status
- Tests: `r341` (PC + phone: gun position, aim line pixels, bolt, portal opens where aimed, Reverse flow, Mirror, Singularity marks, Sky tab html, replay plays / slider / closes, Expedition cost + loot, live collapse overlay, raid size and kills, no page errors) ALL OK; `r312portal` updated on purpose (waits 800 ms for the bolt) ALL OK; `r337`, `r312`, `r336`, `r312batch2`, `r312skills2`, `r335` ALL OK.
- Not tested on a real iPhone or real PC mouse. Aim line / bolt looks only checked in screenshots. Raid: asteroid hits depend on the asteroid coordinates matching the screen; clicking / tapping foes is the reliable way, the asteroid hit is NOT verified on a real device. Replay for old days uses the hour totals only (entries spread evenly inside an hour).
- Not tested against the real cloud. Deployed to the live site; open the app and press "Update now".
