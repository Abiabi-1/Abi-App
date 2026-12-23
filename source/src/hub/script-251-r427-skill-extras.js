// ===== Round 427: older skill extras E2-E5, E6/E7, E9-E11, E14, E21-E24 (V334). =====
(function () {
  var W = window, D = document; if (W.hubR427 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR427 = { off: false, shot: null, marks: [], gates: [], line: null }, TAU = 6.2832, on = false, cv = null, mode = '';
  function lv(id) { return api.off ? 0 : U.lv(id); }
  function el(t, txt) { var e = D.createElement(t); if (txt !== undefined) e.textContent = txt; return e; }
  function launch(b, vx, vy) { try { W.hubR269a.launch(b, vx, vy, 0, 1); } catch (e) {} }
  function day() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  // ---- E5: Shatter III shards leave craters on the moon for the day
  var KC = 'hub_r427_craters';
  api.craters = function () { try { var v = JSON.parse(localStorage.getItem(KC) || 'null'); return v && v.d === day() ? v.l : []; } catch (e) { return []; } };
  api.crater = function (ang, r) { var l = api.craters(); l.push([+ang.toFixed(2), +r.toFixed(2)]); while (l.length > 12) l.shift(); try { localStorage.setItem(KC, JSON.stringify({ d: day(), l: l })); } catch (e) {} };
  // ---- E2: swipe across two split pieces to merge them back
  api.swipe = function (x0, y0, x1, y1) {
    var sk = W.hubR312sk; if (lv('a1') < 3 || !sk) return false; var ps = sk.pieces(), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    var hit = ps.filter(function (p) { var u = Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.y - y0) * dy) / L)); return Math.hypot(p.x - x0 - u * dx, p.y - y0 - u * dy) < 34; }); if (hit.length < 2) return false;
    var cx = 0, cy = 0; hit.forEach(function (p) { cx += p.x / hit.length; cy += p.y / hit.length; }); hit.forEach(function (p) { ps.splice(ps.indexOf(p), 1); });
    try { W.hubR312mt.fx(cx, cy, 24, true); } catch (e) {} var a = U.ast(); if (a) launch(a, dx, dy); return true;
  };
  // ---- E9: replay the last shot
  api.replay = function () { var a = U.ast(), s = api.shot; if (lv('a5') < 3 || !a || !s) return false; a.x = s.x; a.y = s.y; launch(a, s.vx, s.vy); return true; };
  // ---- E10 / E11: magnet markers hold the asteroid; two markers make a slingshot
  api.mark = function (x, y) { var n = lv('a6') >= 3 ? 2 : lv('a6') >= 2 ? 1 : 0; if (!n) return false; api.marks.push({ x: x, y: y, t: performance.now() }); while (api.marks.length > n) api.marks.shift(); run(); return true; };
  // ---- E6 / E7: draw the shower shape; III chains showers along the whole line
  api.showerLine = function (pts) {
    var l = lv('a4'); if (l < 2 || pts.length < 2 || !W.hubR312mt) return 0; var n = l >= 3 ? 6 : 3, i; for (i = 0; i < n; i++) (function (i) { var p = pts[Math.round(i * (pts.length - 1) / (n - 1))]; setTimeout(function () { W.hubR312mt.shower(p[0], p[1], 4, false); }, l >= 3 ? i * 250 : 0); })(i); return n;
  };
  // ---- E14: Boost III rings stay as gates that speed up a passing rock
  api.gate = function (x, y) { if (lv('r2') < 3 || x == null) return; api.gates.push({ x: x, y: y, t: performance.now() }); while (api.gates.length > 3) api.gates.shift(); run(); };
  // ---- E22 / E23: drag a portal; III it sticks to a moonlet
  function portals() { var l = []; try { W.hubR312po.pairs().forEach(function (p) { ['o', 'b'].forEach(function (c) { if (p[c]) l.push(p[c]); }); }); } catch (e) {} return l; }
  api.portalAt = function (x, y) { return portals().filter(function (q) { return Math.hypot(q.x - x, q.y - y) < 46; })[0] || null; };
  api.drop = function (q, x, y) {
    q.x = x; q.y = y; q.stick = null; if (lv('p1') >= 3) U.mls().forEach(function (m) { if (!q.stick && Math.hypot(m.x - x, m.y - y) < 34) q.stick = m; }); if (q.stick) run();
  };
  // ---- E24: Exit shower III fires toward the last tap
  api.tap = null;
  function wrapExit() { var mt = W.hubR312mt; if (!mt || mt.__r427) return; mt.__r427 = 1; var g = mt.exit; mt.exit = function (x, y) { g(x, y); if (lv('p5') >= 3 && api.tap) { for (var i = 1; i <= 3; i++) (function (u) { setTimeout(function () { mt.fx(x + (api.tap[0] - x) * u, y + (api.tap[1] - y) * u, 8, true); }, u * 400); })(i / 3); } }; }
  // ---- per step: craters, shield, copies, boomerang, markers, gates, stuck portals
  var was = new WeakMap(), shield = 0, lastM = 0;
  function step(dt, now) {
    var a = U.ast(), ms = U.mls(), m = U.disc(), busy = false; if (api.off) { on = false; return false; }
    cv = cv || U.canvas('r427Fx', 8); var x = cv.getContext('2d'); x.clearRect(0, 0, innerWidth, innerHeight);
    var sk = W.hubR312sk, ps = sk ? sk.pieces() : [];
    if (m && lv('a3') >= 3) { ps.forEach(function (p) { if (p.gen > 0 && !p.__cr && Math.hypot(p.x - m.x, p.y - m.y) < m.R) { p.__cr = 1; api.crater(Math.atan2(p.y - m.y, p.x - m.x), Math.hypot(p.x - m.x, p.y - m.y) / m.R); } }); var cr = api.craters(); cr.forEach(function (c) { x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(m.x + Math.cos(c[0]) * c[1] * m.R, m.y + Math.sin(c[0]) * c[1] * m.R, m.R * 0.07, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,220,180,.5)'; x.lineWidth = 1; x.stroke(); }); if (cr.length) busy = true; }
    if (m && ps.length && lv('a2') >= 2) {   // E3: copies make a 5 s shield ring that turns flying moonlets away
      if (!shield) shield = now; if (now - shield < 5000) { x.strokeStyle = 'rgba(' + U.col() + ',' + (0.6 * (1 - (now - shield) / 5000)).toFixed(2) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(m.x, m.y, m.R * 1.35, 0, TAU); x.stroke(); ms.forEach(function (b) { if (b.mode !== 'fly') return; var dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1; if (d < m.R * 1.35 && b.vx * dx + b.vy * dy < 0) { b.vx = dx / d * 420; b.vy = dy / d * 420; } }); busy = true; }
    } else if (!ps.length) shield = 0;
    if (ps.length) { busy = true; if (lv('a2') >= 3) ps.forEach(function (p) { ms.forEach(function (b) { if (!p.__hit && b.mode === 'orbit' && Math.hypot(b.x - p.x, b.y - p.y) < 24) { p.__hit = 1; launch(b, (b.x - p.x) * 14, (b.y - p.y) * 14); } }); }); }   // E4
    if (lv('m4') >= 2) ms.forEach(function (b) { if (b.mode === 'fly' && was.get(b) !== 'fly' && !b.__boom) { b.__boom = 1; setTimeout(function () { var t = U.mls().filter(function (o) { return o !== b && o.mode === 'orbit'; })[0]; if (t) launch(b, (t.x - b.x) * 2.2, (t.y - b.y) * 2.2); setTimeout(function () { b.__boom = 0; }, 4000); }, 1100); } was.set(b, b.mode); });   // E21
    if (a && a.mode === 'fly') { busy = true; if (was.get(a) !== 'fly') api.shot = { x: a.x, y: a.y, vx: a.vx, vy: a.vy }; } if (a) was.set(a, a.mode);
    api.marks = api.marks.filter(function (k) { return now - k.t < 30000; });
    api.marks.forEach(function (k, i) { busy = true; x.strokeStyle = 'rgba(' + U.col() + ',.85)'; x.lineWidth = 2; x.beginPath(); x.arc(k.x, k.y, 14 + 2 * Math.sin(now / 200), 0, TAU); x.stroke(); if (a && a.mode === 'fly' && !k.used && Math.hypot(a.x - k.x, a.y - k.y) < 60) { var o = api.marks[1 - i]; k.used = 1; if (o) { launch(a, (o.x - k.x) * 4, (o.y - k.y) * 4); o.used = 1; setTimeout(function () { k.used = o.used = 0; }, 1500); } else { a.x = k.x; a.y = k.y; a.vx *= 0.05; a.vy *= 0.05; setTimeout(function () { k.used = 0; }, 3000); } } });
    api.gates = api.gates.filter(function (g) { return now - g.t < 45000; });
    api.gates.forEach(function (g) { busy = true; x.strokeStyle = 'rgba(' + U.col() + ',.7)'; x.lineWidth = 3; x.beginPath(); x.ellipse(g.x, g.y, 30, 12, 0, 0, TAU); x.stroke(); if (a && a.mode === 'fly' && Math.hypot(a.x - g.x, a.y - g.y) < 34 && now - (g.used || 0) > 800) { g.used = now; a.vx *= 1.35; a.vy *= 1.35; } });
    portals().forEach(function (q) { if (q.stick) { busy = true; if (ms.indexOf(q.stick) < 0) q.stick = null; else { q.x = q.stick.x; q.y = q.stick.y; } } });
    if (!busy) { on = false; x.clearRect(0, 0, innerWidth, innerHeight); return false; } return true;
  }
  function run() { if (!on && !api.off) { on = true; U.add(step); } }
  setInterval(function () { try { wrapExit(); var a = U.ast(), sk = W.hubR312sk; if ((a && a.mode === 'fly') || (sk && sk.count()) || (lv('a3') >= 3 && api.craters().length) || U.mls().some(function (b) { return b.mode === 'fly'; })) run(); chip(); } catch (e) {} }, 150);
  // ---- pointer: swipe (E2), drag a portal (E22), draw / place modes, last tap (E24)
  U.wire(function (doc, ofs) {
    if (doc.__r427) return; doc.__r427 = 1; var st = null;
    function pt(e) { var o = ofs(); return [e.clientX + o[0], e.clientY + o[1]]; }
    doc.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || (e.target && e.target.closest && e.target.closest('#r427Bar,button,input,textarea,select,a,#r312Shop'))) return; var p = pt(e); api.tap = p;
      if (mode === 'mark') { api.mark(p[0], p[1]); mode = ''; bar(); e.preventDefault(); return; }
      st = { p: p, pts: [p], q: lv('p1') >= 2 && W.hubR312po ? api.portalAt(p[0], p[1]) : null, t: performance.now() };
    }, true);
    doc.addEventListener('pointermove', function (e) { if (!st) return; var p = pt(e); st.pts.push(p); if (st.q && performance.now() - st.t > 300) api.drop(st.q, p[0], p[1]); else if (mode !== 'line') api.swipe(st.pts[Math.max(0, st.pts.length - 6)][0], st.pts[Math.max(0, st.pts.length - 6)][1], p[0], p[1]); }, true);
    doc.addEventListener('pointerup', function () { if (st && mode === 'line') { if (api.showerLine(st.pts)) { mode = ''; bar(); } } st = null; }, true);
    doc.addEventListener('pointercancel', function () { st = null; }, true);
  });
  // ---- one small chip opens the extra controls
  var open = false;
  function items() { var l = []; if (lv('a4') >= 2) l.push(['Shower line', 'line']); if (lv('a5') >= 3) l.push(['Replay shot', 'replay']); if (lv('a6') >= 2) l.push(['Marker', 'mark']); return l; }
  function bar() {
    var b = D.getElementById('r427Bar'); if (!b) return; b.textContent = '';
    function btn(t, fn) { var k = el('button', t); k.type = 'button'; k.style.cssText = 'min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 11px Sora,system-ui,sans-serif;padding:0 12px;box-shadow:0 0 10px rgba(255,255,255,.2)'; k.onclick = fn; b.appendChild(k); }
    if (open) items().forEach(function (i) { btn(i[0] + (mode === i[1] ? ' •' : ''), function () { if (i[1] === 'replay') api.replay(); else mode = mode === i[1] ? '' : i[1]; bar(); }); });
    btn(open ? '×' : 'Moves', function () { open = !open; if (!open) mode = ''; bar(); });
  }
  function chip() { var b = D.getElementById('r427Bar'), has = items().length; if (!has) { if (b) b.remove(); open = false; mode = ''; return; } if (b) return; b = el('div'); b.id = 'r427Bar'; b.style.cssText = 'position:fixed;z-index:2147483100;display:flex;gap:6px;' + (innerWidth <= 820 ? 'left:8px;top:calc(env(safe-area-inset-top) + 364px)' : 'right:14px;bottom:408px'); D.body.appendChild(b); bar(); }
})();
