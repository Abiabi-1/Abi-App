// ===== Automations engine: rules that scan the data and add tasks to folders by themselves =====
(function () {
  'use strict';
  var KEY = 'rules_v1', L = window.hubLib;
  var COLORS = ['#e5484d', '#f08c3a', '#d9a21b', '#3aa66b', '#2fb5a8', '#4b7bec', '#8a63d2', '#d6579b', '#8a94a6'];
  var DEF_SYN = [
    ['did not pick up', 'didnt pick up', 'no answer', 'not answering', 'not picking up', 'unanswered', 'did not answer', 'didnt answer', 'no reply'],
    ['paid', 'payment done', 'payment received', 'settled', 'has paid'],
    ['switched off', 'phone off', 'not reachable', 'unreachable', 'out of reach'],
    ['call back', 'callback', 'call me later', 'ring back', 'call later'],
    ['price', 'pricing', 'how much', 'cost', 'quote', 'quotation'],
    ['complaint', 'complain', 'angry', 'unhappy', 'not happy', 'problem with'],
    ['renew', 'renewal', 'expiring', 'expires', 'expire']
  ];
  function uid(p) { return (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  // ---------- store ----------
  var S = load();
  function load() {
    var d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d && typeof d === 'object' ? d : {};
    d.v = 1; d.folders = Array.isArray(d.folders) ? d.folders : []; d.rules = Array.isArray(d.rules) ? d.rules : [];
    d.settings = Object.assign({ nrValue: 5, nrUnit: 'days', nrRequire: true, nrPhrases: [], nrAuto: true, syn: DEF_SYN }, d.settings || {});
    d.seen = d.seen || {}; d.history = d.history || {}; return d;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    if (window.hubTasksRefresh) try { window.hubTasksRefresh(); } catch (e) {}
  }
  function reload() { S = load(); }

  // ---------- text matching ----------
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9ހ-޿+ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) { return w.length > 4 ? w.replace(/(ing|ed|es|ly|s)$/, '') : w; }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1; var p = [], i, j;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i], mn = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < mn) mn = c[j]; } if (mn > max) return max + 1; p = c; }
    return p[b.length];
  }
  function tokMatch(t, words) {
    var st = stem(t), tol = t.length >= 8 ? 2 : t.length >= 4 ? 1 : 0, i;
    for (i = 0; i < words.length; i++) { var w = words[i], sw = stem(w); if (sw === st || w === t) return true; if (tol && (lev(st, sw, tol) <= tol || lev(t, w, tol) <= tol)) return true; }
    return false;
  }
  var NEGRX = /(?:\b(?:not|never|no|yet to|unable to|havent|hasnt|hadnt|didnt|did not|isnt|wasnt|without)\s+(?:\w+\s+){0,2})$/;
  function negatedAt(n, idx) { return idx > 0 && NEGRX.test(n.slice(Math.max(0, idx - 30), idx)); }
  function synGroup(p) { var g = (S.settings.syn || DEF_SYN), n = norm(p), i; for (i = 0; i < g.length; i++) if (g[i].some(function (x) { return norm(x) === n; })) return g[i]; return null; }
  // returns the matched text (truthy) or ''
  function matchPhrase(text, ph, ignoreNeg) {
    var raw = String(text == null ? '' : text), n = norm(raw), q = String(ph.text || '').trim(); if (!q) return '';
    var mode = ph.mode || 'contains', nq = norm(q), idx, hit = '';
    if (/\b(no|not|never|didnt|did not|dont|cant|without|unable)\b/.test(nq)) ignoreNeg = false;
    function accept(i) { return !(ignoreNeg && negatedAt(n, i)); }
    try {
      if (mode === 'regex') { var m = new RegExp(q, 'i').exec(raw); return m && accept(0) ? m[0] : ''; }
      if (mode === 'contains') { idx = n.indexOf(nq); return idx >= 0 && nq && accept(idx) ? nq : ''; }
      if (mode === 'starts') return n.indexOf(nq) === 0 ? nq : '';
      if (mode === 'exact') { var re = new RegExp('(^| )' + nq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( |$)'); var mm = re.exec(n); return mm && accept(mm.index) ? nq : ''; }
      var toks = n.split(' '), words = nq.split(' ').filter(Boolean);
      if (mode === 'words') { var all = words.every(function (w) { return toks.some(function (t) { return stem(t) === stem(w) || t.indexOf(w) >= 0; }); }); if (!all) return ''; idx = n.indexOf(words[0]); return accept(idx < 0 ? 0 : idx) ? nq : ''; }
      // similar: synonyms, then fuzzy word overlap
      var grp = synGroup(q) || [q], g;
      for (g = 0; g < grp.length; g++) { var gq = norm(grp[g]); if (gq && (' ' + n + ' ').indexOf(' ' + gq + ' ') >= 0) { idx = n.indexOf(gq); if (accept(idx)) return grp[g]; } }
      var thr = (ph.sim || 80) / 100, hits = 0, first = -1;
      words.forEach(function (w) { var ti = -1; toks.some(function (t, k) { if (tokMatch(t, [w])) { ti = k; return true; } return false; }); if (ti >= 0) { hits++; if (first < 0) first = ti; } });
      if (words.length && hits / words.length >= thr) { var pos = first >= 0 ? toks.slice(0, first).join(' ').length : 0; return accept(pos) ? nq : ''; }
    } catch (e) {}
    return hit;
  }

  // ---------- records from every source ----------
  var SOURCES = [['dayend', 'Day End entries'], ['won', 'Won Deals'], ['tickets', 'Tickets'], ['lost', 'Lost Deals'], ['deals', 'Deals board'], ['renewals', 'Renewals (Won Deals)']];
  function parseEntry(e) {
    if (typeof e === 'string') { var m = e.match(/^\s*(\+?\d[\d\s().+-]{4,}?)\s*:\s*([\s\S]*)$/), rest = m ? m[2] : e, c = rest.indexOf(','); return { name: (c > 0 && c <= 60 ? rest.slice(0, c) : rest).trim(), number: m ? m[1].trim() : '', notes: rest, text: e, stage: '', plan: '', billing: '', price: '' }; }
    e = e || {}; var nums = [e.number].concat(Array.isArray(e.phones) ? e.phones : []).filter(Boolean).join(' / ');
    return { name: e.deal || '', number: nums, notes: e.notes || '', text: [nums, e.deal, e.notes].filter(Boolean).join(' : '), stage: e.stage || '', plan: e.plan || '', billing: e.billing || '', price: e.price || '' };
  }
  function records(srcs) {
    var out = [], want = {}; srcs.forEach(function (s) { want[s] = 1; });
    if (want.dayend) try {
      var days = readDays();
      Object.keys(days).forEach(function (k) {
        var hs = (days[k] && days[k].hours) || {};
        Object.keys(hs).forEach(function (hk) { ['tasks', 'calls', 'whatsapp', 'other', 'tickets'].forEach(function (sk) { ((hs[hk] || {})[sk] || []).forEach(function (e, i) {
          if (e == null) return; var p = parseEntry(e); p.source = 'dayend'; p.id = 'de|' + k + '|' + hk + '|' + sk + '|' + hash(p.text); p.day = k; p.ts = new Date(k + 'T' + hk.slice(0, 2) + ':00:00').getTime() || 0;
          p.src = { kind: 'day', day: k, hk: hk, sk: sk, i: i, deal: p.name, number: p.number, label: clip(p.text, 220) }; out.push(p);
        }); }); });
      });
    } catch (e) {}
    if (want.won) try {
      JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]').forEach(function (d) { if (!d || !d.deal) return;
        var day = d.day || keyOf(new Date(d.ts || Date.now()));
        out.push({ source: 'won', id: 'won|' + d.id, name: d.deal, number: [d.number].concat(d.phones || []).filter(Boolean).join(' / '), notes: d.notes || '', text: [d.number, d.deal, d.notes].filter(Boolean).join(' : '), stage: d.status || 'Closed Won All', plan: d.plan || '', billing: d.billing || '', price: d.price || '', day: day, ts: d.ts || new Date(day + 'T12:00:00').getTime(), src: { kind: 'deal', day: day, deal: d.deal, number: d.number, label: clip(d.notes || d.deal, 220) } }); });
    } catch (e) {}
    if (want.tickets) try {
      ((JSON.parse(localStorage.getItem('tickets_v1')) || {}).tickets || []).forEach(function (t) {
        var nt = (t.notes || []).map(function (n) { return n.text; }).join(' ');
        out.push({ source: 'tickets', closed: !!t.closed, id: 'tk|' + t.id, name: t.contact || t.deal || '', number: t.number || '', notes: [t.desc, nt].filter(Boolean).join(' '), text: [t.subject, t.desc, nt].filter(Boolean).join(' : '), stage: t.stage || '', plan: '', billing: '', price: '', day: keyOf(new Date(t.created || Date.now())), ts: t.updated || t.created || 0, src: { kind: 'ticket', go: 'tickets', day: keyOf(new Date(t.created || Date.now())), deal: t.contact || t.deal || '', number: t.number || '', label: clip(t.subject, 220) } }); });
    } catch (e) {}
    if (want.contacts) try {
      var crm = JSON.parse(localStorage.getItem('crm_v1')) || {}, cs = crm.contacts || {};
      var nm = function (id) { var c = cs[id] || {}; return c.name || c.company || [c.first, c.last].filter(Boolean).join(' ') || ''; };
      Object.keys(crm.notes || {}).forEach(function (id) { var n = crm.notes[id]; if (!n) return; var ts = n.created || n.modified || 0;
        out.push({ source: 'contacts', id: 'cn|' + id, name: nm(n.contactId), number: ((cs[n.contactId] || {}).phones || [])[0] || '', notes: n.content || '', text: [n.title, n.content].filter(Boolean).join(' : '), stage: (cs[n.contactId] || {}).stage || '', plan: '', billing: '', price: '', day: keyOf(new Date(ts || Date.now())), ts: ts, src: { kind: 'contact', go: 'crm', day: keyOf(new Date(ts || Date.now())), deal: nm(n.contactId), label: clip(n.content || n.title, 220) } }); });
      Object.keys(crm.acts || {}).forEach(function (id) { var a = crm.acts[id]; if (!a || a.title === 'Contact merged') return; var cid = (a.contactIds || [])[0];
        out.push({ source: 'contacts', id: 'ca|' + id, name: nm(cid), number: ((cs[cid] || {}).phones || [])[0] || '', notes: [a.desc, a.outcome].filter(Boolean).join(' '), text: [a.title, a.desc, a.outcome].filter(Boolean).join(' : '), stage: '', plan: '', billing: '', price: '', day: keyOf(new Date(a.ts || Date.now())), ts: a.ts || 0, src: { kind: 'contact', go: 'crm', day: keyOf(new Date(a.ts || Date.now())), deal: nm(cid), label: clip(a.title, 220) } }); });
    } catch (e) {}
    if (want.lost) try {
      var le = window.hubLost.entries().list; le.forEach(function (e) { out.push({ source: 'lost', id: 'ls|' + (e.id || hash(e.name + e.day)), name: e.name || '', number: (e.numbers || [e.number]).filter(Boolean).join(' / '), notes: e.notes || '', text: [e.name, e.reason, e.notes].filter(Boolean).join(' : '), stage: e.kind === 'churn' ? 'Churn' : 'Closed Lost All', plan: e.plan || '', billing: e.billing || '', price: e.price || '', day: e.day || '', ts: e.day ? new Date(e.day + 'T12:00:00').getTime() : 0, src: { kind: 'lost', go: 'lost', day: e.day || '', deal: e.name, label: clip(e.notes || e.reason, 220) } }); });
    } catch (e) {}
    if (want.deals) try {
      window.hubDeals.deals().list.forEach(function (d) { out.push({ source: 'deals', id: 'dl|' + d.key, name: d.name || '', number: (d.numbers || []).join(' / '), notes: d.notes || '', text: [d.name, d.notes].filter(Boolean).join(' : '), stage: d.stage || '', plan: d.plan || '', billing: d.billing || '', price: d.price || '', day: '', ts: d.ts || 0, src: { kind: 'deals', go: 'dealboard', deal: d.name, number: (d.numbers || [])[0] || '', label: clip(d.notes || d.name, 220) } }); });
    } catch (e) {}
    if (want.renewals) try {
      renewals().forEach(function (x) { var t = Date.parse(x.due + 'T23:59:59') || 0; out.push({ source: 'renewals', id: 'rn|' + x.id + '|' + x.due, name: x.name || '', number: x.number || '', notes: 'Renewal due ' + x.due, text: [x.number, x.name, 'renewal due', x.due].filter(Boolean).join(' : '), stage: 'Closed Won All', plan: x.plan || '', billing: x.billing || '', price: x.price || '', day: x.due, ts: t, dueTs: t, src: { kind: 'renewal', go: 'deals', day: x.due, deal: x.name, number: x.number, label: 'Renewal due ' + x.due } }); });
    } catch (e) {}
    return out;
  }

  // ---------- rule evaluation ----------
  function blankRule() {
    return { id: uid('r'), name: 'New rule', on: true, sources: ['dayend'], where: 'any', combine: 'any', ignoreNeg: true, phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }],
      stageMode: 'any', stages: [], plans: [], billings: [], pMin: '', pMax: '', ageMode: '', ageValue: 1, ageUnit: 'days',
      days: [0, 1, 2, 3, 4, 5, 6], from: '', to: '', every: 15, folder: '', title: 'Follow up — {name}', notes: '{note}', dueMode: 'today', dueN: 1, dueTime: '', remind: '', priority: 'normal', again: false, notify: false, order: S.rules.length, dueWithin: '', openOnly: false, actTag: '', actTicket: false, ticketSubject: '' };
  }
  function unitMs(u) { return u === 'hours' ? 36e5 : u === 'minutes' ? 6e4 : 864e5; }
  function fieldText(r, rule) { var w = rule.where; return w === 'notes' ? r.notes : w === 'name' ? r.name : w === 'number' ? r.number : w === 'stage' ? r.stage : r.text; }
  function normStage(s) { return String(s || '').toLowerCase().replace(/[^a-z]/g, ''); }
  function evalRule(r, rule) {
    var txt = fieldText(r, rule), found = [], res = [], ok = true;
    var ph = (rule.phrases || []).filter(function (p) { return p && String(p.text || '').trim(); });
    if (ph.length) {
      ph.forEach(function (p) { var m = matchPhrase(txt, p, rule.ignoreNeg), hit = !!m; if (p.not) res.push(!hit); else { res.push(hit); if (hit) found.push(m); } });
      ok = rule.combine === 'all' ? res.every(Boolean) : rule.combine === 'none' ? !res.some(function (x, i) { return ph[i].not ? false : x; }) && res.every(function (x, i) { return ph[i].not ? x : true; }) : res.some(Boolean);
      if (rule.combine === 'none') { ok = ph.every(function (p) { return !matchPhrase(txt, p, rule.ignoreNeg); }); found = []; }
    }
    if (!ok) return null;
    var st = normStage(r.stage), sl = (rule.stages || []).map(normStage);
    if (rule.stageMode === 'in' && sl.length && sl.indexOf(st) < 0) return null;
    if (rule.stageMode === 'notin' && sl.length && sl.indexOf(st) >= 0) return null;
    if (rule.stageMode === 'none' && st) return null;
    if ((rule.plans || []).length && rule.plans.map(normStage).indexOf(normStage(r.plan)) < 0) return null;
    if ((rule.billings || []).length && rule.billings.map(normStage).indexOf(normStage(r.billing)) < 0) return null;
    var pr = parseFloat(String(r.price).replace(/[^\d.]/g, ''));
    if (rule.pMin !== '' && rule.pMin != null && !(pr >= +rule.pMin)) return null;
    if (rule.pMax !== '' && rule.pMax != null && !(pr <= +rule.pMax)) return null;
    if (rule.ageMode) { var age = Date.now() - (r.ts || 0), lim = (+rule.ageValue || 0) * unitMs(rule.ageUnit); if (!r.ts) return null; if (rule.ageMode === 'newer' && age > lim) return null; if ((rule.ageMode === 'older' || rule.ageMode === 'stale') && age < lim) return null; }
    if (rule.openOnly && r.closed) return null;
    if (rule.dueWithin !== '' && rule.dueWithin != null && r.dueTs && r.dueTs - Date.now() > (+rule.dueWithin || 0) * 864e5) return null;
    return { rec: r, phrase: found[0] || '' };
  }
  function test(rule) { var recs = records(rule.sources || []), out = []; recs.forEach(function (r) { var m = evalRule(r, rule); if (m) out.push(m); }); return out; }
  function fill(t, r, phrase) { return String(t || '').replace(/\{(name|number|stage|note|source|day|phrase|plan|price)\}/g, function (_, k) { return k === 'note' ? clip(r.notes || r.text, 200) : k === 'source' ? (SOURCES.filter(function (x) { return x[0] === r.source; })[0] || [0, r.source])[1] : k === 'phrase' ? phrase : (r[k] || ''); }).replace(/\s+/g, ' ').trim(); }
  function dueOf(rule) {
    var d = new Date(), time = rule.dueTime || '';
    if (rule.dueMode === 'none') return { due: '', time: '' };
    if (rule.dueMode === 'plusDays') d.setDate(d.getDate() + (+rule.dueN || 0));
    if (rule.dueMode === 'plusHours') { d = new Date(Date.now() + (+rule.dueN || 0) * 36e5); time = pad(d.getHours()) + ':' + pad(d.getMinutes()); }
    return { due: keyOf(d), time: time };
  }
  function inWindow(rule, now) {
    now = now || new Date(); if ((rule.days || []).length && rule.days.indexOf(now.getDay()) < 0) return false;
    if (rule.from && rule.to) { var c = pad(now.getHours()) + ':' + pad(now.getMinutes()); if (rule.from <= rule.to ? (c < rule.from || c > rule.to) : (c < rule.from && c > rule.to)) return false; }
    return true;
  }
  function run(rule, o) {
    o = o || {}; if (!window.hubTasksAdd) return 0; var made = 0, lastIds = [], lastSigs = [], lastTk = [], seen = S.seen[rule.id] = S.seen[rule.id] || {};
    test(rule).forEach(function (m) {
      var r = m.rec, sig = rule.again ? r.id + '|' + hash(r.text) : r.id; if (seen[sig]) return; seen[sig] = 1;
      var dd = dueOf(rule), id = 'rl-' + hash(rule.id + sig);
      window.hubTasksAdd({ id: id, title: fill(rule.title, r, m.phrase) || 'Follow up', notes: fill(rule.notes, r, m.phrase), due: dd.due, time: dd.time, remind: rule.remind === '' || rule.remind == null ? null : +rule.remind, priority: rule.priority || 'normal', folder: rule.folder || '', rule: rule.id, ruleName: rule.name, phrase: m.phrase, src: r.src, stage: r.stage, nums: r.number ? String(r.number).split(' / ').slice(0, 3) : [], created: Date.now(), auto: false });
      made++; lastIds.push(id); lastSigs.push(sig);
      try { if (rule.actTag) tagDeal(r, rule.actTag); } catch (e) {}
      try { if (rule.actTicket && window.hubTickets && window.hubTickets.create) lastTk.push(window.hubTickets.create({ subject: fill(rule.ticketSubject || '{name}: follow up', r, m.phrase), contact: r.name, number: String(r.number || '').split(' / ')[0], deal: r.name })); } catch (e) {}
    });
    var h = S.history[rule.id] = S.history[rule.id] || { runs: 0, made: 0 }; if (made) { h.lastIds = lastIds; h.lastSigs = lastSigs; h.lastTk = lastTk; } h.runs++; h.made += made; h.last = Date.now();
    var keys = Object.keys(seen); if (keys.length > 6000) keys.slice(0, keys.length - 5000).forEach(function (k) { delete seen[k]; });
    save();
    if (made) { if (!o.silent) L.toast(made + ' task' + (made === 1 ? '' : 's') + ' added by "' + rule.name + '"'); if (rule.notify) try { if ('Notification' in window && Notification.permission === 'granted') new Notification(rule.name, { body: made + ' new task(s)' }); } catch (e) {} if (window.hubTasksRefresh) try { window.hubTasksRefresh(); } catch (e) {} }
    return made;
  }
  function tagDeal(r, tag) {
    var num = String(r.number || '').split(' / ')[0].replace(/\D/g, '').slice(-9), key = num + '|' + String(r.name || '').trim().toLowerCase(), D = {}; try { D = JSON.parse(localStorage.getItem('deals_v1')) || {}; } catch (e) {}
    D.meta = D.meta || {}; var m = D.meta[key] = D.meta[key] || {}; m.tags = m.tags || []; tag = String(tag).replace(/^#/, '').trim(); if (tag && m.tags.indexOf(tag) < 0) m.tags.push(tag); try { localStorage.setItem('deals_v1', JSON.stringify(D)); } catch (e) {}
  }
  function undo(id) {
    var h = S.history[id]; if (!h || !h.lastIds || !h.lastIds.length) return 0; var n = 0, seen = S.seen[id] || {};
    h.lastIds.forEach(function (tid) { try { window.hubTasksAdd({ id: tid }, true); n++; } catch (e) {} });
    (h.lastSigs || []).forEach(function (s) { delete seen[s]; });
    try { if (window.hubTickets && window.hubTickets.remove) (h.lastTk || []).forEach(function (t) { window.hubTickets.remove(t); }); } catch (e) {}
    h.made = Math.max(0, (h.made || 0) - n); h.lastIds = []; h.lastSigs = []; h.lastTk = []; save(); if (window.hubTasksRefresh) try { window.hubTasksRefresh(); } catch (e) {} return n;
  }
  function runAll(o) { var n = 0; S.rules.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).forEach(function (r) { if (r.on && (o && o.force || inWindow(r))) n += run(r, o); }); return n; }
  function tick() {
    reload(); var now = Date.now();
    var due = S.rules.filter(function (r) { if (!r.on || !inWindow(r)) return false; var h = S.history[r.id]; return !(h && h.last && now - h.last < (+r.every || 15) * 6e4); });
    (function nx() { var r = due.shift(); if (!r) return; try { run(r, { silent: true }); } catch (e) {} setTimeout(nx, 40); })();   // R169: one rule per slice, was ~1.3 s in one block
  }

  // ---------- folders ----------
  function folders() { return S.folders.slice(); }
  function addFolder(name, color, icon) { var f = { id: uid('cf_'), name: String(name || 'New folder').trim().slice(0, 40), color: color || COLORS[S.folders.length % COLORS.length], icon: icon || '📁' }; S.folders.push(f); save(); return f; }
  function updateFolder(id, p) { S.folders.forEach(function (f) { if (f.id === id) Object.assign(f, p); }); save(); }
  function moveFolder(id, dir) { var i = S.folders.findIndex(function (f) { return f.id === id; }), j = i + dir; if (i < 0 || j < 0 || j >= S.folders.length) return; var t = S.folders[i]; S.folders[i] = S.folders[j]; S.folders[j] = t; save(); }
  function deleteFolder(id, mode) {   // mode: 'move' (tasks go to All tasks) | 'delete'
    S.folders = S.folders.filter(function (f) { return f.id !== id; });
    S.rules.forEach(function (r) { if (r.folder === id) r.folder = ''; });
    save(); if (window.hubTasksFolderGone) window.hubTasksFolderGone(id, mode);
  }
  function saveRule(rule) { var i = S.rules.findIndex(function (r) { return r.id === rule.id; }); if (i < 0) S.rules.push(rule); else S.rules[i] = rule; save(); }
  function deleteRule(id) { S.rules = S.rules.filter(function (r) { return r.id !== id; }); delete S.seen[id]; delete S.history[id]; save(); }

  // starter templates
  function templates() {
    function mk(o) { return Object.assign(blankRule(), o); }
    return [
      ['No response chase', mk({ name: 'No response chase', phrases: [{ text: 'did not pick up', mode: 'similar', sim: 80 }, { text: 'no response', mode: 'similar', sim: 80 }], combine: 'any', title: 'Call again — {name}', ageMode: 'older', ageValue: 2, ageUnit: 'days', dueMode: 'today' })],
      ['Paid', mk({ name: 'Paid but no stage', phrases: [{ text: 'paid', mode: 'similar' }], stageMode: 'none', title: 'Update deal stage — {name}', notes: 'Mentions "{phrase}" but has no stage.' })],
      ['Making bills + no issues', mk({ name: 'Making bills, no issues', phrases: [{ text: 'making bills', mode: 'words' }, { text: 'no issues', mode: 'words' }], combine: 'all', stageMode: 'none', title: 'Update deal stage — {name}' })],
      ['Demo follow-up', mk({ name: 'Demo follow-up', phrases: [{ text: 'demo', mode: 'words' }], stageMode: 'in', stages: ['Demo Completed'], title: 'Follow up after demo — {name}', dueMode: 'plusDays', dueN: 2 })],
      ['Callback', mk({ name: 'Callback requests', phrases: [{ text: 'call back', mode: 'similar' }], title: 'Call back — {name}', dueMode: 'today', priority: 'high' })],
      ['Price question', mk({ name: 'Price questions', phrases: [{ text: 'price', mode: 'similar' }], title: 'Send price — {name}', dueMode: 'today' })],
      ['Complaint', mk({ name: 'Complaints', sources: ['dayend', 'tickets'], phrases: [{ text: 'complaint', mode: 'similar' }], title: 'Handle complaint — {name}', priority: 'high', notify: true })],
      ['Renewal due in 7 days', mk({ name: 'Renewal due soon', sources: ['renewals'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], dueWithin: 7, title: 'Renewal due — {name}', notes: '{note}', priority: 'high', dueMode: 'today' })],
      ['Ticket stuck open', mk({ name: 'Ticket stuck open', sources: ['tickets'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], openOnly: true, ageMode: 'stale', ageValue: 3, ageUnit: 'days', title: 'Ticket still open — {name}', notes: '{note}', priority: 'high' })],
      ['Deal gone quiet', mk({ name: 'Deal gone quiet', sources: ['deals'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], stageMode: 'in', stages: ['Interested', 'Demo Completed', 'Going Live', 'Waiting on Contact'], ageMode: 'stale', ageValue: 7, ageUnit: 'days', title: 'No update for a week — {name}', dueMode: 'today' })],
      ['New lost deal win-back', mk({ name: 'Win-back lost deals', sources: ['lost'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], ageMode: 'newer', ageValue: 2, ageUnit: 'days', title: 'Win-back call — {name}', dueMode: 'plusDays', dueN: 7 })],
      ['Won deal onboarding', mk({ name: 'Won deal onboarding', sources: ['won'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], ageMode: 'newer', ageValue: 1, ageUnit: 'days', title: 'Onboarding call — {name}', dueMode: 'plusDays', dueN: 2, actTag: 'onboarding' })],
      ['Interested but silent 3 days', mk({ name: 'Interested but silent', sources: ['deals'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], stageMode: 'in', stages: ['Interested'], ageMode: 'stale', ageValue: 3, ageUnit: 'days', title: 'Chase interested lead — {name}', dueMode: 'today' })],
      ['Payment / invoice mention', mk({ name: 'Payment mentions', phrases: [{ text: 'invoice', mode: 'similar' }, { text: 'payment', mode: 'similar' }], combine: 'any', title: 'Check payment — {name}', dueMode: 'today', priority: 'high' })],
      ['Wants a demo', mk({ name: 'Wants a demo', phrases: [{ text: 'book demo', mode: 'similar' }, { text: 'show me', mode: 'similar' }], combine: 'any', title: 'Book demo — {name}', dueMode: 'plusDays', dueN: 1 })],
      ['Going live check-in', mk({ name: 'Going live check-in', sources: ['deals'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], stageMode: 'in', stages: ['Going Live'], ageMode: 'stale', ageValue: 5, ageUnit: 'days', title: 'Check go-live progress — {name}', dueMode: 'today' })],
      ['Waiting on contact 4 days', mk({ name: 'Waiting on contact', sources: ['deals'], phrases: [{ text: '', mode: 'similar', not: false, sim: 80 }], stageMode: 'in', stages: ['Waiting on Contact'], ageMode: 'stale', ageValue: 4, ageUnit: 'days', title: 'Nudge — {name}', dueMode: 'today' })],
      ['Renewal', mk({ name: 'Renewals', phrases: [{ text: 'renew', mode: 'similar' }], title: 'Renewal — {name}', dueMode: 'plusDays', dueN: 3 })]
    ];
  }

  window.hubRules = {
    COLORS: COLORS, SOURCES: SOURCES, DEF_SYN: DEF_SYN, get: function () { return S; }, reload: reload, save: save,
    blank: blankRule, test: test, run: run, runAll: runAll, evalRule: evalRule, matchPhrase: matchPhrase, norm: norm, records: records, inWindow: inWindow,
    folders: folders, addFolder: addFolder, updateFolder: updateFolder, moveFolder: moveFolder, deleteFolder: deleteFolder, saveRule: saveRule, undo: undo, deleteRule: deleteRule, templates: templates,
    settings: function () { return S.settings; }, setSettings: function (p) { Object.assign(S.settings, p); save(); },
    goto: function (src) { if (src && src.go && window.hubShow) { window.hubShow(src.go); return true; } return false; }
  };
  // renewals from Won Deals (billing_v1): due date = override, else activation (or won day) + billing cycle
  function addM(k, n) { var x = new Date(k + 'T00:00:00'), dd = x.getDate(); x.setMonth(x.getMonth() + n); if (x.getDate() !== dd) x.setDate(0); return keyOf(x); }
  function renewals() {
    var out = [], B = {}; try { B = JSON.parse(localStorage.getItem('billing_v1')) || {}; } catch (e) {}
    try { JSON.parse(localStorage.getItem('dealsTracker_v1') || '[]').forEach(function (d) {
      var m = d.billing === 'Annual' ? 12 : d.billing === 'Biannual' ? 6 : d.billing === 'Monthly' ? 1 : 0; if (!m || !(d.plan === 'Starter' || d.plan === 'Professional')) return;
      var b = B[d.id] || {}, day = d.day || keyOf(new Date(d.ts || Date.now())), due = b.ren || addM(b.act || day, m);
      out.push({ id: d.id, name: d.deal, number: d.number || '', price: d.price || '', plan: d.plan, billing: d.billing, due: due, act: b.act || '' });
    }); } catch (e) {}
    return out.sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  }
  window.hubRenew = { all: renewals, forName: function (name) { var n = String(name || '').trim().toLowerCase(); if (!n) return ''; var r = renewals().filter(function (x) { return String(x.name).trim().toLowerCase() === n; })[0]; return r ? r.due : ''; } };
  setInterval(tick, 60000); setTimeout(function () { try { tick(); } catch (e) {} }, 25000);
})();
