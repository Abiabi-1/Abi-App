// ===== Round 99: Quick Add docks – the top bar, notice bar and page shrink (like the left nav menu) while a Quick Add is open =====
(function () {
  'use strict';
  if (window.__r99) return; window.__r99 = true;
  var D = document, root = D.documentElement;
  var prevQ = false, prevS = false;
  function sync() {
    var b0 = D.body; if (!b0) return; var f0 = D.getElementById('fDay'), q0 = D.querySelector('.ld-qa.open'), sheet0 = !!(f0 && f0.classList.contains('qa-sheet'));
    if (!q0 && !sheet0 && !b0.classList.contains('r99-dock') && !b0.classList.contains('r99-dock-b')) { prevQ = false; prevS = false; return; }   // nothing open and nothing to undo: do no work
    if (q0 && sheet0) {   // one Quick Add at a time: the one opened last stays, the other closes
      try { if (!prevQ) { var cx = f0.contentDocument.getElementById('qaClose'); if (cx) cx.click(); } else { var hb = q0.querySelector('.ld-qah button'); if (hb) hb.click(); } } catch (e) {}
    }
    prevQ = !!q0; prevS = sheet0;
    var phone = innerWidth <= 820, pc = phone && root.classList.contains('r346pc'), w = 0, h = 0, dockH = 0;   // R346: pc = a PC window of 820 px or less
    try { var dk = D.getElementById('dock49'); if (phone && dk && dk.getClientRects().length) dockH = Math.round(dk.getBoundingClientRect().height); } catch (e) {}
    var q = D.querySelector('.ld-qa.open'); if (q) { var p = q.querySelector('.ld-qapanel'); if (p) { if (phone) h = Math.round(p.getBoundingClientRect().height); else w = Math.round(p.offsetWidth); } }
    var f = D.getElementById('fDay'); if (f && f.classList.contains('qa-sheet')) { var r = f.getBoundingClientRect(); if (phone && !pc) h = Math.max(h, Math.round(r.height)); else w = Math.max(w, Math.round(r.width)); }
    var b = D.body; if (!b) return;
    b.classList.toggle('r99-dock', !!w && (!phone || pc)); b.classList.toggle('r99-dock-b', !!h && phone);
    root.style.setProperty('--r99w', w + 'px'); root.style.setProperty('--r99h', (h ? h + dockH : 0) + 'px'); root.style.setProperty('--r99dock', dockH + 'px');
  }
  setInterval(sync, 160); window.addEventListener('resize', sync); sync();
  window.hubR99 = { sync: sync };
})();
