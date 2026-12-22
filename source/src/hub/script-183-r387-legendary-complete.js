// ===== Round 387: Legendary completion. (1) Legendary rockets and gates drew through the plain painters on cards / showroom / previews and skipped every stage layer (same fault R383 fixed for the Mythics); they now go through the layered A.hull / A.flame / A.portal. (2) Stage 3 flight forms for the four staged Legendary asteroids (from o.fv) and a stage 3 travel form for the two Legendary moonlets. Cosmetic only.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR387) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  var LGR = { lg_harrier: 1, lg_starbreaker: 1, lg_emberphoenix: 1 }, LGG = { lg_gilded: 1, lg_ashen: 1, lg_frost: 1 };
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function arc(x, cx, cy, r, a0, a1, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.arc(cx, cy, MX(0.2, r), a0, a1); x.stroke(); }
  function stOf(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function withStage(id, st, fn) {
    if (!st) return fn();
    var L = A.L, H = W.hubR351l, l0 = L && L.cur, h0 = H && H.cur, f = function (i) { return i === id ? st : (h0 ? h0(i) : 1); };
    try { if (L && l0) L.cur = f; if (H && h0) H.cur = f; return fn(); } finally { if (L && l0) L.cur = l0; if (H && h0) H.cur = h0; }
  }
  function back(o, t) { var lx = (o && o.lx) || 0, ly = (o && o.ly) || 0; return Math.hypot(lx, ly) > 0.4 ? Math.atan2(-ly, -lx) : 2.4 + 0.2 * S(t * 0.5); }
  // stage 3 flight forms, (x, cx, cy, r, t, o, fv, tb)
  var FLY = {
    sr_solar: function (x, cx, cy, r, t, o, fv, tb) {
      var i; x.save(); x.globalCompositeOperation = 'lighter';
      for (i = 0; i < 6; i++) { var a = t * 0.8 + i * TAU / 6, d = r * (1.05 + 0.3 * fv); ln(x, cx + C(a) * r * 0.9, cy + S(a) * r * 0.9, cx + C(a) * d, cy + S(a) * d, 'rgba(255,215,120,' + (0.25 + 0.4 * fv).toFixed(2) + ')', MX(1, r * 0.05)); }
      for (i = 0; i < 4; i++) dot(x, cx + C(tb) * r * (1.1 + i * 0.55) * fv, cy + S(tb) * r * (1.1 + i * 0.55) * fv, r * (0.22 - i * 0.04), 'rgba(255,170,70,' + (0.4 * fv).toFixed(2) + ')');
      x.restore();
    },
    sr_abyss: function (x, cx, cy, r, t, o, fv, tb) {
      var i; for (i = 0; i < 5; i++) { var a = tb + (i - 2) * 0.35, d = r * (1.2 + 0.9 * fv) * (0.7 + 0.15 * i % 3); dot(x, cx + C(a) * d, cy + S(a) * d, r * 0.07 * (1 - i * 0.12), 'rgba(40,20,70,' + (0.7 * fv).toFixed(2) + ')'); }
      arc(x, cx, cy, r * (1.2 + 0.25 * fv), tb + 1.6, tb + 4.6, 'rgba(150,90,255,' + (0.25 + 0.35 * fv).toFixed(2) + ')', MX(1, r * 0.05));
    },
    sr_sentinel: function (x, cx, cy, r, t, o, fv, tb) {
      var i; for (i = 0; i < 7; i++) { var a = i * TAU / 7 + t * 0.2, d = r * (1.0 + 0.4 * fv); ln(x, cx + C(a) * d, cy + S(a) * d, cx + C(a) * (d + r * 0.28), cy + S(a) * (d + r * 0.28), 'rgba(200,235,255,' + (0.35 + 0.4 * fv).toFixed(2) + ')', MX(1, r * 0.06)); }
      if (!lean()) for (i = 1; i < 7; i++) dot(x, cx + C(tb) * r * (0.8 + i * 0.35) * fv, cy + S(tb) * r * (0.8 + i * 0.35) * fv + S(t * 3 + i) * r * 0.08, r * 0.05, 'rgba(220,245,255,' + (0.5 * fv * (1 - i / 8)).toFixed(2) + ')');
    },
    sr_foundry: function (x, cx, cy, r, t, o, fv, tb) {
      var i; for (i = 0; i < 8; i++) { var q = (t * 1.4 + i / 8) % 1, d = r * (0.9 + 1.6 * q * fv); dot(x, cx + C(tb + (i - 3.5) * 0.12) * d, cy + S(tb + (i - 3.5) * 0.12) * d, r * 0.06 * (1 - q), 'rgba(255,' + (120 + 80 * (1 - q) | 0) + ',50,' + (0.8 * (1 - q) * fv).toFixed(2) + ')'); }
      arc(x, cx, cy, r * 1.05, tb + 2.2, tb + 4.1, 'rgba(255,110,40,' + (0.3 + 0.4 * fv).toFixed(2) + ')', MX(1, r * 0.06));
    },
    lg_clockwork: function (x, cx, cy, r, t, o, fv, tb) {
      var i; for (i = 0; i < 3; i++) arc(x, cx, cy, r * (1.1 + i * 0.22 + 0.15 * fv), t * (i % 2 ? -1 : 1) * 0.9 + i, t * (i % 2 ? -1 : 1) * 0.9 + i + 1.8, 'rgba(240,195,90,' + (0.35 + 0.35 * fv).toFixed(2) + ')', MX(1, r * 0.05));
      for (i = 1; i < 4; i++) dot(x, cx + C(tb) * r * (0.9 + i * 0.5) * fv, cy + S(tb) * r * (0.9 + i * 0.5) * fv, r * 0.05, 'rgba(255,215,120,' + (0.5 * fv).toFixed(2) + ')');
    },
    lg_halo: function (x, cx, cy, r, t, o, fv, tb) {
      var i; for (i = 0; i < 6; i++) { var a = t * (0.6 + fv) + i * TAU / 6, d = r * (1.2 + 0.35 * fv); dot(x, cx + C(a) * d, cy + S(a) * d * 0.8, r * 0.07, 'rgba(200,235,255,.9)'); if (!lean()) dot(x, cx + C(a - 0.25) * d, cy + S(a - 0.25) * d * 0.8, r * 0.04, 'rgba(200,235,255,.4)'); }
      arc(x, cx, cy, r * (1.2 + 0.35 * fv), 0, TAU, 'rgba(190,230,255,' + (0.15 + 0.3 * fv).toFixed(2) + ')', MX(1, r * 0.04));
    }
  };
  // Ember Phoenix stage 2 = "feather-shaped flame": the card / showroom flame gains two ember feather tongues (before this stage 2 looked like stage 1 on a still)
  var FL0 = A.flame;
  A.flame = function (x, id, fl, t, o) {
    var r = FL0.apply(this, arguments);
    if (id === 'lg_emberphoenix' && stOf(id, o) >= 2) {
      try {
        x.save(); x.globalCompositeOperation = 'lighter'; var L1 = MX(fl, 16) * 1.25 * (0.85 + 0.15 * S(t * 33)), k;
        for (k = -1; k <= 1; k += 2) { var g = x.createLinearGradient(0, 72, 0, 72 + L1 * 0.9); g.addColorStop(0, 'rgba(255,200,120,1)'); g.addColorStop(1, 'rgba(255,90,30,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(23 + k * 2, 72); x.quadraticCurveTo(23 + k * (10 + 2 * S(t * 7)), 72 + L1 * 0.45, 23 + k * 15, 72 + L1 * 0.85); x.quadraticCurveTo(23 + k * 4, 72 + L1 * 0.4, 23 + k * 5, 72); x.fill(); }
        x.restore();
      } catch (e) { try { x.restore(); } catch (e2) {} }
    }
    return r;
  };
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    if (item && item.s === 'liv' && LGR[item.id]) {
      o = Object.assign({ c: item.c }, o || {}); var k = size / 84, st = o.stage || 0;
      x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(k, k); x.translate(-23, -42);
      try { withStage(item.id, st, function () { var fl = (o.fl != null ? o.fl : 0.5) * 34 * (0.85 + 0.3 * S(t * 31 + item.id.length)); if (o.fl !== 0) A.flame(x, item.id, MX(8, fl), t, o); A.hull(x, item.id, t, o); }); } catch (e1) {}
      x.restore(); return;
    }
    if (item && item.s === 'gate' && LGG[item.id]) {
      o = o || {}; x.save(); x.translate(cx, cy); x.rotate(o.rot || -0.3);
      try { withStage(item.id, o.stage || 0, function () { A.portal(x, item.id, size, size * 0.62, t, 1, 1, 0, item.c, o.react, o.rp, 0); }); } catch (e2) {}
      x.restore(); return;
    }
    P0.apply(this, arguments);
    if (!item) return; var f = FLY[item.id];
    if (f && o && o.fv > 0.02) { var st2 = stOf(item.id, o); if (st2 >= 3) { try { x.save(); f(x, cx, cy, size, t, o, MX(0, MN(1, o.fv)), back(o, t)); } catch (e3) {} try { x.restore(); } catch (e4) {} } }
  };
  W.hubR387 = { rockets: LGR, gates: LGG, fly: FLY, version: 1 };
})();
