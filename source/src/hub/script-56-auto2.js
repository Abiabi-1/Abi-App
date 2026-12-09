// ===== Round 35: Smart rules – automations driven by time of day, call outcomes, best hours, stages, renewals and the clock =====
// Lives in Automations → "Smart rules". Runs while the app is open, and catches up when it opens. Every run is written to the run history.
(function () {
  'use strict';
  if (window.hubAuto2) return;
  var KEY = 'hub_auto2_v1', LOGK = 'hub_runlog_v1';
  var STAGES = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  var CLOSED = ['Closed Won All', 'Closed Lost All', 'Churn'];
  var DAYS = [['1', 'Mon'], ['2', 'Tue'], ['3', 'Wed'], ['4', 'Thu'], ['5', 'Fri'], ['6', 'Sat'], ['0', 'Sun']];
  var TRIG = {
    besthour: { l: 'A contact’s best hour starts', d: 'Fires for each open contact whose best hour to call is right now.', deal: 1, p: [] },
    outcome: { l: 'I log a call outcome', d: 'Runs the moment you tap an outcome (or pick one in Day End).', deal: 1, ev: 1, p: [['oc', 'Outcome', 'sel', ['Any', 'Answered', 'No answer', 'Busy', 'Voicemail', 'Call back', 'Wrong number']]] },
    noanswer: { l: 'Calls in a row are not answered', d: 'After this many unanswered calls to the same contact.', deal: 1, p: [['n', 'Unanswered calls in a row', 'num', 3]] },
    stagedays: { l: 'A deal stays in a stage too long', d: 'Deals that have not moved for this many days.', deal: 1, p: [['stage', 'Stage', 'stage', 'Interested'], ['n', 'Days', 'num', 5]] },
    stagein: { l: 'A deal reaches a stage', d: 'Fires once for each deal that moves into the stage.', deal: 1, p: [['stage', 'Stage', 'stage', 'Demo Completed']] },
    quiet: { l: 'No contact for a while', d: 'Open deals with no entry or note for this many days.', deal: 1, p: [['n', 'Days', 'num', 7]] },
    renewal: { l: 'A renewal is coming up', d: 'Subscriptions renewing within this many days.', deal: 0, ren: 1, p: [['n', 'Days before', 'num', 14]] },
    score: { l: 'A contact becomes hot', d: 'Open deals whose contact score reaches this number.', deal: 1, p: [['n', 'Score (0–100)', 'num', 75]] },
    time: { l: 'At a time of day', d: 'Once a day at this time (also on the next open if the app was closed).', deal: 0, p: [['at', 'Time', 'time', '09:00'], ['days', 'Days', 'days', ['6', '0', '1', '2', '3', '4']]] },
    clock: { l: 'I clock in or out', d: 'Runs when you press a clock button.', deal: 0, ev: 1, p: [['which', 'When I', 'sel', ['in', 'out', 'break', 'back']]] }
  };
  var ACT = {
    task: { l: 'Add a task', p: [['title', 'Task title', 'txt', 'Call {name} – best time {slot}'], ['notes', 'Notes', 'txt', ''], ['due', 'Due', 'sel', ['today', 'tomorrow', 'in 2 days', 'in 3 days', 'in a week', 'next best hour']], ['priority', 'Priority', 'sel', ['normal', 'high', 'low']], ['folder', 'Folder', 'folder', '']] },
    followup: { l: 'Set the follow-up date', deal: 1, p: [['when', 'Date', 'sel', ['today', 'tomorrow', 'in 2 days', 'in 3 days', 'in a week', 'in 2 weeks', 'next best hour']]] },
    stage: { l: 'Move the deal to a stage', deal: 1, p: [['stage', 'Stage', 'stage', 'Interested']] },
    tag: { l: 'Add a tag', deal: 1, p: [['tag', 'Tag', 'txt', 'try-whatsapp']] },
    owner: { l: 'Assign an owner', deal: 1, p: [['name', 'Owner', 'owner', '']] },
    note: { l: 'Add a note', deal: 1, p: [['text', 'Note', 'txt', 'Automation: {oc} · {days} days since last contact']] },
    reorder: { l: 'Change the Tasks order', p: [['mode', 'Order', 'ord', 'auto']] },
    notify: { l: 'Show a reminder', p: [['text', 'Message', 'txt', '{count} contacts usually answer now']] }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function uid() { return 'a2' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function C() { return window.hubCalls; }

  // ---------- store ----------
  function load() { var d = jget(KEY, null); if (!d || !Array.isArray(d.rules)) d = { v: 1, rules: [], seen: {} }; d.seen = d.seen || {}; return d; }
  var S = load(); function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  // Round 150: the rules are kept in memory; when another tab or the cloud changes the saved copy, read it again (else the old memory would overwrite it on the next save)
  window.addEventListener('storage', function (e) { if (e && e.key === KEY) { try { S = load(); } catch (x) {} } });
  function runlog() { return jget(LOGK, []); }
  function addLog(e) { var L = runlog(); L.push(e); if (L.length > 300) L = L.slice(-300); try { localStorage.setItem(LOGK, JSON.stringify(L)); } catch (x) {} }

  // ---------- starter templates ----------
  var TPL = [
    ['Call when they usually answer', { trigger: { type: 'besthour' }, cond: { openOnly: 1 }, actions: [{ type: 'task', title: 'Call {name} now – usually answers around {slot}', notes: 'Score {score}', due: 'today', priority: 'high', folder: '' }], rep: 'day' }],
    ['3 unanswered calls → try WhatsApp', { trigger: { type: 'noanswer', n: 3 }, cond: { openOnly: 1 }, actions: [{ type: 'tag', tag: 'try-whatsapp' }, { type: 'task', title: 'Message {name} on WhatsApp – no answer {n} times', notes: '', due: 'today', priority: 'normal', folder: '' }], rep: 'each' }],
    ['5 unanswered → pause and flag the number', { trigger: { type: 'noanswer', n: 5 }, cond: { openOnly: 1 }, actions: [{ type: 'tag', tag: 'check-number' }, { type: 'followup', when: 'in 2 weeks' }, { type: 'note', text: 'Automation: 5 calls in a row not answered – paused follow-up for 2 weeks' }], rep: 'each' }],
    ['Call back → follow up at the best hour', { trigger: { type: 'outcome', oc: 'Call back' }, cond: {}, actions: [{ type: 'followup', when: 'next best hour' }, { type: 'task', title: 'Call back {name} (best time {slot})', notes: '', due: 'next best hour', priority: 'high', folder: '' }], rep: 'each' }],
    ['Wrong number → find another number', { trigger: { type: 'outcome', oc: 'Wrong number' }, cond: {}, actions: [{ type: 'tag', tag: 'wrong-number' }, { type: 'task', title: 'Find a new number for {name}', notes: 'The last number was wrong', due: 'tomorrow', priority: 'normal', folder: '' }], rep: 'each' }],
    ['Stuck in Interested for 5 days', { trigger: { type: 'stagedays', stage: 'Interested', n: 5 }, cond: {}, actions: [{ type: 'task', title: 'Push {name} to a demo – {days} days in {stage}', notes: '', due: 'today', priority: 'high', folder: '' }], rep: 'each' }],
    ['Demo completed → follow up in 2 days', { trigger: { type: 'stagein', stage: 'Demo Completed' }, cond: {}, actions: [{ type: 'followup', when: 'in 2 days' }, { type: 'task', title: 'Ask {name} how the demo went', notes: '', due: 'in 2 days', priority: 'normal', folder: '' }], rep: 'each' }],
    ['Hot lead (score 75+)', { trigger: { type: 'score', n: 75 }, cond: { openOnly: 1 }, actions: [{ type: 'task', title: 'Hot lead: call {name} (score {score})', notes: '', due: 'today', priority: 'high', folder: '' }], rep: 'day' }],
    ['Renewal in 14 days', { trigger: { type: 'renewal', n: 14 }, cond: {}, actions: [{ type: 'task', title: 'Renewal for {name} due {due}', notes: 'Send the renewal message', due: 'today', priority: 'high', folder: '' }], rep: 'each' }],
    ['Morning: group tasks by best hour', { trigger: { type: 'time', at: '08:30', days: ['6', '0', '1', '2', '3', '4'] }, cond: {}, actions: [{ type: 'reorder', mode: 'slot' }, { type: 'notify', text: 'Tasks grouped by best hour' }], rep: 'day' }],
    ['After lunch: back to best time now', { trigger: { type: 'time', at: '13:00', days: ['6', '0', '1', '2', '3', '4'] }, cond: {}, actions: [{ type: 'reorder', mode: 'auto' }], rep: 'day' }],
    ['Clock in → who answers now', { trigger: { type: 'clock', which: 'in' }, cond: {}, actions: [{ type: 'reorder', mode: 'auto' }, { type: 'notify', text: '{count} contacts usually answer now' }], rep: 'each' }]
  ];

  // ---------- evaluation ----------
  function dealsList() { try { return window.hubDeals.deals().list || []; } catch (e) { return []; } }
  function openDeal(d) { return CLOSED.indexOf(d.stage || '') < 0; }
  function passes(d, cond) {
    cond = cond || {}; if (cond.openOnly && !openDeal(d)) return false; if ((cond.stages || []).length && cond.stages.indexOf(d.stage || '') < 0) return false;
    if (cond.minScore && C() && C().scoreOf(d) < +cond.minScore) return false; return true;
  }
  function slotOf(d) { var c = C(), b = c && c.best(c.profile(d.key)); return b ? c.slotLabel(b.h) : 'its best hour'; }
  function nextOf(d) { var c = C(), nt = c && c.nextTry(c.profile(d.key)); return nt ? nt : null; }
  function vars(d, extra) {
    var c = C(), p = d && c ? c.profile(d.key) : null, o = { name: d ? (d.name || (d.numbers || [])[0] || '') : '', number: d ? (d.numbers || [])[0] || '' : '', stage: d ? d.stage || '' : '', score: d && c ? c.scoreOf(d) : '', slot: d ? slotOf(d) : '', n: p ? p.run : '', days: d && d.ts ? Math.round((Date.now() - d.ts) / 864e5) : '', oc: '', count: 0, due: '' };
    var nt = d ? nextOf(d) : null; o.next = nt ? nt.day + ' ' + nt.label : ''; Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; }); return o;
  }
  function fill(t, v) { return String(t == null ? '' : t).replace(/\{(\w+)\}/g, function (_, k) { return v[k] == null ? '' : v[k]; }).replace(/\s+/g, ' ').trim(); }
  // returns [{d, sig, extra}]
  function targets(rule, ev) {
    var T = rule.trigger || {}, out = [], now = new Date(), c = C(), td = ymd(now), L;
    switch (T.type) {
      case 'besthour': if (!c) return []; dealsList().forEach(function (d) { if (!passes(d, rule.cond)) return; var p = c.profile(d.key); if (!p || c.dead(p) || c.fit(p) !== 2) return; out.push({ d: d, sig: d.key + '|' + td + '|' + now.getHours() }); }); break;
      case 'outcome': if (!ev || ev.type !== 'outcome') return []; if (T.oc && T.oc !== 'Any' && T.oc !== ev.oc) return []; L = dealsList().filter(function (d) { return d.key === ev.key; }); if (!L.length && c) { var dd = c.dealByKey(ev.key); if (dd) L = [dd]; } L.forEach(function (d) { if (passes(d, rule.cond)) out.push({ d: d, sig: d.key + '|' + ev.ts, extra: { oc: ev.oc } }); }); break;
      case 'noanswer': if (!c) return []; dealsList().forEach(function (d) { if (!passes(d, rule.cond)) return; var p = c.profile(d.key); if (!p || p.run < (+T.n || 3) || c.dead(p) === 'wrong') return; out.push({ d: d, sig: d.key + '|' + p.last + '|' + T.n }); }); break;
      case 'stagedays': dealsList().forEach(function (d) { if (d.stage !== T.stage || !d.ts || !passes(d, rule.cond)) return; if ((Date.now() - d.ts) / 864e5 >= (+T.n || 5)) out.push({ d: d, sig: d.key + '|' + d.ts }); }); break;
      case 'stagein': dealsList().forEach(function (d) { if (d.stage !== T.stage || !d.ts || d.ts < (rule.created || 0) || !passes(d, rule.cond)) return; out.push({ d: d, sig: d.key + '|' + d.ts }); }); break;
      case 'quiet': dealsList().forEach(function (d) { if (!d.ts || !openDeal(d) || !passes(d, rule.cond)) return; if ((Date.now() - d.ts) / 864e5 >= (+T.n || 7)) out.push({ d: d, sig: d.key + '|' + d.ts }); }); break;
      case 'score': if (!c) return []; dealsList().forEach(function (d) { if (!passes(d, rule.cond)) return; if (c.scoreOf(d) >= (+T.n || 75)) out.push({ d: d, sig: d.key + '|' + td }); }); break;
      case 'renewal': try { window.hubRenew.all().forEach(function (r) { var dd = Math.round((new Date(r.due + 'T00:00:00') - new Date(td + 'T00:00:00')) / 864e5); if (dd < 0 || dd > (+T.n || 14)) return; var d = dealsList().filter(function (x) { return (x.name || '').toLowerCase() === String(r.name || '').toLowerCase(); })[0] || { key: 'r:' + r.id, name: r.name, numbers: r.number ? [r.number] : [], stage: '', meta: {} }; out.push({ d: d, sig: r.id + '|' + r.due, extra: { due: r.due } }); }); } catch (e) {} break;
      case 'time': var dow = String(now.getDay()); if ((T.days || []).length && T.days.indexOf(dow) < 0) return []; var at = String(T.at || '09:00'); if (pad(now.getHours()) + ':' + pad(now.getMinutes()) < at) return []; out.push({ d: null, sig: td }); break;
      case 'clock': if (!ev || ev.type !== 'clock' || (T.which && T.which !== ev.which)) return []; out.push({ d: null, sig: String(ev.ts) }); break;
    }
    return out;
  }
  function dueOf(w, d) {
    var dt = new Date(); if (w === 'tomorrow') dt.setDate(dt.getDate() + 1); else if (w === 'in 2 days') dt.setDate(dt.getDate() + 2); else if (w === 'in 3 days') dt.setDate(dt.getDate() + 3); else if (w === 'in a week') dt.setDate(dt.getDate() + 7); else if (w === 'in 2 weeks') dt.setDate(dt.getDate() + 14);
    else if (w === 'next best hour' && d && C()) { var nt = C().nextTry(C().profile(d.key)); if (nt) return { date: nt.date, time: pad(nt.h) + ':00' }; }
    return { date: ymd(dt), time: '' };
  }
  function tagDeal(d, tag) { var D = jget('deals_v1', {}); D.meta = D.meta || {}; var m = D.meta[d.key] = D.meta[d.key] || {}; m.tags = m.tags || []; tag = String(tag).replace(/^#/, '').trim(); if (tag && m.tags.indexOf(tag) < 0) m.tags.push(tag); try { localStorage.setItem('deals_v1', JSON.stringify(D)); } catch (e) {} }
  function act(a, d, v, rid, sig, i, dry) {
    var did = '';
    switch (a.type) {
      case 'task': var dd = dueOf(a.due, d); did = 'task “' + fill(a.title, v) + '”'; if (!dry && window.hubTasksAdd) window.hubTasksAdd({ id: 'a2-' + hash(rid + sig + i), title: fill(a.title, v) || 'Follow up', notes: fill(a.notes, v), due: dd.date, time: dd.time, priority: a.priority || 'normal', folder: a.folder || '', rule: rid, ruleName: 'Smart rule', src: d ? { deal: d.name, number: (d.numbers || [])[0] || '' } : undefined }); break;
      case 'followup': if (!d) break; var f = dueOf(a.when, d); did = 'follow-up ' + f.date; if (!dry) try { window.hubDeals.setFollow(d.key, f.date, ''); } catch (e) {} break;
      case 'stage': if (!d) break; did = 'stage → ' + a.stage; if (!dry) try { window.hubDeals.moveTo(d.key, a.stage); } catch (e) {} break;
      case 'tag': if (!d) break; did = 'tag #' + a.tag; if (!dry) tagDeal(d, fill(a.tag, v)); break;
      case 'owner': if (!d) break; did = 'owner ' + a.name; if (!dry) try { window.hubOwners.set('d', d.key, a.name); } catch (e) {} break;
      case 'note': if (!d) break; did = 'note'; if (!dry) try { window.hubDeals.addNote(d.key, fill(a.text, v)); } catch (e) {} break;
      case 'reorder': did = 'Tasks order → ' + a.mode; if (!dry && C()) C().ORD.set('tasks', a.mode, 1); break;
      case 'notify': did = 'reminder'; if (!dry) { toast(fill(a.text, v)); try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Smart rule', { body: fill(a.text, v) }); } catch (e) {} } break;
    }
    return did;
  }
  function run(rule, ev, o) {
    o = o || {}; var T = targets(rule, ev), made = 0, seen = S.seen[rule.id] = S.seen[rule.id] || {}, details = [], countNow = 0;
    if ((rule.trigger || {}).type === 'besthour' || (rule.trigger || {}).type === 'clock') { try { countNow = C().ORD && dealsList().filter(function (d) { var p = C().profile(d.key); return p && C().fit(p) === 2 && openDeal(d) && !C().dead(p); }).length; } catch (e) {} }
    T.forEach(function (t) {
      var sig = rule.rep === 'day' ? (t.d ? t.d.key : 'x') + '|D' + ymd(new Date()) + '|' + ((rule.trigger || {}).type || '') : t.sig; if (!o.dry) { if (seen[sig]) return; seen[sig] = 1; }
      var v = vars(t.d, Object.assign({ count: countNow }, t.extra || {})), did = [];
      (rule.actions || []).forEach(function (a, i) { var r = act(a, t.d, v, rule.id, sig, i, o.dry); if (r) did.push(r); });
      if (did.length) { made++; details.push({ name: t.d ? (t.d.name || (t.d.numbers || [])[0] || '') : '', did: did.join(' · ') }); }
    });
    if (!o.dry) {
      rule.last = Date.now(); rule.runs = (rule.runs || 0) + 1; rule.made = (rule.made || 0) + made; var ks = Object.keys(seen); if (ks.length > 4000) ks.slice(0, ks.length - 3000).forEach(function (k) { delete seen[k]; }); save();
      if (made) { addLog({ ts: Date.now(), rule: rule.id, name: rule.name, trigger: (TRIG[(rule.trigger || {}).type] || {}).l || '', n: made, items: details.slice(0, 6) }); if (!o.silent) toast('“' + rule.name + '” ran for ' + made + (made === 1 ? ' item' : ' items')); try { if (window.hubTasksRefresh) window.hubTasksRefresh(); } catch (e) {} try { if (window.hubDeals) window.hubDeals.render(); } catch (e) {} }
    }
    return { n: made, details: details, hits: T.length };
  }
  function ruleDaily(rule) { return rule.rep === 'day'; }
  function tick(ev) {
    if (!S.rules.length) return; S = load();
    S.rules.forEach(function (r) {
      if (!r.on) return; var T = r.trigger || {}, def = TRIG[T.type]; if (!def) return; if (def.ev && !ev) return; if (ev && !def.ev) return;
      try { run(r, ev, { silent: !ev }); } catch (e) {}
    });
  }
  function fire(type, o) { var ev = Object.assign({ type: type, ts: Date.now() }, o || {}); try { tick(ev); } catch (e) {} }

  // ---------- UI (inside Automations → Smart rules) ----------
  var V = { mode: 'list', ed: null, test: null, logf: '' };
  function blank() { return { id: uid(), name: 'New smart rule', on: true, trigger: { type: 'besthour' }, cond: { openOnly: 1 }, actions: [{ type: 'task', title: 'Call {name} – best time {slot}', notes: '', due: 'today', priority: 'normal', folder: '' }], rep: 'day', created: Date.now(), runs: 0, made: 0 }; }
  function describe(r) {
    var T = r.trigger || {}, d = TRIG[T.type] || { l: T.type }, ps = (d.p || []).map(function (p) { var v = T[p[0]]; return Array.isArray(v) ? '' : v; }).filter(Boolean).join(', ');
    return d.l + (ps ? ' (' + ps + ')' : '') + ' → ' + (r.actions || []).map(function (a) { return (ACT[a.type] || { l: a.type }).l.toLowerCase(); }).join(', ');
  }
  function foldersOpts(sel) { var F = []; try { F = window.hubAuto2.folders ? window.hubAuto2.folders() : []; } catch (e) {} try { F = jget('rules_v1', { folders: [] }).folders || []; } catch (e) {} return '<option value="">No folder (All tasks)</option>' + F.map(function (f) { return '<option value="' + esc(f.id) + '"' + (f.id === sel ? ' selected' : '') + '>' + esc(f.name) + '</option>'; }).join(''); }
  function ownerOpts(sel) { var N = []; try { N = window.hubOwners.names(); } catch (e) { N = ['Me']; } return '<option value="">—</option>' + N.map(function (n) { return '<option' + (n === sel ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join(''); }
  function ordOpts(sel) { var M = C() ? C().ORD.METRICS : []; return M.map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === sel ? ' selected' : '') + '>' + esc(m[1]) + '</option>'; }).join(''); }
  function field(p, val, scope, idx) {
    var k = p[0], lab = p[1], t = p[2], at = 'data-a2f="' + scope + '" data-k="' + k + '"' + (idx != null ? ' data-i="' + idx + '"' : ''), h;
    if (t === 'txt') h = '<input ' + at + ' value="' + esc(val == null ? p[3] : val) + '">';
    else if (t === 'num') h = '<input ' + at + ' type="number" min="1" value="' + esc(val == null ? p[3] : val) + '">';
    else if (t === 'time') h = '<input ' + at + ' type="time" value="' + esc(val == null ? p[3] : val) + '">';
    else if (t === 'sel') h = '<select ' + at + '>' + p[3].map(function (o) { return '<option' + ((val == null ? p[3][0] : val) === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    else if (t === 'stage') h = '<select ' + at + '>' + STAGES.map(function (o) { return '<option' + ((val == null ? p[3] : val) === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    else if (t === 'folder') h = '<select ' + at + '>' + foldersOpts(val) + '</select>';
    else if (t === 'owner') h = '<select ' + at + '>' + ownerOpts(val) + '</select>';
    else if (t === 'ord') h = '<select ' + at + '>' + ordOpts(val == null ? p[3] : val) + '</select>';
    else if (t === 'days') { var cur = val || p[3]; return '<div class="a2-f wide"><span>' + lab + '</span><div class="a2-chips">' + DAYS.map(function (d) { return '<label class="' + (cur.indexOf(d[0]) >= 0 ? 'on' : '') + '"><input type="checkbox" data-a2d="' + d[0] + '"' + (cur.indexOf(d[0]) >= 0 ? ' checked' : '') + '>' + d[1] + '</label>'; }).join('') + '</div></div>'; }
    return '<label class="a2-f"><span>' + lab + '</span>' + h + '</label>';
  }
  function editor() {
    var r = V.ed, T = r.trigger || {}, def = TRIG[T.type], h = '<div class="a2-ed"><div class="a2-top"><button type="button" class="au-btn" data-a2="back">← Back</button><b>' + (S.rules.some(function (x) { return x.id === r.id; }) ? 'Edit smart rule' : 'New smart rule') + '</b></div>';
    h += '<label class="a2-f"><span>Rule name</span><input data-a2r="name" value="' + esc(r.name) + '"></label>';
    h += '<div class="a2-s">When</div><label class="a2-f"><span>Trigger</span><select data-a2r="ttype">' + Object.keys(TRIG).map(function (k) { return '<option value="' + k + '"' + (T.type === k ? ' selected' : '') + '>' + esc(TRIG[k].l) + '</option>'; }).join('') + '</select></label><p class="a2-n">' + esc(def.d) + '</p>';
    h += '<div class="a2-g">' + def.p.map(function (p) { return field(p, T[p[0]], 't'); }).join('') + '</div>';
    if (def.deal || def.ren) {
      h += '<div class="a2-s">Only if</div><div class="a2-g"><label class="a2-f"><span>Minimum contact score</span><input type="number" min="0" max="100" data-a2r="minScore" value="' + esc((r.cond || {}).minScore || '') + '" placeholder="any"></label><label class="a2-f chk"><input type="checkbox" data-a2r="openOnly"' + ((r.cond || {}).openOnly ? ' checked' : '') + '><span>Skip closed deals (won, lost, churn)</span></label></div>';
      h += '<div class="a2-f wide"><span>Only these stages (none selected = any)</span><div class="a2-chips">' + STAGES.map(function (s) { var on = ((r.cond || {}).stages || []).indexOf(s) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-a2s="' + esc(s) + '"' + (on ? ' checked' : '') + '>' + esc(s) + '</label>'; }).join('') + '</div></div>';
    }
    h += '<div class="a2-s">Then do</div>' + (r.actions || []).map(function (a, i) {
      var ad = ACT[a.type] || ACT.task; return '<div class="a2-act"><div class="a2-ah"><select data-a2a="type" data-i="' + i + '">' + Object.keys(ACT).map(function (k) { return '<option value="' + k + '"' + (a.type === k ? ' selected' : '') + '>' + esc(ACT[k].l) + '</option>'; }).join('') + '</select><button type="button" class="au-btn" data-a2="adel" data-i="' + i + '" title="Remove this step">Remove</button></div><div class="a2-g">' + ad.p.map(function (p) { return field(p, a[p[0]], 'a', i); }).join('') + '</div></div>';
    }).join('') + '<button type="button" class="au-btn" data-a2="aadd">+ Add another step</button>';
    h += '<div class="a2-s">Repeat</div><label class="a2-f"><span>For the same contact</span><select data-a2r="rep"><option value="each"' + (r.rep === 'each' ? ' selected' : '') + '>Every time it happens again</option><option value="day"' + (r.rep === 'day' ? ' selected' : '') + '>At most once a day</option></select></label>';
    h += '<p class="a2-n">Variables: {name} {stage} {score} {slot} {next} {n} {days} {oc} {count} {due}</p>';
    if (V.test) h += '<div class="a2-test"><b>Test run – nothing was changed</b>' + (V.test.hits ? '<p class="a2-n">' + V.test.hits + ' match' + (V.test.hits === 1 ? '' : 'es') + ' right now.</p>' + V.test.details.slice(0, 12).map(function (x) { return '<div class="a2-r"><span>' + esc(x.name || 'Everything') + '</span><i>' + esc(x.did) + '</i></div>'; }).join('') : '<p class="a2-n">Nothing matches right now.</p>') + '</div>';
    h += '<div class="a2-bar"><button type="button" class="au-btn p" data-a2="save">Save rule</button><button type="button" class="au-btn" data-a2="test">Test run</button><button type="button" class="au-btn" data-a2="back">Cancel</button></div></div>';
    return h;
  }
  function listHtml() {
    var h = '<div class="a2-top"><button type="button" class="au-btn p" data-a2="new">+ New smart rule</button><button type="button" class="au-btn" data-a2="runall">Run all now</button><button type="button" class="au-btn" data-a2="log">Run history (' + runlog().length + ')</button></div>';
    h += '<p class="a2-n">Smart rules react to the time of day, call outcomes, best hours, stages, renewals and your clock. They run while the app is open and catch up when it opens.</p>';
    h += '<div class="au-h">Start from a template</div><div class="au-chips a2-tpl">' + TPL.map(function (t, i) { return '<label data-a2="tpl" data-i="' + i + '" style="cursor:pointer">' + esc(t[0]) + '</label>'; }).join('') + '</div>';
    if (!S.rules.length) return h + '<div class="tk-empty">No smart rules yet. Pick a template above or create your own.</div>';
    return h + S.rules.map(function (r) {
      return '<div class="au-card" data-a2id="' + esc(r.id) + '" style="--fc:var(--accent)"><div class="m"><b>' + esc(r.name) + (r.on ? '' : ' · off') + '</b><i>' + esc(describe(r)) + '</i><br><i>' + (r.last ? 'Last ran ' + esc(new Date(r.last).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })) : 'Never ran') + ' · ' + (r.made || 0) + ' item' + ((r.made || 0) === 1 ? '' : 's') + ' so far</i></div><div class="a">' +
        '<button type="button" class="au-btn" data-a2="toggle">' + (r.on ? 'Turn off' : 'Turn on') + '</button><button type="button" class="au-btn" data-a2="edit">Edit</button><button type="button" class="au-btn" data-a2="rtest">Test</button><button type="button" class="au-btn" data-a2="dup">Duplicate</button><button type="button" class="au-btn" data-a2="del">Delete</button></div></div>';
    }).join('');
  }
  function logHtml() {
    var L = runlog().slice().reverse(), h = '<div class="a2-top"><button type="button" class="au-btn" data-a2="back">← Back</button><b>Run history</b><button type="button" class="au-btn" data-a2="clearlog">Clear</button></div>';
    if (!L.length) return h + '<div class="tk-empty">Nothing has run yet.</div>';
    return h + L.slice(0, 80).map(function (e) { return '<div class="a2-log"><div><b>' + esc(e.name) + '</b><i>' + esc(new Date(e.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' · ' + esc(e.trigger) + ' · ' + e.n + ' item' + (e.n === 1 ? '' : 's') + '</i></div>' + (e.items || []).map(function (x) { return '<div class="a2-r"><span>' + esc(x.name || 'Everything') + '</span><i>' + esc(x.did) + '</i></div>'; }).join('') + '</div>'; }).join('');
  }
  function tab() { return '<div class="a2-wrap">' + (V.mode === 'edit' && V.ed ? editor() : V.mode === 'log' ? logHtml() : listHtml()) + '</div>'; }
  function redraw() { try { window.hubAuto.redraw(); } catch (e) {} }
  function pop(el) { return el.closest && el.closest('.a2-wrap'); }
  function readEditor(root) {
    var r = V.ed; if (!r) return; root.querySelectorAll('[data-a2r]').forEach(function (x) { var k = x.getAttribute('data-a2r'); if (k === 'name') r.name = x.value; else if (k === 'rep') r.rep = x.value; else if (k === 'minScore') { r.cond = r.cond || {}; r.cond.minScore = x.value ? +x.value : ''; } else if (k === 'openOnly') { r.cond = r.cond || {}; r.cond.openOnly = x.checked ? 1 : 0; } });
    root.querySelectorAll('[data-a2f="t"]').forEach(function (x) { r.trigger[x.getAttribute('data-k')] = x.type === 'number' ? +x.value : x.value; });
    var ds = []; root.querySelectorAll('[data-a2d]').forEach(function (x) { if (x.checked) ds.push(x.getAttribute('data-a2d')); }); if (root.querySelector('[data-a2d]')) r.trigger.days = ds;
    var st = []; root.querySelectorAll('[data-a2s]').forEach(function (x) { if (x.checked) st.push(x.getAttribute('data-a2s')); }); r.cond = r.cond || {}; if (root.querySelector('[data-a2s]')) r.cond.stages = st;
    root.querySelectorAll('[data-a2f="a"]').forEach(function (x) { var i = +x.getAttribute('data-i'); if (r.actions[i]) r.actions[i][x.getAttribute('data-k')] = x.value; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-a2]'); if (!b) return; var root = pop(b); if (!root) return; var a = b.getAttribute('data-a2'), card = b.closest('[data-a2id]'), rid = card ? card.getAttribute('data-a2id') : '', r = S.rules.filter(function (x) { return x.id === rid; })[0];
    if (V.mode === 'edit' && V.ed) readEditor(root);
    if (a === 'new') { V = { mode: 'edit', ed: blank(), test: null }; }
    else if (a === 'tpl') { var t = TPL[+b.getAttribute('data-i')]; var o = blank(); var cp = JSON.parse(JSON.stringify(t[1])); o.name = t[0]; o.trigger = cp.trigger; o.cond = cp.cond; o.actions = cp.actions; o.rep = cp.rep; V = { mode: 'edit', ed: o, test: null }; }
    else if (a === 'back') V = { mode: 'list', ed: null, test: null };
    else if (a === 'edit' && r) V = { mode: 'edit', ed: JSON.parse(JSON.stringify(r)), test: null };
    else if (a === 'save') { var ed = V.ed; if (!ed.name.trim()) ed.name = 'Smart rule'; var i = S.rules.findIndex(function (x) { return x.id === ed.id; }); if (i < 0) S.rules.push(ed); else { ed.runs = S.rules[i].runs; ed.made = S.rules[i].made; ed.last = S.rules[i].last; S.rules[i] = ed; } save(); toast('Rule saved'); V = { mode: 'list', ed: null, test: null }; setTimeout(function () { tick(); }, 50); }
    else if (a === 'test') { V.test = run(V.ed, (TRIG[V.ed.trigger.type] || {}).ev ? { type: V.ed.trigger.type, key: (dealsList()[0] || {}).key, oc: V.ed.trigger.oc && V.ed.trigger.oc !== 'Any' ? V.ed.trigger.oc : 'No answer', which: V.ed.trigger.which, ts: Date.now() } : null, { dry: true }); }
    else if (a === 'rtest' && r) { var res = run(r, (TRIG[r.trigger.type] || {}).ev ? { type: r.trigger.type, key: (dealsList()[0] || {}).key, oc: 'No answer', which: r.trigger.which, ts: Date.now() } : null, { dry: true }); toast(res.hits ? 'Test: ' + res.hits + ' match' + (res.hits === 1 ? '' : 'es') + ' now – e.g. ' + ((res.details[0] || {}).name || '') : 'Test: nothing matches right now'); }
    else if (a === 'toggle' && r) { r.on = !r.on; save(); }
    else if (a === 'dup' && r) { var c = JSON.parse(JSON.stringify(r)); c.id = uid(); c.name = r.name + ' (copy)'; c.runs = 0; c.made = 0; c.last = 0; S.rules.push(c); save(); }
    else if (a === 'del' && r) { if (b.getAttribute('data-arm') === '1') { S.rules = S.rules.filter(function (x) { return x.id !== rid; }); delete S.seen[rid]; save(); } else { b.setAttribute('data-arm', '1'); b.textContent = 'Sure?'; setTimeout(function () { if (b.parentNode) { b.removeAttribute('data-arm'); b.textContent = 'Delete'; } }, 3000); return; } }
    else if (a === 'runall') { var n = 0; S.rules.forEach(function (x) { if (x.on && !(TRIG[x.trigger.type] || {}).ev) n += run(x, null, { silent: true }).n; }); toast(n + ' item' + (n === 1 ? '' : 's') + ' created'); }
    else if (a === 'log') V.mode = 'log';
    else if (a === 'clearlog') { try { localStorage.removeItem(LOGK); } catch (x) {} }
    else if (a === 'aadd') { V.ed.actions.push({ type: 'task', title: 'Follow up {name}', notes: '', due: 'today', priority: 'normal', folder: '' }); }
    else if (a === 'adel') { V.ed.actions.splice(+b.getAttribute('data-i'), 1); if (!V.ed.actions.length) V.ed.actions.push({ type: 'notify', text: 'Rule ran' }); }
    else return;
    e.preventDefault(); redraw();
  }, true);
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.closest) return; var root = pop(el); if (!root || V.mode !== 'edit' || !V.ed) return;
    var k = el.getAttribute('data-a2r'), at = el.getAttribute('data-a2a');
    if (k === 'ttype' || at === 'type') { readEditor(root); if (k === 'ttype') { var t = el.value, d = TRIG[t], tr = { type: t }; d.p.forEach(function (p) { tr[p[0]] = p[3]; }); V.ed.trigger = tr; } else { var i = +el.getAttribute('data-i'), nt = el.value, na = { type: nt }; ACT[nt].p.forEach(function (p) { na[p[0]] = p[3]; }); V.ed.actions[i] = na; } V.test = null; redraw(); return; }
    if (el.matches('[data-a2d],[data-a2s]')) { el.parentNode.classList.toggle('on', el.checked); }
  });

  // ---------- hooks: events + timers ----------
  document.addEventListener('hubcalls', function (e) { var d = e.detail || {}; if (!d.oc) return; fire('outcome', { key: d.key, oc: d.oc }); setTimeout(function () { try { tick(); } catch (x) {} }, 200); });
  function wrapHR() { if (!window.hubHR || window.hubHR.__a2) return false; var o = window.hubHR.act; if (typeof o !== 'function') return false; window.hubHR.__a2 = 1; window.hubHR.act = function (a) { var r = o.apply(this, arguments); try { if (a === 'in' || a === 'out' || a === 'break' || a === 'back') setTimeout(function () { fire('clock', { which: a }); }, 400); } catch (e) {} return r; }; return true; }
  var tries = 0, iv = setInterval(function () { if (wrapHR() || ++tries > 40) clearInterval(iv); }, 500);
  setTimeout(function () { try { tick(); } catch (e) {} }, 5000);
  setInterval(function () { try { C() && C().bust(); tick(); } catch (e) {} }, 60000);

  // ---------- styles ----------
  var st = document.createElement('style');
  st.textContent = '.a2-wrap{display:block}.a2-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.a2-top b{flex:1;min-width:0}.a2-n{font-size:.76rem;opacity:.7;line-height:1.45;margin:6px 0}.a2-s{font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin:18px 0 8px;color:var(--accent,#e11d2e)}.a2-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px}.a2-f{display:flex;flex-direction:column;gap:4px;font-size:.74rem;min-width:0}.a2-f span{opacity:.75}.a2-f.wide{grid-column:1/-1;margin-top:8px}.a2-f input:not([type=checkbox]),.a2-f select{font:inherit;font-size:.85rem;padding:9px 10px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.2));background:var(--bar,transparent);color:inherit;width:100%;box-sizing:border-box;min-width:0}.a2-f.chk{flex-direction:row;align-items:center;gap:10px}.a2-f.chk span{opacity:1}.a2-chips{display:flex;flex-wrap:wrap;gap:6px}.a2-chips label{display:inline-flex;gap:6px;align-items:center;font-size:.74rem;padding:6px 11px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.2));cursor:pointer}.a2-chips label.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.18)}.a2-chips input{position:absolute;opacity:0;pointer-events:none;width:0;height:0}' +
    '.a2-act{border:1px solid var(--line,rgba(255,255,255,.14));border-radius:14px;padding:12px;margin:8px 0}.a2-ah{display:flex;gap:8px;margin-bottom:10px}.a2-ah select{flex:1;min-width:0;font:inherit;font-size:.85rem;padding:9px 10px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.2));background:var(--bar,transparent);color:inherit}.a2-bar{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;position:sticky;bottom:0;padding:10px 0;background:linear-gradient(0deg,var(--bar,#000) 70%,transparent)}.a2-test,.a2-log{border:1px solid var(--line,rgba(255,255,255,.14));border-radius:14px;padding:12px;margin:12px 0}.a2-log{margin:8px 0}.a2-log>div:first-child{display:flex;flex-direction:column;gap:2px;margin-bottom:6px}.a2-log i,.a2-r i{font-style:normal;font-size:.72rem;opacity:.65}.a2-r{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px solid var(--line,rgba(255,255,255,.08));font-size:.8rem}.a2-r span{min-width:0;overflow-wrap:anywhere}.a2-r i{text-align:right;max-width:60%;overflow-wrap:anywhere}.a2-tpl label{font-size:.74rem}';
  document.head.appendChild(st);
  window.hubAuto2 = { tab: tab, fire: fire, tick: tick, run: run, rules: function () { return S.rules; }, log: runlog, TRIG: TRIG, ACT: ACT, TPL: TPL, load: function () { S = load(); }, blank: blank, add: function (r) { S.rules.push(r); save(); }, targets: targets, act: act, vars: vars, fill: fill, passes: passes, dealsList: dealsList, STAGES: STAGES };
})();
