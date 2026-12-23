// ===== Round 404r: Deflector III prediction (119, 169, 219). While the free asteroid flies, a dashed line shows where it will meet a moonlet (at today's moonlet positions) and the first segment after the bounce, up to 3 bounces (219). Same numbers as the engine (contact radius 46, exit speed x1.25 from Deflector II). Read-only. Own canvas #r404Dp. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404dp || !U) return; var cv = null, cx = null, was = 0, api = W.hubR404dp = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Dp', 7); cx = cv.getContext('2d'); } }
  function lean() { return !!(W.__r348lean || document.documentElement.classList.contains('r348lean')); }
  // returns [{x0,y0,x1,y1,hit}] segments; ray from (x,y) with velocity (vx,vy); R = contact radius
  api.predict = function (x, y, vx, vy, ms, maxB, R) {
    var out = [], left = 900, last = null; R = R || 46; if (Math.hypot(vx, vy) < 60) return out;
    for (var b = 0; b <= maxB && left > 20; b++) {
      var L = Math.hypot(vx, vy), ux = vx / L, uy = vy / L, best = null, bt = left;
      ms.forEach(function (m) { if (m === last) return; var fx = m.x - x, fy = m.y - y, t = fx * ux + fy * uy; if (t <= 0) return; var d2 = fx * fx + fy * fy - t * t; if (d2 > R * R) return; var th = t - Math.sqrt(R * R - d2); if (th > 0 && th < bt) { bt = th; best = m; } });
      if (!best) { out.push({ x0: x, y0: y, x1: x + ux * Math.min(left, 260), y1: y + uy * Math.min(left, 260), hit: false }); break; }
      var px = x + ux * bt, py = y + uy * bt; out.push({ x0: x, y0: y, x1: px, y1: py, hit: true }); left -= bt;
      var nx = (px - best.x) / R, ny = (py - best.y) / R, dot = vx * nx + vy * ny, k = 1.25; vx = (vx - 2 * dot * nx) * k; vy = (vy - 2 * dot * ny) * k; x = px; y = py; last = best;
    }
    return out;
  };
  api.draw = function (c, segs) {
    var col = U.col(), n = 0; c.lineWidth = 1.6; c.setLineDash([7, 6]);
    segs.forEach(function (s, i) { c.strokeStyle = 'rgba(' + col + ',' + (i ? .6 : .85) + ')'; c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(s.x1, s.y1); c.stroke(); n++; if (s.hit) { c.setLineDash([]); c.beginPath(); c.arc(s.x1, s.y1, 5, 0, 6.2832); c.stroke(); c.setLineDash([7, 6]); n++; } });
    c.setLineDash([]); return n;
  };
  U.add(function () {
    var l = api.off ? 0 : U.lv('m6'), a = l ? U.ast() : null;
    if (l < 1 || !a || a.mode !== 'fly') { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    var ms = U.mls().filter(function (m) { return m && m.mode === 'orbit' && m.vis > .5 && isFinite(m.x) && isFinite(m.y); }), segs = api.predict(a.x, a.y, a.vx, a.vy, ms, l >= 3 ? 3 : 1);
    if (!segs.length || !segs[0].hit) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; api.draw(cx, lean() ? segs.slice(0, 2) : segs); return true;
  });
})();
