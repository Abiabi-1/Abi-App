// ===== Round 312 (stage 6b): shop extras from the tree: Deal reroll (e5), Layaway (e6), Shard forge (e4), Trophy shelf (f2), Loadouts (f4). Panels are added to the Looks and Collection tabs. =====
(function () {
  var W = window; if (W.hubR312x) return;
  function lv(i) { try { return W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var HOLD = [0, 3, 7, 14], RR = [0, 1, 2, 3], SL = [0, 2, 4, 6];
  function wk() { return Math.floor(Date.now() / 604800000); }
  function hold(i) { var l = lv('e6'); if (!l || !i.p || i.earn || i.crate) return ''; var s = W.hubR312.shop(), y = s.lay && s.lay[i.id]; if (y && y.u > Date.now()) return '<span class="r312-lock">Held ' + y.p + ' pts · ' + Math.ceil((y.u - Date.now()) / 86400000) + ' d</span>'; return '<button class="r312-b" data-a="x_hold" data-i="' + i.id + '">Hold price ' + HOLD[l] + ' d</button>'; }
  function looks() { var l = lv('e5'); if (!l) return ''; var s = W.hubR312.shop(), used = s.rr && s.rr.wk === wk() ? s.rr.n | 0 : 0, left = RR[l] - used; return '<div class="r312-xb"><span>Weekly deal</span><button class="r312-b" data-a="x_reroll"' + (left < 1 ? ' disabled' : '') + '>Reroll (' + Math.max(0, left) + ' left this week)</button></div>'; }
  function mine() {
    var s = W.hubR312.shop(), h = '', l2 = lv('f2'), l4 = lv('f4'), l = lv('e4'), cr = W.hubR312crates;
    if (l2) { var n = [0, 3, 6, 9][l2], own = Object.keys(s.own).map(function (k) { return W.hubR312.byId[k]; }).filter(Boolean).sort(function (a, b) { return 'cmreal'.indexOf(a.r) < 0 ? 0 : ({ m: 0, l: 1, e: 2, r: 3, c: 4 }[a.r] - { m: 0, l: 1, e: 2, r: 3, c: 4 }[b.r]); }).slice(0, n);
      h += '<div class="r312-xb col"><b>Trophy shelf</b><div class="r312-sh">' + (own.length ? own.map(function (i) { return '<span class="r312-sp" title="' + esc(i.n) + '">' + esc(i.n) + '</span>'; }).join('') : 'Nothing yet.') + '</div></div>'; }
    if (l4) { var m = [0, 2, 4, 6][l4], lo = s.lo || []; h += '<div class="r312-xb col"><b>Loadouts</b><div class="r312-sh">'; for (var k = 0; k < m; k++) { var q = lo[k]; h += '<span class="r312-sp">' + (q ? 'Loadout ' + (k + 1) + ' <button class="r312-b" data-a="x_lo_load" data-i="' + k + '">Wear</button>' : 'Empty ' + (k + 1)) + ' <button class="r312-b" data-a="x_lo_save" data-i="' + k + '">Save now</button></span>'; } h += '</div></div>'; }
    if (l && cr) { var sh = cr.shards(), its = cr.items.filter(function (i) { return !s.own[i.id]; }); h += '<div class="r312-xb col"><b>Shard forge</b> <span>Shards ' + sh + '</span><div class="r312-sh">' + (its.length ? its.slice(0, 40).map(function (i) { var c = cr.forgeCost(i); return '<span class="r312-sp">' + esc(i.n) + ' <button class="r312-b" data-a="x_forge" data-i="' + i.id + '"' + (sh < c ? ' disabled' : '') + '>' + c + ' shards</button></span>'; }).join('') : 'You own every crate item.') + '</div></div>'; }
    return h;
  }
  function act(a, i) {
    var H = W.hubR312, s = H.shop();
    if (a === 'x_reroll') { var l = lv('e5'), u = s.rr && s.rr.wk === wk() ? s.rr.n | 0 : 0; if (l && u < RR[l]) { s.rr = { wk: wk(), n: u + 1 }; H.shopSave(s); } }
    else if (a === 'x_hold') { var l6 = lv('e6'), it = H.byId[i]; if (l6 && it && !s.own[i]) { s.lay = s.lay || {}; var act = Object.keys(s.lay).filter(function (k) { return s.lay[k].u > Date.now(); }); if (act.length < 3) { s.lay[i] = { p: priceNow(it), u: Date.now() + HOLD[l6] * 86400000 }; H.shopSave(s); } } }
    else if (a === 'x_forge') { W.hubR312crates.forge(i); }
    else if (a === 'x_lo_save') { s.lo = s.lo || []; s.lo[i | 0] = JSON.parse(JSON.stringify(s.eq || {})); H.shopSave(s); }
    else if (a === 'x_lo_load') { var q = (s.lo || [])[i | 0]; if (q) { s.eq = {}; Object.keys(q).forEach(function (k) { if (s.own[q[k]]) s.eq[k] = q[k]; }); H.shopSave(s); } }
  }
  function priceNow(it) { var d = W.hubR312.weekDealId(); return d === it.id ? Math.max(1, Math.round(it.p * .8)) : it.p; }
  W.hubR312x = { hold: hold, looks: looks, mine: mine, act: act, slots: function () { return SL[lv('f1')]; } };
})();
