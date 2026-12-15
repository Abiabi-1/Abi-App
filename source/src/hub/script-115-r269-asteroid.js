// ===== Round 270: the asteroid now travels a wide path - behind the moon, out at the side, across the screen below the header, behind the moon again; moonlets (one per goal hour) orbit closer in. Both live in the layer #r270Lay above the page. =====
// ===== Round 269: phone only - the Day End entry counter is a small asteroid that orbits the header moon; tap = card with the counts; when the card closes it crashes into the moon =====
// Lives in the hub window (the header moon is here). Counts come from the Day End frame (__r268.counts), the crash is drawn by the frame's orbit engine (__r258.meteor). Hidden everywhere except while the phone look is on and Day End is shown.
(function () {
  'use strict';
  if (window.hubR269a) return;
  var D = document, rcv = null, rcx = null, rot = Math.random() * 6.283, tcv = null, tcx = null, parts = [], tHad = false, colAt = 0, COLS = null, heat = 0, lay = null, mls = [], mlN = 0, ast = null, card = null, num = null, raf = 0, th = Math.random() * 6.283, cur = 0.15, last = 0, hold = false, gone = false, isOpen = false, openAt = 0, closeT = 0, lastTxt = '', lastTxtAt = 0;
  var SP = 0.15, SKS = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'], LAB = { tasks: 'Tasks', calls: 'Calls', whatsapp: 'WhatsApp', tickets: 'Tickets', other: 'Other' }, VAR = { tasks: '--green', calls: '--accent', whatsapp: '--amber', tickets: '--purple', other: '--pink' }, FALL = { tasks: '#4ade80', calls: '#e12a39', whatsapp: '#fbbf24', tickets: '#a78bfa', other: '#ec4899' };
  function R() { return window.hubR191; }
  function fr() { return D.getElementById('fDay'); }
  function fw() { try { return fr().contentWindow; } catch (e) { return null; } }
  function active() { try { var h = R(), f = fr(); return !!(h && h.on && h.on() && h.lane && f && f.offsetParent && !D.hidden); } catch (e) { return false; } }
  function metOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.met !== false; } catch (e) { return true; } }
  function colour(w, k) { var v = ''; try { v = w.getComputedStyle(w.document.documentElement).getPropertyValue(VAR[k]).trim(); } catch (e) {} return v || FALL[k]; }
  function build() {
    var mb = D.getElementById('r191Moon'); if (!mb) return false;
    if (!lay) { lay = D.createElement('div'); lay.id = 'r270Lay'; lay.setAttribute('aria-hidden', 'true'); D.body.appendChild(lay); }
    if (!ast) {
      ast = D.createElement('span'); ast.id = 'r269Ast'; ast.setAttribute('role', 'button'); ast.setAttribute('aria-label', 'Entries today – details'); ast.tabIndex = 0;
      ast.innerHTML = '<canvas width="56" height="52" aria-hidden="true"></canvas><b>0</b>'; num = ast.querySelector('b'); rcv = ast.querySelector('canvas'); rcx = rcv.getContext('2d');
      ['pointerdown', 'click', 'touchstart'].forEach(function (n) { ast.addEventListener(n, function (e) { e.stopPropagation(); }); });
      ast.addEventListener('pointerdown', function (e) { e.preventDefault(); if (window.hubHaptic) { try { window.hubHaptic(6); } catch (x) {} } toggle(); });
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
  function paintRock(lx, ly) {   // (lx, ly) = unit vector from the rock towards the moon (the light)
    var x = rcx, C = cols(); x.setTransform(2, 0, 0, 2, 28, 26); x.clearRect(-14, -13, 28, 26);
    rockPath(x, rot); x.fillStyle = rgb(C.t3, 0.55, 1); x.fill();
    x.save(); rockPath(x, rot); x.clip();
    // craters + specks (they turn with the rock)
    var c = Math.cos(rot), s = Math.sin(rot);
    CR.forEach(function (q) { var px = q[0] * c - q[1] * s, py = q[0] * s + q[1] * c; x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.arc(px, py, q[2], 0, 6.2832); x.fill(); x.strokeStyle = rgb(C.t4, 1, 0.3); x.lineWidth = 0.7; x.beginPath(); x.arc(px - lx * 0.5, py - ly * 0.5, q[2], Math.atan2(ly, lx) - 1.1, Math.atan2(ly, lx) + 1.1); x.stroke(); });
    SPK.forEach(function (q) { var px = q[0] * c - q[1] * s, py = q[0] * s + q[1] * c; x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(px - 0.5, py - 0.5, 1, 1); });
    // fixed light: bright on the side that faces the moon, dark on the far side
    var g = x.createLinearGradient(lx * 12, ly * 12, -lx * 12, -ly * 12); g.addColorStop(0, rgb(C.t4, 1, 0.5 + 0.3 * heat)); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = g; x.fillRect(-14, -13, 28, 26);
    x.restore();
    // rim light (not an outline): only on the lit side
    x.save(); rockPath(x, rot); var rg = x.createLinearGradient(lx * 12, ly * 12, -lx * 12, -ly * 12); rg.addColorStop(0, rgb(C.t2, 1, 0.85 + 0.15 * heat)); rg.addColorStop(0.55, rgb(C.t2, 1, 0)); x.strokeStyle = rg; x.lineWidth = 1.1; x.stroke(); x.restore();
  }
  function trail(dt, x, y, vx, vy, on) {   // short fading dust behind the rock
    if (!tcv) { tcv = D.createElement('canvas'); tcv.id = 'r271Tr'; tcv.setAttribute('aria-hidden', 'true'); tcv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'; lay.insertBefore(tcv, lay.firstChild); tcx = tcv.getContext('2d'); }
    var W = lay.clientWidth || 390, Hh = lay.clientHeight || 800; if (tcv.width !== W || tcv.height !== Hh) { tcv.width = W; tcv.height = Hh; }
    if (on && !reduced()) { var k = heat > 0 ? 2 : 1; for (var i = 0; i < k; i++) if (Math.random() < 0.7) parts.push({ x: x + (Math.random() - 0.5) * 5, y: y + (Math.random() - 0.5) * 5, vx: -vx * 0.18 + (Math.random() - 0.5) * 8, vy: -vy * 0.18 + (Math.random() - 0.5) * 8, a: 0, life: 0.5 + Math.random() * 0.7, s: 0.7 + Math.random() * 1.5 }); }
    if (!parts.length) { if (tHad) { tcx.clearRect(0, 0, W, Hh); tHad = false; } return; }
    tHad = true; tcx.clearRect(0, 0, W, Hh); var C = cols();
    for (var j = parts.length - 1; j >= 0; j--) { var q = parts[j]; q.a += dt; if (q.a >= q.life) { parts.splice(j, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; var f = 1 - q.a / q.life; tcx.fillStyle = rgb(j % 3 ? C.t2 : C.t4, 1, (0.42 * f).toFixed(3)); tcx.beginPath(); tcx.arc(q.x, q.y, q.s * (0.6 + 0.4 * f), 0, 6.2832); tcx.fill(); }
  }
  var mt = 0, rmAt = 0, rmV = false; function reduced() { var n = Date.now(); if (n - rmAt > 2000) { rmAt = n; try { rmV = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { rmV = false; } } return rmV; }
  function moonlets(N, ln, w, dt) {   // R270: one moonlet per goal hour (max 6 drawn, the last one says how many more); each on its own closer orbit, behind the moon and in front of it
    var hrs = []; try { hrs = w.__r258.goalHrs().slice(0, N); } catch (e) {}
    var n = hrs.length, shown = Math.min(6, n); if (shown !== mls.length || n !== mlN) {
      while (mls.length > shown) { var o = mls.pop(); o.el.remove(); }
      while (mls.length < shown) { var e = D.createElement('i'); e.className = 'r270-ml pop'; e.setAttribute('aria-hidden', 'true'); lay.appendChild(e); mls.push({ el: e, th: Math.random() * 6.283, sp: 0.3 }); }
      mlN = n; mls.forEach(function (m, i) { m.el.textContent = (i === 5 && n > 6) ? '+' + (n - 5) : ''; m.el.classList.toggle('more', i === 5 && n > 6); }); setTimeout(function () { mls.forEach(function (m) { m.el.classList.remove('pop'); }); }, 900);
    }
    mt += dt; var dsc = ln.disc;
    mls.forEach(function (m, i) {
      var A = 112 + 9 * i, B = 34 + 9 * i, f = Math.sin(m.th), sp = (0.36 - 0.035 * i) * (1 + 0.22 * f); if (!reduced()) m.th += sp * dt;
      var d = Math.sin(m.th), x = ln.cx + A * Math.cos(m.th), y = ln.cy + B * d, k = (d + 1) / 2, big = (hrs[i] || 1) >= 2, sc = (0.62 + 0.5 * k) * (i === 5 && n > 6 ? 1.35 : 1) * (big ? 1.15 : 1), vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 6)) / 12));
      m.el.style.transform = 'translate(' + (x - 6).toFixed(1) + 'px,' + (y - 6).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')'; m.el.style.opacity = String((0.55 + 0.45 * k) * vis); m.el.classList.toggle('big', big);
    });
  }
  function tick(now) {
    raf = 0; if (!active() || !build()) { if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; if (isOpen) { isOpen = false; hold = false; if (card) card.style.display = 'none'; } return; }
    ast.style.display = ''; var dt = Math.min(0.06, (now - last) / 1000 || 0.03); last = now;
    var w = fw(), ln = R().lane(0), N = 0; try { N = w.__r258.rings(); } catch (e) {}
    var A = Math.min(ln.W * 0.46, 190), Bd = Math.max(60, ln.hm + 150 - ln.cy), dsc = ln.disc, front = Math.sin(th);
    var tgt = hold && front > 0.85 ? 0 : SP * (1 + 0.25 * front); cur += (tgt - cur) * Math.min(1, dt / 0.25); if (reduced()) th = 1.5708; else th += cur * dt;
    var d = Math.sin(th), x = ln.cx + A * Math.cos(th), y = ln.cy + Bd * d, k = (d + 1) / 2, sc = 0.72 + 0.43 * k, vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 8)) / 14));
    var vx = -A * Math.sin(th) * cur, vy = Bd * Math.cos(th) * cur, ll = Math.hypot(dsc.x - x, dsc.y - y) || 1; heat = isOpen && Date.now() - openAt > 500 ? 1 : 0;
    if (!reduced()) rot += 0.4 * dt; try { paintRock((dsc.x - x) / ll, (dsc.y - y) / ll); } catch (e) {}
    trail(dt, x, y, vx, vy, vis > 0.5 && !gone && !isOpen || (isOpen && heat));
    ast.style.transform = 'translate(' + (x - 14).toFixed(1) + 'px,' + (y - 13).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')'; ast.style.opacity = gone ? '0' : String((0.5 + 0.5 * k) * vis); ast.style.pointerEvents = vis < 0.5 ? 'none' : '';
    moonlets(N, ln, w, dt);
    if (now - lastTxtAt > 800) { lastTxtAt = now; try { var t = w.document.querySelector('.rk-count').textContent; if (t !== lastTxt) { lastTxt = t; num.textContent = t; } } catch (e) {} }
    if (isOpen) place();
    raf = setTimeout(function () { raf = requestAnimationFrame(tick); }, 16);   // ~30 fps is plenty for a slow drift
  }
  setInterval(function () { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!active()) { if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; } }, 1000);
  window.hubR269a = { dbg: function () { return { a: active(), b: build(), raf: raf, ml: mls.length, mlN: mlN }; }, mls: function () { return mls.map(function (m) { return m.el; }); }, lay: function () { return lay; }, tick: function () { tick(performance.now()); }, open: openCard, close: closeCard, el: function () { return ast; }, isOpen: function () { return isOpen; }, angle: function (v) { if (v != null) th = v; return th; }, hold: function (v) { hold = !!v; } };
})();
