// ===== Round 38: WhatsApp / Email contact filter, tap-to-mark row, automatic "WhatsApp Today" / "Email Today" tasks =====
(function () {
  'use strict';
  if (window.__hubReach38) return; window.__hubReach38 = true;
  var UN_WA = /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able)\b[^.\n]{0,40}\bwhats ?app|\bwhats ?app\b[^.\n]{0,40}\b(?:unable|failed|not (?:available|working|installed|registered)|no account|blocked)\b|\b(?:not|isn.?t|no)\s+(?:on|in|using|have|has)\s+whats ?app\b|\bno whats ?app\b/i;
  var UN_EM = /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able|no way)\b[^.\n]{0,40}\be-?mail|\be-?mail\b[^.\n]{0,40}\b(?:bounc\w*|invalid|wrong|not working|unable|failed|undeliverable|doesn.?t exist|does not exist|rejected)\b|\bno e-?mail\b/i;
  var TO_WA = /\b(?:to|will|need to|needs to|must|should|going to|gonna|have to|has to|remember to|plan to)\s+(?:send\s+)?(?:(?:a|an|the)\s+)?(?:\w+\s+)?whats ?app\b|\bwhats ?app\s+(?:later|today|tomorrow|him|her|them|back|again)\b|\bsend\s+(?:it\s+)?(?:on\s+|via\s+|through\s+)?whats ?app\b/i;
  var TO_EM = /\b(?:to|will|need to|needs to|must|should|going to|gonna|have to|has to|remember to|plan to)\s+(?:send\s+)?(?:(?:a|an|the)\s+)?(?:\w+\s+)?e-?mail\b|\be-?mail\s+(?:later|today|tomorrow|him|her|them|back|again)\b|\bsend\s+(?:it\s+|an?\s+)?(?:by\s+|via\s+)?e-?mail\b/i;
  var SENT_EM = /\bemailed\b|\bmailed\b|\be-?mail\s+(?:was\s+)?sent\b|\bsent\s+(?:(?:an?|the|him|her|them)\s+)?(?:\w+\s+)?e-?mail\b|\be-?mail(?:ed)?\s+(?:to|him|her|them)\b/i;
  var FOLD = { wa: ['WhatsApp', '💬'], em: ['Email', '✉️'] };      // Round 45: renamed (the old "… Today" folders are renamed by the message automation)
  var PH = { wa: 'WhatsApp sent', nwa: 'Unable to WhatsApp', em: 'Email sent', nem: 'Unable to email' };
  var GROUP = { wa: ['wa', 'nwa', 'twa'], nwa: ['wa', 'nwa', 'twa'], twa: ['wa', 'nwa', 'twa'], em: ['em', 'nem', 'tem'], nem: ['em', 'nem', 'tem'], tem: ['em', 'nem', 'tem'] };
  var CHIPS = [['', 'All'], ['wa', 'WhatsApped'], ['nwa', 'Unable to WhatsApp'], ['twa', 'To WhatsApp'], ['em', 'Emailed'], ['nem', 'Unable to email'], ['tem', 'To email']];
  var ROW = [['wa', 'WhatsApped'], ['nwa', 'No WhatsApp'], ['twa', 'WhatsApp today'], ['em', 'Emailed'], ['nem', 'No email'], ['tem', 'Email today']];
  // Round 49: three icon toggles (WhatsApp / Email / Tick), each off -> green -> red -> off; all toggled filters must match
  var LEG = { wa: { wa: 'g' }, nwa: { wa: 'r' }, em: { em: 'g' }, nem: { em: 'r' } };
  var FK = ['wa', 'em', 'twa', 'tem'], EMPTY = function () { return { wa: '', em: '', twa: '', tem: '' }; };   // Round 51: one tick under WhatsApp and one under Email (kept separate)
  function loadFil() { var f = EMPTY(); try { var o = JSON.parse(localStorage.getItem('hub_fl_day2') || 'null'); if (o) { FK.forEach(function (k) { if (o[k] === 'g' || o[k] === 'r') f[k] = o[k]; }); if ((o.tk === 'g' || o.tk === 'r') && !f.twa && !f.tem) { f.twa = o.tk; f.tem = o.tk; } } else { var l = localStorage.getItem('hub_fl_day') || ''; if (LEG[l]) Object.keys(LEG[l]).forEach(function (k) { f[k] = LEG[l][k]; }); } } catch (e) {} return f; }
  var FIL = loadFil();
  function filOn() { return !!(FIL.wa || FIL.em || FIL.twa || FIL.tem); }
  function saveFil() { try { localStorage.setItem('hub_fl_day2', JSON.stringify(FIL)); } catch (e) {} }
  function P() { try { return window.parent && window.parent !== window ? window.parent : null; } catch (e) { return null; } }
  function strip(t) { return String(t || '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, ' '); }
  function flags(text, sec) {
    var t = strip(text), f = {};
    f.nwa = UN_WA.test(t); f.nem = UN_EM.test(t);
    f.twa = !f.nwa && TO_WA.test(t); f.tem = !f.nem && TO_EM.test(t);
    f.wa = !f.nwa && !f.twa && (sec === 'whatsapp' || /\bwhats ?app(?:ed|ped)?\b/i.test(t));
    f.em = !f.nem && !f.tem && SENT_EM.test(t);
    return f;
  }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function formOf(el) { return el.closest('[data-section="tasks"]') || el.closest('#qaForm'); }

  // ---------- folders + tasks ----------
  function folderId(kind) {
    var p = P(); if (!p || !p.hubRules) return ''; try { if (p.hubMsgAuto) { var mf = p.hubMsgAuto.folderId(kind); if (mf) return mf; } } catch (e) {} var nm = FOLD[kind][0], L = []; try { L = p.hubRules.folders() || []; } catch (e) {}
    var f = L.filter(function (x) { return x.name === nm; })[0]; if (f) return f.id;
    try { f = p.hubRules.addFolder(nm, null, FOLD[kind][1]); return (f && f.id) || (p.hubRules.folders().filter(function (x) { return x.name === nm; })[0] || {}).id || ''; } catch (e) { return ''; }
  }
  function keyOf(num, name) { var d = digits(num).slice(-9); return d.length >= 6 ? d : String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30); }
  function dayKey() { try { return todayKey(); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function addTask(kind, num, name, notes) {
    var p = P(); if (!p || !p.hubTasksAdd) return; var k = keyOf(num, name); if (!k) return; var fid = folderId(kind); if (!fid) return;
    var who = name || num, d = dayKey();
    p.hubTasksAdd({ id: 'cx-' + kind + '-' + k + '-' + d, title: (kind === 'wa' ? 'WhatsApp – ' : 'Email – ') + who, notes: String(notes || '').slice(0, 200), due: d, time: '', remind: null, priority: 'normal', folder: fid, nums: num ? [num] : [], created: Date.now(), auto: false });
  }
  function complete(kind, num, name, unable) {
    var p = P(); if (!p || !p.hubTasksOpenList || !p.hubTasksPatch) return; var k = keyOf(num, name); if (!k) return; var fid = folderId(kind);
    p.hubTasksOpenList(false).forEach(function (t) {
      if (t.folder !== fid || t.done || t.msg) return;      // Round 45: message tasks made by the automation are completed by the tick, not by wording
      if (keyOf((t.nums || [])[0], '') === k || (!(t.nums || [])[0] && String(t.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '').indexOf(k) >= 0)) p.hubTasksPatch(t.id, { done: true, notes: unable ? ((t.notes ? t.notes + ' · ' : '') + (kind === 'wa' ? 'Unable to WhatsApp' : 'Unable to email')) : t.notes });
    });
  }
  var lastAdd = 0;
  function mark() { lastAdd = Date.now(); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-add],#qaAdd,.qa-add,[data-qaadd]')) mark(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.closest && formOf(e.target)) mark(); }, true);
  function onSave(v, e, sk) {
    var picks = String(v.rcp || '').split(',').filter(Boolean), txt = sk === 'whatsapp' ? String(v.sender || '') + ' ' + String(v.inquiry || '') : [v.number, v.deal, v.notes, e && e.notes].join(' ');
    var f = flags(txt, sk); picks.forEach(function (k) { f[k] = true; });
    if (sk === 'whatsapp' && !f.nwa) f.wa = true;
    var num = sk === 'whatsapp' ? (String(v.sender || '').match(/\+?\d[\d\s().-]{5,}\d/) || [''])[0] : v.number, name = sk === 'whatsapp' ? String(v.sender || '').replace(/\+?\d[\d\s().-]{5,}\d/, '').trim() : v.deal;
    if (!num && !name) return;
    if (f.twa) addTask('wa', num, name, v.notes); if (f.tem) addTask('em', num, name, v.notes);
    if (f.wa || f.nwa) complete('wa', num, name, f.nwa); if (f.em || f.nem) complete('em', num, name, f.nem);
  }
  try {
    var D0 = SECTION_DEFS.filter(function (d) { return d.key === 'tasks'; })[0], pm = D0 && D0.make;
    if (pm) D0.make = function (v) { var e = pm.apply(this, arguments); try { if (e && typeof e === 'object' && v && v.rcp) e.rcp = v.rcp; if (e && typeof e === 'object' && lastForm) { var ln = ((lastForm.querySelector('[data-f="number"]') || {}).value || '').trim(); if (ln === String(v.number || '').trim()) { var nl = phCombined(lastForm, '\n'); if (nl && nl.indexOf('\n') >= 0) e.nl = nl; } } onSave(v, e, 'tasks'); } catch (x) {} return e; };
    var DW = SECTION_DEFS.filter(function (d) { return d.key === 'whatsapp'; })[0];
    if (DW && DW.join) { var pj = DW.join; DW.join = function (v) { var r = pj.apply(this, arguments); try { if (Date.now() - lastAdd < 1500) onSave(v, null, 'whatsapp'); } catch (x) {} return r; }; }
  } catch (e) {}

  // ---------- Round 39: copy / save in the same layout for entries that are being edited, and keep the line-by-line version with new entries ----------
  var lastForm = null;
  ['focusin', 'click', 'input'].forEach(function (n) { document.addEventListener(n, function (e) { var f = e.target && e.target.closest && formOf(e.target); if (f) lastForm = f; }, true); });
  function formattedLines(root, sep) {
    var rows = root.querySelectorAll('.phone-row .ph-row, .ph-row'), ex = [];
    rows.forEach(function (r) { var n = r.querySelector('.ph-extra'), t = r.querySelector('.ph-note'); var num = n ? n.value.trim() : '', note = t ? t.value.trim() : ''; if (num || note) ex.push(num); });
    var mt = root.querySelector('[data-f="notes"]'), note1 = mt ? mt.value.trim() : ''; if (!ex.length || !note1) return null;
    if (!ex.every(function (x) { return x && note1.indexOf(x) >= 0; })) return null;     // not an already formatted (saved) note
    var ad = Array.prototype.map.call(root.querySelectorAll('.ph-anote'), function (i) { return i.value.trim(); }).filter(Boolean);
    return note1.split('; ').concat(ad).join(sep);
  }
  try {
    var pc = phCombined; phCombined = function (root, sep) { var f = null; try { if (root && root.querySelector) f = formattedLines(root, sep); } catch (e) {} return f != null ? f : pc.apply(this, arguments); };
  } catch (e) {}
  window.__hubCopyXform = function (el, v) {
    if (!el || !el.matches || !el.matches('[data-f="notes"]')) return v; var f = formOf(el); if (!f) return v; var r = formattedLines(f, '\n'); return r != null ? r : v;
  };
  // ---------- tap-to-mark row ----------
  function rowList() { try { var q = window.parent.hubQaCfg; if (q) return q.contacts().map(function (c) { return [c.k, c.l]; }); } catch (e) {} return ROW; }
  function escL(x) { return String(x).replace(/[&<>"]/g, ''); }
  var CXI = { wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5zM9.2 8.6c.1 2.4 2.3 4.6 4.6 4.7l1-1.1 1.9.8v1.2c0 .5-.4.9-.9.9-3.3-.2-6-2.9-6.2-6.2 0-.5.4-.9.9-.9h1.2l.8 1.9z"/></svg>', em: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>' }, CXL = { wa: 'WhatsApp', em: 'Email' }, CXT = { y: '\u2713', n: '\u2717', '': '' };
  // Round 48: the Contact row = WhatsApp + Email icons with ONE confirmation button beneath each (not toggled / tick / cross); the written shortcuts stay available (Settings -> Quick Add)
  function pairsHtml() { return '<span class="cx-pairs">' + ['wa', 'em'].map(function (k) { return '<span class="cx-pr" data-ch="' + k + '"><span class="cx-pi" title="' + CXL[k] + '">' + CXI[k] + '</span><button type="button" class="cx-tk" data-ch="' + k + '" data-s="" title="' + CXL[k] + ': not marked (tap to confirm)" aria-label="' + CXL[k] + ' confirmation"></button></span>'; }).join('') + '</span>'; }
  function rowHtml() { return '<span class="qn-lb">Contact</span>' + pairsHtml() + '<span class="cx-chips">' + rowList().map(function (r) { return '<button type="button" class="cx-c" data-rc="' + r[0] + '">' + escL(r[1]) + '</button>'; }).join('') + '</span><button type="button" class="qn-chip qn-ed2" data-qed="contact" title="Edit or remove contact shortcuts" aria-label="Edit contact shortcuts">\u270E</button><input type="hidden" data-f="rcp" value="">'; }
  function injectRow() {
    document.querySelectorAll('[data-section="tasks"], #qaForm').forEach(function (form) {
      if (form.querySelector('.cx-co')) return; var nt = form.querySelector('[data-f="notes"]'); if (!nt) return;
      var r = document.createElement('div'); r.className = 'cx-co'; r.innerHTML = rowHtml();
      var anchor = form.querySelector('.hc-oc') || form.querySelector('.qn-tpl') || form.querySelector('.qn-row') || nt; anchor.insertAdjacentElement('afterend', r);
      // Round 134: in Quick Add (Task) the WhatsApp / Email icons + their ticks sit in ONE line right under the deal stage row
      var sr = form.id === 'qaForm' && form.getAttribute('data-section') === 'tasks' ? form.querySelector('.stage-row') : null, pr = r.querySelector('.cx-pairs');
      if (sr && pr) { var ln = document.createElement('div'); ln.className = 'r134-mk'; ln.appendChild(pr); sr.insertAdjacentElement('afterend', ln); }
    });
  }
  function syncRow(form) {
    var h = form.querySelector('[data-f="rcp"]'); if (!h) return; var set = String(h.value || '').split(',').filter(Boolean);
    form.querySelectorAll('.cx-c').forEach(function (b) { b.classList.toggle('on', set.indexOf(b.getAttribute('data-rc')) >= 0); });
    form.querySelectorAll('.cx-tk').forEach(function (b) { var ch = b.getAttribute('data-ch'), st = set.indexOf(ch) >= 0 ? 'y' : set.indexOf('n' + ch) >= 0 ? 'n' : ''; b.setAttribute('data-s', st); b.textContent = CXT[st]; b.title = CXL[ch] + ': ' + (st === 'y' ? 'confirmed (tap for \u2717)' : st === 'n' ? 'not possible (tap to clear)' : 'not marked (tap to confirm)'); });
  }
  // Round 134: the icons light up from what is written in the note (same words the entry list uses); the tick = already sent, saved with the entry
  function autoMk(form) {
    var nt = form.querySelector('[data-f="notes"]'); if (!nt || typeof mkAuto !== 'function') return; var tx = nt.value || '';
    form.querySelectorAll('.cx-pr').forEach(function (pr) { var ch0 = pr.getAttribute('data-ch'), IC = form.__cxIc = form.__cxIc || {}; var pi = pr.querySelector('.cx-pi'), m = pi ? (IC[ch0] ? (IC[ch0] === 'x' ? '' : IC[ch0]) : mkAuto(tx, ch0)) : ''; if (pi && (pi.getAttribute('data-m') || '') !== m) pi.setAttribute('data-m', m); });
    // Round 176: only the WhatsApp / Email icons switch themselves on from the note; the confirmation ticks are set by hand only
  }
  document.addEventListener('input', function (e) { var f = e.target && e.target.closest && formOf(e.target); if (f) autoMk(f); }, true);
  window.__r134Tk = function (form, key, entry) {
    try {
      var h = form && form.querySelector('[data-f="rcp"]'); if (key !== 'tasks' || !h || !entry || typeof entry !== 'object') return; var set = String(h.value || '').split(','), tk = {};
      [['wa', 'wa'], ['em', 'em']].forEach(function (c) { if (set.indexOf(c[0]) >= 0) tk[c[1]] = 'y'; else if (set.indexOf('n' + c[0]) >= 0) tk[c[1]] = 'n'; });
      if (tk.wa || tk.em) entry.tk = Object.assign(entry.tk || {}, tk); var IC2 = form.__cxIc || {}; ['wa', 'em'].forEach(function (c) { if (IC2[c]) entry[c] = IC2[c]; }); form.__cxIc = {}; form.__cxMan = {};
    } catch (x) {}
  };
  function setPhrase(nt, ph, on) {
    var v = nt.value || '', rx = new RegExp('(?:^|\\.\\s*)' + ph.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.?', 'i');
    if (on) { if (!rx.test(v)) nt.value = v ? v.replace(/\s+$/, '') + '. ' + ph : ph; } else nt.value = v.replace(rx, '').replace(/^[.\s]+/, '').trim();
    nt.dispatchEvent(new Event('input', { bubbles: true }));
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cx-c,.cx-tk,.cx-pi'); if (!b) return; e.preventDefault();  var form = formOf(b); if (!form) return; if (b.classList.contains('cx-pi')) { var ch1 = (b.closest('.cx-pr') || b).getAttribute('data-ch'), tx1 = (form.querySelector('[data-f="notes"]') || {}).value || '', IC1 = form.__cxIc = form.__cxIc || {}, cur1 = IC1[ch1] ? (IC1[ch1] === 'x' ? '' : IC1[ch1]) : mkAuto(tx1, ch1), nx = cur1 === '' ? 'g' : cur1 === 'g' ? 'r' : ''; IC1[ch1] = nx || (mkAuto(tx1, ch1) ? 'x' : ''); autoMk(form); return; }
    var h = form.querySelector('[data-f="rcp"]'), nt = form.querySelector('[data-f="notes"]'); if (!h) return; var isT = !b.classList.contains('cx-c'), ch = isT ? ((b.closest('.cx-pr') || b).getAttribute('data-ch')) : '';
    var set = String(h.value || '').split(',').filter(Boolean), k, was;
    if (isT) { (form.__cxMan = form.__cxMan || {})[ch] = 1; var cur = set.indexOf(ch) >= 0 ? 'y' : set.indexOf('n' + ch) >= 0 ? 'n' : ''; k = cur === '' ? ch : cur === 'y' ? 'n' + ch : ''; was = false; }
    else { k = b.getAttribute('data-rc'); was = set.indexOf(k) >= 0; }
    (GROUP[isT ? ch : k] || [k]).forEach(function (g) { var i = set.indexOf(g); if (i >= 0) { set.splice(i, 1); if (nt && PH[g]) setPhrase(nt, PH[g], false); } });
    if (!was && k) { set.push(k); if (nt && PH[k]) setPhrase(nt, PH[k], true); }
    h.value = set.join(','); syncRow(form);
    try { h.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {}
  }, true);

  // ---------- filter bar ----------
  var bar = null;
  function ensureBar() {
    var blocks = document.getElementById('blocks'); if (!blocks) return null;
    if (bar && document.documentElement.contains(bar)) return bar;
    bar = document.createElement('div'); bar.id = 'rcBar'; bar.className = 'cx-bar'; blocks.parentNode.insertBefore(bar, blocks);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-ft')) { var k = b.getAttribute('data-ft'); if (k === 'clear') FIL = EMPTY(); else FIL[k] = FIL[k] === '' ? 'g' : FIL[k] === 'g' ? 'r' : ''; saveFil(); scan(); return; }
      var go = b.getAttribute('data-rcgo'), p = P(); if (go && p) { try { var fid = folderId(go); if (p.hubTasksFilter) { p.hubTasksFilter('folder', fid); p.hubTasksFilter('f', 'open'); } p.hubShow('tasks'); } catch (x) {} }
    });
    return bar;
  }
  function textOf(en) {
    var btn = en.querySelector('[data-del]'), sk = btn ? btn.dataset.sk : (en.closest('.section') || {}).dataset && en.closest('.section').dataset.section, t = '';
    try { if (btn && typeof getDay === 'function') { var o = getDay(selDay).hours[btn.dataset.hk][btn.dataset.sk][+btn.dataset.i]; t = entryText(btn.dataset.sk, o); if (o && typeof o === 'object') t += ' ' + (o.notes || ''); } } catch (e) {}
    var pk = ''; try { if (btn && typeof getDay === 'function') { var o2 = getDay(selDay).hours[btn.dataset.hk][btn.dataset.sk][+btn.dataset.i]; if (o2 && o2.rcp) pk = o2.rcp; } } catch (e) {}
    return { t: t || (en.querySelector('.entry-text') || en).textContent, sk: sk, pk: pk };
  }
  var T = 0;
  function scan() {
    T = 0; var blocks = document.getElementById('blocks'); if (!blocks) return; var b = ensureBar(); if (!b) return;
    var shown = 0, total = 0;
    blocks.querySelectorAll('.entry').forEach(function (en) {
      var x = textOf(en), f = flags(x.t, x.sk); String(x.pk || '').split(',').forEach(function (k) { if (k) f[k] = true; });
      function chan(k, nk) { var mk = en.querySelector('.entry-mk[data-mk="' + k + '"]'); if (mk) return mk.classList.contains('g') ? 'g' : mk.classList.contains('r') ? 'r' : ''; return f[nk] ? 'r' : f[k] ? 'g' : ''; }
      function tkS(k) { var t = en.querySelector('.entry-tk[data-tk="' + k + '"]'); return t ? t.getAttribute('data-s') || '' : ''; }
      var st = { wa: chan('wa', 'nwa'), em: chan('em', 'nem') }, m = true;
      if (FIL.wa && st.wa !== FIL.wa) m = false; if (FIL.em && st.em !== FIL.em) m = false;
      if (m && FIL.twa && tkS('wa') !== (FIL.twa === 'g' ? 'y' : 'n')) m = false;
      if (m && FIL.tem && tkS('em') !== (FIL.tem === 'g' ? 'y' : 'n')) m = false;
      total++; if (m) shown++;
      if (en.classList.contains('cx-m') !== m) en.classList.toggle('cx-m', m);
    });
    blocks.querySelectorAll('.section').forEach(function (s) { var h = !!s.querySelector('.entry.cx-m'); if (s.classList.contains('cx-hasm') !== h) s.classList.toggle('cx-hasm', h); });
    blocks.querySelectorAll('.hour-block').forEach(function (s) { var h = !!s.querySelector('.entry.cx-m'); if (s.classList.contains('cx-hasm') !== h) s.classList.toggle('cx-hasm', h); });
    blocks.classList.toggle('cx-on', filOn());
    var day = ''; try { day = (selDay === todayKey() ? 'today' : fmtDay(selDay, false)); } catch (e) { day = 'this day'; }
    var p = P(), open = { wa: 0, em: 0 };
    try { if (p && p.hubTasksOpenList && p.hubRules) { var fw = (p.hubRules.folders() || []), idw = (fw.filter(function (z) { return z.name === FOLD.wa[0]; })[0] || {}).id, ide = (fw.filter(function (z) { return z.name === FOLD.em[0]; })[0] || {}).id; p.hubTasksOpenList(false).forEach(function (t) { if (idw && t.folder === idw) open.wa++; if (ide && t.folder === ide) open.em++; }); } } catch (e) {}
    var TKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    function tg(k, ico, lab) { var v = FIL[k] || ''; return '<button type="button" class="cx-ft" data-ft="' + k + '" data-s="' + v + '" aria-pressed="' + (v ? 'true' : 'false') + '" title="' + lab + ': ' + (v === 'g' ? 'green (tap for red)' : v === 'r' ? 'red (tap to switch off)' : 'off (tap for green)') + '" aria-label="' + lab + ' filter">' + ico + '</button>'; }
    function tgt(k, lab) { var v = FIL[k] || ''; return '<button type="button" class="cx-ft cx-tkf" data-ft="' + k + '" data-s="' + v + '" aria-pressed="' + (v ? 'true' : 'false') + '" title="Tick under ' + lab + ': ' + (v === 'g' ? 'ticked (tap for \u2717)' : v === 'r' ? 'not possible (tap to switch off)' : 'off (tap for ticked)') + '" aria-label="Tick under ' + lab + ' filter"></button>'; }
    // Round 51: 2 x 2 block -- WhatsApp and Email on top, the tick belonging to each right under it (no "WhatsApp Today / Email Today" links any more)
    var html = '<span class="cx-t">Filter · ' + esc(day) + '</span><span class="cx-grid">' + tg('wa', CXI.wa, 'WhatsApp') + tg('em', CXI.em, 'Email') + tgt('twa', 'WhatsApp') + tgt('tem', 'Email') + '</span>' +
      (filOn() ? '<span class="cx-sum">' + shown + ' of ' + total + '</span><button type="button" class="cx-ft cx-clr" data-ft="clear" title="Clear the filter" aria-label="Clear the filter">✕</button>' : '');
    var sig = html; if (b._sig !== sig) { b._sig = sig; b.innerHTML = html; }
  }
  function soon() { if (!T) T = setTimeout(function () { scan(); injectRow(); document.querySelectorAll('[data-section="tasks"], #qaForm').forEach(function (f) { syncRow(f); autoMk(f); }); }, 140); }
  try { var be = document.getElementById('blocks'); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { setInterval(soon, 800); }
  soon();

  (function () { var s2 = document.createElement('style'); s2.textContent = '#qaForm .r134-mk{display:flex;flex-wrap:nowrap;align-items:center;gap:16px;margin:6px 0 2px;min-width:0}#qaForm .r134-mk .cx-pairs{display:inline-flex;flex-direction:row;gap:16px;align-items:center}#qaForm .r134-mk .cx-pr{display:inline-flex;flex-direction:row;align-items:center;gap:6px}.cx-pi[data-m="g"]{color:var(--green,#4ade80)}html body .cx-pr .cx-pi[data-m="g"]{color:#4ade80;filter:drop-shadow(0 0 5px rgba(74,222,128,.65))}html body .cx-pr .cx-pi[data-m="r"]{color:#f87171;filter:drop-shadow(0 0 5px rgba(248,113,113,.65))}.cx-pi[data-m="r"]{color:var(--rose,#fb7185)}'; (document.head || document.documentElement).appendChild(s2); })();
  // R239: the 'Filter · Today' words only show while the pointer is over the filter block (devices with a pointer); touch screens keep them
  (function () { var s3 = document.createElement('style'); s3.textContent = '@media (hover:hover){html body .cx-bar .cx-t{opacity:0;transition:opacity .15s ease}html body .cx-bar:hover .cx-t,html body .cx-bar:focus-within .cx-t{opacity:.7}}'; (document.head || document.documentElement).appendChild(s3); })();
  var st = document.createElement('style');
  st.textContent = '.cx-bar{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:6px 0 10px;min-width:0}.cx-t{font-size:.62rem;text-transform:uppercase;letter-spacing:.06em;opacity:.6;margin-right:2px}' +
    '.cx-f,.cx-l,.cx-c{font:inherit;font-size:.68rem;padding:3px 9px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:inherit;cursor:pointer;opacity:.85;max-width:100%}' +
    '.cx-f b,.cx-l b{font-weight:700;margin-left:2px;color:var(--accent,#e11d2e)}.cx-f.on,.cx-c.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.2);opacity:1}.cx-l{border-style:dashed}.cx-f:hover,.cx-l:hover,.cx-c:hover{opacity:1;border-color:var(--accent,#e11d2e)}' +
    '.cx-chips{display:contents}.cx-pairs{display:inline-flex;gap:10px;align-items:flex-start}.cx-pr{display:inline-flex;flex-direction:column;align-items:center;gap:3px}.cx-pi{display:inline-flex;color:var(--text3,#9a8f92)}.cx-pi svg{width:15px;height:15px}.cx-pi{cursor:pointer}' +
    '.cx-tk{box-sizing:border-box;width:26px;height:14px;padding:0;border-radius:7px;border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:var(--text3,#9a8f92);font-weight:700;font-size:.6rem;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.cx-tk:hover{border-color:var(--accent,#e11d2e)}.cx-tk[data-s="y"]{color:var(--green,#4ade80);border-color:rgba(74,222,128,.6);background:rgba(74,222,128,.14)}.cx-tk[data-s="n"]{color:var(--rose,#f87171);border-color:rgba(248,113,113,.6);background:rgba(248,113,113,.14)}' +
    '.cx-co{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0 2px;align-items:center}.cx-co .qn-lb{font-size:.62rem;opacity:.55;text-transform:uppercase;letter-spacing:.06em;margin-right:2px}' +
    '.cx-ft{box-sizing:border-box;width:34px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,.45));background:transparent;color:var(--text3,#9a8f92);cursor:pointer;padding:0;font:inherit;font-size:.8rem}.cx-ft svg{width:16px;height:16px}.cx-ft:hover{border-color:var(--accent,#e11d2e)}.cx-ft[data-s="g"]{color:var(--green,#4ade80);border-color:rgba(74,222,128,.65);background:rgba(74,222,128,.15)}.cx-ft[data-s="r"]{color:var(--rose,#f87171);border-color:rgba(248,113,113,.65);background:rgba(248,113,113,.15)}.cx-ft.cx-clr{width:28px;height:28px;border-radius:50%}.cx-sum{font-size:.7rem;opacity:.7}' +
    '.cx-on .entry:not(.cx-m){display:none}.cx-on .section:not(.cx-hasm){display:none}.cx-on .hour-block:not(.cx-hasm){display:none}.cx-on .hour-block.cx-hasm .hour-body{grid-template-rows:1fr}.cx-on .hour-block.cx-hasm .hour-body-inner{padding:18px}';
  document.head.appendChild(st);
  window.hubReach38 = { flags: flags, scan: scan, filter: function (k) { FIL = EMPTY(); if (k && LEG[k]) Object.keys(LEG[k]).forEach(function (c) { FIL[c] = LEG[k][c]; }); else if (k && typeof k === 'object') FK.forEach(function (c) { if (k[c] === 'g' || k[c] === 'r') FIL[c] = k[c]; }); if ((k.tk === 'g' || k.tk === 'r') && !FIL.twa && !FIL.tem) { FIL.twa = k.tk; FIL.tem = k.tk; } saveFil(); scan(); }, addTask: addTask, complete: complete };
})();
