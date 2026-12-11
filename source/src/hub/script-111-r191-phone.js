// ===== Round 191: phone remake shell – night sky, moon header (phase = shift, clock pill, clock pop-up), faint menu button, seamless bottom bar =====
// Phone only (<= 820 px). Class html.r191 turns it on; hubR191.set(false) (or ?r191=0) brings the old phone look back. Nothing else is changed.
(function () {
  'use strict';
  if (window.hubR191) return;
  var D = document, H = D.documentElement, KEY = 'hub_r191_on';
  function mq() { try { return matchMedia('(max-width:820px)').matches; } catch (e) { return false; } }
  try { var qs = /[?&]r191=([01])/.exec(location.search); if (qs) localStorage.setItem(KEY, qs[1]); } catch (e) {}
  function wanted() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function on() { return mq() && wanted(); }
  var $ = function (i) { return D.getElementById(i); };
  function el(t, c, h) { var n = D.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function hap(p) { try { if (window.hubHaptic) window.hubHaptic(p); } catch (e) {} }
  var stillAt = 0, stillV = false; function still() { var n = Date.now(); if (n - stillAt < 2000) return stillV; stillAt = n; try { stillV = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { stillV = false; } return stillV; }
  var SRC = '@@MOONSRC@@', HM = 150, built = false, sky = null, moonBtn = null, cv = null, pill = null, menuBtn = null, lf = null, srBtn = null, secT = null, secN = '';
  // ---------- sky: one canvas (one layer), ~260 stars with their own twinkle, tint and size; more of them the fuller the moon is ----------
  var SK = [], dustCv = null, skyCv = null, skyX = null, skyW = 0, skyH = 0, skyDpr = 1, skyLast = 0, skyRaf = 0, burstUntil = 0, SPR = {}, skyLit = 0.3, skyT0 = Date.now();
  function sprite(tint) {
    if (SPR[tint]) return SPR[tint]; var c = D.createElement('canvas'); c.width = c.height = 48; var x = c.getContext('2d'), col = tint === 0 ? '255,250,246' : tint === 1 ? '255,226,190' : (getComputedStyle(H).getPropertyValue('--accent-rgb') || '236,52,64').trim() || '236,52,64';
    if (tint === 3) col = '196,214,255'; var g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(' + col + ',0.95)'); g.addColorStop(0.35, 'rgba(' + col + ',0.28)'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return (SPR[tint] = c);
  }
  function buildSky() {
    if (sky) return; sky = el('div'); sky.id = 'r191Sky'; sky.setAttribute('aria-hidden', 'true'); skyCv = el('canvas'); sky.insertBefore(el('div', 'r191-cl'), null); dustCv = el('canvas'); sky.appendChild(dustCv); sky.appendChild(skyCv); skyX = skyCv.getContext('2d');
    var seed = 191191, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, N = 760;
    for (var i = 0; i < N; i++) {
      var q = rnd(), size = q < 0.8 ? 0.4 + rnd() * 0.45 : q < 0.965 ? 0.95 + rnd() * 0.6 : 1.7 + rnd() * 0.8, tr = rnd(), tint = tr < 0.55 ? 0 : tr < 0.8 ? 3 : tr < 0.94 ? 1 : 2;
      SK.push({ x: rnd(), y: rnd(), r: size, big: size > 1.8, tint: tint, base: 0.16 + rnd() * 0.5, f1: 0.14 + rnd() * 0.4, f2: 0.5 + rnd() * 0.9, p1: rnd() * 6.28, p2: rnd() * 6.28, t: i / N, vis: 0, seedf: rnd() });
    }
    D.body.insertBefore(sky, D.body.firstChild);
  }
  // R202: faint star dust (thousands of tiny points, drawn once per size) under the twinkling stars
  function dust(W, Hh, dpr) {
    if (!dustCv) return; dustCv.width = Math.round(W * dpr); dustCv.height = Math.round(Hh * dpr); dustCv.style.width = W + 'px'; dustCv.style.height = Hh + 'px';
    var x = dustCv.getContext('2d'), seed = 77123, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, Hh);
    for (var i = 0; i < 3200; i++) { var px = rnd() * W, py = rnd() * Hh, band = Math.exp(-Math.pow(((px / W) * 0.9 + (py / Hh) * 0.55 - 0.78) * 3.2, 2)), keep = 0.55 + 0.9 * band; if (rnd() > keep * 0.7) continue; var q = rnd(), a = (0.08 + rnd() * 0.34) * (0.7 + band), r = 0.25 + rnd() * 0.45, t = rnd();
      x.fillStyle = 'rgba(' + (t < 0.6 ? '225,232,255' : t < 0.85 ? '255,238,222' : '200,215,255') + ',' + a.toFixed(3) + ')'; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill(); }
  }
  function skyFrame(now) {
    skyRaf = 0; if (!skyX || D.hidden || !H.classList.contains('r191')) return;
    if (hrOpen()) { setTimeout(skyGo, 600); return; }   // R208: the HR page covers the sky: no drawing while it is open
    var calm = still(); if (!calm && now - skyLast < 95) { skyRaf = requestAnimationFrame(skyFrame); return; } skyLast = now;
    var W = H.clientWidth || 390, Hh = H.clientHeight || 800, dpr = Math.min(2, window.devicePixelRatio || 1); if (W !== skyW || Hh !== skyH || dpr !== skyDpr) { skyW = W; skyH = Hh; skyDpr = dpr; skyCv.width = Math.round(W * dpr); skyCv.height = Math.round(Hh * dpr); skyCv.style.width = W + 'px'; skyCv.style.height = Hh + 'px'; dust(W, Hh, dpr); }
    var x = skyX, tt = (Date.now() - skyT0) / 1000, bu = Date.now() < burstUntil, lit = 0.34 + 0.66 * Math.max(0, Math.min(1, skyLit)); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, Hh); x.globalCompositeOperation = 'lighter';
    for (var i = 0; i < SK.length; i++) {
      var s = SK[i], target = s.t <= lit ? 1 : 0; s.vis += (target - s.vis) * 0.04; if (s.vis < 0.02) continue;
      var sp = bu ? 2.2 : 1, a = s.base * (0.5 + 0.5 * Math.sin(s.f1 * sp * tt + s.p1)) * (0.78 + 0.22 * Math.sin(s.f2 * sp * tt + s.p2));
      if (calm) a = s.base * 0.7; if (bu) a = Math.min(1, a * 1.7 + 0.2); a *= s.vis; if (a < 0.02) continue;
      var d = s.r * (s.big ? 2.4 : 3.2) * (bu ? 1.25 : 1) * (0.85 + 0.3 * a), px = s.x * W, py = s.y * Hh; x.globalAlpha = Math.min(1, a); x.drawImage(sprite(s.tint), px - d, py - d, 2 * d, 2 * d);
      if (s.big && a > 0.35) { x.globalAlpha = a * 0.32; var L = d * 1.6; x.fillStyle = '#fff'; x.fillRect(px - L, py - 0.4, 2 * L, 0.8); x.fillRect(px - 0.4, py - L, 0.8, 2 * L); }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (!calm) skyRaf = requestAnimationFrame(skyFrame);
  }
  function skyGo() { if (!skyRaf && sky) skyRaf = requestAnimationFrame(skyFrame); }
  D.addEventListener('visibilitychange', function () { if (!D.hidden) skyGo(); });
  // ---------- moon (same artwork + lighting rule as the desktop Day End moon, cut off by the top edge) ----------
  var img = null, imgSrc = '', imgOk = false, lastF = -1, lastPal = '', lastW = 0;
  function pcol(i, j, m, fb) { var P = window.__palRGB; if (!P) return fb; var a = P[i], b = P[j]; return [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * m); }).join(','); }
  function loadImg(cb) {
    var want = window.__moonURL || SRC; if (!want || want.indexOf('@@') === 0) return;
    if (img && imgSrc === want) { if (imgOk) cb(img); else img.__q.push(cb); return; }
    var im = img = new Image(); imgSrc = want; imgOk = false; im.__q = [cb]; im.onload = function () { if (img !== im) return; imgOk = true; im.__q.splice(0).forEach(function (f) { f(im); }); }; im.src = want;
  }
  // R201: fine real-moon detail (regolith grain + craters) drawn once per size, blended over the artwork
  var DET = null, DETN = 0;
  function detail(n) {
    if (DET && DETN === n) return DET; var c = D.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'), seed = 20111, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    var t = D.createElement('canvas'); t.width = t.height = 128; var tx = t.getContext('2d'), id = tx.createImageData(128, 128); for (var i = 0; i < id.data.length; i += 4) { var v = 90 + rnd() * 80; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } tx.putImageData(id, 0, 0);
    x.globalCompositeOperation = 'overlay'; [[n / 128 * 1, 0.5], [n / 128 * 2.6, 0.42], [n / 128 * 7, 0.34]].forEach(function (q) { x.globalAlpha = q[1]; x.drawImage(t, 0, 0, 128 * q[0], 128 * q[0]); if (q[0] < n / 128 * 3) { x.drawImage(t, 128 * q[0], 0, 128 * q[0], 128 * q[0]); x.drawImage(t, 0, 128 * q[0], 128 * q[0], 128 * q[0]); x.drawImage(t, 128 * q[0], 128 * q[0], 128 * q[0], 128 * q[0]); } });
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    // maria: large dark, irregular seas (several overlapping soft blobs each)
    for (var m = 0; m < 9; m++) { var mx = (0.12 + 0.76 * rnd()) * n, my = (0.12 + 0.76 * rnd()) * n, mr = n * (0.07 + 0.11 * rnd());
      for (var j = 0; j < 7; j++) { var bx = mx + (rnd() - 0.5) * mr * 1.3, by = my + (rnd() - 0.5) * mr * 1.0, br = mr * (0.35 + 0.5 * rnd()), mg = x.createRadialGradient(bx, by, 0, bx, by, br); mg.addColorStop(0, 'rgba(36,36,36,0.34)'); mg.addColorStop(0.7, 'rgba(36,36,36,0.2)'); mg.addColorStop(1, 'rgba(36,36,36,0)'); x.fillStyle = mg; x.beginPath(); x.arc(bx, by, br, 0, 6.2832); x.fill(); } }
    // bright ray craters
    for (var q = 0; q < 6; q++) { var qx = rnd() * n, qy = rnd() * n, ql = n * (0.05 + 0.08 * rnd()); x.strokeStyle = 'rgba(255,255,255,0.10)'; x.lineWidth = Math.max(1, n / 700); for (var ra = 0; ra < 26; ra++) { var an = rnd() * 6.2832, L = ql * (0.4 + rnd()); x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx + Math.cos(an) * L, qy + Math.sin(an) * L); x.stroke(); }
      var qg = x.createRadialGradient(qx, qy, 0, qx, qy, ql * 0.2); qg.addColorStop(0, 'rgba(255,255,255,0.55)'); qg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = qg; x.beginPath(); x.arc(qx, qy, ql * 0.2, 0, 6.2832); x.fill(); }
    // craters: bowl shadow on the sun side, bright rim on the far side, many small and few large
    for (var k = 0; k < 1100; k++) { var u = rnd(), rr = n * (0.0022 + 0.05 * Math.pow(u, 3.6)), px = rnd() * n, py = rnd() * n, a = 0.5 + 0.5 * rnd();
      var g = x.createRadialGradient(px - rr * 0.2, py - rr * 0.2, rr * 0.1, px, py, rr); g.addColorStop(0, 'rgba(0,0,0,' + (0.3 * a).toFixed(3) + ')'); g.addColorStop(0.6, 'rgba(0,0,0,' + (0.12 * a).toFixed(3) + ')'); g.addColorStop(0.84, 'rgba(255,255,255,' + (0.17 * a * (0.4 + rr / (n * 0.05))).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 6.2832); x.fill(); }
    DET = c; DETN = n; return c;
  }
  // R203: smooth, photo-like moon surface made in code (soft seas, bright highlands, a few soft craters, fine grain; no lines or cracks)
  var SURF = null, SURFK = '';
  function surface(n, col) {
    var key = n + '|' + col; if (SURF && SURFK === key) return SURF; var N = 300, c = D.createElement('canvas'); c.width = c.height = N; var x = c.getContext('2d'), id = x.createImageData(N, N), d = id.data, rgb = col.split(',').map(Number);
    function h(i, j) { var t = (i * 374761393 + j * 668265263) | 0; t = (t ^ (t >>> 13)) * 1274126177 | 0; return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }
    function vn(px, py) { var i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
    function fbm(px, py, o) { var a = 0.5, f = 1, t = 0, nrm = 0; for (var k = 0; k < o; k++) { t += a * vn(px * f + k * 17.3, py * f + k * 9.1); nrm += a; a *= 0.5; f *= 2.05; } return t / nrm; }
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var fx = i / N, fy = j / N, low = fbm(fx * 3.1, fy * 3.1, 4), mid = fbm(fx * 9 + 5, fy * 9 + 2, 3), fine = fbm(fx * 38, fy * 38, 2);
      var m = Math.max(0, Math.min(1, (low - 0.47) / 0.12)); m = m * m * (3 - 2 * m);
      var b = 0.78 - 0.5 * m + (mid - 0.5) * 0.34 + (fine - 0.5) * 0.16, q = (j * N + i) * 4;
      b = Math.max(0.06, Math.min(1.05, b)); var wh = Math.max(0, b - 0.78) * 1.6;
      d[q] = Math.min(255, rgb[0] * b + 255 * wh * 0.5); d[q + 1] = Math.min(255, rgb[1] * b * 0.9 + 255 * wh * 0.4); d[q + 2] = Math.min(255, rgb[2] * b * 0.9 + 255 * wh * 0.4); d[q + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    var seed = 4242, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (var k = 0; k < 46; k++) { var cx2 = rnd() * N, cy2 = rnd() * N, r2 = N * (0.012 + 0.04 * Math.pow(rnd(), 2)), g = x.createRadialGradient(cx2 + r2 * 0.12, cy2 + r2 * 0.12, 0, cx2, cy2, r2); g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(0.7, 'rgba(0,0,0,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx2, cy2, r2, 0, 6.2832); x.fill(); }
    for (k = 0; k < 7; k++) { var bx = rnd() * N, by = rnd() * N, br = N * (0.012 + 0.02 * rnd()), bg = x.createRadialGradient(bx, by, 0, bx, by, br); bg.addColorStop(0, 'rgba(255,215,210,0.36)'); bg.addColorStop(1, 'rgba(255,215,210,0)'); x.fillStyle = bg; x.beginPath(); x.arc(bx, by, br, 0, 6.2832); x.fill(); }
    var big = D.createElement('canvas'); big.width = big.height = n; var bx2 = big.getContext('2d'); bx2.imageSmoothingEnabled = true; bx2.imageSmoothingQuality = 'high'; bx2.drawImage(c, 0, 0, n, n);
    // very fine grain on top (soft, no pattern)
    var gr = D.createElement('canvas'); gr.width = gr.height = 96; var gx = gr.getContext('2d'), gi = gx.createImageData(96, 96); for (var z = 0; z < gi.data.length; z += 4) { var vv = 112 + rnd() * 48; gi.data[z] = gi.data[z + 1] = gi.data[z + 2] = vv; gi.data[z + 3] = 255; } gx.putImageData(gi, 0, 0);
    bx2.globalCompositeOperation = 'overlay'; bx2.globalAlpha = 0.28; bx2.drawImage(gr, 0, 0, n, n); bx2.globalAlpha = 1; bx2.globalCompositeOperation = 'source-over';
    SURF = big; SURFK = key; return big;
  }
  var MR = 250, MB = 144;   // R200: big orb, its lower half shows at the top; MB = lowest point of the orb below the status bar
  function geo() { var W = H.clientWidth || 390, top = parseFloat(getComputedStyle(H).getPropertyValue('--r191-safe')) || 0; var R = Math.min(MR, Math.max(190, W * 0.64)); return { W: W, R: R, cy: top + MB - R, hm: HM + top, top: top }; }
  function draw(f) {
    if (!cv) return; var g = geo(), dpr = Math.min(2.5, window.devicePixelRatio || 1), ch = Math.round(g.cy + g.R / 0.62);
    cv.style.width = g.W + 'px'; cv.style.height = ch + 'px'; var w = Math.round(g.W * dpr), h = Math.round(ch * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    loadImg(function (im) {
      var x = cv.getContext('2d'), r = g.R * dpr, cx = w / 2, cy = g.cy * dpr, Ro = r / 0.62; f = Math.max(0, Math.min(1, f)); var sh = Math.pow(f, 1.4), over = f >= 0.9999 && lastOver;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
      // same soft, ringless corona as the desktop moon: wide haze + tight bloom, both grow with the phase, exactly zero at the outer edge
      var cH = pcol(3, 1, 0.45, '176,16,36'), cB = pcol(1, 2, 0.38, '236,52,64'), gh = x.createRadialGradient(cx, cy, r * 0.8, cx, cy, Ro), gb = x.createRadialGradient(cx, cy, r * 0.8, cx, cy, Ro), ex = over ? 0.06 : 0;
      for (var k = 0; k <= 16; k++) { var t = k / 16, d = (r * 0.8 + t * (Ro - r * 0.8) - r) / r, u = Math.max(0, d), edge = Math.pow(1 - t, 2);
        gh.addColorStop(t, 'rgba(' + cH + ',' + ((0.025 + 0.12 * sh + ex) * Math.exp(-0.5 * u * u) * edge).toFixed(4) + ')');
        gb.addColorStop(t, 'rgba(' + cB + ',' + ((0.06 + 0.26 * sh + ex) * Math.exp(-4 * u * u) * edge).toFixed(4) + ')'); }
      x.fillStyle = gh; x.fillRect(0, 0, w, h); x.fillStyle = gb; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
      // the orb is painted on its own canvas first so its edge can be feathered (no outline), then laid over the glow
      var oc = OC || (OC = D.createElement('canvas')); if (oc.width !== w || oc.height !== h) { oc.width = w; oc.height = h; } var o = oc.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, w, h); o.globalCompositeOperation = 'source-over';
      o.save(); o.beginPath(); o.arc(cx, cy, r, 0, Math.PI * 2); o.clip(); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high'; o.drawImage(surface(Math.min(1100, Math.round(2 * r)), cB), cx - r, cy - r, 2 * r, 2 * r);
      var lb = o.createRadialGradient(cx - r * 0.12, cy - r * 0.1, r * 0.35, cx, cy, r * 1.02); lb.addColorStop(0, 'rgba(0,0,0,0)'); lb.addColorStop(0.8, 'rgba(10,0,2,0.06)'); lb.addColorStop(1, 'rgba(8,0,2,0.5)'); o.fillStyle = lb; o.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      var ty = (g.top + 82) * dpr, sc = o.createRadialGradient(cx, ty, 0, cx, ty, 120 * dpr); sc.addColorStop(0, 'rgba(0,0,0,0.5)'); sc.addColorStop(0.6, 'rgba(0,0,0,0.24)'); sc.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = sc; o.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      if (f < 0.995) { var a0 = r * Math.abs(1 - 2 * f), N = 7, fe = r * 0.07; for (var i = 0; i < N; i++) { var a = Math.max(0.01, a0 + (i - (N - 1) / 2) * fe / (N / 2)); o.beginPath(); o.moveTo(cx, cy - r); o.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, true); o.ellipse(cx, cy, a, r, 0, Math.PI / 2, -Math.PI / 2, f >= 0.5 ? false : true); o.closePath(); o.fillStyle = 'rgba(2,0,1,' + (0.93 / N * 1.9) + ')'; o.fill(); } }
      o.restore();
      // feather the rim: the last ~2.5% of the radius fades out, so there is no hard line
      o.globalCompositeOperation = 'destination-out'; var fg = o.createRadialGradient(cx, cy, r * 0.972, cx, cy, r * 1.002); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)'); o.fillStyle = fg; o.fillRect(cx - r - 2, cy - r - 2, 2 * r + 4, 2 * r + 4); o.globalCompositeOperation = 'source-over';
      x.drawImage(oc, 0, 0);
    });
  }
  var OC = null, lastOver = false;
  // how full the moon is: today's shift in Day End (start → end), like the desktop moon
  function shift() {
    try { var fw = $('fDay').contentWindow, s = fw.eval('[state.shiftStart,state.shiftEnd,state.date,todayKey()]'); return s; } catch (e) { return null; }
  }
  function mins(t) { var m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : 0; }
  function phase() {
    if (typeof window.__r191Phase === 'number') return window.__r191Phase;   // (test / preview: force a phase)
    var s = shift(), a = s ? mins(s[0]) : 540, b = s ? mins(s[1]) : 1020; if (b <= a) b = a + 60;
    var n = new Date(), m = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60; lastOver = m >= b; if (m < a) return 0; if (m >= b) return 1; return (m - a) / (b - a);
  }
  var lastT = 0, lastURL = '';
  function hrOpen() { var o = D.getElementById('hrOv'); return !!(o && o.classList.contains('open')); }
  function redraw(force) {
    if (!force && hrOpen()) return;   // R208
    var pal = getComputedStyle(H).getPropertyValue('--accent-rgb'), url = window.__moonURL || '', w = H.clientWidth, now = Date.now(), pc = pal !== lastPal || url !== lastURL || w !== lastW;
    if (!force && !pc && now - lastT < 15000) return;   // palette / width change = at once, the shift phase = every 15 s
    var f = phase(); if (!force && !pc && Math.abs(f - lastF) < 0.003) { lastT = now; return; }
    if (pc) SPR = {}; lastF = f; skyLit = f; lastPal = pal; lastURL = url; lastW = w; lastT = now; draw(f); H.style.setProperty('--r191p', f.toFixed(3));
  }
  // ---------- clock pill ----------
  var lastTxt = '', lastSt = '';
  function pillTick() {
    if (!pill) return; var c = null; try { c = window.hubHR && window.hubHR.chip(); } catch (e) {} c = c || { text: 'Clock in', state: 'out' };
    var t = c.text || 'Clock in', st = c.state || 'out'; if (t !== lastTxt) { lastTxt = t; pill.querySelector('b').textContent = t; } if (st !== lastSt) { lastSt = st; moonBtn.setAttribute('data-clk', st); }
    leftTick();
  }
  // ---------- time left (read from the Day End moon text) ----------
  var lfT = '', lfL = '';
  function leftTick() {
    if (!lf) return; var t = '--:--:--', l = 'standby';
    try { var d = $('fDay').contentDocument, a = d.getElementById('countdownTime'), b = d.getElementById('countdownLabel'); if (a) t = a.textContent.trim() || t; if (b) l = b.textContent.trim() || l; } catch (e) {}
    if (t !== lfT) { lfT = t; lf.firstChild.textContent = t; } if (l !== lfL) { lfL = l; lf.lastChild.textContent = l; }
  }
  function secTick() {
    if (!secT) return; var t = null; try { t = D.querySelector('#tabScroll .tab.active, #bar .tab.active'); } catch (e) {} var n = '';
    if (t) { var k = t.getAttribute('data-t'); n = k === 'dealboard' ? 'Deals' : (t.textContent || '').replace(/\s*\d+\s*$/, '').trim(); }
    if (window.current === 'tickets') n = 'Tickets';   // R205: Tickets is its own section
    if (n !== secN) { secN = n; secT.textContent = n; }
  }
  // ---------- build the shell ----------
  function build() {
    if (built) return; built = true; buildSky();
    moonBtn = el('button', 'r191-moon'); moonBtn.id = 'r191Moon'; moonBtn.type = 'button'; moonBtn.setAttribute('aria-label', 'Time clock');
    cv = el('canvas'); cv.id = 'r191MoonCv'; pill = el('span', 'r191-pill', '<i></i><b>Clock in</b>'); lf = el('span', 'r191-left', '<b>--:--:--</b><small>standby</small>'); moonBtn.appendChild(cv); moonBtn.appendChild(lf); moonBtn.appendChild(pill);
    moonBtn.addEventListener('click', function () { hap(8); openClock(); });
    D.body.appendChild(moonBtn);
    menuBtn = el('button', 'r191-menu', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>'); menuBtn.id = 'r191Menu'; menuBtn.type = 'button'; menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.addEventListener('click', function () { hap(6); try { window.hubNav.open(); } catch (e) { var b = $('navBtn'); if (b) b.click(); } });
    D.body.appendChild(menuBtn);
    srBtn = el('button', 'r191-search', '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'); srBtn.id = 'r191Search'; srBtn.type = 'button'; srBtn.setAttribute('aria-label', 'Search');
    srBtn.addEventListener('click', function () { hap(6); try { window.hubSearch.open(); } catch (e) {} });
    D.body.appendChild(srBtn);
    secT = el('div', 'r191-sec'); secT.id = 'r191Sec'; secT.setAttribute('aria-hidden', 'true'); D.body.appendChild(secT);
    redraw(true); pillTick(); leftTick();
  }
  // ---------- clock pop-up (glass): clock in / break / back / clock out + the day's times, all editable ----------
  var ov = null, addKind = 'in', LB = { in: 'Clock in', bs: 'Break start', be: 'Break end', out: 'Clock out' };
  function hr() { return window.hubHR; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(ms) { var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function msOf(key, t) { var p = String(t || '').split(':'), d = new Date(key + 'T00:00:00'); d.setHours(+p[0] || 0, +p[1] || 0, 0, 0); return d.getTime(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shiftNow() { try { var d = $('fDay').contentDocument; return [d.getElementById('shiftStart').value || '09:00', d.getElementById('shiftEnd').value || '17:00']; } catch (e) { return ['09:00', '17:00']; } }
  function setShift(w, v) { if (!/^\d\d:\d\d$/.test(v)) return; try { var d = $('fDay').contentDocument, i = d.getElementById(w); if (!i) return; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} setTimeout(function () { leftTick(); redraw(true); }, 150); }
  function sheetHtml() {
    var Hh = hr(); if (!Hh) return '<div class="r191-sh-t">Clock is not ready yet</div>';
    var st = Hh.status(), k = st.key, S = Hh.state(), ps = (S.punches[k] || []).slice().sort(function (a, b) { return a.at - b.at; }), c = Hh.chip();
    var h = '<i class="r191-grip"></i><div class="r191-sh-h"><div><small>' + (st.state === 'out' ? 'Clocked out' : st.state === 'break' ? 'On break' : 'Clocked in') + '</small><b id="r191Big">' + esc(c.text || '') + '</b></div><button type="button" class="r191-x" data-r="x" aria-label="Close">✕</button></div>';
    h += '<div class="r191-acts">';
    if (st.state === 'out') h += '<button type="button" class="r191-b main" data-r="in">Clock in</button>';
    else if (st.state === 'work') h += '<button type="button" class="r191-b" data-r="bs" data-bt="meal">Meal break</button><button type="button" class="r191-b" data-r="bs" data-bt="prayer">Prayer break</button><button type="button" class="r191-b main" data-r="out">Clock out</button>';
    else h += '<button type="button" class="r191-b main" data-r="be">End break</button><button type="button" class="r191-b" data-r="out">Clock out</button>';
    var sh = shiftNow(); h += '</div><div class="r191-lb">Shift for the day</div><div class="r191-shift"><label>Start<input type="time" data-r="shift" data-w="shiftStart" value="' + esc(sh[0]) + '" aria-label="Shift start"></label><label>End<input type="time" data-r="shift" data-w="shiftEnd" value="' + esc(sh[1]) + '" aria-label="Shift end"></label></div><div class="r191-lb">Times for ' + esc(k) + ' · tap a time to change it</div><div class="r191-times">';
    if (!ps.length) h += '<div class="r191-none">No times yet</div>';
    ps.forEach(function (p) { h += '<div class="r191-t" data-id="' + esc(p.id) + '"><span>' + (LB[p.k] || p.k) + (p.bt ? ' · ' + esc(p.bt) : '') + '</span><input type="time" value="' + hhmm(p.at) + '" data-r="edit" data-id="' + esc(p.id) + '" aria-label="' + (LB[p.k] || p.k) + ' time"><button type="button" class="r191-d" data-r="del" data-id="' + esc(p.id) + '" aria-label="Delete (tap twice)">✕</button></div>'; });
    h += '</div><div class="r191-lb">Add a time</div><div class="r191-kinds">' + ['in', 'bs', 'be', 'out'].map(function (k) { return '<button type="button" data-r="kind" data-k="' + k + '" class="' + (k === addKind ? 'on' : '') + '">' + LB[k] + '</button>'; }).join('') + '</div><div class="r191-add"><input type="time" data-r="addt" value="' + hhmm(Date.now()) + '" aria-label="Time"><button type="button" class="r191-b main" data-r="add">Add ' + LB[addKind].toLowerCase() + '</button></div>';
    return h + '<div class="r191-msg" id="r191Msg" aria-live="polite"></div>';
  }
  function drawSheet() { if (!ov) return; var s = ov.firstChild, ae = D.activeElement; if (ae && s.contains(ae) && ae.tagName === 'INPUT') return; s.innerHTML = sheetHtml(); }
  function closeClock() { if (!ov) return; ov.classList.remove('in'); var o = ov; ov = null; setTimeout(function () { o.remove(); }, 200); }
  var armed = null, armT = 0;
  function openClock() {
    if (ov) return closeClock(); ov = el('div', 'r191-ov'); ov.id = 'r191Clk'; ov.innerHTML = '<div class="r191-sheet" role="dialog" aria-label="Time clock"></div>'; D.body.appendChild(ov); drawSheet(); requestAnimationFrame(function () { if (ov) ov.classList.add('in'); });
    ov.addEventListener('click', function (e) {
      if (e.target === ov) return closeClock(); var b = e.target.closest('[data-r]'); if (!b) return; var r = b.getAttribute('data-r'), Hh = hr(), msg = $('r191Msg');
      if (r === 'x') return closeClock();
      if (r === 'in' || r === 'out' || r === 'be') { Hh.act(r); hap(10); drawSheet(); pillTick(); return; }
      if (r === 'bs') { Hh.act('bs', { bt: b.getAttribute('data-bt') }); hap(10); drawSheet(); pillTick(); return; }
      if (r === 'del') { var id = b.getAttribute('data-id'); if (armed === b) { clearTimeout(armT); armed = null; Hh.delQuick(Hh.status().key, id); drawSheet(); pillTick(); hap(10); } else { if (armed) armed.classList.remove('arm'); armed = b; b.classList.add('arm'); armT = setTimeout(function () { if (armed) armed.classList.remove('arm'); armed = null; }, 2200); if (msg) msg.textContent = 'Tap ✕ again to delete this time'; } return; }
      if (r === 'kind') { addKind = b.getAttribute('data-k'); ov.firstChild.innerHTML = sheetHtml(); return; }
      if (r === 'add') { var k = addKind, t = ov.querySelector('[data-r=addt]').value, key = Hh.status().key, ms = msOf(key === Hh.today() || Hh.status().state !== 'out' ? key : Hh.today(), t); var p = Hh.actAt(k, ms, { why: 'Added on phone' }); if (p) { hap(10); ov.firstChild.innerHTML = sheetHtml(); pillTick(); } return; }
    });
    ov.addEventListener('change', function (e) { var i = e.target; if (i.getAttribute && i.getAttribute('data-r') === 'shift') { setShift(i.getAttribute('data-w'), i.value); return; } if (i.getAttribute && i.getAttribute('data-r') === 'edit') { var Hh = hr(), k = Hh.status().key, ok = Hh.adjust(k, i.getAttribute('data-id'), msOf(k, i.value), 'Edited on phone'); setTimeout(function () { if (ov) ov.firstChild.innerHTML = sheetHtml(); pillTick(); }, 60); hap(ok ? 10 : 12); } });
    var y0 = 0; ov.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); ov.addEventListener('touchend', function (e) { var s = ov && ov.firstChild; if (!s) return; var dy = e.changedTouches[0].clientY - y0, r = s.getBoundingClientRect(); if (dy > 90 && y0 - r.top < 70) closeClock(); }, { passive: true });
  }
  try { if (window.hubHR && window.hubHR.on) window.hubHR.on(function () { if (ov) drawSheet(); pillTick(); }); else setTimeout(function () { try { window.hubHR.on(function () { if (ov) drawSheet(); pillTick(); }); } catch (e) {} }, 3000); } catch (e) {}
  // ---------- twinkle burst after an Add (stars + moon pulse), ~2.4 s ----------
  var bT = 0;
  function burst() {
    if (!on() || still()) return; H.classList.add('r191-burst'); burstUntil = Date.now() + 2400; skyGo(); clearTimeout(bT); bT = setTimeout(function () { H.classList.remove('r191-burst'); }, 2400);
  }
  // ---------- state ----------
  function inDay() { try { var f = $('fDay'); return !!f && f.style.display !== 'none' && !f.classList.contains('qa-sheet') && !H.classList.contains('qa-only'); } catch (e) { return true; } }
  function mark() {
    var w = on(), a = w && inDay(); H.classList.toggle('r191w', w); if (w) build(); secTick(); H.classList.toggle('r191', a); if (a) skyGo(); if (w && !a) { try { var q = D.createElement('div'); q.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; D.body.appendChild(q); H.style.setProperty('--r191-safe', q.getBoundingClientRect().height + 'px'); q.remove(); } catch (e) {} } if (a) { build(); var sa = 0; try { var p = D.createElement('div'); p.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; D.body.appendChild(p); sa = p.getBoundingClientRect().height; p.remove(); } catch (e) {} H.style.setProperty('--r191-safe', sa + 'px'); H.style.setProperty('--r191-top', (HM + sa) + 'px'); redraw(true); }
    try { var f = $('fDay'); if (f && f.contentDocument && f.contentDocument.documentElement) f.contentDocument.documentElement.classList.toggle('r191d', a); } catch (e) {}
  }
  window.addEventListener('resize', function () { clearTimeout(mark.t); mark.t = setTimeout(mark, 120); });
  try { var fdE = $('fDay'); if (fdE) new MutationObserver(function () { clearTimeout(mark.t2); mark.t2 = setTimeout(mark, 30); }).observe(fdE, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
  // no old-style pop-up: Quick Add always means the Day End Tasks page on the phone
  (function () { var tries = 0, t = setInterval(function () { if (++tries > 40) clearInterval(t); var o = window.hubOpenDayQA; if (!o || o.__r191) return; clearInterval(t); var w = function () { if (!on() || window.innerWidth > 820) return o.apply(this, arguments); try { window.hubShow('day'); } catch (e) {} mark(); setTimeout(function () { try { $('fDay').contentWindow.__r191go.add(); } catch (e) {} }, 60); }; w.__r191 = 1; window.hubOpenDayQA = w; }, 250); })();
  window.hubR191 = { on: on, set: function (v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} mark(); }, burst: burst, phase: phase, redraw: function () { redraw(true); }, openClock: openClock };
  mark();
  // slow loop: pill text every second, moon every 20 s (only while the page is visible)
  var tk = 0; setInterval(function () { if (D.hidden || !H.classList.contains('r191')) return; pillTick(); secTick(); if (++tk % 2 === 0) redraw(false); }, 1000);
  setTimeout(function () { mark(); redraw(true); }, 2500); setTimeout(function () { redraw(true); }, 6000);
  D.addEventListener('visibilitychange', function () { if (!D.hidden) { pillTick(); redraw(false); } });

  // R197: error log for the phone. Five quick taps on the section title show the last errors + a few measurements; "Copy" puts them on the clipboard (no deal names, no contact data).
  (function () {
    var E = []; function add(m) { try { E.push(new Date().toISOString().slice(11, 19) + ' ' + String(m).slice(0, 220)); if (E.length > 25) E.shift(); } catch (e) {} }
    window.addEventListener('error', function (e) { add((e.message || 'error') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)); });
    window.addEventListener('unhandledrejection', function (e) { add('promise: ' + ((e.reason && (e.reason.message || e.reason)) || '')); });
    function report() {
      var L = [], g = function (id) { var x = D.getElementById(id); if (!x) return id + ': none'; var r = x.getBoundingClientRect(), c = getComputedStyle(x); return id + ': ' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' d=' + c.display + ' v=' + c.visibility + ' o=' + c.opacity + ' text=' + (x.innerText || '').length; };
      L.push('Report ' + new Date().toISOString()); L.push('UA ' + navigator.userAgent); L.push('screen ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio);
      L.push('html class: ' + H.className); L.push('safe: ' + H.style.getPropertyValue('--r191-safe') + ' current: ' + window.current);
      ['frames', 'analyticsView', 'anIns', 'tasksView', 'dealsView', 'r191Sec', 'r191Sky', 'r191Moon', 'cloudLogin'].forEach(function (i) { L.push(g(i)); });
      try { L.push('deals: ' + window.hubDeals.deals().list.length); } catch (e) { L.push('deals: error ' + e.message); }
      L.push('errors (' + E.length + '):'); E.forEach(function (x) { L.push(x); }); return L.join('\n');
    }
    function show() {
      var o = D.createElement('div'); o.id = 'r197Rep'; o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;color:#ddd;padding:16px;overflow:auto;font:12px/1.4 monospace;white-space:pre-wrap';
      var t = report(), b = D.createElement('button'), c = D.createElement('button'); b.textContent = 'Copy'; c.textContent = 'Close';
      [b, c].forEach(function (x) { x.style.cssText = 'margin:0 8px 12px 0;padding:10px 18px;font:600 14px sans-serif;background:#222;color:#fff;border:0;border-radius:10px'; });
      b.onclick = function () { try { navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select the text and copy'; }); } catch (e) { b.textContent = 'Select the text and copy'; } };
      c.onclick = function () { o.remove(); }; o.appendChild(b); o.appendChild(c); o.appendChild(D.createTextNode('\n' + t)); D.body.appendChild(o);
    }
    var n = 0, tm = 0; D.addEventListener('click', function (e) { var s = e.target && e.target.closest && e.target.closest('#r191Sec'); if (!s) return; n++; clearTimeout(tm); tm = setTimeout(function () { n = 0; }, 1500); if (n >= 5) { n = 0; show(); } }, true);
    window.hubR197 = { report: report, show: show };
  })();
})();
