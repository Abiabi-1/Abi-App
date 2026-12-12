// ===== Round 29: optional emails on tasks + hover copy chips on every entry (number / deal name / notes / email / everything) =====
(function () {
  'use strict';
  if (window.__hubCopyEmail) return; window.__hubCopyEmail = true;
  var EM_RX = /[^\s@,;:<>()"']+@[^\s@,;:<>()"']+\.[a-z]{2,}/i;
  function $q(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(m) { try { toast(m); } catch (e) {} }

  // ---------- data: email + per-extra-number emails on task entries ----------
  var D0 = SECTION_DEFS[0], prevMake = D0.make;
  D0.make = function (v) {
    var e = prevMake(v), em = '';   // Round 47: no emails are stored
    // Round 29: no stage chosen → take the stage from the most recent earlier task/note of the same number / deal (marked auto)
    try { if (e.stage) { var as = document.querySelector('[data-f="stage"][data-auto="1"]'); if (as && as.value === e.stage) e.stageAuto = 1; } } catch (x0) {}
    try {
      if (!e.stage) {
        var H = window.parent && window.parent.hubDeals, L = H && H.deals && H.deals().list, dg = function (x) { return String(x || '').replace(/\D/g, '').slice(-9); };
        var nums = [e.number].concat(Array.isArray(e.phones) ? e.phones : []).map(dg).filter(function (x) { return x.length >= 5; }), nm = String(e.deal || '').trim().toLowerCase(), em0 = String(e.email || '').toLowerCase();
        var hit = (L || []).filter(function (d) { return d.stage && ((d.numbers || []).some(function (n) { return nums.indexOf(dg(n)) >= 0; }) || (em0 && String(d.email || '').toLowerCase() === em0) || (nm && String(d.name || '').trim().toLowerCase() === nm)); })[0];
        if (hit) { e.stage = hit.stage; e.stageAuto = 1; }
      }
    } catch (x) {}
    return e;
  };
  var prevEF = editFields;
  editFields = function (sk, e) {
    var f = prevEF.apply(this, arguments);
    if (sk === 'tasks' && e && typeof e === 'object') { f.email = e.email || ''; (Array.isArray(e.emails) ? e.emails : []).forEach(function (x, i) { f['pemail' + (i + 1)] = x || ''; }); }
    return f;
  };
  var prevTags = entryTags;
  entryTags = function (sk, e) {
    var t = prevTags.apply(this, arguments);
    if (sk === 'tasks' && e && e.stageAuto && e.stage) t.push({ t: 'auto stage', c: '' });
    if (sk === 'tasks' && e && typeof e === 'object') [e.email].concat(Array.isArray(e.emails) ? e.emails : []).filter(Boolean).forEach(function (m) { t.push({ t: '✉ ' + m, c: '' }); });
    return t;
  };
  // (the copied/exported Day End report text is deliberately left unchanged; emails travel in the Excel export, chips and contacts)

  // ---------- ✉ buttons + email boxes ----------
  var MAIL_ICO = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
  function emailInput(f, ph) { var i = document.createElement('input'); i.type = 'text'; i.setAttribute('inputmode', 'email'); i.className = 'em-in'; i.dataset.f = f; i.placeholder = ph; i.autocomplete = 'off'; i.setAttribute('data-st-off', '1'); return i; }
  function mailBtn(extra) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mail-btn'; b.setAttribute('data-addemail', extra || ''); b.title = 'Add an email for this number'; b.setAttribute('aria-label', 'Add an email'); b.innerHTML = MAIL_ICO; return b; }
  function decorateRoot(root) {
    if (!root) return;
    var sec = root.matches && root.matches('[data-section="tasks"]') ? root : null; if (!sec) return;
    var add = sec.querySelector('[data-addphone]');
    if (add && !sec.querySelector('.mail-btn:not(.ph-mb)')) {
      add.insertAdjacentElement('afterend', mailBtn(''));
      var pr = sec.querySelector('.phone-row');
      if (pr && !sec.querySelector('.email-row')) { var er = document.createElement('div'); er.className = 'input-row email-row'; er.hidden = true; er.appendChild(emailInput('email', 'Email for this number (optional)')); pr.insertAdjacentElement('beforebegin', er); }
    }
    sec.querySelectorAll('.ph-row').forEach(function (w) { decorateRow(w); });
    var em = sec.querySelector('[data-f="email"]'); if (em && em.value) { em.closest('.email-row').hidden = false; var mb = sec.querySelector('.mail-btn:not(.ph-mb)'); if (mb) mb.classList.add('on'); }
  }
  function decorateRow(w) {
    if (!w || w.querySelector('.ph-mb')) return;
    var inp = w.querySelector('.ph-extra'); if (!inp) return; var idx = inp.dataset.f.slice(5);
    var b = mailBtn(idx); b.classList.add('ph-mb'); var x = w.querySelector('.ph-x'); w.insertBefore(b, x || null);
    var ei = emailInput('pemail' + idx, 'Email for this number'); ei.hidden = true; ei.className += ' ph-em'; w.appendChild(ei);
  }
  function decorateAll() { document.querySelectorAll('[data-section="tasks"]').forEach(decorateRoot); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-addemail]'); if (!b) return; e.preventDefault();
    var idx = b.getAttribute('data-addemail'), sec = b.closest('[data-section="tasks"]') || b.closest('form');
    if (!idx) { var er = sec.querySelector('.email-row'); if (!er) return; er.hidden = !er.hidden; b.classList.toggle('on', !er.hidden); if (!er.hidden) er.querySelector('input').focus(); }
    else { var ei = b.closest('.ph-row').querySelector('.ph-em'); ei.hidden = !ei.hidden; b.classList.toggle('on', !ei.hidden); if (!ei.hidden) ei.focus(); }
  });
  var prevAPF = addPhoneField;
  addPhoneField = function (sec, val, idx) { var r = prevAPF.apply(this, arguments); try { var w = r && r.closest('.ph-row'); if (w) decorateRow(w); } catch (e) {} return r; };
  var prevRB = renderBlocks;
  renderBlocks = function () { var r = prevRB.apply(this, arguments); try { decorateAll(); decorateEntries(); } catch (e) {} return r; };

  // ---------- hover copy chips on entries ----------
  function copyText(txt, label) {
    txt = String(txt == null ? '' : txt); if (!txt) return say('Nothing to copy');
    function fb() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); say(ok ? label + ' copied' : 'Copy failed'); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { say(label + ' copied'); }, fb); return; } } catch (e) {} fb();
  }
  function splitHead(t) { var i = String(t).indexOf(': '); if (i < 1) return ['', String(t)]; var h = t.slice(0, i).trim(); return (h.match(/\d/g) || []).length >= 5 ? [h, t.slice(i + 2).trim()] : ['', String(t)]; }
  // Round 39: saved notes keep extra numbers / additional notes in one line ("N1 - note; N2 - note"); copying gives them one per line, like "Copy notes"
  function nlNotes(ob) {
    var n = String(ob && ob.notes || '').trim(); if (!n) return n;
    if (ob.nl) return ob.nl;
    var ph = []; try { ph = phonesOf(ob) || []; } catch (e) {}
    return (ph.length && n.indexOf('; ') >= 0) ? n.split('; ').join('\n') : n;
  }
  // what can be copied from one entry: { number, numbers[], name, notes, email, type, all }
  function partsOf(sk, e) {
    var o = { number: '', numbers: [], name: '', notes: '', email: '', type: '', all: entryText(sk, e) }, t, h;
    if (sk === 'tasks') {
      var ob = typeof e === 'string' ? taskFromString(e) : e;
      o.number = (ob.number || '').trim(); o.numbers = [o.number].filter(Boolean); o.name = (ob.deal || '').trim(); o.notes = nlNotes(ob);
      if (o.notes.indexOf('\n') >= 0 && typeof e === 'object') { try { o.all = entryText(sk, Object.assign({}, ob, { notes: o.notes })); } catch (x) {} }
      if (typeof e === 'string' && !o.number) { o.name = ''; o.notes = e; }
    } else if (sk === 'calls' || sk === 'whatsapp') { t = entryText(sk, e); o.notes = t; }
    else if (sk === 'tickets') { t = entryText(sk, e); var sp = splitTicket(t); if (sp) { o.type = sp.type; o.notes = sp.desc; } else o.notes = t; }
    else o.notes = entryText(sk, e);
    if (sk !== 'tasks' && sk !== 'other' && e && typeof e === 'object') { o.number = String(e.number || '').trim(); o.numbers = [o.number].filter(Boolean); o.name = String(e.deal || '').trim(); }   // Round 123: a call / WhatsApp / ticket with a deal name and HubSpot link copies them like a task
    return o;
  }
  var NOTE_LABEL = { calls: 'Reason', whatsapp: 'Inquiry', tickets: 'Description', tasks: 'Notes', other: 'Note' };
  function chipsFor(sk, e) {
    var p = partsOf(sk, e), c = [];
    if (p.number && /^(https?:\/\/|www\.)/i.test(p.number)) c.push(['num', '↗ HubSpot link', p.number, 'HubSpot link']);
    if (p.name) c.push(['name', 'Deal name', p.name, 'Deal name']);
    if (p.type) c.push(['type', 'Type', p.type, 'Type']);
    if (p.notes && !(sk === 'other')) c.push(['notes', NOTE_LABEL[sk] || 'Notes', p.notes, NOTE_LABEL[sk] || 'Notes']);
    c.push(['all', sk === 'other' ? 'Copy note' : 'Everything', p.all, sk === 'other' ? 'Note' : 'Entry']);
    return c;
  }
function cpIco(l) {
    var P = { phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>', deal: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>', notes: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>', all: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>', mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>', tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2"/>' };
    l = String(l || ''); var k = /mail/i.test(l) ? 'mail' : /every|copy note|^row/i.test(l) ? 'all' : /number/i.test(l) ? 'phone' : /deal|name/i.test(l) ? 'deal' : /type/i.test(l) ? 'tag' : 'notes';
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + '</svg>';
  }
  function decorateEntries() {
    document.querySelectorAll('#blocks .entry').forEach(function (en) {
      if (en.querySelector('.entry-cp')) return;
      var ed = en.querySelector('[data-edit]'); if (!ed) return;
      var hk = ed.getAttribute('data-hk'), sk = ed.getAttribute('data-sk'), i = +ed.getAttribute('data-i'), e = (((state.hours || {})[hk] || {})[sk] || [])[i]; if (e == null) return;
      var box = document.createElement('span'); box.className = 'entry-cp'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Copy from this entry');
      chipsFor(sk, e).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'cp-chip'; b.setAttribute('data-cp', c[0]); b.setAttribute('data-hk', hk); b.setAttribute('data-sk', sk); b.setAttribute('data-i', String(i)); b.title = 'Copy ' + c[3].toLowerCase(); b.setAttribute('aria-label', 'Copy ' + c[3].toLowerCase()); b.innerHTML = cpIco(c[1]); box.appendChild(b); });
      var tg = document.createElement('button'); tg.type = 'button'; tg.className = 'entry-cpt'; tg.setAttribute('data-cpt', '1'); tg.title = 'Copy…'; tg.setAttribute('aria-label', 'Copy options'); tg.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
      en.appendChild(box); en.insertBefore(tg, ed);
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cpt]'); if (t) { var en = t.closest('.entry'); en.classList.toggle('cp-open'); return; }
    var c = e.target.closest && e.target.closest('.cp-chip'); if (!c) return; e.preventDefault(); e.stopPropagation();
    var hk = c.getAttribute('data-hk'), sk = c.getAttribute('data-sk'), i = +c.getAttribute('data-i'), en = (((state.hours || {})[hk] || {})[sk] || [])[i]; if (en == null) return;
    var ch = chipsFor(sk, en).filter(function (x) { return x[0] === c.getAttribute('data-cp'); })[0]; if (ch) { copyText(ch[2], ch[3]); c.classList.add('ok'); setTimeout(function () { c.classList.remove('ok'); }, 900); }
  }, true);
  window.hubEntryCopy = { chips: chipsFor, parts: partsOf, copy: copyText };

  // ---------- look (palette-aware) ----------
  var st = document.createElement('style'); st.id = 'hubCopyEmailStyle';
  st.textContent =
    '.entry{position:relative;padding-bottom:22px}' +
    '.entry-cp{display:flex;position:absolute;right:10px;bottom:3px;z-index:6;gap:3px;flex-wrap:nowrap;justify-content:flex-end;max-width:calc(100% - 20px);opacity:0;pointer-events:none;transition:opacity .15s}' +
    '.entry:hover .entry-cp,.entry:focus-within .entry-cp{opacity:1;pointer-events:auto}' +
    '.cp-chip{border:0;background:transparent;color:var(--text3,#888);border-radius:6px;padding:2px 5px;line-height:0;cursor:pointer;display:inline-flex;align-items:center}' +
    '.cp-chip:hover{color:var(--accent,#e12a39);background:rgba(var(--accent-rgb,225,42,57),.14)}' +
    '.cp-chip.ok{color:var(--green,#4ade80)}' +
    '.entry-cpt{display:none;background:transparent;border:none;color:var(--text3,#888);cursor:pointer;padding:5px 6px;border-radius:6px;line-height:0}' +
    '@media (hover:none){.entry-cpt{display:inline-flex}.entry-cp{opacity:0;pointer-events:none}.entry.cp-open .entry-cp{opacity:1;pointer-events:auto}}' +
    '.mail-btn{flex:0 0 auto;background:transparent;border:1px solid transparent;color:var(--text3,#888);border-radius:8px;padding:5px 7px;line-height:0;cursor:pointer;opacity:0;transition:opacity .15s}' +
    '.input-row:hover .mail-btn,.ph-row:hover .mail-btn,.mail-btn:focus-visible,.mail-btn.on{opacity:1}.mail-btn.on{color:var(--accent,#e12a39);border-color:rgba(var(--accent-rgb,225,42,57),.5)}' +
    '@media (hover:none){.mail-btn{opacity:.6}}' +
    '.email-row[hidden],.ph-em[hidden]{display:none!important}.em-in{width:100%;min-width:0}.ph-row .ph-em{flex:1 1 100%}' +
    '.entry .chip.email,.entry-tags .chip{max-width:100%;overflow-wrap:anywhere}';
  (document.head || document.documentElement).appendChild(st);
  setTimeout(function () { try { decorateAll(); decorateEntries(); } catch (e) {} }, 200);
  // the quick-add form is built by its own script: decorate it when it appears / changes
  var qa = document.getElementById('qaForm'); if (qa) { try { new MutationObserver(function () { qa.querySelectorAll('[data-section="tasks"]').length || (qa.getAttribute('data-section') === 'tasks' && decorateRoot(qa)); qa.querySelectorAll('.ph-row').forEach(decorateRow); }).observe(qa, { childList: true, subtree: true }); } catch (e) {} }
})();

// ===== Round 32: the deal stage is picked automatically when the number / deal name is recognised (change it by hand any time) =====
(function () {
  'use strict';
  if (window.__hubAutoStage) return; window.__hubAutoStage = true;
  var dg = function (x) { return String(x || '').replace(/\D/g, '').slice(-7); };
  function lookup(num, deal, email) {
    try {
      var H = window.parent && window.parent.hubDeals, L = (H && H.deals && H.deals().list) || [];
      var lk = String(num || '').trim().toLowerCase(), nm = String(deal || '').trim().toLowerCase();   // Round 47: HubSpot link or deal name (no phone numbers / e-mails)
      if (!lk && nm.length < 3) return null;
      var best = null;
      L.forEach(function (d) {
        if (!d.stage) return; var score = 0;
        if (lk && (d.links || []).some(function (x) { return String(x).toLowerCase() === lk || (window.hubLink && window.hubLink.same(x, lk)); })) score += 3;
        if (nm.length >= 3 && String(d.name || '').trim().toLowerCase() === nm) score += 2;
        if (score && (!best || score > best.s || (score === best.s && (d.last || 0) > (best.d.last || 0)))) best = { s: score, d: d };
      });
      return best ? { stage: best.d.stage, by: best.s >= 3 ? 'HubSpot link' : 'deal name' } : null;
    } catch (e) { return null; }
  }
  // R194: a stage picked by hand is kept only for the deal / link it was picked for; another deal (or cleared boxes) lets the automatic stage take over again
  var NS = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  function sig(form) { var g = function (f) { var e = form && form.querySelector('[data-f="' + f + '"]'); return e ? e.value : ''; }; return NS(g('deal')) + '|' + String(g('number') || '').trim().toLowerCase(); }
  window.__stageProt = function (st, form) { if (!st || !st.value) return false; if (st.getAttribute('data-auto') === '1') return false; var h = st.getAttribute('data-hand'); return h != null && (h === sig(form) || h === '|'); };
  var T = null;
  function run(form) {
    if (!form) return;
    var st = form.querySelector('[data-f="stage"]'); if (!st) return;
    var num = (form.querySelector('[data-f="number"]') || {}).value, deal = (form.querySelector('[data-f="deal"]') || {}).value, em = (form.querySelector('[data-f="email"]') || {}).value;
    var hint = form.querySelector('.as-hint');
    // a stage the user picked by hand is never touched
    if (st.value && st.getAttribute('data-auto') !== '1' && window.__stageProt(st, form)) { if (hint) hint.remove(); return; }
    var r = lookup(num, deal, em);
    if (r && Array.prototype.some.call(st.options, function (o) { return o.value === r.stage; })) {
      if (st.value !== r.stage) { st.value = r.stage; window.__asSet = 1; try { st.dispatchEvent(new Event('change', { bubbles: true })); } finally { window.__asSet = 0; } }
      st.removeAttribute('data-hand'); st.setAttribute('data-auto', '1');
      if (!hint) { hint = document.createElement('div'); hint.className = 'as-hint'; st.insertAdjacentElement('afterend', hint); }
      hint.textContent = 'Stage picked automatically from the ' + r.by + ' (' + r.stage + ') – change it if it is wrong';
    } else if (st.value && (st.getAttribute('data-auto') === '1' || !window.__stageProt(st, form)) && (st.getAttribute('data-auto') === '1' || sig(form) === '|')) { st.value = ''; st.removeAttribute('data-auto'); st.removeAttribute('data-hand'); window.__asSet = 1; try { st.dispatchEvent(new Event('change', { bubbles: true })); } finally { window.__asSet = 0; } if (hint) hint.remove(); }
  }
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-f="number"],[data-f="deal"],[data-f="email"]')) return;
    var form = el.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"]') || el.closest('#qaForm'); clearTimeout(T); T = setTimeout(function () { run(form); }, 250);
  }, true);
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.matches || !el.matches('[data-f="stage"]')) return;
    if (!window.__asSet && !window.__dpFilling) { var fm = el.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"]') || el.closest('#qaForm'); el.setAttribute('data-hand', sig(fm)); el.removeAttribute('data-auto'); }
    if (!e.isTrusted) return;
    el.removeAttribute('data-auto'); var h = el.parentNode && el.parentNode.querySelector('.as-hint'); if (h) h.remove();
  }, true);
  var st = document.createElement('style'); st.textContent = '.as-hint{font-size:.7rem;color:var(--text3,#888);margin:3px 2px 0}'; document.head.appendChild(st);
})();

// ===== Round 32: duplicate warning while typing + smart paste (number / email / name out of pasted text) =====
(function () {
  'use strict';
  if (window.__hubDupPaste) return; window.__hubDupPaste = true;
  var dg = function (x) { return String(x || '').replace(/\D/g, '').slice(-7); };
  function list() { try { var L = window.parent.hubDeals.deals().list || [], P = window.parent.hubPool; if (!P) return L; var E = P.entries(); if (!E.length) return L; var N = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }, nm = {}, es = {}; E.forEach(function (e) { if (e.stage) es[N(e.name)] = e.stage; }); var pl = {}; E.forEach(function (e) { if ((e.links || []).length) pl[N(e.name)] = e.links; }); L = L.map(function (x) { var q = N(x.name), p2 = {}; if (!x.stage && es[q]) p2.stage = es[q]; if (!(x.links || []).length && pl[q]) p2.links = pl[q]; return (p2.stage || p2.links) ? Object.assign({}, x, p2) : x; });   /* R188: an own deal without a link takes the shared link */ L.forEach(function (x) { nm[N(x.name)] = 1; }); return L.concat(E.filter(function (e) { return !nm[N(e.name)]; })); } catch (e) { return []; } }   // Round 154/157: shared pool names + stages too
  var T = null;
  function dup(el) {
    var form = el.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"]') || el.closest('#qaForm'); if (!form) return;
    var lk = String((form.querySelector('[data-f="number"]') || {}).value || '').trim().toLowerCase(), nm = String((form.querySelector('[data-f="deal"]') || {}).value || '').trim().toLowerCase();   // Round 47: matched by HubSpot link or deal name (no phone numbers / e-mails)
    var hit = null; if (lk || nm.length >= 3) list().forEach(function (d) { if (hit) return; if ((lk && (d.links || []).some(function (x) { return String(x).toLowerCase() === lk || (window.hubLink && window.hubLink.same(x, lk)); })) || (nm.length >= 3 && String(d.name || '').toLowerCase().replace(/[^a-z0-9]/g, '') === nm.replace(/[^a-z0-9]/g, ''))) hit = d; });
    var h = form.querySelector('.dp-hint'), host = (form.querySelector('[data-f="number"]') || el);
    if (!hit) { if (h) h.remove(); return; }
    // Round 49: a known deal fills its HubSpot link and deal stage by itself (only into empty boxes)
    try { window.__dpFilling = 1; var lk0 = (hit.links || [])[0], nb = form.querySelector('[data-f="number"]'), sb = form.querySelector('[data-f="stage"]');
      var db0 = form.querySelector('[data-f="deal"]'), cl = function (box, other) { return box && box.getAttribute('data-clr') != null && box.getAttribute('data-clr') === String(other && other.value || '').trim().toLowerCase(); };   // Round 129: a box you cleared by hand is not filled in again (the "Use last details" button does that)
      if (lk0 && nb && !nb.value && !cl(nb, db0)) { nb.value = lk0; nb.dispatchEvent(new Event('input', { bubbles: true })); }
      if (hit.name && db0 && !db0.value && !cl(db0, nb)) { db0.value = hit.name; db0.dispatchEvent(new Event('input', { bubbles: true })); }   // Round 111: link -> deal name too
      if (hit.stage && sb && (!sb.value || !(window.__stageProt && window.__stageProt(sb, form)))) { sb.value = hit.stage; if (sb.value === hit.stage) { sb.removeAttribute('data-hand'); sb.setAttribute('data-auto', '1'); window.__asSet = 1; try { sb.dispatchEvent(new Event('change', { bubbles: true })); } finally { window.__asSet = 0; } } }
    } catch (x) {} finally { window.__dpFilling = 0; }
    if (!h) { h = document.createElement('div'); h.className = 'dp-hint'; host.insertAdjacentElement('afterend', h); }
    h.textContent = (hit.pool ? 'Shared deal: ' : 'Already in Deals: ') + hit.name + (hit.stage ? ' (' + hit.stage + ')' : '') + ' '; h.setAttribute('data-k', hit.key); var ub = document.createElement('button'); ub.type = 'button'; ub.className = 'dp-use'; ub.textContent = 'Use last details'; h.appendChild(ub);
    // Round 37: a popup in an empty part of the screen (opposite side to the box being typed in), never over the text boxes
    var xb = document.createElement('button'); xb.type = 'button'; xb.className = 'dp-x'; xb.setAttribute('aria-label', 'Dismiss'); xb.textContent = '\u2715'; h.appendChild(xb);
    var lmode = 'rows'; try { lmode = window.parent.hubQaCfg ? window.parent.hubQaCfg.get().last : 'rows'; } catch (e) {}
    if (lmode !== 'float') {   // Round 46: inline, never over the text boxes
      h.classList.remove('dp-top', 'dp-bot'); h.classList.add('dp-in');
      // Round 49: under the deal-stage selection in Quick Add, above the fields in the normal entry
      var inQa = !!form.closest('#qaForm') || form.id === 'qaForm', stg = form.querySelector('.stage-row'), top = host.closest('.input-row') || host.closest('.ph-row') || host.parentElement;
      if (lmode === 'rows' && inQa && stg) stg.insertAdjacentElement('afterend', h);
      else if (lmode === 'rows' && !inQa && top) top.insertAdjacentElement('beforebegin', h);
      else { var hr = host.closest('.ph-row') || host.parentElement || host; hr.insertAdjacentElement('afterend', h); }
      clearTimeout(h._t); h._t = setTimeout(function () { if (h.parentNode) h.remove(); }, 20000); return;
    }
    h.classList.remove('dp-in');
    var r = host.getBoundingClientRect(), vh = window.innerHeight || 700, kb = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hub-kb')) || 0;
    var pref = (!kb && (r.top + r.height / 2) < vh * 0.45) ? 'dp-bot' : 'dp-top', alt = pref === 'dp-bot' ? 'dp-top' : 'dp-bot', best = pref, bestN = 1e9;
    [pref, alt].forEach(function (c) {
      h.classList.remove('dp-top', 'dp-bot'); h.classList.add(c); var hb = h.getBoundingClientRect(), n = 0;
      form.querySelectorAll('input,textarea,select').forEach(function (i2) { var b = i2.getBoundingClientRect(); if (b.width && b.height && !(b.right <= hb.left || hb.right <= b.left || b.bottom <= hb.top || hb.bottom <= b.top)) n++; });
      if (n < bestN) { bestN = n; best = c; }
    });
    h.classList.remove('dp-top', 'dp-bot'); h.classList.add(best);
    clearTimeout(h._t); h._t = setTimeout(function () { if (h.parentNode) h.remove(); }, 15000);
  }
  document.addEventListener('click', function (e) { var x = e.target.closest && e.target.closest('.dp-x'); if (x && x.parentNode) { e.preventDefault(); x.parentNode.remove(); } }, true);
  document.addEventListener('input', function (e) {   // Round 129: remember that YOU emptied the link / deal name box, so the other box does not refill it
    var el = e.target; if (!el || !el.matches || !el.matches('[data-f="number"],[data-f="deal"]') || !e.isTrusted) return;
    var form = el.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"]') || el.closest('#qaForm'); if (!form) return;
    var other = form.querySelector(el.matches('[data-f="number"]') ? '[data-f="deal"]' : '[data-f="number"]');
    if (!String(el.value).trim() && other && String(other.value).trim()) el.setAttribute('data-clr', String(other.value).trim().toLowerCase()); else el.removeAttribute('data-clr');
  }, true);
  document.addEventListener('input', function (e) { var el = e.target; if (!el || !el.matches || !el.matches('[data-f="number"],[data-f="deal"]')) return; clearTimeout(T); T = setTimeout(function () { dup(el); }, 300); }, true);
  document.addEventListener('paste', function (e) {   // Round 47: pasted text in the link box -> only the HubSpot link is kept; the rest becomes the deal name
    var el = e.target; if (!el || !el.matches || !el.matches('[data-f="number"]')) return;
    var P = window.hubPrivacy || (window.parent && window.parent.hubPrivacy); if (!P) return;
    var tx = (e.clipboardData && e.clipboardData.getData('text')) || ''; if (!tx) return;
    var form = el.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"]') || el.closest('#qaForm'); if (!form) return;
    var u = P.cleanLink(tx); e.preventDefault();
    function set(f, v) { var x = form.querySelector('[data-f="' + f + '"]'); if (x && v) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } }
    if (u) { set('number', u); var rest = P.cleanText(tx.replace(u, '')).replace(/[\r\n,;|]+/g, ' ').replace(/\s+/g, ' ').trim(); var dl = form.querySelector('[data-f="deal"]'); if (dl && !dl.value && rest && rest.length < 60 && /[A-Za-z]/.test(rest)) set('deal', rest); }
    else {   // no link in the pasted text: first clean line -> deal name (if empty), the rest -> notes (if empty); numbers/emails are dropped
      var lines = String(tx).split(/\r?\n/).map(function (x) { return P.cleanText(x).replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      var dl2 = form.querySelector('[data-f="deal"]'), nt = form.querySelector('[data-f="notes"]');
      if (lines.length && dl2 && !dl2.value && lines[0].length < 60) { set('deal', lines[0]); lines.shift(); }
      if (lines.length && nt && !nt.value) set('notes', lines.join(' '));
      try { toast('Only a HubSpot link goes in this box – phone numbers & emails aren’t stored'); } catch (x) {}
    }
  }, true);
  var st = document.createElement('style'); st.textContent = '.dp-hint{position:fixed;left:50%;transform:translateX(-50%);z-index:2147482500;box-sizing:border-box;width:max-content;max-width:min(92vw,520px);display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;border:1px solid var(--accent,#e11d2e);background:var(--card-solid,#1b1b1f);color:var(--text,#f2f2f2);font-size:.78rem;box-shadow:0 8px 26px rgba(0,0,0,.45)}.dp-hint.dp-top{top:64px}.dp-hint.dp-bot{bottom:84px}.dp-hint .dp-use,.dp-hint .dp-x{border:1px solid var(--accent,#e11d2e);background:transparent;color:var(--accent,#e11d2e);border-radius:8px;padding:3px 10px;font-family:inherit;font-weight:600;font-size:.74rem;cursor:pointer}.dp-hint .dp-x{padding:3px 8px;margin-left:auto}'; document.head.appendChild(st);
  var st46 = document.createElement('style'); st46.textContent = '.dp-hint.dp-in{position:static;left:auto;transform:none;width:auto;max-width:none;flex:1 0 100%;margin:5px 0 3px;box-shadow:none;z-index:auto;padding:5px 9px;font-size:.74rem;border-radius:10px}'; document.head.appendChild(st46);
})();

// ===== Round 33: use-last-details, quick-note chips, time-aware notes =====
(function () {
  'use strict';
  if (window.__hubR33) return; window.__hubR33 = true;
  function formOf(el) { return el.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"]') || el.closest('#qaForm'); }
  function setv(form, f, v) { var x = form.querySelector('[data-f="' + f + '"]'); if (x && v != null) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } }
  document.addEventListener('click', function (e) {
    var u = e.target.closest && e.target.closest('.dp-use'); if (u) {
      var h = u.parentNode, form = formOf(h), k = h.getAttribute('data-k'), L = []; try { L = window.parent.hubDeals.deals().list || []; } catch (x) {}
      var d = L.filter(function (z) { return z.key === k; })[0]; if (!d) { try { d = window.parent.hubPool.entries().filter(function (z) { return z.key === k; })[0]; } catch (x) {} }   /* R188: shared deals too */ if (!d || !form) return;
      if (d && !(d.links || []).length) { try { var pq = window.parent.hubPool.entries().filter(function (z) { return (z.links || []).length && String(z.name).toLowerCase().replace(/[^a-z0-9]/g, '') === String(d.name).toLowerCase().replace(/[^a-z0-9]/g, ''); })[0]; if (pq) d = Object.assign({}, d, { links: pq.links }); } catch (x) {} }
      var g = function (f) { return (form.querySelector('[data-f="' + f + '"]') || {}).value; };
      if (!g('deal') && d.name) setv(form, 'deal', d.name); if (!g('stage') && d.stage) setv(form, 'stage', d.stage);
      if (!g('number') && (d.links || [])[0]) setv(form, 'number', d.links[0]);   // Round 129: the button also puts the HubSpot link back
      form.querySelectorAll('[data-clr]').forEach(function (b) { b.removeAttribute('data-clr'); });
      if (d.email && !g('email')) { var ei = form.querySelector('[data-f="email"]'); if (!ei) { var eb = form.querySelector('.mail-btn'); if (eb) eb.click(); } setv(form, 'email', d.email); }
      var nt = form.querySelector('[data-f="notes"]'); if (nt) nt.focus(); return;
    }
    var c = e.target.closest && e.target.closest('.qn-chip'); if (c) {
      var form2 = formOf(c), nt2 = form2 && form2.querySelector('[data-f="notes"]'); if (!nt2) return;
      if (c.getAttribute('data-qned')) return; if (c.getAttribute('data-qnadd')) { var t = prompt('New quick note'); if (t && t.trim()) { var A = chips(); A.push(t.trim().slice(0, 40)); try { localStorage.setItem('hub_chips_v1', JSON.stringify(A)); } catch (x) {} draw(true); } return; }
      var tx = c.textContent; nt2.value = nt2.value ? nt2.value.replace(/\s+$/, '') + '. ' + tx : tx; nt2.dispatchEvent(new Event('input', { bubbles: true })); nt2.focus(); try { if (document.__stActivate) document.__stActivate(nt2); } catch (x) {}   // Round 54
    }
  }, true);
  function chips() { try { var a = JSON.parse(localStorage.getItem('hub_chips_v1') || 'null'); if (Array.isArray(a)) return a; } catch (e) {} return ['No answer', 'Left message', 'Call back later', 'Interested', 'Not interested', 'Sent details']; }
  var busy = false;
  function draw(force) {
    if (busy) return; busy = true;
    try {
      document.querySelectorAll('[data-section="tasks"] [data-f="notes"], #qaForm [data-f="notes"]').forEach(function (n) {
        var host = n.parentNode, fm = formOf(n) || host, olds = fm.querySelectorAll('.qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc)');   // Round 102: look through the whole form, so a row that sits elsewhere in it is replaced and never doubled
        if (olds.length && !force) { for (var oi = 1; oi < olds.length; oi++) olds[oi].remove(); return; } for (var oj = 0; oj < olds.length; oj++) olds[oj].remove();
        var r = document.createElement('div'); r.className = 'qn-row'; r.innerHTML = chips().map(function (t) { return '<button type="button" class="qn-chip">' + t.replace(/[<>&]/g, '') + '</button>'; }).join('') + '<button type="button" class="qn-chip" data-qnadd="1" title="Add your own quick note">+</button><button type="button" class="qn-chip qn-ed" data-qned="chips" title="Edit or remove quick notes" aria-label="Edit quick notes">\u270E</button>';
        n.insertAdjacentElement('afterend', r);
      });
    } catch (e) {}
    busy = false;
  }
  var T = null; new MutationObserver(function () { clearTimeout(T); T = setTimeout(draw, 250); }).observe(document.body, { childList: true, subtree: true }); setTimeout(draw, 500);
  // time-aware notes -> task
  var DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function when(t) {
    var s = String(t || '').toLowerCase(), d = null, tm = '', m;
    if (!/(call|ring|remind|follow|check|send|visit|meet)/.test(s)) return null;
    if (/\btomorrow\b/.test(s)) { d = new Date(); d.setDate(d.getDate() + 1); }
    else if ((m = /\bin (\d{1,2}) (day|week)s?\b/.exec(s))) { d = new Date(); d.setDate(d.getDate() + (+m[1]) * (m[2] === 'week' ? 7 : 1)); }
    else if ((m = /\bnext (sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/.exec(s))) { d = new Date(); var diff = (DAYS.indexOf(m[1]) - d.getDay() + 7) % 7 || 7; d.setDate(d.getDate() + diff); }
    else if (/\btoday\b/.test(s)) d = new Date();
    if ((m = /\b(?:at |@ ?)?(\d{1,2})(?::(\d{2}))?\s?(am|pm)\b/.exec(s))) { var hh = +m[1] % 12 + (m[3] === 'pm' ? 12 : 0); tm = pad(hh) + ':' + (m[2] || '00'); if (!d) d = new Date(); }
    return d ? { due: ymd(d), time: tm } : null;
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h).toString(36); }
  var D0 = SECTION_DEFS[0], prev = D0.make;
  D0.make = function (v) {
    var e = prev(v);
    try { var w = when(e.notes), P = window.parent; if (w && P && P.hubTasksAdd) { P.hubTasksAdd({ id: 'tp-' + hash(String(e.number || e.deal) + '|' + e.notes), title: 'Follow up — ' + (e.deal || 'note'), notes: String(e.notes).slice(0, 200), due: w.due, time: w.time, remind: null, priority: 'normal', folder: '', created: Date.now(), auto: false, phrase: 'time in note', nums: e.number ? [e.number] : [] }); if (P.hubTasksRefresh) P.hubTasksRefresh(); } } catch (x) {}
    return e;
  };
  var st = document.createElement('style'); st.textContent = '.qn-row{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0 2px}.qn-chip,.dp-use{font:inherit;font-size:.68rem;padding:3px 8px;border-radius:999px;border:1px solid var(--line,#444);background:transparent;color:inherit;cursor:pointer;opacity:.8}.qn-chip:hover,.dp-use:hover{opacity:1;border-color:var(--accent,#e11d2e)}.dp-use{margin-left:6px;color:inherit}'; document.head.appendChild(st);
})();

// ===== Round 34: auto-complete from history, recent contacts strip, one-tap entry templates, promise tracker, time-of-day chip order =====
(function () {
  'use strict';
  if (window.__hubR34f) return; window.__hubR34f = true;
  // Round 154: names / HubSpot links shared by invited accounts (hubPool) are suggested too; they are not deals and are never counted
  function withPool(L) {
    try {
      var P = window.parent.hubPool; if (!P) return L; var E = P.entries(); if (!E.length) return L;
      var nm = {}, ln = {}; L.forEach(function (d) { nm[String(d.name || '').toLowerCase().replace(/[^a-z0-9]/g, '')] = 1; (d.links || []).forEach(function (x) { ln[String(x).toLowerCase()] = 1; }); });
      var es = {}; E.forEach(function (e) { if (e.stage) es[String(e.name).toLowerCase().replace(/[^a-z0-9]/g, '')] = e.stage; }); var pl = {}; E.forEach(function (e) { if ((e.links || []).length) pl[String(e.name).toLowerCase().replace(/[^a-z0-9]/g, '')] = e.links; }); L = L.map(function (d) { var q = String(d.name || '').toLowerCase().replace(/[^a-z0-9]/g, ''), p2 = {}; if (!d.stage && es[q]) p2.stage = es[q]; if (!(d.links || []).length && pl[q]) p2.links = pl[q]; return (p2.stage || p2.links) ? Object.assign({}, d, p2) : d; });   // R188
      return L.concat(E.filter(function (e) { return !nm[String(e.name).toLowerCase().replace(/[^a-z0-9]/g, '')] && !(e.links || []).some(function (x) { return ln[String(x).toLowerCase()]; }); }));
    } catch (e) { return L; }
  }
  function deals() { try { return withPool(window.parent.hubDeals.deals().list || []); } catch (e) { return []; } }
  function formOf(el) { return el.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"]') || el.closest('#qaForm'); }
  function setv(form, f, v) { var x = form.querySelector('[data-f="' + f + '"]'); if (x && v != null && v !== '') { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } }
  function fillFrom(form, d) { if (!d) return; var n = (d.links || [])[0]; if (n) setv(form, 'number', n); setv(form, 'deal', d.name); if (d.stage) { setv(form, 'stage', d.stage); var sx = form.querySelector('[data-f="stage"]'); if (sx && sx.value === d.stage) sx.setAttribute('data-auto', '1'); } if (d.email) { var ei = form.querySelector('[data-f="email"]'); if (!ei) { var eb = form.querySelector('.mail-btn'); if (eb) eb.click(); } setv(form, 'email', d.email); } }
  // ---- auto-complete (datalists) ----
  function lists() {
    var AL = deals().slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }), own = AL.filter(function (d) { return !d.pool; }).slice(0, 1500), shr = AL.filter(function (d) { return d.pool; }).slice(0, 6000), L = own.concat(shr) /* R212: shared names (ts 0) were cut off after 1,500 for a new account */, dn = document.getElementById('dpNames'), dnum = document.getElementById('dpNums');
    if (!dn) { dn = document.createElement('datalist'); dn.id = 'dpNames'; document.body.appendChild(dn); dnum = document.createElement('datalist'); dnum.id = 'dpNums'; document.body.appendChild(dnum); }
    var sig = L.length + ':' + (L[0] && L[0].ts) + ':' + (L.length ? String(L[L.length - 1].name).length + String(L[L.length - 1].name).charAt(0) : ''); if (dn.getAttribute('data-s') === sig) return; dn.setAttribute('data-s', sig);
    dn.innerHTML = L.filter(function (d) { return d.name; }).map(function (d) { return '<option value="' + String(d.name).replace(/"/g, '&quot;') + '"></option>'; }).join('');
    dnum.innerHTML = '';
  }
  document.addEventListener('focusin', function (e) { var el = e.target; if (el && el.matches && el.matches('[data-f="deal"],[data-f="number"]')) { try { lists(); } catch (x) {} try { window.parent.hubPool && window.parent.hubPool.touch(); } catch (x) {} } }, true);   // Round 154: names shared by others show up as soon as the box is used
  document.addEventListener('change', function (e) {
    if (window.__dpFilling) return; var el = e.target; if (!el || !el.matches || !el.matches('[data-f="deal"],[data-f="number"]') || !e.isTrusted && !el.__dpOk) return; var form = formOf(el); if (!form) return;
    var v = String(el.value || '').trim().toLowerCase(), isName = el.matches('[data-f="deal"]'), L = deals(), d = null;
    L.forEach(function (x) { if (d) return; if (isName ? String(x.name || '').trim().toLowerCase() === v : (x.links || []).some(function (n) { return String(n).toLowerCase() === v; })) d = x; });
    if (d) { var other = isName ? 'number' : 'deal', cur = (form.querySelector('[data-f="' + other + '"]') || {}).value; if (!cur) { window.__dpFilling = 1; try { fillFrom(form, d); } finally { window.__dpFilling = 0; } } }
  }, true);
  // ---- recents strip + templates ----
  function recentOn() { try { var r = window.parent.hubQaCfg.get().rows; return !!(r && r.recent); } catch (e) { return true; } }
  function sugMode() { try { return window.parent.hubQaCfg ? window.parent.hubQaCfg.get().sugg : 'chips'; } catch (e) { return 'chips'; } }
  function etpl() { try { var a = JSON.parse(localStorage.getItem('hub_etpl_v1') || 'null'); if (Array.isArray(a)) return a; } catch (e) {} return [{ n: 'Demo booked', notes: 'Demo booked', stage: 'Demo Completed' }, { n: 'Going live', notes: 'Going live – setup in progress', stage: 'Going Live' }, { n: 'Follow up tomorrow', notes: 'Follow up tomorrow' }, { n: 'Paid', notes: 'Paid', stage: 'Closed Won All' }]; }
  var busy = false;
  function draw() {
    if (busy) return; busy = true;
    try {
      lists();
      var lm = sugMode() === 'list' || (sugMode() === 'chips' && !recentOn());   // R219: Compact with the Recent row switched off shows nothing at all (the default of a new account), so the browser list stays attached then
      document.querySelectorAll('[data-section="tasks"] [data-f="deal"], [data-section="calls"] [data-f="deal"], [data-section="whatsapp"] [data-f="deal"], [data-section="tickets"] [data-f="deal"], #qaForm [data-f="deal"]').forEach(function (d) { if (lm) { if (window.matchMedia && matchMedia('(max-width:820px)').matches) { if (d.hasAttribute('list')) d.removeAttribute('list'); if (d.getAttribute('data-dl') !== 'dpNames') d.setAttribute('data-dl', 'dpNames'); } else if (d.getAttribute('list') !== 'dpNames') d.setAttribute('list', 'dpNames'); } else if (d.hasAttribute('list')) d.removeAttribute('list'); });
      document.querySelectorAll('[data-section="tasks"] [data-f="number"], [data-section="calls"] [data-f="number"], [data-section="whatsapp"] [data-f="number"], [data-section="tickets"] [data-f="number"], #qaForm [data-f="number"]').forEach(function (d) { if (d.hasAttribute('list')) d.removeAttribute('list'); });
      document.querySelectorAll('[data-section="tasks"] .qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc), #qaForm .qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc)').forEach(function (row) {
        if (row.getAttribute('data-r34')) return; row.setAttribute('data-r34', '1');
        { var f0 = formOf(row); if (f0 && f0.querySelector('.qn-tpl')) return; }   // Round 37: one Templates row per form (it used to add a new one after every redraw, forever)
        var h = new Date().getHours(); if (h >= 16) { var late = ['Call back later', 'Sent details']; late.forEach(function (t) { var b = Array.prototype.filter.call(row.querySelectorAll('.qn-chip'), function (x) { return x.textContent === t; })[0]; if (b) row.insertBefore(b, row.firstChild); }); }
        var T = document.createElement('div'); T.className = 'qn-row qn-tpl'; T.innerHTML = '<span class="qn-lb">Templates</span>' + etpl().map(function (t, i) { return '<button type="button" class="qn-chip qn-t" data-ti="' + i + '">' + String(t.n).replace(/[<>&]/g, '') + '</button>'; }).join('') + '<button type="button" class="qn-chip qn-t" data-tadd="1" title="Save the current notes and stage as a template">+</button><button type="button" class="qn-chip qn-ed" data-qned="tpl" title="Edit or remove templates" aria-label="Edit templates">\u270E</button>';
        row.insertAdjacentElement('afterend', T);
        var form = formOf(row); if (form && !form.querySelector('.rc-row')) { var R = document.createElement('div'); R.className = 'qn-row rc-row'; var L = deals().filter(function (x) { return x.name || (x.numbers || [])[0]; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 5); if (L.length) { R.innerHTML = '<span class="qn-lb">Recent</span>' + L.map(function (x) { return '<button type="button" class="qn-chip rc-c" data-rk="' + String(x.key).replace(/"/g, '&quot;') + '">' + String(x.name || x.numbers[0]).replace(/[<>&]/g, '').slice(0, 22) + '</button>'; }).join(''); var first = form.querySelector('[data-f="number"]'); (first.closest('.row,.field,div') || first).insertAdjacentElement('beforebegin', R); } }
      });
    } catch (e) {}
    busy = false;
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.rc-c,.qn-t'); if (!c) return; var form = formOf(c); if (!form) return;
    if (c.classList.contains('rc-c')) { var k = c.getAttribute('data-rk'); fillFrom(form, deals().filter(function (x) { return x.key === k; })[0]); return; }
    if (c.getAttribute('data-tadd')) { var nm = prompt('Template name'); if (!nm || !nm.trim()) return; var no = (form.querySelector('[data-f="notes"]') || {}).value || '', sg = (form.querySelector('[data-f="stage"]') || {}).value || ''; var A = etpl(); A.push({ n: nm.trim().slice(0, 24), notes: no, stage: sg }); try { localStorage.setItem('hub_etpl_v1', JSON.stringify(A)); } catch (x) {} document.querySelectorAll('.qn-tpl').forEach(function (r) { r.remove(); }); document.querySelectorAll('.qn-row[data-r34]').forEach(function (r) { r.removeAttribute('data-r34'); }); draw(); return; }
    var t = etpl()[+c.getAttribute('data-ti')]; if (!t) return; var nt = form.querySelector('[data-f="notes"]'); if (nt && t.notes) { nt.value = nt.value ? nt.value.replace(/\s+$/, '') + '. ' + t.notes : t.notes; nt.dispatchEvent(new Event('input', { bubbles: true })); } if (t.stage) setv(form, 'stage', t.stage); if (nt) { nt.focus(); try { if (document.__stActivate) document.__stActivate(nt); } catch (x) {} }
  }, true);
  var T0 = null; new MutationObserver(function () { clearTimeout(T0); T0 = setTimeout(draw, 350); }).observe(document.body, { childList: true, subtree: true }); setTimeout(draw, 900);
  // ---- promise tracker: "will send price list" in a note becomes a task due today (when the note has no date of its own) ----
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h).toString(36); }
  var D0 = SECTION_DEFS[0], prev = D0.make;
  D0.make = function (v) {
    var e = prev(v);
    try {
      var tx = String(e.notes || ''), m = /\b(send|share|email|forward|whatsapp)\b[^.]{0,40}\b(price|prices|pricing|quote|quotation|details|invoice|proposal|brochure|link|info|information|list|offer|contract)\b/i.exec(tx), P = window.parent;
      if (m && P && P.hubTasksAdd && (!P.hubFeat || P.hubFeat.on('promise')) && !/\b(sent|shared|emailed|forwarded)\b/i.test(tx.slice(0, m.index + 12))) { var d = new Date(), k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); P.hubTasksAdd({ id: 'pr-' + hash(String(e.number || e.deal) + '|' + tx), title: 'Promised: ' + m[0].slice(0, 50) + ' — ' + (e.deal || e.number || ''), notes: tx.slice(0, 200), due: k, time: '', remind: null, priority: 'high', folder: '', created: Date.now(), auto: false, phrase: 'promise in note', nums: e.number ? [e.number] : [] }); if (P.hubTasksRefresh) P.hubTasksRefresh(); }
    } catch (x) {}
    return e;
  };
  var st = document.createElement('style'); st.textContent = '.qn-lb{font-size:.62rem;opacity:.55;align-self:center;text-transform:uppercase;letter-spacing:.06em;margin-right:2px}.qn-tpl .qn-chip{border-style:dashed}.rc-row .qn-chip{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'; document.head.appendChild(st);
})();

// ===== Round 35: call outcome row + best-time hint in every entry form (Day End and Quick Add) =====
(function () {
  'use strict';
  if (window.__hcR35) return; window.__hcR35 = true;
  var OUTS = ['Answered', 'No answer', 'Busy', 'Voicemail', 'Call back', 'Wrong number'];
  function outList() { try { var q = window.parent.hubQaCfg; if (q) return q.outcomes(); } catch (e) {} return OUTS.map(function (o) { return { v: o, l: o }; }); }
  function P() { try { return window.parent && window.parent !== window ? window.parent.hubCalls : null; } catch (e) { return null; } }
  function formOf(el) { return el.closest('[data-section="tasks"]') || el.closest('#qaForm'); }
  function esc(s) { return String(s).replace(/[<>&"]/g, ''); }
  function inject() {
    document.querySelectorAll('[data-section="tasks"] .qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc), #qaForm .qn-row:not(.qn-tpl):not(.rc-row):not(.hc-oc)').forEach(function (row) {
      var form = formOf(row); if (!form || form.querySelector('.hc-oc')) return;
      var d = document.createElement('div'); d.className = 'qn-row hc-oc'; d.innerHTML = '<span class="qn-lb">Call outcome</span>' + outList().map(function (o) { return '<button type="button" class="qn-chip hc-o" data-hco="' + esc(o.v) + '">' + esc(o.l) + '</button>'; }).join('') + '<button type="button" class="qn-chip qn-ed2" data-qed="outcome" title="Edit or remove call outcomes" aria-label="Edit call outcomes">\u270E</button><div class="hc-hint" aria-live="polite"></div>';
      var anchor = form.querySelector('.rc-row') || row; anchor.insertAdjacentElement('afterend', d);
    });
  }
  var hintT = 0;
  function hint(form) {
    clearTimeout(hintT); hintT = setTimeout(function () {
      var h = form.querySelector('.hc-hint'), c = P(); if (!h || !c) return; var n = (form.querySelector('[data-f="number"]') || {}).value || '', nm = (form.querySelector('[data-f="deal"]') || {}).value || '';
      var pf = c.profileFor({ number: n, name: nm }); if (!pf.key || !pf.p) { h.textContent = ''; return; }
      var b = c.best(pf.p), dd = c.dead(pf.p);
      h.textContent = dd === 'wrong' ? 'Marked as a wrong number before' : dd ? pf.p.run + ' calls in a row not answered – try WhatsApp' : b ? 'Best time to call: ' + c.slotLabel(b.h) + ' · answered ' + b.a + ' of ' + b.n + ' at that hour' + (b.conf === 'low' ? ' (early guess)' : '') : pf.p.n + ' call' + (pf.p.n === 1 ? '' : 's') + ' so far, none answered yet';
    }, 250);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.hc-o'); if (b) { var form = formOf(b); if (!form) return; var o = b.getAttribute('data-hco'), on = b.classList.contains('on'); form.querySelectorAll('.hc-o').forEach(function (x) { x.classList.remove('on'); }); if (!on) { b.classList.add('on'); form.setAttribute('data-hco-pick', o); } else form.removeAttribute('data-hco-pick'); return; }
    var add = e.target.closest && e.target.closest('[data-add]'); if (!add) return; var f = formOf(add); if (!f) return; var pick = f.getAttribute('data-hco-pick'); if (!pick) return;
    var n = (f.querySelector('[data-f="number"]') || {}).value || '', nm = (f.querySelector('[data-f="deal"]') || {}).value || ''; if (!n.trim() && !nm.trim()) return;
    setTimeout(function () { var c = P(); if (c && window.parent.hubCallsFromFrame) { try { c.bust(); } catch (x) {} window.parent.hubCallsFromFrame(n, nm, pick); } f.removeAttribute('data-hco-pick'); f.querySelectorAll('.hc-o.on').forEach(function (x) { x.classList.remove('on'); }); }, 120);
  }, true);
  document.addEventListener('input', function (e) { var f = e.target.closest && formOf(e.target); if (f && e.target.matches('[data-f="number"],[data-f="deal"]')) hint(f); });
  var T = 0; new MutationObserver(function () { clearTimeout(T); T = setTimeout(inject, 120); }).observe(document.body, { childList: true, subtree: true }); inject();
  var st = document.createElement('style'); st.textContent = '.hc-oc .hc-o.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.2);color:inherit}.hc-hint{flex:1 0 100%;font-size:.7rem;opacity:.75;min-height:0}.hc-hint:empty{display:none}';
  document.head.appendChild(st);
})();

// ===== Round 36: Day End draft – the hub can add lines (from today's call outcomes, deals moved, tasks done) to "Other Items" of the current hour =====
(function () {
  'use strict';
  window.__r36AddOther = function (lines) {
    try {
      lines = (lines || []).map(function (x) { return String(x || '').trim(); }).filter(Boolean); if (!lines.length) return 0;
      var b = document.querySelector('.hour-block.is-now') || document.querySelector('.hour-block'), hk = b && b.getAttribute('data-hk'); if (!hk) { var h = new Date().getHours(); hk = (h < 10 ? '0' : '') + h + ':00'; }
      var slot = ensureHourSlot(hk); slot.other = slot.other || []; var n = 0; lines.forEach(function (l) { if (slot.other.indexOf(l) < 0) { slot.other.push(l); n++; } });
      saveState(); renderBlocks(); renderReport(); return n;
    } catch (e) { return -1; }
  };
})();


// ===== Round 37: edit / remove the quick notes and templates that come by default =====
(function () {
  'use strict';
  if (window.__hubQnEdit) return; window.__hubQnEdit = true;
  var DEF_CHIPS = ['No answer', 'Left message', 'Call back later', 'Interested', 'Not interested', 'Sent details'];
  var DEF_TPL = [{ n: 'Demo booked', notes: 'Demo booked', stage: 'Demo Completed' }, { n: 'Going live', notes: 'Going live \u2013 setup in progress', stage: 'Going Live' }, { n: 'Follow up tomorrow', notes: 'Follow up tomorrow' }, { n: 'Paid', notes: 'Paid', stage: 'Closed Won All' }];
  function get(k, def) { try { var a = JSON.parse(localStorage.getItem(k) || 'null'); if (Array.isArray(a)) return a; } catch (e) {} return JSON.parse(JSON.stringify(def)); }
  function put(k, a) { try { localStorage.setItem(k, JSON.stringify(a)); } catch (e) {} }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  var st = document.createElement('style');
  st.textContent = '.qn-ed{padding:3px 7px!important}.qe-ov{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}' +
    '.qe-box{box-sizing:border-box;width:min(100%,380px);max-height:min(78vh,560px);display:flex;flex-direction:column;border-radius:14px;border:1px solid var(--accent,#e11d2e);background:var(--card-solid,#1b1b1f);color:var(--text,#f2f2f2);padding:12px;overflow:hidden}' +
    '.qe-box h4{margin:0 0 4px;font-size:.9rem}.qe-box p{margin:0 0 8px;font-size:.7rem;opacity:.65}.qe-list{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:6px;padding-right:2px}' +
    '.qe-r{display:flex;gap:5px;align-items:center;min-width:0}.qe-r input{flex:1 1 0;min-width:0;box-sizing:border-box;font:inherit;font-size:.8rem;padding:5px 8px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.5));background:transparent;color:inherit}' +
    '.qe-r .qe-n{flex:0 1 38%}.qe-box button{font:inherit;font-weight:600;font-size:.72rem;padding:4px 10px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.5));background:transparent;color:var(--accent,#e11d2e);cursor:pointer;flex:0 0 auto}' +
    '.qe-r button{padding:3px 8px}.qe-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center}.qe-act .qe-done{margin-left:auto;background:var(--accent,#e11d2e);color:#fff;border-color:transparent}';
  document.head.appendChild(st);
  function open(kind) {
    var isT = kind === 'tpl', key = isT ? 'hub_etpl_v1' : 'hub_chips_v1', cur = get(key, isT ? DEF_TPL : DEF_CHIPS);
    var ov = document.createElement('div'); ov.className = 'qe-ov'; var box = document.createElement('div'); box.className = 'qe-box'; ov.appendChild(box);
    box.innerHTML = '<h4>' + (isT ? 'Edit templates' : 'Edit quick notes') + '</h4><p>' + (isT ? 'Change the name or the note text, or remove what you do not use.' : 'Change the wording or remove notes you do not use.') + '</p><div class="qe-list"></div><div class="qe-act"><button type="button" data-a="add">+ Add</button><button type="button" data-a="reset">Reset</button><button type="button" data-a="cancel">Cancel</button><button type="button" class="qe-done" data-a="done">Save</button></div>';
    var list = box.querySelector('.qe-list');
    function row(v) {
      var r = document.createElement('div'); r.className = 'qe-r';
      if (isT) { r._stage = v.stage || ''; r.innerHTML = '<input class="qe-n" maxlength="24" placeholder="Name" value="' + esc(v.n) + '"><input class="qe-v" placeholder="Note text" value="' + esc(v.notes) + '"><button type="button" data-a="del" aria-label="Remove">\u2715</button>'; }
      else r.innerHTML = '<input class="qe-v" maxlength="40" placeholder="Quick note" value="' + esc(v) + '"><button type="button" data-a="del" aria-label="Remove">\u2715</button>';
      list.appendChild(r); return r;
    }
    function fill(a) { list.innerHTML = ''; a.forEach(function (v) { row(v); }); }
    fill(cur);
    function close() { ov.remove(); }
    function refresh() {
      document.querySelectorAll('[data-section="tasks"] .qn-row, #qaForm .qn-row').forEach(function (r) { r.remove(); });   // the add-ons redraw every row from the saved lists
    }
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { close(); return; }
      var b = e.target.closest && e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'del') b.parentNode.remove();
      else if (a === 'add') { var r = row(isT ? { n: '', notes: '' } : ''); var f = r.querySelector('input'); if (f) f.focus(); list.scrollTop = list.scrollHeight; }
      else if (a === 'reset') fill(isT ? DEF_TPL : DEF_CHIPS);
      else if (a === 'cancel') close();
      else if (a === 'done') {
        var out = [];
        list.querySelectorAll('.qe-r').forEach(function (r) {
          var v = (r.querySelector('.qe-v').value || '').trim();
          if (isT) { var n = (r.querySelector('.qe-n').value || '').trim() || v.slice(0, 24); if (!n && !v) return; var o = { n: n.slice(0, 24), notes: v }; if (r._stage) o.stage = r._stage; out.push(o); }
          else if (v) out.push(v.slice(0, 40));
        });
        put(key, out); close(); refresh();
      }
    });
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.body.appendChild(ov);
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.qn-ed'); if (!b) return; e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-qned')); }, true);
  window.hubQnEdit = { open: open };
})();
