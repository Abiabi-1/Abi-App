// ===== Tools: global search, duplicate finder, Trash + activity log, message templates, weekly backup reminder, follow-up notifications =====
(function () {
  'use strict';
  var L = window.hubLib, KEY = 'tools_v1', esc = L.esc, $ = function (i) { return document.getElementById(i); };
  function load() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} o = o && typeof o === 'object' ? o : {}; return { v: 1, trash: Array.isArray(o.trash) ? o.trash : [], log: Array.isArray(o.log) ? o.log : [], templates: Array.isArray(o.templates) ? o.templates : [], tcats: Array.isArray(o.tcats) ? o.tcats : [], lastBackup: o.lastBackup || 0, notified: o.notified && typeof o.notified === 'object' ? o.notified : {} }; }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function digits(x) { return String(x || '').replace(/\D/g, ''); }
  var DAY = 864e5, KIND = { deal: 'Deal', ticket: 'Ticket', lost: 'Lost deal', task: 'Task' };
  function fmt(ts) { return new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function logAdd(D, txt) { D.log.unshift({ ts: Date.now(), txt: txt }); if (D.log.length > 500) D.log.length = 500; }
  function purge(D) { var cut = Date.now() - 30 * DAY; D.trash = D.trash.filter(function (t) { return t.ts > cut; }); }
  var API = {
    trash: function (kind, item, src) { if (!item) return; var D = load(); purge(D); D.trash.unshift({ id: uid('x'), kind: kind, src: src || '', item: item, ts: Date.now(), label: item.name || item.deal || item.subject || item.title || item.number || '' }); logAdd(D, 'Deleted ' + (KIND[kind] || kind) + ': ' + (item.name || item.deal || item.subject || item.title || item.number || '') + (src ? ' (' + src + ')' : '')); save(D); },
    log: function (txt) { var D = load(); logAdd(D, txt); save(D); },
    list: function () { var D = load(); purge(D); return D.trash.slice(); },   // Round 88: Settings → Recently deleted
    restoreId: function (id) { var D = load(), t = D.trash.filter(function (x) { return x.id === id; })[0]; if (!t) return false; restore(t); D.trash = D.trash.filter(function (x) { return x !== t; }); logAdd(D, 'Restored ' + (KIND[t.kind] || t.kind) + ': ' + (t.label || '')); save(D); return true; },
    templates: function () { return load().templates; },
    cats: function () { return load().tcats; },
    fill: function (text, v) { return String(text).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null && v[k] !== '' ? v[k] : m; }); }
  };
  window.hubTools = API;

  // ---------- generic panel ----------
  function panel(title, html, onClick, wide) {
    var o = document.createElement('div'); o.className = 'tc-ov'; o.innerHTML = '<div class="tc-modal' + (wide ? ' wide' : '') + '" style="max-width:' + (wide ? '760px' : '520px') + '"><div class="dl-rh"><h3 style="margin:0">' + esc(title) + '</h3><button type="button" data-x="1" aria-label="Close" style="border:0;background:transparent;font-size:1.1rem;cursor:pointer;color:inherit">✕</button></div><div class="tl-body">' + html + '</div></div>';
    document.body.appendChild(o); o._d = false; o.addEventListener('mousedown', function (e) { o._d = e.target === o; });
    o.addEventListener('click', function (e) { if ((e.target === o && o._d) || (e.target.getAttribute && e.target.getAttribute('data-x'))) return o.remove(); var b = e.target.closest('[data-a]'); if (b && onClick) onClick(b.getAttribute('data-a'), b, o); });
    return o;
  }
  function body(o) { return o.querySelector('.tl-body'); }

  // ---------- global search ----------
  function dayDeals() { var out = []; try { eachTask(readDays(), function (t, k, hk) { out.push({ name: t.deal, number: t.number, notes: t.notes, stage: t.stage, day: k }); }); } catch (e) {} return out; }
  function gather() {
    var rows = [];
    try { window.hubDeals.deals().list.forEach(function (d) { rows.push({ sec: 'Deals', stage: d.stage || '', plan: d.plan || '', od: !!(d.meta && d.meta.follow && d.meta.follow < L.today() && ['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') < 0), title: d.name || d.numbers[0] || '(no name)', sub: [d.numbers[0], d.stage, d.plan].filter(Boolean).join(' · '), hay: [d.name, d.numbers.join(' '), d.email, d.entries.map(function (e) { return e.notes; }).join(' '), (d.tags || []).join(' ')].join(' '), go: function () { window.hubShow('dealboard'); setTimeout(function () { window.hubDeals.open(d.key); }, 250); } }); }); } catch (e) {}
    try { ((JSON.parse(localStorage.getItem('tickets_v1')) || {}).tickets || []).forEach(function (t) { rows.push({ sec: 'Tickets', od: !!(!t.closed && t.due && t.due < L.today()), title: '#' + t.no + ' ' + t.subject, sub: [t.closed ? 'closed' : 'open'].filter(Boolean).join(' · '), hay: [t.subject, t.desc, t.contact, t.number, t.deal, (t.notes || []).map(function (n) { return n.text; }).join(' ')].join(' '), go: function () { window.hubShow('tickets'); } }); }); } catch (e) {}
    try { ((JSON.parse(localStorage.getItem('followTasks_v1')) || {}).tasks || []).forEach(function (t) { rows.push({ sec: 'Tasks', od: !!(!t.done && t.due && t.due < L.today()), title: t.title, sub: t.due || '', hay: [t.title, t.notes].join(' '), go: function () { window.hubShow('tasks'); } }); }); } catch (e) {}
    try { window.hubLost.entries().list.forEach(function (e) { rows.push({ sec: 'Lost Deals', title: e.deal || '(no name)', sub: [e.reason].filter(Boolean).join(' · '), hay: [e.deal, e.number, e.notes, e.reason].join(' '), go: function () { window.hubShow('lost'); } }); }); } catch (e) {}
    var seen = {}; dayDeals().forEach(function (d) { if (!d.notes) return; var k = d.day + '|' + d.name + '|' + d.notes; if (seen[k]) return; seen[k] = 1; rows.push({ sec: 'Day End notes', title: d.name || '(no name)', sub: d.day + (d.stage ? ' · ' + d.stage : ''), hay: [d.name, d.number, d.notes].join(' '), go: function () { window.hubShow('day'); } }); });
    try { var H = window.hubHR && window.hubHR.state(), NM = { expenses: 'HR · Expenses', goals: 'HR · Goals', reviews: 'HR · Reviews', learning: 'HR · Learning', docs: 'HR · Documents', directory: 'HR · People', announce: 'HR · Announcements', requests: 'HR · Requests', hiring: 'HR · Hiring', policies: 'HR · Policies', leave: 'HR · Leave' }, TT = { expenses: 'desc', goals: 'title', reviews: 'topic', learning: 'title', docs: 'title', directory: 'name', announce: 'title', requests: 'subject', hiring: 'name', policies: 'title', leave: 'type' }; Object.keys(NM).forEach(function (c) { ((H.col || {})[c] || []).forEach(function (r) { rows.push({ sec: NM[c], title: r[TT[c]] || '(untitled)', sub: [r.date || r.due || r.expires || r.from, r.status || r.stage || r.kind].filter(Boolean).join(' · '), hay: JSON.stringify(r), go: function () { window.hubHR.open({ expenses: 'exp', goals: 'goals', reviews: 'rev', learning: 'learn', docs: 'docs', directory: 'dir', announce: 'ann', requests: 'req', hiring: 'hire', policies: 'pol', leave: 'leave' }[c]); } }); }); }); } catch (e) {}
    return rows;
  }
  window.hubSearch = { open: function () {
    var rows = gather(), o = panel('Search', '<input id="gsQ" placeholder="Search deals, tickets, tasks, notes  ·  type > for actions" autocomplete="off" style="width:100%"><div id="gsR" style="max-height:60vh;overflow:auto;margin-top:8px"></div>', null, true);
    var q = o.querySelector('#gsQ'), R = o.querySelector('#gsR'), shown = [];
    try { q.insertAdjacentHTML('afterend', window.hubR332.bar()); if (window.hubR332.on()) q.placeholder = 'Search inside notes only'; } catch (e) {}   /* R332 */
    function run() {
      var raw = q.value, P = null; try { P = window.hubR88b ? window.hubR88b.parseQuery(raw) : null; } catch (e) {}   // Round 88: in:… stage:… plan:… overdue and > commands
      if (window.hubR332 && window.hubR332.on() && raw.charAt(0) !== '>') { var nr = window.hubR332.search(raw); shown = nr.rows; R.innerHTML = nr.html; return; }   /* R332: notes only */
      if (raw.charAt(0) === '>') { try { R.innerHTML = window.hubR88b.cmdHtml(raw.slice(1)); } catch (e) { R.innerHTML = ''; } shown = []; return; }
      var t = (P ? P.text : raw).trim().toLowerCase(), dg = t.replace(/\D/g, ''); shown = [];
      if (t.length < 2 && !(P && P.any)) { var rc = ''; try { rc = window.hubR86 ? window.hubR86.recentHtml() : ''; } catch (e) {} R.innerHTML = rc || '<div class="tc-note">Type at least 2 letters or 3 digits.</div>'; return; }   /* Round 86: recent items first */
      rows.forEach(function (r) { if (P && P.any && !window.hubR88b.matchRow(P, r)) return; if (!t || r.hay.toLowerCase().indexOf(t) >= 0 || (dg.length >= 3 && digits(r.hay).indexOf(dg) >= 0)) shown.push(r); });
      var by = {}; shown.slice(0, 80).forEach(function (r) { (by[r.sec] = by[r.sec] || []).push(r); });
      R.innerHTML = shown.length ? '<div class="gs-chips">' + Object.keys(by).map(function (k) { return '<button type="button" data-gj="' + esc(k) + '">' + esc(k) + ' ' + by[k].length + '</button>'; }).join('') + '</div>' + Object.keys(by).map(function (k) { return '<div class="tc-note gs-g" data-g="' + esc(k) + '" style="margin-top:8px"><b>' + esc(k) + '</b> (' + by[k].length + ')</div>' + by[k].map(function (r) { return '<div class="dl-li gs-r" data-i="' + shown.indexOf(r) + '" style="cursor:pointer"><b>' + esc(r.title) + '</b><i>' + esc(r.sub) + '</i></div>'; }).join(''); }).join('') : '<div class="tc-note">Nothing found.</div>';
    }
    q.addEventListener('input', run); setTimeout(function () { q.focus(); }, 30); run();
    o.addEventListener('click', function (e) { var nb = e.target.closest('[data-r332]'); if (nb) { var nn = window.hubR332.toggle(); nb.classList.toggle('on', nn); nb.setAttribute('aria-pressed', nn); q.placeholder = nn ? 'Search inside notes only' : 'Search deals, tickets, tasks, notes  ·  type > for actions'; run(); q.focus(); return; } var gj = e.target.closest('[data-gj]'); if (gj) { var g = Array.prototype.filter.call(o.querySelectorAll('.gs-g'), function (x) { return x.getAttribute('data-g') === gj.getAttribute('data-gj'); })[0]; if (g) g.scrollIntoView({ block: 'start' }); return; } var li = e.target.closest('.gs-r'); if (li) { var r = shown[+li.getAttribute('data-i')]; o.remove(); if (r) r.go(); } });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = o.querySelector('.gs-r'); if (f) f.click(); } });
  } };

  // ---------- duplicates ----------
  function dupes() {
    var groups = [], byLink = {}, byName = {};
    try { window.hubDeals.deals().list.forEach(function (d) { var nm = String(d.name || '').toLowerCase().trim(); if (nm) (byName[nm] = byName[nm] || []).push(d); (d.links || []).forEach(function (l) { l = String(l).toLowerCase(); (byLink[l] = byLink[l] || []).push(d); }); }); } catch (e) {}
    var seen = {};
    function add(label, arr) { var u = []; arr.forEach(function (d) { if (u.indexOf(d) < 0) u.push(d); }); if (u.length < 2) return; var id = u.map(function (d) { return d.key; }).sort().join('~'); if (seen[id]) return; seen[id] = 1; groups.push({ label: label, deals: u, kind: 'deal' }); }
    Object.keys(byLink).forEach(function (k) { add('Same HubSpot link', byLink[k]); });
    Object.keys(byName).forEach(function (k) { add('Same name "' + k + '"', byName[k]); });
    return groups;
  }
  function showDupes() {
    if (window.hubR105 && window.hubR105.dupes) return window.hubR105.dupes();   // Round 105: the new duplicate finder (pick which to keep, real merge)
    var G = dupes();
    function html() { return G.length ? G.map(function (g, gi) { return '<div class="dl-sec"><b>' + esc(g.label) + '</b>' + (g.kind === 'deal' ? g.deals.map(function (d, di) { return '<div class="dl-li">' + esc(d.name || '(no name)') + ' <i>' + esc(d.stage || '') + (d.src === 'manual' ? ' · manual' : ' · from Day End') + '</i>' + (d.src === 'manual' ? ' <button type="button" data-a="rm" data-g="' + gi + '" data-d="' + di + '">Remove this one</button>' : '') + '</div>'; }).join('') : g.contacts.map(function (c) { return '<div class="dl-li">' + esc(c.company || [c.first, c.last].filter(Boolean).join(' ') || '(no name)') + ' <i>' + esc((c.phones || [])[0] || '') + '</i></div>'; }).join('') + '<div class="tc-note">Open Contacts to merge or archive.</div>') + '</div>'; }).join('') : '<div class="tc-empty">No duplicates found.</div>'; }
    var o = panel('Duplicate finder', '<div class="tc-note">Deals from Day End cannot be removed here (they are your daily records). Manual deals can.</div><div id="dpList">' + html() + '</div>', function (a, b) {
      if (a === 'rm') { var d = G[+b.getAttribute('data-g')].deals[+b.getAttribute('data-d')], D = JSON.parse(localStorage.getItem('deals_v1') || '{}'); D.manual = (D.manual || []).filter(function (m) { return m.id !== d.key; }); API.trash('deal', { id: d.key, name: d.name, number: d.numbers[0], stage: d.stage, plan: d.plan, billing: d.billing, price: d.price, mvr: d.mvr, regs: d.regs, email: d.email, pipeline: d.pipeline, notes: d.notes0 }, 'Duplicates'); try { localStorage.setItem('deals_v1', JSON.stringify(D)); } catch (e) {} if (window.hubDeals) window.hubDeals.render(); G = dupes(); o.querySelector('#dpList').innerHTML = html(); }
    }, true);
  }

  // ---------- trash + activity ----------
  function restore(t) {
    var it = t.item;
    if (t.kind === 'deal') { var D = null; try { D = JSON.parse(localStorage.getItem('deals_v1')); } catch (e) {} D = D || {}; D.manual = D.manual || []; if (!D.manual.some(function (m) { return m.id === it.id; })) D.manual.push(it); localStorage.setItem('deals_v1', JSON.stringify(D)); if (window.hubDeals) window.hubDeals.render(); }
    else if (t.kind === 'ticket') { if (window.hubTickets && window.hubTickets.restore) window.hubTickets.restore(it); }
    else if (t.kind === 'task') { var Tk = null; try { Tk = JSON.parse(localStorage.getItem('followTasks_v1')); } catch (e) {} Tk = Tk && typeof Tk === 'object' ? Tk : {}; Tk.tasks = Array.isArray(Tk.tasks) ? Tk.tasks : []; if (!Tk.tasks.some(function (m) { return m.id === it.id; })) Tk.tasks.push(it); localStorage.setItem('followTasks_v1', JSON.stringify(Tk)); try { window.dispatchEvent(new StorageEvent('storage', { key: 'followTasks_v1', newValue: localStorage.getItem('followTasks_v1'), storageArea: window.localStorage })); } catch (e) {} try { window.hubShow(window.current || 'tasks'); } catch (e) {} }   // Round 88
    else if (t.kind === 'lost') { var Lx = null; try { Lx = JSON.parse(localStorage.getItem('lostDeals_v1')); } catch (e) {} Lx = Lx || { v: 1, manual: [], meta: {}, reasons: [] }; Lx.manual = Lx.manual || []; if (!Lx.manual.some(function (m) { return m.id === it.id; })) Lx.manual.push(it); localStorage.setItem('lostDeals_v1', JSON.stringify(Lx)); if (window.hubLost) window.hubLost.render(); }
  }
  function showTrash(tab) {
    var q = '';
    function html() {
      var D = load(); purge(D); var ql = q.toLowerCase();
      if (tab === 'log') { var ls = D.log.filter(function (x) { return !ql || x.txt.toLowerCase().indexOf(ql) >= 0; }); return ls.length ? ls.map(function (x) { return '<div class="dl-li"><i style="margin:0 8px 0 0">' + esc(fmt(x.ts)) + '</i>' + esc(x.txt) + '</div>'; }).join('') : '<div class="tc-empty">No activity yet.</div>'; }
      var ts = D.trash.filter(function (x) { return !ql || (x.label + ' ' + x.kind + ' ' + x.src).toLowerCase().indexOf(ql) >= 0; });
      return ts.length ? ts.map(function (x) { return '<div class="dl-li"><b>' + esc(x.label || '(no name)') + '</b> <i>' + esc((KIND[x.kind] || x.kind) + ' · ' + x.src + ' · deleted ' + fmt(x.ts) + ' · ' + Math.max(0, 30 - Math.floor((Date.now() - x.ts) / DAY)) + ' days left') + '</i> <button type="button" data-a="restore" data-id="' + x.id + '">Restore</button> <button type="button" data-a="purge" data-id="' + x.id + '">Delete forever</button></div>'; }).join('') : '<div class="tc-empty">Trash is empty. Deleted deals, tickets and lost deals stay here for 30 days.</div>';
    }
    function lines() { var D = load(); return tab === 'log' ? D.log.map(function (x) { return fmt(x.ts) + ' — ' + x.txt; }) : D.trash.map(function (x) { return (x.label || '(no name)') + ' | ' + (KIND[x.kind] || x.kind) + ' | ' + x.src + ' | ' + fmt(x.ts); }); }
    var o = panel('Trash and activity', '<div class="tc-seg" style="margin-bottom:8px"><button type="button" data-a="tab" data-t="trash" class="' + (tab === 'trash' ? 'on' : '') + '">Trash</button><button type="button" data-a="tab" data-t="log" class="' + (tab === 'log' ? 'on' : '') + '">Activity log</button></div><input id="trQ" placeholder="Search" style="width:100%;margin-bottom:8px"><div id="trL">' + html() + '</div><div class="tc-tools" style="margin-top:10px"><button type="button" data-a="copy">Copy</button><button type="button" data-a="xlsx">Export Excel</button><button type="button" data-a="html">Download Report</button></div>', function (a, b) {
      var D = load();
      if (a === 'tab') { o.remove(); showTrash(b.getAttribute('data-t')); return; }
      if (a === 'restore') { var t = D.trash.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0]; if (t) { restore(t); D.trash = D.trash.filter(function (x) { return x !== t; }); logAdd(D, 'Restored ' + (KIND[t.kind] || t.kind) + ': ' + t.label); save(D); L.toast('Restored'); } }
      else if (a === 'purge') { D.trash = D.trash.filter(function (x) { return x.id !== b.getAttribute('data-id'); }); save(D); }
      else if (a === 'copy') { L.copy(lines().join('\n'), 'Copied'); return; }
      else if (a === 'html') { L.download((tab === 'log' ? 'activity-' : 'trash-') + L.today() + '.html', L.reportHtml(tab === 'log' ? 'Activity log' : 'Trash', L.today(), lines().join('\n')), 'text/html;charset=utf-8'); return; }
      else if (a === 'xlsx') { var rows = tab === 'log' ? [['When', 'What']].concat(load().log.map(function (x) { return [fmt(x.ts), x.txt]; })) : [['Name', 'Type', 'From', 'Deleted']].concat(load().trash.map(function (x) { return [x.label, KIND[x.kind] || x.kind, x.src, fmt(x.ts)]; })); var bl = L.xlsx(rows, [34, 16, 16, 24]); if (bl) L.download((tab === 'log' ? 'activity-' : 'trash-') + L.today() + '.xlsx', bl); return; }
      o.querySelector('#trL').innerHTML = html();
    }, true);
    o.querySelector('#trQ').addEventListener('input', function (e) { q = e.target.value; o.querySelector('#trL').innerHTML = html(); });
  }

  // ---------- templates ----------
  function showTemplates() {
    var q = '', cat = 'all', editing = null, catEdit = null;      // editing: null | 'new' | template id
    var PH = ['name', 'deal', 'price', 'plan', 'number'];
    function cats() { return load().tcats; }
    function catName(id) { var c = cats().filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; }
    function chips() {
      var D = load(), n = function (id) { return D.templates.filter(function (t) { return id === 'all' ? true : id === '' ? !t.cat || !catName(t.cat) : t.cat === id; }).length; };
      var h = '<button type="button" class="tp-cat' + (cat === 'all' ? ' on' : '') + '" data-a="tcat" data-id="all">All <em>' + n('all') + '</em></button>';
      D.tcats.forEach(function (c) { h += '<button type="button" class="tp-cat' + (cat === c.id ? ' on' : '') + '" data-a="tcat" data-id="' + c.id + '">' + esc(c.name) + ' <em>' + n(c.id) + '</em></button>'; });
      h += '<button type="button" class="tp-cat' + (cat === '' ? ' on' : '') + '" data-a="tcat" data-id="">Uncategorised <em>' + n('') + '</em></button><button type="button" class="tp-cat add" data-a="tcatnew" title="Add a category">+ Category</button>';
      if (catEdit) h += '<span class="tp-catf"><input id="tpCatIn" placeholder="Category name" value="' + esc(catEdit === 'ren' ? catName(cat) : '') + '" autocomplete="off"><button type="button" class="tc-p" data-a="tcatok">' + (catEdit === 'ren' ? 'Rename' : 'Add') + '</button><button type="button" data-a="tcatno">Cancel</button></span>';
      else if (cat !== 'all' && cat !== '') h += '<span class="tp-catt"><button type="button" data-a="tcatren" title="Rename this category">Rename</button><button type="button" data-a="tcatdel" title="Remove this category (its templates stay, uncategorised)">Remove</button></span>';
      return h;
    }
    function opts(sel) { return '<option value=""' + (!sel ? ' selected' : '') + '>Uncategorised</option>' + cats().map(function (c) { return '<option value="' + c.id + '"' + (sel === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join(''); }
    function card(t) {
      return '<div class="dl-sec tp-card"><div class="tp-ch"><b>' + esc(t.name) + '</b>' + (t.cat && catName(t.cat) ? '<span class="tp-badge">' + esc(catName(t.cat)) + '</span>' : '') + '</div><div class="tc-note" style="white-space:pre-wrap">' + esc(t.text) + '</div><div class="tc-tools"><button type="button" data-a="tcopy" data-id="' + t.id + '">Copy</button><button type="button" data-a="tedit" data-id="' + t.id + '">Edit</button><select class="tp-mv" data-mv="' + t.id + '" title="Move to a category" aria-label="Move to a category"><option value="" disabled selected>Move to…</option>' + opts('__none__').replace(' selected>Uncategorised', '>Uncategorised') + '</select><button type="button" data-a="tdel" data-id="' + t.id + '">Delete</button></div></div>';
    }
    function formHtml() {
      var t = editing && editing !== 'new' ? load().templates.filter(function (x) { return x.id === editing; })[0] : null;
      return '<div class="dl-sec tp-form"><input id="tpName" placeholder="Template name" value="' + esc(t ? t.name : '') + '" autocomplete="off"><select id="tpCat" aria-label="Category">' + opts(t ? t.cat || '' : (cat !== 'all' ? cat : '')) + '</select><textarea id="tpText" rows="4" placeholder="Message / note (use {name} {deal} {price} {plan})">' + esc(t ? t.text : '') + '</textarea><div class="tp-ins">' + PH.map(function (k) { return '<button type="button" data-a="tins" data-k="' + k + '">{' + k + '}</button>'; }).join('') + '</div><div class="tc-tools"><button type="button" class="tc-p" data-a="tsave">' + (t ? 'Save changes' : 'Add template') + '</button><button type="button" data-a="tcancel">Cancel</button></div></div>';
    }
    function html() {
      var D = load(), ql = q.toLowerCase(), l = D.templates.filter(function (t) { var ok = cat === 'all' ? true : cat === '' ? (!t.cat || !catName(t.cat)) : t.cat === cat; return ok && (!ql || (t.name + ' ' + t.text + ' ' + catName(t.cat)).toLowerCase().indexOf(ql) >= 0); });
      var out = '';
      if (cat === 'all' && D.tcats.length) {
        D.tcats.concat([{ id: '', name: 'Uncategorised' }]).forEach(function (c) { var g = l.filter(function (t) { return c.id === '' ? (!t.cat || !catName(t.cat)) : t.cat === c.id; }); if (g.length) out += '<div class="tp-gh">' + esc(c.name) + '</div>' + g.map(card).join(''); });
      } else out = l.map(card).join('');
      return out || '<div class="tc-empty">No templates here yet. Use {name} {deal} {price} {plan} as placeholders.</div>';
    }
    function redraw() { o.querySelector('#tpC').innerHTML = chips(); var ci = o.querySelector('#tpCatIn'); if (ci) setTimeout(function () { ci.focus(); }, 30); o.querySelector('#tpF').innerHTML = editing ? formHtml() : ''; o.querySelector('#tpL').innerHTML = html(); if (editing) setTimeout(function () { var n = o.querySelector('#tpName'); if (n) n.focus(); }, 30); }
    var o = panel('Message templates', '<input id="tpQ" placeholder="Search templates" style="width:100%;margin-bottom:8px"><div id="tpC" class="tp-cats">' + chips() + '</div><div id="tpF"></div><div id="tpL">' + html() + '</div><div class="tc-tools" style="margin-top:10px"><button type="button" class="tc-p" data-a="tnew">+ New template</button><button type="button" data-a="tcopyall">Copy all</button><button type="button" data-a="txlsx">Export Excel</button><button type="button" data-a="thtml">Download Report</button><button type="button" data-a="timpf">Import file</button><button type="button" data-a="timpp">Paste</button></div>', function (a, b) {
      var D = load(), id = b.getAttribute('data-id'), t = D.templates.filter(function (x) { return x.id === id; })[0];
      function add(rows) { var n = 0; rows.forEach(function (r) { if (r.name && r.text && !D.templates.some(function (x) { return x.name === r.name; })) { var cid = ''; if (r.cat) { var c = D.tcats.filter(function (z) { return z.name.toLowerCase() === r.cat.toLowerCase(); })[0]; if (!c) { c = { id: uid('tc'), name: r.cat }; D.tcats.push(c); } cid = c.id; } D.templates.push({ id: uid('tp'), name: r.name, text: r.text, cat: cid }); n++; } }); logAdd(D, 'Imported ' + n + ' template(s)'); save(D); redraw(); L.toast(n ? 'Imported ' + n : 'Nothing new'); }
      function txt() { return load().templates.map(function (x) { return '## ' + x.name + '\n' + x.text; }).join('\n\n'); }
      function parse(t2) { return String(t2).split(/\n\s*\n(?=## )/).map(function (b2) { var ls = b2.replace(/^## /, '').split('\n'); return { name: ls[0].trim(), text: ls.slice(1).join('\n').trim() }; }); }
      if (a === 'tnew') { editing = 'new'; redraw(); }
      else if (a === 'tedit') { editing = id; redraw(); }
      else if (a === 'tcancel') { editing = null; redraw(); }
      else if (a === 'tins') { var ta = o.querySelector('#tpText'); if (ta) { var k = '{' + b.getAttribute('data-k') + '}', p0 = ta.selectionStart == null ? ta.value.length : ta.selectionStart; ta.value = ta.value.slice(0, p0) + k + ta.value.slice(ta.selectionEnd == null ? p0 : ta.selectionEnd); ta.focus(); ta.setSelectionRange(p0 + k.length, p0 + k.length); } }
      else if (a === 'tsave') {
        var nm = o.querySelector('#tpName').value.trim(), tx = o.querySelector('#tpText').value.trim(), cv = o.querySelector('#tpCat').value; if (!nm || !tx) return L.toast('Add a name and a message');
        if (editing && editing !== 'new') { var x = D.templates.filter(function (z) { return z.id === editing; })[0]; if (x) { x.name = nm; x.text = tx; x.cat = cv; } } else D.templates.push({ id: uid('tp'), name: nm, text: tx, cat: cv });
        logAdd(D, (editing && editing !== 'new' ? 'Edited' : 'Added') + ' template: ' + nm); save(D); editing = null; redraw(); L.toast('Saved');
      }
      else if (a === 'tcat') { cat = id; redraw(); }
      else if (a === 'tcatnew') { catEdit = 'new'; redraw(); }
      else if (a === 'tcatren') { if (cat !== 'all' && cat !== '') { catEdit = 'ren'; redraw(); } }
      else if (a === 'tcatno') { catEdit = null; redraw(); }
      else if (a === 'tcatok') { var v = String((o.querySelector('#tpCatIn') || {}).value || '').trim(); if (!v) return L.toast('Type a category name'); var D2 = load(); if (D2.tcats.some(function (c) { return c.name.toLowerCase() === v.toLowerCase() && !(catEdit === 'ren' && c.id === cat); })) return L.toast('That category exists'); if (catEdit === 'ren') { var c2 = D2.tcats.filter(function (c) { return c.id === cat; })[0]; if (c2) c2.name = v; } else { var c = { id: uid('tc'), name: v }; D2.tcats.push(c); cat = c.id; logAdd(D2, 'Added template category: ' + v); } save(D2); catEdit = null; redraw(); }
      else if (a === 'tcatdel') { var c3 = D.tcats.filter(function (c) { return c.id === cat; })[0]; if (c3 && confirm('Remove the category "' + c3.name + '"? Its templates are kept as Uncategorised.')) { D.templates.forEach(function (x) { if (x.cat === cat) x.cat = ''; }); D.tcats = D.tcats.filter(function (c) { return c.id !== cat; }); logAdd(D, 'Removed template category: ' + c3.name); save(D); cat = 'all'; redraw(); } }
      else if (a === 'tdel') { if (t && confirm('Delete this template?')) { D.templates = D.templates.filter(function (x) { return x !== t; }); logAdd(D, 'Deleted template: ' + t.name); save(D); redraw(); } }
      else if (a === 'tcopy') L.copy(t.text, 'Copied'); else if (a === 'tcopyall') L.copy(txt(), 'Copied');
      else if (a === 'thtml') L.download('templates-' + L.today() + '.html', L.reportHtml('Templates', L.today(), txt()), 'text/html;charset=utf-8');
      else if (a === 'txlsx') { var bl = L.xlsx([['Name', 'Message', 'Category']].concat(D.templates.map(function (x) { return [x.name, x.text, catName(x.cat)]; })), [30, 90, 20]); if (bl) L.download('templates-' + L.today() + '.xlsx', bl); }
      else if (a === 'timpf') L.pickFile(function (r) { if (r.kind === 'rows') add(L.table(r.rows).map(function (x) { return { name: String(x.name || '').trim(), text: String(x.message || x.text || '').trim(), cat: String(x.category || '').trim() }; })); else add(parse(r.text)); });
      else if (a === 'timpp') L.ask('Paste templates (## name, then the message)', '', function (v) { add(parse(v)); });
    });
    o.addEventListener('change', function (e) { var sel = e.target.closest && e.target.closest('[data-mv]'); if (!sel) return; var D = load(), t = D.templates.filter(function (x) { return x.id === sel.getAttribute('data-mv'); })[0]; if (t) { t.cat = sel.value; save(D); L.toast('Moved to ' + (catName(t.cat) || 'Uncategorised')); redraw(); } });
    o.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'tpCatIn') { e.preventDefault(); var b = o.querySelector('[data-a=tcatok]'); if (b) b.click(); } });
    o.querySelector('#tpQ').addEventListener('input', function (e) { q = e.target.value; o.querySelector('#tpL').innerHTML = html(); });
  }
  var tst = document.createElement('style'); tst.textContent = '.tp-cats{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;align-items:center}.tp-cat{background:transparent;color:var(--text2);border:1px solid var(--border);border-radius:999px;padding:4px 11px;font:600 .74rem inherit;cursor:pointer}.tp-cat em{font-style:normal;opacity:.6;margin-left:3px}.tp-cat.on{color:var(--on-t,#fff);background:linear-gradient(135deg,var(--btn1,#e12a39),var(--btn2,#8a1520));border-color:transparent}.tp-cat.add{border-style:dashed}.tp-catt{display:inline-flex;gap:4px;margin-left:auto}.tp-catf{display:inline-flex;gap:6px;align-items:center;flex:1 1 100%}.tp-catf input{flex:1;min-width:0}.tp-catt button{background:transparent;border:0;color:var(--text3);font:600 .72rem inherit;cursor:pointer;text-decoration:underline}.tp-gh{margin:12px 0 6px;font:700 .7rem inherit;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}.tp-ch{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tp-badge{font:600 .66rem inherit;border:1px solid var(--border);border-radius:999px;padding:1px 8px;color:var(--text2)}.tp-form{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}.tp-form input,.tp-form select,.tp-form textarea,.tp-mv{width:100%;box-sizing:border-box;min-width:0}.tp-mv{width:auto;max-width:150px}.tp-ins{display:flex;flex-wrap:wrap;gap:4px}.tp-ins button{background:transparent;border:1px solid var(--border);color:var(--text2);border-radius:7px;padding:2px 7px;font:600 .7rem monospace;cursor:pointer}.tp-card{overflow:hidden}'; document.head.appendChild(tst);

  // ---------- backup reminder + follow-up notifications ----------
  function lastBackupTxt() { var D = load(); return D.lastBackup ? new Date(D.lastBackup).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'never'; }
  function backupNow() { var b = $('bkBackup'); if (b) b.click(); }
  function hookBackup() { var b = $('bkBackup'); if (!b || b._tl) return; b._tl = 1; b.addEventListener('click', function () { var D = load(); D.lastBackup = Date.now(); logAdd(D, 'Backup downloaded'); save(D); }); }
  function backupBanner() {
    var D = load(); if (Date.now() - D.lastBackup < 7 * DAY || $('nt-bk')) return;
    var has = false; try { has = !!localStorage.getItem('dayEndReport_v6') || !!localStorage.getItem('dealsTracker_v1'); } catch (e) {} if (!has) return;
    if (window.hubKit) hubKit.notice({ id: 'bk', html: 'Weekly backup is due (last: ' + esc(lastBackupTxt()) + ').', buttons: [{ label: 'Download backup', primary: true, fn: backupNow }, { label: 'Later', fn: function () { try { sessionStorage.setItem('tlBkLater', '1'); } catch (er) {} } }] });
  }
  function notifyDue() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    var D = load(), t = L.today(), dl = null; try { dl = JSON.parse(localStorage.getItem('deals_v1')) || {}; } catch (e) {} var meta = (dl && dl.meta) || {}, any = false;
    Object.keys(meta).forEach(function (k) { var m = meta[k]; if (m && m.follow && m.follow <= t && D.notified[k] !== t + m.follow) { D.notified[k] = t + m.follow; any = true; try { new Notification('Follow-up due', { body: (m.followNote || 'Follow up') + ' (' + m.follow + ')' }); } catch (e) {} } });
    if (any) save(D);
  }

  // ---------- Tools menu entries ----------
  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Customize sections', icon: '↕', fn: function () { if (window.hubCustomize) window.hubCustomize(); } });
  items.push({ label: 'Duplicate finder', icon: '⧉', fn: showDupes });
  items.push({ label: 'Trash and activity', icon: '🗑', fn: function () { showTrash('trash'); } });
  items.push({ label: 'Message templates', icon: '✉', fn: showTemplates });
  items.push({ label: function () { return 'Backup now (last: ' + lastBackupTxt() + ')'; }, icon: '⬇', fn: backupNow });
  items.push({ label: function () { return 'Follow-up notifications' + ('Notification' in window ? (Notification.permission === 'granted' ? ' (on)' : '') : ' (not supported)'); }, icon: '🔔', fn: function () { if (!('Notification' in window)) return L.toast('This browser does not support notifications'); Notification.requestPermission().then(function (p) { L.toast(p === 'granted' ? 'Notifications on while the app is open' : 'Notifications blocked in the browser'); notifyDue(); }); } });
  function boot() { hookBackup(); try { if (!sessionStorage.getItem('tlBkLater')) setTimeout(backupBanner, 6000); } catch (e) {} setInterval(notifyDue, 60000); setTimeout(notifyDue, 4000); setInterval(hookBackup, 4000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else window.addEventListener('load', boot);
})();
