// ===== Round 351: Legendary / Mythic looks, part 1. Stage system + three asteroids: Solar Reliquary (Legendary, 3 stages), Abyssal Crown (Legendary, 3 stages), The World Within (Mythic, 5 stages). Cosmetic only. The stage UNLOCK economy is undecided (brief item 18): stage 1 belongs to owning the item, stages 2+ stay locked and can only be previewed (nothing is charged, nothing is spent). The selected unlocked stage is kept per item in hub_r312_shop.st (already synced). Painted through the same hubR349 painter entry the Common / Rare / Epic looks use, so the showroom, the equipped asteroid and the 10 s preview all show the same art. =====
(function () {
  var W = window, D = document, A = W.hubR349; if (!A || W.hubR351l) return;
  var TAU = Math.PI * 2, view = {}, cutOn = false, NS = { sr_solar: 3, sr_abyss: 3, sr_world: 5 };
  var DEF = [
    { id: 'sr_solar', s: 'ast', n: 'Solar Reliquary', r: 'l', crate: 1, c: [255, 190, 80], lore: 'A dark core with a small sun behind moving shutters, inside broken golden rings.' },
    { id: 'sr_abyss', s: 'ast', n: 'Abyssal Crown', r: 'l', crate: 1, c: [70, 140, 255], lore: 'A deep-blue stone core with floating dark spires and light moving between them.' },
    { id: 'sr_world', s: 'ast', n: 'The World Within', r: 'm', crate: 1, c: [110, 200, 255], lore: 'A fractured celestial shell around a small moving world and its own moon.' }
  ];
  var STAGES = {
    sr_solar: ['Dormant sun: warm core through cracks, two broken rings turn slowly.', 'Awakening: markings light up in sequence, fragments orbit, the core warms with speed.', 'Solar release: on impact the shutters open, a wave leaves the contact point, the rings separate and return.'],
    sr_abyss: ['Crowned stone: dark spires float close with thin blue light between them.', 'Rising tide: spires rise and lower on their own while light circulates under the surface.', 'Crownfall: on impact the spires are drawn in, pushed out with a blue wave, then restored.'],
    sr_world: ['Sealed world: dark shell with glowing seams.', 'Fractured shell: sections hover around the core and a small moon starts to orbit.', 'Living world: cloud light moves over the core, shell pieces turn on their own, fine particles circulate.', 'World in motion: in flight the shell opens wider and the moon takes a longer orbit.', 'World awakening: on impact the shell contracts, opens in a burst to show the world, then a wave leaves the contact point and it reassembles.']
  };
  function rg(x, X, Y, r0, r1, c0, c1) { var g = x.createRadialGradient(X, Y, r0, X, Y, r1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }
  function arc(x, X, Y, r, a0, a1, col, w) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(X, Y, r, a0, a1); x.stroke(); }
  function sph(x, X, Y, R, c0, c1) { x.fillStyle = rg(x, X - R * 0.3, Y - R * 0.3, R * 0.1, R, c0, c1); x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); }
  function glow(x, X, Y, r, c, a) { x.fillStyle = rg(x, X, Y, 0, r, rgba(c, a), rgba(c, 0)); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
  function sn(i) { var v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spd(o) { return Math.min(1, Math.hypot(o.lx || 0, o.ly || 0) / ((o.R || 10) * 0.4)); }

  function solar(x, X, Y, R, t, o, st) {
    var rx = o.react || 0, sp = spd(o), lean = o.lean, open = st >= 3 ? Math.min(1, rx * 1.4) : 0, warm = 0.55 + 0.25 * Math.sin(t * 1.3) + (st >= 2 ? 0.35 * sp : 0) + rx * 0.6, rot = (o.rot || 0) + t * 0.3;
    sph(x, X, Y, R * 0.8, 'rgb(34,28,30)', 'rgb(8,6,8)');
    glow(x, X, Y, R * 0.95, [255, 170, 60], 0.3 * warm);
    x.save(); x.beginPath(); x.arc(X, Y, R * 0.78, 0, TAU); x.clip();   // the sun
    sph(x, X, Y, R * 0.34, 'rgb(255,' + Math.round(220 - 40 * (1 - warm)) + ',140)', 'rgb(255,120,30)');
    if (st >= 3) { var sc = R * 0.34, ri = sc * (0.1 + 0.95 * open); for (var i = 0; i < 6; i++) { var a = rot * 0.5 + i * TAU / 6, w = TAU / 6 * (1 - 0.8 * open); x.fillStyle = 'rgb(18,14,16)'; x.beginPath(); x.arc(X, Y, R * 0.8, a, a + w); x.arc(X, Y, ri, a + w, a, true); x.closePath(); x.fill();   // curved leaf: outer edge on the shell, inner edge on the sun disc
        x.strokeStyle = rgba([255, 214, 140], 0.3 + 0.55 * open); x.lineWidth = Math.max(0.6, R * 0.025); x.beginPath(); x.arc(X, Y, ri * 1.02, a + w, a, true); x.stroke(); if (open > 0.1) { x.strokeStyle = rgba([255, 230, 170], 0.5 * open); x.beginPath(); x.moveTo(X + Math.cos(a + w) * ri, Y + Math.sin(a + w) * ri); x.lineTo(X + Math.cos(a + w) * R * 0.8, Y + Math.sin(a + w) * R * 0.8); x.stroke(); } } }   // lit inner edges; the sun is shown evenly as the leaves open
    else { x.strokeStyle = rgba([255, 120, 40], 0.5 * warm); x.lineWidth = Math.max(0.7, R * 0.03); for (var k = 0; k < 6; k++) { var b = rot + k * 1.05; x.beginPath(); x.moveTo(X + Math.cos(b) * R * 0.2, Y + Math.sin(b) * R * 0.2); x.lineTo(X + Math.cos(b + 0.2) * R * 0.78, Y + Math.sin(b + 0.15) * R * 0.78); x.stroke(); } }
    x.restore();
    var sep = 1 + 0.14 * (st >= 3 ? rx : 0), gold = [235, 180, 70], tilt = 0.7;
    for (var r = 0; r < 2; r++) {   // two broken golden rings (gaps)
      var rr = R * (0.95 + 0.22 * r) * sep, a0 = rot * (r ? -0.8 : 1) + r * 1.7; x.save(); x.translate(X, Y); x.rotate(r ? 0.5 : -0.3); x.scale(1, r ? 0.9 : tilt + 0.2); 
      arc(x, 0, 0, rr, a0, a0 + 2.3, rgba(gold, 0.9), Math.max(1, R * 0.07)); arc(x, 0, 0, rr, a0 + 2.9, a0 + 5.3, rgba(gold, 0.75), Math.max(1, R * 0.07));
      if (st >= 2) { var n = lean ? 3 : 7; for (var m = 0; m < n; m++) { var pa = a0 + m * 0.62, lit = ((t * 1.4 - m * 0.25) % 2 + 2) % 2 < 0.5; x.fillStyle = lit ? 'rgb(255,235,170)' : rgba(gold, 0.4); x.beginPath(); x.arc(Math.cos(pa) * rr, Math.sin(pa) * rr, Math.max(0.8, R * (lit ? 0.07 : 0.045)), 0, TAU); x.fill(); } }
      x.restore();
    }
    if (st >= 2 && !lean) for (var f = 0; f < 5; f++) { var fa = t * (0.6 + f * 0.11) + f * 1.3, fr = R * (1.3 + 0.12 * f % 0.3); x.fillStyle = rgba([255, 205, 120], 0.8); x.fillRect(X + Math.cos(fa) * fr - R * 0.04, Y + Math.sin(fa) * fr * 0.8 - R * 0.04, R * 0.08, R * 0.08); }
    if (st >= 3 && rx > 0.05) { var u = 1 - rx, wr = R * (0.8 + 1.6 * u); x.strokeStyle = rgba([255, 210, 130], 0.6 * rx); x.lineWidth = Math.max(1, R * 0.06 * rx); x.beginPath(); x.arc(o.cx != null ? o.cx : X, o.cy != null ? o.cy : Y, wr, 0, TAU); x.stroke(); }
  }

  function abyss(x, X, Y, R, t, o, st) {
    var rx = o.react || 0, lean = o.lean, rot = (o.rot || 0) + t * 0.2, N = 8, age = o.age == null ? 9 : o.age, ca = o.ca, pull = st >= 3 ? Math.sin(Math.min(1, rx * 1.2) * Math.PI) : 0, push = st >= 3 ? rx : 0;
    sph(x, X, Y, R * 0.62, 'rgb(22,36,70)', 'rgb(4,8,20)'); glow(x, X, Y, R * 0.9, [60, 120, 255], 0.22 + 0.2 * rx);
    if (st >= 2) { x.save(); x.beginPath(); x.arc(X, Y, R * 0.6, 0, TAU); x.clip(); for (var q = 0; q < 3; q++) { var qa = t * (0.8 + q * 0.3) + q * 2.1; glow(x, X + Math.cos(qa) * R * 0.3, Y + Math.sin(qa) * R * 0.3, R * 0.45, [90, 170, 255], 0.35); } x.restore(); }
    var tips = [];
    for (var i = 0; i < N; i++) {
      var h = 0.45 + 0.4 * sn(i + 3), ph = st >= 2 ? Math.sin(t * (0.9 + 0.2 * sn(i)) + i * 1.7) * 0.18 : 0, a = rot + i * TAU / N, base = R * (0.62 + 0.18 * pull * -1 + 0.2 * push + 0.04), len = R * (h + ph) * (1 - 0.25 * pull + 0.2 * push);
      var bx = X + Math.cos(a) * base, by = Y + Math.sin(a) * base, tx = X + Math.cos(a) * (base + len), ty = Y + Math.sin(a) * (base + len), nx = -Math.sin(a), ny = Math.cos(a), w = R * (0.1 + 0.05 * sn(i + 9));
      x.fillStyle = 'rgb(10,14,28)'; x.strokeStyle = rgba([110, 170, 255], 0.6 + 0.3 * rx); x.lineWidth = Math.max(0.6, R * 0.025); x.beginPath(); x.moveTo(bx + nx * w, by + ny * w); x.lineTo(tx, ty); x.lineTo(bx - nx * w, by - ny * w); x.closePath(); x.fill(); x.stroke();
      var seq = rx; if (st >= 3 && ca != null && age < 1.6) { var dA = Math.abs(Math.atan2(Math.sin(a - ca), Math.cos(a - ca))) / Math.PI; var q = (age - dA * 0.5) / 0.45; seq = q < 0 ? 0 : Math.max(0, 1 - Math.abs(q - 0.5) * 1.6); }   // the response starts at the spire nearest the contact and runs around to the far side
      if (seq > 0.05 && st >= 3) { x.strokeStyle = rgba([120, 190, 255], 0.9 * seq); x.beginPath(); x.moveTo(bx, by); x.lineTo(tx, ty); x.stroke(); }   // channels fill with light on impact
      tips.push([tx, ty]);
    }
    x.strokeStyle = rgba([90, 160, 255], 0.45); x.lineWidth = Math.max(0.5, R * 0.015); x.beginPath(); for (var j = 0; j <= N; j++) { var p = tips[j % N]; if (j) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); } x.stroke();
    if (st >= 3 && push > 0.05) { x.strokeStyle = rgba([110, 180, 255], 0.55 * push); x.lineWidth = Math.max(1, R * 0.07 * push); x.beginPath(); x.arc(X, Y, R * (0.9 + 1.4 * (1 - push)), 0, TAU); x.stroke(); }
    if (!lean && st >= 2) for (var s = 0; s < 4; s++) { var sa = -t * 0.9 + s * 1.6; x.fillStyle = rgba([70, 100, 170], 0.8); x.fillRect(X + Math.cos(sa) * R * 1.5, Y + Math.sin(sa) * R * 1.3, R * 0.06, R * 0.06); }
  }

  function world(x, X, Y, R, t, o, st) {
    var rx = o.react || 0, sp = spd(o), lean = o.lean, rot = (o.rot || 0) + t * 0.25;
    var open = [0, 0.18, 0.26, 0.26 + 0.4 * sp, 0.26 + 0.4 * sp][st - 1] || 0; if (o.cut) open = Math.max(open, 0.95);   // showroom cutaway: shell fully open
    if (st >= 5) open = Math.max(open, rx > 0.3 ? 0.9 * Math.min(1, (rx - 0.3) / 0.4) : 0); var contract = st >= 5 && rx > 0.6 ? -0.2 * (rx - 0.6) / 0.4 : 0;   // impact: contract, then burst open
    var wr = R * 0.62;
    sph(x, X, Y, wr, 'rgb(40,90,150)', 'rgb(6,18,40)');   // the world
    if (st >= 3 && !lean) { x.save(); x.beginPath(); x.arc(X, Y, wr, 0, TAU); x.clip(); for (var c = 0; c < 4; c++) { var ca = t * (0.3 + 0.1 * c) + c * 1.7; glow(x, X + Math.cos(ca) * wr * 0.6, Y + Math.sin(ca * 0.8) * wr * 0.5, wr * 0.55, [200, 235, 255], 0.28); } var dn = (t * 0.2) % 1; x.fillStyle = 'rgba(0,0,0,' + (0.35 * (0.5 + 0.5 * Math.sin(dn * TAU))).toFixed(3) + ')'; x.fillRect(X - wr, Y - wr, wr * 2, wr * 2); x.restore(); }
    glow(x, X, Y, R * 1.0, [110, 190, 255], 0.14 + 0.25 * open + 0.3 * rx);
    var pieces = st === 1 ? 6 : 5;   // shell
    for (var i = 0; i < pieces; i++) {
      var a0 = rot * (st >= 3 ? (0.6 + 0.25 * i % 0.5) : 0.4) + i * TAU / pieces, span = TAU / pieces * (st === 1 ? 1.02 : 0.82), rr = R * (0.85 + open * (0.45 + 0.1 * sn(i)) + contract);
      x.strokeStyle = 'rgb(20,28,44)'; x.lineWidth = Math.max(2, R * (0.22 - 0.05 * open)); x.beginPath(); x.arc(X, Y, rr, a0, a0 + span); x.stroke();
      x.strokeStyle = rgba([120, 200, 255], (st === 1 ? 0.8 : 0.5) + 0.3 * rx); x.lineWidth = Math.max(0.7, R * 0.03); x.beginPath(); x.arc(X, Y, rr + R * 0.1, a0, a0 + span); x.stroke();
    }
    if (st >= 2) { var ox = 1.15 + (st >= 4 ? 0.45 * sp + 0.2 : 0), ma = t * 0.9; for (var k = (st >= 4 && !lean ? 5 : 0); k >= 0; k -= 1) { if (k && lean) break; var a = ma - k * 0.12; x.fillStyle = k ? rgba([200, 225, 255], 0.5 * (1 - k / 6)) : 'rgb(230,240,255)'; x.beginPath(); x.arc(X + Math.cos(a) * R * ox, Y + Math.sin(a) * R * ox * 0.6, Math.max(0.9, R * (0.12 - 0.012 * k)), 0, TAU); x.fill(); } }
    if (st >= 3 && !lean) for (var p = 0; p < 8; p++) { var pa = t * (0.5 + 0.1 * p) + p; x.fillStyle = rgba([170, 220, 255], 0.7); x.fillRect(X + Math.cos(pa) * R * (1.05 + 0.1 * (p % 3)), Y + Math.sin(pa) * R * (1.05 + 0.1 * (p % 3)), R * 0.05, R * 0.05); }
    if (st >= 5 && rx > 0.05) { x.strokeStyle = rgba([200, 235, 255], 0.6 * rx); x.lineWidth = Math.max(1, R * 0.06 * rx); x.beginPath(); x.arc(X, Y, R * (0.8 + 1.7 * (1 - rx)), 0, TAU); x.stroke(); }
  }
  var TRL = { sr_solar: { ember: 1 }, sr_abyss: { dark: 1 }, sr_world: {} };
  var PAINT = { sr_solar: solar, sr_abyss: abyss, sr_world: world };

  // ---- state: unlocked stage per item (1 = owning the item; 2+ wait for the unlock decision), selected stage per item ----
  // A live frame can draw the same moonlet many times. Reuse only an immutable
  // read snapshot; writers still get a fresh object and sync invalidates by value.
  var snapshot, raw;
  function readStages(){
    try {
      var value=localStorage.getItem('hub_r312_shop');
      if(!snapshot || value!==raw){snapshot=JSON.parse(value||'{}')||{};raw=value;}
      return snapshot;
    }catch(e){return W.hubR312.shop();}
  }
  function unlocked(id) { var s = readStages(), u = (s.us && s.us[id]) || 1; var item = W.hubR312.byId[id];
    // Reconcile previous capped registrations and synced saves without changing the worn stage.
    if (item && W.hubR352p) u = Math.max(u, W.hubR352p.stageFor(item, (s.ep && s.ep[id]) || 0));
    return Math.max(1, Math.min(NS[id] || 1, u)); }   // hub_r312_shop.us = unlocked stage; nothing writes it yet except the test helper
  function cur(id) { var s = readStages(), c = (s.st && s.st[id]) || 1, u = unlocked(id); return Math.max(1, Math.min(u, c)); }
  function setStage(id, n) { if (!W.hubR312.shop().own[id]) return false; n = Math.round(n); if (!Number.isFinite(n) || !NS[id] || n < 1 || n > unlocked(id)) return false; var s = W.hubR312.shop(); s.st = s.st || {}; s.st[id] = n; W.hubR312.shopSave(s); return true; }   // changes only the chosen stage, never points or equipment
  function vw(id) { return view[id] || cur(id); }
  function gallery(i) {
    var n = NS[i.id]; if (!n) return ''; var own = !!W.hubR312.shop().own[i.id], u = own ? unlocked(i.id) : 0, c = cur(i.id), v = vw(i.id), eq = W.hubR312.eqAll(i.s).includes(i.id), h = '<div class="r351-stg" role="group" aria-label="Stages">';
    for (var k = 1; k <= n; k++) h += '<button type="button" class="r312-b r351-sc' + (k === v ? ' on' : '') + (k > u ? ' lock' : '') + '" data-a="r351_stage" data-i="' + i.id + '" data-n="' + k + '"><b>' + ['','I','II','III','IV','V'][k] + '</b><small>' + (k > u ? 'Preview' : k === c && eq ? 'Equipped' : k === c ? 'Selected' : 'Unlocked') + '</small></button>';
    h += '</div><p class="r351-sd">' + (!own ? 'Preview only. ' : v > u ? 'Preview only: stage ' + v + ' cannot be unlocked yet (how it is earned is not decided). ' : '') + 'Stage ' + v + ': ' + STAGES[i.id][v - 1] + '</p>';
    if (i.id === 'sr_world') h += '<button type="button" class="r312-b' + (cutOn ? ' on' : '') + '" data-a="r351_cut">' + (cutOn ? 'Close shell' : 'Open shell') + '</button>';
    if (v > 1 && v > u) h += '<button type="button" class="r312-b threshold430" disabled aria-disabled="true">Unlock stage ' + v + ': awaiting requirements</button>';
    if (v <= u && v !== c) h += '<button type="button" class="r312-b" data-a="r351_use" data-i="' + i.id + '" data-n="' + v + '">Use stage ' + v + '</button>'; return h;
  }
  // ---- hook the shared painter ----
  var P0 = A.paint, HAS0 = A.has, NEW0 = A.isNew;
  DEF.forEach(function (d) { A.by[d.id] = d; });
  A.paint = function (x, item, cx, cy, size, t, o) {
    if (item && PAINT[item.id]) { o = o || {}; var st = o.stage || cur(item.id); x.save(); try { PAINT[item.id](x, cx, cy, size, t, Object.assign({ R: size, lean: !!W.__r348lean, cx: cx, cy: cy }, o), st); } finally { x.restore(); } return; }
    return P0.apply(this, arguments);
  };
  A.isNew = function (id) { return !!PAINT[id] || NEW0(id); };
  A.has = function (i) { return !!i && (!!PAINT[i.id] || HAS0(i)); };
  A.L = { paint: PAINT, view: vw, cur: cur, trail: TRL, cut: function () { return cutOn; } };
  W.hubR351l = { items: DEF, stages: STAGES, count: NS, unlocked: unlocked, cur: cur, setStage: setStage, view: vw, clearView: function(id) { delete view[id]; if(id==='sr_world')cutOn=false; }, setView: function (id, n) { if (NS[id] && n >= 1 && n <= NS[id]) view[id] = n; }, gallery: gallery, paint: PAINT,
    cut: function (on) { cutOn = on == null ? !cutOn : !!on; return cutOn; }, cutOn: function () { return cutOn; }, trail: TRL,
    _unlockForTest: function (id, n) { var s = W.hubR312.shop(); s.us = s.us || {}; s.us[id] = n; W.hubR312.shopSave(s); } };
  (function reg() { if (W.hubR312 && W.hubR312.addItems) W.hubR312.addItems(DEF); else setTimeout(reg, 300); })();
})();
