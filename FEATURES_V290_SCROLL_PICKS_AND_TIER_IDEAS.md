# R290 - Approved scroll picks + tier upgrade suggestions (meteor and moonlets)

Status: NOTED ONLY. Nothing is built, tested or deployed yet.
Source of the picks: owner reply of 17 Dec 2026 to `FEATURES_V289_SCROLL_METEOR_SUGGESTIONS.md`.

## A. Approved (to build, computer only unless stated)
1. Break through: scrolling never bounces the meteor; it cracks through the top / bottom edge and goes with the page.
2. No scroll kick (remove `k * 0.9` from `dkView`).
3. Tail uses speed relative to the page; tail and tongues capped while the page scrolls.
4. Orbiting asteroid is never pushed by the scroll edge (it sleeps / fades with its box).
5. Big scroll jumps (Page Down, End, scroll-bar drag) move bodies with the page, no wall hit, no kick.
6. Meteor out of view for 7 s flies home when the box is back in view.
8. Scroll lag (soft inertia behind the page). Owner note: a meteor that is NOT orbiting must hit the ceiling, break through it, and come down (home) - not bounce. How I read it: the free meteor lags, meets the top edge, cracks through (pick 1), is carried with the page, then comes back down to the box / moon (pick 6, also when you scroll back up). Orbiting bodies never do this (pick 4).
9. Fast scroll = lighter drawing (lower frame rate, no tail glow, then resume).
10. Smoother tail (tongues grow and fade with speed).
11. Settings > Rocket: "Break through on scroll" switch (default on) + meteor size slider (default = current 0.62).
13. Edge sounds: soft whoosh when it passes the edge and when it comes back in (WebAudio helpers, no bell).
NOT chosen: 7 (edge arrow). 12 (scroll input tests) was not answered: I will still run the wheel / Page Down / scroll-bar checks in the normal test, and add the separate per-input tests only if you say yes.

## B. What each tier does today (so the ideas below add, not replace)
Meteor: T1 faint tail; T2 dust ring; T3 size x1.15; T4 companion rock; T5 hum + haptic + second-colour tongues; T6 shock ring that pushes moonlets (every 10 s); T7 crown of shards; T8 gold halo, size x1.25, long tail, combo counts double.
Moonlets: one per goal hour (max 6 + "+n"), gold / purple-blink / perfect-day ring, a patch of the big moon texture.

## C. Suggestions: upgrade per tier (each tier gets one NEW thing; phone and computer, sizes follow `szK()`)
Meteor
14. T1: a few embers fall off the tail and fade.
15. T2: the dust ring wobbles slowly and glints when the meteor passes a moonlet.
16. T3: hits leave a glowing scar on the moon that stays 30 s (now shorter).
17. T4: the companion rock gets its own short trail and orbits the other way; it clinks softly on a moonlet.
18. T5: hum pitch rises with speed; a soft glow pulse on the screen edge while it flies fast.
19. T6: the shock ring also makes the stars twinkle (sky twinkle call), not only pushes moonlets.
20. T7: crown shards shed when you throw it and re-form on return; golden flare line when it breaks through an edge.
21. T8: a ghost twin meteor follows half a second behind (like the rocket twin); breaking through leaves a gold streak across the page.
Moonlets
22. T1+: ring glow pulses with that hour's count (more entries = brighter, steady at goal).
23. T2: a thrown moonlet leaves a thin dust trail.
24. T3: a moonlet is lit on its near side when the meteor passes close.
25. T4: a hit moonlet keeps a small crater on its texture for the day.
26. T5: chain reaction: the meteor hits one moonlet, it nudges the next in line (visual + soft knock).
27. T6: moonlet colour by hour count: bronze, silver, gold (grey rim stays for no-goal hours).
28. T7: a thin orbit line is drawn for each moonlet that stays in orbit.
29. T8: perfect day: all moonlets line up in a gold constellation with the existing chord, now on computer too.
General (both)
30. A tier card line: "2 more hours at goal for the next tier" (opens from the meteor card).
31. A different level-up animation for each tier (now one for all).
32. Settings > Rocket: "Tier effects" switch with Low / Normal / Full (Low = fewer particles; this is NOT a Reduce Motion switch, per your rule).

## D. Not done / not verified
- Nothing is built. Computer behaviour is reproduced headless only (see V289). Phone ideas need a real iPhone to judge. Sounds are only checked by name, never heard.
- Rules kept: add / fix only; no light mode; no cursor glow in Day End; nothing switched off by Reduce Motion.
