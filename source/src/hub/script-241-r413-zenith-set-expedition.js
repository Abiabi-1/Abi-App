// ===== Round 413: Set bonus (f11, read by crate luck), Expedition (f12), Zenith (z1). State in the shop record. =====
(function () {
  var W = window, D = document; if (W.hubR413) return; var api = W.hubR413 = { off: false, now: function () { return Date.now(); }, rand: Math.random };
  function lv(id) { try { return api.off ? 0 : W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function H() { return W.hubR312; }
  function shop() { return H().shop(); }
  function put(k, v) { var s = shop(); s[k] = v; H().shopSave(s); }
  api.luck = function () {
    var l = lv('f11'); if (!l) return 0; var s = shop(), n = {}, total = 0; Object.keys(s.eq).forEach(function (k) { var i = H().byId[s.eq[k]]; if (i) { n[i.r] = (n[i.r] || 0) + 1; total++; } });
    var max = Math.max.apply(null, [0].concat(Object.keys(n).map(function (k) { return n[k]; })));
    if (l >= 3 && total >= 5) return 2; if (l >= 2 && max >= 5) return 2; return max >= 3 ? 1 : 0;
  };
  api.trips = function () { return shop().xp || []; };
  api.send = function (risky) {
    var l = lv('f12'), t = api.trips(); if (!l || t.length >= (l >= 2 ? 2 : 1) || (risky && l < 3)) return false; t.push({ due: api.now() + 18e5, risky: !!risky }); put('xp', t); return true;
  };
  api.collect = function (k) {
    var t = api.trips(), q = t[k]; if (!q || api.now() < q.due || !W.hubR312crates.addShards) return false; t.splice(k, 1); put('xp', t); var n = !q.risky ? 5 : api.rand() < 0.4 ? 0 : 20; if (n) W.hubR312crates.addShards(n); return n || 'lost';
  };
  api.week = function () { return Math.floor((api.now() + 3 * 864e5) / 6048e5); };
  api.zenith = function () { var l = lv('z1'); if (!l || shop().zw === api.week()) return false; put('zw', api.week()); W.hubR312crates.give(['', 'r', 'e', 'l'][l]); return ['', 'Rare', 'Epic', 'Legendary'][l]; };
  function el(t, cls, txt) { var e = D.createElement(t); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function row(box, txt, btns) { var r = el('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0'; var s = el('span', '', txt); s.style.cssText = 'flex:1;min-width:140px'; r.appendChild(s); (btns || []).forEach(function (b) { r.appendChild(b); }); box.appendChild(r); }
  function btn(t, fn, dis) { var b = el('button', 'r404-pb r312-b', t); b.type = 'button'; b.disabled = !!dis; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); decorate(true); }); return b; }
  function build(tab) {
    var box = el('div', 'r404-pin r118-box'); box.id = 'r413Box'; box.style.cssText = 'grid-column:1/-1;padding:12px';
    if (tab === 'Collection' && lv('f11')) { box.appendChild(el('b', '', 'Set bonus')); row(box, api.luck() ? '+' + api.luck() + ' % crate luck from what you wear' : 'Wear 3 items of one rarity for crate luck'); }
    if (tab === 'Collection' && lv('f12')) {
      var t = api.trips(), full = t.length >= (lv('f12') >= 2 ? 2 : 1); box.appendChild(el('b', '', 'Expedition'));
      t.forEach(function (q, k) { var left = Math.ceil((q.due - api.now()) / 6e4); row(box, (q.risky ? 'Risky route' : 'Rocket') + (left > 0 ? ' · back in ' + left + ' min' : ' · back'), [btn('Collect', function () { api.collect(k); }, left > 0)]); });
      var bs = [btn('Send', function () { api.send(); }, full)]; if (lv('f12') >= 3) bs.push(btn('Risky route', function () { api.send(true); }, full)); row(box, '30 minutes, 5 shards', bs);
    }
    if (tab === 'Crates' && lv('z1')) { box.appendChild(el('b', '', 'Zenith')); var done = shop().zw === api.week(); row(box, 'One ' + ['', 'Rare', 'Epic', 'Legendary'][lv('z1')] + ' crate a week', [btn(done ? 'Claimed this week' : 'Claim', function () { api.zenith(); }, done)]); }
    return box.firstChild ? box : null;
  }
  function decorate(force) {
    var root = D.getElementById('r312Shop'); if (!root) return; var on = root.querySelector('.r312-tb.on'), g = root.querySelector('.r312-g'), old = root.querySelector('#r413Box');
    var tab = on ? on.textContent : ''; if (old && !force && old.getAttribute('data-tab') === tab) return; if (old) old.remove();
    var box = g && build(tab); if (box) { box.setAttribute('data-tab', tab); g.appendChild(box); }
  }
  var tm = 0;
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r413) { r.__r413 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true }); decorate(); } } catch (e) {} }, 800);
})();
