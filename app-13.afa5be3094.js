// ===== Round 97: shortcut panel with keys you can change, section fade + focus clean-up, glass tooltips =====
(function () {
  'use strict';
  if (window.__r97) return; window.__r97 = true;
  var D = document, $ = function (i) { return D.getElementById(i); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function copy(t) { try { window.hubLib.copy(t); } catch (e) {} }
  var KEYS = 'hub_r97_keys';

  // ------------------------------------------------------------------ actions
  function show(v) { return function () { try { window.hubShow(v); } catch (e) {} }; }
  function later(f) { return function () { setTimeout(f, 220); }; }
  var ACT = [
    { id: 'search', l: 'Search', def: '/', run: function () { var s = $('hbSearch'); if (s) s.click(); else try { window.hubSearch.open(); } catch (e) {} } },
    { id: 'quick', l: 'Quick add for this section', def: 'n', run: function () { var q = $('hbQuick'); if (q) q.click(); } },
    { id: 'today', l: 'Today panel', def: 't', run: function () { try { var p = $('wfToday'); if (p && p.classList.contains('open')) window.hubWorkflow.closeToday(); else window.hubWorkflow.today(); } catch (e) {} } },
    { id: 'help', l: 'This shortcut list', def: '?', run: function () { openPanel(); } },
    { id: 'newtask', l: 'New task', def: '', run: function () { try { window.hubFollowUp({}); } catch (e) {} } },
    { id: 'focus', l: 'Focus mode', def: '', run: function () { show('tasks')(); later(function () { try { window.hubR88.focus(); } catch (e) {} })(); } },
    { id: 'cal', l: 'Task calendar', def: '', run: function () { show('tasks')(); later(function () { try { window.hubR88.calendar(true); } catch (e) {} })(); } },
    { id: 'report', l: 'Copy weekly report', def: '', run: function () { try { copy(window.hubR88b.reportText()); toast('Weekly report copied'); } catch (e) {} } },
    { id: 'settings', l: 'Settings', def: '', run: function () { try { window.hubSettings.open('home'); } catch (e) {} } },
    { id: 'backup', l: 'Back up now', def: '', run: function () { try { window.hubCloudBackup.run(true).then(function () { toast('Backup made'); }, function () { toast('Backup failed'); }); } catch (e) {} } },
    { id: 'ach', l: 'Achievements', def: '', run: function () { try { window.hubAch.open(); } catch (e) {} } },
    { id: 'g-day', l: 'Go to Day End Report', def: '', run: show('day') }, { id: 'g-dash', l: 'Go to Dashboard', def: '', run: show('dashboard') }, { id: 'g-an', l: 'Go to Analytics', def: '', run: show('analytics') },
    { id: 'g-tasks', l: 'Go to Tasks', def: '', run: show('tasks') }, { id: 'g-deals', l: 'Go to Deals', def: '', run: show('dealboard') }, { id: 'g-won', l: 'Go to Won Deals', def: '', run: show('deals') },
    { id: 'g-lost', l: 'Go to Lost Deals', def: '', run: show('lost') }, { id: 'g-tickets', l: 'Go to Tickets', def: '', run: show('tickets') }
  ];
  var FIXED = [['G then D / H / A / T', 'Day End, Dashboard, Analytics, Tasks'], ['1 – 6', 'Sections (PC)'], ['Ctrl + K', 'Search'], ['Esc', 'Close the top pop-up'], ['↑ ↓ ← →', 'Move between cards (lists, boards)'], ['Enter', 'Open the marked card'], ['x', 'Mark the marked task done'], ['e', 'Edit the marked task']];
  var RESERVED = { '1': 'Section 1', '2': 'Section 2', '3': 'Section 3', '4': 'Section 4', '5': 'Section 5', '6': 'Section 6', 'g': 'the G shortcuts', 'x': 'mark done', 'e': 'edit', 'enter': 'Enter', 'escape': 'Esc', 'tab': 'Tab', ' ': 'Space', 'arrowup': 'arrows', 'arrowdown': 'arrows', 'arrowleft': 'arrows', 'arrowright': 'arrows' };
  function binds() { var o = jg(KEYS, {}); return o && typeof o === 'object' ? o : {}; }
  function keyOf(a) { var b = binds(); return Object.prototype.hasOwnProperty.call(b, a.id) ? b[a.id] : a.def; }
  function norm(e) { var k = e.key; if (!k || /^(Shift|Alt|Control|Meta|CapsLock|Dead)$/.test(k)) return null; if (k.length === 1) k = k.toLowerCase(); return (e.altKey ? 'alt+' : '') + k.toLowerCase(); }
  function label(k) { if (!k) return '—'; var a = /^alt\+/.test(k); k = k.replace(/^alt\+/, ''); var m = { ' ': 'Space', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→' }; return (a ? 'Alt + ' : '') + (m[k] || (k.length === 1 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1))); }
  function conflict(id, k) {
    var bare = k.replace(/^alt\+/, ''); if (!/^alt\+/.test(k) && RESERVED[bare]) return RESERVED[bare];
    for (var i = 0; i < ACT.length; i++) { var a = ACT[i]; if (a.id !== id && keyOf(a) === k) return a.l; }
    return '';
  }

  // ------------------------------------------------------------------ panel
  var ov = null, learn = '', msg = '';
  function closePanel() { if (ov) { ov.remove(); ov = null; learn = ''; msg = ''; } }
  function paint() {
    if (!ov) return; var body = ov.querySelector('.r97-kp');
    function row(a) { var k = keyOf(a), on = learn === a.id; return '<div class="r97-row"><span>' + esc(a.l) + '</span><button type="button" class="r97-cap' + (on ? ' on' : k ? '' : ' none') + '" data-r97="' + a.id + '">' + (on ? 'Press a key…' : esc(label(k))) + '</button></div>'; }
    body.innerHTML = '<h3>Keyboard shortcuts</h3><p>Click a key, then press the new one. Backspace clears it, Esc cancels. Works outside text boxes.</p><h4>Yours to change</h4>' + ACT.map(row).join('') + '<h4>Fixed</h4>' + FIXED.map(function (f) { return '<div class="r97-row"><span>' + esc(f[1]) + '</span><span class="r97-cap fixed">' + esc(f[0]) + '</span></div>'; }).join('') + '<div class="r97-msg" id="r97Msg">' + esc(msg) + '</div><div class="r97-ft"><button type="button" class="r97-b" data-r97x="reset">Reset all</button><button type="button" class="r97-b" data-r97x="close">Close</button></div>';
  }
  function openPanel() {
    closePanel(); ov = D.createElement('div'); ov.className = 'r97-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Keyboard shortcuts'); ov.innerHTML = '<div class="r97-kp"></div>'; D.body.appendChild(ov); paint();
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { closePanel(); return; }
      var x = e.target.closest && e.target.closest('[data-r97x]'); if (x) { if (x.getAttribute('data-r97x') === 'close') closePanel(); else { try { localStorage.removeItem(KEYS); } catch (z) {} learn = ''; msg = 'Back to the defaults'; paint(); } return; }
      var c = e.target.closest && e.target.closest('[data-r97]'); if (c) { learn = learn === c.getAttribute('data-r97') ? '' : c.getAttribute('data-r97'); msg = ''; paint(); }
    });
  }

  // ------------------------------------------------------------------ keys (hub + both pages)
  function typing(t) { return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function onKey(e) {
    if (e.ctrlKey || e.metaKey) return;
    if (ov && e.key === 'Escape' && !learn) { e.preventDefault(); e.stopImmediatePropagation(); closePanel(); return; }
    if (learn) {   // choosing a new key for an action
      var k = norm(e); if (!k) return; e.preventDefault(); e.stopImmediatePropagation();
      if (e.key === 'Escape') { learn = ''; msg = ''; paint(); return; }
      var b = binds();
      if (e.key === 'Backspace' || e.key === 'Delete') { b[learn] = ''; }
      else { var c = conflict(learn, k); if (c) { msg = label(k) + ' is already used by ' + c + '.'; paint(); return; } b[learn] = k; }
      try { localStorage.setItem(KEYS, JSON.stringify(b)); } catch (z) {} learn = ''; msg = 'Saved'; paint(); return;
    }
    if (typing(e.target) || ov) return;
    var key = norm(e); if (!key) return;
    var hit = null, swallow = false;
    ACT.forEach(function (a) { var k = keyOf(a); if (k && k === key) hit = a; else if (a.def && a.def === key && k !== a.def) swallow = true; });   // a default key that was moved away from does nothing any more
    if (hit && hit.def === key && /^(search|quick|today)$/.test(hit.id)) return;   // untouched defaults keep working exactly as before
    if (hit) { e.preventDefault(); e.stopImmediatePropagation(); hit.run(); return; }
    if (swallow) { e.preventDefault(); e.stopImmediatePropagation(); }
  }

  // ------------------------------------------------------------------ glass tooltips (PC)
  function hookDoc(doc) {
    if (!doc || doc.__r97 || !doc.body) return; doc.__r97 = 1; var win = doc.defaultView;
    doc.addEventListener('keydown', onKey, true);
    var tip = null, cur = null, tm = 0;
    function hide() { clearTimeout(tm); if (tip) { tip.remove(); tip = null; } if (cur && cur.el && cur.txt != null) { try { cur.el.setAttribute('title', cur.txt); } catch (e) {} } cur = null; }
    doc.addEventListener('pointerover', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var el = e.target.closest && e.target.closest('[title]'); if (!el) { if (cur && !cur.el.contains(e.target)) hide(); return; }
      if (cur && cur.el === el) return; if (el.closest('#analyticsView,#dashView,#hrOv,.an-wrap') || el.closest('svg') || el.tagName === 'IFRAME') return;
      var txt = el.getAttribute('title'); if (!txt || !txt.trim()) return; hide();
      if (!el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', txt);
      el.removeAttribute('title'); cur = { el: el, txt: txt };
      var x = e.clientX, y = e.clientY;
      tm = setTimeout(function () { if (!cur || cur.el !== el) return; tip = doc.createElement('div'); tip.className = 'r97-tip'; tip.textContent = txt; doc.body.appendChild(tip); var w = tip.offsetWidth, h = tip.offsetHeight, r = el.getBoundingClientRect(), left = Math.max(8, Math.min(win.innerWidth - w - 8, r.left + r.width / 2 - w / 2)), top = r.bottom + 8; if (top + h > win.innerHeight - 8) top = Math.max(8, r.top - h - 8); tip.style.left = Math.round(left) + 'px'; tip.style.top = Math.round(top) + 'px'; }, 450);
    }, true);
    ['pointerdown', 'scroll', 'keydown'].forEach(function (n) { doc.addEventListener(n, hide, true); });
    doc.addEventListener('pointerout', function (e) { if (cur && !(e.relatedTarget && cur.el.contains(e.relatedTarget))) hide(); }, true);
  }
  function sweep() { hookDoc(D); ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.body) hookDoc(f.contentDocument); } catch (e) {} }); }
  ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(sweep, 80); setTimeout(sweep, 800); }); });
  sweep(); setTimeout(sweep, 1500); setInterval(sweep, 4000);

  // ------------------------------------------------------------------ section change: fade in, drop focus + the old pill
  function wrap() {
    var orig = window.hubShow; if (typeof orig !== 'function' || orig.__r97) return; var w = function () {
      var r = orig.apply(this, arguments);
      try {
        var a = D.activeElement; if (a && a !== D.body && a.closest && (a.closest('#bar') || a.classList.contains('tab') || a.closest('#dock49'))) a.blur();
        var v = Array.prototype.filter.call(D.querySelectorAll('#tasksView,#dealsView,#ticketsView,#lostView,#analyticsView,#dashView,#crmView'), function (x) { return x.getClientRects().length; })[0];
        var target = v || $('frames'); if (target) { target.classList.remove('r97-in'); void target.offsetWidth; target.classList.add('r97-in'); setTimeout(function () { target.classList.remove('r97-in'); }, 300); }
      } catch (e) {}
      return r;
    }; w.__r97 = 1; window.hubShow = w;
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.tab,#bar button,#dock49 button,.dk-i'); if (b) setTimeout(function () { try { b.blur(); } catch (x) {} }, 0); }, true);   // Round 98: a clicked nav button never keeps the focus ring
  setTimeout(wrap, 2000); setTimeout(wrap, 6000);
  window.hubR97 = { open: openPanel, close: closePanel, keys: function () { return ACT.map(function (a) { return { id: a.id, key: keyOf(a) }; }); }, wrap: wrap };
})();
