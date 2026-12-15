// ===== Round 270: the asteroid now travels a wide path - behind the moon, out at the side, across the screen below the header, behind the moon again; moonlets (one per goal hour) orbit closer in. Both live in the layer #r270Lay above the page. =====
// ===== Round 272: flick (swipe on the asteroid / a moonlet / the moon rim), throw the asteroid at the moon, near miss + chain reaction, heat towards the goal, capture + goal wave for moonlets, haptics + sound. None of it is switched off by Reduce Motion. =====
// ===== Round 269: phone only - the Day End entry counter is a small asteroid that orbits the header moon; tap = card with the counts; when the card closes it crashes into the moon =====
// Lives in the hub window (the header moon is here). Counts come from the Day End frame (__r268.counts), the crash is drawn by the frame's orbit engine (__r258.meteor). Hidden everywhere except while the phone look is on and Day End is shown.
(function () {
  'use strict';
  if (window.hubR269a) return;
  var D = document, bo = 0, aW = null, nearAt = {}, swallow = 0, lastLive = 0, bootAt = 0, mlPrev = -1, ratio = 0, ratioAt = 0, warmCss = '', warmAt = 0, hapOn = null, wasFast = false, rcv = null, rcx = null, rot = Math.random() * 6.283, tcv = null, tcx = null, parts = [], tHad = false, colAt = 0, COLS = null, heat = 0, lay = null, mls = [], mlN = 0, ast = null, card = null, num = null, raf = 0, th = Math.random() * 6.283, cur = 0.15, last = 0, hold = false, gone = false, isOpen = false, openAt = 0, closeT = 0, lastTxt = '', lastTxtAt = 0;
  var SP = 0.15, SKS = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'], LAB = { tasks: 'Tasks', calls: 'Calls', whatsapp: 'WhatsApp', tickets: 'Tickets', other: 'Other' }, VAR = { tasks: '--green', calls: '--accent', whatsapp: '--amber', tickets: '--purple', other: '--pink' }, FALL = { tasks: '#4ade80', calls: '#e12a39', whatsapp: '#fbbf24', tickets: '#a78bfa', other: '#ec4899' };
  function R() { return window.hubR191; }
  function fr() { return D.getElementById('fDay'); }
  function fw() { try { return fr().contentWindow; } catch (e) { return null; } }
  function active() { try { var h = R(), f = fr(); return !!(h && h.on && h.on() && h.lane && f && f.offsetParent && !D.hidden); } catch (e) { return false; } }
  function metOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.met !== false; } catch (e) { return true; } }
  function colour(w, k) { var v = ''; try { v = w.getComputedStyle(w.document.documentElement).getPropertyValue(VAR[k]).trim(); } catch (e) {} return v || FALL[k]; }
  // ---------- R272: flick ----------
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function hap(n) { try { if (window.hubHaptic) window.hubHaptic(n); } catch (e) {} }
  function sfx(k, v) { try { var w = fw(); if (w && w.__r258 && w.__r258.sfx) w.__r258.sfx(k, v); } catch (e) {} }
  function boostFrom(t, vx, vy) {   // angular kick on an orbit x = cos t, y = sin t from a swipe (px/s)
    var d = Math.sin(t), c = Math.cos(t), b; if (Math.abs(vx) >= Math.abs(vy) && Math.abs(d) > 0.3) b = -sgn(vx) * sgn(d) * Math.abs(vx) / 260; else b = sgn(vy) * sgn(c) * Math.abs(vy) / 260; return cl(b, -2.2, 2.2);
  }
  function drag(el, who, onTap) {   // tap (moved < 8 px) = onTap, swipe = flick of this object
    var st = null;
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); st = { x: e.clientX, y: e.clientY, s: [{ x: e.clientX, y: e.clientY, t: performance.now() }] }; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    el.addEventListener('pointermove', function (e) { if (!st) return; st.s.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (st.s.length > 8) st.s.shift(); });
    function up(e, cancel) {
      if (!st) return; var s0 = st; st = null; try { el.releasePointerCapture(e.pointerId); } catch (x) {} if (cancel) return;
      var dist = Math.hypot(e.clientX - s0.x, e.clientY - s0.y); if (dist < 8) { onTap(); return; }
      var now = performance.now(), sm = s0.s.filter(function (q) { return now - q.t < 110; }); if (sm.length < 2) sm = s0.s.slice(-2); var a = sm[0], b = sm[sm.length - 1], dt = Math.max(0.016, (b.t - a.t) / 1000);
      flick(who(), (b.x - a.x) / dt, (b.y - a.y) / dt);
    }
    el.addEventListener('pointerup', function (e) { up(e, false); }); el.addEventListener('pointercancel', function (e) { up(e, true); });
  }
  function flick(who, vx, vy) {
    var sp = Math.hypot(vx, vy); if (sp < 120) return; var w = fw();
    if (who === 'ast') {
      if (isOpen || gone) return;
      // throw: a fast flick straight at the moon = the meteor crash
      try { var ln = R().lane(0), r = ast.getBoundingClientRect(), tx = ln.disc.x - (r.left + r.width / 2), ty = ln.disc.y - (r.top + r.height / 2), tl = Math.hypot(tx, ty) || 1, cs = (vx * tx + vy * ty) / (sp * tl);
        if (sp > 520 && cs > 0.82 && metOn() && w && w.__r258 && w.__r258.meteor && !(w.__r126 && w.__r126.active && w.__r126.active())) { hap(14); sfx('whoosh', 1); bo = 0; fire(); return; } } catch (e) {}
      bo = cl(bo + boostFrom(th, vx, vy), -2.2, 2.2); hap(4); sfx('whoosh', Math.min(1, sp / 1400)); return;
    }
    var m = who; m.bo = cl((m.bo || 0) + boostFrom(m.th, vx, vy), -2.2, 2.2); hap(4); sfx('whoosh', Math.min(1, sp / 1400));
  }
  // swipe along the header moon = spin all the moonlets like a wheel
  (function () {
    var st = null;
    D.addEventListener('pointerdown', function (e) {
      try { if (!active() || !mls.length) return; var ln = R().lane(0); if (e.clientY > ln.hm || e.clientY < 0) return; if (e.target.closest && e.target.closest('#r269Ast,.r270-ml,#r191Menu,#r191Search,.r191-pill,#r191Clk,button,a,input,select,textarea')) return;
        st = { x: e.clientX, y: e.clientY, t: performance.now(), s: [{ x: e.clientX, t: performance.now() }] }; } catch (x) { st = null; }
    }, true);
    D.addEventListener('pointermove', function (e) { if (!st) return; st.s.push({ x: e.clientX, t: performance.now() }); if (st.s.length > 8) st.s.shift(); }, true);
    function end(e, cancel) {
      if (!st) return; var s0 = st; st = null; if (cancel) return; var dx = e.clientX - s0.x, dy = e.clientY - s0.y; if (Math.abs(dx) < 24 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      var now = performance.now(), sm = s0.s.filter(function (q) { return now - q.t < 130; }); if (sm.length < 2) sm = s0.s.slice(-2); var a = sm[0], b = sm[sm.length - 1], vx = (b.x - a.x) / Math.max(0.016, (b.t - a.t) / 1000); if (Math.abs(vx) < 160) return;
      var kk = -sgn(vx) * cl(Math.abs(vx) / 260, 0.4, 2.2); mls.forEach(function (m) { m.bo = cl((m.bo || 0) + kk, -2.2, 2.2); }); hap(4); sfx('whoosh', Math.min(1, Math.abs(vx) / 1400)); swallow = Date.now() + 450;
    }
    D.addEventListener('pointerup', function (e) { end(e, false); }, true); D.addEventListener('pointercancel', function (e) { end(e, true); }, true);
    D.addEventListener('click', function (e) { if (Date.now() < swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
  })();
  function build() {
    var mb = D.getElementById('r191Moon'); if (!mb) return false;
    if (!lay) { lay = D.createElement('div'); lay.id = 'r270Lay'; lay.setAttribute('aria-hidden', 'true'); D.body.appendChild(lay); }
    if (!ast) {
      ast = D.createElement('span'); ast.id = 'r269Ast'; ast.setAttribute('role', 'button'); ast.setAttribute('aria-label', 'Entries today – details'); ast.tabIndex = 0;
      ast.innerHTML = '<canvas width="56" height="52" aria-hidden="true"></canvas><b>0</b>'; num = ast.querySelector('b'); rcv = ast.querySelector('canvas'); rcx = rcv.getContext('2d');
      ['pointerdown', 'click', 'touchstart'].forEach(function (n) { ast.addEventListener(n, function (e) { e.stopPropagation(); }); });
      drag(ast, function () { return 'ast'; }, function () { if (window.hubHaptic) { try { window.hubHaptic(6); } catch (x) {} } toggle(); });
      ast.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    }
    if (ast.parentNode !== lay) lay.appendChild(ast); lay.style.display = 'block'; return true;
  }
  function counts() { try { var w = fw(); return w.__r268.counts(); } catch (e) { return null; } }
  function cardHtml(w) { var c = counts() || {}, n = 0; SKS.forEach(function (k) { n += c[k] || 0; }); return '<div class="rc-h"><span>Entries</span><b>' + n + '</b></div>' + SKS.map(function (k) { var col = colour(w, k); return '<div class="rc-r' + (c[k] ? '' : ' z') + '"><i style="background:' + col + ';box-shadow:0 0 6px ' + col + '"></i><span>' + LAB[k] + '</span><b>' + (c[k] || 0) + '</b></div>'; }).join(''); }
  function place() {
    if (!card || !ast) return; var r = ast.getBoundingClientRect(), vw = D.documentElement.clientWidth, cw = card.offsetWidth, ch = card.offsetHeight, cxp = r.left + r.width / 2, left = Math.max(6, Math.min(vw - cw - 6, cxp - cw / 2)), below = r.bottom + 10 + ch <= window.innerHeight - 4;
    card.style.left = left + 'px'; card.style.top = (below ? r.bottom + 10 : r.top - ch - 10) + 'px'; card.style.setProperty('--ax', Math.max(12, Math.min(cw - 12, cxp - left)) + 'px'); card.classList.toggle('above', !below);
  }
  function openCard() {
    clearTimeout(closeT); if (isOpen) return; var w = fw(); if (!w) return; isOpen = true; hold = true; openAt = Date.now();
    if (!card) { card = D.createElement('div'); card.id = 'r269Card'; card.setAttribute('role', 'tooltip'); D.body.appendChild(card); }
    card.innerHTML = cardHtml(w); card.style.display = 'block'; place(); void card.offsetWidth; card.classList.add('on');
    closeT = setTimeout(closeCard, 2800);
  }
  function fire() {
    try {
      var w = fw(); if (!metOn() || !w || !w.__r258 || !w.__r258.meteor || (w.__r126 && w.__r126.active && w.__r126.active()) || !ast) return;
      var r = ast.getBoundingClientRect(), ok = w.__r258.meteor({ x: r.left + r.width / 2, y: r.top + r.height / 2, onHit: function (aborted) { setTimeout(function () { gone = false; if (ast) ast.classList.remove('ra-gone'); }, aborted ? 0 : 700); if (!aborted) { try { R().burst(); } catch (e) {} } } });
      if (ok) { gone = true; ast.classList.add('ra-gone'); }
    } catch (e) {}
  }
  function closeCard() {
    clearTimeout(closeT); if (!isOpen) return; isOpen = false; hold = false; var long = Date.now() - openAt >= 500;
    if (card) { card.classList.remove('on'); setTimeout(function () { if (!isOpen && card) card.style.display = 'none'; }, 160); }
    if (long) fire();
  }
  function toggle() { if (isOpen) closeCard(); else openCard(); }
  D.addEventListener('pointerdown', function (e) { if (isOpen && ast && !ast.contains(e.target)) closeCard(); }, true);
  // R271: rough-stone asteroid. Drawn on a small canvas: the rock tumbles, the light (from the moon) stays put. Palette colours are read from the page.
  var RAD = [11, 9.4, 10.6, 12, 10, 8.8, 10.8, 12, 10.2, 9, 11.2, 10], CR = [[-3.2, -2.4, 2.7], [4, 3.2, 2.1], [-1.2, 5.4, 1.5], [3.4, -5, 1.3]], SPK = [[-6, 3], [6, -1.5], [1, -7], [-5, -5.5], [7, 5]];
  function cols() { var n = Date.now(); if (COLS && n - colAt < 2000) return COLS; colAt = n; var cs = getComputedStyle(D.documentElement), g = function (v, f) { var t = (cs.getPropertyValue(v) || '').trim().split(',').map(parseFloat); return t.length >= 3 && t.every(function (q) { return q === q; }) ? t : f; }; return (COLS = { t2: g('--t2-rgb', [254, 89, 104]), t3: g('--t3-rgb', [134, 10, 26]), t4: g('--t4-rgb', [255, 135, 145]) }); }
  function rgb(a, k, al) { return 'rgba(' + Math.round(a[0] * k) + ',' + Math.round(a[1] * k) + ',' + Math.round(a[2] * k) + ',' + al + ')'; }
  function rockPath(x, r) {
    var n = RAD.length, pts = []; for (var i = 0; i < n; i++) { var a = r + i / n * 6.2832; pts.push([Math.cos(a) * RAD[i], Math.sin(a) * RAD[i]]); }
    x.beginPath(); var m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2]; x.moveTo(m0[0], m0[1]);
    for (var j = 0; j < n; j++) { var p = pts[j], q = pts[(j + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } x.closePath();
  }
  function paintRock(lx, ly, crack) {   // (lx, ly) = unit vector from the rock towards the moon (the light)
    var x = rcx, C = cols(); x.setTransform(2, 0, 0, 2, 28, 26); x.clearRect(-14, -13, 28, 26);
    rockPath(x, rot); x.fillStyle = rgb(C.t3, 0.55, 1); x.fill();
    x.save(); rockPath(x, rot); x.clip();
    // craters + specks (they turn with the rock)
    var c = Math.cos(rot), s = Math.sin(rot);
    CR.forEach(function (q) { var px = q[0] * c - q[1] * s, py = q[0] * s + q[1] * c; x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.arc(px, py, q[2], 0, 6.2832); x.fill(); x.strokeStyle = rgb(C.t4, 1, 0.3); x.lineWidth = 0.7; x.beginPath(); x.arc(px - lx * 0.5, py - ly * 0.5, q[2], Math.atan2(ly, lx) - 1.1, Math.atan2(ly, lx) + 1.1); x.stroke(); });
    SPK.forEach(function (q) { var px = q[0] * c - q[1] * s, py = q[0] * s + q[1] * c; x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(px - 0.5, py - 0.5, 1, 1); });
    // fixed light: bright on the side that faces the moon, dark on the far side
    var g = x.createLinearGradient(lx * 12, ly * 12, -lx * 12, -ly * 12); g.addColorStop(0, rgb(C.t4, 1, 0.5 + 0.3 * heat)); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = g; x.fillRect(-14, -13, 28, 26);
    if (crack) { var pu = 0.65 + 0.35 * Math.sin(Date.now() / 260); x.save(); x.lineCap = 'round'; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 4; x.strokeStyle = rgb(C.t4, 1, pu.toFixed(2)); x.lineWidth = 0.9; CRK.forEach(function (ln2) { x.beginPath(); ln2.forEach(function (q, ix) { var px = q[0] * c - q[1] * s, py = q[0] * s + q[1] * c; if (ix) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke(); }); x.restore(); }
    x.restore();
    // rim light (not an outline): only on the lit side
    x.save(); rockPath(x, rot); var rg = x.createLinearGradient(lx * 12, ly * 12, -lx * 12, -ly * 12); rg.addColorStop(0, rgb(C.t2, 1, 0.85 + 0.15 * heat)); rg.addColorStop(0.55, rgb(C.t2, 1, 0)); x.strokeStyle = rg; x.lineWidth = 1.1; x.stroke(); x.restore();
  }
  function spawn(x, y, vx, vy, n, sc, life, col) { for (var i = 0; i < n; i++) if (parts.length < 160) parts.push({ x: x + (Math.random() - 0.5) * 5, y: y + (Math.random() - 0.5) * 5, vx: -vx * 0.18 + (Math.random() - 0.5) * 8, vy: -vy * 0.18 + (Math.random() - 0.5) * 8, a: 0, life: life * (0.7 + Math.random() * 0.6), s: (0.7 + Math.random() * 1.5) * sc, c: col || 0 }); }
  function spark(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = 40 + Math.random() * 90; if (parts.length < 160) parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, life: 0.4 + Math.random() * 0.4, s: 1 + Math.random() * 1.6, c: i % 2, hot: 1 }); } }
  function trail(dt, x, y, vx, vy, on, spin) {   // short fading dust behind the rock; longer and denser the faster it goes
    var sp = Math.hypot(vx, vy); if (on && sp > 10) { var k = 1 + Math.round(2 * spin) + (heat > 0 ? 1 : 0); if (Math.random() < 0.75) spawn(x, y, vx, vy, k, 1 + 0.8 * spin, 0.6 + 0.4 * spin, 0); }
    drawParts(dt);
  }
  function drawParts(dt) {
    if (!tcv) { if (!lay) return; tcv = D.createElement('canvas'); tcv.id = 'r271Tr'; tcv.setAttribute('aria-hidden', 'true'); tcv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'; lay.insertBefore(tcv, lay.firstChild); tcx = tcv.getContext('2d'); }
    var W = lay.clientWidth || 390, Hh = lay.clientHeight || 800; if (tcv.width !== W || tcv.height !== Hh) { tcv.width = W; tcv.height = Hh; }
    if (!parts.length) { if (tHad) { tcx.clearRect(0, 0, W, Hh); tHad = false; } return; }
    tHad = true; tcx.clearRect(0, 0, W, Hh); var C = cols();
    for (var j = parts.length - 1; j >= 0; j--) { var q = parts[j]; q.a += dt; if (q.a >= q.life) { parts.splice(j, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; if (q.hot) { q.vx *= 0.94; q.vy *= 0.94; } var f = 1 - q.a / q.life; tcx.fillStyle = rgb(q.c === 1 ? C.t4 : C.t2, 1, ((q.hot ? 0.85 : 0.42) * f).toFixed(3)); tcx.beginPath(); tcx.arc(q.x, q.y, q.s * (0.6 + 0.4 * f), 0, 6.2832); tcx.fill(); }
  }
  var mt = 0, rmAt = 0, rmV = false; function reduced() { var n = Date.now(); if (n - rmAt > 2000) { rmAt = n; try { rmV = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { rmV = false; } } return rmV; }
  var CRK = [[[-6, -1], [-2, 1], [1, 0], [5, 3]], [[1, 0], [2, -4], [4, -6]], [[-2, 1], [-4, 5]]];
  function flash(m) { m.el.classList.add('fl'); setTimeout(function () { m.el.classList.remove('fl'); }, 700); }
  function moonlets(N, ln, w, dt, ai) {   // R270: one moonlet per goal hour (max 6 drawn, the last one says how many more). R272: capture, goal wave, flick, near miss, chain reaction
    var hrs = []; try { hrs = w.__r258.goalHrs().slice(0, N); } catch (e) {} var now = Date.now(), live = 0; try { live = w.__r258.active() > 0; } catch (e) {} if (live) lastLive = now;
    var n = hrs.length, shown = Math.min(6, n), grew = mlPrev >= 0 && n > mlPrev && now - bootAt > 6000; mlPrev = n;
    if (shown !== mls.length || n !== mlN) {
      var firstNew = mls.length;
      while (mls.length > shown) { var o = mls.pop(); o.el.remove(); }
      while (mls.length < shown) { var e = D.createElement('i'); e.className = 'r270-ml pop'; e.setAttribute('aria-hidden', 'true'); lay.appendChild(e); var mo = { el: e, th: Math.random() * 6.283, sp: 0.3, bo: 0, born: 0, wob: null }; drag(e, function (mo) { return function () { return mo; }; }(mo), function () { hap(3); }); mls.push(mo); }
      for (var q = firstNew; q < mls.length; q++) if (grew && now - lastLive < 3500) mls[q].born = now;   // the rocket dropped it: it drifts out to its orbit
      mlN = n; mls.forEach(function (m, i) { m.el.textContent = (i === 5 && n > 6) ? '+' + (n - 5) : ''; m.el.classList.toggle('more', i === 5 && n > 6); }); setTimeout(function () { mls.forEach(function (m) { m.el.classList.remove('pop'); }); }, 900);
    }
    if (grew) mls.forEach(function (m, i) { setTimeout(function () { flash(m); }, 160 + i * 90); });   // goal wave
    mt += dt; var dsc = ln.disc, pos = [];
    mls.forEach(function (m, i) {
      var A = 146 + 6 * i, B = 34 + 9 * i, f = Math.sin(m.th), sp = (0.36 - 0.035 * i) * (1 + 0.22 * f), spin = Math.min(1, Math.abs(m.bo) / 1.5);
      m.bo *= Math.exp(-dt / 1.6); if (Math.abs(m.bo) < 0.02) m.bo = 0;
      if (!reduced()) m.th += (sp + m.bo) * dt; else m.th += m.bo * dt;
      var d = Math.sin(m.th), x = ln.cx + A * Math.cos(m.th), y = ln.cy + B * d, k = (d + 1) / 2, big = (hrs[i] || 1) >= 2, sc = (0.62 + 0.5 * k) * (i === 5 && n > 6 ? 1.35 : 1) * (big ? 1.15 : 1), vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 6)) / 12));
      var age = m.born ? (now - m.born) / 1200 : 1; if (age < 1) { var ee = 1 - Math.pow(1 - age, 3); x = ln.cx + (x - ln.cx) * ee; y = ln.cy + (y - ln.cy) * ee; vis = 1; sc *= 0.5 + 0.5 * ee; }
      if (m.wob) { var t = (now - m.wob.t) / 1000; if (t > 1.2) m.wob = null; else { var w2 = 5 * Math.exp(-t / 0.3) * Math.cos(t * 16); x += m.wob.dx * w2; y += m.wob.dy * w2; } }
      m.x = x; m.y = y; m.d = d; m.vis = vis;
      if (spin > 0.3 && vis > 0.5) spawn(x, y, 0, 0, 1, 0.8, 0.45, i % 2);
      m.el.style.transform = 'translate(' + (x - 6).toFixed(1) + 'px,' + (y - 6).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')'; m.el.style.opacity = String((0.55 + 0.45 * k) * vis); m.el.classList.toggle('big', big); m.el.style.pointerEvents = vis < 0.5 ? 'none' : '';
      // near miss with the asteroid (same front pass, close): spark + wobble; a fast asteroid also kicks the moonlet (chain reaction)
      if (ai && ai.vis > 0.5 && vis > 0.5 && d > 0 && ai.d > 0 && !gone) {
        var dx = x - ai.x, dy = y - ai.y, dd = Math.hypot(dx, dy);
        if (dd < 30 && !(nearAt[i] && now - nearAt[i] < 1800)) {
          nearAt[i] = now; var ux = dx / (dd || 1), uy = dy / (dd || 1); spark((x + ai.x) / 2, (y + ai.y) / 2, 14); hap(8); sfx('clink');
          m.wob = { t: now, dx: ux, dy: uy }; aW = { t: now, dx: -ux, dy: -uy };
          if (Math.abs(ai.om) > 0.8) { m.bo = cl(m.bo + sgn(ai.om) * 1.3, -2.2, 2.2); bo *= 0.75; }
        }
      }
    });
  }
  function tick(now) {
    raf = 0; if (!active() || !build()) { if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; if (isOpen) { isOpen = false; hold = false; if (card) card.style.display = 'none'; } return; }
    ast.style.display = ''; var dt = Math.min(0.06, (now - last) / 1000 || 0.03); last = now; if (!bootAt) bootAt = Date.now();
    var w = fw(), ln = R().lane(0), N = 0; try { N = w.__r258.rings(); } catch (e) {}
    var A = Math.min(ln.W * 0.44, 176), Bd = Math.max(60, ln.hm + 150 - ln.cy), dsc = ln.disc, front = Math.sin(th);
    if (hold) bo = 0; bo *= Math.exp(-dt / 1.6); if (Math.abs(bo) < 0.02) bo = 0;
    var tgt = hold && front > 0.85 ? 0 : SP * (1 + 0.25 * front); cur += (tgt - cur) * Math.min(1, dt / 0.25);
    var om = 0; if (reduced()) { om = bo; th += bo * dt; if (!bo) th += Math.atan2(Math.sin(1.5708 - th), Math.cos(1.5708 - th)) * Math.min(1, dt * 1.5); } else { om = cur + bo; th += om * dt; }
    var spin = Math.min(1, Math.abs(bo) / 1.5), fast = Math.abs(bo) > 0.5; if (wasFast && !fast && Math.abs(bo) < 0.12) { hap(3); } wasFast = fast;
    var d = Math.sin(th), x = ln.cx + A * Math.cos(th), y = ln.cy + Bd * d, k = (d + 1) / 2, sc = 0.72 + 0.43 * k, vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 8)) / 14));
    if (aW) { var tw = (Date.now() - aW.t) / 1000; if (tw > 1.2) aW = null; else { var ww = 5 * Math.exp(-tw / 0.3) * Math.cos(tw * 16); x += aW.dx * ww; y += aW.dy * ww; } }
    if (now - ratioAt > 1500) { ratioAt = now; try { ratio = w.__r258.goalInfo().ratio || 0; } catch (e) { ratio = 0; } }
    var cardHeat = isOpen && Date.now() - openAt > 500 ? 1 : 0; heat = Math.max(cardHeat, 0.75 * ratio + 0.3 * spin); if (heat > 1) heat = 1;
    var vx = -A * Math.sin(th) * om, vy = Bd * Math.cos(th) * om, ll = Math.hypot(dsc.x - x, dsc.y - y) || 1;
    if (!reduced() || bo) rot += (0.4 + 3 * spin) * dt * (bo < 0 ? -1 : 1); try { paintRock((dsc.x - x) / ll, (dsc.y - y) / ll, ratio >= 1); } catch (e) {}
    if (now - warmAt > 150) { warmAt = now; var wc = heat > 0.02 ? 'drop-shadow(0 0 ' + (3 + 7 * heat).toFixed(1) + 'px rgba(var(--t1-rgb,225,42,57),' + (0.28 + 0.5 * heat).toFixed(2) + '))' : ''; if (wc !== warmCss) { warmCss = wc; rcv.style.filter = wc; } }
    trail(dt, x, y, vx, vy, vis > 0.5 && !gone && (!isOpen || cardHeat), spin);
    ast.style.transform = 'translate(' + (x - 14).toFixed(1) + 'px,' + (y - 13).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')'; ast.style.opacity = gone ? '0' : String((0.5 + 0.5 * k) * vis); ast.style.pointerEvents = vis < 0.5 ? 'none' : '';
    moonlets(N, ln, w, dt, { x: x, y: y, d: d, vis: gone ? 0 : vis, om: om });
    if (now - lastTxtAt > 800) { lastTxtAt = now; try { var t = w.document.querySelector('.rk-count').textContent; if (t !== lastTxt) { lastTxt = t; num.textContent = t; } } catch (e) {} }
    if (isOpen) place();
    raf = setTimeout(function () { raf = requestAnimationFrame(tick); }, 16);   // ~30 fps is plenty for a slow drift
  }
  setInterval(function () { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!active()) { if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; } }, 1000);
  window.hubR269a = { st: function () { return { bo: bo, th: th, heat: heat, ratio: ratio, parts: parts.length, near: nearAt, mlBo: mls.map(function (m) { return m.bo; }), born: mls.map(function (m) { return m.born; }), wob: !!aW }; }, ml: function (i) { return mls[i]; }, setBo: function (v) { bo = v; }, dbg: function () { return { a: active(), b: build(), raf: raf, ml: mls.length, mlN: mlN }; }, mls: function () { return mls.map(function (m) { return m.el; }); }, lay: function () { return lay; }, tick: function () { tick(performance.now()); }, open: openCard, close: closeCard, el: function () { return ast; }, isOpen: function () { return isOpen; }, angle: function (v) { if (v != null) th = v; return th; }, hold: function (v) { hold = !!v; } };
})();
