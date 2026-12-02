// ===== Round 118: the box base – the cursor spotlight for EVERY box (the old script only knew nine class names) =====
(function () {
  'use strict';
  if (window.__r118) return; window.__r118 = true;
  // keep in step with the lists in style-40-r118.css
  var BOX = '.tk-card,.tc-card,.r86-card,.r88-card,.r86-nc,.r100-a,.r100-tl,.r105-row,.r105-card,.r105-g,.r106-day,.r83-t,.r88-a,.hr-card,.hr-it,.dbw,.r88-ag>*,.r86-sg>div,.r83-wkg>div,.hour-block,.day-card,.report-card,.deals-card,#statsCard,#periodCard,.r118-box,.db-tile,.db-card,.an-c,.an-k,.ld-tile,.ld-card,.cm-pc,.cm-stat,.cm-card', raf = 0;
  function hook(d) {
    if (d.__r118) return; d.__r118 = 1;
    d.addEventListener('pointermove', function (e) {
      if (raf || e.pointerType === 'touch') return;
      var t = e.target.closest && e.target.closest(BOX); if (!t) return;
      raf = requestAnimationFrame(function () { raf = 0; var r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    }, { passive: true });
  }
  function frames() { ['fDay', 'fDeals'].forEach(function (id) { try { var f = document.getElementById(id), d = f && f.contentDocument; if (!d || !d.body) return; if (id === 'fDay') d.documentElement.classList.add('r118-nospot'); else hook(d); } catch (e) {} }); }   // Round 121: the Day End section has no cursor glow (the text glow stays)
  hook(document); frames(); setInterval(frames, 3000); ['fDay', 'fDeals'].forEach(function (id) { var f = document.getElementById(id); if (f) f.addEventListener('load', function () { setTimeout(frames, 150); }); });
  window.hubBoxSel = BOX;
})();
