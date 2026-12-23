// ===== Round 312 (stage 5): crates. Rarities Common..Mythic, crate-only items, pity, shards for duplicates, weekly crate by entries. Ability items arrive with stage 6; until then crates only hold items that already work (asteroid looks, titles). =====
(function () {
  var W = window, D = document; if (W.hubR312crates) return; var K = 'hub_r312_pc2', RK = ['c', 'r', 'e', 'l', 'm'], RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RC = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  var ODDS = { c: [78, 17, 4, 0.9, 0.1], r: [40, 40, 15, 5, 0], e: [0, 30, 50, 17, 3], l: [0, 0, 55, 42, 3], m: [0, 0, 40, 45, 15] }, PRICE = { c: 300 }, SHARD = { c: 5, r: 15, e: 40, l: 100, m: 250 }, WK = [[200, 'r'], [400, 'e'], [600, 'l'], [1000, 'm']];
  function rd() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); o = o && typeof o === 'object' ? o : {}; o.inv = o.inv || {}; o.sh = o.sh || 0; o.pt = o.pt || { l: 0, m: 0 }; o.wk = o.wk || {}; o.n = o.n || 0; return o; } catch (e) { return { inv: {}, sh: 0, pt: { l: 0, m: 0 }, wk: {}, n: 0 }; } }
  function wr(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // crate-only items (all work today: they recolour the asteroid or add a title)
  function A(id, n, r, c, lore, rb) { return { id: id, s: 'ast', n: n, r: r, crate: 1, c: c, rb: rb, lore: lore }; }
  function T(id, n, r, lore) { return { id: id, s: 'ttl', n: n, r: r, crate: 1, t: n, lore: lore }; }
  var IT = [
    A('cx_slate', 'Slate rock', 'c', [120, 130, 140], 'Plain and proud.'), A('cx_rust', 'Rust rock', 'c', [190, 100, 60], 'Oxidised on the long way round.'), A('cx_sand', 'Sand rock', 'c', [214, 190, 130], 'Dry, light, quick.'), A('cx_clay', 'Clay rock', 'c', [170, 110, 100], 'Baked by a distant sun.'), A('cx_pine', 'Pine rock', 'c', [90, 150, 110], 'Smells of cold forests.'), A('cx_dusk', 'Dusk rock', 'c', [150, 120, 170], 'Caught between day and night.'),
    T('ct_early', 'Early bird', 'c', 'A title under your name.'), T('ct_loud', 'Loud and clear', 'c', 'A title under your name.'), T('ct_calm', 'Calm hands', 'c', 'A title under your name.'), T('ct_tidy', 'Tidy desk', 'c', 'A title under your name.'),
    A('cx_cobalt', 'Cobalt rock', 'r', [60, 110, 255], 'Deep blue, sharp edge.'), A('cx_jade', 'Jade rock', 'r', [60, 200, 140], 'Polished by patience.'), A('cx_amber', 'Amber rock', 'r', [255, 190, 60], 'Something old sleeps inside.'), A('cx_rose', 'Rose rock', 'r', [255, 130, 170], 'Soft glow, hard landing.'), A('cx_ash', 'Ash rock', 'r', [210, 210, 215], 'What the fire left.'),
    T('ct_sharp', 'Sharp shooter', 'r', 'A title under your name.'), T('ct_dawn', 'Dawn patrol', 'r', 'A title under your name.'), T('ct_deal', 'Deal whisperer', 'r', 'A title under your name.'),
    A('cx_magma', 'Magma rock', 'e', [255, 80, 30], 'Still molten at the core.'), A('cx_void', 'Void rock', 'e', [140, 60, 255], 'It swallows light, politely.'), A('cx_toxic', 'Toxic rock', 'e', [170, 255, 60], 'Handle with gloves.'), T('ct_orbit', 'Orbit master', 'e', 'A title under your name.'), T('ct_streak', 'Unbroken', 'e', 'A title under your name.'),
    A('cx_solar', 'Solar rock', 'l', [255, 220, 90], 'A piece of the morning.'), A('cx_pulsar', 'Pulsar rock', 'l', [120, 240, 255], 'Beats like a slow heart.'), T('ct_legend', 'Living legend', 'l', 'A title under your name.'),
    A('cx_prism', 'Prism rock', 'm', [255, 255, 255], 'Every colour, one after another.', 1), T('ct_myth', 'Myth', 'm', 'A title under your name.')
  ];
  function init() { if (W.hubR312) W.hubR312.addItems(IT); else setTimeout(init, 300); }
  init();
  function pick(crate, forced) {
    var o = rd(), od = ODDS[crate].slice(); o.pt.l++; o.pt.m++;
    if (o.pt.m >= 150 && crate !== 'c') od = [0, 0, 0, 0, 100]; else if (o.pt.l >= 40 && crate !== 'c' && od[3] + od[4] < 100) od = [0, 0, 0, 100, 0];   // pity
    var lk = 0; try { lk = [0, 1, 1.5, 2][W.hubR312tree.lv('e1')]; } catch (e) {} try { if (W.hubR413) lk += W.hubR413.luck(); } catch (e) {} if (lk && crate !== 'c') { var f = od.findIndex(function (v) { return v > 0; }), mv = Math.min(od[f], lk); if (f < 4 && mv > 0) { od[f] -= mv; od[f + 1] += mv; } }   // crate luck (tree e1)
    var tot = od.reduce(function (a, b) { return a + b; }, 0), x = Math.random() * tot, ri = 0, a = 0; for (var i = 0; i < 5; i++) { a += od[i]; if (x < a) { ri = i; break; } }
    var r = RK[ri], pool = IT.filter(function (q) { return q.r === r; }); var it = pool[Math.floor(Math.random() * pool.length)];
    if (forced) { it = forced; r = it.r; }   // R427: the item was chosen from three closed crates
    if (r === 'l' || r === 'm') o.pt.l = 0; if (r === 'm') o.pt.m = 0;
    var dup = !!(W.hubR312.shop().own[it.id]); if (dup) o.sh += SHARD[r]; else W.hubR312.grant(it.id);
    if (crate === 'l') { try { var H = W.hubR312, ab = H.items.filter(function (q) { return q.s === 'abl' && !H.shop().own[q.id] && (q.r === 'c' || q.r === 'r' || q.r === 'e'); }); if (it.s !== 'abl' && ab.length) H.grant(ab[Math.floor(Math.random() * ab.length)].id); } catch (e) {} }   // R421 (R7): a Legendary crate always brings an ability item too
    o.last = { c: crate, id: it.id, sh: dup ? SHARD[r] : 0, t: Date.now() }; o.n++; wr(o); return { it: it, dup: dup, sh: dup ? SHARD[r] : 0 };
  }
  var lastOpen = null;
  function wkInfo() { try { var w = D.getElementById('fDay').contentWindow, c = w.__r300.weekCard(w.eval('todayKey()')); return { key: c.day, n: c.n }; } catch (e) { return { key: '', n: 0 }; } }
  function weekly() {   // free crate per reached weekly entry level (once each per week) + one free common crate per week
    var o = rd(), w = wkInfo(), g = 0; if (!w.key) return 0; if (!o.wk[w.key]) o.wk[w.key] = {};
    var m = o.wk[w.key]; if (!m.f) { m.f = 1; o.inv.c = (o.inv.c || 0) + 1; g++; }
    WK.forEach(function (q) { if (w.n >= q[0] && !m[q[0]]) { m[q[0]] = 1; o.inv[q[1]] = (o.inv[q[1]] || 0) + 1; g++; } });
    var ks = Object.keys(o.wk).sort(); while (ks.length > 8) delete o.wk[ks.shift()];
    if (g) wr(o); return g;
  }
  function act(a, i) {
    var o = rd();
    if (a === 'cr_buy') { if (i === 'c' && W.hubR312.spend(PRICE.c)) { o.inv.c = (o.inv.c || 0) + 1; wr(o); } }
    else if (a === 'cr_open') { if ((o.inv[i] || 0) > 0) { o.inv[i]--; wr(o); lastOpen = { c: i, r: pick(i) }; } }
    else if (a === 'cr_clear') lastOpen = null;
  }
  function html() {
    weekly(); var o = rd(), w = wkInfo(), h = '<div class="r312-cr"><div class="r312-crh"><span>Shards <b>' + o.sh + '</b></span><span>Opened <b>' + o.n + '</b></span><span>Week entries <b>' + w.n + '</b></span></div>';
    if (lastOpen) { var it = lastOpen.r.it, rc = RC[it.r]; h += '<div class="r312-crr r118-box" style="--rc:' + rc + '"><div class="r312-crl">' + RN[it.r] + '</div><div class="r312-crn">' + esc(it.n) + '</div><div class="r312-l">' + esc(it.lore) + '</div><div class="r312-l">' + (lastOpen.r.dup ? 'Duplicate: +' + lastOpen.r.sh + ' shards' : 'New in your collection') + '</div><button class="r312-b" data-a="cr_clear">OK</button></div>'; }
    h += '<div class="r312-l">Base odds · Legendary guarantee '+Math.min(40,o.pt.l)+'/40 · Mythic guarantee '+Math.min(150,o.pt.m)+'/150. Common crates cannot trigger a guarantee. Duplicates award shards.</div><div class="r312-crg">' + RK.slice().reverse().map(function (k) { var n = o.inv[k] || 0; return '<div class="r312-c r118-box" style="--rc:' + RC[k] + '"><div class="r312-v"><span class="r312-crb" data-seal="' + k + '">' + ['◆','✦','✧','♛','✹'][RK.indexOf(k)] + '</span></div><div class="r312-t"><b>' + RN[k] + ' crate</b><em>x' + n + '</em></div><div class="r312-l">' + ODDS[k].map(function (v, j) { return v ? RN[RK[j]] + ' ' + v + '%' : ''; }).filter(Boolean).join(' · ') + '</div><div class="r312-a"><button class="r312-b" data-a="cr_open" data-i="' + k + '"' + (n ? '' : ' disabled') + '>Open owned ×1</button>' + (PRICE[k] ? '<button class="r312-b" data-a="cr_buy" data-i="' + k + '">Buy for ' + PRICE[k] + ' pts</button>' : '') + '</div></div>'; }).join('') + '</div>';
    h += '<div class="r312-l">Free: one Common crate each week. Weekly entries: 200 Rare, 400 Epic, 600 Legendary, 1,000 Mythic crate. Pity: a Legendary at least every 40 opens, a Mythic at least every 150 (not on Common crates). Duplicates become shards.</div></div>';
    return h;
  }
  var FORGE = { c: 60, r: 150, e: 400, l: 1000, m: 2500 };
  function forgeCost(it) { var l = 0; try { l = W.hubR312tree.lv('e4'); } catch (e) {} return l ? Math.round(FORGE[it.r] * [1, 1, .8, .6][l]) : 0; }
  function forge(id) { var it = IT.filter(function (q) { return q.id === id; })[0], c = it && forgeCost(it), o = rd(); if (!it || !c || o.sh < c || W.hubR312.shop().own[id]) return false; o.sh -= c; wr(o); W.hubR312.grant(id); return true; }
  function roll(c) { var od = ODDS[c], tot = od.reduce(function (a, b) { return a + b; }, 0), x = Math.random() * tot, a = 0, ri = 0; for (var i = 0; i < 5; i++) { a += od[i]; if (x < a) { ri = i; break; } } var pool = IT.filter(function (q) { return q.r === RK[ri]; }); return pool[Math.floor(Math.random() * pool.length)]; }
  function pick3(c) { var o = rd(); if (!ODDS[c] || (o.inv[c] || 0) < 1) return null; if (!o.three || o.three.c !== c) { o.three = { c: c, ids: [roll(c).id, roll(c).id, roll(c).id] }; wr(o); } return o.three.ids; }   // the three are saved, so closing the shop does not reroll them
  function take(c, n) { var o = rd(), t = o.three; if (!t || t.c !== c || (o.inv[c] || 0) < 1) return null; var it = IT.filter(function (q) { return q.id === t.ids[n]; })[0]; if (!it) return null; o.inv[c]--; delete o.three; wr(o); var res = pick(c, it); lastOpen = { c: c, r: res }; return res; }
  function merge(c) { var o = rd(), k = RK.indexOf(c); if (k < 0 || k > 3 || (o.inv[c] || 0) < 2) return false; o.inv[c] -= 2; o.inv[RK[k + 1]] = (o.inv[RK[k + 1]] || 0) + 1; wr(o); return true; }
  function undoOpen(ms) { var o = rd(), l = o.last, H = W.hubR312; if (!l || Date.now() - l.t > ms) return false; if (l.sh) { if (o.sh < l.sh) return false; o.sh -= l.sh; } else { var s = H.shop(); if (!s.own[l.id]) return false; delete s.own[l.id]; Object.keys(s.eq || {}).forEach(function (k) { if (s.eq[k] === l.id) delete s.eq[k]; }); H.shopSave(s); } o.inv[l.c] = (o.inv[l.c] || 0) + 1; delete o.last; lastOpen = null; wr(o); return true; }
  function shardCrate(c) { var o = rd(), p = FORGE[c]; if (!p || o.sh < p) return false; o.sh -= p; o.inv[c] = (o.inv[c] || 0) + 1; wr(o); return true; }
  W.hubR312crates = { pick3: pick3, take: take, merge: merge, undoOpen: undoOpen, shardCrate: shardCrate, addShards: function (n) { var o = rd(); o.sh += n; wr(o); }, give: function (k) { var o = rd(); o.inv[k] = (o.inv[k] || 0) + 1; wr(o); return true; }, forge: forge, forgeCost: forgeCost, shards: function () { return rd().sh; }, html: html, act: act, items: IT, state: rd, weekly: weekly, open: function (c) { return pick(c); }, odds: ODDS };
})();
