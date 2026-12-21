// ===== R347 stage 3 (page): Day End pager follows the finger (3B), moving type-tab streak (3C) =====
(function () {
  'use strict';
  if (window.__r347p) return; window.__r347p = true;
  var D = document, H = D.documentElement, REDUCED = false, EASE = 'cubic-bezier(.22,1,.36,1)';
  try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(window.parent && window.parent.__r348lean); } catch (e) {}
  function on() { return H.classList.contains('r191d'); }
  function target() { var t = D.querySelector('.qa-body') || D.getElementById('qaPanel'); if (H.classList.contains('r191-bd')) t = D.getElementById('statsCard') || t; else if (H.classList.contains('r191-hrs')) t = D.getElementById('r215Chart') || t; else if (H.classList.contains('r191-log')) t = D.getElementById('blocks') || t; else if (H.classList.contains('r191-rep')) t = D.querySelector('.wrap') || t; return t; }
  function pgNow() { try { return window.__r191go.cur(); } catch (e) { return -1; } }
  var f = null;
  D.addEventListener('touchstart', function (e) {
    f = null; if (REDUCED || !on() || e.touches.length !== 1) return; var t = e.touches[0], sx = t.clientX;
    if (sx < 18 || sx > (window.innerWidth || 390) - 4) return;
    if (e.target.closest && e.target.closest('input,textarea,select,.r128-recent,.qn-row,#r191Pop,.r191-names,.tt-ov,.r92-pop,.st-pop,.r128-sheet-ov,.qa-hours')) return;
    for (var n = e.target; n && n !== D.body; n = n.parentElement) { var c = getComputedStyle(n); if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 4) return; }
    f = { x: sx, y: t.clientY, lock: 0, el: null, pg: pgNow() };
  }, { passive: true });
  D.addEventListener('touchmove', function (e) {
    if (!f || e.touches.length !== 1) return; var t = e.touches[0], dx = t.clientX - f.x, dy = t.clientY - f.y;
    if (!f.lock) { if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.5) { f.lock = 1; f.el = target(); } else if (Math.abs(dy) > 14) { f = null; return; } else return; }
    if (!f.el) return; var k = Math.max(-170, Math.min(170, dx * .55));
    f.el.style.transition = 'none'; f.el.style.transform = 'translateX(' + k + 'px)'; f.el.style.opacity = String(1 - Math.min(Math.abs(dx), 280) / 280 * .4);
  }, { passive: true });
  function end() {
    if (!f) return; var g = f; f = null; if (!g.lock || !g.el) return;
    setTimeout(function () {
      var el = g.el, changed = pgNow() !== g.pg;
      if (changed) { el.style.transition = 'none'; el.style.transform = ''; el.style.opacity = ''; setTimeout(function () { el.style.transition = ''; }, 30); return; }
      el.style.transition = 'transform .26s ' + EASE + ',opacity .26s'; el.style.transform = ''; el.style.opacity = '';
      setTimeout(function () { el.style.transition = ''; }, 320);
    }, 0);
  }
  D.addEventListener('touchend', end, { passive: true }); D.addEventListener('touchcancel', end, { passive: true });

  /* 3C: streak between the selected type tabs */
  var last = null;
  function isOn(b) { return /(^|\s)(active|on|sel|cur)(\s|$)/.test(b.className); }
  function streak(a, b) {
    if (REDUCED || !a || !b || a === b) return; var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); if (!ra.width || !rb.width) return;
    var s = D.createElement('div'); s.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,var(--accent,#e12a39),transparent);box-shadow:0 0 14px 2px rgba(var(--accent-rgb,225,42,57),.8)';
    D.body.appendChild(s); var y = Math.round(rb.bottom - 3), l = Math.min(ra.left, rb.left), r = Math.max(ra.right, rb.right);
    var done = function () { try { s.remove(); } catch (e) {} };
    try { var an = s.animate([{ left: ra.left + 'px', width: ra.width + 'px', top: y + 'px', opacity: 1 }, { left: l + 'px', width: (r - l) + 'px', top: y + 'px', opacity: 1, offset: .5 }, { left: rb.left + 'px', width: rb.width + 'px', top: y + 'px', opacity: 0 }], { duration: 380, easing: EASE, fill: 'forwards' }); an.onfinish = done; } catch (e) { done(); } setTimeout(done, 800);
  }
  function check() {
    var box = D.getElementById('qaTypes'); if (!box) return; var cur = [].filter.call(box.querySelectorAll('button'), isOn)[0] || null;
    if (cur && last && cur !== last && last.isConnected) streak(last, cur); if (cur) last = cur;
  }
  (function w() { var box = D.getElementById('qaTypes'); if (!box) return setTimeout(w, 700); try { new MutationObserver(function () { requestAnimationFrame(check); }).observe(box, { subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {} check(); })();
  window.__r347p = { check: check };
})();
