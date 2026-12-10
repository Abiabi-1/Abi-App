// ===== Round 172: a button at the top bar that folds / opens the docked side menu (same action as « at the bottom of the menu) =====
(function () {
  'use strict';
  if (window.__hubR172) return; window.__hubR172 = true;
  var D = document, ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/><path class="r172-a" d="M15.5 10l-2 2 2 2"/></svg>';
  var tries = 0;
  function st() { try { return window.hubR167 ? window.hubR167.state() : null; } catch (e) { return null; } }
  function upd() {
    var b = D.getElementById('r172Side'); if (!b) return; var s = st(), rail = !!(s && s.rail);
    b.setAttribute('aria-pressed', rail ? 'false' : 'true'); b.title = rail ? 'Open the side menu' : 'Close the side menu'; b.setAttribute('aria-label', b.title);
    b.classList.toggle('r172-rail', rail);
  }
  function mk() {
    var bar = D.getElementById('bar'); if (!bar) { if (++tries < 60) setTimeout(mk, 250); return; }
    if (D.getElementById('r172Side')) return;
    var b = D.createElement('button'); b.type = 'button'; b.id = 'r172Side'; b.innerHTML = ICON;
    b.addEventListener('click', function (e) { e.preventDefault(); try { window.hubR167.toggle(); } catch (x) {} setTimeout(upd, 30); setTimeout(upd, 400); });
    bar.insertBefore(b, bar.firstChild); upd();
  }
  mk(); window.addEventListener('load', function () { setTimeout(mk, 400); });
  window.addEventListener('resize', function () { setTimeout(upd, 60); });
  setInterval(function () { if (D.body && D.body.classList.contains('r167-dock') && !D.hidden) upd(); }, 1000);
  window.hubR172 = { update: upd };
})();
