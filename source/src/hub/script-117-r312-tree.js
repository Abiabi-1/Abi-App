// ===== Round 312 (stage 2): skill tree. Permanent new interactions, layers I / II / III, paid with skill points (separate from shop points). Nodes flagged b:0 are listed but not built yet: they cannot be bought. =====
(function () {
  var W = window; if (W.hubR312tree) return; var KT = 'hub_r312_tree';
  function rd() { try { var o = JSON.parse(localStorage.getItem(KT) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function wr(o) { try { localStorage.setItem(KT, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BR = [['ast', 'Asteroid', '255,150,90'], ['rkt', 'Rocket', '120,190,255'], ['moon', 'Moon', '190,170,255'], ['por', 'Portals', '255,140,40'], ['eco', 'Economy', '120,230,150'], ['col', 'Collection', '255,210,120']];
  var MAXL = 3;   // layers that exist today; the price rule already works for more: first 4 (portal gun 10), then 1, 2, 3 ... = level - 1
  // b: 1 = built and working, 0 = planned (not buyable yet)
  var N = [
    { id: 'a1', br: 'ast', n: 'Split', b: 1, d: ['A hard bounce splits the asteroid into 2 pieces that fly on separately.', 'Up to 3 pieces.', 'Up to 4 pieces.'] },
    { id: 'a2', br: 'ast', n: 'Multiply', b: 1, d: ['Every hard bounce adds a copy (up to 3 copies at once, fade after 6 s).', 'Up to 5 copies.', 'Up to 8 copies.'] },
    { id: 'a3', br: 'ast', n: 'Shatter', b: 1, d: ['Copies that hit the moon break into small shards.', 'Shards burn a fire line as they fly.', 'Shards break once more.'] },
    { id: 'a4', br: 'ast', n: 'Meteor call', b: 1, d: ['Hold a spot, fire, a meteor shower lands there.', 'Bigger shower.', 'Chained showers.'] },
    { id: 'a5', br: 'ast', n: 'Ricochet aim', b: 1, d: ['Aim line shows 1 bounce off the screen edges.', '2 bounces.', '3 bounces, time slows to 30 % while aiming.'] },
    { id: 'a6', br: 'ast', n: 'Magnet (PC)', b: 1, d: ['Hold Alt and move the mouse: a free asteroid is pulled to it.', 'It also swirls around the cursor.', 'On release of Alt a short fling pushes the asteroid away.'] },
    { id: 'a7', br: 'ast', n: 'Twin', b: 1, d: ['A mirrored twin rock flies with every throw.', 'The twin aims at the asteroid and swaps on collision.', 'A second twin.'] },
    { id: 'a8', br: 'ast', n: 'Tether', b: 1, d: ['Hold the asteroid and right click (phone: hold it and tap the moon with another finger): an elastic rope ties it to the moon for 30 s. Swipe across the rope to cut it.', 'Two ropes (a moonlet can be tied too).', 'Three ropes. Cutting a rope fires the body with its stored speed.'] },
    { id: 'a9', br: 'ast', n: 'Gravity well', b: 1, d: ['Drop a well (Well chip, then tap a spot; PC also the W key at the pointer): free bodies curve round it for 30 s.', 'Two wells.', 'Drag a well while bodies fly.'] },
    { id: 'a10', br: 'ast', n: 'Second rock', b: 1, d: ['A second rock of your own: drag and throw it.', 'A third rock.', 'Two that collide merge with a shockwave; after 3 moon hits they split.'] },
    { id: 'r1', br: 'rkt', n: 'Flight paths', b: 1, d: ['After launch the rocket loops once round the moon.', 'Figure-eight and a comet arc.', 'Draw the path within 4 s and the rocket follows it.'] },
    { id: 'r2', br: 'rkt', n: 'Boost', b: 1, d: ['Tap within 3 s of launch for a boost ring.', 'The boost knocks the asteroid.', 'A spark path that cracks the section boxes.'] },
    { id: 'r3', br: 'rkt', n: 'Dock', b: 1, d: ['After landing a mini rocket docks on the moon rim for 12 s, tap to launch a loop.', 'Drag-pull slingshot from the dock.', 'Also launches or carries the asteroid.'] },
    { id: 'r4', br: 'rkt', n: 'Wingmen', b: 1, d: ['1 wingman flies beside every rocket launch.', '3 in formation.', '3 in formation, then they send missiles at the moonlets.'] },
    { id: 'r5', br: 'rkt', n: 'Missiles', b: 1, d: ['2 homing missiles hit the moon at every launch.', '4 missiles.', '8 missiles.'] },
    { id: 'r6', br: 'rkt', n: 'Landing flag', b: 1, d: ['A flag is planted on the moon after a landing (14 s).', 'Tap the flag for a meteor pulse.', 'Tapping the flag also opens a portal there.'] },
    { id: 'r7', br: 'rkt', n: 'Cargo bay', b: 1, d: ['Pick a payload: missile, meteors or a blast that launches all bodies.', 'Two payloads.', 'Also fires on landing.'] },
    { id: 'r8', br: 'rkt', n: 'Pilot', b: 1, d: ['Pilot chip: steer a rocket by hand for 5 s.', 'It tows the asteroid.', 'Two rockets.'] },
    { id: 'r9', br: 'rkt', j: ['ast', 'rkt'], n: 'Gravity assist', b: 1, d: ['Joint with Asteroid. A launching rocket flings the asteroid.', 'Toward a moonlet.', 'Three flings in a row.'] },
    { id: 'm1', br: 'moon', n: 'Pin orbit', b: 1, d: ['The first moonlet stays on its orbit: it cannot be knocked or dragged off.', 'The first three.', 'All of them.'] },
    { id: 'm2', br: 'moon', n: 'Link lines', b: 1, d: ['Lines between moonlets with a travelling pulse.', 'Chain reaction ring pulses.', 'Closed cage polygon.'] },
    { id: 'm3', br: 'moon', n: 'Gravity touch', b: 1, d: ['Hold a still finger or mouse on empty page: a free asteroid is pulled toward it.', 'Letting go pushes a nearby asteroid away.', 'Stronger pull, wider reach.'] },
    { id: 'm4', br: 'moon', n: 'Moonlet fling', b: 1, d: ['Button: fling one moonlet at the moon.', 'Fling two.', 'Fling all.'] },
    { id: 'm5', br: 'moon', n: 'Lasso', b: 1, d: ['Button: draw a loop to lasso one moonlet and fling it.', 'Lasso a squad of three.', 'Lasso them all.'] },
    { id: 'm6', br: 'moon', n: 'Deflector', b: 1, d: ['Orbiting moonlets deflect the flying asteroid.', 'Reflects 25 % faster.', 'Reflects with fire and sparks.'] },
    { id: 'm7', br: 'moon', n: 'Supernova', b: 1, d: ['A charge fills with 20 entries: release it and the moonlets line up and burst.', 'Full at 15.', 'Full at 10, bigger burst.'] },
    { id: 'm8', br: 'moon', n: 'Black hole', b: 1, d: ['Hole chip, tap a spot: it pulls bodies for 6 s, then bursts.', 'Drag while placing: the burst throws them that way.', 'Grows with every body it catches.'] },
    { id: 'm9', br: 'moon', n: 'Fusion', b: 1, d: ['Drag one moonlet into another: one heavy moonlet.', 'The heavy one launches at the moon.', 'It splits into two fast ones.'] },
    { id: 'p1', br: 'por', n: 'Portal gun', b: 1, d: ['Orange and blue portals: right click = orange, Shift + right click = blue (phone: tap, alternating). The third placement replaces the first. Equip with the small icon.', '2 pairs.', '5 pairs.'] },
    { id: 'p2', br: 'por', n: 'Carry-through', b: 1, d: ['Asteroid.', 'Rockets and moonlets.', 'Speed kept.'] },
    { id: 'p3', br: 'por', n: 'Cross-section', b: 1, d: ['Portal ends belong to the section where you place them.', 'Both directions between sections.', 'Pairs are kept between visits.'] },
    { id: 'p4', br: 'por', n: 'Portal storm', b: 1, d: ['Double-click a portal: 10 s of random exits.', 'More exits and asteroid teleports.', 'A small shower on each crash.'] },
    { id: 'p5', br: 'por', n: 'Exit shower', b: 1, d: ['Sparks.', 'Rocks.', 'Meteors.'] },
    { id: 'p6', br: 'por', n: 'Stable portals', b: 1, d: ['Portals stay until you replace them, also after a reload. Room for 2 pairs.', '3 pairs.', '4 pairs.'] },
    { id: 'p7', br: 'por', n: 'Portal chain', b: 1, d: ['A body that leaves one pair is fed into the next pair and comes out of its far end. +1 pair.', 'It travels through every pair in turn.', 'The chain closes into a loop: it comes out where it began.'] },
    { id: 'p8', br: 'por', n: 'Mothership ring', b: 1, d: ['A portal placed on the moon or a moonlet becomes a big ring that catches bodies from far away. +1 pair.', 'Placing the ring also throws a meteor shower out of it.', 'The ring pulls nearby bodies in and sends them out of the partner at speed.'] },
    { id: 'p9', br: 'por', n: 'Collapse', b: 1, d: ['Shoot the same place 5 times and the portal collapses into a mini black hole that pulls bodies in for 8 s. +1 pair.', 'It bursts at the end and launches everything nearby outwards.', 'Bigger reach, 12 s, and the burst also rains meteors.'] },
    { id: 'p10', br: 'por', n: 'Reverse flow', b: 1, d: ['A body that goes through a portal comes out flowing back the way it came.', 'It also leaves 15 % faster.', 'And it leaves a spark burst at the exit.'] },
    { id: 'p11', br: 'por', n: 'Mirror', b: 1, d: ['A portal end with no partner bounces bodies back instead of letting them pass.', 'The mirror takes the angle of the shot that made it.', 'Every bounce adds 10 % speed and a spark.'] },
    { id: 'p12', br: 'por', n: 'Home gate', b: 1, d: ['A permanent gate in a corner: a body that is sent home goes through it. Remove it with the Gate chip.', 'Place the gate anywhere (drag it).', 'Double tap the gate to step back through its last 3 places.'] },
    { id: 'p13', br: 'por', n: 'Echo', b: 1, d: ['After a portal crossing a ghost copy of that throw replays once.', 'Two ghosts.', 'The ghost replays again at your next entry.'] },
    { id: 'e1', br: 'eco', n: 'Crate luck', b: 1, d: ['+1 % luck.', '+1.5 %.', '+2 %.'] },
    { id: 'e2', br: 'eco', n: 'Theme discount', b: 1, d: ['5 % cheaper themes.', '8 %.', '10 %.'] },
    { id: 'e3', br: 'eco', n: 'Longer undo', b: 1, d: ['30 min.', '2 h.', '1 day.'] },
    { id: 'e4', br: 'eco', n: 'Shard forge', b: 1, d: ['Shards to items.', 'Cheaper.', 'Cheapest.'] },
    { id: 'e5', br: 'eco', n: 'Deal reroll', b: 1, d: ['Reroll the weekly deal once.', 'Twice.', 'Three times.'] },
    { id: 'e6', br: 'eco', n: 'Layaway', b: 1, d: ['Hold a price 3 days.', '7 days.', '14 days.'] },
    { id: 'e7', br: 'eco', n: 'Bounty board', b: 1, d: ['3 small goals a day, 15 points each (Shop, Daily tab).', 'Change one goal for a harder one that pays 30.', 'All three on 3 days in a row give a Rare crate.'] },
    { id: 'e8', br: 'eco', n: 'Time capsule', b: 1, d: ['Lock points for 7 days and get 10 % on top (Shop, Daily tab).', 'Or 14 days for 25 %.', 'Open early and lose 10 %.'] },
    { id: 'e9', br: 'eco', n: 'Wish pledge', b: 1, d: ['Pledge a wishlist item: 40 % cheaper, delivered after 7 days.', '50 % cheaper.', 'Two pledges at once.'] },
    { id: 'e13', br: 'eco', n: 'Rarity market', b: 1, d: ['Shop prices move every day, with history.', 'Alerts for cheap wishlist items.', 'Sell items back for half.'] },
    { id: 'e14', br: 'eco', n: 'Market day', b: 1, d: ['Swap the weekly deal once a week.', 'Two swaps.', 'A crate item of the week to buy.'] },
    { id: 'e11', br: 'eco', j: ['eco', 'rkt'], n: 'Contract', b: 1, d: ['Joint with Rocket. Stake 50: 5 tickets before 5 pm pays 100, once a week.', 'Three a week.', 'A failed one refunds half.'] },
    { id: 'e12', br: 'eco', j: ['eco', 'ast'], n: 'Mining', b: 1, d: ['Joint with Asteroid. Hard moon hits mine a shard, max 5 a day.', 'Medium hits too.', 'Soft hits too.'] },
    { id: 'z1', br: 'eco', z: 1, n: 'Zenith', b: 1, d: ['Capstone: needs any 3 joint skills. A Rare crate every week.', 'Needs all 6 branches. An Epic crate.', 'A Legendary crate.'] },
    { id: 'f1', br: 'col', n: 'Equip slots', b: 1, d: ['+1 ability slot.', '+2 ability slots.', '+3 ability slots.'] },
    { id: 'f2', br: 'col', n: 'Trophy shelf', b: 1, d: ['Show 3.', 'Show 6.', 'Show 9.'] },
    { id: 'f3', br: 'col', n: 'Slot unlocks', b: 1, d: ['An extra ability slot for every 10 items you own.', 'Every 7 items.', 'Every 5 items. Total slots never exceed 6.'] },
    { id: 'f4', br: 'col', n: 'Loadouts', b: 1, d: ['2 loadouts.', '4.', '6.'] },
    { id: 'f5', br: 'col', n: 'Set unlocks', b: 1, d: ['Own all starter asteroid looks: a bonus look.', 'Also all starter titles: a second look.', 'Own 12 items: a third look.'] },
    { id: 'f6', br: 'col', n: 'Showcase card', b: 1, d: ['Showcase card in the Collection tab and a View card button.', 'The card shimmers.', 'Save the card as an image.'] },
    { id: 'f7', br: 'col', n: 'Album', b: 1, d: ['A page per rarity with a reward for a full page.', 'Page art.', 'Shows what is missing.'] },
    { id: 'f8', br: 'col', n: 'Collection quests', b: 1, d: ['3 collection goals that pay shards.', '5 goals.', '7 goals.'] },
    { id: 'f9', br: 'col', n: 'Observatory', b: 1, d: ['Equipped items orbit as satellites.', 'With names.', 'With trails.'] },
    { id: 'f10', br: 'col', n: 'Museum', b: 1, d: ['A picture of the equipped set and rarest items.', 'Saved pictures and download.', 'A picture of this year.'] },
    { id: 'f11', br: 'col', n: 'Set bonus', b: 1, d: ['3 worn items of one rarity: +1 % crate luck.', '5 worn: +2 %.', 'Any mix of 5 worn: +2 %.'] },
    { id: 'f12', br: 'col', n: 'Expedition', b: 1, d: ['Send a rocket away 30 min for 5 shards.', 'Two at once.', 'A risky route for 20 shards.'] },
    { id: 'r10', br: 'rkt', j: ['rkt', 'ast'], req: ['r9', 'a8'], n: 'Tether sling', b: 1, d: ['Needs Gravity assist and Tether: the rocket slings the tethered asteroid.', 'Faster.', 'Fastest.'] },
    { id: 'r11', br: 'rkt', j: ['rkt', 'ast'], req: ['r9', 'a9'], n: 'Well orbit', b: 1, d: ['Needs Gravity assist and Well: the assist whips round your well.', 'Faster.', 'Fastest.'] },
    { id: 'r12', br: 'rkt', j: ['rkt', 'por'], req: ['r9', 'p1'], n: 'Portal relay', b: 1, d: ['Needs Gravity assist and Portal gun: the assist goes through your portal.', 'Faster.', 'Fastest.'] },
    { id: 'r13', br: 'rkt', j: ['rkt', 'moon'], req: ['r9'], n: 'Moonlet assist', b: 1, d: ['The rocket also flings a moonlet.', 'Two moonlets.', 'All moonlets.'] },
    { id: 'm10', br: 'moon', z: 1, req: ['m8', 'a9', 'a8'], n: 'Singularity', b: 1, d: ['Needs Black hole, Well, Tether: a permanent black hole for the day.', 'Stronger pull.', 'Throws swallowed bodies back out.'] },
    { id: 'm11', br: 'moon', n: 'Orbit lanes', b: 1, d: ['Two lanes: bodies in different lanes pass each other.', 'Shift which moonlet is in which lane.', 'Three lanes.'] },
    { id: 'p14', br: 'por', n: 'Portal window', b: 1, d: ['A portal shows a live view of another section.', 'Choose what it shows.', 'Stays open between visits.'] },
    { id: 'r14', br: 'rkt', n: 'Rocket garage', b: 1, d: ['A different rocket for Tasks and Calls.', 'Also WhatsApp and Tickets.', 'Sections left on default get a random rocket you own.'] },
    { id: 'a11', br: 'ast', j: ['ast', 'col'], n: 'Trait stones', b: 1, d: ['Joint with Collection. A Legendary or Mythic item gives the asteroid a trait.', 'Two traits.', 'Traits combine.'] },
    { id: 'p15', br: 'por', j: ['por', 'rkt'], req: ['p1'], n: 'Hyperjump', b: 1, d: ['A rocket that enters a portal comes out of the other end.', 'With a spark burst.', 'Two jumps in a row.'] },
    { id: 'p16', br: 'por', j: ['por', 'moon'], req: ['p1'], n: 'Warp travel', b: 1, d: ['Draw a path and fly to another section.', 'Pin favourite destinations.', 'Draw a loop to go back.'] },
    { id: 'f13', br: 'col', j: ['col', 'por'], n: 'Display room', b: 1, d: ['Joint with Portals. A portal opens your trophies as a room.', '6 items.', '9 items.'] },
    { id: 'f14', br: 'col', req: ['f9', 'm9', 'f12'], n: 'Grand orrery', b: 1, d: ['Needs Observatory, Fusion, Expedition: a moving model of your equipped items.', 'Clockwork rings.', 'Shows expeditions.'] }
  ];
  var BY = {}; N.forEach(function (n) { BY[n.id] = n; });
  var sel = 'a1';
  // R335 price rule: the first layer of a skill costs (its place in the branch + 1) points, so every skill further along costs more; layer II = 1, III = 2 (IV = 3, V = 4 for skills that get more layers). Portal gun layer I = 10.
  var POS = {}; (function () { var c = {}; N.forEach(function (n) { c[n.br] = (c[n.br] || 0) + 1; POS[n.id] = c[n.br]; }); })();
  function cost(n, l) { if (n.z) return [10, 3, 4][l - 1]; if (n.j) return [6, 2, 3][l - 1]; return l <= 1 ? (n.id === 'p1' ? 10 : (POS[n.id] || 1) + 1) : l - 1; }
  // R337: skills are learned in order. A skill can only be learned when the one before it in its branch is learned (layer I at least). Things already bought stay as they are.
  var PREV = {}; (function () { var last = {}; N.forEach(function (n) { PREV[n.id] = n.j || n.z || n.req ? '' : last[n.br] || ''; if (!n.j && !n.z && !n.req) last[n.br] = n.id; }); })();
  function need(id) { var p = PREV[id], j = BY[id] && BY[id].j; if (W.__r337off) return ''; if (BY[id] && BY[id].req) { var tq = rd(); return BY[id].req.filter(function (q) { return !(tq[q] | 0); })[0] || ''; } if (BY[id] && BY[id].z) { var tz = rd(), has = function (n) { return tz[n.id] | 0; }, js = N.filter(function (n) { return n.j; }); if (js.filter(has).length < 3) return (js.filter(function (n) { return !has(n); })[0] || js[0]).id; if (tz[id] | 0) { var miss = BR.filter(function (b) { return !N.some(function (n) { return n.br === b[0] && !n.z && has(n); }); })[0]; if (miss) return N.filter(function (n) { return n.br === miss[0]; })[0].id; } return ''; } if (j) { var t = rd(), m = j.filter(function (b) { return !N.some(function (n) { return n.br === b && !n.j && (t[n.id] | 0); }); })[0]; return m ? N.filter(function (n) { return n.br === m; })[0].id : ''; } if (!p) return ''; return (rd()[p] | 0) >= 1 ? '' : p; }
  function lv(id) { return Math.min(MAXL, rd()[id] | 0); }
  function spent() { var t = rd(), s = 0; Object.keys(t).forEach(function (k) { var n = BY[k]; if (!n) return; for (var l = 1; l <= (t[k] | 0); l++) s += cost(n, l); }); return s; }
  function free() { try { return W.hubR312 ? W.hubR312.skillFree() : 0; } catch (e) { return 0; } }
  function buy(id) { var n = BY[id]; if (!n || !n.b || need(id)) return false; var t = rd(), l = (t[id] | 0) + 1; if (l > MAXL || cost(n, l) > free()) return false; t[id] = l; wr(t); return true; }
  function respec() { wr({}); }
  // ---------- constellation map: every branch is its own constellation in a night sky ----------
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hsh(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var LAY = {};
  function shape(brId, k, R, seed0) {   // a zig-zag walk that looks like a constellation, nodes kept apart
    var best = null, bestD = -1;
    for (var at = 0; at < 40; at++) {
      var r = rng(hsh(brId) + seed0 + at * 977), pts = [[0, 0]], ang = r() * 6.28, step = 1;
      for (var i = 1; i < k; i++) { ang += (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.9); var st = step * (0.8 + r() * 0.5); pts.push([pts[i - 1][0] + Math.cos(ang) * st, pts[i - 1][1] + Math.sin(ang) * st]); }
      var mn = 1e9; for (var a = 0; a < k; a++) for (var b = a + 1; b < k; b++) mn = Math.min(mn, Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]));
      var cx = 0, cy = 0; pts.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= k; cy /= k;
      var mx = 0; pts.forEach(function (q) { q[0] -= cx; q[1] -= cy; mx = Math.max(mx, Math.hypot(q[0], q[1])); });
      var sc = R / (mx || 1), score = mn * sc; if (score > bestD) { bestD = score; best = pts.map(function (q) { return [q[0] * sc, q[1] * sc]; }); }
    }
    var ed = []; for (var i2 = 1; i2 < k; i2++) ed.push([i2 - 1, i2]);
    var r2 = rng(hsh(brId) + 5); for (var i3 = 2; i3 < k; i3++) if (r2() < 0.4) { var d = Math.hypot(best[i3][0] - best[i3 - 2][0], best[i3][1] - best[i3 - 2][1]); if (d < R * 1.1) ed.push([i3 - 2, i3]); }
    return { p: best, e: ed };
  }
  function layout(ph, asp) {   // R337: the sky takes the shape of the free space, so the tree fills the whole section
    var H0 = ph ? 150 : Math.max(58, Math.min(130, Math.round(160 * asp))), W0 = ph ? 100 : 160, key = (ph ? 'p' : 'd') + N.length + '_' + H0; if (LAY[key]) return LAY[key];
    var out = { W: W0, H: H0, br: {}, sky: [] }, fx = ph ? [[.26, .19], [.74, .19], [.26, .5], [.74, .5], [.26, .81], [.74, .81]] : [[.18, .28], [.5, .28], [.82, .28], [.18, .75], [.5, .75], [.82, .75]], R = ph ? 19.5 : Math.min(W0 / 7.2, H0 / 4);
    BR.forEach(function (b, bi) { var list = N.filter(function (n) { return n.br === b[0]; }), RR = R * (list.length > 7 ? 1.22 : 1), sh = shape(b[0], list.length, RR, 0), ax = fx[bi][0] * W0, ay = fx[bi][1] * H0; out.br[b[0]] = { ax: ax, ay: ay, R: RR, pos: sh.p.map(function (q) { return [ax + q[0], ay + q[1]]; }), e: sh.e, ids: list.map(function (n) { return n.id; }) }; });
    var r = rng(4242); for (var i = 0; i < (ph ? 120 : 190); i++) out.sky.push([r() * W0, r() * H0, 0.12 + r() * r() * 0.5, 0.25 + r() * 0.65, r() < 0.07]);
    return LAY[key] = out;
  }
  function html() {
    var t = rd(), ph = innerWidth <= 820, gEl = document.querySelector('#r312Shop .r312-g'), gw = gEl && gEl.clientWidth > 200 ? gEl.clientWidth : innerWidth - 240, gh = gEl && gEl.clientHeight > 150 ? gEl.clientHeight : innerHeight - 150, mw = Math.max(300, gw - 36 - 316 - 16), mh = Math.max(240, gh - 14), Ly = layout(ph, mh / mw), h = '<div class="r312-trw"><div class="r312-tmap' + (ph ? ' ph' : '') + '" style="' + (ph ? 'aspect-ratio:' + Ly.W + '/' + Ly.H : 'height:' + Math.round(mw * Ly.H / Ly.W) + 'px') + '">', btns = '';
    var svg = '<svg viewBox="0 0 ' + Ly.W + ' ' + Ly.H + '" preserveAspectRatio="none" class="r312-tsv"><defs>' + BR.map(function (b) { return '<radialGradient id="r312g_' + b[0] + '"><stop offset="0" stop-color="rgb(' + b[2] + ')" stop-opacity=".16"/><stop offset="1" stop-color="rgb(' + b[2] + ')" stop-opacity="0"/></radialGradient>'; }).join('') + '</defs>';
    Ly.sky.forEach(function (q) { svg += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (ph ? q[2] * 0.55 : q[2] * 0.4).toFixed(2) + '" fill="#fff" opacity="' + q[3].toFixed(2) + '"/>'; if (q[4]) svg += '<path d="M' + (q[0] - 1.1) + ' ' + q[1] + 'H' + (q[0] + 1.1) + 'M' + q[0] + ' ' + (q[1] - 1.1) + 'V' + (q[1] + 1.1) + '" stroke="#fff" stroke-width=".12" opacity=".5"/>'; });
    BR.forEach(function (b) {
      var c = Ly.br[b[0]], own = c.ids.filter(function (id) { return t[id] | 0; }).length;
      svg += '<circle cx="' + c.ax + '" cy="' + c.ay + '" r="' + (c.R * 1.45).toFixed(1) + '" fill="url(#r312g_' + b[0] + ')"/>';
      c.e.forEach(function (e) { var A = c.pos[e[0]], B = c.pos[e[1]], on = (t[c.ids[e[0]]] | 0) && (t[c.ids[e[1]]] | 0); svg += '<line x1="' + A[0].toFixed(2) + '" y1="' + A[1].toFixed(2) + '" x2="' + B[0].toFixed(2) + '" y2="' + B[1].toFixed(2) + '" stroke="rgba(' + b[2] + ',' + (on ? 0.85 : 0.22) + ')" stroke-width="' + (on ? 0.32 : 0.18) + '"' + (on ? '' : ' stroke-dasharray=".6 .9"') + '/>'; });
      svg += '<text x="' + c.ax + '" y="' + (c.ay - c.R * 1.18).toFixed(1) + '" text-anchor="middle" class="r312-tcn" fill="rgb(' + b[2] + ')">' + b[1].toUpperCase() + ' · ' + own + '/' + c.ids.length + '</text>';
      c.ids.forEach(function (id, i) { var n = BY[id], L = t[id] | 0, x = c.pos[i][0], y = c.pos[i][1];
        btns += '<button class="r312-nd l' + L + (sel === id ? ' sel' : '') + (n.b ? '' : ' soon') + (need(id) ? ' lk' : '') + '" style="left:' + (x / Ly.W * 100).toFixed(2) + '%;top:' + (y / Ly.H * 100).toFixed(2) + '%;--bc:' + b[2] + '" data-a="tr_sel" data-i="' + id + '" aria-label="' + esc(n.n) + (L ? ', layer ' + ['I', 'II', 'III'][L - 1] : '') + '"><i></i><span class="r312-pp">' + [1, 2, 3].map(function (q) { return '<u' + (L >= q ? ' class="on"' : '') + '></u>'; }).join('') + '</span><em>' + esc(n.n) + '</em></button>'; });
    });
    h += svg + '</svg>' + btns + '</div>';
    var n = BY[sel], L = lv(sel), br = BR.filter(function (b) { return b[0] === n.br; })[0];
    h += '<div class="r312-tp r118-box" style="--rc:' + br[2] + '"><div class="r312-tpb">' + br[1] + '</div><b class="r312-tpn">' + esc(n.n) + '</b>' + (n.b ? '' : '<em class="r312-soon">Planned, not built yet</em>');
    h += '<ol>' + n.d.map(function (d, i) { return '<li class="' + (L > i ? 'on' : '') + '"><span>' + ['I', 'II', 'III'][i] + ' · ' + cost(n, i + 1) + ' sp</span>' + esc(d) + '</li>'; }).join('') + '</ol>';
    var nd = need(sel); if (nd) h += '<em class="r312-soon">Locked: learn ' + esc(BY[nd].n) + ' first</em>';
    h += L >= MAXL ? '<span class="r312-lock">Maxed</span>' : '<button class="r312-b" data-a="tr_buy" data-i="' + sel + '"' + (!n.b || nd || cost(n, L + 1) > free() ? ' disabled' : '') + '>Learn layer ' + ['I', 'II', 'III'][L] + ' (' + cost(n, L + 1) + ' skill points)</button>';
    h += ' <button class="r312-b" data-a="tr_respec">Free respec</button><div class="r312-l">Skill points free: <b>' + (Math.round(free() * 100) / 100) + '</b></div></div></div>';
    return h;
  }
  function act(a, i) { if (a === 'tr_sel') sel = i; else if (a === 'tr_buy') buy(i); else if (a === 'tr_respec') respec(); }
  W.hubR312tree = { html: html, act: act, spent: spent, lv: lv, buy: buy, respec: respec, nodes: N, byId: BY, need: need, cost: cost, sel: function (i) { sel = i; } };
})();
