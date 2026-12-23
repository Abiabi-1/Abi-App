// ===== Round 312 (stage 3e): moon skills from the tree: Link lines (m2), Moonlet fling (m4), Lasso (m5), Deflector (m6). Own canvas #r312Lk (hub, z 7), engine access through hubR269a (raw moonlets, launch) and hubR312u. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312mx || !U) return;
  var cv = null, cx = null, pulses = [], chain = [], lasso = null, lassoOn = false, lastHit = 0, defCd = new WeakMap(), fade = [];
  function orb() { return U.mls().filter(function (m) { return m && m.mode === 'orbit' && m.vis > 0.5 && isFinite(m.x) && isFinite(m.y); }); }
  function ensure() { if (!cv) { cv = U.canvas('r312Lk', 7); cx = cv.getContext('2d'); } }
  function line(a, b, al, w) { cx.strokeStyle = 'rgba(' + U.col() + ',' + al + ')'; cx.lineWidth = w || 1.2; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
  var tickN = 0, pulseT = 0;
  function frame(dt, now) {
    var l2 = U.lv('m2'), l6 = U.lv('m6'); if (!l2 && !l6 && !lasso && !fade.length && !pulses.length && !chain.length) return true; var ms = orb(), a = U.ast();
    if (l6 && a && a.mode === 'fly') deflect(a, ms, now, l6);
    if (!l2 && !lasso && !fade.length && !pulses.length) return true;
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight);
    if (l2 && ms.length >= 2) {
      var s = ms.slice().sort(function (p, q) { return Math.atan2(p.y - ms[0].y, p.x - ms[0].x) - Math.atan2(q.y - ms[0].y, q.x - ms[0].x); }), n = s.length, closed = l2 >= 3;
      for (var i = 0; i < n - (closed ? 0 : 1); i++) line(s[i], s[(i + 1) % n], closed ? .34 : .2, closed ? 1.6 : 1.1);
      if (closed && n >= 3) { cx.fillStyle = 'rgba(' + U.col() + ',.05)'; cx.beginPath(); cx.moveTo(s[0].x, s[0].y); for (i = 1; i < n; i++) cx.lineTo(s[i].x, s[i].y); cx.closePath(); cx.fill(); }
      pulseT += dt; if (pulseT > 2.6 && n >= 2) { pulseT = 0; pulses.push({ i: Math.floor(Math.random() * (n - 1)), t: 0 }); }
      for (var j = pulses.length - 1; j >= 0; j--) { var p = pulses[j]; p.t += dt / 0.9; var A = s[p.i % n], B = s[(p.i + 1) % n]; if (p.t >= 1 || !A || !B) { pulses.splice(j, 1); continue; } var x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t; cx.fillStyle = 'rgba(255,240,225,.9)'; cx.beginPath(); cx.arc(x, y, 2.6, 0, 6.283); cx.fill(); }
      // chain reaction (II+): a hit on one moonlet rings the next ones along the links
      if (l2 >= 2 && a && a.mode === 'fly' && now - lastHit > 1200) for (i = 0; i < n; i++) if (Math.hypot(a.x - s[i].x, a.y - s[i].y) < 44) { lastHit = now; for (var k = 1; k < n; k++) chain.push({ m: s[(i + k) % n], at: now + k * 160 }); break; }
    }
    for (j = chain.length - 1; j >= 0; j--) if (now >= chain[j].at) { try { W.hubR269a.ringMl(chain[j].m); } catch (e) {} chain.splice(j, 1); }
    if (lasso && lasso.pts.length > 1) { cx.strokeStyle = 'rgba(' + U.col() + ',.8)'; cx.lineWidth = 2; cx.lineJoin = 'round'; cx.beginPath(); lasso.pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.stroke(); }
    for (j = fade.length - 1; j >= 0; j--) { var f = fade[j]; f.a -= dt * 2.2; if (f.a <= 0) { fade.splice(j, 1); continue; } cx.strokeStyle = 'rgba(' + U.col() + ',' + f.a + ')'; cx.lineWidth = 2; cx.beginPath(); f.pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.closePath(); cx.stroke(); }
    return true;
  }
  function deflect(a, ms, now, l) {
    ms.forEach(function (m) { var d = Math.hypot(a.x - m.x, a.y - m.y); if (d > 46 || d < 1) return; var c = defCd.get(m); if (c && now - c < 300) return; var nx = (a.x - m.x) / d, ny = (a.y - m.y) / d, dot = a.vx * nx + a.vy * ny; if (dot >= 0) return; defCd.set(m, now);
      var k = l >= 2 ? 1.25 : 1; a.vx = (a.vx - 2 * dot * nx) * k; a.vy = (a.vy - 2 * dot * ny) * k; a.x = m.x + nx * 48; a.y = m.y + ny * 48;
      try { W.hubR269a.ringMl(m); } catch (e) {} if (l >= 3) { a.fire = 1; try { W.hubR312mt && W.hubR312mt.fx(a.x, a.y, 14, true); } catch (e) {} } });
  }
  U.add(function (dt, now) { frame(dt, now); return true; });
  // ---- buttons: fling (m4) and lasso (m5) ----
  function mkBtn(id, title, svg, bottom) { var b = D.createElement('button'); b.id = id; b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.style.cssText = 'position:fixed;right:14px;bottom:' + bottom + 'px;z-index:60;width:40px;height:40px;border-radius:50%;border:0;background:#050505;color:rgba(var(--t2-rgb,255,200,205),.9);display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 16px rgba(var(--t2-rgb,255,200,205),.35)'; b.innerHTML = svg; D.body.appendChild(b); return b; }
  var fl = null, ls = null;
  function paintBtns() {
    if (!fl) { fl = mkBtn('r312Fl', 'Fling moonlets at the moon', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="18" r="3"/><path d="M9 15l9-9M13 6h5v5"/></svg>', 150); fl.addEventListener('click', fling); }
    if (!ls) { ls = mkBtn('r312Ls', 'Lasso: draw a loop round moonlets', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="9" rx="8" ry="5"/><path d="M8 13c-2 3-1 6 2 7"/></svg>', 200); ls.addEventListener('click', function () { lassoOn = !lassoOn; ls.style.boxShadow = lassoOn ? '0 0 22px rgba(var(--t2-rgb,255,200,205),.9)' : ''; }); }
    var t = !!U.mls().length; fl.style.display = U.lv('m4') && t ? 'flex' : 'none'; ls.style.display = U.lv('m5') && t ? 'flex' : 'none'; if (!U.lv('m5')) lassoOn = false;
  }
  setInterval(paintBtns, 1000);
  function toward(b, x, y, sp) { var dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy) || 1; try { W.hubR269a.launch(b, dx / d * sp, dy / d * sp, 0, false); } catch (e) {} }
  function fling() { var l = U.lv('m4'), n = [0, 1, 2, 99][l], d = U.disc(), ms = orb(); if (!l || !d) return 0; var fo = ''; try { fo = (JSON.parse(localStorage.getItem('hub_r364_cfg') || '{}') || {}).fo || ''; } catch (e) {} if (fo) ms = ms.slice(), fo === 'near' ? ms.sort(function (p, q) { return Math.hypot(p.x - d.x, p.y - d.y) - Math.hypot(q.x - d.x, q.y - d.y); }) : fo === 'far' ? ms.sort(function (p, q) { return Math.hypot(q.x - d.x, q.y - d.y) - Math.hypot(p.x - d.x, p.y - d.y); }) : fo === 'rand' && ms.sort(function () { return Math.random() - .5; }); ms.slice(0, n).forEach(function (m, i) { toward(m, d.x, d.y, 900 + i * 120); }); return Math.min(n, ms.length); }
  // lasso gesture (capture phase so the slingshot / portal listeners do not see it)
  function inPoly(p, poly) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }
  function endLasso() {
    var L = lasso; lasso = null; if (!L || L.pts.length < 8) return 0; fade.push({ pts: L.pts.slice(), a: 1 }); var cap = [0, 1, 3, 99][U.lv('m5')], got = orb().filter(function (m) { return inPoly(m, L.pts); }).slice(0, cap), a = U.ast(), d = U.disc();
    if (U.lv('m5') >= 3 && got.length && W.hubR404ls && W.hubR404ls.hold(got, toward)) return got.length; got.forEach(function (m, i) { var tgt = a && a.mode === 'fly' ? a : d; if (tgt) toward(m, tgt.x, tgt.y, 1000 + i * 100); }); return got.length;
  }
  U.wire(function (doc, ofs) {
    if (doc.__r312lsw) return; doc.__r312lsw = 1;
    doc.addEventListener('pointerdown', function (e) { if (!lassoOn || e.button > 0 || (U.inUi(e.target) && e.target.id !== 'r312Ls' && false)) return; if (U.inUi(e.target)) return; var o = ofs(); lasso = { pts: [{ x: e.clientX + o[0], y: e.clientY + o[1] }], id: e.pointerId }; e.stopPropagation(); e.preventDefault(); }, true);
    doc.addEventListener('pointermove', function (e) { if (!lasso) return; var o = ofs(); lasso.pts.push({ x: e.clientX + o[0], y: e.clientY + o[1] }); if (lasso.pts.length > 300) lasso.pts.shift(); e.stopPropagation(); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { doc.addEventListener(n, function (e) { if (lasso) { e.stopPropagation(); endLasso(); } }, true); });
  });
  W.hubR312mx = { lassoPts: function () { return lasso && lasso.pts ? lasso.pts : null; }, fling: fling, lasso: function (poly) { lasso = { pts: poly }; return endLasso(); }, links: function () { return orb().length; }, deflect: function () { var a = U.ast(); if (a) deflect(a, orb(), performance.now(), U.lv('m6')); } };
})();
