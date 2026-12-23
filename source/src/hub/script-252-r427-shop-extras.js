// ===== Round 427: older shop extras E25-E31 (V334). =====
(function () {
  var W = window, D = document; if (W.hubR427s) return; var api = W.hubR427s = { off: false }, KEY = 'hub_r427_shop', DAY = 86400000;
  function H() { return W.hubR312; }
  function C() { return W.hubR312crates; }
  function lv(id) { try { return api.off ? 0 : W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function rd() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function wr(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function el(t, txt) { var e = D.createElement(t); if (txt !== undefined) e.textContent = txt; return e; }
  var UN = [0, 1800000, 7200000, 7 * DAY];
  // E29: the last crate can be taken back with its contents (Longer undo II+)
  api.undoCrate = function () { return lv('e3') >= 2 && C().undoOpen(UN[lv('e3')]); };
  // E27: a theme shown for 30 s
  api.themes = function () { return H().items.filter(function (i) { return i.s === 'thm'; }); };
  api.look = function (id) { if (lv('e2') < 2) return false; H().preview(id, 30000); return true; };
  // E28: a theme per weekday
  api.setDay = function (d, id) { var v = rd(); v.wd = v.wd || {}; if (id) v.wd[d] = id; else delete v.wd[d]; wr(v); };
  // Loadouts II / III: worn automatically by section, then by time of day
  api.setAuto = function (key, n) { var v = rd(); v.lo = v.lo || {}; if (n === '') delete v.lo[key]; else v.lo[key] = n | 0; wr(v); };
  function wear(n) { var s = H().shop(), q = (s.lo || [])[n], eq = {}; if (!q) return false; Object.keys(q).forEach(function (k) { if (s.own[q[k]]) eq[k] = q[k]; }); if (JSON.stringify(eq) === JSON.stringify(s.eq)) return false; s.eq = eq; H().shopSave(s); return true; }
  api.part = function (hour) { return hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'; };
  var lastKey = '';
  api.auto = function (sec, date) {
    var v = rd(), now = date || new Date(), l = lv('f4'), th = lv('e2') >= 3 && v.wd && v.wd[now.getDay()], lo = v.lo || {}, part = api.part(now.getHours()), key = sec + '|' + part + '|' + now.getDay();
    if (key === lastKey) return false; lastKey = key; var did = false;   // only on a change, so a look picked by hand stays
    if (l >= 3 && lo[part] !== undefined) did = wear(lo[part]); if (l >= 2 && lo[sec] !== undefined) did = wear(lo[sec]) || did; if (th && H().shop().own[th] && H().eqId('thm') !== th) did = H().equip(th) || did; return did;
  };
  // Layaway II: pay in parts. III: a held price drops 5 % a day. An expired hold gives the parts back.
  api.payPart = function (id) { var s = H().shop(), y = s.lay && s.lay[id]; if (lv('e6') < 2 || !y || y.u < Date.now() || y.p < 2) return false; var part = Math.ceil(y.p / 2); if (H().balance() < part) return false; s.x = (s.x || 0) + part; y.p -= part; y.paid = (y.paid || 0) + part; H().shopSave(s); return true; };
  api.sweep = function (now) {
    var s = H().shop(), l = lv('e6'), ch = false, day = Math.floor((now || Date.now()) / DAY); Object.keys(s.lay || {}).forEach(function (id) {
      var y = s.lay[id]; if (y.u < (now || Date.now())) { if (y.paid) { s.x = (s.x || 0) - y.paid; delete y.paid; ch = true; } return; }
      if (l >= 3) { if (y.day === undefined) { y.day = day; ch = true; } else if (day > y.day) { y.p = Math.max(1, Math.round(y.p * Math.pow(0.95, day - y.day))); y.day = day; ch = true; } }
    }); if (ch) H().shopSave(s); return ch;
  };
  // Deal reroll II: two deals side by side, pick one
  api.deals = function () { var s = H().shop(), wk = Math.floor(Date.now() / 604800000), list = H().items.filter(function (i) { return i.p && !i.seas && !s.own[i.id]; }); if (lv('e5') < 2 || list.length < 2) return []; return [list[(wk * 7 + 1) % list.length], list[(wk * 7 + 2) % list.length]]; };
  api.pickDeal = function (id) { var v = rd(); v.deal = { wk: Math.floor(Date.now() / 604800000), id: id }; wr(v); return true; };
  api.picked = function () { var v = rd().deal, i = v && v.wk === Math.floor(Date.now() / 604800000) && H().byId[v.id]; return i && !H().shop().own[v.id] ? i : null; };
  // ---- blocks under the shop grid
  function sel(box, label, opts, value, fn) { var r = el('label'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0'; var s = el('span', label); s.style.cssText = 'flex:1;min-width:110px'; var q = el('select'); q.style.cssText = 'flex:2;min-width:140px;background:#000;color:#fff;border:0;border-radius:10px;padding:8px'; opts.forEach(function (o) { var k = el('option', o[1]); k.value = o[0]; q.appendChild(k); }); q.value = value == null ? '' : value; q.onchange = function () { fn(q.value); render(true); }; r.appendChild(s); r.appendChild(q); box.appendChild(r); }
  function btn(box, t, fn) { var b = el('button', t); b.type = 'button'; b.className = 'r312-b'; b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); fn(); render(true); }; box.appendChild(b); }
  var NAMES = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' };
  function build(tab, box) {
    if (tab === 'Crates') {
      var o = C().state(), ks = ['c', 'r', 'e', 'l', 'm'];
      if (lv('e1') >= 2) ks.forEach(function (k) { if (!(o.inv[k] > 0)) return; var r = el('div'); r.appendChild(el('span', NAMES[k] + ': ')); var t = o.three && o.three.c === k; if (t) for (var n = 0; n < 3; n++) (function (n) { btn(r, 'Crate ' + (n + 1), function () { C().take(k, n); }); })(n); else btn(r, 'Show three, pick one', function () { C().pick3(k); }); if (lv('e1') >= 3 && k !== 'm' && o.inv[k] >= 2) btn(r, 'Merge two into one ' + NAMES[ks[ks.indexOf(k) + 1]], function () { C().merge(k); }); box.appendChild(r); });
      if (lv('e3') >= 2 && o.last && Date.now() - o.last.t < UN[lv('e3')]) btn(box, 'Undo last crate', api.undoCrate);
      if (lv('e4') >= 3) ks.forEach(function (k, i) { var p = [60, 150, 400, 1000, 2500][i]; if (o.sh >= p) btn(box, 'Forge ' + NAMES[k] + ' crate (' + p + ' shards)', function () { C().shardCrate(k); }); });
    } else if (tab === 'Looks') {
      if (lv('e2') >= 2) api.themes().forEach(function (t) { btn(box, 'Try ' + t.n + ' 30 s', function () { api.look(t.id); }); });
      if (lv('e6') >= 2) { var s = H().shop(); Object.keys(s.lay || {}).forEach(function (id) { var y = s.lay[id], i = H().byId[id]; if (i && !s.own[id] && y.u > Date.now()) btn(box, 'Pay half of ' + i.n + ' (left ' + y.p + (y.paid ? ', paid ' + y.paid : '') + ')', function () { api.payPart(id); }); }); }
      var d = api.deals(), p = api.picked(); if (d.length) { var r = el('div'); r.appendChild(el('span', p ? 'Your second deal: ' + p.n + ' ' : 'Pick a second deal (20 % off): ')); d.forEach(function (i) { btn(r, i.n, function () { api.pickDeal(i.id); }); }); box.appendChild(r); }
      if (lv('e5') >= 3 && p) box.appendChild(el('div', 'Wanted on your shelf: ' + p.n));
    } else if (tab === 'Collection') {
      var v = rd(), lo = H().shop().lo || [], opts = [['', 'No change']].concat(lo.map(function (q, i) { return q ? [String(i), 'Loadout ' + (i + 1)] : null; }).filter(Boolean));
      if (lv('f4') >= 2) { box.appendChild(el('b', 'Wear automatically')); [['day', 'Day End'], ['deals', 'Won Deals'], ['dealboard', 'Deals'], ['tickets', 'Tickets'], ['tasks', 'Tasks']].concat(lv('f4') >= 3 ? [['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening']] : []).forEach(function (k) { sel(box, k[1], opts, (v.lo || {})[k[0]], function (x) { api.setAuto(k[0], x); }); }); }
      if (lv('e2') >= 3) { box.appendChild(el('b', 'Theme per weekday')); var th = [['', 'No change']].concat(api.themes().filter(function (t) { return H().shop().own[t.id]; }).map(function (t) { return [t.id, t.n]; })); ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].forEach(function (n, i) { sel(box, n, th, (v.wd || {})[i], function (x) { api.setDay(i, x); }); }); }
    }
  }
  function render(force) {
    var root = D.getElementById('r312Shop'); if (!root) return; var t = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), old = root.querySelector('#r427Box'), tab = t ? t.textContent : '';
    if (old && !force && old.getAttribute('data-tab') === tab) return; if (old) old.remove(); if (!g) return;
    var box = el('div'); box.id = 'r427Box'; box.className = 'r404-pin r118-box'; box.setAttribute('data-tab', tab); box.style.cssText = 'grid-column:1/-1;padding:12px;display:flex;flex-direction:column;gap:6px';
    build(tab, box); if (box.childNodes.length) g.appendChild(box);
  }
  api.render = render;
  var tm = 0;
  setInterval(function () { try { if (!H()) return; api.sweep(); api.auto(D.body.getAttribute('data-r427') || W.__r427sec || 'day'); var r = D.getElementById('r312Shop'); if (r && !r.__r427) { r.__r427 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { render(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true }); render(); } if (W.hubShow && !W.hubShow.__r427) { var g = W.hubShow, w = function (s) { W.__r427sec = s; return g.apply(this, arguments); }; for (var k in g) w[k] = g[k]; w.__r427 = 1; W.hubShow = w; } } catch (e) {} }, 900);
})();
