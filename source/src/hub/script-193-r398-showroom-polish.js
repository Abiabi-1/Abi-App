// ===== Round 398: shop effects brief, round 5: long names fit on small screens (68), quiet starfield + loading indicator while a showroom view prepares (166).
(function () {
  var W = window, D = document; if (W.hubR398) return;
  var st = D.createElement('style'); st.id = 'hubR398st';
  st.textContent = '#r337Pv>span,#r337Pv b{min-width:0;max-width:46vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#r396Strip b,#r396Strip span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#r312Shop .r349-disp .r349-meta b,#r312Shop .r349-disp .r349-meta strong{overflow-wrap:anywhere}' +
    '#r312Shop .r349-pane{position:relative}' +
    '.r398-ld{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:18px;pointer-events:none;color:#fff;font-size:12px;letter-spacing:.04em;background:radial-gradient(1.2px 1.2px at 12% 22%,#fff,transparent),radial-gradient(1px 1px at 78% 18%,#fff,transparent),radial-gradient(1.4px 1.4px at 34% 74%,#fff,transparent),radial-gradient(1px 1px at 88% 66%,#fff,transparent),radial-gradient(1px 1px at 58% 40%,#fff,transparent),#000;opacity:1;transition:opacity .22s ease}' +
    '.r398-ld.out{opacity:0}.r398-ld i{width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.18);border-top-color:rgba(var(--ic,255,255,255),.95);animation:r398sp .8s linear infinite}@keyframes r398sp{to{transform:rotate(360deg)}}';
  (D.head || D.documentElement).appendChild(st);
  var seen = '', n = 0;
  function check() {
    var d = D.querySelector('#r312Shop .r349-disp'); if (!d) { seen = ''; return; }
    var id = d.getAttribute('data-r349d'); if (!id || id === seen) return; seen = id;
    var pane = d.querySelector('.r349-pane'); if (!pane || pane.querySelector('.r398-ld')) return;
    var l = D.createElement('div'); l.className = 'r398-ld'; l.setAttribute('role', 'status'); l.innerHTML = '<i></i><span>Preparing preview</span>'; pane.appendChild(l); n++;
    var rm = function () { l.classList.add('out'); setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 260); };
    var f = 0, tick = function () { if (++f < 3) return requestAnimationFrame(tick); setTimeout(rm, 220); }; requestAnimationFrame(tick);
  }
  function start() { var ov = D.getElementById('r312Shop'); if (!ov) return setTimeout(start, 700); new MutationObserver(function () { Promise.resolve().then(check); }).observe(ov, { childList: true, subtree: true }); check(); }
  start();
  W.hubR398 = { shown: function () { return n; } };
})();
