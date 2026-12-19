// ===== Round 312 (stage 2): skill tree. Permanent new interactions, layers I / II / III, paid with skill points (separate from shop points). Nodes flagged b:0 are listed but not built yet: they cannot be bought. =====
(function () {
  var W = window; if (W.hubR312tree) return; var KT = 'hub_r312_tree';
  function rd() { try { var o = JSON.parse(localStorage.getItem(KT) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function wr(o) { try { localStorage.setItem(KT, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BR = [['ast', 'Asteroid', '255,150,90'], ['rkt', 'Rocket', '120,190,255'], ['moon', 'Moon', '190,170,255'], ['por', 'Portals', '255,140,40'], ['eco', 'Economy', '120,230,150'], ['col', 'Collection', '255,210,120']];
  var C = [1, 2, 3], CP = [8, 12, 16];
  // b: 1 = built and working, 0 = planned (not buyable yet)
  var N = [
    { id: 'a1', br: 'ast', n: 'Split', b: 1, d: ['A hard bounce splits the asteroid into 2 pieces that fly on separately.', 'Up to 3 pieces.', 'Up to 4 pieces.'] },
    { id: 'a2', br: 'ast', n: 'Multiply', b: 1, d: ['Every hard bounce adds a copy (up to 3 copies at once, fade after 6 s).', 'Up to 5 copies.', 'Up to 8 copies.'] },
    { id: 'a3', br: 'ast', n: 'Shatter', b: 1, d: ['Copies that hit the moon break into small shards.', 'Shards burn a fire line as they fly.', 'Shards break once more.'] },
    { id: 'a4', br: 'ast', n: 'Meteor call', b: 1, d: ['Hold a spot, fire, a meteor shower lands there.', 'Bigger shower.', 'Chained showers.'] },
    { id: 'a5', br: 'ast', n: 'Ricochet aim', b: 1, d: ['Aim line shows 1 bounce off the screen edges.', '2 bounces.', '3 bounces, time slows to 30 % while aiming.'] },
    { id: 'a6', br: 'ast', n: 'Magnet (PC)', b: 1, d: ['Hold Alt and move the mouse: a free asteroid is pulled to it.', 'It also swirls around the cursor.', 'On release of Alt a short fling pushes the asteroid away.'] },
    { id: 'a7', br: 'ast', n: 'Twin', b: 1, d: ['A mirrored twin rock flies with every throw.', 'The twin aims at the asteroid and swaps on collision.', 'A second twin.'] },
    { id: 'r1', br: 'rkt', n: 'Flight paths', b: 1, d: ['After launch the rocket loops once round the moon.', 'Figure-eight and a comet arc.', 'Draw the path within 4 s and the rocket follows it.'] },
    { id: 'r2', br: 'rkt', n: 'Boost', b: 1, d: ['Tap within 3 s of launch for a boost ring.', 'The boost knocks the asteroid.', 'A spark path that cracks the section boxes.'] },
    { id: 'r3', br: 'rkt', n: 'Dock', b: 1, d: ['After landing a mini rocket docks on the moon rim for 12 s, tap to launch a loop.', 'Drag-pull slingshot from the dock.', 'Also launches or carries the asteroid.'] },
    { id: 'r4', br: 'rkt', n: 'Wingmen', b: 1, d: ['1 wingman flies beside every rocket launch.', '3 in formation.', '3 in formation, then they send missiles at the moonlets.'] },
    { id: 'r5', br: 'rkt', n: 'Missiles', b: 1, d: ['2 homing missiles hit the moon at every launch.', '4 missiles.', '8 missiles.'] },
    { id: 'r6', br: 'rkt', n: 'Landing flag', b: 1, d: ['A flag is planted on the moon after a landing (14 s).', 'Tap the flag for a meteor pulse.', 'Tapping the flag also opens a portal there.'] },
    { id: 'm1', br: 'moon', n: 'Pin orbit', b: 1, d: ['The first moonlet stays on its orbit: it cannot be knocked or dragged off.', 'The first three.', 'All of them.'] },
    { id: 'm2', br: 'moon', n: 'Link lines', b: 1, d: ['Lines between moonlets with a travelling pulse.', 'Chain reaction ring pulses.', 'Closed cage polygon.'] },
    { id: 'm3', br: 'moon', n: 'Gravity touch', b: 1, d: ['Hold a still finger or mouse on empty page: a free asteroid is pulled toward it.', 'Letting go pushes a nearby asteroid away.', 'Stronger pull, wider reach.'] },
    { id: 'm4', br: 'moon', n: 'Moonlet fling', b: 1, d: ['Button: fling one moonlet at the moon.', 'Fling two.', 'Fling all.'] },
    { id: 'm5', br: 'moon', n: 'Lasso', b: 1, d: ['Button: draw a loop to lasso one moonlet and fling it.', 'Lasso a squad of three.', 'Lasso them all.'] },
    { id: 'm6', br: 'moon', n: 'Deflector', b: 1, d: ['Orbiting moonlets deflect the flying asteroid.', 'Reflects 25 % faster.', 'Reflects with fire and sparks.'] },
    { id: 'p1', br: 'por', n: 'Portal gun', b: 1, d: ['Orange and blue portals: right click = orange, Shift + right click = blue (phone: tap, alternating). The third placement replaces the first. Equip with the small icon.', '2 pairs.', '5 pairs.'] },
    { id: 'p2', br: 'por', n: 'Carry-through', b: 1, d: ['Asteroid.', 'Rockets and moonlets.', 'Speed kept.'] },
    { id: 'p3', br: 'por', n: 'Cross-section', b: 1, d: ['Portal ends belong to the section where you place them.', 'Both directions between sections.', 'Pairs are kept between visits.'] },
    { id: 'p4', br: 'por', n: 'Portal storm', b: 1, d: ['Double-click a portal: 10 s of random exits.', 'More exits and asteroid teleports.', 'A small shower on each crash.'] },
    { id: 'p5', br: 'por', n: 'Exit shower', b: 1, d: ['Sparks.', 'Rocks.', 'Meteors.'] },
    { id: 'e1', br: 'eco', n: 'Crate luck', b: 1, d: ['+1 % luck.', '+1.5 %.', '+2 %.'] },
    { id: 'e2', br: 'eco', n: 'Theme discount', b: 1, d: ['5 % cheaper themes.', '8 %.', '10 %.'] },
    { id: 'e3', br: 'eco', n: 'Longer undo', b: 1, d: ['30 min.', '2 h.', '1 day.'] },
    { id: 'e4', br: 'eco', n: 'Shard forge', b: 1, d: ['Shards to items.', 'Cheaper.', 'Cheapest.'] },
    { id: 'e5', br: 'eco', n: 'Deal reroll', b: 1, d: ['Reroll the weekly deal once.', 'Twice.', 'Three times.'] },
    { id: 'e6', br: 'eco', n: 'Layaway', b: 1, d: ['Hold a price 3 days.', '7 days.', '14 days.'] },
    { id: 'f1', br: 'col', n: 'Equip slots', b: 1, d: ['+1 ability slot.', '+2 ability slots.', '+3 ability slots.'] },
    { id: 'f2', br: 'col', n: 'Trophy shelf', b: 1, d: ['Show 3.', 'Show 6.', 'Show 9.'] },
    { id: 'f3', br: 'col', n: 'Slot unlocks', b: 1, d: ['An extra ability slot for every 10 items you own.', 'Every 7 items.', 'Every 5 items. Total slots never exceed 6.'] },
    { id: 'f4', br: 'col', n: 'Loadouts', b: 1, d: ['2 loadouts.', '4.', '6.'] },
    { id: 'f5', br: 'col', n: 'Set unlocks', b: 1, d: ['Own all starter asteroid looks: a bonus look.', 'Also all starter titles: a second look.', 'Own 12 items: a third look.'] },
    { id: 'f6', br: 'col', n: 'Showcase card', b: 1, d: ['Showcase card in the Collection tab and a View card button.', 'The card shimmers.', 'Save the card as an image.'] }
  ];
  var BY = {}; N.forEach(function (n) { BY[n.id] = n; });
  var sel = 'a1';
  function cost(n, l) { return (n.id === 'p1' ? CP : C)[l - 1]; }
  function lv(id) { return Math.min(3, rd()[id] | 0); }
  function spent() { var t = rd(), s = 0; Object.keys(t).forEach(function (k) { var n = BY[k]; if (!n) return; for (var l = 1; l <= (t[k] | 0); l++) s += cost(n, l); }); return s; }
  function free() { try { return W.hubR312 ? W.hubR312.skillFree() : 0; } catch (e) { return 0; } }
  function buy(id) { var n = BY[id]; if (!n || !n.b) return false; var t = rd(), l = (t[id] | 0) + 1; if (l > 3 || cost(n, l) > free()) return false; t[id] = l; wr(t); return true; }
  function respec() { wr({}); }
  function html() {
    var t = rd(), h = '<div class="r312-trw"><div class="r312-tmap">', cx = 50, cy = 50, svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" class="r312-tsv">', btns = '';
    BR.forEach(function (b, bi) {
      var list = N.filter(function (n) { return n.br === b[0]; }), a0 = bi / BR.length * 6.2832 - 1.5708, prevx = cx, prevy = cy;
      list.forEach(function (n, i) {
        var a = a0 + (i - (list.length - 1) / 2) * 0.17, r = 14 + i * 5.6, x = cx + Math.cos(a) * r * 1.0, y = cy + Math.sin(a) * r * 1.0, L = t[n.id] | 0;
        svg += '<line x1="' + prevx.toFixed(1) + '" y1="' + prevy.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(' + b[2] + ',' + (L ? 0.5 : 0.15) + ')" stroke-width=".25"/>';
        prevx = x; prevy = y; n._x = x; n._y = y;
        btns += '<button class="r312-nd' + (L ? ' own' : '') + (n.b ? '' : ' soon') + (sel === n.id ? ' sel' : '') + '" style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;--bc:' + b[2] + '" data-a="tr_sel" data-i="' + n.id + '" title="' + esc(n.n) + '" aria-label="' + esc(n.n) + '"><i></i><em>' + (L ? ['I', 'II', 'III'][L - 1] : '') + '</em></button>';
      });
    });
    h += svg + '</svg>' + btns + '</div>';
    var n = BY[sel], L = lv(sel), br = BR.filter(function (b) { return b[0] === n.br; })[0];
    h += '<div class="r312-tp r118-box" style="--rc:' + br[2] + '"><div class="r312-tpb">' + br[1] + '</div><b class="r312-tpn">' + esc(n.n) + '</b>' + (n.b ? '' : '<em class="r312-soon">Planned, not built yet</em>');
    h += '<ol>' + n.d.map(function (d, i) { return '<li class="' + (L > i ? 'on' : '') + '"><span>' + ['I', 'II', 'III'][i] + ' · ' + cost(n, i + 1) + ' sp</span>' + esc(d) + '</li>'; }).join('') + '</ol>';
    h += L >= 3 ? '<span class="r312-lock">Maxed</span>' : '<button class="r312-b" data-a="tr_buy" data-i="' + sel + '"' + (!n.b || cost(n, L + 1) > free() ? ' disabled' : '') + '>Learn layer ' + ['I', 'II', 'III'][L] + ' (' + cost(n, L + 1) + ' skill points)</button>';
    h += ' <button class="r312-b" data-a="tr_respec">Free respec</button><div class="r312-l">Skill points free: <b>' + free() + '</b></div></div></div>';
    return h;
  }
  function act(a, i) { if (a === 'tr_sel') sel = i; else if (a === 'tr_buy') buy(i); else if (a === 'tr_respec') respec(); }
  W.hubR312tree = { html: html, act: act, spent: spent, lv: lv, buy: buy, respec: respec, nodes: N, byId: BY, cost: cost, sel: function (i) { sel = i; } };
})();
