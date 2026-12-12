// ===== Round 86: cleaner Tasks and Deals, one card design (⋯ menu + side panel), long-press drag, recent items, offline dot, bigger text =====
// See FEATURES_V86_CLEAN_TASKS_DEALS.md. Rearranges the existing screens (controls are MOVED, never copied, so every old handler still works).
// Writes only its own keys: hub_r86_recent, hub_r86_text. The Undo bar comes from script-75 (window.hubUndo).
(function () {
  'use strict';
  if (window.__r86) return; window.__r86 = true;
  var D = document, root = D.documentElement;
  function $(i) { return D.getElementById(i); }
  function qa(r, s) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jg(k, d) { try { var v = JSON.parse(lg(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDays(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function buzz(ms) { try { if (window.hubExtras) window.hubExtras.buzz(ms); } catch (e) {} }
  function txt(c, s) { var e = c.querySelector(s); return e ? e.textContent.trim() : ''; }
  function aq(v) { return String(v).replace(/["\\]/g, '\\$&'); }
  var REDUCED = false; try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var COARSE = false; try { COARSE = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  var ICO = {
    gear: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    cal: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    ret: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6v6a3 3 0 0 1-3 3H5m0 0l4-4m-4 4l4 4"/></svg>'
  };

  // =============================================================== TASKS – toolbar, quick add (1, 4, 6)
  function arrangeTasks() {
    var v = $('tasksView'); if (!v) return; var wrap = v.querySelector('.tk-wrap'); if (!wrap) return;
    var bar = wrap.querySelector('.tk-bar'), fo = $('tkFolders'), list = $('tkList'); if (!bar || !fo || !list) return;
    var pop = $('r86More');
    if (!pop) {
      pop = D.createElement('div'); pop.id = 'r86More'; pop.className = 'r86-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'More task options');
      pop.innerHTML = '<div class="r86-sec" data-s="f"><h4>Folders and filters</h4></div><div class="r86-sec" data-s="m"><h4>Messages by day</h4></div><div class="r86-sec" data-s="o"><h4>Order</h4></div>';
      bar.insertAdjacentElement('afterend', pop);
    }
    var sf = pop.querySelector('[data-s=f]'), sm = pop.querySelector('[data-s=m]'), so = pop.querySelector('[data-s=o]');
    if (fo.parentNode !== sf) sf.appendChild(fo);
    var ma = $('maBar'); if (ma && ma.parentNode !== sm) sm.appendChild(ma); sm.style.display = ma ? '' : 'none';
    var od = $('tkOrd'); if (od && od.parentNode !== so) so.appendChild(od); so.style.display = od ? '' : 'none';
    var mb = bar.querySelector('.r86-morebtn');
    if (!mb) { mb = D.createElement('button'); mb.type = 'button'; mb.className = 'r86-morebtn'; mb.setAttribute('data-r86', 'more'); mb.setAttribute('aria-label', 'More options'); mb.setAttribute('aria-haspopup', 'dialog'); mb.setAttribute('aria-expanded', 'false'); mb.innerHTML = ICO.gear + '<span>More</span><i class="r86-dot" aria-hidden="true"></i>'; bar.appendChild(mb); }
    var act = qa(fo, '.tk-fo').some(function (b, i) { return i > 0 && b.classList.contains('on'); }) || !!fo.querySelector('.cx-ft.on, .cx-tkf.on');
    mb.classList.toggle('r86-act', act);
    if (!$('r86Qa')) {
      var f = D.createElement('form'); f.id = 'r86Qa'; f.className = 'r86-qa'; f.setAttribute('autocomplete', 'off');
      f.innerHTML = '<input id="r86QaI" type="text" placeholder="Add a task… try “call Cafe tomorrow high”" enterkeyhint="done" autocomplete="off" data-st-off="1" aria-label="Add a task"><button type="submit" aria-label="Add task">' + ICO.ret + '</button>';
      list.parentNode.insertBefore(f, list);
    }
  }
  function closeMore() { var p = $('r86More'); if (p) p.classList.remove('open'); var b = qa(D, '.r86-morebtn')[0]; if (b) b.setAttribute('aria-expanded', 'false'); }
  // quick add: "call Cafe tomorrow high" / "email Cafe 2 on fri at 3pm low"
  var WD = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
  function parseQuick(s) {
    var t = ' ' + String(s).trim() + ' ', due = '', time = '', pri = 'normal', rep = '';
    t = t.replace(/\s(?:every\s+day|daily)(?=\s|$)/i, function () { rep = 'daily'; return ' '; }).replace(/\s(?:every\s+week|weekly)(?=\s|$)/i, function () { rep = 'weekly'; return ' '; }).replace(/\s(?:every\s+month|monthly)(?=\s|$)/i, function () { rep = 'monthly'; return ' '; });   // Round 88: repeat words
    t = t.replace(/\s(?:high|urgent|important|!!)(?=\s|$)/ig, function () { pri = 'high'; return ' '; }).replace(/\s(?:low)(?=\s|$)/ig, function () { pri = 'low'; return ' '; });
    t = t.replace(/\s(?:at|@)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?=\s|$)/i, function (m, h, mi, ap) { h = +h; if (ap) { ap = ap.toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; } if (h > 23) return m; time = pad(h) + ':' + pad(+(mi || 0)); return ' '; });
    t = t.replace(/\s(?:on\s+)?(today|tomorrow|tmrw|next week|in\s+(\d{1,2})\s+days?|(?:next\s+)?(sun|mon|tue|wed|thu|fri|sat)[a-z]*)(?=\s|$)/i, function (m, w, n, wd) {
      var tdk = today(); w = w.toLowerCase();
      if (w === 'today') due = tdk; else if (w === 'tomorrow' || w === 'tmrw') due = addDays(tdk, 1); else if (w === 'next week') due = addDays(tdk, 7);
      else if (n) due = addDays(tdk, +n);
      else if (wd) { var cur = new Date().getDay(), want = WD[wd.toLowerCase()], diff = (want - cur + 7) % 7 || 7; due = addDays(tdk, diff); }
      return ' ';
    });
    if (time && !due) due = today();
    if (rep && !due) due = today();
    return { title: t.replace(/\s+/g, ' ').trim(), due: due, time: time, pri: pri, rep: rep };
  }
  function quickAdd(text) {
    var p = parseQuick(text); if (!p.title) return false;
    var title = p.title; try { if (window.hubPrivacy && window.hubPrivacy.cleanText) title = window.hubPrivacy.cleanText(title); } catch (e) {}   // privacy: no phone numbers / e-mails
    var id = 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    var nt = { id: id, title: title, notes: '', due: p.due, time: p.time, remind: null, priority: p.pri, done: false, created: Date.now(), auto: false }; if (p.rep) nt.repeat = p.rep; window.hubTasksAdd(nt);
    toast('Task added' + (p.due ? ' · due ' + p.due : '') + (p.rep ? ' · repeats ' + p.rep : '')); buzz(10); return true;
  }

  // =============================================================== tap the circle to complete (5)
  var completing = false;
  function onCheck(e) {
    var b = e.target.closest && e.target.closest('#tasksView .tk-chk'); if (!b || b.__r86go) return;
    var card = b.closest('.tk-card'); if (!card || card.classList.contains('done') || completing) return;
    e.preventDefault(); e.stopPropagation(); completing = true; card.classList.add('r86-completing'); buzz(12);
    var snap = null; try { snap = window.hubUndo.snap(); } catch (x) {}
    setTimeout(function () { b.__r86go = 1; try { b.click(); } catch (x) {} b.__r86go = 0; completing = false; if (snap) setTimeout(function () { try { window.hubUndo.show('Task done.', snap); } catch (x) {} }, 120); }, REDUCED ? 0 : 300);
  }

  // =============================================================== ⋯ menu on every card (2, 13)
  var KINDS = [
    { sel: '#tasksView .tk-card', ctl: function (c) { return qa(c, '.tk-act>*'); }, hide: '.tk-act', cls: 'task' },
    { sel: '#dealsView .cm-pc[data-key]', ctl: function (c) { return qa(c, 'select.dl-mv'); }, hide: 'select.dl-mv', cls: 'deal' },
    { sel: '#ticketsView .tc-card', ctl: function (c) { return qa(c, 'select.dl-mv'); }, hide: 'select.dl-mv', cls: 'ticket' },
    { sel: '#lostView .ld-card', ctl: function (c) { return qa(c, '.ld-act>button'); }, hide: '.ld-act', cls: 'lost' }
  ];
  function kindOf(c) { for (var i = 0; i < KINDS.length; i++) if (c.matches(KINDS[i].sel)) return KINDS[i]; return null; }
  function tagDots() {
    KINDS.forEach(function (k) {
      qa(D, k.sel).forEach(function (c) {
        if (c.__r86d) return; c.__r86d = 1;
        var b = D.createElement('button'); b.type = 'button'; b.className = 'r86-dots'; b.setAttribute('data-r86', 'dots'); b.setAttribute('aria-label', 'More actions'); b.setAttribute('aria-haspopup', 'menu'); b.textContent = '⋯';
        c.appendChild(b); c.classList.add('r86-hasdots', 'r86-k-' + k.cls);
        qa(c, k.hide).forEach(function (el) { el.classList.add('r86-hid'); });
        if (COARSE) c.draggable = false;   // touch has its own long-press drag
      });
    });
  }
  function groupFromSelect(sel, label) {
    var opts = []; qa(sel, 'option').forEach(function (o) { if (!o.value) return; opts.push({ label: o.textContent.trim(), run: function () { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); } }); });
    return { group: label || 'Move to', options: opts };
  }
  function doDelete(card) {
    var id = card.getAttribute('data-id'), sel = '#tasksView .tk-card[data-id="' + aq(id) + '"] [data-a="del"]'; var b = D.querySelector(sel); if (!b) return;
    b.click(); setTimeout(function () { var b2 = D.querySelector(sel); if (b2) b2.click(); }, 90);
  }
  function itemsOf(card) {
    var k = kindOf(card), items = [];
    items.push({ label: 'Open details', run: function () { openPanel(card); } });
    if (card.classList.contains('tk-card')) { var chk = card.querySelector('.tk-chk'); if (chk) items.push({ label: card.classList.contains('done') ? 'Reopen' : 'Mark done', run: function () { chk.click(); } }); }
    if (card.classList.contains('tk-card')) { items.push({ label: 'Duplicate', run: function () { duplicateTask(card); } }); if (!card.classList.contains('done')) items.push({ label: 'Focus mode from here', run: function () { try { window.hubR88.focus(card.getAttribute('data-id')); } catch (e) {} } }); }   // Round 88
    (k ? k.ctl(card) : []).forEach(function (c) {
      if (c.tagName === 'SELECT') { var g = groupFromSelect(c, /stage/i.test(c.getAttribute('aria-label') || '') || c.classList.contains('dl-mv') ? 'Move to stage' : 'Move to'); if (g.options.length) items.push(g); }
      else { var lab = c.textContent.trim(); if (!lab) return; var del = c.getAttribute('data-a') === 'del'; items.push({ label: lab, danger: del, confirm: del, run: del ? function () { doDelete(card); } : function () { c.click(); } }); }
    });
    if (card.classList.contains('tc-card')) items.push({ label: 'Close ticket…', run: function () { closeTicketBox(card.getAttribute('data-id'), txt(card, 'b')); } });
    return items;
  }
  var menu = null, menuFor = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; } if (menuFor) { menuFor.classList.remove('r86-on'); menuFor = null; } }
  function place(el, anchor) {
    var r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, left = Math.min(Math.max(8, r.right - w), innerWidth - w - 8), top = r.bottom + 6;
    if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 6); el.style.left = left + 'px'; el.style.top = top + 'px';
  }
  function openMenu(card, btn) {
    if (menu && menuFor === btn) { closeMenu(); return; } closeMenu();
    var m = D.createElement('div'); m.className = 'r86-menu'; m.setAttribute('role', 'menu'); var h = '';
    itemsOf(card).forEach(function (it, i) {
      if (it.group) { h += '<div class="r86-mg">' + esc(it.group) + '</div>' + it.options.map(function (o, j) { return '<button type="button" role="menuitem" data-i="' + i + '" data-j="' + j + '">' + esc(o.label) + '</button>'; }).join(''); }
      else h += '<button type="button" role="menuitem" class="' + (it.danger ? 'r86-danger' : '') + '" data-i="' + i + '">' + esc(it.label) + '</button>';
    });
    m.innerHTML = h; D.body.appendChild(m); menu = m; menuFor = btn; btn.classList.add('r86-on'); place(m, btn);
    var items = itemsOf(card);
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; e.stopPropagation(); var it = items[+b.getAttribute('data-i')]; if (!it) return;
      if (it.group) { var o = it.options[+b.getAttribute('data-j')]; closeMenu(); if (o) o.run(); return; }
      if (it.confirm && b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = 'Tap again to ' + it.label.toLowerCase(); return; }
      closeMenu(); it.run();
    });
    var first = m.querySelector('button'); if (first && !COARSE) first.focus({ preventScroll: true });
  }

  // =============================================================== Round 88: duplicate task, deal timeline, copy deal summary
  function duplicateTask(card) {
    var id = card.getAttribute('data-id'), t = ((jg('followTasks_v1', {}) || {}).tasks || []).filter(function (x) { return x.id === id; })[0]; if (!t) return;
    var c = JSON.parse(JSON.stringify(t)); c.id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); c.done = false; c.created = Date.now(); c.reminded = false;
    ['doneAt', 'repSpawned', 'remindAt', 'auto', 'match', 'sig', 'nrSig', 'rule', 'ruleName', 'phrase', 'resolved', 'edited'].forEach(function (k) { delete c[k]; }); if (t.auto || t.nrSig) delete c.folder;
    window.hubTasksAdd(c); buzz(10);
    setTimeout(function () { var n = D.querySelector('#tasksView .tk-card[data-id="' + aq(c.id) + '"]'); if (n) { n.scrollIntoView({ block: 'center' }); n.classList.add('r88-new'); setTimeout(function () { n.classList.remove('r88-new'); }, 2200); } toast('Task duplicated'); }, 350);
  }
  var TLI = { stage: '➜', note: '✎', call: '☎', whatsapp: '💬', ticket: '🎫', upd: '•' };
  function timelineFor(key) {
    var out = [], R = null, M = null; try { R = window.hubDeals.rec(key); } catch (e) {} try { M = window.hubRecord.model('d', key); } catch (e) {} if (!R) return out;
    var es = (R.d.entries || []).slice().sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }), prev = '';
    es.forEach(function (e) { if (e.stage && e.stage !== prev) { out.push({ ts: e.ts, k: 'stage', t: (prev ? 'Moved to ' : 'Started at ') + e.stage, x: e.notes || '' }); prev = e.stage; } else if (e.notes) out.push({ ts: e.ts, k: 'upd', t: 'Update', x: e.notes }); });
    (R.notes || []).forEach(function (n) { out.push({ ts: n.ts, k: 'note', t: 'Note', x: n.text }); });
    if (M) (M.tl || []).forEach(function (x) { if (x.k === 'call' || x.k === 'whatsapp' || x.k === 'ticket') out.push({ ts: x.ts, k: x.k, t: x.title || x.k, x: x.text || '' }); });
    return out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 80);
  }
  function summaryText(d, R) {
    var L = [(d.name || '(no deal name)') + ' – ' + (d.stage || 'no stage')], plan = [d.plan, d.billing].filter(Boolean).join(' · ');
    if (plan) L.push('Plan: ' + plan); if (d.price) L.push('Price: $' + d.price + (d.mvr ? ' (MVR ' + d.mvr + ')' : ''));
    if (d.meta && d.meta.follow) L.push('Follow-up: ' + d.meta.follow + (d.meta.followNote ? ' – ' + d.meta.followNote : ''));
    if (d.since) L.push('In this stage: ' + Math.max(0, Math.floor((Date.now() - d.since) / 864e5)) + ' days');
    var lk = (d.links || [])[0]; if (lk) L.push('HubSpot: ' + (/^https?:\/\//i.test(lk) ? lk : 'https://' + lk));
    return L.join('\n');   // names, stage, plan, price, follow-up, link only – no contact data
  }
  function copyText(t, msg) {
    function ok() { toast(msg || 'Copied'); buzz(10); }
    function fb() { try { var ta = D.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; D.body.appendChild(ta); ta.select(); var r = D.execCommand('copy'); ta.remove(); r ? ok() : toast('Copy failed'); } catch (e) { toast('Copy failed'); } }
    try { navigator.clipboard.writeText(t).then(ok, fb); } catch (e) { fb(); }
  }

  // =============================================================== side panel (12): drawer on PC, bottom sheet on phone
  var panel = null;
  function closePanel() { if (!panel) return; var p = panel; panel = null; p.classList.remove('open'); setTimeout(function () { p.remove(); }, REDUCED ? 0 : 220); }
  function fmtTs(ts) { try { if (window.hubTime) return window.hubTime.dt(ts); } catch (e) {} var d = new Date(ts); return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  function showPanel(m) {
    closeMenu(); closePanel(); var o = D.createElement('div'); o.id = 'r86Panel'; o.className = 'r86-panel';
    var body = '';
    if (m.chipsHtml) body += '<div class="r86-pc">' + m.chipsHtml + '</div>';
    if (m.rows && m.rows.length) body += '<dl class="r86-pr">' + m.rows.filter(function (r) { return r[1] !== '' && r[1] != null; }).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + (r[2] ? r[1] : esc(r[1])) + '</dd></div>'; }).join('') + '</dl>';
    if (m.text) body += '<div class="r86-pt">' + esc(m.text) + '</div>';
    if (m.notes && m.notes.length) body += '<div class="r86-pn"><h5>Latest notes</h5>' + m.notes.map(function (n) { return '<p><small>' + esc(n[0]) + '</small>' + esc(n[1]) + '</p>'; }).join('') + '</div>';
    if (m.timeline && m.timeline.length) body += '<div class="r86-tl"><h5>Timeline</h5>' + m.timeline.map(function (x, i) { return '<div class="r86-ti' + (i >= 6 ? ' r86-more' : '') + '"><i>' + (TLI[x.k] || '•') + '</i><div><b>' + esc(x.t) + '</b><small>' + esc(x.ts ? fmtTs(x.ts) : '') + '</small>' + (x.x ? '<p>' + esc(String(x.x).slice(0, 240)) + '</p>' : '') + '</div></div>'; }).join('') + (m.timeline.length > 6 ? '<button type="button" class="r86-tlm" data-r86="tlmore">Show ' + (m.timeline.length - 6) + ' more</button>' : '') + '</div>';
    (m.groups || []).forEach(function (g, gi) { if (g.options.length) body += '<div class="r86-pg"><h5>' + esc(g.group) + '</h5><div>' + g.options.map(function (op, oi) { return '<button type="button" data-g="' + gi + '" data-o="' + oi + '">' + esc(op.label) + '</button>'; }).join('') + '</div></div>'; });
    var foot = (m.actions || []).map(function (a, i) { return '<button type="button" data-a="' + i + '" class="' + (a.primary ? 'r86-primary ' : '') + (a.danger ? 'r86-danger' : '') + '">' + esc(a.label) + '</button>'; }).join('');
    o.innerHTML = '<div class="r86-pbd" data-r86="pclose"></div><aside class="r86-ps" role="dialog" aria-modal="true" aria-label="Details"><i class="r86-grab" aria-hidden="true"></i><header><div><b>' + esc(m.title || '') + '</b>' + (m.sub ? '<span>' + esc(m.sub) + '</span>' : '') + '</div><button type="button" data-r86="pclose" aria-label="Close">✕</button></header><div class="r86-pb">' + body + '</div>' + (foot ? '<footer class="r86-pa">' + foot + '</footer>' : '') + '</aside>';
    D.body.appendChild(o); panel = o; requestAnimationFrame(function () { requestAnimationFrame(function () { o.classList.add('open'); }); });
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-g')) { var op = m.groups[+b.getAttribute('data-g')].options[+b.getAttribute('data-o')]; closePanel(); if (op) setTimeout(op.run, 30); return; }
      if (b.hasAttribute('data-a')) { var a = m.actions[+b.getAttribute('data-a')]; if (!a) return; if (a.danger && b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = 'Tap again to ' + a.label.toLowerCase(); return; } closePanel(); setTimeout(a.run, 30); }
    });
  }
  function taskModel(card) {
    var done = card.classList.contains('done'), chk = card.querySelector('.tk-chk');
    var m = { title: txt(card, '.tk-title'), sub: txt(card, '.tk-ctx'), text: txt(card, '.tk-notes'), chipsHtml: qa(card, '.tk-chips>*').map(function (n) { return n.outerHTML; }).join(''), actions: [], groups: [] };
    if (chk) m.actions.push({ label: done ? 'Reopen' : 'Mark done', primary: true, run: function () { chk.click(); } });
    qa(card, '.tk-act>button, .tk-act>a').forEach(function (c) { var lab = c.textContent.trim(); if (!lab) return; var del = c.getAttribute('data-a') === 'del'; m.actions.push({ label: lab, danger: del, run: del ? function () { doDelete(card); } : function () { c.click(); } }); });
    m.actions.push({ label: 'Duplicate', run: function () { duplicateTask(card); } });   // Round 88
    var sel = card.querySelector('.tk-act select'); if (sel) m.groups.push(groupFromSelect(sel, 'Move to'));
    return m;
  }
  function dealModel(card) {
    var key = card.getAttribute('data-key'), R = null; try { R = window.hubDeals.rec(key); } catch (e) {}
    var d = (R && R.d) || { name: txt(card, 'b'), meta: {}, tags: [], links: [] }, meta = d.meta || {}, rows = [], chips = '';
    var pill = card.querySelector('.hc-pill'); if (pill) chips += '<span class="r86-chip">' + esc(pill.getAttribute('data-r86t') || pill.textContent.trim()) + '</span>';
    (d.tags || []).forEach(function (t) { chips += '<span class="r86-chip">#' + esc(t) + '</span>'; });
    var openT = R ? (R.tickets || []).filter(function (x) { return !x.closed; }).length : 0; if (openT) chips += '<span class="r86-chip r86-hot">' + openT + ' open ticket' + (openT > 1 ? 's' : '') + '</span>';
    var lk = (d.links || [])[0], href = lk ? (/^https?:\/\//i.test(lk) ? lk : 'https://' + lk) : '';
    rows.push(['Stage', d.stage || '']); rows.push(['Plan', [d.plan, d.billing].filter(Boolean).join(' · ')]); rows.push(['Price', d.price ? '$' + d.price + (d.mvr ? ' · MVR ' + d.mvr : '') : '']);
    rows.push(['Follow-up', meta.follow ? meta.follow + (meta.followNote ? ' – ' + meta.followNote : '') : '']); rows.push(['Renewal', R && R.renewal ? R.renewal : '']);
    rows.push(['HubSpot', href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener">↗ Open the HubSpot deal</a>' : '', true]);
    rows.push(['Last update', d.ts ? fmtTs(d.ts) : '']); if (d.since && ['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') < 0) { var dn = Math.max(0, Math.floor((Date.now() - d.since) / 864e5)); rows.push(['In this stage', dn + ' day' + (dn === 1 ? '' : 's')]); }   // Round 88
    var notes = []; if (R) (R.notes || []).slice(-3).reverse().forEach(function (n) { notes.push([fmtTs(n.ts), n.text]); }); if (!notes.length && d.lastTxt) notes.push(['Latest entry', d.lastTxt]);
    var m = { title: d.name || '(no deal name)', sub: [d.stage, d.plan].filter(Boolean).join(' · '), chipsHtml: chips, rows: rows, notes: notes, timeline: timelineFor(key), actions: [], groups: [] };
    m.actions.push({ label: 'Open full record', primary: true, run: function () { try { window.hubDeals.open(key); } catch (e) {} } });
    qa(card, '.rx-t').forEach(function (b) { var k = b.getAttribute('data-k'), s = b.getAttribute('data-s'); m.actions.push({ label: (k === 'wa' ? 'WhatsApp' : 'Email') + (s === 'y' ? ' ✓ sent' : s === 'n' ? ' ✗ unable' : ' – mark'), run: function () { b.click(); } }); });
    var ct = card.querySelector('.hc-tile'); if (ct) m.actions.push({ label: 'Log call', run: function () { ct.click(); } });
    m.actions.push({ label: 'Copy summary', run: function () { copyText(summaryText(d, R), 'Deal summary copied'); } });   // Round 88
    var sel = card.querySelector('select.dl-mv'); if (sel) m.groups.push(groupFromSelect(sel, 'Move to stage'));
    return m;
  }
  function lostModel(card) {
    var m = { title: txt(card, '.ld-deal'), sub: txt(card, '.ld-date'), text: [txt(card, '.ld-sub'), txt(card, '.ld-notes')].filter(Boolean).join('\n'), actions: [], groups: [] };
    qa(card, '.ld-act>button').forEach(function (c, i) { m.actions.push({ label: c.textContent.trim(), primary: i === 0, run: function () { c.click(); } }); });
    return m;
  }
  function openPanel(card) {
    var m, rec;
    if (card.classList.contains('tk-card')) { m = taskModel(card); rec = { k: 'task', id: card.getAttribute('data-id'), t: m.title }; }
    else if (card.classList.contains('tc-card')) { rec = { k: 'ticket', id: card.getAttribute('data-id'), t: txt(card, 'b') }; addRecent(rec); card.__r86pass = 1; try { card.click(); } finally { card.__r86pass = 0; } return; }
    else if (card.classList.contains('ld-card')) { m = lostModel(card); rec = { k: 'lost', id: card.getAttribute('data-id'), t: m.title }; }
    else { m = dealModel(card); rec = { k: 'deal', id: card.getAttribute('data-key'), t: m.title }; }
    addRecent(rec); showPanel(m);
  }
  window.hubPanel = { show: showPanel, close: closePanel };

  // =============================================================== recent items (31)
  var RK = 'hub_r86_recent', KL = { deal: 'Deal', task: 'Task', ticket: 'Ticket', lost: 'Lost deal' };
  function addRecent(r) { if (!r || !r.id) return; var a = jg(RK, []).filter(function (x) { return !(x.k === r.k && x.id === r.id); }); a.unshift({ k: r.k, id: r.id, t: String(r.t || '').slice(0, 80), ts: Date.now() }); ls(RK, JSON.stringify(a.slice(0, 5))); }
  function recentHtml() {
    var a = jg(RK, []); if (!a.length) return '';
    return '<div class="r86-rec"><h5>Recent</h5>' + a.map(function (x, i) { return '<button type="button" class="r86-ri" data-r86rec="' + i + '"><span>' + esc(x.t || '(no name)') + '</span><i>' + esc(KL[x.k] || '') + '</i></button>'; }).join('') + '<div class="tc-note">Or type at least 2 letters to search everything.</div></div>';
  }
  function openRecent(i) { openItem(jg(RK, [])[i]); }
  function openItem(x) {
    if (!x) return;
    if (x.k === 'deal') { try { window.hubShow('dealboard'); } catch (e) {} setTimeout(function () { try { window.hubDeals.open(x.id); } catch (e) {} }, 300); }
    else if (x.k === 'ticket') { try { window.hubShow('tickets'); } catch (e) {} setTimeout(function () { var c = D.querySelector('#ticketsView .tc-card[data-id="' + aq(x.id) + '"]'); if (c) { c.__r86pass = 1; try { c.click(); } finally { c.__r86pass = 0; } } else { try { window.hubTickets.openOld(x.id); } catch (e) {} } }, 300); }
    else if (x.k === 'task') { try { window.hubShow('tasks'); } catch (e) {} setTimeout(function () { var c = D.querySelector('#tasksView .tk-card[data-id="' + aq(x.id) + '"]'); if (c) { c.scrollIntoView({ block: 'center' }); openPanel(c); } }, 350); }
    else { try { window.hubShow('lost'); } catch (e) {} }
  }

  // =============================================================== one-tap close for tickets with a short note (28)
  function closeTicketBox(id, title) {
    closeMenu(); var o = D.createElement('div'); o.className = 'r86-ov'; o.innerHTML = '<form class="r86-box" role="dialog" aria-label="Close ticket"><h3>Close ticket</h3><p>' + esc(title || '') + '</p><textarea rows="3" placeholder="Closed note (optional) – what fixed it?" data-st-off="1"></textarea><div class="r86-bt"><button type="button" data-x="1">Cancel</button><button type="submit" class="r86-primary">Close ticket</button></div></form>';
    D.body.appendChild(o); var f = o.querySelector('form'), ta = o.querySelector('textarea'); setTimeout(function () { ta.focus(); }, 40);
    o.addEventListener('mousedown', function (e) { o._dn = e.target === o; }); o.addEventListener('click', function (e) { if ((e.target === o && o._dn) || (e.target.getAttribute && e.target.getAttribute('data-x'))) o.remove(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); var snap = null; try { snap = window.hubUndo.snap(); } catch (x) {} var ok = false; try { ok = window.hubTickets.close(id, ta.value); } catch (x) {} o.remove(); if (ok) { toast('Ticket closed'); buzz(12); if (snap) setTimeout(function () { try { window.hubUndo.show('Ticket closed.', snap); } catch (x) {} }, 150); } else toast('This pipeline has no closed stage'); });
  }

  // =============================================================== DEALS – one header row, clock icon, drag (8, 10, 11)
  function arrangeDeals() {
    var wrap = D.querySelector('#dlMain .tc-wrap'); if (!wrap || wrap.classList.contains('r86-ok')) return;
    var head = wrap.querySelector('.tc-head'), panelEl = wrap.querySelector('.dl-fsel'); if (!head || !panelEl) return;
    wrap.classList.add('r86-ok');
    var pipe = wrap.querySelector('.tc-seg [data-a="pipe"]'), pseg = pipe && pipe.parentNode, ord = wrap.querySelector('span.hc-ord');
    if (pseg || ord) {
      var h = D.createElement('div'); h.className = 'fk-h'; h.textContent = 'Pipeline and order'; var anchor = panelEl.firstChild; panelEl.insertBefore(h, anchor);
      var box = D.createElement('div'); box.className = 'r86-view'; panelEl.insertBefore(box, anchor);
      if (pseg) box.appendChild(pseg); if (ord) box.appendChild(ord);
    }
    var note = wrap.querySelector('.tc-note');
    if (note) { note.classList.add('r86-note'); var t = D.createElement('button'); t.type = 'button'; t.className = 'r86-tip'; t.setAttribute('data-r86', 'tip'); t.setAttribute('aria-label', 'How the stages work'); t.textContent = '?'; var sub = head.querySelector('.tc-sub2') || head; sub.appendChild(t); head.appendChild(note); }
  }
  function tagPills() {
    qa(D, '#dealsView .hc-pill:not([data-r86t])').forEach(function (p) {
      var tx = p.textContent.trim(); p.setAttribute('data-r86t', tx); p.setAttribute('aria-label', tx); p.setAttribute('role', 'img'); p.setAttribute('title', tx + (p.getAttribute('title') ? ' – ' + p.getAttribute('title') : ''));
    });
    qa(D, '#ticketsView .tc-card:not([data-r86due-ok])').forEach(function (c) { c.setAttribute('data-r86due-ok', '1'); });
  }
  // long-press drag between columns on touch (Deals and Tickets boards)
  var DR = null, lpT = 0, lp0 = null, dragEnd = 0;
  function colAt(x, y) { var e = D.elementFromPoint(x, y); return e && e.closest ? e.closest('.cm-col') : null; }
  function dragBegin(card, x, y) {
    var r = card.getBoundingClientRect(), g = card.cloneNode(true); g.className += ' r86-ghost'; g.style.width = r.width + 'px'; g.style.left = (x - r.width / 2) + 'px'; g.style.top = (y - 24) + 'px'; qa(g, '.r86-dots').forEach(function (n) { n.remove(); });
    D.body.appendChild(g); card.classList.add('r86-lifted'); D.body.classList.add('r86-dragging'); DR = { card: card, g: g, col: null, w: r.width, board: card.closest('.cm-board'), x: x, y: y, raf: 0 }; buzz(18);
    (function loop() { if (!DR) return; var b = DR.board; if (b && (DR.x < 56 || DR.x > innerWidth - 56)) { b.scrollLeft += DR.x < 56 ? -14 : 14; var c = colAt(DR.x, DR.y); if (c !== DR.col) { if (DR.col) DR.col.classList.remove('r86-drop'); DR.col = c; if (c) c.classList.add('r86-drop'); } } DR.raf = requestAnimationFrame(loop); })();   // edge auto-scroll; the column under the finger is re-read while the board moves
  }
  function dragMove(x, y) {
    if (!DR) return; DR.x = x; DR.y = y; DR.g.style.left = (x - DR.w / 2) + 'px'; DR.g.style.top = (y - 24) + 'px';
    var c = colAt(x, y); if (c !== DR.col) { if (DR.col) DR.col.classList.remove('r86-drop'); DR.col = c; if (c) c.classList.add('r86-drop'); }
  }
  function dragFinish(drop) {
    if (!DR) return; var s = DR; DR = null; cancelAnimationFrame(s.raf); s.g.remove(); s.card.classList.remove('r86-lifted'); D.body.classList.remove('r86-dragging'); if (s.col) s.col.classList.remove('r86-drop'); dragEnd = Date.now();
    if (!drop || !s.col) return; var sel = s.card.querySelector('select.dl-mv'), want = s.col.getAttribute('data-col'); if (!sel || !want || s.col === s.card.closest('.cm-col')) return;
    var op = qa(sel, 'option').filter(function (o) { return o.value && (o.value === want || o.textContent.trim() === want); })[0];
    if (op) { sel.value = op.value; sel.dispatchEvent(new Event('change', { bubbles: true })); toast('Moved to ' + op.textContent.trim()); buzz(12); } else toast('That column fills itself');
  }
  D.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return; var card = e.target.closest && e.target.closest('#dealsView .cm-pc[data-key], #ticketsView .tc-card'); clearTimeout(lpT); lp0 = null;
    if (!card || e.target.closest('button, a, select, input, textarea')) return; var t = e.touches[0]; lp0 = { x: t.clientX, y: t.clientY };
    lpT = setTimeout(function () { if (lp0) dragBegin(card, lp0.x, lp0.y); }, 420);
  }, { passive: true });
  D.addEventListener('touchmove', function (e) {
    var t = e.touches[0]; if (DR) { e.preventDefault(); dragMove(t.clientX, t.clientY); return; }
    if (lp0 && (Math.abs(t.clientX - lp0.x) > 9 || Math.abs(t.clientY - lp0.y) > 9)) { clearTimeout(lpT); lp0 = null; }
  }, { passive: false });
  D.addEventListener('touchend', function () { clearTimeout(lpT); lp0 = null; dragFinish(true); }, { passive: true });
  D.addEventListener('touchcancel', function () { clearTimeout(lpT); lp0 = null; dragFinish(false); }, { passive: true });

  // =============================================================== click routing
  // on window (capture): runs BEFORE the deal record's own document-level click handler, so a card tap shows the quick panel first
  addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (window.__r106sel && t.closest('#dealsView .cm-pc[data-key]')) return;   // Round 106: select mode handles the tap
    if (Date.now() - dragEnd < 450) { e.preventDefault(); e.stopPropagation(); return; }
    var r = t.closest('[data-r86]');
    if (r) {
      var w = r.getAttribute('data-r86'); e.preventDefault(); e.stopPropagation();
      if (w === 'dots') { var card = r.closest('.r86-hasdots'); if (card) openMenu(card, r); }
      else if (w === 'more') { var p = $('r86More'); if (p) { var on = !p.classList.contains('open'); p.classList.toggle('open', on); r.setAttribute('aria-expanded', on ? 'true' : 'false'); } }
      else if (w === 'pclose') closePanel();
      else if (w === 'tlmore') { var tl = r.closest('.r86-tl'); if (tl) { tl.classList.add('open'); r.remove(); } }
      else if (w === 'tip') { var wr = r.closest('.tc-wrap'); if (wr) wr.classList.toggle('r86-tip-open'); }
      return;
    }
    var rc = t.closest('[data-r86rec]'); if (rc) { e.preventDefault(); e.stopPropagation(); var ov = rc.closest('[class$="-ov"],[class*="-ov "]'); if (ov) ov.remove(); openRecent(+rc.getAttribute('data-r86rec')); return; }
    if (menu && !t.closest('.r86-menu')) closeMenu();
    var pop = $('r86More'); if (pop && pop.classList.contains('open')) { if (!t.closest('#r86More')) closeMore(); else if (t.closest('.tk-fo, .cx-ft, .tkdd-i, .ma-b')) setTimeout(closeMore, 160); }
    var tip = D.querySelector('.tc-wrap.r86-tip-open'); if (tip && !t.closest('.r86-tip, .r86-note')) tip.classList.remove('r86-tip-open');
    var card2 = t.closest('#tasksView .tk-card, #dealsView .cm-pc[data-key], #lostView .ld-card');
    if (card2 && !card2.__r86pass && !t.closest('button, a, input, select, textarea, label, .rx-t, .hc-tile') && !card2.querySelector('.tk-sel')) { e.preventDefault(); e.stopPropagation(); if (card2.matches('#dealsView .cm-pc[data-key]') && window.hubDeals && window.hubDeals.open) { closeMenu(); closePanel(); addRecent({ k: 'deal', id: card2.getAttribute('data-key'), t: txt(card2, 'b') }); window.hubDeals.open(card2.getAttribute('data-key')); return; } openPanel(card2); return; }   // Round 105: a deal card opens the full page; the ⋯ menu stays a pop-up
    var tk = t.closest('#ticketsView .tc-card'); if (tk && !t.closest('button, a, input, select, textarea')) addRecent({ k: 'ticket', id: tk.getAttribute('data-id'), t: txt(tk, 'b') });
  }, true);
  addEventListener('click', onCheck, true);
  D.addEventListener('submit', function (e) {
    if (e.target.id !== 'r86Qa') return; e.preventDefault(); var i = $('r86QaI'); if (i && quickAdd(i.value)) { i.value = ''; i.focus(); }
  }, true);
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return; var o = D.querySelector('.r86-ov');
    if (o) { e.stopPropagation(); o.remove(); return; } if (panel) { e.stopPropagation(); closePanel(); return; } if (menu) { e.stopPropagation(); closeMenu(); return; }
    var pop = $('r86More'); if (pop && pop.classList.contains('open')) { e.stopPropagation(); closeMore(); }
  }, true);
  addEventListener('scroll', function () { if (menu) closeMenu(); }, true); addEventListener('resize', function () { if (menu) closeMenu(); });

  // =============================================================== offline dot (32), bigger text (33)
  function offline() {
    var p = $('efOff'); if (!p) return; var t = 'Offline · changes sync later'; if (p.textContent !== t) p.textContent = t; if (!p.classList.contains('r86-offdot')) p.classList.add('r86-offdot');
  }
  var TK = 'hub_r86_text';
  function applyText() {
    var big = lg(TK) === 'l'; [D].concat(frameDocs()).forEach(function (d) { try { d.documentElement.setAttribute('data-text', big ? 'large' : 'normal'); } catch (e) {} });
  }
  function frameDocs() { var o = []; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.documentElement) o.push(f.contentDocument); } catch (e) {} }); return o; }
  window.hubR86 = { openItem: openItem, recentHtml: recentHtml, parseQuick: parseQuick, quickAdd: quickAdd, setText: function (big) { ls(TK, big ? 'l' : 'n'); applyText(); }, text: function () { return lg(TK) === 'l' ? 'large' : 'normal'; }, applyText: applyText, openPanel: openPanel, addRecent: addRecent, arrange: run };
  ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(applyText, 80); }); });

  // =============================================================== one debounced observer
  var T1 = 0;
  function run() { T1 = 0; try { arrangeTasks(); arrangeDeals(); tagDots(); tagPills(); offline(); } catch (e) { try { console.error('r86', e); } catch (x) {} } }
  new MutationObserver(function () { if (!T1) T1 = setTimeout(run, 70); }).observe(D.body, { childList: true, subtree: true });
  setTimeout(function () { applyText(); run(); }, 600); setTimeout(applyText, 4000);
})();

;
// ===== Round 86 (part 2): What's next, tile drag, Saturday check-in, Settings overview + backup health, restore-one-item, Day End preview + Sent, Won Deals menu + chart =====
// See FEATURES_V86_CLEAN_TASKS_DEALS.md. Own keys: hub_r86_sat (on/off), hub_r86_sat_done, hub_r86_nopreview, hub_r86_sent_v1 (synced: which days were sent).
(function () {
  'use strict';
  if (window.__r86b) return; window.__r86b = true;
  var D = document;
  function $(i) { return D.getElementById(i); }
  function qa(r, s) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jg(k, d) { try { var v = JSON.parse(lg(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDays(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function nice(k) { var d = new Date(k + 'T12:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function buzz(ms) { try { if (window.hubExtras) window.hubExtras.buzz(ms); } catch (e) {} }
  function poke(k) { try { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: lg(k), storageArea: window.localStorage })); } catch (e) {} }
  function ago(iso) { var t = typeof iso === 'number' ? iso : Date.parse(iso); if (!t) return 'never'; var m = Math.round((Date.now() - t) / 6e4); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.round(m / 60); if (h < 24) return h + ' h ago'; var d = Math.round(h / 24); return d + ' day' + (d === 1 ? '' : 's') + ' ago'; }
  function arrow(a, b) { if (a === b) return '<em class="eq">= same</em>'; var d = a - b; return '<em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲ +' : '▼ ') + d + '</em>'; }
  var REDUCED = false; try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // =============================================================== 15. "What's next" on the Dashboard
  var CLOSED = ['Closed Won All', 'Closed Lost All', 'Churn'];
  function nextItems() {
    var t = today(), out = [];
    var tasks = (jg('followTasks_v1', {}) || {}).tasks || [];
    tasks.filter(function (x) { return x && !x.done && x.due && x.due < t; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }).forEach(function (x) { out.push({ p: 0, k: 'task', id: x.id, kind: 'Task', title: x.title, sub: 'Overdue · ' + nice(x.due) }); });
    tasks.filter(function (x) { return x && !x.done && x.due === t; }).sort(function (a, b) { return (a.time || '99') < (b.time || '99') ? -1 : 1; }).forEach(function (x) { out.push({ p: 1, k: 'task', id: x.id, kind: 'Task', title: x.title, sub: 'Due today' + (x.time ? ' · ' + x.time : '') }); });
    var tk = ((jg('tickets_v1', {}) || {}).tickets || []).filter(function (x) { return x && !x.closed && x.due && x.due <= t; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    tk.forEach(function (x) { out.push({ p: 2, k: 'ticket', id: x.id, kind: 'Ticket', title: '#' + x.no + ' ' + x.subject, sub: (x.due < t ? 'Overdue · ' : 'Due today · ') + nice(x.due) }); });
    try {
      var L = window.hubDeals.deals().list, stuckN = +jg('hub_stuck_days', 7) || 7;
      L.filter(function (d) { return d.meta && d.meta.follow && d.meta.follow <= t && CLOSED.indexOf(d.stage || '') < 0; }).sort(function (a, b) { return a.meta.follow < b.meta.follow ? -1 : 1; }).forEach(function (d) { out.push({ p: 3, k: 'deal', id: d.key, kind: 'Follow-up', title: d.name || '(no name)', sub: (d.meta.follow < t ? 'Was due ' : 'Due ') + nice(d.meta.follow) + (d.meta.followNote ? ' · ' + d.meta.followNote : '') }); });
      L.filter(function (d) { return d.ts && CLOSED.indexOf(d.stage || '') < 0 && (Date.now() - d.ts) / 864e5 >= stuckN; }).sort(function (a, b) { return a.ts - b.ts; }).slice(0, 2).forEach(function (d) { out.push({ p: 4, k: 'deal', id: d.key, kind: 'Stuck deal', title: d.name || '(no name)', sub: 'No update for ' + Math.floor((Date.now() - d.ts) / 864e5) + ' days' }); });
    } catch (e) {}
    var seen = {}; return out.filter(function (x) { var k = x.k + x.id; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 3);
  }
  function nextHtml() {
    var L = nextItems();
    return '<div class="r86-nh"><b>What’s next</b><span>the most useful things to do now</span><button type="button" class="r105-mini" data-r105="opennext">Do next ▸</button><button type="button" class="r105-mini" data-r105="openqueue">Call queue ▸</button></div><div class="r86-ng">' + (L.length ? L.map(function (x) { return '<button type="button" class="r86-nc" data-r86n="' + esc(x.k) + '|' + esc(x.id) + '"><i>' + esc(x.kind) + '</i><b>' + esc(x.title) + '</b><span>' + esc(x.sub) + '</span><em>Open ›</em></button>'; }).join('') : '<div class="r86-nc r86-nok"><i>All caught up</i><b>Nothing overdue, nothing due today.</b><span>Good moment to add follow-ups or review your deals.</span></div>') + '</div>';
  }

  // =============================================================== 20. Saturday check-in (Sun–Sat week)
  function weekRange(t, back) { var d = new Date(t + 'T12:00:00'), sun = addDays(t, -d.getDay() - 7 * back); return [sun, addDays(sun, 6)]; }
  function weekStats(a, b, P) {
    var o = { entries: 0, won: 0, closed: 0, done: 0, active: 0, sent: 0, best: { n: 0, k: '' } }, k = a, sentMap = jg('hub_r86_sent_v1', {}) || {};
    while (k <= b) { var x = P[k]; if (x) { o.entries += x.entries; o.done += x.done; if (x.entries) o.active++; if (x.entries > o.best.n) o.best = { n: x.entries, k: k }; } if (sentMap[k]) o.sent++; k = addDays(k, 1); }
    try { o.won = window.hubLib.won(a, b).length; } catch (e) {}
    ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (x) { if (x && x.closed) { var d = ymd(new Date(x.closed)); if (d >= a && d <= b) o.closed++; } });
    return o;
  }
  function satHtml() {
    if (new Date().getDay() !== 6 || lg('hub_r86_sat') === '0') return '';
    var t = today(), w0 = weekRange(t, 0), w1 = weekRange(t, 1); if (lg('hub_r86_sat_done') === w0[0]) return '';
    var P = {}; try { P = window.hubToday.perDay(); } catch (e) {}
    var a = weekStats(w0[0], w0[1], P), b = weekStats(w1[0], w1[1], P);
    var rows = [['Entries', a.entries, b.entries], ['Won deals', a.won, b.won], ['Tickets closed', a.closed, b.closed], ['Tasks done', a.done, b.done], ['Days with entries', a.active, b.active], ['Day End sent', a.sent, b.sent]];
    return '<div class="r86-sh"><div><b>Saturday check-in</b><span>' + esc(nice(w0[0])) + ' – ' + esc(nice(w0[1])) + ' · compared with the week before</span></div><button type="button" data-r88b="report">Copy report</button><button type="button" data-r86n="satx">Got it</button></div><div class="r86-sg">' + rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b>' + arrow(r[1], r[2]) + '<small>last week ' + r[2] + '</small></div>'; }).join('') + '</div><p class="r86-sb">' + (a.best.n ? 'Best day: <b>' + esc(nice(a.best.k)) + '</b> · ' + a.best.n + ' entries.' : 'No entries this week yet.') + '</p>';
  }
  function dashRefresh() {
    var v = $('dashView'); if (!v) return; var wrap = v.querySelector('#dbMain>.tc-wrap'), head = wrap && wrap.firstElementChild; if (!wrap || !head) return;
    var wk = $('r83Week'), anchor = wk || head, n = $('r86Next'), s = $('r86Sat');
    if (!n) { n = D.createElement('section'); n.id = 'r86Next'; n.className = 'r86-next'; }
    var h = nextHtml(); if (n.__h !== h) { n.__h = h; n.innerHTML = h; }
    var sh = satHtml();
    if (sh) { if (!s) { s = D.createElement('section'); s.id = 'r86Sat'; s.className = 'r86-sat'; } if (s.__h !== sh) { s.__h = sh; s.innerHTML = sh; } } else if (s) { s.remove(); s = null; }
    var after = anchor; if (s && s.previousElementSibling !== after) { after.parentNode.insertBefore(s, after.nextSibling); } if (s) after = s;
    if (n.previousElementSibling !== after || n.parentNode !== wrap) after.parentNode.insertBefore(n, after.nextSibling);
  }
  function openItem(k, id) { try { window.hubR86.openItem({ k: k, id: id }); } catch (e) {} }
  var satBar = false;
  function satNotice() {
    if (satBar || new Date().getDay() !== 6 || lg('hub_r86_sat') === '0') return; var w0 = weekRange(today(), 0)[0]; if (lg('hub_r86_sat_done') === w0 || lg('hub_r86_sat_shown') === w0) return;
    satBar = true; ls('hub_r86_sat_shown', w0); var b = D.createElement('div'); b.className = 'r83-bar'; b.setAttribute('role', 'status');
    b.innerHTML = '<span><b>Saturday check-in.</b> Your week is ready to look at.</span><button type="button" data-r86n="satopen">Open</button><button type="button" data-r86n="satlater">Later</button>'; D.body.appendChild(b); setTimeout(function () { b.remove(); }, 20000);
  }

  // =============================================================== 29. tap-and-hold a Dashboard tile, drag to reorder (PC mouse + phone touch)
  var TD = null, tdT = 0, td0 = null, tdEnd = 0, TK = 'hub_dtile_v1';
  function tileLabel(t) { return (t.querySelector('span') || {}).textContent; }
  function tileStart(tile, x, y) {
    var r = tile.getBoundingClientRect(), g = tile.cloneNode(true); g.className += ' r86-tghost'; g.style.cssText = 'position:fixed;z-index:2147483200;pointer-events:none;width:' + r.width + 'px;left:' + (x - r.width / 2) + 'px;top:' + (y - 24) + 'px';
    D.body.appendChild(g); tile.classList.add('r86-tlift'); D.body.classList.add('r86-dragging'); TD = { tile: tile, g: g, w: r.width, host: tile.parentNode }; buzz(16);
  }
  function tileMove(x, y) {
    if (!TD) return; TD.g.style.left = (x - TD.w / 2) + 'px'; TD.g.style.top = (y - 24) + 'px';
    var e = D.elementFromPoint(x, y), over = e && e.closest ? e.closest('.db-tile') : null; if (!over || over === TD.tile || over.parentNode !== TD.host) return;
    var r = over.getBoundingClientRect(), after = (x - r.left) / r.width > 0.5 || (y - r.top) / r.height > 0.75; TD.host.insertBefore(TD.tile, after ? over.nextSibling : over);
  }
  function tileEnd(save) {
    if (!TD) return; var s = TD; TD = null; s.g.remove(); s.tile.classList.remove('r86-tlift'); D.body.classList.remove('r86-dragging'); tdEnd = Date.now();
    if (!save) return; var gi = qa(D, '#dbMain .db-tiles').indexOf(s.host), O = jg(TK, {}); O[gi] = qa(s.host, '.db-tile').map(tileLabel); ls(TK, JSON.stringify(O)); poke(TK); buzz(10);
  }
  function tileDown(e, x, y) {
    var tile = e.target.closest && e.target.closest('#dbMain .db-tile'); clearTimeout(tdT); td0 = null; if (!tile || e.target.closest('button, a, input, select')) return; td0 = { x: x, y: y };
    tdT = setTimeout(function () { if (td0) tileStart(tile, td0.x, td0.y); }, 450);
  }
  D.addEventListener('touchstart', function (e) { if (e.touches.length === 1) tileDown(e, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  D.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (TD) { e.preventDefault(); tileMove(t.clientX, t.clientY); } else if (td0 && (Math.abs(t.clientX - td0.x) > 9 || Math.abs(t.clientY - td0.y) > 9)) { clearTimeout(tdT); td0 = null; } }, { passive: false });
  D.addEventListener('touchend', function () { clearTimeout(tdT); td0 = null; tileEnd(true); }, { passive: true });
  D.addEventListener('touchcancel', function () { clearTimeout(tdT); td0 = null; tileEnd(false); }, { passive: true });
  D.addEventListener('mousedown', function (e) { if (e.button === 0) tileDown(e, e.clientX, e.clientY); });
  D.addEventListener('mousemove', function (e) { if (TD) tileMove(e.clientX, e.clientY); else if (td0 && (Math.abs(e.clientX - td0.x) > 9 || Math.abs(e.clientY - td0.y) > 9)) { clearTimeout(tdT); td0 = null; } });
  D.addEventListener('mouseup', function () { clearTimeout(tdT); td0 = null; tileEnd(true); });

  // =============================================================== 17, 33, 35. Settings overview
  var TEXT = { n: 'Normal', l: 'Large' };
  function row(label, ctl, hint) { return '<div class="r86-row"><div class="m"><b>' + label + '</b>' + (hint ? '<i>' + hint + '</i>' : '') + '</div><div class="s">' + ctl + '</div></div>'; }
  function settingsHome() {
    var big = lg('hub_r86_text') === 'l', rem = jg('hub_r83_rem', { on: false, time: '17:30' }) || {}, hap = jg('hub_haptics', true) !== false, sat = lg('hub_r86_sat') !== '0', pre = lg('hub_r86_nopreview') !== '1';
    var seg = '<span class="r86-segb">' + Object.keys(TEXT).map(function (k) { return '<button type="button" data-r86s="text" data-v="' + k + '" class="' + ((big ? 'l' : 'n') === k ? 'on' : '') + '">' + TEXT[k] + '</button>'; }).join('') + '</span>';
    var go = function (s, t) { return '<button type="button" class="st6-b" data-s="' + s + '">' + t + '</button>'; };
    return '<h4>Overview</h4><p class="st6-d">The things you change most, in five cards. Every other setting is still in the groups on the left.</p><div class="r86-cards">' +
      '<section class="r86-card"><h5>Look</h5>' + row('Text size', seg, 'Large makes everything about 12% bigger.') + row('Colours and moon', '<button type="button" class="st6-b" data-r86s="colours">Open</button>') + row('More looks', go('look', 'Appearance & phone')) + '</section>' +
      '<section class="r86-card"><h5>Sync &amp; backup</h5><div id="r86Health" class="r86-health">Checking…</div><div class="r86-btns"><button type="button" class="st6-b p" data-r86s="backup">Back up now</button>' + go('sync', 'Sync & devices') + '</div></section>' +
      '<section class="r86-card"><h5>Day End</h5>' + row('Quick Add', go('qa', 'Open')) + row('Features on / off', go('feat', 'Open')) + row('Menus &amp; sections', go('menus', 'Open')) + row('Preview before copying', '<label class="r86-sw"><input type="checkbox" data-r86s="preview"' + (pre ? ' checked' : '') + '> On</label>', 'Shows exactly what will be copied.') + '</section>' +
      '<section class="r86-card"><h5>Reminders</h5>' + row('Day End reminder', '<label class="r86-sw"><input type="checkbox" id="r86RemOn"' + (rem.on ? ' checked' : '') + '> On</label> <input type="time" id="r86RemT" value="' + esc(rem.time || '17:30') + '"> <button type="button" class="st6-b" data-r86s="remsave">Save</button>', 'A notice if today’s Day End is not marked sent.') + row('Saturday check-in', '<label class="r86-sw"><input type="checkbox" data-r86s="sat"' + (sat ? ' checked' : '') + '> On</label>', 'Your week against the week before.') + row('Vibration on phone', '<label class="r86-sw"><input type="checkbox" data-r86s="hap"' + (hap ? ' checked' : '') + '> On</label>', 'A tiny tick when you finish something. Android only.') + '</section>' +
      '<section class="r86-card"><h5>Privacy</h5>' + row('Privacy rules', go('priv', 'Open'), 'No phone numbers or e-mails are kept.') + row('Data &amp; safety', go('data', 'Open')) + '</section></div>';
  }
  function healthRow(ok, text) { return '<div class="r86-hr"><i class="' + (ok === true ? 'ok' : ok === false ? 'bad' : '') + '"></i><span>' + text + '</span></div>'; }
  function settingsHomeAfter(main) {
    var box = main && main.querySelector('#r86Health'); if (!box) return;
    var B = window.hubCloudBackup, C = window.hubCloud; if (!B || !B.signedIn()) { box.innerHTML = healthRow(null, 'Not signed in – backups stay on this device (' + esc(ago(B && B.info().at)) + '). Sign in to keep a cloud copy.'); return; }
    var i = B.info(); box.innerHTML = healthRow(!!i.cloudOk, 'Last cloud backup: <b>' + esc(ago(i.cloudAt || i.at)) + '</b>' + (i.cloudOk ? '' : ' – ' + esc(i.cloudErr || 'waiting'))) + healthRow(null, 'Last daily copy: checking…') + healthRow(null, 'Sync between devices: checking…');
    B.list().then(function (L) { var d = L.filter(function (x) { return x.daily && x.mine; }).sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }), n = L.filter(function (x) { return x.daily; }).length; var el = box.querySelectorAll('.r86-hr')[1]; if (el) el.innerHTML = '<i class="' + (d.length ? 'ok' : 'bad') + '"></i><span>Last daily copy: <b>' + (d.length ? esc(ago(d[0].at)) : 'none yet') + '</b> · ' + n + ' kept (up to 14 days)</span>'; }).catch(function () {});
    if (C && C.check) C.check().then(function (r) { var el = box.querySelectorAll('.r86-hr')[2]; if (!el) return; if (!r || !r.ok) { el.innerHTML = '<i class="bad"></i><span>Sync between devices: ' + esc(r && r.err ? r.err : 'could not check') + '</span>'; return; } var bad = r.rows.filter(function (x) { return !x.same; }); el.innerHTML = '<i class="' + (bad.length ? 'bad' : 'ok') + '"></i><span>Sync between devices: <b>' + (bad.length ? bad.length + ' part' + (bad.length > 1 ? 's' : '') + ' differ – open Sync &amp; devices, then “Fix now”' : 'everything the same as the cloud') + '</b></span>'; }).catch(function () {});
  }

  // =============================================================== 36. restore ONE item from a cloud backup
  var PK = [
    { k: 'followTasks_v1', path: 'tasks', label: 'Task', name: function (x) { return x.title; } },
    { k: 'tickets_v1', path: 'tickets', label: 'Ticket', name: function (x) { return (x.no ? '#' + x.no + ' ' : '') + x.subject; } },
    { k: 'dealsTracker_v1', path: '', label: 'Won deal', name: function (x) { return x.deal; } },
    { k: 'deals_v1', path: 'manual', label: 'Deal', name: function (x) { return x.name; } },
    { k: 'lostDeals_v1', path: 'manual', label: 'Lost deal', name: function (x) { return x.deal; } }
  ];
  function listOf(o, path) { return path ? ((o && o[path]) || []) : (Array.isArray(o) ? o : []); }
  function scrub(x) { var c = JSON.parse(JSON.stringify(x)); delete c.email; delete c.phones; delete c.phone; delete c.contact; if (c.number && !/^(?:https?:\/\/|www\.)\S+$/i.test(String(c.number).trim())) c.number = ''; return c; }   // privacy: no phone numbers / e-mails come back
  function missingFrom(bk) {
    var out = []; PK.forEach(function (p) {
      var raw = bk.data && bk.data[p.k]; if (!raw) return; var theirs = null, mine = null; try { theirs = JSON.parse(raw); } catch (e) { return; } try { mine = JSON.parse(lg(p.k)); } catch (e) {}
      var have = {}; listOf(mine, p.path).forEach(function (x) { if (x && x.id != null) have[x.id] = 1; });
      listOf(theirs, p.path).forEach(function (x) { if (x && x.id != null && !have[x.id] && p.name(x)) out.push({ p: p, x: x, name: String(p.name(x)) }); });
    });
    return out;
  }
  function applyPicked(items) {
    var by = {}; items.forEach(function (it) { (by[it.p.k] = by[it.p.k] || []).push(it); }); var n = 0;
    Object.keys(by).forEach(function (k) {
      var p = by[k][0].p, mine = null; try { mine = JSON.parse(lg(k)); } catch (e) {} if (p.path) { mine = (mine && typeof mine === 'object') ? mine : {}; mine[p.path] = Array.isArray(mine[p.path]) ? mine[p.path] : []; } else mine = Array.isArray(mine) ? mine : [];
      var arr = p.path ? mine[p.path] : mine; by[k].forEach(function (it) { arr.push(scrub(it.x)); n++; }); ls(k, JSON.stringify(mine)); poke(k);
    });
    try { if (window.current) window.hubShow(window.current); } catch (e) {} return n;
  }
  function openPick(key) {
    var o = D.createElement('div'); o.className = 'r86-ov'; o.innerHTML = '<div class="r86-box wide" role="dialog" aria-label="Pick items to restore"><h3>Pick items to restore</h3><p>Only items that are in this backup but missing here are listed. Nothing that is here now is changed or removed.</p><div class="r86-pk"><div class="tc-note">Loading the backup…</div></div><div class="r86-bt"><button type="button" data-x="1">Close</button><button type="button" class="r86-primary" data-go="1" disabled>Restore selected</button></div></div>'; D.body.appendChild(o);
    var list = o.querySelector('.r86-pk'), go = o.querySelector('[data-go]'), items = [];
    function sel() { return qa(o, '.r86-pk input:checked').map(function (c) { return items[+c.value]; }); }
    function upd() { var n = sel().length; go.disabled = !n; go.textContent = n ? 'Restore ' + n + ' selected' : 'Restore selected'; }
    window.hubCloudBackup.get(key).then(function (bk) {
      if (!bk) { list.innerHTML = '<div class="tc-note">Could not read that backup (offline?).</div>'; return; }
      items = missingFrom(bk); if (!items.length) { list.innerHTML = '<div class="tc-note">Nothing is missing – every task, ticket and deal in this backup is already here.</div>'; return; }
      list.innerHTML = '<input type="search" class="r86-pq" placeholder="Filter…" data-st-off="1" autocomplete="off">' + items.map(function (it, i) { return '<label class="r86-pi"><input type="checkbox" value="' + i + '"><span>' + esc(it.name) + '</span><i>' + esc(it.p.label) + '</i></label>'; }).join('');
    });
    o.addEventListener('input', function (e) { if (e.target.classList.contains('r86-pq')) { var q = e.target.value.toLowerCase(); qa(o, '.r86-pi').forEach(function (l) { l.style.display = !q || l.textContent.toLowerCase().indexOf(q) >= 0 ? '' : 'none'; }); } });
    o.addEventListener('change', upd);
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.getAttribute && e.target.getAttribute('data-x'))) { o.remove(); return; } if (e.target.getAttribute && e.target.getAttribute('data-go')) { var n = applyPicked(sel()); o.remove(); toast(n + ' item' + (n === 1 ? '' : 's') + ' restored'); } });
  }

  // =============================================================== clicks for everything above
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var n = t.closest('[data-r86n]'); if (n) {
      var v = n.getAttribute('data-r86n'); e.preventDefault(); e.stopPropagation();
      if (v === 'satx') { ls('hub_r86_sat_done', weekRange(today(), 0)[0]); dashRefresh(); }
      else if (v === 'satopen') { var b = n.closest('.r83-bar'); if (b) b.remove(); try { window.hubShow('dashboard'); } catch (x) {} setTimeout(function () { var s = $('r86Sat'); if (s) s.scrollIntoView({ block: 'center' }); }, 500); }
      else if (v === 'satlater') { var b2 = n.closest('.r83-bar'); if (b2) b2.remove(); }
      else { var p = v.split('|'); openItem(p[0], p.slice(1).join('|')); }
      return;
    }
    var s = t.closest('[data-r86s]'); if (!s) return; var w = s.getAttribute('data-r86s');
    if (w === 'text') { window.hubR86.setText(s.getAttribute('data-v') === 'l'); qa(s.parentNode, 'button').forEach(function (b) { b.classList.toggle('on', b === s); }); }
    else if (w === 'colours') { var pb = $('hbPal'); if (pb) pb.click(); }
    else if (w === 'backup') { s.disabled = true; s.textContent = 'Backing up…'; window.hubCloudBackup.run(true).then(function () { s.disabled = false; s.textContent = 'Back up now'; toast('Backup made'); var m = s.closest('.st6-main'); if (m) settingsHomeAfter(m); }, function () { s.disabled = false; s.textContent = 'Back up now'; }); }
    else if (w === 'remsave') { var on = $('r86RemOn'), tm = $('r86RemT'); ls('hub_r83_rem', JSON.stringify({ on: !!(on && on.checked), time: (tm && tm.value) || '17:30' })); toast(on && on.checked ? 'Reminder set for ' + ((tm && tm.value) || '17:30') : 'Reminder off'); }
    else if (w === 'pick') openPick(s.getAttribute('data-key'));
  }, true);
  D.addEventListener('change', function (e) {
    var s = e.target.closest && e.target.closest('[data-r86s]'); if (!s) return; var w = s.getAttribute('data-r86s');
    if (w === 'sat') ls('hub_r86_sat', s.checked ? '1' : '0'); else if (w === 'hap') ls('hub_haptics', JSON.stringify(!!s.checked)); else if (w === 'preview') ls('hub_r86_nopreview', s.checked ? '0' : '1');
  });

  // =============================================================== frames: Day End (23, 24) and Won Deals (25, 26)
  function sentMap() { return jg('hub_r86_sent_v1', {}) || {}; }
  function markSent(day, on) {
    var m = sentMap(); if (on) m[day] = Date.now(); else delete m[day]; ls('hub_r86_sent_v1', JSON.stringify(m)); poke('hub_r86_sent_v1');
    if (on && day === today()) { var b = $('r83RemBar'); if (b) b.remove(); }
  }
  var FR_CSS = [
    '.r86-fov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.62);display:flex;align-items:flex-start;justify-content:center;padding:6vh 12px 12px;overflow:auto}',
    '.r86-fbox{width:min(640px,100%);max-height:88vh;display:flex;flex-direction:column;padding:16px;border-radius:20px;background:#050506;color:#eee;border:1px solid rgba(var(--t1-rgb,225,42,57),.3);box-shadow:0 20px 60px rgba(0,0,0,.7),0 0 34px rgba(var(--t1-rgb,225,42,57),.2)}',
    '.r86-fbox h3{margin:0 0 4px;font-size:1.05rem}.r86-fbox p{margin:0 0 10px;font-size:.8rem;opacity:.7}',
    '.r86-fbox pre{flex:1;min-height:120px;overflow:auto;margin:0;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.05);white-space:pre-wrap;overflow-wrap:anywhere;font:500 .8rem/1.5 ui-monospace,Menlo,monospace}',
    '.r86-fbox label{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:.78rem;opacity:.85}',
    '.r86-fbt{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}',
    '.r86-fbt button{border:0;background:rgba(255,255,255,.07);color:inherit;font:700 .84rem system-ui,sans-serif;min-height:44px;padding:0 18px;border-radius:999px;cursor:pointer}',
    '.r86-fbt button:hover{background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.34),rgba(var(--t1-rgb,225,42,57),0) 100%)}',
    '.r86-fbt .p{background:linear-gradient(120deg,var(--accent,#e12a39),rgba(var(--accent-rgb,225,42,57),.6));color:#fff!important}',
    'html[data-theme=light] .r86-fbox{background:#fff;color:#17171a}html[data-theme=light] .r86-fbox pre{background:rgba(0,0,0,.05)}',
    '.r86-sentb.on{box-shadow:0 0 16px rgba(var(--t1-rgb,225,42,57),.6)!important;color:#fff!important}',
    '.r86-fdots{border:0;background:transparent;color:inherit;width:36px;height:36px;border-radius:50%;font:700 1.2rem/1 system-ui;cursor:pointer;flex:0 0 36px;align-self:flex-start}',
    '.r86-fdots:hover{background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.34),rgba(var(--t1-rgb,225,42,57),0) 100%)}',
    '.entry.r86-ed>.entry-actions{display:none!important}.entry.r86-ed{cursor:pointer}',
    '.r86-fmenu{position:fixed;z-index:2147483100;min-width:180px;padding:6px;border-radius:16px;background:#050506;border:1px solid rgba(var(--t1-rgb,225,42,57),.32);box-shadow:0 18px 50px rgba(0,0,0,.7),0 0 26px rgba(var(--t1-rgb,225,42,57),.22)}',
    '.r86-fmenu button{display:block;width:100%;text-align:left;border:0;background:transparent;color:#eee;font:600 .86rem system-ui,sans-serif;padding:11px 14px;min-height:44px;border-radius:11px;cursor:pointer}',
    '.r86-fmenu button:hover{background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.34),rgba(var(--t1-rgb,225,42,57),0) 100%)}.r86-fmenu .d{color:#ff8791}',
    'html[data-theme=light] .r86-fmenu{background:#fff}html[data-theme=light] .r86-fmenu button{color:#17171a}',
    '.r86-chart{margin:0 0 16px;padding:14px 16px;border-radius:18px;background:radial-gradient(ellipse 80% 120% at 0% 0%,rgba(var(--t1-rgb,225,42,57),.10),transparent 70%),rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08)}',
    '.r86-ch{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}.r86-ch b{font-size:1rem}.r86-ch span{font-size:.76rem;opacity:.7}',
    '.r86-cb{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;align-items:end;height:130px}',
    '.r86-cb>div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%;min-width:0}',
    '.r86-cb i{display:block;width:100%;max-width:26px;min-height:3px;border-radius:7px 7px 3px 3px;background:rgba(var(--t1-rgb,225,42,57),.4);transition:height .5s ease}',
    '.r86-cb .now i{background:var(--accent,#e12a39);box-shadow:0 0 12px rgba(var(--t2-rgb,254,89,104),.7)}',
    '.r86-cb em{font:700 .72rem ui-monospace,monospace;font-style:normal}.r86-cb small{font:600 .58rem ui-monospace,monospace;opacity:.65;white-space:nowrap}.r86-cb u{text-decoration:none;font:600 .56rem ui-monospace,monospace;opacity:.8;white-space:nowrap}',
    '@media (max-width:620px){.r86-cb{gap:3px}.r86-cb u{display:none}.r86-cb small{font-size:.52rem}}',
    'html[data-theme=light] .r86-chart{background:#fff;border-color:rgba(0,0,0,.1)}'
  ].join('\n');
  function frameDocs() { var o = []; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.documentElement) o.push({ id: id, d: f.contentDocument, w: f.contentWindow }); } catch (e) {} }); return o; }
  function ensureCss(d) { if (!d.getElementById('r86Fr')) { var s = d.createElement('style'); s.id = 'r86Fr'; s.textContent = FR_CSS; (d.head || d.documentElement).appendChild(s); } }

  // ---- Day End: preview before copying + "Sent" tick
  function dayKey(w) { try { return w.eval('state.date'); } catch (e) { return today(); } }
  // Round 105/106: what is still missing in today's Day End (stage; plan + price on Closed Won; deal name) – each one can be fixed from the list
  var STG = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  function missingDetails(w) {
    var out = [], k = dayKey(w), day = null; try { day = w.eval('days')[k]; } catch (e) {} if (!day) return out;
    Object.keys(day.hours || {}).forEach(function (hk) { ((day.hours[hk] || {}).tasks || []).forEach(function (t, i) {
      if (!t) return; var nm = t.deal || (/^https?:/i.test(t.number || '') ? 'HubSpot deal' : ''); if (!nm) { out.push({ txt: hk + ' – an entry has no deal name', hk: hk, i: i, kind: 'name' }); return; }
      if (!t.stage) out.push({ txt: nm + ' – no stage', hk: hk, i: i, kind: 'stage' }); else if (/closed ?won/i.test(t.stage) && (!t.plan || !t.price)) out.push({ txt: nm + ' – Closed Won without ' + (!t.plan ? 'plan' : 'price'), hk: hk, i: i, kind: 'won' });
    }); }); return out;
  }
  function missingHtml(w, mi) { return '<b>⚠ ' + mi.length + ' entr' + (mi.length > 1 ? 'ies are' : 'y is') + ' missing details</b>' + mi.slice(0, 12).map(function (x, n) { return '<div class="r105-mr">' + esc(x.txt) + (x.kind === 'stage' ? ' <select data-r106fix="' + n + '"><option value="">Set stage…</option>' + STG.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select>' : ' <button type="button" data-r106go="' + n + '">Go to entry</button>') + '</div>'; }).join('') + (mi.length > 12 ? '<div>…and ' + (mi.length - 12) + ' more</div>' : ''); }
  function goEntry(d, w, x) { try { w.eval('(function(){var b=document.querySelector(\'.hour-block[data-hk="' + x.hk + '"]\');if(b){b.classList.add("open");b.scrollIntoView({behavior:"smooth",block:"center"})}})()'); } catch (e) {} }
  function copyNow(d, w, text) {
    var outAt = ''; try { outAt = w.eval('r230AutoOut()') || ''; if (outAt) text = (d.getElementById('reportPreview') || {}).textContent || text; } catch (e) {}   // R230: copying today's report while clocked in clocks out and puts the time in the report
    var done = function () { try { w.toast(outAt ? 'Copied · clocked out at ' + outAt : 'Copied to clipboard'); } catch (e) {} markSent(dayKey(w), true); sentUi(d, w); buzz(12); };
    var fallback = function () { var ok = false; try { var ta = d.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; d.body.appendChild(ta); ta.select(); ok = d.execCommand('copy'); ta.remove(); } catch (e) {} if (ok) done(); else { try { w.toast('Copy failed'); } catch (e) {} } };
    try { w.navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
  }
  function hookDay(f) {
    var d = f.d, w = f.w; ensureCss(d); var btn = d.getElementById('copyBtn'); if (!btn || btn.__r86) return; btn.__r86 = 1;
    var sb = d.createElement('button'); sb.type = 'button'; sb.id = 'r86Sent'; sb.className = 'btn r86-sentb'; btn.parentNode.insertBefore(sb, btn); sb.addEventListener('click', function () { var k = dayKey(w); markSent(k, !sentMap()[k]); sentUi(d, w); });
    btn.addEventListener('click', function (e) {
      var text = (d.getElementById('reportPreview') || {}).textContent || '';
      if (lg('hub_r86_nopreview') === '1') { e.stopImmediatePropagation(); e.preventDefault(); copyNow(d, w, text); return; }
      e.stopImmediatePropagation(); e.preventDefault();
      var o = d.createElement('div'); o.className = 'r86-fov'; o.innerHTML = '<div class="r86-fbox" role="dialog" aria-label="Preview"><h3>Preview</h3><p>This is exactly what will be copied.</p><pre></pre><label><input type="checkbox"> Don’t show this preview again (you can switch it back on in Settings)</label><div class="r86-fbt"><button type="button" data-x="1">Cancel</button><button type="button" class="p" data-c="1">Copy and mark as sent</button></div></div>';
      o.querySelector('pre').textContent = text;
      try { var mi = missingDetails(w); if (mi.length) { var mb = d.createElement('div'); mb.className = 'r105-miss'; mb.innerHTML = missingHtml(w, mi); o.querySelector('pre').parentNode.insertBefore(mb, o.querySelector('pre'));
        mb.addEventListener('change', function (ev) { var sel = ev.target.closest('[data-r106fix]'); if (!sel || !sel.value) return; var x = mi[+sel.getAttribute('data-r106fix')], k = dayKey(w); try { w.eval('(function(){var t=days["' + k + '"].hours["' + x.hk + '"].tasks[' + x.i + '];t.stage=' + JSON.stringify(sel.value) + ';saveState();renderBlocks();renderReport()})()'); } catch (er) { return; } var txt2 = (d.getElementById('reportPreview') || {}).textContent || text; o.querySelector('pre').textContent = txt2; text = txt2; mi = missingDetails(w); if (mi.length) mb.innerHTML = missingHtml(w, mi); else mb.remove(); });
        mb.addEventListener('click', function (ev) { var g = ev.target.closest('[data-r106go]'); if (!g) return; var x = mi[+g.getAttribute('data-r106go')]; o.remove(); goEntry(d, w, x); }); } } catch (e) {}   // Round 105/106
      d.body.appendChild(o);
      o.addEventListener('click', function (ev) { if (ev.target === o || ev.target.getAttribute('data-x')) { o.remove(); return; } if (ev.target.getAttribute('data-c')) { if (o.querySelector('input').checked) ls('hub_r86_nopreview', '1'); o.remove(); copyNow(d, w, text); } });
      d.addEventListener('keydown', function esc2(ev) { if (ev.key === 'Escape') { o.remove(); d.removeEventListener('keydown', esc2); } });
    }, true);
    sentUi(d, w);
  }
  function sentUi(d, w) { var sb = d.getElementById('r86Sent'); if (!sb) return; var k = dayKey(w), t = sentMap()[k], txt = t ? '✓ Sent · ' + new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Mark as sent'; if (sb.textContent !== txt) sb.textContent = txt; if (sb.classList.contains('on') !== !!t) sb.classList.toggle('on', !!t); var ti = t ? 'This day’s report was sent. Tap to undo.' : 'Tap after you send the report'; if (sb.title !== ti) sb.title = ti; }

  // ---- Won Deals: ⋯ menu, side panel, monthly chart
  var fm = null;
  function closeFMenu() { if (fm) { fm.remove(); fm = null; } }
  function entryModel(e) {
    var title = (e.querySelector('.entry-title') || {}).textContent || '', link = e.querySelector('.entry-link'), rows = [];
    if (link) rows.push(['HubSpot', '<a href="' + esc(link.getAttribute('href')) + '" target="_blank" rel="noopener">↗ Open the HubSpot deal</a>', true]);
    qa(e, '.entry-line').forEach(function (l) { var b = l.querySelector('b'), k = b ? b.textContent : '', v = l.textContent.replace(k, '').trim(); if (k && v) rows.push([k, v]); });
    var notes = qa(e, '.hist-item').slice(-4).reverse().map(function (h) { var wh = (h.querySelector('.when') || {}).textContent || '', st = (h.querySelector('.stg') || {}).textContent || '', tx = h.textContent.replace(wh, '').replace(st, '').replace(/Make separate deal/g, '').trim(); return [wh + (st ? ' · ' + st : ''), tx]; });
    var m = { title: title, sub: 'Won deal', rows: rows, notes: notes, actions: [], groups: [] };
    qa(e, '.entry-actions>button').forEach(function (b, i) { var lab = b.textContent.trim(), del = /delete/i.test(lab); m.actions.push({ label: lab, primary: i === 0, danger: del, run: function () { b.click(); } }); });
    return m;
  }
  function openFMenu(e, btn, d) {
    closeFMenu(); var m = d.createElement('div'); m.className = 'r86-fmenu'; m.setAttribute('role', 'menu'); var acts = qa(e, '.entry-actions>button');
    m.innerHTML = '<button type="button" data-i="p">Open details</button>' + acts.map(function (b, i) { return '<button type="button" data-i="' + i + '" class="' + (/delete/i.test(b.textContent) ? 'd' : '') + '">' + esc(b.textContent.trim()) + '</button>'; }).join('');
    d.body.appendChild(m); fm = m; var r = btn.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight, vw = d.documentElement.clientWidth, vh = d.documentElement.clientHeight;
    m.style.left = Math.min(Math.max(8, r.right - w), vw - w - 8) + 'px'; m.style.top = (r.bottom + h + 12 > vh ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
    m.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); closeFMenu(); var i = b.getAttribute('data-i'); if (i === 'p') { try { window.hubPanel.show(entryModel(e)); } catch (x) {} } else if (acts[+i]) acts[+i].click(); });
  }
  function tagEntries(f) {
    var d = f.d; qa(d, '.entry:not(.r86-ed)').forEach(function (e) {
      e.classList.add('r86-ed'); var b = d.createElement('button'); b.type = 'button'; b.className = 'r86-fdots'; b.setAttribute('aria-label', 'More actions'); b.textContent = '⋯'; e.appendChild(b);
    });
    if (!d.__r86e) { d.__r86e = 1;
      d.addEventListener('click', function (ev) {
        var t = ev.target; if (!t.closest) return; var dots = t.closest('.r86-fdots'); if (dots) { ev.preventDefault(); ev.stopPropagation(); openFMenu(dots.closest('.entry'), dots, d); return; }
        if (fm && !t.closest('.r86-fmenu')) closeFMenu();
        var e = t.closest('.entry.r86-ed'); if (e && !t.closest('button, a, input, select, textarea, label, .hist')) { ev.preventDefault(); ev.stopPropagation(); try { window.hubPanel.show(entryModel(e)); } catch (x) {} }
      }, true);
      d.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeFMenu(); });
    }
  }
  function chartHtml() {
    var won = []; try { won = window.hubLib.won(); } catch (e) {} var now = new Date(), months = [], map = {};
    for (var i = 11; i >= 0; i--) { var m = new Date(now.getFullYear(), now.getMonth() - i, 1), k = m.getFullYear() + '-' + pad(m.getMonth() + 1); months.push({ k: k, lab: m.toLocaleDateString('en-GB', { month: 'short' }), n: 0, v: 0 }); map[k] = months[months.length - 1]; }
    won.forEach(function (x) { var m = map[String(x.day || '').slice(0, 7)]; if (m) { m.n++; var p = 0; try { p = window.hubLib.num(x.price); } catch (e) {} m.v += p || 0; } });
    var mx = Math.max.apply(null, months.map(function (m) { return m.n; }).concat([1])), cur = months[11], prev = months[10], tot = months.reduce(function (a, m) { return a + m.n; }, 0), val = months.reduce(function (a, m) { return a + m.v; }, 0);
    function money(v) { return v >= 1000 ? '$' + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k' : '$' + Math.round(v); }
    return '<div class="r86-ch"><b>Won per month</b><span>' + tot + ' deals in the last 12 months · ' + money(val) + ' · this month ' + cur.n + (prev.n ? ' (last month ' + prev.n + ')' : '') + '</span></div><div class="r86-cb" role="img" aria-label="Won deals per month">' + months.map(function (m, i) { return '<div class="' + (i === 11 ? 'now' : '') + '" title="' + esc(m.k) + ': ' + m.n + ' won · ' + money(m.v) + '"><em>' + (m.n || '') + '</em><i style="height:' + Math.max(3, Math.round(m.n / mx * 84)) + 'px"></i><small>' + m.lab + '</small><u>' + (m.v ? money(m.v) : '') + '</u></div>'; }).join('') + '</div>';
  }
  function hookWon(f) {
    var d = f.d; ensureCss(d); tagEntries(f); var wrap = d.querySelector('.wrap'), card = d.querySelector('.day-card'); if (!wrap || !card) return;
    var c = d.getElementById('r86Chart'); if (!c) { c = d.createElement('div'); c.id = 'r86Chart'; c.className = 'r86-chart'; wrap.insertBefore(c, card.nextSibling); }
    var h = chartHtml(); if (c.__h !== h) { c.__h = h; c.innerHTML = h; }
  }
  function sweep() { frameDocs().forEach(function (f) { try { if (f.id === 'fDay') hookDay(f); else { hookWon(f); } if (f.id === 'fDay') sentUi(f.d, f.w); } catch (e) {} }); }
  ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(sweep, 120); setTimeout(sweep, 900); }); });

  // reminder + weekly card learn about "sent" (script-75)
  window.hubR86b = { settingsHome: settingsHome, settingsHomeAfter: settingsHomeAfter, nextItems: nextItems, sentMap: sentMap, markSent: markSent, weekStats: weekStats, satHtml: satHtml, openPick: openPick, missingFrom: missingFrom, applyPicked: applyPicked, parseChart: chartHtml };

  // one debounced observer + slow refresh
  var T1 = 0;
  function run() { T1 = 0; try { dashRefresh(); } catch (e) { try { console.error('r86b', e); } catch (x) {} } }
  new MutationObserver(function (ms) { var hit = false; for (var i = 0; i < ms.length && !hit; i++) { var t = ms[i].target; if (t && t.closest && t.closest('#dashView') && !(t.closest('#r86Next, #r86Sat'))) hit = true; } if (hit && !T1) T1 = setTimeout(run, 120); }).observe(D.body, { childList: true, subtree: true });
  window.addEventListener('storage', function (e) { if (e.key && /followTasks_v1|tickets_v1|deals_v1|dealsTracker_v1|dayEndReport_v6|hub_r86/.test(e.key)) { setTimeout(run, 150); setTimeout(sweep, 300); } });
  setInterval(function () { if ($('dashView') && $('dashView').offsetParent) run(); sweep(); }, 20000); setInterval(function () { frameDocs().forEach(function (f) { if (f.id === 'fDay') sentUi(f.d, f.w); else tagEntries(f); }); }, 1500);
  setTimeout(function () { run(); sweep(); satNotice(); }, 1500); setTimeout(function () { sweep(); satNotice(); }, 6000);
  var prev = window.hubShow; if (typeof prev === 'function') window.hubShow = function (w) { var r = prev.apply(this, arguments); if (w === 'dashboard') setTimeout(run, 80); return r; };
})();
