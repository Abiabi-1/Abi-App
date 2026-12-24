// ===== Round 385: Mythic layers, the brief parts that were still missing (see FEATURES_V385_MYTHIC_REMAINING_PARTS.md). World day / night band + atmosphere, Void front / behind shards + idle streaks + rim pulse + impact hold, Forge cooling edge, Garden base-to-tip light + varied branches + returning particles, Crown jewel + curved piece paths, Timekeeper hands, and a themed showroom scene behind the big view for all 17 Mythics. Drawn over the existing painters; stage from o.stage or hubR351l.cur(id). Lean mode keeps main shapes and drops small particles. Cosmetic only.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR385) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  function rr(o) { return MX(0, MN(1, (o && o.react) || 0)); }
  function sm(u) { u = MX(0, MN(1, u)); return u * u * (3 - 2 * u); }
  function sn(i) { var v = S(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function stg(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function arc(x, cx, cy, r, a0, a1, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.arc(cx, cy, MX(0.2, r), a0, a1); x.stroke(); }
  function glow(x, cx, cy, r, c, a) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + MX(0, MN(1, a)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  var M = { off: false, scene: true, version: 1 };
  // ======================= BODIES (asteroids, moonlets): (x, cx, cy, r, t, o, st) =======================
  var BODY = {
    // 111 slow day / night band across the inner world, 163 thin atmosphere between shell pieces
    sr_world: function (x, cx, cy, r, t, o, st) {
      if (st >= 2) { arc(x, cx, cy, r * 0.88, 0, TAU, 'rgba(130,190,255,.16)', MX(1, r * 0.07)); arc(x, cx, cy, r * 0.84, 0, TAU, 'rgba(190,225,255,.1)', MX(0.6, r * 0.03)); }
      if (st >= 3) {
        var u = (t * 0.035) % 1, bx = cx + (u - 0.5) * r * 3.2;
        x.save(); x.beginPath(); x.arc(cx, cy, r * 0.8, 0, TAU); x.clip();
        var g = x.createLinearGradient(bx - r * 0.9, 0, bx + r * 0.9, 0); g.addColorStop(0, 'rgba(0,0,15,0)'); g.addColorStop(0.55, 'rgba(0,0,15,.38)'); g.addColorStop(0.62, 'rgba(255,200,130,.22)'); g.addColorStop(1, 'rgba(0,0,15,0)');
        x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore();
      }
    },
    // 55 shards in front of / behind the core, 165 idle streaks, 166 uneven rim pulse, 56 impact contracts, holds, releases
    sr_void: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i, n = lean() ? 3 : 5;
      for (i = 0; i < 6; i++) { var sa = i * 1.05 + 0.4, hold = (i * 0.37) % 1, a = sa + t * (0.45 + 0.1 * (i % 3)), pulse = 0.5 + 0.5 * S(t * 0.7 + i * 2.3); arc(x, cx, cy, r * 0.62, a, a + 0.5, 'rgba(200,185,255,' + (0.1 + 0.3 * pulse * (0.5 + 0.5 * sn(i + 40)) + 0.05 * hold).toFixed(3) + ')', MX(0.7, r * 0.04)); }
      if (st >= 2) for (i = 0; i < n; i++) {
        var th = t * (0.55 + 0.12 * i) + i * TAU / n, front = S(th) > 0, d = r * (0.95 + 0.12 * (i % 3)), px = cx + C(th) * d, py = cy + S(th) * d * 0.45 * (i % 2 ? 1 : -1) * 0.5;
        if (!front && Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy)) < r * 0.62) continue;
        x.save(); x.translate(px, py); x.rotate(th * 2); x.fillStyle = front ? 'rgba(30,22,60,.95)' : 'rgba(20,14,40,.7)'; x.strokeStyle = front ? 'rgba(230,215,255,.85)' : 'rgba(150,130,200,.3)'; x.lineWidth = MX(0.5, r * 0.03);
        x.beginPath(); x.moveTo(0, -r * 0.13); x.lineTo(r * 0.07, r * 0.09); x.lineTo(-r * 0.08, r * 0.06); x.closePath(); x.fill(); x.stroke(); x.restore();
      }
      if (!lean()) for (i = 0; i < 3; i++) { var f = (t * 0.18 + i * 0.33) % 1, ba = i * 2.1 + 0.6, rad = r * (1.9 - 1.35 * f), sw = ba + f * 1.3; dot(x, cx + C(sw) * rad, cy + S(sw) * rad, r * 0.03 * (1 - f * 0.5), 'rgba(215,200,255,' + (0.7 * (1 - f)).toFixed(3) + ')'); }
      if (st >= 5 && rx > 0.02) { var hr = rx > 0.75 ? 0.7 : 0.7 + ((0.75 - rx) / 0.75) * 0.9; arc(x, cx, cy, r * hr, 0, TAU, 'rgba(225,210,255,' + (0.6 * MN(1, rx * 1.4)).toFixed(3) + ')', MX(1, r * (rx > 0.75 ? 0.08 : 0.05))); }
    },
    // 122 outer metal glows orange after impact and cools to a dark idle
    sr_forge: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o); if (st < 4 || rx < 0.03) return;
      var hot = MN(1, rx * 1.3); arc(x, cx, cy, r * 0.97, 0, TAU, 'rgba(' + (120 + 135 * hot | 0) + ',' + (40 + 80 * hot * hot | 0) + ',20,' + (0.2 + 0.6 * hot).toFixed(3) + ')', MX(1, r * 0.1));
      if (!lean()) for (var i = 0; i < 6; i++) { var a = i * 1.05 + t * 0.2; dot(x, cx + C(a) * r * 0.97, cy + S(a) * r * 0.97, r * 0.03, 'rgba(255,190,100,' + (0.6 * hot).toFixed(3) + ')'); }
    },
    // 73 / 132 light runs base to tip (tips last), 131 varied branch height, 74 part of the particles return as the branches fold
    my_garden: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i;
      for (i = 0; i < 5; i++) {
        var a = -Math.PI / 2 + (i - 2) * 0.5, len = 0.18 + 0.28 * sn(i + 60), x0 = cx + C(a) * r * 1.0, y0 = cy + S(a) * r * 1.0, x1 = cx + C(a) * r * (1.0 + len), y1 = cy + S(a) * r * (1.0 + len);
        ln(x, x0, y0, x1, y1, 'rgba(120,230,170,.35)', MX(0.6, r * 0.05));
        var u = ((t * 0.5 - i * 0.14) % 1 + 1) % 1; dot(x, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r * 0.045, 'rgba(210,255,225,' + (0.35 + 0.5 * u).toFixed(3) + ')');
        if (u > 0.8) dot(x, x1, y1, r * 0.08, 'rgba(235,255,240,' + (0.9 * (u - 0.8) / 0.2).toFixed(3) + ')');
      }
      if (st >= 4 && rx > 0.02 && rx < 0.6 && !lean()) for (i = 0; i < 3; i++) { var k = 1 - rx / 0.6, pa = -Math.PI / 2 + (i - 1) * 0.6, d = r * (2.1 - 0.9 * k); dot(x, cx + C(pa) * d, cy + S(pa) * d, r * 0.03, 'rgba(175,255,210,' + (0.6 * k).toFixed(3) + ')'); }
    },
    // 185 jewel on one point, 76 pieces travel curved paths around the moonlet, never through it
    my_crown: function (x, cx, cy, r, t, o, st) {
      var rx = rr(o), i, jy = cy - r * 1.28;
      if (st >= 2) { var p = 0.6 + 0.4 * S(t * 1.6) + 0.5 * rx; glow(x, cx, jy, r * 0.5, [255, 90, 120], 0.25 * p); x.save(); x.translate(cx, jy); x.fillStyle = 'rgba(255,110,140,.95)'; x.strokeStyle = 'rgba(255,230,235,.9)'; x.lineWidth = MX(0.5, r * 0.025); x.beginPath(); x.moveTo(0, -r * 0.12); x.lineTo(r * 0.09, 0); x.lineTo(0, r * 0.12); x.lineTo(-r * 0.09, 0); x.closePath(); x.fill(); x.stroke(); x.restore(); }
      if (st >= 4 && rx > 0.05) for (i = 0; i < 5; i++) {
        var q = sm(rx * 1.6 - i * 0.1), end = -Math.PI / 2 + (i - 2) * 0.55, start = end + (i % 2 ? 1 : -1) * 1.6, ang = end + (start - end) * q, rad = r * (1.25 + 0.35 * S(Math.PI * q));
        if (q > 0.02 && q < 0.98) { dot(x, cx + C(ang) * rad, cy + S(ang) * rad, r * 0.05, 'rgba(255,225,150,.85)'); for (var k = 1; k < 4; k++) { var q2 = MX(0, q - k * 0.05), a2 = end + (start - end) * q2, r2 = r * (1.25 + 0.35 * S(Math.PI * q2)); dot(x, cx + C(a2) * r2, cy + S(a2) * r2, r * 0.03, 'rgba(255,225,150,' + (0.35 - k * 0.08).toFixed(3) + ')'); } }
      }
    }
  };
  // ======================= GATES: (x, L0, th, t, rx, st) in the portal's local frame =======================
  var GATE = {
    // 137 slender independent hands sweep together during traversal, 138 return gradually to their own speeds
    my_timekeeper: function (x, L0, th, t, rx, st) {
      if (st < 4) return;
      var common = t * 3.2, i, spd = [0.5, -0.33, 0.21], len = [0.5, 0.68, 0.84], b = sm(rx * 1.6);
      for (i = 0; i < 3; i++) { var idle = t * spd[i] + i * 2, a = idle + (common - idle) * b; ln(x, 0, 0, C(a) * L0 * len[i], S(a) * th * len[i], 'rgba(255,230,160,' + (0.45 + 0.4 * b).toFixed(3) + ')', i === 0 ? 1.3 : 0.8); dot(x, C(a) * L0 * len[i], S(a) * th * len[i], 1.2, 'rgba(255,240,190,.9)'); }
    }
  };
  // ======================= showroom scene behind the big view (all 17 Mythics) =======================
  var THEME = {
    sr_world: [[70, 150, 210], 'stars'], sr_void: [[130, 90, 220], 'in'], my_sovereign: [[170, 140, 255], 'rays'], my_observatory: [[120, 160, 230], 'stars'], my_infobs: [[110, 130, 235], 'rings'],
    sr_forge: [[255, 120, 40], 'embers'], sr_titan: [[200, 150, 100], 'dust'], sr_prism: [[200, 120, 255], 'bands'], my_weaver: [[130, 190, 255], 'net'], my_eclipse: [[190, 205, 235], 'corona'],
    my_garden: [[90, 220, 150], 'spores'], my_crown: [[255, 205, 110], 'rays'], my_cosmos: [[170, 110, 230], 'stars'], my_timekeeper: [[255, 210, 120], 'rings'], my_pulsar: [[120, 230, 255], 'rays'], my_seed: [[120, 230, 140], 'spores'], my_mirror: [[190, 215, 255], 'bands']
  };
  function scene(x, id, w, h, t) {
    var T = THEME[id]; if (!T) return; var c = T[0], m = T[1], cx = w / 2, cy = h / 2, R = MN(w, h) * 0.5, i, col = function (a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
    x.save(); x.globalCompositeOperation = 'destination-over';
    if (m === 'rays') for (i = 0; i < 8; i++) { var a = i * TAU / 8 + t * 0.05; x.fillStyle = col(0.05); x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R * 1.6, a, a + 0.18); x.closePath(); x.fill(); }
    else if (m === 'rings') for (i = 1; i < 5; i++) arc(x, cx, cy, R * (0.4 + i * 0.28), t * 0.05 * i, t * 0.05 * i + 2.4, col(0.12), 1);
    else if (m === 'bands') for (i = 0; i < 5; i++) { x.fillStyle = 'hsla(' + (((t * 12 + i * 60) % 360) | 0) + ',80%,60%,.05)'; x.fillRect(0, h * (0.15 + i * 0.16), w, h * 0.07); }
    else if (m === 'net') { var P = []; for (i = 0; i < 9; i++) P.push([cx + C(i * 2.3) * R * (0.5 + 0.5 * sn(i)), cy + S(i * 2.3) * R * (0.4 + 0.5 * sn(i + 9))]); for (i = 1; i < 9; i++) ln(x, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], col(0.14), 0.7); P.forEach(function (q) { dot(x, q[0], q[1], 1.6, col(0.5)); }); }
    else if (m === 'corona') arc(x, cx, cy, R * 0.75, 0, TAU, col(0.22), R * 0.06);
    else if (m === 'in') for (i = 0; i < 12; i++) { var f = (t * 0.1 + i / 12) % 1, a2 = i * 1.9, rad = R * (1.4 - 1.1 * f); dot(x, cx + C(a2 + f) * rad, cy + S(a2 + f) * rad, 1.4, col(0.6 * (1 - f))); }
    else for (i = 0; i < 18; i++) { var k = sn(i + 80), f2 = (t * (m === 'embers' ? 0.12 : 0.03) * (0.5 + k) + k) % 1, px = cx + (sn(i + 30) - 0.5) * w * 0.9, py = m === 'embers' ? h * (1.05 - f2 * 1.1) : cy + (sn(i + 50) - 0.5) * h * 0.9 + S(t * 0.2 + i) * 6; dot(x, px, py, 0.8 + k * 1.4, col(m === 'stars' ? 0.5 : 0.45)); }
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3); g.addColorStop(0, col(0.22)); g.addColorStop(1, col(0)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.restore();
  }
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P0.apply(this, arguments); if (M.off || !item) return; var f = BODY[item.id];
    if (f) { try { x.save(); f(x, cx, cy, size, t || 0, o || {}, stg(item.id, o)); } catch (e) {} try { x.restore(); } catch (e2) {} }
    if (M.scene && THEME[item.id]) { try { var cv = x.canvas; if (cv && cv.classList && cv.classList.contains('r349-big')) scene(x, item.id, cv.width / (cv.__r || 1), cv.height / (cv.__r || 1), t || 0); } catch (e3) {} }
  };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx) { var r = PT0.apply(this, arguments); var f = !M.off && GATE[id]; if (f) { try { x.save(); x.globalAlpha *= al == null ? 1 : al; f(x, L0, th, t || 0, MX(0, MN(1, rx || 0)), stg(id)); } catch (e1) {} try { x.restore(); } catch (e2) {} } return r; };
  M.drawScene = scene; M.parts = Object.keys(BODY).concat(Object.keys(GATE)); M.themes = Object.keys(THEME); W.hubR385 = M;
})();
