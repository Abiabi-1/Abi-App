// ===== Round 126: a little rocket lands on the Day End moon when an entry is added =====
// Hooks: window.__r126Launch(sectionKey, buttonEl) is called by addEntry (script-02) and the Quick Add submit (script-04) for a NEW entry only.
(function () {
  'use strict';
  var wrap = document.getElementById('countdownWrap'); if (!wrap || window.__r126Launch) return;
  var D = document, W = window, cv = null, cx = null, dpr = 1, VW = 0, VH = 0, raf = 0, last = 0;
  var rockets = [], parts = [], rings = [], stars = [], queue = [], lastLaunch = 0, starA = 0, pending = 0, aud = null;
  var KEY = { tasks: '--green', calls: '--accent', whatsapp: '--amber', tickets: '--purple', other: '--pink' }, FALL = { tasks: '#4ade80', calls: '#e12a39', whatsapp: '#fbbf24', tickets: '#a78bfa', other: '#ec4899' };

  // ---------- settings (Settings → Rocket card in the hub; same origin, read live) ----------
  function cfg() { var c = {}; try { c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; } catch (e) {} return { fx: c.fx !== false, sound: c.sound !== false, vib: c.vib !== false }; }
  function reduced() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches && !matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } }   // phones keep the motion (as the night sky does)
  function dayOff() { try { return !!(parent && parent.hubOff && parent.hubOff.isOff(state.date)); } catch (e) { return false; } }
  function pal() { var cs = getComputedStyle(D.documentElement), g = function (n, f) { var v = cs.getPropertyValue(n).trim(); return v || f; }; return { t0: g('--t0-rgb', '110,8,20'), t1: g('--t1-rgb', '225,42,57'), t2: g('--t2-rgb', '254,89,104'), t3: g('--t3-rgb', '176,16,36') }; }   // the app's colours (they follow Colours in the menu)
  function colour(sk) { var v = ''; try { v = getComputedStyle(D.documentElement).getPropertyValue(KEY[sk] || KEY.other).trim(); } catch (e) {} return v || FALL[sk] || FALL.other; }

  // ---------- the counter (entries of the day on screen) ----------
  var badge = D.createElement('span'); badge.className = 'rk-count'; badge.setAttribute('aria-label', 'Entries today'); badge.title = 'Entries today'; wrap.appendChild(badge);
  function total() { var n = 0; try { var hs = state.hours || {}; Object.keys(hs).forEach(function (hk) { var h = hs[hk] || {}; Object.keys(h).forEach(function (k) { if (Array.isArray(h[k]) && /^(tasks|calls|whatsapp|tickets|other)$/.test(k)) n += h[k].length; }); }); } catch (e) {} return n; }
  function refresh(bump) { if (pending > 0) return; var n = String(total()); if (badge.textContent !== n) { badge.textContent = n; } if (bump) { badge.classList.remove('rk-bump'); void badge.offsetWidth; badge.classList.add('rk-bump'); } }
  refresh(); setInterval(refresh, 1500);

  // ---------- R268: hover / tap card on the counter + meteor when it closes ----------
  var LAB = { tasks: 'Tasks', calls: 'Calls', whatsapp: 'WhatsApp', tickets: 'Tickets', other: 'Other' }, SKS = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'];
  var card = null, openT = 0, openAt = 0, closeT = 0, tapT = 0, isOpen = false;
  badge.setAttribute('tabindex', '0'); badge.setAttribute('role', 'button'); badge.setAttribute('aria-label', 'Entries today – details'); badge.removeAttribute('title');
  function metOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.met !== false; } catch (e) { return true; } }
  function counts() {
    var c = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0 }, seen = {};
    try { var hs = state.hours || {}; Object.keys(hs).forEach(function (hk) { var h = hs[hk] || {}; SKS.forEach(function (k) { (Array.isArray(h[k]) ? h[k] : []).forEach(function (e) { if (k === 'tickets' && e && e.tid) { if (seen[e.tid]) return; seen[e.tid] = 1; } c[k]++; }); }); }); } catch (e) {}
    return c;
  }
  function cardHtml() { var c = counts(), n = 0; SKS.forEach(function (k) { n += c[k]; }); var pt = null; try { pt = W.__r300 ? W.__r300.points() : null; } catch (e) {} return '<div class="rk268-h"><span>Entries</span><b>' + n + '</b></div>' + (pt ? '<div class="rk268-r"><i style="background:#ffd46b;box-shadow:0 0 6px #ffd46b"></i><span>Points today</span><b>' + pt.today + '</b></div><div class="rk268-r"><i style="background:#ffd46b;box-shadow:0 0 6px #ffd46b"></i><span>Total</span><b>' + pt.total + '</b></div><div class="rk268-r"><i style="background:#ffa24a;box-shadow:0 0 6px #ffa24a"></i><span>Power</span><b>' + W.__r300.power() + '/20</b></div>' : '') + SKS.map(function (k) { return '<div class="rk268-r' + (c[k] ? '' : ' z') + '"><i style="background:' + colour(k) + ';box-shadow:0 0 6px ' + colour(k) + '"></i><span>' + LAB[k] + '</span><b>' + c[k] + '</b></div>'; }).join(''); }
  function place() {
    if (!card) return; var r = badge.getBoundingClientRect(), vw = D.documentElement.clientWidth, cw = card.offsetWidth, ch = card.offsetHeight, cxp = r.left + r.width / 2, left = Math.max(6, Math.min(vw - cw - 6, cxp - cw / 2)), above = r.top - ch - 9 >= 4, top = above ? r.top - ch - 9 : r.bottom + 9;
    card.style.left = left + 'px'; card.style.top = top + 'px'; card.style.setProperty('--ax', Math.max(10, Math.min(cw - 10, cxp - left)) + 'px'); card.classList.toggle('below', !above);
  }
  function openCard() {
    clearTimeout(closeT); if (isOpen) return; isOpen = true; openAt = Date.now();
    if (!card) { card = D.createElement('div'); card.id = 'rk268'; card.setAttribute('role', 'tooltip'); D.body.appendChild(card); }
    card.innerHTML = cardHtml(); card.style.display = 'block'; place(); void card.offsetWidth; card.classList.add('on');
  }
  function fireMeteor() {
    try {
      if (!metOn() || (W.__r126 && W.__r126.active && W.__r126.active()) || !W.__r258 || !W.__r258.meteor) return;
      var r = badge.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var ok = W.__r258.meteor({ x: x, y: y, onHit: function () { badge.classList.remove('rk268-gone'); var p = wrap; p.style.setProperty('--rk-c', colour('other')); p.classList.remove('rk-pulse'); void p.offsetWidth; p.classList.add('rk-pulse'); } });
      if (ok) badge.classList.add('rk268-gone');
    } catch (e) {}
  }
  function closeCard() {
    if (!isOpen) return; isOpen = false; var long = Date.now() - openAt >= 500; clearTimeout(tapT);
    if (card) { card.classList.remove('on'); setTimeout(function () { if (!isOpen && card) card.style.display = 'none'; }, 160); }
    if (long) fireMeteor();
  }
  badge.addEventListener('pointerenter', function (e) { if (e.pointerType && e.pointerType !== 'mouse') return; clearTimeout(openT); openT = setTimeout(openCard, 120); });
  badge.addEventListener('pointerleave', function (e) { if (e.pointerType && e.pointerType !== 'mouse') return; clearTimeout(openT); closeT = setTimeout(closeCard, 40); });
  badge.addEventListener('pointerdown', function (e) { if (e.pointerType && e.pointerType !== 'mouse') { e.preventDefault(); if (isOpen) closeCard(); else { openCard(); tapT = setTimeout(closeCard, 2500); } } });
  badge.addEventListener('focus', function () { openCard(); });
  badge.addEventListener('blur', function () { closeCard(); });
  D.addEventListener('pointerdown', function (e) { if (isOpen && e.target !== badge && e.pointerType && e.pointerType !== 'mouse') closeCard(); }, true);
  W.addEventListener('scroll', function () { if (isOpen) place(); }, true);
  W.__r268 = { total: total, open: openCard, close: closeCard, counts: counts, isOpen: function () { return isOpen; } };

  // ---------- sound + vibration (very soft) ----------
  function ac() { try { if (!aud) { var A = W.AudioContext || W.webkitAudioContext; if (A) aud = new A(); } if (aud && aud.state === 'suspended') aud.resume(); } catch (e) {} return aud; }
  function noiseBuf(a, sec) { var n = Math.floor(a.sampleRate * sec), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); return b; }
  function whoosh() {
    var a = ac(); if (!a || !cfg().sound) return; var t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), o = a.createOscillator(), og = a.createGain();
    s.buffer = noiseBuf(a, 0.5); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(1700, t + 0.42);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(430, t + 0.4); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.018, t + 0.1); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    s.connect(f); f.connect(g); g.connect(a.destination); o.connect(og); og.connect(a.destination); s.start(t); s.stop(t + 0.55); o.start(t); o.stop(t + 0.5);
  }
  function thud() {
    var a = ac(); if (!a || !cfg().sound) return; var t = a.currentTime, o = a.createOscillator(), g = a.createGain(), p = a.createOscillator(), pg = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.2); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    p.type = 'sine'; p.frequency.value = 880; pg.gain.setValueAtTime(0.0001, t + 0.05); pg.gain.exponentialRampToValueAtTime(0.02, t + 0.07); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(a.destination); p.connect(pg); pg.connect(a.destination); o.start(t); o.stop(t + 0.26); p.start(t + 0.05); p.stop(t + 0.32);
  }
  function buzz(p) { try { if (cfg().vib && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  // ---------- canvas overlay (fixed, ignores touches, hidden when idle) ----------
  function ensure() {
    if (!cv) { cv = D.createElement('canvas'); cv.id = 'rkCv'; cv.setAttribute('aria-hidden', 'true'); D.body.appendChild(cv); cx = cv.getContext('2d'); }
    var w = W.innerWidth, h = W.innerHeight, r = Math.min(2, W.devicePixelRatio || 1);
    if (w !== VW || h !== VH || r !== dpr) { VW = w; VH = h; dpr = r; cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    cv.style.display = 'block';
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function mkStars() { stars = []; for (var i = 0; i < 46; i++) { var z = Math.random(); stars.push({ x: rnd(0, VW), y: rnd(0, VH), z: z, s: 0.5 + z * 1.2 }); } }

  function moonGeo() {
    var r = wrap.getBoundingClientRect(), R = r.width * 0.31, cxm = r.left + r.width / 2, cym = r.top + r.height / 2;
    return { x: cxm, y: cym, R: R, inView: cym > R * 0.4 && cym < VH - R * 0.4 && cxm > 0 && cxm < VW };
  }
  function bez(p0, p1, p2, t) { var u = 1 - t; return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y }; }
  function bezT(p0, p1, p2, t) { var u = 1 - t; return { x: 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x), y: 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y) }; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function angDiff(a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }

  // ---------- launch ----------
  function launch(sk, btn) {
    try { if (window.__r170Twinkle) window.__r170Twinkle(); if (window.parent && window.parent !== window && window.parent.__r170Twinkle) window.parent.__r170Twinkle(); } catch (e) {}   // R170: the sky twinkles after every entry
    var o = cfg(); if (!o.fx || dayOff() || document.documentElement.getAttribute('data-look') === 'dark' || document.documentElement.classList.contains('r128-quiet')) { refresh(true); return; }   // Round 128: no rocket in Dark mode or Quiet mode
    var col = colour(sk), r = btn && btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
    var from = r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: VW / 2 || 200, y: (VH || 600) - 40 };
    pending++; badge.setAttribute('data-hold', '1');
    if (reduced()) { setTimeout(function () { land({ col: col, noFly: true }); }, 60); return; }
    try { if (W.__r258 && W.__r258.go({ sk: sk, col: col, from: from, snd: function () { whoosh(); buzz(8); }, onLand: function () { land({ col: col, noFly: true }); } })) return; } catch (e) {}   // R258: orbit rocket (falls back to the flight below)
    queue.push({ sk: sk, col: col, from: from, pal: pal() }); pump();
  }
  function pump() {
    var now = performance.now();
    while (queue.length && rockets.length < 4 && now - lastLaunch >= 220) {
      var q = queue.shift(); if (queue.length > 6) { land({ col: q.col, noFly: true }); continue; }
      start(q); lastLaunch = now; now += 220;
    }
    if (queue.length) setTimeout(pump, 120);
  }
  function start(q) {
    ensure(); if (!stars.length) mkStars();
    var g = moonGeo(), to, ang = Math.atan2(q.from.y - g.y, q.from.x - g.x);   // always the real Day End moon (when it is scrolled away the rocket flies off the screen towards it)
    to = { x: g.x + Math.cos(ang) * g.R * 0.94, y: g.y + Math.sin(ang) * g.R * 0.94 };
    var dx = to.x - q.from.x, dy = to.y - q.from.y, dist = Math.hypot(dx, dy) || 1, mid = { x: q.from.x + dx / 2, y: q.from.y + dy / 2 };
    var nx = -dy / dist, ny = dx / dist, side = ny < 0 ? 1 : -1, bend = Math.min(160, dist * 0.28);   // the curve bows upward
    var ctrl = { x: mid.x + nx * bend * side, y: mid.y + ny * bend * side - Math.min(60, dist * 0.08) };
    var dur = Math.max(900, Math.min(1700, 760 + dist * 0.5));
    rockets.push({ pal: q.pal, p0: q.from, p1: ctrl, p2: to, t0: performance.now(), dur: dur, col: q.col, sk: q.sk, ang: 0, out: Math.atan2(to.y - g.y, to.x - g.x) + Math.PI / 2, inView: g.inView, done: false, fade: 0, seed: Math.random() * 10 });
    whoosh(); buzz(8);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  // ---------- landing ----------
  function land(r) {
    pending = Math.max(0, pending - 1);
    if (!pending) badge.removeAttribute('data-hold');
    wrap.style.setProperty('--rk-c', r.col); wrap.classList.remove('rk-pulse'); void wrap.offsetWidth; wrap.classList.add('rk-pulse');
    refresh(true); thud(); buzz([14, 30, 10]);
    if (!r.noFly && r.at) {
      rings.push({ x: r.at.x, y: r.at.y, t0: performance.now(), col: r.col });
      var n = r.inView ? 11 : 6, base = r.out - Math.PI / 2;
      for (var i = 0; i < n; i++) { var a = base + rnd(-1.15, 1.15), sp = rnd(18, 52); parts.push({ x: r.at.x, y: r.at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: rnd(420, 720), s: rnd(0.8, 1.7), col: i % 3 ? 'rgb(' + (r.pal ? r.pal.t2 : '254,89,104') + ')' : r.col, g: 0 }); }
    }
  }

  // ---------- drawing ----------
  var trH = [];
  function drawRocket(x, y, ang, sc, flame, col, alpha, P, progress) {
    var c0 = 'rgb(' + P.t0 + ')', c1 = 'rgb(' + P.t1 + ')', c2 = 'rgb(' + P.t2 + ')', c3 = 'rgb(' + P.t3 + ')';
    try { var A9 = window.parent && window.parent.hubR349, K9 = A9 && A9.rkSkin ? A9.rkSkin() : null;   // R351: the Add flight gets the skin's own trail, attached behind the engine, broken by a jump
      if (K9 && A9.trail && flame > 0.02) { var l9 = trH[0]; if (l9 && Math.hypot(x - l9.x, y - l9.y) > 90) trH.length = 0; if (!l9 || Math.hypot(x - l9.x, y - l9.y) > 1.2) trH.unshift({ x: x, y: y }); if (trH.length > 22) trH.length = 22; if (trH.length > 3) { cx.save(); cx.globalAlpha = alpha; A9.trail(cx, K9, trH, performance.now() / 1000, 17 * sc, { c: P.t1.split ? P.t1.split(',').map(Number) : P.t1 }); cx.restore(); } } else trH.length = 0; } catch (e9) {}
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.scale(sc, sc); cx.globalAlpha = alpha;
    var fl = 5 + 8 * flame * (0.75 + Math.random() * 0.5);
    try { var SK = window.parent && window.parent.hubR349 && window.parent.hubR349.rkSkin ? window.parent.hubR349.rkSkin() : null; if (SK) { cx.translate(0, -2.3); cx.scale(17 / 84, 17 / 84); cx.translate(-23, -42); if (flame > 0.02) window.parent.hubR349.flame(cx, SK, 14 + 26 * flame, performance.now() / 1000, { age: 99, c: P.t1.split ? P.t1.split(',').map(Number) : P.t1 }); window.parent.hubR349.hull(cx, SK, performance.now() / 1000, {fl:flame,age:(progress??1)*1.65,fin:Math.max(0,((progress??1)-.8)*5)}); cx.restore(); return; } } catch (eS) {}   // R349: rocket skin on the normal Add flight
    if (flame > 0.02) { var gr = cx.createLinearGradient(0, 5, 0, 5 + fl); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, c2); gr.addColorStop(0.7, c1); gr.addColorStop(1, 'rgba(' + P.t1 + ',0)'); cx.fillStyle = gr; cx.shadowColor = c2; cx.shadowBlur = 11; cx.beginPath(); cx.moveTo(-2.2, 5); cx.quadraticCurveTo(0, 5 + fl * 1.15, 2.2, 5); cx.closePath(); cx.fill(); cx.shadowBlur = 0; }
    // R263: on-theme rocket: dark tinted stone, no outline, soft palette glow, blind tracery, no window or circle
    var k0 = function (c, t) { return 'rgb(' + String(c).split(',').map(function (v) { return Math.round(+v * (1 - t)); }).join(',') + ')'; };
    var fg2 = cx.createLinearGradient(-6.4, 0, 6.4, 0); fg2.addColorStop(0, k0(P.t1, 0.52)); fg2.addColorStop(1, k0(P.t1, 0.85));
    cx.shadowColor = c2; cx.shadowBlur = 6; cx.fillStyle = fg2;
    cx.beginPath(); cx.moveTo(-3.2, 1.5); cx.lineTo(-6.4, 7); cx.lineTo(-3.2, 5.2); cx.closePath(); cx.fill(); cx.beginPath(); cx.moveTo(3.2, 1.5); cx.lineTo(6.4, 7); cx.lineTo(3.2, 5.2); cx.closePath(); cx.fill();
    var bg = cx.createLinearGradient(-3.4, 0, 3.4, 0); bg.addColorStop(0, k0(P.t1, 0.5)); bg.addColorStop(0.4, k0(P.t1, 0.78)); bg.addColorStop(1, k0(P.t1, 0.9)); cx.fillStyle = bg; cx.shadowBlur = 8;
    cx.beginPath(); cx.moveTo(0, -10); cx.bezierCurveTo(4.2, -5.5, 3.6, 0, 3.4, 5.4); cx.lineTo(-3.4, 5.4); cx.bezierCurveTo(-3.6, 0, -4.2, -5.5, 0, -10); cx.closePath(); cx.fill(); cx.shadowBlur = 0;
    cx.save(); cx.clip(); var rm = cx.createLinearGradient(-3.4, 0, -1, 0); rm.addColorStop(0, 'rgba(' + P.t2 + ',.5)'); rm.addColorStop(1, 'rgba(' + P.t2 + ',0)'); cx.fillStyle = rm; cx.fillRect(-4.5, -11, 3.5, 17);
    cx.fillStyle = 'rgba(0,0,0,.45)'; cx.beginPath(); cx.moveTo(-1.4, 4.2); cx.lineTo(-1.4, -0.8); cx.quadraticCurveTo(-1.4, -3.6, 0, -5.2); cx.quadraticCurveTo(1.4, -3.6, 1.4, -0.8); cx.lineTo(1.4, 4.2); cx.closePath(); cx.fill();
    cx.fillStyle = 'rgba(' + P.t1 + ',.32)'; cx.fillRect(-0.12, -3.6, 0.24, 7.6); cx.fillRect(-0.9, -1.2, 1.8, 0.22); cx.fillRect(-4, 3.2, 8, 0.7); cx.restore();
    cx.restore();
  }
  function frame(now) {
    raf = 0; var dt = Math.min(48, now - last); last = now;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, VW, VH);
    // stars streak past, opposite to the rocket's heading; they speed up mid-flight and settle on landing
    var fly = rockets.filter(function (r) { return !r.done; }), want = fly.length ? 1 : 0; starA += (want - starA) * Math.min(1, dt / (want ? 140 : 320));
    if (starA > 0.02) {
      var hx = 0, hy = 0, sp = 0; fly.forEach(function (r) { var tn = Math.min(1, (now - r.t0) / r.dur), v = bezT(r.p0, r.p1, r.p2, ease(tn)), m = Math.hypot(v.x, v.y) || 1; hx += v.x / m; hy += v.y / m; sp = Math.max(sp, Math.sin(Math.PI * Math.min(1, tn * 1.05))); });
      var hm = Math.hypot(hx, hy) || 1; hx /= hm; hy /= hm;
      cx.lineCap = 'round';
      stars.forEach(function (s) {
        var v = (60 + 380 * s.z) * (0.25 + 0.75 * sp) * dt / 1000; s.x -= hx * v; s.y -= hy * v;
        if (s.x < -20) s.x += VW + 40; else if (s.x > VW + 20) s.x -= VW + 40; if (s.y < -20) s.y += VH + 40; else if (s.y > VH + 20) s.y -= VH + 40;
        var len = (2 + 16 * s.z) * (0.2 + 0.8 * sp); cx.strokeStyle = 'rgba(255,236,240,' + (0.1 + 0.34 * s.z) * starA + ')'; cx.lineWidth = s.s; cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x + hx * len, s.y + hy * len); cx.stroke();
      });
    }
    cx.globalCompositeOperation = 'lighter';
    // particles (trail, sparks, dust)
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.age += dt; if (p.age >= p.life) { parts.splice(i, 1); continue; } var k = 1 - p.age / p.life; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; cx.globalAlpha = k * 0.85; cx.fillStyle = p.col; cx.shadowColor = p.col; cx.shadowBlur = 6; cx.beginPath(); cx.arc(p.x, p.y, p.s * (0.5 + k * 0.7), 0, 6.283); cx.fill(); }
    cx.shadowBlur = 0; cx.globalAlpha = 1;
    // rings
    for (var j = rings.length - 1; j >= 0; j--) { var rg = rings[j], tt = (now - rg.t0) / 650; if (tt >= 1) { rings.splice(j, 1); continue; } cx.globalAlpha = (1 - tt) * 0.8; cx.strokeStyle = rg.col; cx.lineWidth = 1.6 * (1 - tt) + 0.4; cx.shadowColor = rg.col; cx.shadowBlur = 8; cx.beginPath(); cx.arc(rg.x, rg.y, 4 + 24 * (1 - Math.pow(1 - tt, 3)), 0, 6.283); cx.stroke(); }
    cx.shadowBlur = 0; cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    // rockets
    for (var m = rockets.length - 1; m >= 0; m--) {
      var r = rockets[m], t = Math.min(1, (now - r.t0) / r.dur);
      if (!r.done) {
        var e = ease(t), pos = bez(r.p0, r.p1, r.p2, e), tg = bezT(r.p0, r.p1, r.p2, Math.max(0.001, e)), a = Math.atan2(tg.y, tg.x) + Math.PI / 2;
        if (t > 0.7) { var w = Math.min(1, (t - 0.7) / 0.3); a = a + angDiff(a, r.out) * (w * w * (3 - 2 * w)); }   // turns nose-out over the last third
        var sc = 1.18 * (t < 0.72 ? 1 : 1 - 0.42 * ((t - 0.72) / 0.28)), flame = t < 0.72 ? 1 : Math.max(0.12, 1 - (t - 0.72) / 0.28);
        r.x = pos.x; r.y = pos.y; r.a = a; r.sc = sc; r.flame = flame;
        // trail + sparks from the tail
        var tx = pos.x - Math.sin(a) * 6 * sc, ty = pos.y + Math.cos(a) * 6 * sc;
        parts.push({ x: tx + rnd(-1, 1), y: ty + rnd(-1, 1), vx: -Math.sin(a) * rnd(8, 22) + rnd(-6, 6), vy: Math.cos(a) * rnd(8, 22) + rnd(-6, 6), age: 0, life: rnd(380, 640) * (0.5 + 0.5 * flame), s: rnd(1, 2.1) * (0.6 + 0.4 * flame), col: 'rgb(' + (Math.random() < 0.7 ? r.pal.t2 : r.pal.t1) + ')' });
        if (Math.random() < 0.35 * flame) parts.push({ x: tx, y: ty, vx: rnd(-26, 26), vy: rnd(10, 38), age: 0, life: rnd(260, 480), s: rnd(0.6, 1.1), col: '#ffe9ec' });
        drawRocket(pos.x, pos.y, a, sc, flame, r.col, 1, r.pal,t);
        if (t >= 1) { r.done = true; r.fade = now; land({ col: r.col, at: { x: pos.x, y: pos.y }, out: r.out, inView: r.inView, pal: r.pal }); }
      } else {
        var f = (now - r.fade) / 260; if (f >= 1) { rockets.splice(m, 1); continue; }
        drawRocket(r.x, r.y, r.a, r.sc * (1 - 0.1 * f), 0, r.col, 1 - f, r.pal);
      }
    }
    if (rockets.length || parts.length || rings.length || queue.length || starA > 0.02) raf = requestAnimationFrame(frame);
    else { cx.clearRect(0, 0, VW, VH); cv.style.display = 'none'; }
  }
  W.addEventListener('resize', function () { if (cv && cv.style.display === 'block') ensure(); });
  W.__r126Launch = launch;
  W.__r126 = { sound: function () { whoosh(); setTimeout(thud, 520); buzz([14, 30, 10]); }, launch: launch, count: total, pending: function () { return pending; }, active: function () { return rockets.length + (W.__r258 ? W.__r258.active() : 0); } };
})();
