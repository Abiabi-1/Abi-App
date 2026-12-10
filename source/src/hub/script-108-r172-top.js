// ===== Round 172: a button at the top bar that folds / opens the docked side menu (same action as « at the bottom of the menu) =====
(function () {
  'use strict';
  if (window.__hubR172) return; window.__hubR172 = true;
  var D = document, ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path class="r172-a" d="M12.5 7l-5 5 5 5M18 7l-5 5 5 5"/></svg>';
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
  // R173: the nearer the pointer, the brighter the little glow (0..1 in --r173p); invisible icon until hovered
  var raf = 0, px = 0, py = 0;
  function prox() {
    raf = 0; var b = D.getElementById('r172Side'); if (!b || b.offsetParent === null) return;
    var r = b.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.sqrt(dx * dx + dy * dy), v = Math.max(0, Math.min(1, 1 - d / 160));
    b.style.setProperty('--r173p', v.toFixed(2));
  }
  D.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(prox); }, { passive: true });
  // R173: only the scroll bar of the area that is moving shows (the rest stay hidden even while another area scrolls)
  function bindSb(d) {
    if (!d || d.__r173sb) return; d.__r173sb = 1; var T = new WeakMap();
    d.addEventListener('scroll', function (e) {
      var t = e.target; if (!t) return; if (t.nodeType === 9) t = t.documentElement; if (!t.setAttribute) return;
      if (!t.hasAttribute('data-r173s')) t.setAttribute('data-r173s', '1');
      clearTimeout(T.get(t)); T.set(t, setTimeout(function () { t.removeAttribute('data-r173s'); }, 900));
    }, true);
  }
  function bindAll() { bindSb(D); try { [].forEach.call(D.querySelectorAll('iframe'), function (f) { try { bindSb(f.contentDocument); } catch (e) {} }); } catch (e) {} }
  bindAll(); setInterval(bindAll, 2500);
  // R174: glow pulses that repaint box-shadows forever (they cost the most frames): let them pulse a few times, then rest
  var PUL = { r152pu: 1, r91Pulse: 1, r100Pulse: 1, badgePulse: 1, pulseDot: 1 };
  function calmPulses() {
    if (D.hidden) return;
    [D].concat([].map.call(D.querySelectorAll('iframe'), function (f) { try { return f.contentDocument; } catch (e) { return null; } })).forEach(function (d) {
      if (!d || !d.getAnimations) return;
      try { d.getAnimations({ subtree: true }).forEach(function (a) { if (PUL[a.animationName] && a.effect && a.effect.getTiming().iterations === Infinity) a.effect.updateTiming({ iterations: 4 }); }); } catch (e) {}
    });
  }
  setInterval(calmPulses, 6000); setTimeout(calmPulses, 3000);
  mk(); window.addEventListener('load', function () { setTimeout(mk, 400); });
  window.addEventListener('resize', function () { setTimeout(upd, 60); });
  setInterval(function () { if (D.body && D.body.classList.contains('r167-dock') && !D.hidden) upd(); }, 1000);
  window.hubR172 = { update: upd };
})();
