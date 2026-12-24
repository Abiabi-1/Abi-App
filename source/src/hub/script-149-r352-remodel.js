// ===== Round 352: remodel of every existing shop look. One material painter per asteroid (named, earned, crate and generated items), parametric rockets / moonlets / portals, icons for titles, abilities and themes, and the default looks. Same painter on the card, in the showroom and in the app (through the R349 hooks). Nothing here changes ids, names, rarity, price, ownership or acquisition. =====
(function () {
  var W = window, D = document; if (W.hubR352) return;
  var A = W.hubR349; if (!A || !A.rockCore) { setTimeout(function () { if (!W.hubR352) { var s = D.createElement('script'); } }, 0); }
  var TAU = Math.PI * 2;
  function boot() {
    A = W.hubR349; if (!A || !A.rockCore || !A.L) return setTimeout(boot, 250);
    var rgba = A.rgba, mix = A.mix, glow = A.glow, rngf = A.rngf, hs = A.hs, feat = A.feat, walk = A.walk, strokeS = A.strokeS, cl = A.cl, rockCore = A.rockCore, ease = A.ease;
    var K = [0, 0, 0], WH = [255, 255, 255];
    function lean() { return !!W.__r348lean; }

    // ---------- surface features (drawn inside the rock; S = {x, sp, cx, cy, R, t, rot, P, id, rx, k}) ----------
    var F = {};
    F.plates = function (S, col) { var pl = feat(S.id, 'pl', function (r) { var a = []; for (var i = 0; i < 9; i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.34 + r() * 0.3, 0.2 + r() * 0.22, r()]); return a; }), x = S.x;
      pl.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.12) return; var w = S.R * q[2] * (0.4 + 0.6 * p[2]), h = S.R * q[3] * (0.5 + 0.5 * p[2]); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.rotate(Math.atan2(p[1], p[0]) + q[4] - 0.5);
        x.fillStyle = rgba(mix(S.P.b, col, 0.25 + 0.3 * q[4]), 0.85 * p[2]); x.fillRect(-w / 2, -h / 2, w, h); x.strokeStyle = rgba(col, 0.5 * p[2]); x.lineWidth = Math.max(0.5, S.R * 0.03); x.beginPath(); x.moveTo(-w / 2, h / 2); x.lineTo(-w / 2, -h / 2); x.lineTo(w / 2, -h / 2); x.stroke();
        x.strokeStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.moveTo(w / 2, -h / 2); x.lineTo(w / 2, h / 2); x.lineTo(-w / 2, h / 2); x.stroke(); x.restore(); }); };
    F.scratch = function (S, col) { var sc = feat(S.id, 'sc', function (r) { var a = []; for (var i = 0; i < 14; i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.15 + r() * 0.3, r() * 3]); return a; }), x = S.x; x.lineCap = 'round';
      sc.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.15) return; var L = S.R * q[2] * p[2], a = q[3]; x.strokeStyle = rgba(col, 0.5 * p[2]); x.lineWidth = Math.max(0.4, S.R * 0.02); x.beginPath(); x.moveTo(S.cx + p[0] - Math.cos(a) * L / 2, S.cy + p[1] - Math.sin(a) * L / 2); x.lineTo(S.cx + p[0] + Math.cos(a) * L / 2, S.cy + p[1] + Math.sin(a) * L / 2); x.stroke(); }); };
    F.layers = function (S, col) { var x = S.x; x.lineCap = 'round'; for (var i = -5; i <= 5; i++) { var la = i * 0.27, on = i % 2 === 0; x.strokeStyle = rgba(on ? col : K, on ? 0.34 : 0.4); x.lineWidth = Math.max(0.6, S.R * 0.05); x.beginPath(); var run = false; for (var k = 0; k <= 30; k++) { var lo = -1.6 + k * 0.105 + Math.sin(k * 0.7 + i) * 0.05, p = S.sp(lo, la + Math.sin(k * 0.5 + i * 2) * 0.04); if (p[2] < 0.05) { run = false; continue; } if (!run) { x.moveTo(S.cx + p[0], S.cy + p[1]); run = true; } else x.lineTo(S.cx + p[0], S.cy + p[1]); } x.stroke(); } };
    F.cracks = function (S, col, glw, n) { var x = S.x, f = feat(S.id, 'ck' + (n || 7), function (r) { var a = []; for (var i = 0; i < (n || 7); i++) a.push(walk(r, 8, r() * TAU, (r() - 0.5) * 1.7, 0.2)); return a; }), w = 0.55 + 0.25 * Math.sin(S.t * 0.8 + S.k) + 0.5 * S.rx; x.lineCap = 'round';
      if (glw) { x.shadowColor = rgba(col, 0.8); x.shadowBlur = S.R * 0.15; } x.strokeStyle = rgba(glw ? col : K, glw ? Math.min(1, 0.25 + 0.3 * w) : 0.6); x.lineWidth = Math.max(0.6, S.R * (glw ? 0.035 : 0.03)); f.forEach(function (ln) { strokeS(x, S.cx, S.cy, ln, S.sp); }); x.shadowBlur = 0; };
    F.patches = function (S, col, n, hi) { var x = S.x, f = feat(S.id, 'pt' + (n || 8), function (r) { var a = []; for (var i = 0; i < (n || 8); i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.14 + r() * 0.24, r()]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var rr = S.R * q[2] * (0.5 + 0.5 * p[2]); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.scale(0.35 + 0.65 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); var g = x.createRadialGradient(-rr * 0.2, -rr * 0.2, 0, 0, 0, rr); g.addColorStop(0, rgba(mix(col, WH, hi ? 0.25 : 0), 0.9 * p[2])); g.addColorStop(0.75, rgba(col, 0.55 * p[2])); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); x.restore(); }); };
    F.veins = function (S, col, wd, n, glw) { var x = S.x, f = feat(S.id, 'vn' + (n || 5), function (r) { var a = []; for (var i = 0; i < (n || 5); i++) a.push(walk(r, 10, r() * TAU, (r() - 0.5) * 1.6, 0.22)); return a; }); x.lineCap = 'round'; x.lineJoin = 'round'; if (glw) { x.shadowColor = rgba(col, 0.7); x.shadowBlur = S.R * 0.1; } x.strokeStyle = rgba(col, 0.6); x.lineWidth = Math.max(0.6, S.R * (wd || 0.04)); f.forEach(function (ln) { strokeS(x, S.cx, S.cy, ln, S.sp); }); x.shadowBlur = 0; };
    F.flecks = function (S, cols, n) { var x = S.x, f = feat(S.id, 'fl' + (n || 40), function (r) { var a = []; for (var i = 0; i < (n || 40); i++) a.push([r() * TAU, (r() - 0.5) * 2.4, 0.03 + r() * 0.05, r(), r()]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var sh = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(q[0] * 2 + S.rot * 3 + q[3] * 6)), 3), c = cols[Math.floor(q[4] * cols.length)]; x.fillStyle = rgba(c, (0.35 + 0.65 * sh) * p[2]); x.beginPath(); x.arc(S.cx + p[0], S.cy + p[1], Math.max(0.5, S.R * q[2] * p[2]), 0, TAU); x.fill(); }); };
    F.bands = function (S, cols, wob) { var x = S.x, n = cols.length; x.lineCap = 'round'; for (var i = 0; i < n; i++) { var la = -0.9 + i * (1.8 / Math.max(1, n - 1)); x.strokeStyle = rgba(cols[i], 0.5); x.lineWidth = Math.max(0.7, S.R * 0.07); x.beginPath(); var run = false; for (var k = 0; k <= 34; k++) { var lo = -1.7 + k * 0.1, p = S.sp(lo, la + Math.sin(k * 0.45 + i * 1.7) * (wob || 0.12)); if (p[2] < 0.05) { run = false; continue; } if (!run) { x.moveTo(S.cx + p[0], S.cy + p[1]); run = true; } else x.lineTo(S.cx + p[0], S.cy + p[1]); } x.stroke(); } };
    F.cavities = function (S, n) { var x = S.x, f = feat(S.id, 'cv' + (n || 16), function (r) { var a = []; for (var i = 0; i < (n || 16); i++) a.push([r() * TAU, (r() - 0.5) * 2.2, 0.05 + r() * 0.12 * (r() > 0.7 ? 2 : 1)]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var rr = Math.max(0.8, S.R * q[2] * (0.4 + 0.6 * p[2])); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.scale(0.4 + 0.6 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); x.strokeStyle = rgba(S.P.l, 0.35 * p[2]); x.lineWidth = Math.max(0.4, rr * 0.2); x.beginPath(); x.arc(0, 0, rr, 0.5, 2.6); x.stroke(); x.restore(); }); };
    F.facets = function (S, col, n) { var x = S.x, f = feat(S.id, 'fc' + (n || 8), function (r) { var a = []; for (var i = 0; i < (n || 8); i++) { var lo = r() * TAU, la = (r() - 0.5) * 2, s = 0.3 + r() * 0.3; a.push([[lo, la], [lo + s, la + (r() - 0.5) * 0.4], [lo + s * 0.4, la + s * 0.9], r()]); } return a; });
      f.forEach(function (q, i) { var ps = [q[0], q[1], q[2]].map(function (a) { return S.sp(a[0], a[1]); }); if (ps[0][2] < 0.1 && ps[1][2] < 0.1) return; var lit = 0.12 + 0.5 * Math.max(0, Math.sin(S.rot * 2 + q[3] * 6 + i)); x.fillStyle = rgba(mix(col, WH, 0.3), lit * Math.max(ps[0][2], 0.2)); x.strokeStyle = rgba(WH, 0.3 * Math.max(ps[0][2], 0.2)); x.lineWidth = Math.max(0.4, S.R * 0.02); x.beginPath(); ps.forEach(function (p, j) { j ? x.lineTo(S.cx + p[0], S.cy + p[1]) : x.moveTo(S.cx + p[0], S.cy + p[1]); }); x.closePath(); x.fill(); x.stroke(); }); };
    F.ice = function (S, col) { var x = S.x, g = x.createRadialGradient(S.cx - S.R * 0.3, S.cy - S.R * 0.3, 0, S.cx, S.cy, S.R); g.addColorStop(0, rgba(mix(col, WH, 0.7), 0.55)); g.addColorStop(1, rgba(col, 0.22)); x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); F.veins(S, [235, 248, 255], 0.03, 7, false); F.veins(S, [60, 120, 190], 0.05, 4, false); };
    F.frost = function (S, col) { var x = S.x, f = feat(S.id, 'fr', function (r) { var a = []; for (var s = 0; s < 6; s++) { var lo = r() * TAU, la = (r() - 0.5) * 1.8, br = []; (function rec(l0, a0, ang, d, depth) { var pts = [[l0, a0]], l = l0, a = a0; for (var i = 0; i < 4; i++) { l += Math.cos(ang) * 0.12; a = cl(a + Math.sin(ang) * 0.12, -1.3, 1.3); pts.push([l, a]); } br.push(pts); if (depth < 2) { rec(l, a, ang + 0.7, d, depth + 1); rec(l, a, ang - 0.7, d, depth + 1); } })(lo, la, r() * TAU, 0, 0); a.push(br); } return a; }), grow = 0.4 + 0.6 * ease(S.rx > 0.05 ? 1 : 0.6);
      x.lineCap = 'round'; x.strokeStyle = rgba(mix(col, WH, 0.5), 0.75 * grow); x.lineWidth = Math.max(0.5, S.R * 0.03); f.forEach(function (br) { br.forEach(function (ln) { strokeS(x, S.cx, S.cy, ln, S.sp); }); }); F.patches(S, mix(col, WH, 0.55), 5, true); };
    F.core = function (S, col, k) { var x = S.x, w = 0.6 + 0.4 * Math.sin(S.t * (S.fast || 1.3) + S.k) + 1.2 * S.rx, g = x.createRadialGradient(S.cx, S.cy, 0, S.cx, S.cy, S.R * (0.8 + 0.3 * w)); g.addColorStop(0, rgba(mix(col, WH, 0.4), Math.min(1, (k || 0.7) * w))); g.addColorStop(0.5, rgba(col, 0.3 * w)); g.addColorStop(1, rgba(col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); x.globalCompositeOperation = 'source-over'; };
    F.pockets = function (S, col) { var x = S.x, f = feat(S.id, 'pk', function (r) { var a = []; for (var i = 0; i < 6; i++) a.push([r() * TAU, (r() - 0.5) * 1.8, 0.1 + r() * 0.1]); return a; }); f.forEach(function (q, i) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var rr = S.R * q[2] * (0.5 + 0.5 * p[2]), w = 0.6 + 0.4 * Math.sin(S.t * 1.6 + i * 1.7); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.scale(0.4 + 0.6 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); var g = x.createRadialGradient(0, 0, 0, 0, 0, rr * 2.2); g.addColorStop(0, rgba(col, 0.5 * w * p[2])); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr * 2.2, 0, TAU); x.fill(); x.fillStyle = 'rgb(4,8,4)'; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); x.fillStyle = rgba(mix(col, WH, 0.3), (0.5 + 0.5 * w) * p[2]); x.beginPath(); x.arc(0, 0, rr * 0.55, 0, TAU); x.fill(); x.restore(); }); };
    F.glints = function (S, n) { var x = S.x, f = feat(S.id, 'gl' + (n || 3), function (r) { var a = []; for (var i = 0; i < (n || 3); i++) a.push([r() * TAU, (r() - 0.5) * 1.6, r() * 6]); return a; }); x.globalCompositeOperation = 'lighter'; f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.3) return; var a = Math.max(0, Math.sin(S.t * 1.3 + q[2])); if (a < 0.2) return; glow(x, S.cx + p[0], S.cy + p[1], S.R * 0.22 * a, WH, 0.9 * a * p[2]); }); x.globalCompositeOperation = 'source-over'; };
    F.petals = function (S, col, n) { var x = S.x, f = feat(S.id, 'pe' + (n || 9), function (r) { var a = []; for (var i = 0; i < (n || 9); i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.2 + r() * 0.2, r()]); return a; }); f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var L = S.R * q[2] * (0.5 + 0.5 * p[2]); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.rotate(Math.atan2(p[1], p[0]) + 0.4 * q[3]); x.scale(0.4 + 0.6 * p[2], 1); x.fillStyle = rgba(mix(col, K, 0.5 * (1 - q[3])), 0.85 * p[2]); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, -L * 0.45, L, 0); x.quadraticCurveTo(L * 0.5, L * 0.45, 0, 0); x.fill(); x.strokeStyle = rgba(WH, 0.25 * p[2]); x.lineWidth = Math.max(0.4, S.R * 0.02); x.stroke(); x.restore(); }); };
    F.ridges = function (S, col) { F.layers(S, col); x_edge(S, col); };
    function x_edge(S, col) { var x = S.x, g = x.createRadialGradient(S.cx, S.cy, S.R * 0.78, S.cx, S.cy, S.R); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.45)); x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); }
    F.edge = function (S, col, a) { var x = S.x, g = x.createRadialGradient(S.cx, S.cy, S.R * 0.72, S.cx, S.cy, S.R); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, a || 0.4)); x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); };
    F.marks = function (S, col) { var x = S.x, f = feat(S.id, 'mk', function (r) { var a = []; for (var i = 0; i < 6; i++) a.push([r() * TAU, (r() - 0.5) * 1.8, r() * 3, 0.1 + r() * 0.12]); return a; }); x.strokeStyle = rgba(col, 0.55); x.lineWidth = Math.max(0.5, S.R * 0.025); f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.2) return; var L = S.R * q[3] * p[2]; x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.rotate(q[2]); x.beginPath(); x.moveTo(-L, 0); x.lineTo(L, 0); x.moveTo(-L * 0.6, -L * 0.3); x.lineTo(L * 0.2, -L * 0.3); x.moveTo(L * 0.1, L * 0.3); x.lineTo(L * 0.7, L * 0.3); x.stroke(); x.restore(); }); };

    // ---------- features drawn outside the rock ----------
    var Pf = {};
    Pf.crystals = function (S, col, n, len) { var x = S.x, f = feat(S.id, 'cy' + (n || 8), function (r) { var a = []; for (var i = 0; i < (n || 8); i++) a.push([r() * TAU, (r() - 0.5) * 2.2, (len || 0.34) * (0.6 + r() * 0.8), r()]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.25) return; var L = S.R * q[2] * p[2], an = Math.atan2(p[1], p[0]), bx = S.cx + p[0] * 0.92, by = S.cy + p[1] * 0.92, w = S.R * 0.1 * (0.6 + p[2] * 0.4); x.save(); x.translate(bx, by); x.rotate(an); x.fillStyle = rgba(mix(col, K, 0.12), 1); x.beginPath(); x.moveTo(0, -w * 1.3); x.lineTo(L * 1.15, 0); x.lineTo(0, w * 1.3); x.closePath(); x.fill(); x.strokeStyle = rgba(mix(col, WH, 0.5), 0.8); x.lineWidth = Math.max(0.5, S.R * 0.02); x.stroke(); x.fillStyle = rgba(mix(col, WH, 0.45), 0.9 * (0.5 + 0.5 * Math.sin(S.rot * 2 + q[3] * 6))); x.beginPath(); x.moveTo(0, -w); x.lineTo(L, 0); x.lineTo(0, -w * 0.1); x.closePath(); x.fill(); x.restore(); }); };
    Pf.orbit = function (S, col, n, rad, front, shape) { var x = S.x, spd = 0.5 * (1 + 2 * S.rx); for (var i = 0; i < n; i++) { var an = S.t * spd * (i % 2 ? -1 : 1) * 0.6 + i * TAU / n, ss = Math.sin(an + i); if ((ss > 0) !== front) continue; var rr = S.R * (rad + 0.12 * (i % 3)), px = S.cx + Math.cos(an) * rr, py = S.cy + Math.sin(an) * rr * 0.42 + Math.sin(an * 0.5) * S.R * 0.1, sz = S.R * (0.1 + 0.05 * (i % 3)) * (0.75 + 0.25 * ss); x.save(); x.translate(px, py); x.rotate(an * 2 + i); x.fillStyle = rgba(mix(col, K, 0.2), 1); x.strokeStyle = rgba(mix(col, WH, 0.5), 0.95); x.lineWidth = Math.max(0.5, S.R * 0.025); x.beginPath(); if (shape === 'tri') { x.moveTo(0, -sz); x.lineTo(sz * 0.9, sz * 0.7); x.lineTo(-sz * 0.9, sz * 0.7); } else if (shape === 'rune') { x.rect(-sz * 0.7, -sz * 0.9, sz * 1.4, sz * 1.8); } else { x.moveTo(0, -sz); x.lineTo(sz * 0.7, 0); x.lineTo(0, sz); x.lineTo(-sz * 0.7, 0); } x.closePath(); x.fill(); x.stroke(); if (shape === 'rune') { x.beginPath(); x.moveTo(-sz * 0.3, -sz * 0.4); x.lineTo(sz * 0.3, 0); x.lineTo(-sz * 0.3, sz * 0.5); x.stroke(); } x.restore(); } };
    Pf.ring = function (S, col, rad, tilt, segs) { var x = S.x; for (var pass = 0; pass < 2; pass++) { x.strokeStyle = rgba(col, pass ? 0.85 : 0.4); x.lineWidth = Math.max(0.8, S.R * (pass ? 0.07 : 0.05)); for (var s = 0; s < (segs || 3); s++) { var a0 = S.t * 0.8 + s * TAU / (segs || 3), a1 = a0 + TAU / (segs || 3) * 0.65; x.save(); x.translate(S.cx, S.cy); x.rotate(tilt); x.beginPath(); for (var k = 0; k <= 14; k++) { var a = a0 + (a1 - a0) * k / 14, fr = Math.sin(a) > 0; if (fr !== !!pass) { continue; } var px = Math.cos(a) * S.R * rad, py = Math.sin(a) * S.R * rad * 0.34; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.restore(); } } };
    Pf.embers = function (S, col, n) { var x = S.x; x.globalCompositeOperation = 'lighter'; for (var e = 0; e < (n || 10); e++) { var ph = (S.t * 0.45 + e * 0.173) % 1, a2 = e * 2.17; glow(x, S.cx + Math.cos(a2) * S.R * 0.7 + Math.sin(S.t + e) * S.R * 0.15 * ph, S.cy - ph * S.R * 1.3 + Math.sin(a2) * S.R * 0.3, S.R * 0.09 * (1 - ph) + 0.4, col, 0.85 * (1 - ph)); } x.globalCompositeOperation = 'source-over'; };
    Pf.motes = function (S, col, n) { var x = S.x; x.globalCompositeOperation = 'lighter'; for (var q = 0; q < (n || 8); q++) { var an = S.t * (0.3 + (q % 3) * 0.12) + q * 0.8, rr = S.R * (1.25 + 0.18 * (q % 3)); glow(x, S.cx + Math.cos(an) * rr, S.cy + Math.sin(an * 1.3) * S.R * 0.5, S.R * 0.08, col, 0.5 + 0.4 * Math.sin(S.t * 2 + q)); } x.globalCompositeOperation = 'source-over'; };
    Pf.ribbons = function (S, cols) { var x = S.x; x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; cols.forEach(function (c, i) { for (var pass = 0; pass < 2; pass++) { x.strokeStyle = rgba(c, pass ? 0.8 : 0.3); x.lineWidth = Math.max(0.8, S.R * (pass ? 0.07 : 0.14)); x.beginPath(); var run = false; for (var k = 0; k <= 36; k++) { var u = k / 36, an = u * 5.2 + S.t * 0.7 + i * 2.1, z = Math.cos(an); if ((z > 0) === !!pass) { run = false; continue; } var py = Math.sin(u * 7 + S.t * 1.1 + i) * S.R * 0.28 + (i - 1) * S.R * 0.35, px = Math.sin(an) * S.R * 1.18; if (!run) { x.moveTo(S.cx + px, S.cy + py); run = true; } else x.lineTo(S.cx + px, S.cy + py); } x.stroke(); } }); x.globalCompositeOperation = 'source-over'; };
    Pf.arcs = function (S, col) { var x = S.x, p = 0.6 + 0.4 * Math.sin(S.t * 2); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(col, 0.5 * p + 0.4 * S.rx); x.lineWidth = Math.max(0.7, S.R * 0.04); for (var i = 0; i < 3; i++) { var a = S.t * 0.7 + i * 2.1; x.beginPath(); x.arc(S.cx, S.cy, S.R * (1.18 + 0.12 * i), a, a + 0.9); x.stroke(); } x.globalCompositeOperation = 'source-over'; };
    Pf.edgeglow = function (S, col, a) { glow(S.x, S.cx, S.cy, S.R * 1.5, col, (a || 0.18) * (0.7 + 0.3 * Math.sin(S.t * 1.4)) + 0.2 * S.rx); };

    // ---------- impact: starts at the real contact point and uses the material's own particles ----------
    function impact(S, o, d) {
      var age = o.age == null ? 99 : o.age, rx = S.rx; if (!(age < 1.5) || rx < 0.02 || !d) return; var x = S.x, ca = o.ca != null ? o.ca : -0.7, px = S.cx + Math.cos(ca) * S.R * 0.95, py = S.cy + Math.sin(ca) * S.R * 0.95, n = lean() ? 6 : 12, r = rngf(hs(S.id) + 7), u = Math.min(1, age / 1.2);
      x.save(); x.globalCompositeOperation = d.k === 'embers' || d.k === 'glints' || d.k === 'shimmer' ? 'lighter' : 'source-over';
      for (var i = 0; i < n; i++) { var a = ca + (r() - 0.5) * 2.4, sp = S.R * (0.7 + r() * 1.5), dx = Math.cos(a) * sp * ease(u), dy = Math.sin(a) * sp * ease(u) + (d.k === 'embers' ? -1 : 1) * S.R * 0.5 * u * u, al = (1 - u) * (1 - u), sz = S.R * (0.05 + r() * 0.08) * (d.k === 'dust' ? 1.8 - u : 1 - u * 0.5), c = d.c;
        x.fillStyle = rgba(c, 0.85 * al); x.strokeStyle = rgba(mix(c, WH, 0.5), 0.8 * al); x.lineWidth = 0.6;
        if (d.k === 'chips' || d.k === 'shards') { x.save(); x.translate(px + dx, py + dy); x.rotate(a + u * 4); x.beginPath(); x.moveTo(-sz, -sz * 0.6); x.lineTo(sz, 0); x.lineTo(-sz * 0.3, sz); x.closePath(); x.fill(); x.restore(); }
        else if (d.k === 'glints' || d.k === 'shimmer') { var l = sz * 1.8; x.beginPath(); x.moveTo(px + dx - l, py + dy); x.lineTo(px + dx + l, py + dy); x.moveTo(px + dx, py + dy - l); x.lineTo(px + dx, py + dy + l); x.stroke(); }
        else { x.beginPath(); x.arc(px + dx, py + dy, Math.max(0.6, sz), 0, TAU); x.fill(); } }
      if (d.k === 'ring') { x.strokeStyle = rgba(d.c, 0.8 * (1 - u)); x.lineWidth = Math.max(1, S.R * 0.07); x.beginPath(); x.arc(px, py, S.R * (0.2 + u * 1.3), 0, TAU); x.stroke(); }
      x.restore(); }

    // ---------- the material table ----------
    var M = {
      iron: { b: [34, 38, 46], l: [126, 136, 156], over: [['plates', [150, 162, 184]], ['scratch', [210, 220, 236]]], post: [['glints', 4]], d: { c: [175, 186, 208], k: 'chips' }, t: { col: [170, 182, 205], sh: 'sq' } },
      basalt: { b: [22, 22, 26], l: [96, 92, 98], cr: 11, over: [['layers', [120, 112, 116]], ['cracks', [255, 100, 50], 1, 5], ['cavities', 8]], post: [], d: { c: [70, 66, 70], k: 'dust' }, t: { col: [60, 58, 62], sh: 'dot' } },
      moss: { b: [30, 36, 28], l: [100, 120, 84], over: [['patches', [56, 140, 66], 11, 1], ['patches', [110, 190, 100], 5, 1]], post: [['motes', [130, 230, 130], 7]], d: { c: [90, 170, 90], k: 'dust' }, t: { col: [110, 210, 110], sh: 'dot' } },
      slate: { b: [30, 34, 42], l: [120, 134, 156], over: [['layers', [130, 146, 170]], ['scratch', [170, 190, 215]]], post: [], d: { c: [120, 134, 156], k: 'chips' }, t: { col: [110, 124, 146], sh: 'sq' } },
      rust: { b: [52, 30, 22], l: [170, 96, 54], over: [['patches', [150, 66, 30], 9, 0], ['plates', [150, 160, 176]], ['cavities', 6]], post: [], d: { c: [175, 90, 45], k: 'dust' }, t: { col: [170, 90, 50], sh: 'dot' } },
      sand: { b: [112, 96, 70], l: [236, 214, 168], over: [['bands', [[198, 170, 120], [150, 126, 90], [214, 190, 140], [140, 116, 84]], 0.2], ['scratch', [250, 236, 200]]], post: [], d: { c: [226, 204, 156], k: 'dust' }, t: { col: [226, 204, 156], sh: 'dot' } },
      clay: { b: [86, 46, 34], l: [200, 120, 84], over: [['cracks', [40, 18, 12], 0, 6], ['patches', [176, 100, 70], 7, 1]], post: [], d: { c: [190, 112, 78], k: 'dust' }, t: { col: [180, 106, 72], sh: 'dot' } },
      pine: { b: [18, 28, 24], l: [70, 104, 86], over: [['veins', [90, 210, 130], 0.035, 8, 1], ['marks', [120, 220, 150]]], post: [['motes', [120, 230, 150], 5]], d: { c: [90, 200, 130], k: 'glints' }, t: { col: [100, 210, 140], sh: 'line' } },
      dusk: { b: [38, 32, 52], l: [160, 130, 170], over: [['bands', [[72, 58, 100], [120, 84, 130], [64, 52, 90]], 0.1]], post: [['edgeglow', [255, 150, 170], 0.14]], d: { c: [200, 150, 190], k: 'dust' }, t: { col: [190, 140, 190], sh: 'dot' } },
      ice: { b: [70, 120, 170], l: [220, 245, 255], cr: 4, over: [['ice', [150, 210, 255]], ['glints', 2]], post: [], d: { c: [200, 235, 255], k: 'chips' }, t: { col: [190, 230, 255], sh: 'sq' } },
      glass: { b: [14, 22, 34], l: [150, 200, 230], cr: 2, over: [['facets', [150, 200, 235], 11], ['glints', 4]], post: [], d: { c: [170, 215, 240], k: 'glints' }, t: { col: [170, 215, 240], sh: 'line' } },
      frost: { b: [26, 30, 38], l: [150, 170, 190], over: [['frost', [190, 225, 255]]], post: [], d: { c: [210, 235, 255], k: 'shimmer' }, t: { col: [200, 230, 255], sh: 'dot' } },
      cobalt: { b: [14, 24, 62], l: [90, 130, 230], over: [['facets', [70, 120, 255], 9], ['veins', [120, 180, 255], 0.03, 5, 1]], post: [['crystals', [70, 130, 255], 7, 0.3]], d: { c: [110, 160, 255], k: 'glints' }, t: { col: [100, 150, 255], sh: 'line' } },
      jade: { b: [16, 50, 38], l: [120, 220, 170], over: [['veins', [214, 255, 230], 0.035, 6, 0], ['patches', [60, 160, 110], 6, 1], ['glints', 2]], post: [], d: { c: [120, 220, 170], k: 'shimmer' }, t: { col: [120, 220, 170], sh: 'dot' } },
      amber: { b: [90, 44, 6], l: [255, 190, 80], cr: 3, over: [['core', [255, 160, 40], 0.5], ['flecks', [[40, 20, 8], [30, 14, 4]], 14], ['glints', 2]], post: [], d: { c: [255, 180, 70], k: 'shimmer' }, t: { col: [255, 180, 70], sh: 'dot' } },
      rose: { b: [46, 20, 30], l: [210, 120, 150], over: [['petals', [200, 90, 130], 11]], post: [['edgeglow', [255, 120, 160], 0.12]], d: { c: [230, 120, 160], k: 'dust' }, t: { col: [230, 120, 160], sh: 'dot' } },
      ash: { b: [34, 34, 38], l: [150, 150, 158], over: [['cracks', [255, 120, 50], 1, 5], ['flecks', [[220, 220, 226], [160, 160, 170]], 30]], post: [['embers', [255, 150, 70], 5]], d: { c: [190, 190, 198], k: 'dust' }, t: { col: [180, 180, 190], sh: 'dot' } },
      collector: { b: [20, 22, 30], l: [140, 150, 180], over: [['facets', [150, 170, 230], 6], ['flecks', [[255, 120, 140], [120, 220, 255], [255, 220, 120], [160, 255, 170]], 20], ['glints', 5]], post: [], d: { c: [200, 210, 240], k: 'glints' }, t: { col: [200, 200, 240], sh: 'line' } },
      ember: { b: [20, 14, 14], l: [110, 70, 54], over: [['cracks', [255, 140, 50], 1, 8], ['core', [255, 120, 30], 0.6]], post: [['embers', [255, 160, 70], 10]], d: { c: [255, 150, 60], k: 'embers' }, t: { col: [255, 150, 60], sh: 'dot' } },
      aurora: { b: [8, 14, 26], l: [100, 150, 200], over: [['facets', [100, 220, 200], 8]], post: [['ribbons', [[90, 255, 190], [120, 160, 255], [220, 120, 255]]]], d: { c: [120, 240, 220], k: 'shimmer' }, t: { col: [120, 240, 210], sh: 'line' } },
      magma: { b: [22, 14, 12], l: [120, 80, 64], over: [['core', [255, 90, 20], 0.8], ['plates', [90, 70, 66]], ['cracks', [255, 150, 40], 1, 6]], post: [['embers', [255, 130, 50], 8], ['edgeglow', [255, 110, 40], 0.2]], d: { c: [255, 120, 40], k: 'embers' }, t: { col: [255, 130, 40], sh: 'dot' } },
      void: { b: [4, 2, 10], l: [70, 40, 120], over: [['facets', [100, 60, 190], 7]], post: [['orbitB'], ['orbit', [150, 90, 255], 7, 1.45, 'tri'], ['edgeglow', [150, 80, 255], 0.22]], d: { c: [150, 90, 255], k: 'shards' }, t: { col: [140, 90, 240], sh: 'sq' } },
      toxic: { b: [10, 18, 12], l: [80, 130, 90], over: [['plates', [60, 90, 70]], ['pockets', [110, 255, 120]]], post: [['crystals', [100, 255, 130], 5, 0.26], ['motes', [140, 255, 150], 6]], d: { c: [120, 255, 130], k: 'dust' }, t: { col: [120, 255, 130], sh: 'dot' } },
      curator: { b: [16, 18, 28], l: [120, 130, 170], over: [['facets', [140, 160, 230], 8], ['glints', 3]], post: [['orbitB'], ['orbit', [150, 180, 255], 6, 1.4, 'dia']], d: { c: [160, 190, 255], k: 'glints' }, t: { col: [150, 180, 255], sh: 'line' } },
      nova: { b: [24, 16, 20], l: [120, 80, 70], over: [['cracks', [255, 190, 90], 1, 7], ['core', [255, 220, 150], 0.9]], post: [['arcs', [255, 190, 100]], ['embers', [255, 210, 120], 6]], d: { c: [255, 200, 110], k: 'ring' }, t: { col: [255, 200, 110], sh: 'dot' } },
      solar: { b: [26, 18, 14], l: [130, 96, 60], over: [['veins', [255, 200, 70], 0.05, 6, 1], ['core', [255, 170, 40], 0.5]], post: [['orbitB'], ['orbit', [255, 190, 70], 6, 1.4, 'dia'], ['embers', [255, 210, 90], 7]], d: { c: [255, 200, 80], k: 'embers' }, t: { col: [255, 205, 90], sh: 'dot' } },
      pulsar: { b: [10, 18, 34], l: [110, 170, 240], over: [['core', [150, 210, 255], 0.9]], post: [['ring', [150, 210, 255], 1.5, 0.5, 3], ['arcs', [170, 220, 255]]], d: { c: [170, 220, 255], k: 'ring' }, t: { col: [170, 220, 255], sh: 'dot' } },
      archivist: { b: [14, 16, 28], l: [120, 130, 190], over: [['facets', [140, 150, 240], 7], ['marks', [210, 200, 255]]], post: [['orbitB'], ['orbit', [190, 170, 255], 6, 1.45, 'rune']], d: { c: [190, 170, 255], k: 'glints' }, t: { col: [190, 170, 255], sh: 'sq' } },
      prism: { b: [8, 10, 22], l: [170, 190, 255], cr: 2, over: [['facets', [200, 220, 255], 12], ['glints', 5]], post: [['ribbons', [[255, 110, 140], [120, 255, 190], [120, 160, 255]]], ['edgeglow', [200, 210, 255], 0.14]], d: { c: [220, 230, 255], k: 'glints' }, t: { col: [220, 230, 255], sh: 'line' } },
      quartz: { b: [66, 66, 72], l: [226, 226, 236], over: [['facets', [235, 235, 250], 9], ['flecks', [[255, 255, 255]], 20]], post: [['crystals', [220, 224, 240], 7, 0.3]], d: { c: [235, 235, 245], k: 'dust' }, t: { col: [225, 225, 238], sh: 'dot' } },
      granite: { b: [70, 66, 66], l: [200, 190, 184], over: [['flecks', [[40, 38, 40], [220, 208, 196], [150, 120, 110], [100, 100, 108]], 70]], post: [], d: { c: [170, 160, 154], k: 'dust' }, t: { col: [160, 152, 146], sh: 'dot' } },
      coal: { b: [8, 8, 10], l: [88, 92, 104], over: [['layers', [110, 116, 130]], ['facets', [140, 150, 170], 6]], post: [['glints', 2]], d: { c: [60, 60, 66], k: 'dust' }, t: { col: [50, 50, 56], sh: 'dot' } },
      chalk: { b: [140, 136, 126], l: [250, 248, 238], over: [['cavities', 10], ['scratch', [255, 255, 250]]], post: [], d: { c: [250, 248, 240], k: 'dust' }, t: { col: [250, 248, 240], sh: 'dot' } },
      flint: { b: [20, 22, 26], l: [100, 106, 118], over: [['patches', [190, 182, 166], 7, 0], ['facets', [140, 150, 170], 6]], post: [], d: { c: [200, 210, 224], k: 'glints' }, t: { col: [150, 156, 168], sh: 'sq' } },
      pumice: { b: [110, 104, 98], l: [210, 200, 188], over: [['cavities', 26]], post: [], d: { c: [214, 204, 190], k: 'dust' }, t: { col: [214, 204, 190], sh: 'dot' } },
      copper: { b: [34, 28, 26], l: [200, 120, 70], over: [['patches', [190, 100, 50], 8, 1], ['patches', [70, 170, 140], 6, 0], ['glints', 3]], post: [], d: { c: [220, 130, 70], k: 'dust' }, t: { col: [210, 120, 66], sh: 'dot' } },
      marble: { b: [18, 20, 26], l: [150, 156, 172], over: [['veins', [240, 244, 255], 0.03, 7, 0], ['glints', 2]], post: [], d: { c: [230, 234, 246], k: 'dust' }, t: { col: [230, 234, 246], sh: 'dot' } },
      zinc: { b: [52, 58, 66], l: [176, 188, 204], over: [['plates', [180, 192, 210]], ['scratch', [230, 238, 250]]], post: [], d: { c: [180, 192, 210], k: 'chips' }, t: { col: [180, 192, 210], sh: 'sq' } },
      agate: { b: [60, 40, 44], l: [220, 160, 150], over: [['bands', [[214, 120, 110], [244, 214, 190], [150, 80, 90], [240, 190, 160], [190, 100, 100]], 0.14]], post: [], d: { c: [220, 160, 150], k: 'dust' }, t: { col: [220, 160, 150], sh: 'dot' } },
      opal: { b: [20, 24, 34], l: [190, 210, 230], over: [['patches', [120, 255, 220], 5, 1], ['patches', [255, 140, 220], 5, 1], ['patches', [140, 170, 255], 4, 1]], post: [['glints', 3]], d: { c: [200, 240, 255], k: 'shimmer' }, t: { col: [190, 235, 255], sh: 'dot' } },
      garnet: { b: [34, 12, 18], l: [190, 70, 80], over: [['facets', [200, 40, 60], 8], ['flecks', [[255, 60, 80]], 12]], post: [['crystals', [220, 40, 70], 6, 0.2]], d: { c: [230, 50, 80], k: 'glints' }, t: { col: [230, 50, 80], sh: 'dot' } },
      onyx: { b: [4, 4, 6], l: [64, 66, 76], over: [['ridges', [150, 156, 172]]], post: [['orbitB'], ['orbit', [120, 126, 142], 5, 1.25, 'tri']], d: { c: [90, 94, 108], k: 'chips' }, t: { col: [80, 84, 98], sh: 'sq' } },
      pearl: { b: [58, 56, 62], l: [250, 244, 250], over: [['patches', [248, 240, 248], 9, 1], ['glints', 4]], post: [], d: { c: [250, 244, 250], k: 'shimmer' }, t: { col: [250, 244, 250], sh: 'dot' } },
      topaz: { b: [36, 26, 10], l: [230, 170, 60], over: [['facets', [255, 200, 90], 7]], post: [['crystals', [255, 190, 70], 6, 0.34]], d: { c: [255, 200, 90], k: 'glints' }, t: { col: [255, 200, 90], sh: 'line' } },
      lapis: { b: [8, 16, 66], l: [60, 100, 220], over: [['flecks', [[240, 200, 90], [255, 230, 140]], 36], ['veins', [210, 220, 245], 0.03, 4, 0], ['glints', 3]], post: [], d: { c: [90, 130, 240], k: 'dust' }, t: { col: [90, 130, 240], sh: 'dot' } },
      moonstone: { b: [20, 24, 32], l: [170, 200, 235], over: [['plates', [170, 210, 245]], ['glints', 3]], post: [['edgeglow', [160, 200, 255], 0.14]], d: { c: [190, 220, 255], k: 'shimmer' }, t: { col: [190, 220, 255], sh: 'dot' } },
      beryl: { b: [10, 40, 34], l: [120, 230, 200], over: [['facets', [150, 255, 225], 6]], post: [['crystals', [130, 240, 210], 9, 0.5]], d: { c: [140, 245, 215], k: 'glints' }, t: { col: [140, 245, 215], sh: 'line' } }
    };
    var NAMED = { ast_iron: 'iron', ast_basalt: 'basalt', ast_moss: 'moss', ast_ice: 'ice', ast_glass: 'glass', ast_ember: 'ember', ast_frost: 'frost', ast_aurora: 'aurora', ast_nova: 'nova', cx_slate: 'slate', cx_rust: 'rust', cx_sand: 'sand', cx_clay: 'clay', cx_pine: 'pine', cx_dusk: 'dusk', cx_cobalt: 'cobalt', cx_jade: 'jade', cx_amber: 'amber', cx_rose: 'rose', cx_ash: 'ash', cx_magma: 'magma', cx_void: 'void', cx_toxic: 'toxic', cx_solar: 'solar', cx_pulsar: 'pulsar', cx_prism: 'prism', set_a: 'collector', set_b: 'curator', set_c: 'archivist', my_pulsar: 'pulsar' };
    var MKEYS = Object.keys(M);
    // adjective in a generated name -> tint / extra
    var ADJ = { dusty: { m: [200, 170, 130], k: 0.22, dk: 0 }, pale: { m: WH, k: 0.2 }, gentle: { m: [190, 200, 220], k: 0.1 }, plain: { m: [150, 150, 150], k: 0.1 }, quiet: { m: [120, 130, 160], k: 0.1 }, soft: { m: [220, 210, 230], k: 0.12 }, dim: { m: K, k: 0.25 }, worn: { m: [150, 130, 110], k: 0.18 }, mild: { m: [180, 190, 200], k: 0.1 }, smooth: { m: [230, 230, 240], k: 0.14 }, humble: { m: [140, 130, 120], k: 0.15 }, old: { m: [120, 100, 80], k: 0.2 }, noble: { m: [200, 170, 255], k: 0.18, gl: 1 }, clear: { m: [200, 240, 255], k: 0.18, gl: 1 }, bright: { m: WH, k: 0.18, gl: 1 }, keen: { m: [210, 230, 255], k: 0.15, gl: 1 }, silver: { m: [210, 218, 230], k: 0.3, gl: 1 }, lucid: { m: [190, 250, 240], k: 0.18, gl: 1 }, radiant: { m: [255, 240, 180], k: 0.2, gl: 2 }, phantom: { m: [150, 120, 230], k: 0.28, gl: 2, orb: 1 }, crimson: { m: [220, 40, 60], k: 0.3, gl: 1 }, midnight: { m: [30, 40, 120], k: 0.38, gl: 1 }, blazing: { m: [255, 130, 40], k: 0.3, gl: 2, em: 1 }, stormy: { m: [120, 140, 200], k: 0.3, gl: 1, arc: 1 }, eternal: { m: [255, 230, 190], k: 0.2, gl: 2, ring: 1 }, sovereign: { m: [255, 210, 120], k: 0.25, gl: 2, ring: 1 }, mythic: { m: [255, 120, 200], k: 0.25, gl: 2, ring: 1 }, primordial: { m: [255, 90, 60], k: 0.28, gl: 2, ring: 1 } };
    var TIERF = { c: 0, r: 1, e: 2, l: 3, m: 4 };
    function specFor(item) {
      var id = item.id, key = NAMED[id], nm = (item.n || '').toLowerCase(), words = nm.split(/\s+/), adj = null, i;
      if (!key) for (i = 0; i < MKEYS.length; i++) if (words.indexOf(MKEYS[i]) >= 0) { key = MKEYS[i]; break; }
      for (i = 0; i < words.length; i++) if (ADJ[words[i]]) { adj = ADJ[words[i]]; break; }
      var h = hs(id), base = key ? M[key] : M[MKEYS[h % MKEYS.length]]; if (!key) key = MKEYS[h % MKEYS.length];
      var sp = { b: base.b, l: base.l, cr: base.cr, over: (base.over || []).slice(), post: (base.post || []).slice(), d: base.d, t: base.t, key: key }, tier = TIERF[item.r] || 0;
      if (adj) { sp.b = mix(sp.b, adj.m, adj.k * 0.5); sp.l = mix(sp.l, adj.m, adj.k); }
      if (!NAMED[id] && !(item.id.indexOf('cg_') !== 0)) { var j = (h >>> 5) % 3; sp.b = mix(sp.b, [j * 40, 30, 80 - j * 30], 0.06); }
      if (tier >= 1 && !NAMED[id] && !(adj && adj.gl)) sp.over.push(['glints', 2]);
      if (adj && adj.gl) sp.over.push(['glints', 2 + adj.gl]);
      if (adj && adj.em) sp.post.push(['embers', [255, 150, 60], 8]);
      if (adj && adj.arc) sp.post.push(['arcs', [150, 180, 255]]);
      if (adj && adj.orb) { sp.post.push(['orbitB']); sp.post.push(['orbit', mix(sp.l, [160, 120, 255], 0.5), 5, 1.4, 'tri']); }
      if ((tier >= 2 || (adj && adj.ring)) && !NAMED[id]) sp.post.push(['ring', mix(sp.l, WH, 0.3), 1.45, 0.4 + (h % 5) * 0.1, 3]);
      if (tier >= 3 && !NAMED[id]) { sp.post.push(['orbitB']); sp.post.push(['orbit', mix(sp.l, WH, 0.2), 4, 1.5, 'dia']); }
      sp.seed = h; return sp;
    }

    function drawRock(x, item, cx, cy, R, t, o) {
      var sp = o.spec || specFor(item), rx = o.react || 0, rot = (o.rot || 0) + t * 0.42, P = { id: item.id, b: mix(sp.b, sp.l, 0.2), l: sp.l, seed: hs(item.id), cr: sp.cr != null ? sp.cr : 8, rim: mix(sp.l, WH, 0.3) };
      var S = { x: x, cx: cx, cy: cy, R: R, t: t, rot: rot, P: P, id: item.id, rx: rx, k: (hs(item.id) % 7), fast: 1.3 };
      var orb = function (front) { sp.post.forEach(function (q) { if (q[0] === 'orbit') Pf.orbit(S, q[1], q[2], q[3], front, q[4]); }); };
      if (sp.post.some(function (q) { return q[0] === 'orbitB'; })) orb(false);
      rockCore(x, cx, cy, R, rot, P, function (spf) { S.sp = spf; sp.over.forEach(function (q) { var f = F[q[0]]; if (f) f.apply(null, [S].concat(q.slice(1))); });
        if ((o.T | 0) >= 3) { var GL = { cracks: 1, veins: 1, core: 1, pockets: 1, glints: 1, facets: 1, ice: 1, patches: 1, edge: 1, petals: 1, bands: 1, plates: 1 }, tb = Math.min(0.55, ((o.T | 0) - 2) * 0.085); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = tb; sp.over.forEach(function (q) { var f = GL[q[0]] && F[q[0]]; if (f) f.apply(null, [S].concat(q.slice(1))); }); x.restore(); } }, o);
      sp.post.forEach(function (q) { var f = Pf[q[0]]; if (q[0] === 'orbit' || q[0] === 'orbitB' || !f) return; S.sp = function (lo, la) { return A.sph(lo, la, R, rot, 0.38); }; f.apply(null, [S].concat(q.slice(1))); });
      if (sp.post.some(function (q) { return q[0] === 'orbitB'; })) orb(true);
      impact(S, o, sp.d);
    }

    // ---------- moonlets (small: strong shapes, few details) ----------
    var MLS = {
      sr_frost_ml: { c: [140, 170, 210], b: [34, 40, 54], l: [150, 190, 235], over: [['patches', [210, 235, 255], 6, 1], ['frost', [200, 230, 255]]], ring: 0, orb: [[190, 225, 255], 3] },
      sr_frost_ml2: { c: [150, 190, 240], b: [28, 36, 52], l: [170, 205, 245], over: [['patches', [210, 235, 255], 5, 1], ['frost', [200, 230, 255]]], ring: 1, orb: [[200, 235, 255], 4] },
      sr_ember_ml: { c: [255, 140, 60], b: [22, 16, 18], l: [110, 76, 64], over: [['cracks', [255, 130, 50], 1, 5], ['core', [255, 110, 30], 0.35]], ring: 0, orb: null },
      sr_ember_ml2: { c: [255, 150, 70], b: [20, 14, 16], l: [120, 80, 66], over: [['cracks', [255, 140, 50], 1, 7], ['core', [255, 120, 30], 0.7]], ring: 0, orb: [[255, 170, 80], 5], em: 1 },
      def_mlt: { c: [150, 158, 178], b: [36, 40, 52], l: [150, 160, 186], cr: 9, over: [['layers', [140, 150, 176]]], ring: 0, orb: null }
    };
    function drawMoonlet(x, item, cx, cy, R, t, o) {
      var sp = MLS[item.id], rx = o.react || 0, rot = (o.rot || 0) + t * 0.3, P = { id: item.id, b: sp.b, l: sp.l, seed: hs(item.id), cr: sp.cr || 8, rim: mix(sp.l, WH, 0.35) }, S = { x: x, cx: cx, cy: cy, R: R, t: t, rot: rot, P: P, id: item.id, rx: rx, k: 1, fast: 1.6 };
      if (sp.ring) Pf.ring(S, mix(sp.c, WH, 0.3), 1.7, -0.4 + 0.2 * Math.sin(t * 0.3), 4);
      rockCore(x, cx, cy, R, rot, P, function (spf) { S.sp = spf; sp.over.forEach(function (q) { var f = F[q[0]]; if (f) f.apply(null, [S].concat(q.slice(1))); }); }, o);
      if (sp.orb) { S.sp = function (lo, la) { return A.sph(lo, la, R, rot, 0.38); }; for (var f = 0; f < 2; f++) Pf.orbit(S, sp.orb[0], sp.orb[1], 1.6, !!f, 'dia'); }
      if (sp.em) Pf.embers(S, [255, 170, 80], 4);
      var al = o.align || 0; if (!sp.ring && !sp.orb) { x.globalCompositeOperation = 'lighter'; glow(x, cx + Math.cos(t * 1.2) * R * 1.7, cy + Math.sin(t * 1.2) * R * 0.6, R * 0.3, sp.c, 0.35 + 0.3 * rx + 0.05 * al); x.globalCompositeOperation = 'source-over'; }
    }

    // ---------- rockets (local coordinates 46 x 84, same as the R349 rockets) ----------
    function P2(d) { return new Path2D(d); }
    var BODY = 'M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z';
    var RKS = {
      lv_ruby: { h: [[36, 34, 40], [92, 90, 100]], acc: [220, 40, 60], fin: 'swept', fc: [60, 24, 30], pan: 'ruby', eng: [255, 80, 70], tr: 'fine', rim: [255, 140, 150] },
      lv_sea: { h: [[8, 26, 64], [40, 100, 190]], acc: [90, 190, 255], fin: 'swept', fc: [10, 40, 96], pan: 'sea', eng: [90, 180, 255], tr: 'fluid', rim: [150, 215, 255] },
      lv_moss: { h: [[10, 36, 26], [50, 110, 70]], acc: [120, 230, 140], fin: 'wide', fc: [14, 50, 32], pan: 'moss', eng: [120, 230, 140], tr: 'motes', rim: [160, 245, 170] },
      lv_gold: { h: [[8, 8, 10], [38, 36, 34]], acc: [255, 200, 80], fin: 'layered', fc: [40, 32, 14], pan: 'gold', eng: [255, 200, 80], tr: 'streams', rim: [255, 225, 140] },
      lv_violet: { h: [[18, 10, 36], [70, 40, 120]], acc: [190, 130, 255], fin: 'gothic', fc: [40, 20, 76], pan: 'violet', eng: [190, 130, 255], tr: 'frag', rim: [220, 180, 255] },
      def_liv: { h: [[30, 32, 42], [96, 104, 122]], acc: [200, 214, 240], fin: 'swept', fc: [44, 48, 62], pan: 'plain', eng: [255, 190, 120], tr: 'soft', rim: [225, 235, 255] },
      sr_slate_rk: { h: [[30, 33, 40], [82, 90, 104]], acc: [190, 200, 215], fin: 'layered', fc: [38, 42, 52], pan: 'slate', eng: [200, 210, 230], tr: 'dark', rim: [205, 214, 228] },
      sr_copper_rk: { h: [[26, 22, 22], [60, 52, 50]], acc: [214, 128, 70], fin: 'wide', fc: [60, 40, 30], pan: 'copper', eng: [255, 160, 90], tr: 'sparks', rim: [232, 160, 100] },
      sr_crystal_rk: { h: [[8, 12, 26], [40, 60, 100]], acc: [150, 220, 255], fin: 'crystal', fc: [60, 120, 190], pan: 'crystal', eng: [160, 230, 255], tr: 'shards', rim: [190, 235, 255] },
      sr_aurora_rk: { h: [[6, 10, 22], [30, 44, 70]], acc: [120, 255, 200], fin: 'swept', fc: [16, 30, 48], pan: 'aurora', eng: [140, 255, 210], tr: 'ribbon', rim: [190, 255, 235] }
    };
    function hullG(x, path, a, b) { var g = x.createLinearGradient(14, 0, 32, 0); g.addColorStop(0, rgba(a, 1)); g.addColorStop(0.55, rgba(mix(a, b, 0.7), 1)); g.addColorStop(1, rgba(mix(a, K, 0.4), 1)); x.fillStyle = g; x.fill(path); }
    function rocketHull(x, id, t, o) {
      var s = RKS[id], c = o && o.c || s.acc, body = P2(BODY), i;
      // fins first (behind the hull)
      x.fillStyle = rgba(s.fc, 1); x.strokeStyle = rgba(s.acc, 0.5); x.lineWidth = 0.8;
      var fins = { swept: ['M16 50L5 76 16 68Z', 'M30 50L41 76 30 68Z'], wide: ['M16 46L2 74 16 70Z', 'M30 46L44 74 30 70Z'], layered: ['M16 50L6 74 16 68Z', 'M30 50L40 74 30 68Z', 'M16 38L9 58 16 54Z', 'M30 38L37 58 30 54Z'], crystal: ['M16 44L8 58 3 76 16 66Z', 'M30 44L38 58 43 76 30 66Z'], gothic: ['M16 36C8 46 4 62 3 78 11 70 16 68 16 68Z', 'M30 36C38 46 42 62 43 78 35 70 30 68 30 68Z'] }[s.fin];
      fins.forEach(function (d, k) { var p = P2(d); x.fill(p); x.stroke(p); if (s.fin === 'crystal') { x.fillStyle = rgba(s.acc, 0.35); x.fill(p); x.fillStyle = rgba(s.fc, 1); } });
      if (s.pan === 'violet') { x.fillStyle = rgba(s.acc, 0.22 + 0.1 * Math.sin(t * 2)); [P2('M16 36C8 46 4 62 3 78 11 70 16 68 16 68Z'), P2('M30 36C38 46 42 62 43 78 35 70 30 68 30 68Z')].forEach(function (p) { x.fill(p); }); }
      hullG(x, body, s.h[0], s.h[1]);
      x.save(); x.clip(body);
      if (s.pan === 'ruby') { [[17, 22, 12, 9], [17, 36, 12, 9], [17, 50, 12, 9]].forEach(function (q, k) { x.fillStyle = rgba(mix(s.acc, K, 0.15 + 0.1 * k), 0.95); x.fillRect(q[0], q[1], q[2], q[3]); x.fillStyle = rgba(WH, 0.3); x.fillRect(q[0], q[1], q[2], 1); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(q[0], q[1] + q[3] - 1, q[2], 1); }); }
      else if (s.pan === 'sea') { x.fillStyle = rgba(s.acc, 0.6); x.fillRect(14, 30, 18, 3); x.fillRect(14, 54, 18, 2); x.strokeStyle = rgba(WH, 0.3); x.lineWidth = 0.7; for (i = 0; i < 3; i++) { x.beginPath(); x.moveTo(15, 40 + i * 4); x.bezierCurveTo(20, 37 + i * 4, 26, 43 + i * 4, 31, 40 + i * 4); x.stroke(); } }
      else if (s.pan === 'moss') { var w = 0.5 + 0.5 * Math.sin(t * 1.2 + (o && o.age != null && o.age < 3 ? 0 : 1)) * 0 + (o && o.age != null ? Math.max(0, 1 - o.age) : 0); x.strokeStyle = rgba(s.acc, 0.55 + 0.4 * w); x.lineWidth = 1; x.lineCap = 'round'; [[23, 66, 23, 30], [23, 52, 17, 44], [23, 46, 30, 38], [23, 40, 18, 32], [23, 34, 28, 28]].forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); }); }
      else if (s.pan === 'gold') { x.fillStyle = rgba(s.acc, 0.92); [P2('M16 20L30 20 29 28 17 28Z'), P2('M15.5 36L30.5 36 30 46 16 46Z'), P2('M16 54L30 54 30 64 16 64Z')].forEach(function (p) { x.fill(p); }); x.strokeStyle = rgba(WH, 0.4); x.lineWidth = 0.6; x.strokeRect(17, 21, 12, 6); x.fillStyle = rgba(s.acc, 0.5 + 0.3 * Math.sin(t * 3)); x.fillRect(22.5, 4, 1, 60); }
      else if (s.pan === 'violet') { x.fillStyle = rgba(s.acc, 0.8); x.beginPath(); x.moveTo(23, 22); x.lineTo(27, 34); x.lineTo(23, 46); x.lineTo(19, 34); x.closePath(); x.fill(); x.fillStyle = rgba(WH, 0.5); x.beginPath(); x.arc(23, 34, 2, 0, TAU); x.fill(); }
      else if (s.pan === 'slate') { x.fillStyle = rgba(s.acc, 0.4); for (i = 0; i < 4; i++) x.fillRect(14, 22 + i * 11, 18, 1.2); x.fillStyle = rgba(WH, 0.12); x.fillRect(14, 26, 18, 4); }
      else if (s.pan === 'copper') { [[16, 24, 14, 12], [16, 42, 14, 14]].forEach(function (q, k) { x.fillStyle = rgba(mix(s.acc, K, 0.3 + 0.15 * k), 0.95); x.fillRect(q[0], q[1], q[2], q[3]); x.fillStyle = rgba([70, 160, 130], 0.5); x.fillRect(q[0], q[1] + q[3] - 3, q[2], 2); x.strokeStyle = 'rgba(0,0,0,.4)'; x.strokeRect(q[0] + 0.5, q[1] + 0.5, q[2] - 1, q[3] - 1); }); }
      else if (s.pan === 'crystal') { x.fillStyle = rgba(s.acc, 0.45); x.beginPath(); x.moveTo(23, 14); x.lineTo(29, 30); x.lineTo(23, 56); x.lineTo(17, 30); x.closePath(); x.fill(); x.fillStyle = rgba(WH, 0.35); x.beginPath(); x.moveTo(23, 14); x.lineTo(23, 56); x.lineTo(17, 30); x.closePath(); x.fill(); }
      else if (s.pan === 'aurora') { for (i = 0; i < 3; i++) { x.strokeStyle = rgba(i === 0 ? [120, 255, 190] : i === 1 ? [120, 160, 255] : [220, 120, 255], 0.85); x.lineWidth = 2.2; x.beginPath(); for (var k = 0; k <= 10; k++) { var yy = 14 + k * 5.4, xx = 23 + Math.sin(k * 0.8 + t * 1.6 + i * 2.1) * 5; k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } }
      else { x.fillStyle = rgba(s.acc, 0.35); x.fillRect(14, 52, 18, 2); x.fillRect(14, 28, 18, 1.4); }
      x.restore();
      x.strokeStyle = rgba(s.rim, 0.55); x.lineWidth = 0.9; x.beginPath(); x.moveTo(23, 2); x.bezierCurveTo(30, 14, 31, 44, 30, 70); x.stroke();
      x.fillStyle = rgba(mix(s.acc, K, 0.35), 0.95); x.beginPath(); x.arc(23, 30, 3.4, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(22.2, 29.2, 1.3, 0, TAU); x.fill();
      x.fillStyle = 'rgb(18,20,26)'; x.fill(P2('M17.5 70H28.5L27 75H19Z'));
      if (s.pan === 'violet') { x.save(); x.translate(23, 73); x.strokeStyle = rgba(s.acc, 0.9); x.lineWidth = 1.2; x.setLineDash([4, 3]); x.lineDashOffset = -t * 14; x.beginPath(); x.ellipse(0, 0, 8, 2.6, 0, 0, TAU); x.stroke(); x.restore(); }
    }
    function rocketFlame(x, id, fl, t, o) {
      var s = RKS[id], c = s.eng, wob = 0.9 + 0.2 * Math.sin(t * 40), L = fl * wob, age = o && o.age != null ? o.age : 9, ign = age < 0.5 ? 0.45 + age : 1; x.save(); x.globalCompositeOperation = 'lighter';
      function tongue(ox, w, len, col, core) { var g = x.createLinearGradient(0, 72, 0, 72 + len); g.addColorStop(0, rgba(core || WH, 0.95)); g.addColorStop(0.35, rgba(col, 0.85)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(ox - w, 72); x.quadraticCurveTo(ox - w * 0.6, 72 + len * 0.5, ox, 72 + len); x.quadraticCurveTo(ox + w * 0.6, 72 + len * 0.5, ox + w, 72); x.closePath(); x.fill(); }
      L *= ign;
      if (s.tr === 'fluid') { tongue(23, 2.6, L * 1.1, c, [230, 248, 255]); tongue(23, 4.6, L * 0.7, mix(c, WH, 0.2)); }
      else if (s.tr === 'streams') { tongue(23, 3, L * 1.0, c, [255, 245, 200]); tongue(19, 1.3, L * 0.8, [255, 160, 60]); tongue(27, 1.3, L * 0.8, [255, 160, 60]); }
      else if (s.tr === 'frag') { tongue(23, 3.4, L, c, [245, 230, 255]); }
      else if (s.tr === 'ribbon') { tongue(23, 2.8, L * 1.05, c, WH); tongue(23, 5, L * 0.55, [120, 160, 255]); }
      else if (s.tr === 'shards') { tongue(23, 2.6, L * 1.1, c, WH); }
      else if (s.tr === 'dark') { tongue(23, 3, L * 0.8, c, [235, 240, 250]); }
      else tongue(23, 3.6, L, c, [255, 245, 220]);
      glow(x, 23, 75, 8 * ign, c, 0.4); x.restore();
    }
    function rocketTrail(x, id, pts, t, H, o) {
      if (!pts || pts.length < 3) return; var s = RKS[id], n = pts.length, c = s.eng; x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; var r = rngf(hs(id) + 3);
      function dir(i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
      function line(w0, col, al, off) { x.strokeStyle = rgba(col, al); for (var k = 1; k < Math.min(n, 24); k++) { var u = k / 24, d = dir(k), q = pts[k], p0 = pts[k - 1], o1 = (off || 0) * u; x.lineWidth = Math.max(0.5, H * w0 * (1 - u)); x.globalAlpha = al * (1 - u); x.beginPath(); x.moveTo(p0.x - d[1] * (off || 0) * (k - 1) / 24, p0.y + d[0] * (off || 0) * (k - 1) / 24); x.lineTo(q.x - d[1] * o1, q.y + d[0] * o1); x.stroke(); } x.globalAlpha = 1; }
      function bits(col, kind, spread, step, sz) { for (var i = 2; i < n; i += step) { var u = i / n, d = dir(i), a = (r() - 0.5) * H * spread * (0.3 + u), px = pts[i].x - d[1] * a, py = pts[i].y + d[0] * a, rs = H * sz * (1 - u * 0.6); x.fillStyle = rgba(col, 0.9 * (1 - u)); x.strokeStyle = rgba(mix(col, WH, 0.5), 0.8 * (1 - u)); x.lineWidth = 0.6; if (kind === 'dia') { x.beginPath(); x.moveTo(px, py - rs); x.lineTo(px + rs * 0.7, py); x.lineTo(px, py + rs); x.lineTo(px - rs * 0.7, py); x.closePath(); x.fill(); x.stroke(); } else if (kind === 'sq') { x.save(); x.translate(px, py); x.rotate(i); x.fillRect(-rs, -rs, rs * 2, rs * 2); x.restore(); } else glow(x, px, py, rs * 1.6, col, 0.8 * (1 - u)); } }
      if (s.tr === 'fine') { line(0.1, c, 0.7, 0); bits([255, 100, 100], 'dot', 0.3, 3, 0.05); }
      else if (s.tr === 'fluid') { for (var k = 1; k < Math.min(n, 30); k++) { var u = k / 30, d = dir(k), w = H * (0.05 + 0.28 * u) * (1 - u * 0.5); glow(x, pts[k].x + Math.sin(k * 0.7 - t * 3) * H * 0.04 * u, pts[k].y, w, c, 0.35 * (1 - u)); } }
      else if (s.tr === 'motes') { line(0.05, c, 0.5, 0); bits([150, 255, 160], 'dot', 0.7, 2, 0.06); }
      else if (s.tr === 'streams') { line(0.12, c, 0.8, 0); line(0.05, [255, 150, 50], 0.6, H * 0.22); line(0.05, [255, 150, 50], 0.6, -H * 0.22); }
      else if (s.tr === 'frag') { line(0.07, c, 0.6, 0); bits(c, 'sq', 0.5, 3, 0.05); }
      else if (s.tr === 'dark') { x.globalCompositeOperation = 'source-over'; bits([60, 66, 78], 'dot', 0.4, 2, 0.09); x.globalCompositeOperation = 'lighter'; line(0.04, c, 0.4, 0); }
      else if (s.tr === 'sparks') { bits([255, 150, 70], 'dot', 0.6, 2, 0.04); line(0.04, c, 0.5, 0); }
      else if (s.tr === 'shards') { line(0.05, c, 0.5, 0); bits(c, 'dia', 0.5, 3, 0.07); }
      else if (s.tr === 'ribbon') { var cols = [[120, 255, 190], [120, 160, 255], [220, 120, 255]]; cols.forEach(function (cc, j) { line(0.06, cc, 0.7, (j - 1) * H * 0.12 + Math.sin(t * 2 + j) * H * 0.03); }); }
      else { for (var k2 = 1; k2 < Math.min(n, 22); k2++) { var u2 = k2 / 22; glow(x, pts[k2].x, pts[k2].y, H * (0.06 + 0.1 * u2), c, 0.45 * (1 - u2)); } }
      x.restore();
    }

    // ---------- default portal ----------
    function defPortal(x, L, th, t, al, e, rx, rp, col) {
      var K = col || [160, 180, 255], K2 = mix(K, [255, 255, 255], 0.62), K3 = mix(K, [255, 255, 255], 0.78); function kc(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
      al = al == null ? 1 : al; e = e == null ? 1 : e; L *= Math.max(0.1, e); th *= Math.max(0.2, e); x.save(); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.clip();
      var g = x.createRadialGradient(0, 0, 0, 0, 0, L); g.addColorStop(0, 'rgb(2,3,10)'); g.addColorStop(1, 'rgb(10,14,34)'); x.fillStyle = g; x.fillRect(-L, -th, 2 * L, 2 * th);
      x.strokeStyle = kc(K, 0.26); x.lineWidth = Math.max(0.8, th * 0.05); for (var i = 0; i < 4; i++) { x.beginPath(); x.ellipse(0, 0, L * (0.3 + 0.17 * ((i + t * 0.25) % 4) / 1), th * (0.3 + 0.17 * ((i + t * 0.25) % 4) / 1), 0, 0, TAU); x.stroke(); }
      x.restore(); x.shadowColor = kc(K, 0.9); x.shadowBlur = 12 * al; x.strokeStyle = kc(K2, 0.95 * al); x.lineWidth = Math.max(2, th * 0.12); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.stroke(); x.shadowBlur = 0; x.strokeStyle = 'rgba(140,160,240,' + (0.5 * al) + ')'; x.lineWidth = Math.max(1, th * 0.05); x.beginPath(); x.ellipse(0, 0, L * 0.93, th * 0.9, 0, 0, TAU); x.stroke();
      (rp || []).forEach(function (q) { var u = cl(q, 0, 1); if (u <= 0 || u >= 1) return; x.strokeStyle = kc(K2, 0.8 * (1 - u)); x.lineWidth = Math.max(1, th * 0.06); x.beginPath(); x.ellipse(0, 0, L * (1 + 0.3 * u), th * (1 + 0.3 * u), 0, 0, TAU); x.stroke(); });
      if (rx > 0.05) { x.strokeStyle = kc(K3, 0.7 * rx); x.lineWidth = Math.max(1, th * 0.08); x.beginPath(); x.ellipse(0, 0, L * (1 + 0.1 * rx), th * (1 + 0.1 * rx), 0, 0, TAU); x.stroke(); }
    }

    // ---------- titles, abilities, themes: small icons ----------
    var RCOL = { c: [154, 164, 178], r: [90, 169, 255], e: [179, 107, 255], l: [255, 180, 58], m: [255, 90, 122] };
    function motif(x, kw, cx, cy, s, t, col) {
      x.save(); x.translate(cx, cy); x.strokeStyle = rgba(col, 0.9); x.fillStyle = rgba(col, 0.9); x.lineWidth = Math.max(1, s * 0.12); x.lineCap = 'round';
      if (/night|midnight|owl|dark/.test(kw)) { x.beginPath(); x.arc(0, 0, s, 0.4, TAU - 0.4); x.arc(s * 0.45, -s * 0.1, s * 0.85, TAU - 0.9, 0.9, true); x.closePath(); x.fill(); }
      else if (/dawn|early|first light|bird/.test(kw)) { x.beginPath(); x.arc(0, s * 0.4, s * 0.8, Math.PI, TAU); x.stroke(); for (var i = 0; i < 5; i++) { var a = Math.PI + i * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(a) * s * 1.0, s * 0.4 + Math.sin(a) * s * 1.0); x.lineTo(Math.cos(a) * s * 1.35, s * 0.4 + Math.sin(a) * s * 1.35); x.stroke(); } }
      else if (/orbit/.test(kw)) { x.beginPath(); x.ellipse(0, 0, s * 1.3, s * 0.5, -0.4, 0, TAU); x.stroke(); x.beginPath(); x.arc(s * 0.2, 0, s * 0.35, 0, TAU); x.fill(); var a2 = t * 1.2; x.beginPath(); x.arc(Math.cos(a2) * s * 1.3 * Math.cos(-0.4) - Math.sin(a2) * s * 0.5 * Math.sin(-0.4) * -1, Math.sin(a2) * s * 0.5, s * 0.16, 0, TAU); x.fill(); }
      else if (/star|rising|legend|myth|living|eternal/.test(kw)) { x.beginPath(); for (var j = 0; j < 10; j++) { var rr = j % 2 ? s * 0.45 : s * 1.1, aa = -Math.PI / 2 + j * Math.PI / 5; j ? x.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : x.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } x.closePath(); x.fill(); }
      else if (/storm|loud|blaz|fire|hot/.test(kw)) { x.beginPath(); x.moveTo(s * 0.3, -s); x.lineTo(-s * 0.5, s * 0.1); x.lineTo(s * 0.1, s * 0.1); x.lineTo(-s * 0.3, s); x.lineTo(s * 0.7, -s * 0.2); x.lineTo(s * 0.1, -s * 0.2); x.closePath(); x.fill(); }
      else if (/calm|quiet|gentle|soft/.test(kw)) { for (var k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(-s, k * s * 0.5); x.bezierCurveTo(-s * 0.4, k * s * 0.5 - s * 0.35, s * 0.4, k * s * 0.5 + s * 0.35, s, k * s * 0.5); x.stroke(); } }
      else if (/sharp|shoot|keen|closer|full send/.test(kw)) { x.beginPath(); x.arc(0, 0, s, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, s * 0.45, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(-s * 1.3, 0); x.lineTo(s * 1.3, 0); x.moveTo(0, -s * 1.3); x.lineTo(0, s * 1.3); x.stroke(); }
      else if (/deal|ticket|tidy|clean|slate|steady|hands|focus/.test(kw)) { x.beginPath(); x.moveTo(-s * 0.9, 0.1 * s); x.lineTo(-s * 0.2, s * 0.7); x.lineTo(s, -s * 0.7); x.stroke(); }
      else { x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.8, 0); x.lineTo(0, s); x.lineTo(-s * 0.8, 0); x.closePath(); x.fill(); }
      x.restore();
    }
    function drawTitle(x, item, cx, cy, size, t, o) {
      var w = x.canvas.width, h = x.canvas.height, col = RCOL[item.r] || RCOL.c, nm = item.n, big = h > 120, fs = Math.round(h * (big ? 0.15 : 0.26)); x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
      var tier = TIERF[item.r] || 0, kw = nm.toLowerCase(), px = w / 2, py = h / 2, pulse = 0.6 + 0.4 * Math.sin(t * 1.4);
      // emblem sits above the name, frame around, text never covered
      x.fillStyle = 'rgba(0,0,0,.0)'; var mfs = fs; x.font = '700 ' + mfs + 'px Sora,Segoe UI,system-ui,sans-serif'; while (x.measureText(nm).width > w * 0.84 && mfs > 8) { mfs--; x.font = '700 ' + mfs + 'px Sora,Segoe UI,system-ui,sans-serif'; }
      var tw = x.measureText(nm).width; motif(x, kw, px, py - mfs * 1.25, mfs * 0.5, t, mix(col, WH, 0.25));
      x.shadowColor = rgba(col, 0.6 * pulse); x.shadowBlur = tier * 3 + 2; x.fillStyle = rgba(mix(col, WH, 0.72), 1); x.fillText(nm, px, py + mfs * 0.35); x.shadowBlur = 0;
      var fx0 = px - tw / 2 - mfs * 0.8, fx1 = px + tw / 2 + mfs * 0.8, fy0 = py - mfs * 2.2, fy1 = py + mfs * 1.15; fx0 = Math.max(3, fx0); fx1 = Math.min(w - 3, fx1); fy0 = Math.max(3, fy0); fy1 = Math.min(h - 3, fy1);
      x.strokeStyle = rgba(col, 0.55); x.lineWidth = 1.2;
      if (tier === 0) { x.beginPath(); x.moveTo(fx0 + 8, fy1); x.lineTo(fx1 - 8, fy1); x.stroke(); }
      else { var cn = Math.min(14, mfs * 0.9); [[fx0, fy0, 1, 1], [fx1, fy0, -1, 1], [fx0, fy1, 1, -1], [fx1, fy1, -1, -1]].forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1] + q[3] * cn); x.lineTo(q[0], q[1]); x.lineTo(q[0] + q[2] * cn, q[1]); x.stroke(); }); }
      if (tier >= 2) { x.strokeStyle = rgba(col, 0.28); x.strokeRect(fx0 + 3, fy0 + 3, fx1 - fx0 - 6, fy1 - fy0 - 6); }
      if (tier >= 3) { x.strokeStyle = rgba(col, 0.5); x.beginPath(); x.ellipse(px, py - mfs * 0.4, Math.min(w * 0.46, (fx1 - fx0) * 0.6), mfs * 2, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); for (var i = 0; i < 6; i++) { var ph = (t * 0.2 + i / 6) % 1, ang = Math.PI * (1.1 + 0.8 * ph); glow(x, px + Math.cos(ang) * Math.min(w * 0.46, (fx1 - fx0) * 0.6), py - mfs * 0.4 + Math.sin(ang) * mfs * 2, 3, col, 0.8 * Math.sin(ph * 3.14)); } }
      if (tier >= 4) { for (var j = 0; j < 8; j++) { var a2 = t * 0.5 + j * TAU / 8; glow(x, px + Math.cos(a2) * (tw / 2 + mfs), py - mfs * 0.4 + Math.sin(a2) * mfs * 1.4, 2.4, [255, 200, 230], 0.8); } }
      x.restore();
    }
    var ABD = { ab_dust: 'land', ab_pop: 'hit', ab_wake: 'launch', ab_ring: 'hit', ab_rain: 'land', ab_flare: 'launch', ab_storm: 'hit', ab_crown: 'land', ab_aurora: 'land' };
    function drawAbility(x, item, cx, cy, size, t, o) {
      var w = x.canvas.width, h = x.canvas.height, id = item.id, T = 3.2, u = (t % T) / T, col = RCOL[item.r] || RCOL.c, gy = h * 0.74, ev = ABD[id] || 'hit'; x.save();
      x.strokeStyle = 'rgba(170,180,210,.3)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(w * 0.12, gy); x.lineTo(w * 0.88, gy); x.stroke();
      var s = h * 0.075, bx = w * 0.5, by = gy - s, impact = 0.45, up = 0;
      if (ev === 'launch') { var ru = u < 0.35 ? 0 : (u - 0.35) / 0.65; bx = w * 0.3; by = gy - s * 1.4 - ru * ru * h * 0.6; x.fillStyle = 'rgb(200,210,230)'; x.beginPath(); x.moveTo(bx, by - s * 1.6); x.lineTo(bx + s, by + s); x.lineTo(bx - s, by + s); x.closePath(); x.fill(); if (u > 0.3) { x.globalCompositeOperation = 'lighter'; glow(x, bx, by + s * 1.4, s * 2, [255, 190, 100], 0.7); } impact = 0.36; }
      else if (ev === 'land') { var ru2 = u < 0.45 ? u / 0.45 : 1; by = gy - s * 1.4 - (1 - ru2 * ru2) * h * 0.5; x.fillStyle = 'rgb(200,210,230)'; x.beginPath(); x.moveTo(bx, by - s * 1.6); x.lineTo(bx + s, by + s); x.lineTo(bx - s, by + s); x.closePath(); x.fill(); by = gy - s * 0.4; }
      else { var f = u < 0.45 ? u / 0.45 : Math.abs(Math.sin((u - 0.45) * 5)) * Math.max(0, 1 - (u - 0.45) * 1.6) * 0.5; by = gy - s - (u < 0.45 ? (1 - f * f) * h * 0.4 : f * h * 0.5); x.fillStyle = 'rgb(130,138,156)'; x.beginPath(); x.arc(bx, by, s, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.stroke(); }
      var a = (u - impact) / 0.5; x.globalCompositeOperation = 'lighter';
      function burst(n, spread, len, c2) { for (var i = 0; i < n; i++) { var an = -Math.PI * (0.1 + 0.8 * (i + 0.5) / n) + (spread - 1) * 0.0, d = len * ease(a), al = 1 - a; glow(x, bx + Math.cos(an) * d * spread, gy + Math.sin(an) * d, Math.max(1.4, s * 0.3 * al), c2, al); } }
      function rocks(n, off) { for (var i = 0; i < n; i++) { var ph = cl(a - i * 0.05 - off, 0, 1), px = w * (0.25 + 0.5 * ((i * 37) % 10) / 10), py = -ph * 0 + h * 0.08 + ph * h * 0.7; if (ph <= 0 || ph >= 1) continue; x.fillStyle = rgba(mix(col, WH, 0.3), 1 - ph); x.beginPath(); x.arc(px, py, s * 0.35, 0, TAU); x.fill(); x.strokeStyle = rgba(col, 0.5 * (1 - ph)); x.beginPath(); x.moveTo(px, py); x.lineTo(px + s * 0.5, py - s * 1.5); x.stroke(); } }
      if (a > 0 && a < 1) {
        if (id === 'ab_dust') burst(8, 0.8, h * 0.18, [255, 210, 110]);
        else if (id === 'ab_pop') { burst(6, 0.6, h * 0.12, [255, 235, 190]); x.strokeStyle = rgba([255, 240, 200], 1 - a); x.beginPath(); x.arc(bx, gy, s * 2 * ease(a), Math.PI, TAU); x.stroke(); }
        else if (id === 'ab_wake') burst(12, 1.4, h * 0.3, [255, 200, 120]);
        else if (id === 'ab_ring') { burst(16, 2.2, h * 0.3, [255, 200, 120]); [0, 0.2].forEach(function (d0) { var q = cl(a - d0, 0, 1); x.strokeStyle = rgba(col, 0.8 * (1 - q)); x.beginPath(); x.ellipse(bx, gy, s * 6 * ease(q), s * 1.4 * ease(q), 0, 0, TAU); x.stroke(); }); }
        else if (id === 'ab_rain') rocks(6, 0.1);
        else if (id === 'ab_flare') { glow(x, bx, gy, h * 0.4 * ease(a), [255, 190, 110], 0.8 * (1 - a)); burst(18, 2, h * 0.4, [255, 220, 150]); }
        else if (id === 'ab_storm') { rocks(10, 0); burst(8, 1.2, h * 0.2, [220, 200, 170]); }
        else if (id === 'ab_crown') { rocks(7, 0); rocks(7, 0.35); }
        else if (id === 'ab_aurora') { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgba([120, 255, 200], 0.5 * Math.sin(a * 3.14))); g.addColorStop(0.6, rgba([140, 130, 255], 0.3 * Math.sin(a * 3.14))); g.addColorStop(1, rgba([200, 120, 255], 0)); x.fillStyle = g; x.fillRect(0, 0, w, h); }
        else burst(8, 1, h * 0.2, col);
      }
      x.restore();
    }
    var THD = { th_minimal: 'flat', th_crystal: 'cut', th_deco: 'deco', th_organic: 'round', th_obs: 'chart', th_cyber: 'cyber', th_gothic: 'arch', th_mist: 'soft', th_arc: 'arc', th_prism: 'prism' };
    function drawTheme(x, item, cx, cy, size, t, o) {
      var w = x.canvas.width, h = x.canvas.height, kind = THD[item.id] || 'flat', col = RCOL[item.r] || RCOL.c, bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, 'rgb(6,8,16)'); bg.addColorStop(1, 'rgb(2,3,8)'); x.save(); x.fillStyle = bg; x.fillRect(0, 0, w, h);
      var bw = w * 0.27, bh = h * 0.5, gap = w * 0.04, x0 = (w - 3 * bw - 2 * gap) / 2, y0 = h * 0.25;
      for (var i = 0; i < 3; i++) { var bx = x0 + i * (bw + gap), by = y0 + (i === 1 ? -h * 0.05 : 0), hh = bh + (i === 1 ? h * 0.1 : 0); x.save(); x.translate(bx, by); x.fillStyle = 'rgba(14,18,32,.95)'; x.strokeStyle = rgba(col, 0.7); x.lineWidth = Math.max(1, h * 0.02);
        x.beginPath();
        if (kind === 'flat') { x.rect(0, 0, bw, hh); }
        else if (kind === 'cut') { var c1 = bw * 0.16; x.moveTo(c1, 0); x.lineTo(bw, 0); x.lineTo(bw, hh - c1); x.lineTo(bw - c1, hh); x.lineTo(0, hh); x.lineTo(0, c1); x.closePath(); }
        else if (kind === 'cyber') { var c2 = bw * 0.2; x.moveTo(c2, 0); x.lineTo(bw, 0); x.lineTo(bw, hh - c2); x.lineTo(bw - c2, hh); x.lineTo(0, hh); x.lineTo(0, c2); x.closePath(); }
        else if (kind === 'deco') { var c3 = bw * 0.12; x.moveTo(c3, 0); x.lineTo(bw - c3, 0); x.lineTo(bw - c3, c3); x.lineTo(bw, c3); x.lineTo(bw, hh - c3); x.lineTo(bw - c3, hh - c3); x.lineTo(bw - c3, hh); x.lineTo(c3, hh); x.lineTo(c3, hh - c3); x.lineTo(0, hh - c3); x.lineTo(0, c3); x.lineTo(c3, c3); x.closePath(); }
        else if (kind === 'round') { var r1 = bw * 0.4; x.moveTo(r1, 0); x.quadraticCurveTo(bw, 0, bw, r1); x.lineTo(bw, hh - r1 * 0.5); x.quadraticCurveTo(bw, hh, bw - r1 * 0.5, hh); x.lineTo(r1 * 0.6, hh); x.quadraticCurveTo(0, hh, 0, hh - r1); x.lineTo(0, r1 * 0.6); x.quadraticCurveTo(0, 0, r1, 0); x.closePath(); }
        else if (kind === 'arch') { x.moveTo(0, hh); x.lineTo(0, bw * 0.55); x.quadraticCurveTo(0, bw * 0.12, bw / 2, 0); x.quadraticCurveTo(bw, bw * 0.12, bw, bw * 0.55); x.lineTo(bw, hh); x.closePath(); }
        else if (kind === 'arc') { x.moveTo(0, bw * 0.3); x.quadraticCurveTo(bw / 2, -bw * 0.18, bw, bw * 0.3); x.lineTo(bw, hh - bw * 0.3); x.quadraticCurveTo(bw / 2, hh + bw * 0.18, 0, hh - bw * 0.3); x.closePath(); }
        else if (kind === 'prism') { x.moveTo(bw / 2, 0); x.lineTo(bw, hh * 0.28); x.lineTo(bw, hh); x.lineTo(0, hh); x.lineTo(0, hh * 0.28); x.closePath(); }
        else if (kind === 'soft') { x.rect(0, 0, bw, hh); x.shadowColor = rgba(col, 0.6); x.shadowBlur = h * 0.1; }
        else { var r2 = bw * 0.1; x.moveTo(r2, 0); x.lineTo(bw - r2, 0); x.quadraticCurveTo(bw, 0, bw, r2); x.lineTo(bw, hh - r2); x.quadraticCurveTo(bw, hh, bw - r2, hh); x.lineTo(r2, hh); x.quadraticCurveTo(0, hh, 0, hh - r2); x.lineTo(0, r2); x.quadraticCurveTo(0, 0, r2, 0); x.closePath(); }
        x.fill(); if (kind === 'soft') { x.shadowBlur = 0; x.strokeStyle = rgba(col, 0.25); } x.stroke(); x.shadowBlur = 0;
        x.strokeStyle = rgba(col, 0.4); x.lineWidth = 1; var ly = hh * 0.3; x.beginPath(); x.moveTo(bw * 0.15, ly); x.lineTo(bw * 0.85, ly); x.moveTo(bw * 0.15, ly + hh * 0.14); x.lineTo(bw * 0.6, ly + hh * 0.14); x.stroke();
        if (kind === 'chart') { for (var k = 0; k < 5; k++) { var sx = bw * (0.2 + ((k * 37 + i * 11) % 10) * 0.065), sy = hh * (0.55 + ((k * 53) % 10) * 0.036); glow(x, sx, sy, 2.4, [255, 240, 200], 0.5 + 0.4 * Math.sin(t * 2 + k)); } x.strokeStyle = rgba(col, 0.3); x.beginPath(); x.arc(bw / 2, hh * 0.72, bw * 0.28, 0, TAU); x.stroke(); }
        if (kind === 'cyber') { x.strokeStyle = rgba([80, 255, 220], 0.6); x.beginPath(); x.moveTo(bw * 0.1, hh * 0.8); x.lineTo(bw * 0.45, hh * 0.8); x.lineTo(bw * 0.55, hh * 0.7); x.lineTo(bw * 0.9, hh * 0.7); x.stroke(); glow(x, bw * 0.45 + ((t * 20) % (bw * 0.45)), hh * 0.8, 2, [80, 255, 220], 0.8); }
        if (kind === 'deco') { x.strokeStyle = rgba([255, 214, 130], 0.7); x.beginPath(); x.moveTo(bw / 2, hh * 0.62); x.lineTo(bw * 0.2, hh * 0.9); x.moveTo(bw / 2, hh * 0.62); x.lineTo(bw * 0.8, hh * 0.9); x.moveTo(bw / 2, hh * 0.62); x.lineTo(bw / 2, hh * 0.92); x.stroke(); }
        if (kind === 'prism') { var gg = x.createLinearGradient(0, 0, bw, hh); gg.addColorStop(0, 'rgba(255,100,140,.3)'); gg.addColorStop(0.5, 'rgba(120,255,190,.25)'); gg.addColorStop(1, 'rgba(120,160,255,.3)'); x.fillStyle = gg; x.fill(); }
        if (kind === 'round') { x.strokeStyle = rgba([140, 220, 150], 0.6); x.beginPath(); x.moveTo(bw * 0.2, hh * 0.9); x.quadraticCurveTo(bw * 0.4, hh * 0.6, bw * 0.75, hh * 0.65); x.stroke(); }
        x.restore(); }
      x.restore();
    }

    // ---------- registration ----------
    var DEFS = [
      { id: 'sr_slate_rk', s: 'liv', n: 'Slate rocket', r: 'c', p: 240, c: [190, 200, 215], lore: 'Compact graphite hull, layered fins, silver engine glow and a trail of dark dust.' },
      { id: 'sr_copper_rk', s: 'liv', n: 'Copper rocket', r: 'c', p: 250, c: [214, 128, 70], lore: 'Dark hull with worn copper panels, a warm engine and copper sparks at launch.' },
      { id: 'sr_frost_ml', s: 'mlt', n: 'Frost moonlet', r: 'c', p: 260, c: [140, 170, 210], lore: 'A cratered little moon with a thin frost edge and a cool light in orbit.' },
      { id: 'sr_ember_ml', s: 'mlt', n: 'Ember moonlet', r: 'c', p: 260, c: [255, 140, 60], lore: 'A small dark body whose warm seams brighten gently as it moves.' },
      { id: 'sr_crystal_rk', s: 'liv', n: 'Crystal rocket', r: 'r', p: 780, c: [150, 220, 255], lore: 'Dark hull, crystal fins, a bright engine and fading crystal fragments.' },
      { id: 'sr_aurora_rk', s: 'liv', n: 'Aurora rocket', r: 'r', p: 800, c: [120, 255, 200], lore: 'A sleek dark hull with a moving colour band and a layered trail.' },
      { id: 'sr_ember_ml2', s: 'mlt', n: 'Ember Core moonlet', r: 'r', p: 820, c: [255, 150, 70], lore: 'A cracked body with a warm core and embers orbiting close.' },
      { id: 'sr_frost_ml2', s: 'mlt', n: 'Frost Ring moonlet', r: 'r', p: 840, c: [150, 190, 240], lore: 'Icy craters and a thin broken ring of ice that brightens when touched.' }
    ];
    DEFS.forEach(function (i) { i.from = '2026-12-22'; i.nofx = 1; A.by[i.id] = i; });
    var VIRT = { def_ast: { id: 'def_ast', s: 'ast', n: 'Default asteroid', r: 'c', c: [110, 112, 122], virt: 1 }, def_liv: { id: 'def_liv', s: 'liv', n: 'Default rocket', r: 'c', c: [200, 214, 240], virt: 1 }, def_mlt: { id: 'def_mlt', s: 'mlt', n: 'Default moonlet', r: 'c', c: [150, 158, 178], virt: 1 }, def_gate: { id: 'def_gate', s: 'gate', n: 'Default portal', r: 'c', c: [200, 215, 255], virt: 1 } };
    Object.keys(VIRT).forEach(function (k) { A.by[k] = VIRT[k]; });
    (function reg() { if (W.hubR312 && W.hubR312.addItems) W.hubR312.addItems(DEFS); else setTimeout(reg, 300); })();
    M.def = { b: [30, 30, 36], l: [118, 118, 132], cr: 11, over: [['layers', [110, 112, 126]], ['cavities', 6]], post: [], d: { c: [150, 146, 140], k: 'dust' }, t: { col: [140, 138, 134], sh: 'dot' } };

    function isOld(item) { return !!item && item.s === 'ast' && item.id.indexOf('sr_') !== 0 && !item.virt && !(A.x && A.x[item.id]); }
    function mine(item) { return !!item && (isOld(item) || item.id === 'def_ast' || MLS[item.id] || RKS[item.id] || item.s === 'ttl' || item.s === 'abl' || item.s === 'thm' || item.id === 'def_gate'); }
    var P0 = A.paint, HAS0 = A.has, NEW0 = A.isNew, HULL0 = A.hull, FLAME0 = A.flame, TRAIL0 = A.trail, PORTAL0 = A.portal;
    A.paint = function (x, item, cx, cy, size, t, o) {
      if (!item) return P0.apply(this, arguments); o = o || {};
      if (item.id === 'def_ast') { x.save(); try { drawRock(x, { id: 'def_ast', r: 'c', n: 'Default' }, cx, cy, size, t, Object.assign({ spec: M.def }, o)); } finally { x.restore(); } return; }
      if (isOld(item)) { x.save(); try { drawRock(x, item, cx, cy, size, t, o); } finally { x.restore(); } return; }
      if (MLS[item.id]) { x.save(); try { drawMoonlet(x, item, cx, cy, size, t, o); } finally { x.restore(); } return; }
      if (RKS[item.id]) { x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); var k = size / 84; x.scale(k, k); x.translate(-23, -42); var fl = (o.fl != null ? o.fl : 0.5) * 34 * (0.85 + 0.3 * Math.sin(t * 31)); if (o.fl !== 0) rocketFlame(x, item.id, Math.max(8, fl), t, o); rocketHull(x, item.id, t, o); x.restore(); return; }
      if (item.id === 'def_gate') { x.save(); x.translate(cx, cy); x.rotate(o.rot || -0.3); defPortal(x, size, size * 0.62, t, 1, 1, o.react || 0, o.rp); x.restore(); return; }
      if (item.s === 'ttl') { drawTitle(x, item, cx, cy, size, t, o); return; }
      if (item.s === 'abl') { drawAbility(x, item, cx, cy, size, t, o); return; }
      if (item.s === 'thm') { drawTheme(x, item, cx, cy, size, t, o); return; }
      return P0.apply(this, arguments);
    };
    A.isNew = function (id) { return !!VIRT[id] && false || !!MLS[id] && id !== 'def_mlt' || !!RKS[id] && id !== 'def_liv' || (function () { var i = A.by[id] || (W.hubR312 && W.hubR312.byId[id]); return isOld(i); })() || NEW0(id); };
    A.has = function (i) { return !!i && (mine(i) || HAS0(i)); };
    A.hull = function (x, id, t, o) { if (RKS[id]) return rocketHull(x, id, t, o); return HULL0.apply(this, arguments); };
    A.flame = function (x, id, fl, t, o) { if (RKS[id]) return rocketFlame(x, id, fl, t, o); return FLAME0.apply(this, arguments); };
    A.trail = function (x, id, pts, t, H, o) { if (RKS[id]) return rocketTrail(x, id, pts, t, H, o); return TRAIL0.apply(this, arguments); };
    A.portal = function (x, id, L, th, t, al, e, sd, c, rx, rp) { if (id === 'def_gate') return defPortal(x, L, th, t, al, e, rx, rp, Array.isArray(c) ? c : null); return PORTAL0.apply(this, arguments); };
    // trail bits for the live asteroid (read by trailFor in script-146) and the impact colour
    A.L.trail = A.L.trail || {}; A.L.spec = specFor; A.L.mat = M; A.L.old = isOld;
    var iv = setInterval(function () { var h = W.hubR312; if (!h) return; clearInterval(iv); h.items.forEach(function (i) { if (isOld(i)) { var sp = specFor(i), t = sp.t || {}; A.L.trail[i.id] = Object.assign({}, A.L.trail[i.id] || {}, { col: t.col, sh: t.sh, spark: sp.d && sp.d.c }); } }); }, 400);
    // ---------- R352 live default looks (no switch: always on when nothing is equipped) ----------
    var defAt = 0, defV = true;
    function defOn() { var n = performance.now(); if (n - defAt > 500) { defAt = n; try { defV = !(W.hubR312 && W.hubR312.eqId && W.hubR312.eqId('ast')); } catch (e) { defV = true; } } return defV; }
    var slotAt = {}, slotV = {};
    function defSlot(slot) { var n = performance.now(); if (!slotAt[slot] || n - slotAt[slot] > 500) { slotAt[slot] = n; try { slotV[slot] = !(W.hubR312 && W.hubR312.eqId && W.hubR312.eqId(slot)); } catch (e) { slotV[slot] = true; } } return slotV[slot]; }
    // the default asteroid: new material painter inside the old rock canvas (same size, same tier glow, heat and fast-edge glow)
    function defPaint(x, p) {
      var C = p.C, R = 22, t = Date.now() / 1000;
      drawRock(x, { id: 'def_ast', r: 'c', n: 'Default' }, 0, 0, R, t, { spec: M.def, rot: p.tum || 0, react: 0, T: p.TT | 0 });
      var lp = function (k) { A.lump(x, 0, 0, R * k, A.hs('def_ast'), ((p.tum || 0) + t * 0.42) * 0.2); };
      x.save(); lp(1); x.clip(); x.globalCompositeOperation = 'lighter';
      var tt = p.TT || 0, g = Math.min(1, (tt >= 2 ? 0.2 + 0.05 * tt : 0.05) + 0.3 * (p.heat || 0) + 0.2 * (p.hot || 0) + (p.crack ? 0.25 * p.pu : 0));
      if (g > 0.03) { var gr = x.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.05); gr.addColorStop(0, 'rgba(' + C.t2[0] + ',' + C.t2[1] + ',' + C.t2[2] + ',' + (0.1 * g).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + C.t2[0] + ',' + C.t2[1] + ',' + C.t2[2] + ',' + (0.42 * g).toFixed(3) + ')'); x.fillStyle = gr; x.fillRect(-R, -R, 2 * R, 2 * R); }
      if (tt >= 1) { var pu = p.pu == null ? 0.5 : p.pu; x.strokeStyle = 'rgba(' + C.t4[0] + ',' + C.t4[1] + ',' + C.t4[2] + ',' + (Math.min(1, 0.25 + 0.08 * tt) * (0.7 + 0.3 * pu)).toFixed(3) + ')'; x.lineWidth = 1.2; lp(0.97); x.stroke(); }
      if ((p.hot || 0) > 0.02) { var hx = p.mx * R * 1.05, hy = p.my * R * 1.05, hg = x.createRadialGradient(hx, hy, 0, hx, hy, R * 1.25); hg.addColorStop(0, 'rgba(' + C.t4[0] + ',' + C.t4[1] + ',' + C.t4[2] + ',' + (0.8 * p.hot).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(' + C.t2[0] + ',' + C.t2[1] + ',' + C.t2[2] + ',0)'); x.fillStyle = hg; x.fillRect(-R * 2, -R * 2, 4 * R, 4 * R); }
      x.restore();
    }
    // the default rocket takes the app colour as its accent
    var accAt = 0;
    function defAcc() { var n = performance.now(); if (n - accAt < 2000) return; accAt = n; try { var v = (getComputedStyle(D.documentElement).getPropertyValue('--t4-rgb') || '').trim().split(',').map(parseFloat); if (v.length >= 3 && v.every(function (q) { return q === q; })) { RKS.def_liv.acc = [Math.round(v[0] * 0.5 + 100), Math.round(v[1] * 0.5 + 100), Math.round(v[2] * 0.5 + 100)]; RKS.def_liv.eng = [Math.min(255, v[0] + 20), Math.min(255, v[1] + 60), Math.min(255, v[2] + 80)]; } } catch (e) {} }
    var HULLd = A.hull; A.hull = function (x, id, t, o) { if (id === 'def_liv') defAcc(); return HULLd.apply(this, arguments); };
    W.hubR352 = { defOn: defOn, defSlot: defSlot, defPaint: defPaint, items: DEFS, mats: M, spec: specFor, named: NAMED, drawRock: drawRock, isOld: isOld, mine: mine, virt: VIRT, version: 1 };
  }
  boot();
})();
