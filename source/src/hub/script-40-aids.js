/* Round 26 — swipe right on a task to complete it (touch screens) */
(function () {
  'use strict';
  if (window.__hubSwipe) return; window.__hubSwipe = 1;
  var sx = 0, sy = 0, card = null, dx = 0, lock = false;
  function ok(t) { return t && t.closest && !t.closest('input,select,textarea,button,a'); }
  document.addEventListener('touchstart', function (e) {
    var t = e.target; if (!ok(t)) return; var c = t.closest('#tkList .tk-card'); if (!c || c.classList.contains('done') || c.querySelector('.tk-sel')) return;
    card = c; sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; lock = false;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!card) return; var x = e.touches[0].clientX - sx, y = e.touches[0].clientY - sy;
    if (!lock) { if (Math.abs(y) > 12 && Math.abs(y) > Math.abs(x)) { card = null; return; } if (Math.abs(x) > 12) lock = true; else return; }
    dx = Math.max(0, x); card.style.transition = 'none'; card.style.transform = 'translateX(' + Math.min(dx, 140) + 'px)'; card.style.opacity = String(1 - Math.min(dx, 140) / 300);
    card.classList.toggle('tk-swipe-ok', dx > 90);
  }, { passive: true });
  function end() {
    if (!card) return; var c = card; card = null; c.style.transition = 'transform .18s,opacity .18s';
    if (dx > 90) { var b = c.querySelector('.tk-chk[data-a=toggle]'); c.style.transform = 'translateX(100%)'; c.style.opacity = '0'; setTimeout(function () { if (b) b.click(); try { window.hubLib.toast('Task completed'); } catch (e) {} }, 160); }
    else { c.style.transform = ''; c.style.opacity = ''; }
    c.classList.remove('tk-swipe-ok');
  }
  document.addEventListener('touchend', end, { passive: true }); document.addEventListener('touchcancel', end, { passive: true });
})();
