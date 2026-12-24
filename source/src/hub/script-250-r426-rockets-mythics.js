// ===== Round 426: rocket types, mythic asteroids A1-A6, mythic moonlets L1-L6 (U4). Art + behaviour. =====
(function () {
  var W = window, D = document; if (W.hubR426 || !W.hubR349 || !W.hubR312u) return;
  var B = W.hubR349, U = W.hubR312u, api = W.hubR426 = { off: false, items: [] }, TAU = 6.2832;
  function rgb(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function add(id, s, n, r, p, c, lore, fx, crate) { var i = { id: id, s: s, n: n, r: r, c: c, lore: lore }; if (crate) i.crate = 1; else i.p = p; api.items.push(i); B.by[id] = i; B.x[id] = fx; }
  function dot(x, px, py, r, c, a) { B.glow(x, px, py, r, c, a); }

  // ---------- rockets: local box 46 x 84, nose at (23,0), engine at (23,72) ----------
  function shape(x, d, fill, line) { var p = new Path2D(d); x.fillStyle = fill; x.fill(p); if (line) { x.strokeStyle = line; x.lineWidth = 1; x.stroke(p); } }
  function ribbon(x, pts, H, c, w, n, off) { var m = Math.min(pts.length, n); for (var k = 1; k < m; k++) { var u = k / m, a = pts[k - 1], b = pts[k], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, o = off ? off(u) : 0; x.strokeStyle = rgb(c, (0.85 * (1 - u)).toFixed(2)); x.lineWidth = Math.max(0.6, H * w * (1 - u)); x.beginPath(); x.moveTo(a.x - dy / L * o, a.y + dx / L * o); x.lineTo(b.x - dy / L * o, b.y + dx / L * o); x.stroke(); } }
  function ring(x, o, c) { var a = o.age != null ? o.age : 99; if (a > 1) return; x.strokeStyle = rgb(c, (1 - a).toFixed(2)); x.lineWidth = 2 * (1 - a) + 0.5; x.beginPath(); x.ellipse(23, 80, 6 + a * 30, (6 + a * 30) * 0.35, 0, 0, TAU); x.stroke(); }
  function rocket(id, n, r, p, c, lore, o, crate) {
    add(id, 'liv', n, r, p, c, lore, {
      hull: function (x, t, q) { o.hull(x, t, q, c); },
      flame: function (x, fl, t, q, flameP, glow) { flameP(x, 23, fl * o.len, o.wid, c, [255, 255, 255]); glow(x, 23, 75, 9, c, 0.45); ring(x, q, c); if (fl < 14) glow(x, 23, 74, 16, c, 0.35); },
      trail: function (x, pts, t, H, q, glow) { o.trail(x, pts, t, H, c, glow); }
    }, crate);
  }
  function body(x, d, c, dark) { var g = x.createLinearGradient(8, 0, 38, 0); g.addColorStop(0, rgb(c, 1)); g.addColorStop(1, rgb(dark || c.map(function (v) { return v * 0.35 | 0; }), 1)); shape(x, d, g, rgb(c, 0.9)); }
  function port(x, y, r, c) { x.fillStyle = '#05060a'; x.beginPath(); x.arc(23, y, r, 0, TAU); x.fill(); x.strokeStyle = rgb(c, 0.9); x.lineWidth = 1.2; x.stroke(); }
  rocket('rk_comet', 'Comet rocket', 'c', 260, [190, 215, 255], 'A long soft tail.', { len: 1.3, wid: 3, hull: function (x, t, q, c) { body(x, 'M23 2C34 14 34 40 30 70L16 70C12 40 12 14 23 2Z', c); port(x, 26, 5, c); }, trail: function (x, pts, t, H, c) { ribbon(x, pts, H, c, 0.26, 40); } });
  rocket('rk_arrow', 'Arrow rocket', 'c', 260, [255, 205, 120], 'Fast and straight.', { len: 0.7, wid: 2.4, hull: function (x, t, q, c) { body(x, 'M23 0L36 26L27 22L27 62L38 76L23 68L8 76L19 62L19 22L10 26Z', c); }, trail: function (x, pts, t, H, c) { ribbon(x, pts, H, c, 0.07, 22); } });
  rocket('rk_lantern', 'Lantern rocket', 'c', 280, [255, 170, 80], 'A warm glow, a slow arc.', { len: 0.6, wid: 4.5, hull: function (x, t, q, c) { body(x, 'M23 6C40 14 40 52 30 64L30 70L16 70L16 64C6 52 6 14 23 6Z', c); dot(x, 23, 36, 18, [255, 230, 160], 0.55 + 0.25 * Math.sin(t * 3)); x.strokeStyle = 'rgba(60,30,10,.8)'; x.lineWidth = 1; [15, 23, 31].forEach(function (p) { x.beginPath(); x.moveTo(23, 8); x.quadraticCurveTo(p * 2 - 23, 36, 23, 64); x.stroke(); }); }, trail: function (x, pts, t, H, c, glow) { for (var i = 3; i < pts.length; i += 4) glow(x, pts[i].x, pts[i].y, H * 0.12 * (1 - i / pts.length), c, 0.8 * (1 - i / pts.length)); } });
  rocket('rk_swallow', 'Swallow rocket', 'r', 800, [120, 225, 200], 'Twin curved tails.', { len: 0.9, wid: 3, hull: function (x, t, q, c) { body(x, 'M23 2C30 14 30 40 28 54Q40 64 44 82Q32 68 23 66Q14 68 2 82Q6 64 18 54C16 40 16 14 23 2Z', c); port(x, 24, 4, c); }, trail: function (x, pts, t, H, c) { [-1, 1].forEach(function (s) { ribbon(x, pts, H, c, 0.08, 32, function (u) { return s * H * 0.28 * Math.sin(u * 3.14); }); }); } });
  rocket('rk_ion', 'Ion rocket', 'r', 800, [90, 180, 255], 'Blue plasma.', { len: 1.1, wid: 3.6, hull: function (x, t, q, c) { body(x, 'M23 2L32 18L32 64L37 72L9 72L14 64L14 18Z', c); for (var i = 0; i < 3; i++) dot(x, 23, 26 + i * 14, 6, [170, 230, 255], 0.6 + 0.4 * Math.sin(t * 6 - i)); }, trail: function (x, pts, t, H, c, glow) { ribbon(x, pts, H, c, 0.14, 30); for (var i = 2; i < Math.min(pts.length, 30); i += 3) glow(x, pts[i].x + Math.sin(i * 9 + t * 20) * H * 0.1, pts[i].y + Math.cos(i * 7 + t * 17) * H * 0.1, H * 0.06, [200, 240, 255], 0.9 * (1 - i / 30)); } });
  rocket('rk_spire', 'Spire rocket', 'r', 850, [175, 160, 235], 'A gothic needle.', { len: 0.8, wid: 2, hull: function (x, t, q, c) { body(x, 'M23 -4L27 30L31 34L27 38L29 56L38 74L28 66L23 72L18 66L8 74L17 56L19 38L15 34L19 30Z', c); x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.moveTo(23, 4); x.lineTo(23, 64); x.stroke(); }, trail: function (x, pts, t, H, c) { ribbon(x, pts, H, c, 0.05, 36); for (var i = 5; i < pts.length; i += 6) { x.strokeStyle = rgb(c, (0.7 * (1 - i / pts.length)).toFixed(2)); x.lineWidth = 1; x.beginPath(); x.moveTo(pts[i].x - H * 0.1, pts[i].y); x.lineTo(pts[i].x + H * 0.1, pts[i].y); x.moveTo(pts[i].x, pts[i].y - H * 0.16); x.lineTo(pts[i].x, pts[i].y + H * 0.16); x.stroke(); } } });
  rocket('rk_prism', 'Prism rocket', 'e', 2300, [225, 225, 255], 'The trail splits into colours.', { len: 0.9, wid: 3.4, hull: function (x, t, q, c) { body(x, 'M23 0L38 44L23 72L8 44Z', c, [110, 120, 170]); x.strokeStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(23, 0); x.lineTo(23, 72); x.moveTo(8, 44); x.lineTo(38, 44); x.stroke(); }, trail: function (x, pts, t, H) { [[255, 90, 110], [255, 200, 90], [110, 255, 150], [90, 180, 255], [200, 120, 255]].forEach(function (c, i) { ribbon(x, pts, H, c, 0.05, 34, function (u) { return (i - 2) * H * 0.22 * u; }); }); } });
  rocket('rk_void', 'Void runner rocket', 'e', 2300, [140, 90, 220], 'It dims the stars behind it.', { len: 1, wid: 3, hull: function (x, t, q, c) { body(x, 'M23 0L34 30L44 70L28 56L23 72L18 56L2 70L12 30Z', [45, 30, 80], [6, 4, 14]); dot(x, 23, 30, 8, c, 0.8); }, trail: function (x, pts, t, H, c) { x.globalCompositeOperation = 'source-over'; ribbon(x, pts, H, [0, 0, 0], 0.55, 34); x.globalCompositeOperation = 'lighter'; [-1, 1].forEach(function (s) { ribbon(x, pts, H, c, 0.035, 34, function (u) { return s * H * 0.27 * (1 - u); }); }); } });
  rocket('rk_sail', 'Solar sail rocket', 'l', 0, [255, 215, 110], 'The sail unfurls after launch.', { len: 0.8, wid: 2.6, hull: function (x, t, q, c) { var open = Math.min(1, (q.age != null ? q.age : 9) / 1.2), w = 6 + 26 * open; x.fillStyle = rgb(c, 0.3); x.strokeStyle = rgb(c, 0.9); x.lineWidth = 1; [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(23, 14); x.quadraticCurveTo(23 + s * w * 1.2, 26, 23 + s * w, 52); x.lineTo(23, 46); x.closePath(); x.fill(); x.stroke(); }); body(x, 'M23 2L27 14L27 66L32 74L14 74L19 66L19 14Z', c); }, trail: function (x, pts, t, H, c, glow) { ribbon(x, pts, H, c, 0.09, 30); for (var i = 8; i < pts.length; i += 10) { x.strokeStyle = rgb(c, (0.8 * (1 - i / pts.length)).toFixed(2)); x.lineWidth = 1.5; x.beginPath(); x.arc(pts[i].x, pts[i].y, H * 0.16, 0, TAU); x.stroke(); } } }, true);
  rocket('rk_aurora', 'Aurora rocket', 'l', 0, [110, 255, 190], 'A curtain of light along the flight.', { len: 1, wid: 3.4, hull: function (x, t, q, c) { body(x, 'M23 0C36 18 34 46 32 62L42 78L26 70L23 76L20 70L4 78L14 62C12 46 10 18 23 0Z', c, [60, 80, 190]); port(x, 24, 4.5, c); }, trail: function (x, pts, t, H) { for (var i = 1; i < Math.min(pts.length, 40); i++) { var u = i / 40, h = H * (0.45 + 0.25 * Math.sin(i * 0.7 + t * 3)), g = x.createLinearGradient(0, pts[i].y - h, 0, pts[i].y + h * 0.3); g.addColorStop(0, 'rgba(180,120,255,0)'); g.addColorStop(0.7, 'rgba(110,255,190,' + (0.35 * (1 - u)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(110,255,190,0)'); x.strokeStyle = g; x.lineWidth = H * 0.09; x.beginPath(); x.moveTo(pts[i].x, pts[i].y - h); x.lineTo(pts[i].x, pts[i].y + h * 0.3); x.stroke(); } } }, true);
  rocket('rk_eclipse', 'Eclipse rocket', 'm', 0, [255, 190, 90], 'It carries its own corona. Landing flares.', { len: 1.2, wid: 4, hull: function (x, t, q, c) { dot(x, 23, 32, 30, c, 0.5 + 0.15 * Math.sin(t * 2)); x.fillStyle = '#000'; x.beginPath(); x.arc(23, 30, 15, 0, TAU); x.fill(); x.strokeStyle = rgb(c, 1); x.lineWidth = 1.6; x.stroke(); body(x, 'M23 2L28 20L28 62L36 76L23 68L10 76L18 62L18 20Z', [30, 22, 16], [0, 0, 0]); if (q.fl !== undefined && q.fl < 0.15) for (var i = 0; i < 12; i++) { var a = i * TAU / 12 + t; x.strokeStyle = rgb(c, 0.8); x.beginPath(); x.moveTo(23 + Math.cos(a) * 20, 30 + Math.sin(a) * 20); x.lineTo(23 + Math.cos(a) * 40, 30 + Math.sin(a) * 40); x.stroke(); } }, trail: function (x, pts, t, H, c) { x.globalCompositeOperation = 'source-over'; ribbon(x, pts, H, [0, 0, 0], 0.3, 30); x.globalCompositeOperation = 'lighter'; [-1, 1].forEach(function (s) { ribbon(x, pts, H, c, 0.05, 36, function (u) { return s * H * 0.18; }); }); } }, true);

  // ---------- mythic asteroids: art (x, cx, cy, R, t, o) ----------
  function rock(x, cx, cy, R, rot, a, b) { var g = x.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R * 1.1); g.addColorStop(0, rgb(a, 1)); g.addColorStop(1, rgb(b, 1)); x.fillStyle = g; x.beginPath(); for (var i = 0; i <= 14; i++) { var an = rot + i * TAU / 14, r = R * (0.92 + 0.12 * Math.sin(i % 14 * 2.7)); i ? x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r) : x.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } x.fill(); }
  function ast(id, n, c, lore, art) { add(id, 'ast', n, 'm', 0, c, lore, { art: art }, true); }
  ast('my_core', 'Singularity core', [150, 90, 255], 'Hits pull the moonlets inward.', function (x, cx, cy, R, t) { for (var i = 0; i < 3; i++) { x.strokeStyle = 'rgba(170,120,255,' + (0.7 - i * 0.18) + ')'; x.lineWidth = R * 0.08; x.beginPath(); x.ellipse(cx, cy, R * (1.05 + i * 0.22), R * (0.4 + i * 0.1), t * (0.8 + i * 0.3), 0.3, 5.4); x.stroke(); } rock(x, cx, cy, R * 0.8, t * 0.6, [60, 30, 110], [0, 0, 0]); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, R * 0.34, 0, TAU); x.fill(); x.strokeStyle = '#d9c4ff'; x.lineWidth = 1.2; x.stroke(); });
  ast('my_geode', 'Living geode', [110, 240, 220], 'It grows crystals with each hit.', function (x, cx, cy, R, t, o) { rock(x, cx, cy, R * 0.88, t * 0.3, [90, 80, 110], [16, 12, 26]); var n = 4 + Math.min(8, o.hits != null ? o.hits : api.hits); for (var i = 0; i < n; i++) { var a = t * 0.3 + i * 2.4, d = R * (0.35 + 0.5 * ((i * 37 % 10) / 10)), px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d, s = R * 0.22; x.fillStyle = i % 2 ? 'rgba(110,240,220,.95)' : 'rgba(190,140,255,.95)'; x.beginPath(); x.moveTo(px + Math.cos(a) * s * 1.6, py + Math.sin(a) * s * 1.6); x.lineTo(px - Math.sin(a) * s * 0.5, py + Math.cos(a) * s * 0.5); x.lineTo(px + Math.sin(a) * s * 0.5, py - Math.cos(a) * s * 0.5); x.fill(); } dot(x, cx, cy, R * 1.2, [110, 240, 220], 0.2); });
  ast('my_heart', 'Comet heart', [255, 120, 60], 'It keeps a fire trail that lights what it passes.', function (x, cx, cy, R, t) { dot(x, cx, cy, R * 1.5, [255, 120, 50], 0.45 + 0.15 * Math.sin(t * 5)); rock(x, cx, cy, R * 0.85, t, [120, 40, 20], [20, 4, 2]); dot(x, cx, cy, R * (0.55 + 0.1 * Math.sin(t * 6)), [255, 220, 140], 0.95); });
  ast('my_twin', 'Twin star', [255, 210, 150], 'Two bodies orbit each other.', function (x, cx, cy, R, t) { var a = t * 2; [[1, [255, 190, 110]], [-1, [130, 190, 255]]].forEach(function (s) { var px = cx + Math.cos(a) * R * 0.55 * s[0], py = cy + Math.sin(a) * R * 0.3 * s[0]; dot(x, px, py, R * 0.95, s[1], 0.45); rock(x, px, py, R * 0.45, t * s[0], s[1], [30, 18, 30]); }); });
  ast('my_chrono', 'Chrono rock', [130, 220, 255], 'Echoes replay its path.', function (x, cx, cy, R, t) { rock(x, cx, cy, R * 0.85, t * 0.4, [80, 110, 140], [10, 16, 28]); x.strokeStyle = 'rgba(150,230,255,.9)'; x.lineWidth = R * 0.07; x.beginPath(); x.arc(cx, cy, R * 0.55, 0, TAU); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(t) * R * 0.45, cy + Math.sin(t) * R * 0.45); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(t * 0.1) * R * 0.3, cy + Math.sin(t * 0.1) * R * 0.3); x.stroke(); });
  ast('my_pearl', 'Gravity pearl', [235, 240, 255], 'It bends the path of other bodies.', function (x, cx, cy, R, t) { var g = x.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#b9c4ee'); g.addColorStop(1, '#2a2f55'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 0.85, 0, TAU); x.fill(); for (var i = 0; i < 2; i++) { var u = (t * 0.5 + i / 2) % 1; x.strokeStyle = 'rgba(200,215,255,' + (0.6 * (1 - u)).toFixed(2) + ')'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, R * (0.9 + u * 0.9), 0, TAU); x.stroke(); } });

  // ---------- mythic moonlets ----------
  function ml(id, n, c, lore, art) { add(id, 'mlt', n, 'm', 0, c, lore, { art: art }, true); }
  function moonlet(x, cx, cy, R, c) { var g = x.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R); g.addColorStop(0, rgb(c, 1)); g.addColorStop(1, rgb(c.map(function (v) { return v * 0.25 | 0; }), 1)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); }
  ml('ml_crown', 'Orbit crown', [255, 215, 120], 'The moonlets form a turning crown.', function (x, cx, cy, R, t) { moonlet(x, cx, cy, R, [240, 200, 110]); x.fillStyle = '#ffe9a8'; for (var i = 0; i < 5; i++) { var a = t + i * TAU / 5, px = cx + Math.cos(a) * R * 1.55, py = cy + Math.sin(a) * R * 0.5 - R * 0.7; x.beginPath(); x.moveTo(px - R * 0.18, py); x.lineTo(px, py - R * 0.5); x.lineTo(px + R * 0.18, py); x.fill(); } });
  ml('ml_mirror', 'Mirror moonlet', [215, 235, 255], 'A perfect reflection.', function (x, cx, cy, R, t) { moonlet(x, cx, cy, R, [220, 232, 250]); x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip(); x.fillStyle = 'rgba(255,255,255,.75)'; var s = (t * 0.6 % 1) * 3 * R - 1.5 * R; x.translate(cx + s, cy); x.rotate(0.5); x.fillRect(-R * 0.12, -R * 2, R * 0.24, R * 4); x.restore(); });
  ml('ml_seed', 'Seed moonlet', [150, 230, 140], 'A baby moonlet for each goal hour.', function (x, cx, cy, R, t, o) { moonlet(x, cx, cy, R, [130, 200, 120]); var n = Math.max(1, Math.min(5, o.goals != null ? o.goals : 2)); for (var i = 0; i < n; i++) { var a = t * 1.3 + i * TAU / n; moonlet(x, cx + Math.cos(a) * R * 1.7, cy + Math.sin(a) * R * 0.9, R * 0.24, [190, 255, 170]); } });
  ml('ml_tide', 'Tide moonlet', [90, 190, 255], 'It pushes bodies in waves.', function (x, cx, cy, R, t) { for (var i = 0; i < 3; i++) { var u = (t * 0.6 + i / 3) % 1; x.strokeStyle = 'rgba(90,190,255,' + (0.7 * (1 - u)).toFixed(2) + ')'; x.lineWidth = 1.4; x.beginPath(); x.arc(cx, cy, R * (1 + u * 1.4), 0, TAU); x.stroke(); } moonlet(x, cx, cy, R, [90, 160, 220]); });
  ml('ml_lantern', 'Lantern moonlet', [255, 170, 90], 'It lights its hour in the hour chart.', function (x, cx, cy, R, t) { dot(x, cx, cy, R * 2.4, [255, 170, 80], 0.5 + 0.15 * Math.sin(t * 3)); moonlet(x, cx, cy, R, [255, 190, 110]); x.fillStyle = '#fff6d8'; x.fillRect(cx - R * 0.22, cy - R * 0.3, R * 0.44, R * 0.6); });
  ml('ml_echo', 'Echo moonlet', [200, 160, 255], 'It repeats the last hit.', function (x, cx, cy, R, t) { [2, 1].forEach(function (k) { x.globalAlpha = 0.3 / k; moonlet(x, cx - Math.cos(t) * R * 0.7 * k, cy - Math.sin(t) * R * 0.3 * k, R, [190, 150, 250]); }); x.globalAlpha = 1; moonlet(x, cx, cy, R, [190, 150, 250]); });

  // ---------- behaviour of the equipped mythic (asteroid: while flying; moonlet: all the time) ----------
  api.hits = 0;
  var cv = null, path = [], trailId, painted = false, on = false, lastHit = null, seenHit = 0, tide = 0;
  function eq(s) { try { var id = W.hubR312.eqId(s); return id && B.x[id] ? id : null; } catch (e) { return null; } }
  function push(b, dx, dy, v) { var d = Math.hypot(dx, dy) || 1; if (b.mode === 'orbit') W.hubR269a.launch(b, dx / d * v, dy / d * v, 0, 1); else if (b.mode === 'fly') { b.vx += dx / d * v; b.vy += dy / d * v; } }
  api.hit = function (a, ms) {   // one moon hit by the flying asteroid
    var id = eq('ast'); api.hits++; if (id === 'my_core') ms.forEach(function (b) { push(b, a.x - b.x, a.y - b.y, 220); });
    return id;
  };
  api.step = function (a, ms, dt, now) {   // one physics step for the flying asteroid's mythic rule
    var id = eq('ast');
    if (id === 'my_pearl') ms.forEach(function (b) { if (b.mode !== 'fly') return; var dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 200) { b.vx += dx / d * 600 * dt; b.vy += dy / d * 600 * dt; } });
  };
  api.mlStep = function (ms, now) {
    var id = eq('mlt');
    if (id !== 'ml_echo' || (lastHit && now - lastHit.t > 1200)) lastHit = null;
    if (!id) return;
    if (id === 'ml_tide' && now - tide > 9000) { var fly = ms.filter(function (b) { return b.mode === 'fly'; }), a = U.ast(); if (fly.length || (a && a.mode === 'fly')) { tide = api.waveAt = now; var src = ms[0]; if (src) fly.concat(a && a.mode === 'fly' ? [a] : []).forEach(function (b) { if (b !== src) { b.vx += (b.x - src.x) * 1.2; b.vy += (b.y - src.y) * 1.2; } }); } }
    if (id === 'ml_echo' && lastHit && now - lastHit.t >= 700) { api.echoAt = now; ms.filter(function (b) { return b.mode === 'orbit'; }).slice(0, 1).forEach(function (b) { push(b, b.x - lastHit.x, b.y - lastHit.y, 180); }); lastHit = null; }
  };
  api.lantern = function () {   // the hour bar of the current hour glows while the Lantern moonlet is worn
    try { var w = D.getElementById('fDay').contentWindow, h = ('0' + new Date().getHours()).slice(-2), lit = !api.off && eq('mlt') === 'ml_lantern'; w.document.querySelectorAll('.r215-bar').forEach(function (b) { var k = String(b.getAttribute('data-hk') || ''); b.style.filter = lit && k.indexOf(h) === 0 ? 'drop-shadow(0 0 8px rgb(255,170,80)) brightness(1.5)' : ''; }); } catch (e) {}
  };
  // A pending Echo belongs to the loadout and section that saw the impact.
  function erase() {
    if (painted && cv) cv.getContext('2d').clearRect(0, 0, innerWidth, innerHeight);
    painted = false;
  }
  api.reset = function () {
    lastHit = null;
    path.length = 0;
    erase();
  };
  if (D.addEventListener) {
    D.addEventListener('visibilitychange', api.reset);
    W.addEventListener('resize', api.reset);
  }

  function paintTrail(a, id, fly, now) {
    erase();
    var keep = id === 'my_heart' ? 2500 : id === 'my_chrono' ? 980 : 0;
    if (trailId !== id || !keep) path.length = 0;
    trailId = id;
    if (!keep) return;
    var prev = path[path.length - 1];
    if (fly && (!prev || now - prev.t >= 15)) {
      if (prev && (now - prev.t > 140 || Math.hypot(a.x-prev.x,a.y-prev.y)>180)) path.length=0;
      path.push({x:a.x,y:a.y,t:now,rot:api.orientation||0});
    }
    while (path.length && now - path[0].t > keep) path.shift();
    if (path.length < 2) return;
    cv = cv || U.canvas('r426Fx', 8);
    var x = cv.getContext('2d');
    painted = true;
    x.save();
    if (id === 'my_heart') {
      x.lineCap='round';
      var stride = W.__r348lean || W.hubMotion?.quality() ? 5 : 2;
      var split=W.hubR351l?.cur(id)>=4;
      for (var i=0;i<path.length-1;i+=stride) {
        var p=path[i], q=path[Math.min(i+stride,path.length-1)], k=1-(now-p.t)/keep;
        x.beginPath(); x.moveTo(p.x,p.y); x.lineTo(q.x,q.y);
        x.strokeStyle=rgb([255,Math.round(64+137*k),45],k*k*0.8);
        x.lineWidth=1+10*k; x.stroke();
        if(split){
          var dx=q.x-p.x,dy=q.y-p.y,spacing=9*k/Math.max(1,Math.hypot(dx,dy));
          x.beginPath();x.moveTo(p.x-dy*spacing,p.y+dx*spacing);x.lineTo(q.x-dy*spacing,q.y+dx*spacing);
          x.lineWidth=1+5*k;x.strokeStyle=rgb([140,221,255],k*k*.8);x.stroke();
        }
      }
    } else {
      // Open, staggered slate profiles. Never bridge a section or portal jump.
      [450,900].forEach(function(lag,k){
        var at=now-lag;
        for(var i=1;i<path.length;i++){
          var p=path[i-1],q=path[i];
          if(at<p.t || at>q.t) continue;
          var w=(at-p.t)/(q.t-p.t);
          x.save(); x.translate(p.x+w*(q.x-p.x),p.y+w*(q.y-p.y));
          x.globalAlpha*=k?.26:.52;
          B.paint(x,B.by[id],0,0,a?.rr||18,at/1000,{rot:p.rot+(q.rot-p.rot)*w,history:k+1,lean:true});
          x.restore(); break;
        }
      });
    }
    x.restore();
  }
  function tick(dt, now) {
    if (api.off || D.hidden) { on = false; api.reset(); return false; }
    var a = U.ast(), ms = U.mls(), id = eq('ast'), fly = a && a.mode === 'fly';
    api.mlStep(ms, now);
    if (fly) { api.step(a, ms, dt, now); var m = U.disc(); if (m && now - seenHit > 500 && Math.hypot(a.x - m.x, a.y - m.y) < m.R + (a.rr || 22)) { seenHit = now; api.hit(a, ms); lastHit = eq('mlt') === 'ml_echo' ? { x: a.x, y: a.y, t: now } : null; } }
    paintTrail(a, id, fly, now);
    var busy = fly || path.length || ms.some(function (b) { return b.mode === 'fly'; }) || lastHit;
    if (!busy) { on = false; return false; } return true;
  }
  var lanternAt = -Infinity, wasLit = false;
  api.watch = function () {
    if (D.hidden) return;
    var lit = !api.off && eq('mlt') === 'ml_lantern', now = performance.now();
    if (lit !== wasLit || (lit && now - lanternAt >= 1000)) {
      api.lantern(); wasLit = lit; lanternAt = now;
    } var a = U.ast(); if (!on && !api.off && (eq('ast') || eq('mlt')) && ((a && a.mode === 'fly') || U.mls().some(function (b) { return b.mode === 'fly'; }))) { on = true; U.add(tick); } };
  setInterval(function () { try { api.watch(); } catch (e) {} }, 120);
  (function reg() { var h = W.hubR312; if (!h || !h.addItems) return setTimeout(reg, 300); h.addItems(api.items); })();
})();
