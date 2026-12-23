// ===== Round 404x: Collapse burst-direction preview (228). Read-only overlay (canvas #r404Cb): while a Collapse II/III hole is still pulling, 8 outward arrows and a dashed ring at the burst reach (1.4 x pull reach) show where bodies will be thrown (straight away from the hole centre, as holeStep does). Level I has no burst, so nothing is drawn. No engine edit (reads hubR312po.holes()). =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404cb || !U) return; var cv = null, cx = null, was = 0, api = W.hubR404cb = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Cb', 7); cx = cv.getContext('2d'); } }
  api.arrows = function (h, now) { if (!h || h.done || h.l < 2) return null; var left = Math.max(0, 1 - (now - h.t) / h.dur), R = h.reach * 1.4, out = []; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; out.push({ x0: h.x + Math.cos(a) * 44, y0: h.y + Math.sin(a) * 44, x1: h.x + Math.cos(a) * (R * .85), y1: h.y + Math.sin(a) * (R * .85), a: a }); } return { R: R, arrows: out, alpha: .25 + .5 * (1 - left) }; };
  api.draw = function (c, h, now, col) {
    var g = api.arrows(h, now); if (!g) return 0; c.save(); c.strokeStyle = 'rgba(' + col + ',' + g.alpha + ')'; c.fillStyle = c.strokeStyle; c.lineWidth = 1.6; c.setLineDash([5, 7]); c.beginPath(); c.arc(h.x, h.y, g.R, 0, 6.2832); c.stroke(); c.setLineDash([]);
    g.arrows.forEach(function (r) { c.beginPath(); c.moveTo(r.x0, r.y0); c.lineTo(r.x1, r.y1); c.stroke(); c.beginPath(); c.moveTo(r.x1, r.y1); c.lineTo(r.x1 - Math.cos(r.a - .45) * 11, r.y1 - Math.sin(r.a - .45) * 11); c.lineTo(r.x1 - Math.cos(r.a + .45) * 11, r.y1 - Math.sin(r.a + .45) * 11); c.closePath(); c.fill(); }); c.restore(); return g.arrows.length;
  };
  U.add(function () {
    var P = W.hubR312po, hs = (!api.off && P && P.holes) ? P.holes().filter(function (h) { return !h.done && h.l >= 2; }) : [];
    if (!hs.length) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); var col = U.col(), now = performance.now(); hs.forEach(function (h) { api.draw(cx, h, now, col); }); was = 1; return true;
  });
})();
