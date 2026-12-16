(function () {
  // R256/R257: opening screen = big moon, a rocket flies a tilted orbit (behind and in front of the moon), lands on top,
  // the stars turn with warp ghosts, and at the end moon + rocket fly into the Day End moon.
  // Only transform / opacity / filter animations (Web Animations API); no per-frame JS.
  if (location.protocol === 'file:' || window.__r256off) return;
  var d = document.documentElement;
  try {
    if (!d.animate || !d.insertBefore) return;
    var vw = innerWidth, vh = innerHeight, D2R = Math.PI / 180;
    var PH = false; try { var pf = localStorage.getItem('hub_phone_force'); PH = pf === '1' ? true : pf === '0' ? false : ((matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)) && Math.min(vw, vh) <= 820); } catch (e) {}
    var S = PH ? Math.max(190, Math.min(250, 0.58 * Math.min(vw, vh))) : Math.max(150, Math.min(280, 0.44 * Math.min(vw, vh)));   // R279: the phone loading moon starts bigger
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
    function tint(hu, ac) { return ac ? { a: [200, 200, 206], l: [255, 255, 255], d: [90, 90, 96], bl: [255, 255, 255], bm: [214, 214, 220], e: [112, 112, 120] } : { a: hsl(hu, 82, 52), l: hsl(hu, 92, 72), d: hsl(hu, 80, 30), bl: hsl(hu, 70, 94), bm: hsl(hu, 42, 80), e: hsl(hu, 34, 42) }; }
    var c1s = ach ? tint(0, true) : tint(hue === null ? 352 : hue, false);
    if (hue === null && !ach) { c1s.a = acc; c1s.l = lig; c1s.d = drk; }
    var c2s = GD && GD.s2 ? tint(GD.s2.h, GD.s2.a) : c1s;
    ['a', 'l', 'd', 'bl', 'bm', 'e'].forEach(function (k) { d.style.setProperty('--r256' + k + 'p', c1s[k].join(',')); d.style.setProperty('--r256' + k + 'q', c2s[k].join(',')); });
    d.style.setProperty('--r256st', (ach ? [255, 255, 255] : c1s.l).join(','));
    d.style.setProperty('--r256a', acc.join(',')); d.style.setProperty('--r256l', lig.join(',')); d.style.setProperty('--r256d', drk.join(','));
    d.style.setProperty('--r256h', GD ? 'none' : ach ? 'saturate(0)' : (hue === null ? 'none' : 'hue-rotate(' + Math.round(hue - 352) + 'deg)'));
    // ---- R258: custom colour with a second colour = the app's hue gradient (first colour top left -> second bottom right), laid over the moon only ----
    var GD = null;
    try {
      if (pid === 'custom') {
        var cu2 = JSON.parse(rd('hub_palette_custom') || '{}'), m1 = /^#?([0-9a-f]{6})$/i.exec(cu2.c || ''), m2 = /^#?([0-9a-f]{6})$/i.exec(cu2.c2 || '');
        if (m1 && m2) {
          var hh_ = function (m) { var n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn, h = 0; if (df) { h = (mx === r ? ((g - b) / df) % 6 : mx === g ? (b - r) / df + 2 : (r - g) / df + 4) * 60; if (h < 0) h += 360; } return { h: h, a: df < 18 || mx < 30 }; };
          var q1 = hh_(m1), q2 = hh_(m2), h1 = q1.h, h2 = q2.h;
          if (!(q1.a && q2.a)) {
            if (q1.a) h1 = h2; if (q2.a) h2 = h1;
            var dh = ((h2 - h1 + 540) % 360) - 180, st = [['hsl(' + Math.round(h1) + ',100%,50%)', 0]], P0 = 20.6, PK = 0.588, pc = function (v) { return (P0 + v * PK).toFixed(1) + '%'; };
            for (var gi = 0; gi <= 8; gi++) st.push(['hsl(' + Math.round((h1 + dh * gi / 8 + 360) % 360) + ',100%,50%)', 24 + Math.round(52 * gi / 8)]);
            st.push(['hsl(' + Math.round(h2) + ',100%,50%)', 100]);
            // the overlay is bigger than the moon (to cover its glow); the gradient is squeezed so it spans the moon itself, ends padded
            GD = { f: q1.a ? 'saturate(0)' : 'hue-rotate(' + Math.round(q1.h - 352) + 'deg)', bg: 'linear-gradient(100deg,' + st[0][0] + ' 0%,' + st.map(function (x) { return x[0] + ' ' + pc(x[1]); }).join(',') + ',' + st[st.length - 1][0] + ' 100%)', sat: '' };
            if (q1.a || q2.a) GD.sat = 'linear-gradient(100deg,' + (q1.a ? 'rgba(128,128,128,1) 0%,rgba(128,128,128,1) ' + pc(24) + ',rgba(128,128,128,0) ' + pc(76) : 'rgba(128,128,128,0) ' + pc(24) + ',rgba(128,128,128,1) ' + pc(76) + ',rgba(128,128,128,1) 100%') + ')';
            ach = q1.a; hue = q1.a ? null : q1.h; GD.s2 = { h: q2.h, a: q2.a };
          }
        }
      }
    } catch (e) { GD = null; }
    function gOv(par, ref) {
      var g = document.createElement('div'), css = 'position:absolute;left:-35%;top:-35%;width:170%;height:170%;pointer-events:none;mix-blend-mode:';
      if (par === d) css = 'position:fixed;left:50%;top:46%;width:' + (S * 1.7) + 'px;height:' + (S * 1.7) + 'px;margin:' + (-S * 0.85) + 'px 0 0 ' + (-S * 0.85) + 'px;z-index:2147483647;pointer-events:none;mix-blend-mode:';
      g.id = 'r256g'; g.setAttribute('aria-hidden', 'true'); g.style.cssText = css + 'hue;background:' + GD.bg;
      if (GD.sat) { var g2 = document.createElement('div'); g2.style.cssText = 'position:absolute;inset:0;pointer-events:none;mix-blend-mode:saturation;background:' + GD.sat; g.appendChild(g2); }
      if (ref) par.insertBefore(g, ref); else par.appendChild(g);
      return g;
    }
    var seed = 256, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    var sm = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    // ---- star layers: far + mid (box-shadow dots, each with 2 warp ghosts), big soft stars, shooting stars ----
    var sk = document.createElement('div'); sk.id = 'r256s'; sk.setAttribute('aria-hidden', 'true');
    var Rmax = Math.sqrt(Math.pow(vw / 2, 2) + Math.pow(Math.max(vh * 0.46, vh * 0.54), 2)) + 30, area = Math.PI * Rmax * Rmax;
    var STC = (ach ? [255, 255, 255] : c1s.l).join(',');
    function layer(n, sz, al) {
      var u = document.createElement('div'), s = []; u.className = 'ly';
      for (var i = 0; i < n; i++) { var a = rnd() * 6.2832, q = Rmax * Math.sqrt(rnd()); s.push(Math.round(Math.cos(a) * q) + 'px ' + Math.round(Math.sin(a) * q) + 'px 0 0 rgba(' + (rnd() < 0.3 ? STC : '255,255,255') + ',' + (al * (0.55 + rnd() * 0.45)).toFixed(2) + ')'); }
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
    function SVGf(q) { return ('<svg viewBox="-10 0 66 84" width="100%" height="100%"><defs>' +   // R263: on-theme hull (dark tinted stone, borderless, blind gothic tracery, no windows or circles)
      '<linearGradient id="r256b" gradientUnits="userSpaceOnUse" x1="-10" x2="56"><stop offset="0" style="stop-color:rgb(var(--r256ap))"/><stop offset="1" style="stop-color:rgb(var(--r256aq))"/></linearGradient>' +
      '<linearGradient id="r256n" gradientUnits="userSpaceOnUse" x1="-10" x2="56"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".3" stop-color="#000" stop-opacity=".55"/><stop offset=".5" stop-color="#000" stop-opacity=".78"/><stop offset="1" stop-color="#000" stop-opacity=".92"/></linearGradient>' +
      '<linearGradient id="r256w" gradientUnits="userSpaceOnUse" x1="8" x2="17"><stop offset="0" style="stop-color:rgb(var(--r256lp))" stop-opacity=".55"/><stop offset="1" style="stop-color:rgb(var(--r256lp))" stop-opacity="0"/></linearGradient></defs>' +
      '<g class="r256f"><path d="M9 52Q-4 62-8 84L9 72Z"/><path d="M37 52Q50 62 54 84L37 72Z"/></g>' +
      '<g class="r256f"><path d="M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z"/></g>' +
      '<g fill="url(#r256n)"><path d="M9 52Q-4 62-8 84L9 72Z"/><path d="M37 52Q50 62 54 84L37 72Z"/><path d="M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z"/></g>' +
      '<path d="M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z" fill="url(#r256w)"/>' +
      '<path d="M23 1c5 6 9 14 11 23H12C14 15 18 7 23 1z" style="fill:rgb(var(--r256dp))" opacity=".22"/>' +
      '<g fill="#000" opacity=".5"><path d="M-2.6 80V73Q-2.6 69 -.4 67.4Q1.8 69 1.8 73V79Z"/><path d="M44 80V73Q44 69 46.4 67.4Q48.6 69 48.6 73V79Z"/><path d="M17.5 64V42Q17.5 28 23 21Q28.5 28 28.5 42V64Z" opacity=".9"/>' +
      '<path d="M10.5 72V68Q10.5 64.4 13.5 63Q16.5 64.4 16.5 68V72Z"/><path d="M17.5 72V68Q17.5 64.4 20.5 63Q23.5 64.4 23.5 68V72Z"/><path d="M24.5 72V68Q24.5 64.4 27.5 63Q30.5 64.4 30.5 68V72Z"/><path d="M31.5 72V68Q31.5 64.4 34.5 63Q37.5 64.4 37.5 68V72Z"/></g>' +
      '<g style="fill:rgb(var(--r256ap))"><path d="M19.6 64V43Q19.6 32 23 26Q26.4 32 26.4 43V64Z" opacity=".14"/><path d="M22.3 58V34h1.4v24z" opacity=".32"/><path d="M20.2 44h5.6v1.3h-5.6z" opacity=".3"/><path d="M8 59.5h30v3H8z" opacity=".38"/></g>' +
      '<path d="M14 72h18l-3 9H17z" fill="#0e0608"/><circle cx="23" cy="80" r="4.6" style="fill:rgb(var(--r256lp))" opacity=".7"/></svg>').replace(/r256([bnw])\b/g, 'r256$1' + q).replace(/<g class="r256f">/g, '<g fill="url(#r256b' + q + ')">'); }
    function mkActor(root, q) {
      var lay = document.createElement('div'); lay.className = 'lay';
      var ac = document.createElement('div'); ac.className = 'ac';
      var h = ''; for (var i = 0; i < NS; i++) h += '<b class="sp"></b>';
      ac.innerHTML = h + '<div class="r">' + SVGf(q) + '<div class="f"><i></i></div></div>';
      lay.appendChild(ac); root.appendChild(lay);
      return { lay: lay, ac: ac, r: ac.querySelector('.r'), f: ac.querySelector('.f'), sp: [].slice.call(ac.querySelectorAll('.sp')) };
    }
    var rb = document.createElement('div'); rb.id = 'r256b'; rb.setAttribute('aria-hidden', 'true');
    var rf = document.createElement('div'); rf.id = 'r256'; rf.setAttribute('aria-hidden', 'true');
    var AB = mkActor(rb, 'x');
    var lt = document.createElement('div'); lt.id = 'r256l'; lt.innerHTML = '<i></i>'; rf.appendChild(lt);
    var AF = mkActor(rf, 'y');
    var wv = document.createElement('div'); wv.id = 'r256w'; rf.appendChild(wv);
    d.appendChild(rb); d.appendChild(rf); var gEl = null; if (GD) gEl = gOv(d, rf);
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
    // ---- R279 (phone): the loading moon grows into the Day End moon, the rocket takes off and laps it ----
    function phGeo() {
      var e = document.getElementById('r191Moon'), r = e && e.getBoundingClientRect();
      if (!(e && vis(r) && getComputedStyle(e).display !== 'none' && window.hubR191 && window.hubR191.geo)) return null;
      var g = window.hubR191.geo(); return g && g.R ? g : null;
    }
    function phHandoff(cb, g) {
      var R = g.R, cx = g.W / 2, cyT = g.cy, dx = cx - vw / 2, dy = cyT - vh * 0.46, k0 = S / (2 * R), sc = quick ? 0.78 : 1;
      var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
      var F = GD ? GD.f + ' brightness(1.12)' : (getComputedStyle(d, '::after').filter || 'none');
      var mn = document.createElement('div'); mn.id = 'r256mn'; mn.setAttribute('aria-hidden', 'true');
      mn.style.cssText = '--r152p:1;--S:' + (2 * R) + 'px;animation:none;filter:' + F;
      d.insertBefore(mn, gEl || rf); d.classList.add('r256-ho', 'r256-pm');
      var DM = Math.round(1950 * sc), DL = Math.round(120 * sc), ez = 'cubic-bezier(.45,0,.2,1)', toT = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(1)';
      function reveal() {
        if (reveal.d) return; reveal.d = 1; d.classList.add('r256-pmo');
        var rm = document.getElementById('r191Moon'); try { if (rm && rm.animate) rm.animate([{ filter: 'brightness(1.9) saturate(1.3)' }, { filter: 'none' }], { duration: 800, easing: 'ease-out' }); } catch (e) {}
        mn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
        if (gEl) gEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' });
        var ring = document.createElement('div'); ring.style.cssText = 'position:fixed;left:' + (cx - R) + 'px;top:' + (cyT - R) + 'px;width:' + (2 * R) + 'px;height:' + (2 * R) + 'px;border-radius:50%;pointer-events:none;border:2px solid rgba(var(--r256l,255,120,132),.9);box-shadow:0 0 18px rgba(var(--r256a,239,51,64),.7)';
        rf.appendChild(ring); ring.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(1.16)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
        try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
        try { if (window.hubHaptic) window.hubHaptic(); } catch (e) {}
      }
      lt.style.opacity = '0'; wv.style.display = 'none';
      if (reduce) {
        mn.style.transform = toT; if (gEl) gEl.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (2 * R / S).toFixed(4) + ')';
        rf.style.opacity = '0'; var ra = document.getElementById('r191Moon'); void ra; cb(); setTimeout(reveal, 60); return;
      }
      var kf = [{ transform: 'scale(' + k0.toFixed(4) + ')' }, { transform: toT }], op = { duration: DM, delay: DL, easing: ez, fill: 'both' };
      mn.style.transform = 'scale(' + k0.toFixed(4) + ')'; mn.animate(kf, op);
      if (gEl) {
        var rr = (S / 2).toFixed(1), mk = 'radial-gradient(circle at 50% 50%,#000 ' + (rr - 1) + 'px,transparent ' + rr + 'px)';
        gEl.style.webkitMaskImage = mk; gEl.style.maskImage = mk;
        gEl.animate([{ transform: 'none' }, { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (2 * R / S).toFixed(4) + ')' }], op);
      }
      sk.animate([{ transform: 'none' }, { transform: 'translateY(' + Math.round(vh * 0.05) + 'px)' }], { duration: DM + DL, easing: 'ease-out', fill: 'forwards' });
      // ---- rocket path in screen px (a lap round the Day End moon's lower rim), relative to the loading moon centre ----
      var ox = vw / 2, oy = vh * 0.46, y0 = oy - dL, rim = function (x) { var q = Math.min(R - 1, Math.abs(x - cx)); return cyT + Math.sqrt(R * R - q * q); };
      var W = g.W, WP = [[cx, y0], [cx + 6, y0 - 55], [cx - W * 0.18, Math.max(40, y0 - 175)], [W * 0.04, Math.max(70, y0 - 110)], [W * 0.08, rim(W * 0.08) + 46], [cx - W * 0.18, rim(cx - W * 0.18) + 44], [cx + W * 0.23, rim(cx + W * 0.23) + 44], [W - 18, rim(W - 18) + 48], [W + 70, Math.max(60, rim(W) - 40)]];
      var Dh = Math.round(2000 * sc), Lm = (NS + 1) * LAG;
      function cr(a, b, c, e, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - e) * t2 + (-a + 3 * b - 3 * c + e) * t3); }
      function P(u) {
        var n = WP.length - 1, f = Math.max(0, Math.min(0.99999, u)) * n, i = Math.floor(f), t = f - i, a = WP[Math.max(0, i - 1)], b = WP[i], c = WP[i + 1], e = WP[Math.min(n, i + 2)];
        return [cr(a[0], b[0], c[0], e[0], t), cr(a[1], b[1], c[1], e[1], t)];
      }
      var fn = function (t) { var x = Math.max(0, Math.min(1, t / Dh)), p = P(Math.pow(x, 1.5)); return { x: p[0] - ox, y: p[1] - oy, s: 1 + 0.22 * Math.sin(Math.PI * x), l: 0, w: 0 }; };
      AF.lay.style.clipPath = 'none'; rb.style.display = 'none';
      AF.f.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1.5)', opacity: 1 }], { duration: 260, fill: 'forwards' });
      AF.r.animate(kfs(fn, 0, Dh, 90, 'h'), { duration: Dh, fill: 'forwards', easing: 'linear' });
      for (var k = 0; k < NS; k++) AF.sp[k].animate(kfs(fn, (k + 1) * LAG, Dh + Lm, 90, 's', k, Dh - 300), { duration: Dh + Lm, fill: 'forwards', easing: 'linear' });
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
      setTimeout(reveal, DM + DL - 110 * sc);
      cb();
    }
    function handoff(cb) {
      if (PH) { var pg = null; try { pg = phGeo(); } catch (e) {} if (pg) { try { phHandoff(cb, pg); return; } catch (e) { try { d.classList.remove('r256-pm'); } catch (x) {} } } }
      var tg = null; try { tg = target(); } catch (e) {}
      if (!tg) { cb(); return; }
      var mn = document.createElement('div'); mn.id = 'r256mn'; mn.setAttribute('aria-hidden', 'true');
      mn.style.cssText = '--r152p:1;animation:none;filter:' + (GD ? GD.f + ' brightness(1.12)' : (getComputedStyle(d, '::after').filter || 'none'));
      d.insertBefore(mn, gEl || rf); d.classList.add('r256-ho');
      var to = 'translate(' + (tg.x - vw / 2).toFixed(1) + 'px,' + (tg.y - vh * 0.46).toFixed(1) + 'px) scale(' + (tg.s / S).toFixed(4) + ')';
      var kf = [{ transform: 'none', opacity: 1 }, { transform: to, opacity: 1, offset: 0.86 }, { transform: to, opacity: 0 }], op = { duration: 1300, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' };
      mn.animate(kf, op);
      if (GD && gEl) {   // the hue layer follows the moon, cut to the opaque moon disc so it can never paint a box on the page behind
        var rr = (S / 2).toFixed(1), mk = 'radial-gradient(circle at 50% 50%,#000 ' + (rr - 1) + 'px,transparent ' + rr + 'px)';
        gEl.style.webkitMaskImage = mk; gEl.style.maskImage = mk; gEl.animate(kf, op);
      }
      rf.style.transformOrigin = '50% 46%'; rf.animate(kf, op);
      cb();
    }
    // ---- clean-up after the app is shown ----
    try {
      var mo = new MutationObserver(function () {
        if (!d.classList.contains('r128-ready')) return;
        mo.disconnect();
        setTimeout(function () {
          try { [nr, sk, rb, rf, gEl, document.getElementById('r256mn')].forEach(function (e) { if (e) { (e.getAnimations ? e.getAnimations({ subtree: true }) : []).forEach(function (a) { a.cancel(); }); e.remove(); } }); d.classList.remove('r256-ho', 'r256-pm', 'r256-pmo'); } catch (e) {}
        }, d.classList.contains('r256-pm') ? 3400 : d.classList.contains('r256-ho') ? 1700 : 700);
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
        wv.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(1.75)', opacity: 0 }], { duration: 900, easing: 'ease-out' });
        rf.classList.add('lit'); d.classList.add('r256-td');
        try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) {}
        try { if (window.hubHaptic) window.hubHaptic(); } catch (e) {}
        setTimeout(fin, quick ? 700 : 1350);
      }
    }
  } catch (e) { try { window.__r256Land = null; d.classList.remove('r256-on'); } catch (x) {} }
})();
