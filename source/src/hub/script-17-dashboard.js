// ===== Dashboard: today, pipeline, win rate, MRR, renewals, follow-ups, lost reasons, daily + weekly report =====
(function () {
  'use strict';
  var L = window.hubLib, esc = L.esc, num = L.num, money = L.money, $ = function (i) { return document.getElementById(i); };
  var P = { day: L.today() };
  function pad(n) { return String(n).padStart(2, '0'); }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(k, n) { var d = new Date(k + 'T00:00:00'); d.setDate(d.getDate() + n); return key(d); }
  function inRange(k, a, b) { return k >= a && k <= b; }
  function dayStats(k) {
    var o = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0, stages: {}, notes: [] };
    try { var d = readDays()[k], hs = (d && d.hours) || {}; Object.keys(hs).forEach(function (h) { var x = hs[h] || {}; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (f) { o[f] += (x[f] || []).length; }); (x.tasks || []).forEach(function (t) { if (t && t.stage) o.stages[t.stage] = (o.stages[t.stage] || 0) + 1; if (t && (t.notes || t.deal)) o.notes.push((t.deal || t.number || '') + (t.stage ? ' [' + t.stage + ']' : '') + (t.notes ? ': ' + t.notes : '')); }); }); try { o.tickets = window.hubTk.n(hs); } catch (e2) {} } catch (e) {}
    return o;
  }
  function range(a, b) { var s = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0, stages: {}, notes: [] }, k = a; while (k <= b) { var x = dayStats(k); ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (f) { s[f] += x[f]; }); Object.keys(x.stages).forEach(function (g) { s.stages[g] = (s.stages[g] || 0) + x.stages[g]; }); x.notes.forEach(function (n) { s.notes.push(k + ' · ' + n); }); k = addDays(k, 1); } return s; }
  function data() {
    var t = L.today(), wk = addDays(t, -6), mo = t.slice(0, 8) + '01', R = null, deals = [], lost = { list: [], won: [] };
    try { R = window.hubDeals.deals(); deals = R.list; } catch (e) {}
    try { lost = window.hubLost.entries(); } catch (e) {}
    var stages = {}; deals.forEach(function (d) { var s = d.stage || 'No stage'; stages[s] = (stages[s] || 0) + 1; });
    var won = lost.won || [], lostL = lost.list.filter(function (e) { return e.kind === 'lost'; }), churn = lost.list.filter(function (e) { return e.kind === 'churn'; });
    try { won = window.hubLib.wonDeals() || won; } catch (e) {}                                   // Round 139: one entry per customer, tracker row or Closed Won All stage
    var lostD = lostL; try { lostD = window.hubLib.lostDeals(lostL) || lostL; } catch (e) {}       // Round 139: the rate divides deals by deals
    function cnt(a, f, g) { return a.filter(function (e) { return inRange(e.day, f, g); }).length; }
    var wm = cnt(won, mo, t), lm = cnt(lostL, mo, t), ww = cnt(won, wk, t), lw = cnt(lostL, wk, t);
    var lmD = cnt(lostD, mo, t), lwD = cnt(lostD, wk, t);
    var wonSplit = { all: won.length, rows: won.filter(function (x) { return !x.stageOnly; }).length, stage: won.filter(function (x) { return !!x.stageOnly; }).length };
    var rate = function (w, l) { return w + l ? Math.round(100 * w / (w + l)) + '%' : '–'; };
    var mrr = 0, ren = [], fol = [], t30 = addDays(t, 30);
    deals.forEach(function (d) {
      mrr += (function () { var p = num(d.price); if (!p || d.stage !== 'Closed Won All') return 0; return d.billing === 'Annual' ? p / 12 : d.billing === 'Biannual' ? p / 6 : p; })();
      var m = d.meta || {}, r = m.renewal || (m.start && d.billing ? (function () { var x = new Date(m.start + 'T00:00:00'); x.setMonth(x.getMonth() + (d.billing === 'Annual' ? 12 : d.billing === 'Biannual' ? 6 : 1)); return key(x); })() : '');
      if (r && r <= t30) ren.push({ d: d, r: r }); if (m.follow && m.follow <= t) fol.push({ d: d, f: m.follow, n: m.followNote });
    });
    try { (window.hubRenew ? window.hubRenew.all() : []).forEach(function (x) { if (x.due <= t30 && !ren.some(function (y) { return y.d.name && y.d.name.toLowerCase() === String(x.name).toLowerCase(); })) ren.push({ d: { key: 'won|' + x.id, name: x.name, price: x.price }, r: x.due }); }); } catch (e) {}
    ren.sort(function (a, b) { return a.r < b.r ? -1 : 1; }); fol.sort(function (a, b) { return a.f < b.f ? -1 : 1; });
    var reasons = {}; lostL.forEach(function (e) { var r = e.reason || 'No reason'; reasons[r] = (reasons[r] || 0) + 1; });
    var tk = []; try { tk = (JSON.parse(localStorage.getItem('tickets_v1')) || {}).tickets || []; } catch (e) {}
    var today = dayStats(t);
    return { t: t, today: today, stages: stages, wm: wm, lm: lm, ww: ww, lw: lw, rm: rate(wm, lmD), rw: rate(ww, lwD), rall: rate(won.length, lostD.length), wonSplit: wonSplit,   /* Round 139 */ mrr: mrr, ren: ren, fol: fol, reasons: reasons, churn: churn.length, openT: tk.filter(function (x) { return !x.closed; }).length, total: deals.length };
  }
  // Today / Needs attention (read-only: counts and links to the existing sections)
  function attention(D) {
    var t = D.t, tasks = []; try { tasks = (JSON.parse(localStorage.getItem('followTasks_v1')) || {}).tasks || []; } catch (e) {}
    var open = tasks.filter(function (x) { return !x.done; }), od = open.filter(function (x) { return x.due && x.due < t; }), td = open.filter(function (x) { return x.due === t; });
    var rows = od.sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 4).map(function (x) { return '<div class="db-att-r" data-a="goto" data-k="tasks"><span class="db-att-c od">Overdue</span><b>' + esc(x.title || 'Task') + '</b><i>' + esc(x.due) + '</i></div>'; })
      .concat(D.fol.slice(0, 3).map(function (x) { return '<div class="db-att-r" data-a="goto" data-k="dealboard"><span class="db-att-c">Follow-up</span><b>' + esc(x.d.name || (x.d.numbers && x.d.numbers[0]) || 'Deal') + '</b><i>' + esc(x.f) + '</i></div>'; }));
    function cell(n, l, k, hot) { return '<div class="db-att-n' + (hot && n ? ' hot' : '') + '" data-a="goto" data-k="' + k + '"><b>' + n + '</b><span>' + l + '</span></div>'; }
    return '<div class="db-card db-att"><h3>Today / Needs attention</h3><div class="db-att-g">' + cell(od.length, 'Tasks overdue', 'tasks', 1) + cell(td.length, 'Tasks due today', 'tasks') + cell(D.fol.length, 'Follow-ups due', 'dealboard', 1) + cell(D.openT, 'Open tickets', 'tickets', 1) + '</div>' +
      (rows.length ? '<div class="db-att-l">' + rows.join('') + '</div>' : '<div class="tc-note">Nothing needs attention right now.</div>') + '</div>';
  }
  // Round 139: where the won number comes from, so the two definitions can never drift silently again
  function wonTip(D) { var w = D.wonSplit || {}; return 'All time: ' + (w.all || 0) + ' won \u00b7 ' + (w.rows || 0) + ' from the Won Deals page \u00b7 ' + (w.stage || 0) + ' stage only (Closed Won All with no Won Deals row)'; }
  function tile(v, l, c, tip) { return '<div class="db-tile"' + (tip ? ' title="' + esc(tip) + '"' : '') + '><b' + (c ? ' style="color:var(--accent)"' : '') + '>' + v + '</b><span>' + esc(l) + '</span></div>'; }   // Round 139: a tile can say where its number comes from
  function reportText(k, kind) {
    var a = kind === 'week' ? addDays(k, -6) : k, s = range(a, k), ls = [(kind === 'week' ? 'Weekly Report — ' + a + ' to ' + k : 'Daily Report — ' + k), '', 'Tasks: ' + s.tasks, 'Calls: ' + s.calls, 'WhatsApp: ' + s.whatsapp, 'Tickets attended: ' + s.tickets, 'Other: ' + s.other, ''];
    var st = Object.keys(s.stages); if (st.length) { ls.push('Deal stages logged'); st.forEach(function (g) { ls.push('  ' + g + ': ' + s.stages[g]); }); ls.push(''); }
    if (s.notes.length) { ls.push('Notes'); s.notes.forEach(function (n) { ls.push('  ' + n); }); }
    return ls.join('\n');
  }
  function render() {
    var v = $('dbMain'); if (!v) return; var D = data(), t = D.today, max = Math.max.apply(null, [1].concat(Object.keys(D.stages).map(function (k) { return D.stages[k]; }))), rmax = Math.max.apply(null, [1].concat(Object.keys(D.reasons).map(function (k) { return D.reasons[k]; })));
    v.innerHTML = '<div class="tc-wrap"><div class="tc-head"><h1>Dashboard</h1><div class="tc-sub2">Live from Day End, Deals, Lost Deals and Tickets · ' + esc(D.t) + '</div></div>' + attention(D) +
      '<div class="db-sec">Today</div><div class="db-tiles">' + tile(t.calls, 'Calls today') + tile(t.tasks, 'Tasks today') + tile(t.whatsapp, 'WhatsApp today') + tile(t.tickets, 'Tickets attended today') + tile(D.total, 'Deals') + tile(D.openT, 'Open tickets', D.openT ? '#f5b942' : '') + tile(D.fol.length, 'Follow-ups due', D.fol.length ? '#ef5b5b' : '') + tile('$' + money(D.mrr), 'MRR (won deals)') + '</div>' +
      '<div class="db-sec">Results</div><div class="db-tiles">' + tile(D.ww, 'Won, last 7 days', '#3ecf8e', wonTip(D)) + tile(D.lw, 'Lost, last 7 days', '#ef5b5b') + tile(D.wm, 'Won this month', '#3ecf8e', wonTip(D)) + tile(D.lm, 'Lost this month', '#ef5b5b') + tile(D.rw, 'Win rate, 7 days') + tile(D.rm, 'Win rate, month') + tile(D.rall, 'Win rate, all time') + tile(D.churn, 'Churn') + '</div>' +
      '<div class="db-sec">Pipeline and follow-up</div><div class="db-two"><div class="db-card"><h3>Deals per stage</h3>' + (Object.keys(D.stages).length ? Object.keys(D.stages).sort(function (a, b) { return D.stages[b] - D.stages[a]; }).map(function (k) { return '<div class="db-bar"><span>' + esc(k) + '</span><i style="width:' + Math.round(100 * D.stages[k] / max) + '%"></i><b>' + D.stages[k] + '</b></div>'; }).join('') : '<div class="tc-note">No deals yet.</div>') + '</div>' +
      '<div class="db-card"><h3>Lost reasons</h3>' + (Object.keys(D.reasons).length ? Object.keys(D.reasons).sort(function (a, b) { return D.reasons[b] - D.reasons[a]; }).map(function (k) { return '<div class="db-bar"><span>' + esc(k) + '</span><i style="width:' + Math.round(100 * D.reasons[k] / rmax) + '%"></i><b>' + D.reasons[k] + '</b></div>'; }).join('') + '<div class="tc-note">Churn is counted separately: ' + D.churn + '.</div>' : '<div class="tc-note">No lost deals yet. Churn: ' + D.churn + '.</div>') + '<div class="tc-tools"><button type="button" data-a="lostxlsx">Export Excel</button><button type="button" data-a="lostcopy">Copy</button></div></div></div>' +
      '<div class="db-two"><div class="db-card"><h3>Follow-ups due (' + D.fol.length + ')</h3>' + (D.fol.length ? D.fol.slice(0, 12).map(function (x) { return '<div class="dl-li" data-a="opendeal" data-key="' + esc(x.d.key) + '" style="cursor:pointer"><b>' + esc(x.d.name || x.d.numbers[0] || '') + '</b> <i>' + esc(x.f) + (x.n ? ' · ' + esc(x.n) : '') + '</i></div>'; }).join('') : '<div class="tc-note">Nothing due. Set a follow-up date on a deal record.</div>') + '</div>' +
      '<div class="db-card"><h3>Renewals in 30 days or overdue (' + D.ren.length + ')</h3>' + (D.ren.length ? D.ren.slice(0, 12).map(function (x) { return '<div class="dl-li" data-a="opendeal" data-key="' + esc(x.d.key) + '" style="cursor:pointer"><b>' + esc(x.d.name || '') + '</b> <i>' + esc(x.r) + (x.d.price ? ' · $' + esc(x.d.price) : '') + '</i></div>'; }).join('') : '<div class="tc-note">None. Add a start date (or renewal date) on a won deal.</div>') + '</div></div>' +
      '<div class="db-card"><h3>Daily and weekly report</h3><div class="tc-tools"><input type="date" id="dbDay" value="' + esc(P.day) + '"><button type="button" data-a="rcopy" data-k="day">Copy daily</button><button type="button" data-a="rhtml" data-k="day">Download daily</button><button type="button" data-a="rxlsx" data-k="day">Excel daily</button><button type="button" data-a="rcopy" data-k="week">Copy weekly</button><button type="button" data-a="rhtml" data-k="week">Download weekly</button><button type="button" data-a="rxlsx" data-k="week">Excel weekly</button></div><pre class="db-pre">' + esc(reportText(P.day, 'day')) + '</pre></div></div>';
  }
  var _render = render;
  render = function () {
    _render();
    if (!P.anim) return; P.anim = false;
    try {
      if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      Array.prototype.forEach.call(document.querySelectorAll('#dbMain .db-tile b,#dbMain .db-att-n b'), function (el) {
        var t = el.textContent.trim(); if (!/^\d+$/.test(t) || +t < 1) return; var n = +t, t0 = null;
        function step(ts) { if (t0 == null) t0 = ts; var k = Math.min(1, (ts - t0) / 650), e = 1 - Math.pow(1 - k, 3); el.textContent = k >= 1 ? String(n) : String(Math.round(n * e)); if (k < 1) requestAnimationFrame(step); }
        el.textContent = '0'; requestAnimationFrame(step);
      });
    } catch (e) {}
  };
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), k = b.getAttribute('data-k');
    if (a === 'goto') { window.hubShow(k); return; }
    if (a === 'opendeal' && String(b.getAttribute('data-key')).indexOf('won|') === 0) { window.hubShow('deals'); }
    else if (a === 'opendeal') { window.hubShow('dealboard'); setTimeout(function () { window.hubDeals.open(b.getAttribute('data-key')); }, 250); }
    else if (a === 'rcopy') L.copy(reportText(P.day, k), 'Report copied');
    else if (a === 'rhtml') L.download(k + '-report-' + P.day + '.html', L.reportHtml(k === 'week' ? 'Weekly Report' : 'Daily Report', P.day, reportText(P.day, k)), 'text/html;charset=utf-8');
    else if (a === 'rxlsx') { var s = range(k === 'week' ? addDays(P.day, -6) : P.day, P.day), rows = [['Metric', 'Count'], ['Tasks', s.tasks], ['Calls', s.calls], ['WhatsApp', s.whatsapp], ['Tickets attended', s.tickets], ['Other', s.other], ['', ''], ['Stage logged', 'Count']].concat(Object.keys(s.stages).map(function (g) { return [g, s.stages[g]]; })).concat([['', ''], ['Notes', '']]).concat(s.notes.map(function (n) { return [n, '']; })); var bl = L.xlsx(rows, [60, 12]); if (bl) L.download(k + '-report-' + P.day + '.xlsx', bl); }
    else if (a === 'lostcopy' || a === 'lostxlsx') { var D = data(), rows2 = [['Reason', 'Count']].concat(Object.keys(D.reasons).map(function (r) { return [r, D.reasons[r]]; })).concat([['Churn', D.churn]]); if (a === 'lostcopy') L.copy(rows2.map(function (r) { return r.join(': '); }).join('\n'), 'Copied'); else { var bl2 = L.xlsx(rows2, [34, 10]); if (bl2) L.download('lost-reasons-' + L.today() + '.xlsx', bl2); } }
  }
  var CSS = '#dashView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 80px;font-family:inherit;-webkit-overflow-scrolling:touch}#dashView *{box-sizing:border-box}.db-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px}.db-tile{background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}.db-tile b{font-size:1.5rem}.db-tile span{font-size:.74rem;opacity:.7}.db-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-bottom:12px}.db-card{background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:14px;margin-bottom:12px}.db-two .db-card{margin:0}.db-card h3{margin:0 0 10px;font-size:.95rem}.db-bar{display:grid;grid-template-columns:minmax(90px,1.2fr) 2fr 30px;align-items:center;gap:8px;font-size:.78rem;margin:5px 0}.db-bar i{display:block;height:8px;border-radius:99px;background:linear-gradient(90deg,var(--accent),rgba(var(--accent-rgb),.4))}.db-bar b{text-align:right}.db-pre{white-space:pre-wrap;font-family:ui-monospace,Menlo,monospace;font-size:.78rem;opacity:.9;margin:10px 0 0;max-height:260px;overflow:auto}@media(max-width:640px){#dashView{padding:12px 12px 90px}.db-tiles{grid-template-columns:repeat(2,1fr)}}';
  function init() {
    var v = $('dashView'); if (!v) return;
    if (!$('dbStyle')) { var s = document.createElement('style'); s.id = 'dbStyle'; s.textContent = CSS; document.head.appendChild(s); }
    v.innerHTML = '<div id="dbMain"></div>'; v.addEventListener('click', onClick);
    v.addEventListener('change', function (e) { if (e.target.id === 'dbDay' && e.target.value) { P.day = e.target.value; render(); } });
    var prev = window.hubShow;
    window.hubShow = function (w) {
      if (w === 'dashboard') {
        try { syncNow(current); } catch (e) {}
        ['fDay', 'fDeals', 'crmView', 'tasksView', 'lostView', 'ticketsView', 'dealsView', 'ldQa', 'tcQa', 'dlQa'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        v.style.display = 'block'; current = 'dashboard';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'dashboard'); });
        P.anim = true; render(); return;
      }
      v.style.display = 'none'; return prev.apply(this, arguments);
    };
    window.hubDash = { render: render, data: data, report: reportText };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// ===== Dashboard drill-down: every tile, stage bar and reason opens a list popup =====
(function () {
  'use strict';
  var L = window.hubLib, K = function () { return window.hubKit; };
  function pad(n) { return String(n).padStart(2, '0'); }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(k, n) { var d = new Date(k + 'T00:00:00'); d.setDate(d.getDate() + n); return key(d); }
  function dayItems(f) {
    var out = [], t = L.today();
    try { var d = readDays()[t], hs = (d && d.hours) || {}; Object.keys(hs).sort().forEach(function (h) { ((hs[h] || {})[f] || []).forEach(function (x) {
      var main, sub = '', note = '';
      if (typeof x === 'string') { var m = x.match(/^\s*(\+?\d[\d\s().+-]{4,}?)\s*:\s*([\s\S]*)$/); if (m) { main = m[2].split(',')[0].trim() || m[1].trim(); sub = m[1].trim(); note = m[2].trim(); } else { main = x.trim(); } }
      else { x = x || {}; main = x.deal || x.number || x.title || x.text || x.notes || ''; sub = [x.number, x.stage].filter(Boolean).join(' · '); note = x.notes || ''; }
      out.push({ main: main || '(blank entry)', sub: sub, note: note, side: h });
    }); }); } catch (e) {}
    return out;
  }
  function dealRow(d) { return { main: d.name || (d.numbers && d.numbers[0]) || d.email || '(no name)', sub: [d.numbers && d.numbers[0], d.stage].filter(Boolean).join(' · '), side: d.price ? '$' + d.price : '', note: d.billing || '', go: function () { if (String(d.key).indexOf('won|') === 0) return window.hubShow('deals'); window.hubShow('dealboard'); setTimeout(function () { try { window.hubDeals.open(d.key); } catch (e) {} }, 250); } }; }
  function entRow(e) { return { main: e.name || e.deal || e.number || String(e.notes || '').slice(0, 40) || '(no name)', sub: [e.reason, e.plan].filter(Boolean).join(' \u00b7 '), side: e.day || '', note: e.notes || '', chip: e.stageOnly ? 'stage only' : '' }; }   // Round 139: a won entry with no Won Deals row says so
  function between(list, a, b) { return list.filter(function (e) { return e.day >= a && e.day <= b; }); }
  function build(label, ctx) {
    var D = window.hubDash.data(), t = D.t, wk = addDays(t, -6), mo = t.slice(0, 8) + '01', deals = [], ent = { list: [], won: [] };
    try { deals = window.hubDeals.deals().list; } catch (e) {} try { ent = window.hubLost.entries(); } catch (e) {}
    var lost = ent.list.filter(function (e) { return e.kind === 'lost'; }), churn = ent.list.filter(function (e) { return e.kind === 'churn'; }), won = ent.won || [];
    try { won = window.hubLib.wonDeals() || won; } catch (e) {}                                   // Round 139: the drill-down list must match the tile
    try { lost = window.hubLib.lostDeals(lost) || lost; } catch (e) {}
    var m = {
      'Calls today': function () { return dayItems('calls'); }, 'Tasks today': function () { return dayItems('tasks'); }, 'WhatsApp today': function () { return dayItems('whatsapp'); }, 'Tickets attended today': function () { return dayItems('tickets'); },
      'Deals': function () { return deals.map(dealRow); },
      'Open tickets': function () { var tk = []; try { tk = (JSON.parse(localStorage.getItem('tickets_v1')) || {}).tickets || []; } catch (e) {} return tk.filter(function (x) { return !x.closed; }).map(function (x) { return { main: x.title || x.deal || x.number || '(ticket)', sub: x.number || '', note: x.notes || x.description || '', side: x.day || '' }; }); },
      'Follow-ups due': function () { return D.fol.map(function (x) { var r = dealRow(x.d); r.side = x.f; r.note = x.n || ''; return r; }); },
      'MRR (won deals)': function () { return deals.filter(function (d) { return d.stage === 'Closed Won All' && d.price; }).map(dealRow); },
      'Won, last 7 days': function () { return between(won, wk, t).map(entRow); }, 'Won this month': function () { return between(won, mo, t).map(entRow); },
      'Lost, last 7 days': function () { return between(lost, wk, t).map(entRow); }, 'Lost this month': function () { return between(lost, mo, t).map(entRow); },
      'Win rate, 7 days': function () { return between(won, wk, t).map(function (e) { var r = entRow(e); r.chip = 'Won'; return r; }).concat(between(lost, wk, t).map(function (e) { var r = entRow(e); r.chip = 'Lost'; return r; })); },
      'Win rate, month': function () { return between(won, mo, t).map(function (e) { var r = entRow(e); r.chip = 'Won'; return r; }).concat(between(lost, mo, t).map(function (e) { var r = entRow(e); r.chip = 'Lost'; return r; })); },
      'Win rate, all time': function () { return won.map(function (e) { var r = entRow(e); r.chip = 'Won'; return r; }).concat(lost.map(function (e) { var r = entRow(e); r.chip = 'Lost'; return r; })); },
      'Churn': function () { return churn.map(entRow); }
    };
    if (ctx === 'Deals per stage') return function () { return deals.filter(function (d) { return (d.stage || 'No stage') === label; }).map(dealRow); };
    if (ctx === 'Lost reasons') return function () { return lost.filter(function (e) { return (e.reason || 'No reason') === label; }).map(entRow); };
    if (ctx && ctx.indexOf('Renewals') === 0) return function () { return D.ren.map(function (x) { var r = dealRow(x.d); r.side = x.r; return r; }); };
    return m[label];
  }
  function init() {
    var v = document.getElementById('dashView'); if (!v) return;
    v.addEventListener('click', function (e) {
      if (e.target.closest('[data-a],input,button,a')) return;
      var tile = e.target.closest('.db-tile'), bar = e.target.closest('.db-bar'), card = e.target.closest('.db-card'), label, ctx;
      if (tile) label = tile.querySelector('span').textContent;
      else if (bar) { label = bar.querySelector('span').textContent; ctx = (card.querySelector('h3') || {}).textContent; }
      else return;
      var f = build(label, ctx); if (!f || !K() || !K().listPopup) return;
      K().listPopup({ title: label, sub: ctx || window.hubDash.data().t, rows: f(), empty: 'Nothing here yet.' });
    });
    var css = document.createElement('style'); css.textContent = '.db-tile,.db-bar{cursor:pointer}.db-tile:hover{border-color:var(--accent,#c0392b)}'; document.head.appendChild(css);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); }); else setTimeout(init, 0);
})();
