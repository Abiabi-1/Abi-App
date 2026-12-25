// ===== Round 45: WhatsApp / Email message tasks – automatic tasks, four folders, per-day view, tick state =====
// Reads the Day End entries (dayEndReport_v6), finds the ones where you mention sending a WhatsApp / an email (green button, or wording),
// or that the contact has no WhatsApp / no email ("unable"), and makes ONE task per contact, per channel, per day in four folders.
// Tasks are made from START onwards (never for the day before). A tick (✓) in Day End or in Tasks completes the task.
(function () {
  'use strict';
  if (window.hubMsgAuto) return;
  var KEY = 'hub_msgauto_v1', VK = 'hub_msgview_v1', DAYK = 'dayEndReport_v6';
  var DEF = { v: 1, on: true, start: '2026-11-23', min: '2026-11-22', seen: {}, ticks: {} };
  var FOLD = {
    wa: ['WhatsApp', '💬', 'cf_msg_wa', ['WhatsApp Today'], '#3aa66b'],
    em: ['Email', '✉️', 'cf_msg_em', ['Email Today'], '#4b7bec'],
    nwa: ['WhatsApp – unable', '🚫', 'cf_msg_nwa', [], '#8a94a6'],
    nem: ['Email – unable', '🚫', 'cf_msg_nem', [], '#8a94a6']
  };
      var UN_WA = /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able)\b[^.\n]{0,40}\bwhats ?app|\bwhats ?app\b[^.\n]{0,40}\b(?:unable|failed|not (?:available|working|installed|registered)|no account|blocked)\b|\b(?:not|isn.?t|no)\s+(?:on|in|using|have|has)\s+whats ?app\b|\bno whats ?app\b/i;
    var UN_EM = /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able|no way)\b[^.\n]{0,40}\be-?mail|\be-?mail\b[^.\n]{0,40}\b(?:bounc\w*|invalid|wrong|not working|unable|failed|undeliverable|doesn.?t exist|does not exist|rejected)\b|\bno e-?mail\b/i;
    var TO_WA = /\b(?:to|will|need to|needs to|must|should|going to|gonna|have to|has to|remember to|plan to)\s+(?:send\s+)?(?:(?:a|an|the)\s+)?(?:\w+\s+)?whats ?app\b|\bwhats ?app\s+(?:later|today|tomorrow|him|her|them|back|again)\b|\bsend\s+(?:it\s+)?(?:on\s+|via\s+|through\s+)?whats ?app\b/i;
    var TO_EM = /\b(?:to|will|need to|needs to|must|should|going to|gonna|have to|has to|remember to|plan to)\s+(?:send\s+)?(?:(?:a|an|the)\s+)?(?:\w+\s+)?e-?mail\b|\be-?mail\s+(?:later|today|tomorrow|him|her|them|back|again)\b|\bsend\s+(?:it\s+|an?\s+)?(?:by\s+|via\s+)?e-?mail\b/i;
    var SENT_EM = /\bemailed\b|\bmailed\b|\be-?mail\s+(?:was\s+)?sent\b|\bsent\s+(?:(?:an?|the|him|her|them)\s+)?(?:\w+\s+)?e-?mail\b|\be-?mail(?:ed)?\s+(?:to|him|her|them)\b/i;
    function strip(t) { return String(t || '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, ' '); }
  function flags(text, sec) {
    var t = strip(text), f = {};
    f.nwa = UN_WA.test(t); f.nem = UN_EM.test(t);
    f.twa = !f.nwa && TO_WA.test(t); f.tem = !f.nem && TO_EM.test(t);
    f.wa = !f.nwa && !f.twa && (sec === 'whatsapp' || /\bwhats ?app(?:ed|ped)?\b/i.test(t));
    f.em = !f.nem && !f.tem && SENT_EM.test(t);
    return f;
  }
  var MK_RX = {
    wa: /\b(?:sending|sent|send|messaged|messaging|texted|texting)\b[^.;\n]{0,60}?\bwhats\s?app\b|\bwhats\s?apped\b|\bwhats\s?app\s+(?:sent|done)\b/i,
    em: /\be-?mailed\b|\b(?:sending|sent|send)\b[^.;\n]{0,40}?\be-?mail\b|\be-?mail\s+(?:sent|done)\b/i
  };
  var MK_RED = {
    wa: /\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,25}?\b(?:send|sending|message|messaging|text|texting|reach|contact)\b[^.;,\n]{0,60}?\bwhats\s?app\b|\b(?:unable|not able|can'?t|cannot|couldn'?t)\s+to\s+whats\s?app\b|\bnot on whats\s?app\b/i,
    em: /\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,25}?\b(?:send|sending)\b[^.;,\n]{0,60}?\be-?mail\b|\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,15}?\be-?mail(?:ed|ing)?\b/i
  };
  function mkAuto(tx, k) { return MK_RED[k].test(tx) ? 'r' : MK_RX[k].test(tx) ? 'g' : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOfDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return keyOfDate(new Date()); }
  function addDays(k, n) { var d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)); d.setDate(d.getDate() + n); return keyOfDate(d); }
  function isKey(k) { return /^\d{4}-\d{2}-\d{2}$/.test(String(k || '')); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30); }
  function keyOf(num, name) { var d = digits(num).slice(-9); return d.length >= 6 ? d : slug(name); }
  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }

  // ---------- settings ----------
  function cfg() { var c = jget(KEY, null); c = c && typeof c === 'object' ? c : {}; Object.keys(DEF).forEach(function (k) { if (c[k] == null) c[k] = JSON.parse(JSON.stringify(DEF[k])); }); return c; }
  function saveCfg(c) { jset(KEY, c); }
  function view() { var v = jget(VK, null); return v && typeof v === 'object' ? v : { f: 'all' }; }
  function saveView(v) { jset(VK, v); }
  function minDay() { var m = cfg().min, t = today(); return m > t ? t : m; }

  // ---------- folders (fixed ids so two devices never make two) ----------
  function folderId(k) {
    var R = window.hubRules; if (!R || !FOLD[k]) return ''; var S = R.get(), d = FOLD[k], names = [d[0]].concat(d[3]), f = null, i;
    for (i = 0; i < S.folders.length && !f; i++) if (names.indexOf(S.folders[i].name) >= 0 || S.folders[i].id === d[2]) f = S.folders[i];
    if (f) { if (f.name !== d[0] && names.indexOf(f.name) > 0 && d[3].indexOf(f.name) >= 0) { f.name = d[0]; R.save(); } return f.id; }
    S.folders.push({ id: d[2], name: d[0], color: d[4], icon: d[1] }); R.save(); return d[2];
  }
  function ensureFolders() { Object.keys(FOLD).forEach(folderId); }

  // ---------- Day End data -> message items ----------
  var daysRaw, daysObj = {};   // R455: parse the days only when the stored text changed
  function readDays() { var s = localStorage.getItem(DAYK); if (s !== daysRaw) { var d = jget(DAYK, null); daysObj = d && d.days && typeof d.days === 'object' ? d.days : {}; daysRaw = s; } return daysObj; }
  function numOf(e) {
    if (e && typeof e === 'object') return String(e.number || (Array.isArray(e.phones) ? e.phones[0] : '') || '');
    var m = String(e || '').match(/^\s*(\+?\d[\d\s().+-]{4,}?)\s*:/); return m ? m[1].trim() : '';
  }
  function nameOf(e) {
    if (e && typeof e === 'object') return String(e.deal || e.sender || '').trim();
    var m = String(e || '').match(/^\s*(\+?\d[\d\s().+-]{4,}?)\s*:\s*([\s\S]*)$/), rest = m ? m[2] : String(e || ''), c = rest.indexOf(',');
    return (c > 0 && c <= 60 ? rest.slice(0, c) : rest).trim().slice(0, 60);
  }
  function textOf(e) {
    if (typeof e === 'string') return e; if (!e || typeof e !== 'object') return '';
    return [e.number, Array.isArray(e.phones) ? e.phones.join(' ') : '', e.deal, e.notes, e.sender, e.inquiry, e.desc].filter(Boolean).join(' ');
  }
  function stateOf(e, sk, k) {
    var text = textOf(e), f = flags(text, sk), m = '';
    if (sk === 'tasks') { if (e && typeof e === 'object' && e[k]) m = e[k] === 'x' ? '' : e[k]; else m = mkAuto(text, k); }
    String((e && e.rcp) || '').split(',').forEach(function (p) { if (p) f[p] = true; });
    if (m === 'r' || f['n' + k]) return 'unable';
    if (m === 'g' || f['t' + k]) return 'send';
    if (sk === 'whatsapp' && k === 'wa') return 'inbound';
    return '';
  }
  var CACHE = null;
  function build(day) {
    var D = readDays()[day], out = {}, order = [], refs = {};
    if (!D || !D.hours) return { list: [], refs: {} };
    Object.keys(D.hours).sort().forEach(function (hk) {
      var H = D.hours[hk] || {};
      ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) {
        (H[sk] || []).forEach(function (e, i) {
          if (e == null) return; var num = numOf(e), name = nameOf(e);
          ['wa', 'em'].forEach(function (k) {
            var st = stateOf(e, sk, k); if (!st) return;
            var key = keyOf(num, name); if (!key) return;
            refs[hk + '|' + sk + '|' + i + '|' + k] = { id: k + '|' + key + '|' + day, state: st };
            var id = k + '|' + key + '|' + day, prev = out[id];
            if (st === 'inbound' && prev && prev.state !== 'inbound') return;   // an inquiry never hides a real send / unable state
            if (!prev) order.push(id);
            var tkY = !!(e && typeof e === 'object' && e.tk && e.tk[k] === 'y');   // Round 49: ticked on the entry itself
            out[id] = { ticked: (prev ? prev.ticked : true) && tkY, id: id, kind: k, state: st, day: day, hk: hk, sk: sk, i: i, num: num, name: name, key: key, note: clip(typeof e === 'string' ? e : (e.notes || ''), 200), text: clip(textOf(e), 220) };
          });
        });
      });
    });
    var c = cfg(), tasks = {}, all = []; try { all = window.hubTasksOpenList(true); } catch (e) {} all.forEach(function (t) { tasks[t.id] = t; });
    var list = order.map(function (id) {
      var it = out[id], tid = taskIdOf(it), t = tasks[tid];
      it.taskId = tid; it.hasTask = !!t; it.done = !!(c.ticks[id] || (t && t.done) || it.ticked); return it;
    });
    Object.keys(refs).forEach(function (r) { var it = out[refs[r].id]; if (it) { refs[r].done = it.done; refs[r].taskId = it.taskId; } });
    return { list: list, refs: refs };
  }
  function taskIdOf(it) { return 'cx-' + (it.state === 'unable' ? 'n' : '') + it.kind + '-' + it.key + '-' + it.day; }
  function items(day) { return build(day).list; }
  function refs(day) { return build(day).refs; }

  // ---------- make the tasks ----------
  var busy = false;
  function ensure() {
    var c = cfg(); if (!c.on || busy || !window.hubTasksAdd || !window.hubRules) return 0; busy = true; var made = 0;
    try {
      ensureFolders();
      var t = today(), days = Object.keys(readDays()).filter(function (k) { return isKey(k) && k >= c.start && k <= t; }).sort();
      var open = window.hubTasksOpenList(false), all = window.hubTasksOpenList(true), have = {}; all.forEach(function (x) { have[x.id] = 1; });
      var dirty = false;
      days.forEach(function (day) {
        build(day).list.forEach(function (it) {
          if (it.state !== 'send' && it.state !== 'unable') return;
          if (it.ticked) { if (open.some(function (x) { return x.id === it.taskId; })) { try { window.hubTasksPatch(it.taskId, { done: true }); made++; } catch (e) {} } return; }   // Round 49: no task for an entry that is already ticked; an open one is completed
          var id = it.taskId; if (have[id] || c.seen[id]) return;
          var fk = it.state === 'unable' ? 'n' + it.kind : it.kind, fid = folderId(fk); if (!fid) return;
          // the same contact already has an open task in this folder (e.g. made by the older rule): do not double up
          var dup = open.some(function (x) { return x.folder === fid && keyOf((x.nums || [])[0], '') === it.key && it.key; });
          if (dup) { c.seen[id] = 1; dirty = true; return; }
          var who = it.name || it.num, wa = it.kind === 'wa';
          window.hubTasksAdd({ id: id, title: (it.state === 'unable' ? (wa ? 'No WhatsApp – ' : 'No email – ') : (wa ? 'WhatsApp – ' : 'Email – ')) + who,
            notes: it.state === 'unable' ? 'Get ' + (wa ? 'a WhatsApp-able number' : 'an email address') + (it.note ? ' · ' + it.note : '') : it.note,
            due: day, time: '', remind: null, priority: 'normal', folder: fid, nums: it.num ? [it.num] : [], created: Date.now(), auto: false, msg: 1,
            src: { kind: 'day', day: day, hk: it.hk, sk: it.sk, i: it.i, deal: it.name, number: it.num, label: it.text } });
          c.seen[id] = 1; dirty = true; made++; have[id] = 1;
        });
      });
      if (dirty) { var ks = Object.keys(c.seen); if (ks.length > 4000) ks.slice(0, ks.length - 3000).forEach(function (k) { delete c.seen[k]; }); saveCfg(c); }
    } catch (e) {} finally { busy = false; }
    if (made) { try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (e) {} }
    return made;
  }

  // ---------- tick ----------
  function find(id) { var day = id.split('|')[2], L = items(day); return L.filter(function (x) { return x.id === id; })[0] || null; }
  function toggle(id, force) {
    var it = find(id); if (!it) return null; var c = cfg(), to = force == null ? !it.done : !!force;
    if (to) c.ticks[id] = Date.now(); else delete c.ticks[id];
    saveCfg(c);
    try {
      if (it.hasTask && window.hubTasksPatch) window.hubTasksPatch(it.taskId, to ? { done: true } : { done: false, doneAt: 0 });
    } catch (e) {}
    try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (e) {}
    return to;
  }

  // ---------- jump to the entry in Day End ----------
  function gotoEntry(it) {
    try {
      window.hubShow('day'); var w = document.getElementById('fDay').contentWindow;
      try { w.hubReach38 && w.hubReach38.filter(''); localStorage.setItem('hub_fl_day', ''); } catch (e) {}
      w.setDay(it.day); var n = 0;
      (function t() {
        n++;
        try {
          var d = w.document, b = d.querySelector('.hour-block[data-hk="' + it.hk + '"]');
          if (!b) { if (n < 16) setTimeout(t, 150); return; }
          b.classList.add('open');
          var btn = d.querySelector('[data-del][data-hk="' + it.hk + '"][data-sk="' + it.sk + '"][data-i="' + it.i + '"]'), en = btn && btn.closest('.entry');
          if (!en) { if (n < 16) setTimeout(t, 150); else b.scrollIntoView({ block: 'center' }); return; }
          en.scrollIntoView({ block: 'center' }); en.classList.add('go-hl');
          setTimeout(function () { en.scrollIntoView({ block: 'center' }); }, 450); setTimeout(function () { en.scrollIntoView({ block: 'center' }); }, 1000);
          setTimeout(function () { en.classList.remove('go-hl'); }, 3500);
        } catch (e) {}
      })();
    } catch (e) {}
  }

  // ---------- Tasks page: "Messages by day" ----------
  function fdate(k, long) {
    var d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)), t = today();
    var s = d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
    return k === t ? (long ? 'Today · ' + s : 'Today') : k === addDays(t, -1) ? (long ? 'Yesterday · ' + s : 'Yesterday') : s;
  }
  var FIL = [['all', 'All'], ['wa', 'WhatsApp'], ['em', 'Email'], ['unable', 'Unable'], ['todo', 'To do'], ['done', 'Done']];
  function pass(it, f) {
    if (f === 'wa' || f === 'em') return it.kind === f && it.state !== 'inbound';
    if (f === 'unable') return it.state === 'unable';
    if (f === 'todo') return (it.state === 'send' || it.state === 'unable') && !it.done;
    if (f === 'done') return it.done && it.state !== 'inbound';
    return true;
  }
  function Fget() { try { return window.__tkF && window.__tkF() || {}; } catch (e) { return {}; } }
  function listHtml(day) {
    var V = view(), L = items(day), f = V.f || 'all', h = '';
    var rows = L.filter(function (it) { return pass(it, f); });
    var d1 = rows.filter(function (it) { return it.state !== 'inbound' && !it.done; }), d2 = rows.filter(function (it) { return it.state !== 'inbound' && it.done; }), d3 = rows.filter(function (it) { return it.state === 'inbound'; });
    function card(it) {
      var wa = it.kind === 'wa', tel = String(it.num || '').replace(/[^\d+]/g, ''), dg = digits(it.num);
      var st = it.state === 'unable' ? '<span class="tk-chip od">' + (wa ? 'No WhatsApp' : 'No email') + '</span>' : it.state === 'inbound' ? '<span class="tk-chip">Inquiry received</span>' : (it.done ? '<span class="tk-chip ok">Sent ✓</span>' : '<span class="tk-chip">To ' + (wa ? 'WhatsApp' : 'email') + '</span>');
      var title = (wa ? '💬 ' : '✉️ ') + (it.name || it.num || 'Contact');
      return '<div class="tk-card ma-card' + (it.done ? ' done' : '') + '" data-ma-id="' + esc(it.id) + '">' +
        (it.state === 'inbound' ? '<span class="tk-chk" style="visibility:hidden"></span>' : '<button type="button" class="tk-chk" data-ma="tick" aria-label="' + (it.done ? 'Mark as not done' : 'Mark as done') + '">✓</button>') +
        '<div class="tk-main"><div class="tk-title">' + esc(title) + '</div>' + (it.note ? '<div class="tk-notes">' + esc(it.note) + '</div>' : '') +
        '<div class="tk-chips"><span class="tk-chip">' + (wa ? 'WhatsApp' : 'Email') + '</span>' + st + (it.num ? '<span class="tk-chip">' + esc(it.num) + '</span>' : '') + '<span class="tk-chip">Day End · ' + esc(it.hk) + '</span>' + (it.hasTask ? '' : (it.day >= cfg().start || it.state === 'inbound' ? '' : '<span class="tk-chip">No task (before ' + esc(fdate(cfg().start)) + ')</span>')) + '</div></div>' +
        '<div class="tk-act">' + (tel ? '<a class="tk-b" href="tel:' + esc(tel) + '">Call</a>' : '') + (wa && dg.length >= 7 ? '<a class="tk-b" target="_blank" rel="noopener" href="https://wa.me/' + dg + '">Open WhatsApp</a>' : '') + '<button type="button" class="tk-b" data-ma="goto">Go to entry</button></div></div>';
    }
    if (!L.length) return '<div class="tk-empty">No WhatsApp or email messages in the Day End Report for ' + esc(fdate(day, true)) + '.<br><span style="opacity:.7">Write “will whatsapp him”, “to email the quote”, “no whatsapp” … or tap the WhatsApp / Email buttons on an entry.</span></div>';
    if (!rows.length) return '<div class="tk-empty">Nothing in “' + esc((FIL.filter(function (x) { return x[0] === f; })[0] || [0, f])[1]) + '” for ' + esc(fdate(day, true)) + '.</div>';
    if (d1.length) h += '<div class="tk-g">To do · ' + d1.length + '</div>' + d1.map(card).join('');
    if (d2.length) h += '<div class="tk-g">Done · ' + d2.length + '</div>' + d2.map(card).join('');
    if (d3.length) h += '<div class="tk-g">WhatsApp inquiries received · ' + d3.length + '</div>' + d3.map(card).join('');
    return h;
  }
  function counts(day) {
    var L = items(day), o = {}; FIL.forEach(function (x) { o[x[0]] = L.filter(function (it) { return pass(it, x[0]); }).length; }); return o;
  }
  function barHtml(day) {
    if (!day) return '<div class="ma-row"><button type="button" class="ma-b on0" data-ma="open">💬 Messages by day</button><span class="ma-hint">WhatsApp &amp; email tasks, day by day</span></div>';
    var V = view(), mn = minDay(), t = today(), cn = counts(day);
    return '<div class="ma-row"><button type="button" class="ma-n" data-ma="prev" aria-label="Previous day"' + (day <= mn ? ' disabled' : '') + '>‹</button><span class="ma-d">' + esc(fdate(day, true)) + '</span><button type="button" class="ma-n" data-ma="next" aria-label="Next day"' + (day >= t ? ' disabled' : '') + '>›</button>' +
      '<button type="button" class="ma-b" data-ma="today"' + (day === t ? ' disabled' : '') + '>Today</button><button type="button" class="ma-b" data-ma="close">← All tasks</button></div>' +
      '<div class="ma-row ma-chips">' + FIL.map(function (x) { return '<button type="button" class="ma-c' + ((V.f || 'all') === x[0] ? ' on' : '') + '" data-ma="f" data-f="' + x[0] + '">' + x[1] + ' <b>' + cn[x[0]] + '</b></button>'; }).join('') + '</div>';
  }
  function bar() {
    var host = document.getElementById('tkFolders'), v = document.getElementById('tasksView'); if (!host || !v) return;
    var el = document.getElementById('maBar');
    if (!el) { el = document.createElement('div'); el.id = 'maBar'; host.insertAdjacentElement('afterend', el); }
    if (!v.__ma) { v.__ma = 1; v.addEventListener('click', onClick, true); }
    var F = Fget(), day = F.md && !F.folder ? F.md : '', html = barHtml(day);
    v.classList.toggle('ma-on', !!day);
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
  }
  function setF(k, v) { try { window.hubTasksFilter(k, v); } catch (e) {} }
  function onClick(e) {
    var b = e.target.closest && e.target.closest('[data-ma]'); if (!b) return; var a = b.getAttribute('data-ma'), F = Fget(), day = F.md || today(), mn = minDay(), t = today();
    e.preventDefault(); e.stopPropagation();
    if (a === 'open') { setF('folder', ''); setF('md', today()); return; }
    if (a === 'close') { setF('md', ''); return; }
    if (a === 'prev') { var p = addDays(day, -1); setF('md', p < mn ? mn : p); return; }
    if (a === 'next') { var n = addDays(day, 1); setF('md', n > t ? t : n); return; }
    if (a === 'today') { setF('md', t); return; }
    if (a === 'f') { var V = view(); V.f = b.getAttribute('data-f'); saveView(V); setF('md', day); return; }
    var card = b.closest('[data-ma-id]'), id = card && card.getAttribute('data-ma-id'); if (!id) return;
    if (a === 'tick') { toggle(id); return; }
    if (a === 'goto') { var it = find(id); if (it) gotoEntry(it); return; }
  }

  // ---------- run ----------
  var T = 0;
  function soon() { clearTimeout(T); T = setTimeout(function () { try { ensure(); } catch (e) {} }, 350); }
  window.addEventListener('storage', function (e) { if (!e.key || e.key === DAYK || e.key === 'followTasks_v1') soon(); });
  setInterval(function () { try { ensure(); } catch (e) {} }, 15000);
  setTimeout(function () { try { ensure(); } catch (e) {} }, 2500);
  document.addEventListener('hubcloud', soon);

  var st = document.createElement('style');
  st.textContent = '#maBar{margin:6px 0 10px}.ma-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0;min-width:0}.ma-d{font-weight:600;font-size:.9rem;min-width:0;flex:1 1 auto;text-align:center}' +
    '.ma-hint{font-size:.7rem;opacity:.6}.ma-b,.ma-n,.ma-c{font:inherit;font-size:.74rem;padding:5px 12px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.4));background:transparent;color:inherit;cursor:pointer;max-width:100%}' +
    '.ma-n{min-width:34px;font-size:1rem;line-height:1;padding:5px 10px}.ma-b:disabled,.ma-n:disabled{opacity:.35;cursor:default}.ma-b:not(:disabled):hover,.ma-n:not(:disabled):hover,.ma-c:hover{border-color:var(--accent,#e11d2e)}' +
    '#tasksView.ma-on .tk-bar{display:none}'+'.ma-c b{margin-left:3px;color:var(--accent,#e11d2e)}.ma-c.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.2)}.ma-chips{gap:5px}.ma-card .tk-chk{flex:0 0 auto}';
  document.head.appendChild(st);

  window.hubMsgAuto = { cfg: cfg, setCfg: function (p) { var c = cfg(); Object.assign(c, p || {}); saveCfg(c); soon(); }, items: items, refs: refs, toggle: toggle, ensure: ensure, folderId: folderId, listHtml: listHtml, bar: bar, goto: gotoEntry,
    flags: flags, mkAuto: mkAuto, minDay: minDay, FOLD: FOLD };
})();
