// ===== Round 404f: Boost timing marker (109). While the Boost tap window is open after a launch (3.2 s, `hubR312fx.boostLeft()`), a thin arc round the moon shrinks with the time left. Visual only: no reward or rule is added. Own canvas #r404Bw. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404b || !U || !W.hubR312fx || !W.hubR312fx.boostLeft) return;
  var cv = null, cx = null, api = W.hubR404b = { off: false }, was = 0, WIN = 3200;
  function ensure() { if (!cv) { cv = U.canvas('r404Bw', 7); cx = cv.getContext('2d'); } }
  function draw(c, m, left) { if (api.off || !m || left <= 0) return 0; var f = Math.min(1, left / WIN), r = (m.R || 80) + 14; c.strokeStyle = 'rgba(' + U.col() + ',.22)'; c.lineWidth = 1.2; c.beginPath(); c.arc(m.x, m.y, r, 0, 6.2832); c.stroke(); c.strokeStyle = 'rgba(255,240,225,' + (.5 + .4 * f) + ')'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(m.x, m.y, r, -1.5708, -1.5708 + 6.2832 * f); c.stroke(); return 1; }
  api.draw = draw;
  U.add(function () {
    var left = 0; try { left = !api.off && U.lv('r2') ? W.hubR312fx.boostLeft() : 0; } catch (e) {}
    if (left <= 0) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    var m = U.moon(); ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; draw(cx, m, left); return true;
  });
})();
