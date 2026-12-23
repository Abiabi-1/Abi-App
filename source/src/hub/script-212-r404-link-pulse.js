// ===== Round 404k: Link lines III tap pulse (115, 165, 215). A tap on an orbiting moonlet while Link III is learned sends a pulse through every linked moonlet in order and back to the start; the direction (clockwise / anticlockwise) is chosen in the Link lines tree panel (key hub_r404_linkdir, device-local). Visual only. Own canvas #r404Tp. =====
(function () {
  var W = window, D = document, U = W.hubR312u, L = W.hubR404l; if (W.hubR404t2 || !U || !L) return;
  var K = 'hub_r404_linkdir', cv = null, cx = null, run = null, was = 0, api = W.hubR404t2 = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Tp', 7); cx = cv.getContext('2d'); } }
  api.dir = function () { try { return localStorage.getItem(K) === 'acw' ? 'acw' : 'cw'; } catch (e) { return 'cw'; } };
  api.setDir = function (d) { try { if (d === 'acw') localStorage.setItem(K, 'acw'); else localStorage.removeItem(K); } catch (e) {} };
  function live() { return U.mls().filter(function (m) { return m && m.mode === 'orbit' && m.vis > .5 && isFinite(m.x) && isFinite(m.y); }); }
  // route: points start -> ... -> start, in the chosen direction
  api.route = function (ms, from, dir, open) { var s = L.order(ms), n = s.length, i0 = s.indexOf(from); if (i0 < 0 || n < 2) return null; var r = [], k, j;
    if (open) { /* Link I / II: the cage is an open chain, the pulse runs from the tapped moonlet to the end of the chain in the chosen direction and back */ var st = dir === 'acw' ? -1 : 1; if ((st > 0 && i0 === n - 1) || (st < 0 && i0 === 0)) st = -st; for (j = i0; j >= 0 && j < n; j += st) r.push(s[j]); for (j = r.length - 2; j >= 0; j--) r.push(r[j]); return r; }
    for (k = 0; k <= n; k++) { j = dir === 'acw' ? (i0 - k + n * 2) % n : (i0 + k) % n; r.push(s[j]); } return r; };
  api.start = function (from, now) { if (api.off || U.lv('m2') < 1) return 0; var ms = live(); if (ms.length < 2) return 0; var r = api.route(ms, from, api.dir(), U.lv('m2') < 3); if (!r) return 0; run = { r: r, t0: now || performance.now(), dur: 1500 }; return r.length; };
  // draw pulse at fraction p of the route; returns number of segments touched
  api.draw = function (c, pts, p) {
    var n = pts.length - 1, tot = 0, Ls = [], i; for (i = 0; i < n; i++) { var d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); Ls.push(d); tot += d; } if (tot < 1) return 0;
    var left = p * tot, hx = pts[0].x, hy = pts[0].y, t = 0; c.strokeStyle = 'rgba(' + U.col() + ',.9)'; c.lineWidth = 2.4; c.lineCap = 'round';
    for (i = 0; i < n && left > 0; i++) { var A = pts[i], B = pts[i + 1], f = Math.min(1, left / (Ls[i] || 1)); hx = A.x + (B.x - A.x) * f; hy = A.y + (B.y - A.y) * f; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(hx, hy); c.stroke(); left -= Ls[i]; t++; if (f >= 1) { c.beginPath(); c.arc(B.x, B.y, 9, 0, 6.2832); c.stroke(); } }
    c.fillStyle = 'rgba(255,245,235,.95)'; c.beginPath(); c.arc(hx, hy, 3.6, 0, 6.2832); c.fill(); return t;
  };
  U.add(function (dt, now) {
    if (!run) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    var p = (now - run.t0) / run.dur; ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; if (p >= 1.25) { run = null; return true; }
    // the route is rebuilt each frame from live positions so it follows the orbit
    var ms = live(), r = api.route(ms, ms.filter(function (m) { return m === run.r[0]; })[0], api.dir(), U.lv('m2') < 3); if (!r) { run = null; return true; }
    cx.globalAlpha = p > 1 ? Math.max(0, 1 - (p - 1) / .25) : 1; api.draw(cx, r, Math.min(1, p)); cx.globalAlpha = 1; return true;
  });
  // tap = down + up within 300 ms and 10 px, within 40 px of an orbiting moonlet
  var d0 = null;
  function down(e) { d0 = { x: e.clientX, y: e.clientY, t: performance.now() }; }
  function up(e, o) { if (!d0) return; var d = d0; d0 = null; if (performance.now() - d.t > 300 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return; if (api.off || U.lv('m2') < 1) return;
    var ox = o && o.x || 0, oy = o && o.y || 0, x = e.clientX + ox, y = e.clientY + oy, best = null, bd = 40; live().forEach(function (m) { var dd = Math.hypot(m.x - x, m.y - y); if (dd < bd) { bd = dd; best = m; } }); if (best) api.start(best); }
  try { U.wire(function (doc, ofs) { doc.addEventListener('pointerdown', function (e) { down(e); }, true); doc.addEventListener('pointerup', function (e) { up(e, ofs ? ofs() : null); }, true); }); } catch (e) {}
  // direction choice in the Link lines panel (node m2, level III)
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-ld');
    if (!nd || nd.getAttribute('data-i') !== 'm2' || !W.hubR312tree || (W.hubR312tree.lv('m2') | 0) < 1) { if (old) old.remove(); return; }
    var d = api.dir(); if (old && old.getAttribute('data-d') === d) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-ld'; el.setAttribute('data-d', d);
    el.innerHTML = '<b>Pulse direction</b><p>A tap on a moonlet sends a pulse round the cage.</p><div class="r404-pr"><button type="button" class="r404-pb' + (d === 'cw' ? ' on' : '') + '" data-ld="cw">Clockwise</button><button type="button" class="r404-pb' + (d === 'acw' ? ' on' : '') + '" data-ld="acw">Anticlockwise</button></div>';
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-ld]'); if (!b) return; e.stopPropagation(); api.setDir(b.getAttribute('data-ld')); decorate(); });
    tp.appendChild(el);
  }
  var tm = 0;
  setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404t2) { r.__r404t2 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 90); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
