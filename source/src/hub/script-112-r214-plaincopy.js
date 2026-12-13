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

// ===== R250: the copy BUTTONS put the text on the clipboard as plain text AND as formatted text in the chat font (a clean sans-serif that exists on a PC) =====
// Rich editors (Word, Docs, mail) then paste it in that font; plain chat boxes still get plain text. Selecting text by hand stays plain (R214). Runs in the hub and both frames.
(function () {
  'use strict';
  if (window.__r250cf) return; window.__r250cf = 1;
  var FF = "'Segoe UI',system-ui,-apple-system,Arial,sans-serif";
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function html(t) { return '<div style="font-family:' + FF + ';font-weight:400">' + esc(t).replace(/ {2,}/g, function (m) { return new Array(m.length + 1).join('&nbsp;'); }).replace(/\r?\n/g, '<br>') + '</div>'; }
  try {
    var cb = navigator.clipboard;
    if (cb && cb.writeText && cb.write && window.ClipboardItem && !cb.__r250) {
      var orig = cb.writeText.bind(cb);
      cb.writeText = function (t) {
        t = String(t == null ? '' : t);
        try { return cb.write([new window.ClipboardItem({ 'text/plain': new Blob([t], { type: 'text/plain' }), 'text/html': new Blob([html(t)], { type: 'text/html' }) })]).catch(function () { return orig(t); }); } catch (e) { return orig(t); }
      };
      cb.__r250 = 1;
    }
  } catch (x) {}
  // the older copy buttons select a hidden read-only box and use the browser's copy command: give that the same two formats
  document.addEventListener('copy', function (e) {
    try {
      var a = document.activeElement; if (!a || a.tagName !== 'TEXTAREA' || !e.clipboardData) return;
      if (!(a.hasAttribute('readonly') || a.style.position === 'fixed')) return;
      var t = a.value.substring(a.selectionStart, a.selectionEnd) || a.value; if (!t) return;
      e.clipboardData.setData('text/plain', t); e.clipboardData.setData('text/html', html(t)); e.preventDefault();
    } catch (x) {}
  }, true);
})();
