// ===== Round 136: Tasks like HubSpot — queue mode, task type, real tabs with counts, relative due dates,
// saved views, outcome on complete, board view, extra bulk actions, reminder offsets, record panel, export.
// Everything is added on top of script-06; its store, its list and its filters are used, never replaced. =====
(function () {
  'use strict';
  if (window.__r136done) return; window.__r136done = 1;   // the guard is its own flag: an element id would become a window property and block the script
  var D = document, CK = 'hub_r136_cfg', QK = 'hub_r136_queue';
  var TYPES = [['todo', 'To-do', '☑'], ['call', 'Call', '☎'], ['whatsapp', 'WhatsApp', '💬'], ['email', 'E-mail', '✉'], ['ticket', 'Ticket', '🎫']];
  var TABS = [['all', 'All'], ['today', 'Due today'], ['over', 'Overdue'], ['up', 'Upcoming'], ['done', 'Done']];
  var OUTCOMES = ['Connected', 'No answer', 'Call back', 'Not interested', 'Done'];

  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function cfg() { var c = {}; try { c = JSON.parse(lg(CK) || '{}') || {}; } catch (e) {} return { tab: c.tab || 'all', views: c.views || [], board: !!c.board, boardBy: c.boardBy || 'due', outcome: c.outcome !== false }; }
  function setCfg(k, v) { var c = cfg(); c[k] = v; ls(CK, JSON.stringify(c)); }
  function api() { return window.hubTasks && window.hubTasks.all ? window.hubTasks : null; }
  function tasks() { var a = api(); return a ? a.all() : []; }
  function save() { var a = api(); if (a) a.save(); }
  function redraw() { var a = api(); if (a) a.render(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { try { if (window.hubToast) return window.hubToast(m); } catch (e) {} var d = D.createElement('div'); d.className = 'r136-toast'; d.textContent = m; D.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }

  // ---------- dates (days off are always asked: standing rule R101) ----------
  function keyOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function today() { return keyOf(new Date()); }
  function dateOf(k) { return new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)); }
  function isOff(d) { try { return !!(window.hubOff && window.hubOff.isOff(d)); } catch (e) { return false; } }
  function addWorking(n) { var d = new Date(), g = 0; while (n > 0 && g++ < 60) { d.setDate(d.getDate() + 1); if (!isOff(d)) n--; } return keyOf(d); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); var g = 0; while (isOff(d) && g++ < 8) d.setDate(d.getDate() + 1); return keyOf(d); }
  function nextMonday() { var d = new Date(); do { d.setDate(d.getDate() + 1); } while (d.getDay() !== 1); return keyOf(d); }
  function presets() {
    return [['', 'No due date'], [today(), 'Today'], [addDays(1), 'Tomorrow'], [addWorking(2), 'In 2 working days'],
      [addWorking(3), 'In 3 working days'], [addDays(7), 'In 1 week'], [addDays(14), 'In 2 weeks'], [nextMonday(), 'Next Monday']];
  }
  function presetHtml(attr) {
    return '<div class="r136-pre">' + presets().map(function (p) {
      return '<button type="button" ' + attr + '="' + esc(p[0]) + '"><b>' + esc(p[1]) + '</b>' + (p[0] ? '<i>' + esc(fmtShort(p[0])) + '</i>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function fmtShort(k) { if (!k) return ''; var d = dateOf(k); return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); }
  // a task due on a day off is not late until the next working day has passed
  function dueKey(t) { var k = t.due; if (!k) return ''; var d = dateOf(k), g = 0; while (isOff(d) && g++ < 8) d.setDate(d.getDate() + 1); return keyOf(d); }
  function isOverdue(t) { return !t.done && t.due && dueKey(t) < today(); }
  // "due today" goes by the date written on the task, so a task you set for today is there even on a day off;
  // only "overdue" uses the rolled date, so a day off never makes something late.
  function isToday(t) { return !t.done && t.due && (t.due === today() || isOverdue(t)); }
  function isUpcoming(t) { return !t.done && t.due && t.due !== today() && dueKey(t) > today(); }

  function typeOf(t) { return t.type && TYPES.some(function (x) { return x[0] === t.type; }) ? t.type : 'todo'; }
  function typeIcon(k) { var x = TYPES.filter(function (y) { return y[0] === k; })[0]; return x ? x[2] : '☑'; }
  function typeName(k) { var x = TYPES.filter(function (y) { return y[0] === k; })[0]; return x ? x[1] : 'To-do'; }

  // ---------- which tasks a tab holds (the folder the user is in is respected) ----------
  function inFolder(t) { var a = api(); var f = a && a.filters ? (a.filters.folder || '') : ''; return (t.folder || '') === f; }
  function tabList(tab) {
    return tasks().filter(function (t) {
      if (!inFolder(t)) return false;
      if (tab === 'done') return !!t.done;
      if (t.done) return false;
      if (tab === 'today') return isToday(t);
      if (tab === 'over') return isOverdue(t);
      if (tab === 'up') return isUpcoming(t);
      return true;
    });
  }
  function counts() { var o = {}; TABS.forEach(function (x) { o[x[0]] = tabList(x[0]).length; }); return o; }

  // ---------- the tab row, the Start button and the tools ----------
  function tabsHtml() {
    var c = cfg(), n = counts();
    var main = TABS.map(function (x) { return '<button type="button" class="r136-tab' + (c.tab === x[0] ? ' on' : '') + '" data-r136tab="' + x[0] + '">' + esc(x[1]) + ' <i>' + n[x[0]] + '</i></button>'; }).join('');
    var saved = (c.views || []).map(function (v, i) { return '<button type="button" class="r136-tab' + (c.tab === 'v' + i ? ' on' : '') + '" data-r136tab="v' + i + '">' + esc(v.name) + '<span class="r136-x" data-r136delv="' + i + '" title="Delete this view">✕</span></button>'; }).join('');
    return '<div class="r136-tabs" id="r136Tabs">' + main + saved +
      '<button type="button" class="r136-tab add" data-r136="saveview" title="Save the filters you have now as a tab">+</button>' +
      '<span class="r136-sp"></span>' +
      '<button type="button" class="r136-tab" data-r136="board">' + (c.board ? 'Table' : 'Board') + '</button>' +
      '<button type="button" class="r136-tab" data-r136="export" title="CSV of what is on screen (no phone numbers or e-mails)">Export</button>' +
      '</div><div class="r136-sum" id="r136Sum"></div>';
  }
  function sumText() { var n = counts(); return n.all + ' open · ' + n.over + ' overdue · ' + n.today + ' due today'; }

  function mount() {
    var v = D.getElementById('tasksView'); if (!v) return;
    var folders = v.querySelector('#tkFolders'); if (!folders) return;
    if (!v.querySelector('#r136Tabs')) { var w = D.createElement('div'); w.id = 'r136Wrap'; w.innerHTML = tabsHtml(); folders.parentNode.insertBefore(w, folders); }
    var tools = v.querySelector('.tk-tools');
    if (tools && !v.querySelector('#r136Start')) {
      var b = D.createElement('button'); b.type = 'button'; b.className = 'tk-b p'; b.id = 'r136Start'; b.setAttribute('data-r136', 'start');
      tools.insertBefore(b, tools.firstChild);
    }
    paint();
  }
  function paint() {
    var v = D.getElementById('tasksView'); if (!v) return;
    var w = v.querySelector('#r136Wrap'); if (w) w.innerHTML = tabsHtml();
    var s = v.querySelector('#r136Sum'); if (s) s.textContent = sumText();
    var b = v.querySelector('#r136Start'); if (b) { var n = shownIds().length; b.textContent = '▶ Start ' + n + ' task' + (n === 1 ? '' : 's'); b.disabled = !n; }
    filterList(); decorate(); if (cfg().board) drawBoard(); else { var bd = v.querySelector('#r136Board'); if (bd) bd.remove(); var l = D.getElementById('tkList'); if (l) l.style.display = ''; }
  }
  // the tab hides rows script-06 drew; its own filters keep working underneath
  function filterList() {
    var tab = cfg().tab, box = D.getElementById('tkList'); if (!box) return;
    // Round 139 (B4): script-06 only draws open tasks while its own segment is "Open", so the Done tab had
    // nothing on screen and the Start button read 0. Move its segment with the tab, once, and never in a loop.
    var a0 = api();
    if (a0 && a0.filters) {
      var want = tab === 'done' ? 'done' : (a0.filters.f === 'done' ? 'open' : a0.filters.f);
      if (want !== a0.filters.f) { a0.filters.f = want; if (!filterList.__busy) { filterList.__busy = 1; try { a0.render(); } finally { filterList.__busy = 0; } } return; }
    }
    var keep = null;
    if (tab !== 'all') {
      var view = tab.charAt(0) === 'v' ? (cfg().views[+tab.slice(1)] || null) : null;
      if (view) { applyView(view); keep = null; }
      else { keep = {}; tabList(tab).forEach(function (t) { keep[t.id] = 1; }); }
    }
    Array.prototype.forEach.call(box.querySelectorAll('.tk-card'), function (c) {
      c.style.display = keep && !keep[c.getAttribute('data-id')] ? 'none' : '';
    });
  }
  function applyView(v) { var a = api(); if (!a || !a.filters || !v.f) return; Object.keys(v.f).forEach(function (k) { a.filters[k] = v.f[k]; }); }
  // Round 139 (B4): the Done tab used to offer "Start 0 tasks" because completed cards were dropped here
  function shownIds(withDone) {
    var box = D.getElementById('tkList'); if (!box) return [];
    var done = withDone == null ? cfg().tab === 'done' : !!withDone;
    return Array.prototype.filter.call(box.querySelectorAll('.tk-card'), function (c) { return c.style.display !== 'none' && (done || !c.classList.contains('done')); })
      .map(function (c) { return c.getAttribute('data-id'); });
  }
  // type icon on every row
  function decorate() {
    var box = D.getElementById('tkList'); if (!box) return;
    var by = {}; tasks().forEach(function (t) { by[t.id] = t; });
    Array.prototype.forEach.call(box.querySelectorAll('.tk-card'), function (c) {
      var t = by[c.getAttribute('data-id')]; if (!t || c.querySelector('.r136-ti')) return;
      var k = typeOf(t), i = D.createElement('span'); i.className = 'r136-ti'; i.title = typeName(k); i.setAttribute('data-t', k); i.textContent = typeIcon(k);
      var ttl = c.querySelector('.tk-title'); if (ttl) ttl.insertBefore(i, ttl.firstChild);
      var act = c.querySelector('.tk-act');
      if (act && !act.querySelector('[data-r136="type"]')) {
        var sel = D.createElement('select'); sel.className = 'tk-mv'; sel.setAttribute('data-r136', 'type'); sel.setAttribute('aria-label', 'Task type');
        sel.innerHTML = TYPES.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === k ? ' selected' : '') + '>' + x[2] + ' ' + x[1] + '</option>'; }).join('');
        act.insertBefore(sel, act.firstChild);
      }
      if (act && (t.src && (t.src.number || t.src.deal)) && !act.querySelector('[data-r136="rec"]')) {
        var rb = D.createElement('button'); rb.type = 'button'; rb.className = 'tk-b'; rb.setAttribute('data-r136', 'rec'); rb.textContent = 'Deal'; act.insertBefore(rb, act.firstChild);
      }
    });
  }

  // ---------- record panel (also used inside the queue) ----------
  // Round 139 (B1): the deal's own last entries, so you can see what was said last time while you work the task
  function dealOf(t) {
    var s = t.src || {}, want = String(s.deal || '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!want) return null;
    try { var L = window.hubDeals.deals().list || []; for (var i = 0; i < L.length; i++) if (String(L[i].name || '').toLowerCase().replace(/\s+/g, ' ').trim() === want) return L[i]; } catch (e) {}
    return null;
  }
  function histHtml(t) {
    var d = dealOf(t); if (!d) return '';
    var KIND = { tasks: 'Task', calls: 'Call', whatsapp: 'WhatsApp', tickets: 'Ticket', other: 'Note', note: 'Note', stage: 'Stage' };
    var es = (d.entries || []).slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 5);
    var contact = '';
    try { if (window.hubR138) { var c = window.hubR138.contactOf(d); contact = c.last ? 'Last contacted ' + window.hubR138.ago(c.last) + ' \u00b7 ' + c.n + ' time' + (c.n === 1 ? '' : 's') : 'Never contacted'; } } catch (e) {}
    if (!es.length) return contact ? '<div class="r139-hist"><h5>History</h5><div class="r139-c">' + esc(contact) + '</div></div>' : '';
    return '<div class="r139-hist"><h5>History</h5>' + (contact ? '<div class="r139-c">' + esc(contact) + '</div>' : '') +
      es.map(function (e) {
        var when = e.ts ? new Date(e.ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : (e.day || '');
        var txt = String(e.text || e.notes || e.title || '').replace(/\s+/g, ' ').trim();
        return '<div class="r139-h"><i>' + esc(KIND[e.sk] || 'Entry') + ' \u00b7 ' + esc(when) + '</i>' + (txt ? '<span>' + esc(txt.slice(0, 160)) + (txt.length > 160 ? '\u2026' : '') + '</span>' : '') + '</div>';
      }).join('') + '</div>';
  }
  function recordHtml(t) {
    var s = t.src || {}, rows = [];
    if (s.deal) rows.push(['Deal', s.deal]);
    if (t.stage) rows.push(['Stage', t.stage]);
    if (t.reason) rows.push(['Reason', t.reason]);
    if (t.due) rows.push(['Due', fmtShort(dueKey(t)) + (isOverdue(t) ? ' · overdue' : '')]);
    rows.push(['Type', typeIcon(typeOf(t)) + ' ' + typeName(typeOf(t))]);
    if (t.priority && t.priority !== 'normal') rows.push(['Priority', t.priority]);
    if (t.outcome) rows.push(['Last outcome', t.outcome]);
    var link = '';
    try { var n = String(s.number || ''); if (/^(https?:\/\/|www\.)/i.test(n.trim())) link = n.trim(); } catch (e) {}
    return '<div class="r136-rec"><h4>Record</h4>' + rows.map(function (r) { return '<div class="r136-rr"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') +
      (link ? '<a class="r136-b p" target="_blank" rel="noopener" href="' + esc(link) + '">Open in HubSpot</a>' : '') + histHtml(t) + '</div>';
  }

  // ---------- queue mode ----------
  var Q = null, QOPEN = true, QNT = 0;          // Round 139 (B5): the record panel folds on a phone
  function foldLine(t) {
    try { var d = dealOf(t); if (d && window.hubR138) { var c = window.hubR138.contactOf(d); return c.last ? 'Last contacted ' + window.hubR138.ago(c.last) : 'Never contacted'; } } catch (e) {}
    return (t.src && t.src.label) || typeName(typeOf(t));
  }
  function startQueue(ids) {
    if (!ids.length) return toast('Nothing to run');
    Q = { ids: ids, i: 0, t0: Date.now(), done: 0 }; QOPEN = !(window.innerWidth <= 820);
    try { ls(QK, JSON.stringify({ ids: ids, i: 0 })); } catch (e) {}
    var ov = D.createElement('div'); ov.id = 'r136Q'; ov.className = 'r136-ov'; D.body.appendChild(ov);
    D.addEventListener('keydown', qKeys, true);
    drawQ();
  }
  function qTask() { if (!Q) return null; var id = Q.ids[Q.i]; return tasks().filter(function (t) { return t.id === id; })[0] || null; }
  function drawQ() {
    var ov = D.getElementById('r136Q'); if (!ov || !Q) return;
    if (Q.i >= Q.ids.length) {
      var mins = Math.max(1, Math.round((Date.now() - Q.t0) / 60000));
      ov.innerHTML = '<div class="r136-qw"><div class="r136-qend"><h3>All done</h3><p>' + Q.done + ' of ' + Q.ids.length + ' completed in about ' + mins + ' minute' + (mins === 1 ? '' : 's') + '.</p><button type="button" class="r136-b p" data-r136q="close">Back to Tasks</button></div></div>';
      return;
    }
    var t = qTask(); if (!t) { Q.i++; return drawQ(); }
    var pc = Math.round(Q.i / Q.ids.length * 100);
    ov.innerHTML = '<div class="r136-qw">' +
      '<div class="r136-qbar"><i style="width:' + pc + '%"></i></div>' +
      '<div class="r136-qh"><button type="button" class="r136-b" data-r136q="prev" aria-label="Previous">‹</button>' +
      '<b>Task ' + (Q.i + 1) + ' / ' + Q.ids.length + '</b>' +
      '<button type="button" class="r136-b" data-r136q="next" aria-label="Next">›</button>' +
      '<span class="r136-sp"></span><button type="button" class="r136-b" data-r136q="close">✕ Leave</button></div>' +
      '<div class="r136-qb"><div class="r136-qleft"><button type="button" class="r139-fold" data-r136q="fold" aria-expanded="' + (QOPEN ? 'true' : 'false') + '"><b>' + esc((t.src && t.src.deal) || 'Record') + '</b><i>' + esc(foldLine(t)) + '</i><span>' + (QOPEN ? '\u25b4' : '\u25be') + '</span></button><div class="r139-foldb"' + (QOPEN ? '' : ' hidden') + '>' + recordHtml(t) + '</div></div>' +
      '<div class="r136-qmain"><div class="r136-qt">' + esc(t.title) + '</div>' +
      '<div class="r136-qtype">' + typeIcon(typeOf(t)) + ' ' + esc(typeName(typeOf(t))) + '</div>' +
      '<textarea class="r136-qn" id="r136QN" placeholder="Notes">' + esc(t.notes || '') + '</textarea>' +
      '<div class="r136-qre" id="r136QRe" hidden><div class="r136-qrh">Reschedule to</div>' + presetHtml('data-r136due') + '</div>' +
      '</div></div>' +
      '<div class="r136-qf"><button type="button" class="r136-b p" data-r136q="done">✓ Complete</button>' +
      '<button type="button" class="r136-b" data-r136q="resch">Reschedule</button>' +
      '<button type="button" class="r136-b" data-r136q="skip">Skip</button>' +
      '<span class="r136-sp"></span><button type="button" class="r136-b d" data-r136q="del">Delete</button></div></div>';
    hookNote();
  }
  function qSaveNote() { var n = D.getElementById('r136QN'), t = qTask(); if (n && t && n.value !== (t.notes || '')) { t.notes = n.value; t.edited = true; save(); return true; } return false; }
  // Round 139 (B2): what you type is kept even if the app reloads or the phone locks mid-task
  function hookNote() {
    var n = D.getElementById('r136QN'); if (!n || n.__r139) return; n.__r139 = 1;
    n.addEventListener('blur', function () { qSaveNote(); });
    n.addEventListener('input', function () { clearTimeout(QNT); QNT = setTimeout(qSaveNote, 800); });
  }
  function qStep(n) { qSaveNote(); Q.i += n; if (Q.i < 0) Q.i = 0; try { ls(QK, JSON.stringify({ ids: Q.ids, i: Q.i })); } catch (e) {} drawQ(); }
  function qComplete() {
    var t = qTask(); if (!t) return qStep(1);
    qSaveNote(); t.done = true; t.doneAt = Date.now(); Q.done++;
    try { var a = api(); if (a && a.repeatNext) a.repeatNext(t); } catch (e) {}
    save();
    qStep(1); redraw(); if (cfg().outcome) askOutcome(t, null);   // the run never waits for the chips
  }
  function qClose() { qSaveNote(); D.removeEventListener('keydown', qKeys, true); var o = D.getElementById('r136Q'); if (o) o.remove(); Q = null; try { localStorage.removeItem(QK); } catch (e) {} redraw(); }
  function qKeys(e) {
    if (!Q) return; var a = D.activeElement;
    if (a && /TEXTAREA|INPUT/.test(a.tagName)) { if (e.key === 'Escape') a.blur(); return; }
    if (e.key === 'Enter') { e.preventDefault(); qComplete(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); qStep(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); qStep(-1); }
    else if (e.key === 'r' || e.key === 'R') { var r = D.getElementById('r136QRe'); if (r) r.hidden = !r.hidden; }
    else if (e.key === 'Escape') { e.preventDefault(); qClose(); }
  }

  // ---------- outcome on complete ----------
  function askOutcome(t, after) {
    var old = D.getElementById('r136Out'); if (old) { if (old.__close) old.__close(); else old.remove(); }   // Round 139 (B3): one bar at a time, so a pick never lands on the wrong task
    var k = typeOf(t);
    if (k === 'email' || k === 'ticket') { if (after) after(); return; }
    var bar = D.createElement('div'); bar.className = 'r136-out'; bar.id = 'r136Out';
    bar.innerHTML = '<span>How did it go?</span>' + OUTCOMES.map(function (o) { return '<button type="button" data-r136out="' + esc(o) + '">' + esc(o) + '</button>'; }).join('');
    D.body.appendChild(bar);
    var tm = setTimeout(close, 6000);
    function close() { clearTimeout(tm); bar.remove(); if (after) after(); }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r136out]'); if (!b) return;
      t.outcome = b.getAttribute('data-r136out'); t.edited = true; save(); close(); redraw();
    });
    bar.__close = close;
  }

  // ---------- board ----------
  function boardCols() {
    var by = cfg().boardBy;
    if (by === 'type') return TYPES.map(function (x) { return { k: x[0], name: x[2] + ' ' + x[1], has: function (t) { return typeOf(t) === x[0]; } }; });
    var wk = (function () { var d = new Date(); d.setDate(d.getDate() + 7); return keyOf(d); })();
    return [
      { k: 'over', name: 'Overdue', has: isOverdue },
      { k: 'today', name: 'Today', has: function (t) { return !t.done && dueKey(t) === today(); } },
      { k: 'week', name: 'This week', has: function (t) { return !t.done && t.due && dueKey(t) > today() && dueKey(t) <= wk; } },
      { k: 'later', name: 'Later', has: function (t) { return !t.done && t.due && dueKey(t) > wk; } },
      { k: 'none', name: 'No date', has: function (t) { return !t.done && !t.due; } }
    ];
  }
  function drawBoard() {
    var v = D.getElementById('tasksView'), list = D.getElementById('tkList'); if (!v || !list) return;
    list.style.display = 'none';
    var b = v.querySelector('#r136Board'); if (!b) { b = D.createElement('div'); b.id = 'r136Board'; list.parentNode.insertBefore(b, list); }
    var pool = tasks().filter(function (t) { return inFolder(t) && !t.done; }), cols = boardCols();
    b.innerHTML = '<div class="r136-bby"><label>Columns by</label><select data-r136="boardby"><option value="due"' + (cfg().boardBy === 'due' ? ' selected' : '') + '>Due</option><option value="type"' + (cfg().boardBy === 'type' ? ' selected' : '') + '>Type</option></select></div>' +
      '<div class="r136-bcols">' + cols.map(function (c) {
        var items = pool.filter(c.has);
        return '<div class="r136-bcol" data-col="' + c.k + '"><div class="r136-bh">' + esc(c.name) + ' <i>' + items.length + '</i></div>' +
          items.map(function (t) {
            return '<div class="r136-bc" draggable="true" data-id="' + esc(t.id) + '"><span class="r136-ti" data-t="' + typeOf(t) + '">' + typeIcon(typeOf(t)) + '</span>' + esc(t.title) +
              (t.src && t.src.deal ? '<i>' + esc(t.src.deal) + '</i>' : '') + '</div>';
          }).join('') + '</div>';
      }).join('') + '</div>';
  }
  function boardDrop(id, col) {
    var t = tasks().filter(function (x) { return x.id === id; })[0]; if (!t) return;
    if (cfg().boardBy === 'type') t.type = col;
    else if (col === 'none') t.due = '';
    else if (col === 'today' || col === 'over') t.due = today();
    else if (col === 'week') t.due = addDays(3);
    else t.due = addDays(14);
    t.edited = true; save(); redraw(); toast('Moved');
  }

  // ---------- export (privacy rule 6: no phone numbers, no e-mails) ----------
  function clean(s) {
    s = String(s == null ? '' : s);
    try { if (window.hubPrivacy && window.hubPrivacy.cleanVal) s = window.hubPrivacy.cleanVal(s); } catch (e) {}
    s = s.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '');                                   // e-mail addresses
    s = s.replace(/(?:\+?\d[\d\s().-]{6,}\d)/g, function (m) { return /^https?:/i.test(m) ? m : ''; });   // phone-like digit runs
    return s.replace(/\s{2,}/g, ' ').trim();
  }
  function csvCell(s) { s = clean(s); return '"' + s.replace(/"/g, '""') + '"'; }
  function exportCsv() {
    var ids = {}; shownIds().forEach(function (i) { ids[i] = 1; });
    var box = D.getElementById('tkList');
    if (box) Array.prototype.forEach.call(box.querySelectorAll('.tk-card.done'), function (c) { if (c.style.display !== 'none') ids[c.getAttribute('data-id')] = 1; });
    var L = tasks().filter(function (t) { return ids[t.id]; });
    if (!L.length) return toast('Nothing to export');
    var head = ['Title', 'Type', 'Due', 'Priority', 'Status', 'Outcome', 'Folder', 'Deal', 'HubSpot link', 'Created', 'Completed'];
    var rows = L.map(function (t) {
      var s = t.src || {}, n = String(s.number || ''), link = /^(https?:\/\/|www\.)/i.test(n.trim()) ? n.trim() : '';
      return [t.title, typeName(typeOf(t)), t.due || '', t.priority || 'normal', t.done ? 'Done' : (isOverdue(t) ? 'Overdue' : 'Open'),
        t.outcome || '', t.folder || '', s.deal || '', link, t.created ? new Date(t.created).toISOString().slice(0, 10) : '',
        t.doneAt ? new Date(t.doneAt).toISOString().slice(0, 10) : ''].map(csvCell).join(',');
    });
    var csv = head.join(',') + '\n' + rows.join('\n');
    try {
      var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'tasks-' + today() + '.csv'; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      toast(L.length + ' task(s) exported');
    } catch (e) { toast('Could not write the file'); }
    return csv;
  }

  // ---------- saved views ----------
  function saveView() {
    var a = api(); if (!a || !a.filters) return;
    var name = prompt('Name this view'); if (!name) return;
    var f = a.filters, c = cfg(), views = c.views.slice();
    views.push({ name: String(name).slice(0, 24), f: { folder: f.folder || '', q: f.q || '', fd: f.fd || '', fs: f.fs || '', fr: f.fr || '', f: f.f || 'open' } });
    setCfg('views', views); paint(); toast('View saved');
  }

  // ---------- relative presets inside script-06's own New / Edit box ----------
  function enhanceModal(m) {
    if (!m || m.__r136) return; m.__r136 = 1;
    var date = m.querySelector('input[type="date"]'); if (date) {
      var w = D.createElement('div'); w.innerHTML = presetHtml('data-r136mdue');
      date.parentNode.insertBefore(w.firstChild, date);
    }
    var sel = m.querySelector('select'); // type selector goes in front of the first select, or at the end of the form
    if (!m.querySelector('[data-r136="mtype"]')) {
      var box = D.createElement('label'); box.className = 'r136-mt';
      box.innerHTML = 'Task type <select data-r136="mtype">' + TYPES.map(function (x) { return '<option value="' + x[0] + '">' + x[2] + ' ' + x[1] + '</option>'; }).join('') + '</select>';
      if (date) date.parentNode.appendChild(box); else if (sel) sel.parentNode.appendChild(box);
    }
  }

  // ---------- events ----------
  D.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target : null; if (!el) return;
    var q = el.closest('[data-r136q]');
    if (q) {
      var a2 = q.getAttribute('data-r136q'); e.preventDefault();
      if (a2 === 'close') return qClose();
      if (a2 === 'next' || a2 === 'skip') return qStep(1);
      if (a2 === 'prev') return qStep(-1);
      if (a2 === 'done') return qComplete();
      if (a2 === 'resch') { var r = D.getElementById('r136QRe'); if (r) r.hidden = !r.hidden; return; }
      if (a2 === 'fold') { QOPEN = !QOPEN; drawQ(); return; }
      if (a2 === 'del') { var t0 = qTask(); if (t0) { var all = tasks(), i = all.indexOf(t0); if (i >= 0) all.splice(i, 1); save(); } Q.ids.splice(Q.i, 1); drawQ(); redraw(); return; }
    }
    var due = el.closest('[data-r136due]');
    if (due) { var t1 = qTask(); if (t1) { t1.due = due.getAttribute('data-r136due'); t1.edited = true; save(); toast(t1.due ? 'Moved to ' + fmtShort(t1.due) : 'Due date cleared'); } qStep(1); redraw(); return; }
    var mdue = el.closest('[data-r136mdue]');
    if (mdue) { e.preventDefault(); var box = mdue.closest('.tk-modal, .fu-ov, form, div'), inp = box && box.querySelector('input[type="date"]'); if (inp) { inp.value = mdue.getAttribute('data-r136mdue'); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); } return; }
    var tab = el.closest('[data-r136tab]');
    if (tab) {
      var dv = el.closest('[data-r136delv]');
      if (dv) { e.preventDefault(); e.stopPropagation(); var vs = cfg().views.slice(); vs.splice(+dv.getAttribute('data-r136delv'), 1); setCfg('views', vs); setCfg('tab', 'all'); paint(); return; }
      setCfg('tab', tab.getAttribute('data-r136tab')); paint(); return;
    }
    var b = el.closest('[data-r136]'); if (!b) return;
    var a = b.getAttribute('data-r136');
    if (a === 'start') { e.preventDefault(); return startQueue(shownIds()); }
    if (a === 'board') { e.preventDefault(); setCfg('board', !cfg().board); paint(); return; }
    if (a === 'export') { e.preventDefault(); return void exportCsv(); }
    if (a === 'saveview') { e.preventDefault(); return saveView(); }
    if (a === 'rec') {
      e.preventDefault(); var card = b.closest('.tk-card'), t2 = tasks().filter(function (x) { return x.id === card.getAttribute('data-id'); })[0]; if (!t2) return;
      var sh = D.createElement('div'); sh.className = 'r136-ov'; sh.id = 'r136Rec';
      sh.innerHTML = '<div class="r136-sheet">' + recordHtml(t2) + '<button type="button" class="r136-b" data-r136="recclose">Close</button></div>';
      D.body.appendChild(sh); return;
    }
    if (a === 'recclose') { var s2 = D.getElementById('r136Rec'); if (s2) s2.remove(); return; }
  });
  // type selector on a row, and board "columns by"
  D.addEventListener('change', function (e) {
    var s = e.target;
    if (s.getAttribute && s.getAttribute('data-r136') === 'type') {
      var card = s.closest('.tk-card'), t = tasks().filter(function (x) { return x.id === card.getAttribute('data-id'); })[0];
      if (t) { t.type = s.value; t.edited = true; save(); redraw(); toast('Type set to ' + typeName(t.type)); }
    }
    if (s.getAttribute && s.getAttribute('data-r136') === 'boardby') { setCfg('boardBy', s.value); paint(); }
  });
  // outcome after a tick in the list (script-06 handled the click first)
  D.addEventListener('click', function (e) {
    if (Q) return;
    var t0 = e.target.closest && e.target.closest('[data-a="toggle"]'); if (!t0 || !cfg().outcome) return;
    var card = t0.closest('.tk-card'); if (!card) return; var id = card.getAttribute('data-id');
    setTimeout(function () { var t = tasks().filter(function (x) { return x.id === id; })[0]; if (t && t.done && !t.outcome) askOutcome(t, null); }, 60);
  });
  // board drag
  D.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.r136-bc'); if (c) try { e.dataTransfer.setData('text/plain', c.getAttribute('data-id')); } catch (x) {} });
  D.addEventListener('dragover', function (e) { if (e.target.closest && e.target.closest('.r136-bcol')) e.preventDefault(); });
  D.addEventListener('drop', function (e) {
    var col = e.target.closest && e.target.closest('.r136-bcol'); if (!col) return; e.preventDefault();
    var id = ''; try { id = e.dataTransfer.getData('text/plain'); } catch (x) {}
    if (id) boardDrop(id, col.getAttribute('data-col'));
  });

  // ---------- keep up with script-06's own re-renders ----------
  function onChange() {
    var v = D.getElementById('tasksView'); if (!v) return;
    if (!v.querySelector('#r136Tabs')) mount(); else { filterList(); decorate(); var b = v.querySelector('#r136Start'); if (b) { var n = shownIds().length; b.textContent = '▶ Start ' + n + ' task' + (n === 1 ? '' : 's'); b.disabled = !n; } }
    var m = D.querySelector('.tk-modal, .fu-ov'); if (m) enhanceModal(m);
  }   // Round 141: one shared page watcher and one shared timer, instead of this module's own
  function boot() {
    var v = D.getElementById('tasksView'); if (!v) return setTimeout(boot, 600);
    mount();
    if (window.hubBus) window.hubBus.on('#tasksView, .tk-modal, .fu-ov', onChange);
    (window.hubSched ? window.hubSched.every.bind(window.hubSched) : setInterval)(5000, function () { if (v.offsetParent && !Q) paint(); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); }); else setTimeout(boot, 400);

  // ---------- Settings switch for the outcome chips ----------
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Task outcome chips', icon: '◎', fn: function () { setCfg('outcome', !cfg().outcome); toast('Outcome chips ' + (cfg().outcome ? 'on' : 'off')); } });

  window.hubR136 = { tabList: tabList, counts: counts, start: startQueue, queue: function () { return Q; }, exportCsv: exportCsv,
    presets: presets, addWorking: addWorking, typeOf: typeOf, isOverdue: isOverdue, board: drawBoard, paint: paint, cfg: cfg, setCfg: setCfg, clean: clean };
})();

;
// ===== Round 137 (part B): the three things R136 left — bulk bar additions, reminder offsets,
// relative presets in the bulk date form, and a Tasks card in Settings. All added on top; nothing changed. =====
(function () {
  'use strict';
  if (window.__r137done) return; window.__r137done = 1;
  var D = document, CK = 'hub_r137_cfg';
  var OFFS = [['0', 'At the time'], ['15', '15 minutes before'], ['60', '1 hour before'], ['1440', '1 day before']];

  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function cfg() { var c = {}; try { c = JSON.parse(lg(CK) || '{}') || {}; } catch (e) {} return { type: c.type || 'todo', off: c.off == null ? '0' : String(c.off), first: c.first || 'table' }; }
  function setCfg(k, v) { var c = cfg(); c[k] = v; ls(CK, JSON.stringify(c)); }
  function R136() { return window.hubR136 || null; }
  function api() { return window.hubTasks && window.hubTasks.all ? window.hubTasks : null; }
  function tasks() { var a = api(); return a ? a.all() : []; }
  function save() { var a = api(); if (a) a.save(); }
  function redraw() { var a = api(); if (a) a.render(); var r = R136(); if (r) r.paint(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { var d = D.createElement('div'); d.className = 'r136-toast'; d.textContent = m; D.body.appendChild(d); setTimeout(function () { d.remove(); }, 2400); }
  function offLabel(v) { var x = OFFS.filter(function (o) { return o[0] === String(v); })[0]; return x ? x[1] : 'At the time'; }

  // selection is read from the page, so script-06 keeps full ownership of its own list
  function picked() {
    return Array.prototype.map.call(D.querySelectorAll('#tkList .tk-card.bk-picked, #tkList .tk-sel:checked'), function (n) {
      var c = n.closest ? (n.closest('.tk-card') || n) : n; return c.getAttribute('data-id');
    }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
  }
  function chosen() { var ids = {}; picked().forEach(function (i) { ids[i] = 1; }); return tasks().filter(function (t) { return ids[t.id]; }); }

  // ---------- B1: four more buttons on the bulk bar ----------
  function addBulk() {
    var bar = D.getElementById('tkBulk'); if (!bar || bar.querySelector('[data-r137]')) return;
    var html = '<button type="button" data-r137="type">Type</button>' +
      '<button type="button" data-r137="rem">Add a reminder</button>' +
      '<button type="button" data-r137="nodue">Clear due date</button>' +
      '<button type="button" data-r137="allover">Select all overdue</button>';
    var w = D.createElement('span'); w.className = 'r137-bk'; w.innerHTML = html;
    var clear = bar.querySelector('[data-b="clear"]');
    if (clear) bar.insertBefore(w, clear); else bar.appendChild(w);
  }
  function pickBox(title, opts, onPick) {
    var ov = D.createElement('div'); ov.className = 'r136-ov'; ov.id = 'r137Pick';
    ov.innerHTML = '<div class="r136-sheet"><h4>' + esc(title) + '</h4><div class="r137-opts">' +
      opts.map(function (o) { return '<button type="button" data-r137p="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') +
      '</div><button type="button" class="r136-b" data-r137p="__x">Cancel</button></div>';
    D.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r137p]'); if (!b) return;
      var v = b.getAttribute('data-r137p'); ov.remove(); if (v !== '__x') onPick(v);
    });
  }
  function bulk(a) {
    var L = chosen();
    if (a === 'allover') {
      var r = R136(); if (!r) return;
      var over = {}; r.tabList('over').forEach(function (t) { over[t.id] = 1; });
      var n = 0;
      Array.prototype.forEach.call(D.querySelectorAll('#tkList .tk-card'), function (c) {
        var id = c.getAttribute('data-id'), box = c.querySelector('.tk-sel');
        if (over[id] && box && !box.checked) { box.click(); n++; }
      });
      return toast(n ? n + ' overdue task(s) selected' : 'No overdue tasks here');
    }
    if (!L.length) return toast('Select tasks first');
    if (a === 'type') return pickBox('Set the type of ' + L.length + ' task(s)',
      [['todo', '☑ To-do'], ['call', '☎ Call'], ['whatsapp', '💬 WhatsApp'], ['email', '✉ E-mail'], ['ticket', '🎫 Ticket']],
      function (v) { L.forEach(function (t) { t.type = v; t.edited = true; }); save(); redraw(); toast('Type set on ' + L.length); });
    if (a === 'rem') return pickBox('Remind for ' + L.length + ' task(s)', OFFS,
      function (v) { L.forEach(function (t) { if (t.due) { t.remindOff = v; t.remind = typeof t.remind === 'number' ? t.remind : 0; t.edited = true; } }); save(); redraw(); toast('Reminder set: ' + offLabel(v)); });
    if (a === 'nodue') { L.forEach(function (t) { t.due = ''; t.edited = true; }); save(); redraw(); return toast('Due date cleared on ' + L.length); }
  }

  // ---------- B2: the reminder offset shown on a task row ----------
  function markRows() {
    var box = D.getElementById('tkList'); if (!box) return;
    var by = {}; tasks().forEach(function (t) { by[t.id] = t; });
    Array.prototype.forEach.call(box.querySelectorAll('.tk-card'), function (c) {
      var t = by[c.getAttribute('data-id')]; if (!t || t.remindOff == null || c.querySelector('.r137-ro')) return;
      var chips = c.querySelector('.tk-chips'); if (!chips) return;
      var s = D.createElement('span'); s.className = 'tk-chip au r137-ro'; s.textContent = '🔔 ' + offLabel(t.remindOff);
      chips.appendChild(s);
    });
  }

  // ---------- B3: presets in the bulk date form + a reminder row in New / Edit ----------
  function enhanceForm(m) {
    if (!m || m.__r137) return; m.__r137 = 1;
    var date = m.querySelector('input[type="date"]');
    if (date && !m.querySelector('.r136-pre') && R136()) {
      var w = D.createElement('div'); w.className = 'r136-pre';
      w.innerHTML = R136().presets().map(function (p) {
        return '<button type="button" data-r136mdue="' + esc(p[0]) + '"><b>' + esc(p[1]) + '</b></button>';
      }).join('');
      date.parentNode.insertBefore(w, date);
    }
    if (date && !m.querySelector('[data-r137="foff"]')) {
      var l = D.createElement('label'); l.className = 'r136-mt';
      l.innerHTML = 'Remind me <select data-r137="foff">' + OFFS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cfg().off ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
      date.parentNode.appendChild(l);
    }
  }

  // ---------- Settings card ----------
  function cardHtml() {
    var c = cfg();
    return '<h5>Tasks</h5><p class="st6-d">What a new task starts with, and which view opens first.</p>' +
      '<div class="st6-d" style="margin:8px 0 2px">Outcome chips when you complete a task</div><div class="r101-days">' +
      '<button type="button" data-r137s="outcome" data-v="1" class="' + (R136() && R136().cfg().outcome ? 'on' : '') + '">On</button>' +
      '<button type="button" data-r137s="outcome" data-v="0" class="' + (R136() && R136().cfg().outcome ? '' : 'on') + '">Off</button></div>' +
      '<div class="st6-d" style="margin:8px 0 2px">New tasks start as</div><div class="r101-days">' +
      [['todo', 'To-do'], ['call', 'Call'], ['whatsapp', 'WhatsApp'], ['email', 'E-mail'], ['ticket', 'Ticket']].map(function (x) {
        return '<button type="button" data-r137s="type" data-v="' + x[0] + '" class="' + (c.type === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="st6-d" style="margin:8px 0 2px">Reminder offered by default</div><div class="r101-days">' +
      OFFS.map(function (o) { return '<button type="button" data-r137s="off" data-v="' + o[0] + '" class="' + (c.off === o[0] ? 'on' : '') + '">' + o[1].replace(' before', '') + '</button>'; }).join('') + '</div>' +
      '<div class="st6-d" style="margin:8px 0 2px">Tasks opens as</div><div class="r101-days">' +
      '<button type="button" data-r137s="first" data-v="table" class="' + (c.first === 'table' ? 'on' : '') + '">Table</button>' +
      '<button type="button" data-r137s="first" data-v="board" class="' + (c.first === 'board' ? 'on' : '') + '">Board</button></div>';
  }
  function placeCard() {
    var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return;
    var c = D.getElementById('r137Card'); if (c && c.isConnected) return;
    c = D.createElement('section'); c.id = 'r137Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c);
  }

  // ---------- events ----------
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r137]');
    if (b && !/^(foff)$/.test(b.getAttribute('data-r137'))) { e.preventDefault(); return bulk(b.getAttribute('data-r137')); }
    var s = e.target.closest && e.target.closest('[data-r137s]');
    if (s) {
      e.preventDefault(); var k = s.getAttribute('data-r137s'), v = s.getAttribute('data-v');
      if (k === 'outcome') { if (R136()) R136().setCfg('outcome', v === '1'); }
      else setCfg(k, v);
      var card = D.getElementById('r137Card'); if (card) card.innerHTML = cardHtml();
      if (k === 'first' && R136()) { R136().setCfg('board', v === 'board'); R136().paint(); }
    }
  });
  // a new task picks up the default type, and the chosen reminder offset is kept
  D.addEventListener('change', function (e) {
    var sel = e.target; if (!sel.getAttribute) return;
    if (sel.getAttribute('data-r137') === 'foff') { var f = sel.closest('.tk-modal, .fu-ov, form, div'); if (f) f.__r137off = sel.value; }
  });
  function stampNew() {
    var c = cfg(), changed = false;
    tasks().forEach(function (t) { if (t.type == null) { t.type = c.type; changed = true; } });
    if (changed) save();
  }

  function onChange() {
    addBulk(); markRows(); placeCard();
    var m = D.querySelector('.tk-modal, .fu-ov'); if (m) enhanceForm(m);
  }   // Round 141: one shared page watcher and one shared timer, instead of this module's own
  function boot() {
    if (!D.body) return setTimeout(boot, 400);
    if (window.hubBus) window.hubBus.on('#tasksView, .st6-main, .tk-modal, .fu-ov', onChange);
    addBulk(); markRows(); placeCard();
    if (cfg().first === 'board' && R136()) { R136().setCfg('board', true); }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 600); }); else setTimeout(boot, 600);

  window.hubR137 = { cfg: cfg, setCfg: setCfg, bulk: bulk, picked: picked, offLabel: offLabel, offs: OFFS, card: cardHtml, stampNew: stampNew, addBulk: addBulk, markRows: markRows };
})();
