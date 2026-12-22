// ===== Round 388: Legendary layers part 2. Brief parts that were still missing: Celestial Harrier luminous arcs + wing streams in flight and closing / folding at flight end; Starbreaker engine ring in flight that breaks into light shards on arrival; Ember Phoenix wider flare in flight + ember fragments at the end; Frost Mirror sharp surface ripple + lit crystals; Ashen Door ring of sparks after a crossing; showroom entrance (o.asm) where the 12 Legendaries assemble from converging pieces. Cosmetic only. =====
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR388) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  function stOf(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function sm(u) { u = MX(0, MN(1, u)); return u * u * (3 - 2 * u); }
  function fin(o) { if (!o) return 0; if (o.fin != null) return MX(0, MN(1, o.fin)); return o.fl != null && o.fl < 0.5 ? MX(0, MN(1, (0.5 - o.fl) / 0.5)) : 0; }
  function flying(o) { return o && o.fl != null ? MX(0, MN(1, (o.fl - 0.35) / 0.4)) : 0.4; }
  // ---------- rockets, hull coordinates (46 x 84, nose up, engine at y 72-84), stage 3 ----------
  var RK = {
    lg_harrier: function (x, t, o) {
      var fl = flying(o), f = fin(o), open = MX(0, fl * (1 - f)), i, k;
      x.globalCompositeOperation = 'lighter';
      // luminous arcs open behind the engine, close at the end
      for (i = 0; i < 3; i++) { var r = (6 + i * 5) * (0.3 + 0.7 * open); x.strokeStyle = 'rgba(255,215,130,' + ((0.7 - i * 0.18) * (0.15 + 0.85 * open)).toFixed(2) + ')'; x.lineWidth = 1.1; x.beginPath(); x.arc(23, 78 + i * 2, MX(1, r), 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); }
      // two curved wing streams
      [-1, 1].forEach(function (sg) { x.strokeStyle = 'rgba(255,225,150,' + (0.55 * open).toFixed(2) + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(23 + sg * 24 * (0.4 + 0.6 * open), 56); x.quadraticCurveTo(23 + sg * 30 * open, 74, 23 + sg * 12 * open, 98 - 6 * f); x.stroke(); if (!lean()) for (k = 0; k < 3; k++) dot(x, 23 + sg * (22 - k * 4) * open, 62 + k * 10, 0.9, 'rgba(255,235,180,' + (0.7 * open).toFixed(2) + ')'); });
    },
    lg_starbreaker: function (x, t, o) {
      var fl = flying(o), f = fin(o), i; x.globalCompositeOperation = 'lighter';
      if (f < 0.05) { var rr = 5 + 8 * fl; x.strokeStyle = 'rgba(120,190,255,' + (0.3 + 0.55 * fl).toFixed(2) + ')'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(23, 76, rr, rr * 0.55, 0, 0, TAU); x.stroke(); for (i = 0; i < 4; i++) { var a = t * 3 + i * TAU / 4; ln(x, 23 + C(a) * rr * 0.6, 76 + S(a) * rr * 0.35, 23 + C(a) * (rr + 4), 76 + S(a) * (rr + 4) * 0.55, 'rgba(160,215,255,' + (0.5 * fl).toFixed(2) + ')', 1); } }
      else { var u = f; for (i = 0; i < 7; i++) { var b = i * TAU / 7 + 0.4, d = 8 + 26 * u; x.save(); x.translate(23 + C(b) * d, 76 + S(b) * d * 0.7); x.rotate(b); x.fillStyle = 'rgba(150,205,255,' + (0.8 * (1 - u)).toFixed(2) + ')'; x.fillRect(-3, -0.7, 6, 1.4); x.restore(); } }
    },
    lg_emberphoenix: function (x, t, o) {
      var fl = flying(o), f = fin(o), i; x.globalCompositeOperation = 'lighter';
      [-1, 1].forEach(function (sg) { for (i = 0; i < 3; i++) { var sp = fl * (1 - f) * (0.7 + 0.3 * S(t * 2 + i)); x.strokeStyle = 'rgba(255,' + (150 + i * 25) + ',80,' + (0.5 * sp).toFixed(2) + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(23 + sg * 8, 46 + i * 7); x.quadraticCurveTo(23 + sg * (22 + 6 * i) * (0.6 + 0.4 * sp), 40 + i * 9, 23 + sg * (30 + 5 * i) * (0.5 + 0.5 * sp), 62 + i * 8); x.stroke(); } });
      if (f > 0.03) for (i = 0; i < 8; i++) { var a = i * 0.8 + 0.3, d = 6 + 24 * f; dot(x, 23 + C(a) * d * 1.1, 52 + S(a) * d * 0.9 + 14 * f, 1.3 * (1 - 0.5 * f), 'rgba(255,' + (190 - 110 * f | 0) + ',70,' + (0.85 * (1 - f)).toFixed(2) + ')'); }
    }
  };
  var H0 = A.hull;
  A.hull = function (x, id, t, o) {
    var r = H0.apply(this, arguments); var f = RK[id]; if (!f || W.hubR388.off || stOf(id, o) < 3) return r;
    try { x.save(); f(x, t, o || {}); } catch (e) {} try { x.restore(); } catch (e2) {}
    return r;
  };
  // ---------- gates: (x, id, L0, th, t, al, e, sd, c, rx, rp, T), centred, ellipse L0 x th ----------
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT0.apply(this, arguments);
    if ((id !== 'lg_frost' && id !== 'lg_ashen') || W.hubR388.off) return r;
    var re = MX(0, MN(1, rx || 0)); if (re < 0.03 || stOf(id) < 3) return r; var u = 1 - re, i;
    try {
      x.save(); x.globalAlpha *= al == null ? 1 : al; x.globalCompositeOperation = 'lighter';
      if (id === 'lg_frost') {
        for (i = 0; i < 3; i++) { var v = MX(0, MN(1, u * 1.2 - i * 0.12)); x.strokeStyle = 'rgba(200,235,255,' + (0.8 * re * (1 - v)).toFixed(2) + ')'; x.lineWidth = MX(1, th * 0.06); x.beginPath(); x.ellipse(0, 0, MX(1, L0 * (0.15 + 0.85 * v)), MX(1, th * (0.15 + 0.85 * v)), 0, 0, TAU); x.stroke(); }
        for (i = 0; i < 8; i++) { var a = i * TAU / 8 + 0.2, px = C(a) * L0 * 1.02, py = S(a) * th * 1.02; dot(x, px, py, MX(1, th * 0.08) * (1 + re), 'rgba(235,248,255,' + (0.9 * re).toFixed(2) + ')'); }
      } else {
        for (i = 0; i < 14; i++) { var b = i * TAU / 14 + 0.3, d = 1.0 + 0.35 * u * (0.7 + 0.3 * ((i * 7) % 5) / 5); dot(x, C(b) * L0 * d, S(b) * th * d, MX(0.8, th * 0.05) * re + 0.4, 'rgba(255,' + (150 + 70 * re | 0) + ',60,' + (0.85 * re).toFixed(2) + ')'); }
        x.strokeStyle = 'rgba(255,140,50,' + (0.6 * re).toFixed(2) + ')'; x.lineWidth = MX(1, th * 0.05); x.beginPath(); x.ellipse(0, 0, L0 * (1.02 + 0.3 * u), th * (1.02 + 0.3 * u), 0, 0, TAU); x.stroke();
      }
      x.restore();
    } catch (e1) { try { x.restore(); } catch (e2) {} }
    return r;
  };
  // ---------- showroom entrance: the 12 Legendaries assemble from converging pieces (o.asm 0..1) ----------
  var ASM = { sr_solar: 1, sr_abyss: 1, sr_sentinel: 1, sr_foundry: 1, lg_harrier: 1, lg_starbreaker: 1, lg_emberphoenix: 1, lg_clockwork: 1, lg_halo: 1, lg_gilded: 1, lg_ashen: 1, lg_frost: 1 };
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    var a = o && o.asm != null ? o.asm : 1;
    if (!item || !ASM[item.id] || a >= 1 || W.hubR388.off) return P0.apply(this, arguments);
    var u = sm(a), c = item.c || [255, 255, 255], i, n = lean() ? 6 : 12;
    try { x.save(); x.globalAlpha *= 0.15 + 0.85 * u; x.translate(cx, cy); x.scale(0.7 + 0.3 * u, 0.7 + 0.3 * u); x.translate(-cx, -cy); P0.apply(this, arguments); } finally { x.restore(); }
    try {
      x.save(); x.globalCompositeOperation = 'lighter';
      for (i = 0; i < n; i++) { var an = i * TAU / n + t * 0.6, d = size * (0.9 + 2.4 * (1 - u)) ; dot(x, cx + C(an) * d, cy + S(an) * d * 0.8, MX(0.8, size * 0.06), 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.85 * (1 - u) + 0.05).toFixed(2) + ')'); if (!lean()) ln(x, cx + C(an) * d, cy + S(an) * d * 0.8, cx + C(an) * d * 0.8, cy + S(an) * d * 0.8 * 0.8, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.3 * (1 - u)).toFixed(2) + ')', 0.8); }
      x.restore();
    } catch (e) { try { x.restore(); } catch (e2) {} }
  };
  W.hubR388 = { rockets: Object.keys(RK), asm: ASM, off: false, version: 1 };
})();
