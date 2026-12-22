// ===== Round 404c: Gravity touch + Magnet field marks (16, 72, 60, 106, 116, 156, 166). Reach ring at the finger / cursor, a line to the real asteroid once it is inside the reach, swirl arcs for Magnet II+, and an arrow for the push the release will give (the same numbers as script-128). Own canvas #r404Pl, read-only. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404p || !U || !W.hubR312pl) return;
  var cv = null, cx = null, api = W.hubR404p = { off: false }, was = 0;
  function ensure() { if (!cv) { cv = U.canvas('r404Pl', 7); cx = cv.getContext('2d'); } }
  function lean() { return !!(W.__r348lean || document.documentElement.classList.contains('r348lean')); }
  // mirrors script-128: reach / release distance per level
  function reachOf(P, g, m) { return P.held ? [0, 420, 520, 700][g] : 700; }
  function releaseOf(P, g, m) { if (P.held) return g >= 2 ? { r: 300, s: 1100 } : null; return m >= 3 ? { r: 400, s: 1300 } : null; }
  function draw(c, P, b, g, m, now) {
    if (api.off) return 0; var held = !!P.held && g > 0, mag = !!P.alt && m > 0; if (!held && !mag) return 0; var n = 0, reach = reachOf(P, g, m), col = U.col();
    c.setLineDash([3, 8]); c.strokeStyle = 'rgba(' + col + ',.45)'; c.lineWidth = 1.4; c.beginPath(); c.arc(P.x, P.y, reach, 0, 6.2832); c.stroke(); c.setLineDash([]); n++;
    c.fillStyle = 'rgba(' + col + ',.85)'; c.beginPath(); c.arc(P.x, P.y, 4, 0, 6.2832); c.fill();
    if (mag && m >= 2 && !lean()) { var rot = (now || 0) / 500; c.strokeStyle = 'rgba(' + col + ',.7)'; c.lineWidth = 1.6; for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(P.x, P.y, 26 + k * 12, rot + k * 2.09, rot + k * 2.09 + 1.2); c.stroke(); } n++; }
    if (b && b.mode === 'fly') { var dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (d < reach) { var a = .25 + .6 * (1 - d / reach); c.strokeStyle = 'rgba(' + col + ',' + a + ')'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(P.x, P.y); c.lineTo(b.x, b.y); c.stroke(); c.beginPath(); c.arc(b.x, b.y, 20, 0, 6.2832); c.stroke(); n++;
        var rl = releaseOf(P, g, m); if (rl && d < rl.r) { var s = rl.s * (1 - d / rl.r), L = Math.min(90, s / 12), ux = -dx / d, uy = -dy / d, ex = b.x + ux * (22 + L), ey = b.y + uy * (22 + L);
          c.strokeStyle = 'rgba(255,240,225,.85)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(b.x + ux * 22, b.y + uy * 22); c.lineTo(ex, ey); c.moveTo(ex, ey); c.lineTo(ex - ux * 8 - uy * 5, ey - uy * 8 + ux * 5); c.moveTo(ex, ey); c.lineTo(ex - ux * 8 + uy * 5, ey - uy * 8 - ux * 5); c.stroke(); n++; } } }
    return n;
  }
  api.draw = draw;
  U.add(function (dt, now) {
    var P = null; try { P = W.hubR312pl.state(); } catch (e) {}
    var g = U.lv('m3'), m = U.lv('a6'), on = !api.off && P && ((P.held && g) || (P.alt && m));
    if (!on) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; draw(cx, P, U.ast(), g, m, now); return true;
  });
})();
