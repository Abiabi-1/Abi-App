// ===== Round 356: the 23 remaining Legendary / Mythic concepts (brief items 3-5, 7-10, 19-34) on top of the R351 stage system. Cosmetic only. Painters are registered in hubR351l.paint (so the R354 tier parts, showroom, cards and the live app use them the same way as the first three); rockets / portals also wrap hull / flame / trail / portal. Also: next-stage text, stage compare, Collection stage line, item sounds (sound setting respected). =====
(function () {
  var W = window, D = document, A = W.hubR349, L = W.hubR351l; if (!A || !L || W.hubR356l) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + MX(0, MN(1, a)).toFixed(3) + ')'; }
  function mixc(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function glow(x, X, Y, r, c, a) { if (r <= 0) return; var g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
  function sph(x, X, Y, R, c0, c1) { if (R <= 0) return; var g = x.createRadialGradient(X - R * 0.3, Y - R * 0.3, R * 0.1, X, Y, R); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); }
  function ln(x, a, b, c, al, w) { x.strokeStyle = rgba(c, al); x.lineWidth = MX(0.5, w); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  function dot(x, X, Y, r, c, a) { x.fillStyle = rgba(c, a); x.beginPath(); x.arc(X, Y, MX(0.4, r), 0, TAU); x.fill(); }
  function poly(x, pts, fill, stroke, w) { x.beginPath(); pts.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = MX(0.5, w || 1); x.stroke(); } }
  function dia(x, X, Y, s, a, fill, stroke) { var c = C(a), n = S(a); poly(x, [[X + c * s, Y + n * s], [X - n * s * 0.5, Y + c * s * 0.5], [X - c * s * 0.8, Y - n * s * 0.8], [X + n * s * 0.5, Y - c * s * 0.5]], fill, stroke, 0.7); }
  function sn(i) { var v = S(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spd(o) { return MN(1, Math.hypot(o.lx || 0, o.ly || 0) / ((o.R || 10) * 0.4)); }
  function sm(u) { u = MX(0, MN(1, u)); return u * u * (3 - 2 * u); }
  function arcE(x, X, Y, rx, ry, a0, a1, rot) { x.beginPath(); x.ellipse(X, Y, MX(0.1, rx), MX(0.1, ry), rot || 0, a0, a1); x.stroke(); }
  function pulseRing(x, X, Y, R, rx, c, k) { if (rx > 0.04) { x.strokeStyle = rgba(c, 0.65 * rx); x.lineWidth = MX(1, R * 0.06 * rx); x.beginPath(); x.arc(X, Y, R * (0.8 + (k || 1.7) * (1 - rx)), 0, TAU); x.stroke(); } }
  // ---- unlock / stage state comes from the R351 module (nothing here writes points or equipment) ----
  var PAINT = L.paint, NS = L.count, STG = L.stages, TRL = L.trail, cur = L.cur;
  // ======================= ASTEROIDS =======================
  function shardAt(x, px, py, ang, len, w, fill, edge) { var c = C(ang), n = S(ang); poly(x, [[px + c * len, py + n * len], [px - n * w, py + c * w], [px - c * len * 0.5, py - n * len * 0.5], [px + n * w, py - c * w]], fill, edge, 0.7); }
  function voidH(x, X, Y, R, t, o, st) {   // 7 Heart of the Void
    var rx = o.react || 0, sp = spd(o), lean = o.lean, N = st >= 2 ? (lean ? 6 : 10) : 4, con = 0, rel = 0, vc = [150, 110, 255], i, sh = [];
    if (st >= 5) { con = rx > 0.7 ? (rx - 0.7) / 0.3 : 0; rel = rx <= 0.7 ? rx / 0.7 : 0; }
    for (i = 0; i < N; i++) { var a = t * (0.45 + 0.15 * sn(i)) + i * TAU / N; sh.push({ a: a, d: S(a), rr: R * (1.05 + 0.4 * sn(i + 4) + (st >= 2 ? 0.12 * S(t + i) : 0)) * (1 - 0.45 * con) * (1 + 0.35 * rel) }); }
    function drawSh(front) { sh.forEach(function (s, i) { if ((s.d >= 0) !== front) return; var px = X + C(s.a) * s.rr, py = Y + S(s.a) * s.rr * 0.62, ang = s.a + Math.PI / 2, ln0 = R * 0.2 * (st >= 4 ? 1 + 2.4 * sp : 1); if (st >= 4 && sp > 0.1) ang = Math.atan2(o.ly || 0, o.lx || 1); shardAt(x, px, py, ang, ln0, R * 0.06, 'rgb(8,6,14)', rgba(vc, 0.55 + 0.4 * rx)); }); }
    glow(x, X, Y, R * 1.2, vc, 0.14 + 0.2 * rx);
    if (st >= 3 && !lean) { x.strokeStyle = rgba([200, 170, 255], 0.12); x.lineWidth = 1; for (i = 1; i <= 3; i++) { x.beginPath(); x.arc(X + sp * (o.lx || 0) * 0.03, Y + sp * (o.ly || 0) * 0.03, R * (0.8 + 0.22 * i + 0.04 * S(t * 2 + i)), 0, TAU); x.stroke(); } }
    drawSh(false);
    if (st >= 2 && !lean) for (i = 0; i < 6; i++) { var u = ((t * 0.25 + i / 6) % 1), aa = i * 1.7 + u * 2.4, rr = R * (2 - 1.2 * u); dot(x, X + C(aa) * rr, Y + S(aa) * rr * 0.7, R * 0.03, [255, 255, 255], 0.7 * (1 - u * 0.5)); }
    sph(x, X, Y, R * 0.6 * (1 - 0.1 * con), 'rgb(14,10,22)', 'rgb(0,0,0)'); x.strokeStyle = rgba(vc, 0.7 + 0.3 * rx); x.lineWidth = MX(1, R * 0.045); x.beginPath(); x.arc(X, Y, R * 0.6 * (1 - 0.1 * con), 0, TAU); x.stroke();
    if (st >= 3) for (i = 0; i < 3; i++) { x.strokeStyle = rgba(mixc(vc, [255, 255, 255], 0.35), 0.7); x.lineWidth = MX(0.8, R * 0.035); var a0 = t * (0.7 + 0.2 * i) * (i % 2 ? -1 : 1) + i * 2; arcE(x, X, Y, R * (0.9 + 0.12 * i), R * (0.25 + 0.2 * i), a0, a0 + 1.6, i * 0.9 + 0.3); }
    drawSh(true);
    if (st >= 5 && rx > 0.04) pulseRing(x, X, Y, R, rel, vc, 1.9);
  }
  function frozen(x, X, Y, R, t, o, st) {   // 19 Frozen Sentinel
    var rx = o.react || 0, lean = o.lean, ice = [170, 220, 255], i, sp = (st >= 3 ? 0.45 * rx : 0);
    sph(x, X, Y, R * 0.72, 'rgb(50,52,62)', 'rgb(12,14,20)'); glow(x, X, Y, R * 0.8, [120, 190, 255], 0.28);
    for (i = 0; i < 7; i++) { var a = i * TAU / 7 + (o.rot || 0) * 0.4 + 0.2 * S(i), rr = R * (0.62 + 0.14 * sn(i) + sp), L1 = R * (0.4 + 0.2 * sn(i + 3)), w = R * (0.14 + 0.05 * sn(i + 7)), px = X + C(a) * rr, py = Y + S(a) * rr;
      shardAt(x, px, py, a, L1, w, rgba(ice, 0.28 + 0.08 * (i % 2)), rgba([230, 248, 255], 0.9)); shardAt(x, px - C(a) * L1 * 0.1, py - S(a) * L1 * 0.1, a + 0.15, L1 * 0.6, w * 0.7, rgba(ice, 0.2), rgba(ice, 0.5)); }
    if (st >= 2) { var n = lean ? 3 : 6; for (i = 0; i < n; i++) { var oa = t * 0.9 + i * TAU / n; dia(x, X + C(oa) * R * 1.35, Y + S(oa) * R * 1.1, R * (0.1 + 0.03 * sn(i)), oa * 2, rgba(ice, 0.55), 'rgba(240,250,255,.9)'); if (!lean && i % 2) dot(x, X + C(oa - 0.4) * R * 1.35, Y + S(oa - 0.4) * R * 1.1, R * 0.025, [230, 245, 255], 0.5); } }
    if (st >= 3 && rx > 0.05) { var k = 1 - rx, n2 = lean ? 6 : 12; for (i = 0; i < n2; i++) { var fa = i * TAU / n2 + 0.2, fr = R * (0.9 + 1.5 * k); dia(x, X + C(fa) * fr, Y + S(fa) * fr, R * 0.07 * rx + 0.6, fa * 3, rgba(ice, 0.8 * rx), 'rgba(255,255,255,.9)'); } pulseRing(x, X, Y, R, rx, ice, 1.5); }
  }
  function foundry(x, X, Y, R, t, o, st) {   // 20 Crimson Foundry
    var rx = o.react || 0, sp = spd(o), lean = o.lean, hot = [255, 90, 40], i, N = 6;
    sph(x, X, Y, R * 0.5, 'rgb(255,' + (110 + 50 * (0.5 + 0.5 * S(t * 2)) | 0) + ',60)', 'rgb(150,30,10)'); glow(x, X, Y, R * 0.8, hot, 0.3 + 0.4 * rx + 0.2 * sp);
    for (i = 0; i < N; i++) { var a = i * TAU / N + (o.rot || 0) * 0.2, open = st >= 2 ? (0.25 + 0.9 * sp * (0.5 + sn(i))) : 0, rr = R * (0.58 + 0.2 * open + 0.3 * (st >= 3 ? rx : 0) * (0.4 + sn(i + 9))), w = TAU / N * 0.4, c = C(a), s = S(a);
      if (st >= 2) { ln(x, [X + c * R * 0.3, Y + s * R * 0.3], [X + c * rr, Y + s * rr], hot, 0.5 + 0.4 * sp, R * 0.05); }
      var p = [[X + C(a - w) * rr, Y + S(a - w) * rr], [X + C(a + w) * rr, Y + S(a + w) * rr], [X + C(a + w * 0.8) * (rr + R * 0.38), Y + S(a + w * 0.8) * (rr + R * 0.38)], [X + C(a - w * 0.8) * (rr + R * 0.38), Y + S(a - w * 0.8) * (rr + R * 0.38)]];
      poly(x, p, 'rgb(' + (30 + 6 * i) + ',28,32)', rgba([255, 130, 70], 0.55 + 0.3 * rx), MX(0.8, R * 0.03)); }
    if (st >= 3 && rx > 0.05 && !lean) for (i = 0; i < 10; i++) { var sa = i * 0.63 + 0.4, sr = R * (0.8 + 1.3 * (1 - rx) * (0.6 + sn(i))); dot(x, X + C(sa) * sr, Y + S(sa) * sr, R * 0.04, i % 3 ? [255, 190, 90] : [255, 90, 30], rx); }
  }
  function forge(x, X, Y, R, t, o, st) {   // 26 The Celestial Forge
    var rx = o.react || 0, sp = spd(o), lean = o.lean, hot = [255, 130, 50], i, N = 6, ca = o.ca != null ? o.ca : 0, close = st >= 5 ? (rx > 0.6 ? (rx - 0.6) / 0.4 : 0) : 0, vx = o.lx || 0, vy = o.ly || 0, vl = Math.hypot(vx, vy) || 1;
    sph(x, X, Y, R * 0.45, 'rgb(255,200,110)', 'rgb(220,70,20)'); glow(x, X, Y, R * 0.95, hot, 0.3 + 0.25 * sp + 0.3 * rx); var pos = [];
    for (i = 0; i < N; i++) { var a = i * TAU / N + (st >= 2 ? t * 0.3 : 0), gap = st >= 2 ? 0.18 + 0.2 * S(t + i) : 0.05, rr = R * (0.62 + gap * (1 - close) + (st >= 4 ? 0.25 * sp : 0)), ex = st >= 4 ? (vx / vl) * R * 0.5 * sp : 0, ey = st >= 4 ? (vy / vl) * R * 0.5 * sp : 0, px = X + C(a) * rr - ex * (i % 2 ? 1 : -0.3), py = Y + S(a) * rr - ey * (i % 2 ? 1 : -0.3), w = TAU / N * 0.4; pos.push([px, py, a]);
      x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2); poly(x, [[-R * 0.3, -R * 0.15], [R * 0.3, -R * 0.15], [R * 0.24, R * 0.2], [-R * 0.24, R * 0.2]], 'rgb(30,26,28)', rgba([255, 140, 60], 0.7), MX(0.8, R * 0.035)); x.restore(); if (st >= 2 && !lean) dot(x, px, py, R * 0.03, [255, 190, 90], 0.5 + 0.5 * S(t * 3 + i)); }
    if (st >= 3) for (i = 0; i < N; i++) { var a2 = pos[i], b2 = pos[(i + 2) % N], mx = (a2[0] + b2[0]) / 2 + (X - (a2[0] + b2[0]) / 2) * 0.35, my = (a2[1] + b2[1]) / 2 + (Y - (a2[1] + b2[1]) / 2) * 0.35; ln(x, [a2[0], a2[1]], [mx, my], [255, 170, 80], 0.5, R * 0.03); ln(x, [mx, my], [b2[0], b2[1]], [255, 170, 80], 0.5, R * 0.03); dot(x, mx, my, R * 0.04, [255, 230, 160], 0.9); if (st < 5 || rx < 0.3) { var q = ((t * 0.8 + i * 0.2) % 1); dot(x, a2[0] + (mx - a2[0]) * q, a2[1] + (my - a2[1]) * q, R * 0.03, [255, 255, 220], 0.9); } }
    if (st >= 2 && !lean) for (i = 0; i < 6; i++) { var u = ((t * 0.4 + i / 6) % 1); dot(x, X + C(i * 1.3 + t) * R * (0.9 + u * 0.5), Y + S(i * 1.3 + t) * R * (0.9 + u * 0.5) - u * R * 0.3, R * 0.025, [255, 150, 60], 1 - u); }
    if (st >= 5 && rx > 0.05) { var cx = X + C(ca) * R * 0.9, cy = Y + S(ca) * R * 0.9; x.strokeStyle = rgba([255, 200, 110], 0.8 * rx); x.lineWidth = MX(1, R * 0.04); x.beginPath(); x.arc(cx, cy, R * (0.15 + 0.6 * (1 - rx)), 0, TAU); x.stroke(); for (i = 0; i < 8; i++) { var ta = i * TAU / 8; ln(x, [cx + C(ta) * R * 0.1, cy + S(ta) * R * 0.1], [cx + C(ta) * R * (0.2 + 0.6 * (1 - rx)), cy + S(ta) * R * (0.2 + 0.6 * (1 - rx))], [255, 200, 110], 0.6 * rx, 1); } }
  }
  function titan(x, X, Y, R, t, o, st) {   // 27 The Sleeping Titan
    var rx = o.react || 0, sp = spd(o), lean = o.lean, i, N = 7, pull = st >= 5 ? (rx > 0.6 ? (rx - 0.6) / 0.4 : 0) : 0, open = st >= 5 ? (rx <= 0.6 ? rx / 0.6 : 0) : 0, gl = [255, 200, 130], pts = [];
    sph(x, X, Y, R * 0.35, 'rgb(90,70,60)', 'rgb(20,16,16)'); glow(x, X, Y, R * 0.5, gl, 0.15 + 0.1 * S(t));
    for (i = 0; i < N; i++) { var br = st >= 2 ? 0.06 * S(t * 0.9 - i * 0.7) : 0, a = i * TAU / N * 1.0 + i * 0.15, rr = R * (0.5 + 0.08 * i / N + br - 0.15 * pull + 0.55 * open + (st >= 4 ? 0.35 * sp : 0)), pw = R * (0.55 + 0.12 * sn(i)) , ph = R * 0.3;
      x.save(); x.translate(X + C(a) * rr * 0.55, Y + S(a) * rr * 0.55); x.rotate(a + 0.5); x.beginPath(); x.ellipse(0, 0, pw * 0.7, ph, 0, 0, TAU); x.fillStyle = 'rgb(' + (38 + 5 * i) + ',' + (34 + 4 * i) + ',' + (36 + 3 * i) + ')'; x.fill(); x.strokeStyle = rgba([150, 130, 120], 0.55); x.lineWidth = MX(0.7, R * 0.03); x.stroke(); x.restore(); pts.push([X + C(a) * rr * 0.55, Y + S(a) * rr * 0.55]); }
    if (st >= 3) { for (i = 0; i < N; i++) ln(x, pts[i], pts[(i + 1) % N], gl, 0.4 + 0.3 * S(t * 1.2 + i), R * 0.03); if (!lean) for (i = 0; i < 5; i++) { var fa = t * 0.5 + i * 1.3; dia(x, X + C(fa) * R * 1.3, Y + S(fa) * R * 1.1, R * 0.07, fa, 'rgb(60,54,56)', rgba([170, 150, 140], 0.7)); } }
    if (st >= 5 && open > 0.05) pulseRing(x, X, Y, R, open, gl, 1.6);
  }
  function prism(x, X, Y, R, t, o, st) {   // 28 Prism of Creation
    var rx = o.react || 0, sp = spd(o), lean = o.lean, hue = (t * 40) % 360, i, N = 6, al = st >= 5 ? (rx > 0.5 ? (rx - 0.5) / 0.5 : 0) : 0;
    function col(h) { var k = (h % 360) / 60, f = k - Math.floor(k), q = [[255, f * 255, 0], [255 * (1 - f), 255, 0], [0, 255, f * 255], [0, 255 * (1 - f), 255], [f * 255, 0, 255], [255, 0, 255 * (1 - f)]][Math.floor(k) % 6]; return q; }
    var sep = st >= 2 ? 0.25 + (st >= 4 ? 0.3 * sp : 0) : 0, rot = (o.rot || 0) * 0.5 + (st >= 4 ? t * 0.5 : t * 0.1), inner = [];
    glow(x, X, Y, R * 0.95, col(hue), 0.25 + 0.2 * rx);
    if (st >= 2) for (i = 0; i < 4; i++) { var a = rot * 1.3 + i * TAU / 4 + 0.4, rr = R * (0.38 + 0.12 * S(t + i) + 0.4 * al * 0 ) * (1 - 0.3 * al), px = X + C(a) * rr, py = Y + S(a) * rr; inner.push([px, py]); dia(x, px, py, R * 0.2, a, rgba(col(hue + i * 70), 0.6), 'rgba(255,255,255,.7)'); }
    for (i = 0; i < N; i++) { var a0 = rot + i * TAU / N, rr0 = R * (0.62 + sep * 0.9), p = [[X + C(a0 - 0.5) * rr0, Y + S(a0 - 0.5) * rr0], [X + C(a0 + 0.5) * rr0, Y + S(a0 + 0.5) * rr0], [X + C(a0) * rr0 * (0.45 + 0.1 * (i % 2)), Y + S(a0) * rr0 * (0.45 + 0.1 * (i % 2))]]; poly(x, p, 'rgb(' + (12 + 4 * i) + ',' + (10 + 3 * i) + ',' + (18 + 4 * i) + ')', st >= 3 ? rgba(col(hue + i * 60), 0.85) : 'rgba(150,150,180,.55)', MX(0.7, R * 0.03)); }
    if (st < 2) sph(x, X, Y, R * 0.18, rgba(col(hue), 1), rgba(col(hue + 60), 0.4));
    if (st >= 3) for (i = 0; i < inner.length; i++) { var q = inner[(i + 1) % inner.length]; ln(x, inner[i], q, col(hue + i * 90), 0.8, R * 0.03); }
    if (st >= 5 && al > 0.05) { for (i = 0; i < 6; i++) { var ga = i * TAU / 6; ln(x, [X, Y], [X + C(ga) * R * (0.7 + 0.9 * (1 - al)), Y + S(ga) * R * (0.7 + 0.9 * (1 - al))], col(hue + i * 60), 0.85 * al, R * 0.05); } pulseRing(x, X, Y, R, al, col(hue), 1.2); }
  }
  // ======================= MOONLETS =======================
  function moonBase(x, X, Y, R, c0, c1) { sph(x, X, Y, R, c0, c1); x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 1; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.stroke(); }
  function clock(x, X, Y, R, t, o, st) {   // 4 Clockwork Eclipse
    var rx = o.react || 0, gold = [235, 185, 80], i, al = st >= 3 ? (rx > 0.5 ? 1 : sm(rx / 0.5)) : 0, hold = st >= 3 && rx > 0.45 ? 1 : 0;
    moonBase(x, X, Y, R * 0.7, 'rgb(40,38,46)', 'rgb(8,8,12)');
    var a1 = t * 0.5 * (1 - al * 0.9), tilt1 = 0.35 * (1 - al) + 0.05; x.strokeStyle = rgba(gold, 0.9); x.lineWidth = MX(1, R * 0.07); arcE(x, X, Y, R * 1.25, R * 1.25 * (0.5 + 0.5 * (1 - al) + 0.0), a1, a1 + 4.4, 0.2 * (1 - al)); dot(x, X + C(a1) * R * 1.25, Y + S(a1) * R * 1.25 * 0.5, R * 0.07, [255, 230, 160], 1);
    if (st >= 2) { var a2 = -t * 0.8 * (1 - al * 0.9); x.strokeStyle = rgba([255, 215, 140], 0.85); arcE(x, X, Y, R * 1.05, R * 1.05 * (0.9 - 0.4 * (1 - al)), a2, a2 + 4, 1.2 * (1 - al)); for (i = 0; i < 4; i++) { var ma = t * (1 + 0.3 * i) + i * 1.6; dot(x, X + C(ma) * R * 1.05, Y + S(ma) * R * 1.05 * 0.8 * (0.9 - 0.4 * (1 - al)) * 1.0, R * 0.045, [255, 240, 190], 0.5 + 0.5 * S(t * 3 + i)); } dot(x, X + C(a1 + 4.4) * R * 1.25, Y + S(a1 + 4.4) * R * 1.25 * 0.5, R * 0.05, [255, 210, 120], 0.9); }
    if (st >= 3 && al > 0.05) { glow(x, X, Y, R * 1.7, [255, 220, 150], 0.45 * al + (hold ? 0.15 : 0)); x.strokeStyle = rgba([255, 240, 200], 0.9 * al); x.lineWidth = MX(1, R * 0.05); x.beginPath(); x.arc(X, Y, R * 0.78, 0, TAU); x.stroke(); }
  }
  function observ(x, X, Y, R, t, o, st) {   // 9 The Wandering Observatory
    var rx = o.react || 0, lean = o.lean, bl = [150, 200, 255], i, al = st >= 5 ? (rx > 0.5 ? 1 : sm(rx / 0.5)) : 0;
    moonBase(x, X, Y, R * 0.72, 'rgb(70,78,96)', 'rgb(14,16,24)'); for (i = 0; i < 6; i++) dot(x, X + (sn(i) - 0.5) * R * 0.9, Y + (sn(i + 8) - 0.5) * R * 0.9, R * 0.04, [255, 230, 170], 0.5 + 0.4 * S(t * 2 + i));
    if (st >= 2) { var a = t * 0.7 * (1 - 0.8 * al); x.strokeStyle = rgba(bl, 0.8); x.lineWidth = MX(1, R * 0.05); arcE(x, X, Y, R * 1.2, R * 0.55, a, a + 3.8, 0.4 * (1 - al)); for (i = 0; i < 3; i++) dot(x, X + C(a + i * 1.1) * R * 1.2, Y + S(a + i * 1.1) * R * 0.55, R * 0.05, [255, 255, 255], 0.9); }
    if (st >= 3) { var ta = -t * 0.5; x.strokeStyle = rgba([230, 200, 140], 0.85); x.lineWidth = MX(1, R * 0.05); x.beginPath(); x.arc(X, Y, R * 0.95, ta, ta + 1.2); x.stroke(); var lx = X + C(t * 0.9) * R * 0.2, ly = Y - R * 0.72; x.save(); x.translate(X, Y - R * 0.72); x.rotate(S(t * 0.8) * 0.9); poly(x, [[-R * 0.05, 0], [R * 0.05, 0], [R * 0.08, -R * 0.3], [-R * 0.08, -R * 0.3]], 'rgb(30,36,52)', rgba([230, 240, 255], 0.8), 0.8); ln(x, [0, -R * 0.3], [0, -R * 1.1], bl, 0.25 + 0.2 * rx, 1); x.restore(); var bq = (t * 0.4) % 1; ln(x, [X - R * 1.3, Y - R * 0.4 + bq * R * 0.8], [X + R * 1.3, Y - R * 0.4 + bq * R * 0.8], bl, 0.4, 1); }
    if (st >= 4) { var N = lean ? 2 : 4, pts = []; for (i = 0; i < N; i++) { var sa = t * (0.6 + 0.1 * i) + i * TAU / N, sr = R * (1.5 - 0.5 * al); pts.push([X + C(sa) * sr, Y + S(sa) * sr * 0.8]); dia(x, pts[i][0], pts[i][1], R * 0.09, sa, 'rgb(40,48,70)', rgba(bl, 0.9)); } var lk = (S(t * 0.7) > 0.5 || al > 0.3) ? 1 : 0; if (lk) for (i = 0; i < N; i++) ln(x, pts[i], pts[(i + 1) % N], bl, 0.55 * (al > 0.3 ? 1 : 0.6), 1); }
    if (st >= 5 && al > 0.05) { glow(x, X, Y, R * 2.1, bl, 0.35 * al); x.strokeStyle = rgba([255, 255, 255], 0.8 * al); x.lineWidth = MX(1, R * 0.05); x.beginPath(); x.ellipse(X, Y, R * 1.45, R * 1.45 * 0.8, 0, 0, TAU); x.stroke(); }
  }
  function halo(x, X, Y, R, t, o, st) {   // 23 Crystal Halo
    var rx = o.react || 0, lean = o.lean, ice = [190, 230, 255], N = lean ? 5 : 8, i, ex = st >= 3 ? sm(rx * 1.4) : 0, pts = [];
    moonBase(x, X, Y, R * 0.6, 'rgb(46,50,62)', 'rgb(8,10,14)');
    for (i = 0; i < N; i++) { var a = t * (0.6 - 0.3 * ex) + i * TAU / N + 0.2 * sn(i), rr = R * (1.0 + 0.1 * sn(i + 4) + 0.5 * ex), sz = R * (0.1 + 0.07 * sn(i + 9)), lit = st >= 3 && ((t * 3 - i * 0.5) % 4 + 4) % 4 < 0.6 * (rx > 0.1 ? 4 : 0); pts.push([X + C(a) * rr, Y + S(a) * rr * (0.9 - 0.2 * ex)]); dia(x, pts[i][0], pts[i][1], sz * (1 + 0.5 * (lit ? 1 : 0)), a * 2 + i, rgba(ice, lit ? 0.95 : 0.5), 'rgba(255,255,255,.9)'); }
    if (st >= 2) for (i = 0; i < N; i++) ln(x, pts[i], pts[(i + 1) % N], ice, 0.35 + 0.25 * ex, 1);
    if (st >= 3 && ex > 0.1) { x.strokeStyle = rgba(ice, 0.55 * ex); x.lineWidth = MX(1, R * 0.05); x.beginPath(); x.arc(X, Y, R * 1.5, 0, TAU); x.stroke(); }
  }
  function garden(x, X, Y, R, t, o, st) {   // 31 The Garden Moon
    var rx = o.react || 0, lean = o.lean, gr = [140, 255, 190], i, bloom = st >= 5 ? sm(rx * 1.3) : 0, sw = st >= 4 ? 0.12 * S(t * 0.6) : 0;
    moonBase(x, X, Y, R * 0.72, 'rgb(36,50,46)', 'rgb(6,12,10)');
    var nb = st === 1 ? 3 : 7; for (i = 0; i < nb; i++) { var base = -Math.PI / 2 + (i - (nb - 1) / 2) * (st === 1 ? 0.5 : 0.36) + sw * (i - nb / 2) * 0.5 + bloom * (i - nb / 2) * 0.12, len = R * (st === 1 ? 0.45 : 0.85) * (1 + 0.35 * bloom), bx = X + C(base) * R * 0.7, by = Y + S(base) * R * 0.7, grow = st === 1 ? 1 : MN(1, 0.4 + 0.6 * sm((t % 8) / 2 + 0.5));
      var ex = bx + C(base) * len * grow, ey = by + S(base) * len * grow; ln(x, [bx, by], [ex, ey], gr, 0.7, MX(1, R * 0.05)); if (st >= 2) { var mx = (bx + ex) / 2, my = (by + ey) / 2, ba = base + (i % 2 ? 0.7 : -0.7); ln(x, [mx, my], [mx + C(ba) * len * 0.35, my + S(ba) * len * 0.35], gr, 0.6, MX(0.8, R * 0.035)); dot(x, mx + C(ba) * len * 0.35, my + S(ba) * len * 0.35, R * 0.04, [255, 255, 255], 0.9 * (0.4 + bloom)); } dot(x, ex, ey, R * 0.065, [220, 255, 235], 0.5 + 0.5 * (st >= 5 ? bloom : 1)); }
    if (st >= 3 && !lean) for (i = 0; i < 6; i++) { var pa = t * 0.6 + i * 1.05, pr = R * (1.15 + 0.25 * bloom + 0.1 * S(i)); poly(x, [[X + C(pa) * pr, Y + S(pa) * pr * 0.85], [X + C(pa) * pr + 3, Y + S(pa) * pr * 0.85 - 3], [X + C(pa) * pr + 6, Y + S(pa) * pr * 0.85]], rgba([255, 190, 220], 0.8), null); }
    if (st >= 5 && bloom > 0.1 && !lean) for (i = 0; i < 10; i++) { var qa = i * 0.63, qr = R * (0.9 + 1.2 * (1 - rx)) * (0.6 + sn(i)); dot(x, X + C(qa) * qr, Y + S(qa) * qr, R * 0.04, [255, 210, 235], rx); }
  }
  function crown(x, X, Y, R, t, o, st) {   // 32 The Broken Crown
    var rx = o.react || 0, lean = o.lean, gold = [240, 200, 100], i, as = st >= 5 ? sm(rx * 1.3) : 0, N = 7, pts = [];
    moonBase(x, X, Y, R * 0.62, 'rgb(40,38,48)', 'rgb(8,8,12)');
    for (i = 0; i < N; i++) {
      var home = -Math.PI * (0.15 + 0.7 * i / (N - 1)), layer = st >= 2 ? (i % 2) : 0, ang = st >= 2 ? t * (layer ? -0.5 : 0.5) + i * 0.9 : home, a = ang * (1 - as) + home * as, rr = R * (1.0 + 0.25 * layer * (1 - as) + (st >= 4 ? 0.12 * S(t * 0.8 + i) : 0)), tilt = st >= 4 ? 0.4 + 0.3 * S(t * 0.5) : 1, px = X + C(a) * rr, py = Y + S(a) * rr * (as > 0 ? 1 : tilt);
      if (as === 0 && Math.hypot(px - X, py - Y) < R * 0.7) { var k = R * 0.7 / (Math.hypot(px - X, py - Y) || 1); px = X + (px - X) * k; py = Y + (py - Y) * k; }
      pts.push([px, py]); var lit = as > 0 && (as * 1.1 - (1 - i / N) * 0.3) > 0.3; x.save(); x.translate(px, py); x.rotate(Math.atan2(py - Y, px - X) + Math.PI / 2); poly(x, [[-R * 0.1, R * 0.1], [R * 0.1, R * 0.1], [0, -R * 0.28]], lit ? rgba(gold, 0.95) : 'rgb(24,22,28)', rgba(gold, 0.75), MX(0.7, R * 0.03)); x.restore(); }
    if (st >= 3 && as < 0.5) { for (i = 0; i < N; i++) ln(x, pts[i], pts[(i + 2) % N], gold, 0.3, 1); if (!lean) for (i = 0; i < 4; i++) { var fa = t * 0.9 + i * 1.6; dot(x, X + C(fa) * R * 1.12, Y + S(fa) * R * 1.0, R * 0.035, [255, 240, 190], 0.8); } }
    if (as > 0.5) glow(x, X, Y - R * 0.5, R * 1.3, gold, 0.3 * as);
  }
  // ======================= ROCKETS (hull space 46 x 84, nose up, engine at y 72-84) =======================
  var OPEN = {};
  function openAmt(id, t, o) { var g = OPEN[id] || (OPEN[id] = { last: 0, since: 0 }), n = performance.now(); if (n - g.last > 400) g.since = n; g.last = n; if (o && o.show) return sm(0.5 + 0.5 * S(t * 0.9)); return sm((n - g.since) / 900); }
  var BODY = [[23, 0], [31, 22], [30, 66], [26, 80], [20, 80], [16, 66], [15, 22]];
  function hullBody(x, fill, edge, w) { poly(x, BODY, fill || 'rgb(14,14,20)', edge || 'rgba(255,255,255,.45)', w || 1); }
  function harrier(x, t, o, st) {
    var op = openAmt('lg_harrier', t, o), gold = [240, 200, 100], i;
    [-1, 1].forEach(function (sg) { var spread = 2 + 18 * op, ex = 23 + sg * (8 + spread), ey = 52 + 16 * op; poly(x, [[23 + sg * 6, 38], [ex, ey - (st >= 1 ? 0 : 0)], [23 + sg * (6 + spread * 0.3), 66], [23 + sg * 5, 62]], 'rgb(20,18,22)', rgba(gold, 0.85), 1); if (st >= 2) for (i = 0; i < 4; i++) { var u = ((t * 1.2 + i * 0.25) % 1) * op; dot(x, 23 + sg * (6 + (ex - 23 - sg * 6) * 0 + (spread + 2) * u), 38 + (ey - 38) * u, 1.2, [255, 235, 170], 0.9 * op); } });
    hullBody(x, 'rgb(16,14,20)', rgba(gold, 0.8), 1); ln(x, [23, 6], [23, 70], gold, 0.4, 0.8); if (st >= 3 && op > 0.3) { x.save(); x.globalCompositeOperation = 'lighter'; [-1, 1].forEach(function (sg) { x.strokeStyle = rgba([255, 220, 140], 0.5 * op); x.lineWidth = 1.2; x.beginPath(); x.arc(23, 80, 10 + 6 * op, sg > 0 ? -0.2 : Math.PI - 1.2, sg > 0 ? 1.2 : Math.PI + 0.2); x.stroke(); x.beginPath(); x.arc(23, 82, 16 + 8 * op, sg > 0 ? 0.1 : Math.PI - 1.0, sg > 0 ? 1.0 : Math.PI - 0.1); x.stroke(); }); x.restore(); }
  }
  function sovereign(x, t, o, st) {
    var op = openAmt('my_sovereign', t, o), c = [190, 170, 255], i, ln0 = [255, 225, 150];
    if (st >= 2) [-1, 1].forEach(function (sg) { for (i = 0; i < (st >= 4 ? 3 : 2); i++) { var sp = op * (st >= 4 ? 1.25 : 1), ex = 23 + sg * (10 + 9 * i * sp + 5 * sp), ey = 50 + 6 * i; poly(x, [[23 + sg * 6, 36 + 6 * i], [ex, ey + 8], [23 + sg * 8, 66 - 2 * i]], 'rgb(18,16,28)', rgba(c, 0.7), 0.8); if (op > 0.4) ln(x, [23 + sg * 7, 44 + 5 * i], [ex - sg * 2, ey + 5], ln0, 0.6 * op, 0.8); } });
    hullBody(x, 'rgb(12,12,18)', rgba(c, 0.8), 1); poly(x, [[23, 0], [26, 14], [20, 14]], 'rgb(30,28,44)', rgba(c, 0.6), 0.7);
    if (st >= 3) { x.save(); x.translate(23, 74); for (i = 0; i < 2; i++) { x.save(); x.rotate(t * (i ? -1.4 : 1.1)); x.strokeStyle = rgba(i ? [255, 225, 150] : c, 0.8); x.lineWidth = 1; x.beginPath(); x.ellipse(0, 0, 11 + 3 * op * (st >= 4 ? 1 : 0) + 3 * i, 4 + 1 * op, 0, 0, TAU); x.stroke(); dot(x, 11 + 3 * i, 0, 1.2, [255, 255, 255], 0.9); x.restore(); } x.restore(); }
    if (st >= 5) { var k = op; [-1, 1].forEach(function (sg, j) { for (i = 0; i < 3; i++) { var fx = 23 + sg * (22 + 4 * i) * (1 - 0.35 * (1 - k)) , fy = 24 + 18 * i + 2 * S(t * 2 + i + j); poly(x, [[fx, fy - 5], [fx + 3, fy], [fx, fy + 5], [fx - 3, fy]], 'rgb(24,22,40)', rgba(ln0, 0.8), 0.7); ln(x, [23 + sg * 7, 30 + 18 * i], [fx - sg * 2, fy], ln0, 0.5, 0.7); } }); }
  }
  function starbreaker(x, t, o, st) {
    var op = openAmt('lg_starbreaker', t, o), bl = [90, 170, 255], i;
    poly(x, [[23, 0], [33, 18], [34, 62], [28, 82], [18, 82], [12, 62], [13, 18]], 'rgb(50,56,66)', 'rgba(200,215,235,.8)', 1); poly(x, [[23, 0], [28, 14], [18, 14]], 'rgb(80,88,102)', 'rgba(255,255,255,.7)', 0.8); poly(x, [[23, 8], [30, 24], [16, 24]], 'rgba(40,46,56,.9)', 'rgba(200,215,235,.5)', 0.6);
    for (i = 0; i < 4; i++) ln(x, [14 + 0, 30 + 9 * i], [32, 30 + 9 * i], bl, 0.45, 0.7);
    if (st >= 2) { x.save(); x.translate(23, 76); for (i = 0; i < 4; i++) { var a = (t * 1.5 * (st === 2 ? 1 : 0.4)) + i * Math.PI / 2, spread = st >= 3 ? 8 + 9 * op : 6; x.save(); x.rotate(a); poly(x, [[spread - 2, -2], [spread + 6, 0], [spread - 2, 2]], 'rgb(60,66,78)', rgba(bl, 0.9), 0.7); x.restore(); } if (st >= 3) { x.strokeStyle = rgba([150, 210, 255], 0.9 * op); x.lineWidth = 1.2; x.beginPath(); x.ellipse(0, 0, 14 + 6 * op, 4 + 2 * op, 0, 0, TAU); x.stroke(); } x.restore(); }
  }
  function phoenix(x, t, o, st) {
    var op = openAmt('lg_emberphoenix', t, o), cu = [230, 130, 60], i;
    [-1, 1].forEach(function (sg) { var nf = 3 + (st >= 3 ? 1 : 0); for (i = 0; i < nf; i++) { var sp = (0.35 + 0.65 * op) * (st >= 3 ? 1.25 : 1), ang = (0.25 + 0.3 * i) * sp, len = 26 + 6 * i + 6 * (st >= 3 ? op : 0), bx = 23 + sg * 5, by = 44 + 6 * i; poly(x, [[bx, by], [bx + sg * C(ang) * len * 0.5, by + S(ang + 0.2) * len * 0.5 - 8 * op], [bx + sg * C(ang) * len, by + len * S(ang) * 0.4 + 6], [bx + sg * 4, by + 10]], 'rgb(' + (110 - 10 * i) + ',50,24)', rgba([255, 170, 90], 0.6 + 0.2 * (i / nf)), 0.7); dot(x, bx + sg * C(ang) * len, by + len * S(ang) * 0.4 + 6, 1.3, [255, 210, 130], 0.9); } });
    hullBody(x, 'rgb(14,12,12)', rgba(cu, 0.8), 1); poly(x, [[23, 6], [27, 22], [19, 22]], 'rgb(60,30,20)', rgba(cu, 0.7), 0.7);
  }
  function weaver(x, t, o, st) {
    var op = openAmt('my_weaver', t, o), c = [170, 200, 255], i, pts = [];
    hullBody(x, 'rgb(10,12,22)', rgba(c, 0.7), 1); glow(x, 23, 70, 8, [255, 230, 170], 0.7);
    if (st >= 2) [-1, 1].forEach(function (sg) { var big = st >= 5 ? 1.35 : 1, pr = []; for (i = 0; i < 4; i++) { var u = i / 3, px = 23 + sg * (6 + (10 + 8 * op) * big * Math.sin(u * 1.5 + 0.3) + 4 * u), py = 24 + u * 46 * (0.6 + 0.4 * op); pr.push([px, py]); } x.strokeStyle = rgba(c, 0.7); x.lineWidth = 0.9; x.beginPath(); pr.forEach(function (p, k) { k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); pr.forEach(function (p, k) { dot(x, p[0], p[1], 1.4 + (k % 2) * 0.4, [255, 240, 200], 0.9); pts.push(p); }); });
    if (st >= 3) { for (i = 0; i < pts.length; i++) { var j = (i + 1 + Math.floor(t * 0.7) % 3) % pts.length; ln(x, pts[i], pts[j], [200, 220, 255], 0.35, 0.6); } }
    if (st >= 5) { var cs = [[-26, 16], [-30, 36], [-22, 56], [-34, 70], [26, 16], [30, 36], [22, 56], [34, 70]]; cs.forEach(function (p, k) { var q = [23 + p[0] * op, p[1] + 6]; dot(x, q[0], q[1], 1.5, [255, 240, 200], 0.9 * op); if (k % 4) { var p2 = cs[k - 1]; ln(x, q, [23 + p2[0] * op, p2[1] + 6], [200, 220, 255], 0.5 * op, 0.7); } }); }
  }
  function eclipseV(x, t, o, st) {
    var op = openAmt('my_eclipse', t, o), sv = [200, 205, 215], i;
    var sec = st >= 3 ? 3 + 9 * op * (st >= 4 ? 1.3 : 1) : 0, cl = st >= 5 ? 1.4 : 1;
    [[-1, 0], [1, 0], [0, 1]].forEach(function (d, k) { var off = sec * (k === 2 ? 0.8 : 1); x.save(); x.translate(d[0] * off, (k === 2 ? 10 * op * (st >= 4 ? 1 : 0.5) : 0) + off * (st >= 4 ? 0.6 : 0)); var pts = k === 2 ? [[23, 44], [31, 78], [15, 78]] : d[0] < 0 ? [[23, 0], [15, 22], [14, 66], [20, 62], [22, 24]] : [[23, 0], [31, 22], [32, 66], [26, 62], [24, 24]]; poly(x, pts, 'rgb(18,18,22)', rgba(sv, 0.85), 0.9); x.restore(); });
    var sy = 44; sph(x, 23, sy, 7 * cl, 'rgb(36,36,44)', 'rgb(0,0,0)'); if (st >= 2) { x.save(); x.translate(23, sy); x.rotate(t * 0.9); x.strokeStyle = rgba([235, 240, 255], 0.9); x.lineWidth = 1; var tl = st >= 4 ? 0.7 * op : 0; x.beginPath(); x.ellipse(0, 0, 12 * cl, (3.5 + 6 * tl) * cl, tl, 0, TAU); x.stroke(); x.restore(); }
    if (st >= 5) { x.save(); x.translate(23, sy); x.rotate(-t * 0.4); x.strokeStyle = rgba([200, 210, 255], 0.35); x.lineWidth = 0.8; x.beginPath(); x.ellipse(0, 0, 19, 6, 0.5, 0, TAU); x.stroke(); x.restore(); }
  }
  var HULL = { lg_harrier: harrier, my_sovereign: sovereign, lg_starbreaker: starbreaker, lg_emberphoenix: phoenix, my_weaver: weaver, my_eclipse: eclipseV };
  var RK = {   // engine colour, flame kind, trail kind
    lg_harrier: { c: [255, 215, 130], tr: 'twin' }, my_sovereign: { c: [200, 180, 255], tr: 'geo' }, lg_starbreaker: { c: [90, 170, 255], tr: 'seg' }, lg_emberphoenix: { c: [255, 140, 60], tr: 'feather' }, my_weaver: { c: [190, 215, 255], tr: 'stars' }, my_eclipse: { c: [220, 225, 240], tr: 'ecl' }
  };
  function stOf(id, o) { return (o && o.stage) || cur(id); }
  function rocketFlame(x, id, fl, t, o) {
    var r = RK[id], c = r.c, L1 = fl * (0.9 + 0.2 * S(t * 40)), age = o && o.age != null ? o.age : 9, ign = age < 0.5 ? 0.45 + age : 1; L1 *= ign; x.save(); x.globalCompositeOperation = 'lighter';
    function tg(ox, w, len, col, core) { var g = x.createLinearGradient(0, 72, 0, 72 + len); g.addColorStop(0, rgba(core || [255, 255, 255], 0.95)); g.addColorStop(0.4, rgba(col, 0.8)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(ox - w, 72); x.quadraticCurveTo(ox - w * 0.6, 72 + len * 0.5, ox, 72 + len); x.quadraticCurveTo(ox + w * 0.6, 72 + len * 0.5, ox + w, 72); x.fill(); }
    tg(23, 3.4, L1, c, [255, 250, 235]); if (r.tr === 'twin') { tg(14, 1.2, L1 * 0.7, [255, 190, 90]); tg(32, 1.2, L1 * 0.7, [255, 190, 90]); } if (r.tr === 'feather') { tg(18, 2, L1 * 0.8, [255, 120, 50]); tg(28, 2, L1 * 0.8, [255, 120, 50]); } glow(x, 23, 75, 8 * ign, c, 0.4); x.restore();
  }
  function rocketTrail(x, id, pts, t, H, o) {
    if (!pts || pts.length < 3) return; var r = RK[id], c = r.c, n = pts.length, st = stOf(id, o), K = Math.min(n, 26); x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    function dir(i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, L1 = Math.hypot(dx, dy) || 1; return [dx / L1, dy / L1]; }
    function line(w0, col, al, off, curve) { for (var k = 1; k < K; k++) { var u = k / K, d = dir(k), p0 = pts[k - 1], q = pts[k], o1 = (off || 0) * (1 + (curve ? S(k * 0.4 + t * 2) * 0.5 : 0)); x.strokeStyle = rgba(col, al * (1 - u)); x.lineWidth = MX(0.5, H * w0 * (1 - u)); x.beginPath(); x.moveTo(p0.x - d[1] * o1 * (k - 1) / K, p0.y + d[0] * o1 * (k - 1) / K); x.lineTo(q.x - d[1] * o1 * k / K, q.y + d[0] * o1 * k / K); x.stroke(); } }
    if (r.tr === 'twin') { line(0.1, c, 0.8, 0); if (st >= 3) { line(0.05, [255, 200, 120], 0.7, H * 0.35, 1); line(0.05, [255, 200, 120], 0.7, -H * 0.35, 1); } }
    else if (r.tr === 'geo') { line(0.07, c, 0.6, 0); if (st >= 4) for (var k = 3; k < K; k += 3) { var d = dir(k), a = S(k + t) * H * 0.4; dia(x, pts[k].x - d[1] * a, pts[k].y + d[0] * a, H * 0.07, k, rgba(c, 0.8 * (1 - k / K)), null); dot(x, pts[k].x + d[1] * a, pts[k].y - d[0] * a, H * 0.03, [255, 255, 255], 0.8 * (1 - k / K)); } }
    else if (r.tr === 'seg') { for (var k2 = 1; k2 < K; k2 += 2) { var u2 = k2 / K, d2 = dir(k2), p = pts[k2]; x.strokeStyle = rgba(c, 0.85 * (1 - u2)); x.lineWidth = MX(0.6, H * 0.1 * (1 - u2)); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - d2[0] * -H * 0.12, p.y - d2[1] * -H * 0.12); x.stroke(); } }
    else if (r.tr === 'feather') { line(0.06, c, 0.6, 0); for (var k3 = 2; k3 < K; k3 += 3) { var d3 = dir(k3), s3 = (k3 % 2 ? 1 : -1) * H * 0.18; poly(x, [[pts[k3].x, pts[k3].y], [pts[k3].x - d3[1] * s3, pts[k3].y + d3[0] * s3], [pts[k3].x + d3[0] * H * 0.15 - d3[1] * s3 * 1.4, pts[k3].y + d3[1] * H * 0.15 + d3[0] * s3 * 1.4]], rgba([255, 150, 70], 0.55 * (1 - k3 / K)), null); } }
    else if (r.tr === 'stars') { var keep = MN(K, st >= 4 ? K : 10), sp = []; for (var k4 = 2; k4 < keep; k4 += 3) { var d4 = dir(k4), a4 = S(k4 * 1.7) * H * 0.35; sp.push([pts[k4].x - d4[1] * a4, pts[k4].y + d4[0] * a4, 1 - k4 / keep]); } sp.forEach(function (q, i) { dot(x, q[0], q[1], H * 0.04, [255, 245, 215], 0.9 * q[2]); if (i) ln(x, [sp[i - 1][0], sp[i - 1][1]], [q[0], q[1]], [190, 215, 255], 0.4 * q[2], 0.8); }); }
    else { line(0.06, c, 0.5, 0); if (st >= 4) { for (var k5 = 1; k5 < K; k5++) { var u5 = k5 / K, d5 = dir(k5), tl = 0.5 * (1 - u5); x.strokeStyle = rgba([210, 215, 235], 0.5 * (1 - u5)); x.lineWidth = 1; x.beginPath(); x.ellipse(pts[k5].x, pts[k5].y, H * 0.12 * (1 + u5), H * 0.12 * (1 + u5) * 0.4, Math.atan2(d5[1], d5[0]) + tl, 0, TAU); x.stroke(); k5 += 3; } } }
    x.restore();
  }
  // ======================= PORTALS (local frame, ellipse L x th) =======================
  function ea(x, L, th, a0, a1, k) { x.beginPath(); var n = MX(4, Math.ceil(Math.abs(a1 - a0) * 8)); for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; i ? x.lineTo(C(a) * L * (k || 1), S(a) * th * (k || 1)) : x.moveTo(C(a) * L * (k || 1), S(a) * th * (k || 1)); } x.stroke(); }
  function gilded(x, L, th, t, e, col, st) {   // 5
    var gold = [240, 195, 90], N = 10, i, dk = [10, 8, 6]; x.fillStyle = 'rgba(6,5,10,.85)'; x.beginPath(); x.ellipse(0, 0, L * 0.92, th * 0.92, 0, 0, TAU); x.fill();
    for (i = 0; i < N; i++) { var a0 = i * TAU / N, near = MX(0, MN(1, e * 1.6 - (0.5 - 0.5 * C(a0)) * 0.5 * (i % 2 ? 1 : 0.6))), tw = st >= 3 ? 0.45 * near : 0, k = 1 - 0.1 * near, fl = 0.06 * S(t + i); x.save(); x.translate(C(a0 + 0.15) * L * (1 + fl), S(a0 + 0.15) * th * (1 + fl)); x.rotate(tw); x.translate(-C(a0 + 0.15) * L * (1 + fl), -S(a0 + 0.15) * th * (1 + fl)); x.strokeStyle = rgba(gold, 0.9); x.lineWidth = MX(1, th * 0.38); x.lineCap = 'round'; ea(x, L * (1 + fl) * k, th * (1 + fl) * k, a0, a0 + TAU / N * 0.7); x.restore(); }
    if (st >= 2) { for (i = 0; i < 6; i++) { var u = (t * 0.3 + i / 6) % 1; dot(x, C(i * 2.1 + t * 0.2) * L * (0.9 - 0.8 * u), S(i * 2.1 + t * 0.2) * th * (0.9 - 0.8 * u), MX(0.8, th * 0.12), [255, 240, 200], 0.8 * (1 - u)); } var tr = (t * 1.3) % TAU; dot(x, C(tr) * L, S(tr) * th, MX(1, th * 0.22), [255, 250, 220], 0.95); }
    if (st >= 3 && e > 0.05) { x.strokeStyle = rgba([255, 235, 170], 0.7 * e); x.lineWidth = MX(1, th * 0.25 * e); x.beginPath(); x.ellipse(0, 0, L * (0.2 + 0.9 * (1 - e)), th * (0.2 + 0.9 * (1 - e)), 0, 0, TAU); x.stroke(); }
  }
  function infobs(x, L, th, t, e, col, st) {   // 10
    var i; x.save(); x.beginPath(); x.ellipse(0, 0, L * 0.9, th * 0.9, 0, 0, TAU); x.clip(); x.fillStyle = '#02020a'; x.fillRect(-L, -th, L * 2, th * 2);
    var layers = st >= 3 ? [[0.1, 0.4], [0.25, 0.7], [0.55, 1]] : [[0.2, 0.6]]; layers.forEach(function (lyr, li) { for (i = 0; i < 14; i++) { var u = ((t * lyr[0] * 0.2 + sn(i + li * 20)) % 1); dot(x, (sn(i * 3 + li) - 0.5) * L * 2 * (1 - 0.6 * u * (st >= 5 ? 1 : 0)), (sn(i * 7 + li) - 0.5) * th * 2, MX(0.4, th * 0.08 * lyr[1]), [200, 220, 255], 0.3 + 0.6 * lyr[1]); } });
    if (st >= 3) { x.strokeStyle = rgba(col, 0.6); x.lineWidth = MX(0.6, th * 0.1); x.beginPath(); x.ellipse(0, 0, L * 0.25, th * 0.25, t * 0.2, 0, TAU); x.stroke(); dot(x, 0, 0, MX(0.8, th * 0.14), [255, 240, 200], 0.9); }
    if (st >= 5 && e > 0.05) { x.strokeStyle = rgba([220, 235, 255], 0.7 * e); x.lineWidth = MX(0.8, th * 0.15); x.beginPath(); x.ellipse(0, 0, L * 0.9 * (1 - e), th * 0.9 * (1 - e), 0, 0, TAU); x.stroke(); }
    x.restore(); var al = st >= 4 ? sm(e * 1.5) : 0;
    if (st >= 2) for (i = 0; i < 3; i++) { x.strokeStyle = rgba(mixc([190, 200, 255], col, 0.3), 0.8); x.lineWidth = MX(0.8, th * 0.2); var a0 = t * (0.5 + 0.2 * i) * (i % 2 ? -1 : 1) * (1 - al * 0.8) + i * 2 + (al ? i * 0.6 * (1 - al) : 0), tl = (1 - al) * 0.5 * i; x.save(); x.rotate(tl * 0.3); ea(x, L * (0.98 + 0.05 * i), th * (0.98 + 0.05 * i), a0, a0 + 1.9); x.restore(); }
    x.strokeStyle = 'rgba(210,220,255,.55)'; x.lineWidth = MX(1, th * 0.25); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.stroke();
  }
  function ashen(x, L, th, t, e, col, st) {   // 24
    var i, N = 9; x.fillStyle = 'rgba(40,14,6,.55)'; x.beginPath(); x.ellipse(0, 0, L * 0.9, th * 0.9, 0, 0, TAU); x.fill();
    for (i = 0; i < N; i++) { var a0 = i * TAU / N + (st >= 2 ? S(t * 0.2 + i) * 0.06 : 0), fl = MX(0, e * 1.3 - (i % 3) * 0.2) * (st >= 3 ? 1 : 0); x.strokeStyle = 'rgb(' + (24 + 4 * i) + ',22,24)'; x.lineWidth = MX(1.4, th * 0.55); x.lineCap = 'butt'; ea(x, L, th, a0, a0 + TAU / N * 0.9); x.strokeStyle = rgba([255, 110 + 90 * fl, 40], 0.55 + 0.45 * MN(1, fl + 0.2 * S(t * 2 + i))); x.lineWidth = MX(0.7, th * 0.14); ea(x, L, th, a0 + TAU / N * 0.9, a0 + TAU / N * 1.0 + 0.04); }
    if (st >= 2) for (i = 0; i < 7; i++) { var u = ((t * 0.3 + sn(i) ) % 1); dot(x, C(i * 0.9) * L * 1.02, S(i * 0.9) * th * 1.02 - u * th * 1.4, MX(0.6, th * 0.09), [255, 160, 70], 0.9 * (1 - u)); }
    if (st >= 3 && e > 0.05) for (i = 0; i < 14; i++) { var sa = i * TAU / 14; dot(x, C(sa) * L * (1 + 0.5 * (1 - e)), S(sa) * th * (1 + 1.2 * (1 - e)), MX(0.6, th * 0.1), [255, 200, 110], e); }
  }
  function frostM(x, L, th, t, e, col, st) {   // 25
    var i, N = 11; x.save(); x.beginPath(); x.ellipse(0, 0, L * 0.9, th * 0.9, 0, 0, TAU); x.clip(); var g = x.createLinearGradient(-L, -th, L, th); g.addColorStop(0, 'rgba(70,100,140,.45)'); g.addColorStop(1, 'rgba(20,30,50,.6)'); x.fillStyle = g; x.fillRect(-L, -th, L * 2, th * 2); for (i = 0; i < 8; i++) dot(x, (sn(i) - 0.5) * L * 1.6, (sn(i + 5) - 0.5) * th * 1.6, MX(0.4, th * 0.07), [220, 235, 255], 0.35);
    if (st >= 3 && e > 0.05) { x.strokeStyle = rgba([220, 240, 255], 0.7 * e); x.lineWidth = MX(0.7, th * 0.12); for (i = 1; i <= 3; i++) { x.beginPath(); x.ellipse(0, 0, L * 0.9 * (1 - e) * i / 3 + 0.1, th * 0.9 * (1 - e) * i / 3 + 0.1, 0, 0, TAU); x.stroke(); } } x.restore();
    var fr = st >= 2 ? 0.5 + 0.5 * S(t * 0.6) : 0;
    for (i = 0; i < N; i++) { var a0 = i * TAU / N, w = 0.5 + 0.5 * sn(i + 3), lit = st >= 3 ? e : 0; poly(x, [[C(a0) * L * 1.1, S(a0) * th * 1.5], [C(a0 + 0.3) * L * (0.95 - 0.1 * w), S(a0 + 0.3) * th * (0.95 - 0.1 * w)], [C(a0 + 0.55) * L * 1.1, S(a0 + 0.55) * th * 1.5]], rgba([150, 200, 245], 0.45 + 0.4 * lit), rgba([235, 248, 255], 0.9), MX(0.6, th * 0.1)); if (st >= 2) { ln(x, [C(a0 + 0.3) * L * 0.95, S(a0 + 0.3) * th * 0.95], [C(a0 + 0.3) * L * (0.95 - 0.3 * fr), S(a0 + 0.3) * th * (0.95 - 0.3 * fr)], [230, 245, 255], 0.7, MX(0.5, th * 0.07)); } }
  }
  function cosmos(x, L, th, t, e, col, st) {   // 33
    var i, N = 9, cp = e; x.save(); x.beginPath(); x.ellipse(0, 0, L * 0.9, th * 0.9, 0, 0, TAU); x.clip(); x.fillStyle = '#03030c'; x.fillRect(-L, -th, L * 2, th * 2);
    if (st >= 3) [[0.15, 0.4], [0.3, 0.7], [0.6, 1]].forEach(function (lyr, li) { for (i = 0; i < 12; i++) dot(x, ((sn(i + li * 9) - 0.5) * 2 * L + (t * lyr[0] * L * 0.2) % (L * 2) + L * 4) % (L * 2) - L, (sn(i * 5 + li) - 0.5) * th * 2 + (st >= 4 ? S(t * 2 - i) * th * 0.2 * cp : 0), MX(0.4, th * 0.08 * lyr[1]), [210, 225, 255], 0.3 + 0.6 * lyr[1]); }); x.restore();
    for (i = 0; i < N; i++) { var a = i * TAU / N + 0.3 * sn(i), gap = st >= 2 ? 0 : 0.35, k = 1 - (st >= 4 ? 0.25 * cp : 0), r0 = (0.95 + 0.12 * sn(i + 5)) * k, dx = C(a) * L * r0, dy = S(a) * th * r0 * 1.0; if (st === 1) { dx *= 1.15; dy *= 1.4; } shardAt(x, dx, dy, a + Math.PI / 2 + (st >= 4 ? 0.8 * cp : 0), MX(1.5, th * (0.55 + 0.3 * sn(i + 2))), MX(1, th * 0.25), 'rgb(18,16,30)', rgba(mixc([190, 160, 255], col, 0.4), 0.85), 0.7); }
    if (st >= 2) { x.strokeStyle = rgba(mixc([200, 200, 255], col, 0.3), 0.5); x.lineWidth = MX(0.6, th * 0.1); ea(x, L * 0.93, th * 0.93, 0.5 + t * 0.1, 2.7 + t * 0.1); ea(x, L * 0.93, th * 0.93, 3.6 + t * 0.1, 5.5 + t * 0.1); }
    if (st >= 5 && cp > 0.05) { x.strokeStyle = rgba(col, 0.75 * cp); x.lineWidth = MX(0.8, th * 0.15); for (i = 0; i < 4; i++) { var sa = i * TAU / 4 + 0.4; ln(x, [C(sa) * L * 1.0, S(sa) * th * 1.0], [C(sa) * L * (0.15 + 0.8 * (1 - cp)), S(sa) * th * (0.15 + 0.8 * (1 - cp))], col, 0.75 * cp, MX(0.8, th * 0.15)); } }
  }
  function timek(x, L, th, t, e, col, st) {   // 34
    var i, al = st >= 4 ? sm(e * 1.4) : 0, gold = [255, 215, 130]; x.fillStyle = 'rgba(8,8,16,.85)'; x.beginPath(); x.ellipse(0, 0, L * 0.92, th * 0.92, 0, 0, TAU); x.fill();
    var rings = st >= 3 ? 3 : 1; for (i = 0; i < rings; i++) { var k = 1 - 0.14 * i, rot = (i ? (t * 0.3 * (i % 2 ? -1 : 1)) : 0), tilt = al ? 0 : 0.35 * i, mk = i === 0 ? 3 : 4 + i; x.save(); x.rotate(tilt * (1 - al)); x.strokeStyle = rgba(mixc(gold, col, 0.25), 0.8); x.lineWidth = MX(0.9, th * 0.22); ea(x, L * k, th * k, rot, rot + (i === 0 ? 4.8 : 5.4)); for (var m = 0; m < (st >= 2 ? mk : 0); m++) { var sp = (0.4 + 0.25 * m + 0.1 * i) * (st >= 5 && e > 0 ? (1 - e) : 1), ma = t * sp * (m % 2 ? -1 : 1) + m * 1.7 + i, rd = st >= 5 && e > 0.1 ? (1 - 0.8 * e) : 1; dot(x, C(ma) * L * k * rd, S(ma) * th * k * rd, MX(0.8, th * (0.16 + 0.05 * (m % 3))), [255, 245, 210], 0.9); } x.restore(); }
    if (st >= 4 && al > 0.1) { x.strokeStyle = rgba([255, 240, 190], 0.6 * al); x.lineWidth = MX(0.8, th * 0.15); for (i = 0; i < 6; i++) { var q = ((al * 1.5 - i * 0.18)); if (q > 0) { x.beginPath(); x.ellipse(0, 0, L * 0.98 * (1 - 0.1 * i) , th * 0.98 * (1 - 0.1 * i), 0, 0, TAU * MN(1, q)); x.stroke(); } } }
  }
  var GATE = { lg_gilded: gilded, my_infobs: infobs, lg_ashen: ashen, lg_frost: frostM, my_cosmos: cosmos, my_timekeeper: timek };
  // ======================= registry =======================
  var DEF = [
    { id: 'lg_harrier', s: 'liv', n: 'Celestial Harrier', r: 'l', c: [240, 200, 100], n3: 3, f: harrier, k: 'rk', lore: 'A dark craft with gold-edged wings that open in flight, then fold away.', st: ['Flight ready: wings folded, gold lines along their edges.', 'Wings deployed: wings open during launch with lights running hull to tips.', 'Crowned flight: luminous arcs open behind the engine; a central flame and two curved wing streams form the trail.'] },
    { id: 'lg_clockwork', s: 'mlt', n: 'Clockwork Eclipse', r: 'l', c: [235, 185, 80], n3: 3, f: clock, k: 'mt', lore: 'A dark moonlet inside gold rings that briefly align into an eclipse.', st: ['Moon and ring: dark moonlet inside one broken gold ring.', 'Moving mechanism: a second ring rotates on another angle, markers travel around it.', 'Eclipse alignment: the rings align into a glowing eclipse on interaction, hold, then separate.'] },
    { id: 'lg_gilded', s: 'gate', n: 'The Gilded Threshold', r: 'l', c: [240, 195, 90], n3: 3, f: gilded, k: 'gt', lore: 'A gate of floating golden segments that turn toward whatever crosses.', st: ['Segmented gate: pieces float in a circle.', 'Living frame: light travels between segments, stars drift toward the centre.', 'Passage: nearby segments turn toward the crossing, a wave passes through and the frame settles.'] },
    { id: 'sr_void', s: 'ast', n: 'Heart of the Void', r: 'm', c: [150, 110, 255], n3: 5, f: voidH, k: 'as', lore: 'A black heart ringed by shards, bending the light around it.', st: ['Dark heart: black core, thin luminous rim, a few shards.', 'Gathering: more shards in an uneven orbit, small stars curve inward.', 'Distortion: broken light bands turn on different planes, nearby light bends toward the core.', 'Event trail: in flight the shards stretch into formation.', 'Void pulse: impact contracts the light, holds, then releases an outward pulse and the shards re-form.'] },
    { id: 'my_sovereign', s: 'liv', n: 'The Sovereign', r: 'm', c: [190, 170, 255], n3: 5, f: sovereign, k: 'rk', lore: 'A silent craft that unfolds wings, rings and floating structures.', st: ['Silent craft: sharp hull, narrow engine, folded side structures.', 'Wings of light: layered wings unfold to show lit patterns.', 'Orbiting engine: separate engine rings rotate.', 'Ascendant flight: wings extend, rings open, geometric fragments trail behind.', 'Sovereign form: a second set of floating structures joins the hull by lit lines.'] },
    { id: 'my_observatory', s: 'mlt', n: 'The Wandering Observatory', r: 'm', c: [150, 200, 255], n3: 5, f: observ, k: 'mt', lore: 'A moonlet with a turning lens, rings and satellites that line up on touch.', st: ['Observatory moon: lit surface structure.', 'First orbit: a broken ring and lights circle it.', 'Moving observatory: an arch turns, a narrow beam crosses the ring, a lens turns on its own.', 'Constellation: satellites join the orbit and briefly connect.', 'Grand alignment: on interaction rings, satellites and the observatory align, hold, then leave.'] },
    { id: 'my_infobs', s: 'gate', n: 'The Infinite Observatory', r: 'm', c: [170, 190, 255], n3: 5, f: infobs, k: 'gt', lore: 'A star window with instrument rings and a distant lit structure.', st: ['Star window: dark frame and deep moving stars.', 'Instrument rings: broken rings turn at different angles.', 'Looking inward: a distant structure and three star depths.', 'Passage mechanism: rings align briefly toward the crossing.', 'Infinite passage: a wave travels into the starfield and the instruments reassemble.'] },
    { id: 'sr_sentinel', s: 'ast', n: 'Frozen Sentinel', r: 'l', c: [170, 220, 255], n3: 3, f: frozen, k: 'as', lore: 'Dark stone in layers of sharp translucent ice.', st: ['Dark stone encased in layered ice, a pale-blue core in the cracks.', 'Detached crystals orbit and leave a fine frost trail.', 'On impact the ice plates spread and a ring of crystals radiates.'] },
    { id: 'sr_foundry', s: 'ast', n: 'Crimson Foundry', r: 'l', c: [255, 90, 40], n3: 3, f: foundry, k: 'as', lore: 'Heavy iron plates around a molten core.', st: ['Heavy iron plates around a dim molten core.', 'Plates shift apart with speed, showing brighter channels.', 'Impact pulses through the metal, opens the plates, releases sparks.'] },
    { id: 'lg_starbreaker', s: 'liv', n: 'Starbreaker', r: 'l', c: [90, 170, 255], n3: 3, f: starbreaker, k: 'rk', lore: 'An armoured angular hull with rotating engine fins.', st: ['Broad angular hull, reinforced nose, focused blue flame.', 'Engine fins rotate; a segmented trail follows.', 'Fins spread in flight into a bright engine ring.'] },
    { id: 'lg_emberphoenix', s: 'liv', n: 'Ember Phoenix', r: 'l', c: [230, 130, 60], n3: 3, f: phoenix, k: 'rk', lore: 'Copper feather fins that open into a warm feathered flame.', st: ['Folded copper fins on a black hull.', 'Fins open at launch with a feather-shaped flame trail.', 'Wings flare wider in flight; embers fade behind.'] },
    { id: 'lg_halo', s: 'mlt', n: 'Crystal Halo', r: 'l', c: [190, 230, 255], n3: 3, f: halo, k: 'mt', lore: 'Small crystals that circle a dark moonlet and open into a halo.', st: ['Small crystals orbit a dark moonlet.', 'Thin light connects the crystals.', 'On interaction the crystals expand into a halo, catch light in sequence and return.'] },
    { id: 'lg_ashen', s: 'gate', n: 'Ashen Door', r: 'l', c: [255, 120, 50], n3: 3, f: ashen, k: 'gt', lore: 'A cracked stone frame with molten seams.', st: ['Cracked black stone frame, molten seams, faint opening.', 'Embers drift at the rim as stone sections slowly turn.', 'Crossing flares the nearest seams, then a ring of sparks.'] },
    { id: 'lg_frost', s: 'gate', n: 'Frost Mirror', r: 'l', c: [170, 215, 255], n3: 3, f: frostM, k: 'gt', lore: 'An ice-shard frame around a still, reflecting centre.', st: ['Irregular ice-shard frame and a dim reflective centre.', 'Frost patterns spread and recede across the frame.', 'Crossing makes a sharp surface ripple and lights the crystals.'] },
    { id: 'sr_forge', s: 'ast', n: 'The Celestial Forge', r: 'm', c: [255, 130, 50], n3: 5, f: forge, k: 'as', lore: 'Heavy segments, orange gaps and unfolding mechanical arms.', st: ['Dark core enclosed by heavy segments with orange gaps.', 'Segments separate and rotate with embers.', 'Mechanical arms unfold and connect segments with light.', 'In flight arms reposition, the core brightens, the silhouette extends.', 'Impact closes the segments, reopens them in sequence, a forge pattern lights the contact point.'] },
    { id: 'sr_titan', s: 'ast', n: 'The Sleeping Titan', r: 'm', c: [255, 200, 130], n3: 5, f: titan, k: 'as', lore: 'Overlapping stone plates curled around a faint core.', st: ['Overlapping dark plates curl around a faint core.', 'Plates shift slowly as if breathing.', 'Glowing lines form between plates, stone fragments orbit.', 'In flight plates lift into a larger silhouette.', 'Impact draws plates in, then opens them with a wide ring of light.'] },
    { id: 'sr_prism', s: 'ast', n: 'Prism of Creation', r: 'm', c: [200, 160, 255], n3: 5, f: prism, k: 'as', lore: 'A black crystal that splits light into inner shards and beams.', st: ['Faceted black crystal with one coloured inner light.', 'Outer facets separate to show inner shards.', 'Beams pass between shards and change colour.', 'In flight facets extend into a rotating formation.', 'On impact shards align into a geometric burst, then return.'] },
    { id: 'my_weaver', s: 'liv', n: 'The Star Weaver', r: 'm', c: [190, 215, 255], n3: 5, f: weaver, k: 'rk', lore: 'A dark craft that draws constellations around itself.', st: ['Streamlined dark craft with a bright engine.', 'Two curved structures unfold, carrying points of light.', 'Points connect into changing constellations.', 'In flight new stars form a long fading trail.', 'The structures open into a larger formation and a fixed constellation, then fold back.'] },
    { id: 'my_eclipse', s: 'liv', n: 'The Eclipse Vessel', r: 'm', c: [210, 215, 235], n3: 5, f: eclipseV, k: 'rk', lore: 'A black-and-silver hull around a small dark sphere.', st: ['Compact hull around a small dark sphere.', 'A thin ring rotates around the sphere.', 'The hull opens into floating sections that expose the sphere.', 'In flight sections extend back and the ring tilts into an eclipse-shaped trail.', 'The sphere sits inside a larger rotating formation; the hull reassembles after flight.'] },
    { id: 'my_garden', s: 'mlt', n: 'The Garden Moon', r: 'm', c: [140, 255, 190], n3: 5, f: garden, k: 'mt', lore: 'A dark moonlet that grows a crown of glowing branches and blooms.', st: ['Dark moonlet with a few glowing crystal shoots.', 'Branches grow into a crown.', 'Petals and fragments orbit it.', 'Branches slowly open and close in travel.', 'On interaction the garden blooms outward in sequence and folds back.'] },
    { id: 'my_crown', s: 'mlt', n: 'The Broken Crown', r: 'm', c: [240, 200, 100], n3: 5, f: crown, k: 'mt', lore: 'Crown points that circle a moonlet and assemble into a crown.', st: ['Dark crown points float close to the moonlet.', 'The points separate into two rotating layers.', 'Fine light joins the layers, fragments orbit between.', 'The crown tilts and changes formation in travel.', 'On interaction the pieces assemble into a full crown, light up bottom to top, then break apart.'] },
    { id: 'my_cosmos', s: 'gate', n: 'The Fractured Cosmos', r: 'm', c: [190, 160, 255], n3: 5, f: cosmos, k: 'gt', lore: 'A dark opening ringed by drifting fragments and layered stars.', st: ['Dark opening with a few floating fragments.', 'An irregular frame forms, light shows through the gaps.', 'Layers of stars move at different depths.', 'Crossing pulls nearby fragments toward the crossing and ripples the starfield.', 'Both portals form matching fragment patterns; light travels in and out the outgoing way.'] },
    { id: 'my_timekeeper', s: 'gate', n: 'The Timekeeper', r: 'm', c: [255, 215, 130], n3: 5, f: timek, k: 'gt', lore: 'A dark opening with rings and markers that act like clock hands.', st: ['Dark opening with one broken ring.', 'Small markers move around the ring at different speeds.', 'Two more rings turn at different angles.', 'On entry the rings align with the path and light up in sequence.', 'Entry and exit form matching clock arrangements; markers sweep in, then out.'] }
  ];
  var ITEMS = DEF.map(function (d) { var i = { id: d.id, s: d.s, n: d.n, r: d.r, crate: 1, c: d.c, lore: d.lore }; if (d.s !== 'ast') i.t = d.n; return i; });
  DEF.forEach(function (d) {
    NS[d.id] = d.n3; STG[d.id] = d.st; A.by[d.id] = ITEMS[DEF.indexOf(d)];
    if (d.k === 'as' || d.k === 'mt') PAINT[d.id] = function (x, X, Y, R, t, o, st) { d.f(x, X, Y, R, t, o, st); };
    else if (d.k === 'rk') PAINT[d.id] = function (x, X, Y, R, t, o, st) { x.save(); x.translate(X, Y); x.rotate(o.rot || 0); var k = R / 84; x.scale(k, k); x.translate(-23, -42); o = Object.assign({ show: 1, stage: st }, o); var fl = (o.fl != null ? o.fl : 0.5) * 34 * (0.85 + 0.3 * S(t * 31)); if (o.fl !== 0) rocketFlame(x, d.id, MX(8, fl), t, o); d.f(x, t, o, st); x.restore(); };
    else PAINT[d.id] = function (x, X, Y, R, t, o, st) { x.save(); x.translate(X, Y); x.rotate(o.rot || -0.3); d.f(x, R, R * 0.62, t, o.react || 0, [255, 140, 40], st); x.restore(); };
    if (d.k === 'as' || d.k === 'mt') TRL[d.id] = d.id === 'sr_sentinel' ? { frost: 1 } : d.id === 'sr_prism' ? { spectrum: 1 } : d.id === 'sr_foundry' || d.id === 'sr_forge' ? { ember: 1 } : { dark: 1 };
  });
  var HULL0 = A.hull, FL0 = A.flame, TR0 = A.trail, PT0 = A.portal;
  A.hull = function (x, id, t, o) { if (HULL[id]) { var st = stOf(id, o); HULL[id](x, t, o || {}, st); return; } return HULL0.apply(this, arguments); };
  A.flame = function (x, id, fl, t, o) { if (RK[id]) return rocketFlame(x, id, fl, t, o); return FL0.apply(this, arguments); };
  A.trail = function (x, id, pts, t, H, o) { if (RK[id]) return rocketTrail(x, id, pts, t, H, o); return TR0.apply(this, arguments); };
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) { var g = GATE[id]; if (!g) return PT0.apply(this, arguments); x.save(); x.globalAlpha *= al == null ? 1 : al; try { g(x, L0, th, t, MX(e || 0, rx || 0), Array.isArray(c) ? c : [255, 140, 40], cur(id)); } finally { x.restore(); } };
  // register in the shop + crates like the earlier items
  (function reg() { var h = W.hubR312, cr = W.hubR312crates; if (!h || !h.addItems || !cr || !cr.items) return setTimeout(reg, 400); try { h.addItems(ITEMS); } catch (e) {} ITEMS.forEach(function (i) { if (!cr.items.some(function (q) { return q.id === i.id; })) cr.items.push(h.byId[i.id] || i); }); })();
  // ---------- sounds (item 15 / 88): short, from the stage actions; the existing sound setting is respected ----------
  var ac = null;
  function sndOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.sound !== false; } catch (e) { return true; } }
  function sfx(id, kind) {
    if (!sndOn()) return; try { if (W.hubR367 && W.hubR367.snd(id, kind)) return; } catch (e0) {} try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); var d = DEF.filter(function (q) { return q.id === id; })[0], base = 240 + (d ? (d.id.length * 37) % 200 : 0) * (d && d.s === 'gate' ? 0.8 : d && d.s === 'liv' ? 1.3 : 1), t0 = ac.currentTime, g = ac.createGain(), o = ac.createOscillator(); o.type = d && d.r === 'm' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(base * (kind === 'use' ? 1.5 : 1), t0); o.frequency.exponentialRampToValueAtTime(base * (kind === 'try' ? 0.7 : 1.25), t0 + 0.16); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 0.24); } catch (e) {}
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-a="r351_stage"],[data-a="r351_use"],[data-a="r349_try"]'); if (!b) return; var a = b.getAttribute('data-a'), id = b.getAttribute('data-i') || (W.hubR349s && W.hubR349s.sel && W.hubR349s.sel()); if (id && NS[id] && DEF.some(function (q) { return q.id === id; })) sfx(id, a === 'r351_use' ? 'use' : a === 'r349_try' ? 'try' : 'pick'); }, true);
  // ---------- showroom extras: what the next stage adds (81), compare two stages in the same impact (82), Collection stage line (96) ----------
  var cmp = { id: '', a: 1, b: 2, t0: 0, raf: 0 };
  function infoFor(i) {
    var n = NS[i.id]; if (!n) return ''; var v = L.view(i.id), u = L.unlocked(i.id), nx = v < n ? STG[i.id][v] : '', h = '<div class="r356-x">';
    h += nx ? '<p class="r356-nx"><b>Stage ' + (v + 1) + ' adds</b> ' + nx.replace(/</g, '&lt;') + '</p>' : '<p class="r356-nx">Top stage.</p>';
    if (n > 1) h += '<div class="r356-cmp" data-id="' + i.id + '"><span>Compare in the same impact</span><select data-r356="a" aria-label="First stage">' + stOpts(n, cmp.a) + '</select><select data-r356="b" aria-label="Second stage">' + stOpts(n, cmp.b) + '</select><button type="button" class="r312-b" data-r356="rep">Replay impact</button><div class="r356-cv"><canvas width="150" height="120" data-r356c="a"></canvas><canvas width="150" height="120" data-r356c="b"></canvas></div><label>Action time<input type="range" min="0" max="2300" value="0" data-scrub430></label><input type="range" data-compare430 min="0" max="100" value="50" aria-label="Stage comparison divider"></div>';
    if(W.hubR312.shop().own[i.id])h += '<p class="r356-nx"><b>Collection</b> owned ' + (i.id ? 'item' : '') + ' · unlocked stage ' + u + ' of ' + n + ' · selected stage ' + L.cur(i.id) + '.</p>'; return h+'</div>';
  }
  function stOpts(n, sel) { var h = ''; for (var k = 1; k <= n; k++) h += '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>Stage ' + k + '</option>'; return h; }
  function drawCmp() {
    cmp.raf = 0; var cs = D.querySelectorAll('canvas[data-r356c]'); if (!cs.length || !W.hubCatalog.visible(cs[0])) return; var it = A.by[cmp.id] || (W.hubR312 && W.hubR312.byId[cmp.id]); if (!it) return; var t = performance.now() / 1000, u = cmp.at ?? (performance.now() - cmp.t0) / 1000, rx = u < 0.15 ? u / 0.15 : MX(0, 1 - (u - 0.15) / 1.4);
    if(cmp.at!=null)t=cmp.at;
    [].forEach.call(cs, function (c) { var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#04040a'; x.fillRect(0, 0, c.width, c.height); var st = c.getAttribute('data-r356c') === 'a' ? cmp.a : cmp.b; try { A.paint(x, it, c.width / 2, c.height / 2, it.s==='liv'?92:it.s==='mlt'?28:it.s==='gate'?62:34, t, { stage: st, age:u, fl:.8,bank:Math.sin(u*3)*.65,react: u < 1.6 ? rx : 0, rot: 0.4, ca: 0.6 }); } catch (e) {} x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '10px system-ui'; x.fillText('Stage ' + st, 6, 12); });
    if(!W.hubMotion.reduced()&&!W.hubR349s.view().pz)cmp.raf = requestAnimationFrame(drawCmp);
  }
  function decorate() {
    var p = D.querySelector('#r312Shop .r349-meta, #r312Shop .r351-sd'); var host = D.querySelector('#r312Shop .r351-stg'); if (!host) return; var id = (host.querySelector('[data-i]') || {}).getAttribute ? host.querySelector('[data-i]').getAttribute('data-i') : ''; if (!id || !NS[id]) return;
    var key = id + '|' + L.view(id) + '|' + L.unlocked(id) + '|' + L.cur(id), old = D.querySelector('#r312Shop .r356-x'); if (old && old.getAttribute('data-k') === key) { if (!cmp.raf) { cmp.raf = requestAnimationFrame(drawCmp); } return; } if (old) old.remove();
    var it = A.by[id] || W.hubR312.byId[id]; var w = D.createElement('div'); w.innerHTML = infoFor(it); var el = w.firstChild; el.setAttribute('data-k', key); (host.closest('.r349-disp').querySelector('.tools430') ||host.parentNode).appendChild(el); if (cmp.id !== id) { cmp.id = id; cmp.at=null; cmp.a = 1; cmp.b = MN(2, NS[id]); } cmp.t0 = performance.now(); if (!cmp.raf) cmp.raf = requestAnimationFrame(drawCmp);
  }
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r356) { r.__r356 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); decorate(); } } catch (e) {} }, 600);
  D.addEventListener('change', function (e) { var s = e.target, a = s.getAttribute && s.getAttribute('data-r356'); if (a === 'a') cmp.a = +s.value; else if (a === 'b') cmp.b = +s.value; });
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r356="rep"]'); if (b) { cmp.at=null;cmp.t0 = performance.now(); e.stopPropagation(); } }, true);
  D.addEventListener('input',function(e){
    if(e.target.matches('[data-scrub430]')){cmp.at=e.target.value/1000;if(!cmp.raf)cmp.raf=requestAnimationFrame(drawCmp);}
  });
  W.hubR356l = { items: ITEMS, def: DEF, count: DEF.length, openAmt: openAmt, sfx: sfx, gates: GATE, hulls: HULL, version: 1 };
})();
