(function () {
  // R256/R257: opening screen = big moon, a rocket flies a tilted orbit (behind and in front of the moon), lands on top,
  // the stars turn with warp ghosts, and at the end moon + rocket fly into the Day End moon.
  // Only transform / opacity / filter animations (Web Animations API); no per-frame JS.
  if (location.protocol === 'file:' || window.__r256off) return;
  var d = document.documentElement;
  try {
    if (!d.animate || !d.insertBefore) return;
    var vw = innerWidth, vh = innerHeight, D2R = Math.PI / 180;
    var S = Math.max(150, Math.min(280, 0.44 * Math.min(vw, vh)));
    var H = S * 0.27, A0 = S * 0.8, B0 = S * 0.3, Rm = S / 2, dL = Rm + H / 2 - 2, dH = dL + H * 0.3;
    var T = 1900, NS = 10, LAG = 42, TH0 = 200;
    d.style.setProperty('--S', S + 'px');
    // ---- palette colour (read at start; the app is not loaded yet) ----
    function rd(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function hsl(h, s, l) { s /= 100; l /= 100; var a = s * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1))))); }; return [f(0), f(8), f(4)]; }
    var pid = rd('hub_palette'); if (pid && pid.charAt(0) === '"') { try { pid = JSON.parse(pid); } catch (e) {} }
    var HU = { blue: 219, purple: 268, green: 146, yellow: 63, pink: 328 }, hue = null, ach = false;
    if (pid === 'mono' || pid === 'grey') ach = true;
    else if (HU[pid] !== undefined) hue = HU[pid];
    else if (pid === 'custom') {
      try {
        var cu = JSON.parse(rd('hub_palette_custom') || '{}'), mm = /^#?([0-9a-f]{6})$/i.exec(cu.c || '');
        if (mm) {
          var nn = parseInt(mm[1], 16), r_ = nn >> 16 & 255, g_ = nn >> 8 & 255, b_ = nn & 255, mx = Math.max(r_, g_, b_), mn = Math.min(r_, g_, b_), df = mx - mn;
          if (df < 20) ach = true; else { var hh = mx === r_ ? ((g_ - b_) / df) % 6 : mx === g_ ? (b_ - r_) / df + 2 : (r_ - g_) / df + 4; hh *= 60; hue = hh < 0 ? hh + 360 : hh; }
        }
      } catch (e) {}
    }
    var acc = [239, 51, 64], lig = [255, 120, 132], drk = [150, 14, 30];
    if (ach) { acc = [200, 200, 206]; lig = [255, 255, 255]; drk = [90, 90, 96]; }
    else if (hue !== null) { acc = hsl(hue, 82, 52); lig = hsl(hue, 92, 72); drk = hsl(hue, 80, 30); }
    d.style.setProperty('--r256a', acc.join(',')); d.style.setProperty('--r256l', lig.join(',')); d.style.setProperty('--r256d', drk.join(','));
    d.style.setProperty('--r256h', ach ? 'saturate(0)' : (hue === null ? 'none' : 'hue-rotate(' + Math.round(hue - 352) + 'deg)'));
    var seed = 256, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    var sm = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    // ---- star layers: far + mid (box-shadow dots, each with 2 warp ghosts), big soft stars, shooting stars ----
    var sk = document.createElement('div'); sk.id = 'r256s'; sk.setAttribute('aria-hidden', 'true');
    var Rmax = Math.sqrt(Math.pow(vw / 2, 2) + Math.pow(Math.max(vh * 0.46, vh * 0.54), 2)) + 30, area = Math.PI * Rmax * Rmax;
    function layer(n, sz, al) {
      var u = document.createElement('div'), s = []; u.className = 'ly';
      for (var i = 0; i < n; i++) { var a = rnd() * 6.2832, q = Rmax * Math.sqrt(rnd()); s.push(Math.round(Math.cos(a) * q) + 'px ' + Math.round(Math.sin(a) * q) + 'px 0 0 rgba(' + (rnd() < 0.3 ? '255,170,180' : '255,255,255') + ',' + (al * (0.55 + rnd() * 0.45)).toFixed(2) + ')'); }
      u.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;box-shadow:' + s.join(',');
      return u;
    }
    function ghost(u, op) { var g = u.cloneNode(true); g.style.opacity = op; return g; }
    var far = layer(Math.min(600, Math.round(area / 5500)), 1.3, 0.6), mid = layer(Math.min(260, Math.round(area / 12000)), 1.9, 0.85);
    var far1 = ghost(far, 0.45), far2 = ghost(far, 0.22), mid1 = ghost(mid, 0.5), mid2 = ghost(mid, 0.25);
    var big = document.createElement('div'); big.className = 'bg';
    for (var bi = 0; bi < 8; bi++) { var bs = 12 + rnd() * 14, ba = rnd() * 6.2832, bq = Rmax * (0.25 + 0.7 * Math.sqrt(rnd())), it = document.createElement('i'); it.style.cssText = 'width:' + bs.toFixed(0) + 'px;height:' + bs.toFixed(0) + 'px;left:' + (Math.cos(ba) * bq - bs / 2).toFixed(0) + 'px;top:' + (Math.sin(ba) * bq - bs / 2).toFixed(0) + 'px;opacity:' + (0.5 + rnd() * 0.5).toFixed(2); big.appendChild(it); }
    [far2, far1, far, mid2, mid1, mid, big].forEach(function (e) { sk.appendChild(e); });
    for (var si = 0; si < 2; si++) { var ss = document.createElement('i'); ss.className = 'ss'; ss.style.cssText = 'left:' + (si ? 8 : 22) + '%;top:' + (si ? 30 : 8) + '%;animation-delay:' + (si ? -1.6 : -4.2) + 's;animation-duration:' + (si ? 6.1 : 5.2) + 's'; sk.appendChild(ss); }
    var nr = document.getElementById('r170ld');
    if (nr) d.insertBefore(sk, nr); else d.appendChild(sk);
    // ---- rocket actors (one under the moon, one over it, each clipped to one half of the screen) ----
    function SVGf(q) { return ('<svg viewBox="-10 0 66 84" width="100%" height="100%"><defs>' +
      '<linearGradient id="r256b" x1="0" x2="1"><stop offset="0" stop-color="#7d838f"/><stop offset=".38" stop-color="#fff"/><stop offset=".7" stop-color="#d4d7de"/><stop offset="1" stop-color="#6a707c"/></linearGradient>' +
      '<linearGradient id="r256n" x1="0" x2="1"><stop offset="0" style="stop-color:rgb(var(--r256d,150,14,30))"/><stop offset=".4" style="stop-color:rgb(var(--r256l,255,120,132))"/><stop offset="1" style="stop-color:rgb(var(--r256d,150,14,30))"/></linearGradient>' +
      '<radialGradient id="r256w" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".45" style="stop-color:rgb(var(--r256l,255,120,132))"/><stop offset="1" style="stop-color:rgb(var(--r256d,150,14,30))"/></radialGradient></defs>' +
      '<path d="M9 52Q-4 62-8 84L9 72Z" fill="url(#r256n)"/><path d="M37 52Q50 62 54 84L37 72Z" fill="url(#r256n)"/>' +
      '<path d="M14 72h18l-3 9H17z" fill="#3b3f48"/>' +
      '<path d="M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z" fill="url(#r256b)"/>' +
      '<path d="M23 1c5 6 9 14 11 23H12C14 15 18 7 23 1z" fill="url(#r256n)"/>' +
      '<rect x="8" y="60" width="30" height="4" style="fill:rgb(var(--r256a,239,51,64))"/>' +
      '<circle cx="23" cy="42" r="8" fill="#1c0006"/><circle class="w" cx="23" cy="42" r="6" fill="url(#r256w)"/></svg>').replace(/r256([bnw])\b/g, 'r256$1' + q); }
    function mkActor(root, q) {
      var lay = document.createElement('div'); lay.className = 'lay';
      var ac = document.createElement('div'); ac.className = 'ac';
      var h = ''; for (var i = 0; i < NS; i++) h += '<b class="sp"></b>';
      ac.innerHTML = h + '<div class="r">' + SVGf(q) + '<div class="f"><i></i></div><u class="an"><s></s></u></div>';
      lay.appendChild(ac); root.appendChild(lay);
      return { lay: lay, ac: ac, r: ac.querySelector('.r'), f: ac.querySelector('.f'), an: ac.querySelector('.an'), at: ac.querySelector('.an s'), sp: [].slice.call(ac.querySelectorAll('.sp')) };
    }
    var rb = document.createElement('div'); rb.id = 'r256b'; rb.setAttribute('aria-hidden', 'true');
    var rf = document.createElement('div'); rf.id = 'r256'; rf.setAttribute('aria-hidden', 'true');
    var AB = mkActor(rb, 'x');
    var lt = document.createElement('div'); lt.id = 'r256l'; lt.innerHTML = '<i></i>'; rf.appendChild(lt);
    var AF = mkActor(rf, 'y');
    var wv = document.createElement('div'); wv.id = 'r256w'; rf.appendChild(wv);
    d.appendChild(rb); d.appendChild(rf);
    d.classList.add('r256-on');
    var AS = [AB, AF], light = lt.firstChild;
    // ---- path maths (positions relative to the moon centre) ----
    function orbFn(th0) { return function (t) { var th = th0 + 360 * t / T, r = th * D2R, sn = Math.sin(r); return { x: A0 * Math.cos(r), y: B0 * sn, s: 1 + 0.2 * sn, l: 0.55 * Math.pow(Math.max(0, sn), 0.7), w: 0 }; }; }
    function landFn(ths, sweep, D, orb) {
      return function (t) {
        if (t < 0) return orb(t);
        var tt = Math.min(1, t / D), u = 1 - Math.pow(1 - tt, 1.8), th = ths + sweep * u, r = th * D2R, sn = Math.sin(r), m = sm((u - 0.3) / 0.7);
        var a = A0 + (dH - A0) * m, b = B0 + (dH - B0) * m;
        return { x: a * Math.cos(r), y: b * sn, s: 1 + 0.2 * sn * (1 - m), l: 0.55 * Math.pow(Math.max(0, sn), 0.7) * (1 - m) + 0.35 * m, w: sm((u - 0.72) / 0.28) };
      };
    }
    // keyframes of one element: mode h = rocket, s = spark k, l = moon light; L = time lag (ms); Dt = animation length
    function kfs(fn, L, Dt, N, mode, k, fadeAt) {
      var out = [], prev = 0, first = 1;
      for (var i = 0; i <= N; i++) {
        var ta = i / N * Dt, t = ta - L, p = fn(t), q1 = fn(t - 6), q2 = fn(t + 6), dx = q2.x - q1.x, dy = q2.y - q1.y, rot;
        if (Math.abs(dx) + Math.abs(dy) < 1e-4) rot = prev; else rot = Math.atan2(dx, -dy) / D2R;
        if (!first) { while (rot - prev > 180) rot -= 360; while (rot - prev < -180) rot += 360; }
        first = 0; prev = rot;
        var tg = 360 * Math.round(rot / 360); rot = rot + (tg - rot) * p.w;
        var rr = rot * D2R, nx = Math.sin(rr), ny = -Math.cos(rr), o = { offset: i / N };
        if (mode === 'h') { o.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + p.s.toFixed(3) + ')'; o.opacity = 1; }
        else if (mode === 's') {
          var tx = p.x - nx * H * 0.62 * p.s, ty = p.y - ny * H * 0.62 * p.s, f = fadeAt ? 1 - sm((ta - fadeAt) / 450) : 1;
          o.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + (p.s * (1 - k / NS * 0.65)).toFixed(3) + ')'; o.opacity = ((1 - k / NS) * 0.9 * f).toFixed(3);
        } else { o.transform = 'translate(' + (p.x * 0.85).toFixed(1) + 'px,' + (p.y * 0.85).toFixed(1) + 'px)'; o.opacity = p.l.toFixed(3); }
        out.push(o);
      }
      return out;
    }
    // starts the flight of rocket + sparks (both actors) + moon light; returns the animations (rocket of actor i = index i*(NS+1))
    function fly(fn, Dt, N, o, fadeAt, Dh) {
      var ho = Object.assign({}, o, { duration: Dh || o.duration }), so = Object.assign({}, o, { duration: Dt }), res = [];
      var hk = kfs(fn, 0, Dh || Dt, N, 'h'), lk = kfs(fn, 0, Dh || Dt, N, 'l'), spk = [];
      for (var k = 0; k < NS; k++) spk.push(kfs(fn, (k + 1) * LAG, Dt, N, 's', k, fadeAt));
      AS.forEach(function (A) { res.push(A.r.animate(hk, ho)); for (var k = 0; k < NS; k++) res.push(A.sp[k].animate(spk[k], so)); });
      res.push(light.animate(lk, ho));
      return res;
    }
    var orbAnims = fly(orbFn(TH0), T, 72, { duration: T, iterations: Infinity });
    AS.forEach(function (A) { A.ac.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' }); });
    // ---- spin the sky ----
    var spin = function (el, sec, lag) { return el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: sec * 1000, iterations: Infinity, delay: lag ? lag * 1000 : 0, fill: lag ? 'both' : 'none' }); };
    var skyL = [
      { el: far, sec: 40, a: spin(far, 40) }, { el: far1, sec: 40, a: spin(far1, 40, 0.05), g: far }, { el: far2, sec: 40, a: spin(far2, 40, 0.1), g: far },
      { el: mid, sec: 20, a: spin(mid, 20) }, { el: mid1, sec: 20, a: spin(mid1, 20, 0.05), g: mid }, { el: mid2, sec: 20, a: spin(mid2, 20, 0.1), g: mid },
      { el: big, sec: 11, a: spin(big, 11) }
    ];
    if (nr) { nr.style.transformOrigin = '50% 46%'; skyL.push({ el: nr, sec: 12, a: spin(nr, 12) }); }
    var now = Date.now(), t0 = now, quick = false;
    try { var lt_ = +rd('r256_t') || 0; quick = !!(lt_ && now - lt_ >= 0 && now - lt_ < 120000); } catch (e) {}
    function stamp() { try { localStorage.setItem('r256_t', String(Date.now())); } catch (e) {} }
    // ---- hand-off target: the Day End moon ----
    function vis(r) { return r && r.width > 16 && r.height > 16 && r.bottom > 0 && r.right > 0 && r.left < vw && r.top < vh; }
    function target() {
      var e = document.getElementById('r191Moon'), r = e && e.getBoundingClientRect();
      if (e && vis(r) && getComputedStyle(e).display !== 'none') return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) * 0.62 };
      var fr = document.getElementById('fDay');
      if (fr && fr.contentDocument && getComputedStyle(fr).display !== 'none') {
        var fm = fr.contentDocument.getElementById('moonCv'), fb = fr.getBoundingClientRect();
        if (fm) { var m = fm.getBoundingClientRect(), q = { left: m.left + fb.left, top: m.top + fb.top, width: m.width, height: m.height }; q.right = q.left + q.width; q.bottom = q.top + q.height; if (vis(q)) return { x: q.left + q.width / 2, y: q.top + q.height / 2, s: Math.min(q.width, q.height) * 0.62 }; }
      }
      e = document.getElementById('hbMoon'); r = e && e.getBoundingClientRect();
      if (e && vis(r) && getComputedStyle(e).display !== 'none') return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) * 0.62 };
      return null;
    }
    function handoff(cb) {
      var tg = null; try { tg = target(); } catch (e) {}
      if (!tg) { cb(); return; }
      var mn = document.createElement('div'); mn.id = 'r256mn'; mn.setAttribute('aria-hidden', 'true');
      mn.style.cssText = '--r152p:1;animation:none;filter:' + (getComputedStyle(d, '::after').filter || 'none');
      d.insertBefore(mn, rf); d.classList.add('r256-ho');
      var to = 'translate(' + (tg.x - vw / 2).toFixed(1) + 'px,' + (tg.y - vh * 0.46).toFixed(1) + 'px) scale(' + (tg.s / S).toFixed(4) + ')';
      var kf = [{ transform: 'none', opacity: 1 }, { transform: to, opacity: 1, offset: 0.86 }, { transform: to, opacity: 0 }], op = { duration: 1300, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' };
      mn.animate(kf, op); rf.style.transformOrigin = '50% 46%'; rf.animate(kf, op);
      cb();
    }
    // ---- clean-up after the app is shown ----
    try {
      var mo = new MutationObserver(function () {
        if (!d.classList.contains('r128-ready')) return;
        mo.disconnect();
        setTimeout(function () {
          try { [nr, sk, rb, rf, document.getElementById('r256mn')].forEach(function (e) { if (e) { (e.getAnimations ? e.getAnimations({ subtree: true }) : []).forEach(function (a) { a.cancel(); }); e.remove(); } }); d.classList.remove('r256-ho'); } catch (e) {}
        }, d.classList.contains('r256-ho') ? 1700 : 700);
      });
      mo.observe(d, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    // ---- landing ----
    var started = 0;
    window.__r256Land = function (cb) {
      if (started) return; started = 1;
      var fin = function (skip) { if (fin.d) return; fin.d = 1; stamp(); if (skip === true) cb(); else handoff(cb); };
      if (document.hidden) { fin(true); return; }
      d.addEventListener('pointerdown', function () { fin(true); }, { once: true, capture: true });
      var wait = Math.max(0, (quick ? 250 : 1100) - (Date.now() - t0));
      setTimeout(function () { try { run(fin); } catch (e) { fin(true); } }, wait);
    };
    function run(fin) {
      var pr = orbAnims[0].effect.getComputedTiming().progress || 0, ths = TH0 + pr * 360, rem = (((270 - ths) % 360) + 360) % 360, sweep = rem < 170 ? rem + 360 : rem;
      var D = Math.max(1400, Math.min(2700, sweep * 8)) * (quick ? 0.65 : 1), Lm = (NS + 1) * LAG;
      var land = fly(landFn(ths, sweep, D, orbFn(ths)), D + Lm, 90, { duration: D + Lm, fill: 'forwards' }, D - 250, D);
      orbAnims.forEach(function (a) { a.cancel(); });
      // the sky slows down with the rocket; ghosts merge back into their stars
      var dur = D + 500, ease = 'cubic-bezier(.25,.5,.4,1)';
      skyL.forEach(function (s) {
        var mainA = s.g ? skyL.filter(function (q) { return q.el === s.g; })[0].a : s.a;
        var am = -(mainA.effect.getComputedTiming().progress || 0) * 360, ag = -(s.a.effect.getComputedTiming().progress || 0) * 360;
        var dl = ((((ag - am + 540) % 360) + 360) % 360) - 180, om = 360 / s.sec, af = am - om * dur / 1000 / 2;
        s.a.cancel();
        s.el.animate([{ transform: 'rotate(' + (am + (s.g ? dl : 0)).toFixed(2) + 'deg)' }, { transform: 'rotate(' + af.toFixed(2) + 'deg)' }], { duration: dur, easing: ease, fill: 'forwards' });
      });
      AF.f.animate([{ transform: 'scaleY(1)', offset: 0 }, { transform: 'scaleY(1)', offset: 0.5 }, { transform: 'scaleY(1.5)', offset: 1 }], { duration: D, fill: 'forwards' });
      var headF = land[NS + 1], td = 0, s2 = 0;
      headF.onfinish = stage2; setTimeout(stage2, D + 700);
      function stage2() {
        if (s2) return; s2 = 1;
        AF.lay.style.clipPath = 'none'; rb.style.display = 'none';
        var y = function (v) { return 'translate(0px,' + (-v).toFixed(1) + 'px) rotate(0deg) scale(1)'; };
        var a2 = AF.r.animate([{ transform: y(dH), offset: 0, easing: 'ease-in-out' }, { transform: y(dH + 3), offset: 0.18, easing: 'ease-in-out' }, { transform: y(dH), offset: 0.36, easing: 'cubic-bezier(.5,0,.5,1)' }, { transform: y(dL), offset: 1 }], { duration: quick ? 560 : 820, fill: 'forwards' });
        a2.onfinish = touch; setTimeout(touch, (quick ? 560 : 820) + 700);
      }
      function touch() {
        if (td) return; td = 1;
        var sc = function (v, x, yy) { return 'translate(0px,' + (-v).toFixed(1) + 'px) rotate(0deg) scale(' + x + ',' + yy + ')'; };
        AF.r.animate([{ transform: sc(dL, 1, 1), offset: 0, easing: 'ease-out' }, { transform: sc(dL - H * 0.04, 1.07, 0.9), offset: 0.22, easing: 'ease-out' }, { transform: sc(dL + H * 0.12, 0.98, 1.04), offset: 0.52, easing: 'ease-in' }, { transform: sc(dL, 1.04, 0.95), offset: 0.78, easing: 'ease-out' }, { transform: sc(dL, 1, 1), offset: 1 }], { duration: 560, fill: 'forwards' });
        AF.f.animate([{ transform: 'scaleY(1.5)', opacity: 1 }, { transform: 'scaleY(0)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
        AF.an.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.2)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 480, delay: 380, easing: 'ease-out', fill: 'both' });
        AF.at.animate([{ opacity: 1 }, { opacity: 0.1 }, { opacity: 1 }, { opacity: 0.1 }, { opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 1500, delay: 700, fill: 'both' });
        wv.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(1.75)', opacity: 0 }], { duration: 900, easing: 'ease-out' });
        rf.classList.add('lit'); d.classList.add('r256-td');
        try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) {}
        try { if (window.hubHaptic) window.hubHaptic(); } catch (e) {}
        setTimeout(fin, quick ? 700 : 1350);
      }
    }
  } catch (e) { try { window.__r256Land = null; d.classList.remove('r256-on'); } catch (x) {} }
})();
