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
