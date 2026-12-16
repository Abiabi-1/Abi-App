// ===== Round 274: no text selection / copy when holding; the asteroid is a round meteor (rolling sphere with craters and molten veins, fire tail), a little bigger. =====
// ===== Round 273: free drag + flick anywhere, slingshot (hold, pull back), gravity, bounce, 3-tier moon hit, moonlet hits + chain + overload, combo, debris, scar, bigger realistic asteroid (phone only). =====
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
  // ===== Round 273: free drag / flick anywhere, slingshot, gravity, bounce, moon hits (3 tiers), moonlet hits + chain + overload, combo, debris, scar. Each of the asteroid and the moonlets is a "body": orbit | held | fly | return. =====
  var AB = { kind: 'ast', id: 0, mode: 'orbit', x: 0, y: 0, vx: 0, vy: 0, cvx: 0, cvy: 0, px: 0, py: 0, s: 1, t: 0, idle: 0, retT: 0, retD: 1, x0: 0, y0: 0, tx: 0, ty: 0, ax: 0, ay: 0, rr: 22, mass: 3, vis: 1, charge: 0, fire: 0, cz: 0 };
  var fxc = null, fxx = null, fxHad = false, FX = { rings: [], flares: [], scars: [], balls: [], chips: [], pulses: [], edges: [], halo: [] }, conAt = 0, pfEl = null, aim = null, comboN = 0, comboAt = 0, cmbEl = null, pend = null, knocks = [], ovlAt = 0, respawn = 0, pcool = {}, fxLast = 0, smAcc = 0, frAcc = 0, tum = Math.random() * 6.283;
  function lw() { return lay ? (lay.clientWidth || 390) : 390; }
  function lh() { return lay ? (lay.clientHeight || 800) : 800; }
  function tg(t) { try { return performance.now() > t; } catch (e) { return true; } }
  function toReturn(b, dur) { b.mode = 'return'; b.x0 = b.x; b.y0 = b.y; b.retT = 0; b.retD = dur || 1.1; b.vx = b.vy = 0; b.charge = 0; b.fire = 0; }
  function launch(b, vx, vy, fire) { var s = Math.hypot(vx, vy), c = 3300; if (s > c) { vx *= c / s; vy *= c / s; } b.mode = 'fly'; b.vx = vx; b.vy = vy; b.pk = 0; b.t = 0; b.idle = 0; b.charge = 0; b.fire = fire ? 1 : 0; comboN = 0; comboAt = 0; }
  // ===== Round 282: asteroid tiers T0..T8 (= hours today at the goal, same count as the rocket tiers). State + helpers; effects are in paintRock / drawTail / drawTier / moonHit / hitMl.
  var TI = { T: 0, init: false, hum: 0, shk: 0, chain: [], conA: 0, rktA: 0, crX: 0, dsc: null, upEl: null }, TK = [0, 0.5, 0.6, 1, 1, 1, 1, 1, 1];
  var TXT = ['grey, dull rock', 'embers in the craters, short warm tail', 'lava lines and a dust ring', '15% bigger, steady fire tail and orbit trail', 'a companion rock', 'two-tone flame and a hum', 'a shock ring every 10 s', 'a crown of 7 fragments', 'white-hot gold, comet tail, screen flash'];
  function szK() { return TI.T >= 8 ? 1.25 : TI.T >= 3 ? 1.15 : 1; }
  function HT() { return 800 - 300 * TI.T / 8; }
  function MT() { return 400 - 100 * TI.T / 8; }
  function tcol(C) { return TI.T >= 8 ? { t2: [255, 196, 84], t3: C.t3, t4: [255, 240, 190], g2: [255, 250, 225] } : C; }
  function tierUi() { if (!ast) return; var T = TI.T, b = ast.querySelector('.r282-tb'); if (T >= 1) ast.setAttribute('data-t', T); else ast.removeAttribute('data-t'); if (b) b.textContent = 'T' + T; }
  function levelUp() {
    var T = TI.T, x = AB.x, y = AB.y; if (!lay || gone) return; addFlare(x, y, 0.9, 1.8); addRing(x, y, 60, 0.8, 2.4, 900); addRing(x, y, 110, 0.55, 2, 1200, 150); FX.pulses.push({ x: x, y: y, t0: performance.now() }); hap([10, 40, 10, 40, 18]); sfx('twinkle', T);
    try { if (ast && ast.animate) ast.animate([{ filter: 'brightness(2.6)' }, { filter: 'none' }], { duration: 900, easing: 'ease-out' }); } catch (e) {}
    if (!TI.upEl) { TI.upEl = D.createElement('span'); TI.upEl.id = 'r282Up'; TI.upEl.setAttribute('aria-hidden', 'true'); lay.appendChild(TI.upEl); }
    var el = TI.upEl; el.textContent = 'Tier ' + T; el.style.left = Math.max(30, Math.min(lw() - 30, x)) + 'px'; el.style.top = Math.max(20, y - 34) + 'px'; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); setTimeout(function () { if (TI.upEl === el && Date.now() - lastUp > 1500) el.classList.remove('on'); }, 1700); lastUp = Date.now();
  }
  var lastUp = 0;
  function tierUpdate(w, now) {
    var n = 0; try { n = Math.max(0, Math.min(8, w.__r258.ghCount() | 0)); } catch (e) { return; }
    if (!TI.init) { TI.init = true; TI.T = n; tierUi(); return; }
    if (n !== TI.T) { var up = n > TI.T; TI.T = n; tierUi(); if (up && Date.now() - bootAt > 6000) levelUp(); }
  }
  function scatterCrown() { TI.crX = performance.now(); }
  function screenFlash() { if (!lay) return; var f = D.createElement('div'); f.style.cssText = 'position:absolute;inset:0;background:#fff;pointer-events:none;opacity:0;z-index:5'; lay.appendChild(f); try { f.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 750, easing: 'ease-out' }); } catch (e) {} setTimeout(function () { f.remove(); }, 800); }
  function miniRocket() { try { var w = fw(), d0 = TI.dsc; if (!w || !w.__r258 || !d0) return; hap([12, 40, 12]); w.__r258.go({ from: { x: d0.x, y: d0.y }, onLand: function () {} }); } catch (e) {} }
  function tierChain(now) {
    var t = TI.T; TI.chain.push(now); TI.chain = TI.chain.filter(function (q) { return now - q < 4000; });
    if (t >= 5 && TI.chain.filter(function (q) { return now - q < 3000; }).length >= 3 && now - TI.conA > 6000) { TI.conA = now; conAt = now; sfx('twinkle', t); }
    if (t >= 8 && TI.chain.length >= 5 && now - TI.rktA > 20000) { TI.rktA = now; TI.chain = []; miniRocket(); }
  }
  function tierHtml() { var T = TI.T; return '<div class="rc-t">Tier <b>' + T + '</b> / 8<small>' + TXT[T] + '</small>' + (T < 8 ? '<small class="nx">Next, tier ' + (T + 1) + ': ' + TXT[T + 1] + '</small>' : '') + '</div>'; }
  function drawTier(x, C, tm) {   // dust ring (T2+), companion rock (T4+), hum + haptic (T5+), shock ring + lean (T6+), crown (T7+), gold halo (T8)
    var t = TI.T, ax = AB.x, ay = AB.y, rr = AB.rr, i; if (AB.vis < 0.2) return;
    x.save(); x.globalCompositeOperation = 'lighter';
    if (t >= 2) { for (i = 0; i < 14; i++) { var a = tm / 1500 + i * 0.449, px = Math.cos(a) * rr * 1.8, py = Math.sin(a) * rr * 0.55, tl = -0.35, rx = px * Math.cos(tl) - py * Math.sin(tl), ry = px * Math.sin(tl) + py * Math.cos(tl); x.fillStyle = rgb(C.t4, 1, (0.35 + 0.25 * Math.sin(a * 3)).toFixed(3)); x.beginPath(); x.arc(ax + rx, ay + ry, 1.1 + (i % 3) * 0.3, 0, 6.2832); x.fill(); } }
    if (t >= 8) { var hg = x.createRadialGradient(ax, ay, rr * 0.6, ax, ay, rr * 2.6); hg.addColorStop(0, rgb(C.t4, 1, (0.3 + 0.1 * Math.sin(tm / 200)).toFixed(3))); hg.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = hg; x.beginPath(); x.arc(ax, ay, rr * 2.6, 0, 6.2832); x.fill(); }
    if (t >= 7) { var ex = Math.max(0, 1 - (tm - TI.crX) / 900); for (i = 0; i < 7; i++) { var a2 = -tm / 900 + i * 0.8976, r2 = rr * (1.55 + 0.08 * Math.sin(tm / 260 + i)) + ex * rr * 3.2; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 6; x.fillStyle = rgb(C.t4, 1, '0.95'); x.save(); x.translate(ax + Math.cos(a2) * r2, ay + Math.sin(a2) * r2); x.rotate(a2 + tm / 300); x.fillRect(-1.8, -1.8, 3.6, 3.6); x.restore(); } x.shadowBlur = 0; }
    x.globalCompositeOperation = 'source-over';
    if (t >= 4) { var ca = tm / 700, cr = rr * 2.3, cxp = ax + Math.cos(ca) * cr, cyp = ay + Math.sin(ca) * cr * 0.8, rg = 4.6 * Math.min(1.4, AB.s); x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 5; x.fillStyle = rgb(C.t3, 0.45, '1'); x.beginPath(); x.arc(cxp, cyp, rg, 0, 6.2832); x.fill(); x.shadowBlur = 0; x.strokeStyle = rgb(C.t2, 1, '0.85'); x.lineWidth = 1; x.beginPath(); x.arc(cxp, cyp, rg, 0.4, 3.1); x.stroke(); }
    x.restore();
    if (t >= 5 && tm - TI.hum > 6000) { TI.hum = tm; hap(3); sfx('hum', t); }
    if (t >= 6 && tm - TI.shk > 10000) { TI.shk = tm; addRing(ax, ay, 170, 0.5, 2, 1300); mls.forEach(function (q) { if (q.mode === 'orbit' && q.vis > 0.3) { var ux = ax - q.x, uy = ay - q.y, ll = Math.hypot(ux, uy) || 1; launch(q, ux / ll * 70, uy / ll * 70, false); } }); }
  }
  function combo() { var n = Date.now(); comboN = (n - comboAt < 1500 && comboN > 0) ? comboN + (TI.T >= 8 ? 2 : 1) : 1; comboAt = n; if (comboN >= 2) showCombo(); }
  function showCombo() { if (!lay) return; if (!cmbEl) { cmbEl = D.createElement('span'); cmbEl.id = 'r273Cmb'; cmbEl.setAttribute('aria-hidden', 'true'); lay.appendChild(cmbEl); } cmbEl.textContent = '×' + comboN; cmbEl.classList.remove('on'); void cmbEl.offsetWidth; cmbEl.classList.add('on'); }
  function wobble(k) { try { var el = D.getElementById('r191Moon'); if (el && el.animate) el.animate([{ scale: '1' }, { scale: String(1 + 0.02 * k) }, { scale: String(1 - 0.008 * k) }, { scale: String(1 + 0.004 * k) }, { scale: '1' }], { duration: 1100, easing: 'ease-out' }); } catch (e) {} }
  function addRing(x, y, R, a, w, dur, delay) { FX.rings.push({ x: x, y: y, R: R, a: a, w: w, d: dur, t0: performance.now() + (delay || 0) }); }
  function addFlare(x, y, a, dur) { FX.flares.push({ x: x, y: y, a: a, d: dur * 1000, t0: performance.now() }); }
  function addScar(x, y, nx, ny, r, life) { FX.scars.push({ x: x - nx * r * 0.5, y: y - ny * r * 0.5, nx: nx, ny: ny, r: r, d: life, t0: performance.now() }); }
  function addChips(n) { var T = performance.now(); for (var i = 0; i < n; i++) FX.chips.push({ th: Math.random() * 6.2832, w: (0.7 + Math.random() * 0.9) * (Math.random() < 0.5 ? -1 : 1), A: 118 + Math.random() * 80, B: 30 + Math.random() * 28, t0: T, d: 8000, sz: 2 + Math.random() * 2.2, ph: Math.random() * 6, out: Math.random() < 0.5, last: T }); }
  function emit(kind, x, y, vx, vy, n) {   // 'smoke' = grey, rises and grows; 'fire' = palette flame
    for (var i = 0; i < n; i++) { if (parts.length > 240) return; if (kind === 'smoke') parts.push({ x: x + (Math.random() - 0.5) * 8, y: y - 4 + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 12, vy: -(18 + Math.random() * 26), a: 0, life: 0.9 + Math.random() * 0.6, s: 2.4 + Math.random() * 2, c: 2, grow: 1.4 }); else parts.push({ x: x + (Math.random() - 0.5) * 9, y: y + (Math.random() - 0.5) * 7, vx: -vx * 0.12 + (Math.random() - 0.5) * 18, vy: -vy * 0.12 - (24 + Math.random() * 44), a: 0, life: 0.32 + Math.random() * 0.3, s: 2.4 + Math.random() * 2.4, c: 3, grow: -0.5 }); }
  }
  function hrLabel(i, n) { try { if (i === 5 && n > 6) return ''; var k = fw().__r258.goalHrKeys()[i], h = parseInt(k, 10); if (h === h) return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); } catch (e) {} return ''; }
  // ===== Round 283: moonlet upgrades. ringMl = bell ring after the spring back; chipMl = a hard knock chips it, it re-forms; mlNear = a moonlet lights the moon edge; swaps / alignment / perfect day in moonlets(). =====
  var GOLD = [255, 198, 72], swapAt = {}, alignAt = 0;
  var txT = 0;   // R284: the moonlets wear a patch of the big moon's own texture (mirrored so it rolls without a seam); rebuilt when the moon's colours change
  function mkTex(m) { try { var S = R().tex(); if (!S || !S.width) return; var N = S.width, cw = Math.round(N * 0.2), sx = N * 0.25 + Math.random() * (N * 0.5 - cw), sy = N * 0.25 + Math.random() * (N * 0.5 - cw), c = D.createElement('canvas'); c.width = 128; c.height = 64; var x = c.getContext('2d'); x.drawImage(S, sx, sy, cw, cw, 0, 0, 64, 64); x.save(); x.translate(128, 0); x.scale(-1, 1); x.drawImage(S, sx, sy, cw, cw, 0, 0, 64, 64); x.restore(); m.el.style.setProperty('--mtx', 'url(' + c.toDataURL() + ')'); m.txk = R().texKey(); } catch (e) {} }
  function ringMl(m) { var now = performance.now(); m.el.classList.add('hum'); setTimeout(function () { m.el.classList.remove('hum'); }, 950); FX.pulses.push({ x: m.x, y: m.y, t0: now }); m.wob = { t: Date.now(), dx: 0, dy: -1 }; sfx('ring', 0.8); hap([6, 40, 4]); }
  function chipMl(m) { m.chip = Date.now(); spawn(m.x, m.y, 0, 0, 9, 1.3, 0.8, 0); spark(m.x, m.y, 8); hap(5); }
  function mlNear() { var dsc = null; try { dsc = R().lane(0).disc; } catch (e) { return false; } if (!dsc) return false; return mls.some(function (m) { return m.d > 0 && m.vis > 0.5 && Math.abs(Math.hypot(m.x - dsc.x, m.y - dsc.y) - dsc.R) < 46; }); }
  function hitMl(m, st) {   // a moonlet was knocked: flash, hum, ring through the others, hour label, overload when 3 are knocked quickly
    var now = performance.now(); flash(m); m.el.classList.add('hum'); setTimeout(function () { m.el.classList.remove('hum'); }, 950);
    FX.pulses.push({ x: m.x, y: m.y, t0: now });
    mls.forEach(function (q) { if (q !== m) { var dd = Math.hypot(q.x - m.x, q.y - m.y); setTimeout(function () { flash(q); }, 80 + dd * 1.6); } });
    var lb = hrLabel(mls.indexOf(m), mlN); if (lb) { if (!m.lab) { m.lab = D.createElement('span'); m.lab.className = 'r273-lab'; m.lab.setAttribute('aria-hidden', 'true'); lay.appendChild(m.lab); } m.lab.textContent = lb; m.labT = now; m.lab.classList.add('on'); }
    if (st >= 0.5) chipMl(m); knocks.push(now); knocks = knocks.filter(function (t) { return now - t < 2500; }); tierChain(now); scatterCrown();
    if (knocks.length >= 3 && now - ovlAt > 4500) { ovlAt = now; knocks = []; mls.forEach(function (q) { q.rev = now + 1800; }); sfx('whoosh', 0.8); }
  }
  function swoosh(v) { sfx('whoosh', v, 'up'); if (v > 0.5) setTimeout(function () { sfx('whoosh', v * 0.8, 'down'); }, 240 + 160 * v); }   // R275: rising sweep, then the falling sweep of something passing by
  function showPerfect(x, y) { if (!lay) return; if (!pfEl) { pfEl = D.createElement('span'); pfEl.id = 'r274Pf'; pfEl.setAttribute('aria-hidden', 'true'); lay.appendChild(pfEl); } pfEl.textContent = 'Perfect'; pfEl.style.transform = 'translate(' + (x - 30).toFixed(1) + 'px,' + (y - 34).toFixed(1) + 'px)'; pfEl.classList.remove('on'); void pfEl.offsetWidth; pfEl.classList.add('on'); }
  function shock(dsc, k) { mls.forEach(function (q) { if (q.mode === 'orbit' && q.vis > 0.3) { var ux = q.x - dsc.x, uy = q.y - dsc.y, ll = Math.hypot(ux, uy) || 1; launch(q, ux / ll * k, uy / ll * k, false); } }); }   // R275: the moonlets are pushed away, they swing back by themselves
  function edgeRip(b, x, y) { var W = lw(), Hh = lh(), rr = b.rr || 10, w = x <= rr + 1 ? 'l' : x >= W - rr - 1 ? 'r' : y <= rr + 1 ? 't' : 'b'; FX.edges.push({ x: x, y: y, w: w, t0: performance.now(), a: cl(Math.hypot(b.vx, b.vy) / 900 + 0.3, 0.3, 1) }); if (FX.edges.length > 6) FX.edges.shift(); addRing(x, y, 46, 0.45, 1.4, 520); }
  function trk(b, x, y, on) { var T = performance.now(), life = b.kind === 'ast' ? 1100 + 150 * TI.T : 600; if (on) { b.tr = b.tr || []; b.tr.push({ x: x, y: y, t: T }); } if (b.tr) { while (b.tr.length && T - b.tr[0].t > life) b.tr.shift(); if (b.tr.length > (b.kind === 'ast' ? 50 + 8 * TI.T : 50)) b.tr.shift(); } }
  function moonHit(b, nx, ny, dsc) {   // soft = bounce, medium = small impact, hard (asteroid only) = fireball
    var now = performance.now(), spd = Math.hypot(b.vx, b.vy), P = Math.max(spd, 0.8 * (b.pk || 0)) * (b.kind === 'ast' ? 1 : 0.5), tier = P < MT() ? 0 : P < HT() ? 1 : (b.kind === 'ast' ? 2 : 1), px = dsc.x + nx * dsc.R, py = dsc.y + ny * dsc.R, vn = b.vx * nx + b.vy * ny, cx2;
    if (pend) return; combo(); scatterCrown(); cx2 = Math.max(1, comboN); var cen = tier >= 1 && spd > 0 && -vn / spd > 0.95;
    if (tier < 2) { var e = tier ? 0.4 : 0.55; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
    if (tier === 0) { spark(px, py, 6 + cx2 * 2); hap(4); sfx('clink', 0.5); addFlare(px, py, 0.14, 1.2); return; }
    if (tier === 1) { spark(px, py, 14 + cx2 * 3); addRing(px, py, 70, 0.55, 2, 520); addFlare(px, py, cen ? 0.8 : 0.4, 1.6); addScar(px, py, nx, ny, 12, 3500); FX.scars[FX.scars.length - 1].hot = 1; addChips(2); wobble(0.5); hap([8, 50, 5]); sfx('thud', 0.6); sfx('clink', 0.8); if (TI.T > 0) sfx('hit', TI.T); emit('smoke', px, py, 0, 0, 6); if (b.kind === 'ast') shock(dsc, 220); if (cen) { showPerfect(px, py); addRing(px, py, 100, 0.7, 2.4, 700, 90); hap([20, 40, 20]); } return; }
    // hard: 0.15 s freeze, then the whole show
    hap([14, 60, 10]);
    pend = { at: now + 150, f: function () {
      gone = true; if (ast) ast.classList.add('ra-gone'); AB.mode = 'orbit'; AB.s = 1; AB.charge = 0; AB.fire = 0; respawn = performance.now() + 1700;
      var T = performance.now(); FX.balls.push({ x: px, y: py, t0: T }); addRing(px, py, dsc.R * 0.55, 0.9, 3.4, 1000); addRing(px, py, dsc.R * 0.4, 0.6, 2, 900, 130); addFlare(px, py, 0.9, 2.1); addScar(px, py, nx, ny, 24, 6500); FX.scars[FX.scars.length - 1].hot = 1; addChips(3 + Math.floor(Math.random() * 3)); wobble(1); emit('smoke', px, py, 0, 0, 12); shock(dsc, 480); if (cen) { showPerfect(px, py); addFlare(px, py, 1, 2.4); addRing(px, py, dsc.R * 0.7, 0.8, 3, 1100, 200); }
      spark(px, py, 30 + cx2 * 4); sfx('boom', 1); sfx('thud', 1); if (TI.T > 0) sfx('hitx', TI.T); if (TI.T >= 8) screenFlash(); hap(cen ? [16, 40, 16, 40, 16, 50, 10] : [16, 50, 12, 50, 8]); try { R().burst(); } catch (e2) {}
    } };
  }
  function edgeHit(b, x, y) { edgeRip(b, x, y); combo(); spark(x, y, 8 + Math.min(10, comboN * 2)); if (Math.hypot(b.vx, b.vy) > 300) hap(3); sfx('clink', 0.4 + Math.min(0.5, comboN * 0.1)); }
  function stepBody(b, dt, ox, oy, ln, dsc) {   // returns true when the body is NOT on its orbit (position overridden)
    var m = b.mode; if (m === 'held' || m === 'fly') { b.qx = b.x; b.qy = b.y; } else b.qx = null;
    if (m === 'orbit') { b.x = ox; b.y = oy; return false; }
    if (m === 'held') { var k = Math.min(1, dt * 20), nx = b.x + (b.tx - b.x) * k, ny = b.y + (b.ty - b.y) * k; if (dt > 0) { b.vx = (nx - b.x) / dt * 0.5 + b.vx * 0.5; b.vy = (ny - b.y) / dt * 0.5 + b.vy * 0.5; } b.x = nx; b.y = ny; return true; }
    if (m === 'return') { b.retT += dt / b.retD; var e = b.retT >= 1 ? 1 : 1 - Math.pow(1 - b.retT, 3); if (b.kind === 'ml' && b.retT < 1) { var u0 = b.retT - 1; e = 1 + 2.4 * u0 * u0 * u0 + 1.4 * u0 * u0; } b.x = b.x0 + (ox - b.x0) * e; b.y = b.y0 + (oy - b.y0) * e; b.vx = b.vy = 0; if (b.retT >= 1) { b.mode = 'orbit'; b.s = 1; if (b.kind === 'ml') ringMl(b); return false; } return true; }
    if (dt <= 0) return true;
    b.t += dt; var spd = Math.hypot(b.vx, b.vy); if (spd > (b.pk || 0)) b.pk = spd; var  dx = dsc.x - b.x, dy = dsc.y - b.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1, gs = cl(spd / 700, 0.12, 1), a = Math.min(1400, 2e7 / (d2 + 4000)) * (b.kind === 'ast' ? 1 : 0.8) * gs;
    b.vx += dx / d * a * dt; b.vy += dy / d * a * dt;
    if (b.kind === 'ast') mls.forEach(function (q) { if (q.mode === 'orbit' && q.vis > 0.5) { var ex = q.x - b.x, ey = q.y - b.y, e2 = ex * ex + ey * ey; if (e2 < 14000 && e2 > 100) { var ee = Math.sqrt(e2), g = Math.min(500, 4e6 / (e2 + 2000)) * gs; b.vx += ex / ee * g * dt; b.vy += ey / ee * g * dt; } } });
    var f = Math.exp(-dt * 1.5); b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt;
    var W = lw(), Hh = lh(), rr = b.rr || 10, hx = false, hy = false;
    if (b.x < rr) { b.x = rr; if (b.vx < 0) { b.vx *= -0.7; hx = true; } } else if (b.x > W - rr) { b.x = W - rr; if (b.vx > 0) { b.vx *= -0.7; hx = true; } }
    if (b.y < rr) { b.y = rr; if (b.vy < 0) { b.vy *= -0.7; hy = true; } } else if (b.y > Hh - rr) { b.y = Hh - rr; if (b.vy > 0) { b.vy *= -0.7; hy = true; } }
    if ((hx || hy) && spd > 160) edgeHit(b, b.x, b.y);
    var cdx = b.x - dsc.x, cdy = b.y - dsc.y, cd = Math.hypot(cdx, cdy) || 1, lim = dsc.R + rr * 0.6;
    if (cd < lim) { var nx2 = cdx / cd, ny2 = cdy / cd; if (b.vx * nx2 + b.vy * ny2 < 0) moonHit(b, nx2, ny2, dsc); b.x = dsc.x + nx2 * lim; b.y = dsc.y + ny2 * lim; }
    if (Math.hypot(b.vx, b.vy) < 90) b.idle += dt; else b.idle = 0;
    if ((b.idle > 0.5 && b.t > 0.8) || b.t > 3.4) toReturn(b, 1.1);
    return true;
  }
  function sweep(f, o) {   // a fast body can jump over another in one frame: put it back on the first contact point
    if (f.qx == null) return; var sx = f.x - f.qx, sy = f.y - f.qy, L2 = sx * sx + sy * sy; if (L2 < 4) return; var rs = f.rr + o.rr, cx = o.x - f.qx, cy = o.y - f.qy, t = cl((cx * sx + cy * sy) / L2, 0, 1), px = f.qx + sx * t - o.x, py = f.qy + sy * t - o.y, d2 = px * px + py * py; if (d2 >= rs * rs) return;
    var ex = f.x - o.x, ey = f.y - o.y; if (ex * ex + ey * ey < rs * rs) return; var rq = rs * 0.97, t0 = Math.max(0, t - Math.sqrt(Math.max(0, rq * rq - d2)) / Math.sqrt(L2)); f.x = f.qx + sx * t0; f.y = f.qy + sy * t0;
  }
  function collide(bs) {
    var now = performance.now();
    for (var i = 0; i < bs.length; i++) for (var j = i + 1; j < bs.length; j++) {
      var a = bs[i], b = bs[j], fa = a.mode === 'fly' || a.mode === 'held', fb = b.mode === 'fly' || b.mode === 'held';
      if (!fa && !fb) continue; if (a.mode === 'return' || b.mode === 'return' || a.vis < 0.5 || b.vis < 0.5) continue;
      if (fa) sweep(a, b); if (fb) sweep(b, a);
      var dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy), rs = a.rr + b.rr; if (dd >= rs || dd < 0.01) continue;
      var nx = dx / dd, ny = dy / dd, ma = a.mode === 'held' ? 1e6 : a.mass, mb = b.mode === 'held' ? 1e6 : b.mass, avx = fa ? a.vx : a.cvx, avy = fa ? a.vy : a.cvy, bvx = fb ? b.vx : b.cvx, bvy = fb ? b.vy : b.cvy, vn = (avx - bvx) * nx + (avy - bvy) * ny, ov = rs - dd;
      if (fa && fb) { var tw = ma + mb; if (a.mode !== 'held') { a.x -= nx * ov * mb / tw; a.y -= ny * ov * mb / tw; } if (b.mode !== 'held') { b.x += nx * ov * ma / tw; b.y += ny * ov * ma / tw; } } else if (fa) { a.x -= nx * ov; a.y -= ny * ov; } else { b.x += nx * ov; b.y += ny * ov; }
      if (vn <= 40) continue;
      var jj = 1.85 * vn / (1 / ma + 1 / mb);
      if (a.mode !== 'held') { a.vx = avx - jj / ma * nx; a.vy = avy - jj / ma * ny; if (a.mode === 'orbit') { a.mode = 'fly'; a.t = 0; a.idle = 0; } }
      if (b.mode !== 'held') { b.vx = bvx + jj / mb * nx; b.vy = bvy + jj / mb * ny; if (b.mode === 'orbit') { b.mode = 'fly'; b.t = 0; b.idle = 0; } }
      var key = i + '_' + j; if (pcool[key] && now - pcool[key] < 300) continue; pcool[key] = now;
      var s = cl(vn / 1200, 0, 1); combo(); spark((a.x + b.x) / 2, (a.y + b.y) / 2, 8 + Math.round(10 * s) + comboN * 2); hap(vn > 700 ? 10 : 6); sfx('clink', 0.4 + 0.5 * s + Math.min(0.2, comboN * 0.05));
      if (a.kind === 'ml') hitMl(a, s); if (b.kind === 'ml') hitMl(b, s);
    }
  }
  function noSel() { try { var sl = window.getSelection && window.getSelection(); if (sl && sl.rangeCount) sl.removeAllRanges(); } catch (e) {} }
  function grab(el, b, onTap) {   // finger on a body: drag (elastic), flick any direction on release, hold still = slingshot, tap = onTap
    var st = null, lastTap = 0;   // R277: two quick taps on the asteroid = slingshot
    function clr() { if (st && st.ht) { clearTimeout(st.ht); st.ht = 0; } }
    function arm() { if (!st) return; noSel(); st.ht = 0; if (st.armed) return; var lp = st.s[st.s.length - 1]; if (Math.hypot(lp.x - st.x0, lp.y - st.y0) > 30) return; st.drag = false; st.armed = true; st.x0 = lp.x; st.y0 = lp.y; b.ax = b.x; b.ay = b.y; b.charge = 0; b.cz = 0; aim = { b: b }; hap([18, 50, 18]); if (!navigator.vibrate) setTimeout(function () { hap(8); }, 90); sfx('clink', 0.6); FX.pulses.push({ x: b.x, y: b.y, t0: performance.now() }); addRing(b.x, b.y, 34, 0.7, 2, 450); }   // R276: finger drift up to 26 px still counts as a hold; felt + seen + heard when the slingshot is ready
    el.addEventListener('selectstart', function (e) { e.preventDefault(); }); el.addEventListener('contextmenu', function (e) { e.preventDefault(); }); el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); noSel(); if (st || (b.kind === 'ast' && gone)) return;
      var caught = b.mode === 'fly' || b.mode === 'return', dbl = b.kind === 'ast' && performance.now() - lastTap < 380; if (dbl) { lastTap = 0; if (isOpen) closeCard(); }
      st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, s: [{ x: e.clientX, y: e.clientY, t: performance.now() }], drag: false, armed: false, tap: b.kind === 'ast' && isOpen && !dbl, t0: performance.now(), caught: caught, ox: b.x - e.clientX, oy: b.y - e.clientY, ht: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      if (st.tap) return;
      b.mode = 'held'; b.tx = b.x; b.ty = b.y; b.vx = b.vy = 0; b.fire = 0;
      if (dbl) arm(); else { if (caught) { hap(6); st.drag = true; } if (b.kind === 'ast') { st.ht = setTimeout(arm, 320); if (e.pointerType === 'touch' && e.pressure >= 0.85) arm(); } }   // R278: press and hold (or press hard) = slingshot, double tap too
    });
    el.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id || st.tap) return; st.s.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (st.s.length > 10) st.s.shift();
      var dx = e.clientX - st.x0, dy = e.clientY - st.y0, dist = Math.hypot(dx, dy);
      if (st.armed) { var L = Math.min(150, dist), ux = dx / (dist || 1), uy = dy / (dist || 1); b.tx = b.ax + ux * L; b.ty = b.ay + uy * L; b.charge = L < 14 ? 0 : Math.min(1, L / 150); var z = b.charge > 0.75 ? 2 : b.charge > 0.35 ? 1 : 0; if (z > b.cz) hap(5); b.cz = z; return; }
      if (st.ht && dist > 30) clr(); if (!st.drag && dist > (st.ht ? 26 : 10)) { st.drag = true; clr(); }
      if (st.drag) { b.tx = e.clientX + st.ox; b.ty = e.clientY + st.oy; }
    });
    function up(e, cancel) {
      if (!st || e.pointerId !== st.id) return; var s0 = st; st = null; if (s0.ht) clearTimeout(s0.ht); try { el.releasePointerCapture(e.pointerId); } catch (x) {} aim = null;
      var tiny = Math.hypot(e.clientX - s0.x0, e.clientY - s0.y0) < 8 && performance.now() - s0.t0 < 350;
      if (s0.tap) { if (!cancel) { lastTap = performance.now(); onTap(); } return; }
      if (!cancel && !s0.armed && s0.caught && tiny && b.kind === 'ast') { lastTap = performance.now(); toReturn(b, 0.3); onTap(); return; }   // R277: a tap on the moving asteroid opens the card too
      if (cancel) { toReturn(b, 0.4); return; }
      if (s0.armed) {
        var vx = b.ax - b.tx, vy = b.ay - b.ty, L = Math.hypot(vx, vy), pw = Math.min(1, L / 150);
        if (L < 14) { toReturn(b, 0.45); hap(3); return; }   // cancel: back on the start spot
        var sp = 500 + 2300 * pw; launch(b, vx / L * sp, vy / L * sp, pw > 0.75); swoosh(pw); hap(pw > 0.75 ? 14 : 8); return;
      }
      if (s0.drag) {
        var now = performance.now(), sm = s0.s.filter(function (q) { return now - q.t < 110; }); if (sm.length < 2) sm = s0.s.slice(-2); var p0 = sm[0], p1 = sm[sm.length - 1], dt2 = Math.max(0.016, (p1.t - p0.t) / 1000), fx = (p1.x - p0.x) / dt2, fy = (p1.y - p0.y) / dt2, sp2 = Math.hypot(fx, fy);
        if (sp2 < 80) { fx = fy = 0; sp2 = 0; } launch(b, fx, fy, false); if (sp2 > 120) { swoosh(Math.min(1, sp2 / 1400)); hap(sp2 > 600 ? 6 : 3); } return;
      }
      lastTap = performance.now(); toReturn(b, 0.3); onTap();
    }
    el.addEventListener('pointerup', function (e) { up(e, false); }); el.addEventListener('pointercancel', function (e) { up(e, true); });
  }
  function tailOn() { return !!(ast && !gone && AB.vis > 0.3 && lay && lay.style.display !== 'none'); }
  function drawTail(x, C) {   // R274: fire tail behind the meteor: short when it just orbits, long and bright in a fast throw
    var fl = AB.mode === 'fly' || AB.mode === 'held', vx = fl ? AB.vx : AB.cvx, vy = fl ? AB.vy : AB.cvy, sp = Math.hypot(vx, vy); if (sp < 60 || (AB.mode === 'orbit' && TI.T < 1)) return; var C2 = TI.T >= 5 ? C.g2 : C.t2, tk1 = AB.mode === 'orbit' ? TK[TI.T] : 1;
    var L = Math.min(TI.T >= 8 ? 560 : 250, (30 + sp * 0.15) * (TI.T >= 8 ? 2.2 : 1)) * Math.min(1.4, AB.s), ux = -vx / sp, uy = -vy / sp, w = AB.rr * 0.85, al = (0.16 + 0.55 * cl(sp / 1500, 0, 1)) * AB.vis * tk1, hx = AB.x, hy = AB.y, tx = hx + ux * L, ty = hy + uy * L, nx = -uy * w, ny = ux * w;
    if (AB.mode === 'orbit' && TI.T >= 3 && L < 80) L = 80;
    x.save(); x.globalCompositeOperation = 'lighter';
    [[1, 0.5, 0.22], [0.8, 0.34, 0.4], [0.55, 0.18, 0.7]].forEach(function (q) {   // three layers: wide soft glow, flame, hot core
      var l2 = L * q[0], t2 = hx + ux * l2, u2 = hy + uy * l2, n2x = -uy * w * q[1] * 2, n2y = ux * w * q[1] * 2, g = x.createLinearGradient(hx, hy, t2, u2);
      g.addColorStop(0, rgb(C.t4, 1, (al * q[2]).toFixed(3))); g.addColorStop(0.45, rgb(C2, 1, (al * q[2] * 0.5).toFixed(3))); g.addColorStop(1, rgb(C2, 1, 0)); x.fillStyle = g;
      x.beginPath(); x.moveTo(hx + n2x * 0.5, hy + n2y * 0.5); x.quadraticCurveTo((hx + t2) / 2 + n2x * 0.42, (hy + u2) / 2 + n2y * 0.42, t2, u2); x.quadraticCurveTo((hx + t2) / 2 - n2x * 0.42, (hy + u2) / 2 - n2y * 0.42, hx - n2x * 0.5, hy - n2y * 0.5); x.closePath(); x.fill(); });
    // R275: jagged flame tongues of different lengths fanning out behind the meteor (like a hand-drawn comet)
    var Tn = Date.now() / 90, base = Math.atan2(uy, ux), tg = [[-0.34, 0.62], [-0.2, 0.9], [-0.08, 1.12], [0.06, 1], [0.18, 0.84], [0.32, 0.58]];
    x.save(); x.globalCompositeOperation = 'lighter'; tg.forEach(function (q, i) { var fl2 = 1 + 0.16 * Math.sin(Tn + i * 1.9), a0 = base + q[0] * (1 + 0.12 * Math.sin(Tn * 0.7 + i)), l3 = L * q[1] * fl2 * 1.05, ex = hx + Math.cos(a0) * l3, ey = hy + Math.sin(a0) * l3, px2 = -Math.sin(a0), py2 = Math.cos(a0), w3 = AB.rr * 0.34, mx2 = hx + Math.cos(a0) * l3 * 0.5, my2 = hy + Math.sin(a0) * l3 * 0.5, g5 = x.createLinearGradient(hx, hy, ex, ey);
      g5.addColorStop(0, rgb(i % 2 && TI.T >= 5 ? C.g2 : C.t4, 1, (al * 0.7).toFixed(3))); g5.addColorStop(0.6, rgb(C2, 1, (al * 0.35).toFixed(3))); g5.addColorStop(1, rgb(C2, 1, 0)); x.fillStyle = g5; x.beginPath(); x.moveTo(hx + px2 * w3, hy + py2 * w3); x.quadraticCurveTo(mx2 + px2 * w3 * 0.9, my2 + py2 * w3 * 0.9, ex, ey); x.quadraticCurveTo(mx2 - px2 * w3 * 0.5, my2 - py2 * w3 * 0.5, hx - px2 * w3, hy - py2 * w3); x.closePath(); x.fill(); });
    x.restore();
    x.restore();
  }
  function drawFx(T, ln) {
    var tl0 = tailOn(), any = tl0 || aim || FX.rings.length || FX.flares.length || FX.scars.length || FX.balls.length || FX.chips.length || FX.pulses.length || FX.edges.length || FX.halo.length || mlNear() || T - conAt < 1900 || (tl0 && TI.T >= 2) || [AB].concat(mls).some(function (q) { return q.tr && q.tr.length; });
    if (!any) { if (fxHad && fxx) { fxx.clearRect(0, 0, fxc.width, fxc.height); fxHad = false; } fxLast = T; return; }
    if (!fxc) { fxc = D.createElement('canvas'); fxc.id = 'r273Fx'; fxc.setAttribute('aria-hidden', 'true'); fxc.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1'; lay.insertBefore(fxc, ast); fxx = fxc.getContext('2d'); }
    var W = lw(), Hh = lh(); if (fxc.width !== W || fxc.height !== Hh) { fxc.width = W; fxc.height = Hh; }
    fxHad = true; fxx.clearRect(0, 0, W, Hh); var C = cols(), dsc = ln.disc, x = fxx, dtf = Math.min(0.06, (T - fxLast) / 1000 || 0.03); fxLast = T;
    x.save(); x.beginPath(); x.arc(dsc.x, dsc.y, dsc.R, 0, 6.2832); x.clip();
    FX.scars = FX.scars.filter(function (s) { var t = (T - s.t0) / s.d; if (t >= 1) return false; var al = (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9) * 0.6; x.save(); x.translate(s.x, s.y); x.rotate(Math.atan2(s.ny, s.nx)); x.scale(0.8, 1.3); var g = x.createRadialGradient(0, 0, 0, 0, 0, s.r); if (s.hot && t < 0.3) { var hh = 1 - t / 0.3, g0 = x.createRadialGradient(0, 0, 0, 0, 0, s.r * 1.1); g0.addColorStop(0, rgb(C.t4, 1, (0.9 * hh).toFixed(3))); g0.addColorStop(0.6, rgb(C.t2, 1, (0.45 * hh).toFixed(3))); g0.addColorStop(1, rgb(C.t2, 1, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = g0; x.beginPath(); x.arc(0, 0, s.r * 1.1, 0, 6.2832); x.fill(); x.globalCompositeOperation = 'source-over'; } g.addColorStop(0, 'rgba(0,0,0,' + al.toFixed(3) + ')'); g.addColorStop(0.65, 'rgba(0,0,0,' + (al * 0.55).toFixed(3) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, s.r, 0, 6.2832); x.fill(); x.strokeStyle = rgb(C.t4, 1, (al * 0.5).toFixed(3)); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, s.r * 0.78, -1.2, 1.2); x.stroke(); x.restore(); return true; });
    x.globalCompositeOperation = 'lighter';
    mls.forEach(function (m) { if (m.d > 0 && m.vis > 0.5) { var dd = Math.abs(Math.hypot(m.x - dsc.x, m.y - dsc.y) - dsc.R); if (dd < 46) { var al = 0.26 * (1 - dd / 46) * Math.min(1, (m.vis - 0.5) * 2), cc = m.gold ? GOLD : C.t2, gg = x.createRadialGradient(m.x, m.y, 0, m.x, m.y, 46); gg.addColorStop(0, rgb(cc, 1, al.toFixed(3))); gg.addColorStop(1, rgb(cc, 1, 0)); x.fillStyle = gg; x.fillRect(m.x - 46, m.y - 46, 92, 92); } } });
    FX.flares = FX.flares.filter(function (f) { var t = (T - f.t0) / f.d; if (t >= 1) return false; var al = f.a * (1 - t) * (1 - t), g = x.createRadialGradient(f.x, f.y, 0, f.x, f.y, dsc.R * 0.95); g.addColorStop(0, rgb(C.t4, 1, al.toFixed(3))); g.addColorStop(0.4, rgb(C.t2, 1, (al * 0.55).toFixed(3))); g.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = g; x.fillRect(dsc.x - dsc.R, dsc.y - dsc.R, dsc.R * 2, dsc.R * 2); return true; });
    FX.rings = FX.rings.filter(function (r) { var t = (T - r.t0) / r.d; if (t >= 1) return false; if (t < 0) return true; var e = 1 - Math.pow(1 - t, 2), al = r.a * (1 - t); x.strokeStyle = rgb(C.t4, 1, al.toFixed(3)); x.lineWidth = r.w * (1 - 0.6 * t); x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; x.beginPath(); x.arc(r.x, r.y, Math.max(1, r.R * e), 0, 6.2832); x.stroke(); return true; });
    x.restore();
    x.save(); x.globalCompositeOperation = 'lighter';
    FX.halo = FX.halo.filter(function (h) { var t = (T - h.t0) / h.d; if (t >= 1) return false; var e = 1 - Math.pow(1 - t, 2), al = (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85) * h.a; x.strokeStyle = rgb(h.c || GOLD, 1, al.toFixed(3)); x.lineWidth = 2.6 * (1 - 0.5 * t); x.shadowColor = rgb(h.c || GOLD, 1, 1); x.shadowBlur = 14; x.beginPath(); x.arc(dsc.x, dsc.y, dsc.R * (h.r0 + (h.r1 - h.r0) * e), 0, 6.2832); x.stroke(); return true; });
    FX.balls = FX.balls.filter(function (b2) { var t = (T - b2.t0) / 420; if (t >= 1) return false; var r = 12 + 66 * t, al = 1 - t, g = x.createRadialGradient(b2.x, b2.y, 0, b2.x, b2.y, r); g.addColorStop(0, 'rgba(255,255,255,' + al.toFixed(3) + ')'); g.addColorStop(0.3, rgb(C.t4, 1, (al * 0.85).toFixed(3))); g.addColorStop(0.65, rgb(C.t2, 1, (al * 0.5).toFixed(3))); g.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = g; x.beginPath(); x.arc(b2.x, b2.y, r, 0, 6.2832); x.fill(); return true; });
    FX.pulses = FX.pulses.filter(function (p) { var t = (T - p.t0) / 700; if (t >= 1) return false; x.strokeStyle = rgb(C.t4, 1, (0.7 * (1 - t)).toFixed(3)); x.lineWidth = 1.6; x.beginPath(); x.arc(p.x, p.y, 6 + 150 * t, 0, 6.2832); x.stroke(); return true; });
    x.restore();
    x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    FX.edges = FX.edges.filter(function (e) { var t = (T - e.t0) / 650; if (t >= 1) return false; var len = 40 + 150 * t, al = e.a * (1 - t) * 0.85, v = e.w === 'l' || e.w === 'r', wx = e.w === 'l' ? 1 : e.w === 'r' ? W - 1 : e.x, wy = e.w === 't' ? 1 : e.w === 'b' ? Hh - 1 : e.y, g = v ? x.createLinearGradient(wx, wy - len, wx, wy + len) : x.createLinearGradient(wx - len, wy, wx + len, wy); g.addColorStop(0, rgb(C.t2, 1, 0)); g.addColorStop(0.5, rgb(C.t4, 1, al.toFixed(3))); g.addColorStop(1, rgb(C.t2, 1, 0)); x.strokeStyle = g; x.lineWidth = 3; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; x.beginPath(); if (v) { x.moveTo(wx, wy - len); x.lineTo(wx, wy + len); } else { x.moveTo(wx - len, wy); x.lineTo(wx + len, wy); } x.stroke(); return true; });
    x.shadowBlur = 0;
    [AB].concat(mls).forEach(function (q) { var tr = q.tr; if (!tr || tr.length < 2) return; var life = q.kind === 'ast' ? 1100 + 150 * TI.T : 600, big = q.kind === 'ast'; for (var i = 1; i < tr.length; i++) { var a2 = 1 - (T - tr[i].t) / life; if (a2 <= 0) continue; x.strokeStyle = rgb(big ? C.t4 : C.t2, 1, (a2 * (big ? 0.5 : 0.45)).toFixed(3)); x.lineWidth = (big ? 9 : 4) * a2 + 0.8; x.beginPath(); x.moveTo(tr[i - 1].x, tr[i - 1].y); x.lineTo(tr[i].x, tr[i].y); x.stroke(); } });
    if (T - conAt < 1800) { var ct = (T - conAt) / 1800, ca = Math.sin(Math.PI * ct) * 0.75, pts = mls.filter(function (q) { return q.vis > 0.3 && q.x != null; }); if (pts.length > 1) { x.strokeStyle = rgb(C.t4, 1, ca.toFixed(3)); x.lineWidth = 1.2; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 6; x.beginPath(); pts.forEach(function (q, i) { if (i) x.lineTo(q.x, q.y); else x.moveTo(q.x, q.y); }); x.stroke(); x.fillStyle = rgb(C.t4, 1, ca.toFixed(3)); pts.forEach(function (q) { x.beginPath(); x.arc(q.x, q.y, 2.6, 0, 6.2832); x.fill(); }); x.shadowBlur = 0; } }
    x.restore();
    // debris chips on the moonlet lane: dark rock bits, back half hidden behind the moon, fall in or drift away at the end
    FX.chips = FX.chips.filter(function (c) {
      var age = (T - c.t0) / c.d; if (age >= 1) return false; c.th += c.w * dtf; var k = c.out ? (age > 0.75 ? 1 + (age - 0.75) / 0.25 * 1.2 : 1) : (age > 0.8 ? 1 - (age - 0.8) / 0.2 * 0.65 : 1), cx3 = ln.cx + c.A * k * Math.cos(c.th), cy3 = ln.cy + c.B * k * Math.sin(c.th), d = Math.sin(c.th),
        vis = d >= 0 ? 1 : cl((Math.hypot(cx3 - dsc.x, cy3 - dsc.y) - (dsc.R - 6)) / 12, 0, 1), al = vis * (0.55 + 0.45 * (d + 1) / 2) * (age > 0.9 ? (1 - age) / 0.1 : 1); if (al <= 0.01) return true;
      x.save(); x.translate(cx3, cy3); x.rotate(c.ph + T / 400 * c.w); x.fillStyle = rgb(C.t3, 0.6, al.toFixed(3)); x.beginPath(); x.moveTo(c.sz, 0); x.lineTo(c.sz * 0.2, c.sz * 0.9); x.lineTo(-c.sz, c.sz * 0.3); x.lineTo(-c.sz * 0.6, -c.sz * 0.8); x.lineTo(c.sz * 0.4, -c.sz * 0.7); x.closePath(); x.fill(); x.strokeStyle = rgb(C.t4, 1, (al * 0.55).toFixed(3)); x.lineWidth = 0.7; x.stroke(); x.restore(); return true;
    });
    TI.dsc = dsc; if (tl0) drawTail(x, C); if (tl0 && TI.T >= 2) drawTier(x, C, T);
    // slingshot aim: dotted line (palette) from the pulled asteroid through the start spot, a dashed cancel ring on the start spot, and the elastic band
    if (aim && aim.b && aim.b.mode === 'held') {
      var b = aim.b, vx = b.ax - b.x, vy = b.ay - b.y, L = Math.hypot(vx, vy), pw = Math.min(1, L / 150);
      x.save(); x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; x.strokeStyle = rgb(C.t2, 1, L < 14 ? 0.95 : 0.5); x.lineWidth = 1; x.setLineDash([3, 4]); x.beginPath(); x.arc(b.ax, b.ay, 14, 0, 6.2832); x.stroke(); x.setLineDash([]);
      if (L >= 14) {
        x.strokeStyle = rgb(C.t2, 1, 0.3); x.lineWidth = 1.4; x.beginPath(); x.moveTo(b.ax, b.ay); x.lineTo(b.x, b.y); x.stroke();
        var ux = vx / L, uy = vy / L, tot = 90 + 380 * pw, n = Math.floor(tot / 15);
        for (var i = 1; i <= n; i++) { var q = i * 15, f = 1 - i / n; x.fillStyle = rgb(C.t4, 1, (0.95 * f).toFixed(3)); x.beginPath(); x.arc(b.x + ux * (q + 8), b.y + uy * (q + 8), 2.4 * (0.5 + 0.5 * f), 0, 6.2832); x.fill(); }
      }
      x.restore();
    }
  }
  function build() {
    var mb = D.getElementById('r191Moon'); if (!mb) return false;
    if (!lay) { lay = D.createElement('div'); lay.id = 'r270Lay'; lay.setAttribute('aria-hidden', 'true'); D.body.appendChild(lay); }
    if (!ast) {
      ast = D.createElement('span'); ast.id = 'r269Ast'; ast.setAttribute('role', 'button'); ast.setAttribute('aria-label', 'Entries today – details'); ast.tabIndex = 0;
      ast.innerHTML = '<canvas width="180" height="180" aria-hidden="true"></canvas><b>0</b><i class="r282-tb" aria-hidden="true"></i>';  num = ast.querySelector('b'); rcv = ast.querySelector('canvas'); rcx = rcv.getContext('2d');
      ['pointerdown', 'click', 'touchstart'].forEach(function (n) { ast.addEventListener(n, function (e) { e.stopPropagation(); }); });
      tierUi(); grab(ast, AB, function () { hap(6); toggle(); });
      ast.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    }
    if (ast.parentNode !== lay) lay.appendChild(ast); lay.style.display = 'block'; return true;
  }
  function counts() { try { var w = fw(); return w.__r268.counts(); } catch (e) { return null; } }
  function cardHtml(w) { var c = counts() || {}, n = 0; SKS.forEach(function (k) { n += c[k] || 0; }); return '<div class="rc-h"><span>Entries</span><b>' + n + '</b></div>' + tierHtml() + SKS.map(function (k) { var col = colour(w, k); return '<div class="rc-r' + (c[k] ? '' : ' z') + '"><i style="background:' + col + ';box-shadow:0 0 6px ' + col + '"></i><span>' + LAB[k] + '</span><b>' + (c[k] || 0) + '</b></div>'; }).join(''); }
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
  var RM = [1, 0.96, 1.05, 0.88, 0.66, 0.9, 1.04, 0.97, 0.84, 0.64, 0.92, 1.06, 0.98, 0.68, 0.94, 1.02], CR = [[-7, -3, 3.2], [5, 4, 2.6], [-1, 6, 1.9], [8, -3, 1.7], [-11, 3, 1.5], [1, -6, 2.1], [11, 2, 1.2], [-4, -8, 1.1], [3, 1, 1.3]], SPK = [[-9, 5], [9, -1.5], [2, -9], [-6, -6.5], [12, 5], [-13, -2]], BL = [[-6, 2, 8, -1], [6, -3, 7, 1], [1, 6, 6, -1], [-11, -3, 5, 1], [10, 4, 5, -1]], RID = [[[-12, -1], [-4, -2.2], [3, -1.2], [10, -3.5]], [[-9, 5], [0, 4], [7, 6]]];
  function cols() { var n = Date.now(); if (COLS && n - colAt < 2000) return COLS; colAt = n; var cs = getComputedStyle(D.documentElement), g = function (v, f) { var t = (cs.getPropertyValue(v) || '').trim().split(',').map(parseFloat); return t.length >= 3 && t.every(function (q) { return q === q; }) ? t : f; }; return (COLS = { t2: g('--t2-rgb', [254, 89, 104]), t3: g('--t3-rgb', [134, 10, 26]), t4: g('--t4-rgb', [255, 135, 145]), g2: g('--g2-rgb', [255, 135, 145]) }); }
  function rgb(a, k, al) { return 'rgba(' + Math.round(a[0] * k) + ',' + Math.round(a[1] * k) + ',' + Math.round(a[2] * k) + ',' + al + ')'; }
  function rockPath(x) {   // R273: elongated, irregular outline with three deep dents (realistic asteroid)
    var n = RM.length, pts = []; for (var i = 0; i < n; i++) { var a = i / n * 6.2832; pts.push([Math.cos(a) * 17.5 * RM[i], Math.sin(a) * 12.5 * RM[i]]); }
    x.beginPath(); x.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (var j = 0; j < n; j++) { var p = pts[j], q = pts[(j + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } x.closePath();
  }
  function outline(x, ts) { x.save(); x.rotate(rot); x.scale(1, ts); rockPath(x); x.restore(); }
  function vein(l0, t0, dl, dt, wg) { var o = []; for (var i = 0; i < 8; i++) o.push([l0 + dl * i / 7, t0 + dt * i / 7 + wg * Math.sin(i * 1.3 + l0)]); return o; }
  var CS = [[0.3, 0.2, 5], [1.4, -0.5, 3.6], [2.2, 0.6, 4.4], [3.1, -0.2, 3], [4.0, 0.5, 4], [4.9, -0.6, 3.2], [5.6, 0.1, 4.2], [0.9, 0.9, 2.6], [2.8, -0.95, 2.8], [4.4, 0.95, 2.4], [1.9, -0.1, 2], [3.6, 0.3, 2.2], [5.2, 0.3, 1.9], [0.1, -0.7, 2.2], [0.7, -0.2, 1.4], [1.1, 0.4, 1.5], [2.6, 0.1, 1.4], [3.4, -0.6, 1.5], [4.6, 0.1, 1.3], [5.9, -0.4, 1.5]], VN = [vein(0.1, -0.3, 1.4, 0.4, 0.1), vein(2.3, 0.5, 1.3, -0.3, 0.09), vein(4.3, -0.4, 1.2, 0.5, 0.12), vein(5.7, 0.6, 0.8, -0.2, 0.08)];
  function sph(lon, lat, R, rv, tl) { var lo = lon + rv, c = Math.cos(lat), x = c * Math.sin(lo), y0 = Math.sin(lat), z0 = c * Math.cos(lo); return [x * R, (y0 * Math.cos(tl) - z0 * Math.sin(tl)) * R, y0 * Math.sin(tl) + z0 * Math.cos(tl)]; }
  function lump(x, R, e) {   // R275: slightly bumpy round outline (a meteor, not a ball); the bumps roll with the rock
    var n = 30, pts = [], i, a, r; for (i = 0; i < n; i++) { a = i / n * 6.2832; r = R * (1 + e * (0.5 * Math.sin(3 * a + rot) + 0.35 * Math.sin(5 * a + 2 * rot + 1) + 0.25 * Math.sin(9 * a + 3))); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    x.beginPath(); x.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); for (i = 0; i < n; i++) { var q = pts[i], q2 = pts[(i + 1) % n]; x.quadraticCurveTo(q[0], q[1], (q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2); } x.closePath();
  }
  function paintRock(lx, ly, crack, mx, my, hot) {   // R274: a round meteor = rolling sphere. (lx, ly) = unit vector towards the moon (light), (mx, my) = direction of travel, hot 0..1 = how fast
    var x = rcx, C = tcol(cols()), TT = TI.T, R = 22, tl = 0.35 + 0.12 * Math.sin(tum), pu = 0.5 + 0.5 * Math.sin(Date.now() / 260);
    x.setTransform(3, 0, 0, 3, 90, 90); x.clearRect(-30, -30, 60, 60);
    lump(x, R, 0.05); x.fillStyle = 'rgb(' + Math.round(C.t3[0] * 0.26 + 22) + ',' + Math.round(C.t3[1] * 0.26 + 19) + ',' + Math.round(C.t3[2] * 0.26 + 20) + ')'; x.fill();
    x.save(); lump(x, R, 0.05); x.clip();
    // craters on the rolling sphere: squashed toward the edge, hidden behind it
    CS.forEach(function (q) { var p = sph(q[0], q[1], R, rot, tl); if (p[2] < 0.08) return; var f = p[2], r = q[2] * (0.5 + 0.5 * f); x.save(); x.translate(p[0], p[1]); x.rotate(Math.atan2(p[1], p[0])); x.scale(0.3 + 0.7 * f, 1);
      var g3 = x.createRadialGradient(lx * r * 0.25, ly * r * 0.25, 0, 0, 0, r); g3.addColorStop(0, 'rgba(0,0,0,.62)'); g3.addColorStop(0.7, 'rgba(0,0,0,.34)'); g3.addColorStop(1, 'rgba(0,0,0,.08)'); x.fillStyle = g3; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.fill();
      x.strokeStyle = rgb(C.t4, 1, (0.3 * f).toFixed(3)); x.lineWidth = 0.8; x.beginPath(); x.arc(0, 0, r * 1.05, 0, 6.2832); x.stroke(); x.strokeStyle = 'rgba(0,0,0,' + (0.45 * f).toFixed(3) + ')'; x.lineWidth = 0.9; x.beginPath(); x.arc(0, 0, r * 0.82, 0.6, 3.2); x.stroke(); x.restore(); });
    if (TT >= 1) {   // R282: embers glow in the craters
      x.save(); x.globalCompositeOperation = 'lighter'; var em = Math.min(1, 0.35 + 0.1 * TT) * (0.8 + 0.2 * pu);
      CS.forEach(function (q) { var p = sph(q[0], q[1], R, rot, tl); if (p[2] < 0.15) return; var r = q[2] * (0.7 + 0.3 * p[2]), g6 = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 1.4); g6.addColorStop(0, rgb(C.t4, 1, (0.55 * em * p[2]).toFixed(3))); g6.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = g6; x.beginPath(); x.arc(p[0], p[1], r * 1.4, 0, 6.2832); x.fill(); });
      x.restore();
    }
    // molten veins: faint ember glow always, bright while charging / at the goal / fast
    var vg = Math.min(1, (TT >= 2 ? 0.3 + 0.07 * TT : 0.1) + 0.35 * heat + 0.2 * hot + (crack ? 0.4 * pu : 0)); x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 4 + 4 * vg;
    VN.forEach(function (v) { var pts = v.map(function (q) { return sph(q[0], q[1], R, rot, tl); }), run = []; function flush() { if (run.length > 2) { x.beginPath(); x.moveTo(run[0][0], run[0][1]); for (var i = 1; i < run.length - 1; i++) x.quadraticCurveTo(run[i][0], run[i][1], (run[i][0] + run[i + 1][0]) / 2, (run[i][1] + run[i + 1][1]) / 2); x.lineTo(run[run.length - 1][0], run[run.length - 1][1]); x.strokeStyle = rgb(C.t4, 1, (vg * 0.8).toFixed(3)); x.lineWidth = 0.8 + 0.5 * vg; x.stroke(); } run = []; } pts.forEach(function (p) { if (p[2] < 0.12) flush(); else run.push(p); }); flush(); });
    x.restore();
    // sphere shading: lit on the moon side, dark far side
    var sg = x.createRadialGradient(lx * 9, ly * 9, 2, -lx * 5, -ly * 5, 32); sg.addColorStop(0, rgb(C.t4, 1, 0.4 + 0.3 * heat)); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.82)'); x.fillStyle = sg; x.fillRect(-30, -30, 60, 60);
    // heated leading edge (the side it travels towards), stronger the faster it goes
    if (hot > 0.02) { x.globalCompositeOperation = 'lighter'; var hg = x.createRadialGradient(mx * R * 1.05, my * R * 1.05, 0, mx * R * 1.05, my * R * 1.05, R * 1.25); hg.addColorStop(0, rgb(C.t4, 1, (0.85 * hot).toFixed(3))); hg.addColorStop(0.5, rgb(C.t2, 1, (0.4 * hot).toFixed(3))); hg.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = hg; x.fillRect(-30, -30, 60, 60); x.globalCompositeOperation = 'source-over'; }
    x.restore();
    // rim: bright on the lit side, faint ember ring all round
    x.save(); lump(x, R - 0.5, 0.05); var rg = x.createLinearGradient(lx * 22, ly * 22, -lx * 22, -ly * 22); rg.addColorStop(0, rgb(C.t2, 1, 0.9)); rg.addColorStop(0.55, rgb(C.t2, 1, 0.12)); rg.addColorStop(1, rgb(C.t2, 1, 0.1 + 0.2 * heat)); x.strokeStyle = rg; x.lineWidth = 1.1; x.stroke(); x.restore();
  }
  function spawn(x, y, vx, vy, n, sc, life, col) { for (var i = 0; i < n; i++) if (parts.length < 240) parts.push({ x: x + (Math.random() - 0.5) * 5, y: y + (Math.random() - 0.5) * 5, vx: -vx * 0.18 + (Math.random() - 0.5) * 8, vy: -vy * 0.18 + (Math.random() - 0.5) * 8, a: 0, life: life * (0.7 + Math.random() * 0.6), s: (0.7 + Math.random() * 1.5) * sc, c: col || 0 }); }
  function spark(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = 40 + Math.random() * 90; if (parts.length < 240) parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, life: 0.4 + Math.random() * 0.4, s: 1 + Math.random() * 1.6, c: i % 2, hot: 1 }); } }
  function trail(dt, x, y, vx, vy, on, spin) {   // short fading dust behind the rock; longer and denser the faster it goes
    var sp = Math.hypot(vx, vy); if (on && sp > 10) { var k = 1 + Math.round(2 * spin) + (heat > 0 ? 1 : 0); if (Math.random() < 0.75) spawn(x, y, vx, vy, k, 1 + 0.8 * spin, 0.6 + 0.4 * spin, 0); }
    drawParts(dt);
  }
  function drawParts(dt) {
    if (!tcv) { if (!lay) return; tcv = D.createElement('canvas'); tcv.id = 'r271Tr'; tcv.setAttribute('aria-hidden', 'true'); tcv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'; lay.insertBefore(tcv, lay.firstChild); tcx = tcv.getContext('2d'); }
    var W = lay.clientWidth || 390, Hh = lay.clientHeight || 800; if (tcv.width !== W || tcv.height !== Hh) { tcv.width = W; tcv.height = Hh; }
    if (!parts.length) { if (tHad) { tcx.clearRect(0, 0, W, Hh); tHad = false; } return; }
    tHad = true; tcx.clearRect(0, 0, W, Hh); var C = cols();
    for (var j = parts.length - 1; j >= 0; j--) {
      var q = parts[j]; q.a += dt; if (q.a >= q.life) { parts.splice(j, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; if (q.hot) { q.vx *= 0.94; q.vy *= 0.94; } var f = 1 - q.a / q.life;
      if (q.c === 2) { tcx.fillStyle = 'rgba(150,142,144,' + (0.3 * f * Math.min(1, q.a / 0.15)).toFixed(3) + ')'; tcx.beginPath(); tcx.arc(q.x, q.y, q.s * (1 + q.grow * (1 - f)), 0, 6.2832); tcx.fill(); continue; }
      if (q.c === 3) { tcx.globalCompositeOperation = 'lighter'; tcx.fillStyle = rgb(f > 0.45 ? C.t4 : C.t2, 1, (0.8 * f).toFixed(3)); tcx.beginPath(); tcx.arc(q.x, q.y, Math.max(0.5, q.s * (1 + q.grow * (1 - f))), 0, 6.2832); tcx.fill(); tcx.globalCompositeOperation = 'source-over'; continue; }
      tcx.fillStyle = rgb(q.c === 1 ? C.t4 : C.t2, 1, ((q.hot ? 0.85 : 0.42) * f).toFixed(3)); tcx.beginPath(); tcx.arc(q.x, q.y, q.s * (0.6 + 0.4 * f), 0, 6.2832); tcx.fill();
    }
  }
  var mt = 0, rmAt = 0, rmV = false; function reduced() { var n = Date.now(); if (n - rmAt > 2000) { rmAt = n; try { rmV = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { rmV = false; } } return rmV; }
  var CRK = [[[-6, -1], [-2, 1], [1, 0], [5, 3]], [[1, 0], [2, -4], [4, -6]], [[-2, 1], [-4, 5]]];
  function flash(m) { m.el.classList.add('fl'); setTimeout(function () { m.el.classList.remove('fl'); }, 700); }
  function moonlets(N, ln, w, dt, ai) {   // R270: one moonlet per goal hour (max 6 drawn, the last one says how many more). R272: capture, goal wave, flick, near miss, chain reaction
    var hrs = [], hperf = false; try { var gh = w.__r258.goalHrs(); hrs = gh.slice(0, N).map(function (v) { return { r: v, tk: false }; }); var hi = w.__r258.goalHrInfo(); hperf = !!hi.perfect; if (hi.length === gh.length) hrs.forEach(function (o, ii) { o.tk = !!hi[ii].tk; }); } catch (e) {} var now = Date.now(), live = 0; try { live = w.__r258.active() > 0; } catch (e) {} if (live) lastLive = now;
    var n = hrs.length, shown = Math.min(6, n), grew = mlPrev >= 0 && n > mlPrev && now - bootAt > 6000; mlPrev = n;
    if (shown !== mls.length || n !== mlN) {
      var firstNew = mls.length;
      while (mls.length > shown) { var o = mls.pop(); o.el.remove(); }
      while (mls.length < shown) { var e = D.createElement('i'); e.className = 'r270-ml pop'; e.setAttribute('aria-hidden', 'true'); lay.appendChild(e); e.style.setProperty('--rs', (6 + Math.random() * 10).toFixed(1) + 's'); e.style.setProperty('--rd', Math.random() < 0.5 ? 'normal' : 'reverse'); var mo = { li: mls.length, la: mls.length, chip: 0, gold: false, tk: false, d: 0,  kind: 'ml', id: mls.length + 1, mode: 'orbit', x: 0, y: 0, vx: 0, vy: 0, cvx: 0, cvy: 0, px: 0, py: 0, s: 1, t: 0, idle: 0, retT: 0, retD: 1, x0: 0, y0: 0, tx: 0, ty: 0, rr: 8, mass: 1, vis: 1, dirf: 1, rev: 0, el: e, th: Math.random() * 6.283, sp: 0.3, bo: 0, born: 0, wob: null }; grab(e, mo, function () { hap(3); }); mls.push(mo); }
      for (var q = firstNew; q < mls.length; q++) if (grew && now - lastLive < 3500) mls[q].born = now;   // the rocket dropped it: it drifts out to its orbit
      mlN = n; mls.forEach(function (m, i) { m.el.classList.toggle('tkp', !!(hrs[i] && hrs[i].tk)); m.el.textContent = (i === 5 && n > 6) ? '+' + (n - 5) : ''; m.el.classList.toggle('more', i === 5 && n > 6); }); setTimeout(function () { mls.forEach(function (m) { m.el.classList.remove('pop'); }); }, 900);
    }
    if (grew) conAt = performance.now();
    if (grew) mls.forEach(function (m, i) { setTimeout(function () { flash(m); }, 160 + i * 90); });   // goal wave
    mt += dt; var dsc = ln.disc, pos = [];
    var tkey = ''; if (now - txT > 1500) { txT = now; try { tkey = R().texKey(); } catch (e) {} }
    mls.forEach(function (m, i) {
      if (!m.txk || (tkey && m.txk !== tkey)) mkTex(m);
      m.la += (m.li - m.la) * Math.min(1, dt * 1.4); var hI = hrs[i] || { r: 1, tk: false }, A = 146 + 6 * m.la, B = 34 + 9 * m.la, f = Math.sin(m.th), sp = (0.36 - 0.035 * m.la) * (1 + 0.22 * f), spin = Math.min(1, Math.abs(m.bo) / 1.5);
      m.bo *= Math.exp(-dt / 1.6); if (Math.abs(m.bo) < 0.02) m.bo = 0;
      var df = m.rev > performance.now() ? -1.4 : 1; m.dirf += (df - m.dirf) * Math.min(1, dt * 4); if (!reduced()) m.th += (sp * m.dirf + m.bo) * dt; else m.th += m.bo * dt;
      var d = Math.sin(m.th), x = ln.cx + A * Math.cos(m.th), y = ln.cy + B * d, k = (d + 1) / 2, big = hI.r >= 2, sc = (0.62 + 0.5 * k) * (i === 5 && n > 6 ? 1.35 : 1) * (big ? 1.15 : 1), vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 6)) / 12));
      if (m.chip) { var ce = Math.min(1, (now - m.chip) / 9000); if (ce >= 1) m.chip = 0; else sc *= 0.6 + 0.4 * ce * ce * (3 - 2 * ce); } var age = m.born ? (now - m.born) / 1200 : 1; if (age < 1) { var ee = 1 - Math.pow(1 - age, 3); x = ln.cx + (x - ln.cx) * ee; y = ln.cy + (y - ln.cy) * ee; vis = 1; sc *= 0.5 + 0.5 * ee; }
      if (m.wob) { var t = (now - m.wob.t) / 1000; if (t > 1.2) m.wob = null; else { var w2 = 5 * Math.exp(-t / 0.3) * Math.cos(t * 16); x += m.wob.dx * w2; y += m.wob.dy * w2; } }
      var fm = stepBody(m, dt, x, y, ln, dsc);
      if (fm) { x = m.x; y = m.y; var me = m.mode === 'return' ? 1 - Math.pow(1 - Math.min(1, m.retT), 3) : 0; vis = m.mode === 'return' ? (1 - me) + me * vis : 1; sc = m.mode === 'return' ? (0.95 * (1 - me) + me * sc) : 0.95; k = 1; d = 1; }
      var sps = Math.hypot(m.vx, m.vy); m.s += ((m.mode === 'fly' ? 1 + 0.35 * cl((sps - 400) / 1500, 0, 1) : 1) - m.s) * Math.min(1, dt * 7); sc *= m.s; m.rr = 7.5 * sc + 2;
      if (dt > 0) { m.cvx = (x - m.px) / dt; m.cvy = (y - m.py) / dt; } m.px = x; m.py = y;
      m.x = x; m.y = y; m.d = d; m.vis = vis;
      if (m.lab) { if (now - 0 > 0 && performance.now() - m.labT > 1500) m.lab.classList.remove('on'); m.lab.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - 22).toFixed(1) + 'px) translateX(-50%)'; }
      if (spin > 0.3 && vis > 0.5) spawn(x, y, 0, 0, 1, 0.8, 0.45, i % 2);
      m.el.style.transform = 'translate(' + (x - 7.5).toFixed(1) + 'px,' + (y - 7.5).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')'; m.gold = hI.r >= 2 || hperf; m.el.classList.toggle('gold', m.gold); m.el.classList.toggle('tkp', !!hI.tk); m.el.style.opacity = String((0.55 + 0.45 * k) * vis); m.el.classList.toggle('big', big); m.el.style.pointerEvents = vis < 0.5 ? 'none' : '';
      // near miss with the asteroid (same front pass, close): spark + wobble; a fast asteroid also kicks the moonlet (chain reaction)
      if (ai && ai.vis > 0.5 && vis > 0.5 && d > 0 && ai.d > 0 && !gone && m.mode === 'orbit' && !ai.free) {
        var dx = x - ai.x, dy = y - ai.y, dd = Math.hypot(dx, dy);
        if (dd < 38 && !(nearAt[i] && now - nearAt[i] < 1800)) {
          nearAt[i] = now; var ux = dx / (dd || 1), uy = dy / (dd || 1); spark((x + ai.x) / 2, (y + ai.y) / 2, 14); hap(8); sfx('clink');
          m.wob = { t: now, dx: ux, dy: uy }; aW = { t: now, dx: -ux, dy: -uy };
          if (Math.abs(ai.om) > 0.8) { m.bo = cl(m.bo + sgn(ai.om) * 1.3, -2.2, 2.2); bo *= 0.75; }
        }
      }
    });
    // R283: perfect day = one slow gold ring around the moon (once a day); lanes swap when two pass very close; three on one line = chord
    var nowP = performance.now(), td = (function () { var t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); })();
    try { if (hperf && mls.length && localStorage.getItem('hub_r283_perfect') !== td) { localStorage.setItem('hub_r283_perfect', td); if (Date.now() - bootAt > 6000) { FX.halo.push({ t0: nowP, d: 3800, r0: 0.95, r1: 1.7, a: 0.85 }); sfx('twinkle', 4); hap([10, 40, 10, 40, 18]); } } } catch (e) {}
    for (var i1 = 0; i1 < mls.length; i1++) for (var j1 = i1 + 1; j1 < mls.length; j1++) {
      var p1 = mls[i1], p2 = mls[j1]; if (p1.mode !== 'orbit' || p2.mode !== 'orbit' || p1.vis < 0.5 || p2.vis < 0.5 || p1.d * p2.d <= 0) continue;
      var sd = Math.hypot(p1.x - p2.x, p1.y - p2.y), sk = i1 + '_' + j1; if (sd < 22 && !(swapAt[sk] && nowP - swapAt[sk] < 7000) && Math.abs(p1.li - p2.li) >= 1) { swapAt[sk] = nowP; var tl = p1.li; p1.li = p2.li; p2.li = tl; var ux2 = (p2.x - p1.x) / (sd || 1), uy2 = (p2.y - p1.y) / (sd || 1), nw = Date.now(); p1.wob = { t: nw, dx: ux2, dy: uy2 }; p2.wob = { t: nw, dx: -ux2, dy: -uy2 }; spark((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, 6); sfx('clink', 0.3); hap(3); }
    }
    if (mls.length >= 3 && nowP - alignAt > 9000 && !reduced0()) {
      var best = [], TP = 6.2832; mls.forEach(function (p) { if (p.mode !== 'orbit') return; var grp = mls.filter(function (q) { if (q.mode !== 'orbit') return false; var df = Math.abs(((p.th - q.th) % TP + TP) % TP); return Math.min(df, TP - df) < 0.2; }); if (grp.length > best.length) best = grp; });
      if (best.length >= 3 && Date.now() - bootAt > 6000) { alignAt = nowP; best.forEach(function (q, k) { setTimeout(function () { flash(q); FX.pulses.push({ x: q.x, y: q.y, t0: performance.now() }); }, k * 90); }); sfx('chord', best.length); hap(best.length >= 4 ? [8, 40, 8, 40, 14] : [6, 40, 6]); if (best.length >= 4) FX.halo.push({ t0: nowP, d: 2600, r0: 1.0, r1: 1.45, a: 0.6, c: null }); else FX.halo.push({ t0: nowP, d: 1800, r0: 1.0, r1: 1.25, a: 0.4, c: null }); }
    }
  }
  function reduced0() { return false; }
  function tick(now) {
    raf = 0; if (!active() || !build()) { if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; if (isOpen) { isOpen = false; hold = false; if (card) card.style.display = 'none'; } return; }
    ast.style.display = ''; var dt = Math.min(0.06, (now - last) / 1000 || 0.03); last = now; if (!bootAt) bootAt = Date.now();
    if (pend) { if (performance.now() >= pend.at) { var pf = pend; pend = null; pf.f(); } else dt = 0; }
    var w = fw(), ln = R().lane(0), N = 0; try { N = w.__r258.rings(); } catch (e) {}
    var A = Math.min(ln.W * 0.44, 176), Bd = Math.max(60, ln.hm + 150 - ln.cy), dsc = ln.disc, front = Math.sin(th);
    if (hold) bo = 0; bo *= Math.exp(-dt / 1.6); if (Math.abs(bo) < 0.02) bo = 0;
    var tgt = hold && front > 0.85 ? 0 : SP * (1 + 0.25 * front); cur += (tgt - cur) * Math.min(1, dt / 0.25);
    var dtS = (aim && aim.b && aim.b.mode === 'held') ? dt * 0.6 : dt, om = 0; if (reduced()) { om = bo; th += bo * dt; if (!bo) th += Math.atan2(Math.sin(1.5708 - th), Math.cos(1.5708 - th)) * Math.min(1, dt * 1.5); } else { om = cur + bo; th += om * dtS; }
    var spin = Math.min(1, Math.abs(bo) / 1.5), fast = Math.abs(bo) > 0.5; if (wasFast && !fast && Math.abs(bo) < 0.12) { hap(3); } wasFast = fast;
    var d = Math.sin(th), x = ln.cx + A * Math.cos(th), y = ln.cy + Bd * d, k = (d + 1) / 2, sc = 0.78 + 0.27 * k, vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 8)) / 14));
    if (aW) { var tw = (Date.now() - aW.t) / 1000; if (tw > 1.2) aW = null; else { var ww = 5 * Math.exp(-tw / 0.3) * Math.cos(tw * 16); x += aW.dx * ww; y += aW.dy * ww; } }
    var fa = stepBody(AB, dt, x, y, ln, dsc), sp0 = Math.hypot(AB.vx, AB.vy);
    if (fa) { var re = AB.mode === 'return' ? 1 - Math.pow(1 - Math.min(1, AB.retT), 3) : 0; x = AB.x; y = AB.y; vis = AB.mode === 'return' ? (1 - re) + re * vis : 1; sc = AB.mode === 'return' ? 1.05 * (1 - re) + re * sc : 1.05; k = 1; d = 1; }
    if (AB.mode !== 'held') AB.charge = 0;
    AB.s += ((AB.mode === 'fly' ? 1 + 1.5 * cl((sp0 - 350) / 1700, 0, 1) : AB.mode === 'held' ? 1 + 0.25 * AB.charge : 1) - AB.s) * Math.min(1, dt * 7); AB.rr = 22 * sc * AB.s * szK();
    AB.vis = gone ? 0 : vis; if (dt > 0) { AB.cvx = (x - AB.px) / dt; AB.cvy = (y - AB.py) / dt; } AB.px = x; AB.py = y;
    if (now - ratioAt > 1500) { ratioAt = now; try { ratio = w.__r258.goalInfo().ratio || 0; } catch (e) { ratio = 0; } tierUpdate(w, now); }
    var cardHeat = isOpen && Date.now() - openAt > 500 ? 1 : 0; heat = Math.max(cardHeat, 0.75 * ratio + 0.3 * spin, 0.9 * cl((sp0 - 500) / 1500, 0, 1), AB.charge); if (heat > 1) heat = 1;
    var vx = -A * Math.sin(th) * om, vy = Bd * Math.cos(th) * om, ll = Math.hypot(dsc.x - x, dsc.y - y) || 1; if (AB.mode !== 'orbit') { vx = AB.vx; vy = AB.vy; }
    var tdir = AB.mode !== 'orbit' ? (AB.vx < 0 ? -1 : 1) : (bo < 0 ? -1 : 1), sf = Math.min(1, sp0 / 1200); if (AB.mode !== 'orbit' || !reduced() || bo) { var tk0 = TI.T < 1 && AB.mode === 'orbit' ? 0.5 : 1; rot += (0.4 + 3 * spin + 6 * sf) * dt * tdir * tk0; tum += (0.9 + 2.5 * spin + 3 * sf) * dt * tk0; } try { var mvv = Math.hypot(vx, vy) || 1; paintRock((dsc.x - x) / ll, (dsc.y - y) / ll, ratio >= 1, vx / mvv, vy / mvv, cl((mvv - 300) / 1500, 0, 1)); } catch (e) {}
    if (now - warmAt > 150) { warmAt = now; var wc = heat > 0.02 ? 'brightness(' + (1 + 0.55 * AB.charge).toFixed(2) + ') drop-shadow(0 0 ' + (3 + 7 * heat).toFixed(1) + 'px rgba(var(--t1-rgb,225,42,57),' + (0.28 + 0.5 * heat).toFixed(2) + '))' : ''; if (TI.T < 1 && heat < 0.35) wc = 'grayscale(.8) brightness(.8) ' + wc; if (wc !== warmCss) { warmCss = wc; rcv.style.filter = wc; } }
    trail(dt, x, y, vx, vy, vis > 0.5 && !gone && (!isOpen || cardHeat), Math.max(spin, Math.min(1, sp0 / 1500)));
    if (dt > 0 && !gone && vis > 0.5) {   // charging: brighter (done by the filter), then smoke, then fire; a hard throw flies on fire
      var chg = AB.mode === 'held' ? AB.charge : 0, onFire = chg > 0.75 || (AB.fire && AB.mode === 'fly' && sp0 > 600) || (AB.mode === 'fly' && sp0 > 1300);
      if (onFire) { frAcc += dt * 70; while (frAcc > 1) { frAcc -= 1; emit('fire', x, y, AB.vx, AB.vy, 1); } } else if (chg > 0.35) { smAcc += dt * (14 + 30 * chg); while (smAcc > 1) { smAcc -= 1; emit('smoke', x, y, 0, 0, 1); } }
    }
    ast.style.transform = 'translate(' + (x - 30).toFixed(1) + 'px,' + (y - 30).toFixed(1) + 'px) scale(' + (sc * AB.s * szK()).toFixed(3) + ')'; ast.style.opacity = gone ? '0' : String((0.5 + 0.5 * k) * vis); ast.style.pointerEvents = vis < 0.5 ? 'none' : '';
    moonlets(N, ln, w, dtS, { x: x, y: y, d: d, vis: gone ? 0 : vis, om: om, free: AB.mode !== 'orbit' });
    collide([AB].concat(mls));
    trk(AB, AB.x, AB.y, (AB.mode === 'fly' && sp0 > 600) || (TI.T >= 3 && AB.mode === 'orbit' && vis > 0.5 && !gone)); mls.forEach(function (m) { trk(m, m.x, m.y, (m.mode === 'fly' && Math.hypot(m.vx || 0, m.vy || 0) > 200) || (TI.T >= 3 && m.mode === 'orbit' && m.vis > 0.5)); });
    if (respawn && performance.now() > respawn) { respawn = 0; gone = false; if (ast) ast.classList.remove('ra-gone'); var Wd = lw(), Hd = lh(); AB.x = AB.x0 = Math.random() < 0.5 ? -50 : Wd + 50; AB.y = AB.y0 = Hd * (0.08 + 0.25 * Math.random()); AB.mode = 'return'; AB.retT = 0; AB.retD = 1.0; AB.vx = AB.vy = 0; AB.s = 1; AB.charge = 0; AB.fire = 0; AB.px = AB.x; AB.py = AB.y; AB.tr = []; sfx('whoosh', 0.7, 'up'); hap([4, 30, 6]); }
    drawFx(performance.now(), ln);
    if (cmbEl) { if (Date.now() - comboAt < 1300 && comboN >= 2) cmbEl.style.transform = 'translate(' + (x + 14 * AB.s).toFixed(1) + 'px,' + (y - 26 * Math.max(1, AB.s)).toFixed(1) + 'px)'; }
    if (now - lastTxtAt > 800) { lastTxtAt = now; try { var t = w.document.querySelector('.rk-count').textContent; if (t !== lastTxt) { lastTxt = t; num.textContent = t; } } catch (e) {} }
    if (isOpen) place();
    raf = setTimeout(function () { raf = requestAnimationFrame(tick); }, 16);   // ~30 fps is plenty for a slow drift
  }
  setInterval(function () { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!active()) { if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; } }, 1000);
  window.hubR269a = { hitMl: function (m, s) { hitMl(m, s); }, ringMl: ringMl, fxHalo: function () { return FX.halo.length; }, tier: function () { return TI.T; }, setTier: function (n, up) { TI.T = n; tierUi(); if (up) levelUp(); }, ti: function () { return TI; }, card: function () { return tierHtml(); }, st: function () { return { bo: bo, th: th, heat: heat, ratio: ratio, parts: parts.length, near: nearAt, mlBo: mls.map(function (m) { return m.bo; }), born: mls.map(function (m) { return m.born; }), wob: !!aW }; }, ml: function (i) { return mls[i]; }, setBo: function (v) { bo = v; }, dbg: function () { return { a: active(), b: build(), raf: raf, ml: mls.length, mlN: mlN }; }, mls: function () { return mls.map(function (m) { return m.el; }); }, lay: function () { return lay; }, tick: function () { tick(performance.now()); }, open: openCard, close: closeCard, el: function () { return ast; }, isOpen: function () { return isOpen; }, angle: function (v) { if (v != null) th = v; return th; }, hold: function (v) { hold = !!v; }, b: function () { return AB; }, fx: function () { return FX; }, combo: function () { return comboN; }, aimOn: function () { return !!aim; }, ovl: function () { return ovlAt; }, pendOn: function () { return !!pend; }, gone: function () { return gone; } };
})();
