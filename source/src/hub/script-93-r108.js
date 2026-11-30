// ===== Round 108: calmer idle – endless animations pause when you are away or the window is in the background =====
(function () {
  'use strict';
  if (window.__r108) return; window.__r108 = true;
  var IDLE = 60000, last = Date.now(), paused = false, held = [];
  function docs() { var a = [document]; ['fDay', 'fDeals'].forEach(function (id) { try { var f = document.getElementById(id), d = f && f.contentDocument; if (d && d.documentElement) a.push(d); } catch (e) {} }); return a; }
  function endless(a) { try { return a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity; } catch (e) { return false; } }
  function pause() { held = []; docs().forEach(function (d) { try { d.getAnimations().forEach(function (a) { if (endless(a)) { a.pause(); held.push(a); } }); } catch (e) {} }); paused = true; }
  function resume() { held.forEach(function (a) { try { a.play(); } catch (e) {} }); held = []; paused = false; }
  function touch() { last = Date.now(); if (paused) resume(); }
  function hook(d) { if (d.__r108) return; d.__r108 = 1; ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel', 'scroll'].forEach(function (n) { d.addEventListener(n, touch, { capture: true, passive: true }); }); }
  function check() {
    docs().forEach(hook);
    var away = document.hidden || !document.hasFocus() || Date.now() - last > IDLE;
    if (away && !paused) pause(); else if (!away && paused) resume(); else if (away && paused) pause();   // idle: also catch animations that started meanwhile
  }
  setInterval(check, 5000); document.addEventListener('visibilitychange', check); window.addEventListener('blur', function () { setTimeout(check, 400); }); window.addEventListener('focus', touch);
  window.hubR108 = { pause: pause, resume: resume, check: check, state: function () { return { paused: paused, held: held.length }; } };
})();
