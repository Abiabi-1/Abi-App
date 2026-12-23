// ===== Round 312 (stage 3c): rocket skills from the tree, drawn on the hub on top of the real rocket flight: Wingmen (r4), Missiles (r5), Landing flag (r6). The real rocket path (orbit engine in Day End) is not changed; these are added on top. =====
(function () {
  var W = window, D = document; if (W.hubR312rk) return;
  var cv = null, cx = null, raf = 0, last = 0, A = [], F = [], FL = null, CAP = 70, slow = 0;
  function lv(i) { try { return W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function col() { try { return getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb').trim() || '255,170,120'; } catch (e) { return '255,170,120'; } }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Rk'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); size(); W.addEventListener('resize', size); }
  function size() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function kick() { ensure(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function moonPt() { try { var f = D.getElementById('fDay'), d = f.contentDocument, e = d.getElementById('countdownWrap') || d.getElementById('moonCv'), r = e.getBoundingClientRect(), fr = f.getBoundingClientRect(); if (r.width < 5) return headerMoon(); var x = fr.left + r.left + r.width / 2, y = fr.top + r.top + r.height / 2; if (y < -50 || y > innerHeight + 50) return null; return { x: x, y: y, R: Math.min(r.width, r.height) / 2 }; } catch (e) { return null; } }
  // phone: the Day End moon box is hidden there, the moon is the big one in the header; aim at its visible lower part
  function headerMoon() { try { var h = W.hubR191; if (!D.documentElement.classList.contains('r191') || !h || !h.on()) return null; var g = h.geo(); return { x: g.W / 2, y: Math.max(50, g.cy + g.R - 50), R: 50 }; } catch (e) { return null; } }
  function toHub(p) { try { var f = D.getElementById('fDay').getBoundingClientRect(); return { x: f.left + p.x, y: f.top + p.y }; } catch (e) { return p; } }
  function ck() { try { var o = JSON.parse(localStorage.getItem('hub_r364_cfg') || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }   // R364: wingman formation + missile side (device-local); defaults = the original behaviour
  function wing(from, mp, n, dur) {
    var fm = ck().form || 'line';
    for (var i = 0; i < n && A.length < CAP; i++) { var c0 = (i - (n - 1) / 2), off = c0 * 34, dl = 0; if (fm === 'vee') dl = Math.abs(c0) * 0.14; else if (fm === 'file') { off = 0; dl = i * 0.16; } else if (fm === 'wide') off = c0 * 68; var o2 = null; try { o2 = W.hubR405 ? W.hubR405.form2(c0, i, n) : null; } catch (e5) {} var sp = 0; try { sp = W.hubR405 ? W.hubR405.split(c0, i, n) : 0; } catch (e10) {} A.push({ k: 'w', sp: sp, x0: from.x, y0: from.y, tx: mp.x, ty: mp.y, o: off, o2: o2, t: -dl, T: dur, tr: [] }); }   /* R405: o2 = second in-flight formation */
  }
  function missiles(mp, n) {
    var sd = ck().side || 'both';
    for (var i = 0; i < n && A.length < CAP; i++) { var left = sd === 'left' ? true : sd === 'right' ? false : i % 2 === 0, x0 = left ? -20 : innerWidth + 20, y0 = innerHeight * (0.55 + Math.random() * .4), vx0 = left ? 340 : -340, vy0 = -240; if (sd === 'bottom') { x0 = innerWidth * (0.2 + 0.6 * (i + 0.5) / n); y0 = innerHeight + 20; vx0 = 0; vy0 = -420; } var tg = mp; if (ck().tgt === 'moonlets') { try { var ml = W.hubR312u.mls(); if (ml && ml.length) { var q = ml[i % ml.length]; tg = { x: q.x, y: q.y, R: 18 }; } } catch (e9) {} } try { var q5 = W.hubR405 ? W.hubR405.aim(tg, i, n) : null; if (q5) tg = q5; } catch (e6) {}   /* R405: tapped target + converge / spread */ A.push({ k: 'm', x: x0, y: y0, vx: vx0, vy: vy0, tx: tg.x, ty: tg.y, R: tg.R, w: i * 0.09, tr: [], L: 0 }); }
    try { W.hubR405 && W.hubR405.sync(A.slice(-n)); } catch (e8) {}   /* R405: coordinated arrival */
  }
  function boom(x, y, n) { for (var i = 0; i < n && F.length < 140; i++) { var a = Math.random() * 6.283, s = 60 + Math.random() * 240; F.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0, L: .4 + Math.random() * .5, r: 1 + Math.random() * 1.6 }); } }
  function flag(mp) { var a = -2.2 + Math.random() * 0.5; FL = { x: mp.x + Math.cos(a) * mp.R, y: mp.y + Math.sin(a) * mp.R, a: a, t0: performance.now(), pulse: 0 }; kick(); }
  function step(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; if (dt * 1000 > 28) slow++; else slow = Math.max(0, slow - 1); if (slow > 20) { CAP = 24; A.length = Math.min(A.length, 12); F.length = Math.min(F.length, 30); slow = 0; }
    var c = col(); cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = A.length - 1; i >= 0; i--) { var p = A[i];
      if (p.k === 'w') { p.t += dt; if (p.t < 0) continue; var u = Math.min(1, p.t / p.T), e = 1 - Math.pow(1 - u, 3), mx = (p.x0 + p.tx) / 2, my = Math.min(p.y0, p.ty) - 140; var x = (1 - e) * (1 - e) * p.x0 + 2 * (1 - e) * e * mx + e * e * p.tx, y = (1 - e) * (1 - e) * p.y0 + 2 * (1 - e) * e * my + e * e * p.ty; var oo, dx = 2 * (1 - e) * (mx - p.x0) + 2 * e * (p.tx - mx), dy = 2 * (1 - e) * (my - p.y0) + 2 * e * (p.ty - my), an = Math.atan2(dy, dx), oo = p.o2 == null ? p.o : p.o + (p.o2 - p.o) * Math.max(0, Math.min(1, (u - .4) / .3)), sd = oo * (1 - u * .6) + (p.sp || 0) * Math.sin(Math.PI * u), nx = -Math.sin(an) * sd, ny = Math.cos(an) * sd; x += nx; y += ny;
        p.tr.push(x, y); if (p.tr.length > 18) p.tr.splice(0, 2); var ow = false; try { ow = W.hubR405 && W.hubR405.trail(cx, p.tr, 26, p.t); } catch (e11) {} if (!ow) trail(p.tr, c, 2); var hd = false; try { hd = W.hubR405 && W.hubR405.hull(cx, x, y, an, .8, 26, p.t); } catch (e7) {} if (!hd) glyph(x, y, an, c, .55);   /* R405: wingmen wear the equipped rocket look */ if (u >= 1) { boom(x, y, 6); A.splice(i, 1); } }
      else { if (p.w > 0) { p.w -= dt; continue; } p.L += dt; var dx2 = p.tx - p.x, dy2 = p.ty - p.y, d = Math.hypot(dx2, dy2) || 1, sp = Math.hypot(p.vx, p.vy), want = Math.min(900, 360 + p.L * 500), ax = dx2 / d * want, ay = dy2 / d * want; p.vx += (ax - p.vx) * Math.min(1, dt * 3); p.vy += (ay - p.vy) * Math.min(1, dt * 3); p.x += p.vx * dt; p.y += p.vy * dt; p.tr.push(p.x, p.y); if (p.tr.length > 22) p.tr.splice(0, 2); trail(p.tr, c, 2.4); glyph(p.x, p.y, Math.atan2(p.vy, p.vx), c, .8);
        if (d < p.R * .92 || p.L > 4) { boom(p.x, p.y, 9); A.splice(i, 1); } } }
    for (var j = F.length - 1; j >= 0; j--) { var f = F[j]; f.l += dt; if (f.l > f.L) { F.splice(j, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .96; f.vy *= .96; cx.fillStyle = 'rgba(' + c + ',' + (1 - f.l / f.L) + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); }
    if (FL) { var age = (now - FL.t0) / 1000; var mp = moonPt(); if (age > 14 || !mp) { FL = null; } else { var fx = mp.x + Math.cos(FL.a) * mp.R, fy = mp.y + Math.sin(FL.a) * mp.R, al = age < .6 ? age / .6 : age > 12 ? Math.max(0, (14 - age) / 2) : 1; FL.x = fx; FL.y = fy; cx.globalAlpha = al; cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(fx, fy); cx.lineTo(fx + Math.cos(FL.a) * 22, fy + Math.sin(FL.a) * 22); cx.stroke(); var tx = fx + Math.cos(FL.a) * 22, ty = fy + Math.sin(FL.a) * 22; cx.fillStyle = 'rgba(' + c + ',.95)'; cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(tx + 14, ty + 4 + Math.sin(now / 160) * 2); cx.lineTo(tx, ty + 9); cx.closePath(); cx.fill(); if (FL.pulse > 0) { FL.pulse -= dt; cx.strokeStyle = 'rgba(' + c + ',' + FL.pulse + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(fx, fy, 60 * (1.4 - FL.pulse), 0, 6.283); cx.stroke(); } cx.globalAlpha = 1; } }
    if (A.length || F.length || FL) raf = requestAnimationFrame(step); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function trail(t, c, w) { cx.lineCap = 'round'; cx.lineWidth = w; for (var k = 2; k < t.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / t.length * .55) + ')'; cx.beginPath(); cx.moveTo(t[k - 2], t[k - 1]); cx.lineTo(t[k], t[k + 1]); cx.stroke(); } }
  function glyph(x, y, a, c, al) { cx.save(); cx.translate(x, y); cx.rotate(a); cx.fillStyle = 'rgba(255,235,220,' + al + ')'; cx.beginPath(); cx.moveTo(8, 0); cx.lineTo(-5, -3.5); cx.lineTo(-3, 0); cx.lineTo(-5, 3.5); cx.closePath(); cx.fill(); cx.restore(); }
  // flag tap = meteor pulse (level II)
  D.addEventListener('pointerdown', function (e) { if (!FL || lv('r6') < 2) return; if (Math.hypot(e.clientX - FL.x, e.clientY - FL.y) < 34) { FL.pulse = 1; try { W.hubR312mt && W.hubR312mt.reset() && 0; W.hubR312mt && W.hubR312mt.shower(FL.x, FL.y - 60, 8, false); if (lv('r6') >= 3 && W.hubR312po && W.hubR312po.place) W.hubR312po.place("o", FL.x, FL.y - 40); } catch (e0) {} kick(); } }, true);
  function launched(o, mp0) {
    var mp = moonPt(); if (!mp) return; var from = o && o.from ? toHub(o.from) : { x: innerWidth / 2, y: innerHeight - 40 };
    var w = [0, 1, 3, 3][lv('r4')]; if (w) wing(from, mp, w, 1.6);
    if (lv('r4') >= 3) setTimeout(function () { try { var ms = W.hubR312u.mls(); ms.slice(0, 3).forEach(function (m) { if (A.length < CAP) A.push({ k: 'm', x: mp.x, y: mp.y, vx: 0, vy: -200, tx: m.x, ty: m.y, R: 18, w: 0, tr: [], L: 0 }); }); } catch (e) {} }, 1500);
    var m = [0, 2, 4, 8][lv('r5')]; if (m) missiles(mp, m);
    if (m || w) kick();
    try { W.hubR312ab && W.hubR312ab.ev('launch', mp.x, mp.y); } catch (e) {}
  }
  function landed() { var mp = moonPt(); try { mp && W.hubR312ab && W.hubR312ab.ev('land', mp.x, mp.y); } catch (e) {} if (lv('r6') < 1) return; if (mp) flag(mp); }
  function hook() {
    try { var f = D.getElementById('fDay'), w = f && f.contentWindow, r = w && w.__r258; if (!r || r.__r312) return; r.__r312 = 1; var g = r.go;
      r.go = function (o) { var ok = g.apply(this, arguments); if (ok) { try { launched(o); setTimeout(landed, 2800); } catch (e) {} } return ok; }; } catch (e) {}
  }
  hook(); setInterval(hook, 2000);
  W.hubR312rk = { moon: moonPt, flagAt: function () { return FL; }, bodies: function () { return A; }, launched: launched, landed: landed, count: function () { return A.length; }, flag: function () { return !!FL; }, hook: hook };
})();
