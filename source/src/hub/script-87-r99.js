// ===== Round 99: Quick Add docks – the top bar, notice bar and page shrink (like the left nav menu) while a Quick Add is open =====
(function () {
  'use strict';
  if (window.__r99) return; window.__r99 = true;
  var D = document, root = D.documentElement;
  function sync() {
    var phone = innerWidth <= 820, w = 0, h = 0, dockH = 0;
    try { var dk = D.getElementById('dock49'); if (phone && dk && dk.getClientRects().length) dockH = Math.round(dk.getBoundingClientRect().height); } catch (e) {}
    var q = D.querySelector('.ld-qa.open'); if (q) { var p = q.querySelector('.ld-qapanel'); if (p) { if (phone) h = Math.round(p.getBoundingClientRect().height); else w = Math.round(p.offsetWidth); } }
    var f = D.getElementById('fDay'); if (f && f.classList.contains('qa-sheet')) { var r = f.getBoundingClientRect(); if (phone) h = Math.max(h, Math.round(r.height)); else w = Math.max(w, Math.round(r.width)); }
    var b = D.body; if (!b) return;
    b.classList.toggle('r99-dock', !!w && !phone); b.classList.toggle('r99-dock-b', !!h && phone);
    root.style.setProperty('--r99w', w + 'px'); root.style.setProperty('--r99h', (h ? h + dockH : 0) + 'px'); root.style.setProperty('--r99dock', dockH + 'px');
  }
  setInterval(sync, 160); window.addEventListener('resize', sync); sync();
  window.hubR99 = { sync: sync };
})();
