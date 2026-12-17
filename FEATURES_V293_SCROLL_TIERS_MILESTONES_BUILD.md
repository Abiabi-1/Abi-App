# R293 - Build: scroll fix, tier upgrades (meteor, moonlets, rocket), milestones, break-through per tier

Owner approved everything below on 17 Dec 2026 (see V289-V292 for the discussion).
Not built from the lists: 7, 25, 27, 30, 32, 36, 41, 43, 44, 45, 46 (no / unanswered).
Rules kept: add / fix only, no light mode, no cursor glow in Day End, nothing switched off by Reduce Motion, no bell sounds (realistic sounds only), no contact data anywhere.

## 1. Scroll fix (computer only)
1 break through the top / bottom edge while the page scrolls; 2 no scroll kick; 3 tail uses speed relative to the page; 4 orbiting bodies never pushed (they sleep with their box); 5 big scroll jumps move bodies with the page; 6 off-screen free body flies home when the box is in view (or after 7 s);
8 plan: a free body meets the ceiling -> ONE soft bounce (restitution 0.5, speed <= 500 px/s, crack mark) -> if the page still scrolls (or a second touch within 1.2 s) the crack opens and it breaks through and follows the page (`dkShift`); if scrolling stops the crack heals after 1.5 s and it stays; scrolling back up shows it, it flies home once the box is in view; same on the bottom edge; a body you throw yourself at the ceiling bounces as before; plus a small inertia lag behind the page;
9 lighter drawing while the wheel scrolls fast; 10 smoother tail (tongues grow / fade with speed); 11 Settings > Rocket: "Break through on scroll" switch (default on) + meteor size slider (default 0.62); 12 tests for wheel, touchpad (small wheel steps), arrow keys, Page Down / End, scroll-bar drag; 13 edge sounds (whoosh out / back in, rock knock on the crack).

## 2. Meteor tiers (phone + computer)
14 T1 embers fall from the tail; 15 T2 dust ring wobbles and glints near a moonlet; 16 T3 hit scars last 30 s; 17 T4 companion rock gets a trail, orbits the other way, clinks on a moonlet; 18 T5 hum pitch rises with speed + soft screen-edge glow pulse when fast; 19 T6 shock ring also twinkles the stars; 20 T7 crown shards shed on a throw and re-form, gold flare on break-through; 21 T8 ghost twin follows 0.5 s behind, gold streak on break-through.
31 level-up animation per tier (T1 ember puff + ping, T2 ring expands, T3 swell + ring pulse, T4 companion spirals in, T5 hum swell + edge ripple, T6 shock ring + star sweep, T7 shards lock in one by one, T8 gold flash + twin splits + moonlets flash in turn); 33 tier names (Ember, Dust, Swell, Companion, Hum, Shock, Crown, Gold) on the card; 34 tier impact sound (dull knock T0-2, sharper crack T3-5, deep boom T6-8); 35 return home = fire streak from the screen edge, longer with tier; 37 spin speed and rim light rise with tier.

## 3. Moonlets (phone + computer)
22 ring glow pulses with the hour count; 23 T2 thrown moonlet leaves a dust trail; 24 T3 near side lit when the meteor passes; 26 T5 chain reaction (hit moonlet nudges the next); 28 T7 thin orbit line; 29 T8 perfect-day gold constellation + chord on computer too; 38 busier hours orbit faster; 39 spark ring when a rocket-dropped moonlet arrives in orbit (the drop itself stays); 40 current-hour moonlet brighter, the others exactly as bright as now; 42 rim colour by the hour's top entry type (section colours).

## 4. Rocket per tier (phone + computer)
47 T1 smoke puff + flash at launch; 48 T2 hot white core, flicker, crackle sound; 49 T3 pods fire side jets on turns, escorts get a trail in their hour's section colour; 50 T4 arches pulse with the chime, colour wash sweeps the visible page edge; 51 T5 star-dust line stays 20 s, comet crosses the other way; 52 T6 moon rings spin up once, rocket splits into two mirrored ghosts for one lap; 53 T7 crown shards on the rocket, dropped as sparks on landing; 54 T8 gold ripple across the page, ghost twin becomes a second real flight, moonlet chord.

## 5. Entry milestones (entries today, all sections): 50, 100, every 10 above 100
55 at 50: ring of 50 small stars circles the moon 6 s, counter gold, fast rocket lap; 56 at 100: three rockets in formation, moon flash, stars gather into "100", counter rolls, thin gold ring on the moon for the day; 57 every 10 above 100: one comet per ten above 100 (cap 10), new palette shade each time; 58 meteor flares and all moonlets flash in a wave; 59 sound: rising low chord from realistic tones (wind-up, deep thump, shimmer), NO bell; 60 milestones reached today stay as small gold ticks around the entries-today number on the meteor ("the counter"); 61 (computer) the milestone rocket flies across the whole Day End page; 62 (computer) visible page edge glows once at 100; 63 (computer) hover on the counter lists when each milestone was reached.

## 6. Break-through per tier (computer; moonlets a smaller copy)
64 T0-1 plain crack, knock, chips; 65 T2 three radiating cracks + dust; 66 T3 shard burst, edge lit by fire; 67 T4 spider-web crack, companion breaks through a beat later; 68 T5 crack glows in second colour, hum dips and returns; 69 T6 shock ring along the edge, moonlets wobble; 70 T7 shards scatter along the edge and re-form on the far side; 71 T8 gold glass shatter, ghost twin follows, deeper whoosh, one edge flash.

## Status
(filled in at the end of the build)
