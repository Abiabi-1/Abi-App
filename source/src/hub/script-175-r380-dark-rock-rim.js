// ===== Round 380: very dark rocks stay visible on the pitch-black page. Rocks whose lit side is almost black (Basalt, Pine, Rust ...) get a faint halo and a thin rim light in their own colour. Rocks that are already bright are not touched. Applies to the shop picture, the showroom and the app (same painter). =====
(function () {
  'use strict';
  var W = window, A = W.hubR349; if (!A || !A.paint) return;
  var P0 = A.paint, D = document, cache = {}, tmp = null;
  function lum(d, i) { return 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; }
  // how dark is the rock: 90th percentile of the brightness of its opaque pixels, painted once at a fixed size
  function darkness(it) {
    if (cache[it.id] != null) return cache[it.id];
    var k = 0;
    try {
      var c = D.createElement('canvas'); c.width = c.height = 96; var x = c.getContext('2d'); P0.call(A, x, it, 48, 48, 28, 2.0, { c: it.c, T: 0, rot: 0 });
      var d = x.getImageData(0, 0, 96, 96).data, ls = []; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) ls.push(lum(d, i));
      if (ls.length > 200) { ls.sort(function (a, b) { return a - b; }); var p90 = ls[Math.floor(ls.length * 0.9)]; k = p90 < 48 ? Math.max(0.3, Math.min(0.85, (48 - p90) / 30)) : 0; }
    } catch (e) { k = 0; }
    cache[it.id] = k; return k;
  }
  function rim(x, it, cx, cy, s, t, o, k) {
    var m = Math.ceil(s * 4.4); if (!tmp) tmp = D.createElement('canvas'); if (tmp.width !== m || tmp.height !== m) { tmp.width = m; tmp.height = m; }
    var y = tmp.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.globalAlpha = 1; y.clearRect(0, 0, m, m);
    P0.call(A, y, it, m / 2, m / 2, s, t, o);
    var c = it.c || [200, 200, 210], L = c.map(function (v) { return Math.round(v + (255 - v) * 0.5); }), rgb = L.join(',');
    y.globalCompositeOperation = 'source-atop'; var g = y.createRadialGradient(m / 2, m / 2, s * 0.35, m / 2, m / 2, s * 1.02);
    g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.62, 'rgba(' + rgb + ',' + (0.06 * k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',' + (0.5 * k).toFixed(3) + ')');
    y.fillStyle = g; y.fillRect(0, 0, m, m); y.globalCompositeOperation = 'source-over';
    x.save(); var h = x.createRadialGradient(cx, cy, s * 0.5, cx, cy, s * 1.55); h.addColorStop(0, 'rgba(' + c.join(',') + ',' + (0.2 * k).toFixed(3) + ')'); h.addColorStop(1, 'rgba(' + c.join(',') + ',0)'); x.fillStyle = h; x.beginPath(); x.arc(cx, cy, s * 1.55, 0, 6.2832); x.fill(); x.restore();
    x.drawImage(tmp, cx - m / 2, cy - m / 2);
  }
  A.paint = function (x, it, cx, cy, s, t, o) {
    if (it && it.s === 'ast' && s >= 6) { var k = darkness(it); if (k > 0) { try { rim(x, it, cx, cy, s, t, o || {}, k); return; } catch (e) {} } }
    return P0.apply(this, arguments);
  };
  A.darkRock = function (id) { var it = W.hubR312 && W.hubR312.byId && W.hubR312.byId[id]; return it ? darkness(it) : 0; };
})();
