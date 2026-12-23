// ===== Round 406: Bounty board (tree e7) and Time capsule (e8), shown in Shop > Daily once learned. Points move only through the shop balance; state lives in the shop record so it syncs with it. =====
(function () {
  var W = window, D = document; if (W.hubR406bc) return; var api = W.hubR406bc = { off: false, now: function () { return new Date(); } };
  function lv(id) { try { return api.off ? 0 : W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function day(off) { var d = api.now(); d.setDate(d.getDate() - (off || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function info(k) { try { return D.getElementById('fDay').contentWindow.__r300.dayInfo(k) || {}; } catch (e) { return {}; } }
  function shop() { return W.hubR312.shop(); }
  function put(key, v) { var s = shop(); s[key] = v; W.hubR312.shopSave(s); }
  function credit(n) { return W.hubR312.spend(-n); }
  var GOALS = [{ id: 'n', t: '20 entries today', need: 20, p: 15, g: function (i) { return i.n | 0; } }, { id: 'tk', t: '2 tickets today', need: 2, p: 15, g: function (i) { return i.tk | 0; } }, { id: 'gh', t: '2 goal hours today', need: 2, p: 15, g: function (i) { return i.gh | 0; } }, { id: 'n2', t: '50 entries today', need: 50, p: 30, g: function (i) { return i.n | 0; } }];
  api.board = function () {
    var b = shop().bb || {}, k = day(), i = info(k), swap = lv('e7') >= 2 && b.sw, done = (b.d && b.d[k]) || [];
    return GOALS.slice(0, 3).map(function (g) { var id = g.id; if (swap === id) g = GOALS[3]; var have = Math.min(g.need, g.g(i)); return { id: id, t: g.t, have: have, need: g.need, p: g.p, got: done.indexOf(id) >= 0 }; });
  };
  // one goal can be exchanged for the harder one, once a day, before anything of that slot is claimed
  api.swap = function (id) { if (lv('e7') < 2) return false; var b = shop().bb || {}, k = day(); if (b.swd === k || ((b.d && b.d[k]) || []).indexOf(id) >= 0) return false; b.sw = id; b.swd = k; put('bb', b); return true; };
  api.streak = function () { var d = (shop().bb || {}).d || {}, n = 0, o = (d[day()] || []).length >= 3 ? 0 : 1; while ((d[day(o + n)] || []).length >= 3) n++; return n; };
  api.claim = function (id) {
    var g = api.board().filter(function (x) { return x.id === id; })[0]; if (!lv('e7') || !g || g.got || g.have < g.need) return false;
    var b = shop().bb || {}, k = day(); b.d = b.d || {}; (b.d[k] = b.d[k] || []).push(id); Object.keys(b.d).sort().slice(0, -10).forEach(function (x) { delete b.d[x]; }); put('bb', b); credit(g.p);
    if (lv('e7') >= 3 && b.d[k].length >= 3 && api.streak() >= 3 && b.cr !== k && (!b.cr || b.cr < day(2))) { b = shop().bb; b.cr = k; put('bb', b); try { W.hubR312crates.give('rare'); } catch (e) {} }
    return true;
  };
  api.lock = function (n, days) {
    var l = lv('e8'); n = Math.floor(+n); if (!l || shop().cap || !(n > 0) || (days === 14 && l < 2) || (days !== 7 && days !== 14)) return false; if (!W.hubR312.spend(n)) return false;
    put('cap', { n: n, t: api.now().getTime(), days: days }); return true;
  };
  api.capsule = function () { var c = shop().cap; if (!c) return null; var due = c.t + c.days * 864e5, pct = c.days === 14 ? 25 : 10; return { n: c.n, days: c.days, due: due, left: Math.max(0, due - api.now().getTime()), pay: c.n + Math.floor(c.n * pct / 100) }; };
  api.open = function () { var c = api.capsule(); if (!c) return false; var pay = c.pay; if (c.left > 0) { if (lv('e8') < 3) return false; pay = c.n - Math.ceil(c.n * 0.1); } var s = shop(); delete s.cap; W.hubR312.shopSave(s); credit(pay); return pay; };
  function btn(t, fn, dis) { var b = D.createElement('button'); b.type = 'button'; b.className = 'r404-pb r312-b'; b.textContent = t; b.disabled = !!dis; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); decorate(true); }); return b; }
  function row(txt) { var r = D.createElement('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0'; var s = D.createElement('span'); s.textContent = txt; s.style.cssText = 'flex:1;min-width:140px'; r.appendChild(s); return r; }
  function decorate(force) {
    var root = D.getElementById('r312Shop'); if (!root) return; var on = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), old = root.querySelector('#r406Eco');
    if (!on || on.textContent !== 'Daily' || !g || (!lv('e7') && !lv('e8'))) { if (old) old.remove(); return; }
    if (old && !force) return; if (old) old.remove();
    var box = D.createElement('div'); box.id = 'r406Eco'; box.className = 'r404-pin r118-box'; box.style.cssText = 'grid-column:1/-1;padding:12px';
    if (lv('e7')) { var h = D.createElement('b'); h.textContent = 'Bounty board'; box.appendChild(h); api.board().forEach(function (q) { var r = row(q.t + ' · ' + q.have + ' / ' + q.need + ' · ' + q.p + ' points'); r.appendChild(btn(q.got ? 'Claimed' : 'Claim', function () { api.claim(q.id); }, q.got || q.have < q.need)); if (lv('e7') >= 2 && !q.got && q.p === 15) r.appendChild(btn('Harder (30)', function () { api.swap(q.id); }, (shop().bb || {}).swd === day())); box.appendChild(r); }); if (lv('e7') >= 3) box.appendChild(row('Full boards in a row: ' + api.streak() + ' (3 give a Rare crate)')); }
    if (lv('e8')) { var h2 = D.createElement('b'); h2.textContent = 'Time capsule'; box.appendChild(h2); var c = api.capsule();
      if (c) { var r2 = row(c.n + ' points locked · ' + (c.left ? Math.ceil(c.left / 864e5) + ' days left · pays ' + c.pay : 'ready: ' + c.pay + ' points')); r2.appendChild(btn(c.left && lv('e8') >= 3 ? 'Open early (-10 %)' : 'Open', function () { api.open(); }, c.left > 0 && lv('e8') < 3)); box.appendChild(r2); }
      else { var r3 = row('Lock points'), inp = D.createElement('input'); inp.type = 'number'; inp.min = '1'; inp.inputMode = 'numeric'; inp.placeholder = 'Points'; inp.setAttribute('aria-label', 'Points to lock'); inp.style.cssText = 'width:96px;background:#000;color:#fff;border:0;border-radius:10px;padding:8px;font-size:16px'; r3.appendChild(inp); r3.appendChild(btn('7 days +10 %', function () { api.lock(inp.value, 7); })); if (lv('e8') >= 2) r3.appendChild(btn('14 days +25 %', function () { api.lock(inp.value, 14); })); box.appendChild(r3); } }
    g.appendChild(box);
  }
  api.decorate = decorate;
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r406bc) { r.__r406bc = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true }); try { decorate(); } catch (e) {} } }, 800);
})();
