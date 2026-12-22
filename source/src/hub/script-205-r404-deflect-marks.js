// ===== Round 404d: Deflector contact + reflection marks (19, 75, 119, 169). When the engine rings a moonlet because the flying asteroid was deflected, a flash is drawn at the real contact point and a short line follows the outgoing direction (the asteroid's new velocity). Wraps hubR269a.ringMl read-only. Own canvas #r404Df. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404d || !U || !W.hubR269a || !W.hubR269a.ringMl) return;
  var cv = null, cx = null, api = W.hubR404d = { off: false, n: 0 }, hits = [], run = false;
  function ensure() { if (!cv) { cv = U.canvas('r404Df', 7); cx = cv.getContext('2d'); } }
  function lean() { return !!(W.__r348lean || document.documentElement.classList.contains('r348lean')); }
  function draw(c, h, age) {
    var a = 1 - age; if (a <= 0 || api.off) return 0; var col = U.col(), nx = h.cx - h.mx, ny = h.cy - h.my, d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
    c.strokeStyle = 'rgba(255,240,225,' + a * .9 + ')'; c.lineWidth = 2; c.beginPath(); c.arc(h.px, h.py, 8 + age * 22, 0, 6.2832); c.stroke();
    c.strokeStyle = 'rgba(' + col + ',' + a * .8 + ')'; c.lineWidth = 2.4; c.lineCap = 'round'; var L = Math.hypot(h.vx, h.vy) || 1, ox = h.vx / L, oy = h.vy / L, len = 40 + age * 70;
    c.beginPath(); c.moveTo(h.px + ox * 10, h.py + oy * 10); c.lineTo(h.px + ox * (10 + len), h.py + oy * (10 + len)); c.stroke();
    if (!lean()) for (var k = -1; k <= 1; k += 2) { var an = Math.atan2(oy, ox) + k * .5; c.strokeStyle = 'rgba(' + col + ',' + a * .6 + ')'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(h.px, h.py); c.lineTo(h.px + Math.cos(an) * (14 + age * 26), h.py + Math.sin(an) * (14 + age * 26)); c.stroke(); }
    return 1;
  }
  api.draw = draw; api.add = function (h) { hits.push(h); if (hits.length > 8) hits.shift(); api.n++; kick(); };
  var prev = W.hubR269a.ringMl;
  W.hubR269a.ringMl = function (m) {
    try { if (!api.off && U.lv('m6')) { var a = U.ast(); if (a && a.mode === 'fly' && m && isFinite(m.x) && isFinite(m.y) && Math.hypot(a.x - m.x, a.y - m.y) < 70) api.add({ t: performance.now(), px: (a.x + m.x) / 2, py: (a.y + m.y) / 2, cx: a.x, cy: a.y, mx: m.x, my: m.y, vx: a.vx, vy: a.vy }); } } catch (e) {}
    return prev.apply(this, arguments);
  };
  function kick() { if (run) return; run = true; U.add(function () { var now = performance.now(); hits = hits.filter(function (h) { return now - h.t < 700; }); ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); hits.forEach(function (h) { draw(cx, h, (now - h.t) / 700); }); if (!hits.length) { run = false; return false; } return true; }); }
})();
