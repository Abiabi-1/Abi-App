// ===== Round 35: the moon stays bright on every screen – also behind dialogs and pop-ups =====
// Dialogs dim the page, which used to dim the moon too. Each dialog now gets an "echo" of the moon drawn above its dim layer and below the dialog itself.
(function () {
  'use strict';
  if (window.__hubMoonEcho) return; window.__hubMoonEcho = true;
  var OV = /(?:^|\s)(?:ef-ov|tp-ov|kt-ov|tc-ov|bk-ov|ld-ov|pg-ov|sn-ov|hr-fm|fu-rems)(?:\s|$)/;
  function moon() { var m = document.getElementById('hbMoon'); return m && m.classList.contains('show') && getComputedStyle(m).display !== 'none' ? m : null; }
  function sync(ov) {
    var m = moon(), e = ov.querySelector(':scope > .mn-echo'); if (!m) { if (e) e.remove(); document.documentElement.classList.remove('hb-echo'); return; }
    var r = m.getBoundingClientRect(); if (!e) { e = document.createElement('div'); e.className = 'mn-echo'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<canvas></canvas><div class="mn-c"></div>'; ov.insertBefore(e, ov.firstChild); }
    e.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    var src = m.querySelector('canvas'), dst = e.querySelector('canvas'); if (src && dst) { if (dst.width !== src.width) { dst.width = src.width; dst.height = src.height; } try { var cx = dst.getContext('2d'); cx.clearRect(0, 0, dst.width, dst.height); cx.drawImage(src, 0, 0); } catch (x) {} }
    var sc = m.querySelector('.mn-c'), dc = e.querySelector('.mn-c'); if (sc && dc && dc.innerHTML !== sc.innerHTML) dc.innerHTML = sc.innerHTML.replace(/<button[\s\S]*?<\/button>/g, '');
    document.documentElement.classList.add('hb-echo');
  }
  function scan() { var any = false; document.querySelectorAll('body > div').forEach(function (n) { if (OV.test(n.className || '')) { any = true; sync(n); } }); if (!any) document.documentElement.classList.remove('hb-echo'); }
  var T = 0; new MutationObserver(function (ms) { var hit = ms.some(function (m) { return Array.prototype.some.call(m.addedNodes, function (n) { return n.nodeType === 1 && OV.test(n.className || ''); }) || Array.prototype.some.call(m.removedNodes, function (n) { return n.nodeType === 1 && OV.test(n.className || ''); }); }); if (!hit) return; clearTimeout(T); T = setTimeout(scan, 30); }).observe(document.body, { childList: true });
  setInterval(function () { if (document.documentElement.classList.contains('hb-echo')) scan(); }, 1500);
  var st = document.createElement('style');
  st.textContent = '.mn-echo{position:fixed;z-index:-1;pointer-events:none;margin:0}.mn-echo canvas{position:absolute;inset:0;width:100%;height:100%}.mn-echo .mn-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.7)}.mn-echo .mn-t{font-size:.9rem}.mn-echo .mn-l,.mn-echo .mn-s{font-size:.6rem;opacity:.8;font-style:normal}html.hb-echo #hbMoon{visibility:hidden}';
  document.head.appendChild(st);
  window.hubMoonEcho = { scan: scan };
})();
