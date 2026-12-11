// R209: phone jump chips on the Won Deals page (scroll to a card). Only adds a row; changes nothing else.
(function () {
  'use strict';
  if (window.__r209) return; window.__r209 = true;
  function build() {
    if (document.getElementById('r209Jump')) return;
    var wrap = document.querySelector('.wrap'); if (!wrap) return;
    var map = [['Add', '.deals-card:not(#statsCard):not(#blPanel)'], ['Chart', '#r86Chart'], ['Revenue', '#blPanel'], ['Breakdown', '#statsCard'], ['Reports', '#periodCard']];
    var bar = document.createElement('div'); bar.id = 'r209Jump';
    map.forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = m[0];
      b.addEventListener('click', function () { var t = document.querySelector(m[1]); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      bar.appendChild(b);
    });
    var d = wrap.querySelector('.day-card'); if (d && d.parentNode === wrap) wrap.insertBefore(bar, d.nextSibling); else wrap.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  setTimeout(build, 1500);
})();
