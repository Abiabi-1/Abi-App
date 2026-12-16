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
      if (!dt || e.__r216 || typing() || Date.now() - (window.__r267btn || 0) < 1000) return; var s = sel(); if (!s) return; var t = s.toString(); if (!t) return;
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
  var FF = "'Sora','Segoe UI',system-ui,-apple-system,Arial,sans-serif";
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function html(t) { return '<span style="font-family:' + FF + ';font-weight:400">' + esc(t).replace(/ {2,}/g, function (m) { return new Array(m.length + 1).join('&nbsp;'); }).replace(/\r?\n/g, '<br>') + '</span>'; }   // R267: font name only, never a font size (the place you paste keeps its own size)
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
  // R267: copy buttons next to boxes (Quick Add) select the text of a visible INPUT / TEXTAREA or of the page and run the browser's copy command: any copy that follows a button press in the last second gets the same two formats. Typing Ctrl+C by hand stays plain.
  var lastBtn = 0;
  function mark(e) { try { var t = e.target && e.target.closest && e.target.closest('button,[role=button],.btn,.cp-chip,[data-cp],[data-copy],a'); if (t) { lastBtn = Date.now(); window.__r267btn = lastBtn; } } catch (x) {} }
  ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (ev) { try { window.addEventListener(ev, function (e) { if (ev === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; mark(e); }, true); } catch (x) {} });
  document.addEventListener('copy', function (e) {
    try {
      if (!e.clipboardData || e.defaultPrevented) return; var a = document.activeElement, t = '';
      if (a && a.tagName === 'TEXTAREA' && (a.hasAttribute('readonly') || a.style.position === 'fixed')) t = a.value.substring(a.selectionStart, a.selectionEnd) || a.value;
      else if (Date.now() - lastBtn < 1000) { if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) { try { t = a.value.substring(a.selectionStart, a.selectionEnd) || a.value; } catch (x) {} } if (!t) { var sl = window.getSelection && window.getSelection(); t = sl && !sl.isCollapsed ? sl.toString() : ''; } }
      if (!t) return;
      e.clipboardData.setData('text/plain', t); e.clipboardData.setData('text/html', html(t)); e.preventDefault();
    } catch (x) {}
  }, true);
})();
