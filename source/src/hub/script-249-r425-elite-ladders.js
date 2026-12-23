// ===== Round 425: Elite (E1-E4) and Legend (L1-L3) day ladders from V298 pick 57. Day-long looks on the moon, asteroid and moonlets; counts come from __r300.dayInfo. =====
(function () {
  var W = window, D = document; if (W.hubR425 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR425 = { off: false, el: 0, lg: 0 }, cv = null, on = false, haloAt = 0;
  api.read = function () {
    try { var w = D.getElementById('fDay').contentWindow, d = new Date(), k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), i = w.__r300.dayInfo(k); api.el = i.el | 0; api.lg = i.lg | 0; } catch (e) { api.el = 0; api.lg = 0; }
    return api;
  };
  function ring(x, cx, cy, rx, ry, rot, col, w, a) { x.strokeStyle = 'rgba(' + col + ',' + a + ')'; x.lineWidth = w; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 6.2832); x.stroke(); }
  function dot(x, px, py, r, col, a) { x.fillStyle = 'rgba(' + col + ',' + a + ')'; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill(); }
  api.step = function (dt, now) {
    cv = cv || U.canvas('r425Fx', 7); var x = cv.getContext('2d'), c = U.col(), e = api.el, l = api.lg, gold = '255,205,90'; x.clearRect(0, 0, innerWidth, innerHeight);
    if (api.off || !(e || l)) { on = false; return false; }
    var m = U.disc() || U.moon(), a = U.ast(), ms = U.mls().filter(function (b) { return (b.x || b.y) && (b.vis === undefined || b.vis > 0.5); }), t = now / 1000, lean = W.__r348lean, i;
    if (m) {
      if (e >= 2) { x.lineCap = 'round'; for (i = 0; i < 3; i++) { x.strokeStyle = 'rgba(' + (i === 1 ? c : '120,255,200') + ',.22)'; x.lineWidth = 7 - i * 2; x.beginPath(); for (var s = 0; s <= 24; s++) { var u = s / 24, px = m.x - m.R + u * m.R * 2, py = m.y + Math.sin(u * 6 + (lean ? 0 : t) + i) * m.R * 0.12 + (i - 1) * m.R * 0.16; if (s) x.lineTo(px, py); else x.moveTo(px, py); } x.stroke(); } }
      if (e >= 3) { if (now - haloAt > 60000) haloAt = now; var h = (now - haloAt) / 1600; if (h < 1) ring(x, m.x, m.y, m.R * (1 + h * 0.8), m.R * (1 + h * 0.8), 0, c, 4 * (1 - h) + 1, 1 - h); }
      if (l >= 1) ring(x, m.x, m.y, m.R + 7, m.R + 7, 0, gold, 2, 0.55);
      if (l >= 2) for (i = 0; i < 5; i++) { var va = i * 1.26 + 0.4; x.strokeStyle = 'rgba(' + gold + ',.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(m.x + Math.cos(va) * m.R * 0.15, m.y + Math.sin(va) * m.R * 0.15); x.quadraticCurveTo(m.x + Math.cos(va + 0.5) * m.R * 0.6, m.y + Math.sin(va + 0.5) * m.R * 0.6, m.x + Math.cos(va) * m.R * 0.92, m.y + Math.sin(va) * m.R * 0.92); x.stroke(); }
      if (l >= 3) { ring(x, m.x, m.y, m.R * 1.5, m.R * 0.42, -0.3, gold, 3, 0.8); ring(x, m.x, m.y, m.R * 1.72, m.R * 0.5, -0.3, gold, 1.2, 0.5); var g = x.createRadialGradient(m.x, m.y, m.R, m.x, m.y, m.R * 2.6); g.addColorStop(0, 'rgba(' + gold + ',.10)'); g.addColorStop(1, 'rgba(' + gold + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(m.x, m.y, m.R * 2.6, 0, 6.2832); x.fill(); }
    }
    var em = ms.slice(l ? 1 : 0, (l ? 1 : 0) + Math.min(e, ms.length));
    em.forEach(function (b, k) { var R = (b.rr || 8) + 6; if (e >= 1) ring(x, b.x, b.y, R, R * 0.4, -0.4, c, 1.6, 0.85); if (e >= 3) for (var j = 0; j < 3; j++) { var q = t * 1.6 + j * 2.094 + k; dot(x, b.x + Math.cos(q) * (R + 3), b.y + Math.sin(q) * (R + 3), 1.8, c, 0.95); } });
    if (e >= 4 && em.length > 1) { x.strokeStyle = 'rgba(' + c + ',.3)'; x.lineWidth = 1; x.beginPath(); em.forEach(function (b, k) { if (k) x.lineTo(b.x, b.y); else x.moveTo(b.x, b.y); }); x.stroke(); }
    var lm = l && ms[0];
    if (lm) { var r0 = lm.rr || 8, ty = lm.y - r0 - 9; x.fillStyle = 'rgba(' + gold + ',.95)'; x.beginPath(); x.moveTo(lm.x - 8, ty + 6); x.lineTo(lm.x - 8, ty - 2); x.lineTo(lm.x - 4, ty + 2); x.lineTo(lm.x, ty - 5); x.lineTo(lm.x + 4, ty + 2); x.lineTo(lm.x + 8, ty - 2); x.lineTo(lm.x + 8, ty + 6); x.closePath(); x.fill(); ring(x, lm.x, lm.y, r0 + 4, r0 + 4, 0, gold, 1.5, 0.8); }
    if (a && (a.x || a.y)) {
      var rr = a.rr || 22;
      if (e >= 1) for (i = 0; i < 8; i++) { var qa = t * 0.9 + i * 0.785; dot(x, a.x + Math.cos(qa) * (rr + 9), a.y + Math.sin(qa) * (rr + 9) * 0.45, 1.5 + (i % 3) * 0.5, c, 0.9); }
      if (e >= 2) dot(x, a.x, a.y, rr * 0.28, '255,150,60', 0.75);
      if (e >= 3) dot(x, a.x, a.y, rr * 0.13, '255,255,255', 0.9);
      if (e >= 4) dot(x, a.x + Math.cos(t * 1.7) * (rr + 18), a.y + Math.sin(t * 1.7) * (rr + 18), 4, '170,150,140', 1);
      if (l >= 1) for (i = 0; i < 5; i++) { var sh = t * (l >= 2 ? 2.4 : 1.1) + i * 1.257, sx = a.x + Math.cos(sh) * (rr + 5), sy = a.y + Math.sin(sh) * (rr + 5); x.fillStyle = 'rgba(200,235,255,.85)'; x.beginPath(); x.moveTo(sx, sy - 5); x.lineTo(sx + 2.5, sy); x.lineTo(sx, sy + 5); x.lineTo(sx - 2.5, sy); x.closePath(); x.fill(); }
      if (l >= 2 && lm) { x.strokeStyle = 'rgba(' + gold + ',' + (0.25 + 0.25 * Math.sin(t * 7)).toFixed(2) + ')'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo((a.x + lm.x) / 2, Math.min(a.y, lm.y) - 40, lm.x, lm.y); x.stroke(); }
      if (l >= 3) { var gg = x.createRadialGradient(a.x, a.y, 2, a.x, a.y, rr * 1.4); gg.addColorStop(0, 'rgba(255,250,225,.85)'); gg.addColorStop(1, 'rgba(' + gold + ',0)'); x.fillStyle = gg; x.beginPath(); x.arc(a.x, a.y, rr * 1.4, 0, 6.2832); x.fill(); }
    }
    return true;
  };
  function run() { if (!on) { on = true; U.add(api.step); } }
  api.refresh = function () { api.read(); var sh = D.querySelector('#bar .tab.active'); if (!sh || sh.getAttribute('data-t') !== 'day') { api.el = 0; api.lg = 0; } if (api.el || api.lg) run(); };
  setInterval(function () { try { if (!D.hidden) api.refresh(); } catch (e) {} }, 2000);
})();
