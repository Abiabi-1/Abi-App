// ===== R214: text copied by selecting it on the page pastes as plain text in the pasting app's own default font =====
// The browser otherwise puts the app's styled HTML (font, size, colours) on the clipboard. Only plain text is placed now.
// Copy buttons already used plain text. Boxes where you type (input / textarea) are left alone. Added to the hub and both frames.
(function () {
  'use strict';
  if (window.__r214pc) return; window.__r214pc = 1;
  document.addEventListener('copy', function (e) {
    try {
      if (e.defaultPrevented || !e.clipboardData) return;
      var a = document.activeElement;
      if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
      var s = window.getSelection && window.getSelection(); if (!s || s.isCollapsed) return;
      var t = s.toString(); if (!t) return;
      e.clipboardData.setData('text/plain', t);
      e.preventDefault();
    } catch (x) {}
  }, false);
})();
