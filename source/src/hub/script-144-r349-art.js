// ===== Round 349: art library for the shop showroom and the in-app looks. One painter per item (asteroid / rocket / moonlet / portal), all procedural on canvas, driven only by time t, so a showroom view, a shop card and the real thing in the app are drawn by the same code. =====
(function () {
  var W = window, D = document; if (W.hubR349) return;
  var TAU = Math.PI * 2, FROM = '2026-12-22';
  var DEF = [
    { id: 'sr_basalt', s: 'ast', n: 'Basalt asteroid', r: 'c', p: 200, c: [150, 70, 60], lore: 'Dark rock with fine cracks. Something deep inside is faintly warm.' },
    { id: 'sr_froststone', s: 'ast', n: 'Froststone asteroid', r: 'c', p: 200, c: [150, 190, 225], lore: 'Charcoal stone, pale mineral patches and a cool dusty edge.' },
    { id: 'sr_ironstone', s: 'ast', n: 'Ironstone asteroid', r: 'c', p: 220, c: [170, 176, 190], lore: 'Metal flecks that catch the light as it turns.' },
    { id: 'sr_dusttrail', s: 'liv', n: 'Dust Trail rocket', r: 'c', p: 240, c: [214, 170, 120], lore: 'Compact and matte. It leaves a soft trail of glowing dust.' },
    { id: 'sr_surveyor', s: 'liv', n: 'Surveyor rocket', r: 'c', p: 240, c: [120, 176, 200], lore: 'Clean graphite, slim markings, a steady engine glow.' },
    { id: 'sr_quiet', s: 'mlt', n: 'Quiet Orbit moonlet', r: 'c', p: 260, c: [150, 156, 176], lore: 'A small dark moon with a soft edge light.' },
    { id: 'sr_glacier', s: 'ast', n: 'Glacier Core asteroid', r: 'r', p: 700, c: [90, 190, 255], lore: 'Ice seams with cold light moving slowly through them.' },
    { id: 'sr_emberforge', s: 'ast', n: 'Emberforge asteroid', r: 'r', p: 740, c: [255, 120, 50], lore: 'Black volcanic rock with molten channels. Embers lift off it.' },
    { id: 'sr_verdant', s: 'ast', n: 'Verdant asteroid', r: 'r', p: 740, c: [80, 235, 150], lore: 'Branching glowing veins and tiny drifting fragments.' },
    { id: 'sr_comet', s: 'liv', n: 'Comet Lance rocket', r: 'r', p: 780, c: [140, 225, 255], lore: 'Swept fins, a luminous core, a focused comet trail.' },
    { id: 'sr_twinflare', s: 'liv', n: 'Twinflare rocket', r: 'r', p: 820, c: [255, 150, 90], lore: 'Two engines, two lights, two twisting trails.' },
    { id: 'sr_halo', s: 'mlt', n: 'Halo moonlet', r: 'r', p: 840, c: [150, 200, 255], lore: 'A thin broken ring moves on its own around the moon.' },
    { id: 'sr_tidal', s: 'gate', n: 'Tidal portal', r: 'r', p: 900, c: [70, 170, 255], lore: 'A blue water surface that ripples when something passes through.' },
    { id: 'sr_eclipse', s: 'ast', n: 'Eclipse Citadel asteroid', r: 'e', p: 2200, c: [150, 90, 255], lore: 'Broken arches orbit a stone lit in deep purple.' },
    { id: 'sr_storm', s: 'ast', n: 'Stormheart asteroid', r: 'e', p: 2300, c: [140, 160, 255], lore: 'Fragments around a bright core with arcs between them.' },
    { id: 'sr_bloom', s: 'ast', n: 'Astral Bloom asteroid', r: 'e', p: 2400, c: [220, 130, 255], lore: 'A black crystal with mineral blades that unfold and close.' },
    { id: 'sr_origami', s: 'liv', n: 'Origami rocket', r: 'e', p: 2300, c: [236, 232, 220], lore: 'Folded from one white sheet.' },
    { id: 'sr_shard', s: 'ast', n: 'Shard asteroid', r: 'r', p: 780, c: [150, 210, 255], lore: 'Loose crystal blades around a bright core.' },
    { id: 'sr_cathedral', s: 'liv', n: 'Night Cathedral rocket', r: 'e', p: 2300, c: [185, 120, 255], lore: 'Gothic fins. The engine opens into rings of light.' },
    { id: 'sr_phantom', s: 'liv', n: 'Phantom Orbit rocket', r: 'e', p: 2300, c: [110, 225, 255], lore: 'A sharp shape with a ghost behind it. The trail ends in stars.' },
    { id: 'sr_orrery', s: 'mlt', n: 'Orrery moonlet', r: 'e', p: 2400, c: [255, 210, 130], lore: 'Delicate rings that change alignment as it travels.' },
    { id: 'sr_horizon', s: 'gate', n: 'Shattered Horizon portal', r: 'e', p: 2400, c: [170, 140, 255], lore: 'Dark fragments circle a deep star-filled opening.' }
  ];
  DEF.forEach(function (i) { i.from = FROM; i.nofx = 1; });
  var BYID = {}; DEF.forEach(function (i) { BYID[i.id] = i; });
  function reg() { var h = W.hubR312; if (!h || !h.addItems) return setTimeout(reg, 300); try { h.addItems(DEF); } catch (e) {} }
  reg();

  // ---------- helpers ----------
  function rngf(seed) { var a = (seed >>> 0) || 1; return function () { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
  function hs(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (+a).toFixed(3) + ')'; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { k = cl(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
  function asm(o, i, n) { var a = o && o.asm != null ? o.asm : 1; if (a >= 1) return 1; return ease((a - (i / (n || 1)) * 0.5) / 0.5); }   // assembly progress of part i (Epic entrance)
  function sph(lo, la, R, rot, tl) { var a = lo + rot, x = Math.cos(la) * Math.sin(a), y = Math.sin(la), z = Math.cos(la) * Math.cos(a), y2 = y * Math.cos(tl) - z * Math.sin(tl), z2 = y * Math.sin(tl) + z * Math.cos(tl); return [x * R, y2 * R, z2]; }
  var FE = {};
  function feat(id, key, mk) { var k = id + '|' + key; return FE[k] || (FE[k] = mk(rngf(hs(k)))); }
  function walk(r, n, lo, la, st) { var o = [[lo, la]], a = r() * TAU; for (var i = 1; i < n; i++) { a += (r() - 0.5) * 1.6; lo += Math.cos(a) * st; la = cl(la + Math.sin(a) * st, -1.3, 1.3); o.push([lo, la]); } return o; }
  function strokeS(x, cx, cy, pts, sp, mz) { var run = false; x.beginPath(); pts.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < (mz || 0.06)) { run = false; return; } if (!run) { x.moveTo(cx + p[0], cy + p[1]); run = true; } else x.lineTo(cx + p[0], cy + p[1]); }); x.stroke(); }
  function lump(x, cx, cy, R, seed, rot) { var r = rngf(seed), a1 = r() * 6, a2 = r() * 6, a3 = r() * 6; x.beginPath(); for (var k = 0; k <= 32; k++) { var th = k / 32 * TAU, rr = R * (1 + 0.055 * Math.sin(th * 3 + a1 + rot) + 0.04 * Math.sin(th * 5 + a2 - rot) + 0.025 * Math.sin(th * 8 + a3)); if (k) x.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); else x.moveTo(cx + rr, cy); } x.closePath(); }
  // a rolling rock: base shading, craters, then `over(sp)` inside the rock, then a rim light. P = {b, l, seed, cr}
  function rockCore(x, cx, cy, R, rot, P, over, o) {
    var tl = 0.38, sp = function (lo, la) { return sph(lo, la, R, rot, tl); };
    x.save(); lump(x, cx, cy, R, P.seed, rot * 0.2);
    var g = x.createRadialGradient(cx - R * 0.4, cy - R * 0.44, R * 0.08, cx, cy, R * 1.08); g.addColorStop(0, rgba(P.l, 1)); g.addColorStop(0.5, rgba(P.b, 1)); g.addColorStop(1, rgba(mix(P.b, [0, 0, 0], 0.78), 1)); x.fillStyle = g; x.fill(); x.clip();
    var cr = feat(P.id, 'cr', function (r) { var a = []; for (var i = 0; i < (P.cr || 9); i++) a.push([r() * TAU, (r() - 0.5) * 2.2, 0.1 + r() * 0.2]); return a; });
    cr.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < 0.1) return; var f = p[2], rr = R * q[2] * (0.45 + 0.55 * f); x.save(); x.translate(cx + p[0], cy + p[1]); x.rotate(Math.atan2(p[1], p[0])); x.scale(0.3 + 0.7 * f, 1);
      var g3 = x.createRadialGradient(-rr * 0.2, -rr * 0.2, 0, 0, 0, rr); g3.addColorStop(0, 'rgba(0,0,0,.55)'); g3.addColorStop(0.75, 'rgba(0,0,0,.3)'); g3.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g3; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill();
      x.strokeStyle = rgba(P.l, 0.22 * f); x.lineWidth = Math.max(0.5, R * 0.025); x.beginPath(); x.arc(0, 0, rr * 1.02, 2.4, 5.2); x.stroke(); x.restore(); });
    if (over) over(sp, cx, cy);
    var sg = x.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.1, cx + R * 0.35, cy + R * 0.4, R * 1.3); sg.addColorStop(0, 'rgba(255,255,255,.08)'); sg.addColorStop(0.55, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = sg; x.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
    x.restore();
    if (!P.norim) { x.save(); lump(x, cx, cy, R * 0.99, P.seed, rot * 0.2); var rg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, rgba(P.rim || P.l, 0.7)); rg.addColorStop(0.5, rgba(P.rim || P.l, 0.08)); rg.addColorStop(1, rgba(P.rim || P.l, 0.04)); x.strokeStyle = rg; x.lineWidth = Math.max(0.8, R * 0.04); x.stroke(); x.restore(); }
  }
  function glowDot(x, px, py, r, c, a) { var g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
  function star4(x, px, py, r, c, a) { x.save(); x.fillStyle = rgba(c, a); x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px, py, px + r, py); x.quadraticCurveTo(px, py, px, py + r); x.quadraticCurveTo(px, py, px - r, py); x.quadraticCurveTo(px, py, px, py - r); x.fill(); x.restore(); }

  // ---------- asteroids ----------
  var AP = {
    sr_basalt: { b: [52, 42, 44], l: [132, 104, 100], seed: 11, cr: 10 }, sr_froststone: { b: [58, 60, 70], l: [156, 164, 180], seed: 23, cr: 9, rim: [170, 205, 235] },
    sr_ironstone: { b: [54, 56, 64], l: [138, 144, 160], seed: 37, cr: 9 }, sr_glacier: { b: [20, 38, 78], l: [70, 112, 178], seed: 41, cr: 8, rim: [140, 220, 255] },
    sr_emberforge: { b: [18, 14, 16], l: [66, 48, 44], seed: 53, cr: 8, rim: [255, 140, 70] }, sr_verdant: { b: [20, 40, 34], l: [70, 112, 96], seed: 61, cr: 8, rim: [120, 255, 180] },
    sr_eclipse: { b: [28, 22, 40], l: [90, 70, 130], seed: 71, cr: 7, rim: [170, 120, 255] }, sr_storm: { b: [30, 30, 46], l: [84, 88, 126], seed: 83, cr: 6, rim: [170, 190, 255] },
    sr_bloom: { b: [6, 6, 14], l: [34, 36, 62], seed: 97, cr: 0, rim: [210, 150, 255] }
  };
  function genP(id, c) { c = c || [160, 160, 170]; return { id: id, b: mix(c, [0, 0, 0], 0.7), l: mix(c, [255, 255, 255], 0.1), seed: hs(id), cr: 9, rim: mix(c, [255, 255, 255], 0.4) }; }
  function drawAst(x, id, cx, cy, R, t, o) {
    if (XT[id] && XT[id].art) return XT[id].art(x, cx, cy, R, t, o || {});
    o = o || {}; var P = AP[id] ? Object.assign({ id: id }, AP[id]) : genP(id, o.c), rot = (o.rot || 0) + t * 0.42, rx = o.react || 0, f;
    if (id === 'sr_shard') { var sc = o.c || [150, 210, 255]; glowDot(x, cx, cy, R * 1.15, sc, 0.3 + 0.25 * rx); for (var q = 0; q < 9; q++) { var a = rot + q * TAU / 9;
      var travel = Math.atan2(o.ly||0,o.lx||1), speed=o.preview&&W.hubMotion?.reduced()?0:(o.fv||0);
      a+=Math.sin(travel-a)*speed*.37;
      var d = R * (0.45 + 0.12 * Math.sin(t * 2 + q) + 0.2 * rx), ln = R * (0.5 + 0.18 * (q % 3)), w = R * 0.17, c0 = Math.cos(a), s0 = Math.sin(a), px = cx + c0 * d * 0.6, py = cy + s0 * d * 0.6; x.beginPath(); x.moveTo(px + c0 * ln, py + s0 * ln); x.lineTo(px - s0 * w, py + c0 * w); x.lineTo(px - c0 * w, py - s0 * w); x.lineTo(px + s0 * w, py - c0 * w); x.closePath(); x.fillStyle = rgba(mix(sc, q % 2 ? [255, 255, 255] : [20, 30, 60], 0.4), 0.92); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = Math.max(0.5, R * 0.025); x.stroke(); } glowDot(x, cx, cy, R * 0.45, [255, 255, 255], 0.85); return; }
    if (id === 'sr_basalt') return rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'k', function (r) { var a = []; for (var i = 0; i < 7; i++) a.push(walk(r, 8, r() * TAU, (r() - 0.5) * 1.6, 0.2)); return a; });
      var w = 0.55 + 0.25 * Math.sin(t * 0.8); glowDot(x, cx, cy, R * 1.1, [200, 50, 36], 0.12 * w); x.lineCap = 'round'; x.shadowColor = 'rgba(255,70,40,.8)'; x.shadowBlur = R * 0.15; x.strokeStyle = rgba([255, 96, 64], 0.2 + 0.2 * w); x.lineWidth = Math.max(0.6, R * 0.03); f.forEach(function (ln) { strokeS(x, cx, cy, ln, sp); }); x.shadowBlur = 0; }, o);
    if (id === 'sr_froststone') return rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'p', function (r) { var a = []; for (var i = 0; i < 9; i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.16 + r() * 0.18]); return a; });
      f.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < 0.12) return; var rr = R * q[2] * (0.5 + 0.5 * p[2]); x.save(); x.translate(cx + p[0], cy + p[1]); x.scale(0.4 + 0.6 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); glowDot(x, 0, 0, rr, [196, 222, 245], 0.5 * p[2]); x.restore(); });
      var eg = x.createRadialGradient(cx, cy, R * 0.72, cx, cy, R); eg.addColorStop(0, 'rgba(150,190,230,0)'); eg.addColorStop(1, 'rgba(170,205,235,.34)'); x.fillStyle = eg; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); }, o);
    if (id === 'sr_ironstone') return rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'f', function (r) { var a = []; for (var i = 0; i < 60; i++) a.push([r() * TAU, (r() - 0.5) * 2.4, r() * 6]); return a; });
      f.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < 0.1) return; var sh = Math.max(0, Math.sin(q[0] * 2 + rot * 3 + q[2])), a = 0.12 + 0.88 * Math.pow(sh, 3) * p[2]; x.fillStyle = rgba([226, 232, 245], a); var s = Math.max(0.7, R * 0.045 * (0.6 + q[2] / 10)); x.fillRect(cx + p[0] - s / 2, cy + p[1] - s / 2, s, s); if (a > 0.7) { x.fillStyle = rgba([255, 255, 255], (a - 0.7) * 1.4); x.fillRect(cx + p[0] - s * 0.15, cy + p[1] - s * 1.2, s * 0.3, s * 2.4); } }); }, o);
    if (id === 'sr_glacier') { rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 's', function (r) { var a = []; for (var i = 0; i < 6; i++) a.push(walk(r, 9, r() * TAU, (r() - 0.5) * 1.5, 0.22)); return a; });
        x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = 'rgba(120,220,255,.7)'; x.shadowBlur = R * 0.1; f.forEach(function (ln, i) { x.strokeStyle = 'rgba(120,200,255,.32)'; x.lineWidth = Math.max(0.8, R * 0.05); strokeS(x, cx, cy, ln, sp); var ph = (t * 0.22 + i * 0.37) % 1, n = ln.length - 1, k0 = Math.floor(ph * n), seg = ln.slice(k0, k0 + 3); x.strokeStyle = 'rgba(225,250,255,.95)'; x.lineWidth = Math.max(0.9, R * 0.06); strokeS(x, cx, cy, seg, sp); }); x.shadowBlur = 0; }, o);
      for (var j = 0; j < 12; j++) { var ph = (t * 0.35 + j / 12) % 1, a = (j * 2.4 + 1) % TAU; var px = cx - Math.cos(a) * R * (0.6 + ph * 1.2) * 0.9 - R * 0.2 * ph, py = cy + Math.sin(a * 1.7) * R * 0.5 * ph + R * 0.2 * ph; glowDot(x, px, py, R * 0.09, [170, 230, 255], 0.5 * (1 - ph)); } return; }
    if (id === 'sr_emberforge') { rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'm', function (r) { var a = []; for (var i = 0; i < 7; i++) a.push(walk(r, 8, r() * TAU, (r() - 0.5) * 1.8, 0.24)); return a; }); x.lineCap = 'round'; x.lineJoin = 'round';
        f.forEach(function (ln, i) { var p = 0.5 + 0.5 * Math.sin(t * 1.9 + i * 2.1) * Math.sin(t * 0.83 + i * 5.3); x.shadowColor = 'rgba(255,110,30,' + (0.4 + 0.6 * p) + ')'; x.shadowBlur = R * (0.08 + 0.2 * p); x.strokeStyle = rgba(mix([255, 90, 20], [255, 220, 120], p), 0.35 + 0.65 * p); x.lineWidth = Math.max(0.8, R * (0.045 + 0.04 * p)); strokeS(x, cx, cy, ln, sp); }); x.shadowBlur = 0; }, o);
      x.globalCompositeOperation = 'lighter'; for (var e = 0; e < 14; e++) { var ph = (t * 0.45 + e * 0.173) % 1, a2 = e * 2.17; var px2 = cx + Math.cos(a2) * R * 0.7 + Math.sin(t + e) * R * 0.15 * ph, py2 = cy + Math.sin(a2) * R * 0.5 - ph * R * 1.15; glowDot(x, px2, py2, Math.max(1.2, R * 0.07 * (1 - ph)), [255, 170, 70], 0.9 * (1 - ph)); } x.globalCompositeOperation = 'source-over'; return; }
    if (id === 'sr_verdant') { rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'v', function (r) { var a = [], mk = function (lo, la, ang, len, d) { var ln = [[lo, la]]; for (var i = 0; i < 4; i++) { lo += Math.cos(ang) * len; la = cl(la + Math.sin(ang) * len, -1.3, 1.3); ln.push([lo, la]); ang += (r() - 0.5) * 0.7; } a.push(ln); if (d > 0) { mk(lo, la, ang + 0.7, len * 0.8, d - 1); mk(lo, la, ang - 0.7, len * 0.8, d - 1); } }; for (var s = 0; s < 4; s++) mk(r() * TAU, (r() - 0.5) * 1.4, r() * TAU, 0.2, 2); return a; });
        x.lineCap = 'round'; x.shadowColor = 'rgba(100,255,170,.8)'; x.shadowBlur = R * 0.1; f.forEach(function (ln, i) { var p = 0.55 + 0.45 * Math.sin(t * 1.3 + i * 0.9); x.strokeStyle = rgba([110, 255, 180], 0.35 + 0.5 * p); x.lineWidth = Math.max(0.6, R * 0.035); strokeS(x, cx, cy, ln, sp); }); x.shadowBlur = 0; }, o);
      x.globalCompositeOperation = 'lighter'; for (var q = 0; q < 8; q++) { var an = t * (0.3 + (q % 3) * 0.12) + q * 0.8, rx2 = R * (1.35 + 0.18 * (q % 3)); glowDot(x, cx + Math.cos(an) * rx2, cy + Math.sin(an) * rx2 * 0.45, Math.max(1.4, R * 0.075), [150, 255, 200], 0.55 + 0.35 * Math.sin(t * 2 + q)); } x.globalCompositeOperation = 'source-over'; return; }
    if (id === 'sr_eclipse') { var arch = [[1.45, 0.34, 0.7], [1.7, 0.4, -0.45], [1.95, 0.46, 0.3], [1.55, 0.3, -0.9]], spd = 1 + 2.2 * rx;
      var drawArch = function (i, front) { var a = arch[i], an = t * a[2] * spd + i * 1.7, ss = Math.sin(an); if ((ss > 0) !== front) return; var k = asm(o, i + 1, 6), px = cx + Math.cos(an) * R * a[0] * (1 + (1 - k) * 2), py = cy + ss * R * a[0] * a[1], sc = (0.8 + 0.25 * ss) * R * 0.5 * k; x.save(); x.translate(px, py); x.rotate(Math.cos(an) * 0.35); x.globalAlpha = k; x.shadowColor = rgba([170, 110, 255], 0.9); x.shadowBlur = R * (0.18 + 0.3 * rx);
          var gg = x.createLinearGradient(0, -sc, 0, sc); gg.addColorStop(0, 'rgb(86,60,140)'); gg.addColorStop(1, 'rgb(26,18,44)'); x.fillStyle = gg; x.beginPath(); x.moveTo(-sc * 0.62, sc * 0.7); x.lineTo(-sc * 0.62, -sc * 0.1); x.arc(0, -sc * 0.1, sc * 0.62, Math.PI, 0); x.lineTo(sc * 0.62, sc * 0.7); x.lineTo(sc * 0.3, sc * 0.7); x.lineTo(sc * 0.3, -sc * 0.1); x.arc(0, -sc * 0.1, sc * 0.3, 0, Math.PI, true); x.lineTo(-sc * 0.3, sc * 0.7); x.closePath(); x.fill(); x.shadowBlur = 0; x.strokeStyle = rgba([190, 150, 255], 0.55); x.lineWidth = Math.max(0.6, R * 0.025); x.stroke(); x.restore(); };
      for (var i0 = 0; i0 < 4; i0++) drawArch(i0, false);
      rockCore(x, cx, cy, R * 0.82, rot, P, function (sp) { var pg = x.createRadialGradient(cx + R * 0.3, cy + R * 0.3, 0, cx + R * 0.3, cy + R * 0.3, R * 1.1); pg.addColorStop(0, rgba([150, 90, 255], 0.5 + 0.3 * rx)); pg.addColorStop(1, 'rgba(60,30,120,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = pg; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); x.globalCompositeOperation = 'source-over'; }, o);
      x.save(); x.shadowColor = rgba([170, 110, 255], 0.9); x.shadowBlur = R * 0.3; x.strokeStyle = rgba([190, 140, 255], 0.55 + 0.3 * rx); x.lineWidth = Math.max(1, R * 0.05); x.beginPath(); x.arc(cx, cy, R * 0.83, 2.5, 5.3); x.stroke(); x.restore();
      for (var i1 = 0; i1 < 4; i1++) drawArch(i1, true); return; }
    if (id === 'sr_storm') { var N = 6, fr = [], core = R * 0.34, pul = 0.75 + 0.25 * Math.sin(t * 3) + rx * 0.6;
      for (var i = 0; i < N; i++) { var k = asm(o, i + 1, 8), an = t * 0.18 + i * TAU / N, rr = R * (0.98 + 0.12 * Math.sin(t * 0.9 + i) + 0.3 * rx) * (1 + (1 - k) * 2.4); fr.push({ x: cx + Math.cos(an) * rr - (o.lx || 0) * (0.7 + 0.12 * i), y: cy + Math.sin(an) * rr * 0.8 - (o.ly || 0) * (0.7 + 0.12 * i), a: an + t * 0.5, k: k }); }
      glowDot(x, cx, cy, R * (1.5 + rx), [140, 160, 255], 0.35 * pul); x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = 'rgba(160,180,255,.95)'; x.shadowBlur = R * 0.2;
      var sd = Math.floor(t * 12), arcs = []; for (i = 0; i < N; i++) { arcs.push([i, (i + 1) % N]); if (rx > 0.2) arcs.push([i, -1]); } arcs.forEach(function (q, ai) { var A = fr[q[0]], B = q[1] < 0 ? { x: cx, y: cy } : fr[q[1]], r = rngf(sd * 97 + ai * 13 + 5), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; if (r() < 0.25 - rx * 0.3) return; x.beginPath(); x.moveTo(A.x, A.y); for (var s = 1; s < 5; s++) { var u = s / 5, j = (r() - 0.5) * R * 0.28; x.lineTo(A.x + dx * u + nx * j, A.y + dy * u + ny * j); } x.lineTo(B.x, B.y); x.strokeStyle = rgba([205, 220, 255], (0.45 + 0.4 * r()) * (q[1] < 0 ? 1 : 0.8) * Math.min(A.k, 1)); x.lineWidth = Math.max(0.7, R * (0.03 + 0.03 * rx)); x.stroke(); });
      x.shadowBlur = 0; fr.forEach(function (F, i) { var r = rngf(i * 31 + 7), s = R * (0.2 + 0.1 * r()); x.save(); x.translate(F.x, F.y); x.rotate(F.a); x.globalAlpha = F.k; x.beginPath(); for (var v = 0; v < 5; v++) { var th = v / 5 * TAU, rr = s * (0.7 + 0.5 * rngf(i * 7 + v)()); v ? x.lineTo(Math.cos(th) * rr, Math.sin(th) * rr) : x.moveTo(rr, 0); } x.closePath(); var g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, rgba([100, 104, 150], 1)); g.addColorStop(1, rgba([22, 22, 36], 1)); x.fillStyle = g; x.fill(); x.strokeStyle = rgba([170, 190, 255], 0.5); x.lineWidth = Math.max(0.6, R * 0.02); x.stroke(); x.restore(); });
      var cg = x.createRadialGradient(cx, cy, 0, cx, cy, core * (1 + 0.5 * rx)); cg.addColorStop(0, 'rgba(255,255,255,1)'); cg.addColorStop(0.35, rgba([190, 205, 255], 0.9)); cg.addColorStop(1, rgba([120, 140, 255], 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = cg; x.beginPath(); x.arc(cx, cy, core * (1.4 + 0.6 * rx), 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; return; }
    if (id === 'sr_bloom') { var open = cl(0.5 + 0.5 * Math.sin(t * 0.55 - 1) + 0.55 * rx, 0, 1.2), NB = 9, i2;
      for (var pass = 0; pass < 2; pass++) for (i2 = 0; i2 < NB; i2++) { var front = (i2 % 2 === 0), k2 = asm(o, i2 + 1, NB + 2); if ((pass === 1) !== front) continue; var an2 = i2 * TAU / NB + t * 0.1 + open * 0.3 * (i2 % 2 ? 1 : -1), L = R * (0.75 + 1.15 * open) * (0.9 + 0.1 * (i2 % 3)) * k2, W2 = R * 0.22 * (0.7 + 0.4 * open), r0 = R * 0.38; x.save(); x.translate(cx, cy); x.rotate(an2); x.scale(1, 0.86 + 0.14 * Math.sin(t * 0.5 + i2)); x.globalAlpha = 0.55 + 0.45 * k2; var hu = [mix([150, 110, 255], [255, 130, 210], i2 / NB), mix([90, 230, 255], [190, 130, 255], i2 / NB)], g = x.createLinearGradient(r0, 0, r0 + L, 0); g.addColorStop(0, rgba(hu[0], 0.9)); g.addColorStop(1, rgba(hu[1], 0.15)); x.shadowColor = rgba(hu[0], 0.7); x.shadowBlur = R * 0.15; x.fillStyle = g; x.beginPath(); x.moveTo(r0, 0); x.quadraticCurveTo(r0 + L * 0.45, -W2, r0 + L, 0); x.quadraticCurveTo(r0 + L * 0.45, W2, r0, 0); x.fill(); x.shadowBlur = 0; x.strokeStyle = rgba([255, 255, 255], 0.35); x.lineWidth = Math.max(0.5, R * 0.015); x.beginPath(); x.moveTo(r0, 0); x.lineTo(r0 + L * 0.95, 0); x.stroke(); x.restore(); }
      x.save(); x.translate(cx, cy); x.rotate(t * 0.15); var cr = R * 0.45; x.beginPath(); for (i2 = 0; i2 < 6; i2++) { var th = i2 / 6 * TAU; i2 ? x.lineTo(Math.cos(th) * cr, Math.sin(th) * cr) : x.moveTo(cr, 0); } x.closePath(); var kg = x.createLinearGradient(-cr, -cr, cr, cr); kg.addColorStop(0, 'rgb(34,36,66)'); kg.addColorStop(0.5, 'rgb(6,6,14)'); kg.addColorStop(1, 'rgb(2,2,6)'); x.fillStyle = kg; x.fill(); x.strokeStyle = rgba([215, 160, 255], 0.75); x.lineWidth = Math.max(0.8, R * 0.035); x.stroke(); x.lineWidth = Math.max(0.5, R * 0.015); x.strokeStyle = rgba([215, 160, 255], 0.35); x.beginPath(); for (i2 = 0; i2 < 6; i2 += 2) { var t2 = i2 / 6 * TAU; x.moveTo(0, 0); x.lineTo(Math.cos(t2) * cr, Math.sin(t2) * cr); } x.stroke(); x.restore();
      x.globalCompositeOperation = 'lighter'; for (var q2 = 0; q2 < 18; q2++) { var ph = (t * 0.3 + q2 * 0.131) % 1, ba = q2 * TAU / NB + t * 0.1, dd = R * (0.8 + 1.5 * ph); glowDot(x, cx + Math.cos(ba) * dd + Math.sin(q2 * 3 + t) * R * 0.08, cy + Math.sin(ba) * dd, Math.max(0.9, R * 0.045), q2 % 2 ? [255, 150, 230] : [120, 230, 255], 0.8 * (1 - ph)); } x.globalCompositeOperation = 'source-over'; return; }
    rockCore(x, cx, cy, R, rot, P, null, o);   // other (older) items: a rock in the item colour
  }

  // ---------- moonlets ----------
  function moonBase(x, cx, cy, R, rot, c, seed, rim) { var P = { id: 'm' + seed, b: mix(c, [0, 0, 0], 0.72), l: mix(c, [255, 255, 255], 0.05), seed: seed, cr: 6, rim: rim || mix(c, [255, 255, 255], 0.5) }; rockCore(x, cx, cy, R, rot, P, null); x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip(); x.restore(); }
  function ringArc(x, cx, cy, rx, ry, tilt, a0, a1, front, w, col, al) { x.save(); x.translate(cx, cy); x.rotate(tilt); x.beginPath(); var n = 28; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, s = Math.sin(a); if ((s >= 0) !== front) { if (i) x.moveTo(rx * Math.cos(a1), ry * Math.sin(a1)); continue; } var px = Math.cos(a) * rx, py = s * ry; if (!i || (Math.sin(a0 + (a1 - a0) * (i - 1) / n) >= 0) !== front) x.moveTo(px, py); else x.lineTo(px, py); } x.strokeStyle = rgba(col, al); x.lineWidth = w; x.lineCap = 'round'; x.stroke(); x.restore(); }
  function drawMlt(x, id, cx, cy, R, t, o) {
    if (XT[id] && XT[id].art) return XT[id].art(x, cx, cy, R, t, o || {});
    o = o || {}; var rot = (o.rot || 0) + t * 0.3, rx = o.react || 0;
    if (id === 'sr_halo') { var tl = -0.4 + 0.25 * Math.sin(t * 0.3), rr = R * 1.75, ry = rr * 0.34, col = [190, 225, 255], segs = [[0, 1.3], [1.9, 3.4], [4.0, 5.2]];
      segs.forEach(function (s) { var sh = t * 0.9; ringArc(x, cx, cy, rr, ry, tl, s[0] + sh, s[1] + sh, false, Math.max(1, R * 0.09), col, 0.55); }); moonBase(x, cx, cy, R, rot, [120, 150, 190], 5, [190, 225, 255]);
      segs.forEach(function (s) { var sh = t * 0.9; ringArc(x, cx, cy, rr, ry, tl, s[0] + sh, s[1] + sh, true, Math.max(1, R * 0.1), col, 0.95); }); return; }
    if (id === 'sr_orrery') { var N = 3, rad = [1.45, 1.95, 2.45], sp = [0.35, -0.5, 0.7], al = o.align != null ? o.align : 0; var T2 = t * (1 + 3 * rx), parts = [];
      var mk = function (front) { for (var i = 0; i < N; i++) { var k = asm(o, i + 1, 5), tl = 0.5 * Math.sin(T2 * 0.25 + i * 2.0) + (i - 1) * 0.55 + al * (1 - i * 0.4), ry = rad[i] * R * (0.28 + 0.2 * Math.abs(Math.sin(T2 * 0.2 + i))); ringArc(x, cx, cy, rad[i] * R * k, ry * k, tl, 0, TAU, front, Math.max(0.7, R * 0.045), i % 2 ? [120, 230, 220] : [255, 215, 140], front ? 0.9 : 0.45); var f = 2 + i; for (var j = 0; j < f; j++) { var a = T2 * sp[i] * 1.6 + j * TAU / f + i; if ((Math.sin(a) >= 0) !== front) continue; var px = Math.cos(a) * rad[i] * R * k, py = Math.sin(a) * ry * k, c = Math.cos(tl), s = Math.sin(tl); x.fillStyle = rgba(i % 2 ? [150, 255, 240] : [255, 235, 170], 0.95 * k); x.beginPath(); x.arc(cx + px * c - py * s, cy + px * s + py * c, Math.max(0.9, R * 0.08), 0, TAU); x.fill(); } } };
      mk(false); moonBase(x, cx, cy, R * 0.82, rot, [200, 150, 90], 9, [255, 220, 150]); mk(true); return; }
    moonBase(x, cx, cy, R, rot, o.c || [120, 126, 146], hs(id || 'q') % 90, [200, 210, 235]);   // Quiet Orbit and other moonlets
  }

  // ---------- rockets (local box: x 0..46, nose y 0, engine y 72) ----------
  var RC = { sr_dusttrail: [214, 170, 120], sr_surveyor: [120, 176, 200], sr_comet: [140, 225, 255], sr_twinflare: [255, 150, 90], sr_cathedral: [185, 120, 255], sr_phantom: [110, 225, 255] };
  function P2(d) { return new Path2D(d); }
  function hullFill(x, path, a, b, glow) { var g = x.createLinearGradient(8, 0, 38, 0); g.addColorStop(0, rgba(a, 1)); g.addColorStop(1, rgba(b, 1)); x.save(); if (glow) { x.shadowColor = rgba(glow, 0.7); x.shadowBlur = 7; } x.fillStyle = g; x.fill(path); x.restore(); }
  function hull(x, id, t, o) {
    if (XT[id] && XT[id].hull) return XT[id].hull(x, t, o || {});
    o = o || {}; var c = o.c || RC[id] || [150, 160, 180], k;
    if (id === 'sr_origami') { var fold = function (d, col) { x.fillStyle = col; x.fill(P2(d)); x.strokeStyle = 'rgba(90,86,76,.8)'; x.lineWidth = 0.7; x.stroke(P2(d)); }; fold('M23 0L23 72L8 72Z', 'rgb(246,243,232)'); fold('M23 0L38 72L23 72Z', 'rgb(208,203,188)'); var spread = W.hubMotion?.reduced()?1:Math.min(1,(o.age??1)*3)*(1-.6*(o.fin||0));
      x.save();x.translate(23,38);x.scale(.46+.74*spread,1);x.translate(-23,-38);
      fold('M15 38L0 76L13 70Z', 'rgb(226,222,208)'); fold('M31 38L46 76L33 70Z', 'rgb(186,181,166)'); x.restore();fold('M23 22L29 50L23 58L17 50Z', 'rgb(232,120,100)'); return; }
    if (id === 'sr_dusttrail') { x.fillStyle = 'rgb(40,38,44)'; x.fill(P2('M12 56L3 74 12 70Z')); x.fill(P2('M34 56L43 74 34 70Z')); hullFill(x, P2('M23 6C33 18 35 42 34 70H12C11 42 13 18 23 6Z'), [34, 33, 40], [62, 60, 68]); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(14, 64, 18, 6); x.fillStyle = rgba(mix(c, [0, 0, 0], 0.4), 0.9); x.beginPath(); x.arc(23, 33, 3.2, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,225,190,.22)'; x.beginPath(); x.arc(22.2, 32.2, 1.3, 0, TAU); x.fill(); x.fillStyle = 'rgb(24,22,28)'; x.fill(P2('M16 70H30L28 75H18Z')); return; }
    if (id === 'sr_surveyor') { x.fillStyle = 'rgb(44,48,56)'; x.fill(P2('M16 56L7 73 16 69Z')); x.fill(P2('M30 56L39 73 30 69Z')); hullFill(x, P2('M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z'), [50, 55, 64], [92, 100, 112]); x.save(); x.clip(P2('M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z')); x.fillStyle = 'rgba(205,214,226,.55)'; x.fillRect(14, 28, 18, 1.4); x.fillRect(14, 50, 18, 1.4); x.fillStyle = rgba([110, 190, 215], 0.8); x.fillRect(14, 38, 18, 3); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(19, 8, 1.4, 56); x.restore(); x.fillStyle = 'rgb(26,28,34)'; x.fill(P2('M18 70H28L26.5 75H19.5Z')); return; }
    if (id === 'sr_comet') { x.fillStyle = 'rgb(70,96,128)'; x.fill(P2('M19.5 46L-2 76 5 78 19.5 66Z')); x.fill(P2('M26.5 46L48 76 41 78 26.5 66Z')); x.fillStyle = 'rgba(180,235,255,.4)'; x.fill(P2('M19.5 46L-2 76 3 76 19.5 52Z')); x.fill(P2('M26.5 46L48 76 43 76 26.5 52Z')); hullFill(x, P2('M23 0C26.5 12 27.5 38 26.5 68H19.5C18.5 38 19.5 12 23 0Z'), [150, 190, 226], [232, 246, 255], [140, 225, 255]); x.fillStyle = rgba([120, 235, 255], 0.9); x.fillRect(22.4, 14, 1.2, 46); glowDot(x, 23, 72, 6, [150, 245, 255], 0.9); return; }
    if (id === 'sr_twinflare') { x.fillStyle = 'rgb(30,32,44)'; x.fill(P2('M8 56L-1 72 8 68Z')); x.fill(P2('M38 56L47 72 38 68Z')); hullFill(x, P2('M23 8C38 18 40 46 38 70H8C6 46 8 18 23 8Z'), [24, 26, 36], [52, 56, 72]); x.fillStyle = 'rgb(16,16,22)'; x.fillRect(10, 70, 9, 6); x.fillRect(27, 70, 9, 6); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(22, 14, 2, 50); glowDot(x, 15, 62, 7, [255, 150, 80], 0.95); glowDot(x, 31, 62, 7, [90, 230, 255], 0.95); x.fillStyle = '#fff'; x.beginPath(); x.arc(15, 62, 1.8, 0, TAU); x.arc(31, 62, 1.8, 0, TAU); x.fill(); return; }
    if (id === 'sr_cathedral') { var fin = function (m) { x.save(); if (m) { x.translate(46, 0); x.scale(-1, 1); } var g = x.createLinearGradient(0, 0, 14, 0); g.addColorStop(0, 'rgb(14,10,24)'); g.addColorStop(1, 'rgb(34,22,56)'); x.fillStyle = g; x.shadowColor = 'rgba(185,120,255,.55)'; x.shadowBlur = 5; x.fill(P2('M14 74V48Q14 30 3 12Q-3 38 -1 68L3 82Z')); x.shadowBlur = 0; x.strokeStyle = 'rgba(190,140,255,.6)'; x.lineWidth = 0.8; x.stroke(P2('M12 70V50Q12 36 4 22')); x.stroke(P2('M7 74V54')); x.restore(); }; fin(0); fin(1);
      hullFill(x, P2('M23 0C30 12 33 38 32 70H14C13 38 16 12 23 0Z'), [8, 6, 14], [24, 16, 40], [185, 120, 255]); x.strokeStyle = 'rgba(200,150,255,.6)'; x.lineWidth = 0.9; x.stroke(P2('M23 0C30 12 33 38 32 70H14C13 38 16 12 23 0Z')); x.fillStyle = 'rgb(2,2,6)'; x.fill(P2('M19 62V42Q19 32 23 25Q27 32 27 42V62Z')); x.strokeStyle = 'rgba(210,170,255,.8)'; x.stroke(P2('M19 62V42Q19 32 23 25Q27 32 27 42V62Z')); x.fillRect(22.6, 25, 0.8, 37); glowDot(x, 23, 46, 5, [190, 130, 255], 0.5 + 0.3 * Math.sin(t * 2)); x.fillStyle = 'rgb(10,8,16)'; x.fill(P2('M17 70H29L27 76H19Z')); return; }
    if (id === 'sr_phantom') { var ph = function (dx, dy, fa, sa) { x.save(); x.translate(dx, dy); x.fillStyle = fa; x.fill(P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z')); if (sa) { x.strokeStyle = sa; x.lineWidth = 0.9; x.stroke(P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z')); } x.restore(); };
      ph(-7 + Math.sin(t * 1.7) * 1.2, 11, 'rgba(120,230,255,.13)', 'rgba(140,235,255,.4)');
      hullFill(x, P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z'), [12, 16, 26], [34, 44, 62], [110, 225, 255]); x.strokeStyle = 'rgba(120,230,255,.85)'; x.lineWidth = 0.9; x.stroke(P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z')); x.fillStyle = 'rgba(120,235,255,.9)'; x.fill(P2('M27 14L31 26L25 24Z')); x.strokeStyle = 'rgba(120,230,255,.35)'; x.beginPath(); x.moveTo(28, 2); x.lineTo(22, 60); x.stroke(); return; }
    // older / other rockets: a clean hull in the item colour
    hullFill(x, P2('M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z'), mix(c, [0, 0, 0], 0.7), mix(c, [0, 0, 0], 0.35), c); x.fillStyle = rgba(c, 0.5); x.fillRect(16, 56, 14, 2); x.fillStyle = 'rgb(20,22,28)'; x.fill(P2('M18 70H28L26.5 75H19.5Z'));
  }
  function flameP(x, X, L, w, col, core) { var g = x.createLinearGradient(0, 72, 0, 72 + L); g.addColorStop(0, rgba(core || [255, 255, 255], 0.95)); g.addColorStop(0.35, rgba(col, 0.9)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(X - w, 72); x.quadraticCurveTo(X + (Math.random() - 0.5) * 2, 72 + L * 1.1, X + w, 72); x.closePath(); x.fill(); }
  function flame(x, id, fl, t, o) {   // local coordinates, fl = flame length in local units (about 14..40)
    if (XT[id] && XT[id].flame) { x.save(); x.globalCompositeOperation = 'lighter'; XT[id].flame(x, fl, t, o || {}, flameP, glowDot); x.restore(); return; }
    o = o || {}; x.save(); x.globalCompositeOperation = 'lighter';
    if (id === 'sr_dusttrail') { flameP(x, 23, fl * 0.8, 5.5, [255, 170, 90]); glowDot(x, 23, 76, 9, [255, 190, 120], 0.35); }
    else if (id === 'sr_surveyor') { flameP(x, 23, fl * 0.7, 3.2, [120, 200, 255], [220, 245, 255]); glowDot(x, 23, 76, 7, [150, 210, 255], 0.35); }
    else if (id === 'sr_comet') { flameP(x, 23, fl * 1.25, 2.6, [120, 235, 255], [255, 255, 255]); glowDot(x, 23, 74, 9, [140, 240, 255], 0.55); }
    else if (id === 'sr_twinflare') { flameP(x, 15, fl * 0.95, 3.8, [255, 140, 70]); flameP(x, 31, fl * 0.95, 3.8, [70, 225, 255]); glowDot(x, 15, 76, 7, [255, 150, 80], 0.4); glowDot(x, 31, 76, 7, [80, 230, 255], 0.4); }
    else if (id === 'sr_cathedral') { flameP(x, 23, fl * 0.75, 3.8, [190, 120, 255], [240, 220, 255]); var age = o.age != null ? o.age : 99; for (var i = 0; i < 4; i++) { var a = age - i * 0.14; if (a < 0 || a > 1.5) continue; var u = a / 1.5, rr = 5 + u * 28; x.strokeStyle = rgba(i % 2 ? [150, 210, 255] : [210, 150, 255], 0.85 * (1 - u)); x.lineWidth = 1.4 * (1 - u) + 0.5; x.beginPath(); x.ellipse(23, 78 + u * 6, rr, rr * 0.34, 0, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(23 - rr * 0.5, 78 + u * 6); x.lineTo(23, 78 + u * 6 + rr * 0.45); x.lineTo(23 + rr * 0.5, 78 + u * 6); x.stroke(); } }
    else if (id === 'sr_phantom') { flameP(x, 23, fl * 1.0, 3.4, [110, 225, 255], [240, 255, 255]); flameP(x, 19, fl * 0.5, 2, [190, 160, 255]); flameP(x, 27, fl * 0.5, 2, [190, 160, 255]); }
    else { flameP(x, 23, fl, 4, o.c || [255, 190, 120]); }
    x.restore();
  }
  // trail in world coordinates; pts = newest first [{x,y}], H = rocket height in px
  function trail(x, id, pts, t, H, o) {
    if (XT[id] && XT[id].trail) { if (!pts || pts.length < 3) return; x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; XT[id].trail(x, pts, t, H, o || {}, glowDot); x.restore(); return; }
    if (!pts || pts.length < 3) return; var n = pts.length, c = (o && o.c) || RC[id] || [255, 200, 150];
    function dir(i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
    x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
    if (id === 'sr_dusttrail') { for (var i = 2; i < n; i += 2) { var u = i / n, r = rngf(i * 17 + 3), d = dir(i); var ox = -d[1] * (r() - 0.5) * H * 0.3 * (0.3 + u), oy = d[0] * (r() - 0.5) * H * 0.3 * (0.3 + u); glowDot(x, pts[i].x + ox, pts[i].y + oy, H * (0.05 + 0.08 * u), [255, 190, 130], 0.5 * (1 - u)); } }
    else if (id === 'sr_surveyor') { x.strokeStyle = 'rgba(150,215,255,.5)'; for (var k = 1; k < Math.min(n, 18); k++) { x.lineWidth = H * 0.1 * (1 - k / 18); x.globalAlpha = 0.6 * (1 - k / 18); x.beginPath(); x.moveTo(pts[k - 1].x, pts[k - 1].y); x.lineTo(pts[k].x, pts[k].y); x.stroke(); } }
    else if (id === 'sr_comet') { var m = Math.min(n, 34); for (var k2 = 1; k2 < m; k2++) { var u2 = k2 / m; x.strokeStyle = rgba([140, 235, 255], 0.85 * (1 - u2)); x.lineWidth = H * 0.2 * (1 - u2); x.beginPath(); x.moveTo(pts[k2 - 1].x, pts[k2 - 1].y); x.lineTo(pts[k2].x, pts[k2].y); x.stroke(); x.strokeStyle = rgba([255, 255, 255], 0.9 * (1 - u2)); x.lineWidth = H * 0.05 * (1 - u2); x.stroke(); } }
    else if (id === 'sr_twinflare') { [-1, 1].forEach(function (sd) { var m3 = Math.min(n, 30); x.strokeStyle = sd < 0 ? 'rgba(255,150,80,.8)' : 'rgba(80,225,255,.8)'; x.beginPath(); for (var k3 = 0; k3 < m3; k3++) { var u3 = k3 / m3, d3 = dir(k3), off = H * (0.15 + 0.1 * Math.sin(u3 * 8 - t * 5 + (sd > 0 ? 3.14 : 0))) * sd * (0.5 + u3), px = pts[k3].x - d3[1] * off, py = pts[k3].y + d3[0] * off; k3 ? x.lineTo(px, py) : x.moveTo(px, py); } x.lineWidth = H * 0.06; x.globalAlpha = 0.75; x.stroke(); }); }
    else if (id === 'sr_cathedral') { for (var q = 3; q < n; q += 5) { var u4 = q / n, d4 = dir(q), ang = Math.atan2(d4[1], d4[0]) + Math.PI / 2, s = H * 0.2 * (1 - u4 * 0.5); x.save(); x.translate(pts[q].x, pts[q].y); x.rotate(ang); x.strokeStyle = rgba(q % 10 ? [210, 150, 255] : [150, 200, 255], 0.7 * (1 - u4)); x.lineWidth = 1.1; x.beginPath(); x.moveTo(-s * 0.5, s * 0.6); x.lineTo(-s * 0.5, -s * 0.1); x.quadraticCurveTo(-s * 0.5, -s * 0.6, 0, -s * 0.85); x.quadraticCurveTo(s * 0.5, -s * 0.6, s * 0.5, -s * 0.1); x.lineTo(s * 0.5, s * 0.6); x.stroke(); x.restore(); } }
    else if (id === 'sr_phantom') { var m5 = Math.min(n, 36); x.strokeStyle = 'rgba(120,230,255,.7)'; x.beginPath(); var last = null; for (var k5 = 0; k5 < m5; k5++) { var u5 = k5 / m5, d5 = dir(k5), off5 = H * 0.5 * u5 * u5 * Math.sin(u5 * 3.2 + t * 1.5), px5 = pts[k5].x - d5[1] * off5, py5 = pts[k5].y + d5[0] * off5; k5 ? x.lineTo(px5, py5) : x.moveTo(px5, py5); last = [px5, py5, u5, d5]; if (k5 > 14 && k5 % 4 === 0) star4(x, px5 + (rngf(k5)() - 0.5) * H * 0.3, py5 + (rngf(k5 + 9)() - 0.5) * H * 0.3, H * 0.05 * (1 - u5 * 0.6), [190, 245, 255], 0.9 * (1 - u5)); } x.lineWidth = H * 0.07; x.globalAlpha = 0.7; x.stroke(); }
    else { x.strokeStyle = rgba(c, 0.5); for (var k6 = 1; k6 < Math.min(n, 20); k6++) { x.lineWidth = H * 0.1 * (1 - k6 / 20); x.beginPath(); x.moveTo(pts[k6 - 1].x, pts[k6 - 1].y); x.lineTo(pts[k6].x, pts[k6].y); x.stroke(); } }
    x.restore();
  }
  function drawRk(x, id, cx, cy, H, t, o) {   // upright rocket at (cx, cy), height H; o.fl = flame 0..1, o.rot = lean, o.age = seconds since launch
    o = o || {}; var k = H / 84; x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(k, k); x.translate(-23, -42);
    var fl = (o.fl != null ? o.fl : 0.5) * 34 * (0.85 + 0.3 * Math.sin(t * 31 + (id || '').length)); if (o.fl !== 0) flame(x, id, Math.max(8, fl), t, o); hull(x, id, t, o); x.restore();
  }

  // ---------- portals (local coordinates, centre 0, half-length L, half-thickness th) ----------
  function portal(x, id, L, th, t, al, e, sd, c, rx, rp) {
    rx = rx || 0; al = al == null ? 1 : al; e = e == null ? 1 : e; L *= Math.max(0.1, e); th *= Math.max(0.2, e);
    if (id === 'sr_tidal') {
      x.save(); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.clip();
      var g = x.createLinearGradient(0, -th, 0, th); g.addColorStop(0, 'rgb(4,22,52)'); g.addColorStop(0.5, 'rgb(8,52,104)'); g.addColorStop(1, 'rgb(2,10,28)'); x.fillStyle = g; x.fillRect(-L, -th, 2 * L, 2 * th);
      for (var b = 0; b < 5; b++) { x.beginPath(); for (var i = 0; i <= 24; i++) { var u = i / 24, px = -L + u * 2 * L, py = (b - 2) * th * 0.38 + Math.sin(u * 7 + t * (1.4 + b * 0.25) + b * 1.3) * th * 0.1 * (1 + rx); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.strokeStyle = rgba(mix([60, 160, 255], [190, 240, 255], b / 5), 0.45 * al); x.lineWidth = Math.max(0.8, th * 0.07); x.stroke(); }
      x.fillStyle = 'rgba(210,245,255,.7)'; for (var s2 = 0; s2 < 9; s2++) { var r = rngf(s2 * 7 + 3 + sd | 0); glowDot(x, (r() * 2 - 1) * L * 0.8, (r() * 2 - 1) * th * 0.7 + Math.sin(t * 2 + s2) * th * 0.05, th * 0.1, [200, 240, 255], 0.5 * (0.5 + 0.5 * Math.sin(t * 1.6 + s2 * 2))); }
      x.restore();
      x.lineCap = 'round'; x.shadowColor = 'rgba(90,190,255,.9)'; x.shadowBlur = 14 * al; x.strokeStyle = rgba([110, 205, 255], 0.95 * al); x.lineWidth = Math.max(2, th * 0.12); x.beginPath(); for (var j = 0; j <= 72; j++) { var a = j / 72 * TAU, w = 1 + 0.028 * Math.sin(a * 9 + t * 3) + 0.03 * rx * Math.sin(a * 5 - t * 9); j ? x.lineTo(Math.cos(a) * L * w, Math.sin(a) * th * w) : x.moveTo(L * w, 0); } x.closePath(); x.stroke(); x.shadowBlur = 0;
      (rp || []).forEach(function (q) { var u = cl(q, 0, 1); if (u <= 0 || u >= 1) return; x.strokeStyle = rgba([170, 230, 255], 0.8 * (1 - u)); x.lineWidth = Math.max(1, th * 0.06); x.beginPath(); x.ellipse(0, 0, L * (0.25 + 0.8 * u), th * (0.25 + 0.8 * u), 0, 0, TAU); x.stroke(); });
      return;
    }
    if (id === 'sr_horizon') {
      x.save(); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.clip(); var g2 = x.createRadialGradient(0, 0, 0, 0, 0, L); g2.addColorStop(0, 'rgb(2,2,10)'); g2.addColorStop(0.75, 'rgb(6,4,20)'); g2.addColorStop(1, 'rgb(22,12,52)'); x.fillStyle = g2; x.fillRect(-L, -th, 2 * L, 2 * th);
      for (var q2 = 0; q2 < 34; q2++) { var r2 = rngf(q2 * 13 + 5); var tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + r2()) + q2)); x.fillStyle = 'rgba(235,235,255,' + (0.8 * tw) + ')'; x.beginPath(); x.arc((r2() * 2 - 1) * L * 0.9, (r2() * 2 - 1) * th * 0.85, 0.6 + r2() * 1.1, 0, TAU); x.fill(); }
      x.restore();
      x.strokeStyle = rgba([180, 150, 255], 0.55 * al); x.shadowColor = 'rgba(160,130,255,.8)'; x.shadowBlur = 10 * al; x.lineWidth = Math.max(1.4, th * 0.07); x.setLineDash([L * 0.5, L * 0.18, L * 0.22, L * 0.2]); x.lineDashOffset = -t * L * 0.15; x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.stroke(); x.setLineDash([]); x.shadowBlur = 0;
      var N = 8, spread = 1 + 0.7 * rx; for (var f = 0; f < N; f++) { var k = asm(null, f, N), an = t * (0.35 + 1.4 * rx) + f * TAU / N, rr = 1.2 * spread, px2 = Math.cos(an) * L * rr, py2 = Math.sin(an) * th * rr * 1.1, s = th * (0.28 + 0.12 * (f % 3)); x.save(); x.translate(px2, py2); x.rotate(an * 2 + f); x.beginPath(); x.moveTo(-s, -s * 0.4); x.lineTo(s * 0.8, -s * 0.7); x.lineTo(s * 0.5, s * 0.6); x.lineTo(-s * 0.7, s * 0.4); x.closePath(); var gg = x.createLinearGradient(-s, -s, s, s); gg.addColorStop(0, 'rgb(40,30,70)'); gg.addColorStop(1, 'rgb(6,4,14)'); x.fillStyle = gg; x.fill(); x.strokeStyle = rgba([190, 160, 255], 0.55 + 0.3 * rx); x.lineWidth = 0.9; x.stroke(); x.restore(); }
      return;
    }
    x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.strokeStyle = rgba(c || [215, 225, 255], 0.9); x.lineWidth = 2; x.stroke();
  }

  // ---------- one entry point for any item ----------
  function paint(x, item, cx, cy, size, t, o) {
    o = o || {}; var id = item.id, c = item.c;
    if (item.s === 'ast') return drawAst(x, id, cx, cy, size, t, Object.assign({ c: c }, o));
    if (item.s === 'mlt') return drawMlt(x, id, cx, cy, size, t, Object.assign({ c: c }, o));
    if (item.s === 'liv') return drawRk(x, id, cx, cy, size, t, Object.assign({ c: c }, o));
    if (item.s === 'gate') { x.save(); x.translate(cx, cy); x.rotate(o.rot || -0.3); portal(x, id, size, size * 0.62, t, 1, 1, 0, c, o.react, o.rp); x.restore(); return; }
  }
  var XT = {};   // R426: items added by later scripts bring their own painters
  W.hubR349 = { x: XT, rockCore: rockCore, lump: lump, rngf: rngf, hs: hs, feat: feat, walk: walk, strokeS: strokeS, cl: cl, moonBase: moonBase, ringArc: ringArc, L: null, items: DEF, by: BYID, paint: paint, ast: drawAst, mlt: drawMlt, rk: drawRk, hull: hull, flame: flame, trail: trail, portal: portal, sph: sph, glow: glowDot, rgba: rgba, mix: mix, ease: ease, from: FROM, has: function (i) { return !!i && (i.s === 'ast' || i.s === 'liv' || i.s === 'mlt' || i.s === 'gate'); }, isNew: function (id) { return !!BYID[id]; } };
})();
