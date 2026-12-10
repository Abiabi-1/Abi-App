// ===== Round 128 (stage C): phone app – simple layouts, swipe between sections, card pagers, deals pages, settings list, notices as dots, share target =====
(function () {
  'use strict';
  function main() {
  if (window.__r128ph) return; window.__r128ph = 1;
  var D = document, H = D.documentElement;
  var phone = function () { try { return matchMedia('(max-width:820px)').matches; } catch (e) { return false; } };
  var $ = function (i) { return D.getElementById(i); };
  function el(t, c, h) { var n = D.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function hap(p) { try { if (window.hubHaptic) window.hubHaptic(p); } catch (e) {} }
  function mark() { H.classList.toggle('r128-ph', phone()); }
  mark(); window.addEventListener('resize', mark);
  // ---------- bottom bar: 4 sections + the + button + More; short labels (17) ----------
  var KEEP = ['Day End Report', 'Dashboard', 'Deals', 'Tasks'], SHORT = { 'Day End Report': 'Day End', 'Dashboard': 'Dashboard', 'Deals': 'Deals', 'Tasks': 'Tasks' };
  function dock() {
    if (!phone()) return; var items = D.querySelectorAll('#dock49 .dk-s'); if (!items.length) return;
    items.forEach(function (b) {
      var full = b.getAttribute('data-full') || b.getAttribute('aria-label') || b.textContent.replace(/\d+$/, '').trim(); if (!b.getAttribute('data-full')) b.setAttribute('data-full', full);
      var keep = KEEP.indexOf(full) >= 0; b.classList.toggle('r128-off', !keep);
      var lb = b.querySelector('.dk-lb'); if (lb && keep && SHORT[full] && lb.textContent !== SHORT[full] && !/\d/.test(lb.textContent)) lb.textContent = SHORT[full];
    });
  }
  // ---------- notices as dots (15) ----------
  var dot = null;
  function notices() {
    if (!phone()) { if (dot) { dot.remove(); dot = null; } if (H.classList.contains('r128-notes')) H.classList.remove('r128-notes'); return; }
    var nb = $('noticeBar'), has = !!(nb && nb.textContent.trim()), news = $('r88NewsBar'), n = (has ? 1 : 0) + (news ? 1 : 0);
    if (!n) { if (dot) dot.style.display = 'none'; return; }
    if (!dot) { dot = el('button', 'r128-ndot'); dot.id = 'r128NoticeDot'; dot.type = 'button'; dot.setAttribute('aria-label', 'Notices'); dot.addEventListener('click', function () { var on = H.classList.toggle('r128-notes-open'); hap(6); }); D.body.appendChild(dot); }
    dot.style.display = 'flex'; dot.textContent = String(n);
  }
  H.addEventListener('click', function (e) { if (H.classList.contains('r128-notes-open') && !e.target.closest('#noticeBar,#r88NewsBar,#r128NoticeDot')) H.classList.remove('r128-notes-open'); }, true);
  // ---------- readable labels (21): small upper-case mono labels become normal text on the phone ----------
  function labels() {
    if (!phone()) return; var n = 0; D.querySelectorAll('#dashView *,#analyticsView *,#tasksView *,#dealsView *,#ticketsView *,#lostView *,.st6-main *').forEach(function (e) {
      if (n > 400 || e.children.length > 2 || !e.textContent.trim() || e.classList.contains('r128-rl')) return; var c = getComputedStyle(e); if (c.textTransform === 'uppercase' && parseFloat(c.fontSize) < 13.5) { e.classList.add('r128-rl'); n++; }
    });
  }
  // ---------- card pagers (14, 33, 34): a row of tiles / KPIs becomes one-at-a-time swipe cards with a peek and dots ----------
  function pagers() {
    if (!phone()) return; var seen = [];
    D.querySelectorAll('#dashView .db-tile,#analyticsView .an-k,#lostView .ld-tile').forEach(function (t) { var p = t.parentElement; if (p && seen.indexOf(p) < 0) seen.push(p); });
    seen.forEach(function (p) { if (p.children.length >= 3 && !p.classList.contains('r128-pg')) p.classList.add('r128-pg'); });   // no dots here: adding a node inside the Dashboard makes its own re-draw loop run again and again (the next card peeking in is the hint)
    // deals board: one page per stage (the stage you swipe to), vertical list inside
    var bd = D.querySelector('#dealsView .cm-board'); if (bd && !bd.classList.contains('r128-pg')) { bd.classList.add('r128-pg', 'r128-board'); var dots = el('div', 'r128-dots'); bd.insertAdjacentElement('beforebegin', dots); var upd2 = function () { var vis = Array.prototype.filter.call(bd.children, function (c) { return c.offsetWidth > 0; }), i = 0; vis.forEach(function (c, k) { if (c.offsetLeft - bd.scrollLeft < bd.clientWidth / 2 && c.offsetLeft + c.offsetWidth - bd.scrollLeft > bd.clientWidth / 2) i = k; }); dots.innerHTML = vis.map(function (c, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join(''); }; bd.addEventListener('scroll', function () { clearTimeout(bd.__t); bd.__t = setTimeout(upd2, 60); }, { passive: true }); upd2();
      // one fixed card that fits the screen; cards scroll inside it
      var fit = function () { if (!bd.offsetParent) return; var vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight, nb = 0; Array.prototype.forEach.call(D.querySelectorAll('#dock49'), function (n) { var r = n.getBoundingClientRect(); if (r.top > vh / 2 && r.height) nb = Math.max(nb, vh - r.top); }); var top = bd.getBoundingClientRect().top; var h = Math.max(220, Math.floor(vh - top - nb - 12)); if (Math.abs((bd.__h || 0) - h) > 1) { bd.__h = h; bd.style.setProperty('--r128-bh', h + 'px'); } };
      window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { setTimeout(fit, 200); }); setInterval(fit, 700); fit(); }
  }
  // ---------- Tasks: two rows (18) ----------
  function tasks() {
    if (!phone()) return; var v = $('tasksView'), bar = v && v.querySelector('.tk-bar'); if (!bar) return;
    v.querySelectorAll('button').forEach(function (b) { var t = b.textContent.trim(); if (/^(Select|Scan entries)$/.test(t)) b.classList.add('r128-more-i'); });
    ['.r88-calbtn', '.r88-focbtn', '.r86-morebtn'].forEach(function (s) { var b = bar.querySelector(s); if (b) b.classList.add('r128-more-i'); });
    if (!$('r128TkMore')) { var m = el('button', 'r128-tkmore', '⋯'); m.id = 'r128TkMore'; m.type = 'button'; m.setAttribute('aria-label', 'More options'); m.addEventListener('click', function () { v.classList.toggle('r128-tkopen'); hap(6); }); bar.appendChild(m); }
  }
  // ---------- Settings: grouped list with a search box (23) ----------
  function settings() {
    if (!phone()) return; var cards = D.querySelector('.st6-main .r86-cards'); if (!cards || cards.__r128) return; cards.__r128 = 1;
    var s = el('input', 'r128-ssearch'); s.type = 'search'; s.placeholder = 'Search settings'; s.setAttribute('aria-label', 'Search settings'); cards.parentNode.insertBefore(s, cards);
    s.addEventListener('input', function () { var q = s.value.trim().toLowerCase(); cards.querySelectorAll('.r86-card').forEach(function (c) { var hit = !q || c.textContent.toLowerCase().indexOf(q) >= 0; c.style.display = hit ? '' : 'none'; if (q && hit) c.classList.add('r128-o'); }); });
    cards.addEventListener('click', function (e) { var h = e.target.closest('h5,h4'); if (!h) return; var c = h.closest('.r86-card'); if (c) { c.classList.toggle('r128-o'); hap(6); } });
    cards.querySelectorAll('.r86-card').forEach(function (c) { c.classList.add('r128-acc'); });
  }
  new MutationObserver(function () { if (!phone()) return; var c = D.querySelector('.st6-main .r86-cards'); if (c) { c.querySelectorAll('.r86-card:not(.r128-acc)').forEach(function (x) { x.classList.add('r128-acc'); }); } }).observe(D.body, { childList: true, subtree: true });
  // ---------- Dashboard: Today first, the week folded (24) ----------
  var dashDone = false;
  function dash() {}   // (Today is made the first tab in the section switch below, before the page is drawn – no click, no second draw)
  // ---------- header shrinks on scroll (11, 40) ----------
  function scrollWatch() { var y = window.scrollY || 0; D.querySelectorAll('#frames > *').forEach(function (n) { y = Math.max(y, n.scrollTop || 0); }); var on = y > 40; if (on !== H.hasAttribute('data-r128sc')) { if (on) H.setAttribute('data-r128sc', '1'); else H.removeAttribute('data-r128sc'); } }
  window.addEventListener('scroll', scrollWatch, { passive: true, capture: true });
  // ---------- section order, swipe between sections (29), edge swipe = back (27), pull down at the top = search (11), focus mode (41) ----------
  var ORDER = ['day', 'dashboard', 'dealboard', 'tasks'], hist = [], curSec = null;
  function sec() { try { return window.current || 'day'; } catch (e) { return 'day'; } }
  var origShow = null;
  function wrapShow() {
    if (origShow || typeof window.hubShow !== 'function') return; origShow = window.hubShow;
    window.hubShow = function (w) { if (w === 'dashboard' && !dashDone && phone()) { dashDone = true; try { if (localStorage.getItem('hub_r83_dtab') == null) localStorage.setItem('hub_r83_dtab', 'today'); } catch (e) {} } var from = sec(); if (w !== from) { hist.push(from); if (hist.length > 12) hist.shift(); var a = ORDER.indexOf(from), b = ORDER.indexOf(w), dir = (a >= 0 && b >= 0) ? (b > a ? 'l' : 'r') : ''; var r = origShow.apply(this, arguments); if (dir && phone()) { var t = $('frames'); if (t) { t.classList.remove('r128-sl-l', 'r128-sl-r'); void t.offsetWidth; t.classList.add('r128-sl-' + dir); } } return r; } return origShow.apply(this, arguments); };
  }
  var tx = 0, ty = 0, tt = 0, tEdge = false, tPull = false;
  D.addEventListener('touchstart', function (e) { if (!phone() || e.touches.length !== 1) return; var t = e.touches[0]; tx = t.clientX; ty = t.clientY; tt = Date.now(); tEdge = tx < 22; tPull = (window.scrollY || 0) === 0 && ty < 140; }, { passive: true });
  D.addEventListener('touchend', function (e) {
    if (!phone() || !tt) return; var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty, dt = Date.now() - tt; tt = 0;
    if (dt > 800) return; var tg = e.target;
    if (tPull && dy > 110 && Math.abs(dx) < 50 && sec() !== 'day' && !tg.closest('input,textarea,select')) { var v = D.querySelector('#frames > :not([style*="display: none"])'); if (v && (v.scrollTop || 0) === 0) { try { window.hubSearch && window.hubSearch.open(); hap(8); } catch (x) {} return; } }
    if (Math.abs(dx) < 90 || Math.abs(dy) > 50) return;
    if (tEdge && dx > 0) { var p = hist.pop(); if (p && p !== sec()) { origShow ? origShow(p) : window.hubShow(p); hap(8); } return; }   // swipe back
    if (tg.closest('input,textarea,select,.r128-pg,.cm-board,.tc-tbl,.r128-pager-bar,#r128Pager,#fDay,.tc-ov,.tp-ov,.r100-ov,#dock49,#noticeBar,.qa-panel')) return;
    // not inside anything that scrolls sideways: the next / previous section
    for (var n = tg; n && n !== D.body; n = n.parentElement) { var c = getComputedStyle(n); if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 4) return; }
    var i = ORDER.indexOf(sec()); if (i < 0) return; var j = dx < 0 ? i + 1 : i - 1; if (j < 0 || j >= ORDER.length) return; (origShow || window.hubShow)(ORDER[j]); hap(8);
  }, { passive: true });
  // Deals: a swipe past the first / last stage page goes to the next / previous pipeline
  D.addEventListener('touchend', function (e) {
    var bd = e.target.closest && e.target.closest('.cm-board'); if (!bd || !phone()) return; var t = e.changedTouches[0], dx = t.clientX - tx; if (Math.abs(dx) < 70) return;
    var atEnd = bd.scrollLeft + bd.clientWidth >= bd.scrollWidth - 4, atStart = bd.scrollLeft <= 2, btns = Array.prototype.slice.call(D.querySelectorAll('#dealsView .tc-seg:first-of-type [data-a="pipe"]')), i = btns.findIndex(function (b) { return b.classList.contains('on'); });
    if (dx < 0 && atEnd && i >= 0 && i < btns.length - 1) btns[i + 1].click(); else if (dx > 0 && atStart && i > 0) btns[i - 1].click();
  }, { passive: true });
  // pop-ups as bottom sheets: drag from the top of the sheet downwards to close it
  var sy0 = 0, sheetEl = null;
  D.addEventListener('touchstart', function (e) { sheetEl = null; if (!phone() || e.touches.length !== 1) return; var m = e.target.closest && e.target.closest('.tc-modal'); if (!m) return; var r = m.getBoundingClientRect(), y = e.touches[0].clientY; if (y - r.top < 56) { sheetEl = m; sy0 = y; } }, { passive: true });
  D.addEventListener('touchend', function (e) { if (!sheetEl) return; var dy = e.changedTouches[0].clientY - sy0, m = sheetEl; sheetEl = null; if (dy > 90) { var x = m.querySelector('[data-x],.tc-x,[aria-label="Close"]'); if (x) x.click(); else { var o = m.closest('.tc-ov'); if (o) o.remove(); } hap(8); } }, { passive: true });
  var fb = null;
  function focusBtn() {
    if (!phone()) { if (fb) { fb.remove(); fb = null; } if (H.classList.contains('r128-focus')) H.classList.remove('r128-focus'); return; }
    if (!fb) { fb = el('button', 'r128-focusbtn', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'); fb.id = 'r128Focus'; fb.type = 'button'; fb.setAttribute('aria-label', 'Focus mode'); fb.addEventListener('click', function () { var on = H.classList.toggle('r128-focus'); fb.setAttribute('aria-pressed', on ? 'true' : 'false'); hap(8); }); D.body.appendChild(fb); }
  }
  // ---------- share target + shortcut: ?url=…&text=… / ?go=quick&type=tasks ----------
  setTimeout(function () {
    try {
      var q = new URLSearchParams(location.search), u = q.get('url') || '', tx2 = q.get('text') || '', ti = q.get('title') || '', ty2 = q.get('type'); if (!u && !tx2 && !ti && !ty2) return;
      var raw = [u, tx2, ti].join(' '), m = /https?:\/\/\S+/.exec(raw), link = m ? m[0].replace(/[)\].,;]+$/, '') : '';
      if (link && window.hubLink) link = window.hubLink.clean(link); var name = (ti || tx2).replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!link && !ty2) return; window.hubShow('day');
      setTimeout(function () { var w = $('fDay').contentWindow, d = w.document, tab = d.getElementById('qaTab'); if (tab) tab.click(); setTimeout(function () { var t = d.querySelector('#qaTypes [data-type="' + (ty2 || 'tasks') + '"]'); if (t) t.click(); setTimeout(function () { var f = d.getElementById('qaForm'); if (!f) return; function set(n, v) { var x = f.querySelector('[data-f="' + n + '"]'); if (x && v) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); } } set('number', link); if (name && !/^(https?:)/.test(name)) set('deal', name); }, 250); }, 250); }, 900);
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    } catch (e) {}
  }, 2600);
  var tmr = 0; function later() { clearTimeout(tmr); tmr = setTimeout(function () { try { mark(); dock(); notices(); labels(); pagers(); tasks(); settings(); dash(); focusBtn(); wrapShow(); } catch (e) {} }, 150); }
  new MutationObserver(later).observe(D.body, { childList: true, subtree: true }); setInterval(later, 2500); later();
  }
  // nothing of this runs on a computer-sized window (its observers and timers would only add work); it starts if the window becomes phone-sized
  var pm = null; try { pm = matchMedia('(max-width:820px)'); } catch (e) {}
  if (pm && pm.matches) main(); else window.addEventListener('resize', function once() { if (pm && pm.matches) { window.removeEventListener('resize', once); main(); } });
})();

;
// ===== Round 154: shared pool – deal names + HubSpot links + autofill phrases shared between accounts the owner invites =====
// Only these three things are shared. Never contact data: names / phrases with an e-mail or a run of 7+ digits are dropped on the way out AND on the way in.
(function () {
  'use strict';
  var D = document, KEY = 'hub_r154_pool', MAXN = 20000, MAXP = 1500, busy = false, msg = '';
  // R169: admin (the owner of a pool) sees who signed up. The list lives ONLY in memory (e-mails are never written to storage).
  var adm = null, admAt = 0, admBusy = false, ppl = null, pplOpen = false, pplQ = '', pplBusy = false;
  function $(i) { return D.getElementById(i); }
  function load() { var c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} c.names = Array.isArray(c.names) ? c.names : []; c.phrases = Array.isArray(c.phrases) ? c.phrases : []; return c; }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bad(s) { return /@/.test(s) || /\d{7,}/.test(s.replace(/[\s().+-]/g, '')) || /\b(?:https?:|www\.)/i.test(s); }
  function cleanName(s) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length >= 2 && s.length <= 80 && !bad(s) ? s : ''; }
  function cleanPhrase(s) { s = String(s == null ? '' : s).replace(/[ \t]+/g, ' ').trim(); return s.length >= 3 && s.length <= 160 && !bad(s) ? s : ''; }
  function cleanStage(s) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length >= 2 && s.length <= 30 && !bad(s) ? s : ''; }
  function cleanLink(s) { s = String(s == null ? '' : s).trim(); return /^https?:\/\/[^\s"<>]+$/i.test(s) && s.length <= 300 ? s : ''; }
  function nk(n) { return String(n).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function lk(l) { try { return window.hubLink && window.hubLink.key ? String(window.hubLink.key(l) || l) : String(l); } catch (e) { return String(l); } }
  // union by deal name (a link is filled in when only one side has it)
  function mergeNames(a, b) {
    var m = {}, out = [];
    [a, b].forEach(function (L) { (L || []).forEach(function (x) {
      var n = cleanName(x && x[0]); if (!n) return; var k = nk(n); if (!k) return; var l = cleanLink(x[1]), st = cleanStage(x[2]), ts = Number(x[3]) || 0; var cur = m[k];
      if (!cur) { cur = m[k] = [n, l, st, ts]; out.push(cur); return; }
      if (!cur[1] && l) cur[1] = l;
      if (st && (!cur[2] || ts > cur[3])) { cur[2] = st; cur[3] = ts; }   // R157: the most recent stage wins
    }); });
    return out.map(function (x) { return x[2] ? x : (x[1] ? [x[0], x[1]] : [x[0], '']); });
  }
  function mergePhrases(a, b) { var seen = {}, out = []; [a, b].forEach(function (L) { (L || []).forEach(function (t) { var p = cleanPhrase(t); if (!p) return; var k = p.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push(p); }); }); return out; }
  function localNames() {
    var out = [];
    try { (window.hubDeals.deals().list || []).forEach(function (d) { if (d && d.name) out.push([d.name, (d.links || [])[0] || '', d.stage || '', Number(d.ts) || 0]); }); } catch (e) {}
    return out;
  }
  function localPhrases() { try { return window.SmartText ? window.SmartText.phrases() : []; } catch (e) { return []; } }
  function hc() { return window.hubCloud; }
  function ready() { return hc() && hc().http && hc().signedIn && hc().signedIn(); }
  async function rows(pid) { var a = (await hc().http('/rest/v1/pool_kv?pool_id=eq.' + pid + '&select=key,value,version')) || [], o = {}; a.forEach(function (r) { o[r.key] = r; }); return o; }
  function parse(r) { try { var j = JSON.parse(r.value); return Array.isArray(j) ? j : []; } catch (e) { return []; } }
  async function push(pid, key, list, row) {
    var val = JSON.stringify(list);
    if (row) { var a = await hc().http('/rest/v1/pool_kv?pool_id=eq.' + pid + '&key=eq.' + key + '&version=eq.' + row.version, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { value: val } }); return !!(a && a[0]); }
    try { await hc().http('/rest/v1/pool_kv', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { pool_id: pid, key: key, value: val } }); return true; } catch (e) { if (e.status === 409) return false; throw e; }
  }
  // R188: an account the admin added (or that signed up while "automatic" is on) never pressed Create / Join, so it did not know its pool: look it up (own membership row only), also notice a removal
  async function discover() {
    if (!ready()) return false;
    try {
      var a = await hc().http('/rest/v1/pool_members?select=pool_id,created_at&order=created_at.asc&limit=1');
      if (!Array.isArray(a)) return false;
      var c = load(), pid = a[0] && a[0].pool_id ? String(a[0].pool_id) : '';
      c.dAt = Date.now();
      if (pid && pid !== c.pid) { c.pid = pid; c.names = []; c.phrases = []; c.last = 0; c.err = ''; c.code = ''; save(c); paint(); return true; }
      if (!pid && c.pid) { c = { names: [], phrases: [], dAt: Date.now() }; save(c); paint(); return false; }
      save(c);
    } catch (e) {}
    return false;
  }
  async function sync(manual) {
    var c = load(); if (busy || !ready()) return false;
    if (!c.pid || Date.now() - (c.dAt || 0) > 600000) { await discover(); c = load(); }
    if (!c.pid) return false; busy = true;
    try {
      for (var tries = 0; tries < 3; tries++) {
        var R = await rows(c.pid), ok = true;
        var rn = parse(R.names || { value: '[]' });   // R157: Smart text is never shared
        var names = mergeNames(rn, localNames()).slice(0, MAXN);
        if (JSON.stringify(names) !== JSON.stringify(mergeNames(rn, []))) ok = (await push(c.pid, 'names', names, R.names)) && ok;
        if (ok) { c.names = names; c.phrases = []; c.last = Date.now(); c.err = ''; save(c); msg = manual ? 'Synced.' : msg; return true; }
      }
      c.err = 'Busy, try again'; save(c); return false;
    } catch (e) { c.err = e && e.offline ? 'Offline' : (e && e.status === 404 ? 'Run schema_pool.sql in Supabase first' : String((e && e.message) || e).slice(0, 80)); save(c); return false; }
    finally { busy = false; paint(); }
  }
  async function rpc(name, body) { return hc().http('/rest/v1/rpc/' + name, { method: 'POST', body: body || {} }); }
  async function act(a, val) {
    var c = load();
    try {
      if (a === 'create') { var id = await rpc('pool_ensure'); c.pid = String(id).replace(/"/g, ''); save(c); msg = 'Pool ready.'; await sync(true); }
      else if (a === 'invite') { if (!c.pid) { var id2 = await rpc('pool_ensure'); c.pid = String(id2).replace(/"/g, ''); save(c); } var code = await rpc('pool_invite'); c.code = String(code).replace(/"/g, ''); c.codeAt = Date.now(); save(c); msg = 'Code ready (one use, 7 days).'; }
      else if (a === 'join') { var code2 = String(val || '').trim(); if (!code2) { msg = 'Paste the code first.'; paint(); return; } var jid = await rpc('pool_join', { c: code2 }); c.pid = String(jid).replace(/"/g, ''); c.names = []; c.phrases = []; save(c); msg = 'Joined.'; await sync(true); }
      else if (a === 'leave') { await rpc('pool_leave'); c = { names: [], phrases: [] }; save(c); msg = 'You left the pool.'; }
      else if (a === 'sync') { await sync(true); }
      else if (a === 'people') { pplOpen = !pplOpen; if (pplOpen) await loadPeople(); }
      else if (a === 'padd' || a === 'prem') { var r = await rpc(a === 'padd' ? 'pool_admin_add' : 'pool_admin_remove', { u: val }); if (ppl) ppl.forEach(function (x) { if (x.user_id === val) x.in_pool = a === 'padd'; }); msg = a === 'padd' ? 'Added to the pool.' : 'Removed from the pool.'; adm = null; admState(true); }
      else if (a === 'pauto') { var on = !(adm && adm.auto); await rpc('pool_admin_auto', { on_: on }); if (adm) adm.auto = on; msg = on ? 'New sign-ups now join the pool automatically.' : 'New sign-ups no longer join automatically.'; }
    } catch (e) { msg = e && e.status === 404 ? 'Run schema_pool.sql in Supabase first.' : e && e.offline ? 'Offline.' : String((e && e.message) || e).slice(0, 100); }
    paint();
  }
  async function admState(force) {
    if (!ready() || admBusy) return adm; if (!force && adm && Date.now() - admAt < 60000) return adm;
    admBusy = true; try { var r = await rpc('pool_admin_state'); adm = (r && typeof r === 'object') ? r : { admin: false }; } catch (e) { adm = { admin: false }; } admBusy = false; admAt = Date.now(); paint(); return adm;
  }
  async function loadPeople() {
    pplBusy = true; paint();
    try { var a = await rpc('pool_admin_users'); ppl = Array.isArray(a) ? a : []; msg = ''; } catch (e) { ppl = []; msg = e && e.status === 404 ? 'Run schema_pool.sql again in Supabase first (the admin part is new).' : String((e && e.message) || e).slice(0, 100); }
    pplBusy = false; paint();
  }
  function ago(t) { if (!t) return 'never'; var d = Math.round((Date.now() - new Date(t).getTime()) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; }
  function peopleHtml() {
    if (!adm || !adm.admin) return '';
    var h = '<div class="st6-d" style="margin:12px 0 4px">You are the admin. ' + (adm.members || 0) + ' in the pool · ' + (adm.users || 0) + ' accounts signed up</div>' +
      '<div class="r101-days"><button type="button" data-r154="pauto" class="' + (adm.auto ? 'on' : '') + '">Add new sign-ups automatically: ' + (adm.auto ? 'on' : 'off') + '</button><button type="button" data-r154="people" class="' + (pplOpen ? 'on' : '') + '">' + (pplOpen ? 'Hide people' : 'Manage people') + '</button></div>';
    if (!pplOpen) return h;
    if (pplBusy && !ppl) return h + '<p class="st6-d">Loading…</p>';
    var q = pplQ.toLowerCase(), L = (ppl || []).filter(function (x) { return !q || String(x.email || '').toLowerCase().indexOf(q) >= 0; });
    h += '<input id="r169Q" type="text" autocomplete="off" spellcheck="false" placeholder="Search people" value="' + esc(pplQ) + '" style="width:100%;box-sizing:border-box;margin:8px 0 6px;background:transparent;color:inherit;border:0;padding:8px 10px;border-radius:10px;font:inherit">';
    h += '<div class="r169-ppl" style="display:flex;flex-direction:column;gap:6px;max-height:340px;overflow:auto">' + (L.length ? L.map(function (x) {
      var me = x.role === 'owner';
      return '<div class="r169-p" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 4px"><div style="flex:1 1 150px;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.email || '(no e-mail)') + '</b><small class="st6-d">signed up ' + esc(ago(x.created_at)) + ' · seen ' + esc(ago(x.last_sign_in_at)) + (x.in_pool ? ' · in the pool' : '') + '</small></div>' +
        (me ? '<span class="st6-d">admin</span>' : x.in_pool ? '<button type="button" data-r154="prem" data-u="' + esc(x.user_id) + '">Remove</button>' : '<button type="button" data-r154="padd" data-u="' + esc(x.user_id) + '">Add to pool</button>') + '</div>';
    }).join('') : '<p class="st6-d">Nobody found.</p>') + '</div>';
    return h;
  }
  function cardHtml() {
    var c = load(), si = ready(), h = '<h5>Shared pool</h5><p class="st6-d">Deal names, HubSpot links and deal stages shared with accounts you invite. Your Smart text, your Day End and everything else stays private. No phone numbers or e-mails are ever shared.</p>';
    if (!si) return h + '<p class="st6-d">Sign in to the cloud first.</p>';
    if (!c.pid) h += '<div class="r101-days" style="margin-top:8px"><button type="button" data-r154="create">Create shared pool</button></div><div class="st6-d" style="margin:10px 0 4px">Or join with a code</div>';
    else h += '<p class="st6-d">Shared: <b>' + c.names.length + '</b> deal names' + (c.last ? ' · synced ' + esc(new Date(c.last).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : '') + (c.err ? ' · ' + esc(c.err) : '') + '</p><div class="r101-days" style="margin-top:8px"><button type="button" data-r154="sync">Sync now</button><button type="button" data-r154="invite">New invite code</button><button type="button" data-r154="leave">Leave pool</button></div>' + (c.code ? '<p class="st6-d" style="margin-top:8px">Invite code: <b id="r154Code" style="letter-spacing:.12em;user-select:all">' + esc(c.code) + '</b> <button type="button" data-r154="copy">Copy</button></p>' : '') + '<div class="st6-d" style="margin:10px 0 4px">Join another pool with a code</div>';
    h += '<div class="r101-days"><input id="r154In" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code" style="min-width:0;flex:1 1 120px;background:transparent;color:inherit;border:0;padding:8px 10px;border-radius:10px;font:inherit"><button type="button" data-r154="join">Join</button></div>';
    return h + (c.pid ? peopleHtml() : '') + (msg ? '<p class="st6-d" style="margin-top:8px">' + esc(msg) + '</p>' : '');
  }
  function paint() { var c = $('r154Card'); if (!c) return; var inp = $('r154In'), keep = inp ? inp.value : '', foc = inp && D.activeElement === inp, q0 = $('r169Q'), qf = q0 && D.activeElement === q0, qs = q0 ? q0.selectionStart : 0; c.innerHTML = cardHtml(); inp = $('r154In'); if (inp) { inp.value = keep; if (foc) inp.focus(); } q0 = $('r169Q'); if (q0 && qf) { q0.focus(); try { q0.setSelectionRange(qs, qs); } catch (e) {} } }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r154Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r154Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r154]'); if (!b) return; var a = b.getAttribute('data-r154'); e.preventDefault();
    if (a === 'copy') { var t = (load().code || ''); try { navigator.clipboard.writeText(t); msg = 'Copied.'; } catch (x) { msg = 'Select the code and copy it.'; } paint(); return; }
    act(a, a === 'join' ? ($('r154In') || {}).value : b.getAttribute('data-u') || '');
  }, true);
  D.addEventListener('input', function (e) { if (e.target && e.target.id === 'r169Q') { pplQ = e.target.value; paint(); } }, true);
  setInterval(function () { if (!D.hidden) { place(); if ($('r154Card') && load().pid && ready() && (!adm || Date.now() - admAt > 60000)) admState(); } }, 1200);
  setTimeout(function () { sync(false); }, 8000);   // R157: pulls the shared names even if this account has typed nothing yet
  setInterval(function () { var c = load(); if (c.pid && !D.hidden && Date.now() - (c.last || 0) > 120000) sync(false); }, 30000);
  function touch() { var c = load(); if (c.pid && Date.now() - (c.last || 0) > 60000) sync(false); }
  setInterval(function () { if (!D.hidden) sync(false); }, 300000);
  // used by Day End / Quick Add autofill: shared names that are not already deals
  function entries() { return load().names.map(function (x) { return { name: x[0], links: x[1] ? [x[1]] : [], key: 'pool:' + nk(x[0]), ts: 0, pool: 1, stage: x[2] || '' }; }); }
  window.hubPool = { discover: discover, admin: function () { return adm; }, people: function () { return ppl; }, touch: touch, entries: entries, sync: sync, act: act, cfg: load, clean: { name: cleanName, phrase: cleanPhrase, link: cleanLink }, mergeNames: mergeNames };
})();

;
// R156: Settings cards - icon on each card head, five labelled groups (order by CSS, cards are never moved)
(function () {
  'use strict';
  var D = document, G = ['Look and comfort', 'Sync and data', 'Day End and tasks', 'Reminders and days', 'Privacy and help', 'More'];
  var M = {
    'Look': [0, '◐'], r117Look: [0, '✦'], r128Card: [0, '☾'],
    'Sync & backup': [1, '⇄'], r115Card: [1, '⛨'], r141Card: [1, '▤'], r106Card: [1, '▥'], r88Del: [1, '⌫'], r88Undo: [1, '↶'], r154Card: [1, '◎'],
    'Day End': [2, '☰'], r137Card: [2, '☑'], r138Card: [2, '↻'], r103Day: [2, '⇆'], r126Card: [2, '▲'],
    'Reminders': [3, '◔'], r105Card: [3, '◔'], r101Off: [3, '○'],
    'Privacy': [4, '⛨'], r88Help: [4, '?']
  };
  function run() {
    var wrap = D.querySelector('.st6-main .r86-cards'); if (!wrap) return;
    var cards = wrap.querySelectorAll('.r86-card'), used = {}, idx = 0;
    cards.forEach(function (c) {
      var h = c.querySelector(':scope>h5'); if (!h) return;
      var k = c.id && M[c.id] ? c.id : h.textContent.trim(), m = M[k] || [5, ''];
      idx++;
      if (c.getAttribute('data-r156') !== String(m[0])) { c.setAttribute('data-r156', m[0]); c.style.order = String(m[0] * 100 + idx); }
      if (m[1] && h.getAttribute('data-ic') !== m[1]) h.setAttribute('data-ic', m[1]);
      used[m[0]] = 1;
    });
    Object.keys(used).forEach(function (g) {
      var e = wrap.querySelector('.r156-gh[data-g="' + g + '"]');
      if (!e) { e = D.createElement('div'); e.className = 'r156-gh'; e.setAttribute('data-g', g); e.textContent = G[g]; wrap.appendChild(e); }
      var first = 1e9; wrap.querySelectorAll('.r86-card[data-r156="' + g + '"]').forEach(function (c) { first = Math.min(first, parseInt(c.style.order, 10) || 1e9); });
      var o = String(first - 1); if (e.style.order !== o) e.style.order = o;
    });
  }
  var t = 0; function soon() { if (t) return; t = setTimeout(function () { t = 0; try { run(); } catch (e) {} }, 300); }
  new MutationObserver(soon).observe(D.body, { childList: true, subtree: true });
  D.addEventListener('input', function (e) { var s = e.target; if (s && s.closest && s.closest('.st6-main') && s.type === 'search' || (s && s.closest && s.closest('.st6-main') && s.tagName === 'INPUT' && s.type === 'text')) D.documentElement.classList.toggle('r156-q', !!String(s.value || '').trim()); }, true);
  soon();
})();

;
// ===== Round 167: docked side menu (PC) – the navigation drawer stays open on the left, can fold to an icon rail, switch in Tools =====
(function () {
  'use strict';
  if (window.__hubR167) return; window.__hubR167 = true;
  var KEY = 'hub_r167_side', MINW = 821;
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var cfg = Object.assign({ on: 1, rail: 0 }, load());
  function want() { return !!cfg.on && window.innerWidth >= MINW; }
  var tries = 0, docked = false, auto = 0, hold = 0;
  function railNow() { return !!(cfg.rail || auto); }
  function apply() {
    var b = document.body, dr = document.getElementById('navDrawer'), root = document.documentElement;
    if (!b) return;
    if (want()) {
      if (!dr || !window.hubNav) { if (++tries < 80) setTimeout(apply, 150); return; }
      b.classList.add('r167-dock'); b.classList.toggle('r167-rail', railNow()); root.style.setProperty('--r167-w', railNow() ? '64px' : '236px');
      dr.classList.add('open'); docked = true;
      try { window.hubNav.refresh(); } catch (e) {}
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    } else if (docked || b.classList.contains('r167-dock')) {
      b.classList.remove('r167-dock', 'r167-rail'); root.style.removeProperty('--r167-w'); docked = false;
      if (dr) dr.classList.remove('open');
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var w = want(); if (w !== docked) apply(); }, 120); });
  function toggle() { if (auto) { auto = 0; hold = 1; apply(); return; } cfg.rail = cfg.rail ? 0 : 1; save(cfg); apply(); }
  // R168: a Quick Add panel opening on a half-width window folds the menu to the icon rail so the page keeps room, and opens it again afterwards
  function qaOpen() {
    try { if (document.querySelector('.ld-qa.open')) return true; var f = document.getElementById('fDay'), d = f && f.contentDocument, p = d && d.getElementById('qaPanel'); if (p && p.classList.contains('open')) return true; if (f && f.classList.contains('qa-sheet')) return true; } catch (e) {}
    return false;
  }
  setInterval(function () {
    if (!docked || cfg.rail) { if (auto) { auto = 0; apply(); } return; }
    var o = qaOpen(); if (!o) hold = 0;
    var a = o && !hold && window.innerWidth < 1400 ? 1 : 0;
    if (a !== auto) { auto = a; apply(); }
  }, 250);
  function setOn(v) { cfg.on = v ? 1 : 0; save(cfg); apply(); }
  window.hubR167 = { toggle: toggle, on: setOn, state: function () { return { on: !!cfg.on, rail: railNow(), docked: docked, auto: !!auto }; }, dock: apply };
  window.hubToolsItems = window.hubToolsItems || [];
  window.hubToolsItems.push({ label: 'Side menu: ' + (cfg.on ? 'turn off' : 'turn on'), icon: '▤', fn: function () { setOn(!cfg.on); try { location.reload(); } catch (e) {} } });
  window.addEventListener('load', function () { setTimeout(apply, 700); setTimeout(apply, 1900); });
})();

;
// ===== Round 172: a button at the top bar that folds / opens the docked side menu (same action as « at the bottom of the menu) =====
(function () {
  'use strict';
  if (window.__hubR172) return; window.__hubR172 = true;
  var D = document, ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path class="r172-a" d="M12.5 7l-5 5 5 5M18 7l-5 5 5 5"/></svg>';
  var tries = 0;
  function st() { try { return window.hubR167 ? window.hubR167.state() : null; } catch (e) { return null; } }
  function upd() {
    var b = D.getElementById('r172Side'); if (!b) return; var s = st(), rail = !!(s && s.rail);
    b.setAttribute('aria-pressed', rail ? 'false' : 'true'); b.title = rail ? 'Open the side menu' : 'Close the side menu'; b.setAttribute('aria-label', b.title);
    b.classList.toggle('r172-rail', rail);
  }
  function mk() {
    var bar = D.getElementById('bar'); if (!bar) { if (++tries < 60) setTimeout(mk, 250); return; }
    if (D.getElementById('r172Side')) return;
    var b = D.createElement('button'); b.type = 'button'; b.id = 'r172Side'; b.innerHTML = ICON;
    b.addEventListener('click', function (e) { e.preventDefault(); try { window.hubR167.toggle(); } catch (x) {} setTimeout(upd, 30); setTimeout(upd, 400); });
    bar.insertBefore(b, bar.firstChild); upd();
  }
  // R173: the nearer the pointer, the brighter the little glow (0..1 in --r173p); invisible icon until hovered
  var raf = 0, px = 0, py = 0;
  function prox() {
    raf = 0; var b = D.getElementById('r172Side'); if (!b || b.offsetParent === null) return;
    var r = b.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.sqrt(dx * dx + dy * dy), v = Math.max(0, Math.min(1, 1 - d / 160));
    b.style.setProperty('--r173p', v.toFixed(2));
  }
  D.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(prox); }, { passive: true });
  // R173: only the scroll bar of the area that is moving shows (the rest stay hidden even while another area scrolls)
  function bindSb(d) {
    if (!d || d.__r173sb) return; d.__r173sb = 1; var T = new WeakMap();
    d.addEventListener('scroll', function (e) {
      var t = e.target; if (!t) return; if (t.nodeType === 9) t = t.documentElement; if (!t.setAttribute) return;
      if (!t.hasAttribute('data-r173s')) t.setAttribute('data-r173s', '1');
      clearTimeout(T.get(t)); T.set(t, setTimeout(function () { t.removeAttribute('data-r173s'); }, 900));
    }, true);
  }
  function bindAll() { bindSb(D); try { [].forEach.call(D.querySelectorAll('iframe'), function (f) { try { bindSb(f.contentDocument); } catch (e) {} }); } catch (e) {} }
  bindAll(); setInterval(bindAll, 2500);
  // R174: glow pulses that repaint box-shadows forever (they cost the most frames): let them pulse a few times, then rest
  var PUL = { r152pu: 1, r91Pulse: 1, r100Pulse: 1, badgePulse: 1, pulseDot: 1 };
  function calmPulses() {
    if (D.hidden) return;
    [D].concat([].map.call(D.querySelectorAll('iframe'), function (f) { try { return f.contentDocument; } catch (e) { return null; } })).forEach(function (d) {
      if (!d || !d.getAnimations) return;
      try { d.getAnimations({ subtree: true }).forEach(function (a) { if (PUL[a.animationName] && a.effect && a.effect.getTiming().iterations === Infinity) a.effect.updateTiming({ iterations: 4 }); }); } catch (e) {}
    });
  }
  setInterval(calmPulses, 6000); setTimeout(calmPulses, 3000);
  mk(); window.addEventListener('load', function () { setTimeout(mk, 400); });
  window.addEventListener('resize', function () { setTimeout(upd, 60); });
  setInterval(function () { if (D.body && D.body.classList.contains('r167-dock') && !D.hidden) upd(); }, 1000);
  window.hubR172 = { update: upd };
})();

;
// ===== Round 165: Reports section – report types, any day or period, saved reports, export (Excel / CSV / PDF / copy / print) =====
(function () {
  'use strict';
  if (window.__hubR165) return; window.__hubR165 = true;
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var SK = 'hub_r165_saved', CK = 'hub_r165_cur';
  var PER = [['today', 'Today'], ['yesterday', 'Yesterday'], ['7', '7 days'], ['30', '30 days'], ['month', 'This month'], ['lastmonth', 'Last month'], ['year', 'This year'], ['all', 'All time'], ['custom', 'Custom']];
  var GRP = [['day', 'By day'], ['week', 'By week'], ['month', 'By month']];
  var V = Object.assign({ type: 'daily', per: '7', from: '', to: '', g: 'day', pg: 'weekday', inc: 'tcwko', tt: 1, dk: '', dq: '', rq: '' }, ls(CK, {}));
  var sid = '', last = null, T = {};

  function dAdd(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function rangeOf(per, f, t) {
    var n = new Date(), T0 = ymd(n), a = '', b = '', lb = '';
    if (per === 'today') { a = b = T0; lb = 'Today'; }
    else if (per === 'yesterday') { a = b = ymd(dAdd(n, -1)); lb = 'Yesterday'; }
    else if (per === '7' || per === '30') { a = ymd(dAdd(n, 1 - (+per))); b = T0; lb = 'Last ' + per + ' days'; }
    else if (per === 'month') { a = T0.slice(0, 8) + '01'; b = T0; lb = n.toLocaleString('en', { month: 'long', year: 'numeric' }); }
    else if (per === 'lastmonth') { var lm = new Date(n.getFullYear(), n.getMonth() - 1, 1); a = ymd(lm); b = ymd(new Date(n.getFullYear(), n.getMonth(), 0)); lb = lm.toLocaleString('en', { month: 'long', year: 'numeric' }); }
    else if (per === 'year') { a = n.getFullYear() + '-01-01'; b = T0; lb = String(n.getFullYear()); }
    else if (per === 'custom') { a = f || ''; b = t || ''; if (a && b && a > b) { var z = a; a = b; b = z; } lb = a && b ? (a === b ? a : a + ' to ' + b) : (a ? 'From ' + a : (b ? 'Until ' + b : 'All time')); }
    else { lb = 'All time'; }
    return { a: a, b: b, label: lb, all: !a && !b };
  }
  function inR(k, r) { return !!k && (!r.a || k >= r.a) && (!r.b || k <= r.b); }
  function gk(day, g) { if (g === 'month') return day.slice(0, 7); if (g === 'week') { var d = new Date(day + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); } return day; }
  function glab(k, g) { return g === 'week' ? 'Week of ' + k : k; }
  function noAns(t) { return /no answer|did not pick|didn't pick|not pick|no response|unreachable|left message|voicemail/i.test(String(t || '')); }
  function txtOf(it) { return typeof it === 'string' ? it : [it && it.notes, it && it.text, it && it.reason].join(' '); }
  function money(n) { return n ? '$' + (Math.round(n * 100) / 100).toLocaleString() : ''; }
  function B() { return window.hubDashBuilder; }
  function brows(src, r, extra) { var f = Object.assign({ period: r.all ? 'all' : 'custom', from: r.a, to: r.b, stage: '', plan: '', billing: '', reason: '', text: '', open: '' }, extra || {}); try { return B().apply({ source: src, f: f }); } catch (e) { return []; } }

  // ---- Day End data per day (one pass, cached for this render) ----
  function dayData(r) {
    var out = {}, DY = {}; try { DY = readDays() || {}; } catch (e) {}
    Object.keys(DY).forEach(function (k) {
      if (!inR(k, r)) return; var hs = (DY[k] && DY[k].hours) || {}, o = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0, ans: 0, tot: 0, hrs: 0, hours: {} };
      Object.keys(hs).forEach(function (hk) {
        var b = hs[hk] || {}, h = parseInt(String(hk).slice(0, 2), 10), n = 0, ho = o.hours[h] = o.hours[h] || { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0, ans: 0, tot: 0 };
        ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(function (s) { (b[s] || []).forEach(function (it) { o[s]++; ho[s]++; n++; if (s !== 'tickets') { o.tot++; ho.tot++; if (!noAns(txtOf(it))) { o.ans++; ho.ans++; } } else { ho.tot++; if (!noAns(txtOf(it))) ho.ans++; } }); });
        o.other += (b.other || []).length; ho.other += (b.other || []).length; if (n || (b.other || []).length) o.hrs++;
      });
      try { o.tickets = window.hubTk.n(hs); } catch (e) {}
      o.all = o.tasks + o.calls + o.whatsapp + o.tickets + o.other; if (o.all) out[k] = o;
    });
    return out;
  }
  function countByDay(src, r) { var m = {}; brows(src, r).forEach(function (x) { if (x.day) m[x.day] = (m[x.day] || 0) + 1; }); return m; }
  function sumCols(rows, cols) { var t = cols.map(function () { return 0; }); rows.forEach(function (r) { cols.forEach(function (c, i) { t[i] += +r[c] || 0; }); }); return t; }
  function pct(a, b) { return b ? Math.round(a * 100 / b) + '%' : '–'; }

  // ---- Report types ----
  var TYPES = [
    { id: 'daily', name: 'Day End summary', ds: 'Entries per day, week or month, with wins and hours worked.', grp: 1,
      run: function (r, g) {
        var D = dayData(r), W = countByDay('won', r), L = countByDay('lost', r), A = {};
        var keys = {}; Object.keys(D).concat(Object.keys(W), Object.keys(L)).forEach(function (k) { if (inR(k, r)) keys[k] = 1; });
        Object.keys(keys).forEach(function (k) { var x = gk(k, g), o = A[x] = A[x] || { e: 0, t: 0, c: 0, w: 0, tk: 0, ot: 0, won: 0, lost: 0, h: 0, d: 0 }, d = D[k]; if (d) { o.e += d.all; o.t += d.tasks; o.c += d.calls; o.w += d.whatsapp; o.tk += d.tickets; o.ot += d.other; o.h += d.hrs; o.d++; } o.won += W[k] || 0; o.lost += L[k] || 0; });
        var rows = Object.keys(A).sort().reverse().map(function (k) { var o = A[k]; return [glab(k, g), o.e, o.t, o.c, o.w, o.tk, o.ot, o.won, o.lost, o.h]; });
        var tot = sumCols(rows, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
        return { cols: ['Date', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Other', 'Won', 'Lost', 'Hours with entries'], rows: rows, total: tot, num: 1, kpi: [['Entries', tot[0]], ['Days with entries', Object.keys(D).length], ['Average a day', Object.keys(D).length ? Math.round(tot[0] / Object.keys(D).length) : 0], ['Won', tot[6]]] };
      } },
    { id: 'hourly', name: 'Hourly activity', ds: 'Which hours you work the most, and how many were answered.',
      run: function (r) {
        var D = dayData(r), H = {}; Object.keys(D).forEach(function (k) { Object.keys(D[k].hours).forEach(function (h) { var s = D[k].hours[h], o = H[h] = H[h] || { t: 0, c: 0, w: 0, tk: 0, a: 0, n: 0 }; o.t += s.tasks; o.c += s.calls; o.w += s.whatsapp; o.tk += s.tickets; o.a += s.ans; o.n += s.tot; }); });
        var rows = Object.keys(H).map(Number).sort(function (a, b) { return a - b; }).map(function (h) { var o = H[h]; return [(h % 12 || 12) + (h >= 12 ? ' pm' : ' am'), o.t + o.c + o.w + o.tk, o.t, o.c, o.w, o.tk, pct(o.a, o.n)]; });
        var tot = sumCols(rows, [1, 2, 3, 4, 5]), best = rows.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
        return { cols: ['Hour', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Answered'], rows: rows, total: tot.concat(['']), num: 1, kpi: [['Entries', tot[0]], ['Busiest hour', best ? best[0] : '–'], ['Hours used', rows.length]] };
      } },
    { id: 'calls', name: 'Calls & WhatsApp', ds: 'Calls and WhatsApp per day with the answered rate.', grp: 1,
      run: function (r, g) {
        var D = dayData(r), A = {}; Object.keys(D).forEach(function (k) { var x = gk(k, g), o = A[x] = A[x] || { c: 0, w: 0, a: 0, n: 0 }, d = D[k]; var c = 0, w = 0, a = 0, n = 0; Object.keys(d.hours).forEach(function (h) { var s = d.hours[h]; c += s.calls; w += s.whatsapp; }); o.c += d.calls; o.w += d.whatsapp; o.a += d.ans; o.n += d.tot; });
        var rows = Object.keys(A).sort().reverse().filter(function (k) { return A[k].c || A[k].w; }).map(function (k) { var o = A[k]; return [glab(k, g), o.c, o.w, o.c + o.w, pct(o.a, o.n)]; });
        var tot = sumCols(rows, [1, 2, 3]);
        return { cols: ['Date', 'Calls', 'WhatsApp', 'Total', 'Answered (all entries)'], rows: rows, total: tot.concat(['']), num: 1, kpi: [['Calls', tot[0]], ['WhatsApp', tot[1]], ['Total', tot[2]]] };
      } },
    { id: 'sales', name: 'Won deals', ds: 'Every won deal in the period with plan, billing and price.',
      run: function (r) {
        var L = brows('won', r).sort(function (a, b) { return String(b.day).localeCompare(String(a.day)); }), sum = 0;
        var rows = L.map(function (x) { sum += x.price || 0; return [x.day || '', x.name || '', x.plan || '', x.billing || '', x.price || 0]; });
        return { cols: ['Date', 'Deal', 'Plan', 'Billing', 'Price'], rows: rows, total: ['', '', '', sum], num: 4, money: [4], kpi: [['Won deals', rows.length], ['Total value', money(sum) || '$0'], ['Average', rows.length ? money(sum / rows.length) || '$0' : '–']], note: r.all ? 'All time includes deals imported without a date.' : 'Deals without a date are only in All time.' };
      } },
    { id: 'plans', name: 'Revenue by plan', ds: 'Won deals grouped by plan and billing cycle, with monthly revenue.',
      run: function (r) {
        var L = brows('won', r), A = {}; L.forEach(function (x) { var k = (x.plan || 'No plan') + '|' + (x.billing || '–'), o = A[k] = A[k] || { p: x.plan || 'No plan', b: x.billing || '–', n: 0, v: 0, m: 0 }; o.n++; o.v += x.price || 0; var mo = x.billing === 'Annual' ? 12 : x.billing === 'Biannual' ? 6 : 1; o.m += (x.price || 0) / mo; });
        var rows = Object.keys(A).map(function (k) { return A[k]; }).sort(function (a, b) { return b.v - a.v; }).map(function (o) { return [o.p, o.b, o.n, o.v, Math.round(o.m * 100) / 100]; });
        var tot = sumCols(rows, [2, 3, 4]);
        return { cols: ['Plan', 'Billing', 'Deals', 'Total value', 'Monthly revenue'], rows: rows, total: [''].concat(tot), num: 2, money: [3, 4], kpi: [['Deals', tot[0]], ['Total value', money(tot[1]) || '$0'], ['Monthly revenue', money(tot[2]) || '$0']] };
      } },
    { id: 'pipeline', name: 'Pipeline by stage', ds: 'Deals per stage with their value (dated deals in the period; All time includes imports).',
      run: function (r) {
        var L = brows('deals', r), A = {}; L.forEach(function (x) { var o = A[x.stage] = A[x.stage] || { n: 0, v: 0 }; o.n++; o.v += x.price || 0; });
        var ORD = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'Waiting on Contact', 'No response', 'Overdue', 'Churn', 'Closed Lost All', 'No stage'];
        var ks = Object.keys(A).sort(function (a, b) { var x = ORD.indexOf(a), y = ORD.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || b.length - a.length; });
        var rows = ks.map(function (k) { return [k, A[k].n, A[k].v, pct(A[k].n, L.length)]; });
        var tot = sumCols(rows, [1, 2]);
        return { cols: ['Stage', 'Deals', 'Value', 'Share'], rows: rows, total: tot.concat(['']).slice(0, 1).concat([tot[1], '']), num: 1, money: [2], kpi: [['Deals', L.length], ['Stages', rows.length], ['Value', money(tot[1]) || '$0']] };
      } },
    { id: 'lost', name: 'Lost & churn', ds: 'Lost and churned deals with the reason.',
      run: function (r) {
        var L = brows('lost', r).map(function (x) { return ['Lost', x]; }).concat(brows('churn', r).map(function (x) { return ['Churn', x]; })).sort(function (a, b) { return String(b[1].day).localeCompare(String(a[1].day)); });
        var rows = L.map(function (p) { return [p[1].day || '', p[1].name || '', p[0], p[1].reason || 'No reason noted']; }), by = {}; rows.forEach(function (x) { by[x[3]] = (by[x[3]] || 0) + 1; });
        var top = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; })[0];
        return { cols: ['Date', 'Deal', 'Kind', 'Reason'], rows: rows, total: null, num: 0, kpi: [['Lost / churned', rows.length], ['Top reason', top || '–']] };
      } },
    { id: 'tickets', name: 'Tickets', ds: 'Support tickets opened in the period by stage and category.',
      run: function (r) {
        var L = brows('tickets', r).sort(function (a, b) { return String(b.day).localeCompare(String(a.day)); }), by = {};
        var rows = L.map(function (x) { by[x.stage || 'No stage'] = (by[x.stage || 'No stage'] || 0) + 1; return [x.day || '', x.name || '', x.stage || '', x.reason || '', x.priority || '']; });
        return { cols: ['Opened', 'Ticket', 'Stage', 'Category', 'Priority'], rows: rows, total: null, num: 0, kpi: [['Tickets', rows.length]].concat(Object.keys(by).slice(0, 3).map(function (k) { return [k, by[k]]; })) };
      } },
    { id: 'tt', name: 'Ticket time', ds: 'Time spent on each ticket, per day, from the ticket timer in Day End.',
      run: function (r) {
        var L = []; try { L = window.hubTT.list(); } catch (e) {} var rows = [], ms = 0, ids = {}, by = {};
        L.forEach(function (t) { Object.keys(t.perDay).sort().reverse().forEach(function (k) { if (!inR(k, r)) return; var v = t.perDay[k]; ms += v; ids[t.id] = 1; by[t.tag] = (by[t.tag] || 0) + v; rows.push([k, t.name || t.deal || '', t.tag, t.st === 'closed' ? 'Finished' : (t.st === 'paused' ? 'Paused' : 'Running'), Math.round(v / 60000), window.hubTT.fmt(v)]); }); });
        rows.sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
        var top = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; })[0], n = Object.keys(ids).length;
        return { cols: ['Date', 'Ticket', 'Type', 'Status', 'Minutes', 'Time'], rows: rows, total: null, num: 0, kpi: [['Total time', window.hubTT.fmt(ms)], ['Tickets', n], ['Average', n ? window.hubTT.fmt(ms / n) : '–'], ['Top type', top || '–']] };
      } },
    { id: 'follow', name: 'Follow-ups', ds: 'Deals with a follow-up date in the period.',
      run: function (r) {
        var t0 = ymd(new Date()), L = []; try { window.hubDeals.deals().list.forEach(function (d) { var f = d.meta && d.meta.follow; if (f && inR(f, r)) L.push([f, d.name || '', d.stage || '', f < t0 ? 'Overdue' : (f === t0 ? 'Today' : 'Upcoming')]); }); } catch (e) {}
        L.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
        var od = L.filter(function (x) { return x[3] === 'Overdue'; }).length;
        return { cols: ['Follow-up', 'Deal', 'Stage', 'Status'], rows: L, total: null, num: 0, kpi: [['Follow-ups', L.length], ['Overdue', od]] };
      } },
    { id: 'weekly', name: 'Weekly summary', ds: 'One line per week: entries, wins, lost and tickets.',
      run: function (r) {
        var D = dayData(r), W = countByDay('won', r), L = countByDay('lost', r), A = {};
        var keys = {}; Object.keys(D).concat(Object.keys(W), Object.keys(L)).forEach(function (k) { if (inR(k, r)) keys[k] = 1; });
        Object.keys(keys).forEach(function (k) { var x = gk(k, 'week'), o = A[x] = A[x] || { e: 0, w: 0, l: 0, t: 0, d: 0 }; if (D[k]) { o.e += D[k].all; o.t += D[k].tickets; o.d++; } o.w += W[k] || 0; o.l += L[k] || 0; });
        var rows = Object.keys(A).sort().reverse().map(function (k) { var o = A[k]; return ['Week of ' + k, o.d, o.e, o.w, o.l, o.t]; });
        var tot = sumCols(rows, [1, 2, 3, 4, 5]);
        return { cols: ['Week', 'Days worked', 'Entries', 'Won', 'Lost', 'Tickets'], rows: rows, total: tot, num: 1, kpi: [['Weeks', rows.length], ['Entries', tot[1]], ['Won', tot[2]]] };
      } }
  ];

  // ---- R166: masking, detail, deal history, performance ----
  function mask(x) { return String(x == null ? '' : x).replace(/(https?:\/\/\S+)|([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})|(\+?\d[\d\s().\-]{5,}\d)/g, function (m, u, e, n) { if (u) return u; if (e) return '[e-mail]'; return n.replace(/\D/g, '').length >= 7 ? '[number]' : n; }); }
  var KIND = { tasks: 'Task', calls: 'Call', whatsapp: 'WhatsApp', tickets: 'Ticket', other: 'Other' }, INC = { tasks: 't', calls: 'c', whatsapp: 'w', tickets: 'k', other: 'o' };
  function hlab(h) { h = parseInt(h, 10); return isNaN(h) ? '' : (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); }
  function entText(it) { if (typeof it === 'string') return ['', mask(it), '']; it = it || {}; return [mask(it.deal || it.name || ''), mask([it.notes, it.text, it.reason].filter(Boolean).join(' · ')), it.stage || '']; }
  var WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  TYPES.push(
    { id: 'detail', name: 'Day End detailed', topic: 'Day End', ds: 'Every Day End entry in the period: date, hour, type, deal or text, stage.', inc: 1,
      run: function (r, g, inc) {
        var DY = {}; try { DY = readDays() || {}; } catch (e) {} var rows = [], by = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0 }; inc = inc || V.inc;
        Object.keys(DY).sort().reverse().forEach(function (k) {
          if (!inR(k, r)) return; var hs = (DY[k] && DY[k].hours) || {};
          Object.keys(hs).sort().forEach(function (hk) { var b = hs[hk] || {}; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) { if (inc.indexOf(INC[sk]) < 0) return; (b[sk] || []).forEach(function (it) { var e = entText(it); by[sk]++; rows.push([k, hlab(hk), KIND[sk], e[0], e[1], e[2]]); }); }); });
        });
        return { cols: ['Date', 'Hour', 'Type', 'Deal', 'Notes', 'Stage'], rows: rows, total: null, num: 0, kpi: [['Entries', rows.length], ['Tasks', by.tasks], ['Calls', by.calls], ['WhatsApp', by.whatsapp], ['Tickets', by.tickets], ['Other', by.other]], note: 'Every ticket line is listed. The Day End summary counts a ticket worked over several hours once a day. Numbers and e-mail addresses in notes are masked.' };
      } },
    { id: 'deal', name: 'Deal history', topic: 'Deals', ds: 'Search a deal for its full timeline, or see every deal with activity in the period.', deal: 1,
      run: function (r) {
        var L = []; try { L = window.hubDeals.deals().list || []; } catch (e) {} var q = String(V.dk || '').toLowerCase(), one = q ? L.filter(function (d) { return String(d.name || '').toLowerCase() === q && d.entries.length; })[0] : null;
        if (one) {
          var es = one.entries.filter(function (e) { return inR(e.day, r); }).sort(function (a, b) { return String(b.day + b.hk).localeCompare(String(a.day + a.hk)); });
          var rows = es.map(function (e) { return [e.day, hlab(e.hk), KIND[e.sk] || 'Task', e.stage || '', mask(e.notes)]; });
          return { cols: ['Date', 'Hour', 'Type', 'Stage', 'Notes'], rows: rows, total: null, num: 0, kpi: [['Deal', one.name], ['Entries', rows.length], ['Current stage', one.stage || '–'], ['First entry', rows.length ? rows[rows.length - 1][0] : '–']], note: (one.links && one.links[0] ? 'HubSpot link: ' + one.links[0] : '') };
        }
        var f = String(V.dq || '').toLowerCase(), rows2 = [];
        L.forEach(function (d) { if (!d.entries.length || (f && String(d.name || '').toLowerCase().indexOf(f) < 0)) return; var es = d.entries.filter(function (e) { return inR(e.day, r); }); if (!es.length) return; var ds = es.map(function (e) { return e.day; }).sort(); rows2.push([d.name || '', es.length, ds[0], ds[ds.length - 1], d.stage || '', (d.links && d.links[0]) || '']); });
        rows2.sort(function (a, b) { return b[1] - a[1] || String(a[0]).localeCompare(String(b[0])); });
        var tot = rows2.reduce(function (a, x) { return a + x[1]; }, 0);
        return { cols: ['Deal', 'Entries', 'First day', 'Last day', 'Stage', 'HubSpot link'], rows: rows2, total: [tot, '', '', '', ''], num: 1, kpi: [['Deals with activity', rows2.length], ['Entries', tot]], note: 'Pick a deal above to see its timeline.' };
      } },
    { id: 'perf', name: 'Performance', topic: 'Day End', ds: 'Your activity by weekday or by hour: entries, average a day, answered rate, wins.', gv: 'pg', gl: [['weekday', 'By weekday'], ['hour', 'By hour']],
      run: function (r, g) {
        var D = dayData(r), W = countByDay('won', r);
        if (g === 'hour') {
          var H = {}; Object.keys(D).forEach(function (k) { var d = D[k]; Object.keys(d.hours).forEach(function (h) { var s = d.hours[h], o = H[h] = H[h] || { t: 0, c: 0, w: 0, k: 0, ot: 0, a: 0, n: 0 }; o.t += s.tasks; o.c += s.calls; o.w += s.whatsapp; o.k += s.tickets; o.ot += s.other; o.a += s.ans; o.n += s.tot; }); });
          var rows = Object.keys(H).map(Number).sort(function (a, b) { return a - b; }).map(function (h) { var o = H[h]; return [hlab(h), o.t + o.c + o.w + o.k + o.ot, o.t, o.c, o.w, o.k, o.ot, pct(o.a, o.n)]; });
          var tot = sumCols(rows, [1, 2, 3, 4, 5, 6]);
          return { cols: ['Hour', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Other', 'Answered'], rows: rows, total: tot.concat(['']), num: 1, kpi: [['Entries', tot[0]], ['Busiest hour', rows.length ? rows.slice().sort(function (a, b) { return b[1] - a[1]; })[0][0] : '–']], note: 'Tickets are counted per line here; the Day End summary counts a ticket worked over several hours once a day.' };
        }
        var A = {}; for (var i = 0; i < 7; i++) A[i] = { d: 0, e: 0, c: 0, w: 0, a: 0, n: 0, won: 0 };
        var days = {}; Object.keys(D).concat(Object.keys(W)).forEach(function (k) { days[k] = 1; });
        Object.keys(days).forEach(function (k) { if (!inR(k, r)) return; var wd = (new Date(k + 'T00:00:00').getDay() + 6) % 7, o = A[wd], d = D[k]; if (d) { o.d++; o.e += d.all; o.c += d.calls; o.w += d.whatsapp; o.a += d.ans; o.n += d.tot; } o.won += W[k] || 0; });
        var rows3 = WD.map(function (nm, i) { var o = A[i]; return [nm, o.d, o.e, o.d ? Math.round(o.e * 10 / o.d) / 10 : 0, o.c, o.w, pct(o.a, o.n), o.won]; }).filter(function (x) { return x[1] || x[7]; });
        var t = sumCols(rows3, [1, 2, 4, 5, 7]), an = 0, nn = 0; WD.forEach(function (x, i) { an += A[i].a; nn += A[i].n; });
        var best = rows3.slice().sort(function (a, b) { return b[3] - a[3]; })[0];
        return { cols: ['Weekday', 'Days worked', 'Entries', 'Average a day', 'Calls', 'WhatsApp', 'Answered', 'Won'], rows: rows3, total: [t[0], t[1], t[0] ? Math.round(t[1] * 10 / t[0]) / 10 : 0, t[2], t[3], pct(an, nn), t[4]], num: 1, kpi: [['Entries', t[1]], ['Days worked', t[0]], ['Best weekday', best ? best[0] : '–'], ['Won', t[4]]] };
      } });
  var TOPICS = ['Day End', 'Sales', 'Deals', 'Support'], TOP = { daily: 'Day End', hourly: 'Day End', calls: 'Day End', tickets: 'Support', tt: 'Support', sales: 'Sales', plans: 'Sales', weekly: 'Sales', pipeline: 'Deals', lost: 'Deals', follow: 'Deals' };
  TYPES.forEach(function (t) { t.topic = t.topic || TOP[t.id] || 'Day End'; });
  function typeOf(id) { return TYPES.filter(function (t) { return t.id === id; })[0] || TYPES[0]; }
  function saved() { var s = ls(SK, []); return Array.isArray(s) ? s : []; }

  function build() {
    var t0 = performance.now(), ty = typeOf(V.type), r = rangeOf(V.per, V.from, V.to), res = ty.run(r, V[ty.gv || 'g']);
    res.title = ty.name; res.label = r.label; res.type = ty; res.range = r; res.ms = Math.round(performance.now() - t0); return res;
  }
  function cell(v, res, i) { var m = res.money && res.money.indexOf(i) >= 0; if (m) return v ? '$' + (Math.round(v * 100) / 100).toLocaleString() : ''; return typeof v === 'number' ? v.toLocaleString() : String(v == null ? '' : v); }
  var CAP = 300;
  function dealPick() {
    if (V.dk) return '<div class="rp-dk"><span>Deal: <b>' + esc(V.dk) + '</b></span><button type="button" data-rp="cleardeal" aria-label="Clear deal">✕</button></div>';
    var q = String(V.dq || '').toLowerCase(), hit = '';
    if (q) { var L = []; try { L = window.hubDeals.deals().list || []; } catch (e) {} var n = 0, seen = {}; for (var i = 0; i < L.length && n < 8; i++) { var d = L[i], nm = String(d.name || ''); if (!d.entries.length || nm.toLowerCase().indexOf(q) < 0 || seen[nm]) continue; seen[nm] = 1; n++; hit += '<button type="button" data-rp="pickdeal" data-v="' + esc(nm) + '">' + esc(nm) + ' · ' + d.entries.length + '</button>'; } if (!hit) hit = '<span class="rp-note">No deal with Day End entries matches.</span>'; }
    return '<input class="rp-nm" data-rp="dq" placeholder="Search a deal for its history" maxlength="60" value="' + esc(V.dq || '') + '">' + (hit ? '<div class="rp-hits">' + hit + '</div>' : '');
  }
  function render() {
    var v = $('reportsView'); if (!v) return; var res = last = build(), ty = res.type, sv = saved(), rq = String(V.rq || '').toLowerCase().trim();
    var spills = sv.length ? '<div class="rp-saved"><span class="rp-sl">Saved</span>' + sv.map(function (s) { return '<span class="rp-sp' + (sid === s.id ? ' on' : '') + '"><button type="button" data-rp="open" data-v="' + esc(s.id) + '">★ ' + esc(s.name) + '</button><button type="button" class="rp-x" data-rp="del" data-v="' + esc(s.id) + '" aria-label="Delete saved report">✕</button></span>'; }).join('') + '</div>' : '';
    var groups = TOPICS.map(function (tp) { var l = TYPES.filter(function (t) { return t.topic === tp && (!rq || (t.name + ' ' + tp).toLowerCase().indexOf(rq) >= 0); }); return l.length ? '<div class="rp-gh">' + esc(tp) + '</div><div class="rp-types">' + l.map(function (t) { return '<button type="button" class="' + (V.type === t.id ? 'on' : '') + '" data-rp="type" data-v="' + t.id + '" title="' + esc(t.ds) + '">' + esc(t.name) + '</button>'; }).join('') + '</div>' : ''; }).join('') || '<div class="rp-note">No report matches “' + esc(V.rq) + '”.</div>';
    var per = PER.map(function (p) { return '<button type="button" class="' + (V.per === p[0] ? 'on' : '') + '" data-rp="per" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('');
    var cust = V.per === 'custom' ? '<div class="rp-cr"><label>From<input type="date" data-rp="cr" data-k="from" value="' + esc(V.from) + '"></label><label>To<input type="date" data-rp="cr" data-k="to" value="' + esc(V.to) + '"></label></div>' : '';
    var gk2 = ty.gv || 'g', gl = ty.gl || GRP, grp = ty.grp || ty.gl ? '<label class="rp-gs">Group<select data-rp="grp" data-k="' + gk2 + '" aria-label="Group">' + gl.map(function (g) { return '<option value="' + g[0] + '"' + (V[gk2] === g[0] ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') + '</select></label>' : '';
    var opts = '';
    if (ty.inc) opts += '<div class="rp-ck"><span>Include</span>' + [['t', 'Tasks'], ['c', 'Calls'], ['w', 'WhatsApp'], ['k', 'Tickets'], ['o', 'Other']].map(function (x) { return '<label><input type="checkbox" data-rp="inc" data-k="' + x[0] + '"' + (V.inc.indexOf(x[0]) >= 0 ? ' checked' : '') + '>' + x[1] + '</label>'; }).join('') + '</div>';
    if (ty.deal) opts += '<div class="rp-dl">' + dealPick() + '</div>';
    if (res.total) opts += '<div class="rp-ck"><label><input type="checkbox" data-rp="tot"' + (V.tt !== 0 ? ' checked' : '') + '>Include the total row in downloads</label></div>';
    var kp = (res.kpi || []).map(function (k) { return '<div class="an-k"><span>' + esc(k[0]) + '</span><b>' + esc(typeof k[1] === 'number' ? k[1].toLocaleString() : k[1]) + '</b></div>'; }).join('');
    var shown = res.rows.slice(0, CAP), nr = res.rows.length;
    var tb = '<table class="rp-t"><thead><tr>' + res.cols.map(function (c, i) { return '<th' + (i >= res.num && res.num ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + (shown.length ? shown.map(function (row) { return '<tr>' + row.map(function (c, i) { return '<td' + (res.num && i >= res.num ? ' class="n"' : '') + '>' + esc(cell(c, res, i)) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + res.cols.length + '" class="rp-empty">Nothing in this period.</td></tr>') + '</tbody>' + (res.total && shown.length && V.tt !== 0 ? '<tfoot><tr><td>Total</td>' + res.total.slice(0, res.cols.length - 1).map(function (c, i) { return '<td' + (res.num && i + 1 >= res.num ? ' class="n"' : '') + '>' + esc(cell(c, res, i + 1)) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table>';
    var DL = [['xlsx', 'XLSX', 'Excel sheet', 'All ' + nr + ' rows'], ['csv', 'CSV', 'Comma separated', 'All ' + nr + ' rows'], ['pdf', 'PDF', 'Printable report', 'Text layout']];
    if (!ty.inc && ty.topic === 'Day End') DL.push(['dcsv', 'CSV', 'Detailed entries for this period', 'Every entry']);
    DL.push(['copy', 'TEXT', 'Copy to clipboard', 'Paste into a message or sheet'], ['print', 'PAPER', 'Print', 'Opens the print dialog']);
    var dl = DL.map(function (x) { return '<div class="rp-dr"><span class="rp-bd">' + x[1] + '</span><span class="rp-dn">' + esc(x[2]) + '<small>' + esc(x[3]) + '</small></span><button type="button" data-rp="' + x[0] + '">Download</button></div>'; }).join('').replace(/>Download<\/button><\/div>(?=[^]*TEXT)/g, function (m) { return m; });
    dl = dl.replace(/(data-rp="(?:copy|print)">)Download/g, function (m, a2) { return a2 + (/copy/.test(a2) ? 'Copy' : 'Print'); });
    var sy = v.scrollTop, act = document.activeElement, ak = act && act.getAttribute ? act.getAttribute('data-rp') : '', keep = ['nm', 'dq', 'rq'].indexOf(ak) >= 0;
    v.innerHTML = '<div class="rp-wrap"><div class="rp-head"><h1>Reports</h1><div class="rp-sub">Pick a report, say what to include, then save it or download it.</div></div>' + spills +
      '<input class="rp-q" data-rp="rq" type="search" placeholder="Search reports" maxlength="40" value="' + esc(V.rq || '') + '">' + groups +
      '<div class="rp-card"><h3>What to include</h3><div class="rp-bar"><div class="rp-per">' + per + '</div>' + cust + grp + '</div>' + opts + '</div>' +
      '<div class="rp-title"><b>' + esc(res.title) + '</b><span>' + esc(res.label) + '</span><em>' + esc(ty.ds) + '</em></div><div class="an-ks rp-ks">' + kp + '</div>' +
      '<div class="rp-card"><h3>Save and download</h3><div class="rp-act"><input class="rp-nm" data-rp="nm" placeholder="Name this report" maxlength="40" value="' + esc(T.nm || '') + '"><button type="button" data-rp="save">★ Save report</button></div><div class="rp-dls">' + dl + '</div></div>' +
      '<div class="rp-tw">' + tb + '</div>' + (nr > CAP ? '<div class="rp-note">Showing ' + CAP + ' of ' + nr + ' rows. Downloads have all of them.</div>' : '') + (res.note ? '<div class="rp-note">' + esc(res.note) + '</div>' : '') + '</div>';
    v.scrollTop = sy; if (keep) { var i = v.querySelector('[data-rp=' + ak + ']'); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} } }
  }
  // ---- Export ----
  function matrix(res) { var m = [res.cols].concat(res.rows.map(function (r) { return r.map(function (c, i) { return typeof c === 'number' ? c : String(c == null ? '' : c); }); })); if (res.total && res.rows.length && V.tt !== 0) m.push(['Total'].concat(res.total.slice(0, res.cols.length - 1))); return m; }
  function fname(res, ext) { return (res.title + ' ' + (res.range.a || 'start') + ' to ' + (res.range.b || 'now')).replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim() + '.' + ext; }
  function csvOf(m) { return '﻿' + m.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n'); }
  function textOf(res) { var m = matrix(res), w = res.cols.map(function (c, i) { return Math.min(28, Math.max.apply(null, m.map(function (r) { return String(r[i] == null ? '' : r[i]).length; }))); }); return res.title + '\n' + res.label + '\n\n' + m.map(function (r) { return r.map(function (c, i) { c = String(c == null ? '' : c); return (c.length > w[i] ? c.slice(0, w[i] - 1) + '.' : c).padEnd(w[i]); }).join('  ').replace(/\s+$/, ''); }).join('\n'); }
  function dl(name, data, mime) { try { window.hubLib.download(name, data, mime); } catch (e) {} }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function exportAs(kind) {
    var res = last || build(), m = matrix(res); if (res.rows.length === 0) { toast('Nothing to export in this period'); return; }
    if (kind === 'xlsx') { var b = window.hubLib.xlsx(m, res.cols.map(function (c, i) { return i === 1 && /Deal|Ticket/.test(c) ? 34 : 16; }), res.title.slice(0, 28)); if (b) { dl(fname(res, 'xlsx'), b); toast('Excel downloaded · ' + res.rows.length + ' rows'); } }
    else if (kind === 'dcsv') { var dt = typeOf('detail').run(res.range, 'day', 'tcwko'), dm = [dt.cols].concat(dt.rows); if (!dt.rows.length) { toast('No entries in this period'); return; } dl('Day End detailed ' + (res.range.a || 'start') + ' to ' + (res.range.b || 'now') + '.csv', csvOf(dm), 'text/csv'); toast('CSV downloaded · ' + dt.rows.length + ' entries'); }
    else if (kind === 'csv') { dl(fname(res, 'csv'), csvOf(m), 'text/csv'); toast('CSV downloaded · ' + res.rows.length + ' rows'); }
    else if (kind === 'pdf') { try { var pb = window.hubR106.pdfOf(textOf(res)); dl(fname(res, 'pdf'), pb); toast('PDF downloaded'); } catch (e) { toast('PDF is not available here'); } }
    else if (kind === 'copy') { try { window.hubLib.copy(m.map(function (r) { return r.join('\t'); }).join('\n'), 'Copied ' + res.rows.length + ' rows'); } catch (e) {} }
    else if (kind === 'print') {
      var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
      var d = f.contentWindow.document; d.open(); d.write('<!doctype html><title>' + esc(res.title) + '</title><style>body{font:12px Arial;margin:24px}h2{margin:0 0 4px}p{margin:0 0 12px;color:#555}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:4px 6px;text-align:left}th{background:#eee}</style><h2>' + esc(res.title) + '</h2><p>' + esc(res.label) + '</p><table>' + m.map(function (r, i) { return '<tr>' + r.map(function (c) { return '<' + (i ? 'td' : 'th') + '>' + esc(c) + '</' + (i ? 'td' : 'th') + '>'; }).join('') + '</tr>'; }).join('') + '</table>'); d.close();
      setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); }, 4000); }, 250);
    }
  }
  function save() {
    var nm = (T.nm || '').trim(); if (!nm) { var i = document.querySelector('#reportsView [data-rp=nm]'); if (i) { i.focus(); i.placeholder = 'Type a name first'; } return; }
    var s = saved(), ex = s.filter(function (x) { return x.name.toLowerCase() === nm.toLowerCase(); })[0], o = { id: ex ? ex.id : 'rp' + Date.now().toString(36), name: nm, type: V.type, per: V.per, from: V.from, to: V.to, g: V.g, pg: V.pg, inc: V.inc, tt: V.tt, dk: V.dk };
    if (ex) s[s.indexOf(ex)] = o; else s.push(o); lw(SK, s); sid = o.id; T.nm = ''; toast('Report saved'); render();
  }
  function openSaved(id) { var o = saved().filter(function (x) { return x.id === id; })[0]; if (!o) return; V = Object.assign(V, { type: o.type, per: o.per, from: o.from || '', to: o.to || '', g: o.g || 'day', pg: o.pg || 'weekday', inc: o.inc || 'tcwko', tt: o.tt === 0 ? 0 : 1, dk: o.dk || '', dq: '' }); sid = id; lw(CK, V); render(); }
  function click(e) {
    var b = e.target.closest && e.target.closest('[data-rp]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return; var a = b.getAttribute('data-rp'), v = b.getAttribute('data-v');
    if (a === 'type') { V.type = v; sid = ''; } else if (a === 'per') { V.per = v; sid = ''; if (v === 'custom' && !V.from && !V.to) { V.from = V.to = ymd(new Date()); } }
    else if (a === 'save') { save(); return; } else if (a === 'open') { openSaved(v); return; }
    else if (a === 'del') { lw(SK, saved().filter(function (x) { return x.id !== v; })); if (sid === v) sid = ''; render(); return; }
    else if (a === 'pickdeal') { V.dk = v; V.dq = ''; sid = ''; } else if (a === 'cleardeal') { V.dk = ''; sid = ''; }
    else if (['xlsx', 'csv', 'pdf', 'copy', 'print', 'dcsv'].indexOf(a) >= 0) { exportAs(a); return; } else return;
    lw(CK, V); render();
  }
  function change(e) {
    var t = e.target, a = t.getAttribute && t.getAttribute('data-rp'); if (!a) return;
    if (a === 'cr') { V[t.getAttribute('data-k')] = t.value; V.per = 'custom'; sid = ''; } else if (a === 'grp') { V[t.getAttribute('data-k') || 'g'] = t.value; sid = ''; } else if (a === 'inc') { var kk = t.getAttribute('data-k'), cur = V.inc.replace(kk, ''); V.inc = t.checked ? cur + kk : cur; if (!V.inc) V.inc = kk; sid = ''; } else if (a === 'tot') { V.tt = t.checked ? 1 : 0; } else return;
    lw(CK, V); render();
  }
  function css() {
    var s = document.createElement('style'); s.id = 'hubR165s'; s.textContent = '#reportsView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 90px;font-family:inherit;-webkit-overflow-scrolling:touch}#reportsView *{box-sizing:border-box}.rp-wrap{max-width:1200px;margin:0 auto}.rp-head h1{margin:0;font-size:1.5rem;display:inline-block;background:linear-gradient(120deg,var(--text) 30%,var(--accent) 70%,var(--accent2,var(--accent)));-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.rp-sub{opacity:.65;font-size:.8rem;margin:2px 0 12px}' +
      '.rp-types,.rp-per,.rp-saved,.rp-act{display:flex;gap:6px;flex-wrap:wrap}.rp-types{margin-bottom:10px}.rp-types button,.rp-per button,.rp-act button,.rp-sp button{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:99px;padding:7px 14px;cursor:pointer;white-space:nowrap}.rp-types button.on,.rp-per button.on{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}.rp-saved{align-items:center;margin-bottom:10px}.rp-sl{font-size:.7rem;opacity:.65;text-transform:uppercase;letter-spacing:.05em}.rp-sp{display:inline-flex}.rp-sp>button:first-child{border-radius:99px 0 0 99px}.rp-sp .rp-x{border-radius:0 99px 99px 0;padding:7px 10px;border-left:0}.rp-sp.on>button{border-color:var(--accent)}' +
      '.rp-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px;border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;background:linear-gradient(135deg,rgba(var(--accent-rgb),.08),transparent 60%),var(--bar);margin-bottom:12px}.rp-cr{display:flex;gap:8px;flex-wrap:wrap}.rp-cr label{display:flex;flex-direction:column;gap:3px;font-size:.68rem;text-transform:uppercase;letter-spacing:.05em}.rp-cr input,.rp-bar select,.rp-nm{font:inherit;font-size:.82rem;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);min-width:0}' +
      '.rp-title{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin:4px 0 8px}.rp-title b{font-size:1.05rem}.rp-title span{color:var(--accent);font-size:.85rem}.rp-title em{opacity:.6;font-size:.76rem;font-style:normal;flex:1 1 100%}.rp-ks{margin-bottom:10px}.rp-act{margin:8px 0 12px;align-items:center}.rp-nm{flex:1 1 160px;max-width:260px}' +
      '.rp-tw{overflow:auto;max-height:62vh;border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;background:var(--bar)}.rp-t{width:100%;border-collapse:collapse;font-size:.82rem}.rp-t th,.rp-t td{padding:8px 12px;text-align:left;white-space:nowrap;border-bottom:1px solid rgba(255,255,255,.07)}.rp-t th{position:sticky;top:0;background:var(--bar);font-size:.7rem;text-transform:uppercase;letter-spacing:.05em;opacity:.9}.rp-t .n{text-align:right;font-variant-numeric:tabular-nums}.rp-t tfoot td{font-weight:700;position:sticky;bottom:0;background:var(--bar)}.rp-t td:nth-child(2){max-width:300px;overflow:hidden;text-overflow:ellipsis}.rp-empty{text-align:center!important;opacity:.6;padding:26px!important}.rp-note{font-size:.74rem;opacity:.65;margin:8px 2px}' +
      '@media(max-width:820px){#reportsView{padding:12px 12px 96px}.rp-types{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.rp-per{flex-wrap:nowrap;overflow-x:auto;width:100%;padding-bottom:4px}.rp-nm{max-width:none;flex-basis:100%}.rp-t th,.rp-t td{padding:7px 9px}}';
    document.head.appendChild(s);
  }
  function css2() {
    var s = document.createElement('style'); s.id = 'hubR166s'; s.textContent = '.rp-q{width:100%;max-width:420px;margin:0 0 10px;font:inherit;font-size:.85rem;padding:9px 12px;border-radius:99px;border:1px solid var(--border);background:var(--bar);color:var(--text)}.rp-gh{font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;opacity:.65;margin:8px 0 5px}.rp-card{border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;background:linear-gradient(135deg,rgba(var(--accent-rgb),.06),transparent 60%),var(--bar);padding:12px 14px;margin:10px 0}.rp-card h3{margin:0 0 8px;font-size:.9rem}.rp-card .rp-bar{border:0;background:none;padding:0;margin:0 0 6px}.rp-gs{display:flex;flex-direction:column;gap:3px;font-size:.68rem;text-transform:uppercase;letter-spacing:.05em}.rp-ck{display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-size:.8rem;margin-top:8px}.rp-ck label{display:flex;gap:6px;align-items:center;cursor:pointer}.rp-ck>span{opacity:.65;font-size:.7rem;text-transform:uppercase;letter-spacing:.05em}.rp-dl{margin-top:8px}.rp-dl .rp-nm{max-width:360px}.rp-hits{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.rp-hits button,.rp-dk button{font:600 .76rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:99px;padding:6px 12px;cursor:pointer}.rp-dk{display:flex;gap:8px;align-items:center;font-size:.82rem}.rp-dls{margin-top:10px;display:flex;flex-direction:column}.rp-dr{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.07)}.rp-bd{font:700 .62rem inherit;font-family:inherit;letter-spacing:.06em;padding:3px 7px;border-radius:6px;background:rgba(var(--accent-rgb),.15);color:var(--accent);min-width:46px;text-align:center}.rp-dn{flex:1;font-size:.84rem;display:flex;flex-direction:column}.rp-dn small{opacity:.55;font-size:.7rem}.rp-dr button{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:99px;padding:7px 14px;cursor:pointer}@media(max-width:820px){.rp-q{max-width:none}.rp-gs{flex:1 1 100%}}';
    document.head.appendChild(s);
  }
  var tries = 0, done = false;
  function init() {
    var v = $('reportsView'); if (!v || document.readyState === 'loading' || !window.hubShow) { if (!done && ++tries < 200) setTimeout(init, 50); return; }
    if (done) return; done = true; css(); css2();
    v.addEventListener('click', click); v.addEventListener('change', change);
    v.addEventListener('input', function (e) { var t = e.target, a = t && t.getAttribute && t.getAttribute('data-rp'); if (a === 'nm') T.nm = t.value; else if (a === 'rq' || a === 'dq') { V[a] = t.value; sid = ''; clearTimeout(T.dbn); T.dbn = setTimeout(function () { lw(CK, V); render(); }, 140); } });
    v.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-rp') === 'nm') { e.preventDefault(); save(); } });
    window.addEventListener('storage', function (e) { if (e.key === SK && v.style.display === 'block') render(); });
    var prev = window.hubShow;
    window.hubShow = function (w) {
      if (w === 'reports') {
        try { syncNow(current); } catch (e) {}
        ['fDay', 'fDeals', 'crmView', 'tasksView', 'lostView', 'ticketsView', 'dealsView', 'dashView', 'analyticsView', 'ldQa', 'tcQa', 'dlQa'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        v.style.display = 'block'; current = 'reports';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'reports'); });
        render(); try { window.dispatchEvent(new Event('resize')); } catch (e) {} return;
      }
      v.style.display = 'none'; return prev.apply(this, arguments);
    };
    window.hubR165 = { render: render, types: function () { return TYPES.map(function (t) { return t.id; }); }, mask: mask, set: function (o) { V = Object.assign(V, o); sid = ''; render(); return last; }, build: build, matrix: function () { return matrix(last || build()); }, save: function (nm) { T.nm = nm; save(); }, saved: saved, exportAs: exportAs, last: function () { return last; } };
  }
  setTimeout(init, 80);
})();

;
// ===== Round 182: ticket time (from the R181 ticket timer) for Analytics, Reports and Achievements =====
(function () {
  'use strict';
  if (window.hubTT) return;
  var P = function (n) { return (n < 10 ? '0' : '') + n; };
  var dk = function (ms) { var d = new Date(ms); return d.getFullYear() + '-' + P(d.getMonth() + 1) + '-' + P(d.getDate()); };
  function days() { try { return (typeof readDays === 'function' ? readDays() : null) || {}; } catch (e) { return {}; } }
  function tagOf(t) { var g = String(t.tag || '').replace(/[\[\]]/g, '').trim(); if (!g) { var m = /^\s*\[([^\]]+)\]/.exec(t.name || ''); g = m ? m[1].trim() : ''; } return g || 'No type'; }
  function perDay(t, now) {
    var o = {}; (t.s || []).forEach(function (s) {
      var a = +s.s, b = s.e == null ? now : +s.e; if (!(a > 0)) return; if (!(b >= a)) b = a; var g = 0;
      while (g++ < 400) { var d = new Date(a), nx = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(), e = Math.min(b, nx), k = dk(a); o[k] = (o[k] || 0) + (e - a); if (e >= b) break; a = e; }
    }); return o;
  }
  var cache = { src: null, min: -1, list: null };
  function list() {
    var D = days(), min = Math.floor(Date.now() / 60000);
    if (cache.src === D && cache.min === min && cache.list) return cache.list;
    var now = Date.now(), out = [];
    Object.keys(D).forEach(function (k) {
      var tt = D[k] && D[k].tt; if (!tt) return;
      Object.keys(tt).forEach(function (id) {
        var t = tt[id]; if (!t || !t.s || !t.s.length) return;
        var pd = perDay(t, now), ms = 0, long = 0; t.s.forEach(function (s) { var d = Math.max(0, (s.e == null ? now : s.e) - s.s); ms += d; if (d > long) long = d; });
        var last = t.s[t.s.length - 1], fin = t.st === 'closed' ? (+t.fin || (last && last.e) || 0) : 0;
        out.push({ id: id, name: String(t.name || ''), deal: String(t.deal || ''), link: String(t.link || ''), tag: tagOf(t), st: t.st || 'open', home: t.home || k, ms: ms, perDay: pd, sessions: t.s.length, longest: long, first: +t.s[0].s, fin: fin, finDay: fin ? dk(fin) : '' });
      });
    });
    out.sort(function (a, b) { return a.first - b.first; });
    cache = { src: D, min: min, list: out }; return out;
  }
  function inR(k, f, t) { return (!f || k >= f) && (!t || k <= t); }
  // summary for a date range (from/to as yyyy-mm-dd, '' = open)
  function summary(from, to) {
    var L = list(), ms = 0, n = 0, longest = 0, open = 0, paused = 0, done = 0, by = {}, perDayAll = {}, fin = 0;
    L.forEach(function (t) {
      var got = 0; Object.keys(t.perDay).forEach(function (k) { if (inR(k, from, to)) { got += t.perDay[k]; perDayAll[k] = (perDayAll[k] || 0) + t.perDay[k]; } });
      if (!got) return; n++; ms += got; if (got > longest) longest = got;
      if (t.st === 'closed') done++; else if (t.st === 'paused') paused++; else open++;
      if (t.fin && inR(t.finDay, from, to)) fin++;
      var b = by[t.tag] = by[t.tag] || { ms: 0, n: 0 }; b.ms += got; b.n++;
    });
    var types = Object.keys(by).map(function (k) { return [k, by[k].ms, by[k].n]; }).sort(function (a, b) { return b[1] - a[1]; });
    return { ms: ms, n: n, avg: n ? Math.round(ms / n) : 0, longest: longest, open: open, paused: paused, done: done, finished: fin, types: types, perDay: perDayAll };
  }
  function fmt(ms) { var m = Math.round(Math.max(0, ms) / 60000), h = Math.floor(m / 60); return h ? h + 'h ' + P(m % 60) + 'm' : m + 'm'; }
  window.hubTT = { list: list, summary: summary, fmt: fmt, day: dk };
})();

;
// ===== R189: a brand-new account starts with the owner's settings (look, order, Quick Add, goals, privacy ...) =====
// Only for an account whose cloud space has NO data and NO settings yet. Only keys that are absent on this device are written; saved values always win.
// Settings only: no deals, no entries, no automations, no templates, no contact data.
(function () {
  'use strict';
  var MARK = 'hub_r189_seeded';
  var SEED = {
    dash_v1: '{"v":1,"widgets":[],"hidden":["Churn"],"period":"all"}',
    dayEndReport_theme: 'dark',
    hub_palette: 'red',
    hub_r117_cfg: '{"density":"comfortable"}',
    hub_order_v1: '{"v":1,"order":["deals","lost","tickets","dashboard","day","dealboard","tasks","analytics"],"hidden":[]}',
    hub_r167_side: '{"on":1,"rail":1}',
    hub_feat_v1: '{"calltile":false}',
    hub_goals: '{"won":50,"rev":5000}',
    hub_goals_v1: '{"day":50,"calls":5}',
    hub_priv_v1: '{"block":true,"linkInReport":false}',
    hub_qa_cfg_v1: '{"rows":{"recent":false,"notes":true,"tpl":false,"outcome":false,"contact":false},"outcomes":[{"v":"Answered","l":"Answered","on":false},{"v":"No answer","l":"No answer","on":false},{"v":"Busy","l":"Busy","on":false},{"v":"Voicemail","l":"Voicemail","on":false},{"v":"Call back","l":"Call back","on":false},{"v":"Wrong number","l":"Wrong number","on":false}],"contacts":[{"k":"wa","l":"WhatsApp","on":true},{"k":"nwa","l":"No WhatsApp","on":true},{"k":"twa","l":"WhatsApp today","on":true},{"k":"em","l":"Email","on":true},{"k":"nem","l":"No email","on":true},{"k":"tem","l":"Email today","on":true}],"compact":true,"cstyle":"icons","labels":true,"maxOut":2,"sugg":"chips","last":"rows","typing":"near"}',
    hub_r105_cfg: '{"on":true,"wd":4,"snz":{},"live":7,"auto":true}',
    hub_ins_per: '"all"',
    hub_sortmode_v1: '{"deals":{"m":"","d":1}}',
    hub_tools_cfg_v1: '{"pin":[],"use":{},"byUse":true}',
    quickAdd_day_open_v1: '0', quickAdd_deals2_open_v1: '1', quickAdd_lost_open_v1: '0', quickAdd_tickets_open_v1: '0'
  };
  // keys that prove the account already has something in the cloud (settings above + the data keys)
  var DATA = ['dayEndReport_v6', 'deals_v1', 'dealsTracker_v1', 'tickets_v1', 'followTasks_v1', 'lostDeals_v1', 'smartText_v1', 'hub_hr_v1'];
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function hasLocalData() { try { var j = JSON.parse(ls('dayEndReport_v6') || '{}'), d = j.days || {}, n = 0; Object.keys(d).forEach(function (k) { var h = d[k].hours || {}; Object.keys(h).forEach(function (x) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (s) { n += (h[x][s] || []).length; }); }); }); return n > 0; } catch (e) { return false; } }
  var tries = 0, busy = false;
  async function run() {
    if (busy || ls(MARK)) return; var C = window.hubCloud; if (!C || !C.http || !C.signedIn || !C.signedIn()) return;
    busy = true;
    try {
      var rows = await C.http('/rest/v1/kv?select=key&limit=1000');
      if (!Array.isArray(rows)) { busy = false; return; }
      var keys = {}; rows.forEach(function (r) { keys[r.key] = 1; });
      var fresh = !Object.keys(SEED).concat(DATA).some(function (k) { return keys[k]; });
      try { localStorage.setItem(MARK, fresh ? 'seeded' : 'no'); } catch (e) {}
      if (!fresh) { busy = false; return; }
      var wrote = 0; Object.keys(SEED).forEach(function (k) { if (ls(k) == null) { try { localStorage.setItem(k, SEED[k]); wrote++; } catch (e) {} } });
      if (wrote && !hasLocalData()) { try { location.reload(); } catch (e) {} }   // one reload so every section starts with the seeded settings
    } catch (e) { busy = false; if (++tries > 20) { try { localStorage.setItem(MARK, 'err'); } catch (x) {} } }
  }
  setInterval(run, 2500); setTimeout(run, 1200);
  window.hubR189 = { run: run, seed: function () { return Object.keys(SEED); } };
})();
