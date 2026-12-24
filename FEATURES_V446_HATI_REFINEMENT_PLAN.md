# R446: Hati and other refinements (plan, nothing built)

## Approved (24 Dec 2026), waits for the owner's go on the list below
Hati: 1 smoother head turns, 2 paw steps leave light on the ice, 3 ears turn to a new entry, 4 rare white wolf on full moon nights. Void: 5 swallows the sparks of a hit, 6 the big moon's edge bends as it passes, 7 deep hum with its own switch, 8 the hour number stretches when the hour changes. Tide moonlet is the next look (list first, then a quick picture).

## Seen when compared with the reference picture
Thin, straight legs with small paws; flat grey-blue body; the crown is a flat comb; the forehead mark looks like a key; the sleeping wolf lies stretched out with its legs merged into the body; the running wolf has a stiff neck; no snarl at rest. The trail is a bundle of hairs that ends in a red thread.

## Items 9 to 28: all approved 24 Dec 2026
Wolf look:
9. Stronger body: thicker upper legs, clear joints, big paws with claws, deep chest, bushy tail visible while standing.
10. Fur with depth: near-black back, dark blue shadows, longer and uneven tufts on neck, belly and legs, blue-green light only on the edges.
11. Face: heavier brow, shorter and wider muzzle, cheek fur, teeth just visible.
12. Eyes: deep blue with a bright centre, soft light on the fur around them, slow blink.
13. Crown: ice crystals of different length growing backwards from the head and neck, clear, with light inside.
14. Forehead: thin branching lines of light from brow to ears instead of the key shape; they brighten when it howls.
15. Prowl pose at stage 5: head low, shoulders high, one paw on the edge of the rock.
16. Sleep: really curled up, nose under the tail, slow breathing.
17. Run: more reach and tuck, neck and tail that follow late, snow thrown up by the paws.
18. Sharper: pictures twice as large (about 1.2 MB, loaded once).
19. Rock: dark stone with snow and ice on top instead of the bright gem, so the wolf stands out.

Aurora trail (replaces the hairs):
20. Painted whirls like the sky in the reference picture: broad green and teal bands that curl into spirals, violet at the edges, slowly turning and fading.
21. The trail flows out of the wolf's tail while it runs.
22. Trail from T5 on, growing: T5 short glow, T6 longer, T7 with stars, T8 full whirls. (Today only at T8.)
23. A hard hit sends one bright whirl through the trail.

Other looks:
24. Void: soft edge of the star window, so no round purple disc shows on the page; darker and deeper purple.
25. Void: finer glass cracks, thinner at small size.
26. Void: trail arcs fade and curve into the hole instead of lying in rows.
27. World Within: its tail becomes streaming clouds and sea spray lit by the aurora, so the two looks no longer share the aurora trail.
28. All three: the hour number gets a soft dark halo, so it is readable on bright art.

## Status
- Quick picture of the new wolf made and sent: body, fur, face, eyes, crown, forehead lines, prowl, curled sleep and run (9 to 17) exist in `source/tools/wolf` only. The app still shows the old wolf (`art/hati_sheet.webp` not changed).
- Not started: 1 to 8, 18 to 28, Tide moonlet. They wait for the owner's yes to the picture.
- Seen in the picture, to fix in the build: the run is too dark at small size, the paw that is set forward makes that leg look long, crystals still stand close together from the front.
- Second picture (owner: face too long, mane looks like feathers): muzzle about a quarter shorter, wedge-shaped face, pale cheeks that run into the mane, upright ears at the corners of the forehead, eyes set deeper; long soft mane from the ears to the shoulders in curved locks, short coat on the rest of the body, slimmer lower legs. Two references from the owner were used for shape only. The linked 3D model is a paid file that cannot be downloaded; nothing of it was copied.
- To fix in the build: the snarl (jaw too smooth, teeth hardly visible), a few loose strands under the cheek, the run too dark at small size.
- Third picture (owner: copy at least the face of the linked "Grey wolf", Meshy, marked CC0 on its page): `source/tools/wolf/face.py` rebuilds the head from the owner's screenshots. The cameras and the places of eyes, brows, ears, nose, mouth and chin were computed from four views (average error about 3 screen pixels), the outline was read from the side view, and the coat colours are read from the pictures (`ref/`). The 3D file itself was not downloaded. Body, mane, legs and poses are still our own.
- Differences seen: the inside of the ears is darker and flatter than the original, ear tips are more pointed, the mouth line is a little rough, the neck fur is smoother and has fewer tufts, the forehead lines are faint. The run is still dark at small size.
- Not in the app yet. Waits for the owner's yes.
- Decision, 24 Dec 2026: the owner rejected the copied face and stopped the 3D wolf. Hati becomes a 2D painted wolf. The picture is not chosen yet; five stock pictures and "draw our own" were offered. The other approved items (trail, rock, Void, World Within) stay approved.

### Update, 24 December 2026: picture 2 chosen ("2 is fine without the eye trails")

**Live in this round (no part of the wolf picture is needed):**
- 3: a new entry makes his ears turn (the signal is there; the wolf that is live now does not show it, the painted one does).
- 5, 6, 7, 8: Heart of the Void: hit sparks turn round the hole and fall in; the edge of the big moon is pulled towards it as it passes; a deep hum with its own switch in Settings > Rocket (at most once in three minutes); at a new hour the old number is stretched and swallowed and the new one comes out.
- 20 to 23: the painted northern-light trail: whirls and broad bands, from T5, longer until T8, stars from T7, a hard hit sends one bright whirl.
- 24, 25, 26: Void: darker purple with a soft edge, glass cracks that run outwards, the trail curves into the hole.
- 27: The World Within: streaming clouds, a torn sheet of sea and spray instead of the aurora.
- 28: soft dark halo behind the number on all three looks. The shared thin circle (R400) is no longer drawn on these three looks, because it cut through them.

**Built and tested, NOT live: the painted wolf.** `tools/wolf2d/script-274-hati2d.js` is the ready replacement for `src/hub/script-274-r442-gl-revontulet.js`; `tools/wolf2d/make.py <picture> <out.webp>` makes the sheet. No eye trails. He looks to the finger (smooth, 1), turns his ears (3), blinks, snarls after a hit, yawns, howls, sleeps with snow on him, his mane streams in flight, two young wolves at T8, white near the full moon (4), dark snowy stone (19).
- The picture comes from Vecteezy (artist Abdullah AL Mamun, free licence with credit). It may be used in the app but not given out as a file, and this repository is public. So neither the picture nor the sheet may be committed until the repository is private, and the owner has to download the picture under their own name.
- To put it live: make the repository private; `make.py` on the downloaded picture into `cloud/art/hati2d.webp`; copy `script-274-hati2d.js` over the live file; `node tools/gl/stills.cjs ast_aurora`; build; tests r442, r443, r444, r446. The credit line then shows by itself in Settings > Rocket.

**Left out on purpose:** 2 is a glow under each paw print in the trail (he has no paws now). 9, 10, 11, 12, 15, 16 and 17 were about the 3D body and are replaced by the painted head. 13 (ice crown) and 14 (forehead lines) are not on him, because the owner wants this picture clean.

**Tests:** new `r446`; r440 to r445, r349, r351, r400, r401, r403, r437 pass (the r351 timing check failed once while other tests ran beside it and passes alone). The painted version passes r442, r443, r444, r446. Only still pictures were looked at. Not watched live, sounds never heard, not tried on a real iPhone or PC.
