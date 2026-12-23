// ===== Round 404u: Exit shower III directed along the exit (124, 174, 224). The meteors now leave along the real exit direction of the body (from the last portal crossing, else the portal's own angle, else straight up) in a narrow or wide formation chosen in the portal panel (key hub_r404_ex, device-local); wide = 8 rocks, +-0.5 rad, narrow = 4 rocks, +-0.12 rad. Hook: `hubR404ex.run(x, y)` in script-123 exit() (true = handled; false = old downward shower). Own canvas #r404Ex. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404ex || !U) return; var K = 'hub_r404_ex', cv = null, cx = null, was = 0, P = [], api = W.hubR404ex = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Ex', 7); cx = cv.getContext('2d'); } }
  api.form = function () { try { return localStorage.getItem(K) === 'wide' ? 'wide' : 'narrow'; } catch (e) { return 'narrow'; } };
  api.set = function (v) { try { if (v === 'wide') localStorage.setItem(K, 'wide'); else localStorage.removeItem(K); } catch (e) {} };
  // unit direction of the exit at (x,y)
  api.dir = function (x, y) {
    try { var po = W.hubR312po, t = po.trav().last; if (t && t.to && Math.hypot(t.to.x - x, t.to.y - y) < 8) { var L = Math.hypot(t.vx, t.vy); if (L > 1) return { x: t.vx / L, y: t.vy / L }; } po.pairs().forEach(function (p) { ['o', 'b'].forEach(function (c) { var q = p[c]; if (q && Math.hypot(q.x - x, q.y - y) < 8 && q.ang != null) { t = { x: -Math.cos(q.ang), y: -Math.sin(q.ang), n: 1 }; } }); }); if (t && t.n) return { x: t.x, y: t.y }; } catch (e) {}
    return { x: 0, y: -1 };
  };
  api.spawn = function (x, y, d, form) { var n = form === 'wide' ? 8 : 4, sp = form === 'wide' ? .5 : .12, base = Math.atan2(d.y, d.x), o = []; for (var i = 0; i < n; i++) { var a = base + (n === 1 ? 0 : (i / (n - 1) * 2 - 1) * sp), v = 520 + (i % 2) * 120; o.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, L: 1.1, tr: [] }); } return o; };
  api.run = function (x, y) { if (api.off || U.lv('p5') < 3 || P.length > 24) return false; var o = api.spawn(x, y, api.dir(x, y), api.form()); o.forEach(function (p) { P.push(p); }); return true; };
  api.count = function () { return P.length; };
  U.add(function (dt) {
    if (!P.length) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; var col = U.col();
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; p.t += dt; if (p.t > p.L) { P.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.tr.push(p.x, p.y); if (p.tr.length > 14) p.tr.splice(0, 2); var a = 1 - p.t / p.L; cx.lineCap = 'round'; cx.lineWidth = 2.4;
      for (var k = 2; k < p.tr.length; k += 2) { cx.strokeStyle = 'rgba(' + col + ',' + (k / p.tr.length * .6 * a) + ')'; cx.beginPath(); cx.moveTo(p.tr[k - 2], p.tr[k - 1]); cx.lineTo(p.tr[k], p.tr[k + 1]); cx.stroke(); }
      cx.fillStyle = 'rgba(255,233,208,' + a + ')'; cx.beginPath(); cx.arc(p.x, p.y, 3.4, 0, 6.2832); cx.fill(); }
    return true;
  });
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-ex');
    if (api.off || !nd || nd.getAttribute('data-i') !== 'p5' || !W.hubR312tree || (W.hubR312tree.lv('p5') | 0) < 3) { if (old) old.remove(); return; }
    var f = api.form(); if (old && old.getAttribute('data-k') === f) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-ex'; el.setAttribute('data-k', f);
    el.innerHTML = '<b>Shower formation</b><p>Meteors leave along the exit direction.</p><div class="r404-pr"><button type="button" class="r404-pb' + (f === 'narrow' ? ' on' : '') + '" data-ex="narrow">Narrow</button><button type="button" class="r404-pb' + (f === 'wide' ? ' on' : '') + '" data-ex="wide">Wide</button></div>';
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-ex]'); if (!b) return; e.stopPropagation(); api.set(b.getAttribute('data-ex')); decorate(); }); tp.appendChild(el);
  }
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404ex) { r.__r404ex = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
