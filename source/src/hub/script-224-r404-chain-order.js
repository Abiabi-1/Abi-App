// ===== Round 404w: chain order editing (176, 226). At Portal chain II+ the pairs can be put in an order of your own (Up / Down in the p7 panel, key hub_r404_co = list of pair keys, local). A numbered route is drawn on canvas #r404Co while the panel is open, and the pair the body is travelling through is highlighted for 2.5 s. No engine edit: wraps hubR367.order, which script-120 chainEnd already asks. Custom order is used only when switched on ('Custom order'); pairs not in the list keep their placed order at the end. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404co || !U || !W.hubR367) return; var K = 'hub_r404_co', KO = 'hub_r404_con', cv = null, cx = null, was = 0, cur = { k: '', at: 0 }, api = W.hubR404co = { off: false };
  function po() { return W.hubR312po; }
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pk(p) { var q = p && (p.o || p.b); return q ? Math.round(q.x / 8) + ',' + Math.round(q.y / 8) : ''; }
  api.on = function () { return !!rd(KO, 0); };
  api.setOn = function (v) { wr(KO, v ? 1 : 0); };
  api.list = function () { return rd(K, []); };
  // order the pairs (objects) by the saved list; unknown ones keep their place at the end
  api.sorted = function (pairs) { var L = api.list(), idx = pairs.map(function (p, i) { return i; }).filter(function (i) { return pairs[i].o && pairs[i].b; }); return api.sortIdx(idx, pairs, L); };
  api.sortIdx = function (idx, pairs, L) { var pos = function (i) { var n = L.indexOf(pk(pairs[i])); return n < 0 ? 1e6 + i : n; }; return idx.slice().sort(function (a, b) { return pos(a) - pos(b); }); };
  api.move = function (i, d) { var P = po(), pairs = P.pairs(), cur0 = api.sorted(pairs), at = cur0.indexOf(i), to = at + d; if (at < 0 || to < 0 || to >= cur0.length) return false; cur0.splice(to, 0, cur0.splice(at, 1)[0]); wr(K, cur0.map(function (k) { return pk(pairs[k]); })); return true; };
  var orig = W.hubR367.order;
  W.hubR367.order = function (full, i, pairs) {
    try { if (!api.off && api.on() && W.hubR312tree.lv('p7') >= 2) { cur = { k: pk(pairs[i]), at: performance.now() }; return api.sortIdx(full, pairs, api.list()); } } catch (e) {}
    return orig.apply(this, arguments);
  };
  function ensure() { if (!cv) { cv = U.canvas('r404Co', 7); cx = cv.getContext('2d'); } }
  api.draw = function (c, pairs, order, hk) {
    var n = 0, col = U.col(), prev = null; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    order.forEach(function (i, s) { var p = pairs[i]; if (!p || !p.o || !p.b) return; var hot = hk && pk(p) === hk;
      if (prev) { c.strokeStyle = 'rgba(' + col + ',.55)'; c.setLineDash([6, 6]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(prev.x, prev.y); c.lineTo(p.o.x, p.o.y); c.stroke(); c.setLineDash([]); }
      c.strokeStyle = hot ? '#fff' : 'rgba(' + col + ',.35)'; c.lineWidth = hot ? 3 : 1.4; c.beginPath(); c.moveTo(p.o.x, p.o.y); c.lineTo(p.b.x, p.b.y); c.stroke();
      [p.o, p.b].forEach(function (q) { c.fillStyle = 'rgba(0,0,0,.8)'; c.beginPath(); c.arc(q.x, q.y - 34, 11, 0, 6.2832); c.fill(); c.strokeStyle = hot ? '#fff' : 'rgba(' + col + ',.9)'; c.lineWidth = hot ? 2.4 : 1.2; c.stroke(); c.fillStyle = '#fff'; c.fillText(String(s + 1), q.x, q.y - 34); });
      prev = p.b; n++; });
    return n;
  };
  U.add(function () {
    var P = po(), open = !!D.querySelector('.r404-co'), hot = performance.now() - cur.at < 2500 && api.on();
    if (api.off || !P || !(open || hot)) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); var pr = P.pairs(); api.draw(cx, pr, api.on() ? api.sorted(pr) : pr.map(function (p, i) { return i; }).filter(function (i) { return pr[i].o && pr[i].b; }), hot ? cur.k : ''); was = 1; return true;
  });
  function html() {
    var P = po(), pr = P.pairs(), o = api.on() ? api.sorted(pr) : pr.map(function (p, i) { return i; }).filter(function (i) { return pr[i].o && pr[i].b; });
    var h = '<b>Chain order</b><p>' + (o.length < 2 ? 'Needs two complete pairs.' : 'The route is shown on the page while this panel is open.') + '</p><div class="r404-pr"><button type="button" class="r404-pb' + (api.on() ? ' on' : '') + '" data-co="on">Custom order</button></div>';
    o.forEach(function (i, s) { var lb = W.hubR404pl ? W.hubR404pl.label(pr[i]) : ''; h += '<div class="r404-pr"><span>' + (s + 1) + '. Pair ' + (i + 1) + (lb ? ' · ' + lb.replace(/[<>&"]/g, '') : '') + '</span>' + (api.on() ? '<button type="button" class="r404-pb" data-co="up" data-i="' + i + '">Up</button><button type="button" class="r404-pb" data-co="dn" data-i="' + i + '">Down</button>' : '') + '</div>'; });
    return h;
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-co'), L = 0; try { L = W.hubR312tree.lv('p7') | 0; } catch (e) {}
    if (api.off || !nd || nd.getAttribute('data-i') !== 'p7' || L < 2 || !po()) { if (old) old.remove(); return; }
    var pr = po().pairs(), key = (api.on() ? 1 : 0) + '|' + pr.map(pk).join(';') + '|' + api.list().join(';'); if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-co'; el.setAttribute('data-k', key); el.innerHTML = html(); tp.appendChild(el);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-co]'); if (!b) return; e.stopPropagation(); var t = b.getAttribute('data-co'), i = b.getAttribute('data-i') | 0; if (t === 'on') api.setOn(!api.on()); else api.move(i, t === 'up' ? -1 : 1); decorate(); }, true);
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404co) { r.__r404co = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 120); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 600);
  api.decorate = decorate;
})();
