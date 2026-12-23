// ===== Round 422: rare rules R2 (Epic rocket ribbon, 10 s), R3 (Epic theme sparks), R5 (Legendary rocket afterburn, 20 s), R6 (Legendary moonlet binary), R11 (Phoenix re-forms where the flight ends). Looks only. =====
(function () {
  var W = window, D = document; if (W.hubR422 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR422 = { off: false }, paths = [], embers = [], sparks = [], cv = null, on = false;
  api.rar = function (slot) { try { var H = W.hubR312, i = H.byId[H.shop().eq[slot]]; return api.off || !i ? '' : i.r; } catch (e) { return ''; } };
  function liv() { try { var h = W.hubR420 && W.hubR420.liv(); return h || W.hubR312.shop().eq.liv || ''; } catch (e) { return ''; } }
  // called by the orbit engine for every drawn rocket frame
  api.pos = function (x, y, canvas, who) {
    var r = api.rar('liv'), ph = /phoenix/.test(liv()); if (api.off || (r !== 'e' && r !== 'l' && !ph) || !canvas) return false;
    var t = canvas.getContext('2d').getTransform(), rc = canvas.getBoundingClientRect(), k = rc.width / (canvas.width || 1), px = (t.a * x + t.c * y + t.e) * k + rc.left, py = (t.b * x + t.d * y + t.f) * k + rc.top;
    if (canvas.ownerDocument !== D) { var f = D.getElementById('fDay').getBoundingClientRect(); px += f.left; py += f.top; }
    api.add(px, py, who, r, ph, performance.now()); return true;
  };
  api.add = function (px, py, who, r, ph, now) {
    var p = paths.filter(function (q) { return q.who === who && !q.done; })[0]; if (!p) { p = { who: who, r: r, ph: ph, pts: [], last: now }; paths.push(p); if (paths.length > 6) paths.shift(); }
    var q = p.pts[p.pts.length - 1]; p.last = now; if (!q || Math.hypot(px - q.x, py - q.y) > 6) { p.pts.push({ x: px, y: py }); if (p.pts.length > 260) p.pts.shift(); } run();
  };
  api.paths = function () { return paths; };
  api.step = function (dt, now) {
    cv = cv || U.canvas('r422Fx', 8); var x = cv.getContext('2d'), c = U.col(); x.clearRect(0, 0, innerWidth, innerHeight);
    paths = paths.filter(function (p) {
      if (!p.done && now - p.last > 250) { p.done = now; var e = p.pts[p.pts.length - 1]; if (p.ph && e) for (var i = 0; i < 46; i++) { var a = i * 2.39996, d = 12 + (i % 9) * 7; embers.push({ x: e.x, y: e.y, ox: Math.cos(a) * d, oy: Math.sin(a) * d - 10, t: now }); } }
      if (!p.done) return true; var life = p.r === 'e' ? 10000 : p.r === 'l' ? 20000 : 0, u = life ? (now - p.done) / life : 1; if (u >= 1) return false;
      if (p.r === 'e') { x.strokeStyle = 'rgba(' + c + ',' + (0.75 * (1 - u)).toFixed(2) + ')'; x.lineWidth = 2.5; x.beginPath(); p.pts.forEach(function (q, i) { var w = Math.sin(i * 0.6 + now / 300) * 6; if (i) x.lineTo(q.x + w, q.y - w); else x.moveTo(q.x + w, q.y - w); }); x.stroke(); }
      else p.pts.forEach(function (q, i) { if (i % 3 || i / p.pts.length < u) return; x.fillStyle = 'rgba(255,225,160,' + (0.9 * (1 - u * 0.6)).toFixed(2) + ')'; x.beginPath(); x.arc(q.x, q.y, 1.6 + Math.sin(i + now / 250) * 0.8, 0, 6.2832); x.fill(); });
      return true;
    });
    embers = embers.filter(function (m) { var u = (now - m.t) / 1600; if (u >= 1) return false; var k = u < 0.5 ? u * 2 : (1 - u) * 2; x.fillStyle = 'rgba(255,' + Math.round(110 + 120 * u) + ',50,' + (1 - u * 0.5).toFixed(2) + ')'; x.beginPath(); x.arc(m.x + m.ox * k, m.y + m.oy * k, 2.6, 0, 6.2832); x.fill(); if (u > 0.9) { x.fillStyle = 'rgba(255,240,200,' + ((1 - u) * 8).toFixed(2) + ')'; x.beginPath(); x.arc(m.x, m.y, 9, 0, 6.2832); x.fill(); } return true; });
    var binary = api.rar('mlt') === 'l' ? U.mls().filter(function (b) { return b.vis === undefined || b.vis > 0.5; }) : [];
    binary.forEach(function (b, i) { if (!b.x && !b.y) return; var a = now / 1100 + i * 2, R = (b.rr || 8) + 7; x.fillStyle = 'rgba(' + c + ',.95)'; x.shadowColor = 'rgb(' + c + ')'; x.shadowBlur = 8; x.beginPath(); x.arc(b.x + Math.cos(a) * R, b.y + Math.sin(a) * R, Math.max(2, (b.rr || 8) * 0.35), 0, 6.2832); x.fill(); x.shadowBlur = 0; });
    sparks = api.rar('thm') === 'e' && !W.__r348lean ? sparks : [];
    if (api.rar('thm') === 'e' && !W.__r348lean) { while (sparks.length < 14) { var i = sparks.length; sparks.push({ s: i % 2, y: Math.random(), v: 0.008 + Math.random() * 0.012, o: Math.random() * 6 }); }
      sparks.forEach(function (s) { s.y = (s.y + 1 - s.v * dt) % 1; var px = s.s ? innerWidth - 6 - Math.sin(now / 1400 + s.o) * 4 : 6 + Math.sin(now / 1400 + s.o) * 4; x.fillStyle = 'rgba(' + c + ',' + (0.3 + 0.3 * Math.sin(now / 500 + s.o)).toFixed(2) + ')'; x.beginPath(); x.arc(px, s.y * innerHeight, 1.7, 0, 6.2832); x.fill(); }); }
    if (!paths.length && !embers.length && !binary.length && !sparks.length) { x.clearRect(0, 0, innerWidth, innerHeight); on = false; return false; } return true;
  };
  function run() { if (!on) { on = true; U.add(api.step); } }
  setInterval(function () { try { if (!D.hidden && (api.rar('thm') === 'e' || (api.rar('mlt') === 'l' && U.mls().length))) run(); } catch (e) {} }, 700);
})();
