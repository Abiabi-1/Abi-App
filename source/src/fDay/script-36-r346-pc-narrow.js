// ===== R346: PC only. In a PC window narrower than 821 px the Quick Add keeps its normal side-panel size (class html.r346pc). Phones keep the phone sheet. =====
(function () {
  'use strict';
  if (window.__r346) return; window.__r346 = true;
  function pcNarrow() {
    var w = 0; try { w = window.top.innerWidth; } catch (e) { w = window.innerWidth; }
    if (w > 820) return false;
    try { var f = localStorage.getItem('hub_phone_force'); if (f === '1') return false; if (f === '0') return true; } catch (e) {}
    try { if (matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || '')) return false; } catch (e) {}
    return true;
  }
  function sync() { var on = pcNarrow(), c = document.documentElement.classList; if (c.contains('r346pc') !== on) c.toggle('r346pc', on); }
  sync(); window.addEventListener('resize', sync); setInterval(sync, 1000);
})();
