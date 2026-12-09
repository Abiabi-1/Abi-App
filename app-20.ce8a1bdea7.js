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
  var D = document, KEY = 'hub_r154_pool', MAXN = 3000, MAXP = 1500, busy = false, msg = '';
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
  async function sync(manual) {
    var c = load(); if (!c.pid || busy || !ready()) return false; busy = true;
    try {
      for (var tries = 0; tries < 3; tries++) {
        var R = await rows(c.pid), ok = true;
        var rn = parse(R.names || { value: '[]' }), rp = parse(R.phrases || { value: '[]' });
        var names = mergeNames(rn, localNames()).slice(0, MAXN), phrases = mergePhrases(rp, localPhrases()).slice(0, MAXP);
        if (JSON.stringify(names) !== JSON.stringify(mergeNames(rn, []))) ok = (await push(c.pid, 'names', names, R.names)) && ok;
        if (JSON.stringify(phrases) !== JSON.stringify(mergePhrases(rp, []))) ok = (await push(c.pid, 'phrases', phrases, R.phrases)) && ok;
        if (ok) { c.names = names; c.phrases = phrases; c.last = Date.now(); c.err = ''; save(c); try { if (window.SmartText) window.SmartText.addShared(phrases.slice(0, 400)); } catch (e) {} msg = manual ? 'Synced.' : msg; return true; }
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
    } catch (e) { msg = e && e.status === 404 ? 'Run schema_pool.sql in Supabase first.' : e && e.offline ? 'Offline.' : String((e && e.message) || e).slice(0, 100); }
    paint();
  }
  function cardHtml() {
    var c = load(), si = ready(), h = '<h5>Shared pool</h5><p class="st6-d">Deal names, HubSpot links and autofill phrases shared with accounts you invite. Your Day End and everything else stays private. No phone numbers or e-mails are ever shared.</p>';
    if (!si) return h + '<p class="st6-d">Sign in to the cloud first.</p>';
    if (!c.pid) h += '<div class="r101-days" style="margin-top:8px"><button type="button" data-r154="create">Create shared pool</button></div><div class="st6-d" style="margin:10px 0 4px">Or join with a code</div>';
    else h += '<p class="st6-d">Shared: <b>' + c.names.length + '</b> deal names, <b>' + c.phrases.length + '</b> phrases' + (c.last ? ' · synced ' + esc(new Date(c.last).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : '') + (c.err ? ' · ' + esc(c.err) : '') + '</p><div class="r101-days" style="margin-top:8px"><button type="button" data-r154="sync">Sync now</button><button type="button" data-r154="invite">New invite code</button><button type="button" data-r154="leave">Leave pool</button></div>' + (c.code ? '<p class="st6-d" style="margin-top:8px">Invite code: <b id="r154Code" style="letter-spacing:.12em;user-select:all">' + esc(c.code) + '</b> <button type="button" data-r154="copy">Copy</button></p>' : '') + '<div class="st6-d" style="margin:10px 0 4px">Join another pool with a code</div>';
    h += '<div class="r101-days"><input id="r154In" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code" style="min-width:0;flex:1 1 120px;background:transparent;color:inherit;border:0;padding:8px 10px;border-radius:10px;font:inherit"><button type="button" data-r154="join">Join</button></div>';
    return h + (msg ? '<p class="st6-d" style="margin-top:8px">' + esc(msg) + '</p>' : '');
  }
  function paint() { var c = $('r154Card'); if (!c) return; var inp = $('r154In'), keep = inp ? inp.value : '', foc = inp && D.activeElement === inp; c.innerHTML = cardHtml(); inp = $('r154In'); if (inp) { inp.value = keep; if (foc) inp.focus(); } }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r154Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r154Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r154]'); if (!b) return; var a = b.getAttribute('data-r154'); e.preventDefault();
    if (a === 'copy') { var t = (load().code || ''); try { navigator.clipboard.writeText(t); msg = 'Copied.'; } catch (x) { msg = 'Select the code and copy it.'; } paint(); return; }
    act(a, a === 'join' ? ($('r154In') || {}).value : '');
  }, true);
  setInterval(function () { if (!D.hidden) place(); }, 1200);
  setTimeout(function () { sync(false); }, 8000);   // R157: pulls the shared names even if this account has typed nothing yet
  setInterval(function () { var c = load(); if (c.pid && !D.hidden && Date.now() - (c.last || 0) > 120000) sync(false); }, 30000);
  function touch() { var c = load(); if (c.pid && Date.now() - (c.last || 0) > 60000) sync(false); }
  setInterval(function () { if (!D.hidden) sync(false); }, 300000);
  // used by Day End / Quick Add autofill: shared names that are not already deals
  function entries() { return load().names.map(function (x) { return { name: x[0], links: x[1] ? [x[1]] : [], key: 'pool:' + nk(x[0]), ts: 0, pool: 1, stage: x[2] || '' }; }); }
  window.hubPool = { touch: touch, entries: entries, sync: sync, act: act, cfg: load, clean: { name: cleanName, phrase: cleanPhrase, link: cleanLink }, mergeNames: mergeNames };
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
