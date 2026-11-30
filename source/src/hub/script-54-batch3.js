// ===== Round 34: command palette (Ctrl+K), bulk assign / follow-up / log on selected deals, daily start screen, paste-list + CSV import, recurring tasks, home-screen shortcuts =====
(function () {
  'use strict';
  if (window.__hubB3) return; window.__hubB3 = true;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) { try { window.hubKit.toast(m); } catch (x) {} } }
  function deals() { try { return window.hubDeals.deals().list || []; } catch (e) { return []; } }
  var items = window.hubToolsItems = window.hubToolsItems || [];

  // ---------- generic modal (same look as the other tools) ----------
  var M = null;
  function close() { if (M) { M.remove(); M = null; } }
  function modal(title, body) { close(); M = document.createElement('div'); M.className = 'ef-ov'; M.innerHTML = '<div class="ef-box"><div class="ef-h"><b>' + esc(title) + '</b><button type="button" class="ef-x" data-b3="close" aria-label="Close">×</button></div><div class="ef-b">' + body + '</div></div>'; document.body.appendChild(M); M.addEventListener('mousedown', function (e) { if (e.target === M) close(); }); M.addEventListener('click', function (e) { if (e.target.closest('[data-b3=close]')) close(); }); return M; }

  // ---------- command palette ----------
  var CMDS = [['Today', function () { window.hubEff2.today(); }], ['Call-back queue', function () { window.hubEff2.queue(); }], ['Pipeline & insights', function () { window.hubIns.open(); }], ['Follow-ups & goals', function () { window.hubEff.dashboard(); }], ['Day End Report', function () { window.hubShow('day'); }], ['Dashboard', function () { window.hubShow('dashboard'); }], ['Analytics', function () { window.hubShow('analytics'); }], ['Deals board', function () { window.hubShow('dealboard'); }], ['Tasks', function () { window.hubShow('tasks'); }], ['Tickets', function () { window.hubShow('tickets'); }], ['HR & Time', function () { window.hubHR.open(); }], ['Weekly schedule', function () { window.hubHR.open('sched'); }], ['Salary slips', function () { window.hubHR.open('slips'); }], ['Paste a list of deals', function () { pasteList(); }], ['Import deals from CSV', function () { importCsv(); }], ['Recurring tasks', function () { recurring(); }]];
  function palette() {
    var m = modal('Jump to…', '<input class="b3-q" type="search" placeholder="Type a deal, ticket, note or a command" autofocus><div class="b3-res"></div>'), q = m.querySelector('.b3-q'), res = m.querySelector('.b3-res'), L = deals(), sel = 0, rows = [];
    function draw() {
      var s = q.value.trim().toLowerCase(); rows = [];
      CMDS.forEach(function (c) { if (!s || c[0].toLowerCase().indexOf(s) >= 0) rows.push({ t: c[0], sub: 'Go to', fn: c[1] }); });
      if (s.length >= 2) L.forEach(function (d) { var hay = (d.name + ' ' + (d.entries || []).map(function (e) { return e.notes; }).join(' ')).toLowerCase(); if (hay.indexOf(s) >= 0) rows.push({ t: d.name || 'Deal', sub: (d.stage || 'No stage'), fn: function () { window.hubDeals.open(d.key); } }); });
      rows = rows.slice(0, 40); sel = Math.min(sel, Math.max(0, rows.length - 1));
      res.innerHTML = rows.length ? rows.map(function (r, i) { return '<button type="button" class="b3-r' + (i === sel ? ' on' : '') + '" data-i="' + i + '"><b>' + esc(r.t) + '</b><i>' + esc(r.sub) + '</i></button>'; }).join('') : '<p class="ef-e">Nothing found.</p>';
    }
    function go(i) { var r = rows[i]; if (!r) return; close(); setTimeout(function () { try { r.fn(); } catch (e) {} }, 30); }
    q.addEventListener('input', function () { sel = 0; draw(); }); res.addEventListener('click', function (e) { var b = e.target.closest('.b3-r'); if (b) go(+b.getAttribute('data-i')); });
    q.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, rows.length - 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') { go(sel); } else if (e.key === 'Escape') close(); });
    draw(); setTimeout(function () { q.focus(); }, 30);
  }
  document.addEventListener('keydown', function (e) { if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'j') { e.preventDefault(); palette(); } });
  items.push({ label: 'Jump to… commands (Alt+J)', icon: '↪', fn: palette });

  // ---------- bulk tools on selected deals (list view) ----------
  function selKeys() { return Array.prototype.map.call(document.querySelectorAll('#dealsView input[data-a=sel]:checked'), function (c) { return c.getAttribute('data-key'); }).filter(Boolean); }
  function bulkBar() {
    var bar = document.querySelector('#dealsView .dl-bulk'); if (!bar || bar.querySelector('.b3-bulk')) return;
    var names = []; try { names = window.hubOwners.names(); } catch (e) {}
    var w = document.createElement('span'); w.className = 'b3-bulk';
    w.innerHTML = '<select data-b3b="owner"><option value="">Assign owner…</option>' + names.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '<option value="__none">Unassign</option></select><label class="b3-fu">Follow-up <input type="date" data-b3b="fu"></label><button type="button" data-b3b="log">Log call</button><button type="button" data-b3b="noans">No answer · tomorrow</button>';
    bar.insertBefore(w, bar.querySelector('[data-a=bulkclear]') || null);
  }
  document.addEventListener('change', function (e) {
    var t = e.target; var k = t && t.getAttribute && t.getAttribute('data-b3b'); if (!k) return; var keys = selKeys(); if (!keys.length) return;
    if (k === 'owner' && t.value) { keys.forEach(function (key) { try { window.hubOwners.set('d', key, t.value === '__none' ? '' : t.value); } catch (x) {} }); try { window.hubViews.apply(); } catch (x) {} toast((t.value === '__none' ? 'Unassigned ' : 'Assigned to ' + t.value + ': ') + keys.length + ' deal' + (keys.length === 1 ? '' : 's')); t.value = ''; }
    if (k === 'fu' && t.value) { keys.forEach(function (key) { try { window.hubDeals.setFollow(key, t.value, ''); } catch (x) {} }); toast('Follow-up set for ' + keys.length + ' deal' + (keys.length === 1 ? '' : 's')); }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-b3b=log],[data-b3b=noans]'); if (!b) return; var keys = selKeys(), now = pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()), tm = new Date(); tm.setDate(tm.getDate() + 1);
    keys.forEach(function (key) { try { if (b.getAttribute('data-b3b') === 'log') window.hubDeals.addNote(key, 'Call logged ' + now); else { window.hubDeals.addNote(key, 'No answer ' + now); window.hubDeals.setFollow(key, ymd(tm), ''); } } catch (x) {} }); toast('Updated ' + keys.length + ' deal' + (keys.length === 1 ? '' : 's'));
  });
  new MutationObserver(function () { bulkBar(); }).observe(document.documentElement, { childList: true, subtree: true });

  // ---------- paste a list / import CSV -> deals ----------
  function parseLine(l) {
    var em = (l.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/) || [])[0] || '', rest = em ? l.replace(em, ' ') : l, ph = (rest.match(/(\+?960[\s-]?)?\d{3}[\s-]?\d{4}/) || [])[0] || '';
    rest = rest.replace(ph, ' ').replace(/[,;\t|]+/g, ' ').replace(/\s+/g, ' ').trim(); return { number: ph.trim(), email: em, name: rest.slice(0, 80) };
  }
  function pasteList() {
    var STG = ['Lead', 'Interested', 'Demo Completed', 'Going Live'];
    modal('Paste a list of deals', '<p class="ef-e">One per line. Each line can have a number, a name and an email in any order, for example <b>7771234 Zed Cafe zed@cafe.mv</b>.</p><label class="b3-l">Stage for all<select id="b3St">' + STG.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></label><textarea id="b3Ta" rows="8" placeholder="7771234 Zed Cafe zed@cafe.mv\n9981234 Blue Lagoon"></textarea><div class="ef-a" style="margin-top:8px"><button type="button" id="b3Go">Create deals</button></div><p class="ef-e" id="b3Out"></p>');
    M.querySelector('#b3Go').addEventListener('click', function () {
      var lines = M.querySelector('#b3Ta').value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean), st = M.querySelector('#b3St').value, n = 0, skip = 0, have = {}; deals().forEach(function (d) { (d.numbers || []).forEach(function (x) { have[String(x).replace(/\D/g, '').slice(-7)] = 1; }); });
      lines.forEach(function (l) { var p = parseLine(l); if (!p.number && !p.name && !p.email) { skip++; return; } var dg = p.number.replace(/\D/g, '').slice(-7); if (dg && have[dg]) { skip++; return; } if (dg) have[dg] = 1; try { window.hubDeals.create({ name: p.name || p.number || p.email, number: /^\d{7}$/.test(p.number.replace(/\D/g, '')) ? '+960-' + dg.slice(0, 3) + '-' + dg.slice(3) : p.number, email: p.email, stage: st, quiet: true }); n++; } catch (e) { skip++; } });
      try { window.hubDeals.render(); } catch (e) {} M.querySelector('#b3Out').textContent = 'Created ' + n + ' deal' + (n === 1 ? '' : 's') + (skip ? ' · skipped ' + skip + ' (blank or number already exists)' : ''); toast('Created ' + n + ' deal' + (n === 1 ? '' : 's'));
    });
  }
  function csvRows(t) { var sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',', rows = [], row = [], cur = '', q = false; for (var i = 0; i < t.length; i++) { var c = t[i]; if (q) { if (c === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; } else if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(function (x) { return x.trim(); })) rows.push(row); row = []; } else cur += c; } row.push(cur); if (row.some(function (x) { return x.trim(); })) rows.push(row); return rows; }
  function importCsv() {
    modal('Import deals from CSV', '<p class="ef-e">Choose a .csv file (in Excel: File → Save As → CSV). The first row should be headings such as Name, Number / Phone, Email, Stage, Plan, Notes. Numbers already in Deals are skipped.</p><input type="file" accept=".csv,text/csv" id="b3F"><p class="ef-e" id="b3Out"></p>');
    M.querySelector('#b3F').addEventListener('change', function () {
      var f = this.files && this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () {
        var rows = csvRows(String(r.result).replace(/^﻿/, '')); if (rows.length < 2) { M.querySelector('#b3Out').textContent = 'No rows found.'; return; }
        var h = rows[0].map(function (x) { return x.trim().toLowerCase(); }), ix = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; }, iN = ix(/name|deal|company|business/), iP = ix(/number|phone|mobile|tel/), iE = ix(/mail/), iS = ix(/stage|status/), iPl = ix(/plan/), iNo = ix(/note|remark|comment/), n = 0, skip = 0, have = {};
        deals().forEach(function (d) { (d.numbers || []).forEach(function (x) { have[String(x).replace(/\D/g, '').slice(-7)] = 1; }); });
        rows.slice(1).forEach(function (c) { var g = function (i) { return i >= 0 ? String(c[i] || '').trim() : ''; }, num = g(iP), dg = num.replace(/\D/g, '').slice(-7), nm = g(iN) || num || g(iE); if (!nm) { skip++; return; } if (dg.length >= 7 && have[dg]) { skip++; return; } if (dg.length >= 7) have[dg] = 1; try { window.hubDeals.create({ name: nm, number: /^\d{7}$/.test(num.replace(/\D/g, '')) ? '+960-' + dg.slice(0, 3) + '-' + dg.slice(3) : num, email: g(iE), plan: g(iPl), notes: g(iNo), stage: g(iS) || 'Lead', quiet: true }); n++; } catch (e) { skip++; } });
        try { window.hubDeals.render(); } catch (e) {} M.querySelector('#b3Out').textContent = 'Imported ' + n + ' deal' + (n === 1 ? '' : 's') + (skip ? ' · skipped ' + skip : ''); toast('Imported ' + n + ' deal' + (n === 1 ? '' : 's'));
      }; r.readAsText(f);
    });
  }
  items.push({ label: 'Paste a list of deals', icon: '✎', fn: pasteList }); items.push({ label: 'Import deals from CSV', icon: '⬆', fn: importCsv });

  // ---------- recurring tasks ----------
  function recList() { return ls('hub_recur_v1', []); }
  function dueRecur() {
    if (!window.hubTasksAdd) return; var L = recList(), t = new Date(), k = ymd(t), ch = false;
    L.forEach(function (r) {
      if (r.on === false || r.last === k) return; var hit = r.every === 'daily' || (r.every === 'weekly' && +r.dow === t.getDay()) || (r.every === 'monthly' && +r.dom === t.getDate());
      if (r.every === 'weekdays' && !(window.hubOff && window.hubOff.isOff(t))) hit = true;   // Round 101: every working day (days off skipped) if (!hit) return;
      window.hubTasksAdd({ id: 'rc-' + r.id + '-' + k, title: r.title, notes: 'Repeats ' + r.every, due: k, time: r.time || '', remind: null, priority: r.pri || 'normal', folder: '', created: Date.now(), auto: false, phrase: 'recurring' }); r.last = k; ch = true;
    });
    if (ch) { lw('hub_recur_v1', L); try { window.hubTasksRefresh(); } catch (e) {} }
  }
  function recurring() {
    function draw() {
      var L = recList(), h = '<div class="ef-s"><h4>Your recurring tasks <em>' + L.length + '</em></h4>' + (L.length ? L.map(function (r, i) { return '<div class="ef-row"><div class="ef-m"><b>' + esc(r.title) + '</b><i>' + esc(r.every === 'weekly' ? 'Every ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][r.dow] : r.every === 'monthly' ? 'Monthly on day ' + r.dom : r.every === 'weekdays' ? 'Every weekday' : 'Every day') + (r.time ? ' at ' + esc(r.time) : '') + '</i></div><div class="ef-a"><button type="button" data-rc="del" data-i="' + i + '">Delete</button></div></div>'; }).join('') : '<p class="ef-e">None yet. Tasks are created in Tasks on the day they repeat, when you open the app.</p>') + '</div>' +
        '<div class="ef-s"><h4>Add one</h4><div class="ef-gs" style="flex-direction:column;align-items:stretch"><label>Task<input id="rcT" placeholder="e.g. Check payments" style="width:100%;box-sizing:border-box"></label><label>Repeats<select id="rcE"><option value="daily">Every day</option><option value="weekdays">Every weekday</option><option value="weekly" selected>Every week</option><option value="monthly">Every month</option></select></label><label>Day of week (weekly)<select id="rcD">' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(function (d, i) { return '<option value="' + i + '"' + (i === 1 ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label><label>Day of month (monthly)<input id="rcM" type="number" min="1" max="28" value="1"></label><label>Time (optional)<input id="rcTm" type="time"></label><button type="button" data-rc="add">Add recurring task</button></div></div>';
      modal('Recurring tasks', h);
      M.addEventListener('click', function (e) { var b = e.target.closest('[data-rc]'); if (!b) return; var L2 = recList(); if (b.getAttribute('data-rc') === 'del') { L2.splice(+b.getAttribute('data-i'), 1); lw('hub_recur_v1', L2); draw(); } else { var t = M.querySelector('#rcT').value.trim(); if (!t) { toast('Type the task first'); return; } L2.push({ id: Date.now().toString(36), title: t, every: M.querySelector('#rcE').value, dow: +M.querySelector('#rcD').value, dom: +M.querySelector('#rcM').value || 1, time: M.querySelector('#rcTm').value }); lw('hub_recur_v1', L2); dueRecur(); draw(); toast('Recurring task added'); } });
    }
    draw();
  }
  items.push({ label: 'Recurring tasks', icon: '🔁', fn: recurring });
  setTimeout(dueRecur, 2500); setInterval(dueRecur, 3600000);

  // ---------- daily start screen (once a day) ----------
  setTimeout(function () {
    var k = ymd(new Date()); if (ls('hub_start_day', '') === k) return; if (document.documentElement.classList.contains('hr-lock')) return;
    lw('hub_start_day', k); var t = k, due = 0; deals().forEach(function (d) { var f = d.meta && d.meta.follow; if (f && f <= t) due++; }); if (due) { try { window.hubEff2.today(); } catch (e) {} }
  }, 3500);

  // ---------- home-screen shortcuts: ?go=quick|today|queue|insights|hr|slips ----------
  setTimeout(function () {
    try { var go = new URLSearchParams(location.search).get('go'); if (!go) return; var m = { quick: function () { var q = document.getElementById('hbQuick'); if (q) q.click(); }, today: function () { window.hubEff2.today(); }, queue: function () { window.hubEff2.queue(); }, insights: function () { window.hubIns.open(); }, hr: function () { window.hubHR.open(); }, slips: function () { window.hubHR.open('slips'); }, deals: function () { window.hubShow('dealboard'); } }; if (m[go]) m[go](); } catch (e) {}
  }, 1800);

  var st = document.createElement('style');
  st.textContent = '.b3-q{width:100%;box-sizing:border-box;font:inherit;padding:11px 12px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;margin-bottom:8px}.b3-res{max-height:55vh;overflow:auto}.b3-r{display:flex;justify-content:space-between;gap:10px;align-items:center;width:100%;text-align:left;font:inherit;padding:9px 10px;border-radius:10px;border:0;background:transparent;color:inherit;cursor:pointer}.b3-r i{font-style:normal;font-size:.72rem;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:55%}.b3-r b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.b3-r.on,.b3-r:hover{background:rgba(var(--accent-rgb,225,42,57),.18)}.b3-l{display:flex;flex-direction:column;gap:4px;font-size:.78rem;margin:8px 0}.ef-box textarea,.ef-box select,.ef-box input[type=file]{font:inherit;width:100%;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit}.b3-bulk{display:inline-flex;flex-wrap:wrap;gap:8px;align-items:center}.b3-bulk select,.b3-bulk input,.b3-bulk button{font:inherit;font-size:.78rem;padding:6px 10px;border-radius:9px;border:1px solid var(--line,rgba(255,255,255,.25));background:transparent;color:inherit}.b3-fu{display:inline-flex;gap:6px;align-items:center;font-size:.76rem}.ef-gs select{font:inherit;padding:6px;border-radius:9px;border:1px solid var(--line,#444);background:transparent;color:inherit}';
  document.head.appendChild(st);
  window.hubB3 = { palette: palette, pasteList: pasteList, importCsv: importCsv, recurring: recurring, dueRecur: dueRecur, parseLine: parseLine, csvRows: csvRows };
})();
