// ===== Round 12: full-page record for Deals, Contacts and Tickets (same layout for all three) =====
// Click a deal / contact / ticket anywhere and it opens as a page: details on the left, Overview + Activities in the middle,
// associations on the right. "Edit" still opens the original editor, so nothing was removed.
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dg(x) { return String(x || '').replace(/\D/g, ''); }
  function l9(x) { return dg(x).slice(-9); }
  var IC = {
    note: '<path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8 13h8M8 16.5h5"/>',
    task: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/>',
    call: '<path d="M21 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    whatsapp: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M9.2 8.6c.1 2.4 2.3 4.6 4.6 4.7l1-1.1 1.9.8v1.2c0 .5-.4.9-.9.9-3.3-.2-6-2.9-6.2-6.2 0-.5.4-.9.9-.9h1.2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    ticket: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2.4"/>',
    deal: '<path d="M3 12l5-5 4 3 4-3 5 5-6 6h-6z"/><path d="M8 12l3 2"/>',
    contact: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.8-3.6 3.6-5.4 7.5-5.4s6.7 1.8 7.5 5.4"/>',
    stage: '<path d="M4 12h12m-4-5 5 5-5 5"/><path d="M20 6v12"/>',
    meet: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    more: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    back: '<path d="m14.5 6-6 6 6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'
  };
  function ic(k, c) { return '<svg class="' + (c || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  window.hubIcon = ic; window.hubIconPaths = IC;
  function fmtD(ts, long) { if (!ts) return ''; var d = new Date(ts); if (isNaN(d)) return ''; return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + (long ? ' · ' + (window.hubTime ? window.hubTime.t(ts) : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })) : ''); }
  function monthKey(ts) { var d = new Date(ts); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); }
  function safe(f, d) { try { return f(); } catch (e) { return d; } }

  // ---------- adapters: every kind becomes the same shape ----------
  var KIND = { d: { label: 'Deals', sec: 'dealboard', ico: 'deal' }, c: { label: 'Contacts', sec: 'crm', ico: 'contact' }, t: { label: 'Tickets', sec: 'tickets', ico: 'ticket' } };
  // Round 48: calls / WhatsApp entries belong to a deal by its NAME ("Deal name: what was said"); numbers are no longer stored
  function dayCalls(numbers, kinds, name) {
    var out = [], keys = numbers.map(l9).filter(function (x) { return x.length >= 6; }), nm = String(name || '').trim().toLowerCase(); if (!keys.length && nm.length < 3) return out;
    safe(function () {
      var days = readDays();
      Object.keys(days).forEach(function (k) { var hs = (days[k] && days[k].hours) || {}; Object.keys(hs).forEach(function (hk) { kinds.forEach(function (kind) { ((hs[hk] || {})[kind] || []).forEach(function (e, i) {
        var txt = typeof e === 'string' ? e : [e && e.number, e && e.deal, e && e.notes].join(' ');
        var hd = String(typeof e === 'string' ? e : (e && e.deal) || '').split(':')[0].trim().toLowerCase();
        if ((nm.length >= 3 && hd === nm) || (keys.length && keys.some(function (n) { return dg(txt).indexOf(n) >= 0; }))) out.push({ ts: tsOf(k, hk, i), k: kind === 'whatsapp' ? 'whatsapp' : 'call', title: kind === 'whatsapp' ? 'WhatsApp' : 'Call', text: String(typeof e === 'string' ? e : (e.notes || e.deal || '')) });
      }); }); }); });
    });
    return out;
  }
  function dealModel(key) {
    try { if (window.hubCRM && hubCRM.sync && !S.synced) { S.synced = true; hubCRM.sync(); } } catch (e) {}
    var r = window.hubDeals.rec(key); if (!r) return null; var d = r.d, m = d.meta || {}, tl = [], up = [];
    var dc = dayCalls(d.numbers, ['calls', 'whatsapp'], d.name);
    d.entries.forEach(function (e) {   // Round 120: a call / WhatsApp / ticket saved with a deal stage is a call / WhatsApp / ticket here, not a task
      var sk = e.sk || 'tasks';
      if (sk === 'tasks') { tl.push({ k: 'task', done: true, ts: e.ts, title: 'Task completed', tag: e.stage, text: e.notes }); return; }
      var kd = sk === 'whatsapp' ? 'whatsapp' : sk === 'calls' ? 'call' : 'ticket';
      if (kd !== 'ticket' && dc.some(function (x) { return x.k === kd && x.text === String(e.notes || ''); })) return;
      tl.push({ k: kd, ts: e.ts, title: kd === 'ticket' ? 'Ticket' : kd === 'call' ? 'Call' : 'WhatsApp', tag: e.stage, text: e.notes });
    });
    r.notes.forEach(function (n) { tl.push({ k: 'note', ts: n.ts, title: 'Note', text: n.text }); });
    dc.forEach(function (x) { tl.push(x); });
    r.tickets.forEach(function (t) { tl.push({ k: 'ticket', ts: t.updated || t.created, title: 'Ticket · ' + (t.subject || ''), text: (t.desc || '').slice(0, 220), open: !t.closed, id: t.id }); });
    if (m.follow) up.push({ k: 'task', ts: Date.parse(m.follow + 'T00:00:00') || 0, title: 'Follow-up', text: m.fnote || '', due: m.follow });
    var plan = d.plan ? d.plan + (d.billing && d.plan !== 'Free' ? ' (' + d.billing + ')' : '') : '';
    return { kind: 'd', id: key, name: d.name || '(no deal name)', sub: '', badge: d.stage || 'No stage', numbers: [], email: '', link: (d.links || [])[0] || '', tl: tl, up: up,
      hi: [['Created', fmtD(d.first)], ['Deal stage', d.stage || '—'], ['Last activity', fmtD(d.ts)], ['Amount', d.price ? '$' + d.price : '—']],
      props: [['Owner', window.hubOwners ? window.hubOwners.get('d', key) : ''], ['Deal stage', d.stage || 'No stage'], ['Pipeline', d.pipeline === 'sales' ? 'Sales' : d.pipeline], ['Amount', d.price ? '$' + d.price + (d.mvr ? ' (' + d.mvr + ' MVR)' : '') : ''], ['Plan', plan], ['HubSpot link', (d.links || [])[0] || ''], ['Tags', (d.tags || []).join(', ')], ['Follow-up', [m.follow, m.fnote].filter(Boolean).join(' · ')], ['Renewal', r.renewal], ['Created', fmtD(d.first)], ['Last activity', fmtD(d.ts, true)]],
      assoc: { c: r.contacts.map(function (c) { return { id: c.id, name: window.hubCRM.name(c), sub: [(c.phones || [])[0], (c.emails || [])[0]].filter(Boolean).join(' · ') }; }), t: r.tickets.map(function (t) { return { id: t.id, name: t.subject || 'Ticket', sub: (window.hubTickets.stageName ? window.hubTickets.stageName(t) : '') }; }), d: [] },
      markKey: key };
  }
  function contactModel(id) {
    var r = window.hubCRM.record(id); if (!r) return null; var c = r.c, tl = [], up = [], nm = window.hubCRM.name(c);
    r.tl.forEach(function (x) {
      var k = String(x.k || '').toLowerCase();
      if (k === 'note') tl.push({ k: 'note', ts: x.ts, title: x.t && x.t !== 'Note' ? x.t : 'Note', text: x.d });
      else if (k === 'task completed') tl.push({ k: 'task', done: true, ts: x.ts, title: 'Task completed · ' + (x.t || ''), text: [x.d, x.o].filter(Boolean).join(' · ') });
      else if (k === 'task created') tl.push({ k: 'task', ts: x.ts, title: 'Task created · ' + (x.t || ''), text: x.d, created: true });
      else if (k === 'day end task') tl.push({ k: 'task', done: true, ts: x.ts, title: 'Task completed', tag: x.t, text: x.d });
      else if (k === 'deal') tl.push({ k: 'deal', ts: x.ts, title: x.t, text: x.d });
      else tl.push({ k: /whats/.test(k) ? 'whatsapp' : /call/.test(k) ? 'call' : /mail/.test(k) ? 'mail' : /meet/.test(k) ? 'meet' : 'note', ts: x.ts, title: x.k + (x.t ? ' · ' + x.t : ''), text: [x.d, x.o].filter(Boolean).join(' · ') });
    });
    tl = tl.filter(function (x) { return !x.created; });
    r.tasks.forEach(function (t) { if (t.status !== 'Completed' && t.status !== 'Cancelled') up.push({ k: 'task', ts: Date.parse((t.due || '') + 'T00:00:00') || t.created, title: t.title, text: t.type || '', due: t.due, ctask: t.id }); });
    var nums = c.phones || [], deals = safe(function () { return window.hubDeals.deals().list.filter(function (d) { return d.numbers.some(function (n) { return nums.some(function (p) { return l9(p) && l9(p) === l9(n); }); }) || (c.company && d.name && c.company.toLowerCase() === d.name.toLowerCase()); }); }, []);
    var tickets = safe(function () { return window.hubTickets.all().filter(function (t) { return (t.number && nums.some(function (p) { return l9(p) === l9(t.number); })) || (t.contact && c.company && t.contact.toLowerCase() === c.company.toLowerCase()); }); }, []);
    return { kind: 'c', id: id, name: nm, sub: c.company && c.company !== nm ? c.company : (c.phones || [])[0] || '', badge: c.status || c.type || 'Contact', numbers: nums, email: (c.emails || [])[0] || '', tl: tl, up: up,
      hi: [['Created', fmtD(c.created)], ['Type', c.type || '—'], ['Last contacted', fmtD(c.lastContacted) || '—'], ['Deals', String(deals.length)]],
      props: [['Status', c.status], ['Type', c.type], ['Company', c.company], ['Phone', nums.join(', ')], ['Email', (c.emails || []).join(', ')], ['Source', c.source], ['Tags', (c.tags || []).join(', ')], ['Created', fmtD(c.created)], ['Last contacted', fmtD(c.lastContacted, true)]],
      assoc: { d: deals.map(function (d) { return { id: d.key, name: d.name || d.numbers[0], sub: d.stage || '' }; }), t: tickets.map(function (t) { return { id: t.id, name: t.subject, sub: window.hubTickets.stageName(t) }; }), c: [] } };
  }
  function ticketModel(id) {
    var t = safe(function () { return window.hubTickets.all().filter(function (x) { return x.id === id; })[0]; }); if (!t) return null; var tl = [], up = [];
    tl.push({ k: 'ticket', ts: t.created, title: 'Ticket created', text: t.desc });
    (t.notes || []).forEach(function (n) { tl.push({ k: 'note', ts: n.ts, title: 'Note', text: n.text }); });
    (t.history || []).forEach(function (h) { tl.push({ k: 'stage', ts: h.ts, title: 'Moved' + (h.from ? ' from ' + h.from : '') + ' to ' + h.to, text: '' }); });
    if (t.due) up.push({ k: 'task', ts: Date.parse(t.due + 'T00:00:00') || 0, title: 'Due', text: '', due: t.due });
    var nums = [], st = window.hubTickets.stageName(t);
    var contacts = safe(function () { return window.hubCRM.all().filter(function (c) { return (c.phones || []).some(function (p) { return t.number && l9(p) === l9(t.number); }) || (t.contact && (c.company || '').toLowerCase() === t.contact.toLowerCase()); }); }, []);
    var deals = safe(function () { return window.hubDeals.deals().list.filter(function (d) { return (t.number && d.numbers.some(function (n) { return l9(n) === l9(t.number); })) || (t.deal && d.name.toLowerCase() === t.deal.toLowerCase()) || (t.contact && d.name.toLowerCase() === t.contact.toLowerCase()); }); }, []);
    return { kind: 't', id: id, name: t.subject || 'Ticket', sub: t.deal || '', badge: st || 'Ticket', numbers: nums, email: '', tl: tl, up: up,
      hi: [['Created', fmtD(t.created)], ['Ticket status', st || '—'], ['Last activity', fmtD(t.updated)], ['Priority', t.priority || '—']],
      props: [['Owner', t.owner || ''], ['Ticket status', st], ['Priority', t.priority], ['Category', t.category], ['Deal', t.deal], ['Source', t.source], ['Due date', t.due], ['Ticket #', t.no], ['Created', fmtD(t.created, true)], ['Description', t.desc]],
      assoc: { c: contacts.map(function (c) { return { id: c.id, name: window.hubCRM.name(c), sub: (c.phones || [])[0] || '' }; }), d: deals.map(function (d) { return { id: d.key, name: d.name, sub: d.stage || '' }; }), t: [] } };
  }
  function model(kind, id) { return kind === 'd' ? dealModel(id) : kind === 'c' ? contactModel(id) : ticketModel(id); }

  // ---------- view ----------
  var host = null, S = { stack: [], tab: 'overview', f: 'all', q: '', comp: '', collapsed: false }, rawShow = null;
  function ensure() {
    if (host) return host; host = document.createElement('div'); host.id = 'recView'; host.className = 'rc-view'; host.style.display = 'none';
    ($('frames') || document.body).appendChild(host); host.addEventListener('click', onClick); host.addEventListener('input', function (e) { if (e.target.id === 'rcQ') { S.q = e.target.value; var p = e.target.selectionStart; paintAct(); } }); return host;
  }
  var TYPES = [['all', 'All activities'], ['note', 'Notes'], ['task', 'Tasks'], ['call', 'Calls'], ['whatsapp', 'WhatsApp'], ['ticket', 'Tickets']];
  function items(M) {
    var all = M.tl.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return all.filter(function (x) { return (S.f === 'all' || x.k === S.f || (S.f === 'note' && false)) && (!S.q || (x.title + ' ' + (x.text || '') + ' ' + (x.tag || '')).toLowerCase().indexOf(S.q.toLowerCase()) >= 0); });
  }
  function itemH(x, i) {
    var done = x.done, up = x.due != null;
    var lead = x.k === 'task' ? '<span class="rc-chk' + (done ? ' on' : '') + '">' + (done ? ic('task') : '') + '</span>' : '<span class="rc-ai">' + ic(x.k === 'stage' ? 'stage' : x.k) + '</span>';
    return '<div class="rc-it' + (S.collapsed ? ' sm' : '') + '" data-i="' + i + '">' + lead + '<div class="rc-ib"><div class="rc-ih"><b>' + esc(x.title) + '</b>' + (x.tag ? '<span class="rc-tag">' + esc(x.tag) + '</span>' : '') + '<span class="rc-dt">' + (up ? 'Due ' + esc(x.due) : esc(fmtD(x.ts, true))) + '</span></div>' + (x.text ? '<div class="rc-tx">' + esc(x.text) + '</div>' : '') +
      (x.ctask ? '<button type="button" class="rc-mini" data-a="ctask" data-id="' + esc(x.ctask) + '">Mark complete</button>' : '') + (x.id && x.k === 'ticket' ? '<button type="button" class="rc-mini" data-a="go" data-k="t" data-id="' + esc(x.id) + '">Open ticket</button>' : '') + '</div></div>';
  }
  function actH(M) {
    var its = items(M), up = S.f === 'all' || S.f === 'task' ? M.up.filter(function (x) { return !S.q || (x.title + x.text).toLowerCase().indexOf(S.q.toLowerCase()) >= 0; }) : [], out = '';
    if (up.length) out += '<div class="rc-gh">Upcoming</div>' + up.map(itemH).join('');
    var last = ''; its.forEach(function (x, i) { var mk = monthKey(x.ts) || 'Earlier'; if (mk !== last) { out += '<div class="rc-gh">' + esc(mk) + '</div>'; last = mk; } out += itemH(x, i); });
    return out || '<div class="rc-empty">No activity yet. Use Note or Task above to add one.</div>';
  }
  function paintAct() { var a = $('rcAct'); if (a) { var M = model(cur().kind, cur().id); if (M) a.innerHTML = actH(M); } }
  function cur() { return S.stack[S.stack.length - 1]; }
  function actions(M) {   // Round 47: Note, HubSpot link, Task, Edit (no Email / Call / WhatsApp – they needed contact details)
    function b(cls, ico, lab, href, extra) { return href ? '<a class="rc-a ' + cls + '" ' + (extra || '') + ' href="' + href + '"><span>' + ic(ico) + '</span><i>' + lab + '</i></a>' : '<button type="button" class="rc-a ' + cls + '" ' + (extra || '') + '><span>' + ic(ico) + '</span><i>' + lab + '</i></button>'; }
    var lk = M.link ? '<a class="rc-a" href="' + esc(/^https?:\/\//i.test(M.link) ? M.link : 'https://' + M.link) + '" target="_blank" rel="noopener" title="Open the HubSpot deal"><span>↗</span><i>HubSpot</i></a>' : '';
    var rx = '';
    if (M.kind === 'd' && window.hubDeals && window.hubDeals.rxH) rx = window.hubDeals.rxH(M.id, 'rc');
    return '<div class="rc-acts">' + b('', 'note', 'Note', '', 'data-a="comp" data-v="note"') + lk + rx + b('', 'task', 'Task', '', 'data-a="comp" data-v="task"') + b('', 'edit', 'Edit', '', 'data-a="edit"') + (M.kind === 'd' ? b('', 'edit', 'Plan', '', 'data-a="planedit"') : '') + '</div>';   // Round 119: Plan = see / adjust the plan details
  }
  function compH(M) {
    if (S.comp === 'note') return '<div class="rc-comp"><textarea id="rcT" rows="3" placeholder="Write a note about what happened…"></textarea><div class="rc-cr"><button type="button" class="rc-p" data-a="savenote">Save note</button><button type="button" class="rc-s" data-a="comp" data-v="">Cancel</button></div></div>';
    if (S.comp === 'task') return '<div class="rc-comp"><input id="rcT" placeholder="' + (M.kind === 'c' ? 'Task title' : 'Follow-up note') + '"><input id="rcD" type="date"><div class="rc-cr"><button type="button" class="rc-p" data-a="savetask">Save task</button><button type="button" class="rc-s" data-a="comp" data-v="">Cancel</button></div></div>';
    return '';
  }
  function assocH(M) {
    function box(k, title) { var L = M.assoc[k] || []; if (k === M.kind) return ''; return '<div class="rc-ac"><div class="rc-ach"><b>' + title + '</b><span>' + L.length + '</span></div>' + (L.length ? L.slice(0, 8).map(function (x) { return '<button type="button" class="rc-ar" data-a="go" data-k="' + k + '" data-id="' + esc(x.id) + '"><span class="rc-ai sm">' + ic(KIND[k].ico) + '</span><span><b>' + esc(x.name) + '</b>' + (x.sub ? '<i>' + esc(x.sub) + '</i>' : '') + '</span></button>'; }).join('') : '<div class="rc-none">None yet</div>') + '</div>'; }
    var cnt = { n: M.tl.filter(function (x) { return x.k === 'note'; }).length, t: M.tl.filter(function (x) { return x.k === 'task'; }).length + M.up.length, c: M.tl.filter(function (x) { return x.k === 'call' || x.k === 'whatsapp'; }).length };
    return '<div class="rc-ac"><div class="rc-ach"><b>Summary</b></div><div class="rc-sum"><span><b>' + cnt.n + '</b>Notes</span><span><b>' + cnt.t + '</b>Tasks</span><span><b>' + cnt.c + '</b>Calls & chats</span></div></div>' + box('d', 'Deals') + box('t', 'Tickets');
  }
  function paint() {
    var c = cur(); if (!c) return; var M = model(c.kind, c.id); if (!M) { close(); return; } var K = KIND[c.kind];
    var back = S.stack.length > 1 ? KIND[S.stack[S.stack.length - 2].kind].label : K.label;
    var recent = M.tl.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 5);
    host.innerHTML = '<div class="rc-top"><button type="button" class="rc-back" data-a="back">' + ic('back') + '<span>' + esc(back) + '</span></button></div><div class="rc-grid">' +
      '<aside class="rc-l"><div class="rc-card rc-hero"><div class="rc-ht"><span class="rc-tile">' + ic(K.ico) + '</span><div><h1>' + esc(M.name) + '</h1>' + (M.sub ? '<div class="rc-sub">' + esc(M.sub) + '</div>' : '') + '<span class="rc-badge">' + esc(M.badge) + '</span></div></div>' + actions(M) + quickLog() + '</div>' +
      '<div class="rc-card"><div class="rc-ach"><b>About this ' + (c.kind === 'd' ? 'deal' : c.kind === 'c' ? 'contact' : 'ticket') + '</b></div>' + M.props.filter(function (p) { return p[1]; }).map(function (p) { return '<div class="rc-pr"><i>' + esc(p[0]) + '</i><span>' + esc(p[1]) + '</span></div>'; }).join('') + '</div></aside>' +
      '<main class="rc-m"><div class="rc-tabs"><button type="button" data-a="tab" data-v="overview" class="' + (S.tab === 'overview' ? 'on' : '') + '">Overview</button><button type="button" data-a="tab" data-v="activities" class="' + (S.tab === 'activities' ? 'on' : '') + '">Activities</button></div>' +
      (S.tab === 'overview' ? '<div class="rc-card"><div class="rc-ach"><b>Data highlights</b></div><div class="rc-hi">' + M.hi.map(function (h) { return '<div><i>' + esc(h[0]) + '</i><b>' + esc(h[1]) + '</b></div>'; }).join('') + '</div></div>' +
        '<div class="rc-card"><div class="rc-ach"><b>Recent activities</b><button type="button" class="rc-mini" data-a="tab" data-v="activities">View all</button></div>' + (recent.length ? recent.map(itemH).join('') : '<div class="rc-empty">No activity yet.</div>') + '</div>'
        : '<div class="rc-card"><div class="rc-sf">' + TYPES.map(function (t) { return '<button type="button" data-a="f" data-v="' + t[0] + '" class="' + (S.f === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div class="rc-sr"><input id="rcQ" type="search" placeholder="Search activities" value="' + esc(S.q) + '"><button type="button" class="rc-mini" data-a="collapse">' + (S.collapsed ? 'Expand all' : 'Collapse all') + '</button></div>' + compH(M) + '<div id="rcAct">' + actH(M) + '</div></div>') + '</main>' +
      '<aside class="rc-r">' + assocH(M) + '</aside></div>';
    host.scrollTop = 0;
  }
  var QL = [['Called, no answer', 'Called – no answer'], ['Called, spoke', 'Called – spoke with them'], ['WhatsApp sent', 'WhatsApp message sent'], ['Email sent', 'Email sent'], ['Demo done', 'Demo completed'], ['Needs follow-up', 'Needs follow-up']];
  function quickLog() { return '<div class="rc-qc" aria-label="Log activity"><button type="button" data-a="tpl" class="rc-tplb">✉ Template</button>' + QL.map(function (q, i) { return '<button type="button" data-a="qlog" data-v="' + i + '">' + esc(q[0]) + '</button>'; }).join('') + '</div>'; }
  function open(kind, id, push) {
    ensure(); if (!model(kind, id)) return false;
    var sec = KIND[kind].sec; if (window.current !== sec) { (rawShow || window.hubShow)(sec); }
    if (!push || !S.stack.length) S.stack = [{ kind: kind, id: id }]; else S.stack.push({ kind: kind, id: id });
    S.tab = 'overview'; S.f = 'all'; S.q = ''; S.comp = ''; host.style.display = 'block'; document.body.classList.add('rc-open'); paint(); return true;
  }
  function close() { if (!host) return; host.style.display = 'none'; S.stack = []; document.body.classList.remove('rc-open'); host.innerHTML = ''; }
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), c = cur(); if (!c) return;
    if (a === 'back') { S.stack.pop(); if (S.stack.length) { S.tab = 'overview'; S.comp = ''; paint(); } else close(); }
    else if (a === 'tab') { S.tab = b.getAttribute('data-v'); S.comp = ''; paint(); }
    else if (a === 'f') { S.f = b.getAttribute('data-v'); paint(); }
    else if (a === 'collapse') { S.collapsed = !S.collapsed; paint(); }
    else if (a === 'go') { open(b.getAttribute('data-k'), b.getAttribute('data-id'), true); }
    else if (a === 'comp') { S.comp = b.getAttribute('data-v'); if (S.comp) S.tab = 'activities'; paint(); var t = $('rcT'); if (t) t.focus(); }
    else if (a === 'tpl') { if (window.hubTemplates) window.hubTemplates.pick(c.kind, c.id, function () { paint(); }); }
    else if (a === 'qlog') { var q = QL[+b.getAttribute('data-v')]; if (!q) return; if (c.kind === 'd') { window.hubDeals.addNote(c.id, q[1]); try { if (/WhatsApp/.test(q[1])) window.hubDeals.markSent(c.id, 'wa'); else if (/Email/.test(q[1])) window.hubDeals.markSent(c.id, 'mail'); } catch (x) {} } else if (c.kind === 'c') window.hubCRM.addNote(c.id, q[1]); else window.hubTickets.addNote(c.id, q[1]); S.tab = 'activities'; paint(); }
    else if (a === 'savenote') { var tx = ($('rcT') || {}).value || ''; if (!tx.trim()) return; try { if (window.hubQn39) { var rr = c.kind === 'd' ? window.hubDeals.rec(c.id) : null, dd = rr && rr.d; if (dd) hubQn39.saved($('rcT'), (dd.numbers || [])[0] || '', dd.name || '', tx); else { var mm = model(c.kind, c.id) || {}; hubQn39.saved($('rcT'), (mm.phones || mm.numbers || [])[0] || mm.phone || '', mm.title || mm.name || '', tx); } } } catch (e) {} if (c.kind === 'd') window.hubDeals.addNote(c.id, tx.trim()); else if (c.kind === 'c') window.hubCRM.addNote(c.id, tx.trim()); else window.hubTickets.addNote(c.id, tx.trim()); S.comp = ''; paint(); }
    else if (a === 'savetask') { var ti = ($('rcT') || {}).value || '', du = ($('rcD') || {}).value || ''; if (!ti.trim() && !du) return; if (c.kind === 'd') window.hubDeals.setFollow(c.id, du || new Date().toISOString().slice(0, 10), ti.trim()); else if (c.kind === 'c') window.hubCRM.addTask(c.id, ti.trim() || 'Follow-up', du); else { if (du) window.hubTickets.setDue(c.id, du); if (ti.trim()) window.hubTickets.addNote(c.id, 'Task: ' + ti.trim()); } S.comp = ''; paint(); }
    else if (a === 'ctask') { window.hubCRM.completeTask(b.getAttribute('data-id')); paint(); }
    else if (a === 'rx') { e.stopPropagation(); try { window.hubDeals.rxCycle(b.getAttribute('data-key'), b.getAttribute('data-k')); } catch (er) {} }
    else if (a === 'reach') { if (b.classList.contains('off')) { e.preventDefault(); return; } if (c.kind === 'd' && (b.getAttribute('data-k') === 'wa' || b.getAttribute('data-k') === 'mail')) { try { window.hubDeals.markSent(c.id, b.getAttribute('data-k')); } catch (er) {} } }
    else if (a === 'planedit') { try { window.hubDeals.openOld(c.id); setTimeout(function () { var f = document.getElementById('dlPlanF'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'center' }); }, 60); } catch (er) {} }   // Round 119
    else if (a === 'edit') { var o = c.kind === 'd' ? window.hubDeals.openOld : c.kind === 'c' ? window.hubCRM.openOld : window.hubTickets.openOld; try { o(c.id); } catch (er) {} }
  }
  // clicking a record anywhere opens the page instead of the old pop-up / side view
  function off() { try { return localStorage.getItem('hub_record_off') === '1'; } catch (e) { return false; } } // switch for the older automated tests only
  document.addEventListener('click', function (e) {
    if (off()) return;
    var t = e.target; if (!t.closest) return;
    var v = t.closest('#dealsView,#ticketsView,#crmView'); if (!v) return;
    if (t.closest('select,a,input,textarea,label,.dl-acts,.pg-bar,.fk-panel,.tc-more')) return;
    var b = t.closest('[data-a="open"]'); if (!b) return;
    var kind = v.id === 'dealsView' ? 'd' : v.id === 'ticketsView' ? 't' : 'c', id = kind === 'd' ? b.getAttribute('data-key') : b.getAttribute('data-id');
    if (!id) return; if (kind === 'c' && !v.querySelector('#crmMain>.cm-bar')) return;
    if (open(kind, id)) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  function wrapApis() {
    if (window.hubDeals && !window.hubDeals.__rec) { window.hubDeals.open = function (k) { return off() ? window.hubDeals.openOld(k) : open('d', k); }; window.hubDeals.__rec = 1; }
    if (window.hubTickets && !window.hubTickets.__rec) { window.hubTickets.open = function (k) { return off() ? window.hubTickets.openOld(k) : open('t', k); }; window.hubTickets.__rec = 1; }
    if (window.hubCRM && !window.hubCRM.__rec) { window.hubCRM.open = function (k) { return off() ? window.hubCRM.openOld(k) : open('c', k); }; window.hubCRM.__rec = 1; }
  }
  // leaving the section (tab, menu, search…) closes the page
  rawShow = window.hubShow;
  if (typeof rawShow === 'function') window.hubShow = function (w) { if (host && host.style.display !== 'none' && !opening) close(); return rawShow.apply(this, arguments); };
  var opening = false;
  var origOpen = open; open = function (k, i, p) { opening = true; try { return origOpen(k, i, p); } finally { opening = false; } };
  window.hubRecord = { model: function (k, i) { return model(k, i); }, current: function () { var c = cur(); return c ? { kind: c.kind, id: c.id } : null; }, open: function (k, i) { return open(k, i); }, close: close, isOpen: function () { return !!(host && host.style.display !== 'none'); } };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && host && host.style.display !== 'none' && !document.querySelector('.tc-ov')) { S.stack.pop(); if (S.stack.length) paint(); else close(); } });
  // refresh after the old editor closes
  new MutationObserver(function (m) { if (!host || host.style.display === 'none') return; m.forEach(function (x) { Array.prototype.forEach.call(x.removedNodes, function (n) { if (n.nodeType === 1 && n.classList && n.classList.contains('tc-ov')) setTimeout(function () { if (cur()) paint(); }, 60); }); }); }).observe(document.body, { childList: true });
  setTimeout(wrapApis, 0); window.addEventListener('load', wrapApis); setTimeout(wrapApis, 800);
})();
