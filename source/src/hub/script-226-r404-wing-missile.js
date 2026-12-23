// ===== Round 404y: wingmen / missile visuals (66, 67, 111, 161, 162, 211). Read-only overlay (canvas #r404Wm) over hubR312rk.bodies(): each wingman gets an engine flame behind it and a thin hull ring; each missile gets a visible launch pad ring where it appears; at Wingmen III the formation start dots + dashed paths show for 0.8 s after launch, at Missiles III the dashed path of every missile to its target shows for 0.9 s. No engine edit. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404wm || !U) return; var cv = null, cx = null, was = 0, seen = new WeakMap(), api = W.hubR404wm = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Wm', 7); cx = cv.getContext('2d'); } }
  function pos(p) { if (p.k === 'w') { var t = p.tr; if (!t || t.length < 2) return null; var n = t.length, x = t[n - 2], y = t[n - 1], a = n >= 4 ? Math.atan2(y - t[n - 3], x - t[n - 4]) : 0; return { x: x, y: y, a: a }; } return { x: p.x, y: p.y, a: Math.atan2(p.vy || 0, p.vx || 0) }; }
  api.flame = function (c, x, y, a, col, now) { var L = 9 + 4 * Math.sin(now / 55 + x), bx = x - Math.cos(a) * 5, by = y - Math.sin(a) * 5; var g = c.createLinearGradient(bx, by, bx - Math.cos(a) * L, by - Math.sin(a) * L); g.addColorStop(0, 'rgba(255,240,215,.9)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.strokeStyle = g; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - Math.cos(a) * L, by - Math.sin(a) * L); c.stroke(); return L; };
  api.pad = function (c, x, y, age, col) { var u = Math.min(1, age / 600); if (u >= 1) return false; c.strokeStyle = 'rgba(' + col + ',' + (.8 * (1 - u)) + ')'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 6 + 14 * u, 0, 6.2832); c.stroke(); return true; };
  api.pathPrev = function (c, x0, y0, x1, y1, age, win, col) { if (age > win) return false; c.save(); c.globalAlpha = 1 - age / win; c.strokeStyle = 'rgba(' + col + ',.7)'; c.setLineDash([5, 6]); c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(' + col + ',.9)'; c.beginPath(); c.arc(x0, y0, 3, 0, 6.2832); c.fill(); c.restore(); return true; };
  U.add(function () {
    var R = W.hubR312rk, A = (!api.off && R) ? R.bodies() : []; if (!A.length) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; var col = U.col(), now = performance.now(), l4 = 0, l5 = 0; try { l4 = W.hubR312tree.lv('r4'); l5 = W.hubR312tree.lv('r5'); } catch (e) {}
    A.forEach(function (p) { var s = seen.get(p); if (!s) { var q0 = pos(p); if (!q0) return; s = { at: now, x: q0.x, y: q0.y }; seen.set(p, s); } var age = now - s.at, q = pos(p); if (!q) return;
      if (p.k === 'w') { if (p.t < 0) return; api.flame(cx, q.x, q.y, q.a, col, now); cx.strokeStyle = 'rgba(' + col + ',.55)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(q.x, q.y, 9, 0, 6.2832); cx.stroke(); if (l4 >= 3) { api.pathPrev(cx, s.x, s.y, p.tx, p.ty, age, 800, col); } }
      else { if (p.w > 0) return; api.pad(cx, s.x, s.y, age, col); if (l5 >= 3) api.pathPrev(cx, s.x, s.y, p.tx, p.ty, age, 900, col); } });
    return true;
  });
})();
