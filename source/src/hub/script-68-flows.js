// ===== Round 45: Automation Studio – automations for everything (sections, triggers, conditions, actions, waits, safety) =====
// Lives in Automations -> Studio. Uses the same record scanner as Rules, the triggers/actions of Smart rules, and the message items of the
// WhatsApp / Email automation, and adds waits, new triggers (schedules, tasks, message intent, quiet hours), new actions (complete/move tasks,
// message tasks from templates, tickets, snapshots, clean-up, web address) and safety (test run, history, undo, limits).
(function () {
  'use strict';
  if (window.hubFlows) return;
  var KEY = 'hub_flows_v1', LOGK = 'hub_runlog_v1', DAYK = 'dayEndReport_v6';
  var CAP_RUN = 100, CAP_DAY = 300;
  function A2() { return window.hubAuto2; }
  function R() { return window.hubRules; }
  function M() { return window.hubMsgAuto; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function hash(s) { var h = 5381, i; s = String(s); for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function uid() { return 'fl' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30); }
  function keyOf(num, name) { var d = digits(num).slice(-9); return d.length >= 6 ? d : slug(name); }
  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function hm() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  // ---------- catalogue ----------
  var SEC = [
    ['msg', '💬', 'Messages', 'WhatsApp and email intent, contacts with no WhatsApp / email, chasing messages you have not ticked'],
    ['day', '📋', 'Day End entries', 'React to wording in entries, quiet hours, end-of-day checks'],
    ['deal', '🤝', 'Deals & pipeline', 'Stage changes, stuck deals, quiet deals, hot contacts'],
    ['call', '📞', 'Calls & timing', 'Unanswered runs, call outcomes, best hour to call'],
    ['task', '✅', 'Tasks', 'Overdue tasks, pile-ups, chains after a task is done'],
    ['tick', '🎫', 'Tickets', 'Tickets open too long, new tickets'],
    ['won', '🏆', 'Won, Lost & renewals', 'Onboarding, win-back, renewals, payments'],
    ['con', '👤', 'Contacts', 'New contacts, contacts that went quiet'],
    ['sch', '⏰', 'Schedules & reminders', 'Daily, weekly, monthly, every N minutes, one date'],
    ['clk', '🕒', 'Clock & shift', 'Clock in, clock out, breaks'],
    ['tidy', '🧹', 'Tidy-up & backups', 'Clear old done tasks, automatic snapshots']
  ];
  var SRC = [['dayend', 'Day End entries'], ['won', 'Won Deals'], ['tickets', 'Tickets'], ['lost', 'Lost Deals'], ['deals', 'Deals board'], ['renewals', 'Renewals']];
  var STATE_SRC = ['deals', 'renewals'];
  var A2SEC = { besthour: 'call', noanswer: 'call', outcome: 'call', stagedays: 'deal', stagein: 'deal', quiet: 'deal', score: 'deal', renewal: 'won', time: 'sch', clock: 'clk' };
  var DUES = ['today', 'tomorrow', 'in 2 days', 'in 3 days', 'in a week'];
  var TR = {
    rec: { l: 'A record matches', d: 'An entry, deal, contact note, ticket or renewal that matches your conditions.', sec: 'day', p: [['source', 'Look in', 'src', 'dayend']] },
    intent: { l: 'I mention a WhatsApp / email', d: 'Day End entries about sending a WhatsApp or email, or where the contact has no WhatsApp / email.', sec: 'msg', p: [['intent', 'When', 'sel', ['will WhatsApp', 'will email', 'no WhatsApp number', 'no email address', 'any of these']]] },
    msgpend: { l: 'Messages are still not ticked', d: 'At a time of day, if today’s WhatsApp / email tasks are still not ticked.', sec: 'msg', p: [['at', 'At', 'time', '18:00'], ['n', 'At least this many', 'num', 1]] },
    gap: { l: 'No Day End entry for a while', d: 'During your shift, nothing was entered for this long (checked once an hour).', sec: 'day', p: [['n', 'Minutes', 'num', 90]] },
    low: { l: 'Fewer than N entries by a time', d: 'At that time of day, today has fewer entries than you want.', sec: 'day', p: [['at', 'By', 'time', '15:00'], ['n', 'Entries', 'num', 10]] },
    overdue: { l: 'A task is overdue', d: 'Open tasks that are this many days past their date.', sec: 'task', p: [['n', 'Days overdue', 'num', 1], ['folder', 'In folder', 'folder', '']] },
    taskdone: { l: 'A task is completed', d: 'Fires after you complete a task (only tasks completed after the automation was saved).', sec: 'task', p: [['folder', 'In folder', 'folder', '']] },
    pile: { l: 'Too many open tasks', d: 'Open tasks reach this number (once a day).', sec: 'task', p: [['n', 'Open tasks', 'num', 15]] },
    interval: { l: 'Every N minutes', d: 'Repeats on a timer, optionally only between two times.', sec: 'sch', p: [['n', 'Minutes', 'num', 60], ['from', 'From (optional)', 'time', ''], ['to', 'To (optional)', 'time', '']] },
    monthly: { l: 'Once a month', d: 'On a day of the month, at a time (the last day if the month is shorter).', sec: 'sch', p: [['dom', 'Day of month', 'num', 1], ['at', 'At', 'time', '09:00']] },
    date: { l: 'On one date', d: 'One time only.', sec: 'sch', p: [['date', 'Date', 'date', ''], ['at', 'At', 'time', '09:00']] }
  };
  function trAll() {
    var o = {}, a = A2() ? A2().TRIG : {}; Object.keys(TR).forEach(function (k) { o[k] = TR[k]; });
    Object.keys(a).forEach(function (k) { if (!o[k]) o[k] = { l: a[k].l, d: a[k].d, sec: A2SEC[k] || 'deal', p: a[k].p, a2: true, ev: !!a[k].ev, deal: !!a[k].deal || !!a[k].ren }; });
    return o;
  }
  var WAIT = [['0', 'right away'], ['15', 'after 15 minutes'], ['60', 'after 1 hour'], ['240', 'after 4 hours'], ['tm', 'tomorrow at 9:00'], ['2880', 'after 2 days'], ['10080', 'after 1 week']];
  var AC = {
    task: { l: 'Add a task', a2: 1 }, msgtask: { l: 'Add a WhatsApp / email task with the message ready', p: [['chan', 'Channel', 'sel', ['WhatsApp', 'Email']], ['tpl', 'Message template', 'tpl', ''], ['due', 'Due', 'sel', DUES]] },
    done_tasks: { l: 'Complete this contact’s open tasks', p: [['folder', 'Only in folder', 'folder', '']] },
    move_tasks: { l: 'Move this contact’s open tasks to a folder', p: [['folder', 'Folder', 'folder', '']] },
    prio: { l: 'Change the priority of this contact’s open tasks', p: [['pri', 'Priority', 'sel', ['high', 'normal', 'low']]] },
    followup: { l: 'Set the follow-up date', a2: 1 }, stage: { l: 'Move the deal to a stage', a2: 1 }, tag: { l: 'Add a tag', a2: 1 }, owner: { l: 'Assign an owner', a2: 1 }, note: { l: 'Add a note to the deal', a2: 1 },
    marksent: { l: 'Mark the deal as messaged', p: [['k', 'Mark as', 'sel', ['WhatsApp sent', 'Email sent']]] },
    ticket: { l: 'Create a ticket', p: [['subject', 'Ticket subject', 'txt', '{name}: follow up'], ['desc', 'Details', 'txt', '{note}']] },
    reorder: { l: 'Change the Tasks order', a2: 1 }, notify: { l: 'Show a reminder', a2: 1 },
    snapshot: { l: 'Take a safety snapshot of all data', p: [] },
    clear_done: { l: 'Delete done tasks older than N days', p: [['n', 'Older than (days)', 'num', 30]] },
    webhook: { l: 'Send to a web address (Zapier, Make, IFTTT, Sheets…)', p: [['url', 'Web address (https://…)', 'txt', '']] }
  };
  function acDef(type) { var d = AC[type] || AC.task; if (d.a2 && A2()) return { l: d.l, p: A2().ACT[type] ? A2().ACT[type].p : [] }; return d; }

  // ---------- store ----------
  function load() { var d = jget(KEY, null); if (!d || !Array.isArray(d.flows)) d = { v: 1, flows: [], seen: {}, queue: [], stats: {}, paused: false }; d.seen = d.seen || {}; d.queue = d.queue || []; d.stats = d.stats || {}; return d; }
  var S = load(); function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function runlog() { return jget(LOGK, []); }
  function addLog(e) { var L = runlog(); L.push(e); if (L.length > 300) L = L.slice(-300); try { localStorage.setItem(LOGK, JSON.stringify(L)); } catch (x) {} }

  // ---------- data helpers ----------
  function days() { var d = jget(DAYK, null); return d && d.days ? d.days : {}; }
  function entriesOf(day) {
    var D = days()[day], out = []; if (!D || !D.hours) return out;
    Object.keys(D.hours).forEach(function (hk) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) { ((D.hours[hk] || {})[sk] || []).forEach(function (e) { if (e != null) out.push({ hk: hk, sk: sk, e: e }); }); }); });
    return out;
  }
  function startOfDay() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function openTasks() { try { return window.hubTasksOpenList(false); } catch (e) { return []; } }
  function allTasks() { try { return window.hubTasksOpenList(true); } catch (e) { return []; } }
  function folderName(id) { try { var f = R().folders().filter(function (x) { return x.id === id; })[0]; return f ? f.name : ''; } catch (e) { return ''; } }
  function dealFor(t) {
    if (t.d) return t.d; var list = A2() ? A2().dealsList() : [], k = keyOf(t.num, t.name), nm = String(t.name || '').trim().toLowerCase(), i;
    for (i = 0; i < list.length; i++) { var d = list[i]; if (k && (d.numbers || []).some(function (n) { return keyOf(n, '') === k && digits(n).length >= 6; })) return d; }
    if (nm) for (i = 0; i < list.length; i++) if (String(list[i].name || '').trim().toLowerCase() === nm) return list[i];
    return null;
  }
  function tasksOf(t) {
    if (t.taskId) return openTasks().filter(function (x) { return x.id === t.taskId; });
    var kk = keyOf(t.num, t.name), sn = slug(t.name); if (!kk && !sn) return [];
    return openTasks().filter(function (x) { return (kk && (x.nums || []).some(function (n) { return keyOf(n, '') === kk && digits(n).length >= 6; })) || (sn.length >= 3 && slug(x.title).indexOf(sn) >= 0); });
  }
  function baseVars() {
    var o = openTasks(), td = today(), od = o.filter(function (x) { return x.due && x.due < td; }).length;
    return { today: td, time: hm(), open: o.length, overdue: od, count: '' };
  }
  var DAYSHORT = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };

  // ---------- conditions ----------
  function synth(f) {
    var c = f.cond || {}, ph = [];
    (c.any || []).forEach(function (t) { if (String(t).trim()) ph.push({ text: String(t).trim(), mode: 'similar', not: false, sim: 80 }); });
    (c.not || []).forEach(function (t) { if (String(t).trim()) ph.push({ text: String(t).trim(), mode: 'similar', not: true, sim: 80 }); });
    var rule = R().blank(); rule.sources = [(f.trigger || {}).source || 'dayend']; rule.phrases = ph; rule.combine = (c.combine === 'all') ? 'all' : 'any';
    if ((c.any || []).filter(function (x) { return String(x).trim(); }).length === 0 && (c.not || []).length) rule.combine = 'all';
    if (c.not && c.not.length && c.any && c.any.length && c.combine !== 'all') rule.combine = 'all';   // "has any of these, but not those"
    rule.ignoreNeg = true;
    if (c.noStage) rule.stageMode = 'none'; else if ((c.stages || []).length) { rule.stageMode = 'in'; rule.stages = c.stages.slice(); }
    if (+c.olderDays > 0) { rule.ageMode = 'older'; rule.ageValue = +c.olderDays; rule.ageUnit = 'days'; }
    else if (+c.newerDays > 0) { rule.ageMode = 'newer'; rule.ageValue = +c.newerDays; rule.ageUnit = 'days'; }
    if (c.openOnly) rule.openOnly = true;
    return rule;
  }
  function scopeOk(f, r) {
    var sc = f.scope || 'today', src = (f.trigger || {}).source || 'dayend'; if (sc === 'all' || STATE_SRC.indexOf(src) >= 0) return true;
    var ts = r.ts || 0; if (!ts) return false; return sc === 'new' ? ts >= (f.created || 0) - 3600e3 : ts >= startOfDay();
  }

  // ---------- targets ----------
  function targetsOf(f, ev) {
    var T = f.trigger || {}, td = today(), now = new Date(), out = [], c = f.cond || {}, bv = baseVars(), defs = trAll(), def = defs[T.type];
    if (!def) return out;
    if (def.a2) {
      if (!A2()) return out; if (!!def.ev !== !!ev) return out; if (ev && ev.type !== T.type) return out;
      A2().targets({ trigger: T, cond: { openOnly: c.openOnly, stages: c.stages, minScore: c.minScore }, created: f.created }, ev).forEach(function (t) {
        var d = t.d, v = A2().vars(d, Object.assign({}, t.extra || {})); Object.keys(bv).forEach(function (k) { if (v[k] == null || v[k] === '') v[k] = bv[k]; });
        out.push({ sig: t.sig, d: d, name: d ? (d.name || (d.numbers || [])[0] || '') : '', num: d ? (d.numbers || [])[0] || '' : '', v: v });
      }); return out;
    }
    if (ev) return out;
    switch (T.type) {
      case 'rec':
        if (!R()) return out; var rule = synth(f), sl = (SRC.filter(function (s) { return s[0] === (T.source || 'dayend'); })[0] || [0, ''])[1];
        R().records([T.source || 'dayend']).forEach(function (r) {
          if (!scopeOk(f, r)) return; var m = R().evalRule(r, rule); if (!m) return;
          var v = Object.assign({}, bv, { name: r.name, number: String(r.number || '').split(' / ')[0], stage: r.stage || '', note: clip(r.notes || r.text, 200), day: r.day || '', source: sl, phrase: m.phrase || '', price: r.price || '' });
          out.push({ sig: r.id, name: r.name, num: String(r.number || '').split(' / ')[0], v: v, day: r.day });
        }); break;
      case 'intent':
        if (!M()) return out; var iv = T.intent || 'any of these', cf = M().cfg(), dl = [];
        if ((f.scope || 'today') === 'all') { Object.keys(days()).forEach(function (k) { if (k >= cf.start && k <= td) dl.push(k); }); } else dl = [td];
        dl.forEach(function (day) {
          M().items(day).forEach(function (it) {
            if (it.state !== 'send' && it.state !== 'unable') return;
            var ok = iv === 'any of these' || (iv === 'will WhatsApp' && it.kind === 'wa' && it.state === 'send') || (iv === 'will email' && it.kind === 'em' && it.state === 'send') ||
              (iv === 'no WhatsApp number' && it.kind === 'wa' && it.state === 'unable') || (iv === 'no email address' && it.kind === 'em' && it.state === 'unable');
            if (!ok) return;
            out.push({ sig: it.id + '|' + it.state, name: it.name, num: it.num, itemId: it.id, day: day, v: Object.assign({}, bv, { name: it.name || it.num, number: it.num, note: it.note, day: day, channel: it.kind === 'wa' ? 'WhatsApp' : 'Email', state: it.state === 'unable' ? 'unable' : 'to send' }) });
          });
        }); break;
      case 'msgpend':
        if (!M() || hm() < (T.at || '18:00')) return out; var pend = M().items(td).filter(function (it) { return (it.state === 'send' || it.state === 'unable') && !it.done; }).length;
        if (pend >= (+T.n || 1)) out.push({ sig: td, name: '', num: '', v: Object.assign({}, bv, { count: pend }) }); break;
      case 'gap':
        var D = days()[td]; if (!D) return out; var s0 = D.shiftStart || '09:00', s1 = D.shiftEnd || '21:00', nw = hm(); if (nw < s0 || nw > s1) return out;
        var last = 0; entriesOf(td).forEach(function (x) { var t = x.e && typeof x.e === 'object' && +x.e.at > 1e11 ? +x.e.at : new Date(td + 'T' + x.hk.slice(0, 2) + ':00:00').getTime(); if (t > last) last = t; });
        if (!last) last = new Date(td + 'T' + s0 + ':00').getTime();
        var gapM = Math.round((Date.now() - last) / 6e4); if (gapM >= (+T.n || 90)) out.push({ sig: td + '|' + now.getHours(), name: '', num: '', v: Object.assign({}, bv, { count: gapM, minutes: gapM }) }); break;
      case 'low':
        if (hm() < (T.at || '15:00')) return out; var cnt = entriesOf(td).length; if (cnt < (+T.n || 10)) out.push({ sig: td, name: '', num: '', v: Object.assign({}, bv, { count: cnt }) }); break;
      case 'overdue':
        openTasks().forEach(function (x) {
          if (!x.due || x.due >= td) return; if (T.folder && x.folder !== T.folder) return;
          var dd = Math.round((new Date(td + 'T00:00:00') - new Date(x.due + 'T00:00:00')) / 864e5); if (dd < (+T.n || 1)) return;
          out.push({ sig: x.id + '|' + x.due, name: x.title, num: (x.nums || [])[0] || '', taskId: x.id, v: Object.assign({}, bv, { name: x.title, title: x.title, number: (x.nums || [])[0] || '', due: x.due, days: dd, folder: folderName(x.folder), note: clip(x.notes, 200) }) });
        }); break;
      case 'taskdone':
        allTasks().forEach(function (x) {
          if (!x.done || !x.doneAt || x.doneAt < (f.created || 0)) return; if (T.folder && x.folder !== T.folder) return;
          out.push({ sig: x.id + '|' + x.doneAt, name: x.title, num: (x.nums || [])[0] || '', v: Object.assign({}, bv, { name: x.title, title: x.title, number: (x.nums || [])[0] || '', folder: folderName(x.folder), note: clip(x.notes, 200) }) });
        }); break;
      case 'pile':
        if (bv.open >= (+T.n || 15)) out.push({ sig: td, name: '', num: '', v: Object.assign({}, bv, { count: bv.open }) }); break;
      case 'interval':
        var n = Math.max(1, +T.n || 60); if (T.from && T.to) { var c0 = hm(); if (T.from <= T.to ? (c0 < T.from || c0 > T.to) : (c0 < T.from && c0 > T.to)) return out; }
        out.push({ sig: 'I' + Math.floor(Date.now() / (n * 6e4)), name: '', num: '', v: Object.assign({}, bv) }); break;
      case 'monthly':
        var last0 = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), want = Math.min(+T.dom || 1, last0);
        if (now.getDate() === want && hm() >= (T.at || '09:00')) out.push({ sig: 'M' + td.slice(0, 7), name: '', num: '', v: Object.assign({}, bv) }); break;
      case 'date':
        if (T.date && td === T.date && hm() >= (T.at || '09:00')) out.push({ sig: 'D' + T.date, name: '', num: '', v: Object.assign({}, bv) }); break;
    }
    return out;
  }

  // ---------- actions ----------
  function fill(t, v) { return String(t == null ? '' : t).replace(/\{(\w+)\}/g, function (_, k) { return v[k] == null ? '' : v[k]; }).replace(/\s+/g, ' ').trim(); }
  function dueOf(w) { var d = new Date(); if (w === 'tomorrow') d.setDate(d.getDate() + 1); else if (w === 'in 2 days') d.setDate(d.getDate() + 2); else if (w === 'in 3 days') d.setDate(d.getDate() + 3); else if (w === 'in a week') d.setDate(d.getDate() + 7); return ymd(d); }
  function waitMs(w) { if (w === 'tm') { var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.getTime() - Date.now(); } return (+w || 0) * 6e4; }
  function doAct(f, a, t, sig, idx, dry, made) {
    var v = t.v || {}, d = dealFor(t), did = '', id, dd, ts;
    switch (a.type) {
      case 'task': case 'followup': case 'stage': case 'tag': case 'owner': case 'note': case 'reorder': case 'notify':
        if (!A2()) break;
        if (['followup', 'stage', 'tag', 'owner', 'note'].indexOf(a.type) >= 0 && !d) return 'skipped (' + (AC[a.type].l.toLowerCase()) + ': no matching deal)';
        did = A2().act(a, d, v, f.id, sig, idx, dry);
        if (a.type === 'task' && !dry) made.push('a2-' + hash(f.id + sig + idx));
        return did;
      case 'msgtask':
        var wa = a.chan !== 'Email', fid = ''; try { fid = M() ? M().folderId(wa ? 'wa' : 'em') : ''; } catch (e) {}
        var body = '{note}', tp = null; try { tp = (window.hubTemplates.list() || []).filter(function (x) { return x.id === a.tpl; })[0]; } catch (e) {}
        if (tp) { try { body = window.hubTemplates.fill(tp.text || tp.body || '', Object.assign({}, v, { name: v.name, number: v.number })); } catch (e) { body = tp.text || ''; } }
        var title = (wa ? 'WhatsApp – ' : 'Email – ') + (v.name || v.number || 'contact'); did = 'task “' + title + '”';
        if (!dry && window.hubTasksAdd) { id = 'fl-' + hash(f.id + sig + idx); window.hubTasksAdd({ id: id, title: title, notes: fill(body, v) || fill('{note}', v), due: dueOf(a.due), time: '', remind: null, priority: 'normal', folder: fid, nums: v.number ? [v.number] : [], created: Date.now(), auto: false, rule: false }); made.push(id); }
        return did;
      case 'done_tasks':
        var L = tasksOf(t).filter(function (x) { return !a.folder || x.folder === a.folder; }); did = 'completed ' + L.length + ' task' + (L.length === 1 ? '' : 's'); if (!dry) L.forEach(function (x) { window.hubTasksPatch(x.id, { done: true }); }); return L.length || dry ? did : '';
      case 'move_tasks':
        if (!a.folder) return 'skipped (no folder chosen)'; var L2 = tasksOf(t); did = 'moved ' + L2.length + ' task' + (L2.length === 1 ? '' : 's') + ' to ' + (folderName(a.folder) || 'folder'); if (!dry) L2.forEach(function (x) { window.hubTasksPatch(x.id, { folder: a.folder, edited: true }); }); return L2.length || dry ? did : '';
      case 'prio':
        var L3 = tasksOf(t); did = 'priority ' + (a.pri || 'high') + ' on ' + L3.length + ' task' + (L3.length === 1 ? '' : 's'); if (!dry) L3.forEach(function (x) { window.hubTasksPatch(x.id, { priority: a.pri || 'high' }); }); return L3.length || dry ? did : '';
      case 'marksent':
        if (!d) return 'skipped (mark messaged: no matching deal)'; did = 'marked ' + (a.k || 'WhatsApp sent').toLowerCase(); if (!dry) try { window.hubDeals.markSent(d.key, a.k === 'Email sent' ? 'mail' : 'wa'); window.hubDeals.addNote(d.key, (a.k || 'WhatsApp sent') + ' (automation)'); } catch (e) {} return did;
      case 'ticket':
        did = 'ticket “' + fill(a.subject, v) + '”'; if (!dry && window.hubTickets && window.hubTickets.create) try { window.hubTickets.create({ subject: fill(a.subject, v) || 'Follow up', contact: v.name, number: v.number, desc: fill(a.desc, v) }); } catch (e) {} return did;
      case 'snapshot':
        did = 'safety snapshot'; if (!dry && window.hubSafety) try { window.hubSafety.snapshot('Automation: ' + f.name, true); } catch (e) {} return did;
      case 'clear_done':
        var lim = Date.now() - (+a.n || 30) * 864e5, old = allTasks().filter(function (x) { return x.done && x.doneAt && x.doneAt < lim; }).map(function (x) { return x.id; });
        did = 'delete ' + old.length + ' done task' + (old.length === 1 ? '' : 's') + ' older than ' + (+a.n || 30) + ' days'; if (!dry && old.length && window.hubTasksRemove) { try { window.hubSafety && window.hubSafety.snapshot('Before clean-up: ' + f.name, true); } catch (e) {} window.hubTasksRemove(old); } return did;
      case 'webhook':
        var u = String(a.url || '').trim(); if (!/^https:\/\//i.test(u)) return 'skipped (web address must start with https://)';
        did = 'sent to web address'; if (!dry) try { fetch(u, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ automation: f.name, section: f.section, at: new Date().toISOString(), data: v }) }).catch(function () {}); } catch (e) {} return did;
    }
    return did;
  }
  function contactedSince(q) {
    try {
      if (q.t.itemId && M()) { var it = M().items(q.t.day || today()).filter(function (x) { return x.id === q.t.itemId; })[0]; if (it && it.done) return 'ticked'; }
      if (q.t.taskId) { var tk = allTasks().filter(function (x) { return x.id === q.t.taskId; })[0]; if (tk && tk.done) return 'task done'; }
      var kk = keyOf(q.t.num, q.t.name), hit = false; if (!kk) return '';
      [ymd(new Date(q.ts)), today()].filter(function (x, i, a) { return a.indexOf(x) === i; }).forEach(function (day) {
        entriesOf(day).forEach(function (x) { var e = x.e, num = e && typeof e === 'object' ? (e.number || '') : (String(e).match(/^\s*(\+?\d[\d\s().+-]{4,}?)\s*:/) || [0, ''])[1], nm = e && typeof e === 'object' ? (e.deal || '') : '';
          if (keyOf(num, nm) !== kk) return; var at = e && typeof e === 'object' && +e.at > 1e11 ? +e.at : 0; if (at && at > q.ts) hit = true; });
      });
      return hit ? 'newer entry' : '';
    } catch (e) { return ''; }
  }

  // ---------- run ----------
  function bump(f, n) {
    var st = S.stats[f.id] = S.stats[f.id] && S.stats[f.id].day === today() ? S.stats[f.id] : { day: today(), n: 0 }; st.n += n;
    if (st.n > CAP_DAY) { f.on = false; addLog({ ts: Date.now(), rule: f.id, name: f.name, trigger: 'Paused: more than ' + CAP_DAY + ' actions today', n: 0, items: [], src: 'studio' }); return false; } return true;
  }
  function run(f, ev, o) {
    o = o || {}; var defs = trAll(), def = defs[(f.trigger || {}).type]; if (!def) return { n: 0, details: [], hits: 0 };
    var T; try { T = targetsOf(f, ev); } catch (e) { T = []; }
    var seen = S.seen[f.id] = S.seen[f.id] || {}, made = [], details = [], n = 0, hits = T.length, nowD = new Date(), rep = f.rep || 'once';
    T.slice(0, 2000).forEach(function (t) {
      if (n >= CAP_RUN && !o.dry) return;
      var sig = rep === 'day' ? t.sig + '|D' + today() : rep === 'hour' ? t.sig + '|H' + today() + nowD.getHours() : t.sig;
      if (!o.dry) { if (seen[sig]) return; seen[sig] = Date.now(); }
      var did = [];
      (f.actions || []).forEach(function (a, i) {
        var w = waitMs(a.wait);
        if (w > 0) { did.push('later: ' + ((WAIT.filter(function (x) { return x[0] === String(a.wait); })[0] || [0, ''])[1]) + ' – ' + (acDef(a.type).l.toLowerCase())); if (!o.dry) S.queue.push({ id: uid(), fid: f.id, runAt: Date.now() + w, ai: i, ts: Date.now(), cancel: !!a.cancel, sig: sig, t: { name: t.name, num: t.num, v: t.v, dealKey: t.d ? t.d.key : '', taskId: t.taskId || '', itemId: t.itemId || '', day: t.day || '' } }); return; }
        if (!o.dry && !bump(f, 1)) return; var r = doAct(f, a, t, sig, i, o.dry, made); if (r) did.push(r);
      });
      if (did.length) { n++; details.push({ name: t.name || (t.v && t.v.name) || '', did: did.join(' · ') }); }
    });
    if (!o.dry) {
      f.last = Date.now(); f.runs = (f.runs || 0) + 1; f.made = (f.made || 0) + n; if (made.length) f.lastIds = made;
      var ks = Object.keys(seen); if (ks.length > 5000) ks.sort(function (a, b) { return seen[a] - seen[b]; }).slice(0, ks.length - 4000).forEach(function (k) { delete seen[k]; });
      save();
      if (n) { addLog({ ts: Date.now(), rule: f.id, name: f.name, trigger: def.l, n: n, items: details.slice(0, 6), src: 'studio' }); if (!o.silent) toast('“' + f.name + '” ran for ' + n + (n === 1 ? ' item' : ' items')); }
    }
    return { n: n, details: details, hits: hits };
  }
  function runQueue() {
    var now = Date.now(), keep = [], todo = []; S.queue.forEach(function (q) { (q.runAt <= now ? todo : keep).push(q); }); if (!todo.length) return;
    S.queue = keep; save();
    todo.forEach(function (q) {
      var f = S.flows.filter(function (x) { return x.id === q.fid; })[0]; if (!f || !f.on || S.paused) return; var a = (f.actions || [])[q.ai]; if (!a) return;
      var why = q.cancel ? contactedSince(q) : ''; if (why) { addLog({ ts: Date.now(), rule: f.id, name: f.name, trigger: 'Skipped a waiting step (' + why + ')', n: 0, items: [{ name: q.t.name, did: 'cancelled: already followed up (' + why + ')' }], src: 'studio' }); return; }
      var t = { name: q.t.name, num: q.t.num, v: q.t.v, taskId: q.t.taskId, itemId: q.t.itemId, day: q.t.day, d: null };
      if (q.t.dealKey) { t.d = (A2() ? A2().dealsList() : []).filter(function (d) { return d.key === q.t.dealKey; })[0] || null; }
      var made = []; if (!bump(f, 1)) return; var r = doAct(f, a, t, q.sig, q.ai, false, made); f.made = (f.made || 0); if (made.length) f.lastIds = (f.lastIds || []).concat(made);
      addLog({ ts: Date.now(), rule: f.id, name: f.name, trigger: 'Waiting step ran', n: 1, items: [{ name: q.t.name, did: r || (acDef(a.type).l.toLowerCase()) }], src: 'studio' }); save();
    });
  }
  var lastTick = 0;
  function tick(ev) {
    S = load(); if (S.paused || !S.flows.length) { runQueue(); return; }
    S.flows.forEach(function (f) { if (!f.on) return; try { run(f, ev, { silent: true }); } catch (e) {} });
    try { runQueue(); } catch (e) {}
  }
  function fire(type, o) { var ev = Object.assign({ type: type, ts: Date.now() }, o || {}); try { tick(ev); } catch (e) {} }
  function undo(f) {
    var ids = f.lastIds || [], n = 0; ids.forEach(function (i) { try { window.hubTasksAdd({ id: i }, true); n++; } catch (e) {} });
    var seen = S.seen[f.id] || {}; f.lastIds = []; S.queue = S.queue.filter(function (q) { return q.fid !== f.id; }); save(); return n;
  }

  // ---------- templates ----------
  function Tp(sec, name, desc, o) { return { sec: sec, name: name, desc: desc, f: o }; }
  function F(trigger, actions, o) { return Object.assign({ trigger: trigger, cond: {}, actions: actions, scope: 'today', rep: 'once' }, o || {}); }
  function task(title, due, pri, notes) { return { type: 'task', title: title, notes: notes || '', due: due || 'today', priority: pri || 'normal', folder: '' }; }
  var TPL = [
    Tp('msg', 'Will WhatsApp → follow-up date tomorrow', 'Keeps the deal alive after you promise a WhatsApp.', F({ type: 'intent', intent: 'will WhatsApp' }, [{ type: 'followup', when: 'tomorrow' }])),
    Tp('msg', 'Chase a WhatsApp not ticked after 4 hours', 'A reminder if you have not ticked it by then (skipped when ticked or followed up).', F({ type: 'intent', intent: 'will WhatsApp' }, [{ type: 'notify', text: 'Still to WhatsApp {name}', wait: '240', cancel: true }])),
    Tp('msg', 'Chase an email not ticked after 4 hours', 'Same for emails.', F({ type: 'intent', intent: 'will email' }, [{ type: 'notify', text: 'Still to email {name}', wait: '240', cancel: true }])),
    Tp('msg', 'No email address → tag and ask for it', 'Tags the deal and adds a task to get an address.', F({ type: 'intent', intent: 'no email address' }, [{ type: 'tag', tag: 'no-email' }, task('Get an email address – {name}', 'tomorrow')])),
    Tp('msg', 'No WhatsApp number → tag and try calling', 'Tags the deal and adds a call task.', F({ type: 'intent', intent: 'no WhatsApp number' }, [{ type: 'tag', tag: 'no-whatsapp' }, task('Call {name} – no WhatsApp', 'today')])),
    Tp('msg', 'Evening: messages still not ticked', 'At 18:00 shows how many WhatsApp/email tasks are still open.', F({ type: 'msgpend', at: '18:00', n: 1 }, [{ type: 'notify', text: '{count} WhatsApp / email messages are still not ticked' }], { rep: 'day' })),
    Tp('day', 'Price mention → task', 'Entries that say price / how much / quote.', F({ type: 'rec', source: 'dayend' }, [task('Send price – {name}', 'today')], { cond: { any: ['price', 'how much', 'quote'], combine: 'any' } })),
    Tp('day', 'Complaint → high priority + reminder', 'Complaint wording in any entry.', F({ type: 'rec', source: 'dayend' }, [task('Handle complaint – {name}', 'today', 'high', '{note}'), { type: 'notify', text: 'Complaint: {name}' }], { cond: { any: ['complaint', 'unhappy', 'angry'], combine: 'any' } })),
    Tp('day', 'Callback request → task today', 'Entries that ask for a call back.', F({ type: 'rec', source: 'dayend' }, [task('Call back – {name}', 'today', 'high')], { cond: { any: ['call back', 'call me later'], combine: 'any' } })),
    Tp('day', 'Paid but no stage → task', 'Says paid but no deal stage set.', F({ type: 'rec', source: 'dayend' }, [task('Update deal stage – {name}', 'today', 'normal', 'Mentions “{phrase}” with no stage.')], { cond: { any: ['paid', 'payment done'], noStage: true } })),
    Tp('day', 'Quiet shift alert (90 minutes)', 'Nothing entered for 90 minutes during your shift.', F({ type: 'gap', n: 90 }, [{ type: 'notify', text: 'No Day End entry for {minutes} minutes' }])),
    Tp('day', 'Low day check at 15:00', 'Fewer than 10 entries by 15:00.', F({ type: 'low', at: '15:00', n: 10 }, [{ type: 'notify', text: 'Only {count} entries so far today' }], { rep: 'day' })),
    Tp('deal', 'Stuck in Interested for 5 days', 'Push the deal to a demo.', F({ type: 'stagedays', stage: 'Interested', n: 5 }, [task('Push {name} to a demo – {days} days in {stage}', 'today', 'high')], { cond: {} })),
    Tp('deal', 'Demo completed → follow up in 2 days', 'Sets the date and adds the task.', F({ type: 'stagein', stage: 'Demo Completed' }, [{ type: 'followup', when: 'in 2 days' }, task('Ask {name} how the demo went', 'in 2 days')])),
    Tp('deal', 'Quiet deal for 7 days', 'Open deals with no entry for a week.', F({ type: 'quiet', n: 7 }, [task('Check in with {name}', 'today')], { cond: { openOnly: true } })),
    Tp('deal', 'Hot lead (score 75+)', 'Call the hottest open deals.', F({ type: 'score', n: 75 }, [task('Hot lead: call {name} (score {score})', 'today', 'high')], { cond: { openOnly: true }, rep: 'day' })),
    Tp('call', '3 unanswered calls → WhatsApp task', 'After three no-answers, a WhatsApp task with the message ready.', F({ type: 'noanswer', n: 3 }, [{ type: 'tag', tag: 'try-whatsapp' }, { type: 'msgtask', chan: 'WhatsApp', tpl: '', due: 'today' }], { cond: { openOnly: true } })),
    Tp('call', 'Call back → follow up at the best hour', 'Sets the follow-up date to the next best hour.', F({ type: 'outcome', oc: 'Call back' }, [{ type: 'followup', when: 'next best hour' }, task('Call back {name} (best time {slot})', 'next best hour', 'high')])),
    Tp('call', 'Wrong number → find another', 'Tags and adds a task.', F({ type: 'outcome', oc: 'Wrong number' }, [{ type: 'tag', tag: 'wrong-number' }, task('Find a new number for {name}', 'tomorrow')])),
    Tp('task', 'Overdue 2 days → high priority + reminder', 'Pushes late tasks up.', F({ type: 'overdue', n: 2, folder: '' }, [{ type: 'prio', pri: 'high' }, { type: 'notify', text: 'Overdue {days} days: {name}' }])),
    Tp('task', 'Pile-up alert (15+ open tasks)', 'Once a day when open tasks reach 15.', F({ type: 'pile', n: 15 }, [{ type: 'notify', text: '{count} open tasks – time to clear some' }], { rep: 'day' })),
    Tp('tick', 'Ticket open 3 days → task', 'Open tickets that have not moved.', F({ type: 'rec', source: 'tickets' }, [task('Ticket still open – {name}', 'today', 'high')], { cond: { openOnly: true, olderDays: 3 } })),
    Tp('tick', 'New ticket → task today', 'Every new ticket gets a task.', F({ type: 'rec', source: 'tickets' }, [task('New ticket – {name}', 'today')], { cond: { openOnly: true }, scope: 'new' })),
    Tp('won', 'Won deal → onboarding call tomorrow', 'New Won Deals get an onboarding task.', F({ type: 'rec', source: 'won' }, [task('Onboarding call – {name}', 'tomorrow')], { scope: 'new' })),
    Tp('won', 'Lost deal → win-back in 2 days', 'New Lost Deals get a win-back task.', F({ type: 'rec', source: 'lost' }, [task('Win-back call – {name}', 'in 2 days')], { scope: 'new' })),
    Tp('won', 'Renewal in 14 days → WhatsApp task', 'Renewals coming up get a message task.', F({ type: 'renewal', n: 14 }, [{ type: 'msgtask', chan: 'WhatsApp', tpl: '', due: 'today' }], { cond: {} })),
    Tp('won', 'Payment / invoice mention → check payment', 'Entries that mention payment or invoice.', F({ type: 'rec', source: 'dayend' }, [task('Check payment – {name}', 'today', 'high')], { cond: { any: ['invoice', 'payment'], combine: 'any' } })),
    Tp('sch', 'Morning briefing 08:30', 'Open and overdue tasks every weekday morning.', F({ type: 'time', at: '08:30', days: ['6', '0', '1', '2', '3', '4'] }, [{ type: 'notify', text: '{open} open tasks · {overdue} overdue' }], { rep: 'day' })),
    Tp('sch', 'Every hour: order tasks by best time', 'Re-sorts Tasks each hour while the app is open.', F({ type: 'interval', n: 60, from: '09:00', to: '21:00' }, [{ type: 'reorder', mode: 'auto' }])),
    Tp('sch', 'Monthly on the 1st: review reminder', 'A reminder on the first of every month.', F({ type: 'monthly', dom: 1, at: '09:00' }, [{ type: 'notify', text: 'Monthly review: renewals, lost deals, tickets' }])),
    Tp('clk', 'Clock in → who answers now', 'Orders tasks by best time and shows a reminder.', F({ type: 'clock', which: 'in' }, [{ type: 'reorder', mode: 'auto' }, { type: 'notify', text: '{count} contacts usually answer now' }], { rep: 'each' })),
    Tp('clk', 'Clock out → open tasks reminder', 'Shows what is still open.', F({ type: 'clock', which: 'out' }, [{ type: 'notify', text: '{open} tasks still open, {overdue} overdue' }], { rep: 'each' })),
    Tp('tidy', 'Weekly clean-up of done tasks (30 days)', 'Sunday 22:00: removes done tasks older than 30 days (a snapshot is taken first).', F({ type: 'time', at: '22:00', days: ['0'] }, [{ type: 'clear_done', n: 30 }], { rep: 'day' })),
    Tp('tidy', 'Daily 23:00 safety snapshot', 'Takes a snapshot of all your data every night.', F({ type: 'time', at: '23:00', days: ['0', '1', '2', '3', '4', '5', '6'] }, [{ type: 'snapshot' }], { rep: 'day' }))
  ];

  // ---------- UI ----------
  var V = { mode: 'home', sec: '', ed: null, test: null };
  function secOf(id) { return SEC.filter(function (s) { return s[0] === id; })[0] || SEC[0]; }
  function secFlows(id) { return S.flows.filter(function (f) { return f.section === id; }); }
  function blank(sec) { return { id: uid(), name: 'New automation', on: true, section: sec || 'day', created: Date.now(), trigger: { type: 'rec', source: 'dayend' }, cond: {}, scope: 'today', rep: 'once', actions: [{ type: 'task', title: 'Follow up {name}', notes: '', due: 'today', priority: 'normal', folder: '' }] }; }
  function defaultsFor(def) { var o = {}; (def.p || []).forEach(function (p) { o[p[0]] = p[2] === 'sel' ? p[3][0] : p[3]; }); return o; }
  function sentence(f) {
    var defs = trAll(), T = f.trigger || {}, d = defs[T.type] || { l: T.type, p: [] }, c = f.cond || {}, ps = (d.p || []).map(function (p) { var v = T[p[0]]; if (Array.isArray(v) || v == null || v === '') return ''; if (p[2] === 'src') return (SRC.filter(function (s) { return s[0] === v; })[0] || [0, v])[1]; if (p[2] === 'folder') return folderName(v) || ''; return v; }).filter(Boolean).join(', ');
    var cs = []; if ((c.any || []).length) cs.push('text has ' + c.any.map(function (x) { return '“' + x + '”'; }).join(c.combine === 'all' ? ' and ' : ' or ')); if ((c.not || []).length) cs.push('not ' + c.not.map(function (x) { return '“' + x + '”'; }).join(' or '));
    if (c.noStage) cs.push('no stage'); else if ((c.stages || []).length) cs.push('stage ' + c.stages.join('/')); if (+c.olderDays > 0) cs.push('older than ' + c.olderDays + ' d'); if (+c.newerDays > 0) cs.push('newer than ' + c.newerDays + ' d'); if (c.openOnly) cs.push('open only'); if (+c.minScore > 0) cs.push('score ≥ ' + c.minScore);
    return 'When ' + d.l.toLowerCase() + (ps ? ' (' + ps + ')' : '') + (cs.length ? ', if ' + cs.join(', ') : '') + ' → ' + (f.actions || []).map(function (a) { var w = WAIT.filter(function (x) { return x[0] === String(a.wait || '0'); })[0]; return acDef(a.type).l.toLowerCase() + (w && w[0] !== '0' ? ' ' + w[1] : ''); }).join(', then ');
  }
  function foldersOpts(sel, any) { var L = []; try { L = R().folders(); } catch (e) {} return '<option value="">' + (any ? 'Any folder' : 'No folder (All tasks)') + '</option>' + L.map(function (f) { return '<option value="' + esc(f.id) + '"' + (f.id === sel ? ' selected' : '') + '>' + esc((f.icon || '') + ' ' + f.name) + '</option>'; }).join(''); }
  function tplOpts(sel) { var L = []; try { L = window.hubTemplates.list() || []; } catch (e) {} return '<option value="">Plain note text</option>' + L.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === sel ? ' selected' : '') + '>' + esc(t.name || t.id) + '</option>'; }).join(''); }
  function fld(p, val, path, any) {
    var k = p[1], t = p[2], at = 'data-flf="' + path + '"', v = val == null ? (t === 'sel' ? p[3][0] : p[3]) : val, h;
    if (t === 'txt') h = '<input ' + at + ' value="' + esc(v) + '">';
    else if (t === 'num') h = '<input ' + at + ' type="number" min="0" value="' + esc(v) + '">';
    else if (t === 'time') h = '<input ' + at + ' type="time" value="' + esc(v) + '">';
    else if (t === 'date') h = '<input ' + at + ' type="date" value="' + esc(v) + '">';
    else if (t === 'sel') h = '<select ' + at + '>' + p[3].map(function (o) { return '<option' + (String(v) === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    else if (t === 'stage') h = '<select ' + at + '>' + (A2() ? A2().STAGES : []).map(function (o) { return '<option' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    else if (t === 'folder') h = '<select ' + at + '>' + foldersOpts(v, any) + '</select>';
    else if (t === 'tpl') h = '<select ' + at + '>' + tplOpts(v) + '</select>';
    else if (t === 'src') h = '<select ' + at + '>' + SRC.map(function (o) { return '<option value="' + o[0] + '"' + (v === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    else if (t === 'owner') { var N = []; try { N = window.hubOwners.names(); } catch (e) { N = ['Me']; } h = '<select ' + at + '><option value="">—</option>' + N.map(function (n) { return '<option' + (n === v ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>'; }
    else if (t === 'ord') { var Mt = window.hubCalls ? window.hubCalls.ORD.METRICS : []; h = '<select ' + at + '>' + Mt.map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === v ? ' selected' : '') + '>' + esc(m[1]) + '</option>'; }).join('') + '</select>'; }
    else if (t === 'days') { var cur = v || []; return '<div class="fl-f wide"><span>' + esc(k) + '</span><div class="au-chips">' + [['1', 'Mon'], ['2', 'Tue'], ['3', 'Wed'], ['4', 'Thu'], ['5', 'Fri'], ['6', 'Sat'], ['0', 'Sun']].map(function (d) { return '<label class="' + (cur.indexOf(d[0]) >= 0 ? 'on' : '') + '"><input type="checkbox" data-flc="' + path + '" value="' + d[0] + '"' + (cur.indexOf(d[0]) >= 0 ? ' checked' : '') + '>' + d[1] + '</label>'; }).join('') + '</div></div>'; }
    else h = '<input ' + at + ' value="' + esc(v) + '">';
    return '<label class="fl-f"><span>' + esc(k) + '</span>' + h + '</label>';
  }
  function chipsC(path, all, cur) { return '<div class="au-chips">' + all.map(function (x) { var on = (cur || []).indexOf(x) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-flc="' + path + '" value="' + esc(x) + '"' + (on ? ' checked' : '') + '>' + esc(x) + '</label>'; }).join('') + '</div>'; }
  function condHtml(f) {
    var T = f.trigger || {}, defs = trAll(), def = defs[T.type] || {}, c = f.cond || {}, h = '';
    if (T.type === 'rec') {
      h += '<div class="au-h">Only if</div><div class="fl-g"><label class="fl-f"><span>Text has any of these (comma separated – similar wording counts)</span><input data-flf="cond.any" data-list="1" value="' + esc((c.any || []).join(', ')) + '" placeholder="e.g. price, how much – or leave empty"></label>' +
        '<label class="fl-f"><span>…and has ALL of those, or ANY of them</span><select data-flf="cond.combine"><option value="any"' + (c.combine !== 'all' ? ' selected' : '') + '>Any of them</option><option value="all"' + (c.combine === 'all' ? ' selected' : '') + '>All of them</option></select></label>' +
        '<label class="fl-f"><span>Text does NOT have (comma separated)</span><input data-flf="cond.not" data-list="1" value="' + esc((c.not || []).join(', ')) + '"></label>' +
        '<label class="fl-f"><span>Older than (days)</span><input type="number" min="0" data-flf="cond.olderDays" value="' + esc(c.olderDays || '') + '" placeholder="any"></label><label class="fl-f"><span>Newer than (days)</span><input type="number" min="0" data-flf="cond.newerDays" value="' + esc(c.newerDays || '') + '" placeholder="any"></label></div>' +
        '<div class="fl-f wide"><span>Only these stages (none selected = any)</span>' + chipsC('cond.stages', A2() ? A2().STAGES : [], c.stages) + '</div>' +
        '<div class="au-chips"><label class="' + (c.noStage ? 'on' : '') + '"><input type="checkbox" data-flb="cond.noStage"' + (c.noStage ? ' checked' : '') + '>Only entries with no stage</label><label class="' + (c.openOnly ? 'on' : '') + '"><input type="checkbox" data-flb="cond.openOnly"' + (c.openOnly ? ' checked' : '') + '>Open only (not closed)</label></div>';
    } else if (def.a2 && def.deal) {
      h += '<div class="au-h">Only if</div><div class="fl-g"><label class="fl-f"><span>Minimum contact score</span><input type="number" min="0" max="100" data-flf="cond.minScore" value="' + esc(c.minScore || '') + '" placeholder="any"></label></div>' +
        '<div class="fl-f wide"><span>Only these stages (none selected = any)</span>' + chipsC('cond.stages', A2() ? A2().STAGES : [], c.stages) + '</div><div class="au-chips"><label class="' + (c.openOnly ? 'on' : '') + '"><input type="checkbox" data-flb="cond.openOnly"' + (c.openOnly ? ' checked' : '') + '>Open deals only</label></div>';
    }
    if (T.type === 'rec' && STATE_SRC.indexOf(T.source) < 0 || T.type === 'intent') {
      h += '<div class="au-h">Which records</div><label class="fl-f"><span>Look at</span><select data-flf="scope"><option value="today"' + (f.scope === 'today' || !f.scope ? ' selected' : '') + '>Today onwards</option><option value="new"' + (f.scope === 'new' ? ' selected' : '') + '>Only new from the moment I save</option><option value="all"' + (f.scope === 'all' ? ' selected' : '') + '>Everything that already exists</option></select></label>';
    }
    return h;
  }
  function editor() {
    var f = V.ed, defs = trAll(), T = f.trigger || {}, def = defs[T.type] || defs.rec, isNew = !S.flows.some(function (x) { return x.id === f.id; });
    var h = '<div class="a2-top"><button type="button" class="au-btn" data-fl="back">← Back</button><b>' + (isNew ? 'New automation' : 'Edit automation') + '</b></div>';
    h += '<div class="fl-g"><label class="fl-f"><span>Name</span><input data-flf="name" value="' + esc(f.name) + '"></label><label class="fl-f"><span>Section</span><select data-flf="section">' + SEC.map(function (s) { return '<option value="' + s[0] + '"' + (f.section === s[0] ? ' selected' : '') + '>' + s[1] + ' ' + esc(s[2]) + '</option>'; }).join('') + '</select></label></div>';
    h += '<div class="au-h">When</div><label class="fl-f"><span>Trigger</span><select data-flf="trigger.type" data-flre="t">' + SEC.map(function (s) { var ks = Object.keys(defs).filter(function (k) { return defs[k].sec === s[0]; }); return ks.length ? '<optgroup label="' + esc(s[2]) + '">' + ks.map(function (k) { return '<option value="' + k + '"' + (T.type === k ? ' selected' : '') + '>' + esc(defs[k].l) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('') + '</select></label>';
    h += '<p class="a2-n">' + esc(def.d || '') + '</p><div class="fl-g">' + (def.p || []).map(function (p) { return fld(p, T[p[0]], 'trigger.' + p[0], true); }).join('') + '</div>';
    h += condHtml(f);
    h += '<div class="au-h">Then do</div>' + (f.actions || []).map(function (a, i) {
      var ad = acDef(a.type), p = 'actions.' + i + '.';
      return '<div class="a2-act"><div class="a2-ah"><select data-flf="' + p + 'type" data-flre="a" data-i="' + i + '">' + Object.keys(AC).map(function (k) { return '<option value="' + k + '"' + (a.type === k ? ' selected' : '') + '>' + esc(AC[k].l) + '</option>'; }).join('') + '</select><button type="button" class="au-btn d" data-fl="adel" data-i="' + i + '">Remove</button></div>' +
        '<div class="fl-g">' + (ad.p || []).map(function (q) { return fld(q, a[q[0]], p + q[0]); }).join('') + '</div>' +
        '<div class="fl-g"><label class="fl-f"><span>When</span><select data-flf="' + p + 'wait">' + WAIT.map(function (w) { return '<option value="' + w[0] + '"' + (String(a.wait || '0') === w[0] ? ' selected' : '') + '>' + esc(w[1]) + '</option>'; }).join('') + '</select></label>' +
        '<div class="au-chips" style="align-self:end"><label class="' + (a.cancel ? 'on' : '') + '" title="If you have followed up, ticked the message or completed the task by then, this step is skipped"><input type="checkbox" data-flb="' + p + 'cancel"' + (a.cancel ? ' checked' : '') + '>Skip if I already followed up</label></div></div></div>';
    }).join('') + '<button type="button" class="au-btn" data-fl="aadd">+ Add another step</button>';
    h += '<div class="au-h">How often for the same item</div><label class="fl-f"><span>Repeat</span><select data-flf="rep"><option value="once"' + (f.rep === 'once' || !f.rep ? ' selected' : '') + '>Only once per item</option><option value="day"' + (f.rep === 'day' ? ' selected' : '') + '>At most once a day</option><option value="hour"' + (f.rep === 'hour' ? ' selected' : '') + '>At most once an hour</option><option value="each"' + (f.rep === 'each' ? ' selected' : '') + '>Every time it happens (events)</option></select></label>';
    h += '<p class="a2-n">Variables: {name} {stage} {note} {day} {source} {phrase} {channel} {count} {open} {overdue} {today} {time} {title} {days} {due} {slot} {score}</p>';
    if (V.test) h += '<div class="a2-test"><b>Test run – nothing was changed</b>' + (V.test.hits ? '<p class="a2-n">' + V.test.hits + ' match' + (V.test.hits === 1 ? '' : 'es') + ' right now.</p>' + V.test.details.slice(0, 12).map(function (x) { return '<div><b>' + esc(x.name || '—') + '</b> → ' + esc(x.did) + '</div>'; }).join('') : '<p class="a2-n">No matches right now.</p>') + '</div>';
    h += '<div class="a2-bar"><button type="button" class="au-btn p" data-fl="save">Save automation</button><button type="button" class="au-btn" data-fl="test">Test run</button><button type="button" class="au-btn" data-fl="back">Cancel</button></div>';
    return h;
  }
  function flowCard(f) {
    var q = S.queue.filter(function (x) { return x.fid === f.id; }).length, st = S.stats[f.id];
    return '<div class="au-card" data-flid="' + esc(f.id) + '" style="--fc:var(--accent)"><div class="m"><b>' + esc(f.name) + (f.on ? '' : ' · off') + '</b><i>' + esc(sentence(f)) + '</i><br><i>' + (f.last ? 'Last ran ' + esc(new Date(f.last).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' · ' : 'Not run yet · ') + (f.made || 0) + ' done' + (q ? ' · ' + q + ' waiting' : '') + '</i></div>' +
      '<button type="button" class="au-btn" data-fl="toggle">' + (f.on ? 'Turn off' : 'Turn on') + '</button><button type="button" class="au-btn" data-fl="edit">Edit</button><button type="button" class="au-btn" data-fl="rtest">Test</button><button type="button" class="au-btn" data-fl="rnow">Run now</button>' +
      ((f.lastIds || []).length ? '<button type="button" class="au-btn" data-fl="undo">Undo last run</button>' : '') + '<button type="button" class="au-btn" data-fl="dup">Duplicate</button><button type="button" class="au-btn d" data-fl="del">Delete</button></div>';
  }
  function msgPanel() {
    var m = M(); if (!m) return ''; var c = m.cfg(), td = today(), L = m.items(td), todo = L.filter(function (x) { return (x.state === 'send' || x.state === 'unable') && !x.done; }).length;
    return '<div class="au-card" style="--fc:var(--accent)"><div class="m"><b>💬 WhatsApp &amp; Email message tasks · ' + (c.on ? 'on' : 'off') + '</b><i>Every entry where you mention sending a WhatsApp or an email makes a task in the WhatsApp / Email folder; contacts with no WhatsApp number / email go to the “unable” folders. Made from ' + esc(c.start) + ' onwards. Today: ' + todo + ' not ticked yet.</i></div>' +
      '<button type="button" class="au-btn" data-fl="msgtoggle">' + (c.on ? 'Turn off' : 'Turn on') + '</button><button type="button" class="au-btn p" data-fl="msgopen">Messages by day</button></div>';
  }
  function homeHtml() {
    var h = '<div class="a2-top"><button type="button" class="au-btn p" data-fl="new">+ New automation</button><button type="button" class="au-btn" data-fl="runall">Run all now</button><button type="button" class="au-btn" data-fl="log">Run history</button><button type="button" class="au-btn" data-fl="io">Import / export</button><button type="button" class="au-btn' + (S.paused ? ' d' : '') + '" data-fl="pause">' + (S.paused ? 'All automations are paused – resume' : 'Pause all') + '</button></div>';
    h += '<p class="a2-n">An automation is: <b>When</b> something happens → <b>if</b> it matches → <b>then do</b> one or more steps (now or after a wait). Pick a section, start from a template or build your own. Test run changes nothing. They run while the app is open and catch up when it opens.</p>';
    h += msgPanel();
    h += '<div class="fl-grid">' + SEC.map(function (s) { var L = secFlows(s[0]), on = L.filter(function (x) { return x.on; }).length; return '<button type="button" class="fl-sec" data-fl="sec" data-s="' + s[0] + '"><span class="fl-i">' + s[1] + '</span><b>' + esc(s[2]) + '</b><i>' + esc(s[3]) + '</i><em>' + L.length + ' automation' + (L.length === 1 ? '' : 's') + (L.length ? ' · ' + on + ' on' : '') + '</em></button>'; }).join('') + '</div>';
    h += '<p class="a2-n">Also in this window: <b>Rules</b> (text → task, with folders) and <b>Smart rules</b> – they keep working exactly as before.</p>';
    return h;
  }
  function secHtml() {
    var s = secOf(V.sec), L = secFlows(s[0]), tp = TPL.filter(function (t) { return t.sec === s[0]; });
    var h = '<div class="a2-top"><button type="button" class="au-btn" data-fl="home">← All sections</button><b>' + s[1] + ' ' + esc(s[2]) + '</b><button type="button" class="au-btn p" data-fl="new" data-s="' + s[0] + '">+ New automation</button></div><p class="a2-n">' + esc(s[3]) + '</p>';
    if (s[0] === 'msg') h += msgPanel();
    h += '<div class="au-h">Start from a template</div><div class="au-chips a2-tpl">' + tp.map(function (t) { return '<label data-fl="tpl" data-n="' + TPL.indexOf(t) + '" style="cursor:pointer" title="' + esc(t.desc) + '">' + esc(t.name) + '</label>'; }).join('') + '</div>';
    h += '<div class="au-h">Your automations</div>' + (L.length ? L.map(flowCard).join('') : '<div class="tk-empty">None here yet. Pick a template above or create your own.</div>');
    return h;
  }
  function logHtml() {
    var L = runlog().filter(function (e) { return e.src === 'studio'; }).reverse(), h = '<div class="a2-top"><button type="button" class="au-btn" data-fl="home">← Back</button><b>Studio run history</b><button type="button" class="au-btn" data-fl="clearlog">Clear</button></div>';
    if (!L.length) return h + '<div class="tk-empty">Nothing has run yet.</div>';
    return h + L.slice(0, 80).map(function (e) { return '<div class="a2-log"><div><b>' + esc(e.name) + '</b><i>' + esc(new Date(e.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' · ' + esc(e.trigger || '') + ' · ' + e.n + '</i></div>' + (e.items || []).map(function (x) { return '<div class="a2-li">' + esc(x.name || '—') + ' → ' + esc(x.did) + '</div>'; }).join('') + '</div>'; }).join('');
  }
  function ioHtml() {
    return '<div class="a2-top"><button type="button" class="au-btn" data-fl="home">← Back</button><b>Import / export</b></div><p class="a2-n">Copy the text below to back up or move your automations, or paste automations here and press Import (they are added, nothing is replaced).</p>' +
      '<textarea id="flIo" style="width:100%;min-height:160px;font:inherit;font-size:.78rem;border-radius:9px;border:1px solid var(--border);background:var(--bar);color:var(--text);padding:8px">' + esc(JSON.stringify(S.flows.map(function (f) { var c = clone(f); delete c.runs; delete c.made; delete c.last; delete c.lastIds; return c; }), null, 1)) + '</textarea><div class="a2-bar"><button type="button" class="au-btn p" data-fl="import">Import</button></div>';
  }
  function tab() { return '<div class="a2-wrap fl-wrap">' + (V.mode === 'edit' && V.ed ? editor() : V.mode === 'sec' ? secHtml() : V.mode === 'log' ? logHtml() : V.mode === 'io' ? ioHtml() : homeHtml()) + '</div>'; }
  function redraw() { try { window.hubAuto.redraw(); } catch (e) {} }

  function setPath(o, path, val) { var ks = path.split('.'), i, c = o; for (i = 0; i < ks.length - 1; i++) { var k = /^\d+$/.test(ks[i]) ? +ks[i] : ks[i]; if (c[k] == null) c[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; c = c[k]; } c[/^\d+$/.test(ks[ks.length - 1]) ? +ks[ks.length - 1] : ks[ks.length - 1]] = val; }
  function readEd(root) {
    var f = V.ed; if (!f) return;
    root.querySelectorAll('[data-flf]').forEach(function (x) { var p = x.getAttribute('data-flf'); var v = x.value; if (x.getAttribute('data-list')) v = String(v).split(',').map(function (s) { return s.trim(); }).filter(Boolean); else if (x.type === 'number') v = v === '' ? '' : +v; setPath(f, p, v); });
    root.querySelectorAll('[data-flb]').forEach(function (x) { setPath(f, x.getAttribute('data-flb'), !!x.checked); });
    var groups = {}; root.querySelectorAll('[data-flc]').forEach(function (x) { var p = x.getAttribute('data-flc'); groups[p] = groups[p] || []; if (x.checked) groups[p].push(x.value); }); Object.keys(groups).forEach(function (p) { setPath(f, p, groups[p]); });
  }
  function resetTrigger(f, type) { var defs = trAll(), d = defs[type]; f.trigger = Object.assign({ type: type }, defaultsFor(d)); if (type === 'rec') f.trigger.source = 'dayend'; if (type !== 'rec' && !d.a2) { /* conditions not used */ } }
  function resetAction(a, type) { var d = acDef(type), n = { type: type, wait: a.wait || '0', cancel: !!a.cancel }; (d.p || []).forEach(function (p) { n[p[0]] = p[2] === 'sel' ? p[3][0] : p[3]; }); if (type === 'task') { n.title = 'Follow up {name}'; n.notes = ''; n.due = 'today'; n.priority = 'normal'; n.folder = ''; } return n; }
  function validate(f) {
    if (!String(f.name || '').trim()) f.name = 'Automation'; if (!f.actions || !f.actions.length) f.actions = [{ type: 'notify', text: 'Automation ran' }];
    return '';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fl]'); if (!b) return; var root = b.closest('.fl-wrap'); if (!root) return; var a = b.getAttribute('data-fl'), card = b.closest('[data-flid]'), fid = card ? card.getAttribute('data-flid') : '', fl = S.flows.filter(function (x) { return x.id === fid; })[0];
    if (V.mode === 'edit' && V.ed) readEd(root);
    if (a === 'home') V = { mode: 'home', sec: '', ed: null, test: null };
    else if (a === 'back') V = { mode: V.sec ? 'sec' : 'home', sec: V.sec, ed: null, test: null };
    else if (a === 'sec') V = { mode: 'sec', sec: b.getAttribute('data-s'), ed: null, test: null };
    else if (a === 'new') { var s0 = b.getAttribute('data-s') || V.sec || 'day'; var nf = blank(s0); var td = trAll(); var first = Object.keys(td).filter(function (k) { return td[k].sec === s0; })[0]; if (first) { resetTrigger(nf, first); nf.section = s0; nf.__secSet = 1; } V = { mode: 'edit', sec: V.sec, ed: nf, test: null }; }
    else if (a === 'tpl') { var tp = TPL[+b.getAttribute('data-n')], o = Object.assign(blank(tp.sec), clone(tp.f)); o.name = tp.name; o.section = tp.sec; o.cond = o.cond || {}; V = { mode: 'edit', sec: V.sec, ed: o, test: null }; }
    else if (a === 'edit' && fl) V = { mode: 'edit', sec: V.sec, ed: clone(fl), test: null };
    else if (a === 'save') { var ed = V.ed; validate(ed); delete ed.__secSet; var i = S.flows.findIndex(function (x) { return x.id === ed.id; }); if (i < 0) { ed.created = Date.now(); S.flows.push(ed); } else { ed.runs = S.flows[i].runs; ed.made = S.flows[i].made; ed.last = S.flows[i].last; ed.lastIds = S.flows[i].lastIds; ed.created = S.flows[i].created; S.flows[i] = ed; } save(); toast('Automation saved'); V = { mode: 'sec', sec: ed.section, ed: null, test: null }; setTimeout(function () { try { run(S.flows.filter(function (x) { return x.id === ed.id; })[0], null, { silent: false }); } catch (x) {} redraw(); }, 50); }
    else if (a === 'test') { var x = clone(V.ed); validate(x); V.test = run(x, (trAll()[x.trigger.type] || {}).ev ? { type: x.trigger.type, key: ((A2() ? A2().dealsList()[0] : null) || {}).key, oc: x.trigger.oc && x.trigger.oc !== 'Any' ? x.trigger.oc : 'No answer', which: x.trigger.which, ts: Date.now() } : null, { dry: true }); }
    else if (a === 'rtest' && fl) { var r0 = run(fl, (trAll()[fl.trigger.type] || {}).ev ? { type: fl.trigger.type, key: ((A2() ? A2().dealsList()[0] : null) || {}).key, oc: 'No answer', which: fl.trigger.which, ts: Date.now() } : null, { dry: true }); toast(r0.hits ? 'Test: ' + r0.hits + ' match' + (r0.hits === 1 ? '' : 'es') + ' – ' + r0.details.slice(0, 2).map(function (z) { return (z.name || '—') + ' → ' + z.did; }).join(' | ') : 'Test: no matches right now'); }
    else if (a === 'rnow' && fl) { var r1 = run(fl, null, { silent: true }); toast(r1.n ? 'Ran for ' + r1.n + ' item' + (r1.n === 1 ? '' : 's') : 'Nothing new to do (items already handled are skipped)'); }
    else if (a === 'toggle' && fl) { fl.on = !fl.on; save(); }
    else if (a === 'dup' && fl) { var c = clone(fl); c.id = uid(); c.name = fl.name + ' (copy)'; c.runs = 0; c.made = 0; c.last = 0; c.lastIds = []; c.created = Date.now(); S.flows.push(c); save(); }
    else if (a === 'undo' && fl) { var n = undo(fl); toast(n ? n + ' task' + (n === 1 ? '' : 's') + ' removed' : 'Nothing to undo'); }
    else if (a === 'del' && fl) { if (b.getAttribute('data-arm') === '1') { S.flows = S.flows.filter(function (z) { return z.id !== fid; }); delete S.seen[fid]; S.queue = S.queue.filter(function (q) { return q.fid !== fid; }); save(); } else { b.setAttribute('data-arm', '1'); b.textContent = 'Sure?'; setTimeout(function () { try { b.removeAttribute('data-arm'); b.textContent = 'Delete'; } catch (x2) {} }, 3000); e.preventDefault(); return; } }
    else if (a === 'runall') { var tot = 0; S.flows.forEach(function (z) { if (z.on && !(trAll()[z.trigger.type] || {}).ev) tot += run(z, null, { silent: true }).n; }); toast(tot + ' item' + (tot === 1 ? '' : 's') + ' done'); }
    else if (a === 'pause') { S.paused = !S.paused; save(); toast(S.paused ? 'All Studio automations paused' : 'Automations resumed'); }
    else if (a === 'log') V.mode = 'log';
    else if (a === 'clearlog') { var L = runlog().filter(function (z) { return z.src !== 'studio'; }); try { localStorage.setItem(LOGK, JSON.stringify(L)); } catch (x3) {} }
    else if (a === 'io') V.mode = 'io';
    else if (a === 'import') { var ta = root.querySelector('#flIo'), arr = null; try { arr = JSON.parse(ta.value); } catch (x4) {} if (!Array.isArray(arr)) { toast('That is not a list of automations'); e.preventDefault(); return; } var cnt = 0; arr.forEach(function (z) { if (!z || !z.trigger || !Array.isArray(z.actions)) return; z.id = uid(); z.created = Date.now(); z.name = z.name || 'Imported automation'; z.section = z.section || 'day'; S.flows.push(z); cnt++; }); save(); toast(cnt + ' automation' + (cnt === 1 ? '' : 's') + ' imported'); V.mode = 'home'; }
    else if (a === 'aadd') V.ed.actions.push({ type: 'task', title: 'Follow up {name}', notes: '', due: 'today', priority: 'normal', folder: '' });
    else if (a === 'adel') { V.ed.actions.splice(+b.getAttribute('data-i'), 1); if (!V.ed.actions.length) V.ed.actions.push({ type: 'notify', text: 'Automation ran' }); }
    else if (a === 'msgtoggle') { var m = M(); if (m) m.setCfg({ on: !m.cfg().on }); }
    else if (a === 'msgopen') { try { window.hubAuto.close(); window.hubShow('tasks'); window.hubTasksFilter('folder', ''); window.hubTasksFilter('md', today()); } catch (x5) {} e.preventDefault(); return; }
    else return;
    e.preventDefault(); redraw();
  }, true);
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.closest) return; var root = el.closest('.fl-wrap'); if (!root || V.mode !== 'edit' || !V.ed) return;
    if (el.matches('[data-flre]')) {
      readEd(root); var kind = el.getAttribute('data-flre');
      if (kind === 't') { var v = el.value; resetTrigger(V.ed, v); V.ed.cond = (v === 'rec' || (trAll()[v] || {}).a2) ? (V.ed.cond || {}) : {}; V.test = null; }
      else { var i = +el.getAttribute('data-i'); V.ed.actions[i] = resetAction(V.ed.actions[i], el.value); }
      redraw(); return;
    }
    if (el.matches('[data-flf="trigger.source"]')) { readEd(root); redraw(); return; }
    if (el.matches('[data-flc],[data-flb]')) el.parentNode.classList.toggle('on', el.checked);
  });

  // ---------- hooks ----------
  document.addEventListener('hubcalls', function (e) { var d = e.detail || {}; if (!d.oc) return; fire('outcome', { key: d.key, oc: d.oc }); });
  function wrapHR() { if (!window.hubHR || window.hubHR.__fl) return false; var o = window.hubHR.act; if (typeof o !== 'function') return false; window.hubHR.__fl = 1; window.hubHR.act = function (a) { var r = o.apply(this, arguments); try { if (a === 'in' || a === 'out' || a === 'break' || a === 'back') fire('clock', { which: a }); } catch (e) {} return r; }; return true; }
  var tries = 0, iv = setInterval(function () { if (wrapHR() || ++tries > 40) clearInterval(iv); }, 500);
  var T0 = 0; function soon() { clearTimeout(T0); T0 = setTimeout(function () { try { tick(); } catch (e) {} }, 1500); }
  window.addEventListener('storage', function (e) { if (e.key === DAYK || e.key === 'followTasks_v1' || e.key === 'hub_msgauto_v1') soon(); });
  setTimeout(function () { try { tick(); } catch (e) {} }, 6000);
  setInterval(function () { try { tick(); } catch (e) {} }, 60000);
  setInterval(function () { try { S = load(); runQueue(); } catch (e) {} }, 30000);

  var st = document.createElement('style');
  st.textContent = '.fl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin:12px 0}.fl-sec{display:flex;flex-direction:column;gap:4px;text-align:left;font:inherit;color:inherit;cursor:pointer;border:1px solid var(--border);background:var(--bar);border-radius:14px;padding:12px 14px;min-width:0}' +
    '.fl-sec:hover{border-color:var(--accent)}.fl-sec .fl-i{font-size:1.3rem;line-height:1}.fl-sec b{font-size:.9rem}.fl-sec i{font-style:normal;font-size:.72rem;opacity:.7;line-height:1.35}.fl-sec em{font-style:normal;font-size:.7rem;color:var(--accent);margin-top:2px}' +
    '.fl-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px}.fl-f{display:flex;flex-direction:column;gap:4px;font-size:.72rem;min-width:0}.fl-f.wide{grid-column:1/-1;margin-bottom:8px}.fl-f input,.fl-f select{font:inherit;font-size:.85rem;padding:9px 10px;border-radius:9px;border:1px solid var(--border);background:var(--bar);color:var(--text);min-width:0;width:100%;box-sizing:border-box}';
  document.head.appendChild(st);
  try { (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Automation Studio', icon: '⚡', fn: function () { window.hubAuto.open('studio'); } }); } catch (e) {}
  window.hubFlows = { tab: tab, tick: tick, fire: fire, run: run, flows: function () { S = load(); return S.flows; }, add: function (f) { S.flows.push(f); save(); }, load: function () { S = load(); }, TPL: TPL, SEC: SEC, TR: trAll, AC: AC, queue: function () { return S.queue; }, runQueue: runQueue, targets: targetsOf, sentence: sentence, blank: blank, state: function () { return S; }, undo: undo };
})();
