// ===== Round 383: Mythic completion. (1) the card / showroom / preview canvases drew the Mythic rockets and gates through the plain painters and skipped every stage layer (hull / portal wrappers of R356-R371); they now go through the layered ones, with the previewed stage. (2) Stage 4 "in flight" for the five Mythic asteroids: the flight speed (o.fv, from the runtime and a slow swell in the showroom) opens the shell / stretches the shards / moves the arms / lifts the plates / extends the facets. (3) Infinite Observatory: the entry portal draws the wave going in, the exit portal the matching wave coming out (delayed), instruments close up again after the passage (side from hub/script-120). (4) Seed moonlet and Mirror gate react to contact. Cosmetic only. =====
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR383) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  var MYR = { my_sovereign: 1, my_weaver: 1, my_eclipse: 1 }, MYG = { my_infobs: 1, my_cosmos: 1, my_timekeeper: 1, my_mirror: 1 };
  function col(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + MX(0, MN(1, a)).toFixed(3) + ')'; }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function arc(x, cx, cy, r, a0, a1, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.arc(cx, cy, MX(0.2, r), a0, a1); x.stroke(); }
  function glow(x, cx, cy, r, c, a) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col(c, a)); g.addColorStop(1, col(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  function stOf(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  // run fn with the previewed stage as the selected one (the portal layers read the selected stage, they get no options)
  function withStage(id, st, fn) {
    if (!st) return fn();
    var L = A.L, H = W.hubR351l, l0 = L && L.cur, h0 = H && H.cur, f = function (i) { return i === id ? st : (h0 ? h0(i) : 1); };
    try { if (L && l0) L.cur = f; if (H && h0) H.cur = f; return fn(); } finally { if (L && l0) L.cur = l0; if (H && h0) H.cur = h0; }
  }
  // angle pointing BACK along the path (the runtime hands over the smoothed velocity as lx / ly)
  function back(o, t) { var lx = (o && o.lx) || 0, ly = (o && o.ly) || 0; return Math.hypot(lx, ly) > 0.4 ? Math.atan2(-ly, -lx) : 2.4 + 0.2 * S(t * 0.5); }
  // ---------- stage 4+ flight forms (asteroids). (x, cx, cy, r, t, o, fv, tb) ----------
  var FLY = {
    sr_world: function (x, cx, cy, r, t, o, fv, tb) {
      var i, k;
      for (i = 0; i < 4; i++) { var s0 = i * TAU / 4 + t * 0.3; arc(x, cx, cy, r * (1.02 + 0.3 * fv), s0, s0 + 0.9, 'rgba(255,225,170,' + (0.2 + 0.4 * fv).toFixed(2) + ')', MX(1, r * 0.05)); }
      var ma = t * 0.9, ox = r * (0.6 + 0.8 * fv), oy = r * (0.25 + 0.35 * fv);
      dot(x, cx + C(ma) * ox, cy + S(ma) * oy, r * 0.09, 'rgba(235,235,225,.95)');
      if (!lean()) for (k = 1; k < 7; k++) { var b = ma - k * 0.16; dot(x, cx + C(b) * ox, cy + S(b) * oy, r * 0.04 * (1 - k / 8), 'rgba(220,220,255,' + (0.55 - k * 0.07).toFixed(2) + ')'); }
      for (k = 0; k < 3; k++) dot(x, cx + C(tb) * r * (1.15 + k * 0.6) * fv, cy + S(tb) * r * (1.15 + k * 0.6) * fv, r * (0.32 - k * 0.07), k % 2 ? 'rgba(110,170,255,' + (0.2 * fv).toFixed(2) + ')' : 'rgba(110,210,150,' + (0.2 * fv).toFixed(2) + ')');
    },
    sr_void: function (x, cx, cy, r, t, o, fv, tb) {
      var i; x.save(); x.lineCap = 'round';
      for (i = 0; i < 7; i++) { var a = t * 0.4 + i * TAU / 7, px = cx + C(a) * r * 1.15, py = cy + S(a) * r * 0.95, len = r * (0.3 + 0.9 * fv); ln(x, px, py, px + C(tb) * len, py + S(tb) * len, 'rgba(190,170,255,' + (0.35 + 0.4 * fv).toFixed(2) + ')', MX(1, r * 0.05)); dot(x, px, py, r * 0.045, 'rgba(235,225,255,.9)'); }
      x.strokeStyle = 'rgba(150,130,255,' + (0.25 + 0.35 * fv).toFixed(2) + ')'; x.lineWidth = MX(1, r * 0.05); x.beginPath(); x.ellipse(cx, cy, r * (1.3 + 0.25 * fv), r * (1.05 - 0.15 * fv), tb, 0.3, 4.1); x.stroke();
      if (!lean()) for (i = 0; i < 6; i++) { var u = (t * 0.3 + i / 6) % 1, rad = r * (1.9 - 1.2 * u), an = i * 1.05 + u * 2.2; dot(x, cx + C(an) * rad, cy + S(an) * rad, r * 0.03, 'rgba(255,255,255,' + (0.7 * u).toFixed(2) + ')'); }
      x.restore();
    },
    sr_forge: function (x, cx, cy, r, t, o, fv) {
      var i, tips = [];
      glow(x, cx, cy, r * 0.95, [255, 140, 40], 0.18 + 0.35 * fv);
      for (i = 0; i < 3; i++) {
        var a = i * TAU / 3 + t * 0.25, p0x = cx + C(a) * r * 0.95, p0y = cy + S(a) * r * 0.95, ea = a + 0.35 * S(t + i), ex = cx + C(ea) * r * (1.2 + 0.25 * fv), ey = cy + S(ea) * r * (1.2 + 0.25 * fv), tx = cx + C(a) * r * (1.45 + 0.35 * fv), ty = cy + S(a) * r * (1.45 + 0.35 * fv);
        x.lineCap = 'round'; ln(x, p0x, p0y, ex, ey, 'rgba(255,150,60,.85)', MX(1.2, r * 0.07)); ln(x, ex, ey, tx, ty, 'rgba(255,170,80,.85)', MX(1, r * 0.06)); dot(x, ex, ey, r * 0.05, 'rgba(255,220,150,.9)'); glow(x, tx, ty, r * 0.22, [255, 200, 110], 0.7); tips.push([tx, ty]);
      }
      for (i = 0; i < 3; i++) { var q = tips[i], w = tips[(i + 1) % 3], fl = 0.5 + 0.5 * S(t * 9 + i * 2); ln(x, q[0], q[1], w[0], w[1], 'rgba(255,200,120,' + ((0.15 + 0.35 * fv) * fl).toFixed(2) + ')', MX(0.8, r * 0.035)); }
    },
    sr_titan: function (x, cx, cy, r, t, o, fv) {
      var i; glow(x, cx, cy, r * (1.5 + 0.4 * fv), [90, 60, 140], 0.2 * fv);
      for (i = 0; i < 6; i++) {
        var a = i * TAU / 6 + t * 0.15, d = r * (1.0 + 0.35 * fv), px = cx + C(a) * d, py = cy + S(a) * d, s = r * 0.38, ca = C(a), sa = S(a);
        var P = [[-0.9, -0.5], [0.9, -0.6], [1, 0.5], [-0.8, 0.6]].map(function (v) { return [px + (v[0] * ca - v[1] * sa) * s, py + (v[0] * sa + v[1] * ca) * s]; });
        x.beginPath(); P.forEach(function (q, k) { k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.fillStyle = 'rgba(58,50,48,.92)'; x.fill(); x.strokeStyle = 'rgba(160,140,120,' + (0.3 + 0.3 * fv).toFixed(2) + ')'; x.lineWidth = MX(0.8, r * 0.04); x.stroke();
      }
    },
    sr_prism: function (x, cx, cy, r, t, o, fv) {
      var i; x.save(); x.globalCompositeOperation = 'lighter';
      for (i = 0; i < 6; i++) {
        var a = t * 1.1 + i * TAU / 6, d = r * (1.05 + 0.35 * fv), px = cx + C(a) * d, py = cy + S(a) * d, s = r * 0.15, hu = ((i * 60 + t * 50) % 360).toFixed(0);
        ln(x, cx, cy, px, py, 'hsla(' + hu + ',90%,70%,' + (0.12 + 0.18 * fv).toFixed(2) + ')', MX(0.8, r * 0.03));
        x.beginPath(); x.moveTo(px + C(a) * s * 1.2, py + S(a) * s * 1.2); x.lineTo(px + C(a + 2.5) * s, py + S(a + 2.5) * s); x.lineTo(px + C(a - 2.5) * s, py + S(a - 2.5) * s); x.closePath(); x.fillStyle = 'hsla(' + hu + ',90%,65%,.8)'; x.fill();
      }
      x.restore();
    }
  };
  // ---------- contact reactions that were missing ----------
  function seedReact(x, cx, cy, r, t, o) {
    var rx = MX(0, MN(1, o.react || 0)); if (rx < 0.04) return; var u = 1 - rx, i;
    arc(x, cx, cy, r * (0.8 + 1.7 * u), 0, TAU, 'rgba(255,236,150,' + (0.7 * rx).toFixed(2) + ')', MX(1, r * 0.06));
    if (!lean()) for (i = 0; i < 8; i++) { var a = i * 0.9 + 0.4, d = r * (0.6 + 1.5 * u) * (0.6 + 0.4 * ((i * 37) % 10) / 10); dot(x, cx + C(a) * d * 0.7, cy - Math.abs(S(a)) * d - u * r * 0.8, r * 0.07 * rx + 0.4, 'rgba(255,248,200,' + (0.9 * rx).toFixed(2) + ')'); }
  }
  // ---------- paint: layered rockets / gates + flight forms + seed ----------
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    if (item && item.s === 'liv' && MYR[item.id]) {
      o = Object.assign({ c: item.c }, o || {}); var k = size / 84, st = o.stage || 0;
      x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(k, k); x.translate(-23, -42);
      try { withStage(item.id, st, function () { var fl = (o.fl != null ? o.fl : 0.5) * 34 * (0.85 + 0.3 * S(t * 31 + item.id.length)); if (o.fl !== 0) A.flame(x, item.id, MX(8, fl), t, o); A.hull(x, item.id, t, o); }); } catch (e) {}
      x.restore(); return;
    }
    if (item && item.s === 'gate' && MYG[item.id]) {
      o = o || {}; x.save(); x.translate(cx, cy); x.rotate(o.rot || -0.3);
      try { withStage(item.id, o.stage || 0, function () { A.portal(x, item.id, size, size * 0.62, t, 1, 1, 0, item.c, o.react, o.rp, 0); }); } catch (e2) {}
      x.restore(); return;
    }
    P0.apply(this, arguments);
    if (!item) return; var f = FLY[item.id];
    if (f && o && o.fv > 0.02) { var st2 = stOf(item.id, o); if (st2 >= 4) { try { x.save(); f(x, cx, cy, size, t, o, MX(0, MN(1, o.fv)), back(o, t)); } catch (e3) {} try { x.restore(); } catch (e4) {} } }
    if (item.id === 'my_seed' && o) { try { x.save(); seedReact(x, cx, cy, size, t, o); } catch (e5) {} try { x.restore(); } catch (e6) {} }
  };
  // ---------- portals: Infinite Observatory sides, Mirror reaction ----------
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT0.apply(this, arguments);
    if (id !== 'my_infobs' && id !== 'my_mirror') return r;
    var re = MX(0, MN(1, rx || 0)); if (re < 0.03) return r; var st = stOf(id), u = 1 - re, side = W.__r383side || '';
    try {
      x.save(); x.globalAlpha *= al == null ? 1 : al;
      if (id === 'my_infobs' && st >= 4) {
        var ring = function (k, a) { x.strokeStyle = 'rgba(170,200,255,' + MX(0, a).toFixed(2) + ')'; x.lineWidth = MX(1, th * 0.07); x.beginPath(); x.ellipse(0, 0, MX(1, L0 * k), MX(1, th * k), 0, 0, TAU); x.stroke(); };
        var inW = function () { ring(1.05 - 0.85 * u, 0.85 * re); }, outW = function () { var v = MX(0, MN(1, (u - 0.18) / 0.82)); ring(0.2 + 0.95 * v, 0.85 * (1 - v)); };
        if (side === 'n') inW(); else if (side === 'x') outW(); else { if (u < 0.5) ring(1.05 - 0.85 * (u * 2), 0.85 * (1 - u * 2)); else ring(0.2 + 0.95 * (u * 2 - 1), 0.85 * (2 - u * 2)); }
        if (st >= 5 && u > 0.45) { var g = MX(0, 1 - (u - 0.45) / 0.55) * 0.7, k; for (k = 0; k < 3; k++) { var a0 = t * 0.4 + k * TAU / 3 + g; x.strokeStyle = 'rgba(210,225,255,' + (0.55 * MN(1, (u - 0.45) * 3)).toFixed(2) + ')'; x.lineWidth = MX(1, th * 0.08); x.beginPath(); x.ellipse(0, 0, L0 * 1.12, th * 1.12, 0, a0, a0 + 1.7 - g); x.stroke(); } }
      }
      if (id === 'my_mirror' && st >= 2) {
        var sx = (u * 2.4 - 1.2) * L0; x.save(); x.beginPath(); x.ellipse(0, 0, L0, th, 0, 0, TAU); x.clip(); x.globalCompositeOperation = 'lighter';
        var gr = x.createLinearGradient(sx - L0 * 0.25, -th, sx + L0 * 0.25, th); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + (0.5 * re).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(-L0, -th, L0 * 2, th * 2);
        x.restore(); x.strokeStyle = 'rgba(215,225,255,' + (0.5 * re).toFixed(2) + ')'; x.lineWidth = MX(1, th * 0.06); x.beginPath(); x.ellipse(0, 0, L0 * (1 + 0.25 * u), th * (1 + 0.25 * u), 0, 0, TAU); x.stroke();
      }
      x.restore();
    } catch (e1) { try { x.restore(); } catch (e2) {} }
    return r;
  };

  // ---------- Pulsar / Seed / Mirror get stages 4 and 5 (Mythic = five stages) ----------
  (function () {
    var L = A.L, H = W.hubR351l; if (!L || !L.count) return;
    var T = {
      my_pulsar: ['Magnetar: two thin beams sweep round the rock like a lighthouse.', 'Supernova echo: a contact sends a double shock shell and sparks, six sparks circle the rock.'],
      my_seed: ['Fruit: glowing fruit hangs at the branch tips and pollen drifts up.', 'Canopy: a full crown of light leaves and petals circling the moonlet; contact blooms it outward.'],
      my_mirror: ['Twin sky: a mirrored starfield shows inside the gate.', 'Through the glass: mirror shards turn round the frame and flash when something crosses.']
    };
    Object.keys(T).forEach(function (id) { if (L.count[id] < 5) { L.count[id] = 5; if (L.stages[id]) L.stages[id] = L.stages[id].concat(T[id]); } });
  })();
  var STG = { my_pulsar: 1, my_seed: 1, my_mirror: 1 };
  function pulsarX(x, cx, cy, r, t, o, st) {
    var rx = MX(0, MN(1, o.react || 0)), i;
    if (st >= 4) { var a = t * 0.9; x.save(); x.globalCompositeOperation = 'lighter'; for (i = 0; i < 2; i++) { var an = a + i * Math.PI, gx = x.createLinearGradient(cx, cy, cx + C(an) * r * 2.6, cy + S(an) * r * 2.6); gx.addColorStop(0, 'rgba(255,120,160,.7)'); gx.addColorStop(1, 'rgba(255,120,160,0)'); x.strokeStyle = gx; x.lineWidth = MX(1.5, r * 0.12); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + C(an) * r * 2.6, cy + S(an) * r * 2.6); x.stroke(); } x.restore(); }
    if (st >= 5) { for (i = 0; i < 6; i++) { var b = -t * 1.6 + i * TAU / 6; dot(x, cx + C(b) * r * 1.55, cy + S(b) * r * 1.55, MX(0.8, r * 0.05), 'rgba(255,200,215,.85)'); }
      if (rx > 0.04) { var u = 1 - rx; arc(x, cx, cy, r * (1.1 + 1.6 * u), 0, TAU, 'rgba(255,90,130,' + (0.7 * rx).toFixed(2) + ')', MX(1, r * 0.07)); arc(x, cx, cy, r * (1.0 + 1.1 * MX(0, u - 0.15)), 0, TAU, 'rgba(255,170,200,' + (0.5 * rx).toFixed(2) + ')', MX(1, r * 0.05)); } }
  }
  function seedX(x, cx, cy, r, t, o, st) {
    var i; if (st >= 4) { for (i = 0; i < 4; i++) { var a = -Math.PI / 2 + (i - 1.5) * 0.7, px = cx + C(a) * r * 1.25, py = cy + S(a) * r * 1.25 - r * 0.2, f = 0.6 + 0.4 * S(t * 2 + i); glow(x, px, py, r * 0.3, [255, 200, 100], 0.6 * f); dot(x, px, py, r * 0.1, 'rgba(255,235,170,.95)'); }
      if (!lean()) for (i = 0; i < 6; i++) { var u = (t * 0.25 + i / 6) % 1; dot(x, cx + (((i * 53) % 17) / 17 - 0.5) * r * 1.8, cy - u * r * 2.1, MX(0.5, r * 0.03), 'rgba(255,248,200,' + (0.7 * (1 - u)).toFixed(2) + ')'); } }
    if (st >= 5) { for (i = 0; i < 8; i++) { var b = t * 0.5 + i * TAU / 8; x.save(); x.translate(cx + C(b) * r * 1.45, cy + S(b) * r * 1.45); x.rotate(b); x.fillStyle = i % 2 ? 'rgba(255,190,220,.8)' : 'rgba(200,255,200,.75)'; x.beginPath(); x.ellipse(0, 0, r * 0.14, r * 0.07, 0, 0, TAU); x.fill(); x.restore(); }
      arc(x, cx, cy - r * 0.2, r * 1.15, Math.PI * 1.1, Math.PI * 1.9, 'rgba(180,255,170,.45)', MX(1, r * 0.06)); }
  }
  var P1 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P1.apply(this, arguments); if (!item || !STG[item.id]) return; o = o || {}; var st = stOf(item.id, o); if (st < 4) return;
    try { x.save(); (item.id === 'my_pulsar' ? pulsarX : item.id === 'my_seed' ? seedX : function () {})(x, cx, cy, size, t, o, st); } catch (e) {} try { x.restore(); } catch (e2) {}
  };
  // ---------- gates, stage by stage (Cosmos, Timekeeper, Infinite Observatory depth, Mirror 4 / 5) ----------
  function ell(x, L0, th, k, cl, w, a0, a1, rot) { x.strokeStyle = cl; x.lineWidth = MX(0.8, w); x.beginPath(); x.ellipse(0, 0, MX(1, L0 * k), MX(1, th * k), rot || 0, a0 || 0, a1 == null ? TAU : a1); x.stroke(); }
  function gateX(x, id, L0, th, t, rx, st, side) {
    var re = MX(0, MN(1, rx || 0)), u = 1 - re, i;
    if (id === 'my_infobs' && st >= 3) {   // looking inward: a distant bright structure and stars at three depths
      x.save(); x.beginPath(); x.ellipse(0, 0, L0 * 0.86, th * 0.86, 0, 0, TAU); x.clip();
      glow(x, 0, 0, th * 0.55, [200, 215, 255], 0.5); ell(x, L0, th, 0.2, 'rgba(235,240,255,.7)', th * 0.05, 0, 4.4, t * 0.5); ell(x, L0, th, 0.14, 'rgba(235,240,255,.55)', th * 0.04, 1, 5, -t * 0.7);
      for (i = 0; i < 12; i++) { var dpt = 1 + (i % 3), px = (((i * 37 + t * 6 * dpt * 0.3) % 100) / 100 - 0.5) * L0 * 1.7, py = ((((i * 71) % 100) / 100) - 0.5) * th * 1.5; dot(x, px, py, th * 0.025 * (4 - dpt) * 0.6 + 0.4, 'rgba(255,255,255,' + (0.35 + 0.15 * (4 - dpt)).toFixed(2) + ')'); }
      x.restore();
    }
    if (id === 'my_cosmos') {
      if (st >= 2) { x.save(); for (i = 0; i < 9; i++) { var a0 = i * TAU / 9 + 0.12, rr = 1 + 0.07 * S(i * 2.7 + 1); ell(x, L0, th, rr, 'rgba(200,170,255,.5)', th * 0.06, a0, a0 + 0.52); var ma = a0 + 0.52 + 0.14; dot(x, C(ma) * L0 * 1.02, S(ma) * th * 1.02, th * 0.045, 'rgba(255,240,255,.75)'); } x.restore(); }
      if (st >= 4 && re > 0.03) { for (i = 0; i < 6; i++) { var fa = i * TAU / 6 + 0.4, k = 1.25 - 0.9 * re * 0.7 * 1; dot(x, C(fa) * L0 * k, S(fa) * th * k, th * 0.06, 'rgba(225,200,255,' + (0.4 + 0.5 * re).toFixed(2) + ')'); } ell(x, L0, th, 0.2 + 0.7 * u, 'rgba(210,190,255,' + (0.5 * re).toFixed(2) + ')', th * 0.05); ell(x, L0, th, 0.1 + 0.55 * u, 'rgba(255,255,255,' + (0.3 * re).toFixed(2) + ')', th * 0.04); }
      if (st >= 5 && re > 0.03) { for (i = 0; i < 5; i++) { var pa = i * TAU / 5 + 0.3; dot(x, C(pa) * L0 * 0.92, S(pa) * th * 0.92, th * 0.07, 'rgba(245,225,255,' + (0.9 * re).toFixed(2) + ')'); if (i) { var pb = (i - 1) * TAU / 5 + 0.3; ln(x, C(pa) * L0 * 0.92, S(pa) * th * 0.92, C(pb) * L0 * 0.92, S(pb) * th * 0.92, 'rgba(235,215,255,' + (0.4 * re).toFixed(2) + ')', MX(0.8, th * 0.03)); } }
        for (i = 0; i < 4; i++) { var v = MX(0, MN(1, u * 1.4 - i * 0.12)); if (v <= 0 || v >= 1) continue; var dy = (side === 'x' ? 1 : -1) * (side === 'x' ? v : 1 - v) * th * 1.6; dot(x, (i - 1.5) * L0 * 0.3, dy, th * 0.05, 'rgba(255,245,255,' + (0.9 * (1 - v)).toFixed(2) + ')'); } }
    }
    if (id === 'my_timekeeper') {
      if (st >= 4 && re > 0.03) { for (i = 0; i < 3; i++) { var al = MX(0, MN(1, re * 2.2 - i * 0.3)); ell(x, L0, th, 0.55 + i * 0.17, 'rgba(255,225,160,' + (0.7 * al).toFixed(2) + ')', th * 0.06, 0, TAU, 0); } }
      if (st >= 5) { for (i = 0; i < 12; i++) { var ta = i * TAU / 12, a2 = ta + t * 0.05; ln(x, C(ta) * L0 * 0.9, S(ta) * th * 0.9, C(ta) * L0 * 1.0, S(ta) * th * 1.0, 'rgba(255,225,160,.55)', MX(0.8, th * 0.04)); }
        var kk = re > 0.03 ? (side === 'x' ? 0.3 + 0.7 * u : 1 - 0.7 * u) : 1; for (i = 0; i < 3; i++) { var ma2 = t * (0.6 + i * 0.5) * (side === 'x' ? -1 : 1) + i * 2.1; dot(x, C(ma2) * L0 * 0.78 * kk, S(ma2) * th * 0.78 * kk, th * 0.07, 'rgba(255,240,200,.9)'); } }
    }
    if (id === 'my_mirror') {
      if (st >= 4) { x.save(); x.beginPath(); x.ellipse(0, 0, L0 * 0.86, th * 0.86, 0, 0, TAU); x.clip(); for (i = 0; i < 9; i++) { var sx = (((i * 41) % 100) / 100 - 0.5) * L0 * 1.6, sy = (((i * 67) % 100) / 100) * th * 0.8, tw = 0.4 + 0.4 * S(t * 2 + i); dot(x, sx, -sy * 0.9 - th * 0.05, th * 0.035, 'rgba(235,240,255,' + tw.toFixed(2) + ')'); dot(x, sx, sy * 0.9 + th * 0.05, th * 0.03, 'rgba(235,240,255,' + (tw * 0.6).toFixed(2) + ')'); } ln(x, -L0, 0, L0, 0, 'rgba(215,225,255,.3)', MX(0.8, th * 0.03)); x.restore(); }
      if (st >= 5) { for (i = 0; i < 7; i++) { var sa = t * 0.5 + i * TAU / 7, px2 = C(sa) * L0 * 1.08, py2 = S(sa) * th * 1.08, fl = MX(0, re) * 0.8 + 0.25; x.save(); x.translate(px2, py2); x.rotate(sa); x.fillStyle = 'rgba(225,235,255,' + (0.4 * fl + 0.2).toFixed(2) + ')'; x.beginPath(); x.moveTo(th * 0.14, 0); x.lineTo(-th * 0.08, th * 0.09); x.lineTo(-th * 0.08, -th * 0.09); x.closePath(); x.fill(); x.restore(); } }
    }
  }
  var PT1 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT1.apply(this, arguments);
    if (id !== 'my_infobs' && id !== 'my_cosmos' && id !== 'my_timekeeper' && id !== 'my_mirror') return r;
    try { x.save(); x.globalAlpha *= al == null ? 1 : al; gateX(x, id, L0, th, t, rx, stOf(id), W.__r383side || ''); } catch (e1) {} try { x.restore(); } catch (e2) {}
    return r;
  };
  // ---------- Star Weaver stage 4 / 5: stars form behind the craft and connect, then open into a unique formation ----------
  var HW0 = A.hull;
  A.hull = function (x, id, t, o) {
    var r = HW0.apply(this, arguments); if (id !== 'my_weaver') return r; var st = stOf(id, o); if (st < 4) return r;
    try { x.save(); x.globalCompositeOperation = 'lighter'; var pts = [], i, ph = (t * 0.5) % 1;
      for (i = 0; i < 6; i++) { var u = (i + ph) / 6, px = 23 + S(i * 2.1 + t) * 12 * (0.4 + u), py = 70 + u * 38; pts.push([px, py, 1 - u]); }
      for (i = 0; i < pts.length; i++) { var q = pts[i]; dot(x, q[0], q[1], 1.6 * q[2] + 0.4, 'rgba(255,240,200,' + (0.9 * q[2]).toFixed(2) + ')'); if (i) ln(x, pts[i - 1][0], pts[i - 1][1], q[0], q[1], 'rgba(255,225,150,' + (0.4 * q[2]).toFixed(2) + ')', 0.7); }
      if (st >= 5) { var br = 0.5 + 0.5 * S(t * 0.8), sp = 0.55 + 0.45 * br, F = [[-44, -20], [-52, 4], [-36, 22], [0, -40], [36, 22], [52, 4], [44, -20]], prev = null;
        F.forEach(function (f) { var fx = 23 + f[0] * sp, fy = 42 + f[1]; dot(x, fx, fy, 1.4, 'rgba(255,240,200,.85)'); if (prev) ln(x, prev[0], prev[1], fx, fy, 'rgba(255,225,150,.3)', 0.6); prev = [fx, fy]; }); }
      x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
    return r;
  };
  W.hubR383 = { fly: Object.keys(FLY), version: 1, pulsar: function (cx, x0, y0, r, t, st) { try { cx.save(); pulsarX(cx, x0, y0, r, t, {}, st); } catch (e) {} try { cx.restore(); } catch (e2) {} }, seed: function (cx, x0, y0, r, t, st) { try { cx.save(); seedX(cx, x0, y0, r, t, {}, st); } catch (e) {} try { cx.restore(); } catch (e2) {} } };
})();
