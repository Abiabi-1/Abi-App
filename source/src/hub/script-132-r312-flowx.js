// ===== Round 312 (stage 3g): Portal storm (p4), rocket Flight paths (r1), Boost (r2) and Dock (r3). Drawn on the hub on top of the real rocket flight (which is not changed). Events come from hubR312ab.ev('launch' | 'land' | 'hit'). =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312fx || !U) return;
  var cv = null, cx = null, R = [], F = [], storm = null, dock = null, boostUntil = 0, drawWin = 0, draw = null, hint = null;
  function ensure() { if (!cv) { cv = U.canvas('r312Fx', 7); cx = cv.getContext('2d'); } }
  function spark(x, y, n, ro) { for (var i = 0; i < n && F.length < 160; i++) { var a = Math.random() * 6.283, s = 60 + Math.random() * 260; F.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0, L: .4 + Math.random() * .5, r: ro ? 2 + Math.random() * 2 : 1 + Math.random() * 1.4 }); } kick(); }
  function ring(x, y, r1) { F.push({ ring: 1, x: x, y: y, r: 6, r1: r1 || 90, l: 0, L: .6 }); kick(); }
  function kick() { ensure(); U.add(loop); }
  // path followers: pts = array of {x,y}; speed px/s
  function follow(pts, sp, tail) { if (pts.length < 2) return; var len = 0; for (var i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); R.push({ pts: pts, len: len, s: 0, sp: sp || 520, tr: [], tail: tail }); kick(); }
  function at(p, s) { var a = 0; for (var i = 1; i < p.pts.length; i++) { var d = Math.hypot(p.pts[i].x - p.pts[i - 1].x, p.pts[i].y - p.pts[i - 1].y); if (a + d >= s) { var t = (s - a) / (d || 1); return { x: p.pts[i - 1].x + (p.pts[i].x - p.pts[i - 1].x) * t, y: p.pts[i - 1].y + (p.pts[i].y - p.pts[i - 1].y) * t, a: Math.atan2(p.pts[i].y - p.pts[i - 1].y, p.pts[i].x - p.pts[i - 1].x) }; } a += d; } var q = p.pts[p.pts.length - 1]; return { x: q.x, y: q.y, a: 0 }; }
  function loopPath(m) { var o = []; for (var i = 0; i <= 60; i++) { var t = i / 60 * 6.283 + 1.57; o.push({ x: m.x + Math.cos(t) * m.R * 1.6, y: m.y + Math.sin(t) * m.R * 1.1 }); } return o; }
  function eightPath(m) { var o = []; for (var i = 0; i <= 80; i++) { var t = i / 80 * 6.283, d = 1 + Math.sin(t) * Math.sin(t); o.push({ x: m.x + m.R * 2.1 * Math.cos(t) / d, y: m.y + m.R * 1.6 * Math.sin(t) * Math.cos(t) / d }); } return o; }
  function cometPath(m) { var o = []; for (var i = 0; i <= 50; i++) { var t = i / 50; o.push({ x: -30 + (innerWidth + 60) * t, y: m.y - m.R * 2.4 * Math.sin(t * Math.PI) + (1 - t) * 40 }); } return o; }
  function loop(dt, now) {
    cx.clearRect(0, 0, innerWidth, innerHeight); var c = U.col(), i;
    for (i = R.length - 1; i >= 0; i--) { var p = R[i]; p.s += p.sp * dt; if (p.s >= p.len) { var e = at(p, p.len); spark(e.x, e.y, 8, false); R.splice(i, 1); continue; } var q = at(p, p.s); p.tr.push(q.x, q.y); if (p.tr.length > 26) p.tr.splice(0, 2); cx.lineCap = 'round'; for (var k = 2; k < p.tr.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / p.tr.length * .6) + ')'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(p.tr[k - 2], p.tr[k - 1]); cx.lineTo(p.tr[k], p.tr[k + 1]); cx.stroke(); } cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); cx.fillStyle = 'rgba(255,235,220,.95)'; cx.beginPath(); cx.moveTo(10, 0); cx.lineTo(-6, -4.5); cx.lineTo(-3.5, 0); cx.lineTo(-6, 4.5); cx.closePath(); cx.fill(); cx.restore(); if (p.carry) { var a = U.ast(); if (a) { a.x = q.x; a.y = q.y; a.vx = a.vy = 0; } } }
    for (i = F.length - 1; i >= 0; i--) { var f = F[i]; f.l += dt; if (f.l > f.L) { F.splice(i, 1); continue; } if (f.ring) { var u = f.l / f.L; cx.strokeStyle = 'rgba(' + c + ',' + (1 - u) + ')'; cx.lineWidth = 3 * (1 - u) + 1; cx.beginPath(); cx.arc(f.x, f.y, f.r + (f.r1 - f.r) * u, 0, 6.283); cx.stroke(); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .96; f.vy *= .96; cx.fillStyle = 'rgba(' + c + ',' + (1 - f.l / f.L) + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); }
    if (dock) { var m = U.moon(); if (!m || now > dock.until) dock = null; else { dock.x = m.x + Math.cos(dock.a) * m.R; dock.y = m.y + Math.sin(dock.a) * m.R; var al = Math.min(1, (dock.until - now) / 1500); cx.save(); cx.globalAlpha = al; cx.translate(dock.x, dock.y); cx.rotate(dock.a + 1.57 + Math.PI); cx.shadowColor = 'rgba(' + c + ',.9)'; cx.shadowBlur = 10; cx.fillStyle = 'rgba(255,235,220,.95)'; cx.beginPath(); cx.moveTo(0, -12); cx.lineTo(-5, 4); cx.lineTo(0, 1); cx.lineTo(5, 4); cx.closePath(); cx.fill(); cx.restore(); if (dock.pull) { cx.strokeStyle = 'rgba(' + c + ',.7)'; cx.setLineDash([3, 6]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(dock.x, dock.y); cx.lineTo(dock.px, dock.py); cx.stroke(); cx.setLineDash([]); } } }
    if (draw && draw.pts.length > 1) { cx.strokeStyle = 'rgba(' + c + ',.85)'; cx.lineWidth = 2.5; cx.lineJoin = 'round'; cx.beginPath(); draw.pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.stroke(); }
    if (storm) { if (now > storm.until) { storm = null; } else { storm.t -= dt; if (storm.t <= 0) { storm.t = 1 / storm.rate; stormTick(); } storm.tp -= dt; if (storm.tp <= 0) { storm.tp = 1.3; var a2 = U.ast(), ends = stormEnds(); if (a2 && a2.mode === 'fly' && ends.length) { var e2 = ends[Math.floor(Math.random() * ends.length)]; a2.x = e2.x + 40; a2.y = e2.y; spark(e2.x, e2.y, 12, false); } } } }
    return !!(R.length || F.length || dock || draw || storm);
  }
  // ---- portal storm ----
  function stormEnds() { var o = []; try { W.hubR312po.pairs().forEach(function (p) { ['o', 'b'].forEach(function (k) { if (p[k]) o.push(p[k]); }); }); } catch (e) {} return o; }
  function stormTick() { var ends = stormEnds(); try { if (W.hubR367) ends = W.hubR367.pick(ends, U.moon()); } catch (e0) {} if (!ends.length) return; var e = ends[Math.floor(Math.random() * ends.length)], l = U.lv('p4'); try { W.hubR312mt.exit(e.x, e.y); if (l >= 2) W.hubR312mt.shower(Math.random() * innerWidth, 80 + Math.random() * innerHeight * .5, 3, false); } catch (x) {} spark(e.x, e.y, 6, l >= 2); }
  function startStorm() { var l = U.lv('p4'); if (!l || !stormEnds().length) return false; storm = { until: performance.now() + 10000, rate: [0, 2, 4, 4][l], t: 0, tp: 1 }; kick(); return true; }
  // double click / double tap on a portal starts the storm
  var lastTap = { t: 0, x: 0, y: 0 };
  U.wire(function (doc, ofs) {
    if (doc.__r312fxw) return; doc.__r312fxw = 1;
    doc.addEventListener('pointerup', function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1], n = performance.now(); if (U.lv('p4') && W.hubR312po && W.hubR312po.hit(x, y)) { if (n - lastTap.t < 380 && Math.hypot(x - lastTap.x, y - lastTap.y) < 40) { startStorm(); lastTap.t = 0; } else lastTap = { t: n, x: x, y: y }; } }, true);
    doc.addEventListener('pointerdown', function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1], now = performance.now();
      if (dock && U.lv('r3') >= 2 && Math.hypot(x - dock.x, y - dock.y) < 30) { dock.pull = 1; dock.px = x; dock.py = y; dock.id = e.pointerId; e.stopPropagation(); return; }
      if (drawWin > now && U.lv('r1') >= 3 && !U.inUi(e.target)) { draw = { pts: [{ x: x, y: y }], id: e.pointerId }; kick(); return; }
      if (boostUntil > now && U.lv('r2') && !U.inUi(e.target)) boost(x, y); }, true);
    doc.addEventListener('pointermove', function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1]; if (dock && dock.pull) { dock.px = x; dock.py = y; } if (draw && draw.pts.length < 400) draw.pts.push({ x: x, y: y }); }, true);
    ['pointerup', 'pointercancel'].forEach(function (nm) { doc.addEventListener(nm, function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1];
      if (dock && dock.pull) { var d = dock; d.pull = 0; if (Math.hypot(x - d.x, y - d.y) < 8) { undock(null); } else undock({ x: d.x - x, y: d.y - y }); }
      if (draw) { var p = draw; draw = null; if (p.pts.length > 6) { var m = U.moon(); try { if (W.hubR367) W.hubR367.saveRoute(p.pts, m); } catch (e0) {} follow(p.pts, 640, true); drawWin = 0; if (hint) { hint.remove(); hint = null; } } } }, true); });
    doc.addEventListener('click', function (e) { if (!dock || U.lv('r3') !== 1) return; var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1]; if (Math.hypot(x - dock.x, y - dock.y) < 30) undock(null); }, true);
  });
  // ---- boost (r2) ----
  function boost(x, y) {
    try { window.hubR427 && window.hubR427.gate(x, y); } catch (e427) {}
    var m = U.moon(), l = U.lv('r2'); try { W.hubR404bo && W.hubR404bo.hit(x, y, l); } catch (e) {} ring(x, y, 70); spark(x, y, 14, false); try { navigator.vibrate && navigator.vibrate(14); } catch (e) {} boostUntil = performance.now() + 600;
    if (l >= 2) { var a = U.ast(), d = U.disc(); if (a && d) { var dx = a.x - d.x, dy = a.y - d.y, dd = Math.hypot(dx, dy) || 1; if (a.mode === 'fly') { a.vx += dx / dd * 700; a.vy += dy / dd * 700; } else { try { W.hubR269a.launch(a, dx / dd * 900, dy / dd * 900, 0, false); } catch (e) {} } ring(a.x, a.y, 60); } }
    if (l >= 3 && m) { var pts = []; for (var i = 0; i <= 14; i++) pts.push({ x: x + (m.x - x) * i / 14, y: y + (m.y - y) * i / 14 }); follow(pts, 1400, true); try { W.hubR355 && W.hubR355.wake(pts, 1500); } catch (e) {} }   // R355 (159): boost wake replaces the cracked-box effect
  }
  // ---- dock (r3) ----
  function undock(v) {
    var d = dock, m = U.moon(); if (!d || !m) { dock = null; return; } dock = null; var l = U.lv('r3'), pts;
    if (v && l >= 2) { var L = Math.hypot(v.x, v.y) || 1, k = Math.min(1, L / 160), ux = v.x / L, uy = v.y / L; pts = []; for (var i = 0; i <= 30; i++) { var t = i / 30 * (500 + 900 * k); pts.push({ x: d.x + ux * t, y: d.y + uy * t }); } var a = U.ast(); if (l >= 3 && a) { try { W.hubR269a.launch(a, ux * 900 * (0.5 + k), uy * 900 * (0.5 + k), 0, false); } catch (e) {} } follow(pts, 900, true); spark(d.x, d.y, 10, false); }
    else { follow(loopPath(m), 560, true); if (l >= 3) { var a2 = U.ast(); if (a2 && a2.mode !== 'fly') { try { W.hubR269a.launch(a2, 0, -700, 0, false); } catch (e) {} } } }
  }
  // ---- events ----
  function onLaunch() {
    var m = U.moon(); if (!m) return; var l = U.lv('r1'); var rt = W.hubR367 ? W.hubR367.route() : '', sp = rt && rt.charAt(0) === 's' && W.hubR367 ? W.hubR367.routePts(rt, m) : null; if (l >= 1) follow(sp ? sp : rt === 'comet' ? cometPath(m) : rt === 'eight' ? eightPath(m) : rt === 'loop' ? loopPath(m) : l >= 2 ? eightPath(m) : loopPath(m), 560, true); if (l >= 2) setTimeout(function () { var mm = U.moon(); if (mm) follow(cometPath(mm), 820, true); }, 900);
    if (U.lv('r2')) boostUntil = performance.now() + 3200; if (l >= 3) { drawWin = performance.now() + 4000; showHint(); }
  }
  function showHint() { if (hint) hint.remove(); hint = D.createElement('div'); hint.textContent = 'Draw a path for a rocket'; hint.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:60;padding:6px 14px;border-radius:14px;background:#050505;color:rgba(var(--t2-rgb,255,200,205),.95);font:12px system-ui;box-shadow:0 0 16px rgba(var(--t2-rgb,255,200,205),.4);pointer-events:none'; D.body.appendChild(hint); setTimeout(function () { if (hint) { hint.remove(); hint = null; } }, 4000); }
  function onLand() { if (!U.lv('r3')) return; var m = U.moon(); if (!m) return; dock = { a: (W.hubR367 && W.hubR367.dockA() != null) ? W.hubR367.dockA() : 1.0 + Math.random() * .6, until: performance.now() + 12000 }; kick(); }
  function hook() { try { var ab = W.hubR312ab; if (!ab || ab.__fx) return; ab.__fx = 1; var ev0 = ab.ev; ab.ev = function (k, x, y) { ev0.apply(this, arguments); try { if (k === 'launch') onLaunch(); else if (k === 'land') onLand(); else if (k === 'hit' && storm && U.lv('p4') >= 3) W.hubR312mt.shower(x, y, 3, false); } catch (e) {} }; } catch (e) {} }
  hook(); setInterval(hook, 800);
  W.hubR312fx = { stormInfo: function () { return storm ? { left: Math.max(0, storm.until - performance.now()), total: 10000 } : null; }, endStorm: function () { var h = !!storm; storm = null; return h; }, boostLeft: function () { return Math.max(0, boostUntil - performance.now()); }, startStorm: startStorm, launch: onLaunch, land: onLand, boost: boost, follow: follow, active: function () { return { r: R.length, f: F.length, dock: !!dock, storm: !!storm, draw: drawWin > performance.now() }; }, dockOn: function () { return dock; }, undock: undock, loopPath: loopPath, setDraw: function () { drawWin = performance.now() + 4000; } };
})();
