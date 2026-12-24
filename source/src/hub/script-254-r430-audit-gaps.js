// ===== Round 430: gaps found by the 1-250 check, economy / collection items 135, 182, 231, 233, 236-238, 240, 241. Read-only. =====
(function () {
  var W = window, D = document; if (W.hubR430) return; var api = W.hubR430 = { off: false }, K = 'hub_r430_deals';
  function H() { return W.hubR312; }
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(t, txt) { var e = D.createElement(t); if (txt !== undefined) e.textContent = txt; return e; }
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' };
  function left(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m >= 1440 ? Math.floor(m / 1440) + ' d' : m >= 60 ? Math.floor(m / 60) + ' h' : m + ' min'; }
  api.noteDeal = function () { var id = H().weekDealId(), wk = Math.floor(Date.now() / 604800000), l = rd(K, []); if (!id || l.some(function (d) { return d.wk === wk && d.id === id; })) return; l.push({ wk: wk, id: id }); while (l.length > 12) l.shift(); wr(K, l); };
  api.lines = function (sel) {
    var h = H(), s = h.shop(), out = [], now = Date.now();
    function name(id) { var i = h.byId[id]; return i ? i.n : id; }
    if (sel === 'e1' && W.hubR312crates) { var pt = W.hubR312crates.state().pt || {}; out.push('A Legendary is guaranteed within ' + Math.max(1, 40 - (pt.l | 0)) + ' more openings (not Common crates), a Mythic within ' + Math.max(1, 150 - (pt.m | 0)) + '.'); }
    if (sel === 'e2') { var sv = 0; h.items.forEach(function (i) { var o = s.own[i.id]; if (i.s === 'thm' && o && o.p && i.p > o.p) sv += i.p - o.p; }); out.push('Saved on themes you already own: ' + sv + ' points (against list price).'); }
    if (sel === 'e3') { var ms = [600000, 1800000, 7200000, 604800000][h.shop && W.hubR312tree.lv('e3')] || 600000, l = Object.keys(s.own).map(function (k) { return { id: k, o: s.own[k] }; }).filter(function (x) { return x.o.p && ms - (now - x.o.t) > 0; }).sort(function (a, b) { return a.o.t - b.o.t; }); l.forEach(function (x, n) { out.push((n + 1) + '. ' + name(x.id) + ': ' + left(ms - (now - x.o.t)) + ' left (soonest first)'); }); }
    if (sel === 'e5') rd(K, []).slice().reverse().forEach(function (d) { out.push((d.wk === Math.floor(now / 604800000) ? 'This week: ' : 'Earlier: ') + name(d.id)); });
    if (sel === 'f1' || sel === 'f3') h.eqAll('abl').forEach(function (id, n) { var i = h.byId[id]; if (i) out.push('Slot ' + (n + 1) + ': ' + i.n + ' · ' + (i.lore || '')); });
    if (sel === 'f4') (s.lo || []).forEach(function (q, n) { if (!q) return; var ch = []; Object.keys(q).forEach(function (k) { if (s.eq[k] !== q[k] && s.own[q[k]]) ch.push(name(q[k])); }); Object.keys(s.eq || {}).forEach(function (k) { if (!q[k]) ch.push('takes off ' + name(s.eq[k])); }); out.push('Loadout ' + (n + 1) + ' would change: ' + (ch.join(', ') || 'nothing')); });
    if (sel === 'f5') h.items.filter(function (i) { return !s.own[i.id] && i.set; }).slice(0, 8).forEach(function (i) { out.push(i.n + ': ' + (i.crate ? 'from crates' : 'in the shop, ' + i.p + ' points')); });
    return out;
  };
  api.near = function (now) { var s = H().shop(), t = now || Date.now(); return Object.keys(s.lay || {}).filter(function (id) { var y = s.lay[id]; return !s.own[id] && y.u > t && y.u - t < 86400000 && H().byId[id]; }).map(function (id) { return H().byId[id].n + ' · held price ends in ' + left(s.lay[id].u - t); }); };
  function paint() {
    var r = D.getElementById('r312Shop'); if (!r || !H() || api.off) return;
    var tp = r.querySelector('.r312-tp'), old = r.querySelector('#r430Box');
    if (tp) { var nd = r.querySelector('.r312-nd.sel'), sel = nd ? nd.getAttribute('data-i') : '', lines = sel ? api.lines(sel) : [], key = sel + lines.join('|'); if (old && old.getAttribute('data-k') !== key) { old.remove(); old = null; } if (!old && lines.length) { var b = el('div'); b.id = 'r430Box'; b.className = 'r355-ov r118-box'; b.setAttribute('data-k', key); lines.forEach(function (x) { b.appendChild(el('p', x)); }); tp.appendChild(b); } }
    var g = r.querySelector('.r312-g'), near = api.near(), nb = r.querySelector('#r430Near'); if (nb && nb.textContent !== near.join('')) { nb.remove(); nb = null; } if (g && !nb && near.length) { nb = el('div'); nb.id = 'r430Near'; nb.style.cssText = 'grid-column:1/-1;padding:8px 12px;text-shadow:0 0 10px rgb(255,170,90)'; near.forEach(function (x) { nb.appendChild(el('div', x)); }); g.insertBefore(nb, g.firstChild); }
    r.querySelectorAll('.r312-sp[title]').forEach(function (sp) { if (sp.__r430) return; sp.__r430 = 1; sp.addEventListener('click', function () { var i = H().items.filter(function (q) { return q.n === sp.getAttribute('title'); })[0]; if (!i) return; var st = (H().shop().st || {})[i.id]; sp.textContent = i.n + ' · ' + RN[i.r] + (st ? ' · stage ' + st : ''); }); });
  }
  setInterval(function () { try { if (H()) api.noteDeal(); paint(); } catch (e) {} }, 900);
})();
