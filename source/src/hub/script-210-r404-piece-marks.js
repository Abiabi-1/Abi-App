// ===== Round 404i: Multiply / Split / Shatter marks, read-only on #r404Pc. Original asteroid keeps a quiet ring while its copies are alive (56, 102); first-generation pieces get a thin ring (54); with Shatter III a dashed link joins the two nearest pieces as the next chain step (153, 203). =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404c || !U || !W.hubR312sk || !W.hubR312sk.pieces) return;
  var cv = null, cx = null, api = W.hubR404c = { off: false }, was = 0;
  function ensure() { if (!cv) { cv = U.canvas('r404Pc', 7); cx = cv.getContext('2d'); } }
  function marks(c, P, a, lv) {
    if (api.off || !P || !P.length) return 0; var n = 0, col = U.col(), g0 = P.filter(function (p) { return p && p.gen === 0 && isFinite(p.x); });
    if (lv.a2 && a && isFinite(a.x) && g0.length) { c.strokeStyle = 'rgba(255,240,225,.55)'; c.lineWidth = 1.4; c.beginPath(); c.arc(a.x, a.y, 24, 0, 6.2832); c.stroke(); n++; }
    if (lv.a1 || lv.a2) g0.forEach(function (p) { c.strokeStyle = 'rgba(' + col + ',.6)'; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y, (p.r || 8) + 4, 0, 6.2832); c.stroke(); n++; });
    if (lv.a3 >= 3 && g0.length >= 2) { var best = 1e9, bi = -1, bj = -1; for (var i = 0; i < g0.length; i++) for (var j = i + 1; j < g0.length; j++) { var d = Math.hypot(g0[i].x - g0[j].x, g0[i].y - g0[j].y); if (d < best) { best = d; bi = i; bj = j; } }
      if (bi >= 0 && best < 260) { c.setLineDash([3, 5]); c.strokeStyle = 'rgba(255,240,225,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(g0[bi].x, g0[bi].y); c.lineTo(g0[bj].x, g0[bj].y); c.stroke(); c.setLineDash([]); n++; } }
    return n;
  }
  api.marks = marks;
  U.add(function () {
    var P = null; try { P = W.hubR312sk.pieces(); } catch (e) {} var lv = { a1: U.lv('a1'), a2: U.lv('a2'), a3: U.lv('a3') };
    if (api.off || !P || !P.length || !(lv.a1 || lv.a2 || lv.a3)) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; marks(cx, P, U.ast(), lv); return true;
  });
})();
