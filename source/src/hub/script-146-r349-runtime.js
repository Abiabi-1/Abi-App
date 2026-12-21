// ===== Round 349: runtime looks. The equipped asteroid / moonlet / rocket / portal skin is drawn by the SAME painters as the showroom. Asteroid and moonlets: an overlay canvas at their real positions (the old rock is hidden while a skin is on); rockets and portals: hooks in fDay/script-34, fDay/script-29 and hub/script-120. Reactions come from moonHit / launch (script-115) and portal traversal (script-120). =====
(function () {
  var W = window, D = document, A = W.hubR349; if (!A || A.runtime) return;
  var cv = null, cx = null, raf = 0, cls = { ast: 0, mlt: 0 }, react = { ast: 0, mlt: 0 }, rkC = null, rkAt = 0, gtC = null, gtAt = 0;
  function eqSlot(s) { try { var id = W.hubR312 && W.hubR312.eqId(s); return id && A.isNew(id) ? id : null; } catch (e) { return null; } }
  A.rkSkin = function () { var n = performance.now(); if (n - rkAt > 300) { rkAt = n; rkC = eqSlot('liv'); } return rkC; };
  A.gateSkin = function () { var n = performance.now(); if (n - gtAt > 300) { gtAt = n; gtC = eqSlot('gate'); } return gtC; };
  A.hit = function (kind, tier, launch) { var n = performance.now(); react[kind] = Math.max(react[kind] || 0, 0) ; react[kind + 'T'] = n; react[kind + 'S'] = launch ? 0.55 : tier >= 2 ? 1 : tier === 1 ? 0.8 : 0.5; };
  function rx(kind, now) { var t0 = react[kind + 'T']; if (!t0) return 0; var u = (now - t0) / 1500; return u >= 1 ? 0 : (react[kind + 'S'] || 0.5) * (1 - u) * (0.7 + 0.3 * Math.sin(u * 9)); }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r349Fx'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(); W.addEventListener('resize', sz); }
  function sz() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function setCls(k, on) { if (cls[k] === on) return; cls[k] = on; D.documentElement.classList.toggle('r349-' + k, !!on); }
  function frame(now) {
    raf = 0; var ia = eqSlot('ast'), im = eqSlot('mlt'); setCls('ast', ia ? 1 : 0); setCls('mlt', im ? 1 : 0);
    if (!ia && !im) { if (cx) cx.clearRect(0, 0, innerWidth, innerHeight); return; }
    cx.clearRect(0, 0, innerWidth, innerHeight); var t = now / 1000;
    try {
      if (ia) { var el = D.getElementById('r269Ast'), c0 = el && el.querySelector('canvas'); if (el && c0 && !el.classList.contains('ra-gone') && getComputedStyle(el).display !== 'none') { var r = c0.getBoundingClientRect(), op = parseFloat(getComputedStyle(el).opacity); if (r.width > 4 && !(op < 0.02)) { var R = r.width * 0.3667, X = r.left + r.width / 2, Y = r.top + r.height / 2; cx.save(); cx.globalAlpha = isNaN(op) ? 1 : op; A.paint(cx, A.by[ia], X, Y, R, t, { react: rx('ast', now), c: A.by[ia].c }); var b = el.querySelector('b'); if (b && b.textContent) { cx.font = '700 ' + Math.max(8, R * 0.42) + 'px ui-monospace,Menlo,monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.shadowColor = '#000'; cx.shadowBlur = 4; cx.fillStyle = '#fff'; cx.fillText(b.textContent, X, Y); } cx.restore(); } } }
      if (im) { var ms = D.querySelectorAll('.r270-ml'); for (var i = 0; i < ms.length; i++) { var m = ms[i]; if (m.classList.contains('more')) continue; var q = m.getBoundingClientRect(); if (q.width < 4) continue; var o = parseFloat(getComputedStyle(m).opacity); if (o < 0.02) continue; cx.save(); cx.globalAlpha = isNaN(o) ? 1 : o; A.paint(cx, A.by[im], q.left + q.width / 2, q.top + q.height / 2, q.width * 0.5, t + i * 1.7, { react: rx('mlt', now), rot: i, align: rx('mlt', now) * 1.2 + i * 0.3, c: A.by[im].c }); cx.restore(); } }
    } catch (e) {}
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (raf) return; if (!(eqSlot('ast') || eqSlot('mlt')) && !(cls.ast || cls.mlt)) return; ensure(); raf = requestAnimationFrame(frame); }
  setInterval(kick, 1000); setTimeout(kick, 1500);
  A.runtime = { kick: kick, running: function () { return !!raf; }, react: function (k) { A.hit(k, 2); }, cls: function () { return { ast: cls.ast, mlt: cls.mlt }; } };
})();
