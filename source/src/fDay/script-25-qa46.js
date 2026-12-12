// Round 46 (Day End): Recent = one scrolling line + live matches while typing, ✎ buttons for the shared Quick Add settings, rows refresh when the settings change.
(function () {
  'use strict';
  if (window.__hubQa46) return; window.__hubQa46 = true;
  var PAR = window; try { if (window.parent && window.parent !== window && window.parent.document) PAR = window.parent; } catch (e) { PAR = window; }
  function cfg() { try { return PAR.hubQaCfg ? PAR.hubQaCfg.get() : { sugg: 'chips' }; } catch (e) { return { sugg: 'chips' }; } }
  function deals() { try { return PAR.hubDeals.deals().list || []; } catch (e) { return []; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[<>&"]/g, ''); }
  function dg(x) { return String(x || '').replace(/\D/g, ''); }
  function formOf(el) { return el.closest('[data-section="tasks"]') || el.closest('#qaForm'); }
  var __px = null, __pxAt = 0;
  function poolExtra(own) {
    try {
      var now = Date.now(); if (!__px || now - __pxAt > 3000) { __px = PAR.hubPool ? PAR.hubPool.entries() : []; __pxAt = now; }
      if (!__px.length) return [];
      var nk = function (n) { return String(n).toLowerCase().replace(/[^a-z0-9]/g, ''); }, have = {}; own.forEach(function (x) { if (x.name) have[nk(x.name)] = 1; });
      return __px.filter(function (e) { return !have[nk(e.name)]; });
    } catch (e) { return []; }
  }
  function recents(form) {
    var n = (form.querySelector('[data-f="number"]') || {}).value || '', d = (form.querySelector('[data-f="deal"]') || {}).value || '', q = String(d).trim().toLowerCase(), qd = dg(n), mode = cfg().sugg, L = deals().filter(function (x) { return x.name || (x.numbers || [])[0]; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }), match = false;
    if (mode !== 'off' && q.length >= 2) { L = L.concat(poolExtra(L)); }   // R219: names shared through the pool are matched too (they were only reachable with the old drop-down, so accounts on the default Compact mode never saw them)
    if (mode !== 'off' && (q.length >= 2 || qd.length >= 3)) {
      var f = L.filter(function (x) { return (q.length >= 2 && String(x.name || '').toLowerCase().indexOf(q) >= 0) || (qd.length >= 3 && (x.numbers || []).some(function (m) { return dg(m).indexOf(qd) >= 0; })); });
      if (q.length >= 2 && qd.length >= 3) f = f.filter(function (x) { return String(x.name || '').toLowerCase().indexOf(q) >= 0 || (x.numbers || []).some(function (m) { return dg(m).indexOf(qd) >= 0; }); });
      L = f; match = true;
    }
    return { list: L.slice(0, 12), match: match };
  }
  function fixRow(form) {
    var row = form.querySelector('.rc-row'); if (!row) return; row.setAttribute('data-hscroll', '1');
    var r = recents(form), sig = (r.match ? 'm' : 'r') + r.list.map(function (x) { return x.key; }).join('|');
    if (row.getAttribute('data-sig') === sig) return; row.setAttribute('data-sig', sig);
    row.innerHTML = '<span class="qn-lb">' + (r.match ? 'Matches' : 'Recent') + '</span>' + (r.list.length ? r.list.map(function (x) { return '<button type="button" class="qn-chip rc-c" data-rk="' + String(x.key).replace(/"/g, '&quot;') + '" title="' + esc(x.name || '') + ' ' + esc((x.numbers || [])[0] || '') + '">' + esc(x.name || (x.numbers || [])[0]).slice(0, 22) + '</button>'; }).join('') : '<span class="qn-lb" style="opacity:.45">no saved match</span>');
  }
  function fixAll() { document.querySelectorAll('[data-section="tasks"], #qaForm').forEach(fixRow); }
  var T = 0; function soon() { clearTimeout(T); T = setTimeout(fixAll, 140); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); setTimeout(fixAll, 1200);
  document.addEventListener('input', function (e) { var el = e.target; if (el && el.matches && el.matches('[data-f="number"],[data-f="deal"]')) { var f = formOf(el); if (f) { clearTimeout(el.__q46); el.__q46 = setTimeout(function () { fixRow(f); }, 120); } } }, true);
  // one line you can drag (mouse), wheel along, or scroll with touch; the hover arrows come from the shared bar-scroll helper
  var drag = null;
  document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; var r = e.target.closest && e.target.closest('.rc-row'); if (!r || r.scrollWidth <= r.clientWidth) return; drag = { r: r, x: e.clientX, l: r.scrollLeft, moved: false }; }, true);
  document.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; if (drag.moved) { drag.r.scrollLeft = drag.l - dx; e.preventDefault(); } }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { if (drag && drag.moved) { var d = drag; setTimeout(function () { d.r.__nc = 0; }, 0); d.r.__nc = 1; } drag = null; }, true); });
  document.addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('.rc-row'); if (r && r.__nc) { e.preventDefault(); e.stopImmediatePropagation(); r.__nc = 0; } }, true);
  document.addEventListener('wheel', function (e) { var r = e.target.closest && e.target.closest('.rc-row'); if (!r || r.scrollWidth <= r.clientWidth + 2 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; var max = r.scrollWidth - r.clientWidth; if ((e.deltaY > 0 && r.scrollLeft >= max - 1) || (e.deltaY < 0 && r.scrollLeft <= 0)) return; r.scrollLeft += e.deltaY; e.preventDefault(); }, { passive: false, capture: true });
  // ✎ on the Call outcome / Contact rows opens the shared settings
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-qed]'); if (!b) return; e.preventDefault(); e.stopPropagation(); try { PAR.hubQaCfg.open(b.getAttribute('data-qed')); } catch (x) {} }, true);
  // settings changed (here or on another screen): redraw the outcome and contact rows with the new labels, keeping what was picked
  window.addEventListener('storage', function (e) {
    if (e.key !== 'hub_qa_cfg_v1' && e.key !== null) return;
    document.querySelectorAll('[data-section="tasks"], #qaForm').forEach(function (form) {
      var rcp = form.querySelector('[data-f="rcp"]'), keep = rcp ? rcp.value : '';
      form.querySelectorAll('.hc-oc, .cx-co').forEach(function (r) { r.remove(); });
      form.__keepRcp = keep;
    });
    try { var nudge = document.createElement('i'); nudge.hidden = true; document.body.appendChild(nudge); setTimeout(function () { nudge.remove(); }, 60); } catch (x) {}
    setTimeout(function () { document.querySelectorAll('[data-section="tasks"], #qaForm').forEach(function (form) { var rcp = form.querySelector('[data-f="rcp"]'); if (rcp && form.__keepRcp) { rcp.value = form.__keepRcp; var set = String(form.__keepRcp).split(','); form.querySelectorAll('.cx-c').forEach(function (b) { b.classList.toggle('on', set.indexOf(b.getAttribute('data-rc')) >= 0); }); } form.__keepRcp = ''; }); fixAll(); }, 700);
  });
  var st = document.createElement('style');
  st.textContent = '.rc-row{flex-wrap:nowrap!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;cursor:grab;touch-action:pan-x pan-y}.rc-row::-webkit-scrollbar{display:none}.rc-row>*{flex:0 0 auto!important}.rc-row .qn-chip{max-width:170px}.qn-ed2{padding:3px 8px!important}';
  document.head.appendChild(st);
})();
