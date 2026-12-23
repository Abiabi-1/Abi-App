// ===== Round 312 (stage 2): asteroid skills Split / Multiply / Shatter. Own light layer (canvas, fixed): pieces fly, bounce off the moon and the edges, fade, never block the page. Fed by moonHit() in script-115. =====
(function () {
  var W = window, D = document; if (W.hubR312sk) return;
  var P = [], cv = null, cx = null, raf = 0, last = 0, slow = 0, CAP = 60, trails = [];
  function lv(id) { try { return W.hubR312tree ? W.hubR312tree.lv(id) : 0; } catch (e) { return 0; } }
  function col() { try { var t = (getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb') || '').split(',').map(parseFloat); var c = t.length >= 3 && t[0] === t[0] ? t : [254, 89, 104]; var m = W.hubR312 && W.hubR312.tint({ t2: c, t3: c, t4: c, g2: c }); return m ? m.t2 : c; } catch (e) { return [254, 89, 104]; } }
  function ensure() {
    if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Sk'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cx = null || cv); cx = cv.getContext('2d'); size(); W.addEventListener('resize', size);
  }
  function size() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function disc() { try { var t = W.hubR269a && W.hubR269a.ti(); return t && t.dsc; } catch (e) { return null; } }
  function add(o) { if (P.length >= CAP) return; o.t0 = performance.now(); P.push(o); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function hit(px, py, nx, ny, pw, dsc, vx, vy) {
    try { W.hubR312ab && W.hubR312ab.ev('hit', px, py); } catch (e0) {}
    var s = lv('a1'), m = lv('a2'); if (!s && !m) return; ensure();
    var cap = (m ? [3, 5, 8][m - 1] : 0) + (s ? s + 1 : 0), alive = P.filter(function (p) { return p.gen === 0; }).length; if (alive >= cap) return;
    var n = Math.min(cap - alive, s + (m ? 1 : 0)), sp = Math.max(420, Math.min(1500, Math.hypot(vx, vy) * 0.8)), vn = vx * nx + vy * ny, rx = vx - 2 * vn * nx, ry = vy - 2 * vn * ny, a0 = Math.atan2(ry, rx);
    if (Math.hypot(rx, ry) < 1) { a0 = Math.atan2(ny, nx); }
    for (var i = 0; i < n; i++) { var a = a0 + (i - (n - 1) / 2) * 0.55 + (Math.random() - 0.5) * 0.25; try { var pa = W.hubR404pat && W.hubR404pat.angle(i, n, a0, px, py, s, m); if (pa !== null && pa !== undefined) a = pa; } catch (e1) {} add({ x: px + nx * 26, y: py + ny * 26, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 7 + Math.random() * 2, gen: 0, life: 6000 }); }
  }
  function shards(p, d) {
    var sh = lv('a3'); if (!sh || p.gen > (sh >= 3 ? 1 : 0) || p.r < 4) return false;
    for (var i = 0; i < 3; i++) { var a = Math.random() * 6.283, s = 260 + Math.random() * 260; add({ x: p.x, y: p.y, vx: p.vx * 0.3 + Math.cos(a) * s, vy: p.vy * 0.3 + Math.sin(a) * s, r: Math.max(2.4, p.r * 0.45), gen: p.gen + 1, life: 2600, fire: sh >= 2 }); }
    return true;
  }
  function step(now) {
    raf = 0; if (!P.length) { if (cx) cx.clearRect(0, 0, innerWidth, innerHeight); return; }
    var dt = Math.min(0.05, (now - last) / 1000); last = now; if (dt * 1000 > 28) slow++; else slow = Math.max(0, slow - 1); if (slow > 20) { P.length = Math.min(P.length, 14); CAP = 24; slow = 0; }   // safety stop: heavy frames shrink the swarm
    var d = disc(), c = col(), W0 = innerWidth, H0 = innerHeight; cx.clearRect(0, 0, W0, H0);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i], age = now - p.t0; if (age > p.life) { P.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; var f = Math.exp(-0.45 * dt); p.vx *= f; p.vy *= f;
      if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx) * 0.8; } else if (p.x > W0 - p.r) { p.x = W0 - p.r; p.vx = -Math.abs(p.vx) * 0.8; }
      if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy) * 0.8; } else if (p.y > H0 - p.r) { p.y = H0 - p.r; p.vy = -Math.abs(p.vy) * 0.8; }
      if (d && d.R) { var dx = p.x - d.x, dy = p.y - d.y, dist = Math.hypot(dx, dy), lim = d.R + p.r; if (dist < lim && dist > 0.1) { var nx = dx / dist, ny = dy / dist, vn = p.vx * nx + p.vy * ny; p.x = d.x + nx * lim; p.y = d.y + ny * lim; if (vn < 0) { if (shards(p, d)) { P.splice(i, 1); continue; } p.vx -= 1.6 * vn * nx; p.vy -= 1.6 * vn * ny; } } }
      if (p.fire) { trails.push({ x: p.x, y: p.y, t: now }); }
      var al = Math.min(1, (p.life - age) / 900);
      cx.globalAlpha = al; var g = cx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 1, p.x, p.y, p.r); g.addColorStop(0, 'rgb(' + Math.min(255, c[0] + 90) + ',' + Math.min(255, c[1] + 90) + ',' + Math.min(255, c[2] + 90) + ')'); g.addColorStop(1, 'rgb(' + (c[0] * 0.5 | 0) + ',' + (c[1] * 0.5 | 0) + ',' + (c[2] * 0.5 | 0) + ')');
      if (W.hubR355 && W.hubR355.drawPiece(cx, p, c, now)) continue;   // R355: pieces wear the equipped look
      cx.fillStyle = g; cx.shadowColor = 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',.7)'; cx.shadowBlur = 8; cx.beginPath(); cx.ellipse(p.x, p.y, p.r * 1.2, p.r, Math.atan2(p.vy, p.vx), 0, 6.283); cx.fill();
    }
    cx.shadowBlur = 0; for (var k = trails.length - 1; k >= 0; k--) { var tr = trails[k], ta = 1 - (now - tr.t) / 1200; if (ta <= 0) { trails.splice(k, 1); continue; } cx.globalAlpha = ta * 0.7; cx.fillStyle = 'rgb(255,' + (150 + ta * 60 | 0) + ',60)'; cx.fillRect(tr.x - 1.5, tr.y - 1.5, 3, 3); }
    if (trails.length > 400) trails.splice(0, trails.length - 400); cx.globalAlpha = 1;
    if (P.length || trails.length) raf = requestAnimationFrame(step); else cx.clearRect(0, 0, W0, H0);
  }
  W.hubR312sk = { pieces: function () { return P; }, hit: hit, count: function () { return P.length; }, clear: function () { P.length = 0; trails.length = 0; }, trails: function () { return trails.length; } };
})();
