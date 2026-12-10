// ===== Dashboard builder: your own widgets, hide/show built-in tiles, period switch =====
(function () {
  'use strict';
  var KEY = 'dash_v1', L = window.hubLib, K = function () { return window.hubKit; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SRC = [['deals', 'Deals (pipeline)'], ['won', 'Won deals'], ['lost', 'Lost deals'], ['churn', 'Churn'], ['tickets', 'Tickets'], ['tasks', 'Tasks'], ['dayend', 'Day End entries']];
  var GROUPS = [['none', 'No grouping'], ['stage', 'Stage'], ['plan', 'Plan'], ['billing', 'Billing'], ['reason', 'Reason / category'], ['day', 'Day'], ['weekday', 'Day of week'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year'], ['folder', 'Task folder'], ['priority', 'Priority']];
  var PERIODS = [['all', 'All time'], ['today', 'Today'], ['7d', 'Last 7 days'], ['month', 'This month'], ['year', 'This year']];
  var SIZES = [['s', 'Small'], ['m', 'Medium'], ['l', 'Large'], ['f', 'Full width']], WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], TIMEG = { day: 1, week: 1, month: 1, year: 1, weekday: 1 };
  var PAL = ['#4b7bec', '#3aa66b', '#e5484d', '#d9a21b', '#8a63d2', '#2fb5a8', '#f08c3a', '#d6579b'];
  var edit = false, S = load();
  function load() { var d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} var fresh = !d; d = d && typeof d === 'object' ? d : {}; d.v = 1; d.widgets = d.widgets || []; d.hidden = d.hidden || (fresh ? ['Churn'] : []);   d.period = d.period || 'all'; return d; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function pad(n) { return String(n).padStart(2, '0'); }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return key(new Date()); }
  function from(p) { var d = new Date(), t = key(d); if (p === 'today') return t; if (p === '7d') { d.setDate(d.getDate() - 6); return key(d); } if (p === 'month') return t.slice(0, 8) + '01'; if (p === 'year') return t.slice(0, 5) + '01-01'; return ''; }
  function months(b) { return b === 'Annual' ? 12 : b === 'Biannual' ? 6 : 1; }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isNaN(n) ? 0 : n; }

  var RC = {};   // Round 165: one build of the rows per second (a render asks for them 5 times)
  function rows(src) { var c = RC[src], n = Date.now(); if (c && n - c.t < 1000) return c.v; var v = rowsRaw(src); RC[src] = { t: n, v: v }; return v; }
  function rowsRaw(src) {
    var out = [];
    try {
      if (src === 'deals') window.hubDeals.deals().list.forEach(function (d) { out.push({ name: d.name || (d.numbers || [])[0] || '', stage: d.stage || 'No stage', plan: d.plan || '', billing: d.billing || '', price: num(d.price), day: d.ts && !d.imp ? key(new Date(d.ts)) : '', text: [d.name, d.notes].join(' '), go: function () { window.hubShow('dealboard'); setTimeout(function () { try { window.hubDeals.open(d.key); } catch (e) {} }, 250); } }); });
      else if (src === 'won' || src === 'lost' || src === 'churn') { var e = window.hubLost.entries(); var wonL = e.won || []; try { if (src === 'won') wonL = window.hubLib.wonDeals() || wonL; } catch (ex) {} (src === 'won' ? wonL : e.list.filter(function (x) { return x.kind === (src === 'lost' ? 'lost' : 'churn'); })).forEach(function (x) { out.push({ name: x.name || x.deal || '', stage: src === 'won' ? 'Closed Won All' : src === 'lost' ? 'Closed Lost All' : 'Churn', plan: x.plan || '', billing: x.billing || '', price: num(x.price), day: x.day || '', reason: x.reason || (src === 'won' ? '' : 'No reason'), text: [x.name, x.reason, x.notes].join(' ') }); }); }
      else if (src === 'tickets') ((JSON.parse(localStorage.getItem('tickets_v1')) || {}).tickets || []).forEach(function (t) { out.push({ name: t.subject, stage: t.stage || '', reason: t.category || '', priority: t.priority || '', day: key(new Date(t.created || Date.now())), text: [t.subject, t.desc, t.contact].join(' '), closed: !!t.closed, go: function () { window.hubShow('tickets'); } }); });
      else if (src === 'tasks') ((JSON.parse(localStorage.getItem('followTasks_v1')) || {}).tasks || []).forEach(function (t) { var f = t.folder ? ((window.hubRules && window.hubRules.folders().filter(function (x) { return x.id === t.folder; })[0]) || { name: t.folder }).name : 'All tasks'; out.push({ name: t.title, folder: f, priority: t.priority || 'normal', day: t.due || key(new Date(t.created || Date.now())), text: [t.title, t.notes].join(' '), closed: !!t.done, go: function () { window.hubShow('tasks'); } }); });
      else if (src === 'dayend') window.hubRules.records(['dayend']).forEach(function (r) { out.push({ name: r.name || r.number, stage: r.stage || 'No stage', plan: r.plan, billing: r.billing, price: num(r.price), day: r.day, text: r.text }); });
      else if (src === 'contacts') { var c = (JSON.parse(localStorage.getItem('crm_v1')) || {}).contacts || {}; Object.keys(c).forEach(function (id) { var x = c[id]; if (x && !x.archived) out.push({ name: x.name || x.company || '', stage: x.stage || 'No stage', day: key(new Date(x.created || Date.now())), text: [x.name, x.company, (x.tags || []).join(' ')].join(' '), go: function () { window.hubShow('crm'); } }); }); }
    } catch (e) {}
    return out;
  }
  function blank() { return { id: 'w' + Date.now().toString(36), title: 'My widget', source: 'deals', f: { stage: '', plan: '', billing: '', text: '', reason: '', period: '', open: '', from: '', to: '' }, measure: 'count', shape: 'number', group: 'none', size: 'm', sort: 'value', limit: 10, color: PAL[0] }; }
  function rangeOf(f) { var per = f.period || S.period; return per === 'custom' ? { a: f.from || '', b: f.to || '', per: per } : { a: from(per), b: '', per: per }; }
  function prevRange(f) {
    var r = rangeOf(f), d = new Date();
    if (r.per === 'today') { d.setDate(d.getDate() - 1); return { a: key(d), b: key(d), per: 'x' }; }
    if (r.per === '7d') { var e = new Date(), s = new Date(); e.setDate(e.getDate() - 7); s.setDate(s.getDate() - 13); return { a: key(s), b: key(e), per: 'x' }; }
    if (r.per === 'month') { var m = new Date(d.getFullYear(), d.getMonth() - 1, 1), me = new Date(d.getFullYear(), d.getMonth(), 0); return { a: key(m), b: key(me), per: 'x' }; }
    if (r.per === 'year') { var y = d.getFullYear() - 1; return { a: y + '-01-01', b: y + '-12-31', per: 'x' }; }
    if (r.per === 'custom' && r.a && r.b) { var A = new Date(r.a + 'T00:00:00'), B = new Date(r.b + 'T00:00:00'), n = Math.round((B - A) / 864e5) + 1, pe = new Date(A), ps; pe.setDate(pe.getDate() - 1); ps = new Date(pe); ps.setDate(ps.getDate() - (n - 1)); return { a: key(ps), b: key(pe), per: 'x' }; }
    return null;
  }
  function applyR(w, rg) {
    var f = w.f || {}, t = (f.text || '').toLowerCase();
    return rows(w.source).filter(function (r) {
      if (f.stage && String(r.stage || '').toLowerCase() !== f.stage.toLowerCase()) return false;
      if (f.plan && String(r.plan || '').toLowerCase() !== f.plan.toLowerCase()) return false;
      if (f.billing && String(r.billing || '').toLowerCase() !== f.billing.toLowerCase()) return false;
      if (f.reason && String(r.reason || '').toLowerCase() !== f.reason.toLowerCase()) return false;
      if (f.open === 'open' && r.closed) return false; if (f.open === 'closed' && !r.closed) return false;
      if (f.minPrice && r.price < num(f.minPrice)) return false; if (f.maxPrice && r.price > num(f.maxPrice)) return false;
      if (t && String(r.text || '').toLowerCase().indexOf(t) < 0 && String(r.name || '').toLowerCase().indexOf(t) < 0) return false;
      if (rg.a && r.day && r.day < rg.a) return false; if (rg.b && r.day && r.day > rg.b) return false;
      if ((rg.a || rg.b) && !r.day && rg.per !== 'all') return false;   // Round 163: an undated row is never placed in a dated period
      return true;
    });
  }
  function apply(w) { return applyR(w, rangeOf(w.f || {})); }
  function meas(list, m) { if (m === 'count') return list.length; var s = 0; list.forEach(function (r) { s += m === 'mrr' ? (r.price ? r.price / months(r.billing) : 0) : r.price; }); return m === 'avg' ? (list.length ? s / list.length : 0) : s; }
  function fmt(v, m) { return m === 'count' ? String(v) : '$' + (Math.round(v * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function gkey(r, g) {
    var d = r.day ? new Date(r.day + 'T00:00:00') : null; if (d && isNaN(d)) d = null;
    if (g === 'month') return (r.day || '').slice(0, 7) || '—'; if (g === 'day') return r.day || '—'; if (g === 'year') return (r.day || '').slice(0, 4) || '—';
    if (g === 'weekday') return d ? WD[(d.getDay() + 6) % 7] : '—';
    if (g === 'week') { if (!d) return '—'; d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return key(d); }
    return (r[g] || 'Not set');
  }
  function groups(list, w) {
    var o = {}; list.forEach(function (r) { var k = gkey(r, w.group); if (k === '—' && TIMEG[w.group]) return; (o[k] = o[k] || []).push(r); });   // Round 163: rows without a date stay out of time charts
    var a = Object.keys(o).map(function (k) { return { k: k, rows: o[k], v: meas(o[k], w.measure) }; }), lim = +w.limit || 0;
    if (TIMEG[w.group]) { a.sort(function (x, y) { return w.group === 'weekday' ? WD.indexOf(x.k) - WD.indexOf(y.k) : (x.k < y.k ? -1 : x.k > y.k ? 1 : 0); }); if (lim > 0 && w.group !== 'weekday') a = a.slice(-lim); }
    else { a.sort(function (x, y) { return w.sort === 'name' ? String(x.k).localeCompare(String(y.k)) : w.sort === 'asc' ? x.v - y.v : y.v - x.v; }); if (lim > 0) a = a.slice(0, lim); }
    return a;
  }
  // everything a chart needs for one widget / analytics spec
  function body(w, list) {
    var C = window.hubCharts, f = function (v) { return fmt(v, w.measure); }, sh = w.shape;
    if (sh === 'compare') { var pr = prevRange(w.f || {}), cur = meas(list, w.measure), prv = pr ? meas(applyR(w, pr), w.measure) : 0; return C.draw('compare', [], { fmt: f, value: cur, prev: prv }) + (pr ? '' : '<div class="tc-note">Choose a period other than All time to compare.</div>'); }
    if (sh === 'ring') { var base = applyR({ source: w.source, f: {} }, rangeOf(w.f || {})).length; return C.draw('ring', [], { fmt: function (v) { return String(v); }, value: list.length, base: base, fmtBase: base + ' ' + (base === 1 ? 'item' : 'items') + ' in this period' }); }
    if (sh === 'list') return list.slice(0, 8).map(function (r, j) { return '<div class="dl-li dbw-l" data-w="row" data-j="' + j + '"><b>' + esc(r.name || r.text || '(no name)') + '</b> <i>' + esc([r.stage, r.price ? '$' + r.price : ''].filter(Boolean).join(' · ')) + '</i></div>'; }).join('') + (list.length ? '<div class="tc-note" data-w="open" style="cursor:pointer">Show all ' + list.length + '</div>' : '<div class="tc-note">Nothing matches.</div>');
    if (sh === 'number' || w.group === 'none') return '<div class="dbw-n" data-w="open"><b>' + f(meas(list, w.measure)) + '</b><span>' + list.length + ' item' + (list.length === 1 ? '' : 's') + '</span></div>';
    var und = TIMEG[w.group] ? list.filter(function (r) { return !r.day; }).length : 0;
    return C.draw(sh === 'hbars' ? 'bars' : sh, groups(list, w), { fmt: f }) + (und ? '<div class="tc-note">' + und + ' without a date not shown here (imported from HubSpot).</div>' : '');
  }
  function pop(title, list) { if (K() && K().listPopup) K().listPopup({ title: title, sub: 'Dashboard widget', rows: list.map(function (r) { return { main: r.name || '(no name)', sub: [r.stage, r.plan, r.billing].filter(Boolean).join(' · '), side: r.price ? '$' + r.price : '', note: r.reason || r.day || '', go: r.go }; }), empty: 'Nothing matches.' }); }

  function widgetHtml(w, i) {
    var list = apply(w), sz = { s: 's', m: 'm', l: 'l', f: 'f' }[w.size] || 'm';
    return '<div class="dbw dbw-' + sz + '" data-id="' + esc(w.id) + '" style="--wc:var(--accent)"><div class="dbw-h"><b>' + esc(w.title) + '</b>' + (edit ? '<span class="dbw-a"><button data-w="up" title="Move earlier">↑</button><button data-w="dn" title="Move later">↓</button><button data-w="ed" title="Edit">✎</button><button data-w="dup" title="Duplicate">⧉</button><button data-w="rm" title="Remove">✕</button></span>' : '') + '</div>' + body(w, list) + '</div>';
  }
  var CSS = '.dbw-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px}.dbw-bar button,.dbw-bar select{font:inherit;font-size:.8rem;padding:8px 14px;border-radius:99px;border:1px solid var(--border);background:var(--bar);color:var(--text);cursor:pointer}.dbw-bar button.on{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}' +
    '.dbw-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-bottom:14px}.dbs-s{grid-column:span 2}.dbs-m{grid-column:span 3}.dbs-l{grid-column:span 4}.dbs-f{grid-column:span 6}.dbw.hc-drag{opacity:.55;transform:scale(.98);outline:2px dashed var(--accent);z-index:3}.dbw-h{cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}@media(max-width:900px){.dbw-s,.dbs-m{grid-column:span 3}.dbw-l,.dbs-f{grid-column:span 6}}@media(max-width:560px){.dbw-s,.dbw-m,.dbw-l,.dbs-f{grid-column:span 6}}.dbw{background:var(--bar);border:1px solid var(--border);border-top:3px solid var(--wc);border-radius:14px;padding:12px 14px;min-width:0}.dbw-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}.dbw-h b{font-size:.9rem}.dbw-a button{border:1px solid var(--border);background:transparent;color:var(--text);border-radius:8px;width:28px;height:28px;cursor:pointer;margin-left:3px}' +
    '.dbw-n{cursor:pointer}.dbw-n b{display:block;font-size:1.7rem;color:var(--wc)}.dbw-n span{font-size:.76rem;opacity:.7}.dbw-b,.dbw-l{cursor:pointer}.dbw-b{display:grid;grid-template-columns:minmax(60px,110px) 1fr auto;gap:8px;align-items:center;margin:5px 0;font-size:.8rem}.dbw-b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dbw-b i{display:block;height:9px;border-radius:5px;opacity:.9}.dbw-l{padding:6px 0;border-bottom:1px solid var(--border);font-size:.82rem}.dbw-l i{font-style:normal;opacity:.65}.dbw-eye{position:absolute;top:4px;right:4px;font-size:.7rem;border:1px solid var(--border);background:var(--bg);color:var(--text);border-radius:99px;padding:2px 8px;cursor:pointer}.db-tile.dbh{opacity:.35}.db-tile{position:relative}' +
    '#dashView .db-tile,#dashView .db-card,.dbw{background:linear-gradient(135deg,rgba(var(--accent-rgb),.10),rgba(var(--accent2-rgb,var(--accent-rgb)),.06) 55%,transparent),var(--bar);border:1px solid rgba(var(--accent-rgb),.18)}.dbw{border-top:1px solid rgba(var(--accent-rgb),.18)!important}#dashView h1{display:inline-block;background:linear-gradient(120deg,var(--text) 30%,var(--accent) 70%,var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.dbw-n b,.dbw-b i{color:var(--accent)}.dbw-b i{background:linear-gradient(90deg,var(--accent),var(--accent2))!important}';
  var ECSS = '.au-shapes{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-bottom:12px}.au-shape{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border:1px solid var(--border);border-radius:12px;background:var(--bar);color:var(--text);cursor:pointer;font:inherit;font-size:.7rem;min-width:0}.au-shape span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.au-shape.on{border-color:var(--accent);background:rgba(var(--accent-rgb),.12);color:var(--accent)}.au-pvw{position:sticky;top:-4px;z-index:2;background:var(--bar);padding-bottom:6px;border-bottom:1px solid var(--border);margin-bottom:6px}.au-pv{max-height:200px;overflow:auto}.au-pv .dbw{margin:0}.kt-foot .au-btn{margin-left:8px}';
  var TONES = [[/calls|tasks today|whatsapp|attended/i, '#4b7bec'], [/won|MRR/i, '#3aa66b'], [/lost|churn|follow/i, '#e5484d'], [/ticket/i, '#d9a21b'], [/win rate/i, '#8a63d2']];
  function decorate(v) {
    Array.prototype.forEach.call(v.querySelectorAll('.db-tile'), function (t) {
      var lab = t.querySelector('span') ? t.querySelector('span').textContent : '', tn = TONES.filter(function (x) { return x[0].test(lab); })[0]; t.style.removeProperty('--tc');
      var hid = S.hidden.indexOf(lab) >= 0; t.classList.toggle('dbh', hid && edit); if (hid && !edit) t.style.display = 'none'; else t.style.display = '';
      var old = t.querySelector('.dbw-eye'); if (old) old.remove();
      if (edit) { var b = document.createElement('button'); b.className = 'dbw-eye'; b.type = 'button'; b.setAttribute('data-eye', lab); b.textContent = hid ? 'Show' : 'Hide'; t.appendChild(b); }
    });
  }
  function inject() {
    var main = document.getElementById('dbMain'); if (!main || main.querySelector('.dbw-bar')) return; var wrap = main.firstChild; if (!wrap) return;
    var head = wrap.querySelector('.tc-head'), bar = document.createElement('div'); bar.className = 'dbw-bar';
    bar.innerHTML = '<select data-w="period" aria-label="Period">' + PERIODS.map(function (p) { return '<option value="' + p[0] + '"' + (S.period === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select><button type="button" data-w="custom" class="' + (edit ? 'on' : '') + '">' + (edit ? 'Done' : 'Customize') + '</button>' + (edit ? '<button type="button" data-w="add">+ Add widget</button><button type="button" data-w="reset">Reset</button>' : '');
    if (head) head.after(bar); else wrap.prepend(bar);
    if (S.widgets.length || edit) { var g = document.createElement('div'); g.className = 'dbw-grid'; g.innerHTML = S.widgets.map(widgetHtml).join('') || '<div class="tc-note">No widgets yet. Press “+ Add widget”.</div>'; bar.after(g); }
    decorate(main);
  }
  function editor(w, isNew) {
    var W = JSON.parse(JSON.stringify(w)); W.f = W.f || {}; var C = window.hubCharts;
    var plans = ['', 'Free', 'Starter', 'Professional'], bills = ['', 'Monthly', 'Biannual', 'Annual'], stg = [''].concat(['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All']);
    function o(list, cur) { return list.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : (x || 'Any'); return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
    var h = '<div class="au-pvw"><div class="au-h" style="margin-top:0">Preview</div><div class="au-pv"></div></div>' +
      '<div class="au-h">Basics</div><div class="au-f"><label>Title<input data-k="title" value="' + esc(W.title) + '"></label><label>Data<select data-k="source">' + o(SRC, W.source) + '</select></label></div>' +
      '<div class="au-h">How to display it</div><div class="au-shapes">' + C.SHAPES.map(function (s) { return '<button type="button" class="au-shape' + (W.shape === s[0] ? ' on' : '') + '" data-shape="' + s[0] + '">' + C.icon(s[0]) + '<span>' + s[1] + '</span></button>'; }).join('') + '</div>' +
      '<div class="au-f"><label>Measure<select data-k="measure">' + o([['count', 'Count'], ['sum', 'Sum of price'], ['avg', 'Average price'], ['mrr', 'Monthly revenue (MRR)']], W.measure) + '</select></label><label>Group by<select data-k="group">' + o(GROUPS, W.group) + '</select></label><label>Size<select data-k="size">' + o(SIZES, W.size || 'm') + '</select></label><label>Sort groups<select data-k="sort">' + o([['value', 'Biggest first'], ['asc', 'Smallest first'], ['name', 'A to Z']], W.sort || 'value') + '</select></label><label>Show at most<select data-k="limit">' + o([['5', '5'], ['8', '8'], ['10', '10'], ['15', '15'], ['30', '30'], ['0', 'All']], String(W.limit == null ? 10 : W.limit)) + '</select></label></div>' +
      '<div class="au-h">Filters</div><div class="au-f"><label>Stage<select data-f="stage">' + o(stg, W.f.stage) + '</select></label><label>Plan<select data-f="plan">' + o(plans, W.f.plan) + '</select></label><label>Billing<select data-f="billing">' + o(bills, W.f.billing) + '</select></label><label>Reason / category is<input data-f="reason" value="' + esc(W.f.reason) + '"></label><label>Text contains<input data-f="text" value="' + esc(W.f.text) + '"></label><label>Open / closed<select data-f="open">' + o([['', 'Both'], ['open', 'Open only'], ['closed', 'Closed only']], W.f.open) + '</select></label><label>Min price<input data-f="minPrice" inputmode="decimal" value="' + esc(W.f.minPrice || '') + '"></label><label>Max price<input data-f="maxPrice" inputmode="decimal" value="' + esc(W.f.maxPrice || '') + '"></label></div>' +
      '<div class="au-h">Dates</div><div class="au-f"><label>Period<select data-f="period">' + o([['', 'Dashboard period']].concat(PERIODS).concat([['custom', 'Custom range']]), W.f.period) + '</select></label><label>From<input type="date" data-f="from" value="' + esc(W.f.from || '') + '"></label><label>To<input type="date" data-f="to" value="' + esc(W.f.to || '') + '"></label></div>';
    var foot = '<button type="button" class="au-btn" data-x="cancel">Cancel</button><button type="button" class="au-btn p" data-x="save">Save widget</button>';
    var api = K().popup({ title: isNew ? 'Add widget' : 'Edit widget', sub: 'Build it from any data in the app', html: h, foot: foot, wide: true });
    var pv = api.pop.querySelector('.au-pv');
    function paint() { try { var tmp = Object.assign({}, W); pv.innerHTML = '<div class="dbw dbs-f" style="--wc:var(--accent);pointer-events:none"><div class="dbw-h"><b>' + esc(W.title || 'Widget') + '</b></div>' + body(tmp, apply(tmp)) + '</div>'; } catch (er) { pv.textContent = 'Preview not available'; } }
    function sync(e) { var t = e.target, k = t.getAttribute && t.getAttribute('data-k'), f = t.getAttribute && t.getAttribute('data-f'); if (k) W[k] = k === 'limit' ? +t.value : t.value; if (f) { W.f[f] = t.value; if (f === 'from' || f === 'to') { if (t.value) W.f.period = 'custom'; } } if (k === 'group' && W.group === 'none' && ['number', 'compare', 'ring', 'list'].indexOf(W.shape) < 0) W.shape = 'number'; paint(); }
    api.pop.addEventListener('input', sync); api.pop.addEventListener('change', function (e) { sync(e); if (e.target.getAttribute('data-f') === 'from' || e.target.getAttribute('data-f') === 'to') { var ps = api.pop.querySelector('[data-f=period]'); if (ps) ps.value = W.f.period; } });
    api.pop.addEventListener('click', function (e) {
      var sp = e.target.closest('[data-shape]');
      if (sp) { W.shape = sp.getAttribute('data-shape'); if (['number', 'compare', 'ring', 'list'].indexOf(W.shape) < 0 && W.group === 'none') { W.group = 'stage'; var gs = api.pop.querySelector('[data-k=group]'); if (gs) gs.value = 'stage'; } Array.prototype.forEach.call(api.pop.querySelectorAll('[data-shape]'), function (b) { b.classList.toggle('on', b === sp); }); paint(); return; }
      var x = e.target.closest('[data-x]'); if (!x) return;
      if (x.getAttribute('data-x') === 'save') { var i = S.widgets.findIndex(function (q) { return q.id === W.id; }); if (i < 0) S.widgets.push(W); else S.widgets[i] = W; save(); api.close(); rerender(); }
      else api.close();
    });
    paint();
  }
  function rerender() { if (window.hubDash) window.hubDash.render(); }
  function onClick(e) {
    var t = e.target, eye = t.closest('[data-eye]'); if (eye) { var l = eye.getAttribute('data-eye'), i = S.hidden.indexOf(l); if (i < 0) S.hidden.push(l); else S.hidden.splice(i, 1); save(); rerender(); return; }
    var b = t.closest('[data-w]'); if (!b) return; var a = b.getAttribute('data-w'), card = b.closest('.dbw'), w = card && S.widgets.filter(function (x) { return x.id === card.getAttribute('data-id'); })[0];
    if (a === 'custom') { edit = !edit; rerender(); }
    else if (a === 'add') editor(blank(), true);
    else if (a === 'reset') { if (confirm('Remove all your widgets and show all tiles again?')) { S.widgets = []; S.hidden = []; save(); rerender(); } }
    else if (w && a === 'ed') editor(w, false);
    else if (w && a === 'dup') { var cp = JSON.parse(JSON.stringify(w)); cp.id = 'w' + Date.now().toString(36); cp.title = w.title + ' (copy)'; S.widgets.splice(S.widgets.indexOf(w) + 1, 0, cp); save(); rerender(); }
    else if (w && a === 'rm') { S.widgets = S.widgets.filter(function (x) { return x !== w; }); save(); rerender(); }
    else if (w && (a === 'up' || a === 'dn')) { var i2 = S.widgets.indexOf(w), j = i2 + (a === 'up' ? -1 : 1); if (j >= 0 && j < S.widgets.length) { S.widgets.splice(j, 0, S.widgets.splice(i2, 1)[0]); save(); rerender(); } }
    else if (w && a === 'open') pop(w.title, apply(w));
    else if (w && a === 'grp') { var k = b.getAttribute('data-k'); pop(w.title + ' · ' + k, apply(w).filter(function (r) { return gkey(r, w.group) === k; })); }
    else if (w && a === 'row') { var r = apply(w)[+b.getAttribute('data-j')]; if (r && r.go) r.go(); else pop(w.title, [r]); }
  }
  var tries = 0, done = false;
  function init() {
    var v = document.getElementById('dashView'); if (!v || !window.hubDash) { if (!done && ++tries < 200) setTimeout(init, 50); return; }
    if (done) return; done = true;
    var s = document.createElement('style'); s.textContent = CSS + ECSS; document.head.appendChild(s);
    var r0 = window.hubDash.render; window.hubDash.render = function () { var x = r0.apply(this, arguments); try { inject(); } catch (e) { if (window.console) console.warn(e); } return x; };
    v.addEventListener('click', onClick, true); v.addEventListener('change', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-w') === 'period') { S.period = e.target.value; save(); rerender(); } });
    var mo = new MutationObserver(function () { var m = document.getElementById('dbMain'); if (m && m.firstChild && !m.querySelector('.dbw-bar')) { try { inject(); } catch (e) {} } }); var mm = document.getElementById('dbMain'); if (mm) mo.observe(mm, { childList: true });

    // hold and drag a widget (touch: press and hold; mouse: press and move) to put it somewhere else
    (function () {
      var el = null, timer = 0, sx = 0, sy = 0, on = false, touch = false, grid = null;
      function begin(card) { on = true; el = card; el.classList.add('hc-drag'); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} }
      function over(x, y) {
        if (!on || !grid) return; var t = document.elementFromPoint(x, y), tgt = t && t.closest && t.closest('.dbw'); if (!tgt || tgt === el || tgt.parentNode !== grid) return;
        var r = tgt.getBoundingClientRect(), after = (y > r.top + r.height / 2) || (x > r.left + r.width / 2 && y > r.top); if (after) grid.insertBefore(el, tgt.nextSibling); else grid.insertBefore(el, tgt);
        var vr = v.getBoundingClientRect(); if (y < vr.top + 60) v.scrollTop -= 14; else if (y > vr.bottom - 60) v.scrollTop += 14;
      }
      function end() {
        clearTimeout(timer); document.removeEventListener('mousemove', mm); document.removeEventListener('mouseup', end);
        if (on && grid) { var ord = Array.prototype.map.call(grid.querySelectorAll('.dbw'), function (n) { return n.getAttribute('data-id'); }); var map = {}; S.widgets.forEach(function (q) { map[q.id] = q; }); S.widgets = ord.map(function (i) { return map[i]; }).filter(Boolean); save(); el.classList.remove('hc-drag'); on = false; el = null; rerender(); } else { on = false; el = null; }
      }
      function mm(e) { if (!on && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) begin(el); if (on) { e.preventDefault(); over(e.clientX, e.clientY); } }
      v.addEventListener('mousedown', function (e) { if (e.button !== 0 || touch) return; var h = e.target.closest('.dbw-h'); if (!h || e.target.closest('button')) return; el = h.closest('.dbw'); grid = el.parentNode; sx = e.clientX; sy = e.clientY; document.addEventListener('mousemove', mm); document.addEventListener('mouseup', end); });
      v.addEventListener('touchstart', function (e) { var h = e.target.closest('.dbw-h'); if (!h || e.target.closest('button')) return; touch = true; var c = h.closest('.dbw'); grid = c.parentNode; sx = e.touches[0].clientX; sy = e.touches[0].clientY; clearTimeout(timer); timer = setTimeout(function () { begin(c); }, 380); }, { passive: true });
      v.addEventListener('touchmove', function (e) { if (on) { e.preventDefault(); over(e.touches[0].clientX, e.touches[0].clientY); } else if (Math.abs(e.touches[0].clientX - sx) + Math.abs(e.touches[0].clientY - sy) > 10) clearTimeout(timer); }, { passive: false });
      v.addEventListener('touchend', function () { end(); setTimeout(function () { touch = false; }, 400); }); v.addEventListener('touchcancel', end);
    })();
    window.hubDashBuilder = { get: function () { return S; }, rows: rows, apply: apply, applyR: applyR, rangeOf: rangeOf, prevRange: prevRange, groups: groups, body: body, meas: meas, fmt: fmt, save: save, SRC: SRC, GROUPS: GROUPS, PERIODS: PERIODS, gkey: gkey, pop: pop };
    var prev = window.hubShow; window.hubShow = function (w) { var r = prev.apply(this, arguments); if (w === 'dashboard') { try { inject(); } catch (e) {} } return r; };
  }
  setTimeout(init, 50);
})();

// ===== Stage tones: Day End colours (green won, red lost/overdue, blue active) on every board column =====
(function () {
  var CSS = '[data-tone]{--tone:var(--accent)}' +
    '.tc-col[data-tone],.cm-col[data-tone]{border-top:3px solid var(--accent)}.tc-col[data-tone] .tc-ch,.cm-col[data-tone] .cm-colh{color:var(--tone)}' +
    '.tc-col[data-tone] .tc-card,.cm-col[data-tone] .cm-pc,.cm-col[data-tone] .cm-card{border-left:3px solid rgba(var(--accent-rgb),.55)}';
  function tone(n) {
    n = String(n || '').toLowerCase();
    if (/won|closed this month|resolved|done|complete|live/.test(n) && !/lost/.test(n)) return 'green';
    if (/lost|churn|overdue|urgent|escalat|blocked/.test(n)) return 'rose';
    if (/interest|demo|going|progress|review|working|waiting|open|new|lead/.test(n)) return 'blue';
    if (/no response|pending|hold/.test(n)) return 'amber'; return '';
  }
  function run() {
    Array.prototype.forEach.call(document.querySelectorAll('.tc-col,.cm-col'), function (c) {
      var h = c.querySelector('.tc-ch,.cm-colh'); if (!h) return; var t = tone((h.firstChild && h.firstChild.textContent) || h.textContent);
      if (t) { if (c.getAttribute('data-tone') !== t) c.setAttribute('data-tone', t); } else c.removeAttribute('data-tone');
    });
  }
  var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  var q = null; new MutationObserver(function () { if (q) return; q = setTimeout(function () { q = null; run(); }, 60); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(run, 500);
})();
