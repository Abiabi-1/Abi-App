// ===== Round 391: star cores. Nova rock, Solar rock and Pulsar rock read as plain dark rocks in the showroom and in the app (checked against their descriptions). Additive layer on top of A.paint, every stage, static in lean mode. Only adds.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR391) return;
  var TAU = Math.PI * 2, S = Math.sin, MX = Math.max, MN = Math.min;
  function glow(x, cx, cy, r0, r1, c, a) { var g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); g.addColorStop(0, 'rgba(' + c + ',' + MX(0, MN(1, a)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r1, 0, TAU); x.fill(); }
  var L = {
    ast_nova: function (x, cx, cy, r, t, k) { glow(x, cx, cy, 0, r * 1.7, '255,226,150', 0.22 * k); glow(x, cx, cy, 0, r * 0.75, '255,246,210', 0.7 * k); glow(x, cx, cy, 0, r * 0.3, '255,255,255', 0.85 * k); },
    cx_solar: function (x, cx, cy, r, t, k) { glow(x, cx, cy, r * 0.9, r * 1.55, '255,170,60', 0.35 * k); x.strokeStyle = 'rgba(255,205,110,' + (0.5 * k).toFixed(2) + ')'; x.lineWidth = MX(1, r * 0.06); x.beginPath(); x.arc(cx, cy, r * 1.0, 0, TAU); x.stroke(); glow(x, cx, cy, 0, r * 0.5, '255,190,90', 0.28 * k); },
    cx_pulsar: function (x, cx, cy, r, t, k) { var p = W.__r348lean ? 0.7 : 0.72 + 0.28 * S(t * 4); glow(x, cx, cy, 0, r * 1.4, '120,170,255', 0.2 * p * k); glow(x, cx, cy, 0, r * 0.55, '200,225,255', 0.75 * p * k); glow(x, cx, cy, 0, r * 0.2, '255,255,255', 0.9 * p * k); }
  };
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P0.apply(this, arguments);
    if (!item || W.hubR391.off) return; var f = L[item.id]; if (!f) return;
    try { x.save(); x.globalCompositeOperation = 'lighter'; f(x, cx, cy, size, t, o && o.asm != null ? MX(0, MN(1, o.asm)) : 1); } catch (e) {} try { x.restore(); } catch (e2) {}
  };
  W.hubR391 = { ids: Object.keys(L), off: false, version: 1 };
})();
