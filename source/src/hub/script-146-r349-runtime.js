// ===== Round 349 / 351: runtime looks. The equipped asteroid / moonlet / rocket / portal skin is drawn by the SAME painters as the showroom. Asteroid and moonlets: an overlay canvas, drawn from the asteroid's own tick (script-115 calls hubR349.frame / .feedAst / .feedMl right after it moved the elements), so the skin, trail, counter and effects always use the position of THIS frame (R351: before, the overlay read element rectangles in its own animation frame, one frame behind a fast body, and was sized with 100vw/100vh, which is not innerWidth/innerHeight on a phone with a moving toolbar). Rockets and portals: hooks in fDay/script-34, fDay/script-29 and hub/script-120. =====
(function () {
  var W = window, D = document, A = W.hubR349; if (!A || A.runtime) return;
  var cv = null, cx = null, raf = 0, cls = { ast: 0, mlt: 0 }, react = {}, rkC = null, rkAt = 0, gtC = null, gtAt = 0, dpr = 1, vw = 0, vh = 0, lastFrame = 0;
  var heat433=0, dbox = null, fullNext = true, ast = null, hist = [], rotA = 0, lag = { x: 0, y: 0 }, cw = 60, cwAt = 0, ml = new Map(), con = [], sparks = [];
  function eqSlot(s) { try { var id = W.hubR312 && W.hubR312.eqId(s); if (id && A.isNew(id)) return id; if ((s === 'mlt' || s === 'liv' || s === 'gate') && W.hubR352 && W.hubR352.defSlot && W.hubR352.defSlot(s)) return s === 'mlt' ? 'def_mlt' : s === 'gate' ? 'def_gate' : 'def_liv'; return null; } catch (e) { return null; } }
  A.rkSkin = function () { var g0 = W.hubR420 && W.hubR420.liv(); if (g0 && A.isNew(g0)) return g0; var n = performance.now(); if (n - rkAt > 300) { rkAt = n; rkC = eqSlot('liv'); } return rkC; };
  A.gateSkin = function () { var n = performance.now(); if (n - gtAt > 300) { gtAt = n; gtC = eqSlot('gate'); } return gtC; };
  // an impact: a clear start, a short peak and a smooth fade; a second hit inside the fade restarts the peak, it does not add up (R351 item 112)
  A.hit = function (kind, tier, launch, px, py) {
    var n = performance.now(), s = launch ? 0.55 : tier >= 2 ? 1 : tier === 1 ? 0.8 : 0.5, cur = rx(kind, n);
    try { if (W.hubR354 && W.hubR354.contact) W.hubR354.contact(kind, tier, launch, px, py); } catch (e54) {} react[kind + 'T'] = n; react[kind + 'S'] = Math.min(1, Math.max(s, cur * 0.6)); if (px != null) { react[kind + 'X'] = px; react[kind + 'Y'] = py; react[kind + 'P'] = 1; } else react[kind + 'P'] = 0;
    if (kind === 'ast' && px!=null && !launch && !lean()) {   // sparks stay on under Reduce Motion (owner rule for the asteroid)
      var limit=W.hubMotion?.quality()?20:48;
      for (var i = 0; i < (limit===20?3:7); i++) sparks.push({ t0: n, a: (i / 7) * 6.283 + Math.random() * 0.8, v: 40 + Math.random() * 80 * s, x: px, y: py }); if (sparks.length > limit) sparks.splice(0, sparks.length - limit); }
  };
  function lean() { return !!W.__r348lean; }   // a slow phone gets fewer details, never a missing trail or impact
  function tierNow() { try { return W.hubR269a && W.hubR269a.tier ? W.hubR269a.tier() | 0 : 0; } catch (e) { return 0; } }
  A.tierNow = tierNow;
  function rx(kind, now) { var t0 = react[kind + 'T']; if (!t0) return 0; var u = (now - t0) / 1500; if (u >= 1) return 0; var up = Math.min(1, (now - t0) / 70); return (react[kind + 'S'] || 0.5) * up * (1 - u) * (1 - u * 0.3) * (0.82 + 0.18 * Math.sin(u * 9)); }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r349Fx'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(true); W.addEventListener('resize', function () { sz(); }); try { if (W.visualViewport) W.visualViewport.addEventListener('resize', function () { sz(); }); } catch (e) {} }
  // sized in CSS pixels from innerWidth / innerHeight (the same box the asteroid layer is placed in), re-read when the toolbar moves
  function sz(f) { if (!cv) return; var w = W.innerWidth, h = W.innerHeight, d = Math.min(lean() ? 1 : 2, W.devicePixelRatio || 1); if (!f && w === vw && h === vh && d === dpr) return; vw = w; vh = h; dpr = d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  // R379: older looks (iron, aurora, ice ... ~64 of them) are painted through the R352 materials and are not in A.by: look them up in the shop registry too (before, the lookup threw, the old rock was already hidden and the asteroid was invisible)
  function itm(id) { return A.by[id] || (W.hubR312 && W.hubR312.byId && W.hubR312.byId[id]) || null; }
  function setCls(k, on) { if (cls[k] === on) return; cls[k] = on; D.documentElement.classList.toggle('r349-' + k, !!on); }
  // fed by script-115 right after it moved the asteroid / a moonlet
  A.trim = function (ms) { var n = performance.now(); while (hist.length && n - hist[0].t > ms) hist.shift(); };   /* R402: later scripts shorten the trail (return to orbit, held) */
  A.feedAst = function (o) { ast = o; ast.at = performance.now(); };
  A.feedMl = function (el, x, y, sc, op, i) { ml.set(el, { x: x, y: y, sc: sc, op: op, i: i, at: performance.now() }); };
  function trailFor(x, y, R, c, now, id, k0) {
    var ST = A.L && A.L.trail && A.L.trail[id]; k0 = k0 == null ? 1 : k0;
    var h = hist, n = h.length; if (n < 3) return; var t1 = h[n - 1];
    for (var i = n - 2, k = 0; i >= 1 && k < 26; i--, k++) {   // newest first: starts at the rock edge, smaller and dimmer further behind
      var p = h[i], u = (now - p.t) / 420; if (u >= 1) break; var d = Math.hypot(p.x - x, p.y - y); if (d < R * 0.8) continue;
      var r = R * 0.62 * (1 - u) * (1 - u * 0.4), g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(1, r)); g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.5 * (1 - u)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, Math.max(1, r), 0, 6.2832); cx.fill();
      if (ST && ST.fn) { try { ST.fn(cx, p, k, u, R, x, y, now); } catch (e) {} }   /* R382: item draws its own trail bits */
      if (ST && ST.col && k % 2 === 0 && !ST.ember && !ST.dark) { var sd2 = Math.sin((p.t % 991) * 9.1 + k * 41.7) * 43758.5453, r2 = sd2 - Math.floor(sd2), ox2 = (r2 - 0.5) * R * 0.9 * (0.3 + u), oy2 = (((r2 * 7) % 1) - 0.5) * R * 0.9 * (0.3 + u), bs = Math.max(0.7, R * 0.08 * (1 - u)), cc = ST.col;   // R352: material trail bits stay joined to the path
        cx.fillStyle = 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',' + (0.8 * (1 - u)).toFixed(3) + ')'; cx.strokeStyle = cx.fillStyle;
        if (ST.sh === 'sq') { cx.fillRect(p.x + ox2, p.y + oy2, bs * 1.6, bs * 1.6); } else if (ST.sh === 'line') { cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(p.x + ox2, p.y + oy2); cx.lineTo(p.x + ox2 - bs * 2.4 * (x - p.x > 0 ? -1 : 1) * 0.5, p.y + oy2 - bs * 1.2); cx.stroke(); } else { cx.beginPath(); cx.arc(p.x + ox2, p.y + oy2, bs, 0, 6.2832); cx.fill(); } }
      if (ST && k % 2 === 0) { var sd = Math.sin((p.t % 997) * 12.9898 + k * 78.233) * 43758.5453, rr = sd - Math.floor(sd), ox = (rr - 0.5) * R * 0.9 * (0.3 + u), oy = (((rr * 7) % 1) - 0.5) * R * 0.9 * (0.3 + u);   // R351: item trail bits (embers / dark fragments) stay joined to the path
        if (ST.ember) { cx.fillStyle = 'rgba(255,' + Math.round(200 - 90 * u) + ',90,' + (0.85 * (1 - u)).toFixed(3) + ')'; cx.beginPath(); cx.arc(p.x + ox, p.y + oy, Math.max(0.7, R * 0.07 * (1 - u)), 0, 6.2832); cx.fill(); }
        if (ST.dark) { cx.fillStyle = 'rgba(6,10,26,' + (0.9 * (1 - u)).toFixed(3) + ')'; cx.strokeStyle = 'rgba(90,150,255,' + (0.7 * (1 - u)).toFixed(3) + ')'; cx.lineWidth = 0.6; cx.fillRect(p.x + ox, p.y + oy, Math.max(1, R * 0.12 * (1 - u)), Math.max(1, R * 0.12 * (1 - u))); cx.strokeRect(p.x + ox, p.y + oy, Math.max(1, R * 0.12 * (1 - u)), Math.max(1, R * 0.12 * (1 - u))); } }
    }
  }
  A.frame = function (now) {
    now = now || performance.now(); var ia = eqSlot('ast'), im = eqSlot('mlt'); setCls('ast', ia ? 1 : 0); setCls('mlt', im ? 1 : 0);
    if (!ia && !im) { sparks.length=0;ml.clear(); if (cx && cv) cx.clearRect(0, 0, vw, vh); hist.length = 0; return; }
    if (W.hubMotion) W.hubMotion.sample(now);
    /* Post-draw effects can extend beyond the moonlet bounds and must also be cleared. */ ensure(); sz(); if (!ia && dbox && !fullNext && !A.post) cx.clearRect(dbox[0], dbox[1], dbox[2] - dbox[0], dbox[3] - dbox[1]); else cx.clearRect(0, 0, vw, vh); fullNext = !!ia; dbox = null; lastFrame = now; var t = now / 1000;
    try {
      if (!im) ml.clear();
      if (ia && ast && now - ast.at < 150 && ast.op > 0.02 && !ast.gone) {
        var c0 = itm(ia).c, R = (cwAt && now - cwAt < 2000 ? cw : (cw = (D.querySelector('#r269Ast canvas') || { offsetWidth: 60 }).offsetWidth || 60, cwAt = now, cw)) * ast.S * 0.3667, X = ast.x, Y = ast.y, last = hist[hist.length - 1];
        if(last && (last.id!==ia||Math.hypot(X-last.x,Y-last.y)>150||now-last.t>200)){
          hist.length=0; lag.x=lag.y=0; last=null;
        }
        if (last) { var dd = Math.hypot(X - last.x, Y - last.y); if (dd > 0.3) { if (W.hubGL) W.hubGL.roll('ast', X - last.x, Y - last.y, R); rotA += (dd / Math.max(8, R)) * (X >= last.x ? 0.55 : -0.55); } }   // a jump (teleport, respawn, off-screen return) breaks the trail; spin follows the travelled distance
        if (!last || Math.hypot(X - last.x, Y - last.y) > 0.3) hist.push({ x: X, y: Y, t: now,id:ia }); while (hist.length && now - hist[0].t > 450) hist.shift();
        var sp = hist.length > 2 ? Math.hypot(X - hist[0].x, Y - hist[0].y) / Math.max(0.05, (now - hist[0].t) / 1000) : 0, k0 = Math.min(1, sp / 500);
        lag.x += ((hist.length > 2 ? (X - hist[0].x) / Math.max(0.05, (now - hist[0].t) / 1000) : 0) * 0.025 - lag.x) * 0.18; lag.y += ((hist.length > 2 ? (Y - hist[0].y) / Math.max(0.05, (now - hist[0].t) / 1000) : 0) * 0.025 - lag.y) * 0.18;
        cx.save(); cx.globalAlpha = ast.op; if (sp > 140 && !lean() && ia !== 'my_heart' && ia !== 'my_chrono') trailFor(X, Y, R, c0, now, ia, k0);
        var r1 = rx('ast', now); if (W.hubGLfx) r1 = W.hubGLfx.react('ast', r1, now); var pr = react['astP'] ? Math.min(1, r1 * 1.1) : 0, sq = 0;   // brief jolt: squash along the contact direction, settle smoothly
        var vd = W.hubR446v && ia === W.hubR446v.ID ? W.hubR446v : null; if (vd) vd.lens(cx, X, Y, R, 1);   /* R446: the hole bends the edge of the moon */
        cx.save(); if (react.astX != null && r1 > 0.05 && react.astP) { var an = Math.atan2(Y - react.astY, X - react.astX); sq = W.hubGL && W.hubGL.looks[ia] && W.hubGL.on() ? 0.22 * Math.exp(-(now - react.astT) / 170) * Math.cos((now - react.astT) / 48) : 0.16 * r1; cx.translate(X, Y); cx.rotate(an); cx.scale(1 - sq, 1 + sq * 0.6); cx.rotate(-an); cx.translate(-X, -Y); }
        heat433=ia==='my_heart'?heat433+(k0-heat433)*(k0>heat433?.18:.04):0;
        if(ia==='my_chrono'&&W.hubR426)W.hubR426.orientation=rotA;
        var disc433=ia==='cg_m1'?W.hubR269a?.disc?.():null;
        var heading433=last?Math.atan2(Y-last.y,X-last.x)-Math.PI/2:rotA;
        var g437 = W.hubGL && W.hubGL.looks[ia] ? W.hubGLfx.ast(ia, X, Y, ast, ml, hist, now) : null;
        A.paint(cx, itm(ia), X, Y, R, t, { ...g437, heat:heat433,moonAngle:disc433?Math.atan2(disc433.y-Y,disc433.x-X):0,T: tierNow(), fv: k0, react: r1, hs: react.astS || 0, age: (now - (react.astT || now)) / 1000, ca: react.astX != null ? Math.atan2(react.astY - Y, react.astX - X) : null, c: c0, rot: ia==='my_heart'&&sp>50?heading433:rotA, lx: Math.max(-R * 0.4, Math.min(R * 0.4, lag.x)), ly: Math.max(-R * 0.4, Math.min(R * 0.4, lag.y)) }); cx.restore();
        if (react.astP && react.astX != null && r1 > 0.02) { var g = cx.createRadialGradient(react.astX, react.astY, 0, react.astX, react.astY, R * 1.3); g.addColorStop(0, 'rgba(255,255,255,' + (0.55 * r1).toFixed(3) + ')'); g.addColorStop(0.4, 'rgba(' + c0[0] + ',' + c0[1] + ',' + c0[2] + ',' + (0.35 * r1).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c0[0] + ',' + c0[1] + ',' + c0[2] + ',0)'); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.beginPath(); cx.arc(react.astX, react.astY, R * 1.3, 0, 6.2832); cx.fill(); cx.globalCompositeOperation = 'source-over'; }   // flash at the REAL contact point, even when the moon is partly off screen
        for (var si = sparks.length - 1; si >= 0; si--) { var s = sparks[si], u = (now - s.t0) / 600; if (u >= 1) { sparks.splice(si, 1); continue; } var scl = (A.L && A.L.trail && A.L.trail[ia] && A.L.trail[ia].spark) || c0; cx.fillStyle = 'rgba(' + scl[0] + ',' + scl[1] + ',' + scl[2] + ',' + (0.8 * (1 - u)).toFixed(3) + ')'; var sf = vd ? vd.fall(s, u, X, Y) : [s.x + Math.cos(s.a) * s.v * u, s.y + Math.sin(s.a) * s.v * u + 20 * u * u]; cx.beginPath(); cx.arc(sf[0], sf[1], Math.max(0.6, R * 0.08 * (1 - u)), 0, 6.2832); cx.fill(); }
        if (ast.txt) { var ty = Y + R * (W.hubR442 && W.hubR442.num ? W.hubR442.num(ia) : 0); cx.font = '700 ' + Math.max(8, R * 0.42) + 'px ui-monospace,Menlo,monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = Math.max(2, R * 0.12); cx.strokeStyle = 'rgba(0,0,0,.75)'; cx.lineJoin = 'round';
          if (W.hubTierOwn && W.hubTierOwn[ia]) { var hw = R * (0.34 + 0.13 * String(ast.txt).length), hg = cx.createRadialGradient(0, 0, 0, 0, 0, hw); hg.addColorStop(0, 'rgba(0,0,0,.62)'); hg.addColorStop(0.5, 'rgba(0,0,0,.42)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); cx.save(); cx.translate(X, ty); cx.scale(1, 0.72); cx.fillStyle = hg; cx.beginPath(); cx.arc(0, 0, hw, 0, 6.2832); cx.fill(); cx.restore(); }   // R446: a soft dark halo, so the number reads on bright art
          var nv = vd ? vd.num(ast.txt, now) : null, tx = nv ? nv.txt : ast.txt; cx.save(); cx.translate(X, ty); if (nv) { cx.scale(nv.sx, nv.sy); cx.globalAlpha *= nv.a; } cx.strokeText(tx, 0, 0); cx.fillStyle = '#fff'; cx.fillText(tx, 0, 0); cx.restore(); }   // the counter: always centred, dark outline for contrast
        cx.restore();
      } else if (hist.length) hist.length = 0;
      if (im) { ml.forEach(function (m, el) { if (now - m.at > 150 || !el.isConnected) { ml.delete(el); return; } if (el.classList.contains('more') || m.op < 0.02) return; var r = 7.5 * m.sc, rr = rx('mlt', now); var pd = Math.max(3, r) * 3 + 14; dbox = dbox ? [Math.min(dbox[0], m.x - pd), Math.min(dbox[1], m.y - pd), Math.max(dbox[2], m.x + pd), Math.max(dbox[3], m.y + pd)] : [m.x - pd, m.y - pd, m.x + pd, m.y + pd]; cx.save(); cx.globalAlpha = m.op; A.paint(cx, itm(im), m.x, m.y, Math.max(3, r), t + m.i * 1.7, { T: tierNow(), react: rr, rot: W.hubMotion?.painters[im] ? .09*Math.sin(m.i+t) : m.i, align: rr * 1.2 + m.i * 0.3, c: itm(im).c, ...(W.hubGL && W.hubGL.looks[im] ? W.hubGLfx.mlt(im, m, ia && ast && now - ast.at < 150 ? ast : null, ia, react, now) : null) }); cx.restore(); }); }
      try { if (A.post && cx) A.post(cx, ast, ml, now, now - (ast ? ast.at : 0) < 150 ? (cw || 60) * ast.S * 0.3667 : 0); } catch (ep) {}   /* R399: extra layers drawn by later scripts (asteroid / moonlet meeting glow) */
    } catch (e) {}
  };
  // fallback when the asteroid loop is not running (other section, hidden): clear the canvas, nothing else
  function kick() { if (!cv && !(eqSlot('ast') || eqSlot('mlt'))) return; var now = performance.now(); if (now - lastFrame > 400) A.frame(now); }
  setInterval(kick, 1000); setTimeout(kick, 1500);
  A.runtime = { kick: function () { A.frame(); }, running: function () { return performance.now() - lastFrame < 1500 && !!cv; }, react: function (k) { A.hit(k, 2); }, cls: function () { return { ast: cls.ast, mlt: cls.mlt }; }, last: function () { return ast ? { x: ast.x, y: ast.y, S: ast.S } : null; } };
})();
