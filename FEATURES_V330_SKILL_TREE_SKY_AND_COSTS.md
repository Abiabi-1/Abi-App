# R330 - Skill tree: constellation sky, new prices, daily skill points

## Built now
- **Look:** the tree is a night sky. Each branch is its own constellation (a zig-zag of stars joined by thin lines) with a soft glow of the branch colour. A learned star is brighter and bigger per layer (I, II, III), three small dots over each star show the layer, the selected star has a ring. Lines between two learned stars light up. Phone: two columns, names only for the selected star.
- **Prices:** first layer 4 skill points, then 1, then 2, then level - 1 for any layer after III (rule is in place, layers IV+ do not exist yet). Portal gun: first layer 10, then 1, 2. A fully learned normal node = 7 points, portal gun = 13.
- **Daily skill points (from 19 Dec 2026, not backdated):** a day with 50 entries or 5 tickets = +1; 100 entries or 8 tickets = +2 more (3 in total). Added to the existing 1 per 300 points and +1 per new tier.

## Current later layers (before any change)

### Asteroid
- **Split** — I: A hard bounce splits the asteroid into 2 pieces that fly on separately. | II: Up to 3 pieces. | III: Up to 4 pieces.
- **Multiply** — I: Every hard bounce adds a copy (up to 3 copies at once, fade after 6 s). | II: Up to 5 copies. | III: Up to 8 copies.
- **Shatter** — I: Copies that hit the moon break into small shards. | II: Shards burn a fire line as they fly. | III: Shards break once more.
- **Meteor call** — I: Hold a spot, fire, a meteor shower lands there. | II: Bigger shower. | III: Chained showers.
- **Ricochet aim** — I: Aim line shows 1 bounce off the screen edges. | II: 2 bounces. | III: 3 bounces, time slows to 30 % while aiming.
- **Magnet (PC)** — I: Hold Alt and move the mouse: a free asteroid is pulled to it. | II: It also swirls around the cursor. | III: On release of Alt a short fling pushes the asteroid away.
- **Twin** — I: A mirrored twin rock flies with every throw. | II: The twin aims at the asteroid and swaps on collision. | III: A second twin.

### Rocket
- **Flight paths** — I: After launch the rocket loops once round the moon. | II: Figure-eight and a comet arc. | III: Draw the path within 4 s and the rocket follows it.
- **Boost** — I: Tap within 3 s of launch for a boost ring. | II: The boost knocks the asteroid. | III: A spark path that cracks the section boxes.
- **Dock** — I: After landing a mini rocket docks on the moon rim for 12 s, tap to launch a loop. | II: Drag-pull slingshot from the dock. | III: Also launches or carries the asteroid.
- **Wingmen** — I: 1 wingman flies beside every rocket launch. | II: 3 in formation. | III: 3 in formation, then they send missiles at the moonlets.
- **Missiles** — I: 2 homing missiles hit the moon at every launch. | II: 4 missiles. | III: 8 missiles.
- **Landing flag** — I: A flag is planted on the moon after a landing (14 s). | II: Tap the flag for a meteor pulse. | III: Tapping the flag also opens a portal there.

### Moon
- **Pin orbit** — I: The first moonlet stays on its orbit: it cannot be knocked or dragged off. | II: The first three. | III: All of them.
- **Link lines** — I: Lines between moonlets with a travelling pulse. | II: Chain reaction ring pulses. | III: Closed cage polygon.
- **Gravity touch** — I: Hold a still finger or mouse on empty page: a free asteroid is pulled toward it. | II: Letting go pushes a nearby asteroid away. | III: Stronger pull, wider reach.
- **Moonlet fling** — I: Button: fling one moonlet at the moon. | II: Fling two. | III: Fling all.
- **Lasso** — I: Button: draw a loop to lasso one moonlet and fling it. | II: Lasso a squad of three. | III: Lasso them all.
- **Deflector** — I: Orbiting moonlets deflect the flying asteroid. | II: Reflects 25 % faster. | III: Reflects with fire and sparks.

### Portals
- **Portal gun** — I: Orange and blue portals: right click = orange, Shift + right click = blue (phone: tap, alternating). The third placement replaces the first. Equip with the small icon. | II: 2 pairs. | III: 5 pairs.
- **Carry-through** — I: Asteroid. | II: Rockets and moonlets. | III: Speed kept.
- **Cross-section** — I: Portal ends belong to the section where you place them. | II: Both directions between sections. | III: Pairs are kept between visits.
- **Portal storm** — I: Double-click a portal: 10 s of random exits. | II: More exits and asteroid teleports. | III: A small shower on each crash.
- **Exit shower** — I: Sparks. | II: Rocks. | III: Meteors.

### Economy
- **Crate luck** — I: +1 % luck. | II: +1.5 %. | III: +2 %.
- **Theme discount** — I: 5 % cheaper themes. | II: 8 %. | III: 10 %.
- **Longer undo** — I: 30 min. | II: 2 h. | III: 1 day.
- **Shard forge** — I: Shards to items. | II: Cheaper. | III: Cheapest.
- **Deal reroll** — I: Reroll the weekly deal once. | II: Twice. | III: Three times.
- **Layaway** — I: Hold a price 3 days. | II: 7 days. | III: 14 days.

### Collection
- **Equip slots** — I: +1 ability slot. | II: +2 ability slots. | III: +3 ability slots.
- **Trophy shelf** — I: Show 3. | II: Show 6. | III: Show 9.
- **Slot unlocks** — I: An extra ability slot for every 10 items you own. | II: Every 7 items. | III: Every 5 items. Total slots never exceed 6.
- **Loadouts** — I: 2 loadouts. | II: 4. | III: 6.
- **Set unlocks** — I: Own all starter asteroid looks: a bonus look. | II: Also all starter titles: a second look. | III: Own 12 items: a third look.
- **Showcase card** — I: Showcase card in the Collection tab and a View card button. | II: The card shimmers. | III: Save the card as an image.

## Suggestions waiting for the owner's picks (NOT built)
See the chat message of this round: (A) better later layers for the weakest nodes, (B) new nodes per branch, (C) layers IV and V at price 3 and 4.

## Parked for later discussion (kept on purpose)
- Extra effects on the cracked openings made by a slingshot throw (what she wanted instead of the section cracks).
- "Rocket extra": which rocket extra is missing (asked, no answer yet).
- Full deal drawer redesign, Analytics skeletons, per-view "last updated" text.
- Old unanswered picks: D3, D24, ideas 53-55, 59, 61, 62, 64-68, 70.
- Check on her own devices that the new version really loads (Update now).

## Status
- Done and tested on the fake cloud: tests `r312`, `r312skills2`, `r312batch2`, `r312portal` pass (`r312` expectation changed to the new prices). Screenshots checked at 1366 px and 390 px.
- Skill points already spent on the real account are priced again with the new prices, so the free count can drop; "Free respec" gives all of them back.
- Not tested on a real iPhone or PC. Daily points not tested against the real day history, only the formula.
