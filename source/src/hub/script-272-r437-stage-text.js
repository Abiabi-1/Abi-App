// Round 437: stage names and one-line descriptions that match the 3D art.
(function (W) {
  'use strict';
  const L = W.hubR351l; if (!L || !W.hubGL) return;
  Object.assign(L.stages, {
   "sr_void": [
    "Singularity: small black ball with a thin violet light ring.",
    "Event Horizon: first glowing disc, brighter on the side that turns towards you.",
    "Accretion: wide streaked disc, rock pieces spiral in and stretch into threads.",
    "Reality Collapse: space round it cracks like glass.",
    "Devourer of Worlds: tall light arch above and below, two jets."
   ],
   "sr_world": [
    "First Coast: young ocean world, a few islands, clear shallows and waves on the beaches.",
    "Storm Belt: a towering storm with a dark eye, rain below it and lightning inside the clouds.",
    "Drifting Continents: wide land with snowy mountains, rivers, a smoking volcano and lava along the seams.",
    "Long Night: cities joined by roads, standing aurora curtains and a moon that throws its shadow.",
    "Genesis: the crust opens into floating plates round a small glowing world, inside a ring of ice and rock."
   ],
   "ast_aurora": [
    "Night Stone: black polished ice with frost edges. Real northern light moves deep inside.",
    "Frozen Sky: the stone clears. Every face shows another part of the aurora, ice horns grow and snow drifts round it.",
    "Crown of Lights: tall ice spires with curtains of light between them. A wolf sleeps deep in the ice.",
    "The Stirring: the ice is open. A wolf looks out, dark as the night, with burning blue eyes, marks of light and a crown of ice. It watches your finger.",
    "Moon Chaser: the whole wolf stands on the frozen rock while the sky turns behind it. In fast flight it runs. Now and then it howls, and the sky answers."
   ],
   "sr_forge": [
    "Banked Coals: dark iron ball, glow through the slits.",
    "Bellows: plates breathe open and shut, heat follows the breath.",
    "Three Smiths: three arms with hammers strike in turn, sparks bounce.",
    "Star Press: turning ring squeezes the core, which goes from orange to white.",
    "Starbirth: cage opens like a flower round a small star."
   ],
   "sr_titan": [
    "Fossil: mossy boulder, face barely visible, slow breath of dust.",
    "Watcher: one amber eye opens, pupil narrows in the light.",
    "Hornwake: curved horns push out, stone crumbles off.",
    "Many Eyes: smaller eyes open one after another and blink separately.",
    "Mountain Unbound: shoulders and two hands grip the rock from inside."
   ],
   "sr_prism": [
    "First Plane: clear glass pyramid with real light bending.",
    "Crossed Light: second pyramid through the first, beam splits into colours.",
    "Unfolding: faces slide apart and lock into a star.",
    "Impossible Volume: turns through itself, the inside becomes the outside.",
    "Infinite Geometry: endless smaller copies inside."
   ],
   "cx_prism": [
    "Rough Cut: smoky stone with one polished face.",
    "Inclusion: polished diamond, a frozen spark inside.",
    "Crystal Bed: three diamonds grow from one base.",
    "Sun Catcher: loose centre diamond swings.",
    "Spectrum: opens into four thin crystal wings that beat slowly."
   ],
   "cg_m1": [
    "Gold Dust: polished deep blue stone, gold flakes with real shine.",
    "Meridian: a gold vein splits the stone inside a brass ring.",
    "Star Chart: engraved lines light up.",
    "Navigator: two brass rings turn round the stone.",
    "Written in the Stars: full star globe with gears and a small night sky inside."
   ],
   "cg_m2": [
    "Red Seed: dark red crystal, tiny flame inside.",
    "Hot Fault: glowing cracks run across, a shadow moves behind them.",
    "Barbed Husk: thorns grow, a claw presses against the inside.",
    "Ruby Drift: shell opens in five floating pieces, one bright eye looks out.",
    "First Fire: small fire dragon curled round the crystal, wings folded, tail moving."
   ],
   "my_core": [
    "Deep Nick: black stone with one violet slit.",
    "Drawbridge: two claws open, light threads stretch between them.",
    "Three Anchors: third claw closes the triangle, knot of light turns inside.",
    "Tidal Lock: bright rings turn round the knot.",
    "Inward Star: the knot becomes an inside-out star, claws float free."
   ],
   "my_geode": [
    "Pocket: rough grey stone, small opening with green light.",
    "Grotto: wider opening, crystal floor with reflections.",
    "Reef: crystal coral fills the cave.",
    "Glass Garden: floating crystals, glowing drops fall and leave rings.",
    "Cathedral: stone halves open, tall columns with light walking between them."
   ],
   "my_heart": [
    "Kindling: clear ice, small flame inside.",
    "Melt Channel: meltwater runs inside, steam leaves through one crack.",
    "Arrowhead: two ice wings, flame shows through the thin side in a turn.",
    "Split Wake: two tails, warm gas and cold ice dust.",
    "Perihelion: long ice prow over white fire, tails curl in turns."
   ],
   "my_twin": [
    "Companion: blue star, small amber star passes in front.",
    "Double Dawn: two equal suns with boiling surfaces, each lights the other.",
    "Mass Transfer: bridge of fire flows across, the small one swells.",
    "Close Approach: almost touching, stretched egg-shaped, flares jump over.",
    "Binary Ballet: figure-eight of fire round both."
   ],
   "my_chrono": [
    "Timestamp: split stone with a watch face showing the real time.",
    "Slip: stone halves slide apart, gears turn behind them.",
    "Parallax: three slices at different depths, each with a moving wheel.",
    "Afterimage: a glowing trace follows behind.",
    "Time Quarry: open watch in a floating stone ring."
   ],
   "my_pearl": [
    "Nacre: large rainbow pearl.",
    "Half Shell: opening shell with a shining inside, the pearl reflects it.",
    "Spoonlight: third shell leaf, small pearls orbit on bent paths.",
    "Slingshot: a bow of light bends round the pearl.",
    "Mother of Pearl: flower of eight shining leaves."
   ],
   "my_sovereign": [
    "Royal Courier: slim ivory hull, gold nose, blue glass cockpit.",
    "Gilded Keel: gold keel, engraved bands, small folded wings.",
    "Imperial Standard: six feather wings per side open at launch.",
    "Royal Escort: two small ships fly beside it.",
    "Crown Fleet: longer hull with gold crest, four escorts, wings with light edges."
   ],
   "my_weaver": [
    "Needle: thin silver needle with a glowing eye.",
    "Spindle: thread winds round a turning spindle.",
    "Three Shuttles: three small shuttles pull threads behind.",
    "Cross Stitch: threads cross and knot, small stars hang on the knots.",
    "Celestial Tapestry: wide glowing cloth behind the ship that waves with the turn."
   ],
   "my_eclipse": [
    "Dusk Wing: matt black hull, thin orange edge.",
    "Conjunction: dark disc slides over a small sun in the hull.",
    "Equinox: one gold wing, one silver wing, each with its own light.",
    "Penumbra: half-circle ring round the wings, soft shadow behind.",
    "Totality: complete black disc with a living corona."
   ],
   "rk_eclipse": [
    "Sun Pin: gold lance with a sun stone.",
    "Daybreak: two curved horns, light runs from tail to tip.",
    "Twin Horizons: neck of moving scales, dragon head with closed eyes.",
    "Solar Shears: eyes open, thin wings with the sun shining through.",
    "Crown of Day: full dragon, bending body, moving jaw and tail."
   ],
   "my_observatory": [
    "First Light: brass telescope on a small stone.",
    "Stargazer: the dome opens for the telescope.",
    "Survey Deck: round platform with lamps and stairs.",
    "Celestial Survey: small dishes turn, light lines link nearby stars.",
    "Discovery: two domes, a ring rail with a moving lamp."
   ],
   "my_garden": [
    "Meadow: small island, grass in the wind, one tree.",
    "Springwater: stream and waterfall with mist.",
    "Archipelago: two side islands, hanging bridges.",
    "Turning Year: seasons pass over the trees, leaves or snow fall.",
    "Four Seasons: small village, lit windows, birds."
   ],
   "my_crown": [
    "Lost Jewel: one bent gold piece with a red stone.",
    "Exile: three pieces hang loosely round the stone.",
    "Royal Script: engraving glows as the pieces line up.",
    "Claimant: pieces almost join, light fills the gaps.",
    "Coronation: full crown held together by light."
   ],
   "my_seed": [
    "Embryo: glowing seed in earth, first shoot.",
    "First Shoot: young bark and leaves.",
    "Blossom: flowers open, petals fall.",
    "Harvest: glowing fruit, roots hold a floating rock.",
    "Star Willow: long hanging branches with stars as leaves."
   ],
   "ml_crown": [
    "Page: one gold bird with real wing beats.",
    "Pair: silver partner, they take turns leading.",
    "Procession: three birds in a line, turns run through them.",
    "Royal Flight: five birds, each with its own feather colour.",
    "Winged Court: seven birds round a blue gem."
   ],
   "ml_mirror": [
    "Quicksilver: drop of mercury that stretches with speed.",
    "Split Image: second drop leaves and melts back in.",
    "Looking Leaf: flattens into a polished leaf.",
    "Twin Skies: two leaves, each with a different sky.",
    "Silver Swallow: liquid bird with dripping wing tips."
   ],
   "ml_seed": [
    "Husk: closed seed pod, light through the skin.",
    "Cradle: pod opens, two sleeping baby planets.",
    "Fledglings: planets wake up: one with ice, one with lava.",
    "First Orbit: three planets leave the pod and return.",
    "Orbital Nursery: five small worlds on light paths."
   ],
   "ml_tide": [
    "Still Pool: ball of clear water with light patterns inside.",
    "Undertow: bubbles, currents, a dark shape far below.",
    "Crest: wave rises against the direction of travel.",
    "Breaker: wave curls, breaks and leaves foam.",
    "King Tide: sea dragon of water with scales and fins circles the ball."
   ],
   "ml_lantern": [
    "Night Watch: paper lantern, one living flame.",
    "Silk Frame: bamboo ribs, silk with visible threads.",
    "Moon Print: cut pattern throws a moving shadow picture.",
    "Petal Guard: metal petals shield the flame when it flies fast.",
    "Keeper of Hours: roof with two small lamps and tassels."
   ],
   "ml_echo": [
    "Chime: hanging glass drop.",
    "Resonance: bronze lip, light ripples on contact.",
    "First Fork: tuning fork that visibly trembles.",
    "Counterpoint: second fork answers a moment later.",
    "Answering Bell: carved bronze bell in a frame, swings out slowly."
   ],
   "my_pulsar": [
    "First Beat: small white-blue star, clear beat.",
    "Polarity: two thin beams that sweep round.",
    "Magnetic Veil: glowing field lines, broken rings on each beat.",
    "Lighthouse: the beams burn wider and brighter.",
    "Magnetar: crust cracks and heals, twisted field."
   ],
   "my_infobs": [
    "Aperture: brass ring, deep starfield behind it.",
    "Long Exposure: stars leave long light tracks.",
    "Iris: eight metal blades open and shut.",
    "Deep Field: turning galaxy with real depth.",
    "Beyond the Lens: second lens in the galaxy."
   ],
   "my_cosmos": [
    "Hairline: thin glowing crack.",
    "Underlight: crack opens, colour behind it.",
    "Splinters: glass pieces lift, lit at the edges.",
    "Other Skies: each piece shows a different sky.",
    "Reality Shatter: a ring of floating pieces round a deep hole."
   ],
   "my_timekeeper": [
    "Sundial: stone arch with a moving shadow.",
    "Escapement: large gear ticks inside the arch.",
    "Contrary Hours: two rings turn against each other.",
    "Borrowed Moment: a third ring of hours.",
    "Rewind: full clock movement as a tunnel."
   ],
   "my_mirror": [
    "Still Water: standing mirror of mercury, silver frame.",
    "Silver Wake: ripples run over the surface.",
    "Mercury: the surface bulges and drops leave the frame.",
    "Twin Sky: shows the sky on the other side.",
    "Through the Glass: the frame melts into liquid silver."
   ],
   "gn_void": [
    "Night Bow: black bow with a violet slit.",
    "Loose Teeth: floating blades tighten while charging.",
    "Magnetic Rails: long rails, light runs along them.",
    "Captured Gravity: small black hole in the chamber.",
    "Singularity Shot: blades fold back, the black hole gets its own disc."
   ],
   "ab_aurora": [
    "Green Hour: one soft green curtain.",
    "Ribbons: a second curtain folds over the first.",
    "Violet Edge: violet light climbs out of the green.",
    "Polar Crown: tall bright folds.",
    "Whole Sky: white-edged curtains fill the sky."
   ],
   "th_prism": [
    "Cut Edge: thin coloured edge.",
    "Refraction: a rainbow runs along the edge.",
    "Thick Glass: a deeper pane with a second edge.",
    "Layered Panes: two panes, one behind the other.",
    "Full Spectrum: bright layered glass."
   ],
   "ct_myth": [
    "Silver Ink: written with a silver pen.",
    "Constellation: seven stars around the name.",
    "Deep Sky: faint star orbits behind it.",
    "Star Map: thin lines join the stars.",
    "Starlight: the letters shine from inside, a shooting star passes."
   ],
   "cg_m3": [
    "Copper Script: hammered copper.",
    "Hot Metal: heat runs through the letters.",
    "Forge Fire: small flames rise from the letters.",
    "Two Hands: two golden hands reach out below.",
    "First Sun: a small sun turns above the name."
   ],
   "ast_nova": [
    "White dwarf: rock plates, white light in the gaps.",
    "Rupture: plates lift with the beat.",
    "Supernova: plates float on a shell of fire."
   ],
   "cx_solar": [
    "Granulation: boiling surface.",
    "Sunspots: dark spots drift with the turn.",
    "Prominence: tall loops of fire."
   ],
   "cx_pulsar": [
    "Neutron core: blue star in cracked armour.",
    "Magnetic poles: two sharp beams.",
    "Lighthouse: brass lenses aim the beams."
   ],
   "set_c": [
    "Tablet: violet slate with glowing signs.",
    "Manuscripts: gold pages float around it.",
    "Lost library: two towers with lit windows."
   ],
   "cg_l1": [
    "Nacre: deep rainbow shine.",
    "Filigree: silver setting, four sapphires.",
    "Imperial jewel: platinum petals tipped with diamonds."
   ],
   "cg_l2": [
    "Onyx: polished black, gold veins.",
    "Meridian: engraved gold rings turn.",
    "Imperial palace: small gold city with lit windows and flags."
   ],
   "sr_solar": [
    "Sanctum: closed gold shrine, light through the joints.",
    "Sun lock: ring locks turn one by one.",
    "Forbidden sun: doors open, two winged guardians, a small sun inside."
   ],
   "sr_abyss": [
    "Trench: black glass with blue light far down.",
    "Coral: branching horns, two eyes.",
    "Deep king: see-through crown, floating arms, slow swimming movement."
   ],
   "sr_sentinel": [
    "Permafrost: face deep inside clear ice.",
    "Vigil: ice cracks off, horns, glowing eyes.",
    "Frost guardian: carved helmet, ice beard, frost breath."
   ],
   "sr_foundry": [
    "Smelter: furnace with a glowing grate.",
    "Pressure: wheels turn, steam escapes.",
    "Hydraulics: three pistons strike in turn."
   ],
   "lg_clockwork": [
    "Orrery: brass sun and moon on arms.",
    "Escapement: visible gears, ticking movement.",
    "Clockwork eclipse: moon really covers the sun, corona lights the brass."
   ],
   "lg_halo": [
    "Diamond: clear crystal with an inner light.",
    "Corolla: six thin petals.",
    "Lotus: two rows of petals and spots of light."
   ],
   "lg_harrier": [
    "Interceptor: white and gold fighter.",
    "Talon: two hooked blades swing out.",
    "Falcon: second pair of wings, folds into a dart at top speed."
   ],
   "lg_starbreaker": [
    "Siege craft: heavy blue steel with scratches.",
    "Rails: charge runs along two rails.",
    "Star piercer: plates lift, nose splits, white beam at launch."
   ],
   "lg_emberphoenix": [
    "Copper fledgling: hammered copper bird.",
    "Pinions: feathers slide over each other.",
    "Reassembly: burning joints, loose glowing feathers."
   ],
   "rk_sail": [
    "Voyager: folded gold foil.",
    "Twin masts: two sails with real creases.",
    "Regatta: four sails fill with light and lean into the turn."
   ],
   "rk_aurora": [
    "Ice keel: glass body with light inside.",
    "Ray: fins wave like a manta ray.",
    "Northern spirit: long fins trail a polar light curtain."
   ],
   "lv_violet": [
    "Amethyst: violet lacquer with star flakes.",
    "Violet current: side panels open, light flows.",
    "Afterglow: two boosters, violet flame with shock diamonds."
   ],
   "lg_gilded": [
    "Archway: carved gold arch.",
    "Keyholder: locks turn, light in the joints.",
    "Audience: the heavy doors open."
   ],
   "lg_ashen": [
    "Basalt: cracked stone gate.",
    "Cinder: lava in the cracks, rising ash.",
    "Crucible: molten doors behind the stone."
   ],
   "lg_frost": [
    "Looking glass: clear ice pane.",
    "Rime: frost flowers grow inward.",
    "Refreeze: cracks run through the ice."
   ],
   "gn_solar": [
    "Sun bow: brass lens with a spark.",
    "Collectors: heat chambers glow in order.",
    "Solar bloom: gold petals open round a small sun."
   ],
   "ab_storm": [
    "First bolt: one real branching bolt.",
    "Double strike: a second bolt, sparks on the ground.",
    "Storm: several bolts at once."
   ],
   "ab_crown": [
    "Crown: a heavy gold crown.",
    "Rubies: the stones light up one by one.",
    "Landing: a ring of gold dust."
   ],
   "th_gothic": [
    "Lancet: carved stone window.",
    "Candlelight: two candles light the stone.",
    "Rose Window: coloured glass glows in the arch."
   ],
   "ttl_legend": [
    "Gold Leaf: polished gold letters.",
    "Dial: a ring of sixty minutes.",
    "Second Hand: light sweeps over the name."
   ],
   "ct_legend": [
    "Gold Leaf: polished gold letters.",
    "Scrollwork: carved ornament above and below.",
    "Laurel: a moving laurel wreath."
   ]
  });
})(window);
