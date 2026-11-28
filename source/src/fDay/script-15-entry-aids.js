/* Round 26 — Day End entry aids: duplicate warning while typing, call outcome chips (runs inside this frame) */
(function () {
  'use strict';
  if (window.__hubAids) return; window.__hubAids = 1;
  var doc = document, OUT = ['Answered', 'No answer', 'Voicemail', 'Busy', 'Wrong number', 'Call back'], picked = '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function deals() { try { return window.parent.hubDeals.deals().list || []; } catch (e) { return []; } }
  // ---- duplicate warning ----
  doc.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-f=number],[data-f=sender]')) return;
    var sec = el.closest('.section'); if (!sec) return;
    var old = sec.querySelector('.dup-hint'); if (old) old.remove();
    var v = String(el.value || '').trim().toLowerCase(); if (v.length < 3) return;   // Round 47: matched by deal name (Support calls / WhatsApp) or HubSpot link – no phone numbers
    var isTasks = sec.getAttribute('data-section') === 'tasks';
    var hit = deals().filter(function (d) { return isTasks ? (d.links || []).some(function (n) { return String(n).toLowerCase() === v; }) : String(d.name || '').trim().toLowerCase() === v; }).slice(0, 3);
    if (!hit.length) return;
    var h = doc.createElement('div'); h.className = 'dup-hint';
    h.innerHTML = '<b>Already in Deals:</b> ' + hit.map(function (d) { return '<a href="#" data-nm="' + esc(d.name || '') + '">' + esc(d.name || 'Deal') + (d.stage ? ' · ' + esc(d.stage) : '') + '</a>'; }).join(' · ') + ' <small>(tap a name to use it)</small>';
    var row = el.closest('.input-row') || el.parentNode; row.parentNode.insertBefore(h, row.nextSibling);
    h.addEventListener('click', function (ev) { var a = ev.target.closest('a[data-nm]'); if (!a) return; ev.preventDefault(); var dealIn = sec.querySelector('[data-f=deal]'); if (dealIn && !dealIn.value) { dealIn.value = a.getAttribute('data-nm'); dealIn.focus(); } h.remove(); });
  });
  // ---- call outcome chips ----
  function inject() {
    var sec = doc.querySelectorAll('.section[data-section=calls]');
    sec.forEach(function (s) {
      if (s.querySelector('.oc-row')) return; var row = s.querySelector('.input-row'); if (!row) return;
      var d = doc.createElement('div'); d.className = 'oc-row'; d.setAttribute('aria-label', 'Call outcome');
      d.innerHTML = OUT.map(function (o) { return '<button type="button" class="oc-chip' + (picked === o ? ' on' : '') + '" data-oc="' + o + '">' + o + '</button>'; }).join('');
      row.parentNode.insertBefore(d, row);
    });
  }
  var blocks = doc.getElementById('blocks');
  if (blocks) { new MutationObserver(function () { inject(); }).observe(blocks, { childList: true, subtree: true }); inject(); }
  doc.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.oc-chip');
    if (c) { var o = c.getAttribute('data-oc'); picked = picked === o ? '' : o; doc.querySelectorAll('.oc-chip').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-oc') === picked); }); return; }
    var add = e.target.closest && e.target.closest('[data-add]'); if (!add || !picked) return;
    var sec = add.closest('.section'); if (!sec || sec.getAttribute('data-section') !== 'calls') return;
    var r = sec.querySelector('[data-f=reason]'), n = sec.querySelector('[data-f=number]'); if (!r || !n || !n.value.trim()) return;
    if (r.value.indexOf('[') !== 0) r.value = '[' + picked + '] ' + r.value.trim();
    picked = ''; setTimeout(function () { doc.querySelectorAll('.oc-chip.on').forEach(function (x) { x.classList.remove('on'); }); }, 0);
  }, true);
})();
