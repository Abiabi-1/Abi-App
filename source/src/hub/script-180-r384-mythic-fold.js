// ===== Round 384: Mythic completion part 2. (1) Flight end for the three Mythic rockets: Sovereign's second structures close around the hull with an arrival ring, Star Weaver's constellation folds back into the craft, Eclipse Vessel's ring closes and the hull sections reassemble (o.fin 0..1, from the fading flame at the end of a flight, a slow swell in the showroom). (2) Stage 4 "during travel" forms for the three Mythic moonlets: Garden branches open and close, Broken Crown tilts and changes formation, Wandering Observatory ring swings with a fine beam. Cosmetic only. =====
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR384) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  function stOf(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function fin(o) { if (!o) return 0; if (o.fin != null) return MX(0, MN(1, o.fin)); return o.fl != null && o.fl < 0.5 ? MX(0, MN(1, (0.5 - o.fl) / 0.5)) : 0; }
  // ---- rockets: hull coordinates (46 x 84, nose at the top) ----
  var RK = {
    my_sovereign: function (x, t, f, st) {
      var i, k = 1 - f; if (st < 5) return;
      x.globalCompositeOperation = 'lighter';
      for (i = 0; i < 4; i++) { var a = i * TAU / 4 + t * 0.6, d = 16 + 26 * k, px = 23 + C(a) * d * 1.15, py = 42 + S(a) * d; x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2); x.fillStyle = 'rgba(255,225,150,' + (0.35 + 0.45 * f).toFixed(2) + ')'; x.beginPath(); x.moveTo(0, -6); x.lineTo(3, 3); x.lineTo(-3, 3); x.closePath(); x.fill(); x.restore(); }
      if (f > 0.35) { var u = (f - 0.35) / 0.65; x.strokeStyle = 'rgba(255,235,170,' + (0.8 * (1 - u)).toFixed(2) + ')'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(23, 42, 14 + 30 * u, 18 + 34 * u, 0, 0, TAU); x.stroke(); }
    },
    my_weaver: function (x, t, f, st) {
      if (st < 5 || f < 0.04) return; var k = 1 - f, i, F = [[-44, -20], [-52, 4], [-36, 22], [0, -40], [36, 22], [52, 4], [44, -20]];
      x.globalCompositeOperation = 'lighter';
      F.forEach(function (p, j) { var fx = 23 + p[0] * (0.2 + 0.8 * k), fy = 42 + p[1] * (0.2 + 0.8 * k); ln(x, fx, fy, 23, 42, 'rgba(255,225,150,' + (0.35 * f).toFixed(2) + ')', 0.6); dot(x, fx, fy, 1.3, 'rgba(255,240,200,' + (0.8 * (1 - 0.5 * f)).toFixed(2) + ')'); });
      dot(x, 23, 42, 3 + 3 * f, 'rgba(255,240,200,' + (0.35 * f).toFixed(2) + ')');
    },
    my_eclipse: function (x, t, f, st) {
      if (st < 5) return; var k = 1 - f, i; x.globalCompositeOperation = 'lighter';
      x.strokeStyle = 'rgba(200,215,255,' + (0.55).toFixed(2) + ')'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(23, 40, 8 + 20 * k, (8 + 20 * k) * (0.35 + 0.65 * f), -0.3, 0, TAU); x.stroke();
      if (f > 0.02) for (i = 0; i < 4; i++) { var a = i * TAU / 4 + 0.7, d = 26 * k + 4; ln(x, 23 + C(a) * d, 42 + S(a) * d, 23 + C(a) * 7, 42 + S(a) * 7, 'rgba(215,225,255,' + (0.4 * f).toFixed(2) + ')', 1); dot(x, 23 + C(a) * d, 42 + S(a) * d, 1.5, 'rgba(235,240,255,.85)'); }
    }
  };
  var H0 = A.hull;
  A.hull = function (x, id, t, o) {
    var r = H0.apply(this, arguments); var f = RK[id]; if (!f || W.hubR384.off) return r;
    try { x.save(); f(x, t, fin(o), stOf(id, o)); } catch (e) {} try { x.restore(); } catch (e2) {}
    return r;
  };
  // ---- moonlets: stage 4 travel forms. (x, cx, cy, r, t, o) ----
  var ML = {
    my_garden: function (x, cx, cy, r, t) {
      var op = 0.5 + 0.5 * S(t * 0.8), i; x.lineCap = 'round';
      for (i = 0; i < 6; i++) { var a = -Math.PI / 2 + (i - 2.5) * (0.28 + 0.34 * op), L = r * (1.15 + 0.35 * op), ex = cx + C(a) * L, ey = cy + S(a) * L, mx = cx + C(a) * r * 0.75, my = cy + S(a) * r * 0.75; ln(x, mx, my, ex, ey, 'rgba(150,255,200,' + (0.5 + 0.3 * op).toFixed(2) + ')', MX(1, r * 0.07)); dot(x, ex, ey, r * (0.07 + 0.07 * op), 'rgba(210,255,235,.9)'); }
    },
    my_crown: function (x, cx, cy, r, t) {
      var sw = 0.5 + 0.5 * S(t * 0.7), n = sw > 0.5 ? 5 : 3, i, tilt = 0.5 * S(t * 0.5);
      x.save(); x.translate(cx, cy - r * 0.2); x.rotate(tilt);
      for (i = 0; i < n; i++) { var u = n === 1 ? 0 : i / (n - 1) - 0.5, px = u * r * 2.2, py = -r * (0.85 + 0.25 * (1 - Math.abs(u * 2))); x.fillStyle = 'rgba(255,215,120,.85)'; x.beginPath(); x.moveTo(px, py - r * 0.3); x.lineTo(px + r * 0.12, py + r * 0.1); x.lineTo(px - r * 0.12, py + r * 0.1); x.closePath(); x.fill(); }
      ln(x, -r * 1.1, -r * 0.7, r * 1.1, -r * 0.7, 'rgba(255,225,150,.35)', MX(0.8, r * 0.04)); x.restore();
    },
    my_observatory: function (x, cx, cy, r, t) {
      var sw = S(t * 0.9) * 0.6; x.strokeStyle = 'rgba(190,215,255,.6)'; x.lineWidth = MX(1, r * 0.06); x.beginPath(); x.ellipse(cx, cy, r * 1.5, r * 0.5, sw, 0.2, 5.6); x.stroke();
      var bx = cx + C(sw) * r * 1.5 * C(t * 1.4), by = cy + S(sw) * r * 1.5 * C(t * 1.4); ln(x, cx, cy, bx, by, 'rgba(200,225,255,.35)', MX(0.8, r * 0.04)); dot(x, bx, by, r * 0.09, 'rgba(230,240,255,.95)');
    }
  };
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P0.apply(this, arguments); var f = item && ML[item.id]; if (!f || W.hubR384.off || lean() && false) return;
    if (stOf(item.id, o) < 4) return; try { x.save(); f(x, cx, cy, size, t, o || {}); } catch (e) {} try { x.restore(); } catch (e2) {}
  };
  W.hubR384 = { rockets: Object.keys(RK), moonlets: Object.keys(ML), off: false, version: 1 };
})();
