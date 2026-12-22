// ===== Round 371: Legendary depth layer + the three R343 Mythics (Pulsar, Seed moonlet, Mirror gate). Adds the brief refinements the earlier layers did not draw, one set per look. Drawn over the existing painters (card, showroom and app use the same ones); stage from o.stage or hubR351l.cur(id); each part switches on at its own stage. Lean mode keeps the main shapes and drops small particles. Cosmetic only.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR371) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  function rr(o) { return MX(0, MN(1, (o && o.react) || 0)); }
  function sm(u) { u = MX(0, MN(1, u)); return u * u * (3 - 2 * u); }
  function sn(i) { var v = S(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spd(o) { return MN(1, Math.hypot((o && o.lx) || 0, (o && o.ly) || 0) / (((o && o.R) || 10) * 0.4)); }
  function stg(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function arc(x, cx, cy, r, a0, a1, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.arc(cx, cy, MX(0.2, r), a0, a1); x.stroke(); }
  function ell(x, cx, cy, rx, ry, a0, a1, cl, w, rot) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.ellipse(cx, cy, MX(0.2, rx), MX(0.2, ry), rot || 0, a0, a1); x.stroke(); }
  function poly(x, p, fill, stroke, w) { x.beginPath(); p.forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = MX(0.4, w || 1); x.stroke(); } }
  function glow(x, cx, cy, r, c, a) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'); g.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  // ======================= bodies: (x, cx, cy, r, t, o, st) =======================
  var BODY = {
    // 36 core warms with speed then cools, 151 fine engravings on the shutter ring that show in the core light
    sr_solar: function (x, cx, cy, r, t, o, st) {
      var w = spd(o), i; glow(x, cx, cy, r * 0.75, [255, 170, 70], 0.08 + 0.4 * w);
      if (st >= 2) for (i = 0; i < 24; i++) { var a = i * TAU / 24 + t * 0.12; ln(x, cx + C(a) * r * 0.86, cy + S(a) * r * 0.86, cx + C(a) * r * (i % 3 ? 0.9 : 0.94), cy + S(a) * r * (i % 3 ? 0.9 : 0.94), 'rgba(255,215,150,' + (0.15 + 0.55 * w) + ')', MX(0.4, r * 0.02)); }
    },
    // 37 spires of different shape / height at stable places, 152 luminous layer seen through the fractures
    sr_abyss: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i, n = st >= 3 ? 7 : st >= 2 ? 5 : 3;
      for (i = 0; i < n; i++) { var a = -Math.PI / 2 + (i - (n - 1) / 2) * (TAU / (n + 3)), h = r * (0.22 + 0.3 * sn(i + 1)) * (0.7 + 0.3 * sm(0.6 + 0.4 * S(t * 0.5 + i))), w = r * (0.05 + 0.06 * sn(i + 5)), bx = cx + C(a) * r * 0.97, by = cy + S(a) * r * 0.97, tx = bx + C(a) * h, ty = by + S(a) * h, px = -S(a) * w, py = C(a) * w;
        poly(x, [[bx + px, by + py], [tx + px * 0.2 * sn(i + 9), ty], [bx - px, by - py]], 'rgba(20,18,32,.92)', 'rgba(90,140,255,' + (0.25 + 0.5 * rx) + ')', 0.7); }
      if (st >= 2) for (i = 0; i < 4; i++) { var ca = i * 1.7 + 0.3; ln(x, cx + C(ca) * r * 0.25, cy + S(ca) * r * 0.25, cx + C(ca + 0.2) * r * 0.8, cy + S(ca + 0.2) * r * 0.8, 'rgba(110,170,255,' + (0.25 + 0.4 * S(t * 1.2 + i) * 0.5 + 0.25 * rx) + ')', MX(0.6, r * 0.03)); }
    },
    // 44 overlapping translucent ice over dark stone, 104 core light refracts through the ice onto the edges
    sr_sentinel: function (x, cx, cy, r, t, o, st) {
      var i, n = lean() ? 4 : 6;
      for (i = 0; i < n; i++) { var a = i * TAU / n + 0.4 * sn(i), L1 = r * (0.5 + 0.2 * sn(i + 2)), bx = cx + C(a) * r * 0.5, by = cy + S(a) * r * 0.5; poly(x, [[bx, by], [bx + C(a - 0.5) * L1, by + S(a - 0.5) * L1], [bx + C(a) * L1 * 1.15, by + S(a) * L1 * 1.15], [bx + C(a + 0.5) * L1, by + S(a + 0.5) * L1]], 'rgba(170,220,255,0.10)', 'rgba(225,245,255,0.55)', 0.7); }
      if (st >= 2) for (i = 0; i < n; i++) { var b = i * TAU / n + 0.4 * sn(i); ln(x, cx, cy, cx + C(b) * r * 0.95, cy + S(b) * r * 0.95, 'rgba(160,215,255,' + (0.1 + 0.12 * S(t + i)) + ')', MX(0.5, r * 0.02)); dot(x, cx + C(b) * r * 0.95, cy + S(b) * r * 0.95, r * 0.03, 'rgba(235,250,255,.8)'); }
    },
    // 157 plate joints glow while the plates move
    sr_foundry: function (x, cx, cy, r, t, o, st) { var w = spd(o), i; for (i = 0; i < 4; i++) { var a = i * 1.57 + 0.4 + t * 0.15; glow(x, cx + C(a) * r * 0.7, cy + S(a) * r * 0.7, r * 0.2, [255, 140, 60], 0.15 + 0.6 * w); dot(x, cx + C(a) * r * 0.7, cy + S(a) * r * 0.7, r * 0.03, 'rgba(255,220,150,' + (0.4 + 0.5 * w) + ')'); } },
    // 42 full alignment held briefly, 102 distinct markings on each ring turning at their own speed
    lg_clockwork: function (x, cx, cy, r, t, o, st) {
      var i, k, cyc = (t * 0.16) % 1, hold = cyc > 0.78 && cyc < 0.9;
      for (k = 0; k < 2; k++) { var rad = r * (1.35 + 0.28 * k), sp = (k ? -0.5 : 0.4) * (hold ? 0.05 : 1), cnt = k ? 14 : 9; for (i = 0; i < cnt; i++) { var a = t * sp + i * TAU / cnt + (hold ? 0 : 0); ln(x, cx + C(a) * rad, cy + S(a) * rad, cx + C(a) * (rad + r * (i % 3 ? 0.08 : 0.16)), cy + S(a) * (rad + r * (i % 3 ? 0.08 : 0.16)), 'rgba(255,225,150,.8)', MX(0.5, r * 0.03)); } }
      if (hold) { glow(x, cx, cy, r * 1.8, [255, 220, 130], 0.2); arc(x, cx, cy, r * 1.35, 0, TAU, 'rgba(255,235,170,.7)', MX(0.8, r * 0.05)); }
    },
    // 48 varied crystals lit one after another, 108 each brightens as it crosses the lit side
    lg_halo: function (x, cx, cy, r, t, o, st) {
      var i, n = st >= 3 ? 6 : st >= 2 ? 5 : 4;
      for (i = 0; i < n; i++) { var a = t * 0.7 + i * TAU / n, d = r * (1.5 + 0.2 * sn(i + 3)), px = cx + C(a) * d, py = cy + S(a) * d * 0.8, sz = r * (0.1 + 0.08 * sn(i + 8)), lit = MX(0, C(a - 0.8)), seq = 0.5 + 0.5 * S(t * 2 - i);
        x.save(); x.translate(px, py); x.rotate(a * 2 + i); poly(x, [[0, -sz * 1.3], [sz * 0.7, 0], [0, sz * 1.3 * (0.7 + 0.3 * sn(i))], [-sz * 0.7, 0]], 'rgba(190,230,255,' + (0.35 + 0.5 * lit * seq) + ')', 'rgba(235,248,255,.8)', 0.6); x.restore(); }
    },
    // Pulsar: a ring leaves with each beat, bright core between beats
    my_pulsar: function (x, cx, cy, r, t, o, st) {
      var beat = (t * (1.1 + 0.4 * st)) % 1, k = sm(beat * 1.4); if (k < 1) arc(x, cx, cy, r * (1 + 1.1 * k), 0, TAU, 'rgba(255,110,150,' + 0.7 * (1 - k) + ')', MX(0.8, r * 0.06 * (1 - k)));
      if (st >= 2) { var b2 = (t * (1.1 + 0.4 * st) + 0.5) % 1, k2 = sm(b2 * 1.4); if (k2 < 1) arc(x, cx, cy, r * (1 + 0.8 * k2), 0, TAU, 'rgba(255,170,190,' + 0.5 * (1 - k2) + ')', MX(0.6, r * 0.04)); }
      for (var i = 0; i < 6; i++) { var a = i * TAU / 6 + t * 0.2, f = 1 - beat; ln(x, cx + C(a) * r * 0.9, cy + S(a) * r * 0.9, cx + C(a) * r * (0.9 + 0.35 * f), cy + S(a) * r * (0.9 + 0.35 * f), 'rgba(255,150,180,' + 0.5 * f + ')', MX(0.5, r * 0.03)); }
    },
    // Seed moonlet: branch with buds and leaf facets, bloom at the tip
    my_seed: function (x, cx, cy, r, t, o, st) {
      var i, g = 0.7 + 0.3 * sm((t * 0.3) % 1 * 2), L1 = r * (0.8 + 0.4 * st) * g; ln(x, cx, cy - r * 0.9, cx + 2 * S(t * 0.6), cy - r * 0.9 - L1, 'rgba(255,235,150,.85)', MX(0.7, r * 0.06));
      for (i = 1; i <= st + 1; i++) { var by = cy - r * 0.9 - L1 * i / (st + 2), s = i % 2 ? 1 : -1; ln(x, cx, by, cx + s * r * 0.35, by - r * 0.15, 'rgba(255,235,150,.7)', MX(0.5, r * 0.04)); poly(x, [[cx + s * r * 0.35, by - r * 0.15], [cx + s * r * 0.5, by - r * 0.3], [cx + s * r * 0.25, by - r * 0.3]], 'rgba(200,255,170,' + (0.4 + 0.3 * S(t * 2 + i)) + ')'); }
      if (st >= 3) { glow(x, cx, cy - r * 0.9 - L1, r * 0.4, [255, 240, 160], 0.5); dot(x, cx, cy - r * 0.9 - L1, r * 0.1, 'rgba(255,250,200,.95)'); }
    }
  };
  // ======================= rockets (84 unit frame, centre x 23): (x, t, o, st) =======================
  var ROCKET = {
    // 40 central flame and wing trails stay separate, 101 wing tips tilt with the turn, 153 dark tops with softly lit undersides
    lg_harrier: function (x, t, o, st) {
      var fl = o && o.fl != null ? o.fl : 0.5, rot = (o && o.rot) || 0, tilt = MX(-0.25, MN(0.25, S(rot) * 0.4)), i;
      for (i = 0; i < 2; i++) { var s = i ? 1 : -1, tx = 23 + s * 21, ty = 58 + s * tilt * 8; if (fl > 0.2) ln(x, tx, ty, tx + s * 1.5, ty + 10 + 12 * fl, 'rgba(255,215,130,' + 0.4 * fl + ')', 0.9); dot(x, tx, ty, 1.3, 'rgba(255,235,170,.9)'); arc(x, 23 + s * 11, 52, 10, i ? -0.2 : Math.PI - 0.2 - 0.2, i ? 0.4 : Math.PI + 0.4, 'rgba(255,225,150,.3)', 1.2); }
      if (fl > 0.2) ln(x, 23, 66, 23, 66 + 10 + 14 * fl, 'rgba(255,190,90,' + 0.5 * fl + ')', 1.8);
    },
    // 46 fine lit seams on the layered nose, 106 fins accelerate one after another, 158 small lit chamber seen inside spread fins
    lg_starbreaker: function (x, t, o, st) {
      var fl = o && o.fl != null ? o.fl : 0.5, i;
      for (i = 0; i < 3; i++) ln(x, 23 - 4 + i * 0.5, 16 + i * 5, 23 + 4 - i * 0.5, 16 + i * 5, 'rgba(150,200,255,' + (0.35 + 0.3 * S(t * 2 + i)) + ')', 0.5);
      if (st >= 2) for (i = 0; i < 4; i++) { var a = t * (2 + fl * 6) * (1 - 0.15 * i) + i * 1.57; ln(x, 23 + (i < 2 ? -1 : 1) * 4, 66 + (i % 2) * 3, 23 + (i < 2 ? -1 : 1) * (4 + 5 * Math.abs(S(a))), 66 + (i % 2) * 3 + 6, 'rgba(130,190,255,.7)', 1); }
      if (st >= 3) { var op = sm(fl * 1.5); glow(x, 23, 68, 5 + 4 * op, [150, 210, 255], 0.2 + 0.5 * op); dot(x, 23, 68, 1.2, 'rgba(230,245,255,.9)'); }
    },
    // 107 wing tips cool from white-orange to dark ember before folding, 159 sparks only while the fins are extended
    lg_emberphoenix: function (x, t, o, st) {
      var fl = o && o.fl != null ? o.fl : 0.5, i, heat = sm(fl * 1.4);
      for (i = 0; i < 2; i++) { var s = i ? 1 : -1, tx = 23 + s * 21, ty = 56; dot(x, tx, ty, 1.5, 'rgba(' + (255 | 0) + ',' + ((90 + 140 * heat) | 0) + ',' + ((40 + 80 * heat) | 0) + ',' + (0.35 + 0.6 * heat) + ')'); if (fl > 0.45 && !lean()) for (var k = 0; k < 3; k++) { var f = (t * 1.5 + k * 0.33 + i * 0.17) % 1; dot(x, tx + s * f * 4 + S(k * 5) * 1.5, ty + f * 12, 0.9 * (1 - f) + 0.3, 'rgba(255,170,70,' + 0.9 * (1 - f) + ')'); } }
    }
  };
  // ======================= gates: (x, L0, th, t, rx, st) =======================
  var GATE = {
    // 43 nearest segments turn first, then a wave round the frame, 103 faint inner rim for depth, 155 engravings on each segment
    lg_gilded: function (x, L0, th, t, rx, st) {
      var i, n = lean() ? 8 : 12;
      ell(x, 0, 0, L0 * 0.9, th * 0.9, 0, TAU, 'rgba(255,215,130,.25)', 1);
      for (i = 0; i < n; i++) { var a = i * TAU / n, wv = rx > 0 ? sm(rx * 3 - Math.abs(Math.sin((a - 0.3) * 0.5)) * 2.2) : 0, px = C(a) * L0 * 1.02, py = S(a) * th * 1.02; x.save(); x.translate(px, py); x.rotate(a + wv * 1.2); ln(x, -2.5, 0, 2.5, 0, 'rgba(120,80,20,.7)', 0.6); ln(x, 0, -1.8, 0, 1.8, 'rgba(120,80,20,.6)', 0.5); x.restore(); }
    },
    // 49 seams brighten outward from the crossing and cool unevenly, 109 thick irregular stone edges, 161 a little ash that follows the portal
    lg_ashen: function (x, L0, th, t, rx, st) {
      var i, n = lean() ? 8 : 14;
      for (i = 0; i < n; i++) { var a = i * TAU / n + 0.1 * sn(i), d = 1 + 0.06 * sn(i + 2), cool = 0.5 + 0.5 * S(t * 0.8 + i * 1.7), lit = rx > 0 ? sm(rx * 2.5 - Math.abs(Math.sin(a * 0.5)) * 1.3) : 0, sz = 2 + 2.2 * sn(i + 5);
        x.save(); x.translate(C(a) * L0 * d, S(a) * th * d); x.rotate(a); poly(x, [[-sz, -sz * 0.6], [sz, -sz * 0.4], [sz * 0.8, sz * 0.7], [-sz * 0.9, sz * 0.5]], 'rgba(30,24,22,.85)', 'rgba(255,' + ((90 + 100 * lit * cool) | 0) + ',40,' + (0.25 + 0.6 * lit * cool) + ')', 0.7); x.restore(); }
      if (!lean()) for (i = 0; i < 5; i++) { var f = (t * 0.25 + i * 0.2) % 1; dot(x, (sn(i + 30) - 0.5) * L0 * 1.6, th * (0.9 - f * 1.8), 0.9, 'rgba(180,170,165,' + 0.5 * (1 - f) + ')'); }
    },
    // 50 soft starfield reflection that never hides the opening, 110 frost reforms slowly after a ripple, 162 thick frost at the frame thinning toward the centre
    lg_frost: function (x, L0, th, t, rx, st) {
      var i, n = lean() ? 6 : 10;
      for (i = 0; i < n; i++) { var a = sn(i + 1) * TAU, d = 0.25 + 0.5 * sn(i + 9); dot(x, C(a) * L0 * d, S(a) * th * d, 0.7 + sn(i + 4), 'rgba(210,230,255,' + (0.12 + 0.1 * S(t + i)) + ')'); }
      var re = MX(0, 1 - rx * 1.0), m = 9; for (i = 0; i < m; i++) { var b = i * TAU / m + 0.2 * sn(i); for (var k = 0; k < 3; k++) { var d2 = 0.98 - k * 0.07 * re; ln(x, C(b) * L0 * d2, S(b) * th * d2, C(b + 0.08) * L0 * (d2 - 0.1 + 0.03 * k), S(b + 0.08) * th * (d2 - 0.1 + 0.03 * k), 'rgba(225,242,255,' + (0.5 - 0.15 * k) * (0.5 + 0.5 * re) + ')', 1.6 - 0.4 * k); } }
    },
    // Mirror gate: reflected stars and a pale moon inside the opening (never covers it), slow reflected sweep
    my_mirror: function (x, L0, th, t, rx, st) {
      var i; x.save(); x.beginPath(); x.ellipse(0, 0, L0 * 0.85, th * 0.85, 0, 0, TAU); x.clip();
      for (i = 0; i < (lean() ? 5 : 9); i++) { var px = (sn(i + 3) - 0.5) * L0 * 1.5, py = (sn(i + 8) - 0.5) * th * 1.5; dot(x, px, py, 0.7 + sn(i), 'rgba(225,235,255,' + (0.2 + 0.15 * S(t * 1.2 + i)) + ')'); }
      if (st >= 2) { var mx = -L0 * 0.35 + 3 * S(t * 0.4), my = th * 0.25; dot(x, mx, my, th * 0.22, 'rgba(225,230,245,.28)'); dot(x, mx + th * 0.07, my - th * 0.02, th * 0.2, 'rgba(10,10,20,.5)'); }
      x.restore();
    }
  };
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) { P0.apply(this, arguments); var f = item && BODY[item.id]; if (f) { try { x.save(); f(x, cx, cy, size, t || 0, o || {}, stg(item.id, o)); } catch (e) {} try { x.restore(); } catch (e2) {} } };
  var H0 = A.hull;
  A.hull = function (x, id, t, o) { var r = H0.apply(this, arguments); var f = ROCKET[id]; if (f) { try { x.save(); f(x, t || 0, o || {}, stg(id, o)); } catch (e) {} try { x.restore(); } catch (e2) {} } return r; };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx) { var r = PT0.apply(this, arguments); var f = GATE[id]; if (f) { try { x.save(); x.globalAlpha *= al == null ? 1 : al; f(x, L0, th, t || 0, MX(0, MN(1, rx || 0)), stg(id)); } catch (e1) {} try { x.restore(); } catch (e2) {} } return r; };
  W.hubR371 = { parts: Object.keys(BODY).concat(Object.keys(ROCKET), Object.keys(GATE)), version: 1 };
})();
