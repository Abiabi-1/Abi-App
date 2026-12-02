// ===== Round 126: a little rocket lands on the Day End moon when an entry is added =====
// Hooks: window.__r126Launch(sectionKey, buttonEl) is called by addEntry (script-02) and the Quick Add submit (script-04) for a NEW entry only.
(function () {
  'use strict';
  var wrap = document.getElementById('countdownWrap'); if (!wrap || window.__r126Launch) return;
  var D = document, W = window, cv = null, cx = null, dpr = 1, VW = 0, VH = 0, raf = 0, last = 0;
  var rockets = [], parts = [], rings = [], stars = [], queue = [], lastLaunch = 0, starA = 0, pending = 0, aud = null, mini = null;   // mini = a small moon at the top edge, shown when the real moon is scrolled out of view
  var KEY = { tasks: '--green', calls: '--accent', whatsapp: '--amber', tickets: '--purple', other: '--pink' }, FALL = { tasks: '#4ade80', calls: '#e12a39', whatsapp: '#fbbf24', tickets: '#a78bfa', other: '#ec4899' };

  // ---------- settings (Settings → Rocket card in the hub; same origin, read live) ----------
  function cfg() { var c = {}; try { c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; } catch (e) {} return { fx: c.fx !== false, sound: c.sound !== false, vib: c.vib !== false }; }
  function reduced() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches && !matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } }   // phones keep the motion (as the night sky does)
  function dayOff() { try { return !!(parent && parent.hubOff && parent.hubOff.isOff(state.date)); } catch (e) { return false; } }
  function colour(sk) { var v = ''; try { v = getComputedStyle(D.documentElement).getPropertyValue(KEY[sk] || KEY.other).trim(); } catch (e) {} return v || FALL[sk] || FALL.other; }

  // ---------- the counter (entries of the day on screen) ----------
  var badge = D.createElement('span'); badge.className = 'rk-count'; badge.setAttribute('aria-label', 'Entries today'); badge.title = 'Entries today'; wrap.appendChild(badge);
  function total() { var n = 0; try { var hs = state.hours || {}; Object.keys(hs).forEach(function (hk) { var h = hs[hk] || {}; Object.keys(h).forEach(function (k) { if (Array.isArray(h[k]) && /^(tasks|calls|whatsapp|tickets|other)$/.test(k)) n += h[k].length; }); }); } catch (e) {} return n; }
  function refresh(bump) { if (pending > 0) return; var n = String(total()); if (badge.textContent !== n) { badge.textContent = n; } if (bump) { badge.classList.remove('rk-bump'); void badge.offsetWidth; badge.classList.add('rk-bump'); } }
  refresh(); setInterval(refresh, 1500);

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
    var o = cfg(); if (!o.fx || dayOff()) { refresh(true); return; }
    var col = colour(sk), r = btn && btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
    var from = r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: VW / 2 || 200, y: (VH || 600) - 40 };
    pending++; badge.setAttribute('data-hold', '1');
    if (reduced()) { setTimeout(function () { land({ col: col, noFly: true }); }, 60); return; }
    queue.push({ sk: sk, col: col, from: from }); pump();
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
    var g = moonGeo(), to, ang;
    if (!g.inView) { mini = mini || { a: 0, glow: 0, until: 0, col: q.col, num: '', numAt: 0 }; mini.x = Math.max(44, Math.min(VW - 44, g.x)); mini.y = 58; mini.R = 15; mini.until = Infinity; mini.col = q.col; g = { x: mini.x, y: mini.y, R: mini.R, inView: false }; }
    ang = Math.atan2(q.from.y - g.y, q.from.x - g.x); to = { x: g.x + Math.cos(ang) * g.R * 0.94, y: g.y + Math.sin(ang) * g.R * 0.94 };
    var dx = to.x - q.from.x, dy = to.y - q.from.y, dist = Math.hypot(dx, dy) || 1, mid = { x: q.from.x + dx / 2, y: q.from.y + dy / 2 };
    var nx = -dy / dist, ny = dx / dist, side = ny < 0 ? 1 : -1, bend = Math.min(160, dist * 0.28);   // the curve bows upward
    var ctrl = { x: mid.x + nx * bend * side, y: mid.y + ny * bend * side - Math.min(60, dist * 0.08) };
    var dur = Math.max(900, Math.min(1500, 760 + dist * 0.55));
    rockets.push({ p0: q.from, p1: ctrl, p2: to, t0: performance.now(), dur: dur, col: q.col, sk: q.sk, ang: 0, out: Math.atan2(to.y - g.y, to.x - g.x) + Math.PI / 2, inView: g.inView, done: false, fade: 0, seed: Math.random() * 10 });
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
      if (!r.inView && mini) { mini.glow = 1; mini.col = r.col; mini.num = String(total()); mini.numAt = performance.now(); if (!rockets.some(function (x) { return !x.done && x !== r.ref; }) && !queue.length) mini.until = performance.now() + 1100; }
      var n = r.inView ? 11 : 6, base = r.out - Math.PI / 2;
      for (var i = 0; i < n; i++) { var a = base + rnd(-1.15, 1.15), sp = rnd(18, 52); parts.push({ x: r.at.x, y: r.at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: rnd(420, 720), s: rnd(0.8, 1.7), col: i % 3 ? '#e8e3ff' : r.col, g: 0 }); }
    }
  }

  // ---------- drawing ----------
  function drawRocket(x, y, ang, sc, flame, col, alpha) {
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.scale(sc, sc); cx.globalAlpha = alpha;
    var fl = 5 + 8 * flame * (0.75 + Math.random() * 0.5);
    if (flame > 0.02) { var gr = cx.createLinearGradient(0, 5, 0, 5 + fl); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.shadowColor = col; cx.shadowBlur = 10; cx.beginPath(); cx.moveTo(-2.2, 5); cx.quadraticCurveTo(0, 5 + fl * 1.15, 2.2, 5); cx.closePath(); cx.fill(); cx.shadowBlur = 0; }
    cx.fillStyle = '#d9d4e4'; cx.beginPath(); cx.moveTo(-3.2, 1.5); cx.lineTo(-6.4, 7); cx.lineTo(-3.2, 5.2); cx.closePath(); cx.fill(); cx.beginPath(); cx.moveTo(3.2, 1.5); cx.lineTo(6.4, 7); cx.lineTo(3.2, 5.2); cx.closePath(); cx.fill();
    cx.shadowColor = col; cx.shadowBlur = 6; var bg = cx.createLinearGradient(-3.4, 0, 3.4, 0); bg.addColorStop(0, '#9e99ad'); bg.addColorStop(0.45, '#fbfaff'); bg.addColorStop(1, '#a9a4b8'); cx.fillStyle = bg;
    cx.beginPath(); cx.moveTo(0, -10); cx.bezierCurveTo(4.2, -5.5, 3.6, 0, 3.4, 5.4); cx.lineTo(-3.4, 5.4); cx.bezierCurveTo(-3.6, 0, -4.2, -5.5, 0, -10); cx.closePath(); cx.fill(); cx.shadowBlur = 0;
    cx.save(); cx.clip(); cx.fillStyle = col; cx.globalAlpha = alpha * 0.92; cx.fillRect(-6, -11, 12, 5.2); cx.restore();
    cx.globalAlpha = alpha; cx.fillStyle = '#17131f'; cx.beginPath(); cx.arc(0, -0.6, 1.9, 0, 6.283); cx.fill(); cx.fillStyle = col; cx.beginPath(); cx.arc(0, -0.6, 1.25, 0, 6.283); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.75)'; cx.beginPath(); cx.arc(-0.45, -1.05, 0.45, 0, 6.283); cx.fill();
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
        var len = (2 + 16 * s.z) * (0.2 + 0.8 * sp); cx.strokeStyle = 'rgba(235,232,255,' + (0.1 + 0.34 * s.z) * starA + ')'; cx.lineWidth = s.s; cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x + hx * len, s.y + hy * len); cx.stroke();
      });
    }
    cx.globalCompositeOperation = 'lighter';
    // particles (trail, sparks, dust)
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.age += dt; if (p.age >= p.life) { parts.splice(i, 1); continue; } var k = 1 - p.age / p.life; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; cx.globalAlpha = k * 0.85; cx.fillStyle = p.col; cx.shadowColor = p.col; cx.shadowBlur = 6; cx.beginPath(); cx.arc(p.x, p.y, p.s * (0.5 + k * 0.7), 0, 6.283); cx.fill(); }
    cx.shadowBlur = 0; cx.globalAlpha = 1;
    // rings
    for (var j = rings.length - 1; j >= 0; j--) { var rg = rings[j], tt = (now - rg.t0) / 650; if (tt >= 1) { rings.splice(j, 1); continue; } cx.globalAlpha = (1 - tt) * 0.8; cx.strokeStyle = rg.col; cx.lineWidth = 1.6 * (1 - tt) + 0.4; cx.shadowColor = rg.col; cx.shadowBlur = 8; cx.beginPath(); cx.arc(rg.x, rg.y, 4 + 24 * (1 - Math.pow(1 - tt, 3)), 0, 6.283); cx.stroke(); }
    cx.shadowBlur = 0; cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    // the little stand-in moon (only when the real one is out of view)
    if (mini) {
      var shown = now < mini.until, want2 = shown ? 1 : 0; mini.a += (want2 - mini.a) * Math.min(1, dt / (shown ? 130 : 260)); mini.glow = Math.max(0, mini.glow - dt / 900);
      if (mini.a < 0.02 && !shown) mini = null;
      else {
        cx.save(); cx.globalAlpha = mini.a; var mg = cx.createRadialGradient(mini.x - 4, mini.y - 4, 1, mini.x, mini.y, mini.R);
        mg.addColorStop(0, '#fff7f2'); mg.addColorStop(0.6, '#d8c9d6'); mg.addColorStop(1, '#8d7f98'); cx.shadowColor = mini.col; cx.shadowBlur = 8 + 22 * mini.glow; cx.fillStyle = mg; cx.beginPath(); cx.arc(mini.x, mini.y, mini.R, 0, 6.283); cx.fill(); cx.shadowBlur = 0;
        cx.fillStyle = 'rgba(80,64,92,.22)'; cx.beginPath(); cx.arc(mini.x + 4, mini.y - 3, 3, 0, 6.283); cx.fill(); cx.beginPath(); cx.arc(mini.x - 5, mini.y + 4, 2.2, 0, 6.283); cx.fill(); cx.beginPath(); cx.arc(mini.x + 2, mini.y + 6, 1.5, 0, 6.283); cx.fill();
        if (mini.num && now - mini.numAt < 1100) { var na = Math.min(1, (now - mini.numAt) / 120) * Math.max(0, 1 - Math.max(0, (now - mini.numAt - 800) / 300)); cx.globalAlpha = mini.a * na; cx.font = '700 11px ui-monospace,monospace'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.shadowColor = mini.col; cx.shadowBlur = 8; cx.fillText(mini.num, mini.x, mini.y + mini.R + 15); }
        cx.restore();
      }
    }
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
        parts.push({ x: tx + rnd(-1, 1), y: ty + rnd(-1, 1), vx: -Math.sin(a) * rnd(8, 22) + rnd(-6, 6), vy: Math.cos(a) * rnd(8, 22) + rnd(-6, 6), age: 0, life: rnd(380, 640) * (0.5 + 0.5 * flame), s: rnd(1, 2.1) * (0.6 + 0.4 * flame), col: r.col });
        if (Math.random() < 0.35 * flame) parts.push({ x: tx, y: ty, vx: rnd(-26, 26), vy: rnd(10, 38), age: 0, life: rnd(260, 480), s: rnd(0.6, 1.1), col: '#fff3d6' });
        drawRocket(pos.x, pos.y, a, sc, flame, r.col, 1);
        if (t >= 1) { r.done = true; r.fade = now; land({ col: r.col, at: { x: pos.x, y: pos.y }, out: r.out, inView: r.inView, ref: r }); }
      } else {
        var f = (now - r.fade) / 260; if (f >= 1) { rockets.splice(m, 1); continue; }
        drawRocket(r.x, r.y, r.a, r.sc * (1 - 0.1 * f), 0, r.col, 1 - f);
      }
    }
    if (rockets.length || parts.length || rings.length || queue.length || mini || starA > 0.02) raf = requestAnimationFrame(frame);
    else { cx.clearRect(0, 0, VW, VH); cv.style.display = 'none'; }
  }
  W.addEventListener('resize', function () { if (cv && cv.style.display === 'block') ensure(); });
  W.__r126Launch = launch;
  W.__r126 = { sound: function () { whoosh(); setTimeout(thud, 520); buzz([14, 30, 10]); }, launch: launch, count: total, pending: function () { return pending; }, active: function () { return rockets.length; } };
})();
