
// ===== Analytics: filter anything, pick the chart, save the report =====
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var B, L = window.hubLib;
  var STG = ['', 'Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'], PLANS = ['', 'Free', 'Starter', 'Professional'], BILLS = ['', 'Monthly', 'Biannual', 'Annual'];
  var MEAS = [['count', 'Count'], ['sum', 'Sum of price'], ['avg', 'Average price'], ['mrr', 'Monthly revenue (MRR)']];
  var PER = [['all', 'All time'], ['today', 'Today'], ['7d', 'Last 7 days'], ['month', 'This month'], ['year', 'This year'], ['custom', 'Custom range']];
  function blankSpec() { return { source: 'won', measure: 'sum', group: 'month', shape: 'cols', sort: 'value', limit: 12, f: { period: 'all', stage: '', plan: '', billing: '', reason: '', text: '', open: '', from: '', to: '', minPrice: '', maxPrice: '' } }; }
  var REPORTS = [
    { id: 'sales', name: 'Sales & revenue', spec: { source: 'won', measure: 'sum', group: 'month', shape: 'cols', limit: 12 }, extras: [{ title: 'Revenue by plan', group: 'plan', shape: 'donut' }, { title: 'Billing cycle', group: 'billing', shape: 'bars', measure: 'count' }, { title: 'Wins over time', group: 'week', shape: 'area', measure: 'count', limit: 12 }] },
    { id: 'pipe', name: 'Pipeline & conversion', spec: { source: 'deals', measure: 'count', group: 'stage', shape: 'bars', limit: 0 }, extras: [{ title: 'By plan', group: 'plan', shape: 'donut' }, { title: 'Pipeline value by stage', group: 'stage', shape: 'table', measure: 'sum' }] },
    { id: 'act', name: 'Calls & activity', spec: { source: 'dayend', measure: 'count', group: 'weekday', shape: 'cols', limit: 0 }, extras: [{ title: 'Entries per day', group: 'day', shape: 'line', limit: 30 }, { title: 'By stage', group: 'stage', shape: 'donut' }] },
    { id: 'tick', name: 'Tickets', spec: { source: 'tickets', measure: 'count', group: 'stage', shape: 'bars', limit: 0 }, extras: [{ title: 'By category', group: 'reason', shape: 'donut' }, { title: 'By priority', group: 'priority', shape: 'bars' }, { title: 'Tickets over time', group: 'week', shape: 'line', limit: 12 }] },
    { id: 'lost', name: 'Lost & churn', spec: { source: 'lost', measure: 'count', group: 'reason', shape: 'bars', limit: 0 }, extras: [{ title: 'Lost over time', group: 'month', shape: 'cols', limit: 12 }, { title: 'Churn over time', group: 'month', shape: 'area', source: 'churn', limit: 12 }] },
    { id: 'tasks', name: 'Tasks', spec: { source: 'tasks', measure: 'count', group: 'folder', shape: 'donut', limit: 0 }, extras: [{ title: 'By day', group: 'day', shape: 'line', limit: 30 }] }
  ];
  var V = { rep: 'sales', spec: null, extras: null, q: '' };
  function fOpen() { try { return localStorage.getItem('an_filters_open') === '1'; } catch (e) { return false; } }
  function fCount(f) { var n = 0; Object.keys(f || {}).forEach(function (k) { var v = f[k]; if (v && v !== 'all' && v !== 'both') n++; }); return n; }
  function S() { return B.get(); }
  function saved() { var s = S(); s.reports = s.reports || []; return s.reports; }
  function load(id) {
    var r = REPORTS.filter(function (x) { return x.id === id; })[0], sv = saved().filter(function (x) { return x.id === id; })[0];
    V.rep = id;
    if (r) { V.spec = Object.assign(blankSpec(), r.spec); V.spec.f = Object.assign(blankSpec().f, r.spec.f || {}); V.extras = r.extras.slice(); }
    else if (sv) { V.spec = JSON.parse(JSON.stringify(sv.spec)); V.extras = (sv.extras || []).slice(); }
    else { V.spec = blankSpec(); V.extras = []; V.rep = 'custom'; }
  }
  function wOf(extra) { var w = JSON.parse(JSON.stringify(V.spec)); if (extra) Object.keys(extra).forEach(function (k) { if (k !== 'title') w[k] = extra[k]; }); return w; }
  function o(list, cur) { return list.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : (x || 'Any'); return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
  function kpi(l, v, sub) { return '<div class="an-k"><span>' + esc(l) + '</span><b>' + esc(v) + '</b>' + (sub ? '<i>' + esc(sub) + '</i>' : '') + '</div>'; }
  function delta(c, p) { if (!p) return c ? '▲ new' : ''; var d = Math.round(100 * (c - p) / p); return (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d) + '% vs previous period'; }
  function card(title, html, idx) { return '<div class="an-c" data-i="' + idx + '"><div class="an-ch"><b>' + esc(title) + '</b></div>' + html + '</div>'; }

  function render() {
    var v = $('analyticsView'); if (!v) return; B = window.hubDashBuilder; if (!B) { render._n = (render._n || 0) + 1; if (render._n < 100) setTimeout(render, 100); return; } render._n = 0; if (!V.spec) load('sales');
    var sp = V.spec, f = sp.f, w = wOf(null), list = B.apply(w), pr = B.prevRange(f), plist = pr ? B.applyR(w, pr) : null;
    var prices = list.reduce(function (s, r) { return s + (r.price || 0); }, 0), mrr = B.meas(list, 'mrr');
    var pills = REPORTS.map(function (r) { return '<button type="button" class="' + (V.rep === r.id ? 'on' : '') + '" data-an="rep" data-id="' + r.id + '">' + esc(r.name) + '</button>'; }).concat(saved().map(function (r) { return '<button type="button" class="' + (V.rep === r.id ? 'on' : '') + '" data-an="rep" data-id="' + esc(r.id) + '">★ ' + esc(r.name) + '</button>'; })).concat(['<button type="button" class="' + (V.rep === 'custom' ? 'on' : '') + '" data-an="rep" data-id="custom">+ Build your own</button>']).join('');
    var h = '<div class="an-wrap"><div class="an-head"><h1>Analytics</h1><div class="tc-sub2">Choose a report or filter anything. Press any bar, slice or number to see the records behind it.</div></div>' +
      '<div class="an-pills">' + pills + '</div>' +
      '<div class="an-ftop"><button type="button" class="an-ft' + (fOpen() ? ' open' : '') + '" data-an="ftog" aria-expanded="' + (fOpen() ? 'true' : 'false') + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span>Filters</span>' + (fCount(f) ? '<b class="an-fc">' + fCount(f) + '</b>' : '') + '<svg class="an-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div>' +
      '<div class="an-dd' + (fOpen() ? ' open' : '') + '"><div class="an-ddi">' +
      '<div class="an-bar"><label>Data<select data-an="f" data-k="source">' + o(B.SRC, sp.source) + '</select></label><label>Period<select data-an="f" data-f="period">' + o(PER, f.period) + '</select></label><label>From<input type="date" data-an="f" data-f="from" value="' + esc(f.from) + '"></label><label>To<input type="date" data-an="f" data-f="to" value="' + esc(f.to) + '"></label>' +
      '<label>Stage<select data-an="f" data-f="stage">' + o(STG, f.stage) + '</select></label><label>Plan<select data-an="f" data-f="plan">' + o(PLANS, f.plan) + '</select></label><label>Billing<select data-an="f" data-f="billing">' + o(BILLS, f.billing) + '</select></label><label>Reason / category<input data-an="f" data-f="reason" value="' + esc(f.reason) + '" placeholder="Any"></label>' +
      '<label>Search<input type="search" data-an="f" data-f="text" value="' + esc(f.text) + '" placeholder="Name or notes contain…"></label><label>Open / closed<select data-an="f" data-f="open">' + o([['', 'Both'], ['open', 'Open'], ['closed', 'Closed']], f.open) + '</select></label><label>Min price<input data-an="f" data-f="minPrice" inputmode="decimal" value="' + esc(f.minPrice) + '" placeholder="Any"></label><label>Max price<input data-an="f" data-f="maxPrice" inputmode="decimal" value="' + esc(f.maxPrice) + '" placeholder="Any"></label></div>' +
      '<div class="an-bar an-b2"><label>Measure<select data-an="f" data-k="measure">' + o(MEAS, sp.measure) + '</select></label><label>Group by<select data-an="f" data-k="group">' + o(B.GROUPS, sp.group) + '</select></label><label>Sort<select data-an="f" data-k="sort">' + o([['value', 'Biggest first'], ['asc', 'Smallest first'], ['name', 'A to Z']], sp.sort || 'value') + '</select></label><label>Show at most<select data-an="f" data-k="limit">' + o([['5', '5'], ['10', '10'], ['12', '12'], ['30', '30'], ['0', 'All']], String(sp.limit == null ? 12 : sp.limit)) + '</select></label>' +
      '<div class="an-act"><button type="button" data-an="clear">Clear filters</button><button type="button" data-an="save">★ Save report</button>' + (saved().some(function (r) { return r.id === V.rep; }) ? '<button type="button" data-an="del">Delete saved</button>' : '') + '<button type="button" data-an="xl">Excel</button><button type="button" data-an="cp">Copy</button></div></div></div></div>' +
      '<div class="an-shapes">' + window.hubCharts.SHAPES.map(function (s) { return '<button type="button" class="an-sh' + (sp.shape === s[0] ? ' on' : '') + '" data-an="shape" data-s="' + s[0] + '" title="' + s[1] + '">' + window.hubCharts.icon(s[0]) + '<span>' + s[1] + '</span></button>'; }).join('') + '</div>' +
      '<div class="an-ks">' + kpi('Records', String(list.length), plist ? delta(list.length, plist.length) : '') + kpi('Total value', B.fmt(prices, 'sum'), plist ? delta(prices, plist.reduce(function (s, r) { return s + (r.price || 0); }, 0)) : '') + kpi('Average', B.fmt(list.length ? prices / list.length : 0, 'sum'), '') + kpi('Monthly revenue (MRR)', B.fmt(mrr, 'mrr'), '') + kpi(MEAS.filter(function (m) { return m[0] === sp.measure; })[0][1], B.fmt(B.meas(list, sp.measure), sp.measure), plist ? delta(B.meas(list, sp.measure), B.meas(plist, sp.measure)) : '') + '</div>' +
      '<div class="an-grid">' + card('Main chart · ' + (B.GROUPS.filter(function (g) { return g[0] === sp.group; })[0] || ['', ''])[1], B.body(w, list), -1).replace('class="an-c"', 'class="an-c an-wide"') +
      V.extras.map(function (x, i) { var ew = wOf(x); return card(x.title, B.body(ew, B.apply(ew)), i); }).join('') + '</div>' +
      '<div class="an-c an-tab"><div class="an-ch"><b>Records (' + list.length + ')</b></div><div class="an-tw"><table class="hc-tb an-t"><thead><tr><th>Name</th><th>Stage</th><th>Plan</th><th>Billing</th><th>Price</th><th>Date</th></tr></thead><tbody>' +
      list.slice(0, 60).map(function (r, j) { return '<tr data-an="row" data-j="' + j + '"><td>' + esc(r.name || r.text || '(no name)') + '</td><td>' + esc(r.stage || '') + '</td><td>' + esc(r.plan || '') + '</td><td>' + esc(r.billing || '') + '</td><td>' + (r.price ? '$' + r.price : '') + '</td><td>' + esc(r.day || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' + (list.length > 60 ? '<div class="tc-note">Showing 60 of ' + list.length + '. Use Excel for everything.</div>' : '') + '</div></div>';
    var sy = v.scrollTop, act = document.activeElement, an = act && act.getAttribute && act.getAttribute('data-f'), pos = act && act.selectionStart;
    v.innerHTML = h; v.scrollTop = sy;
    if (an && (act.type === 'search' || act.tagName === 'INPUT') && act.getAttribute('data-an')) { var ni = v.querySelector('[data-f="' + an + '"]'); if (ni && ni.tagName === 'INPUT' && ni.type !== 'date') { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) {} } }
  }
  function rowsOf(w) { return B.apply(w); }
  function click(e) {
    var b = e.target.closest('[data-an]'); var m = e.target.closest('[data-w]');
    if (b && b.getAttribute('data-an') === 'ftog') {
      var dd = b.parentNode.nextElementSibling, on = !dd.classList.contains('open'); dd.classList.toggle('open', on); b.classList.toggle('open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
      try { localStorage.setItem('an_filters_open', on ? '1' : '0'); } catch (er) {} return;
    }
    if (b && b.tagName !== 'SELECT' && b.tagName !== 'INPUT') {
      var a = b.getAttribute('data-an');
      if (a === 'rep') { load(b.getAttribute('data-id')); render(); }
      else if (a === 'shape') { V.spec.shape = b.getAttribute('data-s'); if (['number', 'compare', 'ring', 'list'].indexOf(V.spec.shape) < 0 && V.spec.group === 'none') V.spec.group = 'stage'; render(); }
      else if (a === 'clear') { V.spec.f = blankSpec().f; render(); }
      else if (a === 'save') { var nm = window.prompt('Name this report', ''); if (!nm || !nm.trim()) return; var s = saved(), cur = s.filter(function (r) { return r.id === V.rep; })[0]; if (cur) { cur.spec = JSON.parse(JSON.stringify(V.spec)); cur.extras = V.extras.slice(); cur.name = nm.trim(); } else { var id = 'r' + Date.now().toString(36); s.push({ id: id, name: nm.trim(), spec: JSON.parse(JSON.stringify(V.spec)), extras: V.extras.slice() }); V.rep = id; } B.save(); render(); }
      else if (a === 'del') { if (confirm('Delete this saved report?')) { var s2 = S(); s2.reports = saved().filter(function (r) { return r.id !== V.rep; }); B.save(); load('sales'); render(); } }
      else if (a === 'xl') { var l = rowsOf(wOf(null)); if (!l.length) return; var rows = [['Name', 'Stage', 'Plan', 'Billing', 'Price', 'Date', 'Reason / category']].concat(l.map(function (r) { return [r.name || '', r.stage || '', r.plan || '', r.billing || '', r.price || '', r.day || '', r.reason || '']; })); var bl = L.xlsx(rows, [28, 18, 14, 12, 10, 12, 20]); if (bl) { L.download('analytics-' + L.today() + '.xlsx', bl); L.toast('Excel file downloaded · ' + l.length + ' rows'); } }
      else if (a === 'cp') { var l2 = rowsOf(wOf(null)); L.copy(l2.map(function (r) { return [r.name, r.stage, r.plan, r.billing, r.price, r.day].join('\t'); }).join('\n'), 'Copied ' + l2.length + ' rows'); }
      else if (a === 'row') { var r0 = rowsOf(wOf(null))[+b.getAttribute('data-j')]; if (r0 && r0.go) r0.go(); else if (r0) B.pop(r0.name || 'Record', [r0]); }
      return;
    }
    if (m) {
      var card = m.closest('.an-c'), i = card ? +card.getAttribute('data-i') : -1, w = i >= 0 ? wOf(V.extras[i]) : wOf(null), ak = m.getAttribute('data-w');
      if (ak === 'grp') { var k = m.getAttribute('data-k'); B.pop((i >= 0 ? V.extras[i].title : 'Analytics') + ' · ' + k, B.apply(w).filter(function (r) { return B.gkey(r, w.group) === k; })); }
      else if (ak === 'open') B.pop('Analytics', B.apply(w));
      else if (ak === 'row') { var r1 = B.apply(w)[+m.getAttribute('data-j')]; if (r1 && r1.go) r1.go(); }
    }
  }
  function change(e) {
    var t = e.target, a = t.getAttribute && t.getAttribute('data-an'); if (a !== 'f') return;
    var k = t.getAttribute('data-k'), f = t.getAttribute('data-f');
    if (k) { V.spec[k] = k === 'limit' ? +t.value : t.value; if (k === 'group' && t.value === 'none' && ['number', 'compare', 'ring', 'list'].indexOf(V.spec.shape) < 0) V.spec.shape = 'number'; }
    if (f) { V.spec.f[f] = t.value; if ((f === 'from' || f === 'to') && t.value) V.spec.f.period = 'custom'; }
    if (k === 'source') V.extras = V.extras.map(function (x) { var c = Object.assign({}, x); delete c.source; return c; });
    if (V.rep !== 'custom' && !saved().some(function (r) { return r.id === V.rep; }) && e.type === 'change') { /* editing a built-in report keeps its charts but you are now exploring */ }
    render();
  }
  function css() {
    var s = document.createElement('style'); s.textContent = '#analyticsView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 80px;font-family:inherit;-webkit-overflow-scrolling:touch}#analyticsView *{box-sizing:border-box}.an-wrap{max-width:1300px;margin:0 auto}.an-head h1{margin:0;font-size:1.5rem;display:inline-block;background:linear-gradient(120deg,var(--text) 30%,var(--accent) 70%,var(--accent2,var(--accent)));-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.an-head .tc-sub2{opacity:.65;font-size:.8rem;margin:2px 0 12px}' +
      '.an-pills{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.an-pills button,.an-act button{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:99px;padding:7px 14px;cursor:pointer;white-space:nowrap}.an-pills button.on{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}.an-act button:hover,.an-pills button:hover{border-color:var(--accent)}' +
       '.an-ftop{margin:0 0 10px}.an-ft{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:12px;border:1px solid rgba(var(--accent-rgb),.3);background:linear-gradient(135deg,rgba(var(--accent-rgb),.14),transparent 70%),var(--bar);color:var(--text);font:600 .82rem inherit;font-family:inherit;cursor:pointer;transition:border-color .2s,box-shadow .2s,background .2s}.an-ft:hover{border-color:rgba(var(--accent-rgb),.6);box-shadow:0 0 14px rgba(var(--accent-rgb),.25)}.an-ft:focus-visible{outline:2px solid rgba(var(--accent-rgb),.7);outline-offset:2px}.an-ft.open{border-color:rgba(var(--accent-rgb),.6)}.an-ft .an-fc{min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:var(--accent);color:var(--on-t,#fff);font-size:.7rem;display:inline-flex;align-items:center;justify-content:center}.an-chev{transition:transform .35s cubic-bezier(.2,.8,.2,1)}.an-ft.open .an-chev{transform:rotate(180deg)}.an-dd{display:grid;grid-template-rows:0fr;opacity:0;transform:translateY(-6px);transition:grid-template-rows .4s cubic-bezier(.2,.8,.2,1),opacity .3s ease,transform .4s cubic-bezier(.2,.8,.2,1),visibility 0s .4s;pointer-events:none;visibility:hidden}.an-dd.open{grid-template-rows:1fr;opacity:1;transform:none;pointer-events:auto;visibility:visible;transition-delay:0s}.an-ddi{min-height:0;overflow:hidden}@media(prefers-reduced-motion:reduce){.an-dd,.an-chev{transition:none}}' +
      '.an-bar{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;padding:12px;border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;background:linear-gradient(135deg,rgba(var(--accent-rgb),.08),transparent 60%),var(--bar);margin-bottom:10px}.an-bar label{display:flex;flex-direction:column;gap:3px;font-size:.68rem;text-transform:uppercase;letter-spacing:.05em;opacity:.95;min-width:0}.an-bar select,.an-bar input{font:inherit;font-size:.82rem;text-transform:none;letter-spacing:0;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);width:100%;min-width:0}' +
      '.an-b2{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}.an-act{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}' +
      '.an-shapes{display:flex;gap:6px;flex-wrap:wrap;padding:2px 0 10px}.an-sh{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;width:78px;padding:6px 2px;border:1px solid var(--border);border-radius:12px;background:var(--bar);color:var(--text);font:inherit;font-size:.64rem;cursor:pointer}.an-sh span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.an-sh.on{border-color:var(--accent);background:rgba(var(--accent-rgb),.12);color:var(--accent)}' +
      '.an-ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px}.an-k{background:linear-gradient(135deg,rgba(var(--accent-rgb),.10),transparent 60%),var(--bar);border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;padding:12px 14px;min-width:0}.an-k span{display:block;font-size:.7rem;opacity:.7;text-transform:uppercase;letter-spacing:.05em}.an-k b{display:block;font-size:1.45rem;color:var(--accent);margin-top:2px;overflow:hidden;text-overflow:ellipsis}.an-k i{font-style:normal;font-size:.7rem;opacity:.7}' +
      '.an-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:12px}.an-c{background:linear-gradient(135deg,rgba(var(--accent-rgb),.08),transparent 60%),var(--bar);border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;padding:12px 14px;min-width:0}.an-wide{grid-column:1/-1}.an-ch{margin-bottom:8px;font-size:.9rem}.an-tw{overflow:auto;max-height:420px}.an-t td,.an-t th{white-space:nowrap}.an-t td:first-child{max-width:240px}' +
      '@media(max-width:640px){.an-t{table-layout:fixed}.an-t td,.an-t th,.an-t td:first-child{white-space:normal;word-break:break-word;padding:6px 4px;max-width:none;overflow:hidden;text-overflow:clip}.an-t th:nth-child(3),.an-t td:nth-child(3),.an-t th:nth-child(4),.an-t td:nth-child(4){display:none}.an-t td:first-child{max-width:none}#analyticsView{padding:12px 12px 90px}.an-grid{grid-template-columns:1fr}.an-bar{grid-template-columns:1fr 1fr}.an-ks{grid-template-columns:1fr 1fr}}';
    document.head.appendChild(s);
  }
  var tries = 0, done = false;
  function init() {
    var v = $('analyticsView'); if (!v || document.readyState === 'loading' || !window.hubShow) { if (!done && ++tries < 200) setTimeout(init, 50); return; }
    if (done) return; done = true; css();
    v.addEventListener('click', click); v.addEventListener('change', change);
    v.addEventListener('input', function (e) { var t = e.target; if (t.getAttribute && t.getAttribute('data-an') === 'f' && (t.type === 'search' || t.tagName === 'INPUT') && t.type !== 'date') { clearTimeout(init._t); init._t = setTimeout(function () { change(e); }, 350); } });
    var prev = window.hubShow;
    window.hubShow = function (w) {
      if (w === 'analytics') {
        try { syncNow(current); } catch (e) {}
        ['fDay', 'fDeals', 'crmView', 'tasksView', 'lostView', 'ticketsView', 'dealsView', 'dashView', 'ldQa', 'tcQa', 'dlQa'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        v.style.display = 'block'; current = 'analytics';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'analytics'); });
        render(); try { window.dispatchEvent(new Event('resize')); } catch (e) {} return;
      }
      v.style.display = 'none'; return prev.apply(this, arguments);
    };
    window.hubAnalytics = { render: render, load: load };
  }
  setTimeout(init, 80);
})();
