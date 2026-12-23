// ===== Round 421: rare item rules R1 (Epic asteroid glow trail), R4 (Legendary echo hit), R8 (Mythic comet), R13 (Mythic moonlet eclipse). Looks and soft pushes only, no points. =====
(function () {
  var W = window, D = document; if (W.hubR421 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR421 = { off: false, every: 60000 }, trail = [], cv = null, on = false, lastHit = 0, ring = null, ecl = 0, lastEcl = performance.now();
  api.rar = function (slot) { try { var H = W.hubR312, i = H.byId[H.shop().eq[slot]]; return api.off || !i ? '' : i.r; } catch (e) { return ''; } };
  api.hit = function (now) {
    if (api.rar('ast') !== 'l') return false; var two = now - lastHit < 2000; lastHit = two ? 0 : now; if (!two) return false;
    var m = U.disc() || U.moon(); if (!m) return false; ring = { x: m.x, y: m.y, t: now };
    U.mls().forEach(function (b) { var dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1; try { W.hubR269a.launch(b, dx / d * 420, dy / d * 420, 0, 1); } catch (e) {} });
    run(); return true;
  };
  api.eclipse = function (now) { if (api.rar('mlt') !== 'm') return false; lastEcl = now; ecl = now; run(); return true; };
  function step(dt, now) {
    cv = cv || U.canvas('r421Fx', 8); var x = cv.getContext('2d'), c = U.col(), a = U.ast(), r = api.rar('ast'), fly = a && a.mode === 'fly', m = U.disc() || U.moon(); x.clearRect(0, 0, innerWidth, innerHeight);
    if (fly && r === 'e' && !W.__r348lean) { trail.push({ x: a.x, y: a.y, t: now }); U.mls().forEach(function (b) { if (Math.hypot(b.x - a.x, b.y - a.y) < 60) b.lit = now; }); }
    trail = trail.filter(function (p) { var u = (now - p.t) / 1400; if (u >= 1) return false; x.fillStyle = 'rgba(' + c + ',' + (0.5 * (1 - u)).toFixed(2) + ')'; x.beginPath(); x.arc(p.x, p.y, 6 * (1 - u) + 1, 0, 6.2832); x.fill(); return true; });
    var lit = U.mls().filter(function (b) { return b.lit && now - b.lit < 1400; }); lit.forEach(function (b) { x.strokeStyle = 'rgba(' + c + ',' + (1 - (now - b.lit) / 1400).toFixed(2) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(b.x, b.y, (b.rr || 10) + 6, 0, 6.2832); x.stroke(); });
    if (fly && r === 'm' && m) {   // comet: coma grows with speed, ion tail points away from the moon
      var sp = Math.min(1, Math.hypot(a.vx, a.vy) / 1500), dx = a.x - m.x, dy = a.y - m.y, d = Math.hypot(dx, dy) || 1, len = 90 + 170 * sp, ex = a.x + dx / d * len, ey = a.y + dy / d * len, g = x.createLinearGradient(a.x, a.y, ex, ey);
      g.addColorStop(0, 'rgba(170,220,255,.85)'); g.addColorStop(1, 'rgba(120,160,255,0)'); x.strokeStyle = g; x.lineWidth = 10 + 10 * sp; x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(ex, ey); x.stroke();
      var h = x.createRadialGradient(a.x, a.y, 4, a.x, a.y, 30 + 24 * sp); h.addColorStop(0, 'rgba(210,240,255,.7)'); h.addColorStop(1, 'rgba(150,190,255,0)'); x.fillStyle = h; x.beginPath(); x.arc(a.x, a.y, 30 + 24 * sp, 0, 6.2832); x.fill(); }
    if (ring) { var u = (now - ring.t) / 700; if (u >= 1) ring = null; else { x.strokeStyle = 'rgba(' + c + ',' + (1 - u).toFixed(2) + ')'; x.lineWidth = 4; x.beginPath(); x.arc(ring.x, ring.y, (m ? m.R : 50) + u * 180, 0, 6.2832); x.stroke(); } }
    if (ecl && m) { var v = (now - ecl) / 3000; if (v >= 1) ecl = 0; else { var R = m.R, ox = m.x - R * 2.4 + R * 4.8 * v; x.save(); x.beginPath(); x.arc(m.x, m.y, R, 0, 6.2832); x.clip(); x.fillStyle = 'rgba(0,0,0,.82)'; x.beginPath(); x.arc(ox, m.y, R * 0.96, 0, 6.2832); x.fill(); x.restore(); x.strokeStyle = 'rgba(255,230,180,' + Math.sin(v * 3.1416).toFixed(2) + ')'; x.lineWidth = 2.5; x.shadowColor = 'rgb(255,220,150)'; x.shadowBlur = 18; x.beginPath(); x.arc(m.x, m.y, R + 3, 0, 6.2832); x.stroke(); x.shadowBlur = 0; } }
    if (!(fly && (r === 'e' || r === 'm')) && !trail.length && !lit.length && !ring && !ecl) { x.clearRect(0, 0, innerWidth, innerHeight); on = false; return false; } return true;
  }
  function run() { if (!on) { on = true; U.add(step); } }
  if (U.on) U.on('hit', function () { api.hit(performance.now()); });
  setInterval(function () { try { var a = U.ast(), r = api.rar('ast'), now = performance.now(); if (a && a.mode === 'fly' && (r === 'e' || r === 'm')) run(); if (now - lastEcl > api.every && !D.hidden) api.eclipse(now); } catch (e) {} }, 150);
})();
