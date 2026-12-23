// ===== Round 312 (stage 3f): Ricochet aim (a5) and Twin (a7). Aim: while the slingshot is pulled a dotted line shows where the throw will bounce off the screen edges (1 / 2 / 3 bounces), level III also slows time more. Twin: when the asteroid is thrown, mirror rocks fly too (1 / 1 that aims at it / 2); they bounce, hit the moon with the shard skills and fade. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312as || !U) return;
  W.hubR312as = function () { return U.lv('a5') >= 3 ? 0.3 : 0.6; };
  var cv = null, cx = null, T = [], was = 'orbit';
  function ensure() { if (!cv) { cv = U.canvas('r312Tw', 7); cx = cv.getContext('2d'); } }
  function aimPath(b, nb) {
    var vx = b.ax - b.x, vy = b.ay - b.y, L = Math.hypot(vx, vy); if (L < 6) return null; var pts = [{ x: b.x, y: b.y }], x = b.x, y = b.y, dx = vx / L, dy = vy / L, W0 = innerWidth, H0 = innerHeight, left = 900;
    for (var k = 0; k <= nb; k++) { var tx = dx > 0 ? (W0 - 4 - x) / dx : dx < 0 ? (4 - x) / dx : 1e9, ty = dy > 0 ? (H0 - 4 - y) / dy : dy < 0 ? (4 - y) / dy : 1e9, t = Math.min(tx, ty, left); x += dx * t; y += dy * t; left -= t; pts.push({ x: x, y: y }); if (left <= 1) break; if (t === tx) dx = -dx; else dy = -dy; }
    return pts;
  }
  function twinSpawn() {
    var a = U.ast(), d = U.disc(), l = U.lv('a7'); if (!l || !a || !d) return; ensure();
    var n = l >= 3 ? 2 : 1, i; for (i = 0; i < n; i++) {
      var k = i === 0 ? 1 : 0.6, x = d.x * 2 - a.x, y = d.y * 2 - a.y, vx = -a.vx * k, vy = -a.vy * k;
      if (l >= 2 && i === 0) { var dx = a.x - x, dy = a.y - y, dd = Math.hypot(dx, dy) || 1, sp = Math.max(500, Math.hypot(a.vx, a.vy) * .9); vx = dx / dd * sp; vy = dy / dd * sp; }   // II: aimed at the real asteroid
      if (i === 1) { x = a.x + (Math.random() - .5) * 300; y = a.y - 160; vx = a.vx * .5; vy = a.vy * .5 + 200; }
      T.push({ x: x, y: y, vx: vx, vy: vy, t: 0, r: 13 - i * 3, tr: [], cd: 0 });
    }
    U.add(loop);
  }
  function loop(dt, now) {
    var d = U.disc(), a = U.ast(); cx.clearRect(0, 0, innerWidth, innerHeight); if (!T.length) return false;
    for (var i = T.length - 1; i >= 0; i--) { var p = T[i]; p.t += dt; p.cd -= dt;
      if (d) { var dx = d.x - p.x, dy = d.y - p.y, dist = Math.hypot(dx, dy) || 1, g = Math.min(900, 1.2e7 / (dist * dist + 4000)); p.vx += dx / dist * g * dt; p.vy += dy / dist * g * dt; }
      var f = Math.exp(-dt * 1.2); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 8) { p.x = 8; p.vx = Math.abs(p.vx); } if (p.x > innerWidth - 8) { p.x = innerWidth - 8; p.vx = -Math.abs(p.vx); } if (p.y < 8) { p.y = 8; p.vy = Math.abs(p.vy); } if (p.y > innerHeight - 8) { p.y = innerHeight - 8; p.vy = -Math.abs(p.vy); }
      if (d && p.cd <= 0) { var dd = Math.hypot(p.x - d.x, p.y - d.y); if (dd < (d.R || 80) + p.r) { var nx = (p.x - d.x) / dd, ny = (p.y - d.y) / dd, dot = p.vx * nx + p.vy * ny; if (dot < 0) { p.vx -= 2 * dot * nx; p.vy -= 2 * dot * ny; p.cd = .4; try { W.hubR312sk && W.hubR312sk.hit(p.x, p.y, nx, ny, null, d, p.vx, p.vy); W.hubR312mt && W.hubR312mt.fx(p.x, p.y, 8, true); } catch (e) {} } } }
      if (a && a.mode === 'fly' && U.lv('a7') >= 2 && p.cd <= 0 && Math.hypot(p.x - a.x, p.y - a.y) < p.r + 24) { p.cd = .6; try { W.hubR312mt && W.hubR312mt.fx((p.x + a.x) / 2, (p.y + a.y) / 2, 22, true); W.hubR312sk && W.hubR312sk.hit(p.x, p.y, 0, -1, null, d, p.vx, p.vy); } catch (e) {} var tx = a.vx; a.vx = p.vx * .8; a.vy = p.vy * .8; p.vx = tx; p.vy = a.vy; }
      p.tr.push(p.x, p.y); if (p.tr.length > 20) p.tr.splice(0, 2);
      var al = p.t > 5 ? Math.max(0, (6 - p.t)) : 1; if (p.t > 6) { T.splice(i, 1); continue; }
      cx.globalAlpha = al; var c = U.col(); for (var k = 2; k < p.tr.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / p.tr.length * .5) + ')'; cx.lineWidth = p.r * .8; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(p.tr[k - 2], p.tr[k - 1]); cx.lineTo(p.tr[k], p.tr[k + 1]); cx.stroke(); }
      var gr = cx.createRadialGradient(p.x - p.r * .3, p.y - p.r * .3, 1, p.x, p.y, p.r); gr.addColorStop(0, '#d8cfc4'); gr.addColorStop(1, '#4a4038'); cx.fillStyle = gr; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); cx.globalAlpha = 1; }
    return T.length > 0;
  }
  var aimC = null;
  U.add(function () {   // aim line + detect the throw
    var a = U.ast(), nb = U.lv('a5'), held = null; try { held = W.hubR269a.aimv(); } catch (e) {}
    if (nb && held) { ensure(); aimC = aimC || cx; var pts = aimPath(held, nb); cx.clearRect(0, 0, innerWidth, innerHeight); if (pts) { cx.setLineDash([2, 7]); cx.strokeStyle = 'rgba(' + U.col() + ',.75)'; cx.lineWidth = 2; cx.lineCap = 'round'; cx.beginPath(); pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.stroke(); cx.setLineDash([]); pts.slice(1, -1).forEach(function (p) { cx.fillStyle = 'rgba(255,240,225,.9)'; cx.beginPath(); cx.arc(p.x, p.y, 3.2, 0, 6.283); cx.fill(); }); } W.__r312aimOn = 1; }
    else if (W.__r312aimOn) { W.__r312aimOn = 0; if (cx && !T.length) cx.clearRect(0, 0, innerWidth, innerHeight); }
    var m = a ? a.mode : 'orbit'; if (m === 'fly' && was !== 'fly') twinSpawn(); was = m; return true;
  });
  W.hubR312tw = { list: function () { return T; }, spawn: twinSpawn, count: function () { return T.length; }, path: aimPath };
})();
