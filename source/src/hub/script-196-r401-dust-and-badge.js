// ===== Round 401: shop effects brief 80 (rock-dust burst for the default asteroid, scaled by its tier), 57 / 58 (tier badge and counter stay readable over any effect).
(function () {
  var W = window, D = document; if (W.hubR401) return; var A = W.hubR349; if (!A || !A.hit) return;
  var api = { off: false, n: 0 }, cv = null, cx = null, P = [], raf = 0, last = 0;
  var st = D.createElement('style'); st.id = 'hubR401st';
  st.textContent = '#r269Ast .r282-tb{background:rgba(0,0,0,.72);border-radius:7px;padding:0 3px;text-shadow:0 0 3px #000}#r269Ast b{text-shadow:0 0 3px #000,0 0 6px rgba(0,0,0,.85)}';
  (D.head || D.documentElement).appendChild(st);
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r401Fx'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); }
  function size() { var w = W.innerWidth, h = W.innerHeight; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w + 'px'; cv.style.height = h + 'px'; } }
  function loop(now) {
    raf = 0; var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; size(); cx.clearRect(0, 0, cv.width, cv.height);
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; p.u += dt / p.l; if (p.u >= 1) { P.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.vx *= 0.97; cx.fillStyle = 'rgba(' + p.c + ',' + (0.7 * (1 - p.u)).toFixed(3) + ')'; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - p.u * 0.4), 0, 6.2832); cx.fill(); }
    if (P.length) raf = requestAnimationFrame(loop); else cx.clearRect(0, 0, cv.width, cv.height);
  }
  function burst(px, py, tier) {
    ensure(); var lean = !!W.__r348lean, n = Math.min(32, 8 + tier * 3) >> (lean ? 1 : 0), cols = ['150,135,120', '120,108,98', '176,160,142'];
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = 25 + Math.random() * (50 + tier * 12); P.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 12, r: 1 + Math.random() * 1.8, u: 0, l: 0.55 + Math.random() * 0.5, c: cols[i % 3] }); }
    if (P.length > 70) P.splice(0, P.length - 70); api.n++; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  var old = A.hit;
  A.hit = function (kind, tier, launch, px, py) {
    old.apply(this, arguments);
    try { if (!api.off && kind === 'ast' && !launch && px != null && !(W.hubR312 && W.hubR312.eqId('ast'))) burst(px, py, tier | 0); } catch (e) {}
  };
  W.hubR401 = api; api.P = function () { return P.length; };
})();
