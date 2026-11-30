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
