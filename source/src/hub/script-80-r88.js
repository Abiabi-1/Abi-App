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
