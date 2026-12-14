// ===== Round 258: orbit rocket (goal bar -> rocket, better Add rocket) + shooting stars in the Day End sky =====
// API: window.__r258.go({ sk, col, from:{x,y}, pal, onLand(at) }) -> true when it took over (false = caller flies the old rocket).
(function () {
  'use strict';
  var D = document, W = window; if (W.__r258) return;
  var wrap = D.getElementById('countdownWrap'); if (!wrap) return;
  var COST = { n: 0, ms: 0, max: 0 }, cv = null, cx = null, dpr = 1, VW = 0, VH = 0, raf = 0, last = 0, acts = [], parts = [], rings = [], stars = [], starA = 0, omega = 0, hideSt = null, a258gone = 0;
  var TAU = Math.PI * 2, SKK = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sm(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function io(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rgbA(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function parse(s, f) { var m = String(s || '').split(',').map(function (x) { return parseFloat(x); }); return m.length >= 3 && m.every(function (x) { return !isNaN(x); }) ? m.slice(0, 3).map(Math.round) : f; }
  function mix(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
  function pal() {
    var cs = getComputedStyle(D.documentElement), g = function (n, f) { return parse(cs.getPropertyValue(n), f); }, P = { t0: g('--t0-rgb', [110, 8, 20]), t1: g('--t1-rgb', [225, 42, 57]), t2: g('--t2-rgb', [254, 80, 94]), t3: g('--t3-rgb', [60, 4, 10]) };
    P.g2 = D.documentElement.hasAttribute('data-grad') ? g('--g2-rgb', null) : null;
    return P;
  }
  function still() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches && !matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } }

  // ---------- goal (same keys as the hour chart) ----------
  function getGoal() { try { var g = parseInt(localStorage.getItem('hub_r215_goal'), 10); return isNaN(g) ? 1 : Math.max(0, Math.min(99, g)); } catch (e) { return 1; } }
  function count(hk) {
    var n = 0; try { var h = state.hours[hk] || {}, tk = localStorage.getItem('hub_r215_mode') === 'tk'; (tk ? ['tickets'] : SKK).forEach(function (k) { n += (h[k] || []).length; }); } catch (e) {}
    return n;
  }

  // ---------- canvas ----------
  function ensure() {
    if (!cv) { cv = D.createElement('canvas'); cv.id = 'r258Cv'; cv.setAttribute('aria-hidden', 'true'); D.body.appendChild(cv); cx = cv.getContext('2d'); }
    var w = W.innerWidth, h = W.innerHeight, r = Math.min(2, W.devicePixelRatio || 1);
    if (w !== VW || h !== VH || r !== dpr) { VW = w; VH = h; dpr = r; cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    cv.style.display = 'block';
  }
  function moonGeo() {
    var r = wrap.getBoundingClientRect(), R = r.width * 0.31, x = r.left + r.width / 2, y = r.top + r.height / 2, vh = W.innerHeight;
    return { x: x, y: y, R: R, ok: !!wrap.offsetParent && r.width > 60 && r.height > 60 && y > R * 1.1 && y < vh - R * 0.8 && x > R && x < W.innerWidth - R };
  }
  // tilted ellipse around the moon: local (A cos, B sin) turned by PHI; sin > 0 = in front of the moon
  var PHI = -0.24;
  function orb(g, th, rs) {
    var A = g.R * 1.8 * rs, B = g.R * 0.62 * rs, lx = A * Math.cos(th), ly = B * Math.sin(th), c = Math.cos(PHI), s = Math.sin(PHI);
    return { x: g.x + lx * c - ly * s, y: g.y + lx * s + ly * c };
  }
  function orbTan(g, th) {
    var A = g.R * 1.8, B = g.R * 0.62, dx = -A * Math.sin(th), dy = B * Math.cos(th), c = Math.cos(PHI), s = Math.sin(PHI), tx = dx * c - dy * s, ty = dx * s + dy * c, m = Math.hypot(tx, ty) || 1;
    return { x: tx / m, y: ty / m };
  }
  function cubic(p0, p1, p2, p3, t) { var u = 1 - t; return { x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y }; }
  function angOf(v) { return Math.atan2(v.x, -v.y); }   // nose-up = 0
  function angMix(a, b, k) { var d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; }

  // ---------- the rocket (same paths as the loading screen) ----------
  var PF = ['M9 52Q-4 62-8 84L9 72Z', 'M37 52Q50 62 54 84L37 72Z'].map(function (d) { return new Path2D(d); }), PN = new Path2D('M14 72h18l-3 9H17z'), PB = new Path2D('M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z'), PT = new Path2D('M23 1c5 6 9 14 11 23H12C14 15 18 7 23 1z');
  var SPR = {};
  function sprite(P) {   // the static rocket (body, fins, window) is painted once per palette, then only stamped
    var key = [P.t0, P.t1, P.t2, P.g2].join('|'); if (SPR[key]) return SPR[key];
    var S = 3, c = D.createElement('canvas'); c.width = 66 * S; c.height = 84 * S; var x = c.getContext('2d'); x.scale(S, S); x.translate(10, 0);
    var c1 = P.t1, c2 = P.t2, c0 = P.t0, e2 = P.g2 || null;
    var fin = x.createLinearGradient(-8, 0, 54, 0); fin.addColorStop(0, rgbA(c0, 1)); fin.addColorStop(0.3, rgbA(c2, 1)); fin.addColorStop(0.7, rgbA(c2, 1)); fin.addColorStop(1, rgbA(e2 ? mix(e2, [0, 0, 0], 0.45) : c0, 1));
    x.fillStyle = fin; PF.forEach(function (q) { x.fill(q); });
    x.fillStyle = '#3b3f48'; x.fill(PN);
    var ed = mix(c0, [110, 110, 120], 0.5), ed2 = e2 ? mix(e2, [110, 110, 120], 0.5) : ed, bg = x.createLinearGradient(8, 0, 38, 0);
    bg.addColorStop(0, rgbA(ed, 1)); bg.addColorStop(0.38, rgbA(mix(c2, [255, 255, 255], 0.88), 1)); bg.addColorStop(0.7, rgbA(mix(e2 || c2, [215, 215, 225], 0.6), 1)); bg.addColorStop(1, rgbA(ed2, 1));
    x.fillStyle = bg; x.fill(PB);
    var ng = x.createLinearGradient(12, 0, 34, 0); ng.addColorStop(0, rgbA(c0, 1)); ng.addColorStop(0.4, rgbA(c2, 1)); ng.addColorStop(1, rgbA(e2 ? mix(e2, [0, 0, 0], 0.4) : c0, 1)); x.fillStyle = ng; x.fill(PT);
    x.fillStyle = rgbA(c1, 1); x.fillRect(8, 60, 30, 4);
    x.fillStyle = '#08080b'; x.beginPath(); x.arc(23, 42, 8, 0, TAU); x.fill();
    var wg = x.createRadialGradient(20, 39, 0, 23, 42, 7); wg.addColorStop(0, '#fff'); wg.addColorStop(0.45, rgbA(c2, 1)); wg.addColorStop(1, rgbA(c0, 1)); x.fillStyle = wg; x.beginPath(); x.arc(23, 42, 6, 0, TAU); x.fill();
    return (SPR[key] = c);
  }
  function drawRocket(x, y, ang, H, flame, alpha, P, sx, sy) {
    var k = H / 84, fl = H * (0.34 + 0.2 * flame) * (0.82 + Math.random() * 0.36);
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.scale(k * (sx || 1), k * (sy || 1)); cx.translate(-23, -42); cx.globalAlpha = alpha;
    if (flame > 0.03) {
      var L = fl / k, fg = cx.createLinearGradient(0, 72, 0, 72 + L); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(0.3, rgbA(P.t2, 0.95)); fg.addColorStop(0.7, rgbA(P.t1, 0.55)); fg.addColorStop(1, rgbA(P.t1, 0));
      cx.globalCompositeOperation = 'lighter'; cx.fillStyle = fg; cx.beginPath(); cx.moveTo(14, 72); cx.quadraticCurveTo(23, 72 + L * 1.15, 32, 72); cx.closePath(); cx.fill();
      var hg = cx.createRadialGradient(23, 74, 0, 23, 74, 34); hg.addColorStop(0, rgbA(P.t2, 0.35 * flame)); hg.addColorStop(1, rgbA(P.t1, 0)); cx.fillStyle = hg; cx.fillRect(-12, 40, 70, 70); cx.globalCompositeOperation = 'source-over';
    }
    cx.drawImage(sprite(P), -10, 0, 66, 84);
    cx.restore();
  }

  // ---------- sky: streaming stars around the moon, a slight turn of the whole sky, shooting stars ----------
  function mkStars(g) { stars = []; var dg = Math.hypot(VW, VH); for (var i = 0; i < 60; i++) { var z = Math.random(); stars.push({ a: rnd(0, TAU), r: g.R * 1.25 + Math.sqrt(Math.random()) * dg * 0.6, z: z, s: 0.5 + z * 1.1 }); } }
  var sky = D.querySelector('.ns-sky'), skyA = null;
  function skyTurn(on, ms, deg) {
    try {
      sky = sky || D.querySelector('.ns-sky'); if (!sky || !sky.animate) return;
      if (skyA) { try { skyA.cancel(); } catch (e) {} skyA = null; }
      if (!on) return;
      var a = sky.getBoundingClientRect(), g = moonGeo(); sky.style.transformOrigin = (g.x - a.left).toFixed(0) + 'px ' + (g.y - a.top).toFixed(0) + 'px';
      var sc = 1 + Math.min(0.16, deg * 0.04);
      skyA = sky.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(' + deg + 'deg) scale(' + sc + ')', offset: 0.35 }, { transform: 'rotate(' + deg + 'deg) scale(' + sc + ')', offset: 0.7 }, { transform: 'rotate(0deg) scale(1)' }], { duration: ms, easing: 'ease-in-out' });
      skyA.onfinish = function () { skyA = null; };
    } catch (e) {}
  }
  function shoot(n) {
    sky = sky || D.querySelector('.ns-sky'); if (!sky || !sky.animate || !sky.offsetParent || D.hidden || still()) return;
    var w = sky.clientWidth, h = sky.clientHeight; if (w < 120 || h < 60) return;
    for (var i = 0; i < (n || 1); i++) (function (i) {
      setTimeout(function () {
        var b = D.createElement('i'); b.className = 'r258ss'; var a = rnd(0.25, 0.7) * (Math.random() < 0.5 ? 1 : -1), dirx = a > 0 ? 1 : -1, ang = dirx > 0 ? a : Math.PI + a, dist = rnd(0.22, 0.4) * w, len = rnd(80, 130);
        b.style.cssText = 'left:' + rnd(8, 92).toFixed(1) + '%;top:' + rnd(3, 50).toFixed(1) + '%;width:' + len.toFixed(0) + 'px';
        sky.appendChild(b);
        var an = b.animate([{ transform: 'translate(0,0) rotate(' + ang + 'rad)', opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 0.9, offset: 0.7 }, { transform: 'translate(' + (Math.cos(ang) * dist).toFixed(0) + 'px,' + (Math.sin(ang) * dist).toFixed(0) + 'px) rotate(' + ang + 'rad)', opacity: 0 }], { duration: rnd(850, 1300), easing: 'cubic-bezier(.3,.1,.5,1)' });
        an.onfinish = function () { b.remove(); };
      }, i * rnd(260, 520));
    })(i);
  }
  (function loop() { setTimeout(function () { try { shoot(Math.random() < 0.2 ? 2 : 1); } catch (e) {} loop(); }, rnd(5000, 11000)); })();
  setTimeout(function () { try { shoot(1); } catch (e) {} }, 1800);

  // ---------- hide the real bar while its rocket is away ----------
  function hideBar(hk, on) {
    if (!hideSt) { hideSt = D.createElement('style'); hideSt.id = 'r258Hide'; D.head.appendChild(hideSt); }
    hideSt.textContent = on ? '#r215Chart .r215-bar[data-hk="' + hk + '"] .r215-stk{opacity:0!important;transition:none!important}' : '';
  }

  // ---------- start ----------
  function findBar(hk) {
    var s = D.querySelector('#r215Chart .r215-bar[data-hk="' + hk + '"] .r215-stk'); if (!s) return null;
    var r = s.getBoundingClientRect(); if (!r.width || !r.height || !s.offsetParent) return null;
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }
  function go(o) {
    var g = moonGeo(); if (!g.ok || acts.length >= 3) return false;
    var kind = 'entry', hk = null;
    try { var la = typeof lastAddedEntry !== 'undefined' ? lastAddedEntry : null; if (la && la.hk && getGoal() > 0 && count(la.hk) >= getGoal()) { kind = 'goal'; hk = la.hk; } } catch (e) {}
    var begin = function (bar) {
      var g2 = moonGeo(); if (!g2.ok) { o.onLand && o.onLand(null); return; }
      var from = bar ? { x: bar.x + bar.w / 2, y: bar.y + bar.h / 2 } : o.from;
      var a = { kind: kind, hk: bar ? hk : null, bar: bar, from: from, P: o.pal || pal(), col: o.col, onLand: o.onLand, landed: false, t0: performance.now(), laps: kind === 'goal' ? 2 : 1, dir: 1, th0: from.x >= g2.x ? 0.25 * Math.PI : 0.9 * Math.PI, ps: [], parts: 0 };
      a.H = clamp(g2.R * 0.7, 34, 70);
      var dm = bar ? 460 : 0; a.d = { morph: dm, launch: 950, orbit: a.laps * 1500, land: 1050, desc: 520, hold: 650, fade: 320 };
      var c = 0; ['morph', 'launch', 'orbit', 'land', 'desc', 'hold', 'fade'].forEach(function (k) { a.ps.push(c); c += a.d[k]; }); a.total = c;
      if (bar) hideBar(hk, true);
      ensure(); mkStars(g2); acts.push(a);
      try { if (o.snd) o.snd(); } catch (e) {}
      skyTurn(true, a.total, kind === 'goal' ? 4 : 2.2); if (kind === 'goal') shoot(2);
      setTimeout(function () { if (!a.landed) land(a, null); if (acts.indexOf(a) >= 0) finish(a); }, a.total + 2500);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    if (kind === 'goal') {   // the chart redraws a moment after the entry: wait for the bar (max ~0.7 s), else fly from the button
      var tries = 0; (function look() { var b = findBar(hk); if (b || tries++ > 9) begin(b); else setTimeout(look, 70); })();
    } else begin(null);
    return true;
  }
  function land(a, at) { if (a.landed) return; a.landed = true; try { a.onLand && a.onLand(at); } catch (e) {} }
  function finish(a) { var i = acts.indexOf(a); if (i >= 0) acts.splice(i, 1); if (a.hk) { var again = acts.some(function (x) { return x.hk === a.hk; }); if (!again) hideBar(a.hk, false); } }

  // ---------- one actor at time t: position, heading, size, flame, alpha, in front of the moon? ----------
  function pose(a, g, now) {
    var t = now - a.t0, ps = a.ps, d = a.d, H = a.H, r = { x: a.from.x, y: a.from.y, ang: 0, sc: 1, flame: 0, al: 1, front: true, pill: 0, spd: 0 };
    var P0 = a.from, E = orb(g, a.th0, 1), tg0 = orbTan(g, a.th0);
    if (t < ps[1]) {   // bar -> rocket
      var u = sm(t / Math.max(1, d.morph)); r.pill = 1 - u; r.sc = 0.4 + 0.6 * u; r.al = u; r.ang = 0; r.flame = 0; r.y = P0.y - (a.bar ? a.bar.h / 2 - H * 0.5 : 0) * (1 - u) - 4 * u; return r;
    }
    if (t < ps[2]) {   // lift off, swing in to the orbit
      var u2 = clamp((t - ps[1]) / d.launch, 0, 1), dist = Math.hypot(E.x - P0.x, E.y - P0.y), S = { x: P0.x, y: P0.y - (a.bar ? H * 0.2 : 0) };
      var c1 = { x: S.x + (E.x - S.x) * 0.12, y: S.y - Math.max(60, dist * 0.45) }, c2 = { x: E.x - tg0.x * dist * 0.45, y: E.y - tg0.y * dist * 0.45 };
      var e = u2 * u2 * (3 - 2 * u2) * 0.55 + u2 * 0.45, p = cubic(S, c1, c2, E, e), p2 = cubic(S, c1, c2, E, Math.min(1, e + 0.01)), v = { x: p2.x - p.x, y: p2.y - p.y };
      r.x = p.x; r.y = p.y; r.ang = angOf(v); r.flame = 1; r.sc = 1; r.front = true; r.spd = 0.4 + 0.6 * u2; return r;
    }
    if (t < ps[3]) {   // laps
      var u3 = clamp((t - ps[2]) / d.orbit, 0, 1), ee = 0.3 * sm(u3) + 0.7 * u3, th = a.th0 + a.dir * TAU * a.laps * ee, rs = 1 - 0.07 * u3, pp = orb(g, th, rs), tt = orbTan(g, th);
      r.x = pp.x; r.y = pp.y; r.ang = angOf({ x: tt.x * a.dir, y: tt.y * a.dir }); r.flame = 1; var sn = Math.sin(th); r.sc = 1 + 0.15 * sn; r.front = sn >= 0; r.al = r.front ? 1 : 0.9; r.spd = 1; a.thEnd = th; a.rsEnd = rs; return r;
    }
    var thE = a.thEnd == null ? a.th0 + a.dir * TAU * a.laps : a.thEnd, PE = orb(g, thE, a.rsEnd || 0.93), tE = orbTan(g, thE), HV = { x: g.x, y: g.y - g.R - H * 0.82 };
    if (t < ps[4]) {   // swing up over the moon and hover above its top
      var u4 = clamp((t - ps[3]) / d.land, 0, 1), L = Math.hypot(HV.x - PE.x, HV.y - PE.y) * 0.5, q = cubic(PE, { x: PE.x + tE.x * a.dir * L, y: PE.y + tE.y * a.dir * L }, { x: HV.x + (PE.x < g.x ? -1 : 1) * H * 0.3, y: HV.y - H * 0.9 }, HV, sm(u4)), q2 = cubic(PE, { x: PE.x + tE.x * a.dir * L, y: PE.y + tE.y * a.dir * L }, { x: HV.x + (PE.x < g.x ? -1 : 1) * H * 0.3, y: HV.y - H * 0.9 }, HV, Math.min(1, sm(u4) + 0.01));
      var aH = angOf({ x: q2.x - q.x, y: q2.y - q.y }); r.x = q.x; r.y = q.y; r.ang = angMix(aH, 0, sm((u4 - 0.45) / 0.55)); r.flame = 1; r.sc = 1 + 0.15 * Math.sin(thE) * (1 - u4); r.front = !(u4 < 0.25 && Math.sin(thE) < 0); r.spd = 0.8 * (1 - u4) + 0.1; return r;
    }
    var FY = g.y - g.R * 0.99 - H * 0.4;   // standing on the moon
    if (t < ps[5]) {   // descend, touch down
      var u5 = clamp((t - ps[4]) / d.desc, 0, 1), bob = Math.sin(u5 * Math.PI * 2) * 2 * (1 - u5);
      r.x = g.x; r.y = HV.y + (FY - HV.y) * io(u5) + bob; r.ang = 0; r.flame = 1 - sm(u5) * 0.85; r.spd = 0; if (u5 >= 0.97) r.touch = true; return r;
    }
    var u6 = clamp((t - ps[5]) / d.hold, 0, 1); r.x = g.x; r.y = FY; r.ang = 0; r.flame = 0; r.touch = true; r.sq = u6 < 0.25 ? (0.9 + 0.1 * sm(u6 / 0.25)) : 1; r.hop = u6 < 0.3 ? Math.sin(u6 / 0.3 * Math.PI) * 3 : 0;
    r.y -= r.hop || 0; r.landedT = u6; if (t >= ps[6]) { r.al = 1 - clamp((t - ps[6]) / d.fade, 0, 1); }
    return r;
  }

  // ---------- frame ----------
  function frame(now) {
    raf = 0; var dt = Math.min(48, now - last), cT0 = performance.now(); last = now; ensure();
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, VW, VH);
    var g = moonGeo(), live = acts.length > 0, wantOm = 0;
    if (live && !g.ok) { a258gone = a258gone || now; if (now - a258gone > 500) { acts.slice().forEach(function (a) { land(a, null); finish(a); }); } } else a258gone = 0;
    var poses = acts.map(function (a) { var p = pose(a, g, now); a.p = p; if (p.spd > wantOm) wantOm = p.spd; return p; });
    // sky streaks
    omega += (wantOm - omega) * Math.min(1, dt / (wantOm > omega ? 220 : 480)); var sa = omega;
    if (sa > 0.02) {
      cx.lineCap = 'round'; var sw = 2.1 * sa;
      stars.forEach(function (s) {
        s.a -= sw * (0.3 + 0.9 * s.z) * dt / 1000 * (1 + 120 / (s.r + 60)); var sx = g.x + Math.cos(s.a) * s.r, sy = g.y + Math.sin(s.a) * s.r * 0.78;
        if (sx < -20 || sx > VW + 20 || sy < -20 || sy > VH + 20) return;
        var ln = (0.02 + 0.07 * s.z) * sa, ex = g.x + Math.cos(s.a + ln) * s.r, ey = g.y + Math.sin(s.a + ln) * s.r * 0.78;
        cx.strokeStyle = 'rgba(255,240,244,' + ((0.12 + 0.4 * s.z) * Math.min(1, sa * 1.3)).toFixed(3) + ')'; cx.lineWidth = s.s; cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(ex, ey); cx.stroke();
      });
    }
    // sparks: spawn at the tail
    acts.forEach(function (a) {
      var p = a.p; if (!p || p.flame < 0.1 || p.al < 0.2) return; var H = a.H * p.sc, tx = p.x - Math.sin(p.ang) * H * 0.5, ty = p.y + Math.cos(p.ang) * H * 0.5;
      a.parts += dt * 0.06 * p.flame; while (a.parts >= 1) { a.parts -= 1; parts.push({ x: tx + rnd(-2, 2), y: ty + rnd(-2, 2), vx: -Math.sin(p.ang) * rnd(10, 30) + rnd(-8, 8), vy: Math.cos(p.ang) * rnd(10, 30) + rnd(-8, 8), age: 0, life: rnd(380, 700), s: rnd(1, 2.3) * (H / 50), col: Math.random() < 0.7 ? a.P.t2 : [255, 255, 255], front: p.front }); }
    });
    for (var i = parts.length - 1; i >= 0; i--) { var q = parts[i]; q.age += dt; if (q.age >= q.life) { parts.splice(i, 1); continue; } q.x += q.vx * dt / 1000; q.y += q.vy * dt / 1000; }
    function drawParts(front) { cx.globalCompositeOperation = 'lighter'; parts.forEach(function (q) { if (q.front !== front) return; var k = 1 - q.age / q.life; cx.fillStyle = rgbA(q.col, (k * 0.8).toFixed(3)); cx.beginPath(); cx.arc(q.x, q.y, q.s * (0.4 + 0.6 * k), 0, TAU); cx.fill(); }); cx.globalCompositeOperation = 'source-over'; }
    function drawActs(front) {
      acts.forEach(function (a) {
        var p = a.p; if (!p || p.front !== front) return;
        if (p.pill > 0.01 && a.bar) { var bw = a.bar.w, bh = a.bar.h, k = p.pill; cx.save(); cx.globalAlpha = k; var gr = cx.createLinearGradient(0, a.bar.y, 0, a.bar.y + bh); gr.addColorStop(0, rgbA(a.P.t2, 0.85)); gr.addColorStop(1, rgbA(a.P.t1, 0.4)); cx.fillStyle = gr; cx.shadowColor = rgbA(a.P.t1, 0.8); cx.shadowBlur = 10; var w = bw * (0.45 + 0.55 * k), hh = bh * (0.3 + 0.7 * k), cxm = a.bar.x + bw / 2, cym = p.y; cx.beginPath(); (cx.roundRect ? cx.roundRect(cxm - w / 2, cym - hh / 2, w, hh, 6) : cx.rect(cxm - w / 2, cym - hh / 2, w, hh)); cx.fill(); cx.restore(); }
        var sx = 1, sy = 1; if (p.sq) { sy = p.sq; sx = 1 + (1 - p.sq) * 0.8; }
        drawRocket(p.x, p.y, p.ang, a.H * p.sc * (front ? 1 : 0.94), p.flame, p.al, a.P, sx, sy);
      });
    }
    // behind the moon: drawn first, then the moon disc cuts it away
    drawParts(false); drawActs(false);
    if (live && g.R > 0 && (acts.some(function (a) { return a.p && !a.p.front; }) || parts.some(function (q) { return !q.front; }))) { cx.save(); cx.globalCompositeOperation = 'destination-out'; var mg = cx.createRadialGradient(g.x, g.y, g.R * 0.9, g.x, g.y, g.R * 1.0); mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = mg; cx.beginPath(); cx.arc(g.x, g.y, g.R * 1.01, 0, TAU); cx.fill(); cx.restore(); }
    // light of the rocket on the moon face (clipped to the disc)
    acts.forEach(function (a) {
      var p = a.p; if (!p || p.al < 0.2) return; var dd = Math.hypot(p.x - g.x, p.y - g.y), k = clamp(1 - (dd - g.R * 0.5) / (g.R * 1.7), 0, 1) * (p.flame > 0.1 || p.touch ? 1 : 0.3); if (k <= 0.02) return;
      cx.save(); cx.beginPath(); cx.arc(g.x, g.y, g.R * 0.99, 0, TAU); cx.clip(); cx.globalCompositeOperation = 'lighter';
      var lg = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, g.R * 1.1); lg.addColorStop(0, rgbA(a.P.t2, (0.34 * k * p.al).toFixed(3))); lg.addColorStop(1, rgbA(a.P.t1, 0)); cx.fillStyle = lg; cx.fillRect(g.x - g.R, g.y - g.R, g.R * 2, g.R * 2); cx.restore();
    });
    drawParts(true); drawActs(true);
    // touch-down: ring on the moon top, moon pulse (R126 land), then the actor ends
    acts.slice().forEach(function (a) {
      var p = a.p; if (p && p.touch && !a.landed) { rings.push({ x: g.x, y: g.y - g.R * 0.96, t0: now, P: a.P, R: g.R }); land(a, { x: p.x, y: p.y }); }
      if (now - a.t0 >= a.total) finish(a);
    });
    for (var j = rings.length - 1; j >= 0; j--) {
      var rg = rings[j], tt = (now - rg.t0) / 800; if (tt >= 1) { rings.splice(j, 1); continue; }
      cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = (1 - tt) * 0.85; cx.strokeStyle = rgbA(rg.P.t2, 1); cx.lineWidth = 1.6 * (1 - tt) + 0.5; cx.shadowColor = rgbA(rg.P.t1, 1); cx.shadowBlur = 8; cx.beginPath(); cx.ellipse(rg.x, rg.y, rg.R * (0.25 + 0.95 * tt), rg.R * (0.08 + 0.3 * tt), 0, 0, TAU); cx.stroke(); cx.restore();
    }
    COST.n++; COST.ms += performance.now() - cT0; if (performance.now() - cT0 > COST.max) COST.max = performance.now() - cT0;
    if (acts.length || parts.length || rings.length || omega > 0.02) raf = requestAnimationFrame(frame);
    else { cx.clearRect(0, 0, VW, VH); cv.style.display = 'none'; }
  }
  W.addEventListener('resize', function () { if (cv && cv.style.display === 'block') ensure(); });
  W.__r258 = { cost: COST, go: go, shoot: shoot, active: function () { return acts.length; }, goalKind: function (hk) { try { return getGoal() > 0 && count(hk) >= getGoal(); } catch (e) { return false; } } };
})();
