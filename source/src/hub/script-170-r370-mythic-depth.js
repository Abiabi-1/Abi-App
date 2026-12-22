// ===== Round 370: Mythic depth layer. Adds the brief refinements the earlier layers did not draw, one set per Mythic look (World Within, Heart of the Void, Sovereign, both Observatories, Forge, Titan, Prism, Star Weaver, Eclipse Vessel, Garden Moon, Broken Crown, Fractured Cosmos, Timekeeper). Drawn over the existing painters (card, showroom and app use the same ones); stage from o.stage or hubR351l.cur(id); each part switches on at its own stage. Lean mode keeps the signature parts and drops the small particles. Cosmetic only.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR370) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  function rr(o) { return MX(0, MN(1, (o && o.react) || 0)); }
  function sm(u) { u = MX(0, MN(1, u)); return u * u * (3 - 2 * u); }
  function sn(i) { var v = S(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function stg(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function col(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + MX(0, MN(1, a)).toFixed(3) + ')'; }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function arc(x, cx, cy, r, a0, a1, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.arc(cx, cy, MX(0.2, r), a0, a1); x.stroke(); }
  function ell(x, cx, cy, rx, ry, a0, a1, cl, w, rot) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.ellipse(cx, cy, MX(0.2, rx), MX(0.2, ry), rot || 0, a0, a1); x.stroke(); }
  function poly(x, p, fill, stroke, w) { x.beginPath(); p.forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = MX(0.4, w || 1); x.stroke(); } }
  function glow(x, cx, cy, r, c, a) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col(c, a)); g.addColorStop(1, col(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  function clipC(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip(); }
  // ======================= BODIES: asteroid and moonlet looks, (x, cx, cy, r, t, o, st) =======================
  var BODY = {
    // 51 land patches + moving clouds + miniature moon in front / behind, 52 shell plates with lit edges, 164 interior texture when open
    sr_world: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i;
      x.save(); clipC(x, cx, cy, r * 0.82);
      for (i = 0; i < 5; i++) { var a = t * 0.05 + i * 1.3 + sn(i) * 2, d = r * (0.2 + 0.4 * sn(i + 3)); x.fillStyle = 'rgba(60,130,80,.45)'; x.beginPath(); x.ellipse(cx + C(a) * d, cy + S(a) * d * 0.8, r * (0.16 + 0.1 * sn(i + 9)), r * 0.1, a, 0, TAU); x.fill(); }
      if (st >= 2) for (i = 0; i < (lean() ? 2 : 4); i++) { var u = ((t * (0.02 + 0.01 * i) + i * 0.27) % 1); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(cx + (u - 0.5) * r * 2.2, cy + (sn(i + 20) - 0.5) * r * 1.1, r * 0.22, r * 0.06, 0, 0, TAU); x.fill(); }
      x.restore();
      var ma = t * 0.7, mx = cx + C(ma) * r * 0.6, my = cy + S(ma) * r * 0.2, front = S(ma) > 0;
      if (st >= 3) { dot(x, mx, my, r * (front ? 0.1 : 0.07), front ? 'rgba(235,235,225,.95)' : 'rgba(150,150,150,.4)'); if (!lean()) for (i = 1; i < 6; i++) { var b = ma - i * 0.12; dot(x, cx + C(b) * r * 0.6, cy + S(b) * r * 0.2, r * 0.03, 'rgba(220,220,255,' + 0.25 * (1 - i / 6) + ')'); } }
      if (st >= 2) for (i = 0; i < 4; i++) { var s0 = i * TAU / 4 + (o && o.rot || 0) * 0.3 + rx * 0.4; arc(x, cx, cy, r * (0.95 + rx * 0.08), s0, s0 + 1.1, 'rgba(255,225,170,.55)', MX(1, r * 0.06)); arc(x, cx, cy, r * (0.9 + rx * 0.08), s0 + 0.1, s0 + 0.9, 'rgba(10,20,40,.5)', MX(1, r * 0.04)); }
      if (rx > 0.1) { x.save(); clipC(x, cx, cy, r * 0.8); for (i = 0; i < 6; i++) { var q = i * 1.05; ln(x, cx, cy, cx + C(q) * r * 0.8, cy + S(q) * r * 0.8, 'rgba(140,200,255,' + 0.35 * rx + ')', 0.8); } x.restore(); }
    },
    // 54 faint star bending arcs, 113 light bands before / behind, 114 shards return one by one
    sr_void: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i;
      for (i = 0; i < 3; i++) { var a = t * (0.2 + 0.1 * i) * (i % 2 ? -1 : 1) + i * 2.1; arc(x, cx, cy, r * (1.35 + 0.18 * i), a, a + 0.7 + 0.2 * i, 'rgba(190,170,255,' + (0.12 + 0.1 * rx) + ')', MX(0.6, r * 0.025)); }
      if (st >= 3) for (i = 0; i < 3; i++) { var sp = 0.5 + 0.3 * i, a2 = t * sp * (i % 2 ? -1 : 1), tilt = 0.25 + 0.3 * i, front = S(a2) > 0; ell(x, cx, cy, r * (1.1 + 0.15 * i), r * (0.35 + 0.1 * i), front ? 0 : Math.PI, front ? Math.PI : TAU, 'rgba(160,130,255,' + (front ? 0.5 : 0.22) + ')', MX(0.7, r * 0.03), tilt * (i % 2 ? -1 : 1)); }
      if (st >= 4 && !lean()) for (i = 0; i < 6; i++) { var k = sm((1 - rx) * 1.6 - i * 0.16); if (k < 1 && rx < 0.97) { var oa = t * 0.5 + i * TAU / 6, d = r * (1.2 + 0.5 * (1 - k)); dot(x, cx + C(oa) * d, cy + S(oa) * d * 0.7, r * 0.05, 'rgba(215,200,255,' + 0.7 * (rx > 0.02 ? 1 : 0.4) + ')'); } }
    },
    // 59-60 independently turning lens, dome 169, satellites with silhouettes 170, alignment hold 60, beam lights satellites 118, tiny windows 117
    my_observatory: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i, cyc = (t * 0.12) % 1, hold = cyc > 0.7 && cyc < 0.82 ? 1 : 0, al = hold || rx > 0.5 ? 1 : 0;
      if (st >= 2) { x.strokeStyle = 'rgba(210,225,255,.5)'; x.lineWidth = MX(0.7, r * 0.05); x.beginPath(); x.arc(cx, cy - r * 0.15, r * 0.5, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); }
      var la = t * 0.45, lx = cx + C(la) * r * 0.2, ly = cy - r * 0.15 + S(la) * r * 0.05; ln(x, lx, ly, lx + C(la - 0.8) * r * 0.55, ly + S(la - 0.8) * r * 0.55, 'rgba(235,240,255,.95)', MX(1, r * 0.1)); dot(x, lx, ly, r * 0.1, 'rgba(255,240,200,.9)');
      var n = st >= 3 ? 3 : 1; for (i = 0; i < n; i++) {
        var base = i * 2.1 + t * 0.3, a = al ? -Math.PI / 2 + (i - 1) * 0.5 : base, d = r * (1.6 + 0.12 * i), px = cx + C(a) * d, py = cy + S(a) * d * 0.6, sh = i % 3, rotS = t * 0.4 + i;
        x.save(); x.translate(px, py); x.rotate(rotS * (al ? 0 : 1)); x.fillStyle = 'rgba(205,215,235,.95)';
        if (sh === 0) x.fillRect(-r * 0.12, -r * 0.05, r * 0.24, r * 0.1); else if (sh === 1) { poly(x, [[0, -r * 0.12], [r * 0.1, r * 0.08], [-r * 0.1, r * 0.08]], 'rgba(205,215,235,.95)'); } else { dot(x, 0, 0, r * 0.08, 'rgba(205,215,235,.95)'); x.fillRect(-r * 0.2, -r * 0.02, r * 0.4, r * 0.04); }
        x.restore();
        var lit = MX(0, 1 - Math.abs(((la - 0.8) % TAU + TAU) % TAU - ((a % TAU) + TAU) % TAU) * 1.5); if (lit > 0.05) dot(x, px, py, r * 0.12, 'rgba(255,240,170,' + 0.5 * lit + ')');
      }
      if (st >= 4 && al) arc(x, cx, cy, r * 1.6, 0, TAU, 'rgba(160,200,255,.35)', MX(0.6, r * 0.03));
      if (st >= 2 && !lean()) for (i = 0; i < 5; i++) dot(x, cx - r * 0.5 + i * r * 0.24, cy + r * 0.25 + 0.1 * r * S(i * 2), r * 0.025, 'rgba(255,230,150,' + (0.4 + 0.4 * S(t * 1.5 + i * 3)) + ')');
    },
    // 63-64 molten core, 173 sparks where a joint touches a segment, 174 smaller rotating inner rings when outer pieces open
    sr_forge: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i; glow(x, cx, cy, r * 0.7, [255, 120, 40], 0.18 + 0.2 * (1 - rx * 0.3));
      if (st >= 2) for (i = 0; i < 2; i++) { var a0 = t * (0.9 + 0.5 * i) * (i ? -1 : 1); arc(x, cx, cy, r * (0.28 + 0.1 * i), a0, a0 + 2.2, 'rgba(255,170,80,' + (0.5 + 0.3 * rx) + ')', MX(0.7, r * 0.04)); for (var m = 0; m < 6; m++) { var ma = a0 + m * 0.37; dot(x, cx + C(ma) * r * (0.28 + 0.1 * i), cy + S(ma) * r * (0.28 + 0.1 * i), r * 0.02, 'rgba(255,220,150,.8)'); } }
      if (st >= 3 && !lean()) for (i = 0; i < 4; i++) { var a = i * 1.57 + t * 0.5, f = (t * 1.3 + i * 0.25) % 1; if (f < 0.5) { var jx = cx + C(a) * r * 0.5, jy = cy + S(a) * r * 0.5; for (var k = 0; k < 3; k++) { var sa = a + (k - 1) * 0.7; dot(x, jx + C(sa) * r * 0.2 * f * 2, jy + S(sa) * r * 0.2 * f * 2, r * 0.025, 'rgba(255,200,100,' + (1 - f * 2) + ')'); } } }
      if (st >= 2) for (i = 0; i < 4; i++) { var b = i * 1.57 + t * 0.5; glow(x, cx + C(b) * r * 0.5, cy + S(b) * r * 0.5, r * 0.18, [255, 150, 60], 0.25); }
    },
    // 123 core shows different plate areas as it breathes, 124 plates lift in order, 175 worn edges / varied thickness, 176 light through fractures
    sr_titan: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), br = 0.5 + 0.5 * S(t * 0.8), i;
      for (i = 0; i < 5; i++) { var a = i * TAU / 5 + 0.4, op = sm(br * 1.4 - 0.2 * ((i + Math.floor(t * 0.13)) % 5) * 0.5 + rx * 0.6); if (op > 0.05) glow(x, cx + C(a) * r * 0.55, cy + S(a) * r * 0.55, r * 0.3, [255, 190, 120], 0.35 * op); }
      if (st >= 2) for (i = 0; i < 7; i++) { var wa = i * 0.9 + 0.3, th = r * (0.04 + 0.05 * sn(i)); arc(x, cx, cy, r * 0.96, wa, wa + 0.25, 'rgba(40,30,28,.8)', th); dot(x, cx + C(wa + 0.12) * r * 0.96, cy + S(wa + 0.12) * r * 0.96, r * 0.025, 'rgba(255,220,170,.5)'); }
      if (st >= 3) { var p = (t * 0.12) % 1; for (i = 0; i < 3; i++) { var fa = i * 2.1 + 0.8, d = p * r * 0.85; ln(x, cx + C(fa) * r * 0.15, cy + S(fa) * r * 0.15, cx + C(fa) * (r * 0.15 + d), cy + S(fa) * (r * 0.15 + d), 'rgba(255,215,150,' + 0.7 * (1 - p) + ')', MX(0.7, r * 0.03)); } }
      if (st >= 4 && rx > 0.05) for (i = 0; i < 5; i++) { var la = i * TAU / 5 + 0.4, lf = MX(0, rx * 1.4 - i * 0.12); if (lf > 0) arc(x, cx, cy, r * (0.98 + 0.1 * lf), la - 0.3, la + 0.3, 'rgba(255,200,130,' + 0.6 * lf + ')', MX(0.8, r * 0.05)); }
    },
    // 67 beams refract and change colour through shards, 125 stable inner orbits, 177 outer facets reflect shard colours
    sr_prism: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i, n = lean() ? 3 : 5;
      for (i = 0; i < n; i++) { var a = t * (0.35 + 0.12 * i) * (i % 2 ? -1 : 1) + i * TAU / n, d = r * (0.3 + 0.07 * i), px = cx + C(a) * d, py = cy + S(a) * d; dot(x, px, py, r * 0.045, 'hsla(' + ((t * 25 + i * 72) % 360 | 0) + ',90%,70%,.9)'); }
      if (st >= 2) { var ba = -0.6 + 0.2 * S(t * 0.4), sx = cx - r * 1.6, sy = cy + r * 0.2; ln(x, sx, sy, cx - r * 0.35, cy, 'rgba(255,255,255,.55)', MX(0.8, r * 0.05)); for (i = 0; i < 4; i++) { var h = (t * 20 + i * 70) % 360, ea = ba + (i - 1.5) * 0.18; ln(x, cx - r * 0.35, cy, cx + C(ea) * r * 1.8, cy + S(ea) * r * 1.8 + r * 0.2, 'hsla(' + (h | 0) + ',90%,65%,.5)', MX(0.7, r * 0.04)); } }
      if (st >= 3) for (i = 0; i < 6; i++) { var fa = i * TAU / 6 + t * 0.1, h2 = (i * 60 + t * 20) % 360; arc(x, cx, cy, r * 0.97, fa - 0.18, fa + 0.18, 'hsla(' + (h2 | 0) + ',85%,70%,' + (0.35 + 0.4 * rx) + ')', MX(0.8, r * 0.06)); }
    },
    // 129 oriented thin rim on the dark sphere, 181 faint texture, 130 rings align (see hull)
    my_garden: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i;
      for (i = 0; i < 5; i++) { var a = -Math.PI / 2 + (i - 2) * 0.5, x1 = cx + C(a) * r, y1 = cy + S(a) * r; for (var k = 0; k < 2; k++) { var s = k ? 1 : -1, la = a + s * 0.7, lx = x1 + C(a) * r * (0.25 + 0.1 * sn(i)) , ly = y1 + S(a) * r * (0.25 + 0.1 * sn(i)); poly(x, [[lx, ly], [lx + C(la) * r * 0.16, ly + S(la) * r * 0.16], [lx + C(a) * r * 0.12, ly + S(a) * r * 0.12]], 'rgba(160,255,200,' + (0.25 + 0.3 * S(t * 1.5 + i + k)) + ')'); } }
      if (st >= 3) { var ca = t * 1.1, join = rx > 0.4 ? sm((rx - 0.4) / 0.6) : 0, d = 1.6 * (1 - join) + 0.1 * join; dot(x, cx + C(ca) * r * d, cy + S(ca) * r * d * 0.9 - r * 1.0 * join, r * 0.12 * (1 + join * 0.6), 'rgba(190,255,215,.95)'); if (join > 0.2) glow(x, cx, cy - r * 1.0, r * 0.7, [140, 255, 190], 0.3 * join); }
      if (st >= 4 && rx > 0.05 && !lean()) for (i = 0; i < 6; i++) { var f = MX(0, 1 - rx), pa = -Math.PI / 2 + (i - 2.5) * 0.45; dot(x, cx + C(pa) * r * (1.2 + 0.9 * f), cy + S(pa) * r * (1.2 + 0.9 * f), r * 0.03, 'rgba(170,255,210,' + 0.8 * rx + ')'); }
    },
    // 133 inner faces carry lit markings, 134 lower layer aligns first, 186 small fragments rotate in place
    my_crown: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i;
      for (i = 0; i < 5; i++) { var a = -Math.PI / 2 + (i - 2) * 0.55, px = cx + C(a) * r * 1.2, py = cy + S(a) * r * 1.2, face = S(t * 0.8 + i * 1.2); if (face > 0) { x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2); ln(x, -r * 0.05, r * 0.02, r * 0.05, r * 0.02, 'rgba(255,230,150,' + 0.8 * face + ')', MX(0.6, r * 0.03)); ln(x, 0, -r * 0.05, 0, r * 0.07, 'rgba(255,230,150,' + 0.8 * face + ')', MX(0.6, r * 0.03)); x.restore(); } }
      if (st >= 3) for (i = 0; i < 4; i++) { var fa = i * TAU / 4 + 0.5, fx = cx + C(fa) * r * 1.55, fy = cy + S(fa) * r * 1.55 * 0.8; x.save(); x.translate(fx, fy); x.rotate(t * (1 + 0.4 * i) * (i % 2 ? -1 : 1)); poly(x, [[0, -r * 0.07], [r * 0.05, r * 0.05], [-r * 0.05, r * 0.05]], 'rgba(235,200,120,.8)'); x.restore(); }
      if (st >= 4 && rx > 0.1) { for (i = 0; i < 5; i++) { var q = sm(rx * 1.8 - (i < 2 ? 0 : 0.5) - (i === 2 ? 0.25 : 0)); var b = -Math.PI / 2 + (i - 2) * 0.55; ln(x, cx + C(b) * r * 0.8, cy + S(b) * r * 0.8, cx + C(b) * r * 1.2, cy + S(b) * r * 1.2, 'rgba(255,225,150,' + 0.7 * q + ')', MX(0.7, r * 0.04)); } }
    }
  };
  // ======================= ROCKETS (84 unit frame, centre x 23): (x, t, o, st) =======================
  var ROCKET = {
    // 57 unfold in a visible sequence, 58 attached light lines, 115 engine builds light through rings, 116 streamline, 167 smaller structures under wings, 168 ring markings
    my_sovereign: function (x, t, o, st) {
      var fl = o && o.fl != null ? o.fl : 0.5, i, bt = (t * 0.6) % 1;
      for (i = 0; i < 3; i++) { var yy = 62 + i * 5, lit = sm(fl * 1.6 - i * 0.28), rw = 9 - i * 1.6; ell(x, 23, yy, rw, 2, 0, TAU, 'rgba(200,185,255,' + (0.25 + 0.6 * lit) + ')', 1); if (st >= 3) for (var m = 0; m < 6; m++) { var ma = m * TAU / 6 + t * 0.8 * (i % 2 ? -1 : 1); dot(x, 23 + C(ma) * rw, yy + S(ma) * 2, 0.5, 'rgba(240,230,255,' + (0.3 + 0.7 * sm(fl * 1.6 - i * 0.28)) + ')'); } }
      if (st >= 2) for (i = 0; i < 2; i++) { var s = i ? 1 : -1, sx = 23 + s * 17, sy = 52 + 2 * S(t * 1.2 + i), sq = 1 - 0.35 * fl; poly(x, [[sx, sy - 5 * sq], [sx + s * 3, sy], [sx, sy + 5 * sq], [sx - s * 2, sy]], 'rgba(150,130,220,.55)', 'rgba(220,205,255,.8)', 0.7); ln(x, 23 + s * 5, 50, sx - s * 2, sy, 'rgba(200,185,255,' + (0.35 + 0.35 * S(t * 3 + i)) + ')', 0.8); }
      if (st >= 4) for (i = 0; i < 2; i++) { var s2 = i ? 1 : -1, ux = 23 + s2 * 10, uy = 40 + 1.5 * S(t * 1.5 + i); poly(x, [[ux, uy - 2], [ux + s2 * 4, uy + 2], [ux, uy + 4]], 'rgba(120,105,190,.7)', 'rgba(190,175,240,.7)', 0.5); ln(x, 23 + s2 * 4, 42, ux, uy, 'rgba(200,185,255,.5)', 0.6); }
      if (st >= 2 && fl > 0.15) { var seq = sm(fl * 1.4); ln(x, 23 - 20 * seq, 46, 23 - 8, 46, 'rgba(220,205,255,.5)', 0.8); ln(x, 23 + 8, 46, 23 + 20 * seq, 46, 'rgba(220,205,255,.5)', 0.8); }
    },
    // 69/127 points first then lines, 179 the arrangement shifts, 70/128 older lines fade in order
    my_weaver: function (x, t, o, st) {
      var arr = [[[23, 6], [4, 28], [42, 28], [10, 54], [36, 54]], [[23, 4], [6, 22], [40, 22], [14, 48], [32, 48]], [[23, 8], [2, 34], [44, 34], [12, 58], [34, 58]]], n = Math.floor(t * 0.18) % 3, nx = (n + 1) % 3, bl = sm(((t * 0.18) % 1) * 4 - 3), i;
      var P = arr[n].map(function (q, k) { var q2 = arr[nx][k]; return [q[0] + (q2[0] - q[0]) * bl, q[1] + (q2[1] - q[1]) * bl]; });
      var ph = (t * 0.45) % 2.4, lines = MX(0, ph - 0.9);
      for (i = 0; i < P.length; i++) { var pa = MN(1, ph * 1.4 - i * 0.18); dot(x, P[i][0], P[i][1], 1.3, 'rgba(255,255,255,' + MX(0, pa) + ')'); }
      for (i = 1; i < P.length; i++) { var la = MN(1, lines * 1.3 - i * 0.2) * (1 - MX(0, (ph - 1.7 - i * 0.15))); if (la > 0.02) ln(x, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 'rgba(200,220,255,' + la * 0.6 + ')', 0.5); }
      if (st >= 3) { dot(x, 2, 56, 1.1 + 0.4 * S(t * 4), 'rgba(255,255,255,.9)'); dot(x, 44, 56, 1.1 + 0.4 * S(t * 4), 'rgba(255,255,255,.9)'); }
    },
    // 129 oriented rim light on the sphere, 130 rings align around the sphere, 181 texture, 182 ring shadows on the hull
    my_eclipse: function (x, t, o, st) {
      var rot = (o && o.rot) || 0, la = -Math.PI / 2 - rot, i;
      arc(x, 23, 40, 4.6, la - 0.8, la + 0.8, 'rgba(235,240,255,.85)', 0.8);
      if (st >= 2) { dot(x, 21.5, 38.5, 0.7, 'rgba(60,60,75,.7)'); dot(x, 24.5, 41.5, 0.6, 'rgba(60,60,75,.7)'); dot(x, 22.5, 42, 0.5, 'rgba(60,60,75,.6)'); }
      var al = sm(((t * 0.35) % 1) * 6 - 4.5);
      if (st >= 3) for (i = 0; i < 2; i++) { var tilt = (i ? 0.5 : -0.4) * (1 - al); ell(x, 23, 40, 8 + i * 2, 2.4 * (1 - al * 0.3) + 0.4, 0, TAU, 'rgba(210,220,245,' + (0.4 + 0.4 * al) + ')', 0.7, tilt); }
      if (st >= 4) { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(23 + 3 * S(t * 0.9), 47, 9, 1.8, 0, 0, Math.PI); x.fill(); }
    }
  };
  // ======================= GATES: (x, L0, th, t, rx, st) in the portal's local frame =======================
  var GATE = {
    // 61/172 outer instruments at different depths, 119 distant structure turns on its own, 120 nearest instrument reacts first then light travels round, 171 slow distant eclipse
    my_infobs: function (x, L0, th, t, rx, st) {
      var i, n = lean() ? 3 : 5;
      x.save(); x.beginPath(); x.ellipse(0, 0, L0 * 0.8, th * 0.8, 0, 0, TAU); x.clip();
      if (st >= 2) { x.save(); x.rotate(t * 0.08); x.strokeStyle = 'rgba(160,170,220,.35)'; x.lineWidth = 1; x.strokeRect(-L0 * 0.1, -th * 0.12, L0 * 0.2, th * 0.24); x.beginPath(); x.moveTo(-L0 * 0.1, 0); x.lineTo(L0 * 0.1, 0); x.moveTo(0, -th * 0.12); x.lineTo(0, th * 0.12); x.stroke(); x.restore(); }
      if (st >= 4) { var ex = (((t * 0.02) % 1) - 0.5) * L0 * 0.8; dot(x, ex, -th * 0.3, th * 0.14, 'rgba(25,25,45,.85)'); arc(x, ex, -th * 0.3, th * 0.14, -1, 1.4, 'rgba(255,225,170,.7)', 1); }
      x.restore();
      for (i = 0; i < n; i++) { var a = i * TAU / n + 0.5, depth = 0.5 + 0.5 * sn(i + 5), px = C(a) * L0 * (0.9 + 0.08 * depth), py = S(a) * th * (0.9 + 0.08 * depth), wave = rx > 0 ? sm(rx * 3 - Math.abs(Math.sin(a * 0.5)) * 1.5) : 0; var sz = 1.6 + depth * 2; x.fillStyle = 'rgba(190,200,245,' + (0.5 + 0.4 * wave) + ')'; x.fillRect(px - sz, py - sz * 0.6, sz * 2, sz * 1.2); if (wave > 0.1) dot(x, px, py, sz * 2.2, 'rgba(210,225,255,' + 0.25 * wave + ')'); }
    },
    // 77 uneven legible opening with varied fragments, 135 inner fragment edges lit, 187 faint cracks that light on traversal, 188 fragments at varied depths
    my_cosmos: function (x, L0, th, t, rx, st) {
      var i, n = lean() ? 6 : 11;
      for (i = 0; i < n; i++) { var a = i * TAU / n + 0.3 * sn(i), depth = sn(i + 2), d = 1.02 + 0.1 * depth + 0.03 * S(t * 0.6 + i), px = C(a) * L0 * d, py = S(a) * th * d, sz = 2 + 3 * sn(i + 7), rot = a + t * 0.2 * (depth - 0.5);
        x.save(); x.translate(px, py); x.rotate(rot); poly(x, [[-sz, -sz * 0.5], [sz * (0.7 + sn(i + 4)), -sz * 0.2], [sz * 0.3, sz * 0.8], [-sz * 0.6, sz * 0.5]], 'rgba(40,30,70,' + (0.55 + 0.3 * depth) + ')', 'rgba(215,190,255,' + (0.35 + 0.5 * rx + 0.2 * depth) + ')', 0.6 + depth * 0.4); x.restore(); }
      if (st >= 3) for (i = 0; i < 5; i++) { var ca = i * 1.3 + 0.2, l0 = 0.98, l1 = 0.98 - 0.12 - 0.08 * sn(i + 11); ln(x, C(ca) * L0 * l0, S(ca) * th * l0, C(ca + 0.1) * L0 * l1, S(ca + 0.1) * th * l1, 'rgba(210,180,255,' + (0.18 + 0.7 * rx) + ')', 0.7); }
    },
    // 79 distinct marker patterns and speeds, 138 hands return to idle speeds, 189 varied marker length/shape, 190 small rotating centrepiece
    my_timekeeper: function (x, L0, th, t, rx, st) {
      var i, k, rings = st >= 3 ? 3 : 2;
      for (k = 0; k < rings; k++) { var d = 0.55 + 0.17 * k, cnt = [8, 12, 20][k], spd = [0.25, -0.18, 0.1][k] * (1 + 2 * rx * (k % 2 ? -1 : 1) * (1 - 0)), a0 = t * spd;
        for (i = 0; i < cnt; i++) { var a = a0 + i * TAU / cnt, big = (i % (k + 2)) === 0, l = (k === 0 ? 0.09 : k === 1 ? 0.05 : 0.03) * (big ? 1.7 : 1), shape = k === 1 && i % 2; if (shape) dot(x, C(a) * L0 * d, S(a) * th * d, 1.4, 'rgba(255,225,150,.85)'); else ln(x, C(a) * L0 * d, S(a) * th * d, C(a) * L0 * (d + l), S(a) * th * (d + l), 'rgba(255,225,150,.85)', big ? 1.6 : 0.9); } }
      if (st >= 2) { x.save(); x.rotate(t * 0.9); x.strokeStyle = 'rgba(255,225,160,.7)'; x.lineWidth = 0.9; x.beginPath(); for (i = 0; i < 6; i++) { var a2 = i * TAU / 6, rd = (i % 2 ? 0.5 : 1) * th * 0.14; x.lineTo(C(a2) * rd, S(a2) * rd); } x.closePath(); x.stroke(); x.restore(); dot(x, 0, 0, 1, 'rgba(255,240,190,.9)'); }
    }
  };
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) { P0.apply(this, arguments); var f = item && BODY[item.id]; if (f) { try { x.save(); f(x, cx, cy, size, t || 0, o || {}, stg(item.id, o)); } catch (e) {} try { x.restore(); } catch (e2) {} } };
  var H0 = A.hull;
  A.hull = function (x, id, t, o) { var r = H0.apply(this, arguments); var f = ROCKET[id]; if (f) { try { x.save(); f(x, t || 0, o || {}, stg(id, o)); } catch (e) {} try { x.restore(); } catch (e2) {} } return r; };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx) { var r = PT0.apply(this, arguments); var f = GATE[id]; if (f) { try { x.save(); x.globalAlpha *= al == null ? 1 : al; f(x, L0, th, t || 0, MX(0, MN(1, rx || 0)), stg(id)); } catch (e1) {} try { x.restore(); } catch (e2) {} } return r; };
  W.hubR370 = { parts: Object.keys(BODY).concat(Object.keys(ROCKET), Object.keys(GATE)), version: 1 };
})();
