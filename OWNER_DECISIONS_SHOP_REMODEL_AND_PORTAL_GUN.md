# Shop catalogue remodel, stage progression and portal gun — owner decisions

## Purpose, scope and status

Abi approved shop remodel proposals 1–165, subject to the decisions and open details recorded below. She asked for this full handoff. These are requested changes, not a claim that they are already implemented or tested. Read the latest repository `AGENTS.md`, `CLAUDE.md`, current feature checklists and code. Consult the previously approved shop-effects brief (items 1–170), Legendary/Mythic brief (1–200) and item-quality brief (201–280); this document supplements them rather than discarding their requirements. Check latest main and the existing implementation before modifying anything.

The screenshot motivating this work showed older looks such as Moss rock, Amber rock, Collector rock, Frost rock and Ice rock represented by generic coloured balls while Glacier Core had a distinct rock. Remodel every existing item to the new quality standard: shape, material, colour, animation and suitable effects should identify the item consistently on its card, showroom, live preview, equipped object, Daily Shop and Collection. Include defaults, pre-existing shop items, crate-only items, earned items, generated catalogue items, titles, abilities, themes and newer looks. A generic sphere or a name-only replacement does not satisfy the intended work. Each item should be unique and polished, with the rarity progression retained. The full runtime catalogue must be inventoried, including generated names and stable IDs; it must not be assumed to contain only the named examples below.

Preserve existing names, IDs, rarity, ownership, equipment, prices, crate availability, unlock methods and gameplay unless an explicit owner decision below changes them. Remodels apply to actual in-app visuals and interaction effects as well as icons. Keep sound preferences, safety of previews, the app's dark palette, phone/PC usability and existing lean mode. Do not add gameplay effects to cosmetic upgrades without approval. Never store customer contact information. Follow the repository's real source/build boundaries and fake-cloud test rules.

## Confirmed decisions and open questions

### Entry-based Legendary and Mythic upgrade progress

- Owner's correction to Q1: count **entries made while an item is equipped**, not moon impacts, launches, crossings or other object-specific interactions. The more entries made with it equipped, the more its stages progress.
- The proposed cumulative thresholds below were included in the assistant's subsequent 'everything else' approval. Interpret counts cumulatively per item. Stage 1 comes with obtaining the item.

| Rarity | Stage | Cumulative entries while equipped |
| --- | --- | ---: |
| Legendary | 1 | 0, when obtained |
| Legendary | 2 | 25 |
| Legendary | 3 | 75 |
| Mythic | 1 | 0, when obtained |
| Mythic | 2 | 35 |
| Mythic | 3 | 85 |
| Mythic | 4 | 160 |
| Mythic | 5 | 275 |

- A single saved entry was proposed to count toward every eligible item equipped at the moment the entry is made, e.g. the equipped asteroid, rocket, moonlet and portal skin. The user's 'yes to everything else' is treated as approval of this proposal. Keep separate progress per item and resume it after unequip/re-equip.
- Earlier assistant suggestions included shop-point prices, but the owner rejected that initial answer and emphasized entries. The later proposal explicitly asked whether points should also be charged; 'yes to everything else' is ambiguous about whether that means the prior question or the entry-only approach. **Do not deduct points or invent a price without clarification.** Implement entry tracking, cumulative progress and independent unlocked-stage/preview work. Record this ambiguity and keep any additional point-cost step configurable or pending without blocking the entry-based features.
- Count a newly saved entry once, with equipped item IDs captured at the time of creation. Do not double count edits, failed saves, reloads, imports, sync retries or duplicate delivery. Do not retroactively credit historical entries where equipment at creation is unknown. Persist progress with stable item IDs; reconcile sync/retries and concurrent devices without lost progress or duplicate increments. Follow existing storage/sync patterns and document handling of deletion and device conflicts rather than silently inventing destructive semantics.
- Unlocks are permanent. Each item retains its own progress, unlocked stages and selected unlocked stage; synchronize these through the app's existing sync system. Stages already legitimately unlocked and old saves must remain valid. Previewing must not unlock, spend, change ownership or overwrite the equipped stage.
- Duplicate crates give shards. Preserve the existing duplicate reward behaviour; the earlier idea of a separate shard-for-stage exchange was not separately agreed as a requirement.
- Legendary/Mythic items are mostly crate items, with only a very few available in the shop. Preserve any existing ownership and current acquisition methods unless an explicit catalogue change is approved; do not silently remove or reprice existing items. Exact identities of the few shop-available items were not chosen.

### Portal gun decisions

- Base look: approved **Crescent cannon** — pitch-black moon-shaped body, recessed luminous core and short barrel. Glow shows next portal colour; fit phone above bottom controls and PC in a usable position.
- G1 approved: while equipped, hold Alt and left-click on PC to shoot, keeping ordinary clicks usable. Respect existing alternate controls and accessible activation where possible.
- G2: owner asked for a **better phone aiming proposal** and has not yet approved a replacement. Proposal for discussion: tap the gun to enter an explicit aiming mode, then drag anywhere in an unobstructed aiming area while a floating crosshair/ghost ring follows the finger with a small offset so the fingertip does not hide it. The aim line originates at the actual muzzle. Lift to fire, or drag back to the gun/cancel control to cancel. Avoid capturing normal scrolling, buttons, form fields or the asteroid slingshot, and retain a clear way to exit aiming mode. Make placement and cancellation discoverable. This is a proposal, not a confirmed design; do not present it as approved.
- G3 approved: allow the gun to be moved to a comfortable position, remembering it per device; keep it visible and operable after resize/orientation change and out of critical controls.
- G4 approved: quick muzzle flash, gentle recoil, soft sound subject to existing setting, short phone haptic if supported.
- G5 left blank by the owner. Existing two-colour display and colour-switch behaviour are recorded as built; preserve them. Do not infer approval of a new change solely from the blank answer.
- G6 approved: small illuminated dots show the number of currently open portal pairs; accommodate pair limits and make the meaning accessible.
- G7 was not explicitly answered. The earlier suggestion was a red shortened aim line over invalid placement. Preserve current behaviour; do not treat an explicitly unanswered item as separately approved.
- G8 approved: portal created by a shot faces back towards the gun; verify from different angles and preserve existing geometry.
- G9 approved: ghost placement ring at the intended point plus a clear indicator of the partner portal's outgoing direction. Match actual placement/physics and avoid implying a partner exists when it does not.
- G10 approved: gun skins in the shop, following the established Common-to-Mythic quality gap. Individual skin designs and acquisition details were not specified. Preserve existing gun functionality and do not claim generic recolours meet a future unique skin design.

### Other open-question answers

- Q3 permanent unlocks: yes. Q4 duplicate crates: shards. Q5 cross-device stage/selection/progress sync: yes, with retry-safe state and honest conflict handling.
- Q6–Q8 order approved: (1) alignment, defaults, old icons, (2) existing Common/Rare/Epic remodels and core shop previews, (3) complete and visually review the three started Legendary/Mythic asteroids, (4) complete remaining Legendary/Mythic items in testable groups, (5) Collection/Wishlist and remaining presentation alongside the related work. Check current repository status first; do not mistake historical incomplete status for current evidence.
- Q9 approved: individual signature sounds with a shared rarity family, soft during ordinary use, respect sound setting, avoid excessive combined volume.
- Q11 approved Crescent cannon. Q12 approved order: Phoenix rocket, R4 Legendary asteroid rules, R5 Legendary rocket rules, R6 Legendary moonlet rules, R8 Mythic comet, R13 Mythic Eclipse moonlet. Propose genuinely individual rules for R4/R5/R6 before building them; owner specifically asked they not duplicate existing skills. Prior notes say Phoenix should be a whole animated phoenix, R8 turns into a comet, and R13 needs a better proposal. Do not mark new rules selected when they were not.
- Q13 approved parked-item interpretations: slingshot arm effect reacts to item; rockets have distinct launch and trail; deal drawer puts name, stage and next action first with remaining details in expandable sections; analytics loading skeletons match future card/chart positions; 'last updated' clearly distinguishes local changes from successful sync. Preserve actual behaviours and data.
- Q14 approved: per-item/stage short motion recording on phone and PC viewports showing idle, movement, main reaction and return; include frame sheets for fast events and inspect the actual app as well as showroom.
- Q15 approved: a roughly five-minute real-iPhone/Windows check of asteroid preview, dragging, impact, return, rocket preview including launch/trail, portal, shop and persisted equipped look/stage. Clearly distinguish simulated viewport tests from real device checks.
- Q16 approved: measure real-device frame time before claiming smoothness. 16.7 ms corresponds to a 60 Hz frame interval; treat as a target, not a universal hard promise, and record missed frames, long stalls and device refresh rate. Preserve identity in lean mode.
- Q17 approved: investigate Safari crash with existing `?lean=1` and crash report. Compare sessions, canvas dimensions/count, device pixel ratio and long tasks, starting with large/continuously animated canvases. These are hypotheses, not proven cause; respect privacy and do not send the report externally.
- Q18 approved: record Stormheart on real iPhone while idle, held, in flight, on moon impact and returning, including after scroll and another theme colour; compare to showroom. Report whether real device access actually exists.
- Q19 approved: resolve narrow-PC bottom-bar label overlap while preserving access to all actions and phone layout.
- Q20 approved: shared workflow document for branch ownership, review, builds/deployment and honest incomplete status; begin with a read-only shop and checklist audit, respecting actual owner branch/deployment rules.
- Q21 approved: concise AGENTS item-art rules for actual-size readability, bright/dark moon contrast, distinct stages, lean-mode identity, observed motion and honest real-device status. Respect existing instructions.
- Q22 approved: real pictures for old items, readable actual-size moonlets, safe Try in app, item sounds, comparison of appearance/effects. Show gameplay stats only for items that actually affect them.

## Approved remodels 1–43

All descriptions apply to cards, showroom, live preview and actual equipped appearance, with signature effects attached to the true moving object. New shapes and effects must preserve current ownership/acquisition, rarity and function.

1. Default asteroid: irregular charcoal rock, layered stone, small craters and softly lit edge; existing fire attached; moon impact produces rock dust.
2. Iron rock (Common): chipped dark iron plates, scratches and metallic seams; highlights catch moonlight.
3. Basalt rock (Common): rough volcanic stone, angular ridges, tiny warm cracks and dark flight dust. Keep it distinct from the newer Basalt asteroid.
4. Moss rock (Common): uneven deep-green moss on a rocky core, small mineral growths and green motes.
5. Slate rock (Common): thin overlapping dark layers, sharp broken edges and cool highlights.
6. Rust rock (Common): weathered iron, rust patches, pits, exposed metal and rust-coloured dust.
7. Sand rock (Common): pale eroded stone, wind-carved grooves and sand-grain trail.
8. Clay rock (Common): warm baked surface, broad cracks, chips and a clay-dust impact puff.
9. Pine rock (Common): dark stone with branching needle-like green minerals and faint motes.
10. Dusk rock (Common): purple-grey stone, dark side, softly rose-lit edge with changing light.
11. Ice rock (Rare): solid blue-white ice, deep internal fractures, uneven surface and impact chips.
12. Glass rock (Rare): dark translucent fractured glass, internal light and edge glints.
13. Frost rock (Rare): dark stone covered in branching frost, frost dust and impact shimmer.
14. Cobalt rock (Rare): jagged dark-blue mineral, bright seams and travelling blue highlights.
15. Jade rock (Rare): irregular polished jade, pale inner veins and gentle impact glow.
16. Amber rock (Rare): translucent amber, darker suspended inclusions and moving warm interior light.
17. Rose rock (Rare): dark-rose mineral petals around core with softly lit edges.
18. Ash rock (Rare): charcoal, silver ash, warm cracks and short ash plume.
19. Collector rock (Rare): polished dark stone with contrasting embedded minerals catching light individually; preserve collection-reward unlock.
20. Ember rock (Epic): fractured coal-like body, bright core and cracks; impact flare and embers.
21. Aurora rock (Epic): dark crystal and coloured ribbons flowing over/around it, thin colour-band trail.
22. Magma rock (Epic): broken volcanic plates above molten core, brighter in flight and impact pulse.
23. Void rock (Epic): uneven black core with sharp floating fragments, purple rim and inward-curving particles.
24. Toxic rock (Epic): dark armour, luminous green pockets, crystal growths and fading light droplets.
25. Curator rock (Epic): refined dark core with suspended minerals spreading on impact; preserve earned unlock.
26. Nova rock (Legendary): small star core within fractured dark shell, warm arcs and impact ring; preserve earned unlock.
27. Solar rock (Legendary): dark rock, wide golden channels, heated orbiting fragments and gold-spark trail.
28. Pulsar rock (Legendary): dense blue-white core, broken rings and coordinated measured pulse intensified on impact.
29. Archivist rock (Legendary): dark faceted core, engraved floating fragments, sequential colour cycle; preserve set unlock.
30. Prism rock (Mythic): dark crystal with separated facets and lit inner prism; refraction and impact alignment.
31. Ruby livery (Common): graphite rocket hull with ruby panels, red engines and fine ruby trail.
32. Sea livery (Rare): deep-blue hull, swept fins and fluid blue exhaust.
33. Moss livery (Rare): dark-green hull, branching mineral markings and green particle trail.
34. Gold livery (Epic): black hull, shaped gold armour, illuminated seams and layered engine trail.
35. Violet livery (Legendary): sculpted dark hull, violet-lit wings, rotating engine ring and fragment trail.
36. Default rocket: complete hull, fins, engine and aligned exhaust with polished normal appearance.
37. Existing titles: distinctive readable name/rarity presentation; e.g. Night shift moonlit accent and Hour legend celestial frame. Preserve actual title text and function.
38. Existing abilities Gold dust, Pop, Wake, Echo ring, Star rain, Launch flare, Hard hitter, Crown fall and Aurora: individual icons and faithful launch/landing/hard-bounce demonstrations matching actual effects. Include any additional existing abilities discovered in the full audit.
39. Themes: real miniature previews of each existing theme's actual shapes and framing, e.g. Gothic arches, Cyber cut corners/circuit lines, Observatory star-chart style. Include other registered themes.
40. Generated rocks: inventory every actual generated ID/name and give each a stable individual material-based shape, surface and effect. Account for changing runtime generation/registration and existing saves, including crate-only generated items; no blanket generic icon.
41. Default moonlet and portal: detailed normal look, matching preview, aligned ring/opening/lighting and appropriate interactions.
42. Same recognizable design across card, large view, preview, equipped state, Daily and Collection; preserve existing economics.
43. Audit complete runtime catalogue including earned, crate-only, generated and existing Legendary/Mythic items so no item silently falls back to generic placeholder.

## Approved refinements 44–90

44. Iron: dark stone beneath chipped metal, scratches follow each plate.
45. Basalt: porous patches and sharp broken ridges, distinct from newer Basalt asteroid.
46. Moss: varied patch sizes and raised growth with visible exposed rock.
47. Slate: thin layers visible around outline with a few lifted chips.
48. Rust: deep oxidation blends into exposed scratched metal, worn brighter edges.
49. Sand: grains peel away from grooves into trail during flight.
50. Clay: cracks vary in width/depth with small chips.
51. Pine: multiple branching mineral clusters visible at different angles.
52. Dusk: subtle mineral bands visible even on darker side.
53. Ice: fractures at different depths and clear areas showing inner layers.
54. Glass: differently angled faces/reflections, dark edges define silhouette.
55. Frost: branching frost spreads briefly from moon contact, then rests.
56. Cobalt: raised crystal edges from seams catch light separately.
57. Jade: pale veins beneath surface, worn darker stone.
58. Amber: inclusions have distinct shapes and stable positions through rotation.
59. Rose: mineral petals layered at varied depths around darker core.
60. Ash: loose flakes lift with acceleration to reveal warmth.
61. Collector: individually cut/materialed minerals balanced around core.
62. Ember: inner light slowly breathes and flares more quickly at impact.
63. Aurora: ribbons wrap around surface and pass behind asteroid.
64. Magma: plates shift slightly with brightening core and remain attached.
65. Void: each fragment has recognizable shape and stable front/back orbit.
66. Toxic: recessed green pockets illuminate surrounding armour.
67. Curator: suspended pieces at varied distances turn independently.
68. Nova: scorched broken shell illuminated by inner star.
69. Solar: light travels through channels, fragments brighten sequentially.
70. Pulsar: core, rings and trail share a measured pulse.
71. Archivist: different engravings on fragments, sequential colour.
72. Prism: refracted inner light reflects onto outer facets.
73. Default rocket: attached ignition, exhaust and natural flight-end fade.
74. Ruby: shaped panels have depth and follow hull.
75. Sea: narrow engine origin, widening soft blue particle exhaust.
76. Moss livery: branching markings brighten at launch and settle.
77. Gold: bright engine-trail centre with separate outer gold streams.
78. Violet: rotating engine ring remains attached during turns; fragments follow.
79. Titles: readable at actual display size, effects/frame around rather than over text.
80. Abilities: faithful previews trigger at their correct actual events.
81. Themes: miniature demonstrates multiple real themed boxes.
82. Default moonlet: varied craters, directional light readable at actual size.
83. Default portal: visible rim, subtle interior motion, short correct crossing response.
84. Generated items: stable unique combination of shape, surface and effect per actual item.
85. Similar materials have distinct geometry/light/particles (quartz/crystal/glass; ice/frost).
86. Trails originate from actual object; impact effects start at real contact.
87. Card shape/material match preview and equipped object.
88. Readable rarity progression: grounded Common, more intricate Rare, transformed Epic, increasingly elaborate Legendary/Mythic.
89. Watch each look idle, moving and reacting on phone and PC.
90. Preserve old item name, ownership, equipped state, price and unlock method during remodel.

## Approved material designs 91–110

Apply these to matching existing generated item names/materials after actual inventory; retain each actual name, ID, rarity and state. Where multiple generated items share a material, make their individual shapes, patterns and effects stable and distinct.

91. Quartz: grey rock, milky points, edge light and pale-grain flight dust.
92. Granite: rough uneven light/dark mineral grains and mixed impact dust.
93. Coal: deep-black layered rock, sharp edges, glossy faces and faint charcoal dust.
94. Chalk: pale porous worn stone with grooves and soft white dust.
95. Flint: dark hard stone, smooth broken faces, pale crust and impact edge glint.
96. Pumice: porous volcanic rock with varied cavities and fine flight dust.
97. Copper: dark stone with copper deposits, green oxidation and warm highlights.
98. Marble: dark softly polished body, pale veins curving around actual shape.
99. Zinc: cool grey overlapping dull metal surfaces with bright chipped edges.
100. Agate: rough exterior and exposed face with thin curved bands.
101. Opal: dark stone with translucent deposits, angle-dependent colour and coloured dust.
102. Garnet: rugged core with deep-red points lighting sequentially on impact.
103. Onyx: polished black layered ridges, narrow silver edge, close dark fragments.
104. Pearl: irregular stone with smooth growths, independent soft sheens.
105. Topaz: dark core and angular golden crystals, tips briefly glowing on acceleration.
106. Lapis: deep blue, gold flecks and pale seams with rotational glints.
107. Moonstone: charcoal and translucent pale-blue plates with cool travelling light.
108. Beryl: long narrow crystals at varied angles, fine flight particles.
109. Rare Quartz: large fractured quartz around dark core, near-hovering points react to impact.
110. Rare Granite: fractured granite with exposed mineral pockets illuminated from impact point.

## Approved additional lower-rarity looks 111–118

These were proposed as additional items, not necessarily existing IDs. Integrate with current catalogue/appropriate established acquisition and disclose any price/acquisition decisions; do not conflate them with existing same-named items.

111. Common Slate rocket: compact graphite, layered fins, silver engine glow and dark-dust trail.
112. Common Copper rocket: dark hull, worn copper panels, warm engine and copper launch sparks.
113. Common Frost moonlet: cratered body, thin frost edge, pale patches and cool orbital light.
114. Common Ember moonlet: small dark body, warm seams brightening gently in motion.
115. Rare Crystal rocket: dark hull, crystal fins, bright engine and fading crystal fragments.
116. Rare Aurora rocket: sleek dark hull with moving colour band and layered trail.
117. Rare Ember moonlet: cracked body, warm core and close orbiting embers.
118. Rare Frost moonlet: icy craters, thin broken ice-fragment ring that brightens on interaction.

119. Every Common has recognizable silhouette and grounded material/motion.
120. Rare crystal, ice and metal project from/surround cores and remain visible on phone.
121. Every Common/Rare item has at least one fitting individual idle motion/light.
122. Each material has its own real-contact impact, including dust, chips, embers or glints.
123. Each look has a material-specific attached trail.
124. Shop cards show recognizable real texture and outline.
125. Every look supports showroom inspection and safe real-app preview.
126. Similar generated items have consistent, distinct arrangements.
127. Generated remodels retain existing IDs, names, rarities, ownership and acquisition.

## Approved refinements 128–150

128. Quartz: visible depth in large points and chips at bases.
129. Granite: stable varied grain patterns around rotating surface.
130. Coal: glossy broken faces reflect while rough sections remain matte.
131. Chalk: dust trail thins gradually as it slows.
132. Flint: pale crust wraps edges around exposed dark broken interior.
133. Pumice: varied cavity sizes/depths, readable as porous.
134. Copper: green oxidation at deposits' edges and warm exposed highlights.
135. Marble: veins continuous across adjacent surfaces as it turns.
136. Zinc: subtle brightness separates overlapping surfaces.
137. Agate: bands follow exposed face and appear to continue beneath edge.
138. Opal: shifting colours remain within deposits while surrounding rock is stable.
139. Garnet: points near impact illuminate first, then others.
140. Onyx: fine edge light keeps dark fragments visible on black.
141. Pearl: each growth has curved highlight moving with light source.
142. Topaz: long crystals visibly project without covering asteroid counter.
143. Lapis: varied fleck sizes fixed to rotating stone.
144. Moonstone: cool light moves under translucent plates; dark core visible in gaps.
145. Beryl: crystals vary in length and angle.
146. Common Slate and Copper rockets differ in hull silhouette and finish.
147. Rare Crystal fins and Aurora colour band appear in real flight including small Add-flight rocket.
148. Common/Rare moonlet details and fragments remain readable in front of and behind moon.
149. Existing/generated designs have stable silhouettes and patterns across visits, cards, previews and equipment.
150. Review similarly named Ice rock, Frost rock, Froststone and Glacier Core side by side and distinguish shape/effect.

## Approved improvements 151–165

151. Show per-item equipped-entry progress and next threshold in shop and Collection.
152. After an entry saves, briefly update relevant equipped-item progress without covering form/controls.
153. When a stage unlocks, show its parts assembling and offer Equip new stage / Keep current stage; never forcibly replace the selected stage.
154. Display separate progress for equipped asteroid, rocket, moonlet and portal skin, and other eligible categories if supported.
155. Each item's count persists when unequipped and resumes when equipped again.
156. Inspect all stages and show remaining equipped-entry count for next unlock.
157. Clearly mark crate-only vs shop-available on cards/details based on actual catalogue.
158. On duplicate crate show both the item and shard reward.
159. Reveal uses item's shape, colour and signature motion, with Mythic stronger than Legendary.
160. Allow skipping a reveal and replaying afterwards, without changing rewards.
161. All Common/Rare including generated items have distinct shape, material and at least one attached motion/effect.
162. Verify defining material detail at actual phone size.
163. Share a consistent item design/renderer across card, showroom, preview and equipped appearance where appropriate; verify the true result, not merely shared code.
164. Review similar names/colours together and differentiate shapes/effects.
165. Preview complete selected loadout together — asteroid, rocket, moonlet and portal — without mutating ownership/equipment; make the individual selections and exit clear.

## Acceptance and honest status

1. Inventory the current runtime catalogue, including dynamic generation and all registrations. Produce an item-by-item coverage table with ID, display name, category, rarity, existing acquisition and saved state, renderer/icon, implementation and test status. Confirm all items are covered, including defaults and the eight proposed new looks. Preserve IDs and existing save compatibility.
2. Record completion status for every numbered request 1–165, owner answers Q1–Q22 and gun G1–G10. Identify previously approved earlier-brief work still pending. Do not represent G2 phone aiming proposal, G5 changes, G7 or extra point fees as independently approved. Seek a decision for unresolved scope when necessary while completing independent work.
3. Test each look in card, enlarged showroom, real-app preview and equipped setting on PC and phone-sized viewports. Watch idle, hold, flight, impact, return, portal and rocket events where relevant; inspect similar materials and rarity comparisons. Test multiple concurrently equipped items, lean mode, scrolling, motion layering, controls and actual touch/desktop interactions.
4. Test saved-entry progress for multiple simultaneously equipped items, changes of equipment, failed saves, edits, deletion, imports, retries, reload, synchronization and concurrent devices. Ensure an entry never double-counts; document unresolved merge/deletion semantics. Test stage thresholds, permanent unlock, old saves, independent stage choices, previews and duplicate shard rewards. Use fake cloud, never real customer data or the real service.
5. Check build and applicable existing tests sequentially, adding targeted regressions where necessary. Visually review animations rather than relying on nonempty canvas assertions or still screenshots. Report which behaviours were seen on a real iPhone/Windows device vs simulated viewports, and actual test outcomes, incomplete work and owner decisions outstanding.
