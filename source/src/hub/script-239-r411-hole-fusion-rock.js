// ===== Round 411: Second rock (a10), Black hole (m8), Fusion (m9). Own canvas and bodies; the engine's asteroid and moonlets are pushed through their velocities / launch only. =====
(function () {
  var W = window, D = document; if (W.hubR411 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR411 = { off: false };
  var rocks = [], holes = [], fused = [], waves = [], cv = null, on = false, placing = false, drag = null, bar = null;
  function lv(id) { return api.off ? 0 : U.lv(id); }
  function launch(b, vx, vy) { try { W.hubR269a.launch(b, vx, vy, 0, 1); } catch (e) {} }
  function disc() { return U.disc() || U.moon(); }
  // ---- second rock
  function want() { var l = lv('a10'); return l >= 2 ? 2 : l >= 1 ? 1 : 0; }
  function sync() {
    var n = want(), merged = rocks.some(function (r) { return r.big; }); if (merged && n) return;
    while (rocks.length > n) rocks.pop();
    while (rocks.length < n) rocks.push({ k: rocks.length, mode: 'orbit', x: 0, y: 0, vx: 0, vy: 0, a: rocks.length * 2.6 + 1.3, r: 11, hits: 0, big: false, rest: 0 });
    if (n) run();
  }
  api.rocks = function () { return rocks; }; api.holes = function () { return holes; }; api.sync = function () { sync(); chips(); };
  function home(r, now) { var m = disc(), R = m ? m.R + 34 + r.k * 16 : 0; return m ? { x: m.x + Math.cos(r.a + now / (2600 + r.k * 700)) * R, y: m.y + Math.sin(r.a + now / (2600 + r.k * 700)) * R * 0.55 } : { x: 30 + r.k * 34, y: innerHeight - 40 }; }
  api.shock = function (x, y) { waves.push({ x: x, y: y, t: performance.now() }); U.mls().concat(U.ast() ? [U.ast()] : []).forEach(function (b) { var dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1; if (d < 220) launch(b, dx / d * 600, dy / d * 600); }); run(); };
  api.stepRocks = function (dt, now) {
    rocks.forEach(function (r) {
      if (r.mode === 'orbit') { var h = home(r, now); r.x += (h.x - r.x) * Math.min(1, dt * 6); r.y += (h.y - r.y) * Math.min(1, dt * 6); return; }
      if (r.mode !== 'fly') return;
      r.x += r.vx * dt; r.y += r.vy * dt; var f = Math.exp(-1.2 * dt); r.vx *= f; r.vy *= f;
      if (r.x < r.r || r.x > innerWidth - r.r) { r.vx = -r.vx; r.x = Math.max(r.r, Math.min(innerWidth - r.r, r.x)); }
      if (r.y < r.r || r.y > innerHeight - r.r) { r.vy = -r.vy; r.y = Math.max(r.r, Math.min(innerHeight - r.r, r.y)); }
      var m = disc(); if (m) { var dx = r.x - m.x, dy = r.y - m.y, d = Math.hypot(dx, dy) || 1, min = m.R + r.r; if (d < min) { var vn = (r.vx * dx + r.vy * dy) / d; if (vn < 0) { r.vx -= 1.8 * vn * dx / d; r.vy -= 1.8 * vn * dy / d; api.moonHit(r); } r.x = m.x + dx / d * min; r.y = m.y + dy / d * min; } }
      if (Math.hypot(r.vx, r.vy) < 60) { r.rest += dt; if (r.rest > 1) { r.mode = 'orbit'; r.rest = 0; } } else r.rest = 0;
    });
    if (lv('a10') >= 3 && rocks.length > 1) for (var i = 0; i < rocks.length; i++) for (var j = i + 1; j < rocks.length; j++) { var a = rocks[i], b = rocks[j]; if (a.big || b.big || (a.mode !== 'fly' && b.mode !== 'fly') || Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r) continue; a.big = true; a.r = 18; a.hits = 0; a.mode = 'fly'; a.vx = (a.vx + b.vx) / 2; a.vy = (a.vy + b.vy) / 2; rocks.splice(j, 1); api.shock(a.x, a.y); return; }
  };
  api.moonHit = function (r) { if (!r.big) return; if (++r.hits < 3) return; r.big = false; r.r = 11; r.hits = 0; rocks.push({ k: rocks.length, mode: 'fly', x: r.x + 24, y: r.y, vx: -r.vx + 80, vy: r.vy, a: r.a + 2.6, r: 11, hits: 0, big: false, rest: 0 }); waves.push({ x: r.x, y: r.y, t: performance.now() }); };
  // ---- black hole
  api.hole = function (x, y, ax, ay) {
    var l = lv('m8'); if (!l || holes.length) return false; holes.push({ x: x, y: y, t: performance.now(), r: 20, got: [], aim: l >= 2 && (ax || ay) ? Math.atan2(ay, ax) : null });
    U.mls().concat(U.ast() ? [U.ast()] : []).forEach(function (b) { if (b.mode !== 'fly' && b.mode !== 'held') { var dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy) || 1; launch(b, dx / d * 260, dy / d * 260); } });
    rocks.forEach(function (r) { r.mode = 'fly'; }); run(); return true;
  };
  api.stepHole = function (h, dt, now) {
    var all = U.mls().concat(U.ast() ? [U.ast()] : [], rocks);
    if (now - h.t >= 6000) { all.forEach(function (b) { var dx = b.x - h.x, dy = b.y - h.y; if (Math.hypot(dx, dy) > 320) return; var a = h.aim === null ? Math.atan2(dy, dx || 1) : h.aim + (Math.random() - 0.5) * 0.4; if (rocks.indexOf(b) >= 0) { b.mode = 'fly'; b.vx = Math.cos(a) * 750; b.vy = Math.sin(a) * 750; } else launch(b, Math.cos(a) * 750, Math.sin(a) * 750); }); waves.push({ x: h.x, y: h.y, t: now }); return false; }
    all.forEach(function (b) { if (b.mode !== 'fly') return; var dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1800, 2.2e7 / (d * d + 9000)); b.vx += (dx / d * k - dy / d * k * 0.3) * dt; b.vy += (dy / d * k + dx / d * k * 0.3) * dt; if (d < h.r + 14) { b.vx *= 1 - 2 * dt; b.vy *= 1 - 2 * dt; if (h.got.indexOf(b) < 0) { h.got.push(b); if (lv('m8') >= 3) h.r += 6; } } });
    return true;
  };
  // ---- fusion
  api.fuse = function (a, b) {
    var l = lv('m9'); if (!l || a === b || fused.some(function (f) { return f.a === a || f.a === b || f.b === a || f.b === b; })) return false;
    fused.push({ a: a, b: b, t: performance.now(), held: a.mode === 'held', sent: false }); a.el && (a.el.style.scale = '1.7'); b.el && (b.el.style.visibility = 'hidden'); return true;
  };
  function unfuse(f) { f.a.el && (f.a.el.style.scale = ''); f.b.el && (f.b.el.style.visibility = ''); }
  api.stepFusion = function (now) {
    var l = lv('m9'), m = U.mls(), d = disc();
    if (l) m.forEach(function (a) { if (a.mode !== 'held') return; m.forEach(function (b) { if (b !== a && b.mode !== 'held' && Math.hypot(a.x - b.x, a.y - b.y) < 24) api.fuse(a, b); }); });
    fused = fused.filter(function (f) {
      if (!l || now - f.t > 30000 || m.indexOf(f.a) < 0) { unfuse(f); return false; }
      if (f.held && f.a.mode !== 'held') { f.held = false; if (l >= 2 && d) { var dx = d.x - f.a.x, dy = d.y - f.a.y, q = Math.hypot(dx, dy) || 1; launch(f.a, dx / q * 900, dy / q * 900); f.sent = now; } }
      if (l >= 3 && f.sent && now - f.sent > 700) { unfuse(f); f.b.x = f.a.x; f.b.y = f.a.y; launch(f.a, 700, -500); launch(f.b, -700, -500); return false; }
      return true;
    });
  };
  function step(dt, now) {
    cv = cv || U.canvas('r411Fx', 8); var x = cv.getContext('2d'), c = U.col(); x.clearRect(0, 0, innerWidth, innerHeight); api.stepRocks(dt, now);
    rocks.forEach(function (r) { x.save(); x.translate(r.x, r.y); x.rotate(now / 1800 + r.k); x.fillStyle = 'rgb(58,50,52)'; x.strokeStyle = 'rgba(' + c + ',.9)'; x.lineWidth = 1.5; x.shadowColor = 'rgba(' + c + ',.8)'; x.shadowBlur = 8; x.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.2832, q = r.r * (i % 2 ? 0.82 : 1.05); x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); x.stroke(); x.restore(); });
    holes = holes.filter(function (h) { if (!lv('m8') || !api.stepHole(h, dt, now)) return false; var g = x.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.r * 2.4); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.42, 'rgba(0,0,0,1)'); g.addColorStop(0.5, 'rgba(' + c + ',.9)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(h.x, h.y, h.r * 2.4, 0, 6.2832); x.fill(); return true; });
    waves = waves.filter(function (w) { var u = (now - w.t) / 600; if (u >= 1) return false; x.strokeStyle = 'rgba(' + c + ',' + (1 - u).toFixed(2) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(w.x, w.y, 10 + u * 150, 0, 6.2832); x.stroke(); return true; });
    if (!rocks.length && !holes.length && !waves.length) { on = false; return false; } return true;
  }
  function run() { if (!on) { on = true; U.add(step); } }
  function chips() {
    var h = lv('m8') > 0; if (bar && !h) { bar.remove(); bar = null; placing = false; }
    if (!bar && h) { bar = D.createElement('button'); bar.id = 'r411Hole'; bar.type = 'button'; bar.textContent = 'Hole'; bar.style.cssText = 'position:fixed;z-index:2147483100;min-width:48px;min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 11px Sora,system-ui,sans-serif;box-shadow:0 0 10px rgba(255,255,255,.2);' + (innerWidth <= 820 ? 'left:8px;top:calc(env(safe-area-inset-top) + 100px)' : 'right:14px;bottom:140px'); bar.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); placing = !placing; bar.style.boxShadow = placing ? '0 0 16px rgba(255,255,255,.7)' : '0 0 10px rgba(255,255,255,.2)'; }); ['pointerdown', 'pointerup'].forEach(function (t) { bar.addEventListener(t, function (e) { e.stopPropagation(); }); }); D.body.appendChild(bar); }
    if (bar) { var ae = D.activeElement; try { if (ae && ae.tagName === 'IFRAME') ae = ae.contentDocument.activeElement; } catch (e) {} bar.style.visibility = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) ? 'hidden' : ''; }
  }
  setInterval(function () { try { sync(); chips(); } catch (e) {} }, 1000);
  setInterval(function () { try { if (fused.length || lv('m9')) api.stepFusion(performance.now()); } catch (e) {} }, 60);
  U.wire(function (doc, ofs) {
    if (doc.__r411) return; doc.__r411 = 1;
    function pt(e) { var o = ofs(); return { x: e.clientX + o[0], y: e.clientY + o[1] }; }
    doc.addEventListener('pointerdown', function (e) {
      var q = pt(e);
      if (placing && !U.inUi(e.target)) { e.preventDefault(); e.stopPropagation(); drag = { hole: true, id: e.pointerId, x: q.x, y: q.y, last: q }; return; }
      var r = rocks.filter(function (z) { return Math.hypot(z.x - q.x, z.y - q.y) < z.r + 14; })[0];
      if (r && !U.inUi(e.target)) { e.preventDefault(); e.stopPropagation(); r.mode = 'held'; drag = { r: r, id: e.pointerId, x: q.x, y: q.y, t: performance.now(), last: q, v: [0, 0] }; }
    }, true);
    doc.addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; e.preventDefault(); var q = pt(e), now = performance.now(); if (drag.r) { var dt = Math.max(8, now - drag.t) / 1000; drag.v = [(q.x - drag.last.x) / dt, (q.y - drag.last.y) / dt]; drag.t = now; drag.r.x = q.x; drag.r.y = q.y; } drag.last = q; }, true);
    ['pointerup', 'pointercancel'].forEach(function (t) { doc.addEventListener(t, function (e) {
      if (!drag || e.pointerId !== drag.id) return; var d = drag; drag = null;
      if (d.hole) { placing = false; if (bar) bar.style.boxShadow = '0 0 10px rgba(255,255,255,.2)'; api.hole(d.x, d.y, d.last.x - d.x, d.last.y - d.y); return; }
      d.r.mode = 'fly'; d.r.rest = 0; d.r.vx = Math.max(-1400, Math.min(1400, d.v[0])); d.r.vy = Math.max(-1400, Math.min(1400, d.v[1]));
    }, true); });
    doc.addEventListener('touchmove', function (e) { if (drag || placing) e.preventDefault(); }, { capture: true, passive: false });
  });
})();
