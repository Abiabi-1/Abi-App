// ===== Round 404n: Boost origin ring (64) and passing glow (209). When a Boost tap lands (hook in script-132 `boost`): two rings spread from the tap point and, at level II+, a soft glow travels from the tap to the moon over 1.4 s, lighting the line as it passes. Visual only. Own canvas #r404Bo. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404bo || !U) return;
  var cv = null, cx = null, was = 0, E = [], api = W.hubR404bo = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Bo', 7); cx = cv.getContext('2d'); } }
  function lean() { return !!(W.__r348lean || document.documentElement.classList.contains('r348lean')); }
  api.hit = function (x, y, l) { if (api.off || E.length > 6) return 0; var m = U.moon(); E.push({ x: x, y: y, l: l | 0, t: performance.now(), mx: m ? m.x : null, my: m ? m.y : null }); return E.length; };
  // age in ms; returns number of shapes drawn
  api.draw = function (c, e, age) {
    var n = 0, col = U.col(), a = Math.max(0, 1 - age / 900);
    if (a > 0) { c.strokeStyle = 'rgba(' + col + ',' + (a * .85) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, 10 + age / 900 * 46, 0, 6.2832); c.stroke(); n++;
      if (!lean()) { var a2 = Math.max(0, 1 - Math.max(0, age - 140) / 760); c.strokeStyle = 'rgba(255,240,225,' + (a2 * .6) + ')'; c.lineWidth = 1.2; c.beginPath(); c.arc(e.x, e.y, 6 + Math.max(0, age - 140) / 760 * 30, 0, 6.2832); c.stroke(); n++; } }
    if (e.l >= 2 && e.mx !== null && age < 1500) { var p = Math.min(1, age / 1400), hx = e.x + (e.mx - e.x) * p, hy = e.y + (e.my - e.y) * p, f = 1 - Math.max(0, age - 1400) / 100;
      var g = c.createLinearGradient(e.x, e.y, hx, hy); g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(1, 'rgba(' + col + ',' + (.55 * f) + ')'); c.strokeStyle = g; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(hx, hy); c.stroke(); n++;
      c.fillStyle = 'rgba(255,245,235,' + (.9 * f) + ')'; c.beginPath(); c.arc(hx, hy, 4, 0, 6.2832); c.fill(); n++; }
    return n;
  };
  U.add(function () {
    if (!E.length) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    var now = performance.now(); ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1;
    for (var i = E.length - 1; i >= 0; i--) { var age = now - E[i].t; if (age > 1600) { E.splice(i, 1); continue; } api.draw(cx, E[i], age); } return true;
  });
})();
