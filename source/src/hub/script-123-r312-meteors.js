// ===== Round 312 (stage 3b): Meteor call (tree a4) = hold a spot for 0.7 s on empty page area, a meteor shower lands there (6 / 12 / 18 rocks, level III chains a second shower). Exit shower (tree p5) = sparks / rocks / meteors leave a portal exit. Own canvas, hard cap, safety stop. =====
(function () {
  var W = window, D = document; if (W.hubR312mt) return;
  var cv = null, cx = null, raf = 0, last = 0, P = [], F = [], CAP = 90, slow = 0, cdT = 0, HOLD = 700;
  function lv(id) { try { return W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function col() { try { var c = getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb').trim(); return c || '255,170,120'; } catch (e) { return '255,170,120'; } }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Mt'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); size(); W.addEventListener('resize', size); }
  function size() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function kick() { ensure(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function rock(tx, ty, delay, big) { if (P.length >= CAP) return; var a = -0.9 - Math.random() * 0.5, sp = 900 + Math.random() * 500, d = 520 + Math.random() * 380; P.push({ x: tx - Math.cos(a) * d * -1 * -1, y: ty - Math.sin(a) * d, tx: tx, ty: ty, vx: Math.cos(a) * -sp * -1, vy: Math.sin(a) * -sp * -1, w: delay, r: big ? 5 : 3 + Math.random() * 2, trail: [], a: a, sp: sp, d: d }); }
  function shower(x, y, n, chain) {
    for (var i = 0; i < n; i++) { var jx = x + (Math.random() - .5) * 120, jy = y + (Math.random() - .5) * 60; var ang = 1.15 + Math.random() * .3, sp = 1100 + Math.random() * 500, dist = 500 + Math.random() * 400; if (P.length < CAP) P.push({ tx: jx, ty: jy, x: jx - Math.cos(ang) * dist, y: jy - Math.sin(ang) * dist, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, w: i * 0.06, r: 2.5 + Math.random() * 2.5, trail: [] }); }
    if (chain) { var cp = W.hubR404mc ? W.hubR404mc.plan(x, y) : null; var nx = cp ? cp.x : x + (Math.random() < .5 ? -1 : 1) * 160, ny = cp ? cp.y : y - 40; if (W.hubR404mc) W.hubR404mc.rec(x, y, nx, ny); setTimeout(function () { shower(nx, ny, Math.round(n * .6), false); }, 900); }
    kick();
  }
  function boom(x, y, n, rocks) { for (var i = 0; i < n && F.length < 160; i++) { var a = Math.random() * 6.283, s = 80 + Math.random() * 260; F.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, l: 0, L: 0.5 + Math.random() * .5, r: rocks ? 2 + Math.random() * 2 : 1.2 + Math.random() }); } }
  function step(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; if (dt * 1000 > 28) slow++; else slow = Math.max(0, slow - 1); if (slow > 20) { CAP = 30; P.length = Math.min(P.length, 20); F.length = Math.min(F.length, 40); slow = 0; }
    var c = col(); cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; if (p.w > 0) { p.w -= dt; continue; } p.trail.push(p.x, p.y); if (p.trail.length > 16) p.trail.splice(0, 2); p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y >= p.ty) { boom(p.tx, p.ty, 7, true); P.splice(i, 1); continue; }
      cx.lineWidth = p.r; cx.lineCap = 'round'; for (var k = 2; k < p.trail.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / p.trail.length * .6) + ')'; cx.beginPath(); cx.moveTo(p.trail[k - 2], p.trail[k - 1]); cx.lineTo(p.trail[k], p.trail[k + 1]); cx.stroke(); }
      cx.fillStyle = '#ffe9d0'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
    for (var j = F.length - 1; j >= 0; j--) { var f = F[j]; f.l += dt; if (f.l > f.L) { F.splice(j, 1); continue; } f.vy += 400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; cx.fillStyle = 'rgba(' + c + ',' + (1 - f.l / f.L) + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); }
    if (P.length || F.length) raf = requestAnimationFrame(step); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function call(x, y) { var l = lv('a4'); if (!l) return false; var n = performance.now(); if (n - cdT < 8000) return false; cdT = n; shower(x, y, [0, 6, 12, 18][l], l >= 3); return true; }
  function exit(x, y) { var l = lv('p5'); if (!l) return; if (l === 1) boom(x, y, 16, false); else if (l === 2) boom(x, y, 14, true); else { boom(x, y, 14, true); var dr = false; try { dr = W.hubR404ex && W.hubR404ex.run(x, y); } catch (e0) {} if (!dr) shower(x, y + 8, 4, false); } kick(); }
  // hold detection (hub + frames)
  function inUi(t) { return t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],#r312Shop,#r312Pg,#r269Ast,#r270Lay,.r270-ml,#r191Moon,.entry,.hour-head'); }
  function wire(doc, ofs) {
    if (doc.__r312mt) return; doc.__r312mt = 1; var h = null;
    function cancel() { if (h) { clearTimeout(h.t); h = null; } }
    doc.addEventListener('pointerdown', function (e) { cancel(); if (!lv('a4') || e.button > 0 || inUi(e.target)) return; var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1]; h = { x: e.clientX, y: e.clientY, t: setTimeout(function () { h = null; if (call(x, y) && navigator.vibrate) { try { navigator.vibrate(18); } catch (e0) {} } }, HOLD) }; }, true);
    doc.addEventListener('pointermove', function (e) { if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 12) cancel(); }, true);
    ['pointerup', 'pointercancel', 'scroll'].forEach(function (n) { doc.addEventListener(n, cancel, true); });
  }
  function wireAll() { wire(D, function () { return [0, 0]; }); ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.body && !d.__r312mt) wire(d, function () { var r = f.getBoundingClientRect(); return [r.left, r.top]; }); } catch (e) {} }); }
  wireAll(); setInterval(wireAll, 2000);
  W.hubR312mt = { fx: function (x, y, n, rocks) { boom(x, y, n, rocks); kick(); }, call: call, exit: exit, shower: shower, count: function () { return P.length + F.length; }, reset: function () { cdT = 0; } };
})();
