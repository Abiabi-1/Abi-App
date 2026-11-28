// ===== Mobile layout: labelled Smart text / Cloud / Backup / Restore row under the tabs, and touch fixes inside the two classic tabs =====
(function () {
  'use strict';
  var mq = window.matchMedia ? window.matchMedia('(max-width:640px)') : null;
  var IF_CSS = '@media (hover:none){.hour-block:hover,.deal-card:hover,.card:hover{transform:none!important;box-shadow:none!important}' +
    '.ph-notebar .ph-tools,.ph-tools .ph-addnote,.entry-del,.entry-edit,.entry-mk,.row-actions,.deal-actions{opacity:1!important}' +
    'button,select,[role=button]{min-height:38px}input,select,textarea{font-size:16px!important}' +
    'body{-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain}.entry-del,.entry-edit,.ph-x{min-width:34px;min-height:34px}}' +
    '@media (max-width:640px){.hour-head{padding-top:14px;padding-bottom:14px}.btn,.btn-add{min-height:42px}.qa-tab{display:none!important}}.sn-btn{left:12px!important;right:auto!important}';
  function inject() {
    ['fDay', 'fDeals'].forEach(function (id) {
      try {
        var f = document.getElementById(id), d = f && f.contentDocument; if (!d || !d.head || d.getElementById('mobPolish')) return;
        var s = d.createElement('style'); s.id = 'mobPolish'; s.textContent = IF_CSS; d.head.appendChild(s);
      } catch (e) {}
    });
  }
  function layout() {
    var bar = document.getElementById('bar'); if (!bar) return;
    var tools = document.getElementById('barTools');
    if (!tools) { tools = document.createElement('div'); tools.id = 'barTools'; bar.parentNode.insertBefore(tools, bar.nextSibling); }
    var items = Array.prototype.slice.call(document.querySelectorAll('#bar .st-open,#barTools .st-open'));
    var order = function (e) { return e.classList.contains('cl-pill') ? 0 : e.id === 'bkBackup' ? 2 : e.id === 'bkRestore' ? 3 : 1; };
    items.sort(function (a, b) { return order(a) - order(b); });
    var narrow = mq && mq.matches;
    items.forEach(function (e) {
      if (narrow) { if (e.parentNode !== tools) tools.appendChild(e); }
      else if (e.parentNode === tools) bar.appendChild(e);
    });
    if (narrow) items.forEach(function (e) { tools.appendChild(e); });
    tools.style.display = narrow ? '' : 'none';
  }
  function go() { inject(); }
  window.addEventListener('load', function () { setTimeout(go, 400); setTimeout(go, 1500); });
  window.addEventListener('resize', go);
  if (mq && mq.addEventListener) mq.addEventListener('change', go);
  setInterval(inject, 3000);
})();
