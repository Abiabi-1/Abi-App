// ===== Round 352: Crescent cannon (portal gun look) + gun skins. Body is drawn in the gun's local coordinates (pivot 0,0, muzzle ring at x = 46) so aiming, the dotted line and the bolt keep working. The glow shows the NEXT portal colour. Skins are a shop slot (gun): Common to Mythic. =====
(function () {
  var W = window, D = document; if (W.hubR352g) return; var TAU = Math.PI * 2;
  var SK = {
    gn_slate: { n: 'Slate cannon', r: 'c', p: 280, tr: [150, 160, 182], ac: [190, 200, 220], lore: 'The plain crescent in matte graphite with a thin silver edge.', k: 'plain' },
    gn_copper: { n: 'Copper cannon', r: 'r', p: 820, tr: [200, 120, 70], ac: [236, 160, 100], lore: 'Dark crescent with copper trim, three cooling vents and a warm barrel ring.', k: 'vents' },
    gn_frost: { n: 'Frost cannon', r: 'e', p: 2100, tr: [150, 200, 245], ac: [200, 232, 255], lore: 'Crescent set with cut frost crystals; the muzzle ring sheds cold mist.', k: 'crystal' },
    gn_solar: { n: 'Solar cannon', r: 'l', crate: 1, tr: [255, 190, 80], ac: [255, 220, 130], lore: 'Gold petal fins open around the core and ember sparks drift off the horns.', k: 'petal' },
    gn_void: { n: 'Void cannon', r: 'm', crate: 1, tr: [160, 110, 255], ac: [200, 170, 255], lore: 'A hollow crescent with broken dark fragments orbiting the core and a split muzzle ring.', k: 'void' }
  };
  var DEFS = Object.keys(SK).map(function (id) { var s = SK[id], o = { id: id, s: 'gun', n: s.n, r: s.r, c: s.ac, lore: s.lore, from: '2026-12-22', nofx: 1 }; if (s.crate) o.crate = 1; else o.p = s.p; return o; });
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function skinId() { try { var h = W.hubR312; return h && h.eqId ? h.eqId('gun') : ''; } catch (e) { return ''; } }
  // x = context in gun space; col = next-portal colour [r,g,b]; flash 0..1; kick handled by caller; t seconds
  function body(x, now, col, flash, sid) {
    var sk = SK[sid] || null, t = now / 1000, trim = sk ? sk.tr : [120, 128, 150], ac = sk ? sk.ac : [190, 198, 220], kind = sk ? sk.k : 'base', s = 1;
    x.save(); x.shadowBlur = 0;
    // outer horns (back glow)
    x.fillStyle = '#0b0d14'; x.strokeStyle = rgba(trim, 0.6); x.lineWidth = 1.6; x.lineJoin = 'round';
    x.beginPath(); x.arc(-8, 0, 25, Math.PI * 0.5 - 0.0, Math.PI * 1.5 + 0.0, false); x.arc(2, 0, 17, Math.PI * 1.5 - 0.4, Math.PI * 0.5 + 0.4, true); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(190,198,224,.22)'; x.lineWidth = 1; x.beginPath(); x.arc(-8, 0, 21.5, Math.PI * 0.62, Math.PI * 1.38); x.stroke();
    // recessed core in the inner curve
    var g = x.createRadialGradient(-2, 0, 0, -2, 0, 12); g.addColorStop(0, rgba([255, 255, 255], 0.95)); g.addColorStop(0.3, rgba(col, 0.95)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = '#020306'; x.beginPath(); x.arc(-2, 0, 8.6, 0, TAU); x.fill(); x.strokeStyle = rgba(trim, 0.7); x.lineWidth = 1.2; x.stroke();
    x.shadowColor = rgba(col, 0.95); x.shadowBlur = 16; x.fillStyle = g; x.beginPath(); x.arc(-2, 0, 7 + 0.7 * Math.sin(t * 4), 0, TAU); x.fill(); x.shadowBlur = 0;
    // short barrel from the core to the muzzle ring
    x.fillStyle = '#0a0b11'; x.strokeStyle = rgba(trim, 0.6); x.lineWidth = 1.2; x.beginPath(); x.moveTo(5, -4.6); x.lineTo(36, -3.4); x.lineTo(36, 3.4); x.lineTo(5, 4.6); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = rgba(col, 0.7); x.lineWidth = 1.4; x.shadowColor = rgba(col, 0.9); x.shadowBlur = 8; x.beginPath(); x.moveTo(8, 0); x.lineTo(34, 0); x.stroke(); x.shadowBlur = 0;
    // muzzle ring (the bolt and dotted line start here)
    x.strokeStyle = rgba(col, 0.95); x.lineWidth = 2.4; x.shadowColor = rgba(col, 0.95); x.shadowBlur = 12; x.beginPath(); x.arc(46, 0, 7.5 + 0.5 * Math.sin(t * 5), 0, TAU); x.stroke(); x.shadowBlur = 0;
    x.strokeStyle = rgba(trim, 0.8); x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(36, -3); x.quadraticCurveTo(42, -9, 46, -9); x.moveTo(36, 3); x.quadraticCurveTo(42, 9, 46, 9); x.stroke();
    // skin details
    if (kind === 'vents') { x.strokeStyle = rgba(ac, 0.85); x.lineWidth = 1.6; for (var i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(-26 - Math.abs(i) * 1.5, i * 6); x.lineTo(-20 - Math.abs(i), i * 6); x.stroke(); } x.strokeStyle = rgba(ac, 0.7); x.lineWidth = 2; x.beginPath(); x.arc(46, 0, 11, -0.5, 0.5); x.stroke(); }
    if (kind === 'crystal') { for (var c = 0; c < 5; c++) { var a = Math.PI * (0.62 + 0.19 * c), px = -8 + Math.cos(a) * 25, py = Math.sin(a) * 25, L = 7 + (c % 2) * 3; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = rgba(ac, 0.85); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(0, -2.2); x.lineTo(L, 0); x.lineTo(0, 2.2); x.closePath(); x.fill(); x.stroke(); x.restore(); } x.globalCompositeOperation = 'lighter'; for (var m = 0; m < 4; m++) { var ph = (t * 0.7 + m * 0.25) % 1; x.fillStyle = rgba([210, 235, 255], 0.5 * (1 - ph)); x.beginPath(); x.arc(46 + ph * 14, (m % 2 ? 1 : -1) * ph * 8, 2.4 * (1 - ph) + 0.6, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    if (kind === 'petal') { var open = 0.5 + 0.5 * Math.sin(t * 1.1); for (var p = 0; p < 6; p++) { var an = -Math.PI * 0.62 + p * 0.5 * (Math.PI / 3) - 0.15; x.save(); x.translate(-2, 0); x.rotate((p - 2.5) * (0.42 + 0.12 * open)); x.fillStyle = rgba(ac, 0.9); x.strokeStyle = 'rgba(255,240,200,.8)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(10, 0); x.quadraticCurveTo(20, -5, 30 + 4 * open, 0); x.quadraticCurveTo(20, 5, 10, 0); x.fill(); x.stroke(); x.restore(); } x.globalCompositeOperation = 'lighter'; for (var e = 0; e < 7; e++) { var q = (t * 0.5 + e * 0.15) % 1, sx = -20 + Math.cos(e * 1.9) * 12, sy = (e % 2 ? 1 : -1) * 20; x.fillStyle = rgba([255, 170, 70], 0.8 * (1 - q)); x.beginPath(); x.arc(sx - q * 8, sy + (e % 2 ? 1 : -1) * q * 10, 1.8 * (1 - q) + 0.4, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    if (kind === 'void') { for (var f = 0; f < 5; f++) { var aa = t * (0.6 + f * 0.12) + f * 1.3, fr = 17 + (f % 3) * 4, fx = -2 + Math.cos(aa) * fr, fy = Math.sin(aa) * fr * 0.75; x.save(); x.translate(fx, fy); x.rotate(aa * 2); x.fillStyle = '#0b0714'; x.strokeStyle = rgba(ac, 0.9); x.lineWidth = 1; x.beginPath(); x.moveTo(0, -3.4); x.lineTo(3, 2.6); x.lineTo(-3, 2.6); x.closePath(); x.fill(); x.stroke(); x.restore(); } x.strokeStyle = rgba(ac, 0.8); x.lineWidth = 1.6; x.setLineDash([5, 4]); x.lineDashOffset = -t * 10; x.beginPath(); x.arc(46, 0, 11.5, 0, TAU); x.stroke(); x.setLineDash([]); }
    if (flash) { var f2 = flash; var fg = x.createRadialGradient(46, 0, 0, 46, 0, 32 * f2); fg.addColorStop(0, 'rgba(255,255,255,' + f2 + ')'); fg.addColorStop(0.4, rgba(col, 0.7 * f2)); fg.addColorStop(1, rgba(col, 0)); x.fillStyle = fg; x.beginPath(); x.arc(46, 0, 32 * f2, 0, TAU); x.fill(); }
    x.restore();
  }
  // card / showroom painter for the shop slot (gun in its own canvas, aimed right)
  function paint(x, item, cx, cy, size, t, o) { x.save(); var k = size / 26 * 0.9; x.translate(cx - 12 * k, cy); x.scale(k, k); body(x, t * 1000, (o && o.col) || [255, 140, 40], o && o.react ? Math.min(1, o.react) : 0, item.id); x.restore(); }
  W.hubR352g = { body: body, skins: SK, items: DEFS, skin: skinId, paint: paint };
  function boot() {
    var A = W.hubR349, h = W.hubR312; if (!A || !A.L || !h || !h.addItems) return setTimeout(boot, 300);
    DEFS.forEach(function (d) { A.by[d.id] = d; }); h.addItems(DEFS);
    var P0 = A.paint, N0 = A.isNew, H0 = A.has;
    A.paint = function (x, item, cx, cy, size, t, o) { if (item && item.s === 'gun') return paint(x, item, cx, cy, size, t, o || {}); return P0.apply(this, arguments); };
    A.isNew = function (id) { return !!SK[id] || N0(id); }; A.has = function (i) { return !!i && (i.s === 'gun' || H0(i)); };
  }
  boot();
})();
