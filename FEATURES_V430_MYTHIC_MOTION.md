# R430 · Mythic motion and shop

Review branch `codex/mythic-motion`, based on R429 at `5ded33c`. The scope is the approved rarity, Phoenix, shop and motion review numbered 1–240. The branch contains editable source and offline tests. The generated root app is unchanged.

## Status

- Implemented the catalog, stage progression, shared renderers, shop navigation and inspection changes described below. No merge or deployment.
- Automated checks cover the 201-item catalog, 39 five-stage Mythics, 27 three-stage Legendaries, saved equipment, entry thresholds, interruption, reduced motion and the Echo regression. The full 276-appearance audit runs the normal and lean drawing options. It checks visible pixels and distinct signatures at a fixed pose. Passing this check cannot establish whether the art feels different in motion.
- Performance remains open. The simulated mobile shop showed long frame intervals during rapid scrolling and repeated preview changes. Read the timing section before release.
- The 240 design decisions have different levels of coverage. The implementation does not claim individual visual sign-off on every pose, interaction, tier combination or entry of the design brief.
- No physical iPhone, Windows app, desktop mouse, real cloud, battery or audio checks. Only local fake-cloud data was used.

## What changed

### Collection and progress

The registry uses the existing IDs. Living Phoenix (`sr_phoenix`) is now Mythic. Mechanical Ember Phoenix (`lg_emberphoenix`) stays Legendary. Solar Sail and Aurora rockets now have three stages. The 195 named Mythic stages are in `source/src/hub/script-254-r430-atlas.js`. Scripts 255, 261 and 262 register the remaining stage names and descriptions. Search retains the earlier names of Sunlance, Tree of Life, Winged Court, Orbital Nursery and Hands of Creation.

Acquisition unlocks stage I. Saved entries while equipped unlock stages II and III at 200 and 400. Mythics then unlock IV at 600 and V at 800. Counters use the current shop save and the existing last-300 delivery history. One entry credits each distinct real equipped item, including unlocked ability slots. Temporary inspection never changes the saved stage. Previously earned totals and saved unlocks are reconciled without changing the selected appearance. Multi-item unlocks are granted first and shown in a single receipt with individual playback, Play all and Continue.

Crate-tagged items missing from the drop pool are registered by unique ID. The existing rarity probabilities, prices and duplicate conversion rules remain in effect. The larger eligible pool changes the chance of any individual item within a rarity.

### Motion and presentation

- Script 250 records Echo only when equipped at contact. Gear changes, scene changes and interrupted paths clear transient work. A valid Echo releases once. Comet trails retain at most 2.5 seconds. Chrono samples at 450 and 900 ms using interpolated positions. The older generic trail is suppressed for those two items.
- Scripts 255–259 share canvas geometry between the catalog, stage preview, opening, unlock and equipped objects. Phoenix has a phased shoulder, elbow and wrist, layered primaries, moving crest, hooked bill, braking claws and stage-specific tail plumes. Launch uses the flight clock. Turns use the heading change in Day End. Sunlance and Weaver have separate wakes. The small normal Add flight uses its own progress.
- The world shell can be opened. Forge has a three-stroke mechanism, Titan has a blinking gaze, Geode grows against the hit count and Pulsar reads the real activity rate. Companions include the telescope, garden islands, willow, bird formation, nursery and tide. The older Pulsar and Seed overlay stays off when the new painter is present.
- Script 120 associates a transient token with each real entrance and exit. Matching detail is local to the two surfaces. Script 188 supplies the shared orange and blue rim. The portal engine still owns placement and physics. Preview crossing does not create a gameplay portal.
- Legendary mechanisms include geared doors, basalt shutters, refreezing facets, three-blade interceptors, violet nacelles and the mechanical firebird. Script 262 retains existing contact layers and adds stage-specific details. Shard and Origami respond to movement and braking.
- Adaptive detail drops background twinkle, soft light and optional sparks when the active frame samples get slow. A reduced-motion preference suppresses the automatic film and fixes Mythic poses. The original app owns its underlying physics and existing sound settings.

### Shop

- Looks starts on the catalog on phone widths through 820 px. Tap the model to open the preview. Swipe down on the header, tap Back to shop or use Escape to return. The current card and scroll offset are preserved. Desktop keeps a separate scrolling preview.
- The phone navigation exposes Looks, Daily, Crates and More. Category counts, Filters, rarity groups, featured item, style selection, saved collapsed groups and global search make crate items discoverable. Default rarity order is Mythic, Legendary, Epic, Rare and Common. Explicit name, price and owned sorts remain available.
- Stage thumbnails, lock state, per-stage descriptions, stage choices, Tier preview and Tools are separate. The inspector retains its canvas across stage changes. Flight controls give launch, glide, left and right banks, landing and a scrubber. Other slots have relevant sample actions. The comparison tools include paired stages, a phone divider, shared action time and up to three artwork stills. The two firebirds link directly to each other.
- Cards show named appearances, progress diamonds and one acquisition state. Daily prices come from the current offer. Expired offers are checked again before spending. Crates display full rarity names, base odds, counters and distinct seals. Branch lists show prerequisites and costs. Tiers puts the 30-day history first. The set map links to filtered Looks. Empty Wishlist offers a single return action.
- Newly visible card canvases draw in bounded batches. Only the inspected model or one active thumbnail continues animating during ordinary browsing. Secondary comparison canvases stop when collapsed or offscreen. Rapid scroll defers optional rendering.

## Review and verification

Build into a temporary directory. Run the tests one at a time using the repository browser harness.

```sh
cd source
python3 tools/build.py --deploy /tmp/abi430
cd tests/node
node r430echo.test.cjs
mkdir -p /tmp/abi430-proof
R430_PROOF=/tmp/abi430-proof node r430.test.cjs /tmp/abi430
node r430motion.test.cjs /tmp/abi430
```

The proof option writes six stage sheets and phone and desktop views of the catalog and Phoenix. The renderer audit deliberately uses the public painter, so a new stage registration without corresponding art fails if it produces identical images. The two test viewports are 390 × 844 and 1366 × 844 CSS pixels. The progression case starts Phoenix at 799 entries with stage II selected. One new save unlocks V without switching away from II. A duplicate contributes zero. Removal stops its credit while the other items continue.

### Offline results

At source revision `9fbbab5`, the rebuilt app passed `r430`, `r430motion` functional assertions and `r392`. The expanded `r430` checks covered canvas continuity, the Dawn Reborn label, the two firebird comparison slots and rejection of a stale Daily offer at both widths. The isolated `r430echo` simulation ended with no pending work in all five cases. Only the case with Echo present throughout the hit and delay released a replay.

Earlier checkpoints also passed `r349`, `r351l`, `r352`, `r424`, `r426` and `r429`. These were targeted runs during development. The entire historical suite has not been run against the final revision.

### Timing observations

Three sequential pairs compared the branch before and after keeping the stage controls in place and suppressing offscreen work. The runner used Linux headless Chromium with a 390 × 844 viewport. The workspace had two CPU cores available. The baseline here is the earlier R430 checkpoint, not a production R429 benchmark.

| Run | Earlier full-route p95 | Revised full-route p95 | Revised render submission p95 |
| --- | ---: | ---: | ---: |
| 1 | 316.7 ms | 249.9 ms | 2.9 ms |
| 2 | 266.6 ms | 250.1 ms | 2.1 ms |
| 3 | 283.2 ms | 533.4 ms | 2.2 ms |

The submission column measures the time to issue drawing commands for Phoenix, The World Within and Winged Court over 200 samples. It excludes final rasterization and compositing. The full route includes scrolling, opening the sheet, rapid stage changes, returning and closing over 65 animation-frame intervals. These values vary substantially. The route misses the 16.7 ms target and the third trial regressed. The timing reporter has assertions for cleanup, reduced motion and unchanged equipment, with no automatic FPS pass.

The final build measured 1.0 ms p95 for drawing command submission and 283.2 ms p95 for the full route, with a 333.4 ms maximum frame interval. No single CSS change in the follow-up probes reliably eliminated the slowdown. Profile scrolling, stage changes and the underlying page separately on target hardware before shipping.

### Remaining review

1. On a real phone, try a cold and warm open. Scroll the whole category, launch Phoenix, switch I–V, bank, scrub, open Compare and close mid-action. Check for missed taps, stutters and delayed first frames. Repeat on the Windows app with a mouse. Record separately from the canvas-only timings.
2. Check flight extremes, quick Add, overlapping equipped skills, stacked tier effects, live contact anchors, gate chains and the two portal colours. Confirm the default meteorite produces no crossing marker with portals off.
3. Detailed art direction remains partially implemented. The compact illustrations approximate the atlas. Some cinematics share camera moves, several contact effects use a general hit strength, the art-only comparison uses stills, and suggested background environments and advanced steering poses do not all have separate animation sequences. The implementation retains the existing Sky functionality and skill map with layout and navigation adjustments.
4. Check the larger crate pool with a disposable save before release. Retain earned IDs and totals. Never use a live account for these tests.
