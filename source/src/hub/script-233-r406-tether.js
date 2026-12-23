// ===== Round 406: Tether (tree a8). Hold a body and right click (touch: tap the moon with a second finger) = an elastic rope from the moon. Rope length = the distance when it was tied; it only pulls when stretched; snaps after 30 s; swipe across it to cut. Layers: 1 / 2 / 3 ropes (one per body); III: cutting fires the body with its stored speed. =====
(function () {
  var W = window, D = document; if (W.hubR406te || !W.hubR312u) return; var U = W.hubR312u, ropes = [], cv = null, on = false, sw = null;
  var api = W.hubR406te = { off: false, life: 30000, ropes: function () { return ropes; } };
  function level() { return api.off ? 0 : U.lv('a8'); }
  function bodies() { var a = U.ast(); return (a ? [a] : []).concat(U.mls()); }
  function home(b) { b.br = null; b.bn = null; b.mode = 'return'; b.x0 = b.x; b.y0 = b.y; b.retT = 0; b.retD = 1.1; b.vx = b.vy = 0; b.charge = 0; b.fire = 0; }
  api.tie = function (b) {
    var lv = level(), m = U.disc(); if (!lv || !b || !m) return false; if (ropes.some(function (r) { return r.b === b; })) return false; while (ropes.length >= lv) ropes.shift();
    ropes.push({ b: b, L: Math.max(m.R + 24, Math.hypot(b.x - m.x, b.y - m.y)), t: performance.now() }); if (b.mode === 'orbit') { b.mode = 'fly'; b.vx = b.cvx || 0; b.vy = b.cvy || 0; b.t = 0; b.idle = 0; }
    if (!on) { on = true; U.add(step); } return true;
  };
  api.cut = function (i) {
    var r = ropes[i]; if (!r) return false; ropes.splice(i, 1); var b = r.b, m = U.disc(); b.uAt = performance.now();
    if (level() >= 3 && b.mode === 'fly' && m) { var sp = Math.hypot(b.vx, b.vy), k = Math.max(1.5, 900 / (sp || 900)); if (sp < 1) { var dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1; b.vx = dx / d * 900; b.vy = dy / d * 900; } else { b.vx *= k; b.vy *= k; } b.t = 0; b.idle = 0; }
    return true;
  };
  // does the swipe segment p-q cross the rope from the moon to the body?
  api.crosses = function (px, py, qx, qy, ax, ay, bx, by) { function s(x1, y1, x2, y2, x, y) { return (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1); } return s(px, py, qx, qy, ax, ay) * s(px, py, qx, qy, bx, by) < 0 && s(ax, ay, bx, by, px, py) * s(ax, ay, bx, by, qx, qy) < 0; };
  api.pull = function (b, m, L, dt) {
    var dx = m.x - b.x, dy = m.y - b.y, d = Math.hypot(dx, dy) || 1; if (d <= L) return 0; var a = Math.min(2600, (d - L) * 16), nx = dx / d, ny = dy / d; b.vx += nx * a * dt; b.vy += ny * a * dt;
    var away = -(b.vx * nx + b.vy * ny); if (away > 0) { var damp = 1 - Math.exp(-dt * 2); b.vx += nx * away * damp; b.vy += ny * away * damp; } return a;
  };
  function step(dt, now) {
    var m = U.disc(); cv = cv || U.canvas('r406Rp', 8); var cx = cv.getContext('2d'); cx.clearRect(0, 0, innerWidth, innerHeight);
    ropes = ropes.filter(function (r) { var b = r.b; if (!level() || b.mode === 'return' || (b.mode === 'orbit' && now - r.t > 200) || !(b.vis === undefined || b.vis > 0.05 || b.mode !== 'orbit')) return false; if (now - r.t > api.life) { if (b.mode === 'fly') home(b); return false; } return true; });
    if (m) ropes.forEach(function (r) {
      var b = r.b; if (b.mode === 'fly') { api.pull(b, m, r.L, dt); b.t = Math.min(b.t, 1); b.idle = 0; b.uAt = now; }
      var d = Math.hypot(b.x - m.x, b.y - m.y), str = Math.min(1, Math.max(0, d - r.L) / 120), sag = Math.max(0, r.L - d) * 0.45, ux = (b.x - m.x) / (d || 1), uy = (b.y - m.y) / (d || 1), sx = m.x + ux * m.R, sy = m.y + uy * m.R;
      cx.save(); cx.lineCap = 'round'; cx.strokeStyle = 'rgba(' + U.col() + ',' + (0.55 + 0.4 * str) + ')'; cx.lineWidth = 2.6 - 1.2 * str; cx.shadowColor = 'rgba(' + U.col() + ',.9)'; cx.shadowBlur = 6 + 10 * str; if (now - r.t > api.life - 4000 && Math.floor(now / 160) % 2) cx.globalAlpha = 0.35; cx.beginPath(); cx.moveTo(sx, sy); cx.quadraticCurveTo((sx + b.x) / 2, (sy + b.y) / 2 + sag, b.x, b.y); cx.stroke(); cx.restore();
    });
    if (!ropes.length) { cx.clearRect(0, 0, innerWidth, innerHeight); on = false; return false; }
    return true;
  }
  function heldBody() { return bodies().filter(function (b) { return b.mode === 'held'; })[0]; }
  W.addEventListener('contextmenu', function (e) { var b = level() && heldBody(); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); api.tie(b); }, true);
  U.wire(function (doc, ofs) {
    if (doc.__r406te) return; doc.__r406te = 1;
    if (doc !== D) doc.addEventListener('contextmenu', function (e) { var b = level() && heldBody(); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); api.tie(b); }, true);
    doc.addEventListener('pointerdown', function (e) {
      var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1], m = level() && U.disc(); if (!m) return;
      var b = heldBody(); if (b && e.pointerType !== 'mouse' && Math.hypot(x - m.x, y - m.y) <= m.R + 12) { e.preventDefault(); e.stopPropagation(); api.tie(b); return; }
      if (ropes.length && !b && e.button === 0 && !U.inUi(e.target)) sw = { id: e.pointerId, x: x, y: y };
    }, true);
    doc.addEventListener('pointermove', function (e) {
      if (!sw || e.pointerId !== sw.id) return; var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1], m = U.disc(); if (!m) return;
      for (var i = ropes.length - 1; i >= 0; i--) { var b = ropes[i].b; if (api.crosses(sw.x, sw.y, x, y, m.x, m.y, b.x, b.y)) api.cut(i); } sw.x = x; sw.y = y;
    }, true);
    ['pointerup', 'pointercancel'].forEach(function (t) { doc.addEventListener(t, function (e) { if (sw && e.pointerId === sw.id) sw = null; }, true); });
  });
})();
