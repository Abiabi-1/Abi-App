// ===== Round 30: text expander (type a shortcut like .np and it becomes the full text) — same engine in the hub and both frames =====
(function () {
  'use strict';
  if (window.__hubSnip) return; window.__hubSnip = true;
  var KEY = 'hub_snippets_v1', DELIM = /[\s.,;:!?)\]]/;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function fmt(d, f) {
    return String(f || 'DD/MM/YYYY').replace(/YYYY|YY|MMMM|MMM|MM|DDDD|DDD|DD|HH|hh|mm|ss|A|a/g, function (t) {
      switch (t) { case 'YYYY': return d.getFullYear(); case 'YY': return String(d.getFullYear()).slice(2); case 'MMMM': return MON[d.getMonth()]; case 'MMM': return MON[d.getMonth()].slice(0, 3); case 'MM': return pad(d.getMonth() + 1);
        case 'DDDD': return DAY[d.getDay()]; case 'DDD': return DAY[d.getDay()].slice(0, 3); case 'DD': return pad(d.getDate()); case 'HH': return pad(d.getHours()); case 'hh': return pad(d.getHours() % 12 || 12); case 'mm': return pad(d.getMinutes()); case 'ss': return pad(d.getSeconds()); case 'A': return d.getHours() < 12 ? 'AM' : 'PM'; case 'a': return d.getHours() < 12 ? 'am' : 'pm'; }
    });
  }
  // ---------- starter pack (all editable / deletable; "Restore starter pack" brings missing ones back) ----------
  var P = [
    ['Dates & time', [['d', '{date:DD/MM/YYYY}'], ['dl', '{date:DD MMMM YYYY}'], ['t', '{time:hh:mm A}'], ['t24', '{time:HH:mm}'], ['dt', '{date:DD/MM/YYYY} {time:hh:mm A}'], ['td', '{date+1:DD/MM/YYYY}'], ['yd', '{date-1:DD/MM/YYYY}'], ['nw', '{date+7:DD/MM/YYYY}'], ['2d', '{date+2:DD/MM/YYYY}'], ['3d', '{date+3:DD/MM/YYYY}'], ['wd', '{date:DDDD}'], ['mo', '{date:MMMM YYYY}'], ['tom', 'tomorrow ({date+1:DDDD})']]],
    ['Call outcomes', [['np', 'Did not pick up. Will try again later.'], ['na', 'No answer.'], ['so', 'Phone switched off.'], ['vm', 'Left a voicemail.'], ['busy', 'Customer busy — asked to call back later.'], ['cb', 'Asked to call back on {ask:When=tomorrow}.'], ['wn', 'Wrong number.'], ['ni', 'Not interested.'], ['int', 'Interested — wants a demo.'], ['spk', 'Spoke to {ask:Name}. {cursor}'], ['rch', 'Reached {ask:Name} — {cursor}']]],
    ['Deal progress', [['dem', 'Demo scheduled for {ask:Date and time}.'], ['dd', 'Demo done. {cursor}'], ['pay', 'Payment received.'], ['pp', 'Payment pending.'], ['inv', 'Invoice sent.'], ['qt', 'Quotation sent. Waiting for their reply.'], ['live', 'Going live on {ask:Date}.'], ['set', 'Setup in progress.'], ['trn', 'Staff training completed.'], ['reg', 'Added {ask:How many} extra register(s).'], ['won', 'Subscribed and paid — closed won.'], ['lost', 'Closed lost: {ask:Reason}.'], ['ch', 'Cancelled / churned: {ask:Reason}.'], ['ren', 'Renewal due {ask:Date}. {cursor}'], ['fu', 'Follow up on {date+7:DD/MM/YYYY}.'], ['fu3', 'Follow up on {date+3:DD/MM/YYYY}.']]],
    ['Reach & channels', [['wa', 'Sent details on WhatsApp.'], ['em', 'Sent details by email.'], ['nowa', 'Unable to send a WhatsApp message — not on WhatsApp.'], ['noem', 'Unable to email — address bounced / invalid.'], ['tl', 'Spoke on the phone, then sent a summary on WhatsApp.']]],
    ['Replies & sign-offs', [['hi', 'Hello {ask:Name},'], ['gm', 'Good morning,'], ['ga', 'Good afternoon,'], ['ge', 'Good evening,'], ['thx', 'Thank you for contacting us.'], ['thx2', 'Thank you for your patience.'], ['sry', 'Sorry for the inconvenience caused.'], ['wt', 'Please give us a moment while we check this for you.'], ['ok', 'Sure, noted.'], ['fb', 'Thank you for your feedback.'], ['res', 'This has been resolved. Please let us know if you need anything else.'], ['esc', 'I have escalated this to our technical team and will update you shortly.'], ['kr', 'Kind regards,\n{ask:Your name}'], ['br', 'Best regards,\n{ask:Your name}'], ['tkt', 'Ticket raised: {ask:Issue}. {cursor}']]],
    ['Symbols & misc', [['mvr', 'MVR {cursor}'], ['usd', 'USD {cursor}'], ['ck', '✓'], ['x', '✗'], ['ar', '→'], ['dsh', '—'], ['bl', '• '], ['num', '{number}'], ['dn', '{deal}'], ['cp', '{clipboard}']]],
    ['My shortcuts', [['1', 'Did not pick up'], ['2', 'Call back later'], ['3', 'Demo done'], ['4', 'Interested'], ['5', 'Payment received']]]
  ];
  function starter() { var o = [], id = 0; P.forEach(function (g) { g[1].forEach(function (x) { o.push({ id: 's' + (++id), trigger: '.' + x[0], text: x[1], folder: g[0], on: true, imm: false, std: 1 }); }); }); return o; }
  var state = null;
  function load() {
    var raw = ls(KEY), o = null; try { o = JSON.parse(raw); } catch (e) {}
    if (!o || !Array.isArray(o.items)) { o = { v: 1, on: true, items: starter() }; if (raw == null) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} } }
    state = o; build(); return o;
  }
  var map = {}, lmap = {}, maxLen = 0;
  function build() { map = {}; lmap = {}; maxLen = 0; (state.items || []).forEach(function (s) { if (!s || s.on === false || !s.trigger) return; map[s.trigger] = s; var l = s.trigger.toLowerCase(); if (!lmap[l]) lmap[l] = s; if (s.trigger.length > maxLen) maxLen = s.trigger.length; }); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} build(); try { window.dispatchEvent(new Event('hubsnippets')); } catch (e) {} }
  window.addEventListener('storage', function (e) { if (e.key === KEY) load(); });
  load();
  // ---------- dynamic commands ----------
  function ctxOf(el) {
    var box = el.closest ? (el.closest('.section, form, .entry, .tc-modal, .kt-pop, .hr-fm, [data-section], .dl-rec, .rc-wrap, body') || document) : document;
    function v(sel) { var n = box.querySelector(sel); return n ? String(n.value || '').trim() : ''; }
    return { number: v('[data-f="number"]') || v('[name="number"]'), deal: v('[data-f="deal"]') || v('[name="deal"]') || v('#dealName'), email: v('[data-f="email"]') || v('[name="email"]'), name: v('[name="name"]') || v('[data-f="deal"]') };
  }
  function parse(text, el) {
    var asks = [], now = new Date(), C = ctxOf(el || document.body);
    var out = String(text).replace(/\{(date|time|datetime)([+-]\d+)?(?::([^}]*))?\}/gi, function (m, k, off, f) {
      var d = new Date(now); if (off) d.setDate(d.getDate() + parseInt(off, 10));
      k = k.toLowerCase(); return fmt(d, f || (k === 'date' ? 'DD/MM/YYYY' : k === 'time' ? 'hh:mm A' : 'DD/MM/YYYY hh:mm A'));
    }).replace(/\{(weekday|day|month|year|tomorrow|yesterday|nextweek|number|deal|email|name)\}/gi, function (m, k) {
      k = k.toLowerCase(); var d = new Date(now);
      if (k === 'weekday' || k === 'day') return DAY[d.getDay()]; if (k === 'month') return MON[d.getMonth()]; if (k === 'year') return String(d.getFullYear());
      if (k === 'tomorrow') { d.setDate(d.getDate() + 1); return fmt(d, 'DD/MM/YYYY'); } if (k === 'yesterday') { d.setDate(d.getDate() - 1); return fmt(d, 'DD/MM/YYYY'); } if (k === 'nextweek') { d.setDate(d.getDate() + 7); return fmt(d, 'DD/MM/YYYY'); }
      return C[k] || '';
    }).replace(/\{(upper|lower|cap):([^}]*)\}/gi, function (m, k, t) { k = k.toLowerCase(); return k === 'upper' ? t.toUpperCase() : k === 'lower' ? t.toLowerCase() : t.replace(/\b\w/g, function (c) { return c.toUpperCase(); }); })
    .replace(/\{ask:([^}=]*)(?:=([^}]*))?\}/gi, function (m, l, d) { asks.push({ t: 'ask', label: l.trim() || 'Value', def: d || '' }); return '\u0001' + (asks.length - 1) + '\u0002'; })
    .replace(/\{choose:([^}]*)\}/gi, function (m, o) { asks.push({ t: 'choose', label: 'Choose', opts: o.split('|').map(function (x) { return x.trim(); }) }); return '\u0001' + (asks.length - 1) + '\u0002'; });
    return { text: out, asks: asks, clip: /\{clipboard\}/i.test(out) };
  }
  function finish(pr, answers, clip) {
    var t = pr.text.replace(/\u0001(\d+)\u0002/g, function (m, i) { return answers[+i] == null ? '' : answers[+i]; }).replace(/\{clipboard\}/gi, clip || '');
    var ci = t.indexOf('{cursor}'); t = t.replace(/\{cursor\}/g, function (m, off) { return ''; });
    return { text: t, cur: ci < 0 ? t.length : ci };
  }
  function ask(asks, cb) {
    var o = document.createElement('div'); o.className = 'sn-ov'; var h = '<div class="sn-dl" role="dialog" aria-label="Fill in the snippet"><b>Fill in</b><form>';
    asks.forEach(function (a, i) { h += '<label>' + String(a.label).replace(/[&<>"]/g, '') + (a.t === 'choose' ? '<select data-i="' + i + '">' + a.opts.map(function (x) { return '<option>' + String(x).replace(/[&<>"]/g, '') + '</option>'; }).join('') + '</select>' : '<input data-i="' + i + '" value="' + String(a.def || '').replace(/"/g, '&quot;') + '" autocomplete="off">') + '</label>'; });
    o.innerHTML = h + '<div class="sn-ft"><button type="button" data-x>Cancel</button><button type="submit" class="p">Insert</button></div></form></div>'; document.body.appendChild(o);
    var first = o.querySelector('input,select'); setTimeout(function () { try { first.focus(); first.select && first.select(); } catch (e) {} }, 20);
    function done(v) { o.remove(); cb(v); }
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) done(null); });
    o.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); done(null); } });
    o.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var v = []; o.querySelectorAll('[data-i]').forEach(function (n) { v[+n.getAttribute('data-i')] = n.value; }); done(v); });
  }
  // ---------- field detection ----------
  var NO = /passw|otp|verification|card|iban|e-?mail|phone|^tel$|number|sender|search|date|time|price|amount|mvr|usd|qty|count|regs|renew/i;
  function target(el) {
    if (!el || !el.tagName) return null;
    if (el.isContentEditable && !el.closest('[contenteditable=false]')) return el;
    if (el.tagName === 'TEXTAREA') return el.dataset.snOff ? null : el;
    if (el.tagName !== 'INPUT') return null;
    var t = (el.getAttribute('type') || 'text').toLowerCase(); if (t !== 'text' && t !== 'search') return null; if (el.dataset.snOff && !/note|reason|desc/i.test(el.dataset.f || '')) { return null; }
    var id = [el.dataset.f || '', el.name || '', el.id || '', el.getAttribute('autocomplete') || ''].join(' ');
    if (/(^|\s)(number|fNumber|qNumber)(\s|$)/.test(id) || /link/i.test(el.placeholder || '')) return null;   // Round 47: the HubSpot link box never expands text shortcuts
    if (/(note|comment|reason|desc|message|inquiry|detail|subject|title|text|body|deal)/i.test(id + ' ' + (el.placeholder || '')) && !/passw|otp|card|iban/i.test(id)) return el;
    return NO.test(id + ' ' + (el.placeholder || '')) ? null : el;
  }
  // ---------- expansion ----------
  var last = null, busy = false, skipOnce = null;
  function readCaret(el) { if (el.isContentEditable) { var s = window.getSelection(); if (!s.rangeCount) return null; var r = s.getRangeAt(0); if (!r.collapsed || r.startContainer.nodeType !== 3) return null; return { node: r.startContainer, pos: r.startOffset, text: r.startContainer.nodeValue }; } return { pos: el.selectionStart, end: el.selectionEnd, text: el.value }; }
  function replaceRange(el, from, to, text, caretOff, nodeInfo) {
    busy = true;
    try {
      if (el.isContentEditable) { var s = window.getSelection(), r = document.createRange(); r.setStart(nodeInfo.node, from); r.setEnd(nodeInfo.node, to); s.removeAllRanges(); s.addRange(r); document.execCommand('insertText', false, text); }
      else { el.focus(); el.setSelectionRange(from, to); var ok = false; try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; } if (!ok || el.value.slice(from, from + text.length) !== text) { el.value = el.value.slice(0, from) + text + el.value.slice(to); el.dispatchEvent(new Event('input', { bubbles: true })); } if (caretOff != null) el.setSelectionRange(from + caretOff, from + caretOff); }
    } catch (e) {}
    busy = false;
  }
  function insertSnippet(el, sn, from, to, delim, nodeInfo) {
    var pr = parse(sn.text, el), after = function (answers, clip) {
      var r = finish(pr, answers, clip), trail = delim && !/\n$/.test(r.text) && r.cur === r.text.length ? delim : '';
      var full = r.text + trail; replaceRange(el, from, to, full, trail ? full.length : r.cur, nodeInfo);
      last = { el: el, start: from, len: full.length, trig: sn.trigger + (delim || ''), at: Date.now(), cur: trail ? full.length : r.cur }; el.dispatchEvent(new CustomEvent('hubsnippet', { bubbles: true, detail: { trigger: sn.trigger } }));
    };
    function go() {
      if (pr.asks.length) ask(pr.asks, function (a) { if (a == null) return; el.focus && el.focus(); getClip(function (c) { after(a, c); }); });
      else getClip(function (c) { after([], c); });
    }
    function getClip(cb) { if (!pr.clip) return cb(''); try { navigator.clipboard.readText().then(function (t) { cb(t || ''); }, function () { cb(''); }); } catch (e) { cb(''); } }
    go();
  }
  document.addEventListener('input', function (e) {
    if (busy || !state || state.on === false) return; var el = target(e.target); if (!el) return;
    if (e.inputType && /^delete/.test(e.inputType)) return;
    var c = readCaret(el); if (!c || c.pos == null) return; var txt = c.text, pos = c.pos; if (c.end != null && c.end !== pos) return;
    var ch = txt.charAt(pos - 1), delim = '', end = pos, tokenEnd;
    if (ch && DELIM.test(ch)) { delim = ch; tokenEnd = pos - 1; } else tokenEnd = pos;
    var s = tokenEnd; while (s > 0 && !/\s/.test(txt.charAt(s - 1))) s--; var token = txt.slice(s, tokenEnd);
    if (!token || token.length > maxLen + 1) return;
    var sn = map[token] || (state.ci !== false ? lmap[token.toLowerCase()] : null); if (!sn) return;
    if (skipOnce && skipOnce === el.id + '|' + token) { skipOnce = null; return; }
    if (delim) { if (delim === '.' && token.charAt(0) !== '.' && false) return; insertSnippet(el, sn, s, pos, delim, c); return; }
    // instant mode: exact trigger and no longer trigger starts with it
    if (sn.imm) { var longer = Object.keys(map).some(function (k) { return k !== token && k.indexOf(token) === 0; }); if (!longer) insertSnippet(el, sn, s, pos, '', c); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Backspace' && last && last.el === document.activeElement && Date.now() - last.at < 10000) {
      var el = last.el, c = readCaret(el); if (c && c.pos === last.start + last.len && c.end === c.pos && !el.isContentEditable) { e.preventDefault(); skipOnce = (el.id || '') + '|' + last.trig.replace(/[\s.,;:!?)\]]$/, ''); replaceRange(el, last.start, last.start + last.len, last.trig.replace(/[\s.,;:!?)\]]$/, '') , null); last = null; }
    }
  }, true);
  var st = document.createElement('style'); st.id = 'snStyle';
  st.textContent = '.sn-ov{position:fixed;inset:0;z-index:2147483200;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}.sn-dl{background:#000;color:#eee;border:1px solid rgba(var(--accent-rgb,225,42,57),.5);border-radius:14px;padding:16px;width:min(420px,100%);box-shadow:0 18px 50px rgba(0,0,0,.7)}.sn-dl b{display:block;margin-bottom:10px;color:var(--accent2,#fe5968)}' +
    '.sn-dl label{display:block;font-size:.78rem;margin-bottom:10px;color:#bbb}.sn-dl input,.sn-dl select{display:block;width:100%;margin-top:4px;background:#0a0a0a;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:8px 10px;font:inherit}.sn-ft{display:flex;gap:8px;justify-content:flex-end}.sn-ft button{background:transparent;color:inherit;border:1px solid rgba(var(--accent-rgb,225,42,57),.5);border-radius:9px;padding:7px 14px;cursor:pointer;font:600 .8rem inherit}.sn-ft .p{background:linear-gradient(135deg,var(--btn1,#e12a39),var(--btn2,#8a1520));color:var(--on-t,#fff);border-color:transparent}' +
    'html[data-theme=light] .sn-dl{background:#fff;color:#222}html[data-theme=light] .sn-dl input,html[data-theme=light] .sn-dl select{background:#fff;color:#222}';
  (document.head || document.documentElement).appendChild(st);
  window.hubSnippets = { get: function () { return state; }, save: save, reload: load, starter: starter, parse: parse, finish: finish, fmt: fmt, preview: function (t) { var p = parse(t, document.body); return finish(p, p.asks.map(function (a) { return a.t === 'choose' ? a.opts[0] : (a.def || '‹' + a.label + '›'); }), '‹clipboard›').text; }, expand: function (trig, el) { var sn = map[trig]; return sn ? sn.text : ''; } };
})();
