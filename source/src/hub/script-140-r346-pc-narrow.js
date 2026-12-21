// ===== R346: PC only. Marks the hub page when the window is a PC window of 820 px or less (html.r346pc), so the Quick Add sheet keeps its normal side size. Phones are never marked. =====
(function () {
  'use strict';
  if (window.__r346h) return; window.__r346h = true;
  function pcNarrow() {
    if (window.innerWidth > 820) return false;
    try { var f = localStorage.getItem('hub_phone_force'); if (f === '1') return false; if (f === '0') return true; } catch (e) {}
    try { if (matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || '')) return false; } catch (e) {}
    return true;
  }
  function sync() { var on = pcNarrow(), c = document.documentElement.classList; if (c.contains('r346pc') !== on) c.toggle('r346pc', on); }
  sync(); window.addEventListener('resize', sync); setInterval(sync, 1000);
  window.hubR346 = { pc: pcNarrow, sync: sync };
})();
