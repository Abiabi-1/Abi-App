// ===== Round 34: moving stars in every section on phones/tablets (touch screens) =====
// Desktop keeps its own sparkle around the moon. On touch screens a soft starfield (slow drift + twinkle) covers every section, including Day End.
(function () {
  'use strict';
  if (window.__hubSky) return; window.__hubSky = true;
  var mq = function (q) { try { return window.matchMedia && matchMedia(q).matches; } catch (e) { return false; } };
  var touch = mq('(pointer:coarse)') || mq('(max-width:900px)');
  var st = document.createElement('style');
  st.textContent = '#hbSky{position:fixed;inset:-60px;z-index:56;pointer-events:none;opacity:0;transition:opacity 1.6s ease;animation:skyDrift 90s ease-in-out infinite alternate;will-change:transform}#hbSky.on{opacity:1}#hbSky i{position:absolute;border-radius:50%;background:var(--t4,#fff);box-shadow:0 0 5px rgba(var(--t2-rgb,255,255,255),.85);opacity:.15;animation:skyTw 3s ease-in-out infinite alternate}@keyframes skyTw{from{opacity:.12;transform:scale(.8)}to{opacity:.95;transform:scale(1.15)}}@keyframes skyDrift{from{transform:translate3d(0,0,0)}to{transform:translate3d(-18px,-28px,0)}}html[data-theme="light"] #hbSky,[data-calm] #hbSky{display:none!important}html[data-pal=mono] #hbSky i{background:#fff!important;box-shadow:0 0 5px rgba(255,255,255,.8)!important}';
  document.head.appendChild(st);
  var el = null;
  function build() {
    if (el) return; el = document.createElement('div'); el.id = 'hbSky'; el.setAttribute('aria-hidden', 'true');
    var seed = 4242, r = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, n = mq('(max-width:520px)') ? 70 : 110;
    for (var k = 0; k < n; k++) { var i = document.createElement('i'), z = r() < .86 ? 1.2 + r() * 1.1 : 2.2 + r() * 1.4; i.style.cssText = 'left:' + (r() * 100).toFixed(2) + '%;top:' + (r() * 100).toFixed(2) + '%;width:' + z.toFixed(1) + 'px;height:' + z.toFixed(1) + 'px;animation-delay:-' + (r() * 6).toFixed(2) + 's;animation-duration:' + (k % 4 === 0 ? 1.5 + r() * 1.3 : 2.6 + r() * 3.2).toFixed(1) + 's'; el.appendChild(i); }
    document.body.appendChild(el);
  }
  function sync() { if (!touch) { if (el) el.classList.remove('on'); return; } build(); el.classList.add('on'); }
  window.addEventListener('resize', function () { touch = mq('(pointer:coarse)') || mq('(max-width:900px)'); sync(); });
  if (document.body) sync(); else document.addEventListener('DOMContentLoaded', sync);
  window.hubSky = { sync: sync };
})();
