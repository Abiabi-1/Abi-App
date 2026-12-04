// ===== Round 88 (part 1): keyboard on cards, task calendar, focus mode with the deal's details, reason when a deal is lost =====
// See FEATURES_V88_MORE_TOOLS.md. Reads and writes the app's own keys through its own functions (hubTasksAdd, hubLost, hubDeals, hubRecord).
(function () {
  'use strict';
  if (window.__r88) return; window.__r88 = true;
  var D = document;
  function $(i) { return D.getElementById(i); }
  function qa(r, s) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jg(k, d) { try { var v = JSON.parse(lg(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDays(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function aq(v) { return String(v).replace(/["\\]/g, '\\$&'); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function buzz(ms) { try { if (window.hubExtras) window.hubExtras.buzz(ms); } catch (e) {} }
  function poke(k) { try { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: lg(k), storageArea: window.localStorage })); } catch (e) {} }
  var REDUCED = false; try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var COARSE = false; try { COARSE = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  function tasks() { return (jg('followTasks_v1', {}) || {}).tasks || []; }
  function taskById(id) { return tasks().filter(function (t) { return t.id === id; })[0]; }
  function fmtDay(k) { var d = new Date(k + 'T12:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function overlayOpen() { return !!D.querySelector('#r86Panel, .r86-menu, .r86-ov, .tk-modal, .tc-ov, .tp-ov, #r88Focus, #gsQ, #r83Undo:hover'); }
  var ICO = {
    cal: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    focus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/></svg>'
  };

  // =============================================================== 39. keyboard on cards (PC)
  var kbKey = '', kbKind = '';
  function view() { return window.current || ''; }
  function listFor(v) {
    if (v === 'tasks') return qa(D, '#tasksView .tk-card').filter(function (c) { return c.offsetParent !== null; });
    if (v === 'lost') return qa(D, '#lostView .ld-card').filter(function (c) { return c.offsetParent !== null; });
    if (v === 'dealboard') return qa(D, '#dealsView .cm-pc[data-key]').filter(function (c) { return c.offsetParent !== null; });
    return [];
  }
  function idOf(c) { return c.getAttribute('data-id') || c.getAttribute('data-key') || ''; }
  function kbPaint() { qa(D, '.r88-kb').forEach(function (c) { if (idOf(c) !== kbKey) c.classList.remove('r88-kb'); }); if (!kbKey) return; var c = listFor(view()).filter(function (x) { return idOf(x) === kbKey; })[0]; if (c && !c.classList.contains('r88-kb')) c.classList.add('r88-kb'); }
  function kbSelect(c) { if (!c) return; kbKey = idOf(c); kbKind = view(); kbPaint(); c.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' }); }
  function kbMove(dir) {
    var v = view(), L = listFor(v); if (!L.length) return false; var cur = L.filter(function (c) { return idOf(c) === kbKey; })[0];
    if (!cur) { kbSelect(L[0]); return true; }
    if (v === 'dealboard') {
      var col = cur.closest('.cm-col'), cards = qa(col, '.cm-pc[data-key]'), i = cards.indexOf(cur);
      if (dir === 'down') kbSelect(cards[Math.min(cards.length - 1, i + 1)]); else if (dir === 'up') kbSelect(cards[Math.max(0, i - 1)]);
      else { var cols = qa(D, '#dealsView .cm-col').filter(function (c) { return c.querySelector('.cm-pc[data-key]'); }), ci = cols.indexOf(col), nc = cols[ci + (dir === 'right' ? 1 : -1)]; if (nc) { var nk = qa(nc, '.cm-pc[data-key]'); kbSelect(nk[Math.min(nk.length - 1, i)]); } }
      return true;
    }
    var j = L.indexOf(cur) + (dir === 'down' || dir === 'right' ? 1 : -1); kbSelect(L[Math.max(0, Math.min(L.length - 1, j))]); return true;
  }
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || COARSE || overlayOpen()) return;
    var v = view(); if (v !== 'tasks' && v !== 'lost' && v !== 'dealboard') return;
    var k = e.key, dir = { ArrowDown: 'down', ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right' }[k];
    if (dir) { if (v !== 'dealboard' && (dir === 'left' || dir === 'right')) return; if (kbMove(dir)) { e.preventDefault(); e.stopPropagation(); } return; }
    var cur = listFor(v).filter(function (c) { return idOf(c) === kbKey; })[0]; if (!cur) return;
    if (k === 'Enter') { e.preventDefault(); e.stopPropagation(); try { window.hubR86.openPanel(cur); } catch (x) {} }
    else if ((k === 'x' || k === 'X') && v === 'tasks') { e.preventDefault(); var ch = cur.querySelector('.tk-chk'); if (ch) ch.click(); }
    else if ((k === 'e' || k === 'E') && v === 'tasks') { e.preventDefault(); var ed = cur.querySelector('.tk-act [data-a="edit"]'); if (ed) ed.click(); }
    else if (k === 'Escape') { kbKey = ''; kbPaint(); }
  }, true);

  // =============================================================== 66. task calendar
  var CAL = { on: false, ym: today().slice(0, 7), sel: today() };
  function monthGrid(ym) {
    var first = new Date(ym + '-01T12:00:00'), start = new Date(first); start.setDate(1 - first.getDay()); var days = [];
    for (var i = 0; i < 42; i++) { var d = new Date(start); d.setDate(start.getDate() + i); days.push(ymd(d)); } return days;
  }
  function calHtml() {
    var T = tasks().filter(function (t) { return t && !t.done && t.due; }), by = {}; T.forEach(function (t) { (by[t.due] = by[t.due] || []).push(t); });
    var days = monthGrid(CAL.ym), td = today(), title = new Date(CAL.ym + '-01T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var h = '<div class="r88-ch"><button type="button" data-r88="calp" aria-label="Previous month">‹</button><b>' + esc(title) + '</b><button type="button" data-r88="caln" aria-label="Next month">›</button><button type="button" data-r88="calt">Today</button></div>';
    h += '<div class="r88-cg" role="grid">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (w) { return '<div class="r88-cw">' + w + '</div>'; }).join('');
    days.forEach(function (k) {
      var L = by[k] || [], out = k.slice(0, 7) !== CAL.ym;
      h += '<div class="r88-cd' + (out ? ' out' : '') + (k === td ? ' today' : '') + (k === CAL.sel ? ' sel' : '') + (window.hubOff && window.hubOff.isOff(k) ? ' r101-off' : '') + '" data-day="' + k + '" role="gridcell"><span class="n">' + (+k.slice(8)) + (L.length ? '<i>' + L.length + '</i>' : '') + '</span><div class="r88-ct">' + L.slice(0, 3).map(function (t) { return '<button type="button" class="r88-tc ' + (t.priority === 'high' ? 'hi' : '') + '" draggable="' + (COARSE ? 'false' : 'true') + '" data-r88="task" data-id="' + esc(t.id) + '">' + esc(t.title) + '</button>'; }).join('') + (L.length > 3 ? '<em>+' + (L.length - 3) + ' more</em>' : '') + '</div></div>';
    });
    h += '</div>';
    var sel = by[CAL.sel] || [];
    h += '<div class="r88-cl"><h5>' + esc(fmtDay(CAL.sel)) + ' · ' + sel.length + ' task' + (sel.length === 1 ? '' : 's') + '</h5>' + (sel.length ? sel.map(function (t) { return '<div class="r88-cr"><button type="button" class="r88-ck" data-r88="done" data-id="' + esc(t.id) + '" aria-label="Mark done">✓</button><button type="button" class="r88-cn" data-r88="task" data-id="' + esc(t.id) + '"><b>' + esc(t.title) + '</b><span>' + esc([t.time, t.priority === 'high' ? 'High priority' : ''].filter(Boolean).join(' · ')) + '</span></button></div>'; }).join('') : '<p class="r88-ce">Nothing due. Drag a task here on PC, or add one.</p>') + '</div>';
    var nod = T.length ? 0 : 1; if (nod) h += '<p class="r88-ce">No tasks with a due date yet.</p>';
    return h;
  }
  function calRender() {
    var box = $('r88Cal'); if (!box) return; var h = calHtml(); if (box.__h !== h) { box.__h = h; box.innerHTML = h; }
  }
  function calToggle(on) {
    var v = $('tasksView'); if (!v) return; CAL.on = on; v.classList.toggle('r88-cal-on', on);
    var b = v.querySelector('.r88-calbtn'); if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('r88-on', on); }
    if (on) { var box = $('r88Cal'); if (!box) { box = D.createElement('div'); box.id = 'r88Cal'; box.className = 'r88-cal'; var list = $('tkList'); list.parentNode.insertBefore(box, list); } box.__h = ''; calRender(); }
  }
  function taskPanel(id) {
    var card = D.querySelector('#tasksView .tk-card[data-id="' + aq(id) + '"]'); if (card) { try { window.hubR86.openPanel(card); return; } catch (e) {} }
    var t = taskById(id); if (!t) return;
    window.hubPanel.show({ title: t.title, sub: t.due ? fmtDay(t.due) : '', text: t.notes || '', actions: [{ label: 'Open Tasks', primary: true, run: function () { calToggle(false); } }] });
  }
  function setDue(id, day) {
    var t = taskById(id); if (!t || t.done || !day || t.due === day) return; var patch = { id: id, due: day, reminded: false };
    if (t.remindAt && t.due) { var dd = Math.round((Date.parse(day + 'T12:00:00') - Date.parse(t.due + 'T12:00:00')) / 864e5); patch.remindAt = t.remindAt + dd * 864e5; }
    window.hubTasksAdd(patch); toast('Moved to ' + fmtDay(day)); setTimeout(calRender, 250);
  }
  var dragId = '';
  D.addEventListener('dragstart', function (e) { var b = e.target.closest && e.target.closest('.r88-tc'); if (!b) return; dragId = b.getAttribute('data-id'); try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
  D.addEventListener('dragover', function (e) { if (!dragId) return; var c = e.target.closest && e.target.closest('.r88-cd'); if (c) { e.preventDefault(); qa(D, '.r88-cd.drop').forEach(function (x) { if (x !== c) x.classList.remove('drop'); }); c.classList.add('drop'); } });
  D.addEventListener('drop', function (e) { if (!dragId) return; var c = e.target.closest && e.target.closest('.r88-cd'); qa(D, '.r88-cd.drop').forEach(function (x) { x.classList.remove('drop'); }); if (c) { e.preventDefault(); setDue(dragId, c.getAttribute('data-day')); } dragId = ''; });
  D.addEventListener('dragend', function () { dragId = ''; qa(D, '.r88-cd.drop').forEach(function (x) { x.classList.remove('drop'); }); });

  // =============================================================== 61. focus mode – one task at a time, with the deal's details like a HubSpot record
  var FM = null;
  function dealOfTask(t) { try { return window.hubCalls.dealForTask(t); } catch (e) { return null; } }
  function dealHtml(t) {
    var d = dealOfTask(t); if (!d || !d.key) return '<section class="r88-fd r88-fnone"><h4>No deal linked</h4><p>This task is not linked to a deal. Its own notes and source entry are shown on the left.</p></section>';
    var M = null, R = null; try { M = window.hubRecord.model('d', d.key); } catch (e) {} try { R = window.hubDeals.rec(d.key); } catch (e) {}
    if (!M) return '<section class="r88-fd r88-fnone"><h4>' + esc(d.name || 'Deal') + '</h4><p>Details are not available.</p></section>';
    var props = (M.props || []).filter(function (p) { return p[1] !== '' && p[1] != null && !/^(owner)$/i.test(p[0]); }), hi = (M.hi || []), tl = (M.tl || []).slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 8);
    var cnt = { note: 0, task: 0, call: 0 }; (M.tl || []).forEach(function (x) { if (x.k === 'note') cnt.note++; else if (x.k === 'task') cnt.task++; else if (x.k === 'call' || x.k === 'whatsapp') cnt.call++; });
    var since = R && R.d && R.d.since && ['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(R.d.stage || '') < 0 ? Math.max(0, Math.floor((Date.now() - R.d.since) / 864e5)) : null;
    var link = M.link ? (/^https?:\/\//i.test(M.link) ? M.link : 'https://' + M.link) : '';
    var fmt = function (ts) { try { return window.hubTime ? window.hubTime.dt(ts) : new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
    return '<section class="r88-fd"><header class="r88-fh"><span class="r88-fav">' + esc(String(M.name || '?').trim().charAt(0).toUpperCase()) + '</span><div><h3>' + esc(M.name) + '</h3><em>' + esc(M.badge || '') + '</em></div></header>' +
      '<div class="r88-fa"><button type="button" data-r88f="record" data-key="' + esc(d.key) + '">Open full record</button><button type="button" data-r88f="summary" data-key="' + esc(d.key) + '">Copy summary</button>' + (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">↗ HubSpot</a>' : '') + '</div>' +
      '<h4>About this deal</h4><dl class="r88-fp">' + props.map(function (p) { return '<div><dt>' + esc(p[0]) + '</dt><dd>' + (/^HubSpot/i.test(p[0]) ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">↗ open</a>' : esc(p[1])) + '</dd></div>'; }).join('') + (since !== null ? '<div><dt>In this stage</dt><dd>' + since + ' day' + (since === 1 ? '' : 's') + '</dd></div>' : '') + '</dl>' +
      (hi.length ? '<h4>Data highlights</h4><div class="r88-fk">' + hi.map(function (x) { return '<div><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' : '') +
      '<h4>Summary</h4><div class="r88-fk r88-f3"><div><span>Notes</span><b>' + cnt.note + '</b></div><div><span>Tasks</span><b>' + cnt.task + '</b></div><div><span>Calls &amp; chats</span><b>' + cnt.call + '</b></div></div>' +
      '<h4>Recent activities</h4>' + (tl.length ? tl.map(function (x) { return '<div class="r88-fi"><b>' + esc(x.title || x.k) + (x.tag ? ' <i>' + esc(x.tag) + '</i>' : '') + '</b><small>' + esc(x.ts ? fmt(x.ts) : '') + '</small>' + (x.text ? '<p>' + esc(String(x.text).slice(0, 200)) + '</p>' : '') + '</div>'; }).join('') : '<p class="r88-fe">No activity yet.</p>') +
      (M.assoc && M.assoc.t && M.assoc.t.length ? '<h4>Tickets</h4>' + M.assoc.t.map(function (x) { return '<div class="r88-fi"><b>' + esc(x.name) + '</b><small>' + esc(x.sub || '') + '</small></div>'; }).join('') : '') + '</section>';
  }
  function focusHtml() {
    var t = taskById(FM.ids[FM.i]); if (!t) return '<div class="r88-fe">This task is gone.</div>';
    var chips = []; if (t.due) chips.push('<span class="' + (t.due < today() ? 'od' : '') + '">' + (t.due < today() ? 'Overdue · ' : 'Due · ') + esc(fmtDay(t.due)) + (t.time ? ' · ' + esc(t.time) : '') + '</span>'); if (t.priority && t.priority !== 'normal') chips.push('<span class="' + (t.priority === 'high' ? 'hi' : '') + '">' + esc(t.priority === 'high' ? 'High priority' : 'Low priority') + '</span>'); if (t.repeat) chips.push('<span>↻ ' + esc({ daily: 'every day', weekly: 'every week', monthly: 'every month' }[t.repeat] || 'repeats') + '</span>');
    var src = t.src || {}, ctx = [src.deal, src.label].filter(Boolean).join(' · ');
    var pct = Math.round((FM.done + FM.skipped) / Math.max(1, FM.ids.length) * 100);
    return '<div class="r88-ft"><div class="r88-fb"><b>Focus mode</b><span>' + (FM.i + 1) + ' of ' + FM.ids.length + ' · ' + FM.done + ' done</span><div class="r88-fbar"><i style="width:' + pct + '%"></i></div><button type="button" data-r88f="exit" aria-label="Exit focus mode">✕</button></div>' +
      '<div class="r88-fm"><section class="r88-ftask"><div class="r88-fchips">' + chips.join('') + '</div><h2>' + esc(t.title) + '</h2>' + (ctx ? '<p class="r88-fctx">' + esc(ctx) + '</p>' : '') + (t.notes ? '<div class="r88-fnotes">' + esc(t.notes) + '</div>' : '<p class="r88-fe">No notes on this task.</p>') + (t.created ? '<small class="r88-fcr">Added ' + esc(new Date(t.created).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) + '</small>' : '') +
      '<div class="r88-facts"><button type="button" class="p" data-r88f="done">✓ Done</button><button type="button" data-r88f="snz1">Tomorrow</button><button type="button" data-r88f="snz7">Next week</button><button type="button" data-r88f="back"' + (FM.i ? '' : ' disabled') + '>‹ Back</button><button type="button" data-r88f="skip">Skip ›</button></div><p class="r88-fhint">Keys: D done · S tomorrow · ← back · → skip · Esc exit</p></section>' + dealHtml(t) + '</div></div>';
  }
  function focusPaint() { if (!FM) return; var o = $('r88Focus'); if (!o) return; o.innerHTML = focusHtml(); var m = o.querySelector('.r88-fm'); if (m) m.scrollTop = 0; }
  function focusStart(startId) {
    var cards = qa(D, '#tasksView .tk-card').filter(function (c) { return !c.classList.contains('done'); }), ids = cards.map(function (c) { return c.getAttribute('data-id'); }).filter(Boolean);
    if (!ids.length) { toast('No open tasks to focus on'); return; }
    var i = startId ? Math.max(0, ids.indexOf(startId)) : 0; FM = { ids: ids, i: i, done: 0, skipped: 0 };
    var o = $('r88Focus'); if (!o) { o = D.createElement('div'); o.id = 'r88Focus'; o.className = 'r88-focus'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Focus mode'); D.body.appendChild(o); }
    D.body.classList.add('r88-focusing'); focusPaint();
  }
  function focusExit() { var o = $('r88Focus'); if (o) o.remove(); D.body.classList.remove('r88-focusing'); FM = null; }
  function focusNext(advance) {
    if (!FM) return; if (advance) FM.i++; if (FM.i >= FM.ids.length) { var n = FM.done; focusExit(); toast(n ? 'Focus session finished · ' + n + ' done' : 'Focus session finished'); buzz(16); return; } focusPaint();
  }
  function focusDone() {
    var id = FM.ids[FM.i], card = D.querySelector('#tasksView .tk-card[data-id="' + aq(id) + '"] .tk-chk'), snap = null; try { snap = window.hubUndo.snap(); } catch (e) {}
    if (card) { card.__r86go = 1; card.click(); card.__r86go = 0; } else { window.hubTasksAdd({ id: id, done: true, doneAt: Date.now() }); }
    FM.done++; buzz(14); if (snap) setTimeout(function () { try { window.hubUndo.show('Task done.', snap); } catch (e) {} }, 150); focusNext(true);
  }
  function focusSnooze(days) { var id = FM.ids[FM.i], t = taskById(id); if (!t) return focusNext(true); var nd = addDays(today(), days), patch = { id: id, due: nd, reminded: false }; if (t.remindAt && t.due) { patch.remindAt = t.remindAt + Math.round((Date.parse(nd + 'T12:00:00') - Date.parse(t.due + 'T12:00:00')) / 864e5) * 864e5; } window.hubTasksAdd(patch); FM.skipped++; toast('Snoozed to ' + fmtDay(nd)); focusNext(true); }
  addEventListener('keydown', function (e) {
    if (!FM || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return; var k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); focusExit(); }
    else if (k === 'd' || k === 'D') { e.preventDefault(); e.stopPropagation(); focusDone(); }
    else if (k === 's' || k === 'S') { e.preventDefault(); e.stopPropagation(); focusSnooze(1); }
    else if (k === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); FM.skipped++; focusNext(true); }
    else if (k === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); if (FM.i) { FM.i--; focusPaint(); } }
  }, true);

  // =============================================================== 42. reason when a deal is moved to Closed Lost / Churn
  var REASONS = [['Price', 'Too expensive'], ['No response', 'No response'], ['Competitor', 'Went to a competitor'], ['Other', 'Other']];
  function lostIds() { var o = {}; try { window.hubLost.entries().list.forEach(function (e) { o[e.id] = 1; }); } catch (e) {} return o; }
  var askT = 0;
  function askReason(name) {
    if (!name) return; var before = lostIds(), tries = 0; clearInterval(askT);
    askT = setInterval(function () {
      tries++; var hit = null; try { window.hubLost.entries().list.forEach(function (e) { if (!before[e.id] && String(e.deal || '').trim().toLowerCase() === name.trim().toLowerCase() && (e.kind === 'lost' || e.kind === 'churn')) hit = e; }); } catch (e) {}
      if (hit) { clearInterval(askT); showReasonBar(name, hit.id); } else if (tries > 14) clearInterval(askT);
    }, 250);
  }
  function showReasonBar(name, id) {
    var old = $('r88Reason'); if (old) old.remove();
    var b = D.createElement('div'); b.id = 'r88Reason'; b.className = 'r83-bar'; b.setAttribute('role', 'status');
    b.innerHTML = '<span><b>' + esc(name) + '</b> – why was it lost?</span>' + REASONS.map(function (r) { return '<button type="button" data-r88r="' + esc(r[1]) + '">' + esc(r[0]) + '</button>'; }).join('') + '<button type="button" data-r88r="">Skip</button>'; D.body.appendChild(b);
    b.addEventListener('click', function (e) { var x = e.target.closest('[data-r88r]'); if (!x) return; var rs = x.getAttribute('data-r88r'); b.remove(); if (rs) saveReason(id, rs); }); setTimeout(function () { if (b.parentNode) b.remove(); }, 20000);
  }
  function saveReason(id, reason) {
    var o = jg('lostDeals_v1', {}) || {}; o.v = o.v || 1; o.manual = Array.isArray(o.manual) ? o.manual : []; o.meta = o.meta && typeof o.meta === 'object' ? o.meta : {}; o.meta[id] = Object.assign({}, o.meta[id], { reason: reason }); ls('lostDeals_v1', JSON.stringify(o)); poke('lostDeals_v1');
    try { window.hubLost.render(); } catch (e) {} toast('Reason saved: ' + reason); buzz(8);
  }
  addEventListener('change', function (e) {
    var s = e.target; if (!s || !s.matches || !s.matches('#dealsView select.dl-mv')) return; var v = String(s.value || '').trim(); if (v !== 'Closed Lost All' && v !== 'Churn') return;
    var card = s.closest('.cm-pc'); var nm = card && card.querySelector('b') ? card.querySelector('b').textContent.trim() : ''; askReason(nm);
  }, true);
  var lastDragName = '';
  D.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('#dealsView .cm-pc[data-key]'); lastDragName = c && c.querySelector('b') ? c.querySelector('b').textContent.trim() : ''; }, true);
  D.addEventListener('drop', function (e) { var col = e.target.closest && e.target.closest('#dealsView .cm-col'); if (!col || !lastDragName) return; var w = col.getAttribute('data-col'); if (w === 'Closed Lost All' || w === 'Churn') askReason(lastDragName); lastDragName = ''; }, true);

  // =============================================================== clicks
  addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var r = t.closest('[data-r88]'); if (r) {
      var w = r.getAttribute('data-r88'); e.preventDefault(); e.stopPropagation();
      if (w === 'cal') calToggle(!CAL.on); else if (w === 'focus') focusStart();
      else if (w === 'calp') { var d = new Date(CAL.ym + '-01T12:00:00'); d.setMonth(d.getMonth() - 1); CAL.ym = ymd(d).slice(0, 7); calRender(); }
      else if (w === 'caln') { var d2 = new Date(CAL.ym + '-01T12:00:00'); d2.setMonth(d2.getMonth() + 1); CAL.ym = ymd(d2).slice(0, 7); calRender(); }
      else if (w === 'calt') { CAL.ym = today().slice(0, 7); CAL.sel = today(); calRender(); }
      else if (w === 'task') taskPanel(r.getAttribute('data-id'));
      else if (w === 'done') { var id = r.getAttribute('data-id'), card = D.querySelector('#tasksView .tk-card[data-id="' + aq(id) + '"] .tk-chk'); if (card) { card.__r86go = 1; card.click(); card.__r86go = 0; } else window.hubTasksAdd({ id: id, done: true, doneAt: Date.now() }); buzz(10); setTimeout(calRender, 300); }
      return;
    }
    var cd = t.closest('.r88-cd'); if (cd && !t.closest('button')) { CAL.sel = cd.getAttribute('data-day'); if (CAL.sel.slice(0, 7) !== CAL.ym) CAL.ym = CAL.sel.slice(0, 7); calRender(); return; }
    var f = t.closest('[data-r88f]'); if (f && FM) {
      var a = f.getAttribute('data-r88f'); e.preventDefault(); e.stopPropagation();
      if (a === 'exit') focusExit(); else if (a === 'done') focusDone(); else if (a === 'snz1') focusSnooze(1); else if (a === 'snz7') focusSnooze(7); else if (a === 'skip') { FM.skipped++; focusNext(true); } else if (a === 'back') { if (FM.i) { FM.i--; focusPaint(); } }
      else if (a === 'record') { var key = f.getAttribute('data-key'); focusExit(); try { window.hubShow('dealboard'); } catch (x) {} setTimeout(function () { try { window.hubDeals.open(key); } catch (x) {} }, 250); }
      else if (a === 'summary') { var kk = f.getAttribute('data-key'); try { var R = window.hubDeals.rec(kk), dd = R.d, L = [(dd.name || '') + ' – ' + (dd.stage || '')]; if (dd.plan) L.push('Plan: ' + dd.plan); if (dd.price) L.push('Price: $' + dd.price); if (dd.meta && dd.meta.follow) L.push('Follow-up: ' + dd.meta.follow); var lk = (dd.links || [])[0]; if (lk) L.push('HubSpot: ' + lk); navigator.clipboard.writeText(L.join('\n')).then(function () { toast('Deal summary copied'); }, function () { toast('Copy failed'); }); } catch (x) { toast('Copy failed'); } }
    }
  }, true);

  // =============================================================== wiring (one debounced observer)
  function arrange() {
    var bar = D.querySelector('#tasksView .tk-bar'), more = bar && bar.querySelector('.r86-morebtn'); if (!bar || !more) return;
    if (!bar.querySelector('.r88-calbtn')) { var cb = D.createElement('button'); cb.type = 'button'; cb.className = 'r88-calbtn'; cb.setAttribute('data-r88', 'cal'); cb.setAttribute('aria-pressed', CAL.on ? 'true' : 'false'); cb.setAttribute('aria-label', 'Calendar view'); cb.innerHTML = ICO.cal + '<span>Calendar</span>'; bar.insertBefore(cb, more);
      var fb = D.createElement('button'); fb.type = 'button'; fb.className = 'r88-focbtn'; fb.setAttribute('data-r88', 'focus'); fb.setAttribute('aria-label', 'Focus mode'); fb.innerHTML = ICO.focus + '<span>Focus</span>'; bar.insertBefore(fb, more); }
    if (CAL.on) { var v = $('tasksView'); if (v && !v.classList.contains('r88-cal-on')) v.classList.add('r88-cal-on'); if (!$('r88Cal')) calToggle(true); else calRender(); }
  }
  var T1 = 0; function run() { T1 = 0; try { arrange(); kbPaint(); if (CAL.on) calRender(); } catch (e) { try { console.error('r88', e); } catch (x) {} } }
  new MutationObserver(function () { if (!T1) T1 = setTimeout(run, 90); }).observe(D.body, { childList: true, subtree: true });
  window.addEventListener('storage', function (e) { if (e.key === 'followTasks_v1' && CAL.on) setTimeout(calRender, 200); });
  var prev = window.hubShow; if (typeof prev === 'function') window.hubShow = function (w) { var r = prev.apply(this, arguments); if (FM && w !== 'tasks') focusExit(); setTimeout(run, 120); return r; };
  window.hubR88 = { focus: focusStart, calendar: function (on) { calToggle(on !== false); }, reasonBar: showReasonBar, saveReason: saveReason, parseKb: kbMove };
  setTimeout(run, 700);
})();

;
// ===== Round 88 (part 2): search words and > commands, weekly report, compare periods, achievements, targets per type, recap, confetti,
// Settings cards (recently deleted, undo history, support report, what's new). Only adds things. No contact data is read into any text it makes.
(function () {
  'use strict';
  if (window.__r88b) return; window.__r88b = true;
  var D = document, $ = function (i) { return D.getElementById(i); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function jg(k, d) { try { var v = JSON.parse(lg(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function today() { return ymd(new Date()); }
  function nice(k) { var d = new Date(k + 'T12:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function copy(t) { try { window.hubLib.copy(t); } catch (e) { try { navigator.clipboard.writeText(t); } catch (x) {} } }
  function cfg() { var c = jg('hub_r88_cfg', null); c = c && typeof c === 'object' ? c : {}; if (!c.recap || typeof c.recap !== 'object') c.recap = { on: false, time: '18:00' }; if (c.confetti == null) c.confetti = true; return c; }
  function setCfg(c) { ls('hub_r88_cfg', JSON.stringify(c)); }

  // ------------------------------------------------------------------ 67 + 47. search words and > commands
  var INMAP = { tasks: 'Tasks', task: 'Tasks', deals: 'Deals', deal: 'Deals', tickets: 'Tickets', ticket: 'Tickets', lost: 'Lost Deals', notes: 'Day End notes', note: 'Day End notes' };
  function parseQuery(raw) {
    var words = String(raw || '').split(/\s+/).filter(Boolean), P = { text: '', any: false, inn: '', stage: '', plan: '', overdue: false }, rest = [], mode = '';
    words.forEach(function (w) {
      var l = w.toLowerCase(), m = /^(in|stage|plan):(.*)$/.exec(l);
      if (m) { mode = m[1]; var v = m[2]; if (m[1] === 'in') { P.inn = v; mode = ''; } else P[m[1]] = v; P.any = true; return; }
      if (l === 'overdue') { P.overdue = true; P.any = true; mode = ''; return; }
      if (mode === 'stage' || mode === 'plan') { P[mode] += (P[mode] ? ' ' : '') + l; return; }   // "stage:going live" – words after it belong to it
      rest.push(w);
    });
    P.text = rest.join(' '); return P;
  }
  function matchRow(P, r) {
    if (P.inn) { var sec = INMAP[P.inn]; if (sec ? r.sec !== sec : String(r.sec || '').toLowerCase().indexOf(P.inn) !== 0) return false; }
    if (P.stage && String(r.stage || '').toLowerCase().indexOf(P.stage) < 0) return false;
    if (P.plan && String(r.plan || '').toLowerCase().indexOf(P.plan) < 0) return false;
    if (P.overdue && !r.od) return false;
    return true;
  }
  function go(t) { try { window.hubShow(t); } catch (e) {} }
  function closeSearch() { var q = $('gsQ'), o = q && q.closest('.tc-ov'); if (o) o.remove(); }
  var CMDS = [
    { id: 'newtask', l: 'New task', k: 'add create', run: function () { try { window.hubFollowUp({}); } catch (e) {} } },
    { id: 'tasks', l: 'Go to Tasks', k: 'open', run: function () { go('tasks'); } },
    { id: 'deals', l: 'Go to Deals', k: 'board open', run: function () { go('dealboard'); } },
    { id: 'won', l: 'Go to Won Deals', k: 'open', run: function () { go('deals'); } },
    { id: 'lost', l: 'Go to Lost Deals', k: 'open', run: function () { go('lost'); } },
    { id: 'tickets', l: 'Go to Tickets', k: 'open', run: function () { go('tickets'); } },
    { id: 'analytics', l: 'Go to Analytics', k: 'open compare', run: function () { go('analytics'); } },
    { id: 'dash', l: 'Go to Dashboard', k: 'open home', run: function () { go('dashboard'); } },
    { id: 'todaypg', l: 'Go to Today (Dashboard)', k: 'open achievements targets', run: function () { ls('hub_r83_dtab', 'today'); go('dashboard'); setTimeout(function () { try { window.hubToday.paint(); } catch (e) {} }, 80); } },
    { id: 'day', l: 'Go to Day End Report', k: 'open', run: function () { go('day'); } },
    { id: 'focus', l: 'Focus mode', k: 'tasks one at a time', run: function () { go('tasks'); setTimeout(function () { try { window.hubR88.focus(); } catch (e) {} }, 220); } },
    { id: 'cal', l: 'Task calendar', k: 'tasks month', run: function () { go('tasks'); setTimeout(function () { try { window.hubR88.calendar(true); } catch (e) {} }, 220); } },
    { id: 'report', l: 'Weekly report (copy)', k: 'week summary', run: function () { copy(reportText()); toast('Weekly report copied'); } },
    { id: 'backup', l: 'Back up now', k: 'cloud save', run: function () { try { window.hubCloudBackup.run(true).then(function () { toast('Backup made'); }, function () { toast('Backup failed'); }); } catch (e) { toast('Backup not available'); } } },
    { id: 'settings', l: 'Settings', k: 'open overview', run: function () { try { window.hubSettings.open('home'); } catch (e) {} } },
    { id: 'deleted', l: 'Recently deleted', k: 'restore trash settings', run: function () { try { window.hubSettings.open('home'); } catch (e) {} setTimeout(function () { var c = $('r88Del'); if (c) c.scrollIntoView({ block: 'start' }); }, 400); } },
    { id: 'ach', l: 'Achievements', k: 'badges streaks records', run: function () { try { window.hubAch.open(); } catch (e) {} } },
    { id: 'whatsnew', l: 'What’s new', k: 'release', run: function () { whatsNew(); } },
    { id: 'support', l: 'Copy report for support', k: 'help error', run: function () { copy(supportText()); toast('Support report copied (no names or numbers)'); } }
  ];
  function cmdMatch(q) { var w = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); return CMDS.filter(function (c) { var h = (c.l + ' ' + c.k).toLowerCase(); return w.every(function (x) { return h.indexOf(x) >= 0; }); }); }
  function cmdHtml(q) {
    var L = cmdMatch(q).slice(0, 10); if (!L.length) return '<div class="tc-note">No action matches. Try “new task”, “settings”, “back up”.</div>';
    return '<div class="tc-note">Actions – Enter runs the first one</div>' + L.map(function (c, i) { return '<button type="button" class="r88-cmd' + (i ? '' : ' on') + '" data-r88cmd="' + c.id + '"><i>›</i>' + esc(c.l) + '</button>'; }).join('');
  }
  function runCmd(id) { var c = CMDS.filter(function (x) { return x.id === id; })[0]; if (!c) return; closeSearch(); setTimeout(c.run, 30); }
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target || e.target.id !== 'gsQ' || String(e.target.value).charAt(0) !== '>') return;
    var f = cmdMatch(e.target.value.slice(1))[0]; e.stopImmediatePropagation(); e.preventDefault(); if (f) runCmd(f.id);
  }, true);

  // ------------------------------------------------------------------ numbers for a period
  function num(x) { return parseFloat(String(x == null ? '' : x).replace(/[^\d.]/g, '')) || 0; }
  function tickClosed(a, b) { var n = 0; ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (x) { if (x && x.closed) { var k = ymd(new Date(x.closed)); if (k >= a && k <= b) n++; } }); return n; }
  function pStats(a, b) {
    var P = {}; try { P = window.hubToday.perDay(); } catch (e) {}
    var o = { entries: 0, calls: 0, won: 0, usd: 0, closed: tickClosed(a, b), done: 0, lost: 0, active: 0, sent: 0, bestDay: { k: '', v: 0 }, wonNames: [] }, sm = jg('hub_r86_sent_v1', {}) || {}, k = a;
    while (k <= b) { var x = P[k]; if (x) { o.entries += x.entries; o.calls += x.calls; o.done += x.done; if (x.entries > 0) o.active++; if (x.entries > o.bestDay.v) o.bestDay = { k: k, v: x.entries }; } if (sm[k]) o.sent++; k = add(k, 1); }
    try { window.hubLib.won(a, b).forEach(function (w) { o.won++; o.usd += num(w.price); if (w.deal) o.wonNames.push(String(w.deal)); }); } catch (e) {}
    try { window.hubLost.entries().list.forEach(function (e) { if (e.kind === 'lost' && e.day >= a && e.day <= b) o.lost++; }); } catch (e) {}
    return o;
  }
  function sunOf(k) { return add(k, -new Date(k + 'T12:00:00').getDay()); }
  function arrowT(a, b) { return a === b ? '=' : (a > b ? '+' : '') + (Math.round((a - b) * 100) / 100); }

  // ------------------------------------------------------------------ 45. weekly report
  function reportText() {
    var t = today(), sun = sunOf(t), sat = add(sun, 6), lsun = add(sun, -7), lsat = add(sun, -1), a = pStats(sun, t), b = pStats(lsun, lsat);
    var L = ['Weekly report – ' + nice(sun) + ' to ' + nice(sat), '',
      'Won deals: ' + a.won + ' (last week ' + b.won + ')' + (a.usd ? ' · USD ' + Math.round(a.usd).toLocaleString('en-US') : '')];
    a.wonNames.slice(0, 20).forEach(function (n) { L.push('  • ' + n); });
    L.push('Tickets closed: ' + a.closed + ' (last week ' + b.closed + ')', 'Day End entries: ' + a.entries + ' (last week ' + b.entries + ')', 'Tasks done: ' + a.done + ' (last week ' + b.done + ')',
      'Days with entries: ' + a.active + ' (last week ' + b.active + ')', 'Day End sent: ' + a.sent + ' of ' + (window.hubOff ? window.hubOff.working(sun, sat) : 7) + ' working days' + ' (last week ' + b.sent + ')');
    if (a.bestDay.v) L.push('Best day: ' + nice(a.bestDay.k) + ' with ' + a.bestDay.v + ' entries');
    return L.join('\n');
  }

  // ------------------------------------------------------------------ 46. compare two weeks / months (Analytics)
  var CM = { mode: 'week', a: '', b: '' };
  function rangeOf(mode, v) {
    if (mode === 'month') { var y = +v.slice(0, 4), m = +v.slice(5, 7); return [v + '-01', ymd(new Date(y, m, 0))]; }
    var s = sunOf(v); return [s, add(s, 6)];
  }
  function cmpDefaults() { var t = today(); if (CM.mode === 'month') { CM.a = t.slice(0, 7); var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); CM.b = ymd(d).slice(0, 7); } else { CM.a = t; CM.b = add(t, -7); } }
  function cmpHtml() {
    if (!CM.a) cmpDefaults();
    var ra = rangeOf(CM.mode, CM.a), rb = rangeOf(CM.mode, CM.b), a = pStats(ra[0], ra[1]), b = pStats(rb[0], rb[1]);
    var rows = [['Entries', a.entries, b.entries], ['Calls', a.calls, b.calls], ['Won deals', a.won, b.won], ['Won value (USD)', Math.round(a.usd), Math.round(b.usd)], ['Tickets closed', a.closed, b.closed], ['Tasks done', a.done, b.done], ['Lost deals', a.lost, b.lost], ['Days active', a.active, b.active], ['Day End sent', a.sent, b.sent]];
    var inp = function (id, v) { return CM.mode === 'month' ? '<input type="month" id="' + id + '" value="' + esc(v) + '">' : '<input type="date" id="' + id + '" value="' + esc(v) + '">'; };
    var lab = function (r) { return CM.mode === 'month' ? new Date(r[0] + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : nice(r[0]) + ' – ' + nice(r[1]); };
    return '<div class="an-ch"><b>Compare</b><span class="r88-seg"><button type="button" data-r88c="week" class="' + (CM.mode === 'week' ? 'on' : '') + '">Weeks</button><button type="button" data-r88c="month" class="' + (CM.mode === 'month' ? 'on' : '') + '">Months</button></span></div>' +
      '<div class="r88-cmprow"><label>A ' + inp('r88CmpA', CM.a) + '</label><label>B ' + inp('r88CmpB', CM.b) + '</label></div><table class="r88-cmpt"><thead><tr><th></th><th>' + esc(lab(ra)) + '</th><th>' + esc(lab(rb)) + '</th><th>A − B</th></tr></thead><tbody>' +
      rows.map(function (r) { var d = r[1] - r[2]; return '<tr><td>' + r[0] + '</td><td>' + r[1].toLocaleString('en-US') + '</td><td>' + r[2].toLocaleString('en-US') + '</td><td class="' + (d > 0 ? 'up' : d < 0 ? 'dn' : 'eq') + '">' + arrowT(r[1], r[2]) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function cmpPlace() {
    var v = $('analyticsView'); if (!v || !v.offsetParent) return; var c = $('r88Cmp'); if (c && c.isConnected) return;
    var first = v.querySelector('.an-c'); if (!first || !first.parentNode) return;
    c = D.createElement('div'); c.id = 'r88Cmp'; c.className = 'an-c r88-cmp'; c.innerHTML = cmpHtml(); first.parentNode.insertBefore(c, first);
  }

  // ------------------------------------------------------------------ 57 + 58. achievements, targets per type
  function goals() { var g = jg('hub_goals_v1', {}) || {}; return { day: +g.day > 0 ? +g.day : 30, calls: +g.calls > 0 ? +g.calls : 10, won: +g.won > 0 ? +g.won : 1 }; }
  function setGoalKey(k, n) { var g = jg('hub_goals_v1', {}) || {}; g[k] = n; ls('hub_goals_v1', JSON.stringify(g)); }
  function runAtTarget(P, g) { var ks = Object.keys(P).sort(); if (!ks.length) return 0; var best = 0, run = 0, free = 0, k = ks[0], end = today(), c = 0, off = function (x) { try { return window.hubOff && window.hubOff.isOff(x); } catch (e) { return false; } }; while (k <= end && c++ < 6000) { if (P[k] && P[k].entries >= g) { run += 1 + free; free = 0; if (run > best) best = run; } else if (off(k)) free++; else { run = 0; free = 0; } k = add(k, 1); } return best; }   // Round 101: days off do not break it
  function weekTotals(P) { var o = {}; Object.keys(P).forEach(function (k) { var s = sunOf(k); o[s] = (o[s] || 0) + P[k].entries; }); return o; }
  function achievements() {
    var S = window.hubToday.stats(), g = goals(), W = weekTotals(S.P), cw = sunOf(S.t), prev = Object.keys(W).filter(function (k) { return k < cw; }), bestPrev = prev.reduce(function (m, k) { return Math.max(m, W[k]); }, 0), bw = prev.length >= 2 && (W[cw] || 0) > bestPrev;
    return [
      { id: 't5', t: '5 days in a row at target', v: runAtTarget(S.P, g.day), n: 5 }, { id: 't15', t: '15 days in a row at target', v: runAtTarget(S.P, g.day), n: 15 },
      { id: 's7', t: '7-day streak', v: S.bestStreak, n: 7 }, { id: 's30', t: '30-day streak', v: S.bestStreak, n: 30 },
      { id: 'w10', t: 'First 10 won deals', v: S.tot.won, n: 10 }, { id: 'w50', t: '50 won deals', v: S.tot.won, n: 50 }, { id: 'w100', t: '100 won deals', v: S.tot.won, n: 100 },
      { id: 'd100', t: '100 entries in one day', v: S.best.entries.v, n: 100 }, { id: 'k50', t: '50 tasks done', v: S.tot.done, n: 50 },
      { id: 'bw', t: 'Best week so far', v: bw ? 1 : 0, n: 1, week: cw }
    ];
  }
  var achBusy = false;
  function achCheck(quiet) {
    if (achBusy || !window.hubToday) return; achBusy = true;
    try {
      var seed = lg('hub_r88_ach') == null, E = jg('hub_r88_ach', {}) || {}, ch = false, fresh = [];
      achievements().forEach(function (a) {
        if (a.v >= a.n) { var tag = a.id === 'bw' ? a.week : '';
          if (!E[a.id] || (tag && String(E[a.id]).split('|')[1] !== tag)) { E[a.id] = seed ? 'earlier' : today() + (tag ? '|' + tag : ''); ch = true; if (!seed) fresh.push(a.t); } }
      });
      if (ch || seed) { ls('hub_r88_ach', JSON.stringify(E)); }
      if (fresh.length && !quiet) { toast('Achievement unlocked: ' + fresh[0]); confetti(); }
    } catch (e) {}
    achBusy = false;
  }
  function achHtml() {
    var E = jg('hub_r88_ach', {}) || {};
    return '<div class="r88-ach"><div class="r83-h3"><h3>Achievements</h3><span class="r83-sub">' + Object.keys(E).length + ' earned</span><button type="button" class="r83-link" data-r100a="open">See all ›</button></div><div class="r88-ag">' + achievements().map(function (a) {
      var got = a.v >= a.n && E[a.id], dt = got ? String(E[a.id]).split('|')[0] : '';
      return '<div class="r88-a' + (got ? ' on' : '') + '"><i>' + (got ? '★' : '☆') + '</i><b>' + esc(a.t) + '</b><small>' + (got ? (dt === 'earlier' ? 'earned earlier' : 'earned ' + esc(nice(dt))) : Math.min(a.v, a.n) + ' / ' + a.n) + '</small>' + (got ? '' : '<s style="width:' + Math.round(Math.min(1, a.v / a.n) * 100) + '%"></s>') + '</div>';
    }).join('') + '</div></div>';
  }
  function ring(p, big, small) { var r = 40, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, p || 0)); return '<div class="r85-ring"><div><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="' + r + '" class="bg"/><circle cx="46" cy="46" r="' + r + '" class="fg" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg><b>' + esc(big) + '</b></div><span>' + esc(small) + '</span></div>'; }
  function targetsHtml() {
    var S = window.hubToday.stats(), td = S.P[S.t] || { entries: 0, calls: 0, won: 0 }, g = goals();
    return '<div class="r88-tg"><div class="r83-h3"><h3>Targets</h3><span class="r83-sub">a ring for each</span></div><div class="r85-rings">' + ring(td.entries / g.day, td.entries + '/' + g.day, 'Entries') + ring(td.calls / g.calls, td.calls + '/' + g.calls, 'Calls') + ring(td.won / g.won, td.won + '/' + g.won, 'Won deals') + '</div>' +
      '<div class="r88-tgi"><label>Calls a day <input type="number" min="1" max="999" inputmode="numeric" id="r88GCalls" value="' + g.calls + '"></label><label>Won deals a day <input type="number" min="1" max="99" inputmode="numeric" id="r88GWon" value="' + g.won + '"></label></div></div>';
  }
  function todayPlace() {
    var T = $('r83Today'); if (!T || !T.offsetParent || T.querySelector('.r88-tg') || T.contains(D.activeElement) || !window.hubToday) return;
    var hero = T.querySelector('.r83-hero'), rem = T.querySelector('.r83-rem'), remH = rem && rem.previousElementSibling;
    var tg = D.createElement('div'); tg.innerHTML = targetsHtml(); if (hero && hero.parentNode) hero.parentNode.insertBefore(tg.firstChild, hero.nextSibling);
    var ac = D.createElement('div'); ac.innerHTML = achHtml(); T.insertBefore(ac.firstChild, remH || null);
  }

  // ------------------------------------------------------------------ 60. confetti (soft, switchable, honours reduce motion)
  function confetti() {
    try {
      if (cfg().confetti === false || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || $('r88Conf')) return;
      var c = D.createElement('canvas'); c.id = 'r88Conf'; c.setAttribute('aria-hidden', 'true'); var w = c.width = innerWidth, h = c.height = innerHeight; D.body.appendChild(c);
      var st = getComputedStyle(D.documentElement), cols = [st.getPropertyValue('--t1').trim() || '#e12a39', st.getPropertyValue('--t2').trim() || '#fe5968', '#ffd27a', '#ffffff', '#8fe3b0'], ps = [], ctx = c.getContext('2d');
      for (var i = 0; i < 70; i++) ps.push({ x: w * (0.2 + Math.random() * 0.6), y: h * 0.35, vx: (Math.random() - 0.5) * 7, vy: -Math.random() * 8 - 2, r: Math.random() * 6, s: 4 + Math.random() * 5, c: cols[i % cols.length], a: 1 });
      var t0 = performance.now();
      (function step(now) { var el = now - t0; ctx.clearRect(0, 0, w, h); ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.99; p.r += 0.12; p.a = Math.max(0, 1 - el / 1700); ctx.globalAlpha = p.a * 0.9; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }); if (el < 1700 && c.isConnected) requestAnimationFrame(step); else c.remove(); })(t0);
    } catch (e) { var x = $('r88Conf'); if (x) x.remove(); }
  }
  // new personal record today (once a day) → confetti
  function recordCheck() {
    try {
      var S = window.hubToday && window.hubToday.stats(), t = today(); if (!S || lg('hub_r88_rec') === t) return; var td = S.P[t]; if (!td) return;
      var hit = ['entries', 'calls', 'won', 'done'].some(function (k) { return td[k] >= 3 && S.bestPrev[k] > 0 && td[k] > S.bestPrev[k]; }); if (!hit) return;
      ls('hub_r88_rec', t); confetti();
    } catch (e) {}
  }

  // ------------------------------------------------------------------ 59. end-of-day recap
  function openTasksTomorrow() {
    var tm = add(today(), 1), L = ((jg('followTasks_v1', {}) || {}).tasks || []).filter(function (t) { return t && !t.done && t.title; });
    L.sort(function (a, b) { var x = a.due || '9999', y = b.due || '9999'; if ((x <= tm) !== (y <= tm)) return x <= tm ? -1 : 1; return x < y ? -1 : x > y ? 1 : 0; });
    return L.slice(0, 3);
  }
  function recapModel() {
    var t = today(), a = pStats(t, t), top = openTasksTomorrow(), sent = (jg('hub_r86_sent_v1', {}) || {})[t];
    var rows = [['Entries', String(a.entries)], ['Calls', String(a.calls)], ['Won deals', a.won ? a.won + (a.wonNames.length ? ' – ' + a.wonNames.slice(0, 6).join(', ') : '') : '0'], ['Tickets closed', String(a.closed)], ['Tasks done', String(a.done)], ['Day End', sent ? 'Marked as sent' : 'Not marked as sent yet']];
    rows.push(['Top 3 for tomorrow', top.length ? top.map(function (x, i) { return (i + 1) + '. ' + x.title; }).join('\n') : 'Nothing open']);
    return { title: 'Today’s recap', sub: nice(t), rows: rows, text: '', actions: [{ label: 'Copy recap', primary: true, run: function () { copy('Recap ' + nice(t) + '\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n')); toast('Recap copied'); } }] };
  }
  function showRecap() { try { window.hubPanel.show(recapModel()); } catch (e) {} }
  function recapCheck() {
    var c = cfg().recap; if (!c.on || !c.time || $('r88RecapBar')) return; var t = today(); if (lg('hub_r88_recapdone') === t) return;
    try { if (window.hubOff && window.hubOff.isOff(t)) return; } catch (e) {}   // Round 101: no recap on a day off
    var n = new Date(); if (pad(n.getHours()) + ':' + pad(n.getMinutes()) < c.time) return;
    var b = D.createElement('div'); b.id = 'r88RecapBar'; b.className = 'r83-bar'; b.setAttribute('role', 'status'); b.innerHTML = '<span>Your recap for today is ready.</span><button type="button" data-r88b="recap">Open</button><button type="button" data-r88b="recapx">Later</button><i class="r83-tm"></i>';
    D.body.appendChild(b); ls('hub_r88_recapdone', t); setTimeout(function () { if (b.isConnected) b.remove(); }, 20000);
  }

  // ------------------------------------------------------------------ 56. what's new
  var REL = 'r88', NEWS = [['Repeat tasks', 'Every day / week / month, in the task form.'], ['Focus mode', 'One task at a time with the full deal details.'], ['Task calendar', 'Month grid; drag a task to another day on PC.'], ['Days in stage + lost reason', 'Each deal shows how long it has been in its stage; moving to Lost asks why.'], ['Deal timeline and summary', 'In the side panel, with a copy button.'], ['Reports', 'Weekly report to copy; compare two weeks or months in Analytics.'], ['Search words and > actions', 'in:tasks, stage:…, plan:…, overdue – and type > for commands.'], ['Achievements, targets, recap, confetti', 'On the Today page; recap time and confetti switch in Settings.'], ['Safety', 'Recently deleted, undo history and a support report in Settings.']];
  function whatsNew() { try { window.hubPanel.show({ title: 'What’s new', sub: 'Round 88', rows: NEWS, text: '' }); } catch (e) {} ls('hub_r88_new', REL); }
  function newsCheck() { if (lg('hub_r88_new') === REL || $('r88NewsBar') || D.querySelector('.tc-ov')) return; var b = D.createElement('div'); b.id = 'r88NewsBar'; b.className = 'r83-bar'; b.setAttribute('role', 'status'); b.innerHTML = '<span><b>What’s new</b> – a few new tools in this update.</span><button type="button" data-r88b="news">See</button><button type="button" data-r88b="newsx">Dismiss</button><i class="r83-tm"></i>'; D.body.appendChild(b); setTimeout(function () { if (b.isConnected) b.remove(); }, 14000); }

  // ------------------------------------------------------------------ 54. copy report for support (counts only)
  function scrub(s) { return String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[x]').replace(/https?:\/\/\S+/g, '[link]').replace(/\+?\d[\d\s().-]{6,}\d/g, '[#]').slice(0, 200); }
  function supportText() {
    var L = [], meta = D.querySelector('meta[name=app-build]');
    function cnt(k, f) { try { return f(JSON.parse(lg(k))); } catch (e) { return 0; } }
    var days = cnt('dayEndReport_v6', function (o) { return Object.keys((o && o.days) || {}).length; }), tasks = cnt('followTasks_v1', function (o) { return ((o && o.tasks) || []).length; }), open = cnt('followTasks_v1', function (o) { return ((o && o.tasks) || []).filter(function (t) { return !t.done; }).length; });
    var won = cnt('dealsTracker_v1', function (o) { return Array.isArray(o) ? o.length : 0; }), tk = cnt('tickets_v1', function (o) { return ((o && o.tickets) || []).length; }), deals = cnt('deals_v1', function (o) { return o && o.list ? o.list.length : Object.keys(o || {}).length; });
    var kb = 0; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); kb += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) {} kb = Math.round(kb / 1024);
    L.push('App support report (counts only – no names, numbers or notes)', 'Build: ' + (meta ? meta.content : 'unknown'), 'Time: ' + new Date().toISOString(), 'Screen: ' + innerWidth + ' x ' + innerHeight + (innerWidth <= 820 ? ' (phone layout)' : ' (PC layout)'), '',
      'Day End days: ' + days, 'Won deals: ' + won, 'Manual deals: ' + deals, 'Tasks: ' + tasks + ' (' + open + ' open)', 'Tickets: ' + tk, 'Stored on this device: about ' + kb + ' KB');
    try { var B = window.hubCloudBackup, i2 = B && B.info(); L.push('', 'Signed in: ' + (B && B.signedIn() ? 'yes' : 'no'), 'Last backup: ' + (i2 && i2.at ? new Date(i2.at).toISOString() : 'none'), 'Cloud backup ok: ' + (i2 ? !!i2.cloudOk : 'unknown')); } catch (e) {}
    var er = (window.__r88e || []).slice(-20); L.push('', 'Last errors (' + er.length + '):'); er.forEach(function (x) { L.push('- ' + scrub(x)); });
    return L.join('\n');
  }

  // ------------------------------------------------------------------ 50, 51, 54, 56 + reminders: Settings → Overview cards
  function ago(ts) { var m = Math.round((Date.now() - ts) / 6e4); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
  function delHtml() {
    var L = []; try { L = window.hubTools.list(); } catch (e) {}
    return '<h5>Recently deleted</h5><p class="st6-d">Everything deleted in the last 30 days. Tap Restore to bring it back.</p>' + (L.length ? '<div class="r88-dl">' + L.slice(0, 30).map(function (x) { return '<div class="r88-dr"><span><b>' + esc(x.label || '(no name)') + '</b><small>' + esc(({ deal: 'Deal', ticket: 'Ticket', lost: 'Lost deal', task: 'Task' })[x.kind] || x.kind) + (x.src ? ' · ' + esc(x.src) : '') + ' · ' + esc(ago(x.ts)) + '</small></span><button type="button" class="st6-b" data-r88s="restore" data-id="' + esc(x.id) + '">Restore</button></div>'; }).join('') + (L.length > 30 ? '<small class="st6-d">Showing 30 of ' + L.length + '. The Trash tool lists all.</small>' : '') + '</div>' : '<p class="st6-d">Nothing deleted lately.</p>');
  }
  function undoHtml() {
    var H = []; try { H = window.hubUndo.history(); } catch (e) {}
    return '<h5>Undo history</h5><p class="st6-d">The last 10 actions in this session. Undo only works if the data has not changed since.</p>' + (H.length ? '<div class="r88-dl">' + H.map(function (h) { return '<div class="r88-dr"><span><b>' + esc(h.label) + '</b><small>' + esc(ago(h.at)) + (h.undone ? ' · undone' : '') + '</small></span><button type="button" class="st6-b" data-r88s="undo" data-id="' + esc(h.id) + '"' + (h.canUndo ? '' : ' disabled') + '>Undo</button></div>'; }).join('') + '</div>' : '<p class="st6-d">No actions yet in this session.</p>');
  }
  function helpHtml() {
    var c = cfg(), r = c.recap;
    return '<h5>Help &amp; extras</h5><div class="r88-hr"><span>End-of-day recap<small>A notice with what you did today and your top 3 tasks.</small></span><span><label class="r86-sw"><input type="checkbox" id="r88RecapOn"' + (r.on ? ' checked' : '') + '> On</label> <input type="time" id="r88RecapT" value="' + esc(r.time || '18:00') + '"> <button type="button" class="st6-b" data-r88s="recapsave">Save</button> <button type="button" class="st6-b" data-r88s="recapnow">Preview</button></span></div>' +
      '<div class="r88-hr"><span>Confetti<small>Soft, short, off with “reduce motion”.</small></span><span><label class="r86-sw"><input type="checkbox" id="r88ConfOn"' + (c.confetti !== false ? ' checked' : '') + '> On</label></span></div>' +
      '<div class="r88-hr"><span>Copy report for support<small>Version, counts, storage, sync and last errors. No names, numbers or notes.</small></span><span><button type="button" class="st6-b" data-r88s="support">Copy</button></span></div>' +
      '<div class="r88-hr"><span>What’s new<small>The newest tools in one list.</small></span><span><button type="button" class="st6-b" data-r88s="news">Open</button></span></div>';
  }
  function settingsPlace() {
    var main = D.querySelector('.st6-main'), cards = main && main.querySelector('.r86-cards'); if (!cards) return;
    var has = $('r88Del'); if (has && has.isConnected) return;
    function sec(id, html) { var s = D.createElement('section'); s.className = 'r86-card r88-card'; s.id = id; s.innerHTML = html; cards.appendChild(s); }
    sec('r88Del', delHtml()); sec('r88Undo', undoHtml()); sec('r88Help', helpHtml());
  }
  function refreshSettings() { var a = $('r88Del'), b = $('r88Undo'); if (a) a.innerHTML = delHtml(); if (b) b.innerHTML = undoHtml(); }

  // ------------------------------------------------------------------ clicks
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var cm = t.closest('[data-r88cmd]'); if (cm) { runCmd(cm.getAttribute('data-r88cmd')); return; }
    var b = t.closest('[data-r88b]'); if (b) { var w = b.getAttribute('data-r88b'); if (w === 'report') { copy(reportText()); toast('Weekly report copied'); } else if (w === 'recap') { var x = $('r88RecapBar'); if (x) x.remove(); showRecap(); } else if (w === 'recapx') { var y = $('r88RecapBar'); if (y) y.remove(); } else if (w === 'news') { var z = $('r88NewsBar'); if (z) z.remove(); whatsNew(); } else if (w === 'newsx') { var q = $('r88NewsBar'); if (q) q.remove(); ls('hub_r88_new', REL); } return; }
    var c = t.closest('[data-r88c]'); if (c) { CM.mode = c.getAttribute('data-r88c'); CM.a = ''; var card = $('r88Cmp'); if (card) card.innerHTML = cmpHtml(); return; }
    var s = t.closest('[data-r88s]'); if (!s) return; var k = s.getAttribute('data-r88s');
    if (k === 'restore') { var ok = false; try { ok = window.hubTools.restoreId(s.getAttribute('data-id')); } catch (x2) {} toast(ok ? 'Restored' : 'Could not restore'); refreshSettings(); try { if (window.hubShow && window.current) window.hubShow(window.current); } catch (x3) {} }
    else if (k === 'undo') { var r = { ok: false, msg: 'Not available' }; try { r = window.hubUndo.undoId(s.getAttribute('data-id')); } catch (x4) {} toast(r.msg); refreshSettings(); }
    else if (k === 'support') { copy(supportText()); toast('Support report copied (no names or numbers)'); }
    else if (k === 'news') { whatsNew(); }
    else if (k === 'recapsave') { var c2 = cfg(), on = $('r88RecapOn'), tm = $('r88RecapT'); c2.recap = { on: !!(on && on.checked), time: (tm && tm.value) || '18:00' }; setCfg(c2); try { localStorage.removeItem('hub_r88_recapdone'); } catch (x5) {} toast(c2.recap.on ? 'Recap set for ' + c2.recap.time : 'Recap off'); }
    else if (k === 'recapnow') { showRecap(); }
  });
  D.addEventListener('change', function (e) {
    var t = e.target; if (!t) return;
    if (t.id === 'r88ConfOn') { var c = cfg(); c.confetti = !!t.checked; setCfg(c); toast(t.checked ? 'Confetti on' : 'Confetti off'); if (t.checked) confetti(); }
    else if (t.id === 'r88GCalls' || t.id === 'r88GWon') { var n = Math.round(+t.value); if (n > 0 && n < 1000) { setGoalKey(t.id === 'r88GCalls' ? 'calls' : 'won', n); toast('Target saved'); var tg = D.querySelector('#r83Today .r88-tg'); if (tg) { var w = D.createElement('div'); w.innerHTML = targetsHtml(); tg.parentNode.replaceChild(w.firstChild, tg); } } }
    else if (t.id === 'r88CmpA' || t.id === 'r88CmpB') { if (t.value) { if (t.id === 'r88CmpA') CM.a = t.value; else CM.b = t.value; var card = $('r88Cmp'); if (card) card.innerHTML = cmpHtml(); } }
  });

  // placement of the extra cards (they are re-added whenever a page repaints)
  setInterval(function () { if (D.hidden) return; try { cmpPlace(); todayPlace(); settingsPlace(); } catch (e) {} }, 700);
  setTimeout(function () { achCheck(true); }, 3500); setInterval(function () { achCheck(false); recapCheck(); recordCheck(); }, 20000);
  setTimeout(newsCheck, 12000);

  window.hubR88b = { parseQuery: parseQuery, matchRow: matchRow, cmdHtml: cmdHtml, runCmd: runCmd, reportText: reportText, pStats: pStats, achievements: achievements, achCheck: achCheck, confetti: confetti, supportText: supportText, recapModel: recapModel, showRecap: showRecap, recapCheck: recapCheck, whatsNew: whatsNew, newsCheck: newsCheck };
})();
