// ===== R214/R216: text copied (or cut, or dragged out) by selecting it on the page is plain text only =====
// The browser otherwise puts the app's styled HTML (JetBrains Mono / Sora, sizes, colours) on the clipboard, which shows as an odd font elsewhere.
// Copy buttons already used plain text. Typing boxes (input / textarea) are left alone. Runs in the hub and both frames.
(function () {
  'use strict';
  if (window.__r214pc) return; window.__r214pc = 1;
  function sel() { try { var s = window.getSelection && window.getSelection(); return s && !s.isCollapsed ? s : null; } catch (x) { return null; } }
  function typing() { var a = document.activeElement; return !!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')); }
  function plain(e, dt, cut) {
    try {
      if (!dt || e.__r216 || typing()) return; var s = sel(); if (!s) return; var t = s.toString(); if (!t) return;
      e.__r216 = 1; dt.setData('text/plain', t); e.preventDefault();
      if (cut) { try { var a = document.activeElement; if (a && a.isContentEditable) document.execCommand('delete'); } catch (x) {} }
    } catch (x) {}
  }
  function on(t, ev, fn) { try { t.addEventListener(ev, fn, true); } catch (x) {} }
  ['copy', 'cut'].forEach(function (ev) { var h = function (e) { plain(e, e.clipboardData, ev === 'cut'); }; on(window, ev, h); on(document, ev, h); });
  on(document, 'dragstart', function (e) {
    try { if (e.__r216 || typing() || !e.dataTransfer) return; var s = sel(); if (!s) return; var t = s.toString(); if (!t) return; e.__r216 = 1; e.dataTransfer.clearData(); e.dataTransfer.setData('text/plain', t); } catch (x) {}
  });
})();
