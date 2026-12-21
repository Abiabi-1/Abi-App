// ===== Round 128 (stage C): phone app – simple layouts, swipe between sections, card pagers, deals pages, settings list, notices as dots, share target =====
(function () {
  'use strict';
  function __devPh() { try { var f = localStorage.getItem('hub_phone_force'); if (f === '1') return true; if (f === '0') return false; return matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || ''); } catch (e) { return false; } }
  function main() {
  if (window.__r128ph) return; window.__r128ph = 1;
  var D = document, H = D.documentElement;
  var phone = function () { try { if (!(matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || '') || localStorage.getItem('hub_phone_force') === '1') || localStorage.getItem('hub_phone_force') === '0') return false; return matchMedia('(max-width:820px)').matches; } catch (e) { return false; } };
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
      if (n > 400 || e.__r207 || e.children.length > 2 || e.classList.contains('r128-rl')) return; if (!e.textContent.trim()) return; e.__r207 = 1; var c = getComputedStyle(e); if (c.textTransform === 'uppercase' && parseFloat(c.fontSize) < 13.5) { e.classList.add('r128-rl'); n++; }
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
  var tx = 0, ty = 0, tt = 0, tEdge = false, tPull = false, tBlk = false;
  D.addEventListener('touchstart', function (e) { if (!phone() || e.touches.length !== 1) return; var t = e.touches[0]; tx = t.clientX; ty = t.clientY; tt = Date.now(); tEdge = tx < 22; tBlk = !!(e.target && e.target.closest && e.target.closest('#r270Lay,#r269Ast,.r270-ml,#r191Moon')); tPull = (window.scrollY || 0) === 0 && ty < 140; }, { passive: true });
  D.addEventListener('touchend', function (e) {
    if (!phone() || !tt) return; var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty, dt = Date.now() - tt; tt = 0;
    if (dt > 800) return; var tg = e.target;
    if (tPull && dy > 110 && Math.abs(dx) < 50 && sec() !== 'day' && !tg.closest('input,textarea,select')) { var v = D.querySelector('#frames > :not([style*="display: none"])'); if (v && (v.scrollTop || 0) === 0) { try { window.hubSearch && window.hubSearch.open(); hap(8); } catch (x) {} return; } }
    if (Math.abs(dx) < 90 || Math.abs(dy) > 50) return;
    if (tEdge && dx > 0) { if (tBlk || sec() === 'day') return; var p = hist.pop(); if (p && p !== sec()) { origShow ? origShow(p) : window.hubShow(p); hap(8); } return; }   // swipe back
    if (tg.closest('input,textarea,select,.r128-pg,.cm-board,.tc-tbl,.r128-pager-bar,#r128Pager,#fDay,.tc-ov,.tp-ov,.r100-ov,#dock49,#noticeBar,.qa-panel')) return;
    // not inside anything that scrolls sideways: the next / previous section
    for (var n = tg; n && n !== D.body; n = n.parentElement) { var c = getComputedStyle(n); if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 4) return; }
    if (sec() === 'day') return;   // R278: Day End never swipes to another section (only the side menu does)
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
  if (pm && pm.matches && __devPh()) main(); else window.addEventListener('resize', function once() { if (pm && pm.matches && __devPh()) { window.removeEventListener('resize', once); main(); } });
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
      var xl = (Array.isArray(x[4]) ? x[4] : []).map(cleanLink).filter(Boolean);   // R213: more than one HubSpot deal can carry the same name: the others travel as a 5th item
      if (!cur) { cur = m[k] = [n, l, st, ts]; out.push(cur); }
      else { if (!cur[1] && l) cur[1] = l; if (st && (!cur[2] || ts > cur[3])) { cur[2] = st; cur[3] = ts; } }
      var have = {}; if (cur[1]) have[lk(cur[1])] = 1; (cur[4] || []).forEach(function (q) { have[lk(q)] = 1; });
      (cur[1] === l ? xl : [l].concat(xl)).forEach(function (q) { if (!q || have[lk(q)]) return; if (!cur[4]) cur[4] = []; if (cur[4].length >= 6) return; have[lk(q)] = 1; cur[4].push(q); });
      // R157: the most recent stage wins (see above)
    }); });
    return out.map(function (x) { var e = x[4] && x[4].length ? x[4] : null; if (e) return [x[0], x[1], x[2] || '', x[3] || 0, e]; return x[2] ? x : (x[1] ? [x[0], x[1]] : [x[0], '']); });
  }
  function mergePhrases(a, b) { var seen = {}, out = []; [a, b].forEach(function (L) { (L || []).forEach(function (t) { var p = cleanPhrase(t); if (!p) return; var k = p.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push(p); }); }); return out; }
  function localNames() {
    var out = [];
    try { (window.hubDeals.deals().list || []).forEach(function (d) { if (d && d.name) out.push([d.name, (d.links || [])[0] || '', d.stage || '', Number(d.ts) || 0, (d.links || []).slice(1)]); }); } catch (e) {}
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
      if (!a.length) {   // R217: not in the pool (signed up before "automatic" was on, or the sign-up trigger did not run): ask the cloud to add this account while "automatic" is on. Needs the new function in schema_pool.sql; without it nothing changes.
        try { var j = await rpc('pool_auto_join'); var jp = j && typeof j === 'object' ? (j.pool_id || '') : String(j || '').replace(/"/g, ''); if (jp && jp !== 'null') a = [{ pool_id: jp }]; } catch (e2) { var c9 = load(); c9.auto404 = !!(e2 && e2.status === 404); save(c9); }
      }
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
    if (!c.pid) { var c8 = load(); c8.err = 'Not in the shared pool yet. Ask the admin to add this account.'; save(c8); paint(); return false; } busy = true;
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
    if (!c.pid && c.err && si) h += '<p class="st6-d" style="margin-top:8px">' + esc(c.err) + '</p>';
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
  setTimeout(function () { sync(false); }, 8000);
  // R217: an account that is not in a pool yet looks again every minute (the admin may add it while the app is open)
  setInterval(function () { var c = load(); if (!c.pid && !D.hidden && ready() && !busy) sync(false); }, 60000);   // R157: pulls the shared names even if this account has typed nothing yet
  setInterval(function () { var c = load(); if (c.pid && !D.hidden && Date.now() - (c.last || 0) > 120000) sync(false); }, 30000);
  // R212: a NEW sign-up has no pool id yet (it is found by discover() inside sync) and the cloud may not be signed in 8 s after opening: keep trying every 4 s (max 4 min) until the first sync worked, and let a focus in the deal / link box try again
  var firstOk = false, tries0 = 0;
  var fT = setInterval(function () { if (firstOk || ++tries0 > 60) { clearInterval(fT); return; } if (D.hidden || busy || !ready()) return; var c0 = load(); if (c0.pid && c0.last) { firstOk = true; return; } sync(false).then(function (ok) { var c1 = load(); if (ok || c1.last) firstOk = true; else if (!c1.pid && !c1.err) firstOk = false; }); }, 4000);
  // R213: anything new (a deal, a link, a stage) is shared within about half a minute instead of waiting for the 5 minute round
  var chT = 0;
  window.addEventListener('storage', function (e) { if (!e.key || !/^(dayEndReport_v6|deals_v1|dealsTracker_v1)$/.test(e.key)) return; clearTimeout(chT); chT = setTimeout(function () { var c = load(); if (c.pid && ready() && !D.hidden) sync(false); }, 25000); });
  function touch() { var c = load(); if (!c.pid) { if (ready() && !busy && Date.now() - (touch.at || 0) > 15000) { touch.at = Date.now(); sync(false); } return; } if (Date.now() - (c.last || 0) > 60000) sync(false); }
  setInterval(function () { if (!D.hidden) sync(false); }, 300000);
  // used by Day End / Quick Add autofill: shared names that are not already deals
  function entries() { return load().names.map(function (x) { return { name: x[0], links: (x[1] ? [x[1]] : []).concat(Array.isArray(x[4]) ? x[4] : []), key: 'pool:' + nk(x[0]), ts: 0, pool: 1, stage: x[2] || '' }; }); }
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
    'Day End': [2, '☰'], r137Card: [2, '☑'], r138Card: [2, '↻'], r103Day: [2, '⇆'], r126Card: [2, '▲'], r266Card: [2, '⏱'],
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
  var V = Object.assign({ rv: 'home', rs: 'reports', type: 'daily', per: '7', from: '', to: '', g: 'day', pg: 'weekday', inc: 'tcwko', tt: 1, dk: '', dq: '', rq: '' }, ls(CK, {}));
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
        var fxo = null; try { fxo = window.hubHR && window.hubHR.fixed().on ? window.hubHR : null; } catch (e) {}   // R227: Overtime column only while the fixed shift is on
        Object.keys(keys).forEach(function (k) { var x = gk(k, g); if (A[x]) A[x].ovt = (A[x].ovt || 0) + (fxo ? fxo.overtime(k) : 0); });
        var rows = Object.keys(A).sort().reverse().map(function (k) { var o = A[k], r1 = [glab(k, g), o.e, o.t, o.c, o.w, o.tk, o.ot, o.won, o.lost, o.h]; if (fxo) r1.push(Math.round((o.ovt || 0) / 36e5 * 100) / 100); return r1; });
        var tot = sumCols(rows, fxo ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [1, 2, 3, 4, 5, 6, 7, 8, 9]);
        return { cols: ['Date', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Other', 'Won', 'Lost', 'Hours with entries'].concat(fxo ? ['Overtime (h)'] : []), rows: rows, total: tot, num: 1, kpi: [['Entries', tot[0]], ['Days with entries', Object.keys(D).length], ['Average a day', Object.keys(D).length ? Math.round(tot[0] / Object.keys(D).length) : 0], ['Won', tot[6]]] };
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
    { id: 'moon', name: 'Moonlets', ds: 'One line per day: moonlets earned (hours at your goal) and perfect days. Uses the goal you have set now.',
      run: function (r) {
        var M = {}; try { M = document.getElementById('fDay').contentWindow.__r258.moonDays() || {}; } catch (e) {}
        var rows = Object.keys(M).filter(function (k) { return inR(k, r); }).sort().reverse().map(function (k) { return [k, M[k].perfect ? 'Perfect' : '', M[k].n]; });
        var tot = 0, pf = 0, best = 0; rows.forEach(function (x) { tot += x[2]; if (x[1]) pf++; if (x[2] > best) best = x[2]; });
        return { cols: ['Date', 'Perfect day', 'Moonlets'], rows: rows, total: null, num: 2, kpi: [['Moonlets', tot], ['Perfect days', pf], ['Best day', best]] };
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
  var TOPICS = ['Day End', 'Sales', 'Deals', 'Support'], TOP = { daily: 'Day End', hourly: 'Day End', calls: 'Day End', tickets: 'Support', tt: 'Support', moon: 'Day End', sales: 'Sales', plans: 'Sales', weekly: 'Sales', pipeline: 'Deals', lost: 'Deals', follow: 'Deals' };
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
  var lastRv = '';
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
    var CH = '<svg class="rp-chv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
    var DI = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';
    var IC = { pdf: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>', csv: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 11h16M4 15h16M10 5v14"/></svg>' };
    function xrow(a, kind, t1, t2) { return '<div class="rp-xr" data-rp="' + a + '" role="button" tabindex="0"><span class="rp-xi ' + kind + '">' + IC[kind] + '</span><span class="rp-xt"><b>' + esc(t1) + '</b><small>' + esc(t2) + '</small></span><button type="button" class="rp-xd" data-rp="' + a + '" aria-label="' + esc(t1) + '">' + DI + '</button></div>'; }
    var home, detail = V.rv === 'detail';
    if (!detail) {
      var seg = '<div class="rp-seg"><button type="button" class="' + (V.rs !== 'saved' ? 'on' : '') + '" data-rp="seg" data-v="reports">Reports</button><button type="button" class="' + (V.rs === 'saved' ? 'on' : '') + '" data-rp="seg" data-v="saved">Saved' + (sv.length ? ' · ' + sv.length : '') + '</button></div>';
      var body;
      if (V.rs === 'saved') body = sv.length ? '<div class="rp-gh">Saved reports</div>' + sv.map(function (x) { return '<div class="rp-c r173-tile"><button type="button" class="rp-cb" data-rp="open" data-v="' + esc(x.id) + '"><span class="rp-ct"><b>★ ' + esc(x.name) + '</b><small>' + esc((TYPES.filter(function (t) { return t.id === x.type; })[0] || {}).name || '') + '</small></span>' + CH + '</button><button type="button" class="rp-x" data-rp="del" data-v="' + esc(x.id) + '" aria-label="Delete saved report">✕</button></div>'; }).join('') : '<div class="rp-note">Nothing saved yet. Open a report, set it up, then press Save report.</div>';
      else body = '<input class="rp-q" data-rp="rq" type="search" placeholder="Search reports" maxlength="40" value="' + esc(V.rq || '') + '">' + (TOPICS.map(function (tp) { var l = TYPES.filter(function (t) { return t.topic === tp && (!rq || (t.name + ' ' + tp).toLowerCase().indexOf(rq) >= 0); }); return l.length ? '<div class="rp-gh">' + esc(tp) + '</div><div class="rp-list">' + l.map(function (t) { return '<button type="button" class="rp-c r173-tile" data-rp="type" data-v="' + t.id + '"><span class="rp-ct"><b>' + esc(t.name) + '</b><small>' + esc(t.ds) + '</small></span>' + CH + '</button>'; }).join('') + '</div>' : ''; }).join('') || '<div class="rp-note">No report matches “' + esc(V.rq) + '”.</div>');
      v.innerHTML = '<div class="rp-wrap rp-home"><div class="rp-head"><h1>Reports</h1><div class="rp-sub">Pick a report, choose what to include, then export it.</div></div>' + seg + body + '</div>';
    } else {
      var xp = xrow('pdf', 'pdf', 'PDF', 'Printable report') + xrow('print', 'pdf', 'Print', 'Opens the print dialog');
      var xc = xrow('csv', 'csv', 'CSV', 'All ' + nr + ' rows · open in Excel or Sheets') + xrow('xlsx', 'csv', 'Excel (XLSX)', 'All ' + nr + ' rows') + ((!ty.inc && ty.topic === 'Day End') ? xrow('dcsv', 'csv', 'Detailed entries (CSV)', 'Every entry in this period') : '') + xrow('copy', 'csv', 'Copy as text', 'Paste into a message or sheet');
      v.innerHTML = '<div class="rp-wrap rp-detail"><div class="rp-top"><button type="button" class="rp-back r173-tile" data-rp="home" aria-label="Back to reports"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg></button><span>Report</span></div>' +
        '<div class="rp-head"><h2 class="rp-h2">' + esc(ty.name) + '</h2><div class="rp-sub">' + esc(ty.ds) + '</div></div>' +
        '<div class="rp-gh">Period</div><div class="rp-card r173-box"><div class="rp-bar"><div class="rp-per">' + per + '</div>' + cust + '</div></div>' +
        (grp ? '<div class="rp-gh">Group</div><div class="rp-card r173-box">' + grp + '</div>' : '') +
        (opts ? '<div class="rp-gh">Options</div><div class="rp-card r173-box">' + opts + '</div>' : '') +
        '<div class="rp-gh">PDF exports</div><div class="rp-card r173-box rp-xs">' + xp + '</div>' +
        '<div class="rp-gh">CSV exports</div><div class="rp-card r173-box rp-xs">' + xc + '</div>' +
        '<div class="rp-gh">Save</div><div class="rp-card r173-box"><div class="rp-act"><input class="rp-nm" data-rp="nm" placeholder="Name this report" maxlength="40" value="' + esc(T.nm || '') + '"><button type="button" data-rp="save">★ Save report</button></div></div>' +
        '<div class="rp-gh">Preview</div><div class="rp-title"><b>' + esc(res.title) + '</b><span>' + esc(res.label) + '</span></div><div class="an-ks rp-ks">' + kp + '</div>' +
        '<div class="rp-tw">' + tb + '</div>' + (nr > CAP ? '<div class="rp-note">Showing ' + CAP + ' of ' + nr + ' rows. Exports have all of them.</div>' : '') + (res.note ? '<div class="rp-note">' + esc(res.note) + '</div>' : '') + '</div>';
    }
    if (lastRv !== V.rv + V.rs) { lastRv = V.rv + V.rs; sy = 0; }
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
  function openSaved(id) { var o = saved().filter(function (x) { return x.id === id; })[0]; if (!o) return; V = Object.assign(V, { type: o.type, per: o.per, from: o.from || '', to: o.to || '', g: o.g || 'day', pg: o.pg || 'weekday', inc: o.inc || 'tcwko', tt: o.tt === 0 ? 0 : 1, dk: o.dk || '', dq: '', rv: 'detail' }); sid = id; lw(CK, V); render(); }
  function click(e) {
    var b = e.target.closest && e.target.closest('[data-rp]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return; var a = b.getAttribute('data-rp'), v = b.getAttribute('data-v');
    if (a === 'home') { V.rv = 'home'; } else if (a === 'seg') { V.rs = v; } else if (a === 'type') { V.type = v; V.rv = 'detail'; sid = ''; } else if (a === 'per') { V.per = v; sid = ''; if (v === 'custom' && !V.from && !V.to) { V.from = V.to = ymd(new Date()); } }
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
    window.hubR165 = { render: render, types: function () { return TYPES.map(function (t) { return t.id; }); }, mask: mask, set: function (o) { V = Object.assign(V, { rv: 'detail' }, o); sid = ''; render(); return last; }, build: build, matrix: function () { return matrix(last || build()); }, save: function (nm) { T.nm = nm; save(); }, saved: saved, exportAs: exportAs, last: function () { return last; } };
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

;
// ===== Round 191: phone remake shell – night sky, moon header (phase = shift, clock pill, clock pop-up), faint menu button, seamless bottom bar =====
// Phone only (<= 820 px). Class html.r191 turns it on; hubR191.set(false) (or ?r191=0) brings the old phone look back. Nothing else is changed.
(function () {
  'use strict';
  if (window.hubR191) return;
  var D = document, H = D.documentElement, KEY = 'hub_r191_on';
  function __phoneDev() { try { var f = localStorage.getItem('hub_phone_force'); if (f === '1') return true; if (f === '0') return false; } catch (e) {} try { return matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || ''); } catch (e) { return false; } } // R211: the phone shell is for phones only; a narrow desktop window keeps the desktop layout
  function mq() { try { return matchMedia('(max-width:820px)').matches && __phoneDev(); } catch (e) { return false; } }
  try { var qs = /[?&]r191=([01])/.exec(location.search); if (qs) localStorage.setItem(KEY, qs[1]); } catch (e) {}
  function wanted() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function on() { return mq() && wanted(); }
  var $ = function (i) { return D.getElementById(i); };
  function el(t, c, h) { var n = D.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function hap(p) { try { if (window.hubHaptic) window.hubHaptic(p); } catch (e) {} }
  var stillAt = 0, stillV = false; function still() { var n = Date.now(); if (n - stillAt < 2000) return stillV; stillAt = n; try { stillV = matchMedia('(prefers-reduced-motion:reduce)').matches || !!window.__r348lean; } catch (e) { stillV = false; } return stillV; }
  var SRC = 'data:image/jpeg;base64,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', HM = 150, built = false, sky = null, moonBtn = null, cv = null, pill = null, menuBtn = null, lf = null, srBtn = null, secT = null, secN = '';
  // ---------- sky: one canvas (one layer), ~260 stars with their own twinkle, tint and size; more of them the fuller the moon is ----------
  var SK = [], dustCv = null, skyCv = null, skyX = null, skyW = 0, skyH = 0, skyDpr = 1, skyLast = 0, skyRaf = 0, burstUntil = 0, SPR = {}, skyLit = 0.3, skyT0 = Date.now();
  function sprite(tint) {
    if (SPR[tint]) return SPR[tint]; var c = D.createElement('canvas'); c.width = c.height = 48; var x = c.getContext('2d'), col = tint === 0 ? '255,250,246' : tint === 1 ? '255,226,190' : (getComputedStyle(H).getPropertyValue('--accent-rgb') || '236,52,64').trim() || '236,52,64';
    if (tint === 3) col = '196,214,255'; var g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(' + col + ',0.95)'); g.addColorStop(0.35, 'rgba(' + col + ',0.28)'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return (SPR[tint] = c);
  }
  function buildSky() {
    if (sky) return; sky = el('div'); sky.id = 'r191Sky'; sky.setAttribute('aria-hidden', 'true'); skyCv = el('canvas'); sky.insertBefore(el('div', 'r191-cl'), null); dustCv = el('canvas'); sky.appendChild(dustCv); sky.appendChild(skyCv); skyX = skyCv.getContext('2d');
    var seed = 191191, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, N = 760;
    for (var i = 0; i < N; i++) {
      var q = rnd(), size = q < 0.8 ? 0.4 + rnd() * 0.45 : q < 0.965 ? 0.95 + rnd() * 0.6 : 1.7 + rnd() * 0.8, tr = rnd(), tint = tr < 0.55 ? 0 : tr < 0.8 ? 3 : tr < 0.94 ? 1 : 2;
      SK.push({ x: rnd(), y: rnd(), r: size, big: size > 1.8, tint: tint, base: 0.16 + rnd() * 0.5, f1: 0.14 + rnd() * 0.4, f2: 0.5 + rnd() * 0.9, p1: rnd() * 6.28, p2: rnd() * 6.28, t: i / N, vis: 0, seedf: rnd() });
    }
    D.body.insertBefore(sky, D.body.firstChild);
  }
  // R202: faint star dust (thousands of tiny points, drawn once per size) under the twinkling stars
  function dust(W, Hh, dpr) {
    if (!dustCv) return; dustCv.width = Math.round(W * dpr); dustCv.height = Math.round(Hh * dpr); dustCv.style.width = W + 'px'; dustCv.style.height = Hh + 'px';
    var x = dustCv.getContext('2d'), seed = 77123, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, Hh);
    for (var i = 0; i < 3200; i++) { var px = rnd() * W, py = rnd() * Hh, band = Math.exp(-Math.pow(((px / W) * 0.9 + (py / Hh) * 0.55 - 0.78) * 3.2, 2)), keep = 0.55 + 0.9 * band; if (rnd() > keep * 0.7) continue; var q = rnd(), a = (0.08 + rnd() * 0.34) * (0.7 + band), r = 0.25 + rnd() * 0.45, t = rnd();
      x.fillStyle = 'rgba(' + (t < 0.6 ? '225,232,255' : t < 0.85 ? '255,238,222' : '200,215,255') + ',' + a.toFixed(3) + ')'; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill(); }
  }
  function skyFrame(now) {
    skyRaf = 0; if (!skyX || D.hidden || !H.classList.contains('r191')) return;
    if (hrOpen()) { setTimeout(skyGo, 600); return; }   // R208: the HR page covers the sky: no drawing while it is open
    var calm = still(); if (!calm && now - skyLast < 40) { skyRaf = requestAnimationFrame(skyFrame); return; } skyLast = now;
    var W = H.clientWidth || 390, Hh = H.clientHeight || 800, dpr = Math.min(2, window.devicePixelRatio || 1); if (W !== skyW || Hh !== skyH || dpr !== skyDpr) { skyW = W; skyH = Hh; skyDpr = dpr; skyCv.width = Math.round(W * dpr); skyCv.height = Math.round(Hh * dpr); skyCv.style.width = W + 'px'; skyCv.style.height = Hh + 'px'; dust(W, Hh, dpr); }
    var x = skyX, tt = (Date.now() - skyT0) / 1000, bu = Date.now() < burstUntil, lit = 0.34 + 0.66 * Math.max(0, Math.min(1, skyLit)); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, Hh); x.globalCompositeOperation = 'lighter';
    for (var i = 0; i < SK.length; i++) {
      var s = SK[i], target = s.t <= lit ? 1 : 0; s.vis += (target - s.vis) * 0.04; if (s.vis < 0.02) continue;
      var sp = bu ? 2.2 : 1, a = s.base * (0.5 + 0.5 * Math.sin(s.f1 * 1.9 * sp * tt + s.p1)) * (0.78 + 0.22 * Math.sin(s.f2 * 1.9 * sp * tt + s.p2)), a0 = a;
      if (calm) a = s.base * 0.7; else if (s.r > 0.95) {   // R270: mid / big stars sparkle faster and flare now and then (brightness only, sizes untouched)
        var fp = (tt * (0.07 + s.seedf * 0.06) + s.seedf * 37) % 1; a = a * (0.8 + 0.2 * Math.sin((1.4 + s.seedf * 2.4) * tt + s.p2 * 7)) + (fp < 0.05 ? Math.sin(fp / 0.05 * 3.1416) * (0.35 + s.seedf * 0.3) : 0);
      }
      if (bu) a = Math.min(1, a * 1.7 + 0.2); a *= s.vis; a0 *= s.vis; if (a < 0.02) continue; if (calm) a0 = a;
      var d = s.r * (s.big ? 2.4 : 3.2) * (bu ? 1.25 : 1) * (0.85 + 0.3 * Math.min(1, a0)), px = s.x * W, py = s.y * Hh; x.globalAlpha = Math.min(1, a); x.drawImage(sprite(s.tint), px - d, py - d, 2 * d, 2 * d);
      if (s.big && a > 0.35) { x.globalAlpha = a * 0.32; var L = d * 1.6; x.fillStyle = '#fff'; x.fillRect(px - L, py - 0.4, 2 * L, 0.8); x.fillRect(px - 0.4, py - L, 0.8, 2 * L); }
    }
    if (!calm) shootDraw(x, W, Hh, Date.now());
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (!calm) skyRaf = requestAnimationFrame(skyFrame);
  }
  // R270: shooting stars on the phone sky (same look as the desktop ones: white head, tinted tail, 80-130 px, every 5-11 s)
  var SH = [], shNext = Date.now() + 1800;
  function shootAdd(n) {
    if (!sky || still() || D.hidden) return; var W = skyW || 390, Hh = skyH || 800;
    for (var i = 0; i < (n || 1); i++) {
      var a = (0.25 + Math.random() * 0.45) * (Math.random() < 0.5 ? 1 : -1), dx = a > 0 ? 1 : -1, ang = dx > 0 ? a : Math.PI + a;
      SH.push({ t0: Date.now() + i * (260 + Math.random() * 260), x: W * (0.08 + Math.random() * 0.84), y: Hh * (0.03 + Math.random() * 0.47), ang: ang, dist: W * (0.22 + Math.random() * 0.18), len: 80 + Math.random() * 50, dur: 1100 + Math.random() * 500 });
    }
  }
  function shootDraw(x, W, Hh, now) {
    if (now >= shNext) { shootAdd(Math.random() < 0.2 ? 2 : 1); shNext = now + 5000 + Math.random() * 6000; }
    if (!SH.length) return; var col = (getComputedStyle(H).getPropertyValue('--t2-rgb') || '255,200,205').trim() || '255,200,205';
    for (var i = SH.length - 1; i >= 0; i--) {
      var s = SH[i], k = (now - s.t0) / s.dur; if (k < 0) continue; if (k >= 1) { SH.splice(i, 1); continue; }
      var e = 1 - Math.pow(1 - k, 1.6), hx = s.x + Math.cos(s.ang) * s.dist * e, hy = s.y + Math.sin(s.ang) * s.dist * e, al = k < 0.18 ? k / 0.18 : k < 0.7 ? 0.9 : 0.9 * (1 - (k - 0.7) / 0.3), tx = hx - Math.cos(s.ang) * s.len, ty = hy - Math.sin(s.ang) * s.len;
      var g = x.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(' + col + ',0.5)'); g.addColorStop(1, 'rgba(255,255,255,0.95)');
      x.globalAlpha = al; x.strokeStyle = g; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(tx, ty); x.lineTo(hx, hy); x.stroke();
      x.globalAlpha = al * 0.9; x.fillStyle = '#fff'; x.beginPath(); x.arc(hx, hy, 2, 0, 6.2832); x.fill();
      x.globalAlpha = al * 0.45; var h = x.createRadialGradient(hx, hy, 0, hx, hy, 9); h.addColorStop(0, 'rgba(' + col + ',0.9)'); h.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = h; x.fillRect(hx - 9, hy - 9, 18, 18);
    }
  }
  function skyGo() { if (!skyRaf && sky) skyRaf = requestAnimationFrame(skyFrame); }
  D.addEventListener('visibilitychange', function () { if (!D.hidden) skyGo(); });
  // ---------- moon (same artwork + lighting rule as the desktop Day End moon, cut off by the top edge) ----------
  var img = null, imgSrc = '', imgOk = false, lastF = -1, lastPal = '', lastW = 0;
  function pcol(i, j, m, fb) { var P = window.__palRGB; if (!P) return fb; var a = P[i], b = P[j]; return [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * m); }).join(','); }
  function loadImg(cb) {
    var want = window.__moonURL || SRC; if (!want || want.indexOf('@@') === 0) return;
    if (img && imgSrc === want) { if (imgOk) cb(img); else img.__q.push(cb); return; }
    var im = img = new Image(); imgSrc = want; imgOk = false; im.__q = [cb]; im.onload = function () { if (img !== im) return; imgOk = true; im.__q.splice(0).forEach(function (f) { f(im); }); }; im.src = want;
  }
  // R201: fine real-moon detail (regolith grain + craters) drawn once per size, blended over the artwork
  var DET = null, DETN = 0;
  function detail(n) {
    if (DET && DETN === n) return DET; var c = D.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'), seed = 20111, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    var t = D.createElement('canvas'); t.width = t.height = 128; var tx = t.getContext('2d'), id = tx.createImageData(128, 128); for (var i = 0; i < id.data.length; i += 4) { var v = 90 + rnd() * 80; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } tx.putImageData(id, 0, 0);
    x.globalCompositeOperation = 'overlay'; [[n / 128 * 1, 0.5], [n / 128 * 2.6, 0.42], [n / 128 * 7, 0.34]].forEach(function (q) { x.globalAlpha = q[1]; x.drawImage(t, 0, 0, 128 * q[0], 128 * q[0]); if (q[0] < n / 128 * 3) { x.drawImage(t, 128 * q[0], 0, 128 * q[0], 128 * q[0]); x.drawImage(t, 0, 128 * q[0], 128 * q[0], 128 * q[0]); x.drawImage(t, 128 * q[0], 128 * q[0], 128 * q[0], 128 * q[0]); } });
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    // maria: large dark, irregular seas (several overlapping soft blobs each)
    for (var m = 0; m < 9; m++) { var mx = (0.12 + 0.76 * rnd()) * n, my = (0.12 + 0.76 * rnd()) * n, mr = n * (0.07 + 0.11 * rnd());
      for (var j = 0; j < 7; j++) { var bx = mx + (rnd() - 0.5) * mr * 1.3, by = my + (rnd() - 0.5) * mr * 1.0, br = mr * (0.35 + 0.5 * rnd()), mg = x.createRadialGradient(bx, by, 0, bx, by, br); mg.addColorStop(0, 'rgba(36,36,36,0.34)'); mg.addColorStop(0.7, 'rgba(36,36,36,0.2)'); mg.addColorStop(1, 'rgba(36,36,36,0)'); x.fillStyle = mg; x.beginPath(); x.arc(bx, by, br, 0, 6.2832); x.fill(); } }
    // bright ray craters
    for (var q = 0; q < 6; q++) { var qx = rnd() * n, qy = rnd() * n, ql = n * (0.05 + 0.08 * rnd()); x.strokeStyle = 'rgba(255,255,255,0.10)'; x.lineWidth = Math.max(1, n / 700); for (var ra = 0; ra < 26; ra++) { var an = rnd() * 6.2832, L = ql * (0.4 + rnd()); x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx + Math.cos(an) * L, qy + Math.sin(an) * L); x.stroke(); }
      var qg = x.createRadialGradient(qx, qy, 0, qx, qy, ql * 0.2); qg.addColorStop(0, 'rgba(255,255,255,0.55)'); qg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = qg; x.beginPath(); x.arc(qx, qy, ql * 0.2, 0, 6.2832); x.fill(); }
    // craters: bowl shadow on the sun side, bright rim on the far side, many small and few large
    for (var k = 0; k < 1100; k++) { var u = rnd(), rr = n * (0.0022 + 0.05 * Math.pow(u, 3.6)), px = rnd() * n, py = rnd() * n, a = 0.5 + 0.5 * rnd();
      var g = x.createRadialGradient(px - rr * 0.2, py - rr * 0.2, rr * 0.1, px, py, rr); g.addColorStop(0, 'rgba(0,0,0,' + (0.3 * a).toFixed(3) + ')'); g.addColorStop(0.6, 'rgba(0,0,0,' + (0.12 * a).toFixed(3) + ')'); g.addColorStop(0.84, 'rgba(255,255,255,' + (0.17 * a * (0.4 + rr / (n * 0.05))).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 6.2832); x.fill(); }
    DET = c; DETN = n; return c;
  }
  // R203: smooth, photo-like moon surface made in code (soft seas, bright highlands, a few soft craters, fine grain; no lines or cracks)
  var SURF = null, SURFK = '';
  // R209: real moon photo (grey), tinted with the palette; falls back to the generated surface until it has loaded
  var PHOTO = null, PHOTOLOAD = 0, PHSRC = 'data:image/jpeg;base64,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';
  function photoSurface(n, col) {
    var N = Math.min(512, Math.max(256, n)), c = D.createElement('canvas'); c.width = c.height = N; var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(PHOTO, 0, 0, N, N);
    var id = x.getImageData(0, 0, N, N), d = id.data, rgb = col.split(',').map(Number), g2 = window.__palG2 ? window.__palG2.split(',').map(Number) : null, rgb0 = rgb;
    for (var q = 0; q < d.length; q += 4) { if (g2) { var tq = Math.min(1, ((q >> 2) % N) / N * 0.55 + Math.floor((q >> 2) / N) / N * 0.45); rgb = [rgb0[0] + (g2[0] - rgb0[0]) * tq, rgb0[1] + (g2[1] - rgb0[1]) * tq, rgb0[2] + (g2[2] - rgb0[2]) * tq]; } var L = d[q] / 255; L = Math.min(1, Math.max(0, (L - 0.04) * 1.12)); var b = 0.07 + 1.0 * Math.pow(L, 1.08), wh = Math.max(0, L - 0.62) * 1.4;
      d[q] = Math.min(255, rgb[0] * b + 255 * wh * 0.42); d[q + 1] = Math.min(255, rgb[1] * b * 0.92 + 255 * wh * 0.36); d[q + 2] = Math.min(255, rgb[2] * b * 0.92 + 255 * wh * 0.36); d[q + 3] = 255; }
    x.putImageData(id, 0, 0); return c;
  }
  function surface(n, col) {
    var key = n + '|' + col + '|' + (window.__palG2 || ''); if (SURF && SURFK === key) return SURF;
    if (PHOTO && PHOTO.complete && PHOTO.naturalWidth) { SURF = photoSurface(n, col); SURFK = key; return SURF; }
    if (!PHOTOLOAD) { PHOTOLOAD = 1; var pi = new Image(); pi.onload = function () { PHOTO = pi; SURF = null; try { redraw(true); } catch (e) {} }; pi.src = PHSRC; } var N = 300, c = D.createElement('canvas'); c.width = c.height = N; var x = c.getContext('2d'), id = x.createImageData(N, N), d = id.data, rgb = col.split(',').map(Number);
    function h(i, j) { var t = (i * 374761393 + j * 668265263) | 0; t = (t ^ (t >>> 13)) * 1274126177 | 0; return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }
    function vn(px, py) { var i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
    function fbm(px, py, o) { var a = 0.5, f = 1, t = 0, nrm = 0; for (var k = 0; k < o; k++) { t += a * vn(px * f + k * 17.3, py * f + k * 9.1); nrm += a; a *= 0.5; f *= 2.05; } return t / nrm; }
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var fx = i / N, fy = j / N, low = fbm(fx * 3.1, fy * 3.1, 4), mid = fbm(fx * 9 + 5, fy * 9 + 2, 3), fine = fbm(fx * 38, fy * 38, 2);
      var m = Math.max(0, Math.min(1, (low - 0.47) / 0.12)); m = m * m * (3 - 2 * m);
      var b = 0.78 - 0.5 * m + (mid - 0.5) * 0.34 + (fine - 0.5) * 0.16, q = (j * N + i) * 4;
      b = Math.max(0.06, Math.min(1.05, b)); var wh = Math.max(0, b - 0.78) * 1.6;
      d[q] = Math.min(255, rgb[0] * b + 255 * wh * 0.5); d[q + 1] = Math.min(255, rgb[1] * b * 0.9 + 255 * wh * 0.4); d[q + 2] = Math.min(255, rgb[2] * b * 0.9 + 255 * wh * 0.4); d[q + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    var seed = 4242, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (var k = 0; k < 46; k++) { var cx2 = rnd() * N, cy2 = rnd() * N, r2 = N * (0.012 + 0.04 * Math.pow(rnd(), 2)), g = x.createRadialGradient(cx2 + r2 * 0.12, cy2 + r2 * 0.12, 0, cx2, cy2, r2); g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(0.7, 'rgba(0,0,0,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx2, cy2, r2, 0, 6.2832); x.fill(); }
    for (k = 0; k < 7; k++) { var bx = rnd() * N, by = rnd() * N, br = N * (0.012 + 0.02 * rnd()), bg = x.createRadialGradient(bx, by, 0, bx, by, br); bg.addColorStop(0, 'rgba(255,215,210,0.36)'); bg.addColorStop(1, 'rgba(255,215,210,0)'); x.fillStyle = bg; x.beginPath(); x.arc(bx, by, br, 0, 6.2832); x.fill(); }
    var big = D.createElement('canvas'); big.width = big.height = n; var bx2 = big.getContext('2d'); bx2.imageSmoothingEnabled = true; bx2.imageSmoothingQuality = 'high'; bx2.drawImage(c, 0, 0, n, n);
    // very fine grain on top (soft, no pattern)
    var gr = D.createElement('canvas'); gr.width = gr.height = 96; var gx = gr.getContext('2d'), gi = gx.createImageData(96, 96); for (var z = 0; z < gi.data.length; z += 4) { var vv = 112 + rnd() * 48; gi.data[z] = gi.data[z + 1] = gi.data[z + 2] = vv; gi.data[z + 3] = 255; } gx.putImageData(gi, 0, 0);
    bx2.globalCompositeOperation = 'overlay'; bx2.globalAlpha = 0.28; bx2.drawImage(gr, 0, 0, n, n); bx2.globalAlpha = 1; bx2.globalCompositeOperation = 'source-over';
    SURF = big; SURFK = key; return big;
  }
  var MR = 250, MB = 144;   // R200: big orb, its lower half shows at the top; MB = lowest point of the orb below the status bar
  // R348: geo() runs on every animation frame (moon, rings, asteroid); reading clientWidth + getComputedStyle each time forced a style recalculation per frame
  // (about 11 % of the main thread when idle). Kept for 200 ms, and dropped on resize / rotation. Same numbers as before.
  var geoC = null, geoT = 0; try { window.addEventListener('resize', function () { geoC = null; }); window.addEventListener('orientationchange', function () { geoC = null; }); } catch (e) {}
  function geo() { var n = performance.now(); if (geoC && n - geoT < 200) return { W: geoC.W, R: geoC.R, cy: geoC.cy, hm: geoC.hm, top: geoC.top }; var W = H.clientWidth || 390, top = parseFloat(getComputedStyle(H).getPropertyValue('--r191-safe')) || 0; var R = Math.min(MR, Math.max(190, W * 0.64)); geoC = { W: W, R: R, cy: top + MB - R, hm: HM + top, top: top }; geoT = n; return { W: W, R: R, cy: geoC.cy, hm: geoC.hm, top: top }; }
  function draw(f) {
    if (!cv) return; var g = geo(), dpr = Math.min(2.5, window.devicePixelRatio || 1), ch = Math.round(g.cy + g.R / 0.62);
    cv.style.width = g.W + 'px'; cv.style.height = ch + 'px'; var w = Math.round(g.W * dpr), h = Math.round(ch * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    loadImg(function (im) {
      var x = cv.getContext('2d'), r = g.R * dpr, cx = w / 2, cy = g.cy * dpr, Ro = r / 0.62; f = Math.max(0, Math.min(1, f)); var sh = Math.pow(f, 1.4), over = f >= 0.9999 && lastOver;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
      // same soft, ringless corona as the desktop moon: wide haze + tight bloom, both grow with the phase, exactly zero at the outer edge
      var cH = pcol(3, 1, 0.45, '176,16,36'), cB = pcol(1, 2, 0.38, '236,52,64'), gh = x.createRadialGradient(cx, cy, r * 0.8, cx, cy, Ro), gb = x.createRadialGradient(cx, cy, r * 0.8, cx, cy, Ro), ex = over ? 0.06 : 0;
      for (var k = 0; k <= 16; k++) { var t = k / 16, d = (r * 0.8 + t * (Ro - r * 0.8) - r) / r, u = Math.max(0, d), edge = Math.pow(1 - t, 2);
        gh.addColorStop(t, 'rgba(' + cH + ',' + ((0.025 + 0.12 * sh + ex) * Math.exp(-0.5 * u * u) * edge).toFixed(4) + ')');
        gb.addColorStop(t, 'rgba(' + cB + ',' + ((0.06 + 0.26 * sh + ex) * Math.exp(-4 * u * u) * edge).toFixed(4) + ')'); }
      x.fillStyle = gh; x.fillRect(0, 0, w, h); x.fillStyle = gb; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
      // the orb is painted on its own canvas first so its edge can be feathered (no outline), then laid over the glow
      var oc = OC || (OC = D.createElement('canvas')); if (oc.width !== w || oc.height !== h) { oc.width = w; oc.height = h; } var o = oc.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, w, h); o.globalCompositeOperation = 'source-over';
      o.save(); o.beginPath(); o.arc(cx, cy, r, 0, Math.PI * 2); o.clip(); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high'; o.drawImage(surface(Math.min(1100, Math.round(2 * r)), cB), cx - r, cy - r, 2 * r, 2 * r);
      var lb = o.createRadialGradient(cx - r * 0.12, cy - r * 0.1, r * 0.35, cx, cy, r * 1.02); lb.addColorStop(0, 'rgba(0,0,0,0)'); lb.addColorStop(0.8, 'rgba(10,0,2,0.06)'); lb.addColorStop(1, 'rgba(8,0,2,0.5)'); o.fillStyle = lb; o.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      var ty = (g.top + 82) * dpr, sc = o.createRadialGradient(cx, ty, 0, cx, ty, 120 * dpr); sc.addColorStop(0, 'rgba(0,0,0,0.5)'); sc.addColorStop(0.6, 'rgba(0,0,0,0.24)'); sc.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = sc; o.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      if (f < 0.995) { var a0 = r * Math.abs(1 - 2 * f), N = 7, fe = r * 0.07; for (var i = 0; i < N; i++) { var a = Math.max(0.01, a0 + (i - (N - 1) / 2) * fe / (N / 2)); o.beginPath(); o.moveTo(cx, cy - r); o.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, true); o.ellipse(cx, cy, a, r, 0, Math.PI / 2, -Math.PI / 2, f >= 0.5 ? false : true); o.closePath(); o.fillStyle = 'rgba(2,0,1,' + (0.93 / N * 1.9) + ')'; o.fill(); } }
      o.restore();
      // feather the rim: the last ~2.5% of the radius fades out, so there is no hard line
      o.globalCompositeOperation = 'destination-out'; var fg = o.createRadialGradient(cx, cy, r * 0.972, cx, cy, r * 1.002); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)'); o.fillStyle = fg; o.fillRect(cx - r - 2, cy - r - 2, 2 * r + 4, 2 * r + 4); o.globalCompositeOperation = 'source-over';
      x.drawImage(oc, 0, 0);
    });
  }
  var OC = null, lastOver = false;
  // how full the moon is: today's shift in Day End (start → end), like the desktop moon
  function shift() {
    try { var fw = $('fDay').contentWindow, s = fw.eval('[state.shiftStart,state.shiftEnd,state.date,todayKey()]'); try { var fx = window.hubHR && window.hubHR.fixed && window.hubHR.fixed(); if (fx && fx.on) s[1] = fx.e; } catch (e) {} return s; } catch (e) { return null; }
  }
  function mins(t) { var m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : 0; }
  function phase() {
    if (typeof window.__r191Phase === 'number') return window.__r191Phase;   // (test / preview: force a phase)
    var s = shift(), a = s ? mins(s[0]) : 540, b = s ? mins(s[1]) : 1020; if (b <= a) b = a + 60;
    var n = new Date(), m = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60; lastOver = m >= b; if (m < a) return 0; if (m >= b) return 1; return (m - a) / (b - a);
  }
  var lastT = 0, lastURL = '';
  function hrOpen() { var o = D.getElementById('hrOv'); return !!(o && o.classList.contains('open')); }
  function redraw(force) {
    if (!force && hrOpen()) return;   // R208
    var pal = getComputedStyle(H).getPropertyValue('--accent-rgb'), url = window.__moonURL || '', w = H.clientWidth, now = Date.now(), pc = pal !== lastPal || url !== lastURL || w !== lastW;
    if (!force && !pc && now - lastT < 15000) return;   // palette / width change = at once, the shift phase = every 15 s
    var f = phase(); if (!force && !pc && Math.abs(f - lastF) < 0.003) { lastT = now; return; }
    if (pc) SPR = {}; lastF = f; skyLit = f; lastPal = pal; lastURL = url; lastW = w; lastT = now; draw(f); H.style.setProperty('--r191p', f.toFixed(3));
  }
  // ---------- clock pill ----------
  var lastTxt = '', lastSt = '';
  function pillTick() {
    if (!pill) return; var c = null; try { c = window.hubHR && window.hubHR.chip(); } catch (e) {} c = c || { text: 'Clock in', state: 'out' };
    var t = c.text || 'Clock in', st = c.state || 'out'; if (t !== lastTxt) { lastTxt = t; pill.querySelector('b').textContent = t; } if (st !== lastSt) { lastSt = st; moonBtn.setAttribute('data-clk', st); }
    leftTick();
  }
  // ---------- time left (read from the Day End moon text) ----------
  var lfT = '', lfL = '';
  function leftTick() {
    if (!lf) return; var t = '--:--:--', l = 'standby';
    try { var d = $('fDay').contentDocument, a = d.getElementById('countdownTime'), b = d.getElementById('countdownLabel'); if (a) t = a.textContent.trim() || t; if (b) l = b.textContent.trim() || l; } catch (e) {}
    if (t !== lfT) { lfT = t; lf.firstChild.textContent = t; } if (l !== lfL) { lfL = l; lf.lastChild.textContent = l; }
  }
  function secTick() {
    if (!secT) return; var t = null; try { t = D.querySelector('#tabScroll .tab.active, #bar .tab.active'); } catch (e) {} var n = '';
    if (t) { var k = t.getAttribute('data-t'); n = k === 'dealboard' ? 'Deals' : (t.textContent || '').replace(/\s*\d+\s*$/, '').trim(); }
    if (window.current === 'tickets') n = 'Tickets';   // R205: Tickets is its own section
    if (n !== secN) { secN = n; secT.textContent = n; }
  }
  // ---------- build the shell ----------
  function build() {
    if (built) return; built = true; buildSky();
    moonBtn = el('button', 'r191-moon'); moonBtn.id = 'r191Moon'; moonBtn.type = 'button'; moonBtn.setAttribute('aria-label', 'Time clock');
    cv = el('canvas'); cv.id = 'r191MoonCv'; pill = el('span', 'r191-pill', '<i></i><b>Clock in</b>'); lf = el('span', 'r191-left', '<b>--:--:--</b><small>standby</small>'); moonBtn.appendChild(cv); moonBtn.appendChild(lf); moonBtn.appendChild(pill);
    moonBtn.addEventListener('click', function () { hap(8); openClock(); });
    D.body.appendChild(moonBtn);
    menuBtn = el('button', 'r191-menu', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>'); menuBtn.id = 'r191Menu'; menuBtn.type = 'button'; menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.addEventListener('click', function () { hap(6); try { window.hubNav.open(); } catch (e) { var b = $('navBtn'); if (b) b.click(); } });
    D.body.appendChild(menuBtn);
    srBtn = el('button', 'r191-search', '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'); srBtn.id = 'r191Search'; srBtn.type = 'button'; srBtn.setAttribute('aria-label', 'Search');
    srBtn.addEventListener('click', function () { hap(6); try { window.hubSearch.open(); } catch (e) {} });
    D.body.appendChild(srBtn);
    secT = el('div', 'r191-sec'); secT.id = 'r191Sec'; secT.setAttribute('aria-hidden', 'true'); D.body.appendChild(secT);
    redraw(true); pillTick(); leftTick();
  }
  // ---------- clock pop-up (glass): clock in / break / back / clock out + the day's times, all editable ----------
  var ov = null, addKind = 'in', LB = { in: 'Clock in', bs: 'Break start', be: 'Break end', out: 'Clock out' };
  function hr() { return window.hubHR; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(ms) { var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function msOf(key, t) { var p = String(t || '').split(':'), d = new Date(key + 'T00:00:00'); d.setHours(+p[0] || 0, +p[1] || 0, 0, 0); return d.getTime(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shiftNow() { try { var d = $('fDay').contentDocument; return [d.getElementById('shiftStart').value || '09:00', d.getElementById('shiftEnd').value || '17:00']; } catch (e) { return ['09:00', '17:00']; } }
  function setShift(w, v) { if (!/^\d\d:\d\d$/.test(v)) return; try { var d = $('fDay').contentDocument, i = d.getElementById(w); if (!i) return; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} setTimeout(function () { leftTick(); redraw(true); }, 150); }
  function sheetHtml() {
    var Hh = hr(); if (!Hh) return '<div class="r191-sh-t">Clock is not ready yet</div>';
    var st = Hh.status(), k = st.key, S = Hh.state(), ps = (S.punches[k] || []).slice().sort(function (a, b) { return a.at - b.at; }), c = Hh.chip();
    var h = '<i class="r191-grip"></i><div class="r191-sh-h"><div><small class="r191-st s-' + st.state + '"><i></i>' + (st.state === 'out' ? 'Clocked out' : st.state === 'break' ? 'On break' : 'Clocked in') + '</small><b id="r191Big">' + esc(c.text || '') + '</b></div><button type="button" class="r191-x" data-r="x" aria-label="Close">✕</button></div>';
    h += '<div class="r191-acts">';
    if (st.state === 'out') h += '<button type="button" class="r191-b main" data-r="in">Clock in</button>';
    else if (st.state === 'work') h += '<button type="button" class="r191-b" data-r="bs" data-bt="meal">Meal break</button><button type="button" class="r191-b" data-r="bs" data-bt="prayer">Prayer break</button><button type="button" class="r191-b main" data-r="out">Clock out</button>';
    else h += '<button type="button" class="r191-b main" data-r="be">End break</button><button type="button" class="r191-b" data-r="out">Clock out</button>';
    var sh = shiftNow(); h += '</div><div class="r191-lb">Shift for the day</div><div class="r191-shift"><div class="r191-sf"><span>Start</span><input type="time" data-r="shift" data-w="shiftStart" value="' + esc(sh[0]) + '" aria-label="Shift start"></div><div class="r191-sf"><span>End</span><input type="time" data-r="shift" data-w="shiftEnd" value="' + esc(sh[1]) + '" aria-label="Shift end"></div></div><div class="r191-lb">Times for ' + esc(k) + ' · tap a time to change it</div><div class="r191-times">';
    if (!ps.length) h += '<div class="r191-none">No times yet</div>';
    ps.forEach(function (p) { h += '<div class="r191-t" data-id="' + esc(p.id) + '"><i class="r191-dot k-' + esc(p.k) + '"></i><span>' + (LB[p.k] || p.k) + (p.bt ? ' · ' + esc(p.bt) : '') + '</span><input type="time" value="' + hhmm(p.at) + '" data-r="edit" data-id="' + esc(p.id) + '" aria-label="' + (LB[p.k] || p.k) + ' time"><button type="button" class="r191-d" data-r="del" data-id="' + esc(p.id) + '" aria-label="Delete (tap twice)">✕</button></div>'; });
    h += '</div><div class="r191-lb">Add a time</div><div class="r191-kinds">' + ['in', 'bs', 'be', 'out'].map(function (k) { return '<button type="button" data-r="kind" data-k="' + k + '" class="' + (k === addKind ? 'on' : '') + '">' + LB[k] + '</button>'; }).join('') + '</div><div class="r191-add"><input type="time" data-r="addt" value="' + hhmm(Date.now()) + '" aria-label="Time"><button type="button" class="r191-b main" data-r="add">Add ' + LB[addKind].toLowerCase() + '</button></div>';
    return h + '<div class="r191-msg" id="r191Msg" aria-live="polite"></div>';
  }
  function drawSheet() { if (!ov) return; var s = ov.firstChild, ae = D.activeElement; if (ae && s.contains(ae) && ae.tagName === 'INPUT') return; s.innerHTML = sheetHtml(); }
  function closeClock() { if (!ov) return; ov.classList.remove('in'); var o = ov; ov = null; setTimeout(function () { o.remove(); }, 200); }
  var armed = null, armT = 0;
  function openClock() {
    if (ov) return closeClock(); ov = el('div', 'r191-ov'); ov.id = 'r191Clk'; ov.innerHTML = '<div class="r191-sheet" role="dialog" aria-label="Time clock"></div>'; D.body.appendChild(ov); drawSheet(); requestAnimationFrame(function () { if (ov) ov.classList.add('in'); });
    ov.addEventListener('click', function (e) {
      if (e.target === ov) return closeClock(); var b = e.target.closest('[data-r]'); if (!b) return; var r = b.getAttribute('data-r'), Hh = hr(), msg = $('r191Msg');
      if (r === 'x') return closeClock();
      if (r === 'in' || r === 'out' || r === 'be') { Hh.act(r); hap(10); drawSheet(); pillTick(); return; }
      if (r === 'bs') { Hh.act('bs', { bt: b.getAttribute('data-bt') }); hap(10); drawSheet(); pillTick(); return; }
      if (r === 'del') { var id = b.getAttribute('data-id'); if (armed === b) { clearTimeout(armT); armed = null; Hh.delQuick(Hh.status().key, id); drawSheet(); pillTick(); hap(10); } else { if (armed) armed.classList.remove('arm'); armed = b; b.classList.add('arm'); armT = setTimeout(function () { if (armed) armed.classList.remove('arm'); armed = null; }, 2200); if (msg) msg.textContent = 'Tap ✕ again to delete this time'; } return; }
      if (r === 'kind') { addKind = b.getAttribute('data-k'); ov.firstChild.innerHTML = sheetHtml(); return; }
      if (r === 'add') { var k = addKind, t = ov.querySelector('[data-r=addt]').value, key = Hh.status().key, ms = msOf(key === Hh.today() || Hh.status().state !== 'out' ? key : Hh.today(), t); var p = Hh.actAt(k, ms, { why: 'Added on phone' }); if (p) { hap(10); ov.firstChild.innerHTML = sheetHtml(); pillTick(); } return; }
    });
    ov.addEventListener('change', function (e) { var i = e.target; if (i.getAttribute && i.getAttribute('data-r') === 'shift') { setShift(i.getAttribute('data-w'), i.value); return; } if (i.getAttribute && i.getAttribute('data-r') === 'edit') { var Hh = hr(), k = Hh.status().key, ok = Hh.adjust(k, i.getAttribute('data-id'), msOf(k, i.value), 'Edited on phone'); setTimeout(function () { if (ov) ov.firstChild.innerHTML = sheetHtml(); pillTick(); }, 60); hap(ok ? 10 : 12); } });
    var y0 = 0; ov.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); ov.addEventListener('touchend', function (e) { var s = ov && ov.firstChild; if (!s) return; var dy = e.changedTouches[0].clientY - y0, r = s.getBoundingClientRect(); if (dy > 90 && y0 - r.top < 70) closeClock(); }, { passive: true });
  }
  try { if (window.hubHR && window.hubHR.on) window.hubHR.on(function () { if (ov) drawSheet(); pillTick(); }); else setTimeout(function () { try { window.hubHR.on(function () { if (ov) drawSheet(); pillTick(); }); } catch (e) {} }, 3000); } catch (e) {}
  // ---------- twinkle burst after an Add (stars + moon pulse), ~2.4 s ----------
  var bT = 0;
  function burst() {
    if (!on() || still()) return; H.classList.add('r191-burst'); burstUntil = Date.now() + 2400; try { shootAdd(1); } catch (e) {} skyGo(); clearTimeout(bT); bT = setTimeout(function () { H.classList.remove('r191-burst'); }, 2400);
  }
  // ---------- state ----------
  function inDay() { try { var f = $('fDay'); return !!f && f.style.display !== 'none' && !f.classList.contains('qa-sheet') && !H.classList.contains('qa-only'); } catch (e) { return true; } }
  function mark() {
    var w = on(), a = w && inDay(); H.classList.toggle('r191w', w); if (w) build(); secTick(); H.classList.toggle('r191', a); if (a) skyGo(); if (w && !a) { try { var q = D.createElement('div'); q.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; D.body.appendChild(q); H.style.setProperty('--r191-safe', q.getBoundingClientRect().height + 'px'); q.remove(); } catch (e) {} } if (a) { build(); var sa = 0; try { var p = D.createElement('div'); p.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; D.body.appendChild(p); sa = p.getBoundingClientRect().height; p.remove(); } catch (e) {} H.style.setProperty('--r191-safe', sa + 'px'); H.style.setProperty('--r191-top', (HM + sa) + 'px'); redraw(true); }
    try { var f = $('fDay'); if (f && f.contentDocument && f.contentDocument.documentElement) f.contentDocument.documentElement.classList.toggle('r191d', a); } catch (e) {}
  }
  window.addEventListener('resize', function () { clearTimeout(mark.t); mark.t = setTimeout(mark, 120); });
  try { var fdE = $('fDay'); if (fdE) new MutationObserver(function () { clearTimeout(mark.t2); mark.t2 = setTimeout(mark, 30); }).observe(fdE, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
  // no old-style pop-up: Quick Add always means the Day End Tasks page on the phone
  (function () { var tries = 0, t = setInterval(function () { if (++tries > 40) clearInterval(t); var o = window.hubOpenDayQA; if (!o || o.__r191) return; clearInterval(t); var w = function () { if (!on() || window.innerWidth > 820) return o.apply(this, arguments); try { window.hubShow('day'); } catch (e) {} mark(); setTimeout(function () { try { $('fDay').contentWindow.__r191go.add(); } catch (e) {} }, 60); }; w.__r191 = 1; window.hubOpenDayQA = w; }, 250); })();
  // R269: geometry of the header moon for the rocket show / rings / asteroid (parent-window pixels). rim = lowest point of the orb; lane = tilted ellipses that girdle the visible cap
  function lane(n) {
    var g = geo(), rim = g.cy + g.R, cx0 = g.W / 2, cy0 = rim - 16, A0 = Math.min(100, g.W * 0.26), n2 = Math.max(0, Math.min(10, n | 0)), room = Math.max(8, g.W * 0.47 - 12 - A0), step = n2 > 1 ? Math.min(6, room / (n2 - 1)) : 6, Ao = A0 + step * Math.max(0, n2 - 1);
    return { cx: cx0, cy: cy0, A0: A0, step: step, B0: 8, bstep: 1.1, laneA: Math.min(g.W * 0.47, Ao + 12), laneB: 8 + 1.1 * Math.max(0, n2 - 1) + 4, n: n2, rim: rim, disc: { x: g.W / 2, y: g.cy, R: g.R }, hm: g.hm, W: g.W, top: g.top };
  }
  window.hubR191 = { tex: function () { return SURF; }, texKey: function () { return SURFK; }, geo: geo, lane: lane, on: on, set: function (v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} mark(); }, burst: burst, shoot: function (n) { shootAdd(n || 1); skyGo(); }, shN: function () { return SH.length; }, phase: phase, redraw: function () { redraw(true); }, openClock: openClock };
  mark();
  // slow loop: pill text every second, moon every 20 s (only while the page is visible)
  var tk = 0; setInterval(function () { if (D.hidden || !H.classList.contains('r191')) return; pillTick(); secTick(); if (++tk % 2 === 0) redraw(false); }, 1000);
  setTimeout(function () { mark(); redraw(true); }, 2500); setTimeout(function () { redraw(true); }, 6000);
  D.addEventListener('visibilitychange', function () { if (!D.hidden) { pillTick(); redraw(false); } });

  // R197: error log for the phone. Five quick taps on the section title show the last errors + a few measurements; "Copy" puts them on the clipboard (no deal names, no contact data).
  (function () {
    var E = []; function add(m) { try { E.push(new Date().toISOString().slice(11, 19) + ' ' + String(m).slice(0, 220)); if (E.length > 25) E.shift(); } catch (e) {} }
    window.addEventListener('error', function (e) { add((e.message || 'error') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)); });
    window.addEventListener('unhandledrejection', function (e) { add('promise: ' + ((e.reason && (e.reason.message || e.reason)) || '')); });
    function report() {
      var L = [], g = function (id) { var x = D.getElementById(id); if (!x) return id + ': none'; var r = x.getBoundingClientRect(), c = getComputedStyle(x); return id + ': ' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' d=' + c.display + ' v=' + c.visibility + ' o=' + c.opacity + ' text=' + (x.innerText || '').length; };
      L.push('Report ' + new Date().toISOString()); L.push('UA ' + navigator.userAgent); L.push('screen ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio);
      L.push('html class: ' + H.className); L.push('safe: ' + H.style.getPropertyValue('--r191-safe') + ' current: ' + window.current);
      ['frames', 'analyticsView', 'anIns', 'tasksView', 'dealsView', 'r191Sec', 'r191Sky', 'r191Moon', 'cloudLogin'].forEach(function (i) { L.push(g(i)); });
      try { L.push('deals: ' + window.hubDeals.deals().list.length); } catch (e) { L.push('deals: error ' + e.message); }
      L.push('errors (' + E.length + '):'); E.forEach(function (x) { L.push(x); }); return L.join('\n');
    }
    function show() {
      var o = D.createElement('div'); o.id = 'r197Rep'; o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;color:#ddd;padding:16px;overflow:auto;font:12px/1.4 monospace;white-space:pre-wrap';
      var t = report(), b = D.createElement('button'), c = D.createElement('button'); b.textContent = 'Copy'; c.textContent = 'Close';
      [b, c].forEach(function (x) { x.style.cssText = 'margin:0 8px 12px 0;padding:10px 18px;font:600 14px sans-serif;background:#222;color:#fff;border:0;border-radius:10px'; });
      b.onclick = function () { try { navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select the text and copy'; }); } catch (e) { b.textContent = 'Select the text and copy'; } };
      c.onclick = function () { o.remove(); }; o.appendChild(b); o.appendChild(c); o.appendChild(D.createTextNode('\n' + t)); D.body.appendChild(o);
    }
    var n = 0, tm = 0; D.addEventListener('click', function (e) { var s = e.target && e.target.closest && e.target.closest('#r191Sec'); if (!s) return; n++; clearTimeout(tm); tm = setTimeout(function () { n = 0; }, 1500); if (n >= 5) { n = 0; show(); } }, true);
    window.hubR197 = { report: report, show: show };
  })();
})();

;
// ===== R214/R216: text copied (or cut, or dragged out) by selecting it on the page is plain text only =====
// The browser otherwise puts the app's styled HTML (JetBrains Mono / Sora, sizes, colours) on the clipboard, which shows as an odd font elsewhere.
// Copy buttons already used plain text. Typing boxes (input / textarea) are left alone. Runs in the hub and both frames.
(function () {
  'use strict';
  if (window.__r214pc) return; window.__r214pc = 1;
  function sel() { try { var s = window.getSelection && window.getSelection(); return s && !s.isCollapsed ? s : null; } catch (x) { return null; } }
  function typing() { var a = document.activeElement; return !!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')); }
  function plain(e, dt, cut) {
    try {
      if (!dt || e.__r216 || typing() || Date.now() - (window.__r267btn || 0) < 1000) return; var s = sel(); if (!s) return; var t = s.toString(); if (!t) return;
      e.__r216 = 1; dt.setData('text/plain', t); e.preventDefault();
      if (cut) { try { var a = document.activeElement; if (a && a.isContentEditable) document.execCommand('delete'); } catch (x) {} }
    } catch (x) {}
  }
  function on(t, ev, fn) { try { t.addEventListener(ev, fn, true); } catch (x) {} }
  ['copy', 'cut'].forEach(function (ev) { var h = function (e) { plain(e, e.clipboardData, ev === 'cut'); }; on(window, ev, h); on(document, ev, h); });
  on(document, 'dragstart', function (e) {
    try { if (e.__r216 || typing() || !e.dataTransfer) return; var s = sel(); if (!s) return; var t = s.toString(); if (!t) return; e.__r216 = 1; e.dataTransfer.clearData(); e.dataTransfer.setData('text/plain', t); } catch (x) {}
  });
})();

// ===== R250: the copy BUTTONS put the text on the clipboard as plain text AND as formatted text in the chat font (a clean sans-serif that exists on a PC) =====
// Rich editors (Word, Docs, mail) then paste it in that font; plain chat boxes still get plain text. Selecting text by hand stays plain (R214). Runs in the hub and both frames.
(function () {
  'use strict';
  if (window.__r250cf) return; window.__r250cf = 1;
  var FF = "'Sora','Segoe UI',system-ui,-apple-system,Arial,sans-serif";
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function html(t) { return '<span style="font-family:' + FF + ';font-weight:400">' + esc(t).replace(/ {2,}/g, function (m) { return new Array(m.length + 1).join('&nbsp;'); }).replace(/\r?\n/g, '<br>') + '</span>'; }   // R267: font name only, never a font size (the place you paste keeps its own size)
  try {
    var cb = navigator.clipboard;
    if (cb && cb.writeText && cb.write && window.ClipboardItem && !cb.__r250) {
      var orig = cb.writeText.bind(cb);
      cb.writeText = function (t) {
        t = String(t == null ? '' : t);
        try { return cb.write([new window.ClipboardItem({ 'text/plain': new Blob([t], { type: 'text/plain' }), 'text/html': new Blob([html(t)], { type: 'text/html' }) })]).catch(function () { return orig(t); }); } catch (e) { return orig(t); }
      };
      cb.__r250 = 1;
    }
  } catch (x) {}
  // R267: copy buttons next to boxes (Quick Add) select the text of a visible INPUT / TEXTAREA or of the page and run the browser's copy command: any copy that follows a button press in the last second gets the same two formats. Typing Ctrl+C by hand stays plain.
  var lastBtn = 0;
  function mark(e) { try { var t = e.target && e.target.closest && e.target.closest('button,[role=button],.btn,.cp-chip,[data-cp],[data-copy],a'); if (t) { lastBtn = Date.now(); window.__r267btn = lastBtn; } } catch (x) {} }
  ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (ev) { try { window.addEventListener(ev, function (e) { if (ev === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; mark(e); }, true); } catch (x) {} });
  document.addEventListener('copy', function (e) {
    try {
      if (!e.clipboardData || e.defaultPrevented) return; var a = document.activeElement, t = '';
      if (a && a.tagName === 'TEXTAREA' && (a.hasAttribute('readonly') || a.style.position === 'fixed')) t = a.value.substring(a.selectionStart, a.selectionEnd) || a.value;
      else if (Date.now() - lastBtn < 1000) { if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) { try { t = a.value.substring(a.selectionStart, a.selectionEnd) || a.value; } catch (x) {} } if (!t) { var sl = window.getSelection && window.getSelection(); t = sl && !sl.isCollapsed ? sl.toString() : ''; } }
      if (!t) return;
      e.clipboardData.setData('text/plain', t); e.clipboardData.setData('text/html', html(t)); e.preventDefault();
    } catch (x) {}
  }, true);
})();

;
// ===== Round 274: no text selection / copy when holding; the asteroid is a round meteor (rolling sphere with craters and molten veins, fire tail), a little bigger. =====
// ===== Round 273: free drag + flick anywhere, slingshot (hold, pull back), gravity, bounce, 3-tier moon hit, moonlet hits + chain + overload, combo, debris, scar, bigger realistic asteroid (phone only). =====
// ===== Round 270: the asteroid now travels a wide path - behind the moon, out at the side, across the screen below the header, behind the moon again; moonlets (one per goal hour) orbit closer in. Both live in the layer #r270Lay above the page. =====
// ===== Round 272: flick (swipe on the asteroid / a moonlet / the moon rim), throw the asteroid at the moon, near miss + chain reaction, heat towards the goal, capture + goal wave for moonlets, haptics + sound. None of it is switched off by Reduce Motion. =====
// ===== Round 269: phone only - the Day End entry counter is a small asteroid that orbits the header moon; tap = card with the counts; when the card closes it crashes into the moon =====
// Lives in the hub window (the header moon is here). Counts come from the Day End frame (__r268.counts), the crash is drawn by the frame's orbit engine (__r258.meteor). Hidden everywhere except while the phone look is on and Day End is shown.
(function () {
  'use strict';
  if (window.hubR269a) return;
  var D = document, bo = 0, aW = null, nearAt = {}, swallow = 0, lastLive = 0, bootAt = 0, mlPrev = -1, ratio = 0, ratioAt = 0, warmCss = '', warmAt = 0, hapOn = null, wasFast = false, rcv = null, rcx = null, rot = Math.random() * 6.283, tcv = null, tcx = null, parts = [], tHad = false, colAt = 0, COLS = null, heat = 0, lay = null, mls = [], mlN = 0, ast = null, card = null, num = null, raf = 0, th = Math.random() * 6.283, cur = 0.15, last = 0, hold = false, gone = false, isOpen = false, openAt = 0, closeT = 0, lastTxt = '', lastTxtAt = 0;
  var SP = 0.15, SKS = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'], LAB = { tasks: 'Tasks', calls: 'Calls', whatsapp: 'WhatsApp', tickets: 'Tickets', other: 'Other' }, VAR = { tasks: '--green', calls: '--accent', whatsapp: '--amber', tickets: '--purple', other: '--pink' }, FALL = { tasks: '#4ade80', calls: '#e12a39', whatsapp: '#fbbf24', tickets: '#a78bfa', other: '#ec4899' };
  function R() { return window.hubR191; }
  function fr() { return D.getElementById('fDay'); }
  function fw() { try { return fr().contentWindow; } catch (e) { return null; } }
  function active() { try { var h = R(), f = fr(); if (h && h.on && h.on() && h.lane && f && f.offsetParent && !D.hidden) return true; } catch (e) {} return dkCan(); }
  function metOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.met !== false; } catch (e) { return true; } }
  function colour(w, k) { var v = ''; try { v = w.getComputedStyle(w.document.documentElement).getPropertyValue(VAR[k]).trim(); } catch (e) {} return v || FALL[k]; }
  // ===== Round 285: desktop (computer) - the asteroid and the moonlets orbit the Day End moon inside its box (the shift card). Same bodies and physics as the phone; walls = box edge (cracks, breaks, closes after 10 s), Quick Add panel, typed box, visible Day End area (top / bottom bounce while scrolling). Everything is behind DKS.on. =====
  var DKS = { on: false, ln: null, box: null, view: null, qa: null, ty: null, cr: [], shards: [], tbEl: null, tbUntil: 0, tbv: null, pbx: null, pby: 0, kick: 0, vis: false, cfgAt: 0, cfgV: true, clip: '', seq: 0, canAt: 0, canV: false, canD: true, gAt: 0, gdt: 0.03, fresh: false, rf: true, hot: 0, base: null, sv: 0, scrl: 0, psy: null, brk: true, msz: 0.62, vc: [], fast: false, ms: null }, PHI2 = -0.24, CRK_MS = 10000;
  function dkCfg() { var n = Date.now(); if (n - DKS.cfgAt > 1000) { DKS.cfgAt = n; try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; DKS.cfgV = c.dka !== false; DKS.brk = c.brk !== false; var mz = parseFloat(c.msz); DKS.msz = mz >= 0.3 && mz <= 1 ? mz : 0.62; } catch (e) { DKS.cfgV = true; } } return DKS.cfgV; }
  function phoneOn() { try { var h = R(); return !!(h && h.on && h.on()); } catch (e) { return false; } }
  function dkCan() { var n = performance.now(); if (!DKS.canD && n - DKS.canAt < 1500) return DKS.canV; DKS.canD = false; DKS.canAt = n; var v = false; try { if (!(D.hidden || phoneOn() || !dkCfg())) { var f = fr(); v = !!(f && f.offsetParent && f.offsetWidth > 300); } } catch (e) { v = false; } DKS.canV = v; return v; }
  function inR(r, x, y, p) { p = p || 0; return x > r.l - p && x < r.r + p && y > r.t - p && y < r.b + p; }
  function dkMeasure(n0, sy, sx) {   // the full measuring pass (forces layout): the Day End frame, the moon box, the moon, the Quick Add panel, the box being typed in. Hub pixels, tied to the scroll position it was taken at.
    var f = fr(), w = fw(); if (!f || !w) return false; var d = w.document, wrap = d.getElementById('countdownWrap'); if (!wrap) return false;
    var fo = f.getBoundingClientRect(), r = wrap.getBoundingClientRect(); if (r.width < 60) return false;
    var card = (wrap.closest && wrap.closest('.shift-card')) || wrap.parentElement, cr = card.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var view = { l: Math.max(0, fo.left), t: Math.max(0, fo.top), r: Math.min(vw, fo.right), b: Math.min(vh, fo.bottom) }, box = { l: fo.left + cr.left, t: fo.top + cr.top, r: fo.left + cr.right, b: fo.top + cr.bottom };
    var cx = fo.left + r.left + r.width / 2, cy = fo.top + r.top + r.height / 2, R0 = r.width * 0.31;
    var qa = null, qe = d.getElementById('qaPanel'); if (qe) { var qr = qe.getBoundingClientRect(); if (qr.width > 120 && qr.left < fo.width - 40 && qr.right > 40) qa = { l: Math.max(view.l, fo.left + qr.left), t: Math.max(view.t, fo.top + qr.top), r: Math.min(view.r, fo.left + qr.right), b: Math.min(view.b, fo.top + qr.bottom) }; }
    var ty = null, tyFixed = false, ae = d.activeElement; if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && !/^(checkbox|radio|button|submit|range|color|file)$/.test(ae.type || '')) { var ar = ae.getBoundingClientRect(); if (ar.width > 20 && ar.height > 10) { ty = { l: fo.left + ar.left, t: fo.top + ar.top, r: fo.left + ar.right, b: fo.top + ar.bottom, el: ae }; try { tyFixed = !!(ae.closest && ae.closest('#qaPanel')) || getComputedStyle(ae).position === 'fixed'; } catch (e) {} } }
    DKS.base = { t: n0, sy: sy, sx: sx, box: box, ln: { cx: cx, cy: cy, disc: { R: R0 }, W: r.width }, view: view, qa: qa, ty: ty, tyFixed: tyFixed }; return true;
  }
  function dkGeo() {   // R285: every tick, cheap: the last full measure shifted by the page scroll since then (a full measure every 400 ms, and at once after a click / focus / resize / frame size change)
    var n0 = performance.now(), f = fr(), w = fw(); if (!f || !w) return false; var sy = w.scrollY || 0, sx = w.scrollX || 0, B = DKS.base;
    if (!B || DKS.rf || n0 - B.t > (dkBusy() ? 120 : 400)) { if (!dkMeasure(n0, sy, sx)) return false; B = DKS.base; DKS.rf = false; }
    var dx = B.sx - sx, dy = B.sy - sy, bx = B.box, ln = B.ln, cx = ln.cx + dx, cy = ln.cy + dy;
    DKS.box = { l: bx.l + dx, t: bx.t + dy, r: bx.r + dx, b: bx.b + dy }; DKS.ln = { cx: cx, cy: cy, disc: { x: cx, y: cy, R: ln.disc.R }, W: ln.W, hm: cy, desk: true }; DKS.view = B.view; DKS.qa = B.qa;
    DKS.ty = B.ty ? (B.tyFixed ? B.ty : { l: B.ty.l + dx, t: B.ty.t + dy, r: B.ty.r + dx, b: B.ty.b + dy, el: B.ty.el }) : null;
    var v = DKS.view, b2 = DKS.box; DKS.vis = b2.b > v.t && b2.t < v.b && b2.r > v.l && b2.l < v.r; DKS.gdt = Math.max(0.008, Math.min(0.3, (n0 - DKS.gAt) / 1000)); DKS.gAt = n0; DKS.fresh = true; return true;
  }
  function LN() { return DKS.on ? DKS.ln : R().lane(0); }
  function dkBoxIn() { var v = DKS.view, b = DKS.box; return !!(v && b && b.t >= v.t - 2 && b.t < v.b - 40); }   // R293: the moon box is in view again (its top edge shows)
  function dkOut(b) { return !!(DKS.on && b.sw && !b.sw.box); }
  function dkOpenAt(key, rect, s, c) { var org = (s === 't' || s === 'b') ? rect.l : rect.t; for (var i = 0; i < DKS.cr.length; i++) { var o = DKS.cr[i]; if (o.k === key && o.s === s && o.st === 'open' && Math.abs(c - (org + o.p)) <= o.hw) return true; } return false; }
  function dkCrackAt(key, rect, s, c) { var org = (s === 't' || s === 'b') ? rect.l : rect.t; for (var i = 0; i < DKS.cr.length; i++) { var o = DKS.cr[i]; if (o.k === key && o.s === s && o.st !== 'closing' && Math.abs(c - (org + o.p)) < 70) return o; } return null; }
  function dkMkCrack(key, rect, s, c) {
    var org = (s === 't' || s === 'b') ? rect.l : rect.t, pts = [[0, 0]], u = 0, v = 0, i, br = []; for (i = 0; i < 9; i++) { v += 3 + Math.random() * 3.5; u += (Math.random() - 0.5) * 15; pts.push([u, v]); }
    for (i = 0; i < 2; i++) { var k = 2 + Math.floor(Math.random() * 5); br.push([k, (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 12), 6 + Math.random() * 9]); }
    var o = { id: ++DKS.seq, k: key, s: s, p: c - org, hw: 46, st: 'crack', t0: performance.now(), tOpen: 0, tC: 0, pts: pts, br: br, sp: 0 }; DKS.cr.push(o); if (DKS.cr.length > 8) DKS.cr.shift(); return o;
  }
  function dkOpen(o, x, y) {
    o.st = 'open'; o.tOpen = performance.now(); var T = o.tOpen; sfx('thud', 0.9); sfx('clink', 1); addRing(x, y, 80, 0.7, 2.4, 700); addFlare(x, y, 0.35, 1.2);
    for (var i = 0; i < 7; i++) { var an = Math.random() * 6.2832, sp = 60 + Math.random() * 130; DKS.shards.push({ x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 20, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, rot: Math.random() * 6, w: (Math.random() - 0.5) * 8, sz: 3 + Math.random() * 4, t0: T, d: 900 + Math.random() * 500 }); }
    spark(x, y, 16);
  }
  function dkWallHit(b, key, rect, s, c, x, y, P) {   // a body hit the box edge / Quick Add edge: bounce; the asteroid cracks it when hard, breaks it on the next hard hit or one much harder
    var T0 = HT(), nw = performance.now(); if (P < 120 || nw - (b.whAt || 0) < 120) return false; b.whAt = nw; spark(x, y, b.kind === 'ast' ? 6 : 4); sfx('clink', b.kind === 'ast' ? 0.45 : 0.3); if (b.kind !== 'ast') return false;
    if (P < 0.75 * T0) { addRing(x, y, 34, 0.4, 1.4, 420); return false; }
    var o = dkCrackAt(key, rect, s, c);
    if (o && o.st === 'crack') { if (P >= 0.6 * T0) { dkOpen(o, x, y); return true; } return false; }
    if (o) return false;
    o = dkMkCrack(key, rect, s, c); sfx('clink', 1); addRing(x, y, 60, 0.6, 2, 600); if (P >= 1.6 * T0) { dkOpen(o, x, y); return true; } return false;
  }
  function dkWall(b, rect, key, P) {
    var rr = b.rr || 10, sw = b.sw, e = b.kind === 'ast' ? 0.7 : 0.75;
    function bounce(s, x, y, c, nx, ny) { var vn = b.vx * nx + b.vy * ny, pvx = b.vx, pvy = b.vy; if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; } if (dkWallHit(b, key, rect, s, c, x, y, P) && vn < 0) { b.vx = pvx * 0.7; b.vy = pvy * 0.7; } }   // the hit that breaks the wall carries the body through
    if (sw[key]) {
      var L = rect.l + rr, Rr = rect.r - rr, T = rect.t + rr, Bm = rect.b - rr;
      if (b.x < L) { if (dkOpenAt(key, rect, 'l', b.y)) { if (b.x < rect.l) sw[key] = false; } else { b.x = L; bounce('l', rect.l, b.y, b.y, 1, 0); } } else if (b.x > Rr) { if (dkOpenAt(key, rect, 'r', b.y)) { if (b.x > rect.r) sw[key] = false; } else { b.x = Rr; bounce('r', rect.r, b.y, b.y, -1, 0); } }
      if (sw[key]) { if (b.y < T) { if (dkOpenAt(key, rect, 't', b.x)) { if (b.y < rect.t) sw[key] = false; } else { b.y = T; bounce('t', b.x, rect.t, b.x, 0, 1); } } else if (b.y > Bm) { if (dkOpenAt(key, rect, 'b', b.x)) { if (b.y > rect.b) sw[key] = false; } else { b.y = Bm; bounce('b', b.x, rect.b, b.x, 0, -1); } } }
    } else if (b.x > rect.l - rr && b.x < rect.r + rr && b.y > rect.t - rr && b.y < rect.b + rr) {
      var dl = b.x - (rect.l - rr), dr = (rect.r + rr) - b.x, dtp = b.y - (rect.t - rr), db = (rect.b + rr) - b.y, m = Math.min(dl, dr, dtp, db);
      if (m === dl) { if (dkOpenAt(key, rect, 'l', b.y)) { if (b.x > rect.l) sw[key] = true; } else { b.x = rect.l - rr; bounce('l', rect.l, b.y, b.y, -1, 0); } }
      else if (m === dr) { if (dkOpenAt(key, rect, 'r', b.y)) { if (b.x < rect.r) sw[key] = true; } else { b.x = rect.r + rr; bounce('r', rect.r, b.y, b.y, 1, 0); } }
      else if (m === dtp) { if (dkOpenAt(key, rect, 't', b.x)) { if (b.y > rect.t) sw[key] = true; } else { b.y = rect.t - rr; bounce('t', b.x, rect.t, b.x, -0, -1); } }
      else { if (dkOpenAt(key, rect, 'b', b.x)) { if (b.y < rect.b) sw[key] = true; } else { b.y = rect.b + rr; bounce('b', b.x, rect.b, b.x, 0, 1); } }
    }
  }
  function dkTyped(b, P) {   // the box being typed in is solid; a hard hit by the asteroid breaks it (looks only, typing is never touched) and the body goes through for 10 s
    var r = DKS.ty, now = performance.now(), rr = b.rr || 10; if (!r) return; if (DKS.tbEl === r.el && now < DKS.tbUntil) return;
    if (!(b.x > r.l - rr && b.x < r.r + rr && b.y > r.t - rr && b.y < r.b + rr)) return;
    if (b.kind === 'ast' && P >= 0.75 * HT()) { DKS.tbEl = r.el; DKS.tbUntil = now + CRK_MS; DKS.tbv = { l: r.l, t: r.t, r: r.r, b: r.b, t0: now }; sfx('thud', 0.7); sfx('clink', 1); spark(b.x, b.y, 14); addRing(b.x, b.y, 60, 0.6, 2, 600); for (var i = 0; i < 6; i++) { var an = Math.random() * 6.2832, sp = 50 + Math.random() * 110; DKS.shards.push({ x: b.x, y: b.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, rot: Math.random() * 6, w: (Math.random() - 0.5) * 8, sz: 2.5 + Math.random() * 3.5, t0: now, d: 800 + Math.random() * 400 }); } return; }
    var dl = b.x - (r.l - rr), dr = (r.r + rr) - b.x, dt = b.y - (r.t - rr), db = (r.b + rr) - b.y, m = Math.min(dl, dr, dt, db), e = 0.7;
    if (m === dl) { b.x = r.l - rr; if (b.vx > 0) b.vx *= -e; } else if (m === dr) { b.x = r.r + rr; if (b.vx < 0) b.vx *= -e; } else if (m === dt) { b.y = r.t - rr; if (b.vy > 0) b.vy *= -e; } else { b.y = r.b + rr; if (b.vy < 0) b.vy *= -e; }
    spark(b.x, b.y, 3); sfx('clink', 0.3);
  }
  function dkView(b) {   // the visible Day End area: a wall on every side. R293: the top / bottom no longer add the scroll speed; a free body bounces once, then breaks through and rides with the page
    var v = DKS.view, rr = b.rr || 10, e = dkOut(b) ? 0.85 : 0.7, hit = false, now = performance.now(), fly = b.mode === 'fly' && DKS.brk;
    var mx = rr * 0.3;
    if (b.x < v.l + mx) { b.x = v.l + mx; if (b.vx < 0) { b.vx *= -e; hit = true; } } else if (b.x > v.r - mx) { b.x = v.r - mx; if (b.vx > 0) { b.vx *= -e; hit = true; } }
    var lo = v.t + rr, hi = v.b - rr;
    if (b.br) {   // already through an edge: tied to the page; back inside = the edge closes behind it
      if (b.br === 't' && b.y > lo + 4) dkBack(b); else if (b.br === 'b' && b.y < hi - 4) dkBack(b);
      return hit;
    }
    if (b.y < lo) { if (fly) dkEdge(b, 't', lo, now); else { b.y = lo; if (b.vy < 0) { b.vy *= -e; hit = true; } } }
    else if (b.y > hi) { if (fly) dkEdge(b, 'b', hi, now); else { b.y = hi; if (b.vy > 0) { b.vy *= -e; hit = true; } } }
    return hit;
  }
  function dkEdge(b, s, lim, now) {   // free body at the top / bottom edge: first touch = one soft bounce + crack; next touch within 1.2 s, or while the page still moves = breaks through
    var bn = b.bn, again = bn && bn.s === s && now - bn.at < 1200, moving = now - DKS.scrl < 220;
    var pushV = moving ? Math.min(900, Math.abs(DKS.sv) * 0.8 + 120) : 0;   // R296: scrolling never carries it out of view: the edge pushes it back in (ceiling pushes it down, floor pushes it up) while the page moves
    if (moving && (!bn || bn.s !== s || now - bn.at > 1500)) { b.y = lim; b.vy = s === 't' ? Math.max(b.vy, pushV) : Math.min(b.vy, -pushV); return; }   // R327: scrolling alone never makes sparks, cracks or sounds
    if (!bn || bn.s !== s || now - bn.at > 1500) {
      b.y = lim; var sp = Math.min(500, Math.abs(b.vy)) * 0.5; b.vy = s === 't' ? Math.max(60, sp, pushV) : -Math.max(60, sp, pushV); b.bn = { s: s, at: now, x: b.x }; dkViewCrack(s, b.x, false); spark(b.x, b.y, 5); sfx('clink', b.kind === 'ast' ? 0.5 : 0.3); sfx('thud', 0.3); return;
    }
    if (again && !moving) { b.br = s; b.brAt = now; b.bn = null; dkBreakFx(b, s, lim); return; }   // only a second throw at the edge breaks through
    b.y = lim; if (moving) b.vy = s === 't' ? Math.max(b.vy, pushV) : Math.min(b.vy, -pushV); else if (s === 't' ? b.vy < 0 : b.vy > 0) b.vy *= -0.5;
  }
  function dkBack(b) { b.br = null; b.bn = null; var n = performance.now(); DKS.vc.forEach(function (c) { if (c.st === 'open') { c.st = 'closing'; c.tc = n; } }); sfx('whoosh', 0.35, 'down'); }
  function dkViewCrack(s, x, open) { var v = DKS.view, pts = [[0, 0]], u = 0, w = 0, i; for (i = 0; i < 8; i++) { w += 3 + Math.random() * 3; u += (Math.random() - 0.5) * 14; pts.push([u, w]); } DKS.vc.push({ s: s, x: x, y: s === 't' ? v.t : v.b, t0: performance.now(), st: open ? 'open' : 'crack', pts: pts, tc: 0, glow: 0 }); if (DKS.vc.length > 6) DKS.vc.shift(); }
  function dkBreakFx(b, s, lim) {   // R293: the break-through per tier (moonlets get a smaller copy)
    var big = b.kind === 'ast', T = big ? TI.T : Math.min(TI.T, 2), x = b.x, y = s === 't' ? DKS.view.t : DKS.view.b, nw = performance.now(), k = big ? 1 : 0.55, i, an, sp;
    var c = DKS.vc.filter(function (q) { return q.s === s && Math.abs(q.x - x) < 80 && q.st === 'crack'; })[0]; if (c) { c.st = 'open'; c.t0 = nw; } else dkViewCrack(s, x, true);
    sfx('whoosh', 0.6 * k + 0.2, s === 't' ? 'up' : 'down'); sfx('thud', 0.5 * k); sfx('clink', 0.8 * k); spark(x, y, Math.round((8 + 2 * T) * k)); addRing(x, y, 70 * k + 10, 0.6, 2.2, 700); addFlare(x, y, 0.25 * k, 1.1);
    var ns = T <= 1 ? 4 : T === 2 ? 3 : T === 3 ? 10 : 7; if (T >= 7) ns = 12; if (T >= 8) ns = 18; if (nw - (DKS.bfx || 0) < 1800) ns = 0; DKS.bfx = nw;   // R295: repeated break-throughs within 1.8 s make no new debris cloud
    for (i = 0; i < (ns ? Math.round(ns * k + 1) : 0); i++) { an = (s === 't' ? 1.5708 : -1.5708) + (Math.random() - 0.5) * (T >= 3 ? 3 : 2); sp = 50 + Math.random() * (T >= 3 ? 190 : 110); DKS.shards.push({ x: x + (Math.random() - 0.5) * 40, y: y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, rot: Math.random() * 6, w: (Math.random() - 0.5) * 8, sz: 2.5 + Math.random() * 3.5, t0: nw, d: 800 + Math.random() * 500, gold: T >= 8 }); }
    if (big) {
      if (T === 2) { addRing(x - 40, y, 40, 0.4, 1.4, 500); addRing(x + 40, y, 40, 0.4, 1.4, 500); }
      if (T >= 4) setTimeout(function () { try { if (AB.br) { sfx('whoosh', 0.4, 'up'); spark(AB.x, y, 6); } } catch (e) {} }, 180);
      if (T === 5) { DKS.vc.forEach(function (q) { q.glow = nw; }); sfx('hum', 5); }
      if (T >= 6) { addRing(x, y, 160, 0.55, 2.2, 1100); mls.forEach(function (q) { if (q.mode === 'orbit') q.wob = { t: Date.now(), dx: 0, dy: s === 't' ? 1 : -1 }; }); }
      if (T >= 7) { TI.crX = nw; setTimeout(function () { try { spark(x, s === 't' ? DKS.view.t + 90 : DKS.view.b - 90, 10); } catch (e) {} }, 500); }
      if (T >= 8) { addFlare(x, y, 0.7, 1.8); FX.halo.push({ t0: nw, d: 1600, r0: 1.0, r1: 1.4, a: 0.5, c: GOLD }); sfx('boom', 0.5); screenFlash(); }
    }
  }
  function dkWalls(b, P) { if (!DKS.view || !b.sw) return false; if (DKS.box) dkWall(b, DKS.box, 'box', P); if (DKS.qa) dkWall(b, DKS.qa, 'qa', P); if (DKS.ty) dkTyped(b, P); return dkView(b); }
  function dkHome(b) {   // 7 s untouched outside the box: the asteroid turns into a meteor and hits the moon, a moonlet flies home
    b.uAt = performance.now();
    if (b.kind === 'ast') { var ok = false; try { ok = fire(); } catch (e) {} if (ok) { AB.mode = 'orbit'; AB.sw = null; AB.vx = AB.vy = 0; } else toReturn(b, 1.0); } else toReturn(b, 1.1);
  }
  function dkAllHome() { var any = false; [AB].concat(mls).forEach(function (b) { if (b.mode === 'fly' || b.mode === 'held') { toReturn(b, 0.9); any = true; } }); aim = null; if (any) sfx('whoosh', 0.4, 'down'); return any; }
  function dkShift(b, dx, dy) { if (b.px != null) { b.px += dx; b.py += dy; } if (b.mode === 'fly') { b.x += dx; b.y += dy; if (b.qx != null) { b.qx += dx; b.qy += dy; } } else if (b.mode === 'return') { b.x0 += dx; b.y0 += dy; } if (b.tr) b.tr.forEach(function (q) { q.x += dx; q.y += dy; }); }
  function dkCrackTick(T) {
    for (var vi = DKS.vc.length - 1; vi >= 0; vi--) { var q = DKS.vc[vi]; if (q.st === 'crack' && T - q.t0 > 1500) DKS.vc.splice(vi, 1); else if (q.st === 'open' && T - q.t0 > CRK_MS) { q.st = 'closing'; q.tc = T; } else if (q.st === 'closing' && T - q.tc > 650) DKS.vc.splice(vi, 1); }
    for (var i = DKS.cr.length - 1; i >= 0; i--) { var o = DKS.cr[i];
      if (o.st === 'crack' && T - o.t0 > CRK_MS) DKS.cr.splice(i, 1);
      else if (o.st === 'open' && T - o.tOpen > CRK_MS) { o.st = 'closing'; o.tC = T; }
      else if (o.st === 'closing' && T - o.tC > 650) { DKS.cr.splice(i, 1); var rect = o.k === 'box' ? DKS.box : DKS.qa; if (rect) { var hz = o.s === 't' || o.s === 'b', px = hz ? rect.l + o.p : (o.s === 'l' ? rect.l : rect.r), py = hz ? (o.s === 't' ? rect.t : rect.b) : rect.t + o.p; FX.pulses.push({ x: px, y: py, t0: T }); sfx('ring', 0.7); } }
    }
  }
  function drawWalls(x, T, C, dtf) {
    DKS.cr.forEach(function (o) {
      var rect = o.k === 'box' ? DKS.box : DKS.qa; if (!rect) return; var hz = o.s === 't' || o.s === 'b', org = hz ? rect.l : rect.t, ex = hz ? org + o.p : (o.s === 'l' ? rect.l : rect.r), ey = hz ? (o.s === 't' ? rect.t : rect.b) : org + o.p, ix = hz ? 0 : (o.s === 'l' ? 1 : -1), iy = hz ? (o.s === 't' ? 1 : -1) : 0, ux = hz ? 1 : 0, uy = hz ? 0 : 1;
      function X(u, v) { return ex + ux * u + ix * v; } function Y(u, v) { return ey + uy * u + iy * v; }
      var g = Math.min(1, (T - o.t0) / 260), age = o.st === 'crack' ? T - o.t0 : T - o.tOpen, al = o.st === 'crack' ? 0.9 * (1 - 0.7 * age / CRK_MS) : (o.st === 'open' ? 0.45 : 0.45 * (1 - (T - o.tC) / 650)), n = Math.max(2, Math.ceil(g * o.pts.length));
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 9; x.strokeStyle = rgb(C.t4, 1, al.toFixed(3)); x.lineWidth = 1.4;
      x.beginPath(); for (var i = 0; i < n; i++) { var p = o.pts[i]; if (i) x.lineTo(X(p[0], p[1]), Y(p[0], p[1])); else x.moveTo(X(p[0], p[1]), Y(p[0], p[1])); } x.stroke();
      x.lineWidth = 1; o.br.forEach(function (q) { if (q[0] >= n) return; var p = o.pts[q[0]]; x.beginPath(); x.moveTo(X(p[0], p[1]), Y(p[0], p[1])); x.lineTo(X(p[0] + q[1], p[1] + q[2]), Y(p[0] + q[1], p[1] + q[2])); x.stroke(); });
      if (o.st !== 'crack') {
        var hw = o.hw, blink = 1; if (o.st === 'open') { var left = CRK_MS - (T - o.tOpen); if (left < 2000) blink = 0.55 + 0.45 * Math.sin(T / (60 + left / 18)); } if (o.st === 'closing') { hw = o.hw * (1 - Math.min(1, (T - o.tC) / 650)); blink = 1; }
        var a2 = (0.9 * blink).toFixed(3); x.strokeStyle = rgb(C.t4, 1, a2); x.lineWidth = 2.4;
        [-1, 1].forEach(function (sg) { x.beginPath(); x.moveTo(X(sg * hw, -9), Y(sg * hw, -9)); x.lineTo(X(sg * hw, 18), Y(sg * hw, 18)); x.stroke(); });
        x.fillStyle = rgb(C.t2, 1, (0.12 * blink).toFixed(3)); x.beginPath(); x.moveTo(X(-hw, -9), Y(-hw, -9)); x.lineTo(X(hw, -9), Y(hw, -9)); x.lineTo(X(hw, 18), Y(hw, 18)); x.lineTo(X(-hw, 18), Y(-hw, 18)); x.closePath(); x.fill();
        if (o.st === 'open' && T - o.sp > 230) { o.sp = T; var sg2 = Math.random() < 0.5 ? -1 : 1; spark(X(sg2 * hw, 0), Y(sg2 * hw, 0), 1); }
      }
      x.restore();
    });
    DKS.vc.forEach(function (q) { var g = Math.min(1, (T - q.t0) / 260), age = T - q.t0, al = q.st === 'crack' ? 0.9 * (1 - age / 1500) : q.st === 'open' ? 0.7 : 0.7 * (1 - (T - q.tc) / 650), n = Math.max(2, Math.ceil(g * q.pts.length)), sg = q.s === 't' ? 1 : -1, cc = q.glow && T - q.glow < 2500 ? C.g2 : C.t4; x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 9; x.strokeStyle = rgb(cc, 1, Math.max(0, al).toFixed(3)); x.lineWidth = 1.4; x.beginPath(); for (var i = 0; i < n; i++) { var p = q.pts[i]; if (i) x.lineTo(q.x + p[0], q.y + sg * p[1]); else x.moveTo(q.x + p[0], q.y + sg * p[1]); } x.stroke(); if (q.st !== 'crack') { var hw = q.st === 'closing' ? 46 * (1 - (T - q.tc) / 650) : 46; x.lineWidth = 2.4; x.beginPath(); x.moveTo(q.x - hw, q.y); x.lineTo(q.x + hw, q.y); x.stroke(); } x.restore(); });
    DKS.shards = DKS.shards.filter(function (s) { var t = (T - s.t0) / s.d; if (t >= 1) return false; s.x += s.vx * dtf; s.y += s.vy * dtf; s.vx *= 0.97; s.vy = s.vy * 0.97 + 40 * dtf; s.rot += s.w * dtf; var al = (1 - t) * 0.9; x.save(); x.globalCompositeOperation = 'lighter'; x.translate(s.x, s.y); x.rotate(s.rot); x.fillStyle = rgb(s.gold ? GOLD : C.t4, 1, al.toFixed(3)); x.shadowColor = rgb(s.gold ? GOLD : C.t2, 1, 1); x.shadowBlur = 6; x.beginPath(); x.moveTo(s.sz, 0); x.lineTo(-s.sz * 0.7, s.sz * 0.6); x.lineTo(-s.sz * 0.4, -s.sz * 0.8); x.closePath(); x.fill(); x.restore(); return true; });
    if (DKS.tbv) { var tv = DKS.tbv, tt = T - tv.t0; x.save(); x.globalCompositeOperation = 'lighter'; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; if (tt < 700) { x.strokeStyle = rgb(C.t4, 1, (0.9 * (1 - tt / 700)).toFixed(3)); x.lineWidth = 2; x.strokeRect(tv.l - tt / 40, tv.t - tt / 40, tv.r - tv.l + tt / 20, tv.b - tv.t + tt / 20); }
      if (DKS.ty && DKS.ty.el === DKS.tbEl && T < DKS.tbUntil) { x.setLineDash([4, 5]); x.strokeStyle = rgb(C.t2, 1, (0.3 + 0.12 * Math.sin(T / 300)).toFixed(3)); x.lineWidth = 1; x.strokeRect(DKS.ty.l, DKS.ty.t, DKS.ty.r - DKS.ty.l, DKS.ty.b - DKS.ty.t); } else if (tt > 700) DKS.tbv = null; x.restore(); }
  }
  // ---------- R272: flick ----------
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function hap(n) { try { if (window.hubHaptic) window.hubHaptic(n); } catch (e) {} }
  function sfx(k, v, d) { try { var w = fw(); if (w && w.__r258 && w.__r258.sfx) w.__r258.sfx(k, v, d); } catch (e) {} }
  function boostFrom(t, vx, vy) {   // angular kick on an orbit x = cos t, y = sin t from a swipe (px/s)
    var d = Math.sin(t), c = Math.cos(t), b; if (Math.abs(vx) >= Math.abs(vy) && Math.abs(d) > 0.3) b = -sgn(vx) * sgn(d) * Math.abs(vx) / 260; else b = sgn(vy) * sgn(c) * Math.abs(vy) / 260; return cl(b, -2.2, 2.2);
  }
  function drag(el, who, onTap) {   // tap (moved < 8 px) = onTap, swipe = flick of this object
    var st = null;
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); st = { x: e.clientX, y: e.clientY, s: [{ x: e.clientX, y: e.clientY, t: performance.now() }] }; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    el.addEventListener('pointermove', function (e) { if (!st) return; st.s.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (st.s.length > 8) st.s.shift(); });
    function up(e, cancel) {
      if (!st) return; var s0 = st; st = null; try { el.releasePointerCapture(e.pointerId); } catch (x) {} if (cancel) return;
      var dist = Math.hypot(e.clientX - s0.x, e.clientY - s0.y); if (dist < 8) { onTap(); return; }
      var now = performance.now(), sm = s0.s.filter(function (q) { return now - q.t < 110; }); if (sm.length < 2) sm = s0.s.slice(-2); var a = sm[0], b = sm[sm.length - 1], dt = Math.max(0.016, (b.t - a.t) / 1000);
      flick(who(), (b.x - a.x) / dt, (b.y - a.y) / dt);
    }
    el.addEventListener('pointerup', function (e) { up(e, false); }); el.addEventListener('pointercancel', function (e) { up(e, true); });
  }
  function flick(who, vx, vy) {
    var sp = Math.hypot(vx, vy); if (sp < 120) return; var w = fw();
    if (who === 'ast') {
      if (isOpen || gone) return;
      // throw: a fast flick straight at the moon = the meteor crash
      try { var ln = LN(), r = ast.getBoundingClientRect(), tx = ln.disc.x - (r.left + r.width / 2), ty = ln.disc.y - (r.top + r.height / 2), tl = Math.hypot(tx, ty) || 1, cs = (vx * tx + vy * ty) / (sp * tl);
        if (sp > 520 && cs > 0.82 && metOn() && w && w.__r258 && w.__r258.meteor && !(w.__r126 && w.__r126.active && w.__r126.active())) { hap(14); sfx('whoosh', 1); bo = 0; fire(); return; } } catch (e) {}
      bo = cl(bo + boostFrom(th, vx, vy), -2.2, 2.2); hap(4); sfx('whoosh', Math.min(1, sp / 1400)); return;
    }
    var m = who; m.bo = cl((m.bo || 0) + boostFrom(m.th, vx, vy), -2.2, 2.2); hap(4); sfx('whoosh', Math.min(1, sp / 1400));
  }
  // swipe along the header moon = spin all the moonlets like a wheel
  (function () {
    var st = null;
    D.addEventListener('pointerdown', function (e) {
      try { if (!active() || !mls.length || DKS.on) return; var ln = R().lane(0); if (e.clientY > ln.hm || e.clientY < 0) return; if (e.target.closest && e.target.closest('#r269Ast,.r270-ml,#r191Menu,#r191Search,.r191-pill,#r191Clk,button,a,input,select,textarea')) return;
        st = { x: e.clientX, y: e.clientY, t: performance.now(), s: [{ x: e.clientX, t: performance.now() }] }; } catch (x) { st = null; }
    }, true);
    D.addEventListener('pointermove', function (e) { if (!st) return; st.s.push({ x: e.clientX, t: performance.now() }); if (st.s.length > 8) st.s.shift(); }, true);
    function end(e, cancel) {
      if (!st) return; var s0 = st; st = null; if (cancel) return; var dx = e.clientX - s0.x, dy = e.clientY - s0.y; if (Math.abs(dx) < 24 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      var now = performance.now(), sm = s0.s.filter(function (q) { return now - q.t < 130; }); if (sm.length < 2) sm = s0.s.slice(-2); var a = sm[0], b = sm[sm.length - 1], vx = (b.x - a.x) / Math.max(0.016, (b.t - a.t) / 1000); if (Math.abs(vx) < 160) return;
      var kk = -sgn(vx) * cl(Math.abs(vx) / 260, 0.4, 2.2); mls.forEach(function (m) { m.bo = cl((m.bo || 0) + kk, -2.2, 2.2); }); hap(4); sfx('whoosh', Math.min(1, Math.abs(vx) / 1400)); swallow = Date.now() + 450;
    }
    D.addEventListener('pointerup', function (e) { end(e, false); }, true); D.addEventListener('pointercancel', function (e) { end(e, true); }, true);
    D.addEventListener('click', function (e) { if (Date.now() < swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
  })();
  // ===== Round 273: free drag / flick anywhere, slingshot, gravity, bounce, moon hits (3 tiers), moonlet hits + chain + overload, combo, debris, scar. Each of the asteroid and the moonlets is a "body": orbit | held | fly | return. =====
  var AB = { kind: 'ast', id: 0, mode: 'orbit', x: 0, y: 0, vx: 0, vy: 0, cvx: 0, cvy: 0, px: 0, py: 0, s: 1, t: 0, idle: 0, retT: 0, retD: 1, x0: 0, y0: 0, tx: 0, ty: 0, ax: 0, ay: 0, rr: 22, mass: 3, vis: 1, charge: 0, fire: 0, cz: 0 };
  var fxc = null, fxx = null, fxHad = false, FX = { rings: [], flares: [], scars: [], balls: [], chips: [], pulses: [], edges: [], halo: [] }, conAt = 0, pfEl = null, aim = null, comboN = 0, comboAt = 0, cmbEl = null, pend = null, hardAt = 0, knocks = [], ovlAt = 0, respawn = 0, pcool = {}, fxLast = 0, smAcc = 0, frAcc = 0, tum = Math.random() * 6.283;
  // R348: lw()/lh() are called many times per frame; clientWidth/clientHeight force layout. Cached for 150 ms, dropped on resize.
  var lwC = 0, lhC = 0, lwT = 0; try { window.addEventListener('resize', function () { lwT = 0; }); } catch (e) {}
  function lwh() { var n = performance.now(); if (n - lwT > 150) { lwT = n; lwC = lay ? (lay.clientWidth || 390) : 390; lhC = lay ? (lay.clientHeight || 800) : 800; } }
  function lw() { if (DKS.on) return window.innerWidth; lwh(); return lwC; }
  function lh() { if (DKS.on) return window.innerHeight; lwh(); return lhC; }
  function tg(t) { try { return performance.now() > t; } catch (e) { return true; } }
  function toReturn(b, dur) { b.cd = 0; b.br = null; b.bn = null; b.mode = 'return'; b.x0 = b.x; b.y0 = b.y; b.retT = 0; b.retD = dur || 1.1; b.vx = b.vy = 0; b.charge = 0; b.fire = 0; }
  function launch(b, vx, vy, fire, passive) { try { if (window.hubR349 && window.hubR349.hit) window.hubR349.hit(b.kind === 'ast' ? 'ast' : 'mlt', 0, 1); } catch (e9) {} b.cd = passive ? 9 : 0; if (b.kind === 'ast' && TI.T >= 7) TI.crX = performance.now(); b.br = null; b.bn = null; b.uAt = performance.now(); var s = Math.hypot(vx, vy), c = 3300; if (s > c) { vx *= c / s; vy *= c / s; } b.mode = 'fly'; b.vx = vx; b.vy = vy; b.pk = 0; b.t = 0; b.idle = 0; b.charge = 0; b.fire = fire ? 1 : 0; comboN = 0; comboAt = 0; }
  // ===== Round 282: asteroid tiers T0..T8 (= hours today at the goal, same count as the rocket tiers). State + helpers; effects are in paintRock / drawTail / drawTier / moonHit / hitMl.
  var EMB = [], emAt = 0, conGold = false, cmpClink = 0, edgeAt = 0, msSeen = -1, msSig = '', TN = ['Rock', 'Ember', 'Dust', 'Swell', 'Companion', 'Hum', 'Shock', 'Crown', 'Gold'];
  var TI = { T: 0, init: false, cmpIn: 0, hum: 0, shk: 0, chain: [], conA: 0, rktA: 0, crX: 0, dsc: null, upEl: null }, TK = [0, 0.5, 0.6, 1, 1, 1, 1, 1, 1];
  var TXT = ['grey, dull rock', 'embers in the craters, short warm tail', 'lava lines and a dust ring', '15% bigger, steady fire tail and orbit trail', 'a companion rock', 'two-tone flame and a hum', 'a shock ring every 10 s', 'a crown of 7 fragments', 'white-hot gold, comet tail, screen flash'];
  function szK() { return (DKS.on ? DKS.msz : 1) * (TI.T >= 8 ? 1.25 : TI.T >= 3 ? 1.15 : 1); }   // R286: the asteroid is 38% smaller on the computer only
  function HT() { return 800 - 300 * TI.T / 8; }
  function MT() { return 400 - 100 * TI.T / 8; }
  function tcol(C) { try { if (TI.T >= 8 && window.hubR354) return window.hubR354.hiCol(C, TI.T); } catch (e54) {} return TI.T >= 8 ? { t2: [255, 196, 84], t3: C.t3, t4: [255, 240, 190], g2: [255, 250, 225] } : C; }
  function tierUi() { if (!ast) return; var T = TI.T, b = ast.querySelector('.r282-tb'); if (T >= 1) ast.setAttribute('data-t', T); else ast.removeAttribute('data-t'); if (b) b.textContent = 'T' + T; }
  function levelUp() {
    var T = TI.T, x = AB.x, y = AB.y; if (!lay || gone) return; addFlare(x, y, 0.9, 1.8); addRing(x, y, 60, 0.8, 2.4, 900); addRing(x, y, 110, 0.55, 2, 1200, 150); FX.pulses.push({ x: x, y: y, t0: performance.now() }); hap([10, 40, 10, 40, 18]); sfx('twinkle', T); try { if (window.hubR354) window.hubR354.up(T); } catch (e54) {}
    try { if (ast && ast.animate) ast.animate([{ filter: 'brightness(2.6)' }, { filter: 'none' }], { duration: 900, easing: 'ease-out' }); } catch (e) {}
    if (!TI.upEl) { TI.upEl = D.createElement('span'); TI.upEl.id = 'r282Up'; TI.upEl.setAttribute('aria-hidden', 'true'); lay.appendChild(TI.upEl); }
    var el = TI.upEl; el.textContent = 'Tier ' + T; el.style.left = Math.max(30, Math.min(lw() - 30, x)) + 'px'; el.style.top = Math.max(20, y - 34) + 'px'; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); setTimeout(function () { if (TI.upEl === el && Date.now() - lastUp > 1500) el.classList.remove('on'); }, 1700); lastUp = Date.now(); lvlFx(T, x, y);
  }
  function edgeGlow(a) { try { if (!lay || !lay.animate || performance.now() - edgeAt < 1200) return; edgeAt = performance.now(); var c = cols().t2.join(','); lay.animate([{ boxShadow: 'inset 0 0 0 0 rgba(' + c + ',0)' }, { boxShadow: 'inset 0 0 60px 3px rgba(' + c + ',' + (a || 0.3) + ')', offset: 0.35 }, { boxShadow: 'inset 0 0 0 0 rgba(' + c + ',0)' }], { duration: 900, easing: 'ease-out' }); } catch (e) {} }
  function starSweep() { try { var R0 = R(); if (R0 && R0.shoot) R0.shoot(3); } catch (e) {} try { var f = fw(); if (f && f.__r170Twinkle) f.__r170Twinkle(); } catch (e) {} }
  function lvlFx(T, x, y) {   // R293: a level-up animation per tier
    var rr = AB.rr || 20, i, now = performance.now();
    if (T === 1) { emit('smoke', x, y, 0, 0, 8); for (i = 0; i < 8; i++) EMB.push({ x: x + (Math.random() - 0.5) * 12, y: y, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 40, t0: now }); sfx('twinkle', 1); }
    else if (T === 2) { addRing(x, y, rr * 5, 0.5, 1.6, 1200); addRing(x, y, rr * 8, 0.3, 1.2, 1500, 200); }
    else if (T === 3) { try { ast.animate([{ scale: '1' }, { scale: '1.35' }, { scale: '1' }], { duration: 700, easing: 'ease-out' }); } catch (e) {} addRing(x, y, 70, 0.8, 2.4, 800); }
    else if (T === 4) { TI.cmpIn = now; }
    else if (T === 5) { sfx('hum', 5, 0.8); edgeGlow(0.4); }
    else if (T === 6) { addRing(x, y, 260, 0.6, 2.4, 1400); starSweep(); }
    else if (T === 7) { TI.crX = now; }
    else if (T >= 8) { screenFlash(); mls.forEach(function (m, k) { setTimeout(function () { flash(m); }, 200 + k * 120); }); addRing(x, y, 90, 0.8, 2.4, 900); }
  }
  var lastUp = 0;
  function tierUpdate(w, now) {
    var n = 0; try { n = Math.max(0, Math.min(8, w.__r258.ghCount() | 0)); } catch (e) { return; }
    if (!TI.init) { TI.init = true; TI.T = n; tierUi(); return; }
    if (n !== TI.T) { var up = n > TI.T; TI.T = n; tierUi(); if (up && Date.now() - bootAt > 6000) levelUp(); }
  }
  function scatterCrown() { TI.crX = performance.now(); }
  function screenFlash() { if (!lay) return; var f = D.createElement('div'); f.style.cssText = DKS.on && DKS.box ? 'position:absolute;left:' + DKS.box.l + 'px;top:' + DKS.box.t + 'px;width:' + (DKS.box.r - DKS.box.l) + 'px;height:' + (DKS.box.b - DKS.box.t) + 'px;border-radius:22px;background:#fff;pointer-events:none;opacity:0;z-index:5' : 'position:absolute;inset:0;background:#fff;pointer-events:none;opacity:0;z-index:5'; lay.appendChild(f); try { f.animate([{ opacity: DKS.on ? 0.3 : 0.8 }, { opacity: 0 }], { duration: 750, easing: 'ease-out' }); } catch (e) {} setTimeout(function () { f.remove(); }, 800); }
  function miniRocket() { try { var w = fw(), d0 = TI.dsc; if (!w || !w.__r258 || !d0) return; hap([12, 40, 12]); w.__r258.go({ from: { x: d0.x, y: d0.y }, onLand: function () {} }); } catch (e) {} }
  function tierChain(now) {
    var t = TI.T; TI.chain.push(now); TI.chain = TI.chain.filter(function (q) { return now - q < 4000; });
    if (t >= 5 && TI.chain.filter(function (q) { return now - q < 3000; }).length >= 3 && now - TI.conA > 6000) { TI.conA = now; conAt = now; sfx('twinkle', t); }
    if (t >= 8 && TI.chain.length >= 5 && now - TI.rktA > 20000) { TI.rktA = now; TI.chain = []; miniRocket(); }
  }
  function tierHtml() { var T = TI.T; return '<div class="rc-t">Tier <b>' + T + '</b> / 8 · ' + TN[T] + '<small>' + TXT[T] + '</small>' + (T < 8 ? '<small class="nx">Next, tier ' + (T + 1) + ': ' + TXT[T + 1] + '</small>' : '') + '</div>'; }
  function drawTier(x, C, tm) {   // dust ring (T2+), companion rock (T4+), hum + haptic (T5+), shock ring + lean (T6+), crown (T7+), gold halo (T8)
    var t = TI.T, ax = AB.x, ay = AB.y, rr = AB.rr, i; if (AB.vis < 0.2) return;
    var v54 = false; try { if (window.hubR354 && t >= 0) v54 = window.hubR354.live(x, { cx: ax, cy: ay, rr: rr, T: t, now: tm, vx: AB.mode === 'orbit' ? (AB.cvx || 0) : AB.vx, vy: AB.mode === 'orbit' ? (AB.cvy || 0) : AB.vy, vis: AB.vis }); } catch (e54) {}   // R354: the skin's own tier parts (ring, companion, crown, trail, halo)
    if (!v54) {
    x.save(); x.globalCompositeOperation = 'lighter';
    if (t >= 2) { for (i = 0; i < 14; i++) { var a = tm / 1500 + i * 0.449, px = Math.cos(a) * rr * 1.8, py = Math.sin(a) * rr * 0.55, tl = -0.35, rx = px * Math.cos(tl) - py * Math.sin(tl), ry = px * Math.sin(tl) + py * Math.cos(tl); x.fillStyle = rgb(C.t4, 1, (0.35 + 0.25 * Math.sin(a * 3)).toFixed(3)); x.beginPath(); x.arc(ax + rx, ay + ry, 1.1 + (i % 3) * 0.3, 0, 6.2832); x.fill(); } }
    if (t >= 8) { var hg = x.createRadialGradient(ax, ay, rr * 0.6, ax, ay, rr * 2.6); hg.addColorStop(0, rgb(C.t4, 1, (0.3 + 0.1 * Math.sin(tm / 200)).toFixed(3))); hg.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = hg; x.beginPath(); x.arc(ax, ay, rr * 2.6, 0, 6.2832); x.fill(); }
    if (t >= 7) { for (i = 0; i < 7; i++) { var ex = Math.max(0, 1 - (tm - TI.crX - i * 110) / 900), a2 = -tm / 900 + i * 0.8976, r2 = rr * (1.55 + 0.08 * Math.sin(tm / 260 + i)) + ex * rr * 3.2; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 6; x.fillStyle = rgb(C.t4, 1, '0.95'); x.save(); x.translate(ax + Math.cos(a2) * r2, ay + Math.sin(a2) * r2); x.rotate(a2 + tm / 300); x.fillRect(-1.8, -1.8, 3.6, 3.6); x.restore(); } x.shadowBlur = 0; }
    x.globalCompositeOperation = 'source-over';
    if (t >= 4) { var cs = 1 + 2.5 * Math.max(0, 1 - (tm - TI.cmpIn) / 1500), ca = -tm / 700 * (cs > 1 ? 1 + (cs - 1) : 1), cr = rr * 2.3 * cs, tp, tq; for (tp = 1; tp <= 6; tp++) { tq = ca + tp * 0.1; x.fillStyle = rgb(C.t2, 1, (0.28 * (1 - tp / 7)).toFixed(3)); x.beginPath(); x.arc(ax + Math.cos(tq) * cr, ay + Math.sin(tq) * cr * 0.8, 3.4 * (1 - tp / 8), 0, 6.2832); x.fill(); } var ca2 = ca, cxp = ax + Math.cos(ca) * cr, cyp = ay + Math.sin(ca) * cr * 0.8, rg = 4.6 * Math.min(1.4, AB.s); x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 5; x.fillStyle = rgb(C.t3, 0.45, '1'); x.beginPath(); x.arc(cxp, cyp, rg, 0, 6.2832); x.fill(); x.shadowBlur = 0; x.strokeStyle = rgb(C.t2, 1, '0.85'); x.lineWidth = 1; x.beginPath(); x.arc(cxp, cyp, rg, 0.4, 3.1); x.stroke(); if (tm - cmpClink > 1200) mls.forEach(function (q) { if (q.mode === 'orbit' && q.vis > 0.5 && Math.hypot(q.x - cxp, q.y - cyp) < 12) { cmpClink = tm; spark(cxp, cyp, 4); sfx('clink', 0.25); } }); }
    x.restore();
    }
    var spn = Math.hypot(AB.mode === 'orbit' ? (AB.cvx || 0) : AB.vx, AB.mode === 'orbit' ? (AB.cvy || 0) : AB.vy); if (t >= 5 && tm - TI.hum > 6000) { TI.hum = tm; hap(3); if (v54) { try { window.hubR354.hum(t, cl(spn / 1500, 0, 1)); } catch (e54) {} } else sfx('hum', t, cl(spn / 1500, 0, 1)); } if (t >= 5 && spn > 1100) edgeGlow(0.28);
    if (t >= 6 && tm - TI.shk > 10000) { TI.shk = tm; addRing(ax, ay, 170, v54 ? 0.18 : 0.5, 2, 1300); if (v54) { try { window.hubR354.shockAuto(ax, ay, rr, AB.mode === 'orbit' ? (AB.cvx || 0) : AB.vx, AB.mode === 'orbit' ? (AB.cvy || 0) : AB.vy); } catch (e54) {} } starSweep(); sfx('twinkle', 6); mls.forEach(function (q) { if (q.mode === 'orbit' && q.vis > 0.3) { var ux = ax - q.x, uy = ay - q.y, ll = Math.hypot(ux, uy) || 1; launch(q, ux / ll * 70, uy / ll * 70, false, true); } }); }
  }
  function msTicks(l) {   // R293: gold ticks around the entries-today number, one per milestone reached today
    if (!ast) return; var sig = l.map(function (q) { return q.n; }).join(','); if (sig === msSig) return; msSig = sig; var el = ast.querySelector('.r293-t'); if (!el) { el = D.createElement('span'); el.className = 'r293-t'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;left:0;top:0;width:60px;height:60px;pointer-events:none'; ast.appendChild(el); }
    var h = ''; l.slice(0, 14).forEach(function (q, k) { var an = k * 0.42 - 1.5708 + 0.2; h += '<i style="position:absolute;left:' + (30 + 27 * Math.cos(an) - 2).toFixed(1) + 'px;top:' + (30 + 27 * Math.sin(an) - 2).toFixed(1) + 'px;width:' + (q.n >= 100 ? 5 : 4) + 'px;height:' + (q.n >= 100 ? 5 : 4) + 'px;border-radius:50%;background:#ffd36b;box-shadow:0 0 5px #ffc648"></i>'; }); el.innerHTML = h;
  }
  function msHub() {   // a milestone: the meteor flares, the moonlets flash in a wave
    try { if (ast && ast.animate) ast.animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], { duration: 1100, easing: 'ease-out' }); } catch (e) {} FX.halo.push({ t0: performance.now(), d: 2200, r0: 0.95, r1: 1.5, a: 0.7, c: GOLD }); mls.forEach(function (m, k) { setTimeout(function () { flash(m); FX.pulses.push({ x: m.x, y: m.y, t0: performance.now() }); }, 120 + k * 130); });
  }
  function drawTier2(x, C, tm, ln) {   // R293: embers (T1), dust glints (T2), near side lit (T3), orbit lines (T7), ghost twin (T8)
    var t = TI.T, ax = AB.x, ay = AB.y, rr = AB.rr, i; if (AB.vis < 0.2) return;
    var v54b = !!window.hubR354;
    if (!v54b && t >= 1 && tm - emAt > 110 && EMB.length < 26 && (AB.mode !== 'orbit' || t >= 2)) { emAt = tm; EMB.push({ x: ax + (Math.random() - 0.5) * rr, y: ay + rr * 0.3, vx: (Math.random() - 0.5) * 24, vy: 8 + Math.random() * 26, t0: tm }); }
    x.save(); x.globalCompositeOperation = 'lighter';
    if (!v54b) EMB = EMB.filter(function (e) { var a = (tm - e.t0) / 1100; if (a >= 1) return false; e.x += e.vx * 0.03; e.y += e.vy * 0.03; e.vy += 1.4; x.fillStyle = rgb(C.t2, 1, ((1 - a) * 0.85).toFixed(3)); x.beginPath(); x.arc(e.x, e.y, 1.6 * (1 - a) + 0.4, 0, 6.2832); x.fill(); return true; });
    mls.forEach(function (q) {
      if (q.mode !== 'orbit' || q.vis < 0.5) return; var d = Math.hypot(q.x - ax, q.y - ay);
      if (t >= 2 && d < 90) { var al = (1 - d / 90) * (0.5 + 0.5 * Math.sin(tm / 90 + q.id)); x.strokeStyle = rgb(C.t4, 1, (0.8 * al).toFixed(3)); x.lineWidth = 1; var mx = (q.x + ax) / 2, my = (q.y + ay) / 2; x.beginPath(); x.moveTo(mx - 5, my); x.lineTo(mx + 5, my); x.moveTo(mx, my - 5); x.lineTo(mx, my + 5); x.stroke(); }
      if (t >= 3 && d < 110 && d > 1) { var ux = (ax - q.x) / d, uy = (ay - q.y) / d, g = x.createRadialGradient(q.x + ux * 5, q.y + uy * 5, 0, q.x + ux * 5, q.y + uy * 5, 16); g.addColorStop(0, rgb(C.t4, 1, (0.55 * (1 - d / 110)).toFixed(3))); g.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = g; x.beginPath(); x.arc(q.x + ux * 5, q.y + uy * 5, 16, 0, 6.2832); x.fill(); }
    });
    if (t >= 7 && ln && mls.length) { var dsc = ln.disc; x.strokeStyle = rgb(C.t2, 1, '0.13'); x.lineWidth = 0.8; mls.forEach(function (q) { var A = ln.desk ? dsc.R * (1.22 + 0.05 * q.la) : 146 + 6 * q.la, B = ln.desk ? A * 0.34 : 34 + 9 * q.la; x.beginPath(); x.ellipse(ln.cx, ln.cy, A, B, ln.desk ? PHI2 : 0, 0, 6.2832); x.stroke(); }); }
    if (!v54b && t >= 8 && AB.tr && AB.tr.length > 3) { var n0 = performance.now(), gp = null; for (i = AB.tr.length - 1; i >= 0; i--) if (n0 - AB.tr[i].t >= 500) { gp = AB.tr[i]; break; } if (gp) { var hg = x.createRadialGradient(gp.x, gp.y, 0, gp.x, gp.y, rr * 1.2); hg.addColorStop(0, rgb(GOLD, 1, '0.5')); hg.addColorStop(0.6, rgb(GOLD, 1, '0.22')); hg.addColorStop(1, rgb(GOLD, 1, 0)); x.fillStyle = hg; x.beginPath(); x.arc(gp.x, gp.y, rr * 1.2, 0, 6.2832); x.fill(); } }
    x.restore();
  }
  function combo() { var n = Date.now(); comboN = (n - comboAt < 1500 && comboN > 0) ? comboN + (TI.T >= 8 ? 2 : 1) : 1; comboAt = n; if (comboN >= 2) showCombo(); }
  function showCombo() { if (!lay) return; if (!cmbEl) { cmbEl = D.createElement('span'); cmbEl.id = 'r273Cmb'; cmbEl.setAttribute('aria-hidden', 'true'); lay.appendChild(cmbEl); } cmbEl.textContent = '×' + comboN; cmbEl.classList.remove('on'); void cmbEl.offsetWidth; cmbEl.classList.add('on'); }
  function wobble(k) { try { var el = D.getElementById('r191Moon'); if (el && el.animate) el.animate([{ scale: '1' }, { scale: String(1 + 0.02 * k) }, { scale: String(1 - 0.008 * k) }, { scale: String(1 + 0.004 * k) }, { scale: '1' }], { duration: 1100, easing: 'ease-out' }); } catch (e) {} }
  function addRing(x, y, R, a, w, dur, delay) { FX.rings.push({ x: x, y: y, R: R, a: a, w: w, d: dur, t0: performance.now() + (delay || 0) }); }
  function addFlare(x, y, a, dur) { FX.flares.push({ x: x, y: y, a: a, d: dur * 1000, t0: performance.now() }); }
  function addScar(x, y, nx, ny, r, life) { FX.scars.push({ x: x - nx * r * 0.5, y: y - ny * r * 0.5, nx: nx, ny: ny, r: r, d: life, t0: performance.now() }); }
  function addChips(n) { var T = performance.now(); for (var i = 0; i < n; i++) FX.chips.push({ th: Math.random() * 6.2832, w: (0.7 + Math.random() * 0.9) * (Math.random() < 0.5 ? -1 : 1), A: 118 + Math.random() * 80, B: 30 + Math.random() * 28, t0: T, d: 8000, sz: 2 + Math.random() * 2.2, ph: Math.random() * 6, out: Math.random() < 0.5, last: T }); }
  function emit(kind, x, y, vx, vy, n) {   // 'smoke' = grey, rises and grows; 'fire' = palette flame
    for (var i = 0; i < n; i++) { if (parts.length > 240) return; if (kind === 'smoke') parts.push({ x: x + (Math.random() - 0.5) * 8, y: y - 4 + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 12, vy: -(18 + Math.random() * 26), a: 0, life: 0.9 + Math.random() * 0.6, s: 2.4 + Math.random() * 2, c: 2, grow: 1.4 }); else parts.push({ x: x + (Math.random() - 0.5) * 9, y: y + (Math.random() - 0.5) * 7, vx: -vx * 0.12 + (Math.random() - 0.5) * 18, vy: -vy * 0.12 - (24 + Math.random() * 44), a: 0, life: 0.32 + Math.random() * 0.3, s: 2.4 + Math.random() * 2.4, c: 3, grow: -0.5 }); }
  }
  function hrLabel(i, n) { try { if (i === 5 && n > 6) return ''; var k = fw().__r258.goalHrKeys()[i], h = parseInt(k, 10); if (h === h) return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); } catch (e) {} return ''; }
  // ===== Round 283: moonlet upgrades. ringMl = bell ring after the spring back; chipMl = a hard knock chips it, it re-forms; mlNear = a moonlet lights the moon edge; swaps / alignment / perfect day in moonlets(). =====
  var GOLD = [255, 198, 72], swapAt = {}, alignAt = 0;
  var txT = 0;   // R284: the moonlets wear a patch of the big moon's own texture (mirrored so it rolls without a seam); rebuilt when the moon's colours change
  function dkKey() { var C = cols(); return C.t2.join(',') + '|' + C.t3.join(','); }
  function mkTex(m) { try { var S = DKS.on ? fw().document.getElementById('moonCv') : R().tex(); if (!S || !S.width) { if (DKS.on) m.txk = 'none'; return; } var N = S.width, cw = Math.round(N * 0.2), sx = N * 0.25 + Math.random() * (N * 0.5 - cw), sy = N * 0.25 + Math.random() * (N * 0.5 - cw), c = D.createElement('canvas'); c.width = 128; c.height = 64; var x = c.getContext('2d'); x.drawImage(S, sx, sy, cw, cw, 0, 0, 64, 64); x.save(); x.translate(128, 0); x.scale(-1, 1); x.drawImage(S, sx, sy, cw, cw, 0, 0, 64, 64); x.restore(); m.el.style.setProperty('--mtx', 'url(' + c.toDataURL() + ')'); m.txk = DKS.on ? dkKey() : R().texKey(); } catch (e) {} }
  function ringMl(m) { var now = performance.now(); m.el.classList.add('hum'); setTimeout(function () { m.el.classList.remove('hum'); }, 950); FX.pulses.push({ x: m.x, y: m.y, t0: now }); m.wob = { t: Date.now(), dx: 0, dy: -1 }; sfx('ring', 0.8); hap([6, 40, 4]); }
  function chipMl(m) { m.chip = Date.now(); spawn(m.x, m.y, 0, 0, 9, 1.3, 0.8, 0); spark(m.x, m.y, 8); hap(5); }
  function mlNear() { var dsc = null; try { dsc = LN().disc; } catch (e) { return false; } if (!dsc) return false; return mls.some(function (m) { return m.d > 0 && m.vis > 0.5 && Math.abs(Math.hypot(m.x - dsc.x, m.y - dsc.y) - dsc.R) < 46; }); }
  function showLab(m) { var lb = hrLabel(mls.indexOf(m), mlN); if (!lb || !lay) return; if (!m.lab) { m.lab = D.createElement('span'); m.lab.className = 'r273-lab'; m.lab.setAttribute('aria-hidden', 'true'); lay.appendChild(m.lab); } m.lab.textContent = lb; m.labT = performance.now(); m.lab.classList.add('on'); }   // R285: hover on a moonlet shows its hour
  function hitMl(m, st) {   // a moonlet was knocked: flash, hum, ring through the others, hour label, overload when 3 are knocked quickly
    var now = performance.now(); flash(m); m.el.classList.add('hum'); setTimeout(function () { m.el.classList.remove('hum'); }, 950);
    FX.pulses.push({ x: m.x, y: m.y, t0: now });
    mls.forEach(function (q) { if (q !== m) { var dd = Math.hypot(q.x - m.x, q.y - m.y); setTimeout(function () { flash(q); }, 80 + dd * 1.6); } });
    var lb = hrLabel(mls.indexOf(m), mlN); if (lb) { if (!m.lab) { m.lab = D.createElement('span'); m.lab.className = 'r273-lab'; m.lab.setAttribute('aria-hidden', 'true'); lay.appendChild(m.lab); } m.lab.textContent = lb; m.labT = now; m.lab.classList.add('on'); }
    if (TI.T >= 5) { var ix = mls.indexOf(m), nx3 = mls[(ix + 1) % mls.length]; if (nx3 && nx3 !== m && nx3.mode === 'orbit') setTimeout(function () { nx3.bo = cl(nx3.bo + 1.3, -2.2, 2.2); flash(nx3); sfx('ring', 0.4); }, 220); }
    if (st >= 0.5) chipMl(m); knocks.push(now); knocks = knocks.filter(function (t) { return now - t < 2500; }); tierChain(now); scatterCrown();
    if (knocks.length >= 3 && now - ovlAt > 4500) { ovlAt = now; knocks = []; mls.forEach(function (q) { q.rev = now + 1800; }); sfx('whoosh', 0.8); }
  }
  function swoosh(v) { sfx('whoosh', v, 'up'); if (v > 0.5) setTimeout(function () { sfx('whoosh', v * 0.8, 'down'); }, 240 + 160 * v); }   // R275: rising sweep, then the falling sweep of something passing by
  function showPerfect(x, y) { if (!lay) return; if (!pfEl) { pfEl = D.createElement('span'); pfEl.id = 'r274Pf'; pfEl.setAttribute('aria-hidden', 'true'); lay.appendChild(pfEl); } pfEl.textContent = 'Perfect'; pfEl.style.transform = 'translate(' + (x - 30).toFixed(1) + 'px,' + (y - 34).toFixed(1) + 'px)'; pfEl.classList.remove('on'); void pfEl.offsetWidth; pfEl.classList.add('on'); }
  function shock(dsc, k) { mls.forEach(function (q) { if (q.mode === 'orbit' && q.vis > 0.3) { var ux = q.x - dsc.x, uy = q.y - dsc.y, ll = Math.hypot(ux, uy) || 1; launch(q, ux / ll * k, uy / ll * k, false, true); } }); }   // R275 (R295: passive = the pushed moonlets pass through everything, so no chain crash can start by itself): the moonlets are pushed away, they swing back by themselves
  function edgeRip(b, x, y) { var W = lw(), Hh = lh(), rr = b.rr || 10, w = x <= rr + 1 ? 'l' : x >= W - rr - 1 ? 'r' : y <= rr + 1 ? 't' : 'b'; FX.edges.push({ x: x, y: y, w: w, t0: performance.now(), a: cl(Math.hypot(b.vx, b.vy) / 900 + 0.3, 0.3, 1) }); if (FX.edges.length > 6) FX.edges.shift(); addRing(x, y, 46, 0.45, 1.4, 520); }
  function trk(b, x, y, on) { var T = performance.now(), life = b.kind === 'ast' ? 1100 + 150 * TI.T : 600; if (on) { b.tr = b.tr || []; b.tr.push({ x: x, y: y, t: T }); } if (b.tr) { while (b.tr.length && T - b.tr[0].t > life) b.tr.shift(); if (b.tr.length > (b.kind === 'ast' ? 50 + 8 * TI.T : 50)) b.tr.shift(); } }
  function shakeMoon(k) { try { [D.getElementById('r191Moon'), fw().document.getElementById('countdownWrap')].forEach(function (el) { if (el && el.animate) el.animate([{ translate: '0 0' }, { translate: (4 * k) + 'px ' + (-3 * k) + 'px' }, { translate: (-4 * k) + 'px ' + (3 * k) + 'px' }, { translate: (3 * k) + 'px 1px' }, { translate: '0 0' }], { duration: 500, easing: 'ease-out' }); }); } catch (e) {} }
  function crashFx(px, py, nx, ny, hard, dsc) {   // R294: the crash into the moon builds with the tier
    var T = TI.T, C = cols(), nw = performance.now(), i, an, R = dsc.R, last = FX.balls[FX.balls.length - 1];
    if (hard && last) last.k = 1 + 0.18 * T;
    if (T >= 1) { for (i = 0; i < (T <= 2 ? 16 : 8); i++) { an = Math.atan2(-ny, -nx) + (Math.random() - 0.5) * 2.4; var sp = 60 + Math.random() * 120; EMB.push({ x: px, y: py, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 30, t0: nw }); } }
    if (T >= 1) addRing(px, py, R * (0.3 + 0.07 * T), 0.6, 2.2, 900 + 60 * T);
    if (T >= 3) { addScar(px, py, nx, ny, 18 + 2 * T, 30000); var sc = FX.scars[FX.scars.length - 1]; sc.hot = 1; sc.cr = []; for (i = 0; i < 7; i++) sc.cr.push([i * 0.9 + Math.random() * 0.5, 0.9 + Math.random() * 0.9]); }
    if (T >= 4) setTimeout(function () { var ax = px + (Math.random() - 0.5) * R * 0.5, ay = py + (Math.random() - 0.5) * R * 0.3; addRing(ax, ay, R * 0.35, 0.5, 1.8, 700); addFlare(ax, ay, 0.35, 1.1); spark(ax, ay, 10); sfx('crash', 3); hap(6); }, 340);
    if (T >= 5) { FX.halo.push({ t0: nw, d: 1500, r0: 1.0, r1: 2.0, a: 0.65, c: C.g2 || C.t4 }); wobble(1.5); }
    if (T >= 6) { shakeMoon(1); shock(dsc, 700); }
    if (T >= 7) { addChips(8); for (i = 0; i < 12; i++) { an = Math.random() * 6.2832; spark(px + Math.cos(an) * 6, py + Math.sin(an) * 6, 1); } TI.crX = nw; }
    powerFx(px, py, nx, ny, hard, dsc);
    if (T >= 8) { FX.halo.push({ t0: nw, d: 1800, r0: 1.0, r1: 1.6, a: 0.8, c: GOLD }); FX.flares.push({ x: px, y: py, a: 1, d: 1500, t0: nw, c: GOLD }); setTimeout(function () { addRing(px, py, R * 0.8, 0.8, 2.6, 900); FX.flares.push({ x: px, y: py, a: 0.8, d: 1100, t0: performance.now(), c: GOLD }); spark(px, py, 24); sfx('crash', 8); sfx('thud', 1); hap([14, 40, 14]); }, 500); }
  }
  function r3() { try { return fw().__r300; } catch (e) { return null; } }
  function powerFx(px, py, nx, ny, hard, dsc) {   // R300: power = entries of the current hour (max 20); the crash stays and each entry makes it stronger
    var q = r3(), P = 0, i, an; try { P = q ? q.power() : 0; } catch (e) {} if (P <= 0 && !hard) return; var k = 1 + 0.05 * Math.min(P, 9) + (P >= 10 ? 0.1 : 0) + 0.04 * Math.max(0, P - 10), nw = performance.now(), last = FX.balls[FX.balls.length - 1];
    if (hard && last) last.k = (last.k || 1) * k;
    for (i = 0; i < P && EMB.length < 70; i++) { an = Math.atan2(-ny, -nx) + (Math.random() - 0.5) * 2.6; var sp = 70 + Math.random() * 140; EMB.push({ x: px, y: py, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 30, t0: nw }); }
    if (P >= 10) { addRing(px, py, dsc.R * 0.95, 0.7, 2.6, 1200, 120); addScar(px, py, nx, ny, 28, 30000); FX.scars[FX.scars.length - 1].hot = 1; shakeMoon(1); }
    if (P >= 20) { FX.frac = FX.frac || []; FX.frac.push({ t0: nw, d: 30000, x: dsc.x, y: dsc.y, R: dsc.R, a: Math.random() * 6.28 }); if (FX.frac.length > 2) FX.frac.shift(); addRing(dsc.x, dsc.y, dsc.R * 2.4, 0.8, 3, 1700, 60); shakeMoon(2); screenFlash(); sfx('thud', 1); hap([20, 40, 20, 40, 30]); }
    if (hard && DKS.on && q) { try { q.damage(TI.T, P); } catch (e) {} }
  }
  function drawFrac(x, T, C) { FX.frac = FX.frac.filter(function (f) { var t = (T - f.t0) / f.d; if (t >= 1) return false; var al = t < 0.05 ? t / 0.05 : 1 - Math.pow(t, 2); x.save(); x.beginPath(); x.arc(f.x, f.y, f.R, 0, 6.2832); x.clip(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgb(C.t2, 1, (0.75 * al).toFixed(3)); x.lineWidth = 1.6; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; for (var i = 0; i < 7; i++) { var a = f.a + i * 0.9, px = f.x + Math.cos(a) * f.R * 0.1, py = f.y + Math.sin(a) * f.R * 0.1; x.beginPath(); x.moveTo(px, py); for (var j = 1; j <= 6; j++) { a += Math.sin(i * 7 + j * 2.3) * 0.5; px += Math.cos(a) * f.R * 0.2; py += Math.sin(a) * f.R * 0.2; x.lineTo(px, py); } x.stroke(); } x.restore(); return true; }); }
  function moonHit(b, nx, ny, dsc) {   // soft = bounce, medium = small impact, hard (asteroid only) = fireball
    var now = performance.now(), spd = Math.hypot(b.vx, b.vy), P = Math.max(spd, 0.8 * (b.pk || 0)) * (b.kind === 'ast' ? 1 : 0.5), tier = P < MT() ? 0 : P < HT() ? 1 : (b.kind === 'ast' ? 2 : 1), px = dsc.x + nx * dsc.R, py = dsc.y + ny * dsc.R, vn = b.vx * nx + b.vy * ny, cx2;
    if ((b.cd || 0) >= 3) tier = 0; if (tier === 2 && (b.cd || 0) > 0 && now - hardAt < 3500) tier = 1;   // R295: pushed bodies only bounce; a knocked asteroid crashes at most once per 3.5 s
    try { if (window.hubR349 && window.hubR349.hit) window.hubR349.hit(b.kind === 'ast' ? 'ast' : 'mlt', tier, 0, px, py); } catch (e9) {}
    if (pend) return; try { if (tier >= 1 && b.kind === 'ast' && window.hubR312sk) window.hubR312sk.hit(px, py, nx, ny, P, dsc, b.vx, b.vy); } catch (e0) {} combo(); scatterCrown(); cx2 = Math.max(1, comboN); var cen = tier >= 1 && spd > 0 && -vn / spd > 0.95;
    if (tier < 2) { var e = tier ? 0.4 : 0.55; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
    if (tier === 0) { spark(px, py, 6 + cx2 * 2); hap(4); sfx('clink', 0.5); addFlare(px, py, 0.14, 1.2); return; }
    if (tier === 1) { spark(px, py, 14 + cx2 * 3); addRing(px, py, 70, 0.55, 2, 520); addFlare(px, py, cen ? 0.8 : 0.4, 1.6); addScar(px, py, nx, ny, 12, TI.T >= 3 ? 30000 : 3500); FX.scars[FX.scars.length - 1].hot = 1; addChips(2); wobble(0.5); hap([8, 50, 5]); sfx('thud', 0.6); sfx('clink', 0.8); if (TI.T > 0) sfx('hit', TI.T); sfx('crash', Math.min(TI.T, 3)); if (b.kind === 'ast') crashFx(px, py, nx, ny, false, dsc); emit('smoke', px, py, 0, 0, 6); if (b.kind === 'ast') shock(dsc, 220); if (cen) { showPerfect(px, py); addRing(px, py, 100, 0.7, 2.4, 700, 90); hap([20, 40, 20]); } return; }
    // hard: 0.15 s freeze, then the whole show
    hardAt = now;
    hap([14, 60, 10]);
    pend = { at: now + 150, f: function () {
      gone = true; if (ast) ast.classList.add('ra-gone'); AB.mode = 'orbit'; AB.s = 1; AB.charge = 0; AB.fire = 0; respawn = performance.now() + 1700;
      var T = performance.now(); FX.balls.push({ x: px, y: py, t0: T }); addRing(px, py, dsc.R * 0.55, 0.9, 3.4, 1000); addRing(px, py, dsc.R * 0.4, 0.6, 2, 900, 130); addFlare(px, py, 0.9, 2.1); addScar(px, py, nx, ny, 24, TI.T >= 3 ? 30000 : 6500); FX.scars[FX.scars.length - 1].hot = 1; addChips(3 + Math.floor(Math.random() * 3)); wobble(1); emit('smoke', px, py, 0, 0, 12); shock(dsc, 480); if (cen) { showPerfect(px, py); addFlare(px, py, 1, 2.4); addRing(px, py, dsc.R * 0.7, 0.8, 3, 1100, 200); }
      spark(px, py, 30 + cx2 * 4); sfx('boom', 1); sfx('thud', 1); sfx('crash', TI.T); crashFx(px, py, nx, ny, true, dsc); if (TI.T > 0) sfx('hitx', TI.T); if (TI.T >= 8) screenFlash(); hap(cen ? [16, 40, 16, 40, 16, 50, 10] : [16, 50, 12, 50, 8]); try { R().burst(); } catch (e2) {}
    } };
  }
  function edgeHit(b, x, y) { edgeRip(b, x, y); combo(); spark(x, y, 8 + Math.min(10, comboN * 2)); if (Math.hypot(b.vx, b.vy) > 300) hap(3); sfx('clink', 0.4 + Math.min(0.5, comboN * 0.1)); }
  var pinN = 0, pinAt = 0;
  function stepBody(b, dt, ox, oy, ln, dsc) {   // returns true when the body is NOT on its orbit (position overridden)
    var m = b.mode; if (m === 'held' || m === 'fly') { b.qx = b.x; b.qy = b.y; } else b.qx = null;
    if (m === 'orbit') { b.sw = null; b.x = ox; b.y = oy; return false; }
    if (m === 'held') { var k = Math.min(1, dt * 20), nx = b.x + (b.tx - b.x) * k, ny = b.y + (b.ty - b.y) * k; if (dt > 0) { b.vx = (nx - b.x) / dt * 0.5 + b.vx * 0.5; b.vy = (ny - b.y) / dt * 0.5 + b.vy * 0.5; } b.x = nx; b.y = ny; if (DKS.on && DKS.view) { if (!b.sw) b.sw = { box: DKS.box ? inR(DKS.box, b.x, b.y, 50) : true, qa: false }; var hv = DKS.view, rh = b.rr || 10; b.tx = cl(b.tx, hv.l + rh, hv.r - rh); b.ty = cl(b.ty, hv.t + rh, hv.b - rh); dkWalls(b, Math.hypot(b.vx, b.vy)); } return true; }
    if (m === 'return') { b.sw = null; b.retT += dt / b.retD; var e = b.retT >= 1 ? 1 : 1 - Math.pow(1 - b.retT, 3); if (b.kind === 'ml' && b.retT < 1) { var u0 = b.retT - 1; e = 1 + 2.4 * u0 * u0 * u0 + 1.4 * u0 * u0; } b.x = b.x0 + (ox - b.x0) * e; b.y = b.y0 + (oy - b.y0) * e; b.vx = b.vy = 0; if (b.retT >= 1) { b.mode = 'orbit'; b.s = 1; if (b.kind === 'ml') ringMl(b); return false; } return true; }
    if (dt <= 0) return true;
    if (DKS.on && !b.sw) { b.sw = { box: DKS.box ? inR(DKS.box, b.x, b.y, 50) : true, qa: false }; if (!b.uAt) b.uAt = performance.now(); }
    var dkO = dkOut(b);   // R285: outside the moon box = no pull from the moon, a slow drift
    b.t += dt; var spd = Math.hypot(b.vx, b.vy); if (spd > (b.pk || 0)) b.pk = spd; var  dx = dsc.x - b.x, dy = dsc.y - b.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1, gs = cl(spd / 700, 0.12, 1), a = Math.min(1400, 2e7 / (d2 + 4000)) * (b.kind === 'ast' ? 1 : 0.8) * gs * (dkO ? 0 : 1);
    b.vx += dx / d * a * dt; b.vy += dy / d * a * dt;
    if (b.kind === 'ast' && !dkO) mls.forEach(function (q) { if (q.mode === 'orbit' && q.vis > 0.5) { var ex = q.x - b.x, ey = q.y - b.y, e2 = ex * ex + ey * ey; if (e2 < 14000 && e2 > 100) { var ee = Math.sqrt(e2), g = Math.min(500, 4e6 / (e2 + 2000)) * gs; b.vx += ex / ee * g * dt; b.vy += ey / ee * g * dt; } } });
    var f = Math.exp(-dt * (b.br ? 5 : dkO ? 0.35 : 1.5)); b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt;
    var W = lw(), Hh = lh(), rr = b.rr || 10, hx = false, hy = false;
    if (DKS.on && DKS.view) { dkWalls(b, Math.hypot(b.vx, b.vy)); } else {
    if (b.x < rr) { b.x = rr; if (b.vx < 0) { b.vx *= -0.7; hx = true; } } else if (b.x > W - rr) { b.x = W - rr; if (b.vx > 0) { b.vx *= -0.7; hx = true; } }
    if (b.y < rr) { b.y = rr; if (b.vy < 0) { b.vy *= -0.7; hy = true; } } else if (b.y > Hh - rr) { b.y = Hh - rr; if (b.vy > 0) { b.vy *= -0.7; hy = true; } }
    if ((hx || hy) && spd > 160) edgeHit(b, b.x, b.y); }
    var cdx = b.x - dsc.x, cdy = b.y - dsc.y, cd = Math.hypot(cdx, cdy) || 1, lim = dsc.R + rr * 0.6;
    if (cd < lim) { var nx2 = cdx / cd, ny2 = cdy / cd; if (b.vx * nx2 + b.vy * ny2 < 0) moonHit(b, nx2, ny2, dsc); b.x = dsc.x + nx2 * lim; b.y = dsc.y + ny2 * lim; }
    if (Math.hypot(b.vx, b.vy) < 90) b.idle += dt; else b.idle = 0;
    if (DKS.on && dkOut(b)) { if (performance.now() - (b.uAt || 0) > 7000 || (b.br && DKS.vis && performance.now() - (b.brAt || 0) > 400 && dkBoxIn())) { b.br = null; b.bn = null; dkHome(b); } } else if ((b.idle > 0.5 && b.t > 0.8) || b.t > 3.4) toReturn(b, 1.1);
    return true;
  }
  function sweep(f, o) {   // a fast body can jump over another in one frame: put it back on the first contact point
    if (f.qx == null) return; var sx = f.x - f.qx, sy = f.y - f.qy, L2 = sx * sx + sy * sy; if (L2 < 4) return; var rs = f.rr + o.rr, cx = o.x - f.qx, cy = o.y - f.qy, t = cl((cx * sx + cy * sy) / L2, 0, 1), px = f.qx + sx * t - o.x, py = f.qy + sy * t - o.y, d2 = px * px + py * py; if (d2 >= rs * rs) return;
    var ex = f.x - o.x, ey = f.y - o.y; if (ex * ex + ey * ey < rs * rs) return; var rq = rs * 0.97, t0 = Math.max(0, t - Math.sqrt(Math.max(0, rq * rq - d2)) / Math.sqrt(L2)); f.x = f.qx + sx * t0; f.y = f.qy + sy * t0;
  }
  function collide(bs) {
    var now = performance.now();
    for (var i = 0; i < bs.length; i++) for (var j = i + 1; j < bs.length; j++) {
      var a = bs[i], b = bs[j], fa = a.mode === 'fly' || a.mode === 'held', fb = b.mode === 'fly' || b.mode === 'held';
      if (!fa && !fb) continue; if (a.mode === 'return' || b.mode === 'return' || a.vis < 0.5 || b.vis < 0.5) continue;
      if (fa) sweep(a, b); if (fb) sweep(b, a);
      if ((a.cd || 0) >= 3 || (b.cd || 0) >= 3) continue;   // R295: a body that was pushed by a crash or a shock never knocks anything (breaks the endless chain)
      var dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy), rs = a.rr + b.rr; if (dd >= rs || dd < 0.01) continue;
      var nx = dx / dd, ny = dy / dd, ma = a.mode === 'held' ? 1e6 : a.mass, mb = b.mode === 'held' ? 1e6 : b.mass, avx = fa ? a.vx : a.cvx, avy = fa ? a.vy : a.cvy, bvx = fb ? b.vx : b.cvx, bvy = fb ? b.vy : b.cvy, vn = (avx - bvx) * nx + (avy - bvy) * ny, ov = rs - dd;
      if (fa && fb) { var tw = ma + mb; if (a.mode !== 'held') { a.x -= nx * ov * mb / tw; a.y -= ny * ov * mb / tw; } if (b.mode !== 'held') { b.x += nx * ov * ma / tw; b.y += ny * ov * ma / tw; } } else if (fa) { a.x -= nx * ov; a.y -= ny * ov; } else { b.x += nx * ov; b.y += ny * ov; }
      if (vn <= 40) continue;
      var jj = 1.85 * vn / (1 / ma + 1 / mb);
      if (a.mode !== 'held') { a.vx = avx - jj / ma * nx; a.vy = avy - jj / ma * ny; if (a.mode === 'orbit') { a.mode = 'fly'; a.t = 0; a.idle = 0; a.cd = (b.cd || 0) + 1; } }
      if (b.mode !== 'held') { b.vx = bvx + jj / mb * nx; b.vy = bvy + jj / mb * ny; if (b.mode === 'orbit') { b.mode = 'fly'; b.t = 0; b.idle = 0; b.cd = (a.cd || 0) + 1; } }
      var key = i + '_' + j; if (pcool[key] && now - pcool[key] < 300) continue; pcool[key] = now;
      var s = cl(vn / 1200, 0, 1); combo(); spark((a.x + b.x) / 2, (a.y + b.y) / 2, 8 + Math.round(10 * s) + comboN * 2); hap(vn > 700 ? 10 : 6); sfx('clink', 0.4 + 0.5 * s + Math.min(0.2, comboN * 0.05));
      if (a.kind === 'ml') hitMl(a, s); if (b.kind === 'ml') hitMl(b, s);
    }
  }
  function noSel() { try { var sl = window.getSelection && window.getSelection(); if (sl && sl.rangeCount) sl.removeAllRanges(); } catch (e) {} }
  function grab(el, b, onTap) {   // finger on a body: drag (elastic), flick any direction on release, hold still = slingshot, tap = onTap
    var st = null, lastTap = 0;   // R277: two quick taps on the asteroid = slingshot
    function clr() { if (st && st.ht) { clearTimeout(st.ht); st.ht = 0; } }
    function arm() { if (!st) return; noSel(); st.ht = 0; if (st.armed) return; var lp = st.s[st.s.length - 1]; if (Math.hypot(lp.x - st.x0, lp.y - st.y0) > 30) return; st.drag = false; st.armed = true; st.x0 = lp.x; st.y0 = lp.y; b.ax = b.x; b.ay = b.y; b.charge = 0; b.cz = 0; aim = { b: b }; hap([18, 50, 18]); if (!navigator.vibrate) setTimeout(function () { hap(8); }, 90); sfx('clink', 0.6); FX.pulses.push({ x: b.x, y: b.y, t0: performance.now() }); addRing(b.x, b.y, 34, 0.7, 2, 450); }   // R276: finger drift up to 26 px still counts as a hold; felt + seen + heard when the slingshot is ready
    el.addEventListener('selectstart', function (e) { e.preventDefault(); }); el.addEventListener('contextmenu', function (e) { e.preventDefault(); }); el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); noSel(); if (st || (b.kind === 'ast' && gone)) return;
      var caught = b.mode === 'fly' || b.mode === 'return', dbl = b.kind === 'ast' && !DKS.on && performance.now() - lastTap < 380; b.uAt = performance.now(); if (dbl) { lastTap = 0; if (isOpen) closeCard(); }
      st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, s: [{ x: e.clientX, y: e.clientY, t: performance.now() }], drag: false, armed: false, tap: b.kind === 'ast' && isOpen && !dbl, t0: performance.now(), caught: caught, ox: b.x - e.clientX, oy: b.y - e.clientY, ht: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      if (st.tap) return;
      b.mode = 'held'; b.tx = b.x; b.ty = b.y; b.vx = b.vy = 0; b.fire = 0;
      if (dbl) arm(); else { if (caught) { hap(6); st.drag = true; } if (b.kind === 'ast') { st.ht = setTimeout(arm, 320); if (e.pointerType === 'touch' && e.pressure >= 0.85) arm(); } }   // R278: press and hold (or press hard) = slingshot, double tap too
    });
    el.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id || st.tap) return; st.s.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (st.s.length > 10) st.s.shift();
      var dx = e.clientX - st.x0, dy = e.clientY - st.y0, dist = Math.hypot(dx, dy);
      if (st.armed) { var L = Math.min(150, dist), ux = dx / (dist || 1), uy = dy / (dist || 1); b.tx = b.ax + ux * L; b.ty = b.ay + uy * L; b.charge = L < 14 ? 0 : Math.min(1, L / 150); var z = b.charge > 0.75 ? 2 : b.charge > 0.35 ? 1 : 0; if (z > b.cz) hap(5); b.cz = z; return; }
      if (st.ht && dist > 30) clr(); if (!st.drag && dist > (st.ht ? 26 : 10)) { st.drag = true; clr(); }
      if (st.drag) { b.tx = e.clientX + st.ox; b.ty = e.clientY + st.oy; }
    });
    function up(e, cancel) {
      if (!st || e.pointerId !== st.id) return; var s0 = st; st = null; if (s0.ht) clearTimeout(s0.ht); try { el.releasePointerCapture(e.pointerId); } catch (x) {} aim = null;
      var tiny = Math.hypot(e.clientX - s0.x0, e.clientY - s0.y0) < 8 && performance.now() - s0.t0 < 350;
      if (s0.tap) { if (!cancel) { lastTap = performance.now(); onTap(); } return; }
      if (!cancel && !s0.armed && s0.caught && tiny && b.kind === 'ast') { lastTap = performance.now(); toReturn(b, 0.3); onTap(); return; }   // R277: a tap on the moving asteroid opens the card too
      if (cancel) { toReturn(b, 0.4); return; }
      if (s0.armed) {
        var vx = b.ax - b.tx, vy = b.ay - b.ty, L = Math.hypot(vx, vy), pw = Math.min(1, L / 150);
        if (L < 14) { toReturn(b, 0.45); hap(3); return; }   // cancel: back on the start spot
        var sp = 500 + 2300 * pw; launch(b, vx / L * sp, vy / L * sp, pw > 0.75); swoosh(pw); hap(pw > 0.75 ? 14 : 8); return;
      }
      if (s0.drag) {
        var now = performance.now(), sm = s0.s.filter(function (q) { return now - q.t < 110; }); if (sm.length < 2) sm = s0.s.slice(-2); var p0 = sm[0], p1 = sm[sm.length - 1], dt2 = Math.max(0.016, (p1.t - p0.t) / 1000), fx = (p1.x - p0.x) / dt2, fy = (p1.y - p0.y) / dt2, sp2 = Math.hypot(fx, fy);
        if (sp2 < 80) { fx = fy = 0; sp2 = 0; } launch(b, fx, fy, false); if (sp2 > 120) { swoosh(Math.min(1, sp2 / 1400)); hap(sp2 > 600 ? 6 : 3); } return;
      }
      lastTap = performance.now(); toReturn(b, 0.3); onTap();
    }
    el.addEventListener('pointerup', function (e) { up(e, false); }); el.addEventListener('pointercancel', function (e) { up(e, true); });
    el.addEventListener('wheel', function (e) { try { var w = fw(); if (w && DKS.on) { var k = e.deltaMode === 1 ? 16 : 1; w.scrollBy(e.deltaX * k, e.deltaY * k); e.preventDefault(); } } catch (x) {} }, { passive: false });   // R285: the wheel over a body still scrolls the page
    window.addEventListener('blur', function () { if (st) up({ pointerId: st.id, clientX: st.x0, clientY: st.y0 }, true); });   // R285: window loses focus mid-drag = let go
  }
  function tailOn() { return !!(ast && !gone && AB.vis > 0.3 && lay && lay.style.display !== 'none'); }
  var FIRE = [], fireAt = 0;
  function drawFire(x, C, tm) {   // R300: fire around the rock, hotter with the tier and the hour's power: glow, flame tongues, embers
    var t = +TI.T || 0; if (t < 1 || AB.vis < 0.25 || gone) return; var q = r3(), P = 0; try { P = q ? q.power() : 0; } catch (e) {} var heat = Math.min(1, (t + P / 10) / 9), ax = AB.x, ay = AB.y, rr = AB.rr || 20, i; if (!(isFinite(ax) && isFinite(ay) && isFinite(rr) && rr > 0)) return;
    var RAMP = [[200, 40, 20], [255, 110, 20], [255, 190, 40], [255, 235, 170], C.t2 || [255, 200, 205], [150, 200, 255], [255, 225, 130]], hc = RAMP[Math.min(6, Math.floor(heat * 7))], fl = AB.mode === 'fly' || AB.mode === 'held', vx = fl ? AB.vx : AB.cvx || 0, vy = fl ? AB.vy : AB.cvy || 0, sp = Math.hypot(vx, vy) || 1, bx = -vx / sp, by = -vy / sp;
    x.save(); x.globalCompositeOperation = 'lighter';
    var g = x.createRadialGradient(ax, ay, rr * 0.4, ax, ay, rr * (1.6 + 0.9 * heat)); g.addColorStop(0, rgb(hc, 1, (0.28 * AB.vis).toFixed(3))); g.addColorStop(1, rgb(hc, 1, 0)); x.fillStyle = g; x.beginPath(); x.arc(ax, ay, rr * (1.6 + 0.9 * heat), 0, 6.2832); x.fill();
    var nT = 3 + Math.round(heat * 6); x.fillStyle = rgb(hc, 1, (0.3 * AB.vis).toFixed(3));
    for (i = 0; i < nT; i++) { var an = i / nT * 6.2832 + tm / 900, lk = 0.5 + 0.5 * Math.cos(an - Math.atan2(by, bx)), len = rr * (0.35 + 0.55 * heat) * (0.6 + 0.4 * Math.sin(tm / 90 + i * 2.1)) * (1 + lk * 0.9 * (sp > 60 ? 1 : 0.3)), w = rr * 0.22, ca = Math.cos(an), sa = Math.sin(an);
      x.beginPath(); x.moveTo(ax + ca * rr * 0.85 - sa * w, ay + sa * rr * 0.85 + ca * w); x.quadraticCurveTo(ax + ca * (rr + len * 0.6) + by * len * 0.2, ay + sa * (rr + len * 0.6) + bx * len * 0.2, ax + ca * (rr + len), ay + sa * (rr + len)); x.quadraticCurveTo(ax + ca * (rr + len * 0.5), ay + sa * (rr + len * 0.5), ax + ca * rr * 0.85 + sa * w, ay + sa * rr * 0.85 - ca * w); x.fill(); }
    if (tm - fireAt > 70 && FIRE.length < 12 + t * 3) { fireAt = tm; var ea = Math.random() * 6.2832; FIRE.push({ x: ax + Math.cos(ea) * rr, y: ay + Math.sin(ea) * rr, vx: Math.cos(ea) * 20 + bx * 30, vy: Math.sin(ea) * 20 - 14, t0: tm }); }
    FIRE = FIRE.filter(function (e) { var a = (tm - e.t0) / 900; if (a >= 1) return false; e.x += e.vx * 0.03; e.y += e.vy * 0.03; x.fillStyle = rgb(hc, 1, ((1 - a) * 0.8).toFixed(3)); x.beginPath(); x.arc(e.x, e.y, 1.7 * (1 - a) + 0.4, 0, 6.2832); x.fill(); return true; });
    x.restore();
  }
  function drawTail(x, C) {   // R274: fire tail behind the meteor: short when it just orbits, long and bright in a fast throw
    var fl = AB.mode === 'fly' || AB.mode === 'held', vx = fl ? AB.vx : AB.cvx, vy = fl ? AB.vy : AB.cvy, sp = Math.hypot(vx, vy); if (sp < 60 || (AB.mode === 'orbit' && TI.T < 1)) return; var C2 = TI.T >= 5 ? C.g2 : C.t2, tk1 = AB.mode === 'orbit' ? TK[TI.T] : 1;
    var L0 = Math.min(TI.T >= 8 ? 560 : 250, (30 + sp * 0.15) * (TI.T >= 8 ? 2.2 : 1)) * Math.min(1.4, AB.s) * (DKS.on && DKS.fast ? 0.6 : 1) * (AB.mode === 'return' ? 1 + 0.18 * TI.T : 1); AB.tlS = AB.tlS == null ? L0 : AB.tlS + (L0 - AB.tlS) * (L0 > AB.tlS ? 0.35 : 0.2); var L = AB.tlS, ux = -vx / sp, uy = -vy / sp, w = AB.rr * 0.85, al = (0.16 + 0.55 * cl(sp / 1500, 0, 1)) * AB.vis * tk1, hx = AB.x, hy = AB.y, tx = hx + ux * L, ty = hy + uy * L, nx = -uy * w, ny = ux * w;
    if (AB.mode === 'orbit' && TI.T >= 3 && L < 80) L = 80;
    x.save(); x.globalCompositeOperation = 'lighter';
    [[1, 0.5, 0.22], [0.8, 0.34, 0.4], [0.55, 0.18, 0.7]].forEach(function (q) {   // three layers: wide soft glow, flame, hot core
      var l2 = L * q[0], t2 = hx + ux * l2, u2 = hy + uy * l2, n2x = -uy * w * q[1] * 2, n2y = ux * w * q[1] * 2, g = x.createLinearGradient(hx, hy, t2, u2);
      g.addColorStop(0, rgb(C.t4, 1, (al * q[2]).toFixed(3))); g.addColorStop(0.45, rgb(C2, 1, (al * q[2] * 0.5).toFixed(3))); g.addColorStop(1, rgb(C2, 1, 0)); x.fillStyle = g;
      x.beginPath(); x.moveTo(hx + n2x * 0.5, hy + n2y * 0.5); x.quadraticCurveTo((hx + t2) / 2 + n2x * 0.42, (hy + u2) / 2 + n2y * 0.42, t2, u2); x.quadraticCurveTo((hx + t2) / 2 - n2x * 0.42, (hy + u2) / 2 - n2y * 0.42, hx - n2x * 0.5, hy - n2y * 0.5); x.closePath(); x.fill(); });
    // R275: jagged flame tongues of different lengths fanning out behind the meteor (like a hand-drawn comet)
    var Tn = Date.now() / 90, base = Math.atan2(uy, ux), tg = [[-0.34, 0.62], [-0.2, 0.9], [-0.08, 1.12], [0.06, 1], [0.18, 0.84], [0.32, 0.58]];
    x.save(); x.globalCompositeOperation = 'lighter'; tg.forEach(function (q, i) { var fl2 = 1 + 0.16 * Math.sin(Tn + i * 1.9), a0 = base + q[0] * (1 + 0.12 * Math.sin(Tn * 0.7 + i)), l3 = L * q[1] * fl2 * 1.05, ex = hx + Math.cos(a0) * l3, ey = hy + Math.sin(a0) * l3, px2 = -Math.sin(a0), py2 = Math.cos(a0), w3 = AB.rr * 0.34, mx2 = hx + Math.cos(a0) * l3 * 0.5, my2 = hy + Math.sin(a0) * l3 * 0.5, g5 = x.createLinearGradient(hx, hy, ex, ey);
      g5.addColorStop(0, rgb(i % 2 && TI.T >= 5 ? C.g2 : C.t4, 1, (al * 0.7).toFixed(3))); g5.addColorStop(0.6, rgb(C2, 1, (al * 0.35).toFixed(3))); g5.addColorStop(1, rgb(C2, 1, 0)); x.fillStyle = g5; x.beginPath(); x.moveTo(hx + px2 * w3, hy + py2 * w3); x.quadraticCurveTo(mx2 + px2 * w3 * 0.9, my2 + py2 * w3 * 0.9, ex, ey); x.quadraticCurveTo(mx2 - px2 * w3 * 0.5, my2 - py2 * w3 * 0.5, hx - px2 * w3, hy - py2 * w3); x.closePath(); x.fill(); });
    x.restore();
    x.restore();
  }
  function drawFx(T, ln) {
    var tl0 = tailOn(), any = tl0 || aim || FX.rings.length || FX.flares.length || FX.scars.length || FX.balls.length || FX.chips.length || FX.pulses.length || FX.edges.length || FX.halo.length || DKS.cr.length || DKS.shards.length || DKS.tbv || mlNear() || T - conAt < 1900 || (tl0 && TI.T >= 2) || [AB].concat(mls).some(function (q) { return q.tr && q.tr.length; });
    if (!any) { if (fxHad && fxx) { fxx.clearRect(0, 0, fxc.width, fxc.height); fxHad = false; } fxLast = T; return; }
    if (!fxc) { fxc = D.createElement('canvas'); fxc.id = 'r273Fx'; fxc.setAttribute('aria-hidden', 'true'); fxc.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1'; lay.insertBefore(fxc, ast); fxx = fxc.getContext('2d'); }
    var W = lw(), Hh = lh(); if (fxc.width !== W || fxc.height !== Hh) { fxc.width = W; fxc.height = Hh; }
    fxHad = true; fxx.clearRect(0, 0, W, Hh); var C = cols(), dsc = ln.disc, x = fxx, dtf = Math.min(0.06, (T - fxLast) / 1000 || 0.03); fxLast = T;
    x.save(); x.beginPath(); x.arc(dsc.x, dsc.y, dsc.R, 0, 6.2832); x.clip();
    FX.scars = FX.scars.filter(function (s) { var t = (T - s.t0) / s.d; if (t >= 1) return false; var al = (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9) * 0.6; x.save(); x.translate(s.x, s.y); x.rotate(Math.atan2(s.ny, s.nx)); x.scale(0.8, 1.3); var g = x.createRadialGradient(0, 0, 0, 0, 0, s.r); if (s.hot && t < 0.3) { var hh = 1 - t / 0.3, g0 = x.createRadialGradient(0, 0, 0, 0, 0, s.r * 1.1); g0.addColorStop(0, rgb(C.t4, 1, (0.9 * hh).toFixed(3))); g0.addColorStop(0.6, rgb(C.t2, 1, (0.45 * hh).toFixed(3))); g0.addColorStop(1, rgb(C.t2, 1, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = g0; x.beginPath(); x.arc(0, 0, s.r * 1.1, 0, 6.2832); x.fill(); x.globalCompositeOperation = 'source-over'; } g.addColorStop(0, 'rgba(0,0,0,' + al.toFixed(3) + ')'); g.addColorStop(0.65, 'rgba(0,0,0,' + (al * 0.55).toFixed(3) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, s.r, 0, 6.2832); x.fill(); x.strokeStyle = rgb(C.t4, 1, (al * 0.5).toFixed(3)); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, s.r * 0.78, -1.2, 1.2); x.stroke(); if (s.cr) { x.strokeStyle = rgb(s.hot && t < 0.4 ? C.t4 : C.t3, 1, (al * 0.9).toFixed(3)); x.lineWidth = 1.2; s.cr.forEach(function (q) { var ln2 = s.r * (0.9 + 0.9 * Math.min(1, t * 6)) * q[1]; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(q[0]) * ln2 * 0.5, Math.sin(q[0]) * ln2 * 0.5); x.lineTo(Math.cos(q[0] + 0.25) * ln2, Math.sin(q[0] + 0.25) * ln2); x.stroke(); }); } x.restore(); return true; });
    x.globalCompositeOperation = 'lighter';
    mls.forEach(function (m) { if (m.d > 0 && m.vis > 0.5) { var dd = Math.abs(Math.hypot(m.x - dsc.x, m.y - dsc.y) - dsc.R); if (dd < 46) { var al = 0.26 * (1 - dd / 46) * Math.min(1, (m.vis - 0.5) * 2), cc = m.gold ? GOLD : C.t2, gg = x.createRadialGradient(m.x, m.y, 0, m.x, m.y, 46); gg.addColorStop(0, rgb(cc, 1, al.toFixed(3))); gg.addColorStop(1, rgb(cc, 1, 0)); x.fillStyle = gg; x.fillRect(m.x - 46, m.y - 46, 92, 92); } } });
    FX.flares = FX.flares.filter(function (f) { var t = (T - f.t0) / f.d; if (t >= 1) return false; var al = f.a * (1 - t) * (1 - t), g = x.createRadialGradient(f.x, f.y, 0, f.x, f.y, dsc.R * 0.95); g.addColorStop(0, rgb(f.c || C.t4, 1, al.toFixed(3))); g.addColorStop(0.4, rgb(f.c || C.t2, 1, (al * 0.55).toFixed(3))); g.addColorStop(1, rgb(f.c || C.t2, 1, 0)); x.fillStyle = g; x.fillRect(dsc.x - dsc.R, dsc.y - dsc.R, dsc.R * 2, dsc.R * 2); return true; });
    FX.rings = FX.rings.filter(function (r) { var t = (T - r.t0) / r.d; if (t >= 1) return false; if (t < 0) return true; var e = 1 - Math.pow(1 - t, 2), al = r.a * (1 - t); x.strokeStyle = rgb(C.t4, 1, al.toFixed(3)); x.lineWidth = r.w * (1 - 0.6 * t); x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; x.beginPath(); x.arc(r.x, r.y, Math.max(1, r.R * e), 0, 6.2832); x.stroke(); return true; });
    x.restore();
    x.save(); x.globalCompositeOperation = 'lighter';
    FX.halo = FX.halo.filter(function (h) { var t = (T - h.t0) / h.d; if (t >= 1) return false; var e = 1 - Math.pow(1 - t, 2), al = (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85) * h.a; x.strokeStyle = rgb(h.c || GOLD, 1, al.toFixed(3)); x.lineWidth = 2.6 * (1 - 0.5 * t); x.shadowColor = rgb(h.c || GOLD, 1, 1); x.shadowBlur = 14; x.beginPath(); x.arc(dsc.x, dsc.y, dsc.R * (h.r0 + (h.r1 - h.r0) * e), 0, 6.2832); x.stroke(); return true; });
    FX.balls = FX.balls.filter(function (b2) { var t = (T - b2.t0) / 420; if (t >= 1) return false; var r = (12 + 66 * t) * (b2.k || 1), al = 1 - t, g = x.createRadialGradient(b2.x, b2.y, 0, b2.x, b2.y, r); g.addColorStop(0, 'rgba(255,255,255,' + al.toFixed(3) + ')'); g.addColorStop(0.3, rgb(C.t4, 1, (al * 0.85).toFixed(3))); g.addColorStop(0.65, rgb(C.t2, 1, (al * 0.5).toFixed(3))); g.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = g; x.beginPath(); x.arc(b2.x, b2.y, r, 0, 6.2832); x.fill(); return true; });
    FX.pulses = FX.pulses.filter(function (p) { var t = (T - p.t0) / 700; if (t >= 1) return false; x.strokeStyle = rgb(C.t4, 1, (0.7 * (1 - t)).toFixed(3)); x.lineWidth = 1.6; x.beginPath(); x.arc(p.x, p.y, 6 + 150 * t, 0, 6.2832); x.stroke(); return true; });
    x.restore();
    x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    FX.edges = FX.edges.filter(function (e) { var t = (T - e.t0) / 650; if (t >= 1) return false; var len = 40 + 150 * t, al = e.a * (1 - t) * 0.85, v = e.w === 'l' || e.w === 'r', wx = e.w === 'l' ? 1 : e.w === 'r' ? W - 1 : e.x, wy = e.w === 't' ? 1 : e.w === 'b' ? Hh - 1 : e.y, g = v ? x.createLinearGradient(wx, wy - len, wx, wy + len) : x.createLinearGradient(wx - len, wy, wx + len, wy); g.addColorStop(0, rgb(C.t2, 1, 0)); g.addColorStop(0.5, rgb(C.t4, 1, al.toFixed(3))); g.addColorStop(1, rgb(C.t2, 1, 0)); x.strokeStyle = g; x.lineWidth = 3; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; x.beginPath(); if (v) { x.moveTo(wx, wy - len); x.lineTo(wx, wy + len); } else { x.moveTo(wx - len, wy); x.lineTo(wx + len, wy); } x.stroke(); return true; });
    x.shadowBlur = 0;
    [AB].concat(mls).forEach(function (q) { var tr = q.tr; if (!tr || tr.length < 2) return; var life = q.kind === 'ast' ? 1100 + 150 * TI.T : 600, big = q.kind === 'ast'; for (var i = 1; i < tr.length; i++) { var a2 = 1 - (T - tr[i].t) / life; if (a2 <= 0) continue; x.strokeStyle = rgb(big ? C.t4 : C.t2, 1, (a2 * (big ? 0.5 : 0.45)).toFixed(3)); x.lineWidth = (big ? 9 : 4) * a2 + 0.8; x.beginPath(); x.moveTo(tr[i - 1].x, tr[i - 1].y); x.lineTo(tr[i].x, tr[i].y); x.stroke(); } });
    if (T - conAt >= 1800) conGold = false; if (T - conAt < 1800) { var ct = (T - conAt) / 1800, ca = Math.sin(Math.PI * ct) * 0.75, pts = mls.filter(function (q) { return q.vis > 0.3 && q.x != null; }); if (pts.length > 1) { x.strokeStyle = rgb(conGold ? GOLD : C.t4, 1, ca.toFixed(3)); x.lineWidth = 1.2; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 6; x.beginPath(); pts.forEach(function (q, i) { if (i) x.lineTo(q.x, q.y); else x.moveTo(q.x, q.y); }); x.stroke(); x.fillStyle = rgb(conGold ? GOLD : C.t4, 1, ca.toFixed(3)); pts.forEach(function (q) { x.beginPath(); x.arc(q.x, q.y, 2.6, 0, 6.2832); x.fill(); }); x.shadowBlur = 0; } }
    x.restore();
    // debris chips on the moonlet lane: dark rock bits, back half hidden behind the moon, fall in or drift away at the end
    FX.chips = FX.chips.filter(function (c) {
      var age = (T - c.t0) / c.d; if (age >= 1) return false; c.th += c.w * dtf; var k = c.out ? (age > 0.75 ? 1 + (age - 0.75) / 0.25 * 1.2 : 1) : (age > 0.8 ? 1 - (age - 0.8) / 0.2 * 0.65 : 1), cx3 = ln.cx + c.A * k * Math.cos(c.th), cy3 = ln.cy + c.B * k * Math.sin(c.th), d = Math.sin(c.th),
        vis = d >= 0 ? 1 : cl((Math.hypot(cx3 - dsc.x, cy3 - dsc.y) - (dsc.R - 6)) / 12, 0, 1), al = vis * (0.55 + 0.45 * (d + 1) / 2) * (age > 0.9 ? (1 - age) / 0.1 : 1); if (al <= 0.01) return true;
      x.save(); x.translate(cx3, cy3); x.rotate(c.ph + T / 400 * c.w); x.fillStyle = rgb(C.t3, 0.6, al.toFixed(3)); x.beginPath(); x.moveTo(c.sz, 0); x.lineTo(c.sz * 0.2, c.sz * 0.9); x.lineTo(-c.sz, c.sz * 0.3); x.lineTo(-c.sz * 0.6, -c.sz * 0.8); x.lineTo(c.sz * 0.4, -c.sz * 0.7); x.closePath(); x.fill(); x.strokeStyle = rgb(C.t4, 1, (al * 0.55).toFixed(3)); x.lineWidth = 0.7; x.stroke(); x.restore(); return true;
    });
    if (DKS.on) drawWalls(x, T, C, dtf);
    TI.dsc = dsc; if (tl0) drawTail(x, C); if (tl0) drawFire(x, C, T); if (FX.frac && FX.frac.length) drawFrac(x, T, C); if (tl0 && TI.T >= 2) drawTier(x, C, T); if (tl0 && TI.T >= 1) drawTier2(x, C, T, ln);
    // slingshot aim: dotted line (palette) from the pulled asteroid through the start spot, a dashed cancel ring on the start spot, and the elastic band
    if (aim && aim.b && aim.b.mode === 'held') {
      var b = aim.b, vx = b.ax - b.x, vy = b.ay - b.y, L = Math.hypot(vx, vy), pw = Math.min(1, L / 150);
      x.save(); x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 8; x.strokeStyle = rgb(C.t2, 1, L < 14 ? 0.95 : 0.5); x.lineWidth = 1; x.setLineDash([3, 4]); x.beginPath(); x.arc(b.ax, b.ay, 14, 0, 6.2832); x.stroke(); x.setLineDash([]);
      if (L >= 14) {
        x.strokeStyle = rgb(C.t2, 1, 0.3); x.lineWidth = 1.4; x.beginPath(); x.moveTo(b.ax, b.ay); x.lineTo(b.x, b.y); x.stroke();
        var ux = vx / L, uy = vy / L, tot = 90 + 380 * pw, n = Math.floor(tot / 15);
        for (var i = 1; i <= n; i++) { var q = i * 15, f = 1 - i / n; x.fillStyle = rgb(C.t4, 1, (0.95 * f).toFixed(3)); x.beginPath(); x.arc(b.x + ux * (q + 8), b.y + uy * (q + 8), 2.4 * (0.5 + 0.5 * f), 0, 6.2832); x.fill(); }
      }
      x.restore();
    }
  }
  function build() {
    var mb = D.getElementById('r191Moon'); if (!mb && !DKS.on) return false;
    if (!lay) { lay = D.createElement('div'); lay.id = 'r270Lay'; lay.setAttribute('aria-hidden', 'true'); D.body.appendChild(lay); }
    if (!ast) {
      ast = D.createElement('span'); ast.id = 'r269Ast'; ast.setAttribute('role', 'button'); ast.setAttribute('aria-label', 'Entries today – details'); ast.tabIndex = 0;
      ast.innerHTML = '<canvas width="180" height="180" aria-hidden="true"></canvas><b>0</b><i class="r282-tb" aria-hidden="true"></i>';  num = ast.querySelector('b'); rcv = ast.querySelector('canvas'); rcx = rcv.getContext('2d');
      ['pointerdown', 'click', 'touchstart'].forEach(function (n) { ast.addEventListener(n, function (e) { e.stopPropagation(); }); });
      tierUi(); grab(ast, AB, function () { hap(6); toggle(); });
      ast.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    }
    if (ast.parentNode !== lay) lay.appendChild(ast); lay.style.display = 'block'; return true;
  }
  function counts() { try { var w = fw(); return w.__r268.counts(); } catch (e) { return null; } }
  function msHtml() { try { var l = fw().__r293.ms(); if (!l.length) return ''; return '<div class="rc-t">' + l.map(function (q) { var d = q.t ? new Date(q.t) : null; return '<small>' + q.n + ' entries · ' + (d ? (d.getHours() % 12 || 12) + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes() + (d.getHours() < 12 ? ' am' : ' pm') : 'earlier today') + '</small>'; }).join('') + '</div>'; } catch (e) { return ''; } }
  function cardHtml(w) { var c = counts() || {}, n = 0; SKS.forEach(function (k) { n += c[k] || 0; }); return '<div class="rc-h"><span>Entries</span><b>' + n + '</b></div>' + tierHtml() + msHtml() + SKS.map(function (k) { var col = colour(w, k); return '<div class="rc-r' + (c[k] ? '' : ' z') + '"><i style="background:' + col + ';box-shadow:0 0 6px ' + col + '"></i><span>' + LAB[k] + '</span><b>' + (c[k] || 0) + '</b></div>'; }).join(''); }
  function place() {
    if (!card || !ast) return; var r = ast.getBoundingClientRect(), vw = D.documentElement.clientWidth, cw = card.offsetWidth, ch = card.offsetHeight, cxp = r.left + r.width / 2, left = Math.max(6, Math.min(vw - cw - 6, cxp - cw / 2)), below = r.bottom + 10 + ch <= window.innerHeight - 4;
    card.style.left = left + 'px'; card.style.top = (below ? r.bottom + 10 : r.top - ch - 10) + 'px'; card.style.setProperty('--ax', Math.max(12, Math.min(cw - 12, cxp - left)) + 'px'); card.classList.toggle('above', !below);
  }
  function openCard() {
    clearTimeout(closeT); if (isOpen) return; var w = fw(); if (!w) return; isOpen = true; hold = true; openAt = Date.now();
    if (!card) { card = D.createElement('div'); card.id = 'r269Card'; card.setAttribute('role', 'tooltip'); D.body.appendChild(card); }
    card.innerHTML = cardHtml(w); card.style.display = 'block'; place(); void card.offsetWidth; card.classList.add('on');
    closeT = setTimeout(closeCard, 2800);
  }
  function fire() {
    try {
      var w = fw(); if (!metOn() || !w || !w.__r258 || !w.__r258.meteor || (w.__r126 && w.__r126.active && w.__r126.active()) || !ast) return false;
      var r = ast.getBoundingClientRect(), fo0 = DKS.on ? fr().getBoundingClientRect() : { left: 0, top: 0 }, ok = w.__r258.meteor({ x: r.left + r.width / 2 - fo0.left, y: r.top + r.height / 2 - fo0.top, onHit: function (aborted) { setTimeout(function () { gone = false; if (ast) ast.classList.remove('ra-gone'); }, aborted ? 0 : 700); if (!aborted) { try { R().burst(); } catch (e) {} } } });
      if (ok) { gone = true; ast.classList.add('ra-gone'); } return !!ok;
    } catch (e) {} return false;
  }
  function closeCard() {
    clearTimeout(closeT); if (!isOpen) return; isOpen = false; hold = false; var long = Date.now() - openAt >= 500;
    if (card) { card.classList.remove('on'); setTimeout(function () { if (!isOpen && card) card.style.display = 'none'; }, 160); }
    if (long) fire();
  }
  function toggle() { if (isOpen) closeCard(); else openCard(); }
  D.addEventListener('pointerdown', function (e) { if (isOpen && ast && !ast.contains(e.target)) closeCard(); }, true);
  // R271: rough-stone asteroid. Drawn on a small canvas: the rock tumbles, the light (from the moon) stays put. Palette colours are read from the page.
  var RM = [1, 0.96, 1.05, 0.88, 0.66, 0.9, 1.04, 0.97, 0.84, 0.64, 0.92, 1.06, 0.98, 0.68, 0.94, 1.02], CR = [[-7, -3, 3.2], [5, 4, 2.6], [-1, 6, 1.9], [8, -3, 1.7], [-11, 3, 1.5], [1, -6, 2.1], [11, 2, 1.2], [-4, -8, 1.1], [3, 1, 1.3]], SPK = [[-9, 5], [9, -1.5], [2, -9], [-6, -6.5], [12, 5], [-13, -2]], BL = [[-6, 2, 8, -1], [6, -3, 7, 1], [1, 6, 6, -1], [-11, -3, 5, 1], [10, 4, 5, -1]], RID = [[[-12, -1], [-4, -2.2], [3, -1.2], [10, -3.5]], [[-9, 5], [0, 4], [7, 6]]];
  function cols() { var c = cols0(); try { return window.hubR312 ? window.hubR312.tint(c) : c; } catch (e) { return c; } }   // R312: an equipped asteroid look recolours the rock
  function cols0() { var n = Date.now(); if (COLS && n - colAt < 2000) return COLS; colAt = n; var cs = getComputedStyle(D.documentElement), g = function (v, f) { var t = (cs.getPropertyValue(v) || '').trim().split(',').map(parseFloat); return t.length >= 3 && t.every(function (q) { return q === q; }) ? t : f; }; return (COLS = { t2: g('--t2-rgb', [254, 89, 104]), t3: g('--t3-rgb', [134, 10, 26]), t4: g('--t4-rgb', [255, 135, 145]), g2: g('--g2-rgb', [255, 135, 145]) }); }
  function rgb(a, k, al) { return 'rgba(' + Math.round(a[0] * k) + ',' + Math.round(a[1] * k) + ',' + Math.round(a[2] * k) + ',' + al + ')'; }
  function rockPath(x) {   // R273: elongated, irregular outline with three deep dents (realistic asteroid)
    var n = RM.length, pts = []; for (var i = 0; i < n; i++) { var a = i / n * 6.2832; pts.push([Math.cos(a) * 17.5 * RM[i], Math.sin(a) * 12.5 * RM[i]]); }
    x.beginPath(); x.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (var j = 0; j < n; j++) { var p = pts[j], q = pts[(j + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } x.closePath();
  }
  function outline(x, ts) { x.save(); x.rotate(rot); x.scale(1, ts); rockPath(x); x.restore(); }
  function vein(l0, t0, dl, dt, wg) { var o = []; for (var i = 0; i < 8; i++) o.push([l0 + dl * i / 7, t0 + dt * i / 7 + wg * Math.sin(i * 1.3 + l0)]); return o; }
  var CS = [[0.3, 0.2, 5], [1.4, -0.5, 3.6], [2.2, 0.6, 4.4], [3.1, -0.2, 3], [4.0, 0.5, 4], [4.9, -0.6, 3.2], [5.6, 0.1, 4.2], [0.9, 0.9, 2.6], [2.8, -0.95, 2.8], [4.4, 0.95, 2.4], [1.9, -0.1, 2], [3.6, 0.3, 2.2], [5.2, 0.3, 1.9], [0.1, -0.7, 2.2], [0.7, -0.2, 1.4], [1.1, 0.4, 1.5], [2.6, 0.1, 1.4], [3.4, -0.6, 1.5], [4.6, 0.1, 1.3], [5.9, -0.4, 1.5]], VN = [vein(0.1, -0.3, 1.4, 0.4, 0.1), vein(2.3, 0.5, 1.3, -0.3, 0.09), vein(4.3, -0.4, 1.2, 0.5, 0.12), vein(5.7, 0.6, 0.8, -0.2, 0.08)];
  function sph(lon, lat, R, rv, tl) { var lo = lon + rv, c = Math.cos(lat), x = c * Math.sin(lo), y0 = Math.sin(lat), z0 = c * Math.cos(lo); return [x * R, (y0 * Math.cos(tl) - z0 * Math.sin(tl)) * R, y0 * Math.sin(tl) + z0 * Math.cos(tl)]; }
  function lump(x, R, e) {   // R275: slightly bumpy round outline (a meteor, not a ball); the bumps roll with the rock
    var n = 30, pts = [], i, a, r; for (i = 0; i < n; i++) { a = i / n * 6.2832; r = R * (1 + e * (0.5 * Math.sin(3 * a + rot) + 0.35 * Math.sin(5 * a + 2 * rot + 1) + 0.25 * Math.sin(9 * a + 3))); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    x.beginPath(); x.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); for (i = 0; i < n; i++) { var q = pts[i], q2 = pts[(i + 1) % n]; x.quadraticCurveTo(q[0], q[1], (q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2); } x.closePath();
  }
  function paintRock(lx, ly, crack, mx, my, hot) {   // R274: a round meteor = rolling sphere. (lx, ly) = unit vector towards the moon (light), (mx, my) = direction of travel, hot 0..1 = how fast
    var x = rcx, C = tcol(cols()), TT = TI.T, R = 22, tl = 0.35 + 0.12 * Math.sin(tum), pu = 0.5 + 0.5 * Math.sin(Date.now() / 260);
    x.setTransform(3, 0, 0, 3, 90, 90); x.clearRect(-30, -30, 60, 60);
    try { var h52 = window.hubR352; if (h52 && h52.defOn()) { h52.defPaint(x, { C: C, TT: TT, heat: heat, hot: hot, crack: crack, pu: pu, mx: mx, my: my, tum: tum }); return; } } catch (e52) {}   // R352: new default look
    lump(x, R, 0.05); x.fillStyle = 'rgb(' + Math.round(C.t3[0] * 0.26 + 22) + ',' + Math.round(C.t3[1] * 0.26 + 19) + ',' + Math.round(C.t3[2] * 0.26 + 20) + ')'; x.fill();
    x.save(); lump(x, R, 0.05); x.clip();
    // craters on the rolling sphere: squashed toward the edge, hidden behind it
    CS.forEach(function (q) { var p = sph(q[0], q[1], R, rot, tl); if (p[2] < 0.08) return; var f = p[2], r = q[2] * (0.5 + 0.5 * f); x.save(); x.translate(p[0], p[1]); x.rotate(Math.atan2(p[1], p[0])); x.scale(0.3 + 0.7 * f, 1);
      var g3 = x.createRadialGradient(lx * r * 0.25, ly * r * 0.25, 0, 0, 0, r); g3.addColorStop(0, 'rgba(0,0,0,.62)'); g3.addColorStop(0.7, 'rgba(0,0,0,.34)'); g3.addColorStop(1, 'rgba(0,0,0,.08)'); x.fillStyle = g3; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.fill();
      x.strokeStyle = rgb(C.t4, 1, (0.3 * f).toFixed(3)); x.lineWidth = 0.8; x.beginPath(); x.arc(0, 0, r * 1.05, 0, 6.2832); x.stroke(); x.strokeStyle = 'rgba(0,0,0,' + (0.45 * f).toFixed(3) + ')'; x.lineWidth = 0.9; x.beginPath(); x.arc(0, 0, r * 0.82, 0.6, 3.2); x.stroke(); x.restore(); });
    if (TT >= 1) {   // R282: embers glow in the craters
      x.save(); x.globalCompositeOperation = 'lighter'; var em = Math.min(1, 0.35 + 0.1 * TT) * (0.8 + 0.2 * pu);
      CS.forEach(function (q) { var p = sph(q[0], q[1], R, rot, tl); if (p[2] < 0.15) return; var r = q[2] * (0.7 + 0.3 * p[2]), g6 = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 1.4); g6.addColorStop(0, rgb(C.t4, 1, (0.55 * em * p[2]).toFixed(3))); g6.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = g6; x.beginPath(); x.arc(p[0], p[1], r * 1.4, 0, 6.2832); x.fill(); });
      x.restore();
    }
    // molten veins: faint ember glow always, bright while charging / at the goal / fast
    var vg = Math.min(1, (TT >= 2 ? 0.3 + 0.07 * TT : 0.1) + 0.35 * heat + 0.2 * hot + (crack ? 0.4 * pu : 0)); x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = rgb(C.t2, 1, 1); x.shadowBlur = 4 + 4 * vg;
    VN.forEach(function (v) { var pts = v.map(function (q) { return sph(q[0], q[1], R, rot, tl); }), run = []; function flush() { if (run.length > 2) { x.beginPath(); x.moveTo(run[0][0], run[0][1]); for (var i = 1; i < run.length - 1; i++) x.quadraticCurveTo(run[i][0], run[i][1], (run[i][0] + run[i + 1][0]) / 2, (run[i][1] + run[i + 1][1]) / 2); x.lineTo(run[run.length - 1][0], run[run.length - 1][1]); x.strokeStyle = rgb(C.t4, 1, (vg * 0.8).toFixed(3)); x.lineWidth = 0.8 + 0.5 * vg; x.stroke(); } run = []; } pts.forEach(function (p) { if (p[2] < 0.12) flush(); else run.push(p); }); flush(); });
    x.restore();
    // sphere shading: lit on the moon side, dark far side
    var sg = x.createRadialGradient(lx * 9, ly * 9, 2, -lx * 5, -ly * 5, 32); sg.addColorStop(0, rgb(C.t4, 1, 0.4 + 0.3 * heat)); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.82)'); x.fillStyle = sg; x.fillRect(-30, -30, 60, 60);
    // heated leading edge (the side it travels towards), stronger the faster it goes
    if (hot > 0.02) { x.globalCompositeOperation = 'lighter'; var hg = x.createRadialGradient(mx * R * 1.05, my * R * 1.05, 0, mx * R * 1.05, my * R * 1.05, R * 1.25); hg.addColorStop(0, rgb(C.t4, 1, (0.85 * hot).toFixed(3))); hg.addColorStop(0.5, rgb(C.t2, 1, (0.4 * hot).toFixed(3))); hg.addColorStop(1, rgb(C.t2, 1, 0)); x.fillStyle = hg; x.fillRect(-30, -30, 60, 60); x.globalCompositeOperation = 'source-over'; }
    x.restore();
    // rim: bright on the lit side, faint ember ring all round
    x.save(); lump(x, R - 0.5, 0.05); var rg = x.createLinearGradient(lx * 22, ly * 22, -lx * 22, -ly * 22); rg.addColorStop(0, rgb(C.t2, 1, 0.9)); rg.addColorStop(0.55, rgb(C.t2, 1, 0.12)); rg.addColorStop(1, rgb(C.t2, 1, 0.1 + 0.2 * heat)); x.strokeStyle = rg; x.lineWidth = 1.1; x.stroke(); x.restore();
  }
  function spawn(x, y, vx, vy, n, sc, life, col) { for (var i = 0; i < n; i++) if (parts.length < 240) parts.push({ x: x + (Math.random() - 0.5) * 5, y: y + (Math.random() - 0.5) * 5, vx: -vx * 0.18 + (Math.random() - 0.5) * 8, vy: -vy * 0.18 + (Math.random() - 0.5) * 8, a: 0, life: life * (0.7 + Math.random() * 0.6), s: (0.7 + Math.random() * 1.5) * sc, c: col || 0 }); }
  function spark(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = 40 + Math.random() * 90; if (parts.length < 240) parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, life: 0.4 + Math.random() * 0.4, s: 1 + Math.random() * 1.6, c: i % 2, hot: 1 }); } }
  function trail(dt, x, y, vx, vy, on, spin) {   // short fading dust behind the rock; longer and denser the faster it goes
    var sp = Math.hypot(vx, vy); if (on && sp > 10) { var k = 1 + Math.round(2 * spin) + (heat > 0 ? 1 : 0); if (Math.random() < 0.75) spawn(x, y, vx, vy, k, 1 + 0.8 * spin, 0.6 + 0.4 * spin, 0); }
    drawParts(dt);
  }
  function drawParts(dt) {
    if (!tcv) { if (!lay) return; tcv = D.createElement('canvas'); tcv.id = 'r271Tr'; tcv.setAttribute('aria-hidden', 'true'); tcv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'; lay.insertBefore(tcv, lay.firstChild); tcx = tcv.getContext('2d'); }
    var W = lw(), Hh = lh(); if (tcv.width !== W || tcv.height !== Hh) { tcv.width = W; tcv.height = Hh; }
    if (!parts.length) { if (tHad) { tcx.clearRect(0, 0, W, Hh); tHad = false; } return; }
    tHad = true; tcx.clearRect(0, 0, W, Hh); var C = cols();
    for (var j = parts.length - 1; j >= 0; j--) {
      var q = parts[j]; q.a += dt; if (q.a >= q.life) { parts.splice(j, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; if (q.hot) { q.vx *= 0.94; q.vy *= 0.94; } var f = 1 - q.a / q.life;
      if (q.c === 2) { tcx.fillStyle = 'rgba(150,142,144,' + (0.3 * f * Math.min(1, q.a / 0.15)).toFixed(3) + ')'; tcx.beginPath(); tcx.arc(q.x, q.y, q.s * (1 + q.grow * (1 - f)), 0, 6.2832); tcx.fill(); continue; }
      if (q.c === 3) { tcx.globalCompositeOperation = 'lighter'; tcx.fillStyle = rgb(f > 0.45 ? C.t4 : C.t2, 1, (0.8 * f).toFixed(3)); tcx.beginPath(); tcx.arc(q.x, q.y, Math.max(0.5, q.s * (1 + q.grow * (1 - f))), 0, 6.2832); tcx.fill(); tcx.globalCompositeOperation = 'source-over'; continue; }
      tcx.fillStyle = rgb(q.c === 1 ? C.t4 : C.t2, 1, ((q.hot ? 0.85 : 0.42) * f).toFixed(3)); tcx.beginPath(); tcx.arc(q.x, q.y, q.s * (0.6 + 0.4 * f), 0, 6.2832); tcx.fill();
    }
  }
  var mt = 0, rmAt = 0, rmV = false; function reduced() { var n = Date.now(); if (n - rmAt > 2000) { rmAt = n; try { rmV = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { rmV = false; } } return rmV; }
  var CRK = [[[-6, -1], [-2, 1], [1, 0], [5, 3]], [[1, 0], [2, -4], [4, -6]], [[-2, 1], [-4, 5]]];
  function flash(m) { m.el.classList.add('fl'); setTimeout(function () { m.el.classList.remove('fl'); }, 700); }
  var TYC = { tasks: '74,222,128', whatsapp: '251,191,36', tickets: '167,139,250', other: '236,72,153' };
  var kvC = { at: 0, k: [], t: [] };
  function mlLook(m, i, hI, keys, tops) {   // R293: this hour's moonlet is brighter, the glow pulses with the hour's count, the rim takes the colour of the hour's top entry type
    var nw0 = performance.now(); if (nw0 - (m.lkAt || 0) < 120) return; m.lkAt = nw0; var h = new Date().getHours(), ck = (h < 10 ? '0' : '') + h + ':00', cur = keys[i] === ck, nw = performance.now(), pu = 0.07 * (0.5 + 0.5 * Math.sin(nw / (950 - 90 * Math.min(5, Math.max(1, hI.r || 1))) + i)), base = m.gold ? 1.5 : 1;
    if (cur) base *= m.gold ? 1.12 : 1.3; var f = 'brightness(' + (Math.round(base * (1 + pu) * 40) / 40).toFixed(3) + ')' + (m.gold ? ' saturate(1.15)' : ''); if (f !== m.flt) { m.flt = f; m.el.style.filter = f; }
    try { var q3 = r3(), lv = q3 ? (q3.levels()[keys[i]] || 0) : 0, tcl = 'r300t' + Math.min(8, TI.T || 0); if (m.r3l !== lv || m.r3t !== tcl) { m.r3l = lv; m.r3t = tcl; for (var z = 1; z <= 8; z++) m.el.classList.toggle('r300t' + z, z <= (TI.T || 0)); m.el.classList.toggle('r300e', lv === 1); m.el.classList.toggle('r300l', lv === 2); } } catch (e3) {}   // R300: stacking tier look + Elite / Legend hour
    var tc = tops[i] && TYC[tops[i]] && !m.gold ? TYC[tops[i]] : ''; if (tc !== m.tyc) { m.tyc = tc; if (tc) { m.el.style.setProperty('--ml2', tc); m.el.style.setProperty('--ml4', tc); } else { m.el.style.removeProperty('--ml2'); m.el.style.removeProperty('--ml4'); } }
  }
  function moonlets(N, ln, w, dt, ai) {   // R270: one moonlet per goal hour (max 6 drawn, the last one says how many more). R272: capture, goal wave, flick, near miss, chain reaction
    var hrs = [], hperf = false; try { var gh = w.__r258.goalHrs(); hrs = gh.slice(0, N).map(function (v) { return { r: v, tk: false }; }); var hi = w.__r258.goalHrInfo(); hperf = !!hi.perfect; if (hi.length === gh.length) hrs.forEach(function (o, ii) { o.tk = !!hi[ii].tk; }); } catch (e) {} var now = Date.now(), live = 0; try { live = w.__r258.active() > 0; } catch (e) {} if (live) lastLive = now;
    var n = hrs.length, shown = Math.min(6, n), grew = mlPrev >= 0 && n > mlPrev && now - bootAt > 6000; mlPrev = n;
    if (shown !== mls.length || n !== mlN) {
      var firstNew = mls.length;
      while (mls.length > shown) { var o = mls.pop(); o.el.remove(); }
      while (mls.length < shown) { var e = D.createElement('i'); e.className = 'r270-ml pop'; e.setAttribute('aria-hidden', 'true'); lay.appendChild(e); e.style.setProperty('--rs', (6 + Math.random() * 10).toFixed(1) + 's'); e.style.setProperty('--rd', Math.random() < 0.5 ? 'normal' : 'reverse'); var mo = { li: mls.length, la: mls.length, chip: 0, gold: false, tk: false, d: 0,  kind: 'ml', id: mls.length + 1, mode: 'orbit', x: 0, y: 0, vx: 0, vy: 0, cvx: 0, cvy: 0, px: 0, py: 0, s: 1, t: 0, idle: 0, retT: 0, retD: 1, x0: 0, y0: 0, tx: 0, ty: 0, rr: 8, mass: 1, vis: 1, dirf: 1, rev: 0, el: e, th: Math.random() * 6.283, sp: 0.3, bo: 0, born: 0, wob: null }; grab(e, mo, function () { hap(3); }); e.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse' && DKS.on) showLab(mo); }); mls.push(mo); }
      for (var q = firstNew; q < mls.length; q++) if (grew && now - lastLive < 3500) mls[q].born = now;   // the rocket dropped it: it drifts out to its orbit
      mlN = n; mls.forEach(function (m, i) { m.el.classList.toggle('tkp', !!(hrs[i] && hrs[i].tk)); m.el.textContent = (i === 5 && n > 6) ? '+' + (n - 5) : ''; m.el.classList.toggle('more', i === 5 && n > 6); }); setTimeout(function () { mls.forEach(function (m) { m.el.classList.remove('pop'); }); }, 900);
    }
    if (grew) conAt = performance.now();
    if (grew) mls.forEach(function (m, i) { setTimeout(function () { flash(m); }, 160 + i * 90); });   // goal wave
    var keys = kvC.k, tops = kvC.t; if (now - kvC.at > 500) { kvC.at = now; try { kvC.k = keys = w.__r258.goalHrKeys(); kvC.t = tops = w.__r258.hourTop(); } catch (e) {} }
    mt += dt; var dsc = ln.disc, pos = [];
    var tkey = ''; if (now - txT > 1500) { txT = now; try { tkey = DKS.on ? dkKey() : R().texKey(); } catch (e) {} }
    mls.forEach(function (m, i) {
      if (!m.txk || (tkey && m.txk !== tkey)) mkTex(m);
      m.la += (m.li - m.la) * Math.min(1, dt * 1.4); var hI = hrs[i] || { r: 1, tk: false }, A = ln.desk ? dsc.R * (1.22 + 0.05 * m.la) : 146 + 6 * m.la, B = ln.desk ? A * 0.34 : 34 + 9 * m.la, f = Math.sin(m.th), sp = (0.36 - 0.035 * m.la) * (1 + 0.22 * f) * (1 + 0.05 * Math.min(6, Math.max(0, (hI.r || 1) - 1))), spin = Math.min(1, Math.abs(m.bo) / 1.5);
      m.bo *= Math.exp(-dt / 1.6); if (Math.abs(m.bo) < 0.02) m.bo = 0;
      if (now - pinAt > 1000) { pinAt = now; try { pinN = window.hubR312tree ? [0, 1, 3, 99][window.hubR312tree.lv('m1')] : 0; } catch (e0) { pinN = 0; } } if (i < pinN) { m.bo = 0; if (m.mode !== 'orbit') m.mode = 'orbit'; }   // tree m1 Pin orbit (level read once a second)
      var df = m.rev > performance.now() ? -1.4 : 1; m.dirf += (df - m.dirf) * Math.min(1, dt * 4); if (!reduced()) m.th += (sp * m.dirf + m.bo) * dt; else m.th += m.bo * dt;
      var d = Math.sin(m.th), lx0 = A * Math.cos(m.th), ly0 = B * d, x = ln.cx + (ln.desk ? lx0 * Math.cos(PHI2) - ly0 * Math.sin(PHI2) : lx0), y = ln.cy + (ln.desk ? lx0 * Math.sin(PHI2) + ly0 * Math.cos(PHI2) : ly0), k = (d + 1) / 2, big = hI.r >= 2, sc = (0.62 + 0.5 * k) * (i === 5 && n > 6 ? 1.35 : 1) * (big ? 1.15 : 1), vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 6)) / 12));
      if (m.chip) { var ce = Math.min(1, (now - m.chip) / 9000); if (ce >= 1) m.chip = 0; else sc *= 0.6 + 0.4 * ce * ce * (3 - 2 * ce); } var age = m.born ? (now - m.born) / 1200 : 1; if (age < 1) { var ee = 1 - Math.pow(1 - age, 3); x = ln.cx + (x - ln.cx) * ee; y = ln.cy + (y - ln.cy) * ee; vis = 1; sc *= 0.5 + 0.5 * ee; } else if (m.born) { m.born = 0; spark(x, y, 8); FX.pulses.push({ x: x, y: y, t0: performance.now() }); sfx('ring', 0.5); }
      if (m.wob) { var t = (now - m.wob.t) / 1000; if (t > 1.2) m.wob = null; else { var w2 = 5 * Math.exp(-t / 0.3) * Math.cos(t * 16); x += m.wob.dx * w2; y += m.wob.dy * w2; } }
      var fm = stepBody(m, dt, x, y, ln, dsc); if (fm && window.hubR312po) window.hubR312po.step(m, dt); if (DKS.on) m.el.classList.toggle('r285-gr', m.mode === 'held');
      if (fm) { x = m.x; y = m.y; var me = m.mode === 'return' ? 1 - Math.pow(1 - Math.min(1, m.retT), 3) : 0; vis = m.mode === 'return' ? (1 - me) + me * vis : 1; sc = m.mode === 'return' ? (0.95 * (1 - me) + me * sc) : 0.95; k = 1; d = 1; }
      var sps = Math.hypot(m.vx, m.vy); if (TI.T >= 2 && m.mode === 'fly' && sps > 200 && Math.random() < 0.5) spawn(x, y, 0, 0, 1, 0.6, 0.35, i % 2); m.s += ((m.mode === 'fly' ? 1 + 0.35 * cl((sps - 400) / 1500, 0, 1) : 1) - m.s) * Math.min(1, dt * 7); sc *= m.s; m.rr = 7.5 * sc + 2;
      if (dt > 0) { m.cvx = (x - m.px) / dt; m.cvy = (y - m.py) / dt; } m.px = x; m.py = y;
      m.x = x; m.y = y; m.d = d; m.vis = vis;
      if (m.lab) { if (now - 0 > 0 && performance.now() - m.labT > 1500) m.lab.classList.remove('on'); m.lab.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - 22).toFixed(1) + 'px) translateX(-50%)'; }
      if (spin > 0.3 && vis > 0.5) spawn(x, y, 0, 0, 1, 0.8, 0.45, i % 2);
      m.el.style.transform = 'translate(' + (x - 7.5).toFixed(1) + 'px,' + (y - 7.5).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')'; m.gold = hI.r >= 2 || hperf; m.el.classList.toggle('gold', m.gold); m.el.classList.toggle('tkp', !!hI.tk); m.el.style.opacity = String((0.55 + 0.45 * k) * vis); try { if (window.hubR349 && window.hubR349.feedMl) window.hubR349.feedMl(m.el, x, y, sc, (0.55 + 0.45 * k) * vis, i); } catch (e8) {} m.el.classList.toggle('big', big); mlLook(m, i, hI, keys, tops); m.el.style.pointerEvents = vis < 0.5 ? 'none' : '';
      // near miss with the asteroid (same front pass, close): spark + wobble; a fast asteroid also kicks the moonlet (chain reaction)
      if (ai && ai.vis > 0.5 && vis > 0.5 && d > 0 && ai.d > 0 && !gone && m.mode === 'orbit' && !ai.free) {
        var dx = x - ai.x, dy = y - ai.y, dd = Math.hypot(dx, dy);
        if (dd < 38 && !(nearAt[i] && now - nearAt[i] < 1800)) {
          nearAt[i] = now; var ux = dx / (dd || 1), uy = dy / (dd || 1);   // R300: quiet passing, a soft wobble only (no spark, no sound, no speed kick)
          m.wob = { t: now, dx: ux, dy: uy }; aW = { t: now, dx: -ux, dy: -uy };
        }
      }
    });
    // R283: perfect day = one slow gold ring around the moon (once a day); lanes swap when two pass very close; three on one line = chord
    var nowP = performance.now(), td = (function () { var t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); })();
    try { if (hperf && mls.length && localStorage.getItem('hub_r283_perfect') !== td) { localStorage.setItem('hub_r283_perfect', td); if (Date.now() - bootAt > 6000) { FX.halo.push({ t0: nowP, d: 3800, r0: 0.95, r1: 1.7, a: 0.85 }); sfx('twinkle', 4); conGold = true; conAt = nowP; sfx('chord', 5); hap([10, 40, 10, 40, 18]); } } } catch (e) {}
    for (var i1 = 0; i1 < mls.length; i1++) for (var j1 = i1 + 1; j1 < mls.length; j1++) {
      var p1 = mls[i1], p2 = mls[j1]; if (p1.mode !== 'orbit' || p2.mode !== 'orbit' || p1.vis < 0.5 || p2.vis < 0.5 || p1.d * p2.d <= 0) continue;
      var sd = Math.hypot(p1.x - p2.x, p1.y - p2.y), sk = i1 + '_' + j1; if (sd < 22 && !(swapAt[sk] && nowP - swapAt[sk] < 7000) && Math.abs(p1.li - p2.li) >= 1) { swapAt[sk] = nowP; var tl = p1.li; p1.li = p2.li; p2.li = tl; var ux2 = (p2.x - p1.x) / (sd || 1), uy2 = (p2.y - p1.y) / (sd || 1), nw = Date.now(); p1.wob = { t: nw, dx: ux2, dy: uy2 }; p2.wob = { t: nw, dx: -ux2, dy: -uy2 }; spark((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, 6); sfx('clink', 0.3); hap(3); }
    }
    if (mls.length >= 3 && nowP - alignAt > 9000 && !reduced0()) {
      var best = [], TP = 6.2832; mls.forEach(function (p) { if (p.mode !== 'orbit') return; var grp = mls.filter(function (q) { if (q.mode !== 'orbit') return false; var df = Math.abs(((p.th - q.th) % TP + TP) % TP); return Math.min(df, TP - df) < 0.2; }); if (grp.length > best.length) best = grp; });
      if (best.length >= 3 && Date.now() - bootAt > 6000) { alignAt = nowP; best.forEach(function (q, k) { setTimeout(function () { flash(q); FX.pulses.push({ x: q.x, y: q.y, t0: performance.now() }); }, k * 90); }); sfx('chord', best.length); hap(best.length >= 4 ? [8, 40, 8, 40, 14] : [6, 40, 6]); if (best.length >= 4) FX.halo.push({ t0: nowP, d: 2600, r0: 1.0, r1: 1.45, a: 0.6, c: null }); else FX.halo.push({ t0: nowP, d: 1800, r0: 1.0, r1: 1.25, a: 0.4, c: null }); }
    }
  }
  function dkBusy() { return [AB].concat(mls).some(function (b) { return b.mode === 'fly' || b.mode === 'held' || b.mode === 'return'; }) || !!DKS.cr.length || !!(FX.rings.length || FX.flares.length || parts.length); }
  function dkOutside() { return [AB].concat(mls).some(function (b) { return b.mode === 'fly' || b.mode === 'held'; }); }
  function dkPre(dt, now) {   // R285 each tick: frame class, clip to the Day End area, page scroll moves the bodies that fly (they are tied to the page), sleep when nothing is in view
    var v = DKS.view, vw = window.innerWidth, vh = window.innerHeight, cp = 'inset(' + v.t.toFixed(0) + 'px ' + (vw - v.r).toFixed(0) + 'px ' + (vh - v.b).toFixed(0) + 'px ' + v.l.toFixed(0) + 'px)';
    if (cp !== DKS.clip) { DKS.clip = cp; lay.style.clipPath = cp; }
    try { var fd = fw().document; if (!fd.documentElement.classList.contains('r285d')) fd.documentElement.classList.add('r285d'); dkKeys(fd); } catch (e) {}
    var bx = DKS.box, dx = 0, dy = 0; if (DKS.fresh) { if (DKS.pbx) { dx = bx.l - DKS.pbx.l; dy = bx.t - DKS.pbx.t; var sy2 = 0; try { sy2 = fw().scrollY || 0; } catch (e3) {} var sdy = DKS.psy == null ? null : DKS.psy - sy2; if ((Math.abs(dx) > 1500 || Math.abs(dy) > 1500) && !(sdy != null && Math.abs(dy - sdy) < 4 && Math.abs(dx) < 4 && Math.abs(dy) < 60000)) { dx = 0; dy = 0; } } try { DKS.psy = fw().scrollY || 0; } catch (e4) {} DKS.pbx = { l: bx.l, t: bx.t }; }
    DKS.kick = 0; if (Math.abs(dy) > 0.5) DKS.scrl = performance.now(); DKS.sv += ((dy / DKS.gdt) - DKS.sv) * 0.5; DKS.fast = Math.abs(DKS.sv) > 1800 && performance.now() - DKS.scrl < 200;   // R293: no kick from the scroll; scroll speed only decides the light drawing
    if (dx || dy) { [AB].concat(mls).forEach(function (b) { dkShift(b, dx, dy); }); }
    dkCrackTick(performance.now());
    if (!DKS.vis && !dkOutside() && !DKS.cr.some(function (o) { return o.k === 'qa'; })) { ast.style.opacity = '0'; ast.style.pointerEvents = 'none'; mls.forEach(function (m) { m.el.style.opacity = '0'; m.el.style.pointerEvents = 'none'; }); raf = setTimeout(function () { raf = requestAnimationFrame(tick); }, 250); return 'sleep'; }
    return '';
  }
  window.addEventListener('resize', function () { DKS.rf = true; DKS.canD = true; });
  D.addEventListener('visibilitychange', function () { DKS.canD = true; });
  try { if (window.ResizeObserver) { var roF = new ResizeObserver(function () { DKS.rf = true; DKS.canD = true; }), roT = setInterval(function () { var f = fr(); if (f) { roF.observe(f); clearInterval(roT); } }, 500); } } catch (e) {}   // the Day End frame shown / hidden / resized: measured then, not every frame
  var ctrlSolo = false;
  function kdn(e) { if (e.key === 'Control') { if (!e.repeat) ctrlSolo = true; } else ctrlSolo = false; }
  function kup(e) { if (e.key === 'Control' && ctrlSolo) { ctrlSolo = false; if (DKS.on) dkAllHome(); } }
  function kcl() { ctrlSolo = false; }
  D.addEventListener('keydown', kdn, true); D.addEventListener('keyup', kup, true); D.addEventListener('pointerdown', kcl, true); D.addEventListener('wheel', kcl, true);
  function dkKeys(fd) { if (fd.__r285k) return; fd.__r285k = 1; try { fd.defaultView.addEventListener('scroll', function () { DKS.rf = true; }, { passive: true }); fd.addEventListener('focusin', function () { DKS.rf = true; }, true); fd.addEventListener('focusout', function () { DKS.rf = true; }, true); } catch (e) {} fd.addEventListener('keydown', kdn, true); fd.addEventListener('keyup', kup, true); fd.addEventListener('pointerdown', kcl, true); fd.addEventListener('wheel', kcl, true); }   // R285: Ctrl alone (pressed and let go, no other key or click) sends every body home, also while typing in the Day End page
  function reduced0() { return false; }
  function tick(now) {
    raf = 0; DKS.on = !phoneOn() && dkCan() && dkGeo(); try { D.documentElement.classList.toggle('r285', DKS.on); } catch (e) {}   // R285: desktop mode
    if (!active() || !build()) { try { fw().document.documentElement.classList.remove('r285d'); } catch (e) {} if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; if (isOpen) { isOpen = false; hold = false; if (card) card.style.display = 'none'; } return; }
    ast.style.display = ''; var dt = Math.min(0.06, (now - last) / 1000 || 0.03); last = now; if (!bootAt) bootAt = Date.now();
    if (pend) { if (performance.now() >= pend.at) { var pf = pend; pend = null; pf.f(); } else dt = 0; }
    var w = fw(), ln = LN(), N = 0; try { N = w.__r258.rings(); } catch (e) {}
    if (DKS.on) { var dkp = dkPre(dt, now); if (dkp === 'sleep') return; }
    var A = ln.desk ? ln.disc.R * 1.58 : Math.min(ln.W * 0.44, 176), Bd = ln.desk ? ln.disc.R * 0.78 : Math.max(60, ln.hm + 150 - ln.cy), dsc = ln.disc, front = Math.sin(th);
    if (hold) bo = 0; bo *= Math.exp(-dt / 1.6); if (Math.abs(bo) < 0.02) bo = 0;
    var tgt = hold && front > 0.85 ? 0 : SP * (1 + 0.25 * front); cur += (tgt - cur) * Math.min(1, dt / 0.25);
    var dtS = (aim && aim.b && aim.b.mode === 'held') ? dt * (window.hubR312as ? window.hubR312as() : 0.6) : dt, om = 0; if (reduced()) { om = bo; th += bo * dt; if (!bo) th += Math.atan2(Math.sin(1.5708 - th), Math.cos(1.5708 - th)) * Math.min(1, dt * 1.5); } else { om = cur + bo; th += om * dtS; }
    var spin = Math.min(1, Math.abs(bo) / 1.5), fast = Math.abs(bo) > 0.5; if (wasFast && !fast && Math.abs(bo) < 0.12) { hap(3); } wasFast = fast;
    var d = Math.sin(th), lx1 = A * Math.cos(th), ly1 = Bd * d, x = ln.cx + (ln.desk ? lx1 * Math.cos(PHI2) - ly1 * Math.sin(PHI2) : lx1), y = ln.cy + (ln.desk ? lx1 * Math.sin(PHI2) + ly1 * Math.cos(PHI2) : ly1), k = (d + 1) / 2, sc = 0.78 + 0.27 * k, vis = d >= 0 ? 1 : Math.max(0, Math.min(1, (Math.hypot(x - dsc.x, y - dsc.y) - (dsc.R - 8)) / 14));
    if (aW) { var tw = (Date.now() - aW.t) / 1000; if (tw > 1.2) aW = null; else { var ww = 5 * Math.exp(-tw / 0.3) * Math.cos(tw * 16); x += aW.dx * ww; y += aW.dy * ww; } }
    var fa = stepBody(AB, dt, x, y, ln, dsc), sp0 = (fa && window.hubR312po && window.hubR312po.step(AB, dt), Math.hypot(AB.vx, AB.vy)); if (DKS.on) { ast.classList.toggle('r285-gr', AB.mode === 'held'); ast.classList.toggle('r285-aim', !!(aim && aim.b === AB)); }
    if (fa) { var re = AB.mode === 'return' ? 1 - Math.pow(1 - Math.min(1, AB.retT), 3) : 0; x = AB.x; y = AB.y; vis = AB.mode === 'return' ? (1 - re) + re * vis : 1; sc = AB.mode === 'return' ? 1.05 * (1 - re) + re * sc : 1.05; k = 1; d = 1; }
    if (AB.mode !== 'held') AB.charge = 0;
    AB.s += ((AB.mode === 'fly' ? 1 + 1.5 * cl((sp0 - 350) / 1700, 0, 1) : AB.mode === 'held' ? 1 + 0.25 * AB.charge : 1) - AB.s) * Math.min(1, dt * 7); AB.rr = 22 * sc * AB.s * szK();
    AB.vis = gone ? 0 : vis; if (dt > 0) { AB.cvx = (x - AB.px) / dt; AB.cvy = (y - AB.py) / dt; } AB.px = x; AB.py = y;
    if (now - ratioAt > 1500) { ratioAt = now; try { ratio = w.__r258.goalInfo().ratio || 0; } catch (e) { ratio = 0; } tierUpdate(w, now); }
    var cardHeat = isOpen && Date.now() - openAt > 500 ? 1 : 0; heat = Math.max(cardHeat, 0.75 * ratio + 0.3 * spin, 0.9 * cl((sp0 - 500) / 1500, 0, 1), AB.charge); if (heat > 1) heat = 1;
    var vx = -A * Math.sin(th) * om, vy = Bd * Math.cos(th) * om, ll = Math.hypot(dsc.x - x, dsc.y - y) || 1; if (ln.desk) { var vx2 = vx * Math.cos(PHI2) - vy * Math.sin(PHI2); vy = vx * Math.sin(PHI2) + vy * Math.cos(PHI2); vx = vx2; } if (AB.mode !== 'orbit') { vx = AB.vx; vy = AB.vy; }
    var tdir = AB.mode !== 'orbit' ? (AB.vx < 0 ? -1 : 1) : (bo < 0 ? -1 : 1), sf = Math.min(1, sp0 / 1200); if (AB.mode !== 'orbit' || !reduced() || bo) { var tk0 = TI.T < 1 && AB.mode === 'orbit' ? 0.5 : 1; rot += (0.4 + 3 * spin + 6 * sf) * dt * tdir * tk0 * (1 + 0.06 * TI.T); tum += (0.9 + 2.5 * spin + 3 * sf) * dt * tk0 * (1 + 0.06 * TI.T); } try { var mvv = Math.hypot(vx, vy) || 1; paintRock((dsc.x - x) / ll, (dsc.y - y) / ll, ratio >= 1, vx / mvv, vy / mvv, cl((mvv - 300) / 1500, 0, 1)); } catch (e) {}
    if (now - warmAt > 150) { warmAt = now; var wc = heat > 0.02 ? 'brightness(' + (1 + 0.55 * AB.charge).toFixed(2) + ') drop-shadow(0 0 ' + (3 + 7 * heat + 0.7 * TI.T).toFixed(1) + 'px rgba(var(--t1-rgb,225,42,57),' + (0.28 + 0.5 * heat).toFixed(2) + '))' : ''; if (TI.T < 1 && heat < 0.35) wc = 'grayscale(.8) brightness(.8) ' + wc; if (wc !== warmCss) { warmCss = wc; rcv.style.filter = wc; } }
    trail(dt, x, y, vx, vy, vis > 0.5 && !gone && (!isOpen || cardHeat), Math.max(spin, Math.min(1, sp0 / 1500)));
    if (dt > 0 && !gone && vis > 0.5) {   // charging: brighter (done by the filter), then smoke, then fire; a hard throw flies on fire
      var chg = AB.mode === 'held' ? AB.charge : 0, onFire = chg > 0.75 || (AB.fire && AB.mode === 'fly' && sp0 > 600) || (AB.mode === 'fly' && sp0 > 1300);
      if (onFire) { frAcc += dt * 70; while (frAcc > 1) { frAcc -= 1; emit('fire', x, y, AB.vx, AB.vy, 1); } } else if (chg > 0.35) { smAcc += dt * (14 + 30 * chg); while (smAcc > 1) { smAcc -= 1; emit('smoke', x, y, 0, 0, 1); } }
    }
    ast.style.transform = 'translate(' + (x - 30).toFixed(1) + 'px,' + (y - 30).toFixed(1) + 'px) scale(' + (sc * AB.s * szK()).toFixed(3) + ')'; ast.style.opacity = gone ? '0' : String((0.5 + 0.5 * k) * vis); ast.style.pointerEvents = vis < 0.5 ? 'none' : '';
    try { if (window.hubR349 && window.hubR349.feedAst) window.hubR349.feedAst({ x: x, y: y, S: sc * AB.s * szK(), op: gone ? 0 : (0.5 + 0.5 * k) * vis, gone: gone, txt: (ast.querySelector('b') || {}).textContent || '' }); } catch (e8) {}
    moonlets(N, ln, w, dtS, { x: x, y: y, d: d, vis: gone ? 0 : vis, om: om, free: AB.mode !== 'orbit' });
    collide([AB].concat(mls));
    trk(AB, AB.x, AB.y, (AB.mode === 'fly' && sp0 > 600) || (TI.T >= 3 && AB.mode === 'orbit' && vis > 0.5 && !gone)); mls.forEach(function (m) { trk(m, m.x, m.y, (m.mode === 'fly' && Math.hypot(m.vx || 0, m.vy || 0) > 200) || (TI.T >= 3 && m.mode === 'orbit' && m.vis > 0.5)); });
    if (respawn && performance.now() > respawn) { respawn = 0; gone = false; if (ast) ast.classList.remove('ra-gone'); var Wd = lw(), Hd = lh(); if (DKS.on && DKS.box) { AB.x = AB.x0 = DKS.box.r - 14; AB.y = AB.y0 = DKS.box.t + (DKS.box.b - DKS.box.t) * (0.2 + 0.5 * Math.random()); } else { AB.x = AB.x0 = Math.random() < 0.5 ? -50 : Wd + 50; AB.y = AB.y0 = Hd * (0.08 + 0.25 * Math.random()); } AB.mode = 'return'; AB.retT = 0; AB.retD = 1.0; AB.vx = AB.vy = 0; AB.s = 1; AB.charge = 0; AB.fire = 0; AB.px = AB.x; AB.py = AB.y; AB.tr = []; sfx('whoosh', 0.7, 'up'); hap([4, 30, 6]); }
    drawFx(performance.now(), ln);
    try { if (window.hubR349 && window.hubR349.frame) window.hubR349.frame(performance.now()); } catch (e8) {}
    if (cmbEl) { if (Date.now() - comboAt < 1300 && comboN >= 2) cmbEl.style.transform = 'translate(' + (x + 14 * AB.s).toFixed(1) + 'px,' + (y - 26 * Math.max(1, AB.s)).toFixed(1) + 'px)'; }
    if (now - lastTxtAt > 800) { lastTxtAt = now; try { var ml3 = w.__r293 && w.__r293.ms ? w.__r293.ms() : []; if (msSeen < 0) msSeen = ml3.length; else { if (ml3.length > msSeen) msHub(); msSeen = ml3.length; } msTicks(ml3); } catch (e) {} try { var t = w.document.querySelector('.rk-count').textContent; if (t !== lastTxt) { lastTxt = t; num.textContent = t; } } catch (e) {} }
    if (isOpen) place();
    raf = setTimeout(function () { raf = requestAnimationFrame(tick); }, DKS.on && DKS.fast ? 45 : DKS.on && !dkBusy() ? 28 : 16);   // ~30 fps is plenty for a slow drift (R285: ~25 fps on a computer when nothing is thrown)
  }
  setInterval(function () { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (!active()) { if (ast) ast.style.display = 'none'; if (lay) lay.style.display = 'none'; } }, 1000);
  window.hubR269a = { crash: function () { var d = TI.dsc; if (!d || pend) return false; AB.mode = 'fly'; AB.vx = 0; AB.vy = 2000; AB.pk = 2000; moonHit(AB, 0, -1, d); return true; }, dk: function () { return DKS; }, home: dkAllHome, dkOn: function () { return DKS.on; }, hitMl: function (m, s) { hitMl(m, s); }, ringMl: ringMl, fxHalo: function () { return FX.halo.length; }, tier: function () { return TI.T; }, pos: function () { return { x: AB.x, y: AB.y }; }, setTier: function (n, up) { TI.T = n; tierUi(); if (up) levelUp(); }, ti: function () { return TI; }, card: function () { return tierHtml(); }, st: function () { return { bo: bo, th: th, heat: heat, ratio: ratio, parts: parts.length, near: nearAt, mlBo: mls.map(function (m) { return m.bo; }), born: mls.map(function (m) { return m.born; }), wob: !!aW }; }, ml: function (i) { return mls[i]; }, setBo: function (v) { bo = v; }, dbg: function () { return { a: active(), b: build(), raf: raf, ml: mls.length, mlN: mlN }; }, mls: function () { return mls.map(function (m) { return m.el; }); }, lay: function () { return lay; }, tick: function () { tick(performance.now()); }, open: openCard, close: closeCard, el: function () { return ast; }, isOpen: function () { return isOpen; }, angle: function (v) { if (v != null) th = v; return th; }, hold: function (v) { hold = !!v; }, b: function () { return AB; }, launch: launch, toReturn: toReturn, aimv: function () { return aim && aim.b && aim.b.mode === 'held' ? aim.b : null; }, raw: function () { return mls; }, disc: function () { return TI.dsc; }, fx: function () { return FX; }, combo: function () { return comboN; }, aimOn: function () { return !!aim; }, ovl: function () { return ovlAt; }, pendOn: function () { return !!pend; }, gone: function () { return gone; } };
})();

;
// ===== Round 312 (stage 1): economy core + shop. Points come from the Day End history (R300 totals); balance, skill points, owned / equipped items are all computed or stored as ids + counts only. =====
(function () {
  var W = window, D = document; if (W.hubR312) return;
  var KS = 'hub_r312_shop', KT = 'hub_r312_tree', KR = 'hub_r312_tiers', KC = 'hub_r312_pc', SINCE = '2026-12-19', UNDO0 = 600000, PREV = 10000;
  var RAR = { c: ['Common', '154,164,178'], r: ['Rare', '90,169,255'], e: ['Epic', '179,107,255'], l: ['Legendary', '255,180,58'], m: ['Mythic', '255,90,122'] };
  function rd(k, d) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : d; } catch (e) { return d; } }
  function wr(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tdy() { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function fr() { try { var f = D.getElementById('fDay'); return f && f.contentWindow; } catch (e) { return null; } }

  // ---------- catalogue (stage 1: asteroid materials + titles; crate items arrive with the crates stage) ----------
  var ITEMS = [
    { id: 'ast_iron', s: 'ast', n: 'Iron rock', r: 'c', p: 150, c: [150, 162, 182], lore: 'Cold steel from a dead ship, heavy on impact.' },
    { id: 'ast_basalt', s: 'ast', n: 'Basalt rock', r: 'c', p: 180, c: [138, 104, 176], lore: 'Volcanic glass, still faintly warm.' },
    { id: 'ast_moss', s: 'ast', n: 'Moss rock', r: 'c', p: 220, c: [112, 190, 122], lore: 'Something grows on it. Nobody asked.' },
    { id: 'ast_ice', s: 'ast', n: 'Ice rock', r: 'r', p: 620, c: [140, 222, 255], lore: 'Frozen water that rings when it hits.' },
    { id: 'ast_glass', s: 'ast', n: 'Glass rock', r: 'r', p: 780, c: [190, 255, 236], lore: 'Fused sand. Looks fragile. Is not.' },
    { id: 'ast_ember', s: 'ast', n: 'Ember rock', r: 'e', p: 1900, c: [255, 124, 52], lore: 'A coal that forgot to go out.' },
    { id: 'ast_frost', s: 'ast', n: 'Frost rock', r: 'r', p: 520, c: [206, 232, 255], seas: [11, 0, 14], lore: 'Winter only. Gone by mid January.' },
    { id: 'ast_aurora', s: 'ast', n: 'Aurora rock', r: 'e', earn: 'tiers3', txt: 'Reach 3 different tiers', c: [120, 255, 204], lore: 'Earned in the green hours.' },
    { id: 'ast_nova', s: 'ast', n: 'Nova rock', r: 'l', earn: 'pts10000', txt: 'Earn 10,000 points in total', c: [255, 238, 168], lore: 'A star that agreed to be small.' },
    { id: 'ttl_night', s: 'ttl', n: 'Night shift', r: 'c', p: 100, t: 'Night shift', lore: 'A title under your name.' },
    { id: 'ttl_steady', s: 'ttl', n: 'Steady hands', r: 'c', p: 140, t: 'Steady hands', lore: 'A title under your name.' },
    { id: 'ttl_closer', s: 'ttl', n: 'The closer', r: 'r', p: 520, t: 'The closer', lore: 'A title under your name.' },
    { id: 'ttl_orbit', s: 'ttl', n: 'In orbit', r: 'r', p: 560, t: 'In orbit', lore: 'A title under your name.' },
    { id: 'ttl_legend', s: 'ttl', n: 'Hour legend', r: 'l', earn: 'lg1', txt: 'Reach one Legend hour', t: 'Hour legend', lore: 'Thirty entries in one hour.' }
  ];
  var BY = {}; ITEMS.forEach(function (i) { BY[i.id] = i; });
  var SLOTS = { ast: 'Asteroid', ttl: 'Title', thm: 'Theme', abl: 'Ability', liv: 'Livery' };

  // ---------- points / skill points ----------
  var pc = rd(KC, { total: 0, at: 0 });
  function points() {
    var w = fr(), r = null; try { r = w && w.__r300 && w.__r300.points(); } catch (e) {}
    if (r && typeof r.total === 'number') { if (r.total !== pc.total) { pc = { total: r.total, at: Date.now() }; wr(KC, pc); } return r.total; }
    return pc.total || 0;
  }
  function fdays(w) { try { return w.days || w.eval('typeof days !== "undefined" ? days : null'); } catch (e) { return null; } }   // `days` is a script-level variable of the Day End page, not a window property
  function shop() { var o = rd(KS, {}); o.own = o.own || {}; o.eq = o.eq || {}; o.wish = o.wish || []; return o; }
  function spent() { var s = shop(), n = 0; Object.keys(s.own).forEach(function (k) { n += (s.own[k] && s.own[k].p) || 0; }); return n + (s.x || 0); }
  function balance() { return Math.max(0, Math.round(points() - spent())); }
  function tiers() { return rd(KR, {}); }
  function tierCount() { return Object.keys(tiers()).length; }
  function treeSpent() { try { return W.hubR312tree && W.hubR312tree.spent ? W.hubR312tree.spent() : 0; } catch (e) { return 0; } }
  var dpC = null, dpAt = 0;
  function dailyPts() {   // from 19 Dec 2026 on: 50 entries or 5 tickets in a day = +1 skill point, 100 entries or 8 tickets = +2 more
    if (dpC !== null && Date.now() - dpAt < 30000) return dpC;
    var t = 0; try { var w = fr(), r3 = w && w.__r300; Object.keys(fdays(w) || {}).forEach(function (k) { if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < '2026-12-19') return; var d = r3.dayInfo(k); if (d.n >= 50 || d.tk >= 5) t++; if (d.n >= 100 || d.tk >= 8) t += 2; }); } catch (e) { return dpC === null ? 0 : dpC; }
    dpC = t; dpAt = Date.now(); return t;
  }
  var shC = null, shAt = 0;
  function shardPts() {   // R335: every hour that reached the goal = a quarter of a skill point (0.25), from 19 Dec 2026 on; days off earn too
    if (shC !== null && Date.now() - shAt < 30000) return shC;
    var q = 0; try { var w = fr(), r3 = w && w.__r300; Object.keys(fdays(w) || {}).forEach(function (k) { if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < '2026-12-19') return; q += (r3.dayInfo(k).gh | 0); }); } catch (e) { return shC === null ? 0 : shC; }
    shC = q / 4; shAt = Date.now(); return shC;
  }
  function skillTotal() { return Math.floor(points() / 300) + tierCount() + dailyPts() + shardPts(); }
  function skillFree() { return Math.max(0, skillTotal() - treeSpent()); }
  function noteTiers() {   // first time a tier is reached = +1 skill point; today from the orbit engine, history from the day records
    try {
      var w = fr(), t = tiers(), ch = false, k = tdy(), T = 0;
      try { T = Math.min(8, (w && w.__r258 && w.__r258.ghCount && w.__r258.ghCount()) | 0); } catch (e) {}
      for (var n = 1; n <= T; n++) if (!t[n]) { t[n] = k; ch = true; }
      if (ch) { wr(KR, t); render(); }
    } catch (e) {}
  }
  function backfill() {   // once: tiers reached on earlier days (goal hours per day)
    try {
      var w = fr(), r3 = w && w.__r300, t = tiers(); if (!r3 || !fdays(w) || rd('hub_r312_bf', {}).v === 1) return;
      var keys = Object.keys(fdays(w)).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort(), i = 0, ch = false;
      (function step() { var e = Math.min(keys.length, i + 15); for (; i < e; i++) { var T = Math.min(8, r3.dayInfo(keys[i]).goal | 0); for (var n = 1; n <= T; n++) if (!t[n]) { t[n] = keys[i]; ch = true; } } if (i < keys.length) return setTimeout(step, 60); if (ch) wr(KR, t); wr('hub_r312_bf', { v: 1 }); render(); })();
    } catch (e) {}
  }
  function earned(i) {
    if (i.chk) { try { return !!i.chk(); } catch (e) { return false; } }
    if (i.earn && i.earn.indexOf('set') === 0) { try { return W.hubR312x.setDone(i.earn); } catch (e) { return false; } }
    if (i.earn === 'tiers3') return tierCount() >= 3; if (i.earn === 'pts10000') return points() >= 10000;
    if (i.earn === 'lg1') { try { var w = fr(), r3 = w && w.__r300, ks = Object.keys(fdays(w) || {}), a; for (a = 0; a < ks.length; a++) if (r3.dayInfo(ks[a]).lg > 0) return true; } catch (e) {} return false; }
    return true;
  }
  function inSeason(i) { if (!i.seas) return true; var d = new Date(), m = d.getMonth(), dd = d.getDate(); return (m === i.seas[0] && dd >= 1) || (m === i.seas[2] && m < i.seas[0]) ? (m === i.seas[0] || dd <= 14) : (m === i.seas[2] && dd <= 14); }
  function weekDeal() {
    var s = shop(), wk = Math.floor(Date.now() / 604800000), list = ITEMS.filter(function (i) { return i.p && inSeason(i) && !s.own[i.id]; });
    if (!list.length) return null; var rr = s.rr && s.rr.wk === wk ? s.rr.n | 0 : 0, it = list[(wk + rr) % list.length]; return { id: it.id, p: Math.max(1, Math.round(it.p * 0.8)) };
  }
  function priceOf(i) { var d = weekDeal(), p = d && d.id === i.id ? d.p : i.p, l = 0; var s0 = shop(), ly = s0.lay && s0.lay[i.id]; if (ly && ly.u > Date.now()) p = Math.min(p, ly.p); if (i.s === 'thm') { try { l = W.hubR312tree.lv('e2'); } catch (e) {} if (l) p = Math.max(1, Math.round(p * (1 - [0, .05, .08, .10][l]))); } return p; }

  // ---------- actions ----------
  function buy(id) {
    var i = BY[id], s = shop(); if (!i || s.own[id] || !i.p || !inSeason(i)) return false; var p = priceOf(i); if (balance() < p) return false;
    s.own[id] = { p: p, t: Date.now() }; wr(KS, s); return true;
  }
  function undoMs() { var l = 0; try { l = W.hubR312tree.lv('e3'); } catch (e) {} return l ? [0, 1800000, 7200000, 86400000][l] : UNDO0; }
  function undo(id) { var s = shop(), o = s.own[id]; if (!o || Date.now() - o.t > undoMs()) return false; delete s.own[id]; Object.keys(s.eq).forEach(function (k) { if (s.eq[k] === id) delete s.eq[k]; }); wr(KS, s); return true; }
  var ASL = ['abl', 'abl2', 'abl3', 'abl4', 'abl5', 'abl6'];
  function ablN() { var f1 = 0, f3 = 0, own = Object.keys(shop().own).length; try { f1 = W.hubR312tree.lv('f1'); f3 = W.hubR312tree.lv('f3'); } catch (e) {} return Math.min(6, 1 + f1 + (f3 ? Math.floor(own / [99, 10, 7, 5][f3]) : 0)); }
  function eqAll(slot) { var s = shop(); if (slot !== 'abl') return s.eq[slot] ? [s.eq[slot]] : []; return ASL.slice(0, ablN()).map(function (k) { return s.eq[k]; }).filter(Boolean); }
  function equip(id) {
    var i = BY[id], s = shop(); if (!i || !s.own[id]) return false;
    if (i.s === 'abl') { if (eqAll('abl').indexOf(id) >= 0) return true; var n = ablN(), k; for (k = 0; k < n; k++) if (!s.eq[ASL[k]]) { s.eq[ASL[k]] = id; wr(KS, s); return true; } s.eq.abl = id; wr(KS, s); return true; }
    s.eq[i.s] = id; wr(KS, s); return true;
  }
  function unequip(slot) { var s = shop(); delete s.eq[slot]; wr(KS, s); }
  function unequipItem(id) { var s = shop(); Object.keys(s.eq).forEach(function (k) { if (s.eq[k] === id) delete s.eq[k]; }); wr(KS, s); }
  function wish(id) { var s = shop(), a = s.wish.indexOf(id); if (a >= 0) s.wish.splice(a, 1); else if (s.wish.length < 12) s.wish.push(id); wr(KS, s); }
  var prev = null;   // live preview {id, until}
  function eqId(slot) { if (prev && prev.until > Date.now() && BY[prev.id] && BY[prev.id].s === slot) return prev.id; return shop().eq[slot] || null; }
  function preview(id) {   // R337: the shop covers the whole page, so a view closes it for 10 s, shows the item live and brings the shop back
    var it = BY[id]; if (!it) return; prev = { id: id, until: Date.now() + PREV }; if (it.s === 'ast' || it.s === 'liv') { try { W.hubShow && W.hubShow('day'); } catch (e) {} }
    var wasOpen = ov && !ov.hidden; if (wasOpen) { ov.hidden = true; D.documentElement.classList.remove('r312-open'); }
    flushCols(); var bar = D.getElementById('r337Pv'); if (bar) bar.remove(); bar = D.createElement('div'); bar.id = 'r337Pv';
    var st = ov ? ov.scrollTop : 0, fr = ov && ov.querySelector('.r312-g'), st2 = fr ? fr.scrollTop : 0, paused = 0, rem = 0;   // R351: pause / +10 s / back, scroll position kept
    bar.innerHTML = '<span>Previewing <b>' + esc(it.n) + '</b> · <i>10</i> s · saved look unchanged</span><button type="button" data-pv="p">Pause</button><button type="button" data-pv="x">+10 s</button><button type="button" data-pv="b">Back to shop</button>'; D.body.appendChild(bar);
    var end = function () { clearInterval(preview.i); clearTimeout(preview.t); prev = null; if (bar.parentNode) bar.remove(); flushCols(); if (wasOpen) { open(); try { var o2 = ov; setTimeout(function () { if (o2) o2.scrollTop = st; var g2 = o2 && o2.querySelector('.r312-g'); if (g2) g2.scrollTop = st2; }, 60); } catch (e) {} } };
    var arm = function () { clearTimeout(preview.t); preview.t = setTimeout(end, Math.max(200, prev ? prev.until - Date.now() : 0)); };
    bar.addEventListener('click', function (ev) { var bt = ev.target.closest && ev.target.closest('button'); if (!bt || !prev) return; var k = bt.getAttribute('data-pv');
      if (k === 'b') return end();
      if (k === 'x') { prev.until += PREV; if (!paused) arm(); return; }
      if (k === 'p') { if (!paused) { paused = 1; rem = Math.max(1000, prev.until - Date.now()); prev.until = Date.now() + 36e5; clearTimeout(preview.t); bt.textContent = 'Resume'; } else { paused = 0; prev.until = Date.now() + rem; arm(); bt.textContent = 'Pause'; } } });
    clearInterval(preview.i); preview.i = setInterval(function () { var e = bar.querySelector('i'); if (e) e.textContent = paused ? 'paused' : Math.max(0, Math.ceil((prev ? prev.until - Date.now() : 0) / 1000)); }, 250); arm();
  }
  function flushCols() { try { var w = W.hubR269a; if (w && w.recolor) w.recolor(); } catch (e) {} try { W.hubR312th && W.hubR312th.apply(); } catch (e) {} }

  // ---------- hook for the asteroid colours (read by cols() in script-115) ----------
  function mix(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
  function tint(C) {
    try { var id = eqId('ast'), i = id && BY[id]; if (!i || !i.c) return C; var m = i.c; if (i.rb) { var h = (Date.now() / 40) % 360; m = hsl(h); } return { t2: m, t3: mix(m, [0, 0, 0], 0.55), t4: mix(m, [255, 255, 255], 0.5), g2: mix(m, [255, 255, 255], 0.5) }; } catch (e) { return C; }
  }
  function hsl(h) { var f = function (n) { var k = (n + h / 30) % 12; return Math.round(255 * (0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
  function title() { try { var id = shop().eq.ttl, i = id && BY[id]; return i ? i.t : ''; } catch (e) { return ''; } }

  // ---------- UI ----------
  var ov = null, tab = 'looks', sig = '', rf = '', cat = 'ast', co = false;   // R337: category first (asteroids, rockets ...), rarity inside, crate-only items hidden unless asked
  function fxOf(i) { var h = 0, k; for (k = 0; k < i.id.length; k++) h = (h * 31 + i.id.charCodeAt(k)) >>> 0; return i.r === 'm' ? ' fx m a' + (h % 4) : i.r === 'l' ? ' fx l a' + (h % 3) : ''; }   // legendary and mythic icons move, each in its own way
  function vis(i) { var c = i.c || [200, 200, 210]; return '<div class="r312-v' + fxOf(i) + '" style="--c:' + c.join(',') + '">' + (i.s === 'ast' ? orb(i) : i.s === 'liv' ? '<span class="r312-lv" style="--c:' + c.join(',') + '"></span>' : i.s === 'thm' ? '<span class="r312-thm" data-th="' + i.id + '"></span>' : '<span class="r312-ttl">' + esc(i.t || i.n) + '</span>') + '</div>'; }
  function orb(i) { var c = i.c || [200, 200, 210], a = 'rgb(' + mix(c, [255, 255, 255], 0.45).join(',') + ')', b = 'rgb(' + c.join(',') + ')', d = 'rgb(' + mix(c, [0, 0, 0], 0.6).join(',') + ')'; return '<span class="r312-orb" style="background:radial-gradient(circle at 34% 30%,' + a + ',' + b + ' 48%,' + d + ')"></span>'; }
  function ring(f) { var C = 2 * Math.PI * 9, o = C * (1 - Math.max(0, Math.min(1, f))); return '<svg viewBox="0 0 24 24" width="22" height="22" class="r312-ring"><circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + o.toFixed(1) + '" transform="rotate(-90 12 12)"/></svg>'; }
  function card(i, s, bal) {
    var own = s.own[i.id], eq = i.s === 'abl' ? eqAll('abl').indexOf(i.id) >= 0 : s.eq[i.s] === i.id, rr = RAR[i.r], p = i.p ? priceOf(i) : 0, deal = i.p && weekDeal() && weekDeal().id === i.id, w = s.wish.indexOf(i.id) >= 0, h = '';
    var canView = i.s !== 'ttl' && i.s !== 'abl' && (i.c || i.s === 'thm');
    if (own) {
      var left = undoMs() - (Date.now() - own.t); h += '<button class="r312-b' + (eq ? ' on' : '') + '" data-a="' + (eq ? 'un' : 'eq') + '" data-i="' + i.id + '">' + (eq ? 'Equipped' : 'Equip') + '</button>';
      if (left > 0) h += '<button class="r312-b" data-a="undo" data-i="' + i.id + '">Undo ' + Math.ceil(left / 60000) + ' min</button>';
    } else if (i.crate) { h += '<span class="r312-lock">Crate only</span>'; } else if (i.earn) {
      var ok = earned(i); h += ok ? '<button class="r312-b" data-a="claim" data-i="' + i.id + '">Claim</button>' : '<span class="r312-lock">' + esc(i.txt) + '</span>';
    } else if (!inSeason(i)) h += '<span class="r312-lock">Not in season</span>';
    else { h += '<button class="r312-b r312-pr" data-a="buy" data-i="' + i.id + '"' + (bal < p ? ' disabled' : '') + '>' + p + ' pts</button>'; if (canView) h += '<button class="r312-b" data-a="pv" data-i="' + i.id + '">View</button>'; if (W.hubR312x) h += W.hubR312x.hold(i); h += '<button class="r312-b r312-w' + (w ? ' on' : '') + '" data-a="wish" data-i="' + i.id + '" aria-label="Wishlist">' + (w ? ring(bal / p) : '☆') + '</button>'; }
    return '<div class="r312-c r312-k r118-box" style="--rc:' + rr[1] + '" title="' + esc(i.lore || '') + '">' + vis(i) + '<div class="r312-t"><b>' + esc(i.n) + '</b>' + (deal ? '<em>-20%</em>' : '') + '</div><div class="r312-r">' + rr[0] + '</div><div class="r312-a">' + h + '</div></div>';
  }
  // ---------- tiers: names, mastery frames (days reached: 1 bronze / 5 silver / 15 gold / 30 prismatic), 30-day timeline ----------
  var TN = ['Rock', 'Ember', 'Dust', 'Swell', 'Companion', 'Hum', 'Shock', 'Crown', 'Gold'], TS = ['', 'a warm tail', 'a dust ring', 'bigger, steady fire', 'a companion rock', 'two-tone flame and a hum', 'a shock ring', 'a crown of fragments', 'white-hot gold comet'];
  var tdC = null, tdAt = 0;
  function tierData() {
    if (tdC && Date.now() - tdAt < 30000) return tdC;
    var o = { days: {}, per: [0, 0, 0, 0, 0, 0, 0, 0, 0], max: {} }; tdC = o; tdAt = Date.now();
    try { var w = fr(), r3 = w && w.__r300, ks = Object.keys(fdays(w) || {}).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort(); ks.forEach(function (k) { var g = Math.min(8, r3.dayInfo(k).goal | 0); o.max[k] = g; for (var t = 1; t <= g; t++) o.per[t]++; }); } catch (e) {}
    return o;
  }
  function frame(n) { return n >= 30 ? ['Prismatic', '255,120,220'] : n >= 15 ? ['Gold', '255,200,80'] : n >= 5 ? ['Silver', '200,210,225'] : n >= 1 ? ['Bronze', '205,140,90'] : ['Locked', '90,90,100']; }
  function tiersHtml() {
    var d = tierData(), t = tiers(), h = '<div class="r312-tr">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { var f = frame(d.per[n]), first = t[n]; return '<div class="r312-c r118-box" style="--rc:' + f[1] + '"><div class="r312-t"><b>T' + n + ' ' + TN[n] + '</b><em>' + f[0] + '</em></div><div class="r312-l">' + esc(TS[n]) + '</div><div class="r312-r">' + d.per[n] + ' day' + (d.per[n] === 1 ? '' : 's') + (first ? ' · first ' + esc(first) : '') + '</div></div>'; }).join('') + '</div>';
    var now = new Date(), cells = ''; for (var i = 29; i >= 0; i--) { var dt = new Date(now); dt.setDate(now.getDate() - i); var k = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2), g = d.max[k] || 0; cells += '<i title="' + k + ' · ' + (g ? 'T' + g + ' ' + TN[g] : 'no tier') + '" style="--l:' + (g / 8).toFixed(2) + '"></i>'; }
    return h + '<div class="r312-l" style="padding:12px 0 4px">Last 30 days (brighter = higher tier)</div><div class="r312-tl">' + cells + '</div>';
  }
  function html() {
    var s = shop(), bal = balance(), ttl = title(), h = '<div class="r312-h"><div class="r312-hd"><b class="r312-ti">Shop</b>' + (ttl ? '<small>' + esc(ttl) + '</small>' : '') + '</div><div class="r312-pl"><span><i>Points</i><b>' + bal.toLocaleString() + '</b></span><span><i>Skill points</i><b>' + skillFree() + '</b></span></div><button class="r312-x" data-a="close" aria-label="Close shop">✕</button></div>';
    h += '<div class="r312-tabs">' + [['looks', 'Looks'], ['daily', 'Daily'], ['crates', 'Crates'], ['tree', 'Skill tree'], ['tiers', 'Tiers'], ['sky', 'Sky'], ['wish', 'Wishlist'], ['mine', 'Collection']].map(function (t) { return '<button class="r312-tb' + (tab === t[0] ? ' on' : '') + '" data-a="tab" data-i="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="r312-g' + (tab === 'tree' ? ' r312-tg' : '') + '">';
    if (tab === 'tree' && W.hubR312tree) return h + W.hubR312tree.html() + '</div><div class="r312-f"><button class="r312-b" data-a="dark">Dark mode</button><span>Skill points: 1 per 300 points earned, +1 the first time you reach each tier, +1 for a day with 50 entries or 5 tickets, +2 more for 100 entries or 8 tickets, and every hour that reaches your goal gives a quarter point (0.25) (from 19 Dec 2026).</span></div>';
    if (tab === 'tiers') return h + tiersHtml() + (W.hubR312x && W.hubR312x.tiers ? W.hubR312x.tiers() : '') + '</div>';
    if (tab === 'daily' && W.hubR336d) return h + W.hubR336d.html() + '</div>';
    if (tab === 'sky' && W.hubR341) return h + W.hubR341.html() + '</div>';
    if (tab === 'crates' && W.hubR312crates) return h + W.hubR312crates.html() + '</div>';
    var base = ITEMS.filter(function (i) { if (tab === 'wish') return s.wish.indexOf(i.id) >= 0; if (tab === 'mine') return !!s.own[i.id]; return inSeason(i) || s.own[i.id]; });
    if (tab === 'looks' && !co) base = base.filter(function (i) { return !i.crate || s.own[i.id]; });
    var d = weekDeal(), RO = 'cremlx', CATS = [['ast', 'Asteroids'], ['liv', 'Rockets'], ['thm', 'Themes'], ['ttl', 'Titles'], ['abl', 'Abilities'], ['mlt', 'Moonlets'], ['gate', 'Portal skins'], ['gun', 'Gun skins']].filter(function (c) { return base.some(function (i) { return i.s === c[0]; }); }), all = tab !== 'looks';
    if (!all && !CATS.some(function (c) { return c[0] === cat; }) && CATS.length) cat = CATS[0][0];
    var inCat = all && cat === 'all' || !CATS.length ? base : base.filter(function (i) { return i.s === cat; });
    if (all && cat !== 'all' && !CATS.some(function (c) { return c[0] === cat; })) inCat = base;
    var list = rf ? inCat.filter(function (i) { return i.r === rf; }) : inCat;
    var SO = ['ast', 'liv', 'thm', 'ttl', 'abl', 'mlt', 'gate', 'gun'];
    list.sort(function (a, b) { return SO.indexOf(a.s) - SO.indexOf(b.s) || (d && d.id === b.id) - (d && d.id === a.id) || RO.indexOf(a.r) - RO.indexOf(b.r) || (a.p || 0) - (b.p || 0) || String(a.n).localeCompare(b.n); });
    if (W.hubR312x) h += tab === 'looks' ? W.hubR312x.looks() : tab === 'mine' ? W.hubR312x.mine() : '';
    h += '<div class="r312-cat">' + (all ? '<button class="r312-ct' + (cat === 'all' ? ' on' : '') + '" data-a="cat" data-i="all">All <span>' + base.length + '</span></button>' : '') + CATS.map(function (c) { return '<button class="r312-ct' + (cat === c[0] ? ' on' : '') + '" data-a="cat" data-i="' + c[0] + '">' + c[1] + ' <span>' + base.filter(function (i) { return i.s === c[0]; }).length + '</span></button>'; }).join('') + (tab === 'looks' ? '<button class="r312-ct r312-co' + (co ? ' on' : '') + '" data-a="co" data-i="1">Crate only</button>' : '') + '</div>';
    h += '<div class="r312-flt"><button class="r312-fc' + (rf ? '' : ' on') + '" style="--rc:var(--t2-rgb,255,200,205)" data-a="rf" data-i="">All</button>' + Object.keys(RAR).map(function (k) { var n = inCat.filter(function (i) { return i.r === k; }).length; return '<button class="r312-fc' + (rf === k ? ' on' : '') + '" style="--rc:' + RAR[k][1] + '" data-a="rf" data-i="' + k + '">' + RAR[k][0] + ' <span>' + n + '</span></button>'; }).join('') + '</div>';
    h += list.length ? '<div class="r312-cg">' + list.map(function (i) { return card(i, s, bal); }).join('') + '</div>' : '<div class="r312-em">' + (tab === 'wish' ? 'Tap the star on an item to track it here.' : 'Nothing here yet.') + '</div>';
    h += '</div><div class="r312-f"><button class="r312-b" data-a="dark">Dark mode</button><span>Points come from your Day End history. Deleting an entry lowers them.</span></div>';
    return h;
  }
  function ensure() {
    if (ov) return ov; ov = D.createElement('div'); ov.id = 'r312Shop'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Shop'); ov.hidden = true; D.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; var a = b.getAttribute('data-a'), i = b.getAttribute('data-i');
      if (a === 'close') return close(); if (a.indexOf('tr_') === 0 && W.hubR312tree) { W.hubR312tree.act(a, i); return render(true); } if (a.indexOf('rp_') === 0 && W.hubR341) { W.hubR341.act(a, i); return render(true); } if (a.indexOf('dl_') === 0 && W.hubR336d) { W.hubR336d.act(a, i); flushCols(); return render(true); } if (a.indexOf('cr_') === 0 && W.hubR312crates) { W.hubR312crates.act(a, i); return render(true); } if (a === 'tab') { tab = i; if (i !== 'looks') cat = 'all'; else if (cat === 'all') cat = 'ast'; return render(true); } if (a === 'rf') { rf = i === rf ? '' : i; return render(true); } if (a === 'cat') { cat = i; rf = ''; return render(true); } if (a === 'co') { co = !co; return render(true); } if (a.indexOf('x_') === 0 && W.hubR312x) { W.hubR312x.act(a, i); flushCols(); return render(true); }
      if (a === 'buy') buy(i); else if (a === 'undo') undo(i); else if (a === 'eq') equip(i); else if (a === 'un') unequipItem(i); else if (a === 'wish') wish(i);
      else if (a === 'claim') { var it = BY[i]; if (earned(it)) { var s = shop(); s.own[i] = { p: 0, t: Date.now() - undoMs() - 1 }; wr(KS, s); } } else if (a === 'pv') return preview(i); else if (a === 'dark') { try { W.hubDark && W.hubDark.toggle(); } catch (x) {} return; }
      flushCols(); render(true);
    });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.hidden) close(); });
    return ov;
  }
  function render(force) { if (!ov || ov.hidden) return; var h = html(), g = h.replace(/Undo \d+ min/g, 'U'); if (!force && g === sig) return; sig = g; var gr = ov.querySelector('.r312-g'), st = gr ? gr.scrollTop : 0; ov.innerHTML = h; gr = ov.querySelector('.r312-g'); if (gr) gr.scrollTop = st; }
  function open() { ensure(); ov.hidden = false; D.documentElement.classList.add('r312-open'); sig = ''; render(true); }
  function close() { if (!ov) return; ov.hidden = true; D.documentElement.classList.remove('r312-open'); }

  // ---------- top bar button (replaces the Dark mode button) + side menu item ----------
  var SHOPI = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9l1.5-4h13L20 9M4 9h16v10H4zM4 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 4 0"/></svg>';
  function mountTop() {
    var right = D.getElementById('barRight'); if (!right) return false; if (D.getElementById('r312Btn')) return true;
    var anchor = D.getElementById('hbDark') || D.getElementById('hbPal'), b = D.createElement('button'); b.type = 'button'; b.id = 'r312Btn'; b.className = 'hb-btn'; b.title = 'Shop'; b.setAttribute('aria-label', 'Shop'); b.innerHTML = '<span>' + SHOPI + '</span><span class="hb-lb">Shop</span>';
    b.addEventListener('click', open); right.insertBefore(b, anchor || right.firstChild); D.documentElement.classList.add('r312'); return true;
  }
  // the Dark mode buttons inside the two pages are replaced by Shop too
  function mountFrames() {
    ['fDay', 'fDeals'].forEach(function (id) { try {
      var f = D.getElementById(id), d = f && f.contentDocument, o = d && d.getElementById('hbDarkF'); if (!o || d.getElementById('r312BtnF')) { if (d && d.getElementById('r312BtnF') && o) o.style.setProperty('display', 'none', 'important'); return; }
      var b = d.createElement('button'); b.type = 'button'; b.id = 'r312BtnF'; b.className = 'theme-toggle'; b.title = 'Shop'; b.setAttribute('aria-label', 'Shop'); b.innerHTML = SHOPI; b.style.marginRight = '8px';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); }); o.parentNode.insertBefore(b, o); o.style.setProperty('display', 'none', 'important');
    } catch (e) {} });
    try { var a = W.hubToolsItems; if (a) for (var i = a.length - 1; i >= 0; i--) if (a[i] && a[i].label === 'Dark mode') a.splice(i, 1); } catch (e) {}
  }
  setInterval(mountFrames, 1200); mountFrames();
  function mountSide() {
    var dr = D.getElementById('navDrawer'); if (!dr || dr.querySelector('.r312-nv')) return; var f = dr.querySelector('.nv-f'), b = D.createElement('button'); b.type = 'button'; b.className = 'nv-i r312-nv'; b.setAttribute('data-r312', '1'); b.innerHTML = SHOPI.replace('16', '18').replace('16', '18') + '<span>Shop</span>';
    if (f) f.parentNode.insertBefore(b, f); else dr.appendChild(b);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r312]'); if (!b) return; e.stopPropagation(); e.preventDefault(); try { var bk = D.getElementById('navBk'); if (bk && !D.body.classList.contains('r167-dock')) bk.click(); } catch (x) {} open(); }, true);
  (W.hubToolsItems = W.hubToolsItems || []).push({ label: 'Shop', icon: '✦', fn: open });
  try { new MutationObserver(function () { mountSide(); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  var tries = 0, ti = setInterval(function () { if (mountTop() || ++tries > 60) clearInterval(ti); }, 500);
  W.addEventListener('storage', function (e) { if (e.key === KS || e.key === KR || e.key === KT) { flushCols(); render(); } });
  setTimeout(function () { noteTiers(); backfill(); }, 7000); setInterval(function () { noteTiers(); if (ov && !ov.hidden) render(); }, 6000);

  function spend(n) { var s = shop(); if (balance() < n) return false; s.x = (s.x || 0) + n; wr(KS, s); return true; }
  function grant(id) { var s = shop(); if (s.own[id] || !BY[id]) return false; s.own[id] = { p: 0, t: 0 }; wr(KS, s); return true; }
  function addItems(l) { l.forEach(function (i) { if (!BY[i.id]) { ITEMS.push(i); BY[i.id] = i; } }); }
  W.hubR312 = { livery: function () { var id = eqId('liv'), i = id && BY[id]; return i ? i.c.join(',') : ''; }, eqAll: eqAll, ablN: ablN, unequipItem: unequipItem, tierData: tierData, tierFrame: frame, tierNames: TN, shopSave: function (s) { wr(KS, s); }, weekDealId: function () { var d = weekDeal(); return d && d.id; }, spend: spend, grant: grant, addItems: addItems, open: open, close: close, items: ITEMS, byId: BY, balance: balance, points: points, skillTotal: skillTotal, shardPts: shardPts, skillFree: skillFree, dailyPts: dailyPts, tierCount: tierCount, buy: buy, undo: undo, equip: equip, unequip: unequip, wish: wish, preview: preview, vis: vis, view: preview, tint: tint, eqId: eqId, title: title, weekDeal: weekDeal, shop: shop, tiers: tiers, noteTiers: noteTiers, isOpen: function () { return !!ov && !ov.hidden; }, tab: function (t) { tab = t; render(true); } };
})();

;
// ===== Round 312 (stage 2): skill tree. Permanent new interactions, layers I / II / III, paid with skill points (separate from shop points). Nodes flagged b:0 are listed but not built yet: they cannot be bought. =====
(function () {
  var W = window; if (W.hubR312tree) return; var KT = 'hub_r312_tree';
  function rd() { try { var o = JSON.parse(localStorage.getItem(KT) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function wr(o) { try { localStorage.setItem(KT, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BR = [['ast', 'Asteroid', '255,150,90'], ['rkt', 'Rocket', '120,190,255'], ['moon', 'Moon', '190,170,255'], ['por', 'Portals', '255,140,40'], ['eco', 'Economy', '120,230,150'], ['col', 'Collection', '255,210,120']];
  var MAXL = 3;   // layers that exist today; the price rule already works for more: first 4 (portal gun 10), then 1, 2, 3 ... = level - 1
  // b: 1 = built and working, 0 = planned (not buyable yet)
  var N = [
    { id: 'a1', br: 'ast', n: 'Split', b: 1, d: ['A hard bounce splits the asteroid into 2 pieces that fly on separately.', 'Up to 3 pieces.', 'Up to 4 pieces.'] },
    { id: 'a2', br: 'ast', n: 'Multiply', b: 1, d: ['Every hard bounce adds a copy (up to 3 copies at once, fade after 6 s).', 'Up to 5 copies.', 'Up to 8 copies.'] },
    { id: 'a3', br: 'ast', n: 'Shatter', b: 1, d: ['Copies that hit the moon break into small shards.', 'Shards burn a fire line as they fly.', 'Shards break once more.'] },
    { id: 'a4', br: 'ast', n: 'Meteor call', b: 1, d: ['Hold a spot, fire, a meteor shower lands there.', 'Bigger shower.', 'Chained showers.'] },
    { id: 'a5', br: 'ast', n: 'Ricochet aim', b: 1, d: ['Aim line shows 1 bounce off the screen edges.', '2 bounces.', '3 bounces, time slows to 30 % while aiming.'] },
    { id: 'a6', br: 'ast', n: 'Magnet (PC)', b: 1, d: ['Hold Alt and move the mouse: a free asteroid is pulled to it.', 'It also swirls around the cursor.', 'On release of Alt a short fling pushes the asteroid away.'] },
    { id: 'a7', br: 'ast', n: 'Twin', b: 1, d: ['A mirrored twin rock flies with every throw.', 'The twin aims at the asteroid and swaps on collision.', 'A second twin.'] },
    { id: 'r1', br: 'rkt', n: 'Flight paths', b: 1, d: ['After launch the rocket loops once round the moon.', 'Figure-eight and a comet arc.', 'Draw the path within 4 s and the rocket follows it.'] },
    { id: 'r2', br: 'rkt', n: 'Boost', b: 1, d: ['Tap within 3 s of launch for a boost ring.', 'The boost knocks the asteroid.', 'A spark path that cracks the section boxes.'] },
    { id: 'r3', br: 'rkt', n: 'Dock', b: 1, d: ['After landing a mini rocket docks on the moon rim for 12 s, tap to launch a loop.', 'Drag-pull slingshot from the dock.', 'Also launches or carries the asteroid.'] },
    { id: 'r4', br: 'rkt', n: 'Wingmen', b: 1, d: ['1 wingman flies beside every rocket launch.', '3 in formation.', '3 in formation, then they send missiles at the moonlets.'] },
    { id: 'r5', br: 'rkt', n: 'Missiles', b: 1, d: ['2 homing missiles hit the moon at every launch.', '4 missiles.', '8 missiles.'] },
    { id: 'r6', br: 'rkt', n: 'Landing flag', b: 1, d: ['A flag is planted on the moon after a landing (14 s).', 'Tap the flag for a meteor pulse.', 'Tapping the flag also opens a portal there.'] },
    { id: 'm1', br: 'moon', n: 'Pin orbit', b: 1, d: ['The first moonlet stays on its orbit: it cannot be knocked or dragged off.', 'The first three.', 'All of them.'] },
    { id: 'm2', br: 'moon', n: 'Link lines', b: 1, d: ['Lines between moonlets with a travelling pulse.', 'Chain reaction ring pulses.', 'Closed cage polygon.'] },
    { id: 'm3', br: 'moon', n: 'Gravity touch', b: 1, d: ['Hold a still finger or mouse on empty page: a free asteroid is pulled toward it.', 'Letting go pushes a nearby asteroid away.', 'Stronger pull, wider reach.'] },
    { id: 'm4', br: 'moon', n: 'Moonlet fling', b: 1, d: ['Button: fling one moonlet at the moon.', 'Fling two.', 'Fling all.'] },
    { id: 'm5', br: 'moon', n: 'Lasso', b: 1, d: ['Button: draw a loop to lasso one moonlet and fling it.', 'Lasso a squad of three.', 'Lasso them all.'] },
    { id: 'm6', br: 'moon', n: 'Deflector', b: 1, d: ['Orbiting moonlets deflect the flying asteroid.', 'Reflects 25 % faster.', 'Reflects with fire and sparks.'] },
    { id: 'p1', br: 'por', n: 'Portal gun', b: 1, d: ['Orange and blue portals: right click = orange, Shift + right click = blue (phone: tap, alternating). The third placement replaces the first. Equip with the small icon.', '2 pairs.', '5 pairs.'] },
    { id: 'p2', br: 'por', n: 'Carry-through', b: 1, d: ['Asteroid.', 'Rockets and moonlets.', 'Speed kept.'] },
    { id: 'p3', br: 'por', n: 'Cross-section', b: 1, d: ['Portal ends belong to the section where you place them.', 'Both directions between sections.', 'Pairs are kept between visits.'] },
    { id: 'p4', br: 'por', n: 'Portal storm', b: 1, d: ['Double-click a portal: 10 s of random exits.', 'More exits and asteroid teleports.', 'A small shower on each crash.'] },
    { id: 'p5', br: 'por', n: 'Exit shower', b: 1, d: ['Sparks.', 'Rocks.', 'Meteors.'] },
    { id: 'p6', br: 'por', n: 'Stable portals', b: 1, d: ['Portals stay until you replace them, also after a reload. Room for 2 pairs.', '3 pairs.', '4 pairs.'] },
    { id: 'p7', br: 'por', n: 'Portal chain', b: 1, d: ['A body that leaves one pair is fed into the next pair and comes out of its far end. +1 pair.', 'It travels through every pair in turn.', 'The chain closes into a loop: it comes out where it began.'] },
    { id: 'p8', br: 'por', n: 'Mothership ring', b: 1, d: ['A portal placed on the moon or a moonlet becomes a big ring that catches bodies from far away. +1 pair.', 'Placing the ring also throws a meteor shower out of it.', 'The ring pulls nearby bodies in and sends them out of the partner at speed.'] },
    { id: 'p9', br: 'por', n: 'Collapse', b: 1, d: ['Shoot the same place 5 times and the portal collapses into a mini black hole that pulls bodies in for 8 s. +1 pair.', 'It bursts at the end and launches everything nearby outwards.', 'Bigger reach, 12 s, and the burst also rains meteors.'] },
    { id: 'p10', br: 'por', n: 'Reverse flow', b: 1, d: ['A body that goes through a portal comes out flowing back the way it came.', 'It also leaves 15 % faster.', 'And it leaves a spark burst at the exit.'] },
    { id: 'p11', br: 'por', n: 'Mirror', b: 1, d: ['A portal end with no partner bounces bodies back instead of letting them pass.', 'The mirror takes the angle of the shot that made it.', 'Every bounce adds 10 % speed and a spark.'] },
    { id: 'e1', br: 'eco', n: 'Crate luck', b: 1, d: ['+1 % luck.', '+1.5 %.', '+2 %.'] },
    { id: 'e2', br: 'eco', n: 'Theme discount', b: 1, d: ['5 % cheaper themes.', '8 %.', '10 %.'] },
    { id: 'e3', br: 'eco', n: 'Longer undo', b: 1, d: ['30 min.', '2 h.', '1 day.'] },
    { id: 'e4', br: 'eco', n: 'Shard forge', b: 1, d: ['Shards to items.', 'Cheaper.', 'Cheapest.'] },
    { id: 'e5', br: 'eco', n: 'Deal reroll', b: 1, d: ['Reroll the weekly deal once.', 'Twice.', 'Three times.'] },
    { id: 'e6', br: 'eco', n: 'Layaway', b: 1, d: ['Hold a price 3 days.', '7 days.', '14 days.'] },
    { id: 'f1', br: 'col', n: 'Equip slots', b: 1, d: ['+1 ability slot.', '+2 ability slots.', '+3 ability slots.'] },
    { id: 'f2', br: 'col', n: 'Trophy shelf', b: 1, d: ['Show 3.', 'Show 6.', 'Show 9.'] },
    { id: 'f3', br: 'col', n: 'Slot unlocks', b: 1, d: ['An extra ability slot for every 10 items you own.', 'Every 7 items.', 'Every 5 items. Total slots never exceed 6.'] },
    { id: 'f4', br: 'col', n: 'Loadouts', b: 1, d: ['2 loadouts.', '4.', '6.'] },
    { id: 'f5', br: 'col', n: 'Set unlocks', b: 1, d: ['Own all starter asteroid looks: a bonus look.', 'Also all starter titles: a second look.', 'Own 12 items: a third look.'] },
    { id: 'f6', br: 'col', n: 'Showcase card', b: 1, d: ['Showcase card in the Collection tab and a View card button.', 'The card shimmers.', 'Save the card as an image.'] }
  ];
  var BY = {}; N.forEach(function (n) { BY[n.id] = n; });
  var sel = 'a1';
  // R335 price rule: the first layer of a skill costs (its place in the branch + 1) points, so every skill further along costs more; layer II = 1, III = 2 (IV = 3, V = 4 for skills that get more layers). Portal gun layer I = 10.
  var POS = {}; (function () { var c = {}; N.forEach(function (n) { c[n.br] = (c[n.br] || 0) + 1; POS[n.id] = c[n.br]; }); })();
  function cost(n, l) { return l <= 1 ? (n.id === 'p1' ? 10 : (POS[n.id] || 1) + 1) : l - 1; }
  // R337: skills are learned in order. A skill can only be learned when the one before it in its branch is learned (layer I at least). Things already bought stay as they are.
  var PREV = {}; (function () { var last = {}; N.forEach(function (n) { PREV[n.id] = last[n.br] || ''; last[n.br] = n.id; }); })();
  function need(id) { var p = PREV[id]; if (!p || W.__r337off) return ''; return (rd()[p] | 0) >= 1 ? '' : p; }
  function lv(id) { return Math.min(MAXL, rd()[id] | 0); }
  function spent() { var t = rd(), s = 0; Object.keys(t).forEach(function (k) { var n = BY[k]; if (!n) return; for (var l = 1; l <= (t[k] | 0); l++) s += cost(n, l); }); return s; }
  function free() { try { return W.hubR312 ? W.hubR312.skillFree() : 0; } catch (e) { return 0; } }
  function buy(id) { var n = BY[id]; if (!n || !n.b || need(id)) return false; var t = rd(), l = (t[id] | 0) + 1; if (l > MAXL || cost(n, l) > free()) return false; t[id] = l; wr(t); return true; }
  function respec() { wr({}); }
  // ---------- constellation map: every branch is its own constellation in a night sky ----------
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hsh(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var LAY = {};
  function shape(brId, k, R, seed0) {   // a zig-zag walk that looks like a constellation, nodes kept apart
    var best = null, bestD = -1;
    for (var at = 0; at < 40; at++) {
      var r = rng(hsh(brId) + seed0 + at * 977), pts = [[0, 0]], ang = r() * 6.28, step = 1;
      for (var i = 1; i < k; i++) { ang += (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.9); var st = step * (0.8 + r() * 0.5); pts.push([pts[i - 1][0] + Math.cos(ang) * st, pts[i - 1][1] + Math.sin(ang) * st]); }
      var mn = 1e9; for (var a = 0; a < k; a++) for (var b = a + 1; b < k; b++) mn = Math.min(mn, Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]));
      var cx = 0, cy = 0; pts.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= k; cy /= k;
      var mx = 0; pts.forEach(function (q) { q[0] -= cx; q[1] -= cy; mx = Math.max(mx, Math.hypot(q[0], q[1])); });
      var sc = R / (mx || 1), score = mn * sc; if (score > bestD) { bestD = score; best = pts.map(function (q) { return [q[0] * sc, q[1] * sc]; }); }
    }
    var ed = []; for (var i2 = 1; i2 < k; i2++) ed.push([i2 - 1, i2]);
    var r2 = rng(hsh(brId) + 5); for (var i3 = 2; i3 < k; i3++) if (r2() < 0.4) { var d = Math.hypot(best[i3][0] - best[i3 - 2][0], best[i3][1] - best[i3 - 2][1]); if (d < R * 1.1) ed.push([i3 - 2, i3]); }
    return { p: best, e: ed };
  }
  function layout(ph, asp) {   // R337: the sky takes the shape of the free space, so the tree fills the whole section
    var H0 = ph ? 150 : Math.max(58, Math.min(130, Math.round(160 * asp))), W0 = ph ? 100 : 160, key = (ph ? 'p' : 'd') + N.length + '_' + H0; if (LAY[key]) return LAY[key];
    var out = { W: W0, H: H0, br: {}, sky: [] }, fx = ph ? [[.26, .19], [.74, .19], [.26, .5], [.74, .5], [.26, .81], [.74, .81]] : [[.18, .28], [.5, .28], [.82, .28], [.18, .75], [.5, .75], [.82, .75]], R = ph ? 19.5 : Math.min(W0 / 7.2, H0 / 4);
    BR.forEach(function (b, bi) { var list = N.filter(function (n) { return n.br === b[0]; }), RR = R * (list.length > 7 ? 1.22 : 1), sh = shape(b[0], list.length, RR, 0), ax = fx[bi][0] * W0, ay = fx[bi][1] * H0; out.br[b[0]] = { ax: ax, ay: ay, R: RR, pos: sh.p.map(function (q) { return [ax + q[0], ay + q[1]]; }), e: sh.e, ids: list.map(function (n) { return n.id; }) }; });
    var r = rng(4242); for (var i = 0; i < (ph ? 120 : 190); i++) out.sky.push([r() * W0, r() * H0, 0.12 + r() * r() * 0.5, 0.25 + r() * 0.65, r() < 0.07]);
    return LAY[key] = out;
  }
  function html() {
    var t = rd(), ph = innerWidth <= 820, gEl = document.querySelector('#r312Shop .r312-g'), gw = gEl && gEl.clientWidth > 200 ? gEl.clientWidth : innerWidth - 240, gh = gEl && gEl.clientHeight > 150 ? gEl.clientHeight : innerHeight - 150, mw = Math.max(300, gw - 36 - 316 - 16), mh = Math.max(240, gh - 14), Ly = layout(ph, mh / mw), h = '<div class="r312-trw"><div class="r312-tmap' + (ph ? ' ph' : '') + '" style="' + (ph ? 'aspect-ratio:' + Ly.W + '/' + Ly.H : 'height:' + Math.round(mw * Ly.H / Ly.W) + 'px') + '">', btns = '';
    var svg = '<svg viewBox="0 0 ' + Ly.W + ' ' + Ly.H + '" preserveAspectRatio="none" class="r312-tsv"><defs>' + BR.map(function (b) { return '<radialGradient id="r312g_' + b[0] + '"><stop offset="0" stop-color="rgb(' + b[2] + ')" stop-opacity=".16"/><stop offset="1" stop-color="rgb(' + b[2] + ')" stop-opacity="0"/></radialGradient>'; }).join('') + '</defs>';
    Ly.sky.forEach(function (q) { svg += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (ph ? q[2] * 0.55 : q[2] * 0.4).toFixed(2) + '" fill="#fff" opacity="' + q[3].toFixed(2) + '"/>'; if (q[4]) svg += '<path d="M' + (q[0] - 1.1) + ' ' + q[1] + 'H' + (q[0] + 1.1) + 'M' + q[0] + ' ' + (q[1] - 1.1) + 'V' + (q[1] + 1.1) + '" stroke="#fff" stroke-width=".12" opacity=".5"/>'; });
    BR.forEach(function (b) {
      var c = Ly.br[b[0]], own = c.ids.filter(function (id) { return t[id] | 0; }).length;
      svg += '<circle cx="' + c.ax + '" cy="' + c.ay + '" r="' + (c.R * 1.45).toFixed(1) + '" fill="url(#r312g_' + b[0] + ')"/>';
      c.e.forEach(function (e) { var A = c.pos[e[0]], B = c.pos[e[1]], on = (t[c.ids[e[0]]] | 0) && (t[c.ids[e[1]]] | 0); svg += '<line x1="' + A[0].toFixed(2) + '" y1="' + A[1].toFixed(2) + '" x2="' + B[0].toFixed(2) + '" y2="' + B[1].toFixed(2) + '" stroke="rgba(' + b[2] + ',' + (on ? 0.85 : 0.22) + ')" stroke-width="' + (on ? 0.32 : 0.18) + '"' + (on ? '' : ' stroke-dasharray=".6 .9"') + '/>'; });
      svg += '<text x="' + c.ax + '" y="' + (c.ay - c.R * 1.18).toFixed(1) + '" text-anchor="middle" class="r312-tcn" fill="rgb(' + b[2] + ')">' + b[1].toUpperCase() + ' · ' + own + '/' + c.ids.length + '</text>';
      c.ids.forEach(function (id, i) { var n = BY[id], L = t[id] | 0, x = c.pos[i][0], y = c.pos[i][1];
        btns += '<button class="r312-nd l' + L + (sel === id ? ' sel' : '') + (n.b ? '' : ' soon') + (need(id) ? ' lk' : '') + '" style="left:' + (x / Ly.W * 100).toFixed(2) + '%;top:' + (y / Ly.H * 100).toFixed(2) + '%;--bc:' + b[2] + '" data-a="tr_sel" data-i="' + id + '" aria-label="' + esc(n.n) + (L ? ', layer ' + ['I', 'II', 'III'][L - 1] : '') + '"><i></i><span class="r312-pp">' + [1, 2, 3].map(function (q) { return '<u' + (L >= q ? ' class="on"' : '') + '></u>'; }).join('') + '</span><em>' + esc(n.n) + '</em></button>'; });
    });
    h += svg + '</svg>' + btns + '</div>';
    var n = BY[sel], L = lv(sel), br = BR.filter(function (b) { return b[0] === n.br; })[0];
    h += '<div class="r312-tp r118-box" style="--rc:' + br[2] + '"><div class="r312-tpb">' + br[1] + '</div><b class="r312-tpn">' + esc(n.n) + '</b>' + (n.b ? '' : '<em class="r312-soon">Planned, not built yet</em>');
    h += '<ol>' + n.d.map(function (d, i) { return '<li class="' + (L > i ? 'on' : '') + '"><span>' + ['I', 'II', 'III'][i] + ' · ' + cost(n, i + 1) + ' sp</span>' + esc(d) + '</li>'; }).join('') + '</ol>';
    var nd = need(sel); if (nd) h += '<em class="r312-soon">Locked: learn ' + esc(BY[nd].n) + ' first</em>';
    h += L >= MAXL ? '<span class="r312-lock">Maxed</span>' : '<button class="r312-b" data-a="tr_buy" data-i="' + sel + '"' + (!n.b || nd || cost(n, L + 1) > free() ? ' disabled' : '') + '>Learn layer ' + ['I', 'II', 'III'][L] + ' (' + cost(n, L + 1) + ' skill points)</button>';
    h += ' <button class="r312-b" data-a="tr_respec">Free respec</button><div class="r312-l">Skill points free: <b>' + (Math.round(free() * 100) / 100) + '</b></div></div></div>';
    return h;
  }
  function act(a, i) { if (a === 'tr_sel') sel = i; else if (a === 'tr_buy') buy(i); else if (a === 'tr_respec') respec(); }
  W.hubR312tree = { html: html, act: act, spent: spent, lv: lv, buy: buy, respec: respec, nodes: N, byId: BY, need: need, cost: cost, sel: function (i) { sel = i; } };
})();

;
// ===== Round 312 (stage 2): asteroid skills Split / Multiply / Shatter. Own light layer (canvas, fixed): pieces fly, bounce off the moon and the edges, fade, never block the page. Fed by moonHit() in script-115. =====
(function () {
  var W = window, D = document; if (W.hubR312sk) return;
  var P = [], cv = null, cx = null, raf = 0, last = 0, slow = 0, CAP = 60, trails = [];
  function lv(id) { try { return W.hubR312tree ? W.hubR312tree.lv(id) : 0; } catch (e) { return 0; } }
  function col() { try { var t = (getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb') || '').split(',').map(parseFloat); var c = t.length >= 3 && t[0] === t[0] ? t : [254, 89, 104]; var m = W.hubR312 && W.hubR312.tint({ t2: c, t3: c, t4: c, g2: c }); return m ? m.t2 : c; } catch (e) { return [254, 89, 104]; } }
  function ensure() {
    if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Sk'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cx = null || cv); cx = cv.getContext('2d'); size(); W.addEventListener('resize', size);
  }
  function size() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function disc() { try { var t = W.hubR269a && W.hubR269a.ti(); return t && t.dsc; } catch (e) { return null; } }
  function add(o) { if (P.length >= CAP) return; o.t0 = performance.now(); P.push(o); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function hit(px, py, nx, ny, pw, dsc, vx, vy) {
    try { W.hubR312ab && W.hubR312ab.ev('hit', px, py); } catch (e0) {}
    var s = lv('a1'), m = lv('a2'); if (!s && !m) return; ensure();
    var cap = (m ? [3, 5, 8][m - 1] : 0) + (s ? s + 1 : 0), alive = P.filter(function (p) { return p.gen === 0; }).length; if (alive >= cap) return;
    var n = Math.min(cap - alive, s + (m ? 1 : 0)), sp = Math.max(420, Math.min(1500, Math.hypot(vx, vy) * 0.8)), vn = vx * nx + vy * ny, rx = vx - 2 * vn * nx, ry = vy - 2 * vn * ny, a0 = Math.atan2(ry, rx);
    if (Math.hypot(rx, ry) < 1) { a0 = Math.atan2(ny, nx); }
    for (var i = 0; i < n; i++) { var a = a0 + (i - (n - 1) / 2) * 0.55 + (Math.random() - 0.5) * 0.25; add({ x: px + nx * 26, y: py + ny * 26, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 7 + Math.random() * 2, gen: 0, life: 6000 }); }
  }
  function shards(p, d) {
    var sh = lv('a3'); if (!sh || p.gen > (sh >= 3 ? 1 : 0) || p.r < 4) return false;
    for (var i = 0; i < 3; i++) { var a = Math.random() * 6.283, s = 260 + Math.random() * 260; add({ x: p.x, y: p.y, vx: p.vx * 0.3 + Math.cos(a) * s, vy: p.vy * 0.3 + Math.sin(a) * s, r: Math.max(2.4, p.r * 0.45), gen: p.gen + 1, life: 2600, fire: sh >= 2 }); }
    return true;
  }
  function step(now) {
    raf = 0; if (!P.length) { if (cx) cx.clearRect(0, 0, innerWidth, innerHeight); return; }
    var dt = Math.min(0.05, (now - last) / 1000); last = now; if (dt * 1000 > 28) slow++; else slow = Math.max(0, slow - 1); if (slow > 20) { P.length = Math.min(P.length, 14); CAP = 24; slow = 0; }   // safety stop: heavy frames shrink the swarm
    var d = disc(), c = col(), W0 = innerWidth, H0 = innerHeight; cx.clearRect(0, 0, W0, H0);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i], age = now - p.t0; if (age > p.life) { P.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; var f = Math.exp(-0.45 * dt); p.vx *= f; p.vy *= f;
      if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx) * 0.8; } else if (p.x > W0 - p.r) { p.x = W0 - p.r; p.vx = -Math.abs(p.vx) * 0.8; }
      if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy) * 0.8; } else if (p.y > H0 - p.r) { p.y = H0 - p.r; p.vy = -Math.abs(p.vy) * 0.8; }
      if (d && d.R) { var dx = p.x - d.x, dy = p.y - d.y, dist = Math.hypot(dx, dy), lim = d.R + p.r; if (dist < lim && dist > 0.1) { var nx = dx / dist, ny = dy / dist, vn = p.vx * nx + p.vy * ny; p.x = d.x + nx * lim; p.y = d.y + ny * lim; if (vn < 0) { if (shards(p, d)) { P.splice(i, 1); continue; } p.vx -= 1.6 * vn * nx; p.vy -= 1.6 * vn * ny; } } }
      if (p.fire) { trails.push({ x: p.x, y: p.y, t: now }); }
      var al = Math.min(1, (p.life - age) / 900);
      cx.globalAlpha = al; var g = cx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 1, p.x, p.y, p.r); g.addColorStop(0, 'rgb(' + Math.min(255, c[0] + 90) + ',' + Math.min(255, c[1] + 90) + ',' + Math.min(255, c[2] + 90) + ')'); g.addColorStop(1, 'rgb(' + (c[0] * 0.5 | 0) + ',' + (c[1] * 0.5 | 0) + ',' + (c[2] * 0.5 | 0) + ')');
      if (W.hubR355 && W.hubR355.drawPiece(cx, p, c, now)) continue;   // R355: pieces wear the equipped look
      cx.fillStyle = g; cx.shadowColor = 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',.7)'; cx.shadowBlur = 8; cx.beginPath(); cx.ellipse(p.x, p.y, p.r * 1.2, p.r, Math.atan2(p.vy, p.vx), 0, 6.283); cx.fill();
    }
    cx.shadowBlur = 0; for (var k = trails.length - 1; k >= 0; k--) { var tr = trails[k], ta = 1 - (now - tr.t) / 1200; if (ta <= 0) { trails.splice(k, 1); continue; } cx.globalAlpha = ta * 0.7; cx.fillStyle = 'rgb(255,' + (150 + ta * 60 | 0) + ',60)'; cx.fillRect(tr.x - 1.5, tr.y - 1.5, 3, 3); }
    if (trails.length > 400) trails.splice(0, trails.length - 400); cx.globalAlpha = 1;
    if (P.length || trails.length) raf = requestAnimationFrame(step); else cx.clearRect(0, 0, W0, H0);
  }
  W.hubR312sk = { hit: hit, count: function () { return P.length; }, clear: function () { P.length = 0; trails.length = 0; }, trails: function () { return trails.length; } };
})();

;
// ===== Round 312 (stage 5): crates. Rarities Common..Mythic, crate-only items, pity, shards for duplicates, weekly crate by entries. Ability items arrive with stage 6; until then crates only hold items that already work (asteroid looks, titles). =====
(function () {
  var W = window, D = document; if (W.hubR312crates) return; var K = 'hub_r312_pc2', RK = ['c', 'r', 'e', 'l', 'm'], RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RC = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  var ODDS = { c: [78, 17, 4, 0.9, 0.1], r: [40, 40, 15, 5, 0], e: [0, 30, 50, 17, 3], l: [0, 0, 55, 42, 3], m: [0, 0, 40, 45, 15] }, PRICE = { c: 300 }, SHARD = { c: 5, r: 15, e: 40, l: 100, m: 250 }, WK = [[200, 'r'], [400, 'e'], [600, 'l'], [1000, 'm']];
  function rd() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); o = o && typeof o === 'object' ? o : {}; o.inv = o.inv || {}; o.sh = o.sh || 0; o.pt = o.pt || { l: 0, m: 0 }; o.wk = o.wk || {}; o.n = o.n || 0; return o; } catch (e) { return { inv: {}, sh: 0, pt: { l: 0, m: 0 }, wk: {}, n: 0 }; } }
  function wr(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // crate-only items (all work today: they recolour the asteroid or add a title)
  function A(id, n, r, c, lore, rb) { return { id: id, s: 'ast', n: n, r: r, crate: 1, c: c, rb: rb, lore: lore }; }
  function T(id, n, r, lore) { return { id: id, s: 'ttl', n: n, r: r, crate: 1, t: n, lore: lore }; }
  var IT = [
    A('cx_slate', 'Slate rock', 'c', [120, 130, 140], 'Plain and proud.'), A('cx_rust', 'Rust rock', 'c', [190, 100, 60], 'Oxidised on the long way round.'), A('cx_sand', 'Sand rock', 'c', [214, 190, 130], 'Dry, light, quick.'), A('cx_clay', 'Clay rock', 'c', [170, 110, 100], 'Baked by a distant sun.'), A('cx_pine', 'Pine rock', 'c', [90, 150, 110], 'Smells of cold forests.'), A('cx_dusk', 'Dusk rock', 'c', [150, 120, 170], 'Caught between day and night.'),
    T('ct_early', 'Early bird', 'c', 'A title under your name.'), T('ct_loud', 'Loud and clear', 'c', 'A title under your name.'), T('ct_calm', 'Calm hands', 'c', 'A title under your name.'), T('ct_tidy', 'Tidy desk', 'c', 'A title under your name.'),
    A('cx_cobalt', 'Cobalt rock', 'r', [60, 110, 255], 'Deep blue, sharp edge.'), A('cx_jade', 'Jade rock', 'r', [60, 200, 140], 'Polished by patience.'), A('cx_amber', 'Amber rock', 'r', [255, 190, 60], 'Something old sleeps inside.'), A('cx_rose', 'Rose rock', 'r', [255, 130, 170], 'Soft glow, hard landing.'), A('cx_ash', 'Ash rock', 'r', [210, 210, 215], 'What the fire left.'),
    T('ct_sharp', 'Sharp shooter', 'r', 'A title under your name.'), T('ct_dawn', 'Dawn patrol', 'r', 'A title under your name.'), T('ct_deal', 'Deal whisperer', 'r', 'A title under your name.'),
    A('cx_magma', 'Magma rock', 'e', [255, 80, 30], 'Still molten at the core.'), A('cx_void', 'Void rock', 'e', [140, 60, 255], 'It swallows light, politely.'), A('cx_toxic', 'Toxic rock', 'e', [170, 255, 60], 'Handle with gloves.'), T('ct_orbit', 'Orbit master', 'e', 'A title under your name.'), T('ct_streak', 'Unbroken', 'e', 'A title under your name.'),
    A('cx_solar', 'Solar rock', 'l', [255, 220, 90], 'A piece of the morning.'), A('cx_pulsar', 'Pulsar rock', 'l', [120, 240, 255], 'Beats like a slow heart.'), T('ct_legend', 'Living legend', 'l', 'A title under your name.'),
    A('cx_prism', 'Prism rock', 'm', [255, 255, 255], 'Every colour, one after another.', 1), T('ct_myth', 'Myth', 'm', 'A title under your name.')
  ];
  function init() { if (W.hubR312) W.hubR312.addItems(IT); else setTimeout(init, 300); }
  init();
  function pick(crate) {
    var o = rd(), od = ODDS[crate].slice(); o.pt.l++; o.pt.m++;
    if (o.pt.m >= 150 && crate !== 'c') od = [0, 0, 0, 0, 100]; else if (o.pt.l >= 40 && crate !== 'c' && od[3] + od[4] < 100) od = [0, 0, 0, 100, 0];   // pity
    var lk = 0; try { lk = [0, 1, 1.5, 2][W.hubR312tree.lv('e1')]; } catch (e) {} if (lk && crate !== 'c') { var f = od.findIndex(function (v) { return v > 0; }), mv = Math.min(od[f], lk); if (f < 4 && mv > 0) { od[f] -= mv; od[f + 1] += mv; } }   // crate luck (tree e1)
    var tot = od.reduce(function (a, b) { return a + b; }, 0), x = Math.random() * tot, ri = 0, a = 0; for (var i = 0; i < 5; i++) { a += od[i]; if (x < a) { ri = i; break; } }
    var r = RK[ri], pool = IT.filter(function (q) { return q.r === r; }); var it = pool[Math.floor(Math.random() * pool.length)];
    if (r === 'l' || r === 'm') o.pt.l = 0; if (r === 'm') o.pt.m = 0;
    var dup = !!(W.hubR312.shop().own[it.id]); if (dup) o.sh += SHARD[r]; else W.hubR312.grant(it.id);
    o.n++; wr(o); return { it: it, dup: dup, sh: dup ? SHARD[r] : 0 };
  }
  var lastOpen = null;
  function wkInfo() { try { var w = D.getElementById('fDay').contentWindow, c = w.__r300.weekCard(w.eval('todayKey()')); return { key: c.day, n: c.n }; } catch (e) { return { key: '', n: 0 }; } }
  function weekly() {   // free crate per reached weekly entry level (once each per week) + one free common crate per week
    var o = rd(), w = wkInfo(), g = 0; if (!w.key) return 0; if (!o.wk[w.key]) o.wk[w.key] = {};
    var m = o.wk[w.key]; if (!m.f) { m.f = 1; o.inv.c = (o.inv.c || 0) + 1; g++; }
    WK.forEach(function (q) { if (w.n >= q[0] && !m[q[0]]) { m[q[0]] = 1; o.inv[q[1]] = (o.inv[q[1]] || 0) + 1; g++; } });
    var ks = Object.keys(o.wk).sort(); while (ks.length > 8) delete o.wk[ks.shift()];
    if (g) wr(o); return g;
  }
  function act(a, i) {
    var o = rd();
    if (a === 'cr_buy') { if (i === 'c' && W.hubR312.spend(PRICE.c)) { o.inv.c = (o.inv.c || 0) + 1; wr(o); } }
    else if (a === 'cr_open') { if ((o.inv[i] || 0) > 0) { o.inv[i]--; wr(o); lastOpen = { c: i, r: pick(i) }; } }
    else if (a === 'cr_clear') lastOpen = null;
  }
  function html() {
    weekly(); var o = rd(), w = wkInfo(), h = '<div class="r312-cr"><div class="r312-crh"><span>Shards <b>' + o.sh + '</b></span><span>Opened <b>' + o.n + '</b></span><span>Week entries <b>' + w.n + '</b></span></div>';
    if (lastOpen) { var it = lastOpen.r.it, rc = RC[it.r]; h += '<div class="r312-crr r118-box" style="--rc:' + rc + '"><div class="r312-crl">' + RN[it.r] + '</div><div class="r312-crn">' + esc(it.n) + '</div><div class="r312-l">' + esc(it.lore) + '</div><div class="r312-l">' + (lastOpen.r.dup ? 'Duplicate: +' + lastOpen.r.sh + ' shards' : 'New in your collection') + '</div><button class="r312-b" data-a="cr_clear">OK</button></div>'; }
    h += '<div class="r312-crg">' + RK.map(function (k) { var n = o.inv[k] || 0; return '<div class="r312-c r118-box" style="--rc:' + RC[k] + '"><div class="r312-v"><span class="r312-crb"></span></div><div class="r312-t"><b>' + RN[k] + ' crate</b><em>x' + n + '</em></div><div class="r312-l">' + ODDS[k].map(function (v, j) { return v ? RN[RK[j]][0] + ' ' + v + '%' : ''; }).filter(Boolean).join(' · ') + '</div><div class="r312-a"><button class="r312-b" data-a="cr_open" data-i="' + k + '"' + (n ? '' : ' disabled') + '>Open</button>' + (PRICE[k] ? '<button class="r312-b" data-a="cr_buy" data-i="' + k + '">' + PRICE[k] + ' pts</button>' : '') + '</div></div>'; }).join('') + '</div>';
    h += '<div class="r312-l">Free: one Common crate each week. Weekly entries: 200 Rare, 400 Epic, 600 Legendary, 1,000 Mythic crate. Pity: a Legendary at least every 40 opens, a Mythic at least every 150 (not on Common crates). Duplicates become shards.</div></div>';
    return h;
  }
  var FORGE = { c: 60, r: 150, e: 400, l: 1000, m: 2500 };
  function forgeCost(it) { var l = 0; try { l = W.hubR312tree.lv('e4'); } catch (e) {} return l ? Math.round(FORGE[it.r] * [1, 1, .8, .6][l]) : 0; }
  function forge(id) { var it = IT.filter(function (q) { return q.id === id; })[0], c = it && forgeCost(it), o = rd(); if (!it || !c || o.sh < c || W.hubR312.shop().own[id]) return false; o.sh -= c; wr(o); W.hubR312.grant(id); return true; }
  W.hubR312crates = { give: function (k) { var o = rd(); o.inv[k] = (o.inv[k] || 0) + 1; wr(o); return true; }, forge: forge, forgeCost: forgeCost, shards: function () { return rd().sh; }, html: html, act: act, items: IT, state: rd, weekly: weekly, open: function (c) { return pick(c); }, odds: ODDS };
})();

;
// ===== Round 312 (stage 4): portal gun. Orange + blue portals, a body that flies into one comes out of its partner. Right click = orange, Shift + right click = blue (PC); tap places alternately (phone). Third placement replaces the first. Skill nodes p1 (pairs 1 / 2 / 5) and p2 (asteroid / + moonlets / speed kept). =====
(function () {
  var W = window, D = document; if (W.hubR312po) return; var KE = 'hub_r312_pg', pairs = [], cv = null, cx = null, raf = 0, btn = null, nextC = 'o', cool = new WeakMap();
  function lv(i) { try { return W.hubR312tree ? W.hubR312tree.lv(i) : 0; } catch (e) { return 0; } }
  function maxPairs() { var l = lv('p1'); if (!l) return 0; var b = l >= 3 ? 5 : l >= 2 ? 2 : 1, st = lv('p6'); if (st) b = Math.max(b, st + 1); return Math.min(8, b + (lv('p7') ? 1 : 0) + (lv('p8') ? 1 : 0) + (lv('p9') ? 1 : 0)); }   // R337: Stable portals gives 2 / 3 / 4 pairs, every other portal skill adds one
  function on() { try { return localStorage.getItem(KE) === '1' && maxPairs() > 0; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(KE, v ? '1' : '0'); } catch (e) {} paint(); if (!v) nextC = 'o'; else start(); }
  function R(q) { return q && q.big ? 34 * 2.2 : 34; }
  // R343: a portal has a facing N (towards the gun that shot it, = opposite of the shot) and a tangent T; the opening is the segment of half length halfL along T. Portals without a saved angle keep the old round test.
  var kt = 0, closing = [], trav = { n: 0, last: null };
  function nrm(q) { return q && q.ang != null ? { x: -Math.cos(q.ang), y: -Math.sin(q.ang) } : null; }
  function halfL(q) { return R(q) * 0.9; }
  function alive(q) { return pairs.some(function (p) { return p.o === q || p.b === q; }); }
  function pairIdx(q) { for (var i = 0; i < pairs.length; i++) if (pairs[i].o === q || pairs[i].b === q) return i; return 0; }
  function gateOn() { try { return !!(W.hubR312 && W.hubR312.eqId('gate') === 'my_mirror'); } catch (e) { return false; } }
  function moonAt(x, y) {   // is the point on the big moon or a moonlet?
    try { var els = [].slice.call(D.querySelectorAll('#r191Moon,.r270-ml')), f = D.getElementById('fDay'), fr0 = f && f.getBoundingClientRect(), cw = f && f.contentDocument && f.contentDocument.getElementById('countdownWrap');
      if (cw) { var c = cw.getBoundingClientRect(); els.push({ getBoundingClientRect: function () { return { left: c.left + fr0.left, top: c.top + fr0.top, right: c.right + fr0.left, bottom: c.bottom + fr0.top, width: c.width, height: c.height }; } }); }
      return els.some(function (e) { var r = e.getBoundingClientRect(); return r.width > 4 && x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10; }); } catch (e) { return false; }
  }
  function bigFx(x, y) { pulse({ x: x, y: y }); if (lv('p8') >= 2) { try { W.hubR312mt && W.hubR312mt.shower(x, y - 30, 8, false); } catch (e) {} } }
  function sec() { try { var t = D.querySelector('#bar .tab.active'); return t ? t.getAttribute('data-t') || '' : ''; } catch (e) { return ''; } }
  function vis(q) { return !lv('p3') || !q.s || q.s === sec(); }
  function save() { try { if (lv('p3') >= 3 || lv('p6')) localStorage.setItem('hub_r312_pp', JSON.stringify(pairs.map(function (p) { var o = {}; ['o', 'b'].forEach(function (c) { if (p[c]) o[c] = { x: p[c].x, y: p[c].y, s: p[c].s || '', pend: p[c].pend | 0, ang: p[c].ang == null ? null : p[c].ang }; }); return o; }))); } catch (e) {} }
  function load() { try { if ((lv('p3') >= 3 || lv('p6')) && !pairs.length) { var a = JSON.parse(localStorage.getItem('hub_r312_pp') || '[]'); a.forEach(function (p) { ['o', 'b'].forEach(function (c) { if (p[c]) p[c].t = 0; }); }); pairs = a.filter(function (p) { return p.o || p.b; }); if (pairs.length) start(); } } catch (e) {} }
  function place(c, x, y, ang) {
    var P = maxPairs(); if (!P) return false; var p = null, i;
    for (i = 0; i < pairs.length; i++) if (!pairs[i][c]) { p = pairs[i]; break; }
    if (!p) { if (pairs.length < P) { p = {}; pairs.push(p); } else { var t0 = 1e18; pairs.forEach(function (q) { if (q[c] && q[c].t < t0) { t0 = q[c].t; p = q; } }); p = p || pairs[0]; } }   // R337: shooting a colour again moves that colour's oldest portal
    var big = lv('p8') && moonAt(x, y); if (p[c]) closing.push({ q: p[c], c: c, t: performance.now() }); p[c] = { x: x, y: y, t: performance.now(), s: sec(), big: big ? 1 : 0, ang: ang == null ? null : ang }; if (big) bigFx(x, y); save(); if (p === pairs[0] && pairs.length >= P && p.o && p.b && false) {}
    start(); return true;
  }
  function remove(x, y) { for (var i = 0; i < pairs.length; i++) ['o', 'b'].forEach(function (c) { var q = pairs[i][c]; if (q && Math.hypot(q.x - x, q.y - y) < R(q) + 6) { closing.push({ q: q, c: c, t: performance.now() }); delete pairs[i][c]; } }); pairs = pairs.filter(function (p) { return p.o || p.b; }); save(); start(); }
  function hitPortal(x, y) { return pairs.some(function (p) { return ['o', 'b'].some(function (c) { return p[c] && vis(p[c]) && Math.hypot(p[c].x - x, p[c].y - y) < R(p[c]) + 6; }); }); }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Po'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:8'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(); W.addEventListener('resize', sz); }
  function sz() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function start() { ensure(); if (!raf) raf = requestAnimationFrame(draw); }
  // R343 Event Horizon: a dark lens along the opening, a bright thin rim, slow plasma flowing along the edge, a few orbiting sparks, small flecks on both faces. Paired = continuous rim, alone = broken dim rim.
  function drawPortal(q, c, paired, now, open) {
    var rgb = gateOn() ? '215,225,255' : c === 'o' ? '255,140,40' : '70,160,255', age = Math.max(0, Math.min(1, (now - q.t) / 240)), e = (1 - Math.pow(1 - age, 3)) * Math.max(0, open), N = nrm(q), rot = N ? Math.atan2(N.x, -N.y) : Math.PI / 2;
    var L = halfL(q) * (0.12 + 0.88 * e), th = R(q) * 0.3 * (0.3 + 0.7 * e), i, al = paired ? 1 : 0.55, sd = q.x * 0.013 + q.y * 0.007;
    var SKG = W.hubR349 && W.hubR349.gateSkin ? W.hubR349.gateSkin() : null;   // R349: portal skin (Tidal / Shattered Horizon): same opening, direction and physics, new surface
    if (SKG) { try { var ag = Math.max(0, (now - (q.r349 || -1e9)) / 1000), rxg = Math.max(0, 1 - ag / 1.5); cx.save(); cx.translate(q.x, q.y); cx.rotate(rot); W.hubR349.portal(cx, SKG, L, th, now / 1000, al, 1, sd, SKG === 'def_gate' ? (c === 'o' ? [255, 140, 40] : [70, 160, 255]) : null, rxg, [ag / 1.3, ag / 1.3 - 0.25], W.hubR269a && W.hubR269a.tier ? W.hubR269a.tier() : 0); cx.restore(); pdots(); return; } catch (eg) { try { cx.restore(); } catch (e2) {} } }
    function pdots() { if (pairs.length > 1 && e > 0.6) { var pi = pairIdx(q); cx.save(); cx.fillStyle = 'rgba(' + rgb + ',.9)'; for (var i = 0; i <= pi; i++) { cx.beginPath(); cx.arc(q.x - pi * 4 + i * 8, q.y - R(q) - 8, 1.8, 0, 6.283); cx.fill(); } cx.restore(); } }
    cx.save(); cx.translate(q.x, q.y); cx.rotate(rot);
    cx.beginPath(); cx.ellipse(0, 0, L, th, 0, 0, 6.283); cx.save(); cx.clip();
    var g = cx.createRadialGradient(0, 0, 0, 0, 0, L); g.addColorStop(0, 'rgba(1,2,10,.96)'); g.addColorStop(0.7, 'rgba(3,5,16,.9)'); g.addColorStop(1, 'rgba(' + rgb + ',.28)'); cx.fillStyle = g; cx.fillRect(-L, -th, 2 * L, 2 * th);
    if (gateOn()) { cx.fillStyle = 'rgba(235,240,255,.85)'; for (i = 0; i < 12; i++) { cx.beginPath(); cx.arc(-L + ((i * 53 + sd * 97) % 100) / 100 * 2 * L, Math.sin(i * 2.7 + sd) * th * 0.7, 0.9 + (i % 3) * 0.4, 0, 6.283); cx.fill(); }
      var mx = L * 0.28, mr = th * 0.62; cx.fillStyle = 'rgba(232,236,250,.92)'; cx.beginPath(); cx.arc(mx, 0, mr, 0, 6.283); cx.fill(); cx.fillStyle = '#050712'; cx.beginPath(); cx.arc(mx + mr * 0.45, -mr * 0.1, mr * 0.9, 0, 6.283); cx.fill(); cx.fillStyle = 'rgba(232,236,250,.35)'; cx.beginPath(); cx.arc(-mx, 0, mr * 0.7, 0, 6.283); cx.fill(); }
    else { cx.fillStyle = 'rgba(255,255,255,.55)'; for (i = 0; i < 7; i++) { cx.beginPath(); cx.arc(((now * 0.012 * (1 + i % 3) + i * 41 + sd * 83) % (2 * L)) - L, Math.sin(i * 2.1 + now / 900) * th * 0.55, 0.8, 0, 6.283); cx.fill(); } }
    cx.restore();
    cx.lineCap = 'round'; cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 16 * al; cx.strokeStyle = 'rgba(' + rgb + ',' + (0.95 * al) + ')'; cx.lineWidth = 3;
    if (!paired) cx.setLineDash([L * 0.55, L * 0.3]); cx.beginPath(); cx.ellipse(0, 0, L, th, 0, 0, 6.283); cx.stroke(); cx.setLineDash([]); cx.shadowBlur = 0;
    cx.strokeStyle = 'rgba(' + rgb + ',' + (0.32 * al) + ')'; cx.lineWidth = 5; cx.setLineDash([16, 26]); cx.lineDashOffset = -now / 28; cx.beginPath(); cx.ellipse(0, 0, L * 1.05, th * 1.14, 0, 0, 6.283); cx.stroke(); cx.setLineDash([]);
    cx.strokeStyle = 'rgba(255,255,255,' + (0.7 * al) + ')'; cx.lineWidth = 1.1; cx.beginPath(); cx.ellipse(0, 0, L * 0.93, th * 0.78, 0, 0, 6.283); cx.stroke();
    if (e > 0.6) { cx.fillStyle = 'rgba(' + rgb + ',.95)'; for (i = 0; i < 3; i++) { var t = now / 700 + i * 2.09; cx.beginPath(); cx.arc(Math.cos(t) * L * 1.04, Math.sin(t) * th * 1.1, 1.7, 0, 6.283); cx.fill(); }
      if (paired) { var fl = 0.35 + 0.25 * Math.sin(now / 260); cx.fillStyle = 'rgba(' + rgb + ',' + fl + ')'; [-1, 1].forEach(function (sg) { cx.beginPath(); cx.moveTo(-5, sg * (th + 6)); cx.lineTo(5, sg * (th + 6)); cx.lineTo(0, sg * (th + 12)); cx.closePath(); cx.fill(); }); } }
    cx.restore();
    if (pairs.length > 1 && e > 0.6) { var pi = pairIdx(q); cx.save(); cx.fillStyle = 'rgba(' + rgb + ',.9)'; for (i = 0; i <= pi; i++) { cx.beginPath(); cx.arc(q.x - pi * 4 + i * 8, q.y - R(q) - 8, 1.8, 0, 6.283); cx.fill(); } cx.restore(); }
  }
  function draw(now) {
    raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); var n = 0; holeTick(now); drawHoles(now); n += holes.length;
    pairs.forEach(function (p) { ['o', 'b'].forEach(function (c) { var q = p[c]; if (!q || !vis(q)) return; n++; drawPortal(q, c, !!(p.o && p.b), now, 1); });});
    closing = closing.filter(function (x) { var f = Math.max(0, (now - x.t) / 200); if (f >= 1) return false; n++; drawPortal(x.q, x.c, true, now, 1 - f); return true; });
    pulses = pulses.filter(function (x) { var f = Math.max(0, (now - x.t) / 320); if (f >= 1) return false; n++; cx.save(); cx.strokeStyle = 'rgba(255,255,255,' + (0.5 * (1 - f)) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x.x, x.y, 10 + 46 * f, 0, 6.283); cx.stroke(); cx.restore(); return true; });
    n += drawGun(now);
    if (n) raf = requestAnimationFrame(draw); else cx.clearRect(0, 0, innerWidth, innerHeight);
  }
  // R341: the gun is visible while equipped: a small gun at the bottom centre, a dotted aim line to the pointer / finger and a bolt that flies to the aimed point, where the portal opens
  var aim = { x: 0, y: 0, vis: false, hideAt: 0 }, shots = [];
  function gunSaved() { try { var o = JSON.parse(localStorage.getItem('hub_r352_gun') || 'null'); return o && isFinite(o.fx) && isFinite(o.fy) ? o : null; } catch (e) { return null; } }   // R352 G3: position of the gun, per device (local only, not synced)
  function gunPos() { var ph = innerWidth <= 820, o = gunSaved(); if (o) return { x: Math.max(40, Math.min(innerWidth - 40, o.fx * innerWidth)), y: Math.max(40, Math.min(innerHeight - (ph ? 70 : 30), o.fy * innerHeight)) }; return { x: innerWidth / 2, y: innerHeight - (ph ? 96 : 52) }; }
  function gunSet(x, y) { try { localStorage.setItem('hub_r352_gun', JSON.stringify({ fx: x / innerWidth, fy: y / innerHeight })); } catch (e) {} start(); }
  // R343: the gun is original: a pitch-black curved shell with graphite bevels and a crescent engraving, a glowing chamber in the next colour, two colour lights (G5: the next one bright, the other dim) and a floating ring muzzle held by claw prongs. It turns on its pivot towards the aim; the muzzle is where the dotted line and the bolt start.
  function gsc() { return innerWidth <= 820 ? 0.85 : 1.15; }
  function muzzle(g, ang) { var m = 46 * gsc(); return { x: g.x + Math.cos(ang) * m, y: g.y + Math.sin(ang) * m }; }
  function gunHit(x, y) { var g = gunPos(); return Math.hypot(x - g.x, y - g.y) < 44 * gsc(); }
  function swapC() { nextC = nextC === 'o' ? 'b' : 'o'; paint(); start(); }
  function gunBody(now, rgb, rgb2, flash) {
    var k = Math.max(0, 1 - (now - kt) / 200), kick = 7 * k * k; cx.translate(-kick, 0);
    if (W.hubR352g) { W.hubR352g.body(cx, now, rgb.split(',').map(Number), flash, W.hubR352g.skin()); return; }   // R352: Crescent cannon + skins
    cx.shadowBlur = 0; cx.fillStyle = '#090a10'; cx.strokeStyle = '#252832'; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(-28, 0); cx.bezierCurveTo(-28, -17, -4, -24, 16, -17); cx.lineTo(32, -10); cx.lineTo(32, 10); cx.lineTo(16, 17); cx.bezierCurveTo(-4, 24, -28, 17, -28, 0); cx.closePath(); cx.fill(); cx.stroke();
    cx.strokeStyle = 'rgba(160,168,196,.28)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-22, -9); cx.bezierCurveTo(-14, -18, 4, -18, 16, -12); cx.stroke();
    cx.save(); cx.beginPath(); cx.arc(-12, 0, 9, 0, 6.283); cx.clip(); cx.fillStyle = 'rgba(205,210,232,.34)'; cx.fillRect(-22, -10, 20, 20); cx.fillStyle = '#090a10'; cx.beginPath(); cx.arc(-8.5, -1.4, 8, 0, 6.283); cx.fill(); cx.restore();
    cx.shadowColor = 'rgba(' + rgb + ',.95)'; cx.shadowBlur = 16; var cg = cx.createLinearGradient(6, 0, 28, 0); cg.addColorStop(0, 'rgba(' + rgb + ',.25)'); cg.addColorStop(1, 'rgba(' + rgb + ',.95)'); cx.fillStyle = cg;
    cx.beginPath(); cx.rect(6, -6, 22, 12); cx.fill(); cx.shadowBlur = 0; cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 1; cx.strokeRect(6.5, -5.5, 21, 11);
    [['255,140,40', 'o', -13], ['70,160,255', 'b', 13]].forEach(function (o) { var cur = nextC === o[1]; cx.shadowColor = 'rgba(' + o[0] + ',.95)'; cx.shadowBlur = cur ? 12 : 0; cx.fillStyle = 'rgba(' + o[0] + ',' + (cur ? 1 : 0.28) + ')'; cx.beginPath(); cx.arc(2, o[2], cur ? 3.4 : 2.6, 0, 6.283); cx.fill(); });
    cx.shadowBlur = 0; cx.strokeStyle = '#252832'; cx.lineWidth = 3.2; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(28, -9); cx.bezierCurveTo(40, -16, 50, -15, 56, -9); cx.stroke(); cx.beginPath(); cx.moveTo(28, 9); cx.bezierCurveTo(40, 16, 50, 15, 56, 9); cx.stroke(); cx.beginPath(); cx.moveTo(32, 0); cx.lineTo(44, 0); cx.stroke();
    cx.fillStyle = 'rgba(' + rgb + ',.95)'; cx.shadowColor = 'rgba(' + rgb + ',.95)'; cx.shadowBlur = 8; [[56, -9], [56, 9]].forEach(function (t) { cx.beginPath(); cx.arc(t[0], t[1], 1.8, 0, 6.283); cx.fill(); });
    cx.strokeStyle = 'rgba(' + rgb + ',.95)'; cx.lineWidth = 2.5; cx.shadowBlur = 14; var rr = 8 + 0.6 * Math.sin(now / 200); cx.beginPath(); cx.arc(46, 0, rr, 0, 6.283); cx.stroke();
    if (flash) { var f = flash; cx.shadowBlur = 0; var fg = cx.createRadialGradient(46, 0, 0, 46, 0, 30 * f); fg.addColorStop(0, 'rgba(255,255,255,' + f + ')'); fg.addColorStop(0.4, 'rgba(' + rgb + ',' + 0.7 * f + ')'); fg.addColorStop(1, 'rgba(' + rgb + ',0)'); cx.fillStyle = fg; cx.beginPath(); cx.arc(46, 0, 30 * f, 0, 6.283); cx.fill(); }
  }
  function drawGun(now) {
    if (!on()) { shots = []; return 0; }
    var g = gunPos(), s = gsc(), rgb = nextC === 'o' ? '255,140,40' : '70,160,255', tx = aim.vis ? aim.x : g.x, ty = aim.vis ? aim.y : g.y - 120, ang = Math.atan2(ty - g.y, tx - g.x);
    if (aim.hideAt && now > aim.hideAt) { aim.vis = false; aim.hideAt = 0; }
    if (aim.vis) {
      var mz = muzzle(g, ang), a2 = Math.atan2(ty - mz.y, tx - mz.x);
      cx.save(); cx.lineCap = 'round'; cx.setLineDash([1, 10]); cx.lineDashOffset = -now / 40; cx.lineWidth = 3; cx.strokeStyle = 'rgba(' + rgb + ',.9)'; cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 10;
      cx.beginPath(); cx.moveTo(mz.x, mz.y); cx.lineTo(tx, ty); cx.stroke(); cx.setLineDash([]); cx.shadowBlur = 0;
      cx.translate(tx, ty); cx.rotate(a2 - Math.PI / 2); cx.lineWidth = 2; cx.strokeStyle = 'rgba(' + rgb + ',.7)'; cx.beginPath(); cx.ellipse(0, 0, 30 * (0.95 + 0.05 * Math.sin(now / 120)), 9, 0, 0, 6.283); cx.stroke(); cx.fillStyle = 'rgba(' + rgb + ',.12)'; cx.fill(); cx.restore();
    }
    try { var P = maxPairs(), open = 0, half = 0; pairs.forEach(function (p) { if (p.o && p.b) open++; else if (p.o || p.b) half++; }); if (P) { cx.save(); for (var di = 0; di < P; di++) { var dx = g.x + (di - (P - 1) / 2) * 11, dy = g.y + 34 * s; cx.beginPath(); cx.arc(dx, dy, 3.2, 0, 6.283); if (di < open) { cx.fillStyle = 'rgba(210,225,255,.95)'; cx.shadowColor = 'rgba(160,190,255,.9)'; cx.shadowBlur = 8; cx.fill(); } else if (di < open + half) { cx.strokeStyle = 'rgba(210,225,255,.9)'; cx.lineWidth = 1.5; cx.stroke(); cx.fillStyle = 'rgba(210,225,255,.35)'; cx.fill(); } else { cx.strokeStyle = 'rgba(150,160,190,.45)'; cx.lineWidth = 1.2; cx.stroke(); } } cx.restore(); } } catch (e5) {}   // R352 G6: one dot per portal pair (filled = both ends open, half = one end)
    if (aim.vis) { try { var oc = nextC === 'o' ? 'b' : 'o', pr = null; for (var pi = 0; pi < pairs.length; pi++) if (pairs[pi][oc] && vis(pairs[pi][oc])) { pr = pairs[pi][oc]; break; } if (pr) { var nn = nrm(pr), ax = nn ? -nn.x : 0, ay = nn ? -nn.y : -1, ocr = oc === 'o' ? '255,140,40' : '70,160,255'; cx.save(); cx.strokeStyle = 'rgba(' + ocr + ',.85)'; cx.fillStyle = 'rgba(' + ocr + ',.85)'; cx.lineWidth = 2.4; cx.lineCap = 'round'; cx.shadowColor = 'rgba(' + ocr + ',.9)'; cx.shadowBlur = 8; var x0 = pr.x + ax * (R(pr) + 6), y0 = pr.y + ay * (R(pr) + 6), x1 = x0 + ax * 34, y1 = y0 + ay * 34; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); cx.beginPath(); cx.moveTo(x1 + ax * 8, y1 + ay * 8); cx.lineTo(x1 - ay * 6, y1 + ax * 6); cx.lineTo(x1 + ay * 6, y1 - ax * 6); cx.closePath(); cx.fill(); cx.restore(); } } catch (e6) {} }   // R352 G9: where the partner portal will send the body out
    cx.save(); cx.translate(g.x, g.y); cx.rotate(ang); cx.scale(s, s); gunBody(now, rgb, null, Math.max(0, 1 - (now - kt) / 85) * (kt ? 1 : 0)); cx.restore();
    var k = 0; shots = shots.filter(function (s) {
      var f = Math.min(1, (now - s.t) / s.dur), x = s.x0 + (s.x1 - s.x0) * f, y = s.y0 + (s.y1 - s.y0) * f, c2 = s.c === 'o' ? '255,140,40' : '70,160,255';
      cx.save(); cx.shadowColor = 'rgba(' + c2 + ',1)'; cx.shadowBlur = 20; cx.strokeStyle = 'rgba(' + c2 + ',.8)'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x - (s.x1 - s.x0) * 0.12 * Math.min(f, 0.3) / 0.3, y - (s.y1 - s.y0) * 0.12 * Math.min(f, 0.3) / 0.3); cx.lineTo(x, y); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, 4, 0, 6.283); cx.fill(); cx.restore();
      if (f >= 1) { place(s.c, s.x1, s.y1, Math.atan2(s.y1 - s.y0, s.x1 - s.x0)); pulse({ x: s.x1, y: s.y1 }); return false; } k++; return true;
    });
    return 1;
  }
  function fire(c, x, y) {
    if (!on()) return false; var g = gunPos(); if (bump(x, y)) return true; if (hitPortal(x, y)) { remove(x, y); return true; }
    var d = Math.hypot(x - g.x, y - g.y), mz = muzzle(g, Math.atan2(y - g.y, x - g.x)); kt = performance.now(); try { gunFx(); } catch (e7) {} shots.push({ c: c, x0: mz.x, y0: mz.y, x1: x, y1: y, t: kt, dur: Math.max(140, Math.min(380, d * 0.55)) }); start(); return true;
  }
  var __au = null; function gunFx() { var cfg = {}; try { cfg = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; } catch (e) {}   // R352 G4: soft sound (follows the sound setting) + a short haptic on phones
    if (cfg.sound !== false && cfg.sound !== 0) { try { var AC = W.AudioContext || W.webkitAudioContext; if (AC) { __au = __au || new AC(); if (__au.state === 'suspended') __au.resume(); var t0 = __au.currentTime, o = __au.createOscillator(), g2 = __au.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(190, t0 + 0.13); g2.gain.setValueAtTime(0.0001, t0); g2.gain.exponentialRampToValueAtTime(0.05, t0 + 0.012); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16); o.connect(g2); g2.connect(__au.destination); o.start(t0); o.stop(t0 + 0.18); } } catch (e) {} }
    try { if (W.matchMedia && W.matchMedia('(pointer:coarse)').matches && navigator.vibrate) navigator.vibrate(12); } catch (e) {} }
  function aimAt(x, y, hold) { aim.x = x; aim.y = y; aim.vis = true; aim.hideAt = hold ? performance.now() + hold : 0; if (on()) start(); }
  // body hook: called from script-115 after stepBody for the asteroid (and moonlets with p2 layer II)
  function stepOld(b, dt) {
    try {
      if (b.mode !== 'fly') return; if (holes.length) holeStep(b, performance.now()); if (!pairs.length) return; if (b.kind !== 'ast' && lv('p2') < 2) return; if (!lv('p2') && b.kind === 'ast') { /* p2 not learned: still lets the asteroid through the gun's own portals */ }
      var now = performance.now(), cd = cool.get(b); if (cd && now - cd < 450) return;
      if (lv('p11')) { for (var m = 0; m < pairs.length; m++) ['o', 'b'].forEach(function (c) { var q = pairs[m][c], other = pairs[m][c === 'o' ? 'b' : 'o']; if (!q || other || !vis(q) || b.__mir === q) return; var rr0 = (b.rr || 14) * 0.5; if (Math.hypot(b.x - q.x, b.y - q.y) < R(q) * 0.8 + rr0) { mirror(b, q); } }); }   // R341 Mirror: a portal end with no partner bounces bodies back
      for (var i = 0; i < pairs.length; i++) { var p = pairs[i]; if (!p.o || !p.b) continue;
        var ends = [[p.o, p.b], [p.b, p.o]];
        for (var k = 0; k < 2; k++) { var a = ends[k][0], z = ends[k][1], rr = (b.rr || 14) * 0.5; if (!vis(a)) continue; if (nrm(a) && nrm(z)) continue; if (Math.hypot(b.x - a.x, b.y - a.y) < R(a) * 0.8 + rr) {
          if (lv('p3') && z.s && z.s !== sec()) { if (lv('p3') < 2 && k === 1) continue; z.pend = Math.min(3, (z.pend | 0) + 1); cool.set(b, now); pulse(a); try { W.hubR312mt && W.hubR312mt.fx(a.x, a.y, 20, false); W.hubR269a.toReturn(b, 0.9); } catch (e1) {} save(); return; }
          var z0 = z; z = chainEnd(i, z, a); var sp = Math.hypot(b.vx, b.vy) || 1, keep = lv('p2') >= 3 ? 1 : 0.85, ux = b.vx / sp, uy = b.vy / sp, off = R(z) + rr + 6; if (z !== z0) pulse(z0);
          var rv = lv('p10'); if (rv) { ux = -ux; uy = -uy; b.vx = -b.vx; b.vy = -b.vy; if (rv >= 2) { keep *= 1.15; } if (rv >= 3) { try { W.hubR312mt && W.hubR312mt.fx(z.x, z.y, 12, false); } catch (e2) {} } }   // R341 Reverse flow: the body comes out flowing back the way it came
          b.x = z.x + ux * off; b.y = z.y + uy * off; b.vx *= keep; b.vy *= keep; if (b.qx != null) { b.qx = b.x; b.qy = b.y; } cool.set(b, now); pulse(a); pulse(z); try { W.hubR312mt && W.hubR312mt.exit(z.x, z.y); } catch (e0) {} return; } } }
    } catch (e) {}
  }
  // R343: swept crossing. The body's path since the last step (px,py -> b.x,b.y) is tested against every portal opening, so a fast body can no longer jump over a portal between two frames. Either side works: the body leaves the partner on the side it entered
  // (front -> partner front, back -> partner back). Velocity is turned by the pair's facings: Vout = -vn * Nz - vt * Tz (speed is kept), the sideways offset is mirrored, the remaining part of the step is flown from the exit.
  function sweep(b, px, py, dt) {
    if (b.kind !== 'ast' && lv('p2') < 2) return false; if (!pairs.length) return false; if (Math.hypot(b.x - px, b.y - py) > 420) return false;
    var rr = (b.rr || 14) * 0.5, now = performance.now(), g = b.__pg, best = null, i, k;
    if (g && (!g.q || !alive(g.q) || Math.hypot(b.x - g.q.x, b.y - g.q.y) > R(g.q) * 1.3 + rr + 12 || now - g.t > 2500)) { b.__pg = g = null; }
    for (i = 0; i < pairs.length; i++) { var p = pairs[i]; if (!p.o || !p.b) continue;
      for (k = 0; k < 2; k++) { var a = k ? p.b : p.o, z = k ? p.o : p.b, N = nrm(a); if (!N || !nrm(z) || !vis(a) || (g && g.q === a)) continue;
        if (lv('p3') && z.s && z.s !== sec() && lv('p3') < 2 && k === 1) continue;
        var d0 = (px - a.x) * N.x + (py - a.y) * N.y, d1 = (b.x - a.x) * N.x + (b.y - a.y) * N.y; if (!((d0 > 0 && d1 <= 0) || (d0 < 0 && d1 >= 0))) continue;
        var f = d0 / (d0 - d1), hx = px + (b.x - px) * f, hy = py + (b.y - py) * f, u = (hx - a.x) * -N.y + (hy - a.y) * N.x; if (Math.abs(u) > halfL(a) + rr * 0.5) continue;
        if (!best || f < best.f) best = { i: i, k: k, a: a, z: z, f: f, u: u, side: d0 > 0 ? 1 : -1, N: N };
      } }
    if (!best) return false;
    var a2 = best.a, z = best.z, N2 = best.N, T2 = { x: -N2.y, y: N2.x };
    if (lv('p3') && z.s && z.s !== sec()) { z.pend = Math.min(3, (z.pend | 0) + 1); cool.set(b, now); pulse(a2); try { W.hubR312mt && W.hubR312mt.fx(a2.x, a2.y, 20, false); W.hubR269a.toReturn(b, 0.9); } catch (e1) {} save(); return true; }
    var z0 = z; z = chainEnd(best.i, z, a2); if (z !== z0) pulse(z0);
    var sp = Math.hypot(b.vx, b.vy) || 1, Nz = nrm(z) || { x: -b.vx / sp, y: -b.vy / sp }, Tz = { x: -Nz.y, y: Nz.x };
    var vn = b.vx * N2.x + b.vy * N2.y, vt = b.vx * T2.x + b.vy * T2.y, vox = -vn * Nz.x - vt * Tz.x, voy = -vn * Nz.y - vt * Tz.y, side = best.side, keep = lv('p2') >= 3 ? 1 : 0.85;
    var rv = lv('p10'); if (rv) { vox = -vox; voy = -voy; side = -side; if (rv >= 2) keep *= 1.15; if (rv >= 3) { try { W.hubR312mt && W.hubR312mt.fx(z.x, z.y, 12, false); } catch (e2) {} } }   // R341 Reverse flow: comes out flowing back the way it came
    var lim = Math.max(0, halfL(z) - rr * 0.5), uo = Math.max(-lim, Math.min(lim, -best.u)), ext = rr + 6, rem = (1 - best.f) * dt;
    b.x = z.x + uo * Tz.x + side * ext * Nz.x + vox * keep * rem; b.y = z.y + uo * Tz.y + side * ext * Nz.y + voy * keep * rem; b.vx = vox * keep; b.vy = voy * keep; if (b.qx != null) { b.qx = b.x; b.qy = b.y; }
    b.__pg = { q: z, t: now }; trav.n++; trav.last = { from: a2, to: z, vx: b.vx, vy: b.vy, f: best.f }; pulse(a2); pulse(z); try { W.hubR312mt && W.hubR312mt.exit(z.x, z.y); } catch (e0) {}
    return true;
  }
  function step(b, dt) {
    var px = b.__px, py = b.__py;
    try { if (b.mode === 'fly' && px != null && sweep(b, px, py, dt)) return; stepOld(b, dt); }
    finally { b.__px = b.mode === 'fly' ? b.x : null; b.__py = b.y; }
  }
  // R341 Mirror (p11): I = bounces straight back; II = the mirror takes the angle of the shot that made it; III = each bounce adds 10 % speed and a spark
  function mirror(b, q) {
    var l = lv('p11'), v = Math.hypot(b.vx, b.vy) || 1, nx, ny, d;
    if (l >= 2 && q.ang != null) { nx = Math.cos(q.ang); ny = Math.sin(q.ang); d = b.vx * nx + b.vy * ny; b.vx -= 2 * d * nx; b.vy -= 2 * d * ny; } else { b.vx = -b.vx; b.vy = -b.vy; }
    if (l >= 3) { b.vx *= 1.1; b.vy *= 1.1; try { W.hubR312mt && W.hubR312mt.fx(q.x, q.y, 10, false); } catch (e) {} }
    var sp = Math.hypot(b.vx, b.vy) || 1, off = R(q) * 0.8 + (b.rr || 14) * 0.5 + 4; b.x = q.x + b.vx / sp * off; b.y = q.y + b.vy / sp * off; if (b.qx != null) { b.qx = b.x; b.qy = b.y; } pulse(q); b.__mir = q; setTimeout(function () { if (b.__mir === q) b.__mir = null; }, 300);
  }
  // R337: portal chain (p7): the body goes on through the next pairs; level III closes the loop and it comes out where it began
  function chainEnd(i, z, a) {
    var l = lv('p7'); if (!l) return z; var full = []; pairs.forEach(function (p, k) { if (p.o && p.b) full.push(k); }); var pos = full.indexOf(i); if (full.length < 2 || pos < 0) return z;
    var n = l >= 2 ? full.length - 1 : 1, cur = z; for (var h = 0; h < n; h++) { pos = (pos + 1) % full.length; cur = pairs[full[pos]].b; pulse(cur); }
    return l >= 3 ? a : cur;
  }
  // R337: collapse (p9): the same place 5 times = a mini black hole
  var holes = [], hit5 = { x: -999, y: -999, n: 0 }, hcool = new WeakMap();
  function bump(x, y) { if (Math.hypot(x - hit5.x, y - hit5.y) < 40) hit5.n++; else hit5 = { x: x, y: y, n: 1 }; if (lv('p9') && hit5.n >= 5) { hit5 = { x: -999, y: -999, n: 0 }; collapse(x, y); return true; } return false; }
  function collapse(x, y) {
    pairs.forEach(function (p) { ['o', 'b'].forEach(function (c) { if (p[c] && Math.hypot(p[c].x - x, p[c].y - y) < 60) delete p[c]; }); }); pairs = pairs.filter(function (p) { return p.o || p.b; }); save();
    var l = lv('p9'); holes.push({ x: x, y: y, t: performance.now(), dur: l >= 3 ? 12000 : 8000, reach: l >= 3 ? 420 : 280, l: l, done: false }); pulse({ x: x, y: y }); start();
  }
  function holeStep(b, now) {
    holes.forEach(function (h) {
      var dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (h.done) { if (h.burstAt && now - h.burstAt < 900 && d < h.reach * 1.4 && !(hcool.get(b) === h)) { hcool.set(b, h); var sp = 1500; b.vx = -dx / d * sp; b.vy = -dy / d * sp; } return; }
      if (d < h.reach) { var k = 2600 * (1 - d / h.reach) + 400; b.vx += dx / d * k * 0.016; b.vy += dy / d * k * 0.016; var v = Math.hypot(b.vx, b.vy); if (v > 1100) { b.vx *= 1100 / v; b.vy *= 1100 / v; } }
    });
  }
  function holeTick(now) {
    holes.forEach(function (h) { if (!h.done && now - h.t > h.dur) { h.done = true; if (h.l >= 2) { h.burstAt = now; pulse(h); try { W.hubR312mt && W.hubR312mt.fx(h.x, h.y, 26, true); if (h.l >= 3) W.hubR312mt.shower(h.x, h.y - 30, 12, false); } catch (e) {} } else h.gone = true; } if (h.done && (!h.burstAt || now - h.burstAt > 1100)) h.gone = true; });
    holes = holes.filter(function (h) { return !h.gone; });
  }
  function drawHoles(now) {
    holes.forEach(function (h) { var age = Math.max(0, Math.min(1, (now - h.t) / 400)), r = (h.done ? 26 * Math.max(0, 1 - (now - (h.burstAt || now - 300)) / 300) : 26 * age) + 2;
      cx.save(); cx.translate(h.x, h.y); var g = cx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 3.2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,.9)'); g.addColorStop(0.4, 'rgba(255,170,90,.55)'); g.addColorStop(1, 'rgba(255,120,40,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r * 3.2, 0, 6.283); cx.fill();
      cx.rotate(now / 380); cx.strokeStyle = 'rgba(255,190,120,.75)'; cx.lineWidth = 2; cx.shadowColor = 'rgba(255,150,60,.9)'; cx.shadowBlur = 14; cx.beginPath(); cx.ellipse(0, 0, r * 1.9, r * 0.7, 0, 0, 6.283); cx.stroke(); cx.restore(); });
  }
  var pulses = [];
  function pulse(q) { q.r349 = performance.now(); pulses.push({ x: q.x, y: q.y, t: performance.now() }); start(); }
  // placing
  function inUi(t) { return t && t.closest && t.closest('#r312Shop,#r312Pg,#navDrawer,#bar,button,a,input,select,textarea,[role=dialog]'); }
  function ownBody(t) { return t && t.closest && t.closest('#r269Ast,.r270-ml,#r270Lay'); }
  function off(doc) { try { var f = doc.defaultView.frameElement; if (!f) return [0, 0]; var r = f.getBoundingClientRect(); return [r.left, r.top]; } catch (e) { return [0, 0]; } }
  function wire(doc) {
    if (doc.__r312po) return; doc.__r312po = 1; doc.addEventListener('keydown', keyH, true);
    // R352 G3: drag the gun to move it (mouse: press on it and move; touch: hold it 0.45 s, then drag). The new place is remembered on this device.
    doc.addEventListener('pointerdown', function (e) { if (!on()) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; if (!gunHit(x, y)) return; gd = { x: x, y: y, t: Date.now(), touch: e.pointerType !== 'mouse', moved: false, g: gunPos() }; }, true);
    doc.addEventListener('pointermove', function (e) { if (!gd) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1], d = Math.hypot(x - gd.x, y - gd.y); if (!gd.moved && d > 8 && (!gd.touch || Date.now() - gd.t >= 450)) gd.moved = true; if (gd.moved) { e.stopImmediatePropagation(); e.preventDefault(); gunSet(gd.g.x + x - gd.x, gd.g.y + y - gd.y); } }, true);
    doc.addEventListener('pointerup', function (e) { if (!gd) return; var m = gd.moved; gd = null; if (m) { gsw = Date.now() + 400; swallow = gsw; e.stopImmediatePropagation(); } }, true);
    // R352 G1: Alt + left click shoots on a computer even over a button or panel (plain left click already shoots)
    doc.addEventListener('click', function (e) { if (!on() || !e.altKey || e.button !== 0 || e.pointerType === 'touch') return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; if (gunHit(x, y)) return; e.preventDefault(); e.stopPropagation(); aimAt(x, y, 900); var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); paint(); }, true);
    doc.addEventListener('contextmenu', function (e) { if (!on() || inUi(e.target)) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; e.preventDefault(); e.stopPropagation(); aimAt(x, y, 900); fire(e.shiftKey ? 'b' : 'o', x, y); }, true);
    doc.addEventListener('pointerdown', function (e) { if (!on() || e.pointerType === 'mouse') { tp = null; return; } var o = off(doc); tp = { x: e.clientX + o[0], y: e.clientY + o[1], t: Date.now(), ok: !inUi(e.target) && !ownBody(e.target) }; if (tp.ok) aimAt(tp.x, tp.y, 1500); }, true);
    doc.addEventListener('pointerup', function (e) { if (!tp || !on() || e.pointerType === 'mouse') return; var q = tp; tp = null, o = off(doc); var x = e.clientX + o[0], y = e.clientY + o[1]; if (Math.hypot(x - q.x, y - q.y) <= 9 && Date.now() - q.t <= 320 && gunHit(x, y)) { swallow = Date.now() + 400; gsw = swallow; swapC(); return; } if (!q.ok || Math.hypot(x - q.x, y - q.y) > 9 || Date.now() - q.t > 320) return; swallow = Date.now() + 400; aimAt(x, y, 700); var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); }, true);
    doc.addEventListener('pointermove', function (e) { if (!on()) return; if (e.pointerType === 'mouse' || tp) { var o = off(doc); aimAt(e.clientX + o[0], e.clientY + o[1], e.pointerType === 'mouse' ? 0 : 1500); } }, true);
    doc.addEventListener('pointerdown', function (e) { if (!on() || e.pointerType !== 'mouse') return; var o = off(doc); aimAt(e.clientX + o[0], e.clientY + o[1], 0); }, true);
    doc.addEventListener('pointerup', function (e) { if (!on() || e.pointerType !== 'mouse' || e.button !== 0) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; if (gunHit(x, y)) { gsw = Date.now() + 400; swapC(); return; } if (inUi(e.target) || ownBody(e.target)) return; swallow = Date.now() + 300; var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); paint(); }, true);
    doc.addEventListener('wheel', function (e) { if (!on()) return; var o = off(doc); if (!gunHit(e.clientX + o[0], e.clientY + o[1])) return; e.preventDefault(); swapC(); }, { capture: true, passive: false });
    doc.addEventListener('keydown', function (e) { if (e.key !== 'q' && e.key !== 'Q' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !on()) return; var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return; swapC(); }, true);
    doc.addEventListener('click', function (e) { if (Date.now() < gsw || Date.now() < swallow && !inUi(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  var tp = null, swallow = 0, gsw = 0, o, gd = null;
  function wireAll() { wire(D); try { [].forEach.call(D.querySelectorAll('iframe'), function (f) { try { if (f.contentDocument && f.contentDocument.body) wire(f.contentDocument); } catch (e) {} }); } catch (e) {} }
  wireAll(); setInterval(wireAll, 2000);
  // R337: equip = Shift + 1 on a computer ("tool 1"), a Tool button in the side menu on the phone. The small icon only shows while the gun is equipped: tap it to switch the colour (orange / blue).
  function paint() {
    var m = maxPairs(), e = on(); if (!btn) { if (!m) return; btn = D.createElement('button'); btn.id = 'r312Pg'; btn.type = 'button'; btn.setAttribute('aria-label', 'Portal colour'); btn.title = 'Next portal colour'; btn.addEventListener('click', function () { nextC = nextC === 'o' ? 'b' : 'o'; paint(); }); D.body.appendChild(btn); }
    btn.style.display = m && e ? 'flex' : 'none'; btn.classList.toggle('on', e);
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.4"><ellipse cx="12" cy="12" rx="5" ry="9" stroke="' + (nextC === 'o' ? '#ff8c28' : '#46a0ff') + '"/></svg>';
    var dr = D.getElementById('navDrawer'), t = dr && dr.querySelector('.r337-tool');
    if (dr && m && !t) { t = D.createElement('button'); t.type = 'button'; t.className = 'nv-i r337-tool'; t.addEventListener('click', function (ev) { ev.stopPropagation(); setOn(!on()); paint(); }); var f = dr.querySelector('.nv-f'); if (f) f.parentNode.insertBefore(t, f); else dr.appendChild(t); }
    if (t) { t.style.display = m ? '' : 'none'; t.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2"><ellipse cx="8" cy="12" rx="3.2" ry="6" stroke="#ff8c28"/><ellipse cx="16" cy="12" rx="3.2" ry="6" stroke="#46a0ff"/></svg><span>Tool 1: Portal gun' + (e ? ' (on)' : '') + '</span>'; t.classList.toggle('on', e); }
  }
  function keyH(e) { if (!e.shiftKey || e.code !== 'Digit1' || !maxPairs()) return; var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t && t.isContentEditable) return; e.preventDefault(); setOn(!on()); paint(); }
  try { new MutationObserver(function () { if (maxPairs()) paint(); }).observe(D.body, { childList: true, subtree: false }); } catch (e) {}
  setInterval(paint, 1500); setTimeout(paint, 3000); W.addEventListener('storage', paint);
  var seen = sec(); setInterval(function () { var c = sec(); if (c === seen) return; seen = c; pairs.forEach(function (p) { ['o', 'b'].forEach(function (k) { var q = p[k]; if (q && q.pend && q.s === c) { var n = q.pend; q.pend = 0; try { W.hubR312mt && W.hubR312mt.exit(q.x, q.y); W.hubR312mt && W.hubR312mt.shower(q.x, q.y - 20, 4 + 2 * n, false); } catch (e) {} pulse(q); } }); }); start(); save(); }, 400); setTimeout(load, 1500);
  W.hubR312po = { swap: swapC, gunHit: gunHit, muzzle: muzzle, nrm: nrm, trav: function () { return trav; }, sweep: sweep, fire: fire, aim: function () { return aim; }, shots: function () { return shots; }, gun: gunPos, colour: function () { return nextC; }, holes: function () { return holes; }, collapse: collapse, bump: bump, moonAt: moonAt, hit: hitPortal, step: step, place: place, pairs: function () { return pairs; }, on: on, setOn: setOn, max: maxPairs, clear: function () { pairs = []; save(); }, sec: sec, seenSec: function () { return seen; }, repaint: paint };
})();

;
// ===== Round 312: number nudge (V301 #6 / V302 #40): a changed counter rises 3 px and fades in over 0.18 s instead of snapping. Only watches the menu, the top bar and the shop. =====
(function () {
  var D = document, SEL = '.nv-i em, .badge, #r312Shop .r312-pl b, .rk-count b'; if (window.hubR312sm) return;
  var last = new WeakMap();
  function nudge(el) { if (!el || !el.matches || !el.matches(SEL)) return; var t = (el.textContent || '').trim(); if (!/^[\d,.\s]+$/.test(t)) return; var p = last.get(el); last.set(el, t); if (p == null || p === t) return; el.classList.remove('r312-nu'); void el.offsetWidth; el.classList.add('r312-nu'); }
  function up(n) { var e = n && (n.nodeType === 3 ? n.parentElement : n); while (e && e !== D.body) { if (e.matches && e.matches(SEL)) return e; e = e.parentElement; } return null; }
  function seed(root) { try { [].forEach.call(root.querySelectorAll(SEL), function (e) { last.set(e, (e.textContent || '').trim()); }); } catch (e) {} }
  function watch(root) { if (!root || root.__r312sm) return; root.__r312sm = 1; seed(root); new MutationObserver(function (ms) { var seen = []; ms.forEach(function (m) { var e = up(m.target); if (e && seen.indexOf(e) < 0) seen.push(e); }); seen.forEach(nudge); }).observe(root, { childList: true, characterData: true, subtree: true }); }
  function go() { ['navDrawer', 'bar', 'r312Shop'].forEach(function (id) { watch(D.getElementById(id)); }); }
  go(); setInterval(go, 3000);
  window.hubR312sm = { nudge: nudge };
})();

;
// ===== Round 312 (stage 7, first four themes): shape-only themes. Colours stay the app palette, the base stays pitch black, layout never changes: only corner shapes, inner frames and outlines of the boxes. Applied to the hub and both frames. Preview 10 s via the shop. =====
(function () {
  var W = window, D = document; if (W.hubR312th) return;
  var BOX = '.db-card,.an-c,.an-k,.cm-stat,.r86-card,.r88-card,.r105-card,.r105-g,.hr-card,.dbw,.deals-card,#statsCard,#periodCard,.r118-box,.db-tile,.ld-tile,.ld-card,.cm-pc,.cm-card,.tk-card,.tc-card,.shift-card,.day-card,.stat-tile';
  function sel(id) { return BOX.split(',').map(function (b) { return 'html[data-r312th="' + id + '"] ' + b; }).join(','); }
  var CSS = {
    th_minimal: sel('th_minimal') + '{border-radius:10px!important}',
    th_crystal: sel('th_crystal') + '{border-radius:3px!important;outline:1px solid rgba(255,255,255,.08);outline-offset:-4px}',
    th_deco: sel('th_deco') + '{border-radius:4px!important;outline:1px solid rgba(var(--t2-rgb,255,200,205),.3);outline-offset:-7px}',
    th_cyber: sel('th_cyber') + '{border-radius:2px 14px 2px 14px!important;outline:1px solid rgba(var(--t2-rgb,255,200,205),.35);outline-offset:-3px}',
    th_organic: sel('th_organic') + '{border-radius:34px 10px 34px 10px!important}',
    th_obs: sel('th_obs') + '{border-radius:18px!important;outline:1px dashed rgba(255,255,255,.14);outline-offset:-5px}',
    th_gothic: sel('th_gothic') + '{border-radius:44px 44px 12px 12px / 30px 30px 12px 12px!important;outline:1px solid rgba(var(--t2-rgb,255,200,205),.18);outline-offset:-6px}'
  };
  var ITEMS = [
    { id: 'th_minimal', s: 'thm', n: 'Minimal', r: 'c', p: 400, lore: 'Smaller corners. Nothing to look at but the work.' },
    { id: 'th_crystal', s: 'thm', n: 'Crystal', r: 'r', p: 900, lore: 'Sharp corners and a thin facet line inside every box.' },
    { id: 'th_deco', s: 'thm', n: 'Art Deco', r: 'e', p: 2800, lore: 'Square shoulders and a stepped inner frame.' },
    { id: 'th_organic', s: 'thm', n: 'Organic', r: 'r', p: 1200, lore: 'Leaf-shaped corners, one long and one short.' },
    { id: 'th_obs', s: 'thm', n: 'Observatory', r: 'r', p: 1500, lore: 'A dotted ring inside every box, like a star chart.' },
    { id: 'th_cyber', s: 'thm', n: 'Cyber', r: 'e', p: 3200, lore: 'Cut corners and a thin circuit line.' },
    { id: 'th_gothic', s: 'thm', n: 'Gothic', r: 'l', p: 7000, lore: 'Arched tops, like the windows of a cathedral.' }
  ];
  function reg() { if (W.hubR312) W.hubR312.addItems(ITEMS); else setTimeout(reg, 300); } reg();
  var applied = '', docs = [];
  function allDocs() { var a = [D]; ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.documentElement) a.push(d); } catch (e) {} }); return a; }
  function setDoc(d, id) {
    var h = d.documentElement; if (id) h.setAttribute('data-r312th', id); else h.removeAttribute('data-r312th');
    var st = d.getElementById('r312thCss'); if (!st) { st = d.createElement('style'); st.id = 'r312thCss'; st.textContent = Object.keys(CSS).map(function (k) { return CSS[k]; }).join('\n'); (d.head || h).appendChild(st); }
  }
  function apply() { var id = ''; try { id = (W.hubR312 && W.hubR312.eqId('thm')) || ''; } catch (e) {} allDocs().forEach(function (d) { if (d.documentElement.getAttribute('data-r312th') !== id || !d.getElementById('r312thCss')) setDoc(d, id); }); applied = id; }
  apply(); setInterval(apply, 1500);
  W.hubR312th = { apply: apply, current: function () { return applied; }, ids: Object.keys(CSS) };
})();

;
// ===== Round 312 (stage 3b): Meteor call (tree a4) = hold a spot for 0.7 s on empty page area, a meteor shower lands there (6 / 12 / 18 rocks, level III chains a second shower). Exit shower (tree p5) = sparks / rocks / meteors leave a portal exit. Own canvas, hard cap, safety stop. =====
(function () {
  var W = window, D = document; if (W.hubR312mt) return;
  var cv = null, cx = null, raf = 0, last = 0, P = [], F = [], CAP = 90, slow = 0, cdT = 0, HOLD = 700;
  function lv(id) { try { return W.hubR312tree.lv(id); } catch (e) { return 0; } }
  function col() { try { var c = getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb').trim(); return c || '255,170,120'; } catch (e) { return '255,170,120'; } }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Mt'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); size(); W.addEventListener('resize', size); }
  function size() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function kick() { ensure(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function rock(tx, ty, delay, big) { if (P.length >= CAP) return; var a = -0.9 - Math.random() * 0.5, sp = 900 + Math.random() * 500, d = 520 + Math.random() * 380; P.push({ x: tx - Math.cos(a) * d * -1 * -1, y: ty - Math.sin(a) * d, tx: tx, ty: ty, vx: Math.cos(a) * -sp * -1, vy: Math.sin(a) * -sp * -1, w: delay, r: big ? 5 : 3 + Math.random() * 2, trail: [], a: a, sp: sp, d: d }); }
  function shower(x, y, n, chain) {
    for (var i = 0; i < n; i++) { var jx = x + (Math.random() - .5) * 120, jy = y + (Math.random() - .5) * 60; var ang = 1.15 + Math.random() * .3, sp = 1100 + Math.random() * 500, dist = 500 + Math.random() * 400; if (P.length < CAP) P.push({ tx: jx, ty: jy, x: jx - Math.cos(ang) * dist, y: jy - Math.sin(ang) * dist, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, w: i * 0.06, r: 2.5 + Math.random() * 2.5, trail: [] }); }
    if (chain) setTimeout(function () { shower(x + (Math.random() < .5 ? -1 : 1) * 160, y - 40, Math.round(n * .6), false); }, 900);
    kick();
  }
  function boom(x, y, n, rocks) { for (var i = 0; i < n && F.length < 160; i++) { var a = Math.random() * 6.283, s = 80 + Math.random() * 260; F.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, l: 0, L: 0.5 + Math.random() * .5, r: rocks ? 2 + Math.random() * 2 : 1.2 + Math.random() }); } }
  function step(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; if (dt * 1000 > 28) slow++; else slow = Math.max(0, slow - 1); if (slow > 20) { CAP = 30; P.length = Math.min(P.length, 20); F.length = Math.min(F.length, 40); slow = 0; }
    var c = col(); cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; if (p.w > 0) { p.w -= dt; continue; } p.trail.push(p.x, p.y); if (p.trail.length > 16) p.trail.splice(0, 2); p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y >= p.ty) { boom(p.tx, p.ty, 7, true); P.splice(i, 1); continue; }
      cx.lineWidth = p.r; cx.lineCap = 'round'; for (var k = 2; k < p.trail.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / p.trail.length * .6) + ')'; cx.beginPath(); cx.moveTo(p.trail[k - 2], p.trail[k - 1]); cx.lineTo(p.trail[k], p.trail[k + 1]); cx.stroke(); }
      cx.fillStyle = '#ffe9d0'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
    for (var j = F.length - 1; j >= 0; j--) { var f = F[j]; f.l += dt; if (f.l > f.L) { F.splice(j, 1); continue; } f.vy += 400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; cx.fillStyle = 'rgba(' + c + ',' + (1 - f.l / f.L) + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); }
    if (P.length || F.length) raf = requestAnimationFrame(step); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function call(x, y) { var l = lv('a4'); if (!l) return false; var n = performance.now(); if (n - cdT < 8000) return false; cdT = n; shower(x, y, [0, 6, 12, 18][l], l >= 3); return true; }
  function exit(x, y) { var l = lv('p5'); if (!l) return; if (l === 1) boom(x, y, 16, false); else if (l === 2) boom(x, y, 14, true); else { boom(x, y, 14, true); shower(x, y + 8, 4, false); } kick(); }
  // hold detection (hub + frames)
  function inUi(t) { return t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],#r312Shop,#r312Pg,#r269Ast,#r270Lay,.r270-ml,#r191Moon,.entry,.hour-head'); }
  function wire(doc, ofs) {
    if (doc.__r312mt) return; doc.__r312mt = 1; var h = null;
    function cancel() { if (h) { clearTimeout(h.t); h = null; } }
    doc.addEventListener('pointerdown', function (e) { cancel(); if (!lv('a4') || e.button > 0 || inUi(e.target)) return; var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1]; h = { x: e.clientX, y: e.clientY, t: setTimeout(function () { h = null; if (call(x, y) && navigator.vibrate) { try { navigator.vibrate(18); } catch (e0) {} } }, HOLD) }; }, true);
    doc.addEventListener('pointermove', function (e) { if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 12) cancel(); }, true);
    ['pointerup', 'pointercancel', 'scroll'].forEach(function (n) { doc.addEventListener(n, cancel, true); });
  }
  function wireAll() { wire(D, function () { return [0, 0]; }); ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.body && !d.__r312mt) wire(d, function () { var r = f.getBoundingClientRect(); return [r.left, r.top]; }); } catch (e) {} }); }
  wireAll(); setInterval(wireAll, 2000);
  W.hubR312mt = { fx: function (x, y, n, rocks) { boom(x, y, n, rocks); kick(); }, call: call, exit: exit, shower: shower, count: function () { return P.length + F.length; }, reset: function () { cdT = 0; } };
})();

;
// ===== Round 312 (stage 6b): shop extras from the tree: Deal reroll (e5), Layaway (e6), Shard forge (e4), Trophy shelf (f2), Loadouts (f4). Panels are added to the Looks and Collection tabs. =====
(function () {
  var W = window; if (W.hubR312x) return;
  function lv(i) { try { return W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var HOLD = [0, 3, 7, 14], RR = [0, 1, 2, 3], SL = [0, 2, 4, 6];
  function wk() { return Math.floor(Date.now() / 604800000); }
  function hold(i) { var l = lv('e6'); if (!l || !i.p || i.earn || i.crate) return ''; var s = W.hubR312.shop(), y = s.lay && s.lay[i.id]; if (y && y.u > Date.now()) return '<span class="r312-lock">Held ' + y.p + ' pts · ' + Math.ceil((y.u - Date.now()) / 86400000) + ' d</span>'; return '<button class="r312-b" data-a="x_hold" data-i="' + i.id + '">Hold price ' + HOLD[l] + ' d</button>'; }
  function looks() { var l = lv('e5'); if (!l) return ''; var s = W.hubR312.shop(), used = s.rr && s.rr.wk === wk() ? s.rr.n | 0 : 0, left = RR[l] - used; return '<div class="r312-xb"><span>Weekly deal</span><button class="r312-b" data-a="x_reroll"' + (left < 1 ? ' disabled' : '') + '>Reroll (' + Math.max(0, left) + ' left this week)</button></div>'; }
  function mine() {
    var s = W.hubR312.shop(), h = '', l2 = lv('f2'), l4 = lv('f4'), l = lv('e4'), cr = W.hubR312crates;
    if (l2) { var n = [0, 3, 6, 9][l2], own = Object.keys(s.own).map(function (k) { return W.hubR312.byId[k]; }).filter(Boolean).sort(function (a, b) { return 'cmreal'.indexOf(a.r) < 0 ? 0 : ({ m: 0, l: 1, e: 2, r: 3, c: 4 }[a.r] - { m: 0, l: 1, e: 2, r: 3, c: 4 }[b.r]); }).slice(0, n);
      h += '<div class="r312-xb col"><b>Trophy shelf</b><div class="r312-sh">' + (own.length ? own.map(function (i) { return '<span class="r312-sp" title="' + esc(i.n) + '">' + esc(i.n) + '</span>'; }).join('') : 'Nothing yet.') + '</div></div>'; }
    if (l4) { var m = [0, 2, 4, 6][l4], lo = s.lo || []; h += '<div class="r312-xb col"><b>Loadouts</b><div class="r312-sh">'; for (var k = 0; k < m; k++) { var q = lo[k]; h += '<span class="r312-sp">' + (q ? 'Loadout ' + (k + 1) + ' <button class="r312-b" data-a="x_lo_load" data-i="' + k + '">Wear</button>' : 'Empty ' + (k + 1)) + ' <button class="r312-b" data-a="x_lo_save" data-i="' + k + '">Save now</button></span>'; } h += '</div></div>'; }
    if (l && cr) { var sh = cr.shards(), its = cr.items.filter(function (i) { return !s.own[i.id]; }); h += '<div class="r312-xb col"><b>Shard forge</b> <span>Shards ' + sh + '</span><div class="r312-sh">' + (its.length ? its.slice(0, 40).map(function (i) { var c = cr.forgeCost(i); return '<span class="r312-sp">' + esc(i.n) + ' <button class="r312-b" data-a="x_forge" data-i="' + i.id + '"' + (sh < c ? ' disabled' : '') + '>' + c + ' shards</button></span>'; }).join('') : 'You own every crate item.') + '</div></div>'; }
    return h;
  }
  function act(a, i) {
    var H = W.hubR312, s = H.shop();
    if (a === 'x_reroll') { var l = lv('e5'), u = s.rr && s.rr.wk === wk() ? s.rr.n | 0 : 0; if (l && u < RR[l]) { s.rr = { wk: wk(), n: u + 1 }; H.shopSave(s); } }
    else if (a === 'x_hold') { var l6 = lv('e6'), it = H.byId[i]; if (l6 && it && !s.own[i]) { s.lay = s.lay || {}; var act = Object.keys(s.lay).filter(function (k) { return s.lay[k].u > Date.now(); }); if (act.length < 3) { s.lay[i] = { p: priceNow(it), u: Date.now() + HOLD[l6] * 86400000 }; H.shopSave(s); } } }
    else if (a === 'x_forge') { W.hubR312crates.forge(i); }
    else if (a === 'x_lo_save') { s.lo = s.lo || []; s.lo[i | 0] = JSON.parse(JSON.stringify(s.eq || {})); H.shopSave(s); }
    else if (a === 'x_lo_load') { var q = (s.lo || [])[i | 0]; if (q) { s.eq = {}; Object.keys(q).forEach(function (k) { if (s.own[q[k]]) s.eq[k] = q[k]; }); H.shopSave(s); } }
  }
  function priceNow(it) { var d = W.hubR312.weekDealId(); return d === it.id ? Math.max(1, Math.round(it.p * .8)) : it.p; }
  W.hubR312x = { hold: hold, looks: looks, mine: mine, act: act, slots: function () { return SL[lv('f1')]; } };
})();

;
// ===== Round 312 (stage 3c): rocket skills from the tree, drawn on the hub on top of the real rocket flight: Wingmen (r4), Missiles (r5), Landing flag (r6). The real rocket path (orbit engine in Day End) is not changed; these are added on top. =====
(function () {
  var W = window, D = document; if (W.hubR312rk) return;
  var cv = null, cx = null, raf = 0, last = 0, A = [], F = [], FL = null, CAP = 70, slow = 0;
  function lv(i) { try { return W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function col() { try { return getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb').trim() || '255,170,120'; } catch (e) { return '255,170,120'; } }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Rk'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); size(); W.addEventListener('resize', size); }
  function size() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function kick() { ensure(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function moonPt() { try { var f = D.getElementById('fDay'), d = f.contentDocument, e = d.getElementById('countdownWrap') || d.getElementById('moonCv'), r = e.getBoundingClientRect(), fr = f.getBoundingClientRect(); if (r.width < 5) return null; var x = fr.left + r.left + r.width / 2, y = fr.top + r.top + r.height / 2; if (y < -50 || y > innerHeight + 50) return null; return { x: x, y: y, R: Math.min(r.width, r.height) / 2 }; } catch (e) { return null; } }
  function toHub(p) { try { var f = D.getElementById('fDay').getBoundingClientRect(); return { x: f.left + p.x, y: f.top + p.y }; } catch (e) { return p; } }
  function wing(from, mp, n, dur) {
    for (var i = 0; i < n && A.length < CAP; i++) { var off = (i - (n - 1) / 2) * 34; A.push({ k: 'w', x0: from.x, y0: from.y, tx: mp.x, ty: mp.y, o: off, t: 0, T: dur, tr: [] }); }
  }
  function missiles(mp, n) {
    for (var i = 0; i < n && A.length < CAP; i++) { var left = i % 2 === 0, x0 = left ? -20 : innerWidth + 20, y0 = innerHeight * (0.55 + Math.random() * .4); A.push({ k: 'm', x: x0, y: y0, vx: left ? 340 : -340, vy: -240, tx: mp.x, ty: mp.y, R: mp.R, w: i * 0.09, tr: [], L: 0 }); }
  }
  function boom(x, y, n) { for (var i = 0; i < n && F.length < 140; i++) { var a = Math.random() * 6.283, s = 60 + Math.random() * 240; F.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0, L: .4 + Math.random() * .5, r: 1 + Math.random() * 1.6 }); } }
  function flag(mp) { var a = -2.2 + Math.random() * 0.5; FL = { x: mp.x + Math.cos(a) * mp.R, y: mp.y + Math.sin(a) * mp.R, a: a, t0: performance.now(), pulse: 0 }; kick(); }
  function step(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; if (dt * 1000 > 28) slow++; else slow = Math.max(0, slow - 1); if (slow > 20) { CAP = 24; A.length = Math.min(A.length, 12); F.length = Math.min(F.length, 30); slow = 0; }
    var c = col(); cx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = A.length - 1; i >= 0; i--) { var p = A[i];
      if (p.k === 'w') { p.t += dt; var u = Math.min(1, p.t / p.T), e = 1 - Math.pow(1 - u, 3), mx = (p.x0 + p.tx) / 2, my = Math.min(p.y0, p.ty) - 140; var x = (1 - e) * (1 - e) * p.x0 + 2 * (1 - e) * e * mx + e * e * p.tx, y = (1 - e) * (1 - e) * p.y0 + 2 * (1 - e) * e * my + e * e * p.ty; var dx = 2 * (1 - e) * (mx - p.x0) + 2 * e * (p.tx - mx), dy = 2 * (1 - e) * (my - p.y0) + 2 * e * (p.ty - my), an = Math.atan2(dy, dx), nx = -Math.sin(an) * p.o * (1 - u * .6), ny = Math.cos(an) * p.o * (1 - u * .6); x += nx; y += ny;
        p.tr.push(x, y); if (p.tr.length > 18) p.tr.splice(0, 2); trail(p.tr, c, 2); glyph(x, y, an, c, .55); if (u >= 1) { boom(x, y, 6); A.splice(i, 1); } }
      else { if (p.w > 0) { p.w -= dt; continue; } p.L += dt; var dx2 = p.tx - p.x, dy2 = p.ty - p.y, d = Math.hypot(dx2, dy2) || 1, sp = Math.hypot(p.vx, p.vy), want = Math.min(900, 360 + p.L * 500), ax = dx2 / d * want, ay = dy2 / d * want; p.vx += (ax - p.vx) * Math.min(1, dt * 3); p.vy += (ay - p.vy) * Math.min(1, dt * 3); p.x += p.vx * dt; p.y += p.vy * dt; p.tr.push(p.x, p.y); if (p.tr.length > 22) p.tr.splice(0, 2); trail(p.tr, c, 2.4); glyph(p.x, p.y, Math.atan2(p.vy, p.vx), c, .8);
        if (d < p.R * .92 || p.L > 4) { boom(p.x, p.y, 9); A.splice(i, 1); } } }
    for (var j = F.length - 1; j >= 0; j--) { var f = F[j]; f.l += dt; if (f.l > f.L) { F.splice(j, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .96; f.vy *= .96; cx.fillStyle = 'rgba(' + c + ',' + (1 - f.l / f.L) + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); }
    if (FL) { var age = (now - FL.t0) / 1000; var mp = moonPt(); if (age > 14 || !mp) { FL = null; } else { var fx = mp.x + Math.cos(FL.a) * mp.R, fy = mp.y + Math.sin(FL.a) * mp.R, al = age < .6 ? age / .6 : age > 12 ? Math.max(0, (14 - age) / 2) : 1; FL.x = fx; FL.y = fy; cx.globalAlpha = al; cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(fx, fy); cx.lineTo(fx + Math.cos(FL.a) * 22, fy + Math.sin(FL.a) * 22); cx.stroke(); var tx = fx + Math.cos(FL.a) * 22, ty = fy + Math.sin(FL.a) * 22; cx.fillStyle = 'rgba(' + c + ',.95)'; cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(tx + 14, ty + 4 + Math.sin(now / 160) * 2); cx.lineTo(tx, ty + 9); cx.closePath(); cx.fill(); if (FL.pulse > 0) { FL.pulse -= dt; cx.strokeStyle = 'rgba(' + c + ',' + FL.pulse + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(fx, fy, 60 * (1.4 - FL.pulse), 0, 6.283); cx.stroke(); } cx.globalAlpha = 1; } }
    if (A.length || F.length || FL) raf = requestAnimationFrame(step); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function trail(t, c, w) { cx.lineCap = 'round'; cx.lineWidth = w; for (var k = 2; k < t.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / t.length * .55) + ')'; cx.beginPath(); cx.moveTo(t[k - 2], t[k - 1]); cx.lineTo(t[k], t[k + 1]); cx.stroke(); } }
  function glyph(x, y, a, c, al) { cx.save(); cx.translate(x, y); cx.rotate(a); cx.fillStyle = 'rgba(255,235,220,' + al + ')'; cx.beginPath(); cx.moveTo(8, 0); cx.lineTo(-5, -3.5); cx.lineTo(-3, 0); cx.lineTo(-5, 3.5); cx.closePath(); cx.fill(); cx.restore(); }
  // flag tap = meteor pulse (level II)
  D.addEventListener('pointerdown', function (e) { if (!FL || lv('r6') < 2) return; if (Math.hypot(e.clientX - FL.x, e.clientY - FL.y) < 34) { FL.pulse = 1; try { W.hubR312mt && W.hubR312mt.reset() && 0; W.hubR312mt && W.hubR312mt.shower(FL.x, FL.y - 60, 8, false); if (lv('r6') >= 3 && W.hubR312po && W.hubR312po.place) W.hubR312po.place("o", FL.x, FL.y - 40); } catch (e0) {} kick(); } }, true);
  function launched(o, mp0) {
    var mp = moonPt(); if (!mp) return; var from = o && o.from ? toHub(o.from) : { x: innerWidth / 2, y: innerHeight - 40 };
    var w = [0, 1, 3, 3][lv('r4')]; if (w) wing(from, mp, w, 1.6);
    if (lv('r4') >= 3) setTimeout(function () { try { var ms = W.hubR312u.mls(); ms.slice(0, 3).forEach(function (m) { if (A.length < CAP) A.push({ k: 'm', x: mp.x, y: mp.y, vx: 0, vy: -200, tx: m.x, ty: m.y, R: 18, w: 0, tr: [], L: 0 }); }); } catch (e) {} }, 1500);
    var m = [0, 2, 4, 8][lv('r5')]; if (m) missiles(mp, m);
    if (m || w) kick();
    try { W.hubR312ab && W.hubR312ab.ev('launch', mp.x, mp.y); } catch (e) {}
  }
  function landed() { var mp = moonPt(); try { mp && W.hubR312ab && W.hubR312ab.ev('land', mp.x, mp.y); } catch (e) {} if (lv('r6') < 1) return; if (mp) flag(mp); }
  function hook() {
    try { var f = D.getElementById('fDay'), w = f && f.contentWindow, r = w && w.__r258; if (!r || r.__r312) return; r.__r312 = 1; var g = r.go;
      r.go = function (o) { var ok = g.apply(this, arguments); if (ok) { try { launched(o); setTimeout(landed, 2800); } catch (e) {} } return ok; }; } catch (e) {}
  }
  hook(); setInterval(hook, 2000);
  W.hubR312rk = { launched: launched, landed: landed, count: function () { return A.length; }, flag: function () { return !!FL; }, hook: hook };
})();

;
// ===== Round 312 (stage 6): crate ability items (slot "Ability"). One is worn at a time; it reacts to a rocket launch, a rocket landing or a hard asteroid bounce with a short effect. Effects use the shared overlay canvases, hard-capped, never block input. =====
(function () {
  var W = window; if (W.hubR312ab) return;
  var COLD = {}, ITEMS = [
    { id: 'ab_dust', s: 'abl', n: 'Gold dust', r: 'c', on: 'land', lore: 'A pinch of sparkle when a rocket lands.' },
    { id: 'ab_pop', s: 'abl', n: 'Pop', r: 'c', on: 'hit', lore: 'A small pop on every hard bounce.' },
    { id: 'ab_wake', s: 'abl', n: 'Wake', r: 'r', on: 'launch', lore: 'A spray of sparks as the rocket leaves.' },
    { id: 'ab_ring', s: 'abl', n: 'Echo ring', r: 'r', on: 'hit', lore: 'Sparks fan out wider on a hard bounce.' },
    { id: 'ab_rain', s: 'abl', n: 'Star rain', r: 'e', on: 'land', lore: 'A small meteor shower follows every landing.' },
    { id: 'ab_flare', s: 'abl', n: 'Launch flare', r: 'e', on: 'launch', lore: 'A big burst at the moon when a rocket launches.' },
    { id: 'ab_storm', s: 'abl', n: 'Hard hitter', r: 'l', on: 'hit', lore: 'A bounce becomes a shower of rocks.' },
    { id: 'ab_crown', s: 'abl', n: 'Crown fall', r: 'l', on: 'land', lore: 'Two showers, one after the other, on landing.' },
    { id: 'ab_aurora', s: 'abl', n: 'Aurora', r: 'm', on: 'land', lore: 'The whole screen glows softly after a landing.' }
  ];
  ITEMS.forEach(function (i) { i.crate = 1; i.t = i.n; });
  function reg() { if (W.hubR312 && W.hubR312crates) { W.hubR312.addItems(ITEMS); ITEMS.forEach(function (i) { if (W.hubR312crates.items.indexOf(i) < 0) W.hubR312crates.items.push(i); }); } else setTimeout(reg, 300); } reg();
  function worn() { try { return W.hubR312.eqAll('abl'); } catch (e) { return []; } }
  function glow() { var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at 50% 100%,rgba(var(--t2-rgb,255,200,205),.28),transparent 70%)'; document.body.appendChild(d); requestAnimationFrame(function () { d.style.opacity = 1; setTimeout(function () { d.style.opacity = 0; setTimeout(function () { d.remove(); }, 900); }, 1200); }); }
  function ev(kind, x, y) {
    worn().forEach(function (id) { one(id, kind, x, y); });
  }
  function one(id, kind, x, y) {
    var it = W.hubR312.byId[id]; if (!it || it.on !== kind) return; var m = W.hubR312mt; if (!m) return;
    var now = Date.now(); if (COLD[id] && now - COLD[id] < 1500) return; COLD[id] = now; x = x || innerWidth / 2; y = y || innerHeight / 3;
    if (id === 'ab_dust') m.fx(x, y, 18, false); else if (id === 'ab_pop') m.fx(x, y, 10, false); else if (id === 'ab_wake') m.fx(x, y, 24, false); else if (id === 'ab_ring') m.fx(x, y, 34, false); else if (id === 'ab_flare') m.fx(x, y, 48, true);
    else if (id === 'ab_rain') m.shower(x, y, 6, false); else if (id === 'ab_storm') m.shower(x, y, 10, false); else if (id === 'ab_crown') { m.shower(x, y, 8, false); setTimeout(function () { m.shower(x + 120, y, 8, false); }, 700); } else if (id === 'ab_aurora') glow();
  }
  W.hubR312ab = { ev: ev, items: ITEMS };
})();

;
// ===== Round 312 (stage 9): inside the Windows app only (window.abiDesktop): once a day the app writes its full backup page into Documents\AbiApp (the shell saves every download there; the file name is fixed, so it is rewritten, not piled up). In a normal browser this does nothing. =====
(function () {
  var W = window, K = 'hub_r327_deskbk'; if (W.hubR312dk) return;
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function run(force) {
    if (!W.abiDesktop) return false; var t = today(); try { if (!force && localStorage.getItem(K) === t) return false; } catch (e) {}
    try { if (W.hubCloudBackup && W.hubCloudBackup.download) { W.hubCloudBackup.download('html'); try { localStorage.setItem(K, t); } catch (e) {} return true; } } catch (e) {} return false;
  }
  // hourly local copy of the app's own data as JSON (no sign-in tokens), written next to the daily backup page
  var KJ = 'hub_r312_deskjson';
  function mirror(force) {
    if (!W.abiDesktop || !W.abiDesktop.save) return false; var now = Date.now(); try { if (!force && now - (+localStorage.getItem(KJ) || 0) < 3500000) return false; } catch (e) {}
    try { var o = { saved: new Date().toISOString(), keys: {} }, i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (!/^(hub_|deals_|smartText|day|r\d)/i.test(k) || /sess|token|auth|preconnect|snaps|hourly/i.test(k)) continue; o.keys[k] = localStorage.getItem(k); } W.abiDesktop.save('abi-app-data.json', JSON.stringify(o)); localStorage.setItem(KJ, String(now)); return true; } catch (e) { return false; }
  }
  setTimeout(function () { mirror(false); }, 120000); setInterval(function () { mirror(false); }, 600000);
  setTimeout(function () { run(false); }, 90000); setInterval(function () { run(false); }, 600000);
  W.hubR312dk = { run: run, mirror: mirror };
})();

;
// ===== Round 312 shared helpers for the add-on scripts (own canvas, frame wiring, engine access). =====
(function () {
  var W = window, D = document; if (W.hubR312u) return;
  var U = {
    lv: function (i) { var n = performance.now(); if (n - U.lvAt > 400) { U.lvAt = n; U.lvC = {}; } if (U.lvC[i] === undefined) { try { U.lvC[i] = W.hubR312tree.lv(i); } catch (e) { U.lvC[i] = 0; } } return U.lvC[i]; }, lvAt: 0, lvC: {},
    col: function () { try { var l = (W.hubR312 && W.hubR312.livery && W.hubR312.livery()) || ''; if (l) return l; return getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb').trim() || '255,170,120'; } catch (e) { return '255,170,120'; } },
    ast: function () { try { return W.hubR269a && W.hubR269a.b(); } catch (e) { return null; } },
    mls: function () { try { return (W.hubR269a && W.hubR269a.raw()) || []; } catch (e) { return []; } },
    disc: function () { try { return W.hubR269a && W.hubR269a.disc(); } catch (e) { return null; } },
    inUi: function (t) { return t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],#r312Shop,#r312Pg,#r312Fl,#r312Ls,#r269Ast,#r270Lay,.r270-ml,#r191Moon'); },
    moon: function () { try { var f = D.getElementById('fDay'), d = f.contentDocument, e = d.getElementById('countdownWrap') || d.getElementById('moonCv'), r = e.getBoundingClientRect(), fr = f.getBoundingClientRect(); if (r.width < 5) return null; var x = fr.left + r.left + r.width / 2, y = fr.top + r.top + r.height / 2; if (y < -50 || y > innerHeight + 50) return null; return { x: x, y: y, R: Math.min(r.width, r.height) / 2 }; } catch (e) { return null; } },
    canvas: function (id, z) { var c = D.getElementById(id); if (c) return c; c = D.createElement('canvas'); c.id = id; c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:' + (z || 7); D.body.appendChild(c); U.fit(c); W.addEventListener('resize', function () { U.fit(c); }); return c; },
    fit: function (c) { var d = Math.min(2, W.devicePixelRatio || 1); c.width = Math.round(innerWidth * d); c.height = Math.round(innerHeight * d); c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); },
    wire: function (fn) {   // fn(doc, offsetFn) once per document (hub + both frames)
      function all() { fn(D, function () { return [0, 0]; }); ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.body) fn(d, function () { var r = f.getBoundingClientRect(); return [r.left, r.top]; }); } catch (e) {} }); }
      all(); setInterval(all, 2000);
    },
    // one shared animation loop manager: add(fn) runs fn(dt, now) until it returns false
    loops: [], raf: 0, last: 0,
    add: function (fn) { U.loops.push(fn); if (!U.raf) { U.last = performance.now(); U.raf = requestAnimationFrame(U.step); } },
    step: function (now) { var dt = Math.min(.05, (now - U.last) / 1000); U.last = now; U.loops = U.loops.filter(function (f) { try { return f(dt, now) !== false; } catch (e) { return false; } }); U.raf = U.loops.length ? requestAnimationFrame(U.step) : 0; },
    on: function (name, fn) { (U.h[name] = U.h[name] || []).push(fn); }, h: {},
    emit: function (name, a, b, c) { (U.h[name] || []).forEach(function (f) { try { f(a, b, c); } catch (e) {} }); }
  };
  W.hubR312u = U;
})();

;
// ===== Round 312 (stage 3d): Gravity touch (tree m3) and Magnet (tree a6, mouse only). Both pull the FREE asteroid (mode "fly") toward the pointer by adding speed each frame from outside the asteroid engine: m3 = hold a still finger / mouse on empty page area; a6 = hold Alt on a computer and move the mouse. =====
(function () {
  var W = window, D = document; if (W.hubR312pl) return;
  var P = { x: 0, y: 0, down: 0, alt: false, held: false, t0: 0, sx: 0, sy: 0 }, raf = 0, last = 0;
  function lv(i) { try { return W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function B() { try { return W.hubR269a && W.hubR269a.b && W.hubR269a.b(); } catch (e) { return null; } }
  function inUi(t) { return t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],#r312Shop,#r312Pg,#r269Ast,#r270Lay,.r270-ml,#r191Moon'); }
  function loop(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; var b = B(), g = lv('m3'), m = lv('a6'), act = (P.held && g) || (P.alt && m);
    if (b && b.mode === 'fly' && act) { var dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1, reach = P.held ? [0, 420, 520, 700][g] : 700, k = P.held ? [0, 1400, 2000, 2800][g] : [0, 900, 900, 900][m];
      if (d < reach) { var f = k * (1 - d / reach) * dt; b.vx += dx / d * f; b.vy += dy / d * f; if (!P.held && m >= 2) { b.vx += -dy / d * 500 * dt; b.vy += dx / d * 500 * dt; } } }
    if (act || P.down) raf = requestAnimationFrame(loop); else raf = 0;
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function wire(doc, ofs) {
    if (doc.__r312pl) return; doc.__r312pl = 1; var tm = 0;
    doc.addEventListener('pointerdown', function (e) { if (e.button > 0 || inUi(e.target)) return; var o = ofs(); P.down = 1; P.x = e.clientX + o[0]; P.y = e.clientY + o[1]; P.sx = P.x; P.sy = P.y; P.held = false; clearTimeout(tm); if (lv('m3')) tm = setTimeout(function () { if (P.down && Math.hypot(P.x - P.sx, P.y - P.sy) < 14) { P.held = true; kick(); } }, 400); }, true);
    doc.addEventListener('pointermove', function (e) { var o = ofs(); P.x = e.clientX + o[0]; P.y = e.clientY + o[1]; if (e.pointerType === 'mouse') { var a = window.hubR355 ? window.hubR355.modOn(e, 'mag') : e.altKey; if (a !== P.alt) { P.alt = a; if (a) kick(); } } if (P.down && !P.held && Math.hypot(P.x - P.sx, P.y - P.sy) > 14) clearTimeout(tm); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { doc.addEventListener(n, function () { clearTimeout(tm); if (P.held && lv('m3') >= 2) { var b = B(); if (b && b.mode === 'fly') { var dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 300) { var s = 1100 * (1 - d / 300); b.vx += dx / d * s; b.vy += dy / d * s; } } } P.down = 0; P.held = false; }, true); });
    doc.addEventListener('keyup', function (e) { if (e.key === 'Alt') { if (P.alt && lv('a6') >= 3) { var b = B(); if (b && b.mode === 'fly') { var dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 400) { var s = 1300 * (1 - d / 400); b.vx += dx / d * s; b.vy += dy / d * s; } } } P.alt = false; } }, true);
  }
  function wireAll() { wire(D, function () { return [0, 0]; }); ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.body && !d.__r312pl) wire(d, function () { var r = f.getBoundingClientRect(); return [r.left, r.top]; }); } catch (e) {} }); }
  wireAll(); setInterval(wireAll, 2000);
  W.hubR312pl = { state: function () { return P; }, kick: kick };
})();

;
// ===== Round 312 (stage 3e): moon skills from the tree: Link lines (m2), Moonlet fling (m4), Lasso (m5), Deflector (m6). Own canvas #r312Lk (hub, z 7), engine access through hubR269a (raw moonlets, launch) and hubR312u. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312mx || !U) return;
  var cv = null, cx = null, pulses = [], chain = [], lasso = null, lassoOn = false, lastHit = 0, defCd = new WeakMap(), fade = [];
  function orb() { return U.mls().filter(function (m) { return m && m.mode === 'orbit' && m.vis > 0.5 && isFinite(m.x) && isFinite(m.y); }); }
  function ensure() { if (!cv) { cv = U.canvas('r312Lk', 7); cx = cv.getContext('2d'); } }
  function line(a, b, al, w) { cx.strokeStyle = 'rgba(' + U.col() + ',' + al + ')'; cx.lineWidth = w || 1.2; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
  var tickN = 0, pulseT = 0;
  function frame(dt, now) {
    var l2 = U.lv('m2'), l6 = U.lv('m6'); if (!l2 && !l6 && !lasso && !fade.length && !pulses.length && !chain.length) return true; var ms = orb(), a = U.ast();
    if (l6 && a && a.mode === 'fly') deflect(a, ms, now, l6);
    if (!l2 && !lasso && !fade.length && !pulses.length) return true;
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight);
    if (l2 && ms.length >= 2) {
      var s = ms.slice().sort(function (p, q) { return Math.atan2(p.y - ms[0].y, p.x - ms[0].x) - Math.atan2(q.y - ms[0].y, q.x - ms[0].x); }), n = s.length, closed = l2 >= 3;
      for (var i = 0; i < n - (closed ? 0 : 1); i++) line(s[i], s[(i + 1) % n], closed ? .34 : .2, closed ? 1.6 : 1.1);
      if (closed && n >= 3) { cx.fillStyle = 'rgba(' + U.col() + ',.05)'; cx.beginPath(); cx.moveTo(s[0].x, s[0].y); for (i = 1; i < n; i++) cx.lineTo(s[i].x, s[i].y); cx.closePath(); cx.fill(); }
      pulseT += dt; if (pulseT > 2.6 && n >= 2) { pulseT = 0; pulses.push({ i: Math.floor(Math.random() * (n - 1)), t: 0 }); }
      for (var j = pulses.length - 1; j >= 0; j--) { var p = pulses[j]; p.t += dt / 0.9; var A = s[p.i % n], B = s[(p.i + 1) % n]; if (p.t >= 1 || !A || !B) { pulses.splice(j, 1); continue; } var x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t; cx.fillStyle = 'rgba(255,240,225,.9)'; cx.beginPath(); cx.arc(x, y, 2.6, 0, 6.283); cx.fill(); }
      // chain reaction (II+): a hit on one moonlet rings the next ones along the links
      if (l2 >= 2 && a && a.mode === 'fly' && now - lastHit > 1200) for (i = 0; i < n; i++) if (Math.hypot(a.x - s[i].x, a.y - s[i].y) < 44) { lastHit = now; for (var k = 1; k < n; k++) chain.push({ m: s[(i + k) % n], at: now + k * 160 }); break; }
    }
    for (j = chain.length - 1; j >= 0; j--) if (now >= chain[j].at) { try { W.hubR269a.ringMl(chain[j].m); } catch (e) {} chain.splice(j, 1); }
    if (lasso && lasso.pts.length > 1) { cx.strokeStyle = 'rgba(' + U.col() + ',.8)'; cx.lineWidth = 2; cx.lineJoin = 'round'; cx.beginPath(); lasso.pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.stroke(); }
    for (j = fade.length - 1; j >= 0; j--) { var f = fade[j]; f.a -= dt * 2.2; if (f.a <= 0) { fade.splice(j, 1); continue; } cx.strokeStyle = 'rgba(' + U.col() + ',' + f.a + ')'; cx.lineWidth = 2; cx.beginPath(); f.pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.closePath(); cx.stroke(); }
    return true;
  }
  function deflect(a, ms, now, l) {
    ms.forEach(function (m) { var d = Math.hypot(a.x - m.x, a.y - m.y); if (d > 46 || d < 1) return; var c = defCd.get(m); if (c && now - c < 300) return; var nx = (a.x - m.x) / d, ny = (a.y - m.y) / d, dot = a.vx * nx + a.vy * ny; if (dot >= 0) return; defCd.set(m, now);
      var k = l >= 2 ? 1.25 : 1; a.vx = (a.vx - 2 * dot * nx) * k; a.vy = (a.vy - 2 * dot * ny) * k; a.x = m.x + nx * 48; a.y = m.y + ny * 48;
      try { W.hubR269a.ringMl(m); } catch (e) {} if (l >= 3) { a.fire = 1; try { W.hubR312mt && W.hubR312mt.fx(a.x, a.y, 14, true); } catch (e) {} } });
  }
  U.add(function (dt, now) { frame(dt, now); return true; });
  // ---- buttons: fling (m4) and lasso (m5) ----
  function mkBtn(id, title, svg, bottom) { var b = D.createElement('button'); b.id = id; b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.style.cssText = 'position:fixed;right:14px;bottom:' + bottom + 'px;z-index:60;width:40px;height:40px;border-radius:50%;border:0;background:#050505;color:rgba(var(--t2-rgb,255,200,205),.9);display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 16px rgba(var(--t2-rgb,255,200,205),.35)'; b.innerHTML = svg; D.body.appendChild(b); return b; }
  var fl = null, ls = null;
  function paintBtns() {
    if (!fl) { fl = mkBtn('r312Fl', 'Fling moonlets at the moon', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="18" r="3"/><path d="M9 15l9-9M13 6h5v5"/></svg>', 150); fl.addEventListener('click', fling); }
    if (!ls) { ls = mkBtn('r312Ls', 'Lasso: draw a loop round moonlets', '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="9" rx="8" ry="5"/><path d="M8 13c-2 3-1 6 2 7"/></svg>', 200); ls.addEventListener('click', function () { lassoOn = !lassoOn; ls.style.boxShadow = lassoOn ? '0 0 22px rgba(var(--t2-rgb,255,200,205),.9)' : ''; }); }
    var t = !!U.mls().length; fl.style.display = U.lv('m4') && t ? 'flex' : 'none'; ls.style.display = U.lv('m5') && t ? 'flex' : 'none'; if (!U.lv('m5')) lassoOn = false;
  }
  setInterval(paintBtns, 1000);
  function toward(b, x, y, sp) { var dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy) || 1; try { W.hubR269a.launch(b, dx / d * sp, dy / d * sp, 0, false); } catch (e) {} }
  function fling() { var l = U.lv('m4'), n = [0, 1, 2, 99][l], d = U.disc(), ms = orb(); if (!l || !d) return 0; ms.slice(0, n).forEach(function (m, i) { toward(m, d.x, d.y, 900 + i * 120); }); return Math.min(n, ms.length); }
  // lasso gesture (capture phase so the slingshot / portal listeners do not see it)
  function inPoly(p, poly) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }
  function endLasso() {
    var L = lasso; lasso = null; if (!L || L.pts.length < 8) return 0; fade.push({ pts: L.pts.slice(), a: 1 }); var cap = [0, 1, 3, 99][U.lv('m5')], got = orb().filter(function (m) { return inPoly(m, L.pts); }).slice(0, cap), a = U.ast(), d = U.disc();
    got.forEach(function (m, i) { var tgt = a && a.mode === 'fly' ? a : d; if (tgt) toward(m, tgt.x, tgt.y, 1000 + i * 100); }); return got.length;
  }
  U.wire(function (doc, ofs) {
    if (doc.__r312lsw) return; doc.__r312lsw = 1;
    doc.addEventListener('pointerdown', function (e) { if (!lassoOn || e.button > 0 || (U.inUi(e.target) && e.target.id !== 'r312Ls' && false)) return; if (U.inUi(e.target)) return; var o = ofs(); lasso = { pts: [{ x: e.clientX + o[0], y: e.clientY + o[1] }], id: e.pointerId }; e.stopPropagation(); e.preventDefault(); }, true);
    doc.addEventListener('pointermove', function (e) { if (!lasso) return; var o = ofs(); lasso.pts.push({ x: e.clientX + o[0], y: e.clientY + o[1] }); if (lasso.pts.length > 300) lasso.pts.shift(); e.stopPropagation(); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { doc.addEventListener(n, function (e) { if (lasso) { e.stopPropagation(); endLasso(); } }, true); });
  });
  W.hubR312mx = { fling: fling, lasso: function (poly) { lasso = { pts: poly }; return endLasso(); }, links: function () { return orb().length; }, deflect: function () { var a = U.ast(); if (a) deflect(a, orb(), performance.now(), U.lv('m6')); } };
})();

;
// ===== Round 312 (stage 3f): Ricochet aim (a5) and Twin (a7). Aim: while the slingshot is pulled a dotted line shows where the throw will bounce off the screen edges (1 / 2 / 3 bounces), level III also slows time more. Twin: when the asteroid is thrown, mirror rocks fly too (1 / 1 that aims at it / 2); they bounce, hit the moon with the shard skills and fade. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312as || !U) return;
  W.hubR312as = function () { return U.lv('a5') >= 3 ? 0.3 : 0.6; };
  var cv = null, cx = null, T = [], was = 'orbit';
  function ensure() { if (!cv) { cv = U.canvas('r312Tw', 7); cx = cv.getContext('2d'); } }
  function aimPath(b, nb) {
    var vx = b.ax - b.x, vy = b.ay - b.y, L = Math.hypot(vx, vy); if (L < 6) return null; var pts = [{ x: b.x, y: b.y }], x = b.x, y = b.y, dx = vx / L, dy = vy / L, W0 = innerWidth, H0 = innerHeight, left = 900;
    for (var k = 0; k <= nb; k++) { var tx = dx > 0 ? (W0 - 4 - x) / dx : dx < 0 ? (4 - x) / dx : 1e9, ty = dy > 0 ? (H0 - 4 - y) / dy : dy < 0 ? (4 - y) / dy : 1e9, t = Math.min(tx, ty, left); x += dx * t; y += dy * t; left -= t; pts.push({ x: x, y: y }); if (left <= 1) break; if (t === tx) dx = -dx; else dy = -dy; }
    return pts;
  }
  function twinSpawn() {
    var a = U.ast(), d = U.disc(), l = U.lv('a7'); if (!l || !a || !d) return; ensure();
    var n = l >= 3 ? 2 : 1, i; for (i = 0; i < n; i++) {
      var k = i === 0 ? 1 : 0.6, x = d.x * 2 - a.x, y = d.y * 2 - a.y, vx = -a.vx * k, vy = -a.vy * k;
      if (l >= 2 && i === 0) { var dx = a.x - x, dy = a.y - y, dd = Math.hypot(dx, dy) || 1, sp = Math.max(500, Math.hypot(a.vx, a.vy) * .9); vx = dx / dd * sp; vy = dy / dd * sp; }   // II: aimed at the real asteroid
      if (i === 1) { x = a.x + (Math.random() - .5) * 300; y = a.y - 160; vx = a.vx * .5; vy = a.vy * .5 + 200; }
      T.push({ x: x, y: y, vx: vx, vy: vy, t: 0, r: 13 - i * 3, tr: [], cd: 0 });
    }
    U.add(loop);
  }
  function loop(dt, now) {
    var d = U.disc(), a = U.ast(); cx.clearRect(0, 0, innerWidth, innerHeight); if (!T.length) return false;
    for (var i = T.length - 1; i >= 0; i--) { var p = T[i]; p.t += dt; p.cd -= dt;
      if (d) { var dx = d.x - p.x, dy = d.y - p.y, dist = Math.hypot(dx, dy) || 1, g = Math.min(900, 1.2e7 / (dist * dist + 4000)); p.vx += dx / dist * g * dt; p.vy += dy / dist * g * dt; }
      var f = Math.exp(-dt * 1.2); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 8) { p.x = 8; p.vx = Math.abs(p.vx); } if (p.x > innerWidth - 8) { p.x = innerWidth - 8; p.vx = -Math.abs(p.vx); } if (p.y < 8) { p.y = 8; p.vy = Math.abs(p.vy); } if (p.y > innerHeight - 8) { p.y = innerHeight - 8; p.vy = -Math.abs(p.vy); }
      if (d && p.cd <= 0) { var dd = Math.hypot(p.x - d.x, p.y - d.y); if (dd < (d.R || 80) + p.r) { var nx = (p.x - d.x) / dd, ny = (p.y - d.y) / dd, dot = p.vx * nx + p.vy * ny; if (dot < 0) { p.vx -= 2 * dot * nx; p.vy -= 2 * dot * ny; p.cd = .4; try { W.hubR312sk && W.hubR312sk.hit(p.x, p.y, nx, ny, null, d, p.vx, p.vy); W.hubR312mt && W.hubR312mt.fx(p.x, p.y, 8, true); } catch (e) {} } } }
      if (a && a.mode === 'fly' && U.lv('a7') >= 2 && p.cd <= 0 && Math.hypot(p.x - a.x, p.y - a.y) < p.r + 24) { p.cd = .6; try { W.hubR312mt && W.hubR312mt.fx((p.x + a.x) / 2, (p.y + a.y) / 2, 22, true); W.hubR312sk && W.hubR312sk.hit(p.x, p.y, 0, -1, null, d, p.vx, p.vy); } catch (e) {} var tx = a.vx; a.vx = p.vx * .8; a.vy = p.vy * .8; p.vx = tx; p.vy = a.vy; }
      p.tr.push(p.x, p.y); if (p.tr.length > 20) p.tr.splice(0, 2);
      var al = p.t > 5 ? Math.max(0, (6 - p.t)) : 1; if (p.t > 6) { T.splice(i, 1); continue; }
      cx.globalAlpha = al; var c = U.col(); for (var k = 2; k < p.tr.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / p.tr.length * .5) + ')'; cx.lineWidth = p.r * .8; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(p.tr[k - 2], p.tr[k - 1]); cx.lineTo(p.tr[k], p.tr[k + 1]); cx.stroke(); }
      var gr = cx.createRadialGradient(p.x - p.r * .3, p.y - p.r * .3, 1, p.x, p.y, p.r); gr.addColorStop(0, '#d8cfc4'); gr.addColorStop(1, '#4a4038'); cx.fillStyle = gr; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); cx.globalAlpha = 1; }
    return T.length > 0;
  }
  var aimC = null;
  U.add(function () {   // aim line + detect the throw
    var a = U.ast(), nb = U.lv('a5'), held = null; try { held = W.hubR269a.aimv(); } catch (e) {}
    if (nb && held) { ensure(); aimC = aimC || cx; var pts = aimPath(held, nb); cx.clearRect(0, 0, innerWidth, innerHeight); if (pts) { cx.setLineDash([2, 7]); cx.strokeStyle = 'rgba(' + U.col() + ',.75)'; cx.lineWidth = 2; cx.lineCap = 'round'; cx.beginPath(); pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.stroke(); cx.setLineDash([]); pts.slice(1, -1).forEach(function (p) { cx.fillStyle = 'rgba(255,240,225,.9)'; cx.beginPath(); cx.arc(p.x, p.y, 3.2, 0, 6.283); cx.fill(); }); } W.__r312aimOn = 1; }
    else if (W.__r312aimOn) { W.__r312aimOn = 0; if (cx && !T.length) cx.clearRect(0, 0, innerWidth, innerHeight); }
    var m = a ? a.mode : 'orbit'; if (m === 'fly' && was !== 'fly') twinSpawn(); was = m; return true;
  });
  W.hubR312tw = { spawn: twinSpawn, count: function () { return T.length; }, path: aimPath };
})();

;
// ===== Round 312 (stage 3g): Portal storm (p4), rocket Flight paths (r1), Boost (r2) and Dock (r3). Drawn on the hub on top of the real rocket flight (which is not changed). Events come from hubR312ab.ev('launch' | 'land' | 'hit'). =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312fx || !U) return;
  var cv = null, cx = null, R = [], F = [], storm = null, dock = null, boostUntil = 0, drawWin = 0, draw = null, hint = null;
  function ensure() { if (!cv) { cv = U.canvas('r312Fx', 7); cx = cv.getContext('2d'); } }
  function spark(x, y, n, ro) { for (var i = 0; i < n && F.length < 160; i++) { var a = Math.random() * 6.283, s = 60 + Math.random() * 260; F.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0, L: .4 + Math.random() * .5, r: ro ? 2 + Math.random() * 2 : 1 + Math.random() * 1.4 }); } kick(); }
  function ring(x, y, r1) { F.push({ ring: 1, x: x, y: y, r: 6, r1: r1 || 90, l: 0, L: .6 }); kick(); }
  function kick() { ensure(); U.add(loop); }
  // path followers: pts = array of {x,y}; speed px/s
  function follow(pts, sp, tail) { if (pts.length < 2) return; var len = 0; for (var i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); R.push({ pts: pts, len: len, s: 0, sp: sp || 520, tr: [], tail: tail }); kick(); }
  function at(p, s) { var a = 0; for (var i = 1; i < p.pts.length; i++) { var d = Math.hypot(p.pts[i].x - p.pts[i - 1].x, p.pts[i].y - p.pts[i - 1].y); if (a + d >= s) { var t = (s - a) / (d || 1); return { x: p.pts[i - 1].x + (p.pts[i].x - p.pts[i - 1].x) * t, y: p.pts[i - 1].y + (p.pts[i].y - p.pts[i - 1].y) * t, a: Math.atan2(p.pts[i].y - p.pts[i - 1].y, p.pts[i].x - p.pts[i - 1].x) }; } a += d; } var q = p.pts[p.pts.length - 1]; return { x: q.x, y: q.y, a: 0 }; }
  function loopPath(m) { var o = []; for (var i = 0; i <= 60; i++) { var t = i / 60 * 6.283 + 1.57; o.push({ x: m.x + Math.cos(t) * m.R * 1.6, y: m.y + Math.sin(t) * m.R * 1.1 }); } return o; }
  function eightPath(m) { var o = []; for (var i = 0; i <= 80; i++) { var t = i / 80 * 6.283, d = 1 + Math.sin(t) * Math.sin(t); o.push({ x: m.x + m.R * 2.1 * Math.cos(t) / d, y: m.y + m.R * 1.6 * Math.sin(t) * Math.cos(t) / d }); } return o; }
  function cometPath(m) { var o = []; for (var i = 0; i <= 50; i++) { var t = i / 50; o.push({ x: -30 + (innerWidth + 60) * t, y: m.y - m.R * 2.4 * Math.sin(t * Math.PI) + (1 - t) * 40 }); } return o; }
  function loop(dt, now) {
    cx.clearRect(0, 0, innerWidth, innerHeight); var c = U.col(), i;
    for (i = R.length - 1; i >= 0; i--) { var p = R[i]; p.s += p.sp * dt; if (p.s >= p.len) { var e = at(p, p.len); spark(e.x, e.y, 8, false); R.splice(i, 1); continue; } var q = at(p, p.s); p.tr.push(q.x, q.y); if (p.tr.length > 26) p.tr.splice(0, 2); cx.lineCap = 'round'; for (var k = 2; k < p.tr.length; k += 2) { cx.strokeStyle = 'rgba(' + c + ',' + (k / p.tr.length * .6) + ')'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(p.tr[k - 2], p.tr[k - 1]); cx.lineTo(p.tr[k], p.tr[k + 1]); cx.stroke(); } cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); cx.fillStyle = 'rgba(255,235,220,.95)'; cx.beginPath(); cx.moveTo(10, 0); cx.lineTo(-6, -4.5); cx.lineTo(-3.5, 0); cx.lineTo(-6, 4.5); cx.closePath(); cx.fill(); cx.restore(); if (p.carry) { var a = U.ast(); if (a) { a.x = q.x; a.y = q.y; a.vx = a.vy = 0; } } }
    for (i = F.length - 1; i >= 0; i--) { var f = F[i]; f.l += dt; if (f.l > f.L) { F.splice(i, 1); continue; } if (f.ring) { var u = f.l / f.L; cx.strokeStyle = 'rgba(' + c + ',' + (1 - u) + ')'; cx.lineWidth = 3 * (1 - u) + 1; cx.beginPath(); cx.arc(f.x, f.y, f.r + (f.r1 - f.r) * u, 0, 6.283); cx.stroke(); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .96; f.vy *= .96; cx.fillStyle = 'rgba(' + c + ',' + (1 - f.l / f.L) + ')'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); }
    if (dock) { var m = U.moon(); if (!m || now > dock.until) dock = null; else { dock.x = m.x + Math.cos(dock.a) * m.R; dock.y = m.y + Math.sin(dock.a) * m.R; var al = Math.min(1, (dock.until - now) / 1500); cx.save(); cx.globalAlpha = al; cx.translate(dock.x, dock.y); cx.rotate(dock.a + 1.57 + Math.PI); cx.shadowColor = 'rgba(' + c + ',.9)'; cx.shadowBlur = 10; cx.fillStyle = 'rgba(255,235,220,.95)'; cx.beginPath(); cx.moveTo(0, -12); cx.lineTo(-5, 4); cx.lineTo(0, 1); cx.lineTo(5, 4); cx.closePath(); cx.fill(); cx.restore(); if (dock.pull) { cx.strokeStyle = 'rgba(' + c + ',.7)'; cx.setLineDash([3, 6]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(dock.x, dock.y); cx.lineTo(dock.px, dock.py); cx.stroke(); cx.setLineDash([]); } } }
    if (draw && draw.pts.length > 1) { cx.strokeStyle = 'rgba(' + c + ',.85)'; cx.lineWidth = 2.5; cx.lineJoin = 'round'; cx.beginPath(); draw.pts.forEach(function (p, i) { i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y); }); cx.stroke(); }
    if (storm) { if (now > storm.until) { storm = null; } else { storm.t -= dt; if (storm.t <= 0) { storm.t = 1 / storm.rate; stormTick(); } storm.tp -= dt; if (storm.tp <= 0) { storm.tp = 1.3; var a2 = U.ast(), ends = stormEnds(); if (a2 && a2.mode === 'fly' && ends.length) { var e2 = ends[Math.floor(Math.random() * ends.length)]; a2.x = e2.x + 40; a2.y = e2.y; spark(e2.x, e2.y, 12, false); } } } }
    return !!(R.length || F.length || dock || draw || storm);
  }
  // ---- portal storm ----
  function stormEnds() { var o = []; try { W.hubR312po.pairs().forEach(function (p) { ['o', 'b'].forEach(function (k) { if (p[k]) o.push(p[k]); }); }); } catch (e) {} return o; }
  function stormTick() { var ends = stormEnds(); if (!ends.length) return; var e = ends[Math.floor(Math.random() * ends.length)], l = U.lv('p4'); try { W.hubR312mt.exit(e.x, e.y); if (l >= 2) W.hubR312mt.shower(Math.random() * innerWidth, 80 + Math.random() * innerHeight * .5, 3, false); } catch (x) {} spark(e.x, e.y, 6, l >= 2); }
  function startStorm() { var l = U.lv('p4'); if (!l || !stormEnds().length) return false; storm = { until: performance.now() + 10000, rate: [0, 2, 4, 4][l], t: 0, tp: 1 }; kick(); return true; }
  // double click / double tap on a portal starts the storm
  var lastTap = { t: 0, x: 0, y: 0 };
  U.wire(function (doc, ofs) {
    if (doc.__r312fxw) return; doc.__r312fxw = 1;
    doc.addEventListener('pointerup', function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1], n = performance.now(); if (U.lv('p4') && W.hubR312po && W.hubR312po.hit(x, y)) { if (n - lastTap.t < 380 && Math.hypot(x - lastTap.x, y - lastTap.y) < 40) { startStorm(); lastTap.t = 0; } else lastTap = { t: n, x: x, y: y }; } }, true);
    doc.addEventListener('pointerdown', function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1], now = performance.now();
      if (dock && U.lv('r3') >= 2 && Math.hypot(x - dock.x, y - dock.y) < 30) { dock.pull = 1; dock.px = x; dock.py = y; dock.id = e.pointerId; e.stopPropagation(); return; }
      if (drawWin > now && U.lv('r1') >= 3 && !U.inUi(e.target)) { draw = { pts: [{ x: x, y: y }], id: e.pointerId }; kick(); return; }
      if (boostUntil > now && U.lv('r2') && !U.inUi(e.target)) boost(x, y); }, true);
    doc.addEventListener('pointermove', function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1]; if (dock && dock.pull) { dock.px = x; dock.py = y; } if (draw && draw.pts.length < 400) draw.pts.push({ x: x, y: y }); }, true);
    ['pointerup', 'pointercancel'].forEach(function (nm) { doc.addEventListener(nm, function (e) { var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1];
      if (dock && dock.pull) { var d = dock; d.pull = 0; if (Math.hypot(x - d.x, y - d.y) < 8) { undock(null); } else undock({ x: d.x - x, y: d.y - y }); }
      if (draw) { var p = draw; draw = null; if (p.pts.length > 6) { var m = U.moon(); follow(p.pts, 640, true); drawWin = 0; if (hint) { hint.remove(); hint = null; } } } }, true); });
    doc.addEventListener('click', function (e) { if (!dock || U.lv('r3') !== 1) return; var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1]; if (Math.hypot(x - dock.x, y - dock.y) < 30) undock(null); }, true);
  });
  // ---- boost (r2) ----
  function boost(x, y) {
    var m = U.moon(), l = U.lv('r2'); ring(x, y, 70); spark(x, y, 14, false); try { navigator.vibrate && navigator.vibrate(14); } catch (e) {} boostUntil = performance.now() + 600;
    if (l >= 2) { var a = U.ast(), d = U.disc(); if (a && d) { var dx = a.x - d.x, dy = a.y - d.y, dd = Math.hypot(dx, dy) || 1; if (a.mode === 'fly') { a.vx += dx / dd * 700; a.vy += dy / dd * 700; } else { try { W.hubR269a.launch(a, dx / dd * 900, dy / dd * 900, 0, false); } catch (e) {} } ring(a.x, a.y, 60); } }
    if (l >= 3 && m) { var pts = []; for (var i = 0; i <= 14; i++) pts.push({ x: x + (m.x - x) * i / 14, y: y + (m.y - y) * i / 14 }); follow(pts, 1400, true); try { W.hubR355 && W.hubR355.wake(pts, 1500); } catch (e) {} }   // R355 (159): boost wake replaces the cracked-box effect
  }
  // ---- dock (r3) ----
  function undock(v) {
    var d = dock, m = U.moon(); if (!d || !m) { dock = null; return; } dock = null; var l = U.lv('r3'), pts;
    if (v && l >= 2) { var L = Math.hypot(v.x, v.y) || 1, k = Math.min(1, L / 160), ux = v.x / L, uy = v.y / L; pts = []; for (var i = 0; i <= 30; i++) { var t = i / 30 * (500 + 900 * k); pts.push({ x: d.x + ux * t, y: d.y + uy * t }); } var a = U.ast(); if (l >= 3 && a) { try { W.hubR269a.launch(a, ux * 900 * (0.5 + k), uy * 900 * (0.5 + k), 0, false); } catch (e) {} } follow(pts, 900, true); spark(d.x, d.y, 10, false); }
    else { follow(loopPath(m), 560, true); if (l >= 3) { var a2 = U.ast(); if (a2 && a2.mode !== 'fly') { try { W.hubR269a.launch(a2, 0, -700, 0, false); } catch (e) {} } } }
  }
  // ---- events ----
  function onLaunch() {
    var m = U.moon(); if (!m) return; var l = U.lv('r1'); if (l >= 1) follow(l >= 2 ? eightPath(m) : loopPath(m), 560, true); if (l >= 2) setTimeout(function () { var mm = U.moon(); if (mm) follow(cometPath(mm), 820, true); }, 900);
    if (U.lv('r2')) boostUntil = performance.now() + 3200; if (l >= 3) { drawWin = performance.now() + 4000; showHint(); }
  }
  function showHint() { if (hint) hint.remove(); hint = D.createElement('div'); hint.textContent = 'Draw a path for a rocket'; hint.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:60;padding:6px 14px;border-radius:14px;background:#050505;color:rgba(var(--t2-rgb,255,200,205),.95);font:12px system-ui;box-shadow:0 0 16px rgba(var(--t2-rgb,255,200,205),.4);pointer-events:none'; D.body.appendChild(hint); setTimeout(function () { if (hint) { hint.remove(); hint = null; } }, 4000); }
  function onLand() { if (!U.lv('r3')) return; var m = U.moon(); if (!m) return; dock = { a: 1.0 + Math.random() * .6, until: performance.now() + 12000 }; kick(); }
  function hook() { try { var ab = W.hubR312ab; if (!ab || ab.__fx) return; ab.__fx = 1; var ev0 = ab.ev; ab.ev = function (k, x, y) { ev0.apply(this, arguments); try { if (k === 'launch') onLaunch(); else if (k === 'land') onLand(); else if (k === 'hit' && storm && U.lv('p4') >= 3) W.hubR312mt.shower(x, y, 3, false); } catch (e) {} }; } catch (e) {} }
  hook(); setInterval(hook, 800);
  W.hubR312fx = { startStorm: startStorm, launch: onLaunch, land: onLand, boost: boost, follow: follow, active: function () { return { r: R.length, f: F.length, dock: !!dock, storm: !!storm, draw: drawWin > performance.now() }; }, dockOn: function () { return dock; }, undock: undock, loopPath: loopPath, setDraw: function () { drawWin = performance.now() + 4000; } };
})();

;
// ===== Round 312 (stage 6c): collection extras. Set unlocks (f5), showcase card (f6) with animation and image export, "View card" buttons (Analytics / Reports / Dashboard), Elite + Legend ladders, moon shelf, replay today, rocket liveries (slot Livery), comet tail by streak, moonlet birth / wave / farewell, idle home (15 s), phone vibration + tilt. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312cx || !U) return;
  function H() { return W.hubR312; } function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fday() { try { return D.getElementById('fDay').contentWindow; } catch (e) { return null; } }
  function r3() { var w = fday(); return w && w.__r300; }
  function days() { try { var w = fday(); return w.days || w.eval('typeof days !== "undefined" ? days : null') || {}; } catch (e) { return {}; } }
  function tkey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // ---------- sets (f5) ----------
  var SETITEMS = [
    { id: 'set_a', s: 'ast', n: 'Collector rock', r: 'r', earn: 'set1', txt: 'Own every starter asteroid look', c: [255, 214, 120], lore: 'Set bonus: the whole starter shelf, polished.' },
    { id: 'set_b', s: 'ast', n: 'Curator rock', r: 'e', earn: 'set2', txt: 'Own every starter look and every starter title', c: [255, 150, 200], lore: 'Set bonus: nothing left on the shelf.' },
    { id: 'set_c', s: 'ast', n: 'Archivist rock', r: 'l', earn: 'set3', txt: 'Own 12 items of any kind', c: [190, 160, 255], rb: 1, lore: 'Set bonus: a rock that cycles through every colour.' }
  ];
  var LIV = [
    { id: 'lv_ruby', s: 'liv', n: 'Ruby livery', r: 'c', p: 250, c: [255, 90, 110], lore: 'Rocket trails and wingmen in ruby.' },
    { id: 'lv_sea', s: 'liv', n: 'Sea livery', r: 'r', p: 700, c: [90, 200, 255], lore: 'Rocket trails and wingmen in sea blue.' },
    { id: 'lv_moss', s: 'liv', n: 'Moss livery', r: 'r', p: 800, c: [130, 235, 150], lore: 'Rocket trails and wingmen in green.' },
    { id: 'lv_gold', s: 'liv', n: 'Gold livery', r: 'e', p: 2400, c: [255, 205, 90], lore: 'Rocket trails and wingmen in gold.' },
    { id: 'lv_violet', s: 'liv', n: 'Violet livery', r: 'l', p: 6000, c: [185, 130, 255], lore: 'Rocket trails and wingmen in violet.' }
  ];
  function reg() { if (H()) H().addItems(SETITEMS.concat(LIV)); else setTimeout(reg, 300); } reg();
  function setDone(k) {
    var s = H().shop(), own = s.own, lvl = U.lv('f5'), n = +k.slice(3); if (lvl < n) return false;
    var start = H().items.filter(function (i) { return !i.crate && !i.earn && i.p && !/^(set_|lv_|th_)/.test(i.id); });
    if (n === 1) return start.filter(function (i) { return i.s === 'ast'; }).every(function (i) { return own[i.id]; });
    if (n === 2) return start.every(function (i) { return own[i.id]; });
    return Object.keys(own).length >= 12;
  }
  // ---------- showcase card (f6) ----------
  var RC = { c: '150,160,175', r: '90,170,255', e: '190,120,255', l: '255,190,70', m: '255,110,200' };
  function stat() {
    var h = H(), s = h.shop(), items = Object.keys(s.own).map(function (k) { return h.byId[k]; }).filter(Boolean), order = { m: 0, l: 1, e: 2, r: 3, c: 4 }; items.sort(function (a, b) { return order[a.r] - order[b.r]; });
    var td = h.tierData(), top = 0; Object.keys(td.max).forEach(function (k) { if (td.max[k] > top) top = td.max[k]; });
    var tl = h.title && h.title(); return { pts: h.points(), own: items.length, all: h.items.length, top: top, tn: h.tierNames[top] || '—', title: tl || '', best: items.slice(0, 4), skills: h.skillTotal() };
  }
  function cardHtml(anim) {
    var t = stat(); return '<div class="r312-cd' + (anim ? ' an' : '') + '"><h4>' + (t.title ? esc(t.title) : 'My shelf') + '</h4><div class="r312-cn"><div><b>' + t.pts + '</b>points</div><div><b>T' + t.top + '</b>' + esc(t.tn) + '</div><div><b>' + t.own + '/' + t.all + '</b>items</div><div><b>' + t.skills + '</b>skill points</div></div><div class="r312-cr">' + t.best.map(function (i) { return '<span style="--rc:' + RC[i.r] + '">' + esc(i.n) + '</span>'; }).join('') + '</div></div>';
  }
  function cardPng() {
    var t = stat(), c = D.createElement('canvas'); c.width = 840; c.height = 440; var x = c.getContext('2d'); x.fillStyle = '#050505'; x.fillRect(0, 0, 840, 440); var rgb = U.col(); x.strokeStyle = 'rgba(' + rgb + ',.6)'; x.lineWidth = 3; x.strokeRect(14, 14, 812, 412);
    x.fillStyle = 'rgba(' + rgb + ',.95)'; x.font = '600 34px system-ui,Segoe UI,sans-serif'; x.fillText(t.title || 'My shelf', 44, 80);
    x.font = '600 56px system-ui,sans-serif'; x.fillStyle = '#fff'; [[t.pts, 'points'], ['T' + t.top, t.tn], [t.own + '/' + t.all, 'items'], [t.skills, 'skill points']].forEach(function (a, i) { x.font = '600 52px system-ui,sans-serif'; x.fillStyle = '#fff'; x.fillText(String(a[0]), 44 + i * 200, 190); x.font = '18px system-ui,sans-serif'; x.fillStyle = 'rgba(' + rgb + ',.9)'; x.fillText(a[1], 44 + i * 200, 222); });
    t.best.forEach(function (it, i) { var px = 44 + i * 190; x.fillStyle = 'rgba(' + RC[it.r] + ',.25)'; x.fillRect(px, 290, 176, 58); x.strokeStyle = 'rgba(' + RC[it.r] + ',.9)'; x.lineWidth = 2; x.strokeRect(px, 290, 176, 58); x.fillStyle = '#fff'; x.font = '18px system-ui,sans-serif'; x.fillText(it.n.slice(0, 18), px + 12, 326); });
    return c;
  }
  function saveCard() { try { var c = cardPng(); c.toBlob(function (b) { var a = D.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'abi-shelf-card.png'; D.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 800); }, 'image/png'); return true; } catch (e) { return false; } }
  function openCard() { var o = D.getElementById('r312Card'); if (o) o.remove(); o = D.createElement('div'); o.id = 'r312Card'; var l = U.lv('f6'); o.innerHTML = cardHtml(l >= 2) + ''; o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); if (l >= 3) { var b = D.createElement('button'); b.className = 'r312-vc'; b.textContent = 'Save image'; b.style.cssText += ';position:absolute;right:24px;bottom:24px'; b.addEventListener('click', function (e) { e.stopPropagation(); saveCard(); }); o.appendChild(b); } D.body.appendChild(o); D.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { o.remove(); D.removeEventListener('keydown', esc2); } }); return true; }
  function viewBtns() { if (!U.lv('f6')) return; ['analyticsView', 'reportsView', 'dashView'].forEach(function (id) { var v = D.getElementById(id); if (!v || !v.offsetParent || v.querySelector('.r312-vc')) return; var b = D.createElement('button'); b.className = 'r312-vc'; b.textContent = 'View card'; b.addEventListener('click', openCard); v.insertBefore(b, v.firstChild); }); }
  setInterval(viewBtns, 2000);
  // ---------- ladders, shelf, replay (Tiers tab) ----------
  var LAD = [1, 3, 7, 15, 30], RN = ['I', 'II', 'III', 'IV', 'V'];
  function ladder(name, f, rc) { var ks = Object.keys(days()), r = r3(), n = 0; try { ks.forEach(function (k) { if (/^\d{4}-\d{2}-\d{2}$/.test(k)) n += (r.dayInfo(k)[f] | 0); }); } catch (e) {} var st = 0; LAD.forEach(function (v, i) { if (n >= v) st = i + 1; }); return '<div class="r312-l" style="padding:10px 0 4px">' + name + ' ladder: ' + n + ' hour' + (n === 1 ? '' : 's') + ' so far</div><div class="r312-ld">' + LAD.map(function (v, i) { return '<span style="--rc:' + (i < st ? rc : '90,90,100') + '">' + name + ' ' + RN[i] + ' · ' + v + '</span>'; }).join('') + '</div>'; }
  function shelf() { var r = r3(), now = new Date(), o = ''; for (var i = 20; i >= 0; i--) { var d = new Date(now); d.setDate(now.getDate() - i); var k = tkey(d), g = 0; try { g = Math.min(8, r.dayInfo(k).goal | 0); } catch (e) {} o += '<i title="' + k + '" style="--l:' + (g / 8).toFixed(2) + '">' + (g || '') + '</i>'; } return '<div class="r312-l" style="padding:10px 0 4px">Moon shelf: goal hours per day, last 21 days</div><div class="r312-mm">' + o + '</div>'; }
  function tiersX() { return '<div class="r312-xb col">' + ladder('Elite', 'el', '120,200,255') + ladder('Legend', 'lg', '255,190,70') + shelf() + '<div><button class="r312-b" data-a="x_replay">Replay today\'s rockets</button> <button class="r312-b" data-a="x_card">View card</button></div></div>'; }
  function replay() { var r = r3(), n = 0; try { n = r.dayInfo(tkey()).n | 0; } catch (e) {} n = Math.max(1, Math.min(10, n)); var rk = W.hubR312rk; for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { try { rk.launched({}); setTimeout(function () { rk.landed(); }, 2000); } catch (e) {} }, i * 2600); })(i); return n; }
  // ---------- wrap shop extension points ----------
  function wrapX() { var x = W.hubR312x; if (!x || x.__cx) return; x.__cx = 1; var m0 = x.mine, a0 = x.act;
    x.mine = function () { var h = m0(), l = U.lv('f6'); if (l) h += '<div class="r312-xb col"><b>Showcase card</b><div class="r312-sc">' + cardHtml(l >= 2) + '</div><div><button class="r312-b" data-a="x_card">View card</button>' + (l >= 3 ? ' <button class="r312-b" data-a="x_cardsave">Save image</button>' : '') + '</div></div>'; var f5 = U.lv('f5'); if (f5) h += '<div class="r312-xb col"><b>Sets</b><div class="r312-sh">' + SETITEMS.slice(0, f5).map(function (i) { return '<span class="r312-sp">' + esc(i.n) + ': ' + (setDone(i.earn) ? 'ready to claim in Looks' : esc(i.txt)) + '</span>'; }).join('') + '</div></div>'; return h; };
    x.tiers = tiersX; x.setDone = setDone;
    x.act = function (a, i) { if (a === 'x_replay') return replay(); if (a === 'x_card') return openCard(); if (a === 'x_cardsave') return saveCard(); return a0(a, i); }; }
  setInterval(wrapX, 400); wrapX();
  // ---------- comet tail by streak (D18) ----------
  function streak() { var r = r3(), now = new Date(), n = 0; try { for (var i = 0; i < 60; i++) { var d = new Date(now); d.setDate(now.getDate() - i); var off = false; try { off = !!(W.hubOff && W.hubOff.isOff(d)); } catch (e) { off = d.getDay() === 5; } var k = tkey(d), c = r.dayInfo(k).n | 0; if (c > 0) n++; else if (!off && i > 0) break; } } catch (e) {} return n; }
  var tail = [], tcv = null, tcx = null, stk = 0, stkAt = 0;
  U.add(function () {
    var a = U.ast(); if (!a || a.mode !== 'fly') { if (tail.length && tcx) { tail = []; tcx.clearRect(0, 0, innerWidth, innerHeight); } return true; }
    if (performance.now() - stkAt > 20000) { stkAt = performance.now(); stk = streak(); } if (stk < 2) return true;
    if (!tcv) { tcv = U.canvas('r312Ct', 6); tcx = tcv.getContext('2d'); } tail.push(a.x, a.y); var L = Math.min(60, 8 + stk * 2) * 2; if (tail.length > L) tail.splice(0, tail.length - L);
    tcx.clearRect(0, 0, innerWidth, innerHeight); var gold = stk >= 7, rgb = gold ? '255,210,100' : U.col(); tcx.lineCap = 'round'; for (var k = 2; k < tail.length; k += 2) { tcx.strokeStyle = 'rgba(' + rgb + ',' + (k / tail.length * .5) + ')'; tcx.lineWidth = 2 + k / tail.length * 5; tcx.beginPath(); tcx.moveTo(tail[k - 2], tail[k - 1]); tcx.lineTo(tail[k], tail[k + 1]); tcx.stroke(); } return true;
  });
  // ---------- moonlet birth / wave / farewell (D16) ----------
  var nPrev = -1, lastPos = null, waveAt = performance.now();
  U.add(function (dt, now) {
    var ms = U.mls(), n = ms.length;
    if (nPrev >= 0 && n > nPrev) { var m = ms[n - 1]; try { W.hubR269a.ringMl(m); W.hubR312mt && W.hubR312mt.fx(m.x, m.y, 12, false); } catch (e) {} }
    if (nPrev > n && lastPos) { try { W.hubR312mt && W.hubR312mt.fx(lastPos.x, lastPos.y, 16, false); } catch (e) {} }
    if (n) { var q = ms[n - 1]; if (isFinite(q.x)) lastPos = { x: q.x, y: q.y }; } nPrev = n;
    if (now - waveAt > 25000 && n) { waveAt = now; ms.forEach(function (m, i) { setTimeout(function () { try { W.hubR269a.ringMl(m); } catch (e) {} }, i * 220); }); } return true;
  });
  // ---------- idle home (D8) + vibration / tilt (D23) ----------
  var lastIn = performance.now(); ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(function (e) { D.addEventListener(e, function () { lastIn = performance.now(); }, true); });
  setInterval(function () { var a = U.ast(); if (a && a.mode === 'fly' && performance.now() - lastIn > 15000) { try { W.hubR269a.home(); } catch (e) {} } }, 2000);
  var tilt = 0, tiltOn = false;
  function tiltInit() { if (tiltOn || !(W.matchMedia && W.matchMedia('(pointer:coarse)').matches)) return; tiltOn = true; function go() { W.addEventListener('deviceorientation', function (e) { tilt = e.gamma || 0; }); } try { if (W.DeviceOrientationEvent && W.DeviceOrientationEvent.requestPermission) W.DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') go(); }).catch(function () {}); else go(); } catch (e) {} }
  D.addEventListener('pointerdown', function () { tiltInit(); }, { once: true, capture: true });
  U.add(function (dt) { var a = U.ast(); if (a && a.mode === 'fly' && Math.abs(tilt) > 6) a.vx += tilt * 9 * dt; return true; });
  function vib() { try { var t = W.hubR269a.tier() | 0; navigator.vibrate && navigator.vibrate(t >= 6 ? [30, 30, 50] : t >= 3 ? [24, 20] : 14); } catch (e) {} }
  function hookEv() { var ab = W.hubR312ab; if (!ab || ab.__cx) return; ab.__cx = 1; var e0 = ab.ev; ab.ev = function (k, x, y) { e0.apply(this, arguments); try { if (k === 'hit') vib(); if (k === 'launch') { var r = r3(); if (r && (r.dayInfo(tkey()).el | 0) > 0 && W.hubR312mt) W.hubR312mt.fx(x || innerWidth / 2, y || innerHeight / 3, 20, true); } } catch (e) {} }; }
  setInterval(hookEv, 800); hookEv();
  W.hubR312cx = { setDone: setDone, cardHtml: cardHtml, openCard: openCard, saveCard: saveCard, cardPng: cardPng, replay: replay, streak: streak, ladder: ladder, shelf: shelf };
})();

;
// ===== Round 312 (stage 7): section walls with damage (desktop only), tier specials (signature move, Eclipse, ritual card), evolving themes + earn-only / Mythic themes + theme sounds, bigger catalogue, resonances, Mythic ascension, sky marks, crate opening animation. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR312wl || !U) return;
  function H() { return W.hubR312; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  // ---------- section walls (D9/D10): cracks on the Day End boxes, repaired after 10 s, desktop only ----------
  var SEL = '.day-card,.stat-tile,.entry,.shift-card,.act-tile,.hour-head', CRK = [], REPAIR = 10000;
  var CSS = SEL.split(',').map(function (s, i) { return s + '[data-r312c="1"]{box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),0 0 10px rgba(255,120,80,.25)!important}' + s + '[data-r312c="2"]{box-shadow:inset 0 0 14px rgba(255,120,80,.25),0 0 14px rgba(255,120,80,.35)!important;filter:brightness(.93)}' + s + '[data-r312c="3"]{box-shadow:inset 0 0 22px rgba(255,90,60,.4),0 0 18px rgba(255,90,60,.5)!important;filter:brightness(.85);transform:translate(1px,1px)}'; }).join('') + '[data-r312c]{transition:filter .6s,box-shadow .6s,transform .3s}';
  function fdoc() { try { var f = D.getElementById('fDay'); return f && f.contentDocument && f.contentDocument.body ? f : null; } catch (e) { return null; } }
  function damage(x, y, n) {
    if (!wallsOn() || innerWidth <= 820) return 0; var f = fdoc(); if (!f) return 0; var d = f.contentDocument, r = f.getBoundingClientRect(); var cur = ''; try { cur = document.querySelector('#bar .tab.active').getAttribute('data-t'); } catch (e) {} if (cur && cur !== 'day') return 0;
    if (!d.getElementById('r312wlCss')) { var st = d.createElement('style'); st.id = 'r312wlCss'; st.textContent = CSS; d.head.appendChild(st); }
    var e = d.elementFromPoint(x - r.left, y - r.top), box = e && e.closest && e.closest(SEL); if (!box) return 0;
    var lv = Math.min(3, (+box.getAttribute('data-r312c') || 0) + (n || 1)); box.setAttribute('data-r312c', lv);
    var it = null; CRK.forEach(function (c) { if (c.el === box) it = c; }); if (!it) { it = { el: box }; CRK.push(it); } clearTimeout(it.t); it.t = setTimeout(function () { try { box.removeAttribute('data-r312c'); } catch (e) {} CRK = CRK.filter(function (c) { return c !== it; }); }, REPAIR); if (CRK.length > 30) { var o = CRK.shift(); clearTimeout(o.t); try { o.el.removeAttribute('data-r312c'); } catch (e) {} }
    return lv;
  }
  function wallsOn() { return false; }   // R328: section cracks removed on request
  W.hubR312wl = { damage: damage, cracked: function () { return CRK.length; }, repair: REPAIR };
  function hookAb() { var ab = W.hubR312ab; if (!ab || ab.__wl) return; ab.__wl = 1; var e0 = ab.ev; ab.ev = function (k, x, y) { e0.apply(this, arguments); if (k === 'hit' && wallsOn() && isFinite(x)) damage(x, y, 1); }; }
  setInterval(hookAb, 700); hookAb();
  // ---------- tier specials ----------
  var TK = 'hub_r312_tr', prevT = -1, ecl = null;
  function topNow() { try { return W.hubR269a.tier() | 0; } catch (e) { return 0; } }
  function moonXY() { var m = U.moon && U.moon(); return m ? { x: m.x, y: m.y, R: m.R || 80 } : { x: innerWidth / 2, y: innerHeight / 3, R: 80 }; }
  var SIG = [null,
    function (m, mt) { mt.fx(m.x, m.y, 14, false); }, function (m, mt) { mt.shower(m.x, -20, 6, false); },
    function (m, mt) { mt.fx(m.x - 60, m.y, 10, true); mt.fx(m.x + 60, m.y, 10, true); }, function (m, mt) { try { W.hubR269a.ringMl && U.mls().forEach(function (q) { W.hubR269a.ringMl(q); }); } catch (e) {} mt.fx(m.x, m.y, 16, true); },
    function (m, mt) { mt.shower(m.x, -20, 12, false); }, function (m, mt) { mt.fx(m.x, m.y, 26, true); mt.shower(m.x, -20, 8, true); },
    function (m, mt) { for (var i = 0; i < 4; i++) setTimeout(function () { mt.fx(m.x + (Math.random() - .5) * 240, m.y + (Math.random() - .5) * 140, 14, true); }, i * 200); }, function (m, mt) { mt.shower(m.x, -20, 16, true); mt.fx(m.x, m.y, 30, true); }];
  function eclipse() { var m = moonXY(); if (ecl) ecl.remove(); ecl = D.createElement('div'); ecl.id = 'r312Ecl'; ecl.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity 1s;background:radial-gradient(circle at ' + m.x + 'px ' + m.y + 'px,transparent ' + (m.R * .95) + 'px,rgba(0,0,0,.72) ' + (m.R * 2.6) + 'px);box-shadow:inset 0 0 0 0 transparent'; D.body.appendChild(ecl); requestAnimationFrame(function () { ecl.style.opacity = '1'; }); setTimeout(function () { ecl.style.opacity = '0'; setTimeout(function () { ecl && ecl.remove(); ecl = null; }, 1100); }, 4000); return true; }
  function ritual(n) { var seen = rd(TK, {}); if (seen[n]) return false; seen[n] = Date.now(); wr(TK, seen); var nm = (H() && H().tierNames[n]) || ('Tier ' + n), o = D.createElement('div'); o.className = 'r312-rt'; o.style.cssText = 'position:fixed;left:50%;top:22%;transform:translate(-50%,-14px);z-index:2147482000;background:#050505;padding:16px 26px;border-radius:22px;text-align:center;box-shadow:0 0 30px rgba(' + U.col() + ',.55);opacity:0;transition:opacity .5s,transform .5s;font:13px system-ui;color:#fff'; o.innerHTML = '<div style="font-size:11px;opacity:.7">FIRST TIME</div><div style="font-size:24px;font-weight:600;margin:4px 0">T' + n + ' · ' + esc(nm) + '</div><div style="opacity:.8">New frame on the Tiers tab</div>'; D.body.appendChild(o); requestAnimationFrame(function () { o.style.opacity = '1'; o.style.transform = 'translate(-50%,0)'; }); setTimeout(function () { o.style.opacity = '0'; setTimeout(function () { o.remove(); }, 600); }, 3200); return true; }
  function tierUp(n) { var mt = W.hubR312mt, m = moonXY(); try { if (mt && SIG[n]) SIG[n](m, mt); if (n >= 8) eclipse(); ritual(n); chime(n); } catch (e) {} }
  setInterval(function () { var t = topNow(); if (prevT >= 0 && t > prevT) tierUp(t); prevT = t; evo(t); }, 500);
  // ---------- evolving themes + sounds ----------
  function evo(t) { var h = D.documentElement; if (h.getAttribute('data-r312ev') !== String(t)) { h.setAttribute('data-r312ev', t); ['fDay', 'fDeals'].forEach(function (id) { try { D.getElementById(id).contentDocument.documentElement.setAttribute('data-r312ev', t); } catch (e) {} }); } }
  var BOX = '.db-card,.an-c,.an-k,.cm-stat,.r86-card,.r88-card,.r105-card,.r105-g,.hr-card,.dbw,.deals-card,#statsCard,#periodCard,.r118-box,.db-tile,.ld-tile,.ld-card,.cm-pc,.cm-card,.tk-card,.tc-card,.shift-card,.day-card,.stat-tile';
  function sel(id, ex) { return BOX.split(',').map(function (b) { return 'html[data-r312th="' + id + '"]' + (ex || '') + ' ' + b; }).join(','); }
  var TCSS = sel('th_mist') + '{border-radius:26px!important;outline:1px solid rgba(255,255,255,.06);outline-offset:-3px}'
    + sel('th_arc') + '{border-radius:6px 28px 6px 28px!important;outline:1px solid rgba(var(--t2-rgb,255,200,205),.25);outline-offset:-4px}'
    + sel('th_prism') + '{border-radius:14px!important;outline:2px solid transparent;outline-offset:-4px;animation:r312pr 6s linear infinite}@keyframes r312pr{0%{outline-color:rgba(255,90,120,.5)}33%{outline-color:rgba(90,255,160,.5)}66%{outline-color:rgba(90,160,255,.5)}100%{outline-color:rgba(255,90,120,.5)}}'
    + 'html[data-r312ev] ' + ':is(.shift-card,.day-card){--r312g:0}' + [2, 3, 4, 5, 6, 7, 8].map(function (n) { return 'html[data-r312th][data-r312ev="' + n + '"] .shift-card{outline-width:' + Math.min(4, 1 + (n >> 1)) + 'px!important}'; }).join('');
  function injectT() { [D].concat(['fDay', 'fDeals'].map(function (id) { try { return D.getElementById(id).contentDocument; } catch (e) { return null; } })).forEach(function (d) { if (d && d.head && !d.getElementById('r312th2Css')) { var s = d.createElement('style'); s.id = 'r312th2Css'; s.textContent = TCSS; d.head.appendChild(s); } }); }
  setInterval(injectT, 2000); injectT();
  var AC = null; function chime(n) { var on = rd('hub_r312_ts', { on: 0 }).on; if (!on) return; try { AC = AC || new (W.AudioContext || W.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = 330 * Math.pow(1.122, (n || 1) * 2); g.gain.setValueAtTime(.0001, AC.currentTime); g.gain.exponentialRampToValueAtTime(.06, AC.currentTime + .03); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + .5); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + .55); } catch (e) {} }
  function setSound(v) { wr('hub_r312_ts', { on: v ? 1 : 0 }); if (v) chime(2); return !!v; }
  // ---------- bigger catalogue ----------
  var ADJ = { c: ['Dusty', 'Pale', 'Gentle', 'Plain', 'Quiet', 'Soft', 'Dim', 'Worn', 'Mild', 'Smooth', 'Humble', 'Old'], r: ['Bright', 'Keen', 'Silver', 'Lucid', 'Brisk', 'Vivid', 'Noble', 'Clear'], e: ['Blazing', 'Stormy', 'Radiant', 'Phantom', 'Crimson', 'Midnight'], l: ['Ancient', 'Celestial', 'Eternal', 'Sovereign'], m: ['Mythic', 'Primordial'] };
  var MAT = ['Quartz', 'Granite', 'Opal', 'Garnet', 'Onyx', 'Pearl', 'Topaz', 'Agate', 'Coal', 'Chalk', 'Flint', 'Marble', 'Pumice', 'Zinc', 'Copper', 'Lapis', 'Moonstone', 'Beryl'];
  var TT = ['Night owl', 'Clean slate', 'Second wind', 'Ticket tamer', 'Quiet storm', 'Last call', 'First light', 'Hour hunter', 'Steady orbit', 'Full send', 'Deep focus', 'Rising star', 'Cold start', 'Warm hands', 'Long game', 'Sharp mind', 'Deal closer', 'Moon walker', 'Star keeper', 'Core steady', 'Iron will', 'Bright side', 'Final hour', 'Big swing'];
  var NEED = { c: 40, r: 30, e: 22, l: 12, m: 6 }, EXTRA = [];
  function hsv(h, s, v) { var f = function (n) { var k = (n + h * 6) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; }
  function growCat() {
    var h = H(), cr = W.hubR312crates; if (!h || !cr) return setTimeout(growCat, 400); var have = {}, seen = {}; cr.items.concat(h.items).forEach(function (i) { if (i.r && !seen[i.id]) { seen[i.id] = 1; have[i.r] = (have[i.r] || 0) + 1; } });
    var seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }, ti = 0, mi = 0;
    ['c', 'r', 'e', 'l', 'm'].forEach(function (r) { var need = NEED[r] - (have[r] || 0), made = 0; while (need > 0 && made < 60) { made++; var title = made % 3 === 0, id = 'cg_' + r + made; if (cr.items.some(function (q) { return q.id === id; })) { need--; continue; } var it; if (title) { var nm = TT[(ti++) % TT.length]; if (r !== 'c') nm = ADJ[r][ti % ADJ[r].length] + ' ' + nm.toLowerCase(); it = { id: id, s: 'ttl', n: nm, r: r, crate: 1, t: nm, lore: 'A title under your name.' }; } else { var a = ADJ[r][mi % ADJ[r].length], m = MAT[(mi * 5 + made) % MAT.length]; mi++; var sat = { c: .25, r: .5, e: .7, l: .8, m: .9 }[r]; it = { id: id, s: 'ast', n: a + ' ' + m.toLowerCase() + ' rock', r: r, crate: 1, c: hsv(rnd(), sat, .95), lore: 'Found in the ' + a.toLowerCase() + ' belt, ' + m.toLowerCase() + ' on the surface.' }; } EXTRA.push(it); cr.items.push(it); need--; } });
    try { h.addItems(EXTRA); } catch (e) {}
  }
  growCat();
  // earn-only + Mythic themes
  function themes() { var h = H(); if (!h) return setTimeout(themes, 400); h.addItems([
    { id: 'th_mist', s: 'thm', n: 'Mist', r: 'r', earn: 'x1', txt: 'Reach tier 4 once', chk: function () { return h.tierData().max && Object.keys(h.tierData().max).some(function (k) { return h.tierData().max[k] >= 4; }); }, lore: 'Soft round corners and a pale veil.' },
    { id: 'th_arc', s: 'thm', n: 'Arc', r: 'e', earn: 'x2', txt: 'Reach tier 6 once', chk: function () { return Object.keys(h.tierData().max).some(function (k) { return h.tierData().max[k] >= 6; }); }, lore: 'Opposite corners swept like a bow.' },
    { id: 'th_prism', s: 'thm', n: 'Prism', r: 'm', crate: 1, lore: 'A slowly rotating colour outline. Mythic crate only.' }]); try { W.hubR312crates.items.push(h.byId.th_prism || { id: 'th_prism', s: 'thm', n: 'Prism', r: 'm', crate: 1 }); } catch (e) {} }
  themes();
  // ---------- resonances ----------
  var RES = [['rs_fire', 'Twin fire', 'cx_magma', 'cx_solar', 'Every landing flares gold.'], ['rs_ice', 'Deep freeze', 'ast_ice', 'ast_frost', 'Landings shed a cold glitter.'], ['rs_glass', 'Glasshouse', 'ast_glass', 'cx_prism', 'Hits sparkle like glass.'], ['rs_green', 'Garden', 'ast_moss', 'cx_jade', 'A soft green wash on every launch.'], ['rs_void', 'Event horizon', 'cx_void', 'cx_pulsar', 'Hits ring outwards.'], ['rs_set', 'Full shelf', 'set_a', 'set_b', 'A slow shimmer on the shelf card.']];
  function resonances() { var o = H() ? H().shop().own : {}; return RES.filter(function (r) { return o[r[2]] && o[r[3]]; }).map(function (r) { return { id: r[0], n: r[1], txt: r[4] }; }); }
  var RCOL = { rs_fire: '255,200,90', rs_ice: '170,225,255', rs_glass: '200,255,235', rs_green: '110,230,150', rs_void: '170,110,255', rs_set: '255,190,220' };
  function hookRes() { var ab = W.hubR312ab; if (!ab || ab.__rs) return; ab.__rs = 1; var e0 = ab.ev; ab.ev = function (k, x, y) { e0.apply(this, arguments); try { var mt = W.hubR312mt; if (!mt || (k !== 'land' && k !== 'hit' && k !== 'launch')) return; resonances().forEach(function (r) { if ((r.id === 'rs_fire' && k === 'land') || (r.id === 'rs_ice' && k === 'land') || (r.id === 'rs_glass' && k === 'hit') || (r.id === 'rs_green' && k === 'launch') || (r.id === 'rs_void' && k === 'hit')) mt.fx(x || innerWidth / 2, y || innerHeight / 3, 8, false); }); } catch (e) {} }; }
  setInterval(hookRes, 900); hookRes();
  // ---------- Mythic ascension (CR6): level V via shards ----------
  var AK = 'hub_r312_asc', ACOST = [0, 120, 240, 480, 960];
  function asc() { return rd(AK, {}); }
  function ascLevel(id) { return asc()[id] | 0; }
  function ascend(id) { var cr = W.hubR312crates, h = H(); if (!cr || !h || !h.shop().own[id]) return false; var it = h.byId[id]; if (!it || it.r !== 'm') return false; var a = asc(), l = a[id] | 0; if (l >= 4) return false; var c = ACOST[l + 1], st = cr.state(); if (st.sh < c) return false; st.sh -= c; try { localStorage.setItem('hub_r312_pc2', JSON.stringify(st)); } catch (e) {} a[id] = l + 1; wr(AK, a); return true; }
  function myth() { var h = H(), o = h ? h.shop().own : {}; return h ? h.items.filter(function (i) { return i.r === 'm' && o[i.id]; }) : []; }
  function ascHtml() { var m = myth(); if (!m.length) return ''; var sh = W.hubR312crates.shards(); return '<div class="r312-xb col"><b>Mythic ascension</b><div class="r312-l">Shards: ' + sh + '. Each level makes a worn ability item bigger.</div>' + m.map(function (i) { var l = ascLevel(i.id); return '<div>' + esc(i.n) + ' · level ' + (l + 1) + (l < 4 ? ' <button class="r312-b" data-a="x_asc" data-i="' + i.id + '">Ascend ' + ACOST[l + 1] + ' shards</button>' : ' (max)') + '</div>'; }).join('') + '</div>'; }
  // ---------- sky marks (CR7) ----------
  function skyMarks() { var h = H(); if (!h) return; var o = h.shop().own, n = h.items.filter(function (i) { return (i.r === 'l' || i.r === 'm') && o[i.id]; }); var c = D.getElementById('r312Sky'); if (!n.length) { c && c.remove(); return; } c = U.canvas('r312Sky', 1); U.fit(c); var x = c.getContext('2d'); x.clearRect(0, 0, innerWidth, innerHeight); n.forEach(function (i, k) { var hs = 0; for (var q = 0; q < i.id.length; q++) hs = (hs * 31 + i.id.charCodeAt(q)) % 9973; var px = (hs % 97) / 97 * innerWidth, py = (hs % 53) / 53 * innerHeight * .35 + 8, s = i.r === 'm' ? 4 : 3, col = i.r === 'm' ? '255,120,200' : '255,200,100'; x.fillStyle = 'rgba(' + col + ',.85)'; x.shadowColor = 'rgba(' + col + ',1)'; x.shadowBlur = 8; x.beginPath(); x.moveTo(px, py - s * 2); x.lineTo(px + s * .6, py - s * .6); x.lineTo(px + s * 2, py); x.lineTo(px + s * .6, py + s * .6); x.lineTo(px, py + s * 2); x.lineTo(px - s * .6, py + s * .6); x.lineTo(px - s * 2, py); x.lineTo(px - s * .6, py - s * .6); x.closePath(); x.fill(); }); }
  setTimeout(skyMarks, 2500); setInterval(skyMarks, 20000); W.addEventListener('resize', function () { setTimeout(skyMarks, 300); });
  // ---------- crate opening animation ----------
  var RGB = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  function anim(res) { try { var it = res.it, o = D.createElement('div'); o.id = 'r312Open'; o.style.cssText = 'position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.86);display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity .3s'; var c = RGB[it.r]; o.innerHTML = '<div style="text-align:center;font:14px system-ui;color:#fff"><div id="r312Ob" style="width:96px;height:96px;margin:0 auto 18px;border-radius:22px;background:#050505;box-shadow:0 0 30px rgba(' + c + ',.7);transform:scale(.6) rotate(-8deg);transition:transform .35s cubic-bezier(.22,1,.36,1)"></div><div style="font-size:11px;opacity:.7;letter-spacing:.1em" id="r312Ol">OPENING…</div><div id="r312On" style="font-size:22px;font-weight:600;margin-top:6px;opacity:0;transition:opacity .4s">' + esc(it.n) + (res.dup ? ' (duplicate: +' + res.sh + ' shards)' : '') + '</div></div>'; D.body.appendChild(o); requestAnimationFrame(function () { o.style.opacity = '1'; var b = o.querySelector('#r312Ob'); b.style.transform = 'scale(1.1) rotate(4deg)'; setTimeout(function () { b.style.transform = 'scale(1) rotate(0)'; }, 350); }); setTimeout(function () { var l = o.querySelector('#r312Ol'), n = o.querySelector('#r312On'); if (l) l.textContent = ({ c: 'COMMON', r: 'RARE', e: 'EPIC', l: 'LEGENDARY', m: 'MYTHIC' })[it.r]; if (n) n.style.opacity = '1'; if (W.hubR312mt && (it.r === 'l' || it.r === 'm')) W.hubR312mt.fx(innerWidth / 2, innerHeight / 2, 24, true); }, 800); var close = function () { o.style.opacity = '0'; setTimeout(function () { o.remove(); }, 350); }; o.addEventListener('click', close); setTimeout(close, 4200); } catch (e) {} }
  function hookCr() { var cr = W.hubR312crates; if (!cr || cr.__an) return setTimeout(hookCr, 500); cr.__an = 1; var o0 = cr.open; cr.open = function (c) { var r = o0(c); if (r && r.it) anim(r); return r; }; }
  hookCr();
  // ---------- extend collection panel + actions ----------
  function wrapX() { var x = W.hubR312x; if (!x || x.__wd) return; x.__wd = 1; var m0 = x.mine, a0 = x.act; x.mine = function () { var h = m0(), rs = resonances(); h += '<div class="r312-xb col"><b>Resonances</b>' + (rs.length ? rs.map(function (r) { return '<div>' + esc(r.n) + ': ' + esc(r.txt) + '</div>'; }).join('') : '<div class="r312-l">Own matching pairs to wake them (' + RES.length + ' to find).</div>') + '<div style="margin-top:6px"><button class="r312-b" data-a="x_snd">Theme sounds: ' + (rd('hub_r312_ts', { on: 0 }).on ? 'on' : 'off') + '</button></div></div>' + ascHtml(); return h; }; x.act = function (a, i) { if (a === 'x_snd') return setSound(!rd('hub_r312_ts', { on: 0 }).on); if (a === 'x_asc') return ascend(i); return a0(a, i); }; }
  setInterval(wrapX, 400); wrapX();
  // the ascension scales ability item effects
  function hookAsc() { var ab = W.hubR312ab; if (!ab || ab.__as) return; ab.__as = 1; var e0 = ab.ev; ab.ev = function (k, x, y) { e0.apply(this, arguments); try { var w = H().eqAll('abl'), mt = W.hubR312mt; w.forEach(function (id) { var l = ascLevel(id); if (l && mt) mt.fx(x || innerWidth / 2, y || innerHeight / 3, 4 * l, false); }); } catch (e) {} }; }
  setInterval(hookAsc, 900); hookAsc();
  Object.assign(W.hubR312wl, { tierUp: tierUp, eclipse: eclipse, ritual: ritual, resonances: resonances, ascend: ascend, ascLevel: ascLevel, setSound: setSound, extra: function () { return EXTRA.length; }, anim: anim, skyMarks: skyMarks, sig: SIG });
})();

;
// ===== Round 312 (smoothness round 2): stagger entrances (max 8 rows, 30 ms), skeleton after 150 ms, draw-on bars once, number nudge on Day End counts (never on first paint), Next / previous deal arrows + J / K on the record page, side menu never opens on hover (click / tap only, verified + enforced). =====
(function () {
  var W = window, D = document; if (W.hubR312s2) return;
  // ---- stagger entrances on list / card renders ----
  var VIEWS = ['dealsView', 'ticketsView', 'reportsView', 'tasksView', 'lostView'], SELR = '.dl-tr:not(.dl-th),.cm-pc,.tk-card,.tc-card,.r165-card,.rp-card,.an-c';
  function stagger(v) { if (!v || !v.offsetParent) return; var rows = [].filter.call(v.querySelectorAll(SELR), function (e) { return !e.__r312e; }); if (!rows.length) return; rows.forEach(function (e) { e.__r312e = 1; }); if (rows.length > 60) return; rows.slice(0, 8).forEach(function (e, i) { e.style.setProperty('--r312d', i * 30 + 'ms'); e.classList.add('r312-ent'); setTimeout(function () { e.classList.remove('r312-ent'); }, 600 + i * 30); }); }
  function wireV(id) { var v = D.getElementById(id); if (!v || v.__r312s) return; v.__r312s = 1; var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { stagger(v); skel(v); }, 40); }).observe(v, { childList: true, subtree: true }); }
  // ---- skeleton only when the view is still empty after 150 ms ----
  function skel(v) { var s = v.querySelector(':scope > .r312-skv'); if (v.children.length > (s ? 1 : 0)) { s && s.remove(); } }
  function empty(v) { if (!v.offsetParent || v.children.length) return; setTimeout(function () { if (v.offsetParent && !v.children.length) { var s = D.createElement('div'); s.className = 'r312-skv'; s.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; v.appendChild(s); } }, 150); }
  setInterval(function () { VIEWS.forEach(function (id) { wireV(id); var v = D.getElementById(id); if (v && !v.__r312k) { v.__r312k = 1; empty(v); } else if (v && v.__r312k && !v.offsetParent) v.__r312k = 0; }); }, 1500);
  // ---- draw-on bars once (Day End hour chart) ----
  var drawn = new WeakSet();
  function draw() { try { var d = D.getElementById('fDay').contentDocument; [].slice.call(d.querySelectorAll('#r215Chart .r215-stk')).forEach(function (e, i) { if (drawn.has(e)) return; drawn.add(e); if (!first) return; e.style.setProperty('--r312d', Math.min(i, 20) * 20 + 'ms'); e.classList.add('r312-draw'); setTimeout(function () { e.classList.remove('r312-draw'); }, 900); }); if (!d.getElementById('r312s2')) { var st = d.createElement('style'); st.id = 'r312s2'; st.textContent = '@keyframes r312draw{from{transform:scaleY(0)}to{transform:scaleY(1)}}.r312-draw{transform-origin:50% 100%;animation:r312draw .24s cubic-bezier(.22,1,.36,1) both;animation-delay:var(--r312d,0ms)}'; d.head.appendChild(st); } } catch (e) {} }
  var first = false; setTimeout(function () { first = true; }, 6000); setInterval(draw, 2500);
  // ---- number nudge on Day End counts: only when the value really changed ----
  var last = new WeakMap();
  function nudgeDay() { try { var d = D.getElementById('fDay').contentDocument; [].forEach.call(d.querySelectorAll('.stat-tile b,.stat-tile .num,.rk-count b'), function (e) { var t = (e.textContent || '').trim(), p = last.get(e); last.set(e, t); if (p == null || p === t || !/^[\d,.\s%]+$/.test(t)) return; e.style.transition = 'none'; e.animate([{ opacity: .25, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' }); }); } catch (e) {} }
  setInterval(nudgeDay, 1200);
  // ---- Next / previous deal ----
  function keys() { var v = D.getElementById('dealsView'), out = [], seen = {}; if (!v) return out; [].forEach.call(v.querySelectorAll('[data-key]'), function (e) { var k = e.getAttribute('data-key'); if (k && !seen[k] && e.closest('.dl-tr,.cm-pc')) { seen[k] = 1; out.push(k); } }); return out; }
  function step(dir) { var R = W.hubRecord, c = R && R.current && R.current(); if (!c || c.kind !== 'd') return false; var ks = keys(), i = ks.indexOf(c.id); if (i < 0 || !ks.length) return false; var n = ks[(i + dir + ks.length) % ks.length]; return R.open('d', n); }
  D.addEventListener('keydown', function (e) { if (!D.body.classList.contains('rc-open') || e.target.closest && e.target.closest('input,textarea,select,[contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'j' || e.key === 'J') { if (step(1)) e.preventDefault(); } else if (e.key === 'k' || e.key === 'K') { if (step(-1)) e.preventDefault(); } }, true);
  setInterval(function () { var open = D.body.classList.contains('rc-open'), a = D.getElementById('r312Arr'); if (open && !a) { a = D.createElement('div'); a.id = 'r312Arr'; a.className = 'r312-arr'; a.innerHTML = '<button type="button" data-d="-1" aria-label="Previous deal" title="Previous deal (K)">‹</button><button type="button" data-d="1" aria-label="Next deal" title="Next deal (J)">›</button>'; a.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) step(+b.getAttribute('data-d')); }); D.body.appendChild(a); } else if (!open && a) a.remove(); var c = W.hubRecord && W.hubRecord.current && W.hubRecord.current(); if (a) a.style.display = c && c.kind === 'd' ? 'flex' : 'none'; }, 700);
  // ---- idea 60: the side menu opens by click / tap only. Any hover-open is cancelled. ----
  var hoverBlock = true; function noHover(e) { if (!hoverBlock) return; var t = e.target; if (t && t.closest && t.closest('#navDrawer') && !D.body.classList.contains('nv-open') && !D.body.classList.contains('r167-dock')) e.stopPropagation(); }
  D.addEventListener('mouseover', noHover, true);
  W.hubR312s2 = { stagger: stagger, step: step, keys: keys, nudgeDay: nudgeDay, hoverBlocked: function () { return hoverBlock; } };
})();

;
// ===== R332: "Notes" filter in the Search panel - searches only what is written in notes, exact text (no fuzzy, no digits trick) =====
(function () {
  'use strict';
  var L = window.hubLib, esc = L.esc, KEY = 'hub_r332_notes', MAXR = 1000;
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function on() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function toggle() { var n = !on(); try { localStorage.setItem(KEY, n ? '1' : '0'); } catch (e) {} return n; }
  var SKIP = { number: 1, link: 1, url: 1, id: 1, tid: 1, stage: 1, plan: 1, price: 1, billing: 1, mvr: 1, regs: 1, email: 1, phone: 1, at: 1, ts: 1, day: 1, hk: 1, kind: 1, color: 1, deal: 1, name: 1, sender: 1, tlink: 1, aw: 1, wa: 1, em: 1, tk: 1, tt: 1 };
  var SEC = { tasks: 'Task', calls: 'Call', whatsapp: 'WhatsApp', tickets: 'Ticket' };
  function txt(v) { return typeof v === 'string' ? v : ''; }
  function isUrl(s) { return /^\s*(https?:\/\/|www\.)\S+\s*$/i.test(s); }
  function strings(e) {   // every piece of free text of one Day End entry
    if (typeof e === 'string') return [e];
    if (!e || typeof e !== 'object') return [];
    var out = [];
    Object.keys(e).forEach(function (k) {
      var v = e[k];
      if (k === 'f' && v && typeof v === 'object') { Object.keys(v).forEach(function (x) { if (txt(v[x]).trim()) out.push(v[x]); }); return; }
      if (SKIP[k] || typeof v !== 'string' || !v.trim() || isUrl(v)) return;
      out.push(v);
    });
    return out;
  }
  function build() {
    var rows = [], seen = {};
    function add(o) {
      var t = String(o.text || ''); if (!t.trim()) return;
      var k = (o.day || '') + '|' + String(o.title || '').toLowerCase() + '|' + t.trim(); if (seen[k]) return; seen[k] = 1;
      o.text = t; rows.push(o);
    }
    try {   // Day End: every section of every hour, also entries without a stage
      var days = window.readDays ? window.readDays() : {};
      Object.keys(days).forEach(function (dk) {
        var hs = (days[dk] && days[dk].hours) || {};
        Object.keys(hs).forEach(function (hk) {
          var h = hs[hk] || {};
          Object.keys(h).forEach(function (sk) {
            if (!Array.isArray(h[sk])) return;
            h[sk].forEach(function (e) {
              var deal = e && typeof e === 'object' ? txt(e.deal) : '';
              strings(e).forEach(function (s) { add({ sec: 'Day End notes', day: dk, title: deal || '(no deal name)', sub: dk + ' · ' + hk + ' · ' + (SEC[sk] || sk), text: s, go: function () { window.hubShow('day'); } }); });
            });
          });
        });
      });
    } catch (e) {}
    try {   // notes written on a deal
      var D = jg('deals_v1', {}) || {}, nm = {};
      try { window.hubDeals.deals().list.forEach(function (d) { nm[d.key] = d.name || d.numbers[0] || '(no name)'; if (d.meta && Array.isArray(d.meta.__notes)) d.meta.__notes.forEach(function (n) { add({ sec: 'Deal notes', title: nm[d.key], sub: 'Deal', text: txt(n && n.text) || txt(n), go: function () { window.hubShow('dealboard'); } }); }); }); } catch (e) {}
      Object.keys(D.notes || {}).forEach(function (key) { (D.notes[key] || []).forEach(function (n) { add({ sec: 'Deal notes', title: nm[key] || '(deal)', sub: 'Deal', text: txt(n && n.text) || txt(n), go: function () { window.hubShow('dealboard'); } }); }); });
      (D.manual || []).forEach(function (m) { add({ sec: 'Deal notes', title: m.name || '(no name)', sub: 'Deal', text: txt(m.notes), go: function () { window.hubShow('dealboard'); } }); });
    } catch (e) {}
    try { ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (t) { var ti = '#' + t.no + ' ' + (t.subject || ''); add({ sec: 'Ticket notes', title: ti, sub: 'Ticket description', text: txt(t.desc), go: function () { window.hubShow('tickets'); } }); (t.notes || []).forEach(function (n) { add({ sec: 'Ticket notes', title: ti, sub: 'Ticket note', text: txt(n && n.text), go: function () { window.hubShow('tickets'); } }); }); }); } catch (e) {}
    try { ((jg('followTasks_v1', {}) || {}).tasks || []).forEach(function (t) { add({ sec: 'Task notes', title: t.title || '(task)', sub: t.due || 'Task', text: txt(t.notes), go: function () { window.hubShow('tasks'); } }); }); } catch (e) {}
    try { window.hubLost.entries().list.forEach(function (e) { add({ sec: 'Lost deal notes', day: e.day, title: e.deal || '(no name)', sub: 'Lost deal' + (e.day ? ' · ' + e.day : ''), text: txt(e.notes), go: function () { window.hubShow('lost'); } }); add({ sec: 'Lost deal notes', day: e.day, title: e.deal || '(no name)', sub: 'Lost reason' + (e.day ? ' · ' + e.day : ''), text: txt(e.reason), go: function () { window.hubShow('lost'); } }); }); } catch (e) {}
    rows.sort(function (a, b) { return (b.day || '').localeCompare(a.day || ''); });
    return rows;
  }
  function rx(q) {   // literal phrase: case-insensitive, any run of spaces = one space, curly and straight quotes alike
    var s = String(q).trim().replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&').replace(/\s+/g, '\\s+').replace(/['\u2018\u2019]/g, "['\u2018\u2019]").replace(/["\u201c\u201d]/g, '["\u201c\u201d]');
    return new RegExp(s, 'ig');
  }
  function snip(t, m) {
    var i = m.index, a = Math.max(0, i - 70), b = Math.min(t.length, i + m[0].length + 90), re = rx(m[0]), s = t.slice(a, b), out = '', last = 0, x;
    while ((x = re.exec(s))) { out += esc(s.slice(last, x.index)) + '<mark>' + esc(x[0]) + '</mark>'; last = x.index + x[0].length; if (!x[0].length) break; }
    return (a ? '… ' : '') + out + esc(s.slice(last)) + (b < t.length ? ' …' : '');
  }
  function search(raw) {
    var q = String(raw || '').trim();
    if (q.length < 2) return { rows: [], html: '<div class="tc-note">Notes only – type at least 2 letters. Matches the exact words you type, anywhere inside a note.</div>' };
    var all = build(), re = rx(q), hit = [];
    all.forEach(function (r) { re.lastIndex = 0; var m = re.exec(r.text); if (m) { r.m = m; hit.push(r); } });
    var shown = hit.slice(0, MAXR), by = {};
    shown.forEach(function (r) { (by[r.sec] = by[r.sec] || []).push(r); });
    var head = '<div class="tc-note r332-n"><b>' + hit.length + '</b> note' + (hit.length === 1 ? '' : 's') + ' contain “' + esc(q) + '” (searched ' + all.length + ' notes)' + (hit.length > MAXR ? ' – showing the newest ' + MAXR : '') + '</div>';
    if (!hit.length) return { rows: [], html: head };
    var html = head + '<div class="gs-chips">' + Object.keys(by).map(function (k) { return '<button type="button" data-gj="' + esc(k) + '">' + esc(k) + ' ' + by[k].length + '</button>'; }).join('') + '</div>' +
      Object.keys(by).map(function (k) { return '<div class="tc-note gs-g" data-g="' + esc(k) + '" style="margin-top:8px"><b>' + esc(k) + '</b> (' + by[k].length + ')</div>' + by[k].map(function (r) { return '<div class="dl-li gs-r r332-r" data-i="' + shown.indexOf(r) + '" style="cursor:pointer"><b>' + esc(r.title) + '</b><i>' + esc(r.sub) + '</i><div class="r332-s">' + snip(r.text, r.m) + '</div></div>'; }).join(''); }).join('');
    return { rows: shown, html: html };
  }
  function bar() { var n = on(); return '<div class="tc-seg r332-bar"><button type="button" data-r332="1" class="' + (n ? 'on' : '') + '" aria-pressed="' + n + '">Notes only</button></div>'; }
  window.hubR332 = { on: on, toggle: toggle, search: search, bar: bar, build: build };
  if (!document.getElementById('r332css')) { var st = document.createElement('style'); st.id = 'r332css'; st.textContent = '.r332-bar{margin:8px 0 0;display:inline-flex}.r332-s{margin-top:4px;font-size:.88em;opacity:.85;white-space:normal;word-break:break-word}.r332-r mark{background:transparent;color:inherit;font-weight:700;text-shadow:0 0 10px currentColor;text-decoration:underline}.r332-n{margin-top:8px}'; document.head.appendChild(st); }
})();

;
// ===== Round 336: Daily shop tab. Six offers, rarities depend on the day, reset at 9:00 local time. Also crates for sale (Rare / Epic always, Legendary / Mythic only on some days, expensive). Separate from the crate odds and from the permanent shop list. =====
(function () {
  var W = window; if (W.hubR336d) return; var K = 'hub_r336_daily', RK = ['c', 'r', 'e', 'l', 'm'];
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RC = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  var PR = { c: 180, r: 650, e: 1900 }, CP = { r: 900, e: 2500, l: 10000, m: 20000 }, W8 = [55, 30, 15, 0, 0], SLOTS = 6, MUL = { c: 2, r: 5, e: 7 }, MIN = { c: 60, r: 150, e: 300 };   // R337: common = 2 average days of points, rare 5, epic 7; legendary and mythic things are crate only (the crates cost 10,000 / 20,000)
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rd() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function wr(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(now) { var d = new Date((now || Date.now()) - 9 * 3600000); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }   // the shop day starts at 9:00 local time
  function nextReset(now) { var d = new Date(now || Date.now()); d.setHours(9, 0, 0, 0); if (d.getTime() <= (now || Date.now())) d.setDate(d.getDate() + 1); return d.getTime(); }
  function hsh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function items() { try { return W.hubR312.items || []; } catch (e) { return []; } }
  var avC = null, avAt = 0;
  function avgDay() {   // average points of a day with entries over the last 30 days before today (stable through the whole shop day)
    if (avC !== null && Date.now() - avAt < 600000) return avC;
    var t = 0, n = 0; try { var f = document.getElementById('fDay'), w = f && f.contentWindow, r3 = w && w.__r300, ds = w && (w.days || w.eval('typeof days !== "undefined" ? days : null')), today = dayKey(), c = new Date(); if (r3 && ds) for (var i = 1; i <= 30; i++) { c = new Date(Date.now() - (i + 0) * 86400000); var k = c.getFullYear() + '-' + pad(c.getMonth() + 1) + '-' + pad(c.getDate()); if (k >= today || !ds[k]) continue; var p = (r3.dayInfo(k).pts || 0); if (p > 0) { t += p; n++; } } } catch (e) {}
    avC = n ? t / n : 0; avAt = Date.now(); return avC;
  }
  function priceFor(r) { var a = avgDay(); return a > 0 ? Math.max(MIN[r], Math.round(a * MUL[r] / 10) * 10) : PR[r]; }
  function crateFor(k) { if (k === 'l' || k === 'm') return CP[k]; var a = avgDay(); return a > 0 ? Math.max(k === 'r' ? 400 : 1200, Math.round(a * (k === 'r' ? 4 : 9) / 10) * 10) : CP[k]; }
  function offers(key) {   // same list for the whole shop day, on every device (seeded by the day key); owned items are skipped at draw time
    var R = rng(hsh('daily|' + key)), all = items().filter(function (i) { return i.s !== 'thm' && i.s !== 'abl' && !i.earn && !i.seas && !i.crate && (i.r === 'c' || i.r === 'r' || i.r === 'e'); }), out = [], used = {};
    for (var n = 0; n < SLOTS; n++) {
      var x = R() * 100, r = 'c', a = 0; for (var j = 0; j < 3; j++) { a += W8[j]; if (x < a) { r = RK[j]; break; } }
      var pool = [], rr = RK.indexOf(r); for (var t = rr; t >= 0 && !pool.length; t--) pool = all.filter(function (i) { return i.r === RK[t] && !used[i.id]; });
      if (!pool.length) continue; var it = pool[Math.floor(R() * pool.length)]; used[it.id] = 1; out.push({ id: it.id, r: it.r, p: priceFor(it.r) });
    }
    var cr = [{ k: 'r', p: crateFor('r'), lim: 0 }, { k: 'e', p: crateFor('e'), lim: 0 }]; if (R() < 0.35) cr.push({ k: 'l', p: CP.l, lim: 1 }); if (R() < 0.10) cr.push({ k: 'm', p: CP.m, lim: 1 });
    return { items: out, crates: cr };
  }
  function state() { var o = rd(), k = dayKey(); if (o.day !== k) o = { day: k, b: {}, c: {} }; o.b = o.b || {}; o.c = o.c || {}; return o; }
  function buyItem(id) {
    var o = state(), of = offers(o.day), q = of.items.filter(function (x) { return x.id === id; })[0], h = W.hubR312; if (!q || o.b[id] || h.shop().own[id]) return false;
    if (!h.spend(q.p)) return false; h.grant(id); o.b[id] = 1; wr(o); return true;
  }
  function buyCrate(k) {
    var o = state(), of = offers(o.day), q = of.crates.filter(function (x) { return x.k === k; })[0], h = W.hubR312, cr = W.hubR312crates; if (!q || !cr || !cr.give) return false;
    if (q.lim && o.c[k]) return false; if (!h.spend(q.p)) return false; cr.give(k); o.c[k] = (o.c[k] || 0) + 1; wr(o); return true;
  }
  function left() { var m = Math.max(0, nextReset() - Date.now()), h = Math.floor(m / 3600000), mi = Math.floor(m % 3600000 / 60000); return h + ' h ' + mi + ' min'; }
  function html() {
    var o = state(), of = offers(o.day), h = W.hubR312, bal = h.balance(), s = h.shop(), BY = h.byId;
    var g = '<div class="r312-dw" style="display:block;width:100%;grid-column:1/-1"><div class="r312-l" style="margin:0 0 10px">Daily shop: new stock every day at 9:00 (next in ' + left() + '). Prices follow your average day. Legendary and mythic things come from crates only.</div><div class="r312-cg">';
    of.items.forEach(function (q) {
      var i = BY[q.id]; if (!i) return; var own = !!s.own[i.id], rc = RC[i.r], cv = i.s !== 'ttl' && (i.c || i.s === 'thm');
      g += '<div class="r312-c r312-k r118-box" style="--rc:' + rc + '" title="' + esc(i.lore || '') + '">' + h.vis(i) + '<div class="r312-t"><b>' + esc(i.n) + '</b></div><div class="r312-r">' + RN[i.r] + '</div><div class="r312-a">' +
        (own ? '<span class="r312-lock">Owned</span>' : '<button class="r312-b r312-pr" data-a="dl_item" data-i="' + i.id + '"' + (bal < q.p ? ' disabled' : '') + '>' + q.p + ' pts</button>' + (cv ? '<button class="r312-b" data-a="pv" data-i="' + i.id + '">View</button>' : '')) + '</div></div>';
    });
    of.crates.forEach(function (q) {
      var sold = q.lim && o.c[q.k];
      g += '<div class="r312-c r312-k r118-box" style="--rc:' + RC[q.k] + '"><div class="r312-v' + (q.k === 'l' ? ' fx l a1' : q.k === 'm' ? ' fx m a0' : '') + '" style="--c:' + RC[q.k] + '"><span class="r312-crb"></span></div><div class="r312-t"><b>' + RN[q.k] + ' crate</b>' + (q.lim ? '<em>Today only, 1 per day</em>' : '') + '</div><div class="r312-r">Crate</div><div class="r312-a">' +
        (sold ? '<span class="r312-lock">Sold today</span>' : '<button class="r312-b" data-a="dl_crate" data-i="' + q.k + '"' + (bal < q.p ? ' disabled' : '') + '>' + q.p + ' pts</button>') + '</div></div>';
    });
    return g + '</div></div>';
  }
  function act(a, i) { if (a === 'dl_item') return buyItem(i); if (a === 'dl_crate') return buyCrate(i); return false; }
  W.hubR336d = { html: html, act: act, offers: offers, dayKey: dayKey, nextReset: nextReset, state: state, price: PR, crates: CP, avg: avgDay, priceFor: priceFor, crateFor: crateFor };
})();

;
// ===== Round 341: "Sky" tab in the shop. Singularity (an hour with 3x the goal collapses the moon into a black hole; the day gets a badge), Day replay (any day as a 30 s film with a slider), Expedition (send a rocket away for 30 min, costs 50 shop points, loot depends on the entries made meanwhile). =====
(function () {
  var W = window, D = document; if (W.hubR341) return; var KE = 'hub_r341_exp', KS = 'hub_r341_sing';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rd(k, d) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : d; } catch (e) { return d; } }
  function wr(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fr() { try { var f = D.getElementById('fDay'); return f && f.contentWindow; } catch (e) { return null; } }
  function goal() { try { return Math.max(0, parseInt(localStorage.getItem('hub_r215_goal'), 10) || 0); } catch (e) { return 0; } }
  function info(k) { try { var w = fr(); return w && w.__r300 ? w.__r300.dayInfo(k) : null; } catch (e) { return null; } }
  function dayKeys() { try { var w = fr(), ds = w && (w.days || w.eval('typeof days !== "undefined" ? days : null')); return Object.keys(ds || {}).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort().reverse(); } catch (e) { return []; } }
  function hoursOf(k) { var i = info(k), o = []; if (!i) return o; Object.keys(i.hours).sort().forEach(function (hk) { var h = i.hours[hk]; if (h && h.n > 0) o.push({ hk: hk, n: h.n }); }); return o; }
  // Singularity: hours of a day that reached 3 x the goal (the goal must be set)
  function sing(k) { var g = goal(); if (g < 1) return []; return hoursOf(k).filter(function (h) { return h.n >= 3 * g; }).map(function (h) { return h.hk; }); }
  function hl(hk) { var m = /(\d{1,2})/.exec(hk); return m ? pad(+m[1]) + ':00' : hk; }
  function hnum(hk) { var m = /(\d{1,2})/.exec(hk); return m ? +m[1] : 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hsh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // ---- drawing helpers shared by the live collapse and the replay
  function blackHole(c, x, y, R, f, now) {   // f 0..1: how far the moon has collapsed
    var r = R * (1 - 0.82 * f), rg = R * (0.9 + 0.7 * f);
    c.save(); c.translate(x, y);
    var g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, rg * 2.4); g.addColorStop(0, 'rgba(0,0,0,' + (0.9 * f) + ')'); g.addColorStop(0.3, 'rgba(255,170,90,' + (0.5 * f) + ')'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rg * 2.4, 0, 6.283); c.fill();
    if (r > 1) { c.fillStyle = '#000'; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill(); }
    c.rotate(now / 420); c.lineWidth = 2 + 3 * f; c.shadowColor = 'rgba(255,160,70,1)'; c.shadowBlur = 16; c.strokeStyle = 'rgba(255,200,130,' + (0.35 + 0.5 * f) + ')'; c.beginPath(); c.ellipse(0, 0, rg * 1.5, rg * 0.5, 0, 0, 6.283); c.stroke(); c.rotate(1.1); c.strokeStyle = 'rgba(255,120,60,' + (0.3 + 0.4 * f) + ')'; c.beginPath(); c.ellipse(0, 0, rg * 1.2, rg * 0.38, 0, 0, 6.283); c.stroke(); c.restore();
  }
  function moon(c, x, y, R, f) {
    if (f >= 0.98) return; c.save(); c.globalAlpha = 1 - f; c.translate(x, y); var g = c.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R); g.addColorStop(0, '#e9e9ef'); g.addColorStop(1, '#6e6e7c'); c.shadowColor = 'rgba(200,210,255,.6)'; c.shadowBlur = 30; c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * (1 - 0.7 * f), 0, 6.283); c.fill(); c.restore();
  }
  // ---- live collapse (once per day, when an hour reaches 3 x goal)
  var live = null, lcv = null;
  function moonRect() {
    try { var f = D.getElementById('fDay'), fr0 = f && f.getBoundingClientRect(), cw = f && f.contentDocument && f.contentDocument.getElementById('countdownWrap'); if (cw && fr0) { var r = cw.getBoundingClientRect(); if (r.width > 10 && r.bottom > 0 && r.top < innerHeight) return { x: r.left + fr0.left + r.width / 2, y: r.top + fr0.top + r.height / 2, R: Math.min(r.width, r.height) / 2 }; } } catch (e) {}
    var m = D.getElementById('r191Moon'); if (m) { var q = m.getBoundingClientRect(); if (q.width > 10) return { x: q.left + q.width / 2, y: q.top + q.height / 2, R: Math.min(q.width, q.height) / 2 }; }
    return { x: innerWidth / 2, y: Math.min(220, innerHeight / 3), R: 70 };
  }
  function playLive() {
    if (live) return; var cv = D.createElement('canvas'); cv.id = 'r341Live'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9'; cv.width = innerWidth; cv.height = innerHeight; D.body.appendChild(cv); lcv = cv; var c = cv.getContext('2d'), t0 = performance.now(), mr = moonRect(); live = true;
    (function fr1(now) { var t = (now - t0) / 7000; c.clearRect(0, 0, cv.width, cv.height); if (t >= 1) { cv.remove(); lcv = null; live = null; return; } var f = t < 0.35 ? t / 0.35 : t > 0.8 ? Math.max(0, (1 - t) / 0.2) : 1; mr = moonRect(); moon(c, mr.x, mr.y, mr.R, Math.min(1, f)); blackHole(c, mr.x, mr.y, mr.R, f, now); requestAnimationFrame(fr1); })(t0);
  }
  function liveCheck() { try { var k = today(), s = rd(KS, {}); if (s[k] || !sing(k).length) return; s[k] = 1; wr(KS, s); playLive(); } catch (e) {} }
  setInterval(liveCheck, 6000);
  // ---- Day replay overlay
  var ov = null, rp = null;
  function build(k) {
    var hs = hoursOf(k); if (!hs.length) return null; var g = goal(), first = hnum(hs[0].hk), last = hnum(hs[hs.length - 1].hk), span = Math.max(1, last - first + 1), ev = [], R = rng(hsh('replay' + k)), sg = {}; sing(k).forEach(function (h) { sg[hnum(h)] = 1; });
    hs.forEach(function (h) { var hn = hnum(h.hk), cap = Math.min(h.n, 60); for (var i = 0; i < cap; i++) ev.push({ t: ((hn - first) + (i + 0.5) / cap) / span, x: R(), h: hn }); });
    return { k: k, hs: hs, first: first, last: last, span: span, ev: ev, g: g, sg: sg, max: Math.max.apply(null, hs.map(function (h) { return h.n; })), sh: [0, 1, 2, 3, 4, 5, 6].map(function () { return { t: R(), x: R(), y: R() * 0.5 }; }) };
  }
  function frame(c, w, h, t, d, now) {   // t 0..1
    c.clearRect(0, 0, w, h); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); var r = rng(7); for (var i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.6) + ')'; c.fillRect(r() * w, r() * h * 0.8, 1.4, 1.4); }
    var mx = w / 2, my = h * 0.36, MR = Math.min(w, h) * 0.17, hn = d.first + Math.min(d.span - 1, Math.floor(t * d.span)), f = 0;
    d.hs.forEach(function (x) { var q = hnum(x.hk); if (d.sg[q]) { var a = (q - d.first) / d.span, b = (q - d.first + 1) / d.span; if (t >= a) f = Math.max(f, t < b ? Math.min(1, (t - a) / (b - a) * 3) : Math.max(0, 1 - (t - b) * d.span * 0.6)); } });
    moon(c, mx, my, MR, f); if (f > 0) blackHole(c, mx, my, MR, f, now);
    var FL = 0.045; d.ev.forEach(function (e) { var u = (t - e.t) / FL; if (u < 0 || u > 1.25) return; var sx = w * (0.15 + 0.7 * e.x), sy = h * 0.8, p = Math.min(1, u), x = sx + (mx - sx) * p, y = sy + (my - sy) * p; if (u <= 1) { c.save(); c.translate(x, y); c.rotate(Math.atan2(my - sy, mx - sx) + Math.PI / 2); c.shadowColor = 'rgba(255,170,80,.9)'; c.shadowBlur = 10; c.fillStyle = '#e8e8f0'; c.beginPath(); c.moveTo(0, -9); c.lineTo(5, 6); c.lineTo(-5, 6); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,150,60,.9)'; c.beginPath(); c.moveTo(-3, 6); c.lineTo(3, 6); c.lineTo(0, 6 + 8 + 4 * Math.sin(now / 50)); c.fill(); c.restore(); } else { var a = 1 - (u - 1) / 0.25; c.strokeStyle = 'rgba(255,220,160,' + a + ')'; c.lineWidth = 2; c.beginPath(); c.arc(mx, my, MR * (1 + (u - 1) * 1.2), 0, 6.283); c.stroke(); } });
    d.hs.forEach(function (x, i) { if (d.g > 0 && x.n >= d.g) { var s = d.sh[i % d.sh.length], a = (hnum(x.hk) - d.first + 0.2) / d.span, u = (t - a) / 0.06; if (u > 0 && u < 1) { c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * (0.2 + s.x * 0.7) - u * 120, h * s.y * 0.8 + u * 60); c.lineTo(w * (0.2 + s.x * 0.7) - u * 120 + 50, h * s.y * 0.8 + u * 60 - 25); c.stroke(); } } });
    var bx = w * 0.08, bw = w * 0.84, by = h * 0.86, bh = h * 0.1, n = d.span, cw = bw / n; for (var j = 0; j < n; j++) { var q = d.first + j, row = d.hs.filter(function (z) { return hnum(z.hk) === q; })[0], v = row ? row.n : 0, tt = (j + 1) / n, show = Math.max(0, Math.min(1, (t - j / n) / (1 / n))); c.fillStyle = d.sg[q] ? 'rgba(255,170,90,.9)' : 'rgba(180,200,255,.75)'; var bh2 = bh * (v / d.max) * show; c.fillRect(bx + j * cw + cw * 0.15, by + bh - bh2, cw * 0.7, bh2); }
    c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '600 ' + Math.round(Math.min(w, h) * 0.04) + 'px Sora,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(d.k + '  ' + pad(hn) + ':00' + (f > 0.5 ? '  Singularity' : ''), w / 2, h * 0.1);
  }
  function openReplay(k) {
    var d = build(k); if (!d) return; closeReplay(); ov = D.createElement('div'); ov.id = 'r341Rp'; ov.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#000;display:flex;flex-direction:column';
    ov.innerHTML = '<canvas style="flex:1;min-height:0;width:100%"></canvas><div style="display:flex;gap:10px;align-items:center;padding:10px 14px calc(14px + env(safe-area-inset-bottom));"><button type="button" data-p="1" style="min-width:72px;height:38px;border-radius:12px;background:#0a0a0a;color:#fff;border:0;box-shadow:0 0 12px rgba(255,255,255,.18)">Pause</button><input type="range" min="0" max="1000" value="0" style="flex:1;accent-color:#ff8c28"><button type="button" data-x="1" style="min-width:72px;height:38px;border-radius:12px;background:#0a0a0a;color:#fff;border:0;box-shadow:0 0 12px rgba(255,255,255,.18)">Close</button></div>';
    D.body.appendChild(ov); var cv = ov.querySelector('canvas'), sl = ov.querySelector('input'), pb = ov.querySelector('[data-p]'), c = cv.getContext('2d'); rp = { d: d, t: 0, play: true, last: performance.now(), raf: 0 };
    function fit() { var r = cv.getBoundingClientRect(), q = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(r.width * q); cv.height = Math.round(r.height * q); c.setTransform(q, 0, 0, q, 0, 0); cv._w = r.width; cv._h = r.height; } fit(); rp.fit = fit; W.addEventListener('resize', fit);
    sl.addEventListener('input', function () { rp.t = sl.value / 1000; rp.play = false; pb.textContent = 'Play'; });
    pb.addEventListener('click', function () { if (rp.t >= 1) rp.t = 0; rp.play = !rp.play; pb.textContent = rp.play ? 'Pause' : 'Play'; });
    ov.querySelector('[data-x]').addEventListener('click', closeReplay);
    (function loop(now) { if (!rp) return; if (rp.play) { rp.t += (now - rp.last) / 30000; if (rp.t >= 1) { rp.t = 1; rp.play = false; pb.textContent = 'Play'; } } rp.last = now; sl.value = Math.round(rp.t * 1000); frame(c, cv._w, cv._h, rp.t, rp.d, now); rp.raf = requestAnimationFrame(loop); })(performance.now());
  }
  function closeReplay() { if (rp) { cancelAnimationFrame(rp.raf); W.removeEventListener('resize', rp.fit); } rp = null; if (ov) ov.remove(); ov = null; }
  // ---- Expedition
  var EXP_MS = 30 * 60000, EXP_COST = 50;
  function total(k) { var i = info(k); return i ? i.n : 0; }
  function expState() { return rd(KE, {}); }
  function expStart() { var s = expState(); if (s.on) return false; try { if (!W.hubR312 || !W.hubR312.spend || !W.hubR312.spend(EXP_COST)) return false; } catch (e) { return false; } wr(KE, { on: 1, t: Date.now(), n0: total(today()), day: today() }); return true; }
  function expCollect() {
    var s = expState(); if (!s.on || Date.now() - s.t < EXP_MS) return null; var diff = Math.max(0, total(s.day) - s.n0), pts = 30 + 8 * Math.min(diff, 21), crate = diff >= 20 ? 'e' : diff >= 10 ? 'r' : '';
    try { W.hubR312.spend(-pts); if (crate && W.hubR312crates) W.hubR312crates.give(crate); } catch (e) {} var o = { on: 0, last: { pts: pts, crate: crate, n: diff, t: Date.now() } }; wr(KE, o); return o.last;
  }
  function mm(ms) { var m = Math.max(0, Math.ceil(ms / 60000)); return m + ' min'; }
  // ---- tab
  var RC = 'border-radius:16px;padding:14px;background:#050505;box-shadow:0 0 16px rgba(255,255,255,.07);margin:0 0 12px';
  function html() {
    var h = '<div style="padding:4px 2px 16px;display:grid;gap:12px">', s = expState(), left = s.on ? Math.max(0, EXP_MS - (Date.now() - s.t)) : 0;
    h += '<div style="' + RC + '"><b>Expedition</b><div style="opacity:.75;margin:6px 0 10px">Send a rocket away for 30 minutes (' + EXP_COST + ' points). It comes back with loot that depends on the entries you make meanwhile: 30 points + 8 per entry (up to 21), a Rare crate at 10 entries, an Epic crate at 20.</div>';
    if (s.on && left > 0) h += '<div>Rocket away, back in ' + mm(left) + '.</div>'; else if (s.on) h += '<button class="r312-b" data-a="rp_collect">Collect loot</button>'; else { h += '<button class="r312-b" data-a="rp_exp">Send rocket (' + EXP_COST + ' points)</button>'; if (s.last) h += '<div style="opacity:.75;margin-top:8px">Last trip: ' + s.last.n + ' entries, +' + s.last.pts + ' points' + (s.last.crate ? ', ' + (s.last.crate === 'e' ? 'Epic' : 'Rare') + ' crate' : '') + '.</div>'; }
    h += '</div><div style="' + RC + '"><b>Days</b><div style="opacity:.75;margin:6px 0 10px">Replay a day as a 30 s film. A Singularity badge marks a day where an hour reached 3 times the goal' + (goal() < 1 ? ' (set an hourly goal first).' : '.') + '</div>';
    var ks = dayKeys().slice(0, 21), any = 0; ks.forEach(function (k) { var i = info(k); if (!i || !i.n) return; any = 1; var sg = sing(k).length; h += '<div style="display:flex;align-items:center;gap:10px;padding:6px 0"><span style="flex:1">' + esc(k) + ' · ' + i.n + ' entries' + (sg ? ' <span style="color:#ffb43a;border:1px solid #ffb43a;border-radius:10px;padding:1px 8px;margin-left:6px;font-size:.85em">Singularity' + (sg > 1 ? ' x' + sg : '') + '</span>' : '') + '</span><button class="r312-b" data-a="rp_play" data-i="' + esc(k) + '">Replay</button></div>'; });
    if (!any) h += '<div style="opacity:.6">No days with entries yet.</div>'; return h + '</div></div>';
  }
  function act(a, i) { if (a === 'rp_play') openReplay(i); else if (a === 'rp_exp') expStart(); else if (a === 'rp_collect') { var r = expCollect(); if (r) { try { W.hubR341.lastLoot = r; } catch (e) {} } } }

  // ---- Raid defence (R341): every goal hour reached sends a wave of n + n x n hostile rocks and ships at the moon (n = goals reached that day, at most 40 at once). Destroy them by tapping / clicking them or by hitting them with the flying asteroid. No penalty; each kill pays shop points.
  var KR = 'hub_r341_raid', rcv = null, rcx = null, foes = [], rraf = 0, bursts = [], rewardAcc = 0, hostile = { sent: 0, killed: 0, hit: 0 };
  function raidSize(n) { return Math.min(40, n + n * n); }
  function ensureR() { if (rcv) return; rcv = D.createElement('canvas'); rcv.id = 'r341Raid'; rcv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9'; D.body.appendChild(rcv); rcx = rcv.getContext('2d'); rsz(); W.addEventListener('resize', rsz); }
  function rsz() { if (!rcv) return; var d = Math.min(2, W.devicePixelRatio || 1); rcv.width = Math.round(innerWidth * d); rcv.height = Math.round(innerHeight * d); rcx.setTransform(d, 0, 0, d, 0, 0); }
  function startRaid(n) {
    var cnt = raidSize(n), R = rng(hsh('raid' + today() + n)); ensureR(); var shipsN = Math.floor(cnt / 2);
    for (var i = 0; i < cnt; i++) { var side = Math.floor(R() * 3), x = side === 0 ? -30 : side === 1 ? innerWidth + 30 : R() * innerWidth, y = side === 2 ? innerHeight + 30 : R() * innerHeight * 0.9, ship = i < shipsN; foes.push({ x: x, y: y, ship: ship, sp: (ship ? 55 : 38) + R() * 25, ph: R() * 6.28, rot: R() * 6.28, delay: i * 350, hp: 1, stop: ship ? 150 + R() * 60 : 0, shot: 0, born: performance.now() }); }
    hostile.sent += cnt; if (!rraf) rraf = requestAnimationFrame(rloop);
  }
  function kill(f, now) { if (f.dead) return; f.dead = 1; hostile.killed++; bursts.push({ x: f.x, y: f.y, t: now || performance.now(), ship: f.ship }); rewardAcc += f.ship ? 3 : 2; if (!foes.some(function (q) { return !q.dead && !q.gone; })) rewardAcc += 5; }   // clearing a whole wave: +5
  function payout() { var n = Math.floor(rewardAcc); if (n > 0) { rewardAcc -= n; try { W.hubR312 && W.hubR312.spend(-n); } catch (e) {} } }
  function rloop(now) {
    rraf = 0; if (!rcx) return; rcx.clearRect(0, 0, innerWidth, innerHeight); var mr = moonRect(), ab = null; try { ab = W.hubR269a && W.hubR269a.b && W.hubR269a.b(); if (ab && ab.mode !== 'fly') ab = null; } catch (e) { ab = null; }
    foes.forEach(function (f) {
      if (f.dead || f.gone) return; if (now - f.born < f.delay) return; var dx = mr.x - f.x, dy = mr.y - f.y, d = Math.hypot(dx, dy) || 1, dt = 0.016;
      if (!(f.ship && d < f.stop + mr.R)) { f.x += dx / d * f.sp * dt; f.y += dy / d * f.sp * dt; } else if (now - f.shot > 1400) { f.shot = now; bursts.push({ x: f.x + dx / d * 20, y: f.y + dy / d * 20, t: now, bolt: { tx: mr.x, ty: mr.y } }); }
      f.rot += dt * (f.ship ? 0 : 1.5);
      if (d < mr.R * 0.9) { f.gone = 1; hostile.hit++; bursts.push({ x: f.x, y: f.y, t: now, hitMoon: 1 }); if (!foes.some(function (q) { return !q.dead && !q.gone; })) rewardAcc += 5; return; }
      if (ab && Math.hypot(ab.x - f.x, ab.y - f.y) < (ab.rr || 14) + 16) kill(f, now);
      var c = rcx; c.save(); c.translate(f.x, f.y); c.shadowColor = 'rgba(255,60,70,.9)'; c.shadowBlur = 14;
      if (f.ship) { c.rotate(Math.atan2(dy, dx)); c.fillStyle = '#12090a'; c.strokeStyle = 'rgba(255,70,80,.95)'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -10); c.lineTo(-5, 0); c.lineTo(-10, 10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,70,80,.95)'; c.beginPath(); c.arc(4, 0, 2.4, 0, 6.283); c.fill(); }
      else { c.rotate(f.rot); c.fillStyle = '#1a1010'; c.strokeStyle = 'rgba(255,90,70,.9)'; c.lineWidth = 2; c.beginPath(); for (var k = 0; k < 9; k++) { var a = k / 9 * 6.283, r = 11 + ((k * 7 + Math.round(f.ph * 3)) % 5); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
      c.restore();
    });
    bursts = bursts.filter(function (b) { var u = (now - b.t) / (b.bolt ? 350 : 500); if (u >= 1) return false; var c = rcx; c.save(); if (b.bolt) { c.strokeStyle = 'rgba(255,80,90,' + (1 - u) + ')'; c.lineWidth = 3; c.shadowColor = 'rgba(255,60,70,1)'; c.shadowBlur = 10; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + (b.bolt.tx - b.x) * u * 0.5, b.y + (b.bolt.ty - b.y) * u * 0.5); c.stroke(); } else { c.strokeStyle = (b.hitMoon ? 'rgba(255,200,120,' : 'rgba(255,255,255,') + (1 - u) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 6 + u * (b.ship ? 40 : 28), 0, 6.283); c.stroke(); } c.restore(); return true; });
    foes = foes.filter(function (f) { return !f.dead && !f.gone; }); payout();
    if (foes.length || bursts.length) rraf = requestAnimationFrame(rloop); else rcx.clearRect(0, 0, innerWidth, innerHeight);
  }
  function foeAt(x, y) { var best = null, bd = 30; foes.forEach(function (f) { if (f.dead || f.gone) return; var d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } }); return best; }
  function raidHit(e, off) { if (!foes.length) return false; var f = foeAt(e.clientX + off[0], e.clientY + off[1]); if (!f) return false; kill(f); e.stopPropagation(); e.preventDefault(); if (!rraf) rraf = requestAnimationFrame(rloop); return true; }
  function wireRaid(doc) { if (doc.__r341r) return; doc.__r341r = 1; doc.addEventListener('pointerdown', function (e) { var o = [0, 0]; try { var fe = doc.defaultView.frameElement; if (fe) { var r = fe.getBoundingClientRect(); o = [r.left, r.top]; } } catch (x) {} raidHit(e, o); }, true); }
  function wireRaids() { wireRaid(D); try { [].forEach.call(D.querySelectorAll('iframe'), function (f) { try { if (f.contentDocument && f.contentDocument.body) wireRaid(f.contentDocument); } catch (e) {} }); } catch (e) {} }
  wireRaids(); setInterval(wireRaids, 2000);
  function raidCheck() {   // a new goal hour today = a new wave
    try { var k = today(), i = info(k); if (!i) return; var n = i.goal | 0, s = rd(KR, {}); if (s.day !== k) s = { day: k, n: 0 }; if (n > s.n) { s.n = n; wr(KR, s); startRaid(n); } else if (s.day !== (rd(KR, {}).day)) wr(KR, s); } catch (e) {}
  }
  setInterval(raidCheck, 4000);
    W.hubR341 = { raid: startRaid, raidSize: raidSize, foes: function () { return foes; }, kill: kill, raidStats: function () { return hostile; }, raidCheck: raidCheck, html: html, act: act, sing: sing, hours: hoursOf, replay: openReplay, closeReplay: closeReplay, live: playLive, liveCheck: liveCheck, expStart: expStart, expCollect: expCollect, expState: expState, replayState: function () { return rp; }, build: build };
})();

;
// ===== Round 343: three mythic items (crate only, also in the shop list). R9 Pulsar (asteroid look): the asteroid beats like a heart, faster with more entries in the latest hour, every beat sends a shock ring. R14 Seed moonlet: the first moonlet carries a seed that grows one branch of light per goal hour today. R15 Mirror gate: portals show the mirrored sky and moon inside the ring (drawn in script-120, flag = equipped item in slot gate). =====
(function () {
  var W = window, D = document; if (W.hubR343m) return;
  var ITEMS = [
    { id: 'my_pulsar', s: 'ast', n: 'Pulsar', r: 'm', crate: 1, c: [255, 64, 110], lore: 'A heartbeat in rock. The more you add, the faster it beats.' },
    { id: 'my_seed', s: 'mlt', n: 'Seed moonlet', r: 'm', crate: 1, t: 'Seed moonlet', lore: 'It starts as a seed and grows a branch of light for every goal hour.' },
    { id: 'my_mirror', s: 'gate', n: 'Mirror gate', r: 'm', crate: 1, t: 'Mirror gate', lore: 'Portals show the reflected sky and moon.' }];
  function H() { return W.hubR312; }
  function reg() { var h = H(), cr = W.hubR312crates; if (!h || !cr || !cr.items) return setTimeout(reg, 400); try { h.addItems(ITEMS); } catch (e) {} ITEMS.forEach(function (i) { if (!cr.items.some(function (q) { return q.id === i.id; })) cr.items.push(h.byId[i.id] || i); }); }
  reg();
  function eq(slot) { try { return H() ? H().eqId(slot) : null; } catch (e) { return null; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fw() { try { var f = D.getElementById('fDay'); return f && f.contentWindow; } catch (e) { return null; } }
  function info() { try { var w = fw(); return w && w.__r300 ? w.__r300.dayInfo(today()) : null; } catch (e) { return null; } }
  function latestN() { var i = info(), best = '', n = 0; if (!i || !i.hours) return 0; Object.keys(i.hours).forEach(function (hk) { var h = i.hours[hk]; if (h && h.n > 0 && hk >= best) { best = hk; n = h.n; } }); return n; }
  function bpm() { return Math.max(40, Math.min(150, 40 + 8 * latestN())); }
  function goals() { var i = info(); return i && i.goal ? Math.min(12, i.goal | 0) : 0; }
  function rects(sel, one) {
    var out = [], docs = [[D, 0, 0]]; try { var f = D.getElementById('fDay'), r = f.getBoundingClientRect(); if (f.contentDocument) docs.push([f.contentDocument, r.left, r.top]); } catch (e) {}
    docs.forEach(function (d) { if (one && out.length) return; try { [].forEach.call(d[0].querySelectorAll(sel), function (el) { if (one && out.length) return; var q = el.getBoundingClientRect(); if (q.width > 4 && q.height > 4) out.push({ x: d[1] + q.left + q.width / 2, y: d[2] + q.top + q.height / 2, r: Math.min(q.width, q.height) / 2 }); }); } catch (e) {} });
    return out;
  }
  var cv = null, cx = null, raf = 0, rings = [], lastBeat = -1;
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r343Fx'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(); W.addEventListener('resize', sz); }
  function sz() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function frame(now) {
    raf = 0; var pu = eq('ast') === 'my_pulsar', sd = eq('mlt') === 'my_seed'; if (!pu && !sd) { if (cx) cx.clearRect(0, 0, innerWidth, innerHeight); return; }
    cx.clearRect(0, 0, innerWidth, innerHeight);
    if (pu) { var a = rects('#r269Ast', 1)[0]; if (a) {
      var n = latestN(), per = 60000 / bpm(), beat = Math.floor(now / per), ph = (now % per) / per; if (beat !== lastBeat) { lastBeat = beat; rings.push({ t: now, w: 46 + n * 3 }, { t: now + 150, w: 30 + n * 2 }); if (rings.length > 8) rings.splice(0, rings.length - 8); }
      var p1 = Math.max(0, 1 - ph * 3), p2 = Math.max(0, 1 - Math.abs(ph - 0.22) * 9), pl = Math.max(p1, p2 * 0.7), r0 = Math.max(12, a.r * 0.6), g = cx.createRadialGradient(a.x, a.y, 0, a.x, a.y, r0 * (2 + pl * 1.2)); g.addColorStop(0, 'rgba(255,64,110,' + (0.25 + 0.5 * pl) + ')'); g.addColorStop(1, 'rgba(255,64,110,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(a.x, a.y, r0 * (2 + pl * 1.2), 0, 6.283); cx.fill();
      rings = rings.filter(function (q) { var f = (now - q.t) / 900; if (f < 0) return true; if (f >= 1) return false; cx.strokeStyle = 'rgba(255,90,130,' + 0.6 * (1 - f) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(a.x, a.y, r0 + q.w * f, 0, 6.283); cx.stroke(); return true; }); } }
    if (sd) { var m = rects('.r270-ml', 1)[0]; if (m) { var n2 = goals(), tl = 10 + 3 * n2, gl = 0.75 + 0.25 * Math.sin(now / 500);
      cx.save(); cx.translate(m.x, m.y - m.r * 0.2); cx.lineCap = 'round'; cx.strokeStyle = 'rgba(255,236,150,' + 0.9 * gl + ')'; cx.shadowColor = 'rgba(255,236,150,.9)'; cx.shadowBlur = 8; cx.lineWidth = 1.6;
      if (n2) { cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -tl); cx.stroke(); }
      for (var j = 0; j < n2; j++) { var t = (j + 1) / (n2 + 1), y = -tl * t, sg = j % 2 ? 1 : -1, L = 8 + (n2 - j) * 0.4; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(sg * L * 0.77, y - L * 0.64); cx.stroke(); cx.fillStyle = 'rgba(255,248,200,' + gl + ')'; cx.beginPath(); cx.arc(sg * L * 0.77, y - L * 0.64, 1.6, 0, 6.283); cx.fill(); }
      cx.fillStyle = 'rgba(255,248,200,' + gl + ')'; cx.beginPath(); cx.arc(0, 0, 3 + (n2 ? 0 : 1), 0, 6.283); cx.fill(); cx.restore(); } }
    raf = requestAnimationFrame(frame);
  }
  function kick() { if ((eq('ast') === 'my_pulsar' || eq('mlt') === 'my_seed') && !raf) { ensure(); raf = requestAnimationFrame(frame); } }
  setInterval(kick, 1200); setTimeout(kick, 2500);
  W.hubR343m = { items: ITEMS, bpm: bpm, latest: latestN, goals: goals, kick: kick, rings: function () { return rings; }, seedAt: function () { return rects('.r270-ml', 1)[0] || null; }, astAt: function () { return rects('#r269Ast', 1)[0] || null; }, running: function () { return !!raf; } };
})();

;
// ===== R346: PC only. Marks the hub page when the window is a PC window of 820 px or less (html.r346pc), so the Quick Add sheet keeps its normal side size. Phones are never marked. =====
(function () {
  'use strict';
  if (window.__r346h) return; window.__r346h = true;
  function pcNarrow() {
    if (window.innerWidth > 820) return false;
    try { var f = localStorage.getItem('hub_phone_force'); if (f === '1') return false; if (f === '0') return true; } catch (e) {}
    try { if (matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || '')) return false; } catch (e) {}
    return true;
  }
  function sync() { var on = pcNarrow(), c = document.documentElement.classList; if (c.contains('r346pc') !== on) c.toggle('r346pc', on); }
  sync(); window.addEventListener('resize', sync); setInterval(sync, 1000);
  window.hubR346 = { pc: pcNarrow, sync: sync };
})();

;
// ===== R347 (stage 1): card press feedback (19), saved-setting tick (24), moving menu glow (17), collapsible menu groups (5 / 16) =====
(function () {
  'use strict';
  if (window.__r347) return; window.__r347 = true;
  var D = document, $ = function (i) { return D.getElementById(i); }, REDUCED = false;
  try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- 19. interactive cards settle inward on press, return on release ---------- */
  var CARD = '#dealsView .cm-pc,#tasksView .tk-card,#lostView .ld-card,#ticketsView .tc-card,.entry';
  var PRESS_CSS = 'html:root:not(#r347a):not(#r347b):not(#r91a):not(#r91b):not(#r91c):not(#r91d) body .r347-press{transform:translateY(0) scale(.983)!important;box-shadow:0 1px 5px rgba(0,0,0,.5)!important;transition:transform .12s cubic-bezier(.22,1,.36,1),box-shadow .12s!important}';
  function pressDoc(d) {
    if (!d || !d.documentElement || !d.body || d.__r347p) return; d.__r347p = true;
    var st = d.createElement('style'); st.id = 'r347Press'; st.textContent = PRESS_CSS; (d.head || d.documentElement).appendChild(st);
    var cur = null;
    function off() { if (cur) { cur.classList.remove('r347-press'); cur = null; } }
    d.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || e.isPrimary === false) return;
      var t = e.target && e.target.closest ? e.target.closest(CARD) : null; off();
      if (t && !(e.target.closest && e.target.closest('input,textarea,select'))) { cur = t; t.classList.add('r347-press'); }
    }, { capture: true, passive: true });
    ['pointerup', 'pointercancel', 'touchcancel', 'dragstart', 'contextmenu', 'lostpointercapture'].forEach(function (n) { d.addEventListener(n, off, { capture: true, passive: true }); });
    d.addEventListener('scroll', off, { capture: true, passive: true });
    d.addEventListener('pointerleave', function (e) { if (e.target === d.documentElement) off(); }, true);
    try { d.defaultView.addEventListener('blur', off); } catch (e) {}
  }
  function frames() { var a = []; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument) a.push(f.contentDocument); } catch (e) {} }); return a; }
  function hookAll() { pressDoc(D); frames().forEach(pressDoc); }
  hookAll(); setInterval(hookAll, 1500);

  /* ---------- 24. saved-setting tick: only after a real, successful write ---------- */
  var pend = null;
  try {
    var SP = Storage.prototype, so = SP.setItem, ro = SP.removeItem;
    SP.setItem = function () { try { var r = so.apply(this, arguments); if (pend) pend.w++; return r; } catch (e) { if (pend) pend.fail = true; throw e; } };
    SP.removeItem = function () { try { var r = ro.apply(this, arguments); if (pend) pend.w++; return r; } catch (e) { if (pend) pend.fail = true; throw e; } };
  } catch (e) {}
  function errNote() { if (pend) pend.fail = true; }
  window.addEventListener('error', errNote); window.addEventListener('unhandledrejection', errNote);
  function showTick(t, key) {
    if (!t.isConnected && key) { var again = D.querySelector('.st6 [data-sw="' + key + '"],.st6 [data-sel="' + key + '"]'); if (again) t = again; }
    var row = t.closest('.st6-r') || t.closest('label') || t.parentNode; if (!row) return;
    var host = row.querySelector('.s') || row; var old = host.querySelector('.r347-tick'); if (old) old.remove();
    var s = D.createElement('span'); s.className = 'r347-tick'; s.setAttribute('role', 'status'); s.setAttribute('aria-label', 'Saved'); s.textContent = '✓ Saved'; host.appendChild(s);
    setTimeout(function () { try { s.remove(); } catch (e) {} }, 1700);
  }
  D.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.closest || !t.closest('.st6')) return;
    var p = { w: 0, fail: false }, key = t.getAttribute('data-sw') || t.getAttribute('data-sel') || ''; pend = p;
    setTimeout(function () { if (pend === p) pend = null; if (p.w > 0 && !p.fail) showTick(t, key); }, 160);
  }, true);

  /* ---------- 5 / 16. collapsible menu groups, 17. moving glow ---------- */
  var NK = 'hub_r347_navg', lastKey = null, lastY = null, lastH = null, busy = false;
  function gst() { var o = jg(NK, {}); return o && typeof o === 'object' ? o : {}; }
  function gset(n, v) { var o = gst(); if (v) o[n] = 1; else delete o[n]; try { localStorage.setItem(NK, JSON.stringify(o)); } catch (e) {} }
  function wide() { try { return !matchMedia('(max-width:820px)').matches; } catch (e) { return true; } }
  function keepMark(gb) {
    var on = gb.querySelector('.nv-i.on'); [].forEach.call(gb.children, function (c) { c.classList.remove('r347-keep'); });
    if (on) { var c = on; while (c && c.parentNode !== gb) c = c.parentNode; if (c) c.classList.add('r347-keep'); }
    var inn = gb.querySelector('.nv-p.in'); if (inn) inn.classList.add('r347-keep');
  }
  function groups(b) {
    if (b.getAttribute('data-r347g') || !wide()) return; b.setAttribute('data-r347g', '1');
    var heads = [].slice.call(b.children).filter(function (c) { return c.classList && c.classList.contains('nv-g'); }), st = gst();
    heads.forEach(function (h) {
      var name = (h.textContent || '').trim(), gb = D.createElement('div'); gb.className = 'nv-gb'; gb.setAttribute('data-g', name);
      var n = h.nextSibling, cnt = 0; while (n && !(n.classList && n.classList.contains('nv-g'))) { var nx = n.nextSibling; gb.appendChild(n); cnt++; n = nx; }
      h.parentNode.insertBefore(gb, h.nextSibling);
      var closed = !!st[name]; h.classList.add('r347-gh'); h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', closed ? 'false' : 'true'); h.setAttribute('data-r347h', name);
      h.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg><span>' + esc(name) + '</span>'; h.setAttribute('data-n', gb.querySelectorAll('.nv-i[data-nv]').length);
      if (closed) gb.classList.add('r347-c'); keepMark(gb);
    });
  }
  function toggleGroup(h) {
    var gb = h.nextSibling; if (!gb || !gb.classList || !gb.classList.contains('nv-gb')) return;
    var closed = !gb.classList.contains('r347-c'); gb.classList.toggle('r347-c', closed); h.setAttribute('aria-expanded', closed ? 'false' : 'true'); gset(h.getAttribute('data-r347h'), closed); if (closed) keepMark(gb);
  }
  D.addEventListener('click', function (e) { var h = e.target.closest && e.target.closest('#navDrawer .r347-gh'); if (h) { e.preventDefault(); e.stopPropagation(); toggleGroup(h); } }, true);
  D.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('r347-gh')) { e.preventDefault(); toggleGroup(e.target); } }, true);

  function activeRect(b) {
    var on = b.querySelector('.nv-i.on'); if (!on) return null;
    var br = b.getBoundingClientRect(), r = on.getBoundingClientRect(); if (!r.height) return null;
    return { key: on.getAttribute('data-nv') || '', y: Math.round(r.top - br.top + b.scrollTop), h: Math.round(r.height) };
  }
  function glow(b) {
    var a = activeRect(b); if (!a) { return; }
    if (lastKey != null && lastKey !== a.key && lastY != null && !REDUCED && b.closest('#navDrawer') && D.body.classList.contains('r167-dock')) {
      var g = D.createElement('div'); g.className = 'r347-gl'; b.insertBefore(g, b.firstChild); b.classList.add('r347-mv');
      var top0 = Math.min(lastY, a.y), bot = Math.max(lastY + lastH, a.y + a.h);
      var an = g.animate([{ top: lastY + 'px', height: lastH + 'px', opacity: 1 }, { top: top0 + 'px', height: (bot - top0) + 'px', opacity: 1, offset: .45 }, { top: a.y + 'px', height: a.h + 'px', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      var done = function () { b.classList.remove('r347-mv'); try { g.remove(); } catch (e) {} }; an.onfinish = done; an.oncancel = done; setTimeout(done, 700);
    }
    lastKey = a.key; lastY = a.y; lastH = a.h;
  }
  function decorate() {
    if (busy) return; var dr = $('navDrawer'); if (!dr) return; var b = dr.querySelector('.nv-b'); if (!b) return;
    busy = true; try { groups(b); glow(b); } catch (e) {} busy = false;
  }
  var mo = null;
  function watch() {
    var dr = $('navDrawer'); if (!dr) { setTimeout(watch, 600); return; }
    if (mo) return; mo = new MutationObserver(function () { requestAnimationFrame(decorate); }); mo.observe(dr, { childList: true });
    decorate();
  }
  watch();
  window.hubR347 = { decorate: decorate, groups: function () { return gst(); }, toggle: function (n) { var h = D.querySelector('#navDrawer .r347-gh[data-r347h="' + n + '"]'); if (h) toggleGroup(h); } };
})();

;
// ===== R347 stage 2: toolbar pin + More (6A/6B), phone mini header (7), section strip (22), cards open/close/rearrange/restore (4/20/21) =====
(function () {
  'use strict';
  if (window.__r347b) return; window.__r347b = true;
  var D = document, $ = function (i) { return D.getElementById(i); }, REDUCED = false;
  try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var EASE = 'cubic-bezier(.22,1,.36,1)';
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function js(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function phoneShell() { return D.documentElement.classList.contains('r191w'); }
  function frames() { var a = []; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.body) a.push(f.contentDocument); } catch (e) {} }); return a; }

  /* ================= 6A / 6B: customizable, responsive toolbar ================= */
  var TK = 'hub_r347_tb', more = null, menu = null, busyTb = false, tbT = 0;
  function tbSt() { var s = jg(TK, {}); return { u: Array.isArray(s.u) ? s.u : [] }; }
  function aid(c) { return c.id || ('t-' + (c.getAttribute('title') || c.textContent || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)); }
  function aname(c) { var t = (c.getAttribute('title') || c.getAttribute('aria-label') || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+/g, ' ').trim(); var tx = (c.textContent || '').replace(/\s+/g, ' ').trim(); if (tx && tx.length <= 22) return tx; return t || tx || 'Action'; }
  function aicon(c) { var s = c.querySelector('svg'); if (s) return s.outerHTML; var i = c.querySelector('i,img'); if (i && i.outerHTML.length < 600) return i.outerHTML; return '<i>•</i>'; }
  function actions() { var r = $('barRight'); if (!r) return []; return [].filter.call(r.children, function (c) { return c.tagName === 'BUTTON' && c.id !== 'cloudPill' && c.id !== 'r347More' && /hb-btn|st-open|bk-btn/.test(c.className); }); }
  function ensureMore() {
    var r = $('barRight'); if (!r) return null; if (more && more.parentNode === r) return more;
    more = D.createElement('button'); more.type = 'button'; more.id = 'r347More'; more.className = 'hb-btn r83-chk r347-h'; more.setAttribute('aria-haspopup', 'menu'); more.setAttribute('aria-expanded', 'false'); more.title = 'More toolbar actions';
    more.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg><span>More</span>';
    r.appendChild(more); more.addEventListener('click', function (e) { e.stopPropagation(); menu ? closeMenu() : openMenu(); }); return more;
  }
  function overflow() { var bar = $('bar'), r = $('barRight'); if (!bar || !r) return false; return bar.scrollWidth > bar.clientWidth + 1 || r.scrollWidth > r.clientWidth + 1 || (function () { var p = $('cloudPill'); return p && p.offsetWidth && p.getBoundingClientRect().right > bar.getBoundingClientRect().right + 1; })(); }
  function layout() {
    if (busyTb) return; busyTb = true;
    try {
      var all = actions(), st = tbSt(), m = ensureMore(); if (!m) return;
      all.forEach(function (c) { c.classList.remove('r347-h', 'r347-a'); });
      if (phoneShell() || innerWidth <= 820 && !D.documentElement.classList.contains('r346pc')) { m.classList.add('r347-h'); if (menu) closeMenu(); return; }
      var vis = all.filter(function (c) { return getComputedStyle(c).display !== 'none'; });
      vis.forEach(function (c) { if (st.u.indexOf(aid(c)) >= 0) c.classList.add('r347-h'); });
      var any = vis.some(function (c) { return c.classList.contains('r347-h'); }); m.classList.toggle('r347-h', !any);
      var guard = 40;
      while (overflow() && guard-- > 0) {
        var shown = vis.filter(function (c) { return !c.classList.contains('r347-h'); }); if (!shown.length) break;
        var last = shown[shown.length - 1]; last.classList.add('r347-h', 'r347-a'); m.classList.remove('r347-h');
      }
      if (menu) paintMenu();
    } finally { busyTb = false; }
  }
  function sched() { clearTimeout(tbT); tbT = setTimeout(layout, 60); }
  function hiddenActs() { return actions().filter(function (c) { return c.classList.contains('r347-h') && getComputedStyle(c).display === 'none' && (c.classList.contains('r347-a') || tbSt().u.indexOf(aid(c)) >= 0); }); }
  function shownActs() { return actions().filter(function (c) { return !c.classList.contains('r347-h') && c.offsetWidth > 0; }); }
  function paintMenu() {
    if (!menu) return; var st = tbSt(), h = hiddenActs(), s = shownActs(), out = '';
    out += '<div class="r347-t">In More</div>';
    if (!h.length) out += '<div class="r347-t" style="text-transform:none;letter-spacing:0;font-weight:500">Everything fits on the bar.</div>';
    h.forEach(function (c) { var pinned = st.u.indexOf(aid(c)) < 0; out += '<div class="r347-r"><button type="button" class="r347-go" data-r347="run" data-i="' + esc(aid(c)) + '">' + aicon(c) + '<span>' + esc(aname(c)) + '</span>' + (pinned ? '<small>no room</small>' : '') + '</button><button type="button" class="r347-pin" data-r347="pin" data-i="' + esc(aid(c)) + '" title="Pin to the top bar">Pin</button></div>'; });
    if (s.length) out += '<div class="r347-t">On the top bar</div>';
    s.forEach(function (c) { out += '<div class="r347-r"><button type="button" class="r347-go" data-r347="run" data-i="' + esc(aid(c)) + '">' + aicon(c) + '<span>' + esc(aname(c)) + '</span></button><button type="button" class="r347-pin" data-r347="unpin" data-i="' + esc(aid(c)) + '" title="Move to More">Unpin</button></div>'; });
    menu.innerHTML = out;
  }
  function openMenu() {
    if (menu || !more) return; menu = D.createElement('div'); menu.id = 'r347Menu'; menu.setAttribute('role', 'menu'); D.body.appendChild(menu); paintMenu();
    var r = more.getBoundingClientRect(); menu.style.top = Math.round(r.bottom + 6) + 'px'; menu.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px'; more.setAttribute('aria-expanded', 'true');
  }
  function closeMenu() { if (!menu) return; menu.remove(); menu = null; if (more) more.setAttribute('aria-expanded', 'false'); }
  function byId(id) { return actions().filter(function (c) { return aid(c) === id; })[0]; }
  D.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('#r347Menu [data-r347]') : null;
    if (!t) { if (menu && !(e.target.closest && e.target.closest('#r347More'))) closeMenu(); return; }
    var id = t.getAttribute('data-i'), a = t.getAttribute('data-r347'), st = tbSt();
    if (a === 'pin') { st.u = st.u.filter(function (x) { return x !== id; }); js(TK, st); layout(); }
    else if (a === 'unpin') { if (st.u.indexOf(id) < 0) st.u.push(id); js(TK, st); layout(); }
    else if (a === 'run') {
      var c = byId(id); closeMenu(); if (!c) return;
      var hid = c.classList.contains('r347-h'); if (hid) { var mr = more.getBoundingClientRect(); c.style.left = mr.left + 'px'; c.style.top = mr.bottom + 'px'; c.classList.add('r347-run'); }
      c.click(); if (hid) setTimeout(function () { c.classList.remove('r347-run'); c.style.left = c.style.top = ''; }, 700);
    }
  }, true);
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu) { closeMenu(); try { more.focus(); } catch (x) {} } });
  window.addEventListener('resize', sched);
  (function wait() { var r = $('barRight'); if (!r) return setTimeout(wait, 500); try { new ResizeObserver(sched).observe($('bar')); } catch (e) {} try { new MutationObserver(sched).observe(r, { childList: true }); } catch (e) {} layout(); setTimeout(layout, 2500); })();

  /* ================= 7: phone mini header ================= */
  var mini = null, trig = null;
  function mkMini() {
    if (mini) return; mini = D.createElement('div'); mini.id = 'r347Mini'; mini.setAttribute('role', 'button'); mini.setAttribute('aria-label', 'Clock');
    mini.innerHTML = '<i></i><b>--:--:--</b><span></span>'; D.body.appendChild(mini);
    mini.addEventListener('click', function () { var m = $('r191Moon'); if (m) { var b = m.querySelector('button') || m; b.click(); } });
  }
  function miniText() {
    if (!mini) return; var l = D.querySelector('#r191Moon .r191-left b'), p = D.querySelector('#r191Moon .r191-pill'), t = l ? l.textContent : '--:--:--';
    if (mini.children[1].textContent !== t) mini.children[1].textContent = t; var s = p ? (p.textContent || '').trim() : ''; if (mini.children[2].textContent !== s) mini.children[2].textContent = s;
    mini.children[0].className = /^clock out|^clocked out|break/i.test(s) || !s ? '' : 'on';
  }
  function setCompact(on) { if (!on) trig = null; var h = D.documentElement; if (h.classList.contains('r347c') === on) return; h.classList.toggle('r347c', on); if (on) { mkMini(); miniText(); } }
  function scrollY(t) { if (!t) return 0; if (t.nodeType === 9) return (t.scrollingElement || t.documentElement).scrollTop; return t.scrollTop; }
  function onScroll(e) {
    if (!phoneShell()) { setCompact(false); return; } var t = e.target, y = scrollY(t);
    if (t.nodeType !== 9 && t.clientHeight < 250) return;
    if (y > 100 && !D.documentElement.classList.contains('r347c')) { trig = t; setCompact(true); }
    else if (y < 30 && (t === trig || !trig)) setCompact(false);
  }
  var hooked = new WeakSet();
  function hookScroll() { [D].concat(frames()).forEach(function (d) { if (hooked.has(d)) return; hooked.add(d); d.addEventListener('scroll', onScroll, { capture: true, passive: true }); }); }
  hookScroll(); setInterval(function () {
    hookScroll(); if (!phoneShell()) { setCompact(false); return; }
    if (D.documentElement.classList.contains('r347c')) { miniText(); if (trig && ((trig.nodeType !== 9 && !trig.isConnected) || (trig.nodeType !== 9 && trig.offsetParent === null) || scrollY(trig) < 30)) setCompact(false); }
  }, 500);

  /* ================= 22: current-section strip ================= */
  var VIEWS = ['dashView', 'analyticsView', 'reportsView'], strip = null, sv = null, sh = [], stT = 0;
  function curView() { for (var i = 0; i < VIEWS.length; i++) { var e = $(VIEWS[i]); if (e && e.offsetHeight > 100 && getComputedStyle(e).display !== 'none') return e; } return null; }
  function scanHeads(v) {
    var seen = {}, out = []; [].forEach.call(v.querySelectorAll('h2,h3'), function (h) { var t = (h.textContent || '').replace(/\s+/g, ' ').trim(); if (!h.offsetParent || t.length < 2 || t.length > 44 || seen[t]) return; seen[t] = 1; out.push({ el: h, t: t.replace(/\s*\(\d+\)$/, '') }); }); return out;
  }
  function stripUpdate() {
    var v = curView(); if (!v) { if (strip) { strip.classList.remove('on'); strip.style.display = 'none'; } sv = null; return; }
    if (v !== sv) { sv = v; sh = []; }
    var heads = scanHeads(v), long = v.scrollHeight > v.clientHeight * 1.8 && heads.length >= 3;
    if (!long) { if (strip) { strip.classList.remove('on'); strip.style.display = 'none'; } return; }
    if (!strip) { strip = D.createElement('div'); strip.id = 'r347Strip'; strip.setAttribute('role', 'navigation'); strip.setAttribute('aria-label', 'Sections on this page'); D.body.appendChild(strip); strip.addEventListener('click', function (e) { var b = e.target.closest('button[data-n]'); if (!b || !sv) return; var h = sh[+b.getAttribute('data-n')]; if (!h) return; var top = sv.scrollTop + h.el.getBoundingClientRect().top - sv.getBoundingClientRect().top - 36 - 12; sv.scrollTo({ top: Math.max(0, top), behavior: REDUCED ? 'auto' : 'smooth' }); }); }
    var sig = heads.map(function (h) { return h.t; }).join('|'), rc = v.getBoundingClientRect();
    if (strip.getAttribute('data-sig') !== sig || strip.getAttribute('data-v') !== v.id) { sh = heads; strip.setAttribute('data-sig', sig); strip.setAttribute('data-v', v.id); strip.innerHTML = heads.map(function (h, i) { return '<button type="button" data-n="' + i + '">' + esc(h.t) + '</button>'; }).join(''); } else sh = heads;
    strip.style.display = 'flex'; strip.style.left = Math.round(rc.left) + 'px'; strip.style.top = Math.round(rc.top) + 'px'; strip.style.width = Math.round(v.clientWidth) + 'px';
    var vt = rc.top, cur = 0; sh.forEach(function (h, i) { if (h.el.getBoundingClientRect().top - vt <= 36 + 40) cur = i; });
    [].forEach.call(strip.children, function (b, i) { b.classList.toggle('cur', i === cur); if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    strip.classList.toggle('on', v.scrollTop > 120);
  }
  function stripSched() { if (stT) return; stT = requestAnimationFrame(function () { stT = 0; try { stripUpdate(); } catch (e) {} }); }
  D.addEventListener('scroll', function (e) { if (e.target && e.target.id && VIEWS.indexOf(e.target.id) >= 0) stripSched(); }, { capture: true, passive: true });
  window.addEventListener('resize', stripSched); setInterval(stripSched, 800);

  /* ================= 4 / 20 / 21: cards open and close, rearrange, restore ================= */
  var CARD = '#dealsView .cm-pc,#tasksView .tk-card,#lostView .ld-card,#ticketsView .tc-card', origin = null, recRect = null;
  function keyOf(c) { return c.getAttribute('data-key') || c.getAttribute('data-id') || c.getAttribute('data-k') || c.getAttribute('data-tk') || ''; }
  function scrollerOf(el) { var e = el; while (e && e !== D.body) { var o = getComputedStyle(e).overflowY; if (/auto|scroll/.test(o) && e.scrollHeight > e.clientHeight) return e; e = e.parentElement; } return null; }
  function noteOrigin(e) {
    var c = e.target && e.target.closest ? e.target.closest(CARD) : null; if (!c) return; var sc = scrollerOf(c);
    origin = { el: c, key: keyOf(c), sel: c.className.split(' ')[0], view: c.closest('[id$="View"]'), sc: sc, y: sc ? sc.scrollTop : 0, rect: c.getBoundingClientRect(), t: Date.now(), txt: (c.textContent || '').trim().slice(0, 40) };
  }
  window.addEventListener('pointerdown', noteOrigin, true); window.addEventListener('click', noteOrigin, true); window.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') noteOrigin(e); }, true);
  function insetFrom(r, host) { var h = host.getBoundingClientRect(); return 'inset(' + Math.max(0, r.top - h.top) + 'px ' + Math.max(0, h.right - r.right) + 'px ' + Math.max(0, h.bottom - r.bottom) + 'px ' + Math.max(0, r.left - h.left) + 'px round 18px)'; }
  function animOpen(host) {
    if (REDUCED || !origin || Date.now() - origin.t > 1800) return; var o = origin;
    try { host.animate([{ clipPath: insetFrom(o.rect, host), opacity: .55 }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }], { duration: 340, easing: EASE }); } catch (e) {}
    recRect = null;
  }
  function animClose() {
    var o = origin; if (!o) return; var r = recRect; recRect = null;
    if (!REDUCED && r && r.width > 40) { var g = D.createElement('div'); g.className = 'r347-ghost'; g.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; D.body.appendChild(g);
      var done = function () { try { g.remove(); } catch (e) {} };
      try { var an = g.animate([{ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', opacity: .9 }, { left: o.rect.left + 'px', top: o.rect.top + 'px', width: o.rect.width + 'px', height: o.rect.height + 'px', opacity: 0 }], { duration: 300, easing: EASE, fill: 'forwards' }); an.onfinish = done; } catch (e) { done(); } setTimeout(done, 700); }
    setTimeout(restore, 40);
  }
  function restore() {
    var o = origin; if (!o) return; var c = o.el;
    if (!c.isConnected && o.view) { var all = o.view.querySelectorAll(CARD); for (var i = 0; i < all.length; i++) { if ((o.key && keyOf(all[i]) === o.key) || (!o.key && (all[i].textContent || '').trim().slice(0, 40) === o.txt)) { c = all[i]; break; } } }
    if (o.sc && o.sc.isConnected && Math.abs(o.sc.scrollTop - o.y) > 2) o.sc.scrollTop = o.y;
    if (c && c.isConnected) {
      var r = c.getBoundingClientRect(), sc = o.sc && o.sc.isConnected ? o.sc.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      if (r.top < sc.top + 4 || r.bottom > sc.bottom - 4) c.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' });
      if (!c.hasAttribute('tabindex')) c.setAttribute('tabindex', '-1'); try { c.focus({ preventScroll: true }); } catch (e) {}
      c.classList.remove('r347-back'); void c.offsetWidth; c.classList.add('r347-back'); setTimeout(function () { c.classList.remove('r347-back'); }, 1000);
    }
    origin = null;
  }
  var recHost = null, recOpen = false;
  function recWatch() {
    var h = $('recView'); if (!h) return; if (h !== recHost) { recHost = h; recOpen = h.style.display !== 'none'; }
    var open = h.style.display !== 'none' && h.offsetHeight > 0;
    if (open && !recOpen) { recOpen = true; animOpen(h); } else if (open) { var r = h.getBoundingClientRect(); recRect = { left: r.left, top: r.top, width: r.width, height: r.height }; }
    else if (!open && recOpen) { recOpen = false; animClose(); }
  }
  try { new MutationObserver(recWatch).observe($('frames') || D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] }); } catch (e) {}
  setInterval(recWatch, 400);
  // side panel closing also restores place and focus
  try { new MutationObserver(function (ml) { ml.forEach(function (m) { [].forEach.call(m.removedNodes, function (n) { if (n.id === 'r86Panel') setTimeout(restore, 40); }); }); }).observe(D.body, { childList: true }); } catch (e) {}

  // 20: nearby cards glide when one is added, removed or reordered
  var pos = {}; // viewId -> {key:{x,y}}
  function flip(v) {
    var cs = v.querySelectorAll(CARD); if (!cs.length || cs.length > 160) { pos[v.id] = {}; return; }
    var vr = v.getBoundingClientRect(), prev = pos[v.id] || {}, next = {}, n = 0, moves = [];
    [].forEach.call(cs, function (c) { var k = keyOf(c); if (!k) return; var r = c.getBoundingClientRect(), p = { x: r.left - vr.left + v.scrollLeft, y: r.top - vr.top + v.scrollTop }; next[k] = p; var q = prev[k]; if (q) { var dx = q.x - p.x, dy = q.y - p.y; if ((Math.abs(dx) > 3 || Math.abs(dy) > 3) && Math.abs(dy) < 1400 && Math.abs(dx) < 1400) moves.push([c, dx, dy]); } });
    pos[v.id] = next; if (REDUCED || moves.length > 60) return;
    moves.forEach(function (m) { try { m[0].animate([{ transform: 'translate(' + m[1] + 'px,' + m[2] + 'px)' }, { transform: 'none' }], { duration: 280, easing: EASE }); } catch (e) {} });
  }
  var fT = {};
  ['dealsView', 'tasksView', 'lostView', 'ticketsView'].forEach(function (id) {
    (function w() { var v = $(id); if (!v) return setTimeout(w, 800); try { new MutationObserver(function () { if (fT[id]) return; fT[id] = requestAnimationFrame(function () { fT[id] = 0; if (v.offsetHeight > 0) try { flip(v); } catch (e) {} }); }).observe(v, { childList: true, subtree: true }); } catch (e) {} })();
  });
  window.hubR347b = { dbg: function () { return { o: !!origin, r: recRect, open: recOpen, host: !!recHost }; }, layout: layout, compact: setCompact, strip: stripUpdate, tb: tbSt, flip: flip, restore: restore };
})();

;
// ===== R347 stage 3: directional transitions (3A), swipe follows the finger + edge feedback (3B/25), moving tab glow (3C), interactive stars (14/26), rocket loading animation (23) =====
(function () {
  'use strict';
  if (window.__r347c) return; window.__r347c = true;
  var D = document, $ = function (i) { return D.getElementById(i); }, REDUCED = false, EASE = 'cubic-bezier(.22,1,.36,1)';
  try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches || !!window.__r348lean; } catch (e) {}
  function phoneShell() { return D.documentElement.classList.contains('r191w'); }
  function sec() { try { return window.current || 'day'; } catch (e) { return 'day'; } }

  /* ---------- 14 / 26: foreground stars that react to a pointer or touch, and drift with a swipe ---------- */
  var layer = null, stars = [], energy = 0, ptr = null, raf = 0, drift = 0, driftT = 0;
  function mkStars() {
    if (layer || !D.body) return; layer = D.createElement('div'); layer.id = 'r347Stars'; layer.setAttribute('aria-hidden', 'true');
    var n = 30, seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (var i = 0; i < n; i++) {
      var z = .3 + rnd() * .7, el = D.createElement('i'), sz = 1.2 + z * 1.6, x = rnd() * 100, y = rnd() * 100;
      el.style.cssText = 'left:' + x + 'vw;top:' + y + 'vh;width:' + sz + 'px;height:' + sz + 'px;opacity:' + (.25 + z * .5).toFixed(2) + ';box-shadow:0 0 ' + (4 + z * 4).toFixed(1) + 'px rgba(var(--accent-rgb),' + (.35 + z * .4).toFixed(2) + ')';
      layer.appendChild(el); stars.push({ el: el, z: z, x: 0, y: 0 });
    }
    var sky = $('r191Sky'); if (sky && sky.parentNode) sky.parentNode.insertBefore(layer, sky.nextSibling); else D.body.insertBefore(layer, D.body.firstChild);
  }
  function loop() {
    raf = 0; var vw = innerWidth, vh = innerHeight, still = true, R = 150;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], tx = 0, ty = 0, el = s.el;
      if (!s.bx) { var r = el.getBoundingClientRect(); s.bx = r.left + r.width / 2 - s.x; s.by = r.top + r.height / 2 - s.y; }
      if (ptr && ptr.on) { var dx = s.bx - ptr.x, dy = s.by - ptr.y, d = Math.sqrt(dx * dx + dy * dy); if (d < R && d > .1) { var k = Math.pow(1 - d / R, 2) * 16 * (.4 + s.z); tx += dx / d * k; ty += dy / d * k; } }
      if (drift) tx += drift * (6 + s.z * 16);
      s.x += (tx - s.x) * .14; s.y += (ty - s.y) * .14;
      if (Math.abs(s.x - tx) > .05 || Math.abs(s.y - ty) > .05) still = false;
      el.style.transform = 'translate(' + s.x.toFixed(2) + 'px,' + s.y.toFixed(2) + 'px)';
    }
    if (!still || (ptr && ptr.on) || drift) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && layer) raf = requestAnimationFrame(loop); }
  function onPtr(e) { if (REDUCED) return; if (!layer) mkStars(); ptr = { x: e.clientX, y: e.clientY, on: true }; kick(); }
  function offPtr() { if (ptr) ptr.on = false; kick(); }
  window.addEventListener('pointermove', onPtr, { passive: true }); window.addEventListener('pointerdown', onPtr, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { window.addEventListener(n, offPtr, { passive: true }); }); window.addEventListener('blur', offPtr);
  function doDrift(dir) { if (REDUCED) return; if (!layer) mkStars(); drift = dir; clearTimeout(driftT); kick(); driftT = setTimeout(function () { drift = 0; kick(); }, 420); }
  if (!window.__r348lean) setTimeout(mkStars, 1500);

  /* ---------- 3A: directional section transition ---------- */
  var ORD = ['day', 'dashboard', 'tasks', 'dealboard', 'tickets', 'deals', 'analytics', 'reports', 'crm', 'lost'];
  var EL = { day: 'fDay', deals: 'fDeals', dashboard: 'dashView', tasks: 'tasksView', dealboard: 'dealsView', tickets: 'ticketsView', analytics: 'analyticsView', reports: 'reportsView', crm: 'crmView', lost: 'lostView' };
  var tok = 0;
  function elOf(k) { return EL[k] ? $(EL[k]) : null; }
  function transition(old, nw, oe, oldDisp) {
    if (REDUCED || !old || !nw || old === nw) return; var a = ORD.indexOf(old), b = ORD.indexOf(nw); if (a < 0 || b < 0) return; var dir = b > a ? 1 : -1, my = ++tok;
    var ne = elOf(nw); if (!ne || ne.offsetHeight < 1) return; doDrift(dir);
    setTimeout(function () {
      if (my !== tok) return; ne.classList.remove('r117-in');
      try { ne.animate([{ transform: 'translateX(' + (dir * 34) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: EASE }); } catch (e) {}
    }, 50);
    var pos = function (e) { return getComputedStyle(e).position; };
    if (oe && oe !== ne && oldDisp && oldDisp !== 'none' && getComputedStyle(oe).display === 'none' && /absolute|fixed/.test(pos(oe)) && /absolute|fixed/.test(pos(ne))) {
      var sv = oe.style.display; oe.style.display = oldDisp; oe.style.pointerEvents = 'none';
      var fin = function () { if (my === tok && elOf(sec()) !== oe) oe.style.display = 'none'; else if (my !== tok && elOf(sec()) !== oe) oe.style.display = 'none'; oe.style.pointerEvents = ''; };
      try { var an = oe.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + (-dir * 30) + 'px)', opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }); an.onfinish = function () { fin(); try { an.cancel(); } catch (e) {} }; } catch (e) { fin(); } setTimeout(fin, 600);
    }
  }
  function visEl() { for (var k in EL) { var e = elOf(k); if (e && getComputedStyle(e).display !== 'none' && e.offsetHeight > 0) return e; } return null; }
  function wrapShow() {
    var o = window.hubShow; if (typeof o !== 'function' || o.__r347) return;
    var w = function () { var old = sec(), oe = visEl(), od = oe ? getComputedStyle(oe).display : '', r = o.apply(this, arguments); try { transition(old, sec(), oe, od); loaderFor(sec()); } catch (e) {} return r; };
    w.__r347 = 1; window.hubShow = w;
  }
  wrapShow(); setTimeout(wrapShow, 800); setTimeout(wrapShow, 3000);

  /* ---------- 3B / 25: sections follow the finger, edge feedback ---------- */
  var SW = ['day', 'dashboard', 'dealboard', 'tasks'], f = null;
  D.addEventListener('touchstart', function (e) {
    f = null; if (REDUCED || !phoneShell() || e.touches.length !== 1 || sec() === 'day') return; var t = e.touches[0];
    if (t.clientX < 22) return;
    if (e.target.closest && e.target.closest('input,textarea,select,.r128-pg,.cm-board,.tc-tbl,.r128-pager-bar,#r128Pager,#fDay,.tc-ov,.tp-ov,.r100-ov,#dock49,#noticeBar,.qa-panel,#r270Lay,#r269Ast,#r191Moon')) return;
    for (var n = e.target; n && n !== D.body; n = n.parentElement) { var c = getComputedStyle(n); if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 4) return; }
    f = { x: t.clientX, y: t.clientY, lock: 0, el: elOf(sec()), s: sec() };
  }, { passive: true });
  D.addEventListener('touchmove', function (e) {
    if (!f || e.touches.length !== 1 || !f.el) return; var t = e.touches[0], dx = t.clientX - f.x, dy = t.clientY - f.y;
    if (!f.lock) { if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.5) f.lock = 1; else if (Math.abs(dy) > 14) { f = null; return; } else return; }
    var i = SW.indexOf(f.s), j = i + (dx < 0 ? 1 : -1), has = j >= 0 && j < SW.length, k = has ? .55 : .2; f.edge = !has;
    var v = Math.max(-150, Math.min(150, dx * k)); f.el.style.transition = 'none'; f.el.style.transform = 'translateX(' + v + 'px)'; f.el.style.opacity = String(1 - Math.min(Math.abs(dx), 260) / 260 * (has ? .35 : .1));
  }, { passive: true });
  function endSw() {
    if (!f) return; var g = f; f = null; if (!g.lock || !g.el) return;
    setTimeout(function () {
      var el = g.el; if (sec() !== g.s) { el.style.transition = 'none'; el.style.transform = ''; el.style.opacity = ''; setTimeout(function () { el.style.transition = ''; }, 30); return; }
      el.style.transition = 'transform ' + (g.edge ? '.34s cubic-bezier(.34,1.56,.64,1)' : '.26s ' + EASE) + ',opacity .26s'; el.style.transform = ''; el.style.opacity = '';
      setTimeout(function () { el.style.transition = ''; }, 380);
    }, 0);
  }
  D.addEventListener('touchend', endSw, { passive: true }); D.addEventListener('touchcancel', endSw, { passive: true });

  /* ---------- 3C: streak between selected tabs (top bar tabs, bottom bar) ---------- */
  var lastTab = {};
  function isOn(b) { return /(^|\s)(active|on|sel|cur)(\s|$)/.test(b.className); }
  function streak(a, b) {
    if (REDUCED || !a || !b || a === b) return; var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); if (!ra.width || !rb.width) return;
    var s = D.createElement('div'); s.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,var(--accent,#e12a39),transparent);box-shadow:0 0 14px 2px rgba(var(--accent-rgb,225,42,57),.8)';
    D.body.appendChild(s); var y = Math.round(rb.bottom - 3), l = Math.min(ra.left, rb.left), r = Math.max(ra.right, rb.right), done = function () { try { s.remove(); } catch (e) {} };
    try { var an = s.animate([{ left: ra.left + 'px', width: ra.width + 'px', top: y + 'px', opacity: 1 }, { left: l + 'px', width: (r - l) + 'px', top: y + 'px', opacity: 1, offset: .5 }, { left: rb.left + 'px', width: rb.width + 'px', top: y + 'px', opacity: 0 }], { duration: 380, easing: EASE, fill: 'forwards' }); an.onfinish = done; } catch (e) { done(); } setTimeout(done, 800);
  }
  function watchTabs(id, sel) {
    (function w() { var box = $(id); if (!box) return setTimeout(w, 1000);
      var chk = function () { var cur = [].filter.call(box.querySelectorAll(sel), isOn)[0] || null; var last = lastTab[id]; if (cur && last && cur !== last && last.isConnected) streak(last, cur); if (cur) lastTab[id] = cur; };
      try { new MutationObserver(function () { requestAnimationFrame(chk); }).observe(box, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); } catch (e) {} chk(); })();
  }
  watchTabs('tabScroll', '.tab'); watchTabs('dock49', '.dk-i');

  /* ---------- 23: rocket loading animation ---------- */
  var ld = null, ldT = 0, ldPoll = 0, ldIv = 0, ldView = null, ldStart = 0;
  function ready(v) { return v && v.children.length > 0 && v.scrollHeight > 160; }
  function rocketSvg() { return '<svg viewBox="0 0 24 24" width="34" height="34" fill="none"><path d="M12 2c3 2.6 4.6 6 4.6 9.6L14.8 17h-5.6l-1.8-5.4C7.4 8 9 4.6 12 2z" fill="#0b0b0b" stroke="rgba(var(--accent-rgb),.95)" stroke-width="1.2"/><circle cx="12" cy="9.5" r="1.7" fill="rgba(var(--accent-rgb),.9)"/><path d="M9.2 17l-2.4 3.2 3-1 1-2.2M14.8 17l2.4 3.2-3-1-1-2.2" fill="rgba(var(--accent-rgb),.55)"/><path d="M10.6 17.6L12 22l1.4-4.4z" fill="#fff" opacity=".9"/></svg>'; }
  function pathPts(W, H) { var p = []; for (var i = 0; i <= 28; i++) { var t = i / 28 * Math.PI * 2; p.push({ x: W * (.5 + .36 * Math.sin(t + .6)), y: H * (.5 + .26 * Math.sin(2 * t)) }); } return p; }
  function buildLd(v) {
    if (ld) return; var r = v.getBoundingClientRect(), W = Math.max(160, r.width), Hh = Math.max(140, Math.min(r.height, 520));
    ld = D.createElement('div'); ld.id = 'r347Ld'; ld.setAttribute('role', 'status'); ld.setAttribute('aria-label', 'Loading'); ld.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + Math.min(r.height, 520) + 'px';
    var h = ''; for (var i = 0; i < 46; i++) h += '<i class="r347-s" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;width:' + (1 + Math.random() * 1.6).toFixed(1) + 'px;height:' + (1 + Math.random() * 1.6).toFixed(1) + 'px;opacity:' + (.25 + Math.random() * .6).toFixed(2) + '"></i>';
    ld.innerHTML = h + '<div class="r347-rk">' + rocketSvg() + '</div><div class="r347-tx">Loading</div>'; D.body.appendChild(ld);
    var rk = ld.querySelector('.r347-rk'), pts = pathPts(W, Hh);
    var kf = pts.map(function (p, i) { var q = pts[(i + 1) % pts.length]; var ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90; return { transform: 'translate(' + (p.x - 17).toFixed(1) + 'px,' + (p.y - 17).toFixed(1) + 'px) rotate(' + ang.toFixed(1) + 'deg)' }; });
    var kfa = kf.slice(); ld.__rk = rk; ld.__pts = pts; ld.__W = W; ld.__H = Hh;
    ld.__an = rk.animate(kfa, { duration: 5200, iterations: Infinity, easing: 'linear' });
    ld.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 300, fill: 'both' });
    var sp = D.createElement('div'); ld.__asts = []; for (var a = 0; a < 3; a++) ld.__asts.push(spawnAst());
    function spawnAst() { var e = D.createElement('i'); e.className = 'r347-as'; e.style.left = (W * (.12 + Math.random() * .76)) + 'px'; e.style.top = (Hh * (.14 + Math.random() * .6)) + 'px'; ld.appendChild(e); return e; }
    ld.__spawn = spawnAst;
    ldIv = setInterval(function () { try { shoot(); } catch (e) {} }, 900);
  }
  function shoot() {
    if (!ld) return; var rk = ld.__rk, lr = ld.getBoundingClientRect(), rr = rk.getBoundingClientRect(); var as = ld.__asts.filter(function (a) { return a.isConnected; }); if (!as.length) return;
    var best = null, bd = 1e9, sx = rr.left + rr.width / 2 - lr.left, sy = rr.top + rr.height / 2 - lr.top; as.forEach(function (a) { var ar = a.getBoundingClientRect(), x = ar.left + ar.width / 2 - lr.left, y = ar.top + ar.height / 2 - lr.top, d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = { a: a, x: x, y: y }; } }); if (!best || bd < 20) return;
    var ang = Math.atan2(best.y - sy, best.x - sx), len = 26, s = D.createElement('i'); s.className = 'r347-sh'; s.style.cssText = 'left:' + sx + 'px;top:' + sy + 'px;width:' + len + 'px;transform-origin:0 50%;transform:rotate(' + ang + 'rad)'; ld.appendChild(s);
    var dur = Math.max(160, Math.min(380, bd * 1.1));
    try { var an = s.animate([{ transform: 'translate(0,0) rotate(' + ang + 'rad)' }, { transform: 'translate(' + (best.x - sx) + 'px,' + (best.y - sy) + 'px) rotate(' + ang + 'rad)' }], { duration: dur, easing: 'ease-in', fill: 'forwards' }); an.onfinish = function () { try { s.remove(); } catch (e) {} if (!ld) return; sparks(best.x, best.y); best.a.remove(); setTimeout(function () { if (ld) ld.__asts.push(ld.__spawn()); }, 900); }; } catch (e) { s.remove(); }
  }
  function sparks(x, y) { for (var i = 0; i < 7; i++) { var p = D.createElement('i'); p.className = 'r347-sp'; p.style.left = x + 'px'; p.style.top = y + 'px'; ld.appendChild(p); var a = Math.random() * 6.28, d = 12 + Math.random() * 22; (function (p) { try { var an = p.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px)', opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }); an.onfinish = function () { p.remove(); }; } catch (e) { p.remove(); } })(p); } }
  function endLd(fly) {
    clearInterval(ldIv); clearInterval(ldPoll); ldIv = ldPoll = 0; clearTimeout(ldT); var el = ld; ld = null; ldView = null; if (!el) return;
    var vis = parseFloat(getComputedStyle(el).opacity) > .05; if (!vis || !fly || REDUCED) { el.remove(); return; }
    try { var rk = el.__rk; if (el.__an) el.__an.pause(); var rr = rk.getBoundingClientRect(), lr = el.getBoundingClientRect(); var cur = getComputedStyle(rk).transform; rk.getAnimations().forEach(function (a) { a.cancel(); });
      rk.style.transform = 'translate(' + (rr.left - lr.left) + 'px,' + (rr.top - lr.top) + 'px)';
      rk.animate([{ transform: 'translate(' + (rr.left - lr.left) + 'px,' + (rr.top - lr.top) + 'px) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + (rr.left - lr.left + 60) + 'px,' + (-80) + 'px) rotate(20deg)', opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' }); } catch (e) {}
    try { var an = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }); an.onfinish = function () { el.remove(); }; } catch (e) { el.remove(); } setTimeout(function () { try { el.remove(); } catch (e) {} }, 900);
  }
  function loaderFor(k) {
    var v = elOf(k); if (!v || k === 'day' || k === 'deals' || k === 'crm') return;
    if (ld) endLd(false); if (ready(v)) return; showLoader(v);
  }
  function showLoader(v) {
    if (REDUCED) return; ldView = v; ldStart = Date.now(); buildLd(v);
    ldPoll = setInterval(function () { if (!ld) { clearInterval(ldPoll); return; } if (ready(v) || v.style.display === 'none') endLd(true); else if (Date.now() - ldStart > 9000) endLd(true); }, 80);
  }
  window.hubR347c = { drift: doDrift, loader: function (v) { v = v || visEl(); if (v) showLoader(v); }, endLoader: function () { endLd(true); }, stars: function () { return stars.length; }, active: function () { return !!ld; } };
  // R348: after the page was closed by the phone while it was open (crash / out of memory), the next open is "lighter" for that browser tab:
  // static star sky, no extra stars, no rocket loader, no streak / follow motion. The boot script in the page head sets window.__r348lean.
  window.hubR348 = { lean: function () { return !!window.__r348lean; }, log: function () { try { return JSON.parse(localStorage.getItem('hub_r348_log') || '[]'); } catch (e) { return []; } }, reset: function () { try { sessionStorage.removeItem('hub_r348_crash'); } catch (e) {} } };
  if (window.__r348lean) setTimeout(function () { try { var t = D.createElement('div'); t.id = 'r348Note'; t.setAttribute('role', 'status'); t.textContent = 'The page was closed unexpectedly, so some motion is off for now.'; t.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);transform:translateX(-50%);z-index:2147483000;max-width:86vw;padding:9px 14px;border-radius:14px;background:#000;color:#fff;font:500 12.5px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 0 14px rgba(var(--t2-rgb,255,200,208),.35);opacity:0;transition:opacity .4s'; D.body.appendChild(t); requestAnimationFrame(function () { t.style.opacity = '1'; }); setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 500); }, 7000); } catch (e) {} }, 4000);
})();

;
// ===== Round 349: art library for the shop showroom and the in-app looks. One painter per item (asteroid / rocket / moonlet / portal), all procedural on canvas, driven only by time t, so a showroom view, a shop card and the real thing in the app are drawn by the same code. =====
(function () {
  var W = window, D = document; if (W.hubR349) return;
  var TAU = Math.PI * 2, FROM = '2026-12-22';
  var DEF = [
    { id: 'sr_basalt', s: 'ast', n: 'Basalt asteroid', r: 'c', p: 200, c: [150, 70, 60], lore: 'Dark rock with fine cracks. Something deep inside is faintly warm.' },
    { id: 'sr_froststone', s: 'ast', n: 'Froststone asteroid', r: 'c', p: 200, c: [150, 190, 225], lore: 'Charcoal stone, pale mineral patches and a cool dusty edge.' },
    { id: 'sr_ironstone', s: 'ast', n: 'Ironstone asteroid', r: 'c', p: 220, c: [170, 176, 190], lore: 'Metal flecks that catch the light as it turns.' },
    { id: 'sr_dusttrail', s: 'liv', n: 'Dust Trail rocket', r: 'c', p: 240, c: [214, 170, 120], lore: 'Compact and matte. It leaves a soft trail of glowing dust.' },
    { id: 'sr_surveyor', s: 'liv', n: 'Surveyor rocket', r: 'c', p: 240, c: [120, 176, 200], lore: 'Clean graphite, slim markings, a steady engine glow.' },
    { id: 'sr_quiet', s: 'mlt', n: 'Quiet Orbit moonlet', r: 'c', p: 260, c: [150, 156, 176], lore: 'A small dark moon with a soft edge light.' },
    { id: 'sr_glacier', s: 'ast', n: 'Glacier Core asteroid', r: 'r', p: 700, c: [90, 190, 255], lore: 'Ice seams with cold light moving slowly through them.' },
    { id: 'sr_emberforge', s: 'ast', n: 'Emberforge asteroid', r: 'r', p: 740, c: [255, 120, 50], lore: 'Black volcanic rock with molten channels. Embers lift off it.' },
    { id: 'sr_verdant', s: 'ast', n: 'Verdant asteroid', r: 'r', p: 740, c: [80, 235, 150], lore: 'Branching glowing veins and tiny drifting fragments.' },
    { id: 'sr_comet', s: 'liv', n: 'Comet Lance rocket', r: 'r', p: 780, c: [140, 225, 255], lore: 'Swept fins, a luminous core, a focused comet trail.' },
    { id: 'sr_twinflare', s: 'liv', n: 'Twinflare rocket', r: 'r', p: 820, c: [255, 150, 90], lore: 'Two engines, two lights, two twisting trails.' },
    { id: 'sr_halo', s: 'mlt', n: 'Halo moonlet', r: 'r', p: 840, c: [150, 200, 255], lore: 'A thin broken ring moves on its own around the moon.' },
    { id: 'sr_tidal', s: 'gate', n: 'Tidal portal', r: 'r', p: 900, c: [70, 170, 255], lore: 'A blue water surface that ripples when something passes through.' },
    { id: 'sr_eclipse', s: 'ast', n: 'Eclipse Citadel asteroid', r: 'e', p: 2200, c: [150, 90, 255], lore: 'Broken arches orbit a stone lit in deep purple.' },
    { id: 'sr_storm', s: 'ast', n: 'Stormheart asteroid', r: 'e', p: 2300, c: [140, 160, 255], lore: 'Fragments around a bright core with arcs between them.' },
    { id: 'sr_bloom', s: 'ast', n: 'Astral Bloom asteroid', r: 'e', p: 2400, c: [220, 130, 255], lore: 'A black crystal with mineral blades that unfold and close.' },
    { id: 'sr_cathedral', s: 'liv', n: 'Night Cathedral rocket', r: 'e', p: 2300, c: [185, 120, 255], lore: 'Gothic fins. The engine opens into rings of light.' },
    { id: 'sr_phantom', s: 'liv', n: 'Phantom Orbit rocket', r: 'e', p: 2300, c: [110, 225, 255], lore: 'A sharp shape with a ghost behind it. The trail ends in stars.' },
    { id: 'sr_orrery', s: 'mlt', n: 'Orrery moonlet', r: 'e', p: 2400, c: [255, 210, 130], lore: 'Delicate rings that change alignment as it travels.' },
    { id: 'sr_horizon', s: 'gate', n: 'Shattered Horizon portal', r: 'e', p: 2400, c: [170, 140, 255], lore: 'Dark fragments circle a deep star-filled opening.' }
  ];
  DEF.forEach(function (i) { i.from = FROM; i.nofx = 1; });
  var BYID = {}; DEF.forEach(function (i) { BYID[i.id] = i; });
  function reg() { var h = W.hubR312; if (!h || !h.addItems) return setTimeout(reg, 300); try { h.addItems(DEF); } catch (e) {} }
  reg();

  // ---------- helpers ----------
  function rngf(seed) { var a = (seed >>> 0) || 1; return function () { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
  function hs(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (+a).toFixed(3) + ')'; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { k = cl(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
  function asm(o, i, n) { var a = o && o.asm != null ? o.asm : 1; if (a >= 1) return 1; return ease((a - (i / (n || 1)) * 0.5) / 0.5); }   // assembly progress of part i (Epic entrance)
  function sph(lo, la, R, rot, tl) { var a = lo + rot, x = Math.cos(la) * Math.sin(a), y = Math.sin(la), z = Math.cos(la) * Math.cos(a), y2 = y * Math.cos(tl) - z * Math.sin(tl), z2 = y * Math.sin(tl) + z * Math.cos(tl); return [x * R, y2 * R, z2]; }
  var FE = {};
  function feat(id, key, mk) { var k = id + '|' + key; return FE[k] || (FE[k] = mk(rngf(hs(k)))); }
  function walk(r, n, lo, la, st) { var o = [[lo, la]], a = r() * TAU; for (var i = 1; i < n; i++) { a += (r() - 0.5) * 1.6; lo += Math.cos(a) * st; la = cl(la + Math.sin(a) * st, -1.3, 1.3); o.push([lo, la]); } return o; }
  function strokeS(x, cx, cy, pts, sp, mz) { var run = false; x.beginPath(); pts.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < (mz || 0.06)) { run = false; return; } if (!run) { x.moveTo(cx + p[0], cy + p[1]); run = true; } else x.lineTo(cx + p[0], cy + p[1]); }); x.stroke(); }
  function lump(x, cx, cy, R, seed, rot) { var r = rngf(seed), a1 = r() * 6, a2 = r() * 6, a3 = r() * 6; x.beginPath(); for (var k = 0; k <= 32; k++) { var th = k / 32 * TAU, rr = R * (1 + 0.055 * Math.sin(th * 3 + a1 + rot) + 0.04 * Math.sin(th * 5 + a2 - rot) + 0.025 * Math.sin(th * 8 + a3)); if (k) x.lineTo(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); else x.moveTo(cx + rr, cy); } x.closePath(); }
  // a rolling rock: base shading, craters, then `over(sp)` inside the rock, then a rim light. P = {b, l, seed, cr}
  function rockCore(x, cx, cy, R, rot, P, over, o) {
    var tl = 0.38, sp = function (lo, la) { return sph(lo, la, R, rot, tl); };
    x.save(); lump(x, cx, cy, R, P.seed, rot * 0.2);
    var g = x.createRadialGradient(cx - R * 0.4, cy - R * 0.44, R * 0.08, cx, cy, R * 1.08); g.addColorStop(0, rgba(P.l, 1)); g.addColorStop(0.5, rgba(P.b, 1)); g.addColorStop(1, rgba(mix(P.b, [0, 0, 0], 0.78), 1)); x.fillStyle = g; x.fill(); x.clip();
    var cr = feat(P.id, 'cr', function (r) { var a = []; for (var i = 0; i < (P.cr || 9); i++) a.push([r() * TAU, (r() - 0.5) * 2.2, 0.1 + r() * 0.2]); return a; });
    cr.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < 0.1) return; var f = p[2], rr = R * q[2] * (0.45 + 0.55 * f); x.save(); x.translate(cx + p[0], cy + p[1]); x.rotate(Math.atan2(p[1], p[0])); x.scale(0.3 + 0.7 * f, 1);
      var g3 = x.createRadialGradient(-rr * 0.2, -rr * 0.2, 0, 0, 0, rr); g3.addColorStop(0, 'rgba(0,0,0,.55)'); g3.addColorStop(0.75, 'rgba(0,0,0,.3)'); g3.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g3; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill();
      x.strokeStyle = rgba(P.l, 0.22 * f); x.lineWidth = Math.max(0.5, R * 0.025); x.beginPath(); x.arc(0, 0, rr * 1.02, 2.4, 5.2); x.stroke(); x.restore(); });
    if (over) over(sp, cx, cy);
    var sg = x.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.1, cx + R * 0.35, cy + R * 0.4, R * 1.3); sg.addColorStop(0, 'rgba(255,255,255,.08)'); sg.addColorStop(0.55, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = sg; x.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
    x.restore();
    if (!P.norim) { x.save(); lump(x, cx, cy, R * 0.99, P.seed, rot * 0.2); var rg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, rgba(P.rim || P.l, 0.7)); rg.addColorStop(0.5, rgba(P.rim || P.l, 0.08)); rg.addColorStop(1, rgba(P.rim || P.l, 0.04)); x.strokeStyle = rg; x.lineWidth = Math.max(0.8, R * 0.04); x.stroke(); x.restore(); }
  }
  function glowDot(x, px, py, r, c, a) { var g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
  function star4(x, px, py, r, c, a) { x.save(); x.fillStyle = rgba(c, a); x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px, py, px + r, py); x.quadraticCurveTo(px, py, px, py + r); x.quadraticCurveTo(px, py, px - r, py); x.quadraticCurveTo(px, py, px, py - r); x.fill(); x.restore(); }

  // ---------- asteroids ----------
  var AP = {
    sr_basalt: { b: [52, 42, 44], l: [132, 104, 100], seed: 11, cr: 10 }, sr_froststone: { b: [58, 60, 70], l: [156, 164, 180], seed: 23, cr: 9, rim: [170, 205, 235] },
    sr_ironstone: { b: [54, 56, 64], l: [138, 144, 160], seed: 37, cr: 9 }, sr_glacier: { b: [20, 38, 78], l: [70, 112, 178], seed: 41, cr: 8, rim: [140, 220, 255] },
    sr_emberforge: { b: [18, 14, 16], l: [66, 48, 44], seed: 53, cr: 8, rim: [255, 140, 70] }, sr_verdant: { b: [20, 40, 34], l: [70, 112, 96], seed: 61, cr: 8, rim: [120, 255, 180] },
    sr_eclipse: { b: [28, 22, 40], l: [90, 70, 130], seed: 71, cr: 7, rim: [170, 120, 255] }, sr_storm: { b: [30, 30, 46], l: [84, 88, 126], seed: 83, cr: 6, rim: [170, 190, 255] },
    sr_bloom: { b: [6, 6, 14], l: [34, 36, 62], seed: 97, cr: 0, rim: [210, 150, 255] }
  };
  function genP(id, c) { c = c || [160, 160, 170]; return { id: id, b: mix(c, [0, 0, 0], 0.7), l: mix(c, [255, 255, 255], 0.1), seed: hs(id), cr: 9, rim: mix(c, [255, 255, 255], 0.4) }; }
  function drawAst(x, id, cx, cy, R, t, o) {
    o = o || {}; var P = AP[id] ? Object.assign({ id: id }, AP[id]) : genP(id, o.c), rot = (o.rot || 0) + t * 0.42, rx = o.react || 0, f;
    if (id === 'sr_basalt') return rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'k', function (r) { var a = []; for (var i = 0; i < 7; i++) a.push(walk(r, 8, r() * TAU, (r() - 0.5) * 1.6, 0.2)); return a; });
      var w = 0.55 + 0.25 * Math.sin(t * 0.8); glowDot(x, cx, cy, R * 1.1, [200, 50, 36], 0.12 * w); x.lineCap = 'round'; x.shadowColor = 'rgba(255,70,40,.8)'; x.shadowBlur = R * 0.15; x.strokeStyle = rgba([255, 96, 64], 0.2 + 0.2 * w); x.lineWidth = Math.max(0.6, R * 0.03); f.forEach(function (ln) { strokeS(x, cx, cy, ln, sp); }); x.shadowBlur = 0; }, o);
    if (id === 'sr_froststone') return rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'p', function (r) { var a = []; for (var i = 0; i < 9; i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.16 + r() * 0.18]); return a; });
      f.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < 0.12) return; var rr = R * q[2] * (0.5 + 0.5 * p[2]); x.save(); x.translate(cx + p[0], cy + p[1]); x.scale(0.4 + 0.6 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); glowDot(x, 0, 0, rr, [196, 222, 245], 0.5 * p[2]); x.restore(); });
      var eg = x.createRadialGradient(cx, cy, R * 0.72, cx, cy, R); eg.addColorStop(0, 'rgba(150,190,230,0)'); eg.addColorStop(1, 'rgba(170,205,235,.34)'); x.fillStyle = eg; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); }, o);
    if (id === 'sr_ironstone') return rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'f', function (r) { var a = []; for (var i = 0; i < 60; i++) a.push([r() * TAU, (r() - 0.5) * 2.4, r() * 6]); return a; });
      f.forEach(function (q) { var p = sp(q[0], q[1]); if (p[2] < 0.1) return; var sh = Math.max(0, Math.sin(q[0] * 2 + rot * 3 + q[2])), a = 0.12 + 0.88 * Math.pow(sh, 3) * p[2]; x.fillStyle = rgba([226, 232, 245], a); var s = Math.max(0.7, R * 0.045 * (0.6 + q[2] / 10)); x.fillRect(cx + p[0] - s / 2, cy + p[1] - s / 2, s, s); if (a > 0.7) { x.fillStyle = rgba([255, 255, 255], (a - 0.7) * 1.4); x.fillRect(cx + p[0] - s * 0.15, cy + p[1] - s * 1.2, s * 0.3, s * 2.4); } }); }, o);
    if (id === 'sr_glacier') { rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 's', function (r) { var a = []; for (var i = 0; i < 6; i++) a.push(walk(r, 9, r() * TAU, (r() - 0.5) * 1.5, 0.22)); return a; });
        x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = 'rgba(120,220,255,.7)'; x.shadowBlur = R * 0.1; f.forEach(function (ln, i) { x.strokeStyle = 'rgba(120,200,255,.32)'; x.lineWidth = Math.max(0.8, R * 0.05); strokeS(x, cx, cy, ln, sp); var ph = (t * 0.22 + i * 0.37) % 1, n = ln.length - 1, k0 = Math.floor(ph * n), seg = ln.slice(k0, k0 + 3); x.strokeStyle = 'rgba(225,250,255,.95)'; x.lineWidth = Math.max(0.9, R * 0.06); strokeS(x, cx, cy, seg, sp); }); x.shadowBlur = 0; }, o);
      for (var j = 0; j < 12; j++) { var ph = (t * 0.35 + j / 12) % 1, a = (j * 2.4 + 1) % TAU; var px = cx - Math.cos(a) * R * (0.6 + ph * 1.2) * 0.9 - R * 0.2 * ph, py = cy + Math.sin(a * 1.7) * R * 0.5 * ph + R * 0.2 * ph; glowDot(x, px, py, R * 0.09, [170, 230, 255], 0.5 * (1 - ph)); } return; }
    if (id === 'sr_emberforge') { rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'm', function (r) { var a = []; for (var i = 0; i < 7; i++) a.push(walk(r, 8, r() * TAU, (r() - 0.5) * 1.8, 0.24)); return a; }); x.lineCap = 'round'; x.lineJoin = 'round';
        f.forEach(function (ln, i) { var p = 0.5 + 0.5 * Math.sin(t * 1.9 + i * 2.1) * Math.sin(t * 0.83 + i * 5.3); x.shadowColor = 'rgba(255,110,30,' + (0.4 + 0.6 * p) + ')'; x.shadowBlur = R * (0.08 + 0.2 * p); x.strokeStyle = rgba(mix([255, 90, 20], [255, 220, 120], p), 0.35 + 0.65 * p); x.lineWidth = Math.max(0.8, R * (0.045 + 0.04 * p)); strokeS(x, cx, cy, ln, sp); }); x.shadowBlur = 0; }, o);
      x.globalCompositeOperation = 'lighter'; for (var e = 0; e < 14; e++) { var ph = (t * 0.45 + e * 0.173) % 1, a2 = e * 2.17; var px2 = cx + Math.cos(a2) * R * 0.7 + Math.sin(t + e) * R * 0.15 * ph, py2 = cy + Math.sin(a2) * R * 0.5 - ph * R * 1.15; glowDot(x, px2, py2, Math.max(1.2, R * 0.07 * (1 - ph)), [255, 170, 70], 0.9 * (1 - ph)); } x.globalCompositeOperation = 'source-over'; return; }
    if (id === 'sr_verdant') { rockCore(x, cx, cy, R, rot, P, function (sp) { f = feat(id, 'v', function (r) { var a = [], mk = function (lo, la, ang, len, d) { var ln = [[lo, la]]; for (var i = 0; i < 4; i++) { lo += Math.cos(ang) * len; la = cl(la + Math.sin(ang) * len, -1.3, 1.3); ln.push([lo, la]); ang += (r() - 0.5) * 0.7; } a.push(ln); if (d > 0) { mk(lo, la, ang + 0.7, len * 0.8, d - 1); mk(lo, la, ang - 0.7, len * 0.8, d - 1); } }; for (var s = 0; s < 4; s++) mk(r() * TAU, (r() - 0.5) * 1.4, r() * TAU, 0.2, 2); return a; });
        x.lineCap = 'round'; x.shadowColor = 'rgba(100,255,170,.8)'; x.shadowBlur = R * 0.1; f.forEach(function (ln, i) { var p = 0.55 + 0.45 * Math.sin(t * 1.3 + i * 0.9); x.strokeStyle = rgba([110, 255, 180], 0.35 + 0.5 * p); x.lineWidth = Math.max(0.6, R * 0.035); strokeS(x, cx, cy, ln, sp); }); x.shadowBlur = 0; }, o);
      x.globalCompositeOperation = 'lighter'; for (var q = 0; q < 8; q++) { var an = t * (0.3 + (q % 3) * 0.12) + q * 0.8, rx2 = R * (1.35 + 0.18 * (q % 3)); glowDot(x, cx + Math.cos(an) * rx2, cy + Math.sin(an) * rx2 * 0.45, Math.max(1.4, R * 0.075), [150, 255, 200], 0.55 + 0.35 * Math.sin(t * 2 + q)); } x.globalCompositeOperation = 'source-over'; return; }
    if (id === 'sr_eclipse') { var arch = [[1.45, 0.34, 0.7], [1.7, 0.4, -0.45], [1.95, 0.46, 0.3], [1.55, 0.3, -0.9]], spd = 1 + 2.2 * rx;
      var drawArch = function (i, front) { var a = arch[i], an = t * a[2] * spd + i * 1.7, ss = Math.sin(an); if ((ss > 0) !== front) return; var k = asm(o, i + 1, 6), px = cx + Math.cos(an) * R * a[0] * (1 + (1 - k) * 2), py = cy + ss * R * a[0] * a[1], sc = (0.8 + 0.25 * ss) * R * 0.5 * k; x.save(); x.translate(px, py); x.rotate(Math.cos(an) * 0.35); x.globalAlpha = k; x.shadowColor = rgba([170, 110, 255], 0.9); x.shadowBlur = R * (0.18 + 0.3 * rx);
          var gg = x.createLinearGradient(0, -sc, 0, sc); gg.addColorStop(0, 'rgb(86,60,140)'); gg.addColorStop(1, 'rgb(26,18,44)'); x.fillStyle = gg; x.beginPath(); x.moveTo(-sc * 0.62, sc * 0.7); x.lineTo(-sc * 0.62, -sc * 0.1); x.arc(0, -sc * 0.1, sc * 0.62, Math.PI, 0); x.lineTo(sc * 0.62, sc * 0.7); x.lineTo(sc * 0.3, sc * 0.7); x.lineTo(sc * 0.3, -sc * 0.1); x.arc(0, -sc * 0.1, sc * 0.3, 0, Math.PI, true); x.lineTo(-sc * 0.3, sc * 0.7); x.closePath(); x.fill(); x.shadowBlur = 0; x.strokeStyle = rgba([190, 150, 255], 0.55); x.lineWidth = Math.max(0.6, R * 0.025); x.stroke(); x.restore(); };
      for (var i0 = 0; i0 < 4; i0++) drawArch(i0, false);
      rockCore(x, cx, cy, R * 0.82, rot, P, function (sp) { var pg = x.createRadialGradient(cx + R * 0.3, cy + R * 0.3, 0, cx + R * 0.3, cy + R * 0.3, R * 1.1); pg.addColorStop(0, rgba([150, 90, 255], 0.5 + 0.3 * rx)); pg.addColorStop(1, 'rgba(60,30,120,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = pg; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); x.globalCompositeOperation = 'source-over'; }, o);
      x.save(); x.shadowColor = rgba([170, 110, 255], 0.9); x.shadowBlur = R * 0.3; x.strokeStyle = rgba([190, 140, 255], 0.55 + 0.3 * rx); x.lineWidth = Math.max(1, R * 0.05); x.beginPath(); x.arc(cx, cy, R * 0.83, 2.5, 5.3); x.stroke(); x.restore();
      for (var i1 = 0; i1 < 4; i1++) drawArch(i1, true); return; }
    if (id === 'sr_storm') { var N = 6, fr = [], core = R * 0.34, pul = 0.75 + 0.25 * Math.sin(t * 3) + rx * 0.6;
      for (var i = 0; i < N; i++) { var k = asm(o, i + 1, 8), an = t * 0.18 + i * TAU / N, rr = R * (0.98 + 0.12 * Math.sin(t * 0.9 + i) + 0.3 * rx) * (1 + (1 - k) * 2.4); fr.push({ x: cx + Math.cos(an) * rr - (o.lx || 0) * (0.7 + 0.12 * i), y: cy + Math.sin(an) * rr * 0.8 - (o.ly || 0) * (0.7 + 0.12 * i), a: an + t * 0.5, k: k }); }
      glowDot(x, cx, cy, R * (1.5 + rx), [140, 160, 255], 0.35 * pul); x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = 'rgba(160,180,255,.95)'; x.shadowBlur = R * 0.2;
      var sd = Math.floor(t * 12), arcs = []; for (i = 0; i < N; i++) { arcs.push([i, (i + 1) % N]); if (rx > 0.2) arcs.push([i, -1]); } arcs.forEach(function (q, ai) { var A = fr[q[0]], B = q[1] < 0 ? { x: cx, y: cy } : fr[q[1]], r = rngf(sd * 97 + ai * 13 + 5), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; if (r() < 0.25 - rx * 0.3) return; x.beginPath(); x.moveTo(A.x, A.y); for (var s = 1; s < 5; s++) { var u = s / 5, j = (r() - 0.5) * R * 0.28; x.lineTo(A.x + dx * u + nx * j, A.y + dy * u + ny * j); } x.lineTo(B.x, B.y); x.strokeStyle = rgba([205, 220, 255], (0.45 + 0.4 * r()) * (q[1] < 0 ? 1 : 0.8) * Math.min(A.k, 1)); x.lineWidth = Math.max(0.7, R * (0.03 + 0.03 * rx)); x.stroke(); });
      x.shadowBlur = 0; fr.forEach(function (F, i) { var r = rngf(i * 31 + 7), s = R * (0.2 + 0.1 * r()); x.save(); x.translate(F.x, F.y); x.rotate(F.a); x.globalAlpha = F.k; x.beginPath(); for (var v = 0; v < 5; v++) { var th = v / 5 * TAU, rr = s * (0.7 + 0.5 * rngf(i * 7 + v)()); v ? x.lineTo(Math.cos(th) * rr, Math.sin(th) * rr) : x.moveTo(rr, 0); } x.closePath(); var g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, rgba([100, 104, 150], 1)); g.addColorStop(1, rgba([22, 22, 36], 1)); x.fillStyle = g; x.fill(); x.strokeStyle = rgba([170, 190, 255], 0.5); x.lineWidth = Math.max(0.6, R * 0.02); x.stroke(); x.restore(); });
      var cg = x.createRadialGradient(cx, cy, 0, cx, cy, core * (1 + 0.5 * rx)); cg.addColorStop(0, 'rgba(255,255,255,1)'); cg.addColorStop(0.35, rgba([190, 205, 255], 0.9)); cg.addColorStop(1, rgba([120, 140, 255], 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = cg; x.beginPath(); x.arc(cx, cy, core * (1.4 + 0.6 * rx), 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; return; }
    if (id === 'sr_bloom') { var open = cl(0.5 + 0.5 * Math.sin(t * 0.55 - 1) + 0.55 * rx, 0, 1.2), NB = 9, i2;
      for (var pass = 0; pass < 2; pass++) for (i2 = 0; i2 < NB; i2++) { var front = (i2 % 2 === 0), k2 = asm(o, i2 + 1, NB + 2); if ((pass === 1) !== front) continue; var an2 = i2 * TAU / NB + t * 0.1 + open * 0.3 * (i2 % 2 ? 1 : -1), L = R * (0.75 + 1.15 * open) * (0.9 + 0.1 * (i2 % 3)) * k2, W2 = R * 0.22 * (0.7 + 0.4 * open), r0 = R * 0.38; x.save(); x.translate(cx, cy); x.rotate(an2); x.scale(1, 0.86 + 0.14 * Math.sin(t * 0.5 + i2)); x.globalAlpha = 0.55 + 0.45 * k2; var hu = [mix([150, 110, 255], [255, 130, 210], i2 / NB), mix([90, 230, 255], [190, 130, 255], i2 / NB)], g = x.createLinearGradient(r0, 0, r0 + L, 0); g.addColorStop(0, rgba(hu[0], 0.9)); g.addColorStop(1, rgba(hu[1], 0.15)); x.shadowColor = rgba(hu[0], 0.7); x.shadowBlur = R * 0.15; x.fillStyle = g; x.beginPath(); x.moveTo(r0, 0); x.quadraticCurveTo(r0 + L * 0.45, -W2, r0 + L, 0); x.quadraticCurveTo(r0 + L * 0.45, W2, r0, 0); x.fill(); x.shadowBlur = 0; x.strokeStyle = rgba([255, 255, 255], 0.35); x.lineWidth = Math.max(0.5, R * 0.015); x.beginPath(); x.moveTo(r0, 0); x.lineTo(r0 + L * 0.95, 0); x.stroke(); x.restore(); }
      x.save(); x.translate(cx, cy); x.rotate(t * 0.15); var cr = R * 0.45; x.beginPath(); for (i2 = 0; i2 < 6; i2++) { var th = i2 / 6 * TAU; i2 ? x.lineTo(Math.cos(th) * cr, Math.sin(th) * cr) : x.moveTo(cr, 0); } x.closePath(); var kg = x.createLinearGradient(-cr, -cr, cr, cr); kg.addColorStop(0, 'rgb(34,36,66)'); kg.addColorStop(0.5, 'rgb(6,6,14)'); kg.addColorStop(1, 'rgb(2,2,6)'); x.fillStyle = kg; x.fill(); x.strokeStyle = rgba([215, 160, 255], 0.75); x.lineWidth = Math.max(0.8, R * 0.035); x.stroke(); x.lineWidth = Math.max(0.5, R * 0.015); x.strokeStyle = rgba([215, 160, 255], 0.35); x.beginPath(); for (i2 = 0; i2 < 6; i2 += 2) { var t2 = i2 / 6 * TAU; x.moveTo(0, 0); x.lineTo(Math.cos(t2) * cr, Math.sin(t2) * cr); } x.stroke(); x.restore();
      x.globalCompositeOperation = 'lighter'; for (var q2 = 0; q2 < 18; q2++) { var ph = (t * 0.3 + q2 * 0.131) % 1, ba = q2 * TAU / NB + t * 0.1, dd = R * (0.8 + 1.5 * ph); glowDot(x, cx + Math.cos(ba) * dd + Math.sin(q2 * 3 + t) * R * 0.08, cy + Math.sin(ba) * dd, Math.max(0.9, R * 0.045), q2 % 2 ? [255, 150, 230] : [120, 230, 255], 0.8 * (1 - ph)); } x.globalCompositeOperation = 'source-over'; return; }
    rockCore(x, cx, cy, R, rot, P, null, o);   // other (older) items: a rock in the item colour
  }

  // ---------- moonlets ----------
  function moonBase(x, cx, cy, R, rot, c, seed, rim) { var P = { id: 'm' + seed, b: mix(c, [0, 0, 0], 0.72), l: mix(c, [255, 255, 255], 0.05), seed: seed, cr: 6, rim: rim || mix(c, [255, 255, 255], 0.5) }; rockCore(x, cx, cy, R, rot, P, null); x.save(); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.clip(); x.restore(); }
  function ringArc(x, cx, cy, rx, ry, tilt, a0, a1, front, w, col, al) { x.save(); x.translate(cx, cy); x.rotate(tilt); x.beginPath(); var n = 28; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, s = Math.sin(a); if ((s >= 0) !== front) { if (i) x.moveTo(rx * Math.cos(a1), ry * Math.sin(a1)); continue; } var px = Math.cos(a) * rx, py = s * ry; if (!i || (Math.sin(a0 + (a1 - a0) * (i - 1) / n) >= 0) !== front) x.moveTo(px, py); else x.lineTo(px, py); } x.strokeStyle = rgba(col, al); x.lineWidth = w; x.lineCap = 'round'; x.stroke(); x.restore(); }
  function drawMlt(x, id, cx, cy, R, t, o) {
    o = o || {}; var rot = (o.rot || 0) + t * 0.3, rx = o.react || 0;
    if (id === 'sr_halo') { var tl = -0.4 + 0.25 * Math.sin(t * 0.3), rr = R * 1.75, ry = rr * 0.34, col = [190, 225, 255], segs = [[0, 1.3], [1.9, 3.4], [4.0, 5.2]];
      segs.forEach(function (s) { var sh = t * 0.9; ringArc(x, cx, cy, rr, ry, tl, s[0] + sh, s[1] + sh, false, Math.max(1, R * 0.09), col, 0.55); }); moonBase(x, cx, cy, R, rot, [120, 150, 190], 5, [190, 225, 255]);
      segs.forEach(function (s) { var sh = t * 0.9; ringArc(x, cx, cy, rr, ry, tl, s[0] + sh, s[1] + sh, true, Math.max(1, R * 0.1), col, 0.95); }); return; }
    if (id === 'sr_orrery') { var N = 3, rad = [1.45, 1.95, 2.45], sp = [0.35, -0.5, 0.7], al = o.align != null ? o.align : 0; var T2 = t * (1 + 3 * rx), parts = [];
      var mk = function (front) { for (var i = 0; i < N; i++) { var k = asm(o, i + 1, 5), tl = 0.5 * Math.sin(T2 * 0.25 + i * 2.0) + (i - 1) * 0.55 + al * (1 - i * 0.4), ry = rad[i] * R * (0.28 + 0.2 * Math.abs(Math.sin(T2 * 0.2 + i))); ringArc(x, cx, cy, rad[i] * R * k, ry * k, tl, 0, TAU, front, Math.max(0.7, R * 0.045), i % 2 ? [120, 230, 220] : [255, 215, 140], front ? 0.9 : 0.45); var f = 2 + i; for (var j = 0; j < f; j++) { var a = T2 * sp[i] * 1.6 + j * TAU / f + i; if ((Math.sin(a) >= 0) !== front) continue; var px = Math.cos(a) * rad[i] * R * k, py = Math.sin(a) * ry * k, c = Math.cos(tl), s = Math.sin(tl); x.fillStyle = rgba(i % 2 ? [150, 255, 240] : [255, 235, 170], 0.95 * k); x.beginPath(); x.arc(cx + px * c - py * s, cy + px * s + py * c, Math.max(0.9, R * 0.08), 0, TAU); x.fill(); } } };
      mk(false); moonBase(x, cx, cy, R * 0.82, rot, [200, 150, 90], 9, [255, 220, 150]); mk(true); return; }
    moonBase(x, cx, cy, R, rot, o.c || [120, 126, 146], hs(id || 'q') % 90, [200, 210, 235]);   // Quiet Orbit and other moonlets
  }

  // ---------- rockets (local box: x 0..46, nose y 0, engine y 72) ----------
  var RC = { sr_dusttrail: [214, 170, 120], sr_surveyor: [120, 176, 200], sr_comet: [140, 225, 255], sr_twinflare: [255, 150, 90], sr_cathedral: [185, 120, 255], sr_phantom: [110, 225, 255] };
  function P2(d) { return new Path2D(d); }
  function hullFill(x, path, a, b, glow) { var g = x.createLinearGradient(8, 0, 38, 0); g.addColorStop(0, rgba(a, 1)); g.addColorStop(1, rgba(b, 1)); x.save(); if (glow) { x.shadowColor = rgba(glow, 0.7); x.shadowBlur = 7; } x.fillStyle = g; x.fill(path); x.restore(); }
  function hull(x, id, t, o) {
    o = o || {}; var c = o.c || RC[id] || [150, 160, 180], k;
    if (id === 'sr_dusttrail') { x.fillStyle = 'rgb(40,38,44)'; x.fill(P2('M12 56L3 74 12 70Z')); x.fill(P2('M34 56L43 74 34 70Z')); hullFill(x, P2('M23 6C33 18 35 42 34 70H12C11 42 13 18 23 6Z'), [34, 33, 40], [62, 60, 68]); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(14, 64, 18, 6); x.fillStyle = rgba(mix(c, [0, 0, 0], 0.4), 0.9); x.beginPath(); x.arc(23, 33, 3.2, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,225,190,.22)'; x.beginPath(); x.arc(22.2, 32.2, 1.3, 0, TAU); x.fill(); x.fillStyle = 'rgb(24,22,28)'; x.fill(P2('M16 70H30L28 75H18Z')); return; }
    if (id === 'sr_surveyor') { x.fillStyle = 'rgb(44,48,56)'; x.fill(P2('M16 56L7 73 16 69Z')); x.fill(P2('M30 56L39 73 30 69Z')); hullFill(x, P2('M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z'), [50, 55, 64], [92, 100, 112]); x.save(); x.clip(P2('M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z')); x.fillStyle = 'rgba(205,214,226,.55)'; x.fillRect(14, 28, 18, 1.4); x.fillRect(14, 50, 18, 1.4); x.fillStyle = rgba([110, 190, 215], 0.8); x.fillRect(14, 38, 18, 3); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(19, 8, 1.4, 56); x.restore(); x.fillStyle = 'rgb(26,28,34)'; x.fill(P2('M18 70H28L26.5 75H19.5Z')); return; }
    if (id === 'sr_comet') { x.fillStyle = 'rgb(70,96,128)'; x.fill(P2('M19.5 46L-2 76 5 78 19.5 66Z')); x.fill(P2('M26.5 46L48 76 41 78 26.5 66Z')); x.fillStyle = 'rgba(180,235,255,.4)'; x.fill(P2('M19.5 46L-2 76 3 76 19.5 52Z')); x.fill(P2('M26.5 46L48 76 43 76 26.5 52Z')); hullFill(x, P2('M23 0C26.5 12 27.5 38 26.5 68H19.5C18.5 38 19.5 12 23 0Z'), [150, 190, 226], [232, 246, 255], [140, 225, 255]); x.fillStyle = rgba([120, 235, 255], 0.9); x.fillRect(22.4, 14, 1.2, 46); glowDot(x, 23, 72, 6, [150, 245, 255], 0.9); return; }
    if (id === 'sr_twinflare') { x.fillStyle = 'rgb(30,32,44)'; x.fill(P2('M8 56L-1 72 8 68Z')); x.fill(P2('M38 56L47 72 38 68Z')); hullFill(x, P2('M23 8C38 18 40 46 38 70H8C6 46 8 18 23 8Z'), [24, 26, 36], [52, 56, 72]); x.fillStyle = 'rgb(16,16,22)'; x.fillRect(10, 70, 9, 6); x.fillRect(27, 70, 9, 6); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(22, 14, 2, 50); glowDot(x, 15, 62, 7, [255, 150, 80], 0.95); glowDot(x, 31, 62, 7, [90, 230, 255], 0.95); x.fillStyle = '#fff'; x.beginPath(); x.arc(15, 62, 1.8, 0, TAU); x.arc(31, 62, 1.8, 0, TAU); x.fill(); return; }
    if (id === 'sr_cathedral') { var fin = function (m) { x.save(); if (m) { x.translate(46, 0); x.scale(-1, 1); } var g = x.createLinearGradient(0, 0, 14, 0); g.addColorStop(0, 'rgb(14,10,24)'); g.addColorStop(1, 'rgb(34,22,56)'); x.fillStyle = g; x.shadowColor = 'rgba(185,120,255,.55)'; x.shadowBlur = 5; x.fill(P2('M14 74V48Q14 30 3 12Q-3 38 -1 68L3 82Z')); x.shadowBlur = 0; x.strokeStyle = 'rgba(190,140,255,.6)'; x.lineWidth = 0.8; x.stroke(P2('M12 70V50Q12 36 4 22')); x.stroke(P2('M7 74V54')); x.restore(); }; fin(0); fin(1);
      hullFill(x, P2('M23 0C30 12 33 38 32 70H14C13 38 16 12 23 0Z'), [8, 6, 14], [24, 16, 40], [185, 120, 255]); x.strokeStyle = 'rgba(200,150,255,.6)'; x.lineWidth = 0.9; x.stroke(P2('M23 0C30 12 33 38 32 70H14C13 38 16 12 23 0Z')); x.fillStyle = 'rgb(2,2,6)'; x.fill(P2('M19 62V42Q19 32 23 25Q27 32 27 42V62Z')); x.strokeStyle = 'rgba(210,170,255,.8)'; x.stroke(P2('M19 62V42Q19 32 23 25Q27 32 27 42V62Z')); x.fillRect(22.6, 25, 0.8, 37); glowDot(x, 23, 46, 5, [190, 130, 255], 0.5 + 0.3 * Math.sin(t * 2)); x.fillStyle = 'rgb(10,8,16)'; x.fill(P2('M17 70H29L27 76H19Z')); return; }
    if (id === 'sr_phantom') { var ph = function (dx, dy, fa, sa) { x.save(); x.translate(dx, dy); x.fillStyle = fa; x.fill(P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z')); if (sa) { x.strokeStyle = sa; x.lineWidth = 0.9; x.stroke(P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z')); } x.restore(); };
      ph(-7 + Math.sin(t * 1.7) * 1.2, 11, 'rgba(120,230,255,.13)', 'rgba(140,235,255,.4)');
      hullFill(x, P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z'), [12, 16, 26], [34, 44, 62], [110, 225, 255]); x.strokeStyle = 'rgba(120,230,255,.85)'; x.lineWidth = 0.9; x.stroke(P2('M28 0L38 26L32 42L44 72L20 68L8 56L16 34Z')); x.fillStyle = 'rgba(120,235,255,.9)'; x.fill(P2('M27 14L31 26L25 24Z')); x.strokeStyle = 'rgba(120,230,255,.35)'; x.beginPath(); x.moveTo(28, 2); x.lineTo(22, 60); x.stroke(); return; }
    // older / other rockets: a clean hull in the item colour
    hullFill(x, P2('M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z'), mix(c, [0, 0, 0], 0.7), mix(c, [0, 0, 0], 0.35), c); x.fillStyle = rgba(c, 0.5); x.fillRect(16, 56, 14, 2); x.fillStyle = 'rgb(20,22,28)'; x.fill(P2('M18 70H28L26.5 75H19.5Z'));
  }
  function flameP(x, X, L, w, col, core) { var g = x.createLinearGradient(0, 72, 0, 72 + L); g.addColorStop(0, rgba(core || [255, 255, 255], 0.95)); g.addColorStop(0.35, rgba(col, 0.9)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(X - w, 72); x.quadraticCurveTo(X + (Math.random() - 0.5) * 2, 72 + L * 1.1, X + w, 72); x.closePath(); x.fill(); }
  function flame(x, id, fl, t, o) {   // local coordinates, fl = flame length in local units (about 14..40)
    o = o || {}; x.save(); x.globalCompositeOperation = 'lighter';
    if (id === 'sr_dusttrail') { flameP(x, 23, fl * 0.8, 5.5, [255, 170, 90]); glowDot(x, 23, 76, 9, [255, 190, 120], 0.35); }
    else if (id === 'sr_surveyor') { flameP(x, 23, fl * 0.7, 3.2, [120, 200, 255], [220, 245, 255]); glowDot(x, 23, 76, 7, [150, 210, 255], 0.35); }
    else if (id === 'sr_comet') { flameP(x, 23, fl * 1.25, 2.6, [120, 235, 255], [255, 255, 255]); glowDot(x, 23, 74, 9, [140, 240, 255], 0.55); }
    else if (id === 'sr_twinflare') { flameP(x, 15, fl * 0.95, 3.8, [255, 140, 70]); flameP(x, 31, fl * 0.95, 3.8, [70, 225, 255]); glowDot(x, 15, 76, 7, [255, 150, 80], 0.4); glowDot(x, 31, 76, 7, [80, 230, 255], 0.4); }
    else if (id === 'sr_cathedral') { flameP(x, 23, fl * 0.75, 3.8, [190, 120, 255], [240, 220, 255]); var age = o.age != null ? o.age : 99; for (var i = 0; i < 4; i++) { var a = age - i * 0.14; if (a < 0 || a > 1.5) continue; var u = a / 1.5, rr = 5 + u * 28; x.strokeStyle = rgba(i % 2 ? [150, 210, 255] : [210, 150, 255], 0.85 * (1 - u)); x.lineWidth = 1.4 * (1 - u) + 0.5; x.beginPath(); x.ellipse(23, 78 + u * 6, rr, rr * 0.34, 0, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(23 - rr * 0.5, 78 + u * 6); x.lineTo(23, 78 + u * 6 + rr * 0.45); x.lineTo(23 + rr * 0.5, 78 + u * 6); x.stroke(); } }
    else if (id === 'sr_phantom') { flameP(x, 23, fl * 1.0, 3.4, [110, 225, 255], [240, 255, 255]); flameP(x, 19, fl * 0.5, 2, [190, 160, 255]); flameP(x, 27, fl * 0.5, 2, [190, 160, 255]); }
    else { flameP(x, 23, fl, 4, o.c || [255, 190, 120]); }
    x.restore();
  }
  // trail in world coordinates; pts = newest first [{x,y}], H = rocket height in px
  function trail(x, id, pts, t, H, o) {
    if (!pts || pts.length < 3) return; var n = pts.length, c = (o && o.c) || RC[id] || [255, 200, 150];
    function dir(i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
    x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
    if (id === 'sr_dusttrail') { for (var i = 2; i < n; i += 2) { var u = i / n, r = rngf(i * 17 + 3), d = dir(i); var ox = -d[1] * (r() - 0.5) * H * 0.3 * (0.3 + u), oy = d[0] * (r() - 0.5) * H * 0.3 * (0.3 + u); glowDot(x, pts[i].x + ox, pts[i].y + oy, H * (0.05 + 0.08 * u), [255, 190, 130], 0.5 * (1 - u)); } }
    else if (id === 'sr_surveyor') { x.strokeStyle = 'rgba(150,215,255,.5)'; for (var k = 1; k < Math.min(n, 18); k++) { x.lineWidth = H * 0.1 * (1 - k / 18); x.globalAlpha = 0.6 * (1 - k / 18); x.beginPath(); x.moveTo(pts[k - 1].x, pts[k - 1].y); x.lineTo(pts[k].x, pts[k].y); x.stroke(); } }
    else if (id === 'sr_comet') { var m = Math.min(n, 34); for (var k2 = 1; k2 < m; k2++) { var u2 = k2 / m; x.strokeStyle = rgba([140, 235, 255], 0.85 * (1 - u2)); x.lineWidth = H * 0.2 * (1 - u2); x.beginPath(); x.moveTo(pts[k2 - 1].x, pts[k2 - 1].y); x.lineTo(pts[k2].x, pts[k2].y); x.stroke(); x.strokeStyle = rgba([255, 255, 255], 0.9 * (1 - u2)); x.lineWidth = H * 0.05 * (1 - u2); x.stroke(); } }
    else if (id === 'sr_twinflare') { [-1, 1].forEach(function (sd) { var m3 = Math.min(n, 30); x.strokeStyle = sd < 0 ? 'rgba(255,150,80,.8)' : 'rgba(80,225,255,.8)'; x.beginPath(); for (var k3 = 0; k3 < m3; k3++) { var u3 = k3 / m3, d3 = dir(k3), off = H * (0.15 + 0.1 * Math.sin(u3 * 8 - t * 5 + (sd > 0 ? 3.14 : 0))) * sd * (0.5 + u3), px = pts[k3].x - d3[1] * off, py = pts[k3].y + d3[0] * off; k3 ? x.lineTo(px, py) : x.moveTo(px, py); } x.lineWidth = H * 0.06; x.globalAlpha = 0.75; x.stroke(); }); }
    else if (id === 'sr_cathedral') { for (var q = 3; q < n; q += 5) { var u4 = q / n, d4 = dir(q), ang = Math.atan2(d4[1], d4[0]) + Math.PI / 2, s = H * 0.2 * (1 - u4 * 0.5); x.save(); x.translate(pts[q].x, pts[q].y); x.rotate(ang); x.strokeStyle = rgba(q % 10 ? [210, 150, 255] : [150, 200, 255], 0.7 * (1 - u4)); x.lineWidth = 1.1; x.beginPath(); x.moveTo(-s * 0.5, s * 0.6); x.lineTo(-s * 0.5, -s * 0.1); x.quadraticCurveTo(-s * 0.5, -s * 0.6, 0, -s * 0.85); x.quadraticCurveTo(s * 0.5, -s * 0.6, s * 0.5, -s * 0.1); x.lineTo(s * 0.5, s * 0.6); x.stroke(); x.restore(); } }
    else if (id === 'sr_phantom') { var m5 = Math.min(n, 36); x.strokeStyle = 'rgba(120,230,255,.7)'; x.beginPath(); var last = null; for (var k5 = 0; k5 < m5; k5++) { var u5 = k5 / m5, d5 = dir(k5), off5 = H * 0.5 * u5 * u5 * Math.sin(u5 * 3.2 + t * 1.5), px5 = pts[k5].x - d5[1] * off5, py5 = pts[k5].y + d5[0] * off5; k5 ? x.lineTo(px5, py5) : x.moveTo(px5, py5); last = [px5, py5, u5, d5]; if (k5 > 14 && k5 % 4 === 0) star4(x, px5 + (rngf(k5)() - 0.5) * H * 0.3, py5 + (rngf(k5 + 9)() - 0.5) * H * 0.3, H * 0.05 * (1 - u5 * 0.6), [190, 245, 255], 0.9 * (1 - u5)); } x.lineWidth = H * 0.07; x.globalAlpha = 0.7; x.stroke(); }
    else { x.strokeStyle = rgba(c, 0.5); for (var k6 = 1; k6 < Math.min(n, 20); k6++) { x.lineWidth = H * 0.1 * (1 - k6 / 20); x.beginPath(); x.moveTo(pts[k6 - 1].x, pts[k6 - 1].y); x.lineTo(pts[k6].x, pts[k6].y); x.stroke(); } }
    x.restore();
  }
  function drawRk(x, id, cx, cy, H, t, o) {   // upright rocket at (cx, cy), height H; o.fl = flame 0..1, o.rot = lean, o.age = seconds since launch
    o = o || {}; var k = H / 84; x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(k, k); x.translate(-23, -42);
    var fl = (o.fl != null ? o.fl : 0.5) * 34 * (0.85 + 0.3 * Math.sin(t * 31 + (id || '').length)); if (o.fl !== 0) flame(x, id, Math.max(8, fl), t, o); hull(x, id, t, o); x.restore();
  }

  // ---------- portals (local coordinates, centre 0, half-length L, half-thickness th) ----------
  function portal(x, id, L, th, t, al, e, sd, c, rx, rp) {
    rx = rx || 0; al = al == null ? 1 : al; e = e == null ? 1 : e; L *= Math.max(0.1, e); th *= Math.max(0.2, e);
    if (id === 'sr_tidal') {
      x.save(); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.clip();
      var g = x.createLinearGradient(0, -th, 0, th); g.addColorStop(0, 'rgb(4,22,52)'); g.addColorStop(0.5, 'rgb(8,52,104)'); g.addColorStop(1, 'rgb(2,10,28)'); x.fillStyle = g; x.fillRect(-L, -th, 2 * L, 2 * th);
      for (var b = 0; b < 5; b++) { x.beginPath(); for (var i = 0; i <= 24; i++) { var u = i / 24, px = -L + u * 2 * L, py = (b - 2) * th * 0.38 + Math.sin(u * 7 + t * (1.4 + b * 0.25) + b * 1.3) * th * 0.1 * (1 + rx); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.strokeStyle = rgba(mix([60, 160, 255], [190, 240, 255], b / 5), 0.45 * al); x.lineWidth = Math.max(0.8, th * 0.07); x.stroke(); }
      x.fillStyle = 'rgba(210,245,255,.7)'; for (var s2 = 0; s2 < 9; s2++) { var r = rngf(s2 * 7 + 3 + sd | 0); glowDot(x, (r() * 2 - 1) * L * 0.8, (r() * 2 - 1) * th * 0.7 + Math.sin(t * 2 + s2) * th * 0.05, th * 0.1, [200, 240, 255], 0.5 * (0.5 + 0.5 * Math.sin(t * 1.6 + s2 * 2))); }
      x.restore();
      x.lineCap = 'round'; x.shadowColor = 'rgba(90,190,255,.9)'; x.shadowBlur = 14 * al; x.strokeStyle = rgba([110, 205, 255], 0.95 * al); x.lineWidth = Math.max(2, th * 0.12); x.beginPath(); for (var j = 0; j <= 72; j++) { var a = j / 72 * TAU, w = 1 + 0.028 * Math.sin(a * 9 + t * 3) + 0.03 * rx * Math.sin(a * 5 - t * 9); j ? x.lineTo(Math.cos(a) * L * w, Math.sin(a) * th * w) : x.moveTo(L * w, 0); } x.closePath(); x.stroke(); x.shadowBlur = 0;
      (rp || []).forEach(function (q) { var u = cl(q, 0, 1); if (u <= 0 || u >= 1) return; x.strokeStyle = rgba([170, 230, 255], 0.8 * (1 - u)); x.lineWidth = Math.max(1, th * 0.06); x.beginPath(); x.ellipse(0, 0, L * (0.25 + 0.8 * u), th * (0.25 + 0.8 * u), 0, 0, TAU); x.stroke(); });
      return;
    }
    if (id === 'sr_horizon') {
      x.save(); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.clip(); var g2 = x.createRadialGradient(0, 0, 0, 0, 0, L); g2.addColorStop(0, 'rgb(2,2,10)'); g2.addColorStop(0.75, 'rgb(6,4,20)'); g2.addColorStop(1, 'rgb(22,12,52)'); x.fillStyle = g2; x.fillRect(-L, -th, 2 * L, 2 * th);
      for (var q2 = 0; q2 < 34; q2++) { var r2 = rngf(q2 * 13 + 5); var tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + r2()) + q2)); x.fillStyle = 'rgba(235,235,255,' + (0.8 * tw) + ')'; x.beginPath(); x.arc((r2() * 2 - 1) * L * 0.9, (r2() * 2 - 1) * th * 0.85, 0.6 + r2() * 1.1, 0, TAU); x.fill(); }
      x.restore();
      x.strokeStyle = rgba([180, 150, 255], 0.55 * al); x.shadowColor = 'rgba(160,130,255,.8)'; x.shadowBlur = 10 * al; x.lineWidth = Math.max(1.4, th * 0.07); x.setLineDash([L * 0.5, L * 0.18, L * 0.22, L * 0.2]); x.lineDashOffset = -t * L * 0.15; x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.stroke(); x.setLineDash([]); x.shadowBlur = 0;
      var N = 8, spread = 1 + 0.7 * rx; for (var f = 0; f < N; f++) { var k = asm(null, f, N), an = t * (0.35 + 1.4 * rx) + f * TAU / N, rr = 1.2 * spread, px2 = Math.cos(an) * L * rr, py2 = Math.sin(an) * th * rr * 1.1, s = th * (0.28 + 0.12 * (f % 3)); x.save(); x.translate(px2, py2); x.rotate(an * 2 + f); x.beginPath(); x.moveTo(-s, -s * 0.4); x.lineTo(s * 0.8, -s * 0.7); x.lineTo(s * 0.5, s * 0.6); x.lineTo(-s * 0.7, s * 0.4); x.closePath(); var gg = x.createLinearGradient(-s, -s, s, s); gg.addColorStop(0, 'rgb(40,30,70)'); gg.addColorStop(1, 'rgb(6,4,14)'); x.fillStyle = gg; x.fill(); x.strokeStyle = rgba([190, 160, 255], 0.55 + 0.3 * rx); x.lineWidth = 0.9; x.stroke(); x.restore(); }
      return;
    }
    x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.strokeStyle = rgba(c || [215, 225, 255], 0.9); x.lineWidth = 2; x.stroke();
  }

  // ---------- one entry point for any item ----------
  function paint(x, item, cx, cy, size, t, o) {
    o = o || {}; var id = item.id, c = item.c;
    if (item.s === 'ast') return drawAst(x, id, cx, cy, size, t, Object.assign({ c: c }, o));
    if (item.s === 'mlt') return drawMlt(x, id, cx, cy, size, t, Object.assign({ c: c }, o));
    if (item.s === 'liv') return drawRk(x, id, cx, cy, size, t, Object.assign({ c: c }, o));
    if (item.s === 'gate') { x.save(); x.translate(cx, cy); x.rotate(o.rot || -0.3); portal(x, id, size, size * 0.62, t, 1, 1, 0, c, o.react, o.rp); x.restore(); return; }
  }
  W.hubR349 = { rockCore: rockCore, lump: lump, rngf: rngf, hs: hs, feat: feat, walk: walk, strokeS: strokeS, cl: cl, moonBase: moonBase, ringArc: ringArc, L: null, items: DEF, by: BYID, paint: paint, ast: drawAst, mlt: drawMlt, rk: drawRk, hull: hull, flame: flame, trail: trail, portal: portal, sph: sph, glow: glowDot, rgba: rgba, mix: mix, ease: ease, from: FROM, has: function (i) { return !!i && (i.s === 'ast' || i.s === 'liv' || i.s === 'mlt' || i.s === 'gate'); }, isNew: function (id) { return !!BYID[id]; } };
})();

;
// ===== Round 349: shop showroom. Wraps the existing shop screen (script-116) without changing its actions: starfield, big item view, real-item cards, compare, rotate, try effect, equip transition, collection markers. Everything is added after each render of #r312Shop. =====
(function () {
  var W = window, D = document; if (W.hubR349s) return;
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RCOL = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  var CN = { ast: 'Asteroid', liv: 'Rocket', mlt: 'Moonlet', gate: 'Portal skin', thm: 'Theme', ttl: 'Title', abl: 'Ability', gun: 'Gun skin' };
  var cf = 0, zoom = 1, spd = 1, pz = 0, bt = 0, ZM = [1, 1.35, 1.8, 2.4];
  var FXD = { sr_basalt: 'Changes the asteroid. Dark rock with faint red cracks; the cracks warm when it hits the moon.', sr_froststone: 'Changes the asteroid. Pale mineral patches and cool dust; shows best while it turns.', sr_ironstone: 'Changes the asteroid. Metallic flecks that catch the light as it rotates.', sr_dusttrail: 'Changes the rocket. Matte hull with a soft glowing dust trail.', sr_surveyor: 'Changes the rocket. Slim survey hull with a steady engine light.', sr_quiet: 'Changes the moonlets. Smooth grey bodies with craters of different sizes.', sr_glacier: 'Changes the asteroid. Blue-white ice seams over dark rock with a cold glow.', sr_emberforge: 'Changes the asteroid. Molten cracks and rising embers; brighter on impact.', sr_verdant: 'Changes the asteroid. Branching green veins with small fragments near them.', sr_comet: 'Changes the rocket. Swept fins and a narrow comet streak that widens behind it.', sr_twinflare: 'Changes the rocket. Two separate engines with two twisting trails.', sr_halo: 'Changes the moonlets. A thin broken ring around each one.', sr_tidal: 'Changes the portal. Slow idle ripples; a stronger wave when something crosses.', sr_eclipse: 'Changes the asteroid. Dark core with arches around it; the arches light up on impact.', sr_storm: 'Changes the asteroid. Fragments around a bright core with arcs between them; it brightens on impact and the fragments lag when it speeds up.', sr_bloom: 'Changes the asteroid. Blades that open around the core on impact.', sr_cathedral: 'Changes the rocket. Gothic hull with rings around the engine.', sr_phantom: 'Changes the rocket. A translucent echo behind the hull that ends in a star trail.', sr_orrery: 'Changes the moonlets. Small rings turning at different angles and speeds.', sr_horizon: 'Changes the portal. Fragments drift around the opening and spread when something crosses.' };
  var ov = null, obs = null, busy = false, sel = null, cmp = false, rotOff = {}, tReact = 0, asmT0 = 0, trans = null, raf = 0, last = 0, sky = null, stars = null, skyAt = 0;
  function A() { return W.hubR349; } function H() { return W.hubR312; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lean() { return !!W.__r348lean; }
  function item(id) { var h = H(); return h && h.byId ? h.byId[id] : null; }
  function drawable(i) { return !!i && A() && A().has(i); }
  function curTab() { var b = ov && ov.querySelector('.r312-tb.on'); return b ? b.getAttribute('data-i') : ''; }

  // ---------- starfield ----------
  function mkStars() { var r = 7, a = []; for (var i = 0; i < 170; i++) { r = (r * 1664525 + 1013904223) >>> 0; var x = r / 4294967296; r = (r * 1664525 + 1013904223) >>> 0; var y = r / 4294967296; r = (r * 1664525 + 1013904223) >>> 0; var z = r / 4294967296; a.push([x, y, 0.4 + z * 1.1, z, i % 7 === 0]); } return a; }
  function drawSky(t) {
    if (!sky || !sky.isConnected) return; var w = sky.clientWidth, h = sky.clientHeight; if (!w || !h) return; if (sky.width !== w || sky.height !== h) { sky.width = w; sky.height = h; }
    var x = sky.getContext('2d'); x.clearRect(0, 0, w, h); stars = stars || mkStars(); var tc = (getComputedStyle(ov).getPropertyValue('--t2-rgb') || '255,200,205').split(',').map(function (n) { return parseInt(n, 10) || 200; });
    stars.forEach(function (s, i) { var tw = lean() ? 0.8 : 0.55 + 0.45 * Math.sin(t * (0.4 + s[3]) + i); x.fillStyle = s[4] ? 'rgba(' + tc.join(',') + ',' + (0.75 * tw) + ')' : 'rgba(235,238,255,' + (0.18 + 0.6 * s[3] * tw) + ')'; x.beginPath(); x.arc(s[0] * w, s[1] * h, s[2] * 0.8, 0, 6.2832); x.fill(); });
  }

  // ---------- painting ----------
  var CS = { gun: { c: 26, d: 90 }, ttl: { c: 24, d: 80 }, abl: { c: 24, d: 80 }, thm: { c: 24, d: 80 }, ast: { c: 22, d: 70 }, mlt: { c: 13, d: 40 }, liv: { c: 58, d: 230 }, gate: { c: 50, d: 120 } };
  function sizeFor(i, big) { var b = CS[i.s]; if (!b) return 20; var v = (big ? b.d : b.c) * (big ? zoom : 1); if (i.s === 'ast' && /sr_(eclipse|storm|bloom)/.test(i.id)) v *= big ? 0.74 : 0.8; if (i.s === 'mlt' && /sr_(halo|orrery)/.test(i.id)) v *= 0.82; return v; }
  function opts(i, t, big) {
    var o = { c: i.c }, now = performance.now(), rx = tReact && i.id === sel ? Math.max(0, 1 - (now - tReact) / 1700) : 0; o.react = rx * (0.6 + 0.4 * Math.sin(rx * 3.1));
    if (big && i.id === sel) { o.rot = (rotOff[i.id] || 0); if (isNew(i)) o.asm = Math.min(1, (now - asmT0) / 1500); if (tReact) { o.age = (now - tReact) / 1000; o.rp = [(now - tReact) / 1300, (now - tReact) / 1300 - 0.25]; } }
    if (A().L && A().L.paint[i.id]) { o.stage = big && i.id === sel ? A().L.view(i.id) : A().L.cur(i.id); o.cut = big && i.id === sel && A().L.cut(); }
    if (i.s === 'liv') { o.fl = 0.62; if (big) o.rot = (rotOff[i.id] || 0) * 0.35; if (o.age == null) o.age = 99; }
    if (i.s === 'gate') o.rot = big ? -0.3 + (rotOff[i.id] || 0) * 0.3 : -0.25;
    if (i.s === 'mlt') o.align = rx * 1.2 + (rotOff[i.id] || 0) * 0.4;
    return o;
  }
  function isNew(i) { return !!(A() && A().isNew(i.id)); }
  function paintOne(cv, i, t, big, tr) {
    var x = cv.getContext('2d'), w = cv.width, h = cv.height; x.clearRect(0, 0, w, h); var o = opts(i, t, big), s = sizeFor(i, big), cx = w / 2, cy = h / 2;
    var T54 = big && W.hubR354 ? W.hubR354.pvT() : 0; o.T = T54;
    if (big && T54 >= 0 && W.hubR354 && i.s === 'ast' && W.hubR354.state.cmp && W.hubR354.pvCompare(x, i, cx, cy, s, t, w, h)) return;
    if (tr && big && i.id === tr.id) { var u = Math.min(1, (performance.now() - tr.t0) / 1300), e = 1 - Math.pow(1 - u, 3);
      if (i.s === 'ast') { cx = w * 0.5 + (1 - e) * w * 0.55; cy = h * 0.5 - (1 - e) * h * 0.35; o.rot = (o.rot || 0) + (1 - e) * 3; }
      else if (i.s === 'liv') { o.fl = 0.5 + 0.9 * Math.sin(u * 3.1); o.age = u * 1.4; cy = h * 0.5 - Math.sin(u * 1.57) * h * 0.08 * (u > 0.6 ? 1 : 0) - (u > 0.55 ? (u - 0.55) * (u - 0.55) * h * 2.2 : 0); }
      else if (i.s === 'mlt') { cx = w * 0.5 + (1 - e) * w * 0.4; s *= 0.5 + 0.5 * e; }
      else if (i.s === 'gate') { o.open = e; }
      x.save(); x.globalAlpha = 1; var g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.5); g.addColorStop(0, 'rgba(' + RCOL[i.r] + ',' + (0.25 * (1 - u)) + ')'); g.addColorStop(1, 'rgba(' + RCOL[i.r] + ',0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore(); if (u >= 1) trans = null; }
    if (i.s === 'liv' && A() && big) { var pts = [], k, H2 = s; for (k = 0; k < 30; k++) { var u2 = k / 30; pts.push({ x: cx + Math.sin(u2 * 5 - t * 2.2) * H2 * 0.05 * (0.3 + u2), y: cy + H2 * 0.44 + k * H2 * 0.045 }); } A().trail(x, i.id, pts, t, H2, { c: i.c, T: T54 }); }
    else if (i.s === 'liv' && A()) { var p2 = [], k2; for (k2 = 0; k2 < 20; k2++) p2.push({ x: cx + Math.sin(k2 * 0.4 - t * 2) * 1.5, y: cy + s * 0.46 + k2 * 2 }); A().trail(x, i.id, p2, t, s, { c: i.c }); }
    if (o.open != null && i.s === 'gate') { x.save(); x.translate(cx, cy); x.rotate(o.rot); A().portal(x, i.id, s, s * 0.62, t, 1, o.open, 0, i.c, o.react, o.rp, T54); x.restore(); }
    else { A().paint(x, i, cx, cy, s, t, o); if (big && W.hubR354) W.hubR354.pv(x, i, cx, cy, s, t, w, h); }
  }

  // ---------- panel ----------
  function cardOf(id) { var q = ov.querySelectorAll('.r312-c[data-r349="' + id + '"]'); return q[0] || null; }
  function eqFor(i) { var h = H(); if (!h || !i) return null; try { var id = i.s === 'abl' ? (h.eqAll('abl')[0] || '') : h.eqId(i.s); return id ? item(id) : null; } catch (e) { return null; } }
  function summary(i) { var h = H(), s = h.shop(), all = h.items.filter(function (x) { return x.s === i.s; }), own = all.filter(function (x) { return s.own[x.id]; }).length; return 'Owned ' + own + ' of ' + all.length + ' ' + (CN[i.s] || 'items').toLowerCase() + ' looks'; }
  function status(i) { var h = H(), s = h.shop(), own = s.own[i.id], eq = i.s === 'abl' ? h.eqAll('abl').indexOf(i.id) >= 0 : s.eq[i.s] === i.id; return eq ? 'Equipped' : own ? 'Owned' : i.crate ? 'Crate only' : i.earn ? 'Earned: ' + i.txt : 'Not owned'; }
  function panel(i) {
    var card = cardOf(i.id), acts = card ? (card.querySelector('.r312-a') || {}).innerHTML || '' : '', e2 = cmp ? eqFor(i) : null, cd = drawable(i);
    var d = D.createElement('section'); d.className = 'r349-disp r118-box'; d.setAttribute('data-r349d', i.id); d.style.setProperty('--rc', RCOL[i.r] || '200,200,210');
    var stage = cd ? '<div class="r349-stage' + (cmp ? ' two' : '') + '"><div class="r349-pane"><canvas class="r349-big" tabindex="0" aria-label="Item view: arrow keys turn, plus and minus zoom, 0 resets" width="' + (cmp ? 260 : 340) + '" height="250"></canvas><small>' + (cmp ? 'Selected' : 'Drag to turn') + '</small></div>' + (cmp ? '<div class="r349-pane"><canvas class="r349-big2" width="260" height="250"></canvas><small>' + (e2 ? 'Equipped: ' + esc(e2.n) : 'Nothing equipped') + '</small></div>' : '') + '</div>' : '<div class="r349-stage flat">' + (card ? (card.querySelector('.r312-v') || {}).outerHTML || '' : '') + '</div>';
    d.innerHTML = stage + '<div class="r349-meta"><b>' + esc(i.n) + '</b><em>' + (RN[i.r] || '') + ' · ' + (CN[i.s] || '') + '</em><span class="r349-st">' + esc(status(i)) + '</span><p>' + esc(i.lore || '') + '</p>' + (W.hubR351l && W.hubR351l.count[i.id] ? W.hubR351l.gallery(i) : '') + (FXD[i.id] ? '<p class="r349-fx">' + esc(FXD[i.id]) + '</p>' : '') + (W.hubR354 ? W.hubR354.chips(i) : '') + '<p class="r349-sum">' + esc(summary(i)) + '</p></div><div class="r349-act">' + acts + (cd ? '<div class="r349-ctl"><button class="r312-b" data-a="r349_zout" aria-label="Zoom out">−</button><button class="r312-b" data-a="r349_zin" aria-label="Zoom in">+</button><button class="r312-b' + (pz ? ' on' : '') + '" data-a="r349_pause">' + (pz ? 'Resume' : 'Pause') + '</button><button class="r312-b' + (spd < 1 ? ' on' : '') + '" data-a="r349_slow">Slow</button><button class="r312-b" data-a="r349_reset">Reset view</button></div><button class="r312-b" data-a="r349_try">Try effect</button><button class="r312-b' + (cmp ? ' on' : '') + '" data-a="r349_cmp">Compare</button>' : '') + '</div>';
    return d;
  }
  function select(id, fresh) {
    var i = item(id); if (!i) return; if (fresh || sel !== id) { sel = id; asmT0 = performance.now(); tReact = 0; }
    busy = true; try { var g = ov.querySelector('.r312-g'), old = ov.querySelector('.r349-disp'); if (!g) return; var p = panel(i); if (old) old.replaceWith(p); else g.insertBefore(p, g.firstChild); g.classList.add('r349-on');
      ov.querySelectorAll('.r312-c.r349-sel').forEach(function (c) { c.classList.remove('r349-sel'); }); var c2 = cardOf(id); if (c2) c2.classList.add('r349-sel'); } finally { busy = false; }
    kick();
  }

  // ---------- decorate after each render ----------
  function decorate() {
    if (!ov || ov.hidden || !H()) return; busy = true;
    try {
      if (!ov.querySelector('#r349Sky')) { sky = D.createElement('canvas'); sky.id = 'r349Sky'; ov.insertBefore(sky, ov.firstChild); } else sky = ov.querySelector('#r349Sky');
      var g = ov.querySelector('.r312-g'), cards = g ? g.querySelectorAll('.r312-c') : [], first = null, mine = null, h = H(), s = h.shop();
      Array.prototype.forEach.call(cards, function (c) {
        var b = c.querySelector('.r312-a [data-i]') || c.querySelector('[data-i]'), id = b && b.getAttribute('data-i'), i = id && item(id); if (!i) return; c.setAttribute('data-r349', id); if (!first && (drawable(i) || true)) first = id;
        var eq = i.s === 'abl' ? h.eqAll('abl').indexOf(id) >= 0 : s.eq[i.s] === id; if (eq) c.classList.add('r349-eqm'); if (s.own[id]) c.classList.add('r349-own');
        if (isNew(i)) { var v = c.querySelector('.r312-v'); if (v && !v.querySelector('canvas')) { v.className = 'r312-v r349-v'; v.innerHTML = '<canvas class="r349-cv" width="150" height="64" data-r349c="' + id + '"></canvas>'; } }
        if (id === sel) mine = id;
      });
      if (g && cards.length) { var pick = mine || first; if (pick) { var i2 = item(pick); var old = ov.querySelector('.r349-disp'); if (old) old.remove(); var p = panel(i2); g.insertBefore(p, g.firstChild); g.classList.add('r349-on'); if (sel !== pick) { sel = pick; asmT0 = performance.now(); tReact = 0; } var c3 = cardOf(pick); if (c3) c3.classList.add('r349-sel'); } }
      else if (g) g.classList.remove('r349-on');
    } finally { busy = false; }
    drawSky(performance.now() / 1000); kick();
  }

  // ---------- loop ----------
  function visible(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < (W.innerHeight || 800) && r.width > 0; }
  function frame(now) {
    raf = 0; if (!ov || ov.hidden || D.hidden) { if (ov && !ov.hidden) raf = requestAnimationFrame(frame); return; } var t = now / 1000, dt = now - last, step = lean() ? 120 : 33; if (dt < step) { raf = requestAnimationFrame(frame); return; } last = now;
    try {
      if (now - skyAt > (lean() ? 4000 : 250)) { skyAt = now; drawSky(t); }
      bt += Math.min(0.1, dt / 1000) * (pz ? 0 : spd); var i0 = sel && item(sel); var big = ov.querySelector('.r349-big'); if (big && i0) paintOne(big, i0, bt, true, trans);
      try { if (W.hubR354) W.hubR354.tick(ov, i0); } catch (e5) {} var b2 = ov.querySelector('.r349-big2'); if (b2) { var e = eqFor(i0); if (e) paintOne(b2, e, bt, true, null); else b2.getContext('2d').clearRect(0, 0, b2.width, b2.height); }
      cf++; var cs = (cf % 3 === 0 || !lean() && cf < 4) ? ov.querySelectorAll('canvas.r349-cv') : []; for (var k = 0; k < cs.length; k++) { var c = cs[k]; if (!visible(c)) continue; var it = item(c.getAttribute('data-r349c')); if (it) paintOne(c, it, t, false, null); }
    } catch (e3) {}
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && ov && !ov.hidden) raf = requestAnimationFrame(frame); }

  // ---------- events ----------
  var drag = null;
  function wire() {
    ov.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]');
      if (b && /^r349_/.test(b.getAttribute('data-a'))) { e.stopPropagation(); var a = b.getAttribute('data-a'); if (a === 'r349_try') { tReact = performance.now(); } else if (a === 'r349_cmp') { cmp = !cmp; select(sel, false); } else if (a === 'r351_stage') { var L = W.hubR351l; if (L) { L.setView(b.getAttribute('data-i'), +b.getAttribute('data-n')); asmT0 = performance.now(); select(sel, false); } } else if (a === 'r351_cut') { if (W.hubR351l) { W.hubR351l.cut(); select(sel, false); } } else if (a === 'r351_use') { var L2 = W.hubR351l; if (L2) { L2.setStage(b.getAttribute('data-i'), +b.getAttribute('data-n')); select(sel, false); } } else if (a === 'r349_zin') { zoom = ZM[Math.min(ZM.length - 1, Math.max(0, ZM.indexOf(zoom)) + 1)]; } else if (a === 'r349_zout') { zoom = ZM[Math.max(0, ZM.indexOf(zoom) - 1)]; } else if (a === 'r349_pause') { pz = pz ? 0 : 1; b.classList.toggle('on', !!pz); b.textContent = pz ? 'Resume' : 'Pause'; } else if (a === 'r349_slow') { spd = spd < 1 ? 1 : 0.25; b.classList.toggle('on', spd < 1); } else if (a === 'r349_reset') { zoom = 1; spd = 1; pz = 0; if (sel) rotOff[sel] = 0; select(sel, false); } kick(); return; }
      if (b) { var an = b.getAttribute('data-a'), id0 = b.getAttribute('data-i'), i0 = id0 && item(id0);
        if (an === 'eq' && i0 && drawable(i0)) setTimeout(function () { try { if (H().eqId(i0.s) === i0.id) { sel = i0.id; trans = { id: i0.id, t0: performance.now() }; kick(); } } catch (x) {} }, 0);
        return; }
      var c = e.target.closest && e.target.closest('.r312-c[data-r349]'); if (c && !e.target.closest('.r349-disp')) { select(c.getAttribute('data-r349'), true); if (W.matchMedia && W.matchMedia('(max-width:820px)').matches) { var g = ov.querySelector('.r312-g'); if (g) g.scrollTop = 0; } }
    }, true);
    ov.addEventListener('pointerdown', function (e) { var cv = e.target.closest && e.target.closest('canvas.r349-big'); if (!cv || !sel) return; drag = { x: e.clientX, id: sel, p: e.pointerId, cv: cv }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    ov.addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.p) return; var dx = e.clientX - drag.x; drag.x = e.clientX; rotOff[drag.id] = (rotOff[drag.id] || 0) + dx * 0.012; kick(); });
    function up(e) { if (drag && e.pointerId === drag.p) drag = null; } ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
    ov.addEventListener('keydown', function (e) { var cv = e.target.closest && e.target.closest('canvas.r349-big'); if (!cv || !sel) return; if (e.key === '+' || e.key === '=') { zoom = ZM[Math.min(ZM.length - 1, Math.max(0, ZM.indexOf(zoom)) + 1)]; e.preventDefault(); } else if (e.key === '-') { zoom = ZM[Math.max(0, ZM.indexOf(zoom) - 1)]; e.preventDefault(); } else if (e.key === '0') { zoom = 1; spd = 1; pz = 0; rotOff[sel] = 0; e.preventDefault(); } else if (e.key === 'ArrowLeft') { rotOff[sel] = (rotOff[sel] || 0) - 0.2; e.preventDefault(); } else if (e.key === 'ArrowRight') { rotOff[sel] = (rotOff[sel] || 0) + 0.2; e.preventDefault(); } });
    obs = new MutationObserver(function () { if (busy) return; busy = true; var done = function () { busy = false; decorate(); }; Promise.resolve().then(done); });
    obs.observe(ov, { childList: true });
    var hidObs = new MutationObserver(function () { if (!ov.hidden) { decorate(); kick(); } else { if (raf) { cancelAnimationFrame(raf); raf = 0; } } }); hidObs.observe(ov, { attributes: true, attributeFilter: ['hidden'] });
    decorate();
  }
  function find() { var o = D.getElementById('r312Shop'); if (o) { if (ov !== o) { ov = o; wire(); } } else setTimeout(find, 500); }
  find();
  W.hubR349s = { select: function (id) { if (ov) select(id, true); }, sel: function () { return sel; }, compare: function (on) { cmp = on == null ? !cmp : !!on; if (sel && ov) select(sel, false); }, tryFx: function () { tReact = performance.now(); kick(); }, decorate: decorate, paint: paintOne };
})();

;
// ===== Round 349 / 351: runtime looks. The equipped asteroid / moonlet / rocket / portal skin is drawn by the SAME painters as the showroom. Asteroid and moonlets: an overlay canvas, drawn from the asteroid's own tick (script-115 calls hubR349.frame / .feedAst / .feedMl right after it moved the elements), so the skin, trail, counter and effects always use the position of THIS frame (R351: before, the overlay read element rectangles in its own animation frame, one frame behind a fast body, and was sized with 100vw/100vh, which is not innerWidth/innerHeight on a phone with a moving toolbar). Rockets and portals: hooks in fDay/script-34, fDay/script-29 and hub/script-120. =====
(function () {
  var W = window, D = document, A = W.hubR349; if (!A || A.runtime) return;
  var cv = null, cx = null, raf = 0, cls = { ast: 0, mlt: 0 }, react = {}, rkC = null, rkAt = 0, gtC = null, gtAt = 0, dpr = 1, vw = 0, vh = 0, lastFrame = 0;
  var dbox = null, fullNext = true, ast = null, hist = [], rotA = 0, lag = { x: 0, y: 0 }, cw = 60, cwAt = 0, ml = new Map(), con = [], sparks = [];
  function eqSlot(s) { try { var id = W.hubR312 && W.hubR312.eqId(s); if (id && A.isNew(id)) return id; if ((s === 'mlt' || s === 'liv' || s === 'gate') && W.hubR352 && W.hubR352.defSlot && W.hubR352.defSlot(s)) return s === 'mlt' ? 'def_mlt' : s === 'gate' ? 'def_gate' : 'def_liv'; return null; } catch (e) { return null; } }
  A.rkSkin = function () { var n = performance.now(); if (n - rkAt > 300) { rkAt = n; rkC = eqSlot('liv'); } return rkC; };
  A.gateSkin = function () { var n = performance.now(); if (n - gtAt > 300) { gtAt = n; gtC = eqSlot('gate'); } return gtC; };
  // an impact: a clear start, a short peak and a smooth fade; a second hit inside the fade restarts the peak, it does not add up (R351 item 112)
  A.hit = function (kind, tier, launch, px, py) {
    var n = performance.now(), s = launch ? 0.55 : tier >= 2 ? 1 : tier === 1 ? 0.8 : 0.5, cur = rx(kind, n);
    try { if (W.hubR354 && W.hubR354.contact) W.hubR354.contact(kind, tier, launch, px, py); } catch (e54) {} react[kind + 'T'] = n; react[kind + 'S'] = Math.min(1, Math.max(s, cur * 0.6)); if (px != null) { react[kind + 'X'] = px; react[kind + 'Y'] = py; react[kind + 'P'] = 1; } else react[kind + 'P'] = 0;
    if (kind === 'ast' && !launch && !lean()) { for (var i = 0; i < 7; i++) sparks.push({ t0: n, a: (i / 7) * 6.283 + Math.random() * 0.8, v: 40 + Math.random() * 80 * s, x: px, y: py }); if (sparks.length > 40) sparks.splice(0, sparks.length - 40); }
  };
  function lean() { return !!W.__r348lean; }
  function tierNow() { try { return W.hubR269a && W.hubR269a.tier ? W.hubR269a.tier() | 0 : 0; } catch (e) { return 0; } }
  A.tierNow = tierNow;
  function rx(kind, now) { var t0 = react[kind + 'T']; if (!t0) return 0; var u = (now - t0) / 1500; if (u >= 1) return 0; var up = Math.min(1, (now - t0) / 70); return (react[kind + 'S'] || 0.5) * up * (1 - u) * (1 - u * 0.3) * (0.82 + 0.18 * Math.sin(u * 9)); }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r349Fx'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(true); W.addEventListener('resize', function () { sz(); }); try { if (W.visualViewport) W.visualViewport.addEventListener('resize', function () { sz(); }); } catch (e) {} }
  // sized in CSS pixels from innerWidth / innerHeight (the same box the asteroid layer is placed in), re-read when the toolbar moves
  function sz(f) { if (!cv) return; var w = W.innerWidth, h = W.innerHeight, d = Math.min(lean() ? 1 : 2, W.devicePixelRatio || 1); if (!f && w === vw && h === vh && d === dpr) return; vw = w; vh = h; dpr = d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function setCls(k, on) { if (cls[k] === on) return; cls[k] = on; D.documentElement.classList.toggle('r349-' + k, !!on); }
  // fed by script-115 right after it moved the asteroid / a moonlet
  A.feedAst = function (o) { ast = o; ast.at = performance.now(); };
  A.feedMl = function (el, x, y, sc, op, i) { ml.set(el, { x: x, y: y, sc: sc, op: op, i: i, at: performance.now() }); };
  function trailFor(x, y, R, c, now, id, k0) {
    var ST = A.L && A.L.trail && A.L.trail[id]; k0 = k0 == null ? 1 : k0;
    var h = hist, n = h.length; if (n < 3) return; var t1 = h[n - 1];
    for (var i = n - 2, k = 0; i >= 1 && k < 26; i--, k++) {   // newest first: starts at the rock edge, smaller and dimmer further behind
      var p = h[i], u = (now - p.t) / 420; if (u >= 1) break; var d = Math.hypot(p.x - x, p.y - y); if (d < R * 0.8) continue;
      var r = R * 0.62 * (1 - u) * (1 - u * 0.4), g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(1, r)); g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.5 * (1 - u)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, Math.max(1, r), 0, 6.2832); cx.fill();
      if (ST && ST.col && k % 2 === 0 && !ST.ember && !ST.dark) { var sd2 = Math.sin((p.t % 991) * 9.1 + k * 41.7) * 43758.5453, r2 = sd2 - Math.floor(sd2), ox2 = (r2 - 0.5) * R * 0.9 * (0.3 + u), oy2 = (((r2 * 7) % 1) - 0.5) * R * 0.9 * (0.3 + u), bs = Math.max(0.7, R * 0.08 * (1 - u)), cc = ST.col;   // R352: material trail bits stay joined to the path
        cx.fillStyle = 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',' + (0.8 * (1 - u)).toFixed(3) + ')'; cx.strokeStyle = cx.fillStyle;
        if (ST.sh === 'sq') { cx.fillRect(p.x + ox2, p.y + oy2, bs * 1.6, bs * 1.6); } else if (ST.sh === 'line') { cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(p.x + ox2, p.y + oy2); cx.lineTo(p.x + ox2 - bs * 2.4 * (x - p.x > 0 ? -1 : 1) * 0.5, p.y + oy2 - bs * 1.2); cx.stroke(); } else { cx.beginPath(); cx.arc(p.x + ox2, p.y + oy2, bs, 0, 6.2832); cx.fill(); } }
      if (ST && k % 2 === 0) { var sd = Math.sin((p.t % 997) * 12.9898 + k * 78.233) * 43758.5453, rr = sd - Math.floor(sd), ox = (rr - 0.5) * R * 0.9 * (0.3 + u), oy = (((rr * 7) % 1) - 0.5) * R * 0.9 * (0.3 + u);   // R351: item trail bits (embers / dark fragments) stay joined to the path
        if (ST.ember) { cx.fillStyle = 'rgba(255,' + Math.round(200 - 90 * u) + ',90,' + (0.85 * (1 - u)).toFixed(3) + ')'; cx.beginPath(); cx.arc(p.x + ox, p.y + oy, Math.max(0.7, R * 0.07 * (1 - u)), 0, 6.2832); cx.fill(); }
        if (ST.dark) { cx.fillStyle = 'rgba(6,10,26,' + (0.9 * (1 - u)).toFixed(3) + ')'; cx.strokeStyle = 'rgba(90,150,255,' + (0.7 * (1 - u)).toFixed(3) + ')'; cx.lineWidth = 0.6; cx.fillRect(p.x + ox, p.y + oy, Math.max(1, R * 0.12 * (1 - u)), Math.max(1, R * 0.12 * (1 - u))); cx.strokeRect(p.x + ox, p.y + oy, Math.max(1, R * 0.12 * (1 - u)), Math.max(1, R * 0.12 * (1 - u))); } }
    }
  }
  A.frame = function (now) {
    now = now || performance.now(); var ia = eqSlot('ast'), im = eqSlot('mlt'); setCls('ast', ia ? 1 : 0); setCls('mlt', im ? 1 : 0);
    if (!ia && !im) { if (cx && cv) cx.clearRect(0, 0, vw, vh); hist.length = 0; return; }
    /* R353: with only moonlets drawn, clear just last frame's box (cheaper for the always-on default look) */ ensure(); sz(); if (!ia && dbox && !fullNext) cx.clearRect(dbox[0], dbox[1], dbox[2] - dbox[0], dbox[3] - dbox[1]); else cx.clearRect(0, 0, vw, vh); fullNext = !!ia; dbox = null; lastFrame = now; var t = now / 1000;
    try {
      if (ia && ast && now - ast.at < 150 && ast.op > 0.02 && !ast.gone) {
        var c0 = A.by[ia].c, R = (cwAt && now - cwAt < 2000 ? cw : (cw = (D.querySelector('#r269Ast canvas') || { offsetWidth: 60 }).offsetWidth || 60, cwAt = now, cw)) * ast.S * 0.3667, X = ast.x, Y = ast.y, last = hist[hist.length - 1];
        if (last) { var dd = Math.hypot(X - last.x, Y - last.y); if (dd > 150 || now - last.t > 200) { hist.length = 0; } else if (dd > 0.3) { rotA += (dd / Math.max(8, R)) * (X >= last.x ? 0.55 : -0.55); } }   // a jump (teleport, respawn, off-screen return) breaks the trail; spin follows the travelled distance
        if (!last || Math.hypot(X - last.x, Y - last.y) > 0.3) hist.push({ x: X, y: Y, t: now }); while (hist.length && now - hist[0].t > 450) hist.shift();
        var sp = hist.length > 2 ? Math.hypot(X - hist[0].x, Y - hist[0].y) / Math.max(0.05, (now - hist[0].t) / 1000) : 0, k0 = Math.min(1, sp / 500);
        lag.x += ((hist.length > 2 ? (X - hist[0].x) / Math.max(0.05, (now - hist[0].t) / 1000) : 0) * 0.025 - lag.x) * 0.18; lag.y += ((hist.length > 2 ? (Y - hist[0].y) / Math.max(0.05, (now - hist[0].t) / 1000) : 0) * 0.025 - lag.y) * 0.18;
        cx.save(); cx.globalAlpha = ast.op; if (sp > 140 && !lean()) trailFor(X, Y, R, c0, now, ia, k0);
        var r1 = rx('ast', now), pr = react['astP'] ? Math.min(1, r1 * 1.1) : 0, sq = 0;   // brief jolt: squash along the contact direction, settle smoothly
        cx.save(); if (react.astX != null && r1 > 0.05 && react.astP) { var an = Math.atan2(Y - react.astY, X - react.astX); sq = 0.16 * r1; cx.translate(X, Y); cx.rotate(an); cx.scale(1 - sq, 1 + sq * 0.6); cx.rotate(-an); cx.translate(-X, -Y); }
        A.paint(cx, A.by[ia], X, Y, R, t, { T: tierNow(), react: r1, age: (now - (react.astT || now)) / 1000, ca: react.astX != null ? Math.atan2(react.astY - Y, react.astX - X) : null, c: c0, rot: rotA, lx: Math.max(-R * 0.4, Math.min(R * 0.4, lag.x)), ly: Math.max(-R * 0.4, Math.min(R * 0.4, lag.y)) }); cx.restore();
        if (react.astP && react.astX != null && r1 > 0.02) { var g = cx.createRadialGradient(react.astX, react.astY, 0, react.astX, react.astY, R * 1.3); g.addColorStop(0, 'rgba(255,255,255,' + (0.55 * r1).toFixed(3) + ')'); g.addColorStop(0.4, 'rgba(' + c0[0] + ',' + c0[1] + ',' + c0[2] + ',' + (0.35 * r1).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c0[0] + ',' + c0[1] + ',' + c0[2] + ',0)'); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.beginPath(); cx.arc(react.astX, react.astY, R * 1.3, 0, 6.2832); cx.fill(); cx.globalCompositeOperation = 'source-over'; }   // flash at the REAL contact point, even when the moon is partly off screen
        for (var si = sparks.length - 1; si >= 0; si--) { var s = sparks[si], u = (now - s.t0) / 600; if (u >= 1) { sparks.splice(si, 1); continue; } var scl = (A.L && A.L.trail && A.L.trail[ia] && A.L.trail[ia].spark) || c0; cx.fillStyle = 'rgba(' + scl[0] + ',' + scl[1] + ',' + scl[2] + ',' + (0.8 * (1 - u)).toFixed(3) + ')'; cx.beginPath(); cx.arc(s.x + Math.cos(s.a) * s.v * u, s.y + Math.sin(s.a) * s.v * u + 20 * u * u, Math.max(0.6, R * 0.08 * (1 - u)), 0, 6.2832); cx.fill(); }
        if (ast.txt) { cx.font = '700 ' + Math.max(8, R * 0.42) + 'px ui-monospace,Menlo,monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = Math.max(2, R * 0.12); cx.strokeStyle = 'rgba(0,0,0,.75)'; cx.lineJoin = 'round'; cx.strokeText(ast.txt, X, Y); cx.fillStyle = '#fff'; cx.fillText(ast.txt, X, Y); }   // the counter: always centred, dark outline for contrast
        cx.restore();
      } else if (hist.length) hist.length = 0;
      if (im) { ml.forEach(function (m, el) { if (now - m.at > 150 || !el.isConnected) { ml.delete(el); return; } if (el.classList.contains('more') || m.op < 0.02) return; var r = 7.5 * m.sc, rr = rx('mlt', now); var pd = Math.max(3, r) * 3 + 14; dbox = dbox ? [Math.min(dbox[0], m.x - pd), Math.min(dbox[1], m.y - pd), Math.max(dbox[2], m.x + pd), Math.max(dbox[3], m.y + pd)] : [m.x - pd, m.y - pd, m.x + pd, m.y + pd]; cx.save(); cx.globalAlpha = m.op; A.paint(cx, A.by[im], m.x, m.y, Math.max(3, r), t + m.i * 1.7, { T: tierNow(), react: rr, rot: m.i, align: rr * 1.2 + m.i * 0.3, c: A.by[im].c }); cx.restore(); }); }
    } catch (e) {}
  };
  // fallback when the asteroid loop is not running (other section, hidden): clear the canvas, nothing else
  function kick() { if (!cv && !(eqSlot('ast') || eqSlot('mlt'))) return; var now = performance.now(); if (now - lastFrame > 400) A.frame(now); }
  setInterval(kick, 1000); setTimeout(kick, 1500);
  A.runtime = { kick: function () { A.frame(); }, running: function () { return performance.now() - lastFrame < 1500 && !!cv; }, react: function (k) { A.hit(k, 2); }, cls: function () { return { ast: cls.ast, mlt: cls.mlt }; }, last: function () { return ast ? { x: ast.x, y: ast.y, S: ast.S } : null; } };
})();

;
// ===== Round 351: Legendary / Mythic looks, part 1. Stage system + three asteroids: Solar Reliquary (Legendary, 3 stages), Abyssal Crown (Legendary, 3 stages), The World Within (Mythic, 5 stages). Cosmetic only. The stage UNLOCK economy is undecided (brief item 18): stage 1 belongs to owning the item, stages 2+ stay locked and can only be previewed (nothing is charged, nothing is spent). The selected unlocked stage is kept per item in hub_r312_shop.st (already synced). Painted through the same hubR349 painter entry the Common / Rare / Epic looks use, so the showroom, the equipped asteroid and the 10 s preview all show the same art. =====
(function () {
  var W = window, D = document, A = W.hubR349; if (!A || W.hubR351l) return;
  var TAU = Math.PI * 2, view = {}, cutOn = false, NS = { sr_solar: 3, sr_abyss: 3, sr_world: 5 };
  var DEF = [
    { id: 'sr_solar', s: 'ast', n: 'Solar Reliquary', r: 'l', crate: 1, c: [255, 190, 80], lore: 'A dark core with a small sun behind moving shutters, inside broken golden rings.' },
    { id: 'sr_abyss', s: 'ast', n: 'Abyssal Crown', r: 'l', crate: 1, c: [70, 140, 255], lore: 'A deep-blue stone core with floating dark spires and light moving between them.' },
    { id: 'sr_world', s: 'ast', n: 'The World Within', r: 'm', crate: 1, c: [110, 200, 255], lore: 'A fractured celestial shell around a small moving world and its own moon.' }
  ];
  var STAGES = {
    sr_solar: ['Dormant sun: warm core through cracks, two broken rings turn slowly.', 'Awakening: markings light up in sequence, fragments orbit, the core warms with speed.', 'Solar release: on impact the shutters open, a wave leaves the contact point, the rings separate and return.'],
    sr_abyss: ['Crowned stone: dark spires float close with thin blue light between them.', 'Rising tide: spires rise and lower on their own while light circulates under the surface.', 'Crownfall: on impact the spires are drawn in, pushed out with a blue wave, then restored.'],
    sr_world: ['Sealed world: dark shell with glowing seams.', 'Fractured shell: sections hover around the core and a small moon starts to orbit.', 'Living world: cloud light moves over the core, shell pieces turn on their own, fine particles circulate.', 'World in motion: in flight the shell opens wider and the moon takes a longer orbit.', 'World awakening: on impact the shell contracts, opens in a burst to show the world, then a wave leaves the contact point and it reassembles.']
  };
  function rg(x, X, Y, r0, r1, c0, c1) { var g = x.createRadialGradient(X, Y, r0, X, Y, r1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }
  function arc(x, X, Y, r, a0, a1, col, w) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(X, Y, r, a0, a1); x.stroke(); }
  function sph(x, X, Y, R, c0, c1) { x.fillStyle = rg(x, X - R * 0.3, Y - R * 0.3, R * 0.1, R, c0, c1); x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); }
  function glow(x, X, Y, r, c, a) { x.fillStyle = rg(x, X, Y, 0, r, rgba(c, a), rgba(c, 0)); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
  function sn(i) { var v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spd(o) { return Math.min(1, Math.hypot(o.lx || 0, o.ly || 0) / ((o.R || 10) * 0.4)); }

  function solar(x, X, Y, R, t, o, st) {
    var rx = o.react || 0, sp = spd(o), lean = o.lean, open = st >= 3 ? Math.min(1, rx * 1.4) : 0, warm = 0.55 + 0.25 * Math.sin(t * 1.3) + (st >= 2 ? 0.35 * sp : 0) + rx * 0.6, rot = (o.rot || 0) + t * 0.3;
    sph(x, X, Y, R * 0.8, 'rgb(34,28,30)', 'rgb(8,6,8)');
    glow(x, X, Y, R * 0.95, [255, 170, 60], 0.3 * warm);
    x.save(); x.beginPath(); x.arc(X, Y, R * 0.78, 0, TAU); x.clip();   // the sun
    sph(x, X, Y, R * 0.34, 'rgb(255,' + Math.round(220 - 40 * (1 - warm)) + ',140)', 'rgb(255,120,30)');
    if (st >= 3) { var sc = R * 0.34, ri = sc * (0.1 + 0.95 * open); for (var i = 0; i < 6; i++) { var a = rot * 0.5 + i * TAU / 6, w = TAU / 6 * (1 - 0.8 * open); x.fillStyle = 'rgb(18,14,16)'; x.beginPath(); x.arc(X, Y, R * 0.8, a, a + w); x.arc(X, Y, ri, a + w, a, true); x.closePath(); x.fill();   // curved leaf: outer edge on the shell, inner edge on the sun disc
        x.strokeStyle = rgba([255, 214, 140], 0.3 + 0.55 * open); x.lineWidth = Math.max(0.6, R * 0.025); x.beginPath(); x.arc(X, Y, ri * 1.02, a + w, a, true); x.stroke(); if (open > 0.1) { x.strokeStyle = rgba([255, 230, 170], 0.5 * open); x.beginPath(); x.moveTo(X + Math.cos(a + w) * ri, Y + Math.sin(a + w) * ri); x.lineTo(X + Math.cos(a + w) * R * 0.8, Y + Math.sin(a + w) * R * 0.8); x.stroke(); } } }   // lit inner edges; the sun is shown evenly as the leaves open
    else { x.strokeStyle = rgba([255, 120, 40], 0.5 * warm); x.lineWidth = Math.max(0.7, R * 0.03); for (var k = 0; k < 6; k++) { var b = rot + k * 1.05; x.beginPath(); x.moveTo(X + Math.cos(b) * R * 0.2, Y + Math.sin(b) * R * 0.2); x.lineTo(X + Math.cos(b + 0.2) * R * 0.78, Y + Math.sin(b + 0.15) * R * 0.78); x.stroke(); } }
    x.restore();
    var sep = 1 + 0.14 * (st >= 3 ? rx : 0), gold = [235, 180, 70], tilt = 0.7;
    for (var r = 0; r < 2; r++) {   // two broken golden rings (gaps)
      var rr = R * (0.95 + 0.22 * r) * sep, a0 = rot * (r ? -0.8 : 1) + r * 1.7; x.save(); x.translate(X, Y); x.rotate(r ? 0.5 : -0.3); x.scale(1, r ? 0.9 : tilt + 0.2); 
      arc(x, 0, 0, rr, a0, a0 + 2.3, rgba(gold, 0.9), Math.max(1, R * 0.07)); arc(x, 0, 0, rr, a0 + 2.9, a0 + 5.3, rgba(gold, 0.75), Math.max(1, R * 0.07));
      if (st >= 2) { var n = lean ? 3 : 7; for (var m = 0; m < n; m++) { var pa = a0 + m * 0.62, lit = ((t * 1.4 - m * 0.25) % 2 + 2) % 2 < 0.5; x.fillStyle = lit ? 'rgb(255,235,170)' : rgba(gold, 0.4); x.beginPath(); x.arc(Math.cos(pa) * rr, Math.sin(pa) * rr, Math.max(0.8, R * (lit ? 0.07 : 0.045)), 0, TAU); x.fill(); } }
      x.restore();
    }
    if (st >= 2 && !lean) for (var f = 0; f < 5; f++) { var fa = t * (0.6 + f * 0.11) + f * 1.3, fr = R * (1.3 + 0.12 * f % 0.3); x.fillStyle = rgba([255, 205, 120], 0.8); x.fillRect(X + Math.cos(fa) * fr - R * 0.04, Y + Math.sin(fa) * fr * 0.8 - R * 0.04, R * 0.08, R * 0.08); }
    if (st >= 3 && rx > 0.05) { var u = 1 - rx, wr = R * (0.8 + 1.6 * u); x.strokeStyle = rgba([255, 210, 130], 0.6 * rx); x.lineWidth = Math.max(1, R * 0.06 * rx); x.beginPath(); x.arc(o.cx != null ? o.cx : X, o.cy != null ? o.cy : Y, wr, 0, TAU); x.stroke(); }
  }

  function abyss(x, X, Y, R, t, o, st) {
    var rx = o.react || 0, lean = o.lean, rot = (o.rot || 0) + t * 0.2, N = 8, age = o.age == null ? 9 : o.age, ca = o.ca, pull = st >= 3 ? Math.sin(Math.min(1, rx * 1.2) * Math.PI) : 0, push = st >= 3 ? rx : 0;
    sph(x, X, Y, R * 0.62, 'rgb(22,36,70)', 'rgb(4,8,20)'); glow(x, X, Y, R * 0.9, [60, 120, 255], 0.22 + 0.2 * rx);
    if (st >= 2) { x.save(); x.beginPath(); x.arc(X, Y, R * 0.6, 0, TAU); x.clip(); for (var q = 0; q < 3; q++) { var qa = t * (0.8 + q * 0.3) + q * 2.1; glow(x, X + Math.cos(qa) * R * 0.3, Y + Math.sin(qa) * R * 0.3, R * 0.45, [90, 170, 255], 0.35); } x.restore(); }
    var tips = [];
    for (var i = 0; i < N; i++) {
      var h = 0.45 + 0.4 * sn(i + 3), ph = st >= 2 ? Math.sin(t * (0.9 + 0.2 * sn(i)) + i * 1.7) * 0.18 : 0, a = rot + i * TAU / N, base = R * (0.62 + 0.18 * pull * -1 + 0.2 * push + 0.04), len = R * (h + ph) * (1 - 0.25 * pull + 0.2 * push);
      var bx = X + Math.cos(a) * base, by = Y + Math.sin(a) * base, tx = X + Math.cos(a) * (base + len), ty = Y + Math.sin(a) * (base + len), nx = -Math.sin(a), ny = Math.cos(a), w = R * (0.1 + 0.05 * sn(i + 9));
      x.fillStyle = 'rgb(10,14,28)'; x.strokeStyle = rgba([110, 170, 255], 0.6 + 0.3 * rx); x.lineWidth = Math.max(0.6, R * 0.025); x.beginPath(); x.moveTo(bx + nx * w, by + ny * w); x.lineTo(tx, ty); x.lineTo(bx - nx * w, by - ny * w); x.closePath(); x.fill(); x.stroke();
      var seq = rx; if (st >= 3 && ca != null && age < 1.6) { var dA = Math.abs(Math.atan2(Math.sin(a - ca), Math.cos(a - ca))) / Math.PI; var q = (age - dA * 0.5) / 0.45; seq = q < 0 ? 0 : Math.max(0, 1 - Math.abs(q - 0.5) * 1.6); }   // the response starts at the spire nearest the contact and runs around to the far side
      if (seq > 0.05 && st >= 3) { x.strokeStyle = rgba([120, 190, 255], 0.9 * seq); x.beginPath(); x.moveTo(bx, by); x.lineTo(tx, ty); x.stroke(); }   // channels fill with light on impact
      tips.push([tx, ty]);
    }
    x.strokeStyle = rgba([90, 160, 255], 0.45); x.lineWidth = Math.max(0.5, R * 0.015); x.beginPath(); for (var j = 0; j <= N; j++) { var p = tips[j % N]; if (j) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); } x.stroke();
    if (st >= 3 && push > 0.05) { x.strokeStyle = rgba([110, 180, 255], 0.55 * push); x.lineWidth = Math.max(1, R * 0.07 * push); x.beginPath(); x.arc(X, Y, R * (0.9 + 1.4 * (1 - push)), 0, TAU); x.stroke(); }
    if (!lean && st >= 2) for (var s = 0; s < 4; s++) { var sa = -t * 0.9 + s * 1.6; x.fillStyle = rgba([70, 100, 170], 0.8); x.fillRect(X + Math.cos(sa) * R * 1.5, Y + Math.sin(sa) * R * 1.3, R * 0.06, R * 0.06); }
  }

  function world(x, X, Y, R, t, o, st) {
    var rx = o.react || 0, sp = spd(o), lean = o.lean, rot = (o.rot || 0) + t * 0.25;
    var open = [0, 0.18, 0.26, 0.26 + 0.4 * sp, 0.26 + 0.4 * sp][st - 1] || 0; if (o.cut) open = Math.max(open, 0.95);   // showroom cutaway: shell fully open
    if (st >= 5) open = Math.max(open, rx > 0.3 ? 0.9 * Math.min(1, (rx - 0.3) / 0.4) : 0); var contract = st >= 5 && rx > 0.6 ? -0.2 * (rx - 0.6) / 0.4 : 0;   // impact: contract, then burst open
    var wr = R * 0.62;
    sph(x, X, Y, wr, 'rgb(40,90,150)', 'rgb(6,18,40)');   // the world
    if (st >= 3 && !lean) { x.save(); x.beginPath(); x.arc(X, Y, wr, 0, TAU); x.clip(); for (var c = 0; c < 4; c++) { var ca = t * (0.3 + 0.1 * c) + c * 1.7; glow(x, X + Math.cos(ca) * wr * 0.6, Y + Math.sin(ca * 0.8) * wr * 0.5, wr * 0.55, [200, 235, 255], 0.28); } var dn = (t * 0.2) % 1; x.fillStyle = 'rgba(0,0,0,' + (0.35 * (0.5 + 0.5 * Math.sin(dn * TAU))).toFixed(3) + ')'; x.fillRect(X - wr, Y - wr, wr * 2, wr * 2); x.restore(); }
    glow(x, X, Y, R * 1.0, [110, 190, 255], 0.14 + 0.25 * open + 0.3 * rx);
    var pieces = st === 1 ? 6 : 5;   // shell
    for (var i = 0; i < pieces; i++) {
      var a0 = rot * (st >= 3 ? (0.6 + 0.25 * i % 0.5) : 0.4) + i * TAU / pieces, span = TAU / pieces * (st === 1 ? 1.02 : 0.82), rr = R * (0.85 + open * (0.45 + 0.1 * sn(i)) + contract);
      x.strokeStyle = 'rgb(20,28,44)'; x.lineWidth = Math.max(2, R * (0.22 - 0.05 * open)); x.beginPath(); x.arc(X, Y, rr, a0, a0 + span); x.stroke();
      x.strokeStyle = rgba([120, 200, 255], (st === 1 ? 0.8 : 0.5) + 0.3 * rx); x.lineWidth = Math.max(0.7, R * 0.03); x.beginPath(); x.arc(X, Y, rr + R * 0.1, a0, a0 + span); x.stroke();
    }
    if (st >= 2) { var ox = 1.15 + (st >= 4 ? 0.45 * sp + 0.2 : 0), ma = t * 0.9; for (var k = (st >= 4 && !lean ? 5 : 0); k >= 0; k -= 1) { if (k && lean) break; var a = ma - k * 0.12; x.fillStyle = k ? rgba([200, 225, 255], 0.5 * (1 - k / 6)) : 'rgb(230,240,255)'; x.beginPath(); x.arc(X + Math.cos(a) * R * ox, Y + Math.sin(a) * R * ox * 0.6, Math.max(0.9, R * (0.12 - 0.012 * k)), 0, TAU); x.fill(); } }
    if (st >= 3 && !lean) for (var p = 0; p < 8; p++) { var pa = t * (0.5 + 0.1 * p) + p; x.fillStyle = rgba([170, 220, 255], 0.7); x.fillRect(X + Math.cos(pa) * R * (1.05 + 0.1 * (p % 3)), Y + Math.sin(pa) * R * (1.05 + 0.1 * (p % 3)), R * 0.05, R * 0.05); }
    if (st >= 5 && rx > 0.05) { x.strokeStyle = rgba([200, 235, 255], 0.6 * rx); x.lineWidth = Math.max(1, R * 0.06 * rx); x.beginPath(); x.arc(X, Y, R * (0.8 + 1.7 * (1 - rx)), 0, TAU); x.stroke(); }
  }
  var TRL = { sr_solar: { ember: 1 }, sr_abyss: { dark: 1 }, sr_world: {} };
  var PAINT = { sr_solar: solar, sr_abyss: abyss, sr_world: world };

  // ---- state: unlocked stage per item (1 = owning the item; 2+ wait for the unlock decision), selected stage per item ----
  function unlocked(id) { var s = W.hubR312.shop(), u = (s.us && s.us[id]) || 1; return Math.max(1, Math.min(NS[id] || 1, u)); }   // hub_r312_shop.us = unlocked stage; nothing writes it yet except the test helper
  function cur(id) { var s = W.hubR312.shop(), c = (s.st && s.st[id]) || 1, u = unlocked(id); return Math.max(1, Math.min(u, c)); }
  function setStage(id, n) { n = Math.round(n); if (!NS[id] || n < 1 || n > unlocked(id)) return false; var s = W.hubR312.shop(); s.st = s.st || {}; s.st[id] = n; W.hubR312.shopSave(s); return true; }   // changes only the chosen stage, never points or equipment
  function vw(id) { return view[id] || cur(id); }
  function gallery(i) {
    var n = NS[i.id]; if (!n) return ''; var u = unlocked(i.id), c = cur(i.id), v = vw(i.id), eq = W.hubR312.eqId(i.s) === i.id, h = '<div class="r351-stg" role="group" aria-label="Stages">';
    for (var k = 1; k <= n; k++) h += '<button type="button" class="r312-b r351-sc' + (k === v ? ' on' : '') + (k > u ? ' lock' : '') + '" data-a="r351_stage" data-i="' + i.id + '" data-n="' + k + '"><b>' + k + '</b><small>' + (k > u ? 'Locked · preview' : k === c && eq ? 'Equipped' : k === c ? 'Selected' : 'Unlocked') + '</small></button>';
    h += '</div><p class="r351-sd">' + (v > u ? 'Preview only: stage ' + v + ' cannot be unlocked yet (how it is earned is not decided). ' : '') + 'Stage ' + v + ': ' + STAGES[i.id][v - 1] + '</p>';
    if (i.id === 'sr_world') h += '<button type="button" class="r312-b' + (cutOn ? ' on' : '') + '" data-a="r351_cut">' + (cutOn ? 'Close shell' : 'Open shell') + '</button>';
    if (v > u) h += '<button type="button" class="r312-b" disabled aria-disabled="true">Unlock stage ' + v + ': awaiting requirements</button>';
    if (v <= u && v !== c) h += '<button type="button" class="r312-b" data-a="r351_use" data-i="' + i.id + '" data-n="' + v + '">Use stage ' + v + '</button>'; return h;
  }
  // ---- hook the shared painter ----
  var P0 = A.paint, HAS0 = A.has, NEW0 = A.isNew;
  DEF.forEach(function (d) { A.by[d.id] = d; });
  A.paint = function (x, item, cx, cy, size, t, o) {
    if (item && PAINT[item.id]) { o = o || {}; var st = o.stage || cur(item.id); x.save(); try { PAINT[item.id](x, cx, cy, size, t, Object.assign({ R: size, lean: !!W.__r348lean, cx: cx, cy: cy }, o), st); } finally { x.restore(); } return; }
    return P0.apply(this, arguments);
  };
  A.isNew = function (id) { return !!PAINT[id] || NEW0(id); };
  A.has = function (i) { return !!i && (!!PAINT[i.id] || HAS0(i)); };
  A.L = { paint: PAINT, view: vw, cur: cur, trail: TRL, cut: function () { return cutOn; } };
  W.hubR351l = { items: DEF, stages: STAGES, count: NS, unlocked: unlocked, cur: cur, setStage: setStage, view: vw, setView: function (id, n) { if (NS[id] && n >= 1 && n <= NS[id]) view[id] = n; }, gallery: gallery, paint: PAINT,
    cut: function (on) { cutOn = on == null ? !cutOn : !!on; return cutOn; }, cutOn: function () { return cutOn; }, trail: TRL,
    _unlockForTest: function (id, n) { var s = W.hubR312.shop(); s.us = s.us || {}; s.us[id] = n; W.hubR312.shopSave(s); } };
  (function reg() { if (W.hubR312 && W.hubR312.addItems) W.hubR312.addItems(DEF); else setTimeout(reg, 300); })();
})();

;
// ===== Round 352: remodel of every existing shop look. One material painter per asteroid (named, earned, crate and generated items), parametric rockets / moonlets / portals, icons for titles, abilities and themes, and the default looks. Same painter on the card, in the showroom and in the app (through the R349 hooks). Nothing here changes ids, names, rarity, price, ownership or acquisition. =====
(function () {
  var W = window, D = document; if (W.hubR352) return;
  var A = W.hubR349; if (!A || !A.rockCore) { setTimeout(function () { if (!W.hubR352) { var s = D.createElement('script'); } }, 0); }
  var TAU = Math.PI * 2;
  function boot() {
    A = W.hubR349; if (!A || !A.rockCore || !A.L) return setTimeout(boot, 250);
    var rgba = A.rgba, mix = A.mix, glow = A.glow, rngf = A.rngf, hs = A.hs, feat = A.feat, walk = A.walk, strokeS = A.strokeS, cl = A.cl, rockCore = A.rockCore, ease = A.ease;
    var K = [0, 0, 0], WH = [255, 255, 255];
    function lean() { return !!W.__r348lean; }

    // ---------- surface features (drawn inside the rock; S = {x, sp, cx, cy, R, t, rot, P, id, rx, k}) ----------
    var F = {};
    F.plates = function (S, col) { var pl = feat(S.id, 'pl', function (r) { var a = []; for (var i = 0; i < 9; i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.34 + r() * 0.3, 0.2 + r() * 0.22, r()]); return a; }), x = S.x;
      pl.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.12) return; var w = S.R * q[2] * (0.4 + 0.6 * p[2]), h = S.R * q[3] * (0.5 + 0.5 * p[2]); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.rotate(Math.atan2(p[1], p[0]) + q[4] - 0.5);
        x.fillStyle = rgba(mix(S.P.b, col, 0.25 + 0.3 * q[4]), 0.85 * p[2]); x.fillRect(-w / 2, -h / 2, w, h); x.strokeStyle = rgba(col, 0.5 * p[2]); x.lineWidth = Math.max(0.5, S.R * 0.03); x.beginPath(); x.moveTo(-w / 2, h / 2); x.lineTo(-w / 2, -h / 2); x.lineTo(w / 2, -h / 2); x.stroke();
        x.strokeStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.moveTo(w / 2, -h / 2); x.lineTo(w / 2, h / 2); x.lineTo(-w / 2, h / 2); x.stroke(); x.restore(); }); };
    F.scratch = function (S, col) { var sc = feat(S.id, 'sc', function (r) { var a = []; for (var i = 0; i < 14; i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.15 + r() * 0.3, r() * 3]); return a; }), x = S.x; x.lineCap = 'round';
      sc.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.15) return; var L = S.R * q[2] * p[2], a = q[3]; x.strokeStyle = rgba(col, 0.5 * p[2]); x.lineWidth = Math.max(0.4, S.R * 0.02); x.beginPath(); x.moveTo(S.cx + p[0] - Math.cos(a) * L / 2, S.cy + p[1] - Math.sin(a) * L / 2); x.lineTo(S.cx + p[0] + Math.cos(a) * L / 2, S.cy + p[1] + Math.sin(a) * L / 2); x.stroke(); }); };
    F.layers = function (S, col) { var x = S.x; x.lineCap = 'round'; for (var i = -5; i <= 5; i++) { var la = i * 0.27, on = i % 2 === 0; x.strokeStyle = rgba(on ? col : K, on ? 0.34 : 0.4); x.lineWidth = Math.max(0.6, S.R * 0.05); x.beginPath(); var run = false; for (var k = 0; k <= 30; k++) { var lo = -1.6 + k * 0.105 + Math.sin(k * 0.7 + i) * 0.05, p = S.sp(lo, la + Math.sin(k * 0.5 + i * 2) * 0.04); if (p[2] < 0.05) { run = false; continue; } if (!run) { x.moveTo(S.cx + p[0], S.cy + p[1]); run = true; } else x.lineTo(S.cx + p[0], S.cy + p[1]); } x.stroke(); } };
    F.cracks = function (S, col, glw, n) { var x = S.x, f = feat(S.id, 'ck' + (n || 7), function (r) { var a = []; for (var i = 0; i < (n || 7); i++) a.push(walk(r, 8, r() * TAU, (r() - 0.5) * 1.7, 0.2)); return a; }), w = 0.55 + 0.25 * Math.sin(S.t * 0.8 + S.k) + 0.5 * S.rx; x.lineCap = 'round';
      if (glw) { x.shadowColor = rgba(col, 0.8); x.shadowBlur = S.R * 0.15; } x.strokeStyle = rgba(glw ? col : K, glw ? Math.min(1, 0.25 + 0.3 * w) : 0.6); x.lineWidth = Math.max(0.6, S.R * (glw ? 0.035 : 0.03)); f.forEach(function (ln) { strokeS(x, S.cx, S.cy, ln, S.sp); }); x.shadowBlur = 0; };
    F.patches = function (S, col, n, hi) { var x = S.x, f = feat(S.id, 'pt' + (n || 8), function (r) { var a = []; for (var i = 0; i < (n || 8); i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.14 + r() * 0.24, r()]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var rr = S.R * q[2] * (0.5 + 0.5 * p[2]); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.scale(0.35 + 0.65 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); var g = x.createRadialGradient(-rr * 0.2, -rr * 0.2, 0, 0, 0, rr); g.addColorStop(0, rgba(mix(col, WH, hi ? 0.25 : 0), 0.9 * p[2])); g.addColorStop(0.75, rgba(col, 0.55 * p[2])); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); x.restore(); }); };
    F.veins = function (S, col, wd, n, glw) { var x = S.x, f = feat(S.id, 'vn' + (n || 5), function (r) { var a = []; for (var i = 0; i < (n || 5); i++) a.push(walk(r, 10, r() * TAU, (r() - 0.5) * 1.6, 0.22)); return a; }); x.lineCap = 'round'; x.lineJoin = 'round'; if (glw) { x.shadowColor = rgba(col, 0.7); x.shadowBlur = S.R * 0.1; } x.strokeStyle = rgba(col, 0.6); x.lineWidth = Math.max(0.6, S.R * (wd || 0.04)); f.forEach(function (ln) { strokeS(x, S.cx, S.cy, ln, S.sp); }); x.shadowBlur = 0; };
    F.flecks = function (S, cols, n) { var x = S.x, f = feat(S.id, 'fl' + (n || 40), function (r) { var a = []; for (var i = 0; i < (n || 40); i++) a.push([r() * TAU, (r() - 0.5) * 2.4, 0.03 + r() * 0.05, r(), r()]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var sh = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(q[0] * 2 + S.rot * 3 + q[3] * 6)), 3), c = cols[Math.floor(q[4] * cols.length)]; x.fillStyle = rgba(c, (0.35 + 0.65 * sh) * p[2]); x.beginPath(); x.arc(S.cx + p[0], S.cy + p[1], Math.max(0.5, S.R * q[2] * p[2]), 0, TAU); x.fill(); }); };
    F.bands = function (S, cols, wob) { var x = S.x, n = cols.length; x.lineCap = 'round'; for (var i = 0; i < n; i++) { var la = -0.9 + i * (1.8 / Math.max(1, n - 1)); x.strokeStyle = rgba(cols[i], 0.5); x.lineWidth = Math.max(0.7, S.R * 0.07); x.beginPath(); var run = false; for (var k = 0; k <= 34; k++) { var lo = -1.7 + k * 0.1, p = S.sp(lo, la + Math.sin(k * 0.45 + i * 1.7) * (wob || 0.12)); if (p[2] < 0.05) { run = false; continue; } if (!run) { x.moveTo(S.cx + p[0], S.cy + p[1]); run = true; } else x.lineTo(S.cx + p[0], S.cy + p[1]); } x.stroke(); } };
    F.cavities = function (S, n) { var x = S.x, f = feat(S.id, 'cv' + (n || 16), function (r) { var a = []; for (var i = 0; i < (n || 16); i++) a.push([r() * TAU, (r() - 0.5) * 2.2, 0.05 + r() * 0.12 * (r() > 0.7 ? 2 : 1)]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var rr = Math.max(0.8, S.R * q[2] * (0.4 + 0.6 * p[2])); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.scale(0.4 + 0.6 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); x.strokeStyle = rgba(S.P.l, 0.35 * p[2]); x.lineWidth = Math.max(0.4, rr * 0.2); x.beginPath(); x.arc(0, 0, rr, 0.5, 2.6); x.stroke(); x.restore(); }); };
    F.facets = function (S, col, n) { var x = S.x, f = feat(S.id, 'fc' + (n || 8), function (r) { var a = []; for (var i = 0; i < (n || 8); i++) { var lo = r() * TAU, la = (r() - 0.5) * 2, s = 0.3 + r() * 0.3; a.push([[lo, la], [lo + s, la + (r() - 0.5) * 0.4], [lo + s * 0.4, la + s * 0.9], r()]); } return a; });
      f.forEach(function (q, i) { var ps = [q[0], q[1], q[2]].map(function (a) { return S.sp(a[0], a[1]); }); if (ps[0][2] < 0.1 && ps[1][2] < 0.1) return; var lit = 0.12 + 0.5 * Math.max(0, Math.sin(S.rot * 2 + q[3] * 6 + i)); x.fillStyle = rgba(mix(col, WH, 0.3), lit * Math.max(ps[0][2], 0.2)); x.strokeStyle = rgba(WH, 0.3 * Math.max(ps[0][2], 0.2)); x.lineWidth = Math.max(0.4, S.R * 0.02); x.beginPath(); ps.forEach(function (p, j) { j ? x.lineTo(S.cx + p[0], S.cy + p[1]) : x.moveTo(S.cx + p[0], S.cy + p[1]); }); x.closePath(); x.fill(); x.stroke(); }); };
    F.ice = function (S, col) { var x = S.x, g = x.createRadialGradient(S.cx - S.R * 0.3, S.cy - S.R * 0.3, 0, S.cx, S.cy, S.R); g.addColorStop(0, rgba(mix(col, WH, 0.7), 0.55)); g.addColorStop(1, rgba(col, 0.22)); x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); F.veins(S, [235, 248, 255], 0.03, 7, false); F.veins(S, [60, 120, 190], 0.05, 4, false); };
    F.frost = function (S, col) { var x = S.x, f = feat(S.id, 'fr', function (r) { var a = []; for (var s = 0; s < 6; s++) { var lo = r() * TAU, la = (r() - 0.5) * 1.8, br = []; (function rec(l0, a0, ang, d, depth) { var pts = [[l0, a0]], l = l0, a = a0; for (var i = 0; i < 4; i++) { l += Math.cos(ang) * 0.12; a = cl(a + Math.sin(ang) * 0.12, -1.3, 1.3); pts.push([l, a]); } br.push(pts); if (depth < 2) { rec(l, a, ang + 0.7, d, depth + 1); rec(l, a, ang - 0.7, d, depth + 1); } })(lo, la, r() * TAU, 0, 0); a.push(br); } return a; }), grow = 0.4 + 0.6 * ease(S.rx > 0.05 ? 1 : 0.6);
      x.lineCap = 'round'; x.strokeStyle = rgba(mix(col, WH, 0.5), 0.75 * grow); x.lineWidth = Math.max(0.5, S.R * 0.03); f.forEach(function (br) { br.forEach(function (ln) { strokeS(x, S.cx, S.cy, ln, S.sp); }); }); F.patches(S, mix(col, WH, 0.55), 5, true); };
    F.core = function (S, col, k) { var x = S.x, w = 0.6 + 0.4 * Math.sin(S.t * (S.fast || 1.3) + S.k) + 1.2 * S.rx, g = x.createRadialGradient(S.cx, S.cy, 0, S.cx, S.cy, S.R * (0.8 + 0.3 * w)); g.addColorStop(0, rgba(mix(col, WH, 0.4), Math.min(1, (k || 0.7) * w))); g.addColorStop(0.5, rgba(col, 0.3 * w)); g.addColorStop(1, rgba(col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); x.globalCompositeOperation = 'source-over'; };
    F.pockets = function (S, col) { var x = S.x, f = feat(S.id, 'pk', function (r) { var a = []; for (var i = 0; i < 6; i++) a.push([r() * TAU, (r() - 0.5) * 1.8, 0.1 + r() * 0.1]); return a; }); f.forEach(function (q, i) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var rr = S.R * q[2] * (0.5 + 0.5 * p[2]), w = 0.6 + 0.4 * Math.sin(S.t * 1.6 + i * 1.7); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.scale(0.4 + 0.6 * p[2], 1); x.rotate(Math.atan2(p[1], p[0])); var g = x.createRadialGradient(0, 0, 0, 0, 0, rr * 2.2); g.addColorStop(0, rgba(col, 0.5 * w * p[2])); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr * 2.2, 0, TAU); x.fill(); x.fillStyle = 'rgb(4,8,4)'; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); x.fillStyle = rgba(mix(col, WH, 0.3), (0.5 + 0.5 * w) * p[2]); x.beginPath(); x.arc(0, 0, rr * 0.55, 0, TAU); x.fill(); x.restore(); }); };
    F.glints = function (S, n) { var x = S.x, f = feat(S.id, 'gl' + (n || 3), function (r) { var a = []; for (var i = 0; i < (n || 3); i++) a.push([r() * TAU, (r() - 0.5) * 1.6, r() * 6]); return a; }); x.globalCompositeOperation = 'lighter'; f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.3) return; var a = Math.max(0, Math.sin(S.t * 1.3 + q[2])); if (a < 0.2) return; glow(x, S.cx + p[0], S.cy + p[1], S.R * 0.22 * a, WH, 0.9 * a * p[2]); }); x.globalCompositeOperation = 'source-over'; };
    F.petals = function (S, col, n) { var x = S.x, f = feat(S.id, 'pe' + (n || 9), function (r) { var a = []; for (var i = 0; i < (n || 9); i++) a.push([r() * TAU, (r() - 0.5) * 2, 0.2 + r() * 0.2, r()]); return a; }); f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.1) return; var L = S.R * q[2] * (0.5 + 0.5 * p[2]); x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.rotate(Math.atan2(p[1], p[0]) + 0.4 * q[3]); x.scale(0.4 + 0.6 * p[2], 1); x.fillStyle = rgba(mix(col, K, 0.5 * (1 - q[3])), 0.85 * p[2]); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, -L * 0.45, L, 0); x.quadraticCurveTo(L * 0.5, L * 0.45, 0, 0); x.fill(); x.strokeStyle = rgba(WH, 0.25 * p[2]); x.lineWidth = Math.max(0.4, S.R * 0.02); x.stroke(); x.restore(); }); };
    F.ridges = function (S, col) { F.layers(S, col); x_edge(S, col); };
    function x_edge(S, col) { var x = S.x, g = x.createRadialGradient(S.cx, S.cy, S.R * 0.78, S.cx, S.cy, S.R); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.45)); x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); }
    F.edge = function (S, col, a) { var x = S.x, g = x.createRadialGradient(S.cx, S.cy, S.R * 0.72, S.cx, S.cy, S.R); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, a || 0.4)); x.fillStyle = g; x.fillRect(S.cx - S.R, S.cy - S.R, 2 * S.R, 2 * S.R); };
    F.marks = function (S, col) { var x = S.x, f = feat(S.id, 'mk', function (r) { var a = []; for (var i = 0; i < 6; i++) a.push([r() * TAU, (r() - 0.5) * 1.8, r() * 3, 0.1 + r() * 0.12]); return a; }); x.strokeStyle = rgba(col, 0.55); x.lineWidth = Math.max(0.5, S.R * 0.025); f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.2) return; var L = S.R * q[3] * p[2]; x.save(); x.translate(S.cx + p[0], S.cy + p[1]); x.rotate(q[2]); x.beginPath(); x.moveTo(-L, 0); x.lineTo(L, 0); x.moveTo(-L * 0.6, -L * 0.3); x.lineTo(L * 0.2, -L * 0.3); x.moveTo(L * 0.1, L * 0.3); x.lineTo(L * 0.7, L * 0.3); x.stroke(); x.restore(); }); };

    // ---------- features drawn outside the rock ----------
    var Pf = {};
    Pf.crystals = function (S, col, n, len) { var x = S.x, f = feat(S.id, 'cy' + (n || 8), function (r) { var a = []; for (var i = 0; i < (n || 8); i++) a.push([r() * TAU, (r() - 0.5) * 2.2, (len || 0.34) * (0.6 + r() * 0.8), r()]); return a; });
      f.forEach(function (q) { var p = S.sp(q[0], q[1]); if (p[2] < 0.25) return; var L = S.R * q[2] * p[2], an = Math.atan2(p[1], p[0]), bx = S.cx + p[0] * 0.92, by = S.cy + p[1] * 0.92, w = S.R * 0.1 * (0.6 + p[2] * 0.4); x.save(); x.translate(bx, by); x.rotate(an); x.fillStyle = rgba(mix(col, K, 0.12), 1); x.beginPath(); x.moveTo(0, -w * 1.3); x.lineTo(L * 1.15, 0); x.lineTo(0, w * 1.3); x.closePath(); x.fill(); x.strokeStyle = rgba(mix(col, WH, 0.5), 0.8); x.lineWidth = Math.max(0.5, S.R * 0.02); x.stroke(); x.fillStyle = rgba(mix(col, WH, 0.45), 0.9 * (0.5 + 0.5 * Math.sin(S.rot * 2 + q[3] * 6))); x.beginPath(); x.moveTo(0, -w); x.lineTo(L, 0); x.lineTo(0, -w * 0.1); x.closePath(); x.fill(); x.restore(); }); };
    Pf.orbit = function (S, col, n, rad, front, shape) { var x = S.x, spd = 0.5 * (1 + 2 * S.rx); for (var i = 0; i < n; i++) { var an = S.t * spd * (i % 2 ? -1 : 1) * 0.6 + i * TAU / n, ss = Math.sin(an + i); if ((ss > 0) !== front) continue; var rr = S.R * (rad + 0.12 * (i % 3)), px = S.cx + Math.cos(an) * rr, py = S.cy + Math.sin(an) * rr * 0.42 + Math.sin(an * 0.5) * S.R * 0.1, sz = S.R * (0.1 + 0.05 * (i % 3)) * (0.75 + 0.25 * ss); x.save(); x.translate(px, py); x.rotate(an * 2 + i); x.fillStyle = rgba(mix(col, K, 0.2), 1); x.strokeStyle = rgba(mix(col, WH, 0.5), 0.95); x.lineWidth = Math.max(0.5, S.R * 0.025); x.beginPath(); if (shape === 'tri') { x.moveTo(0, -sz); x.lineTo(sz * 0.9, sz * 0.7); x.lineTo(-sz * 0.9, sz * 0.7); } else if (shape === 'rune') { x.rect(-sz * 0.7, -sz * 0.9, sz * 1.4, sz * 1.8); } else { x.moveTo(0, -sz); x.lineTo(sz * 0.7, 0); x.lineTo(0, sz); x.lineTo(-sz * 0.7, 0); } x.closePath(); x.fill(); x.stroke(); if (shape === 'rune') { x.beginPath(); x.moveTo(-sz * 0.3, -sz * 0.4); x.lineTo(sz * 0.3, 0); x.lineTo(-sz * 0.3, sz * 0.5); x.stroke(); } x.restore(); } };
    Pf.ring = function (S, col, rad, tilt, segs) { var x = S.x; for (var pass = 0; pass < 2; pass++) { x.strokeStyle = rgba(col, pass ? 0.85 : 0.4); x.lineWidth = Math.max(0.8, S.R * (pass ? 0.07 : 0.05)); for (var s = 0; s < (segs || 3); s++) { var a0 = S.t * 0.8 + s * TAU / (segs || 3), a1 = a0 + TAU / (segs || 3) * 0.65; x.save(); x.translate(S.cx, S.cy); x.rotate(tilt); x.beginPath(); for (var k = 0; k <= 14; k++) { var a = a0 + (a1 - a0) * k / 14, fr = Math.sin(a) > 0; if (fr !== !!pass) { continue; } var px = Math.cos(a) * S.R * rad, py = Math.sin(a) * S.R * rad * 0.34; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.restore(); } } };
    Pf.embers = function (S, col, n) { var x = S.x; x.globalCompositeOperation = 'lighter'; for (var e = 0; e < (n || 10); e++) { var ph = (S.t * 0.45 + e * 0.173) % 1, a2 = e * 2.17; glow(x, S.cx + Math.cos(a2) * S.R * 0.7 + Math.sin(S.t + e) * S.R * 0.15 * ph, S.cy - ph * S.R * 1.3 + Math.sin(a2) * S.R * 0.3, S.R * 0.09 * (1 - ph) + 0.4, col, 0.85 * (1 - ph)); } x.globalCompositeOperation = 'source-over'; };
    Pf.motes = function (S, col, n) { var x = S.x; x.globalCompositeOperation = 'lighter'; for (var q = 0; q < (n || 8); q++) { var an = S.t * (0.3 + (q % 3) * 0.12) + q * 0.8, rr = S.R * (1.25 + 0.18 * (q % 3)); glow(x, S.cx + Math.cos(an) * rr, S.cy + Math.sin(an * 1.3) * S.R * 0.5, S.R * 0.08, col, 0.5 + 0.4 * Math.sin(S.t * 2 + q)); } x.globalCompositeOperation = 'source-over'; };
    Pf.ribbons = function (S, cols) { var x = S.x; x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; cols.forEach(function (c, i) { for (var pass = 0; pass < 2; pass++) { x.strokeStyle = rgba(c, pass ? 0.8 : 0.3); x.lineWidth = Math.max(0.8, S.R * (pass ? 0.07 : 0.14)); x.beginPath(); var run = false; for (var k = 0; k <= 36; k++) { var u = k / 36, an = u * 5.2 + S.t * 0.7 + i * 2.1, z = Math.cos(an); if ((z > 0) === !!pass) { run = false; continue; } var py = Math.sin(u * 7 + S.t * 1.1 + i) * S.R * 0.28 + (i - 1) * S.R * 0.35, px = Math.sin(an) * S.R * 1.18; if (!run) { x.moveTo(S.cx + px, S.cy + py); run = true; } else x.lineTo(S.cx + px, S.cy + py); } x.stroke(); } }); x.globalCompositeOperation = 'source-over'; };
    Pf.arcs = function (S, col) { var x = S.x, p = 0.6 + 0.4 * Math.sin(S.t * 2); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(col, 0.5 * p + 0.4 * S.rx); x.lineWidth = Math.max(0.7, S.R * 0.04); for (var i = 0; i < 3; i++) { var a = S.t * 0.7 + i * 2.1; x.beginPath(); x.arc(S.cx, S.cy, S.R * (1.18 + 0.12 * i), a, a + 0.9); x.stroke(); } x.globalCompositeOperation = 'source-over'; };
    Pf.edgeglow = function (S, col, a) { glow(S.x, S.cx, S.cy, S.R * 1.5, col, (a || 0.18) * (0.7 + 0.3 * Math.sin(S.t * 1.4)) + 0.2 * S.rx); };

    // ---------- impact: starts at the real contact point and uses the material's own particles ----------
    function impact(S, o, d) {
      var age = o.age == null ? 99 : o.age, rx = S.rx; if (!(age < 1.5) || rx < 0.02 || !d) return; var x = S.x, ca = o.ca != null ? o.ca : -0.7, px = S.cx + Math.cos(ca) * S.R * 0.95, py = S.cy + Math.sin(ca) * S.R * 0.95, n = lean() ? 6 : 12, r = rngf(hs(S.id) + 7), u = Math.min(1, age / 1.2);
      x.save(); x.globalCompositeOperation = d.k === 'embers' || d.k === 'glints' || d.k === 'shimmer' ? 'lighter' : 'source-over';
      for (var i = 0; i < n; i++) { var a = ca + (r() - 0.5) * 2.4, sp = S.R * (0.7 + r() * 1.5), dx = Math.cos(a) * sp * ease(u), dy = Math.sin(a) * sp * ease(u) + (d.k === 'embers' ? -1 : 1) * S.R * 0.5 * u * u, al = (1 - u) * (1 - u), sz = S.R * (0.05 + r() * 0.08) * (d.k === 'dust' ? 1.8 - u : 1 - u * 0.5), c = d.c;
        x.fillStyle = rgba(c, 0.85 * al); x.strokeStyle = rgba(mix(c, WH, 0.5), 0.8 * al); x.lineWidth = 0.6;
        if (d.k === 'chips' || d.k === 'shards') { x.save(); x.translate(px + dx, py + dy); x.rotate(a + u * 4); x.beginPath(); x.moveTo(-sz, -sz * 0.6); x.lineTo(sz, 0); x.lineTo(-sz * 0.3, sz); x.closePath(); x.fill(); x.restore(); }
        else if (d.k === 'glints' || d.k === 'shimmer') { var l = sz * 1.8; x.beginPath(); x.moveTo(px + dx - l, py + dy); x.lineTo(px + dx + l, py + dy); x.moveTo(px + dx, py + dy - l); x.lineTo(px + dx, py + dy + l); x.stroke(); }
        else { x.beginPath(); x.arc(px + dx, py + dy, Math.max(0.6, sz), 0, TAU); x.fill(); } }
      if (d.k === 'ring') { x.strokeStyle = rgba(d.c, 0.8 * (1 - u)); x.lineWidth = Math.max(1, S.R * 0.07); x.beginPath(); x.arc(px, py, S.R * (0.2 + u * 1.3), 0, TAU); x.stroke(); }
      x.restore(); }

    // ---------- the material table ----------
    var M = {
      iron: { b: [34, 38, 46], l: [126, 136, 156], over: [['plates', [150, 162, 184]], ['scratch', [210, 220, 236]]], post: [['glints', 4]], d: { c: [175, 186, 208], k: 'chips' }, t: { col: [170, 182, 205], sh: 'sq' } },
      basalt: { b: [22, 22, 26], l: [96, 92, 98], cr: 11, over: [['layers', [120, 112, 116]], ['cracks', [255, 100, 50], 1, 5], ['cavities', 8]], post: [], d: { c: [70, 66, 70], k: 'dust' }, t: { col: [60, 58, 62], sh: 'dot' } },
      moss: { b: [30, 36, 28], l: [100, 120, 84], over: [['patches', [56, 140, 66], 11, 1], ['patches', [110, 190, 100], 5, 1]], post: [['motes', [130, 230, 130], 7]], d: { c: [90, 170, 90], k: 'dust' }, t: { col: [110, 210, 110], sh: 'dot' } },
      slate: { b: [30, 34, 42], l: [120, 134, 156], over: [['layers', [130, 146, 170]], ['scratch', [170, 190, 215]]], post: [], d: { c: [120, 134, 156], k: 'chips' }, t: { col: [110, 124, 146], sh: 'sq' } },
      rust: { b: [52, 30, 22], l: [170, 96, 54], over: [['patches', [150, 66, 30], 9, 0], ['plates', [150, 160, 176]], ['cavities', 6]], post: [], d: { c: [175, 90, 45], k: 'dust' }, t: { col: [170, 90, 50], sh: 'dot' } },
      sand: { b: [112, 96, 70], l: [236, 214, 168], over: [['bands', [[198, 170, 120], [150, 126, 90], [214, 190, 140], [140, 116, 84]], 0.2], ['scratch', [250, 236, 200]]], post: [], d: { c: [226, 204, 156], k: 'dust' }, t: { col: [226, 204, 156], sh: 'dot' } },
      clay: { b: [86, 46, 34], l: [200, 120, 84], over: [['cracks', [40, 18, 12], 0, 6], ['patches', [176, 100, 70], 7, 1]], post: [], d: { c: [190, 112, 78], k: 'dust' }, t: { col: [180, 106, 72], sh: 'dot' } },
      pine: { b: [18, 28, 24], l: [70, 104, 86], over: [['veins', [90, 210, 130], 0.035, 8, 1], ['marks', [120, 220, 150]]], post: [['motes', [120, 230, 150], 5]], d: { c: [90, 200, 130], k: 'glints' }, t: { col: [100, 210, 140], sh: 'line' } },
      dusk: { b: [38, 32, 52], l: [160, 130, 170], over: [['bands', [[72, 58, 100], [120, 84, 130], [64, 52, 90]], 0.1]], post: [['edgeglow', [255, 150, 170], 0.14]], d: { c: [200, 150, 190], k: 'dust' }, t: { col: [190, 140, 190], sh: 'dot' } },
      ice: { b: [70, 120, 170], l: [220, 245, 255], cr: 4, over: [['ice', [150, 210, 255]], ['glints', 2]], post: [], d: { c: [200, 235, 255], k: 'chips' }, t: { col: [190, 230, 255], sh: 'sq' } },
      glass: { b: [14, 22, 34], l: [150, 200, 230], cr: 2, over: [['facets', [150, 200, 235], 11], ['glints', 4]], post: [], d: { c: [170, 215, 240], k: 'glints' }, t: { col: [170, 215, 240], sh: 'line' } },
      frost: { b: [26, 30, 38], l: [150, 170, 190], over: [['frost', [190, 225, 255]]], post: [], d: { c: [210, 235, 255], k: 'shimmer' }, t: { col: [200, 230, 255], sh: 'dot' } },
      cobalt: { b: [14, 24, 62], l: [90, 130, 230], over: [['facets', [70, 120, 255], 9], ['veins', [120, 180, 255], 0.03, 5, 1]], post: [['crystals', [70, 130, 255], 7, 0.3]], d: { c: [110, 160, 255], k: 'glints' }, t: { col: [100, 150, 255], sh: 'line' } },
      jade: { b: [16, 50, 38], l: [120, 220, 170], over: [['veins', [214, 255, 230], 0.035, 6, 0], ['patches', [60, 160, 110], 6, 1], ['glints', 2]], post: [], d: { c: [120, 220, 170], k: 'shimmer' }, t: { col: [120, 220, 170], sh: 'dot' } },
      amber: { b: [90, 44, 6], l: [255, 190, 80], cr: 3, over: [['core', [255, 160, 40], 0.5], ['flecks', [[40, 20, 8], [30, 14, 4]], 14], ['glints', 2]], post: [], d: { c: [255, 180, 70], k: 'shimmer' }, t: { col: [255, 180, 70], sh: 'dot' } },
      rose: { b: [46, 20, 30], l: [210, 120, 150], over: [['petals', [200, 90, 130], 11]], post: [['edgeglow', [255, 120, 160], 0.12]], d: { c: [230, 120, 160], k: 'dust' }, t: { col: [230, 120, 160], sh: 'dot' } },
      ash: { b: [34, 34, 38], l: [150, 150, 158], over: [['cracks', [255, 120, 50], 1, 5], ['flecks', [[220, 220, 226], [160, 160, 170]], 30]], post: [['embers', [255, 150, 70], 5]], d: { c: [190, 190, 198], k: 'dust' }, t: { col: [180, 180, 190], sh: 'dot' } },
      collector: { b: [20, 22, 30], l: [140, 150, 180], over: [['facets', [150, 170, 230], 6], ['flecks', [[255, 120, 140], [120, 220, 255], [255, 220, 120], [160, 255, 170]], 20], ['glints', 5]], post: [], d: { c: [200, 210, 240], k: 'glints' }, t: { col: [200, 200, 240], sh: 'line' } },
      ember: { b: [20, 14, 14], l: [110, 70, 54], over: [['cracks', [255, 140, 50], 1, 8], ['core', [255, 120, 30], 0.6]], post: [['embers', [255, 160, 70], 10]], d: { c: [255, 150, 60], k: 'embers' }, t: { col: [255, 150, 60], sh: 'dot' } },
      aurora: { b: [8, 14, 26], l: [100, 150, 200], over: [['facets', [100, 220, 200], 8]], post: [['ribbons', [[90, 255, 190], [120, 160, 255], [220, 120, 255]]]], d: { c: [120, 240, 220], k: 'shimmer' }, t: { col: [120, 240, 210], sh: 'line' } },
      magma: { b: [22, 14, 12], l: [120, 80, 64], over: [['core', [255, 90, 20], 0.8], ['plates', [90, 70, 66]], ['cracks', [255, 150, 40], 1, 6]], post: [['embers', [255, 130, 50], 8], ['edgeglow', [255, 110, 40], 0.2]], d: { c: [255, 120, 40], k: 'embers' }, t: { col: [255, 130, 40], sh: 'dot' } },
      void: { b: [4, 2, 10], l: [70, 40, 120], over: [['facets', [100, 60, 190], 7]], post: [['orbitB'], ['orbit', [150, 90, 255], 7, 1.45, 'tri'], ['edgeglow', [150, 80, 255], 0.22]], d: { c: [150, 90, 255], k: 'shards' }, t: { col: [140, 90, 240], sh: 'sq' } },
      toxic: { b: [10, 18, 12], l: [80, 130, 90], over: [['plates', [60, 90, 70]], ['pockets', [110, 255, 120]]], post: [['crystals', [100, 255, 130], 5, 0.26], ['motes', [140, 255, 150], 6]], d: { c: [120, 255, 130], k: 'dust' }, t: { col: [120, 255, 130], sh: 'dot' } },
      curator: { b: [16, 18, 28], l: [120, 130, 170], over: [['facets', [140, 160, 230], 8], ['glints', 3]], post: [['orbitB'], ['orbit', [150, 180, 255], 6, 1.4, 'dia']], d: { c: [160, 190, 255], k: 'glints' }, t: { col: [150, 180, 255], sh: 'line' } },
      nova: { b: [24, 16, 20], l: [120, 80, 70], over: [['cracks', [255, 190, 90], 1, 7], ['core', [255, 220, 150], 0.9]], post: [['arcs', [255, 190, 100]], ['embers', [255, 210, 120], 6]], d: { c: [255, 200, 110], k: 'ring' }, t: { col: [255, 200, 110], sh: 'dot' } },
      solar: { b: [26, 18, 14], l: [130, 96, 60], over: [['veins', [255, 200, 70], 0.05, 6, 1], ['core', [255, 170, 40], 0.5]], post: [['orbitB'], ['orbit', [255, 190, 70], 6, 1.4, 'dia'], ['embers', [255, 210, 90], 7]], d: { c: [255, 200, 80], k: 'embers' }, t: { col: [255, 205, 90], sh: 'dot' } },
      pulsar: { b: [10, 18, 34], l: [110, 170, 240], over: [['core', [150, 210, 255], 0.9]], post: [['ring', [150, 210, 255], 1.5, 0.5, 3], ['arcs', [170, 220, 255]]], d: { c: [170, 220, 255], k: 'ring' }, t: { col: [170, 220, 255], sh: 'dot' } },
      archivist: { b: [14, 16, 28], l: [120, 130, 190], over: [['facets', [140, 150, 240], 7], ['marks', [210, 200, 255]]], post: [['orbitB'], ['orbit', [190, 170, 255], 6, 1.45, 'rune']], d: { c: [190, 170, 255], k: 'glints' }, t: { col: [190, 170, 255], sh: 'sq' } },
      prism: { b: [8, 10, 22], l: [170, 190, 255], cr: 2, over: [['facets', [200, 220, 255], 12], ['glints', 5]], post: [['ribbons', [[255, 110, 140], [120, 255, 190], [120, 160, 255]]], ['edgeglow', [200, 210, 255], 0.14]], d: { c: [220, 230, 255], k: 'glints' }, t: { col: [220, 230, 255], sh: 'line' } },
      quartz: { b: [66, 66, 72], l: [226, 226, 236], over: [['facets', [235, 235, 250], 9], ['flecks', [[255, 255, 255]], 20]], post: [['crystals', [220, 224, 240], 7, 0.3]], d: { c: [235, 235, 245], k: 'dust' }, t: { col: [225, 225, 238], sh: 'dot' } },
      granite: { b: [70, 66, 66], l: [200, 190, 184], over: [['flecks', [[40, 38, 40], [220, 208, 196], [150, 120, 110], [100, 100, 108]], 70]], post: [], d: { c: [170, 160, 154], k: 'dust' }, t: { col: [160, 152, 146], sh: 'dot' } },
      coal: { b: [8, 8, 10], l: [88, 92, 104], over: [['layers', [110, 116, 130]], ['facets', [140, 150, 170], 6]], post: [['glints', 2]], d: { c: [60, 60, 66], k: 'dust' }, t: { col: [50, 50, 56], sh: 'dot' } },
      chalk: { b: [140, 136, 126], l: [250, 248, 238], over: [['cavities', 10], ['scratch', [255, 255, 250]]], post: [], d: { c: [250, 248, 240], k: 'dust' }, t: { col: [250, 248, 240], sh: 'dot' } },
      flint: { b: [20, 22, 26], l: [100, 106, 118], over: [['patches', [190, 182, 166], 7, 0], ['facets', [140, 150, 170], 6]], post: [], d: { c: [200, 210, 224], k: 'glints' }, t: { col: [150, 156, 168], sh: 'sq' } },
      pumice: { b: [110, 104, 98], l: [210, 200, 188], over: [['cavities', 26]], post: [], d: { c: [214, 204, 190], k: 'dust' }, t: { col: [214, 204, 190], sh: 'dot' } },
      copper: { b: [34, 28, 26], l: [200, 120, 70], over: [['patches', [190, 100, 50], 8, 1], ['patches', [70, 170, 140], 6, 0], ['glints', 3]], post: [], d: { c: [220, 130, 70], k: 'dust' }, t: { col: [210, 120, 66], sh: 'dot' } },
      marble: { b: [18, 20, 26], l: [150, 156, 172], over: [['veins', [240, 244, 255], 0.03, 7, 0], ['glints', 2]], post: [], d: { c: [230, 234, 246], k: 'dust' }, t: { col: [230, 234, 246], sh: 'dot' } },
      zinc: { b: [52, 58, 66], l: [176, 188, 204], over: [['plates', [180, 192, 210]], ['scratch', [230, 238, 250]]], post: [], d: { c: [180, 192, 210], k: 'chips' }, t: { col: [180, 192, 210], sh: 'sq' } },
      agate: { b: [60, 40, 44], l: [220, 160, 150], over: [['bands', [[214, 120, 110], [244, 214, 190], [150, 80, 90], [240, 190, 160], [190, 100, 100]], 0.14]], post: [], d: { c: [220, 160, 150], k: 'dust' }, t: { col: [220, 160, 150], sh: 'dot' } },
      opal: { b: [20, 24, 34], l: [190, 210, 230], over: [['patches', [120, 255, 220], 5, 1], ['patches', [255, 140, 220], 5, 1], ['patches', [140, 170, 255], 4, 1]], post: [['glints', 3]], d: { c: [200, 240, 255], k: 'shimmer' }, t: { col: [190, 235, 255], sh: 'dot' } },
      garnet: { b: [34, 12, 18], l: [190, 70, 80], over: [['facets', [200, 40, 60], 8], ['flecks', [[255, 60, 80]], 12]], post: [['crystals', [220, 40, 70], 6, 0.2]], d: { c: [230, 50, 80], k: 'glints' }, t: { col: [230, 50, 80], sh: 'dot' } },
      onyx: { b: [4, 4, 6], l: [64, 66, 76], over: [['ridges', [150, 156, 172]]], post: [['orbitB'], ['orbit', [120, 126, 142], 5, 1.25, 'tri']], d: { c: [90, 94, 108], k: 'chips' }, t: { col: [80, 84, 98], sh: 'sq' } },
      pearl: { b: [58, 56, 62], l: [250, 244, 250], over: [['patches', [248, 240, 248], 9, 1], ['glints', 4]], post: [], d: { c: [250, 244, 250], k: 'shimmer' }, t: { col: [250, 244, 250], sh: 'dot' } },
      topaz: { b: [36, 26, 10], l: [230, 170, 60], over: [['facets', [255, 200, 90], 7]], post: [['crystals', [255, 190, 70], 6, 0.34]], d: { c: [255, 200, 90], k: 'glints' }, t: { col: [255, 200, 90], sh: 'line' } },
      lapis: { b: [8, 16, 66], l: [60, 100, 220], over: [['flecks', [[240, 200, 90], [255, 230, 140]], 36], ['veins', [210, 220, 245], 0.03, 4, 0], ['glints', 3]], post: [], d: { c: [90, 130, 240], k: 'dust' }, t: { col: [90, 130, 240], sh: 'dot' } },
      moonstone: { b: [20, 24, 32], l: [170, 200, 235], over: [['plates', [170, 210, 245]], ['glints', 3]], post: [['edgeglow', [160, 200, 255], 0.14]], d: { c: [190, 220, 255], k: 'shimmer' }, t: { col: [190, 220, 255], sh: 'dot' } },
      beryl: { b: [10, 40, 34], l: [120, 230, 200], over: [['facets', [150, 255, 225], 6]], post: [['crystals', [130, 240, 210], 9, 0.5]], d: { c: [140, 245, 215], k: 'glints' }, t: { col: [140, 245, 215], sh: 'line' } }
    };
    var NAMED = { ast_iron: 'iron', ast_basalt: 'basalt', ast_moss: 'moss', ast_ice: 'ice', ast_glass: 'glass', ast_ember: 'ember', ast_frost: 'frost', ast_aurora: 'aurora', ast_nova: 'nova', cx_slate: 'slate', cx_rust: 'rust', cx_sand: 'sand', cx_clay: 'clay', cx_pine: 'pine', cx_dusk: 'dusk', cx_cobalt: 'cobalt', cx_jade: 'jade', cx_amber: 'amber', cx_rose: 'rose', cx_ash: 'ash', cx_magma: 'magma', cx_void: 'void', cx_toxic: 'toxic', cx_solar: 'solar', cx_pulsar: 'pulsar', cx_prism: 'prism', set_a: 'collector', set_b: 'curator', set_c: 'archivist', my_pulsar: 'pulsar' };
    var MKEYS = Object.keys(M);
    // adjective in a generated name -> tint / extra
    var ADJ = { dusty: { m: [200, 170, 130], k: 0.22, dk: 0 }, pale: { m: WH, k: 0.2 }, gentle: { m: [190, 200, 220], k: 0.1 }, plain: { m: [150, 150, 150], k: 0.1 }, quiet: { m: [120, 130, 160], k: 0.1 }, soft: { m: [220, 210, 230], k: 0.12 }, dim: { m: K, k: 0.25 }, worn: { m: [150, 130, 110], k: 0.18 }, mild: { m: [180, 190, 200], k: 0.1 }, smooth: { m: [230, 230, 240], k: 0.14 }, humble: { m: [140, 130, 120], k: 0.15 }, old: { m: [120, 100, 80], k: 0.2 }, noble: { m: [200, 170, 255], k: 0.18, gl: 1 }, clear: { m: [200, 240, 255], k: 0.18, gl: 1 }, bright: { m: WH, k: 0.18, gl: 1 }, keen: { m: [210, 230, 255], k: 0.15, gl: 1 }, silver: { m: [210, 218, 230], k: 0.3, gl: 1 }, lucid: { m: [190, 250, 240], k: 0.18, gl: 1 }, radiant: { m: [255, 240, 180], k: 0.2, gl: 2 }, phantom: { m: [150, 120, 230], k: 0.28, gl: 2, orb: 1 }, crimson: { m: [220, 40, 60], k: 0.3, gl: 1 }, midnight: { m: [30, 40, 120], k: 0.38, gl: 1 }, blazing: { m: [255, 130, 40], k: 0.3, gl: 2, em: 1 }, stormy: { m: [120, 140, 200], k: 0.3, gl: 1, arc: 1 }, eternal: { m: [255, 230, 190], k: 0.2, gl: 2, ring: 1 }, sovereign: { m: [255, 210, 120], k: 0.25, gl: 2, ring: 1 }, mythic: { m: [255, 120, 200], k: 0.25, gl: 2, ring: 1 }, primordial: { m: [255, 90, 60], k: 0.28, gl: 2, ring: 1 } };
    var TIERF = { c: 0, r: 1, e: 2, l: 3, m: 4 };
    function specFor(item) {
      var id = item.id, key = NAMED[id], nm = (item.n || '').toLowerCase(), words = nm.split(/\s+/), adj = null, i;
      if (!key) for (i = 0; i < MKEYS.length; i++) if (words.indexOf(MKEYS[i]) >= 0) { key = MKEYS[i]; break; }
      for (i = 0; i < words.length; i++) if (ADJ[words[i]]) { adj = ADJ[words[i]]; break; }
      var h = hs(id), base = key ? M[key] : M[MKEYS[h % MKEYS.length]]; if (!key) key = MKEYS[h % MKEYS.length];
      var sp = { b: base.b, l: base.l, cr: base.cr, over: (base.over || []).slice(), post: (base.post || []).slice(), d: base.d, t: base.t, key: key }, tier = TIERF[item.r] || 0;
      if (adj) { sp.b = mix(sp.b, adj.m, adj.k * 0.5); sp.l = mix(sp.l, adj.m, adj.k); }
      if (!NAMED[id] && !(item.id.indexOf('cg_') !== 0)) { var j = (h >>> 5) % 3; sp.b = mix(sp.b, [j * 40, 30, 80 - j * 30], 0.06); }
      if (tier >= 1 && !NAMED[id] && !(adj && adj.gl)) sp.over.push(['glints', 2]);
      if (adj && adj.gl) sp.over.push(['glints', 2 + adj.gl]);
      if (adj && adj.em) sp.post.push(['embers', [255, 150, 60], 8]);
      if (adj && adj.arc) sp.post.push(['arcs', [150, 180, 255]]);
      if (adj && adj.orb) { sp.post.push(['orbitB']); sp.post.push(['orbit', mix(sp.l, [160, 120, 255], 0.5), 5, 1.4, 'tri']); }
      if ((tier >= 2 || (adj && adj.ring)) && !NAMED[id]) sp.post.push(['ring', mix(sp.l, WH, 0.3), 1.45, 0.4 + (h % 5) * 0.1, 3]);
      if (tier >= 3 && !NAMED[id]) { sp.post.push(['orbitB']); sp.post.push(['orbit', mix(sp.l, WH, 0.2), 4, 1.5, 'dia']); }
      sp.seed = h; return sp;
    }

    function drawRock(x, item, cx, cy, R, t, o) {
      var sp = o.spec || specFor(item), rx = o.react || 0, rot = (o.rot || 0) + t * 0.42, P = { id: item.id, b: mix(sp.b, sp.l, 0.2), l: sp.l, seed: hs(item.id), cr: sp.cr != null ? sp.cr : 8, rim: mix(sp.l, WH, 0.3) };
      var S = { x: x, cx: cx, cy: cy, R: R, t: t, rot: rot, P: P, id: item.id, rx: rx, k: (hs(item.id) % 7), fast: 1.3 };
      var orb = function (front) { sp.post.forEach(function (q) { if (q[0] === 'orbit') Pf.orbit(S, q[1], q[2], q[3], front, q[4]); }); };
      if (sp.post.some(function (q) { return q[0] === 'orbitB'; })) orb(false);
      rockCore(x, cx, cy, R, rot, P, function (spf) { S.sp = spf; sp.over.forEach(function (q) { var f = F[q[0]]; if (f) f.apply(null, [S].concat(q.slice(1))); });
        if ((o.T | 0) >= 3) { var GL = { cracks: 1, veins: 1, core: 1, pockets: 1, glints: 1, facets: 1, ice: 1, patches: 1, edge: 1, petals: 1, bands: 1, plates: 1 }, tb = Math.min(0.55, ((o.T | 0) - 2) * 0.085); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = tb; sp.over.forEach(function (q) { var f = GL[q[0]] && F[q[0]]; if (f) f.apply(null, [S].concat(q.slice(1))); }); x.restore(); } }, o);
      sp.post.forEach(function (q) { var f = Pf[q[0]]; if (q[0] === 'orbit' || q[0] === 'orbitB' || !f) return; S.sp = function (lo, la) { return A.sph(lo, la, R, rot, 0.38); }; f.apply(null, [S].concat(q.slice(1))); });
      if (sp.post.some(function (q) { return q[0] === 'orbitB'; })) orb(true);
      impact(S, o, sp.d);
    }

    // ---------- moonlets (small: strong shapes, few details) ----------
    var MLS = {
      sr_frost_ml: { c: [140, 170, 210], b: [34, 40, 54], l: [150, 190, 235], over: [['patches', [210, 235, 255], 6, 1], ['frost', [200, 230, 255]]], ring: 0, orb: [[190, 225, 255], 3] },
      sr_frost_ml2: { c: [150, 190, 240], b: [28, 36, 52], l: [170, 205, 245], over: [['patches', [210, 235, 255], 5, 1], ['frost', [200, 230, 255]]], ring: 1, orb: [[200, 235, 255], 4] },
      sr_ember_ml: { c: [255, 140, 60], b: [22, 16, 18], l: [110, 76, 64], over: [['cracks', [255, 130, 50], 1, 5], ['core', [255, 110, 30], 0.35]], ring: 0, orb: null },
      sr_ember_ml2: { c: [255, 150, 70], b: [20, 14, 16], l: [120, 80, 66], over: [['cracks', [255, 140, 50], 1, 7], ['core', [255, 120, 30], 0.7]], ring: 0, orb: [[255, 170, 80], 5], em: 1 },
      def_mlt: { c: [150, 158, 178], b: [36, 40, 52], l: [150, 160, 186], cr: 9, over: [['layers', [140, 150, 176]]], ring: 0, orb: null }
    };
    function drawMoonlet(x, item, cx, cy, R, t, o) {
      var sp = MLS[item.id], rx = o.react || 0, rot = (o.rot || 0) + t * 0.3, P = { id: item.id, b: sp.b, l: sp.l, seed: hs(item.id), cr: sp.cr || 8, rim: mix(sp.l, WH, 0.35) }, S = { x: x, cx: cx, cy: cy, R: R, t: t, rot: rot, P: P, id: item.id, rx: rx, k: 1, fast: 1.6 };
      if (sp.ring) Pf.ring(S, mix(sp.c, WH, 0.3), 1.7, -0.4 + 0.2 * Math.sin(t * 0.3), 4);
      rockCore(x, cx, cy, R, rot, P, function (spf) { S.sp = spf; sp.over.forEach(function (q) { var f = F[q[0]]; if (f) f.apply(null, [S].concat(q.slice(1))); }); }, o);
      if (sp.orb) { S.sp = function (lo, la) { return A.sph(lo, la, R, rot, 0.38); }; for (var f = 0; f < 2; f++) Pf.orbit(S, sp.orb[0], sp.orb[1], 1.6, !!f, 'dia'); }
      if (sp.em) Pf.embers(S, [255, 170, 80], 4);
      var al = o.align || 0; if (!sp.ring && !sp.orb) { x.globalCompositeOperation = 'lighter'; glow(x, cx + Math.cos(t * 1.2) * R * 1.7, cy + Math.sin(t * 1.2) * R * 0.6, R * 0.3, sp.c, 0.35 + 0.3 * rx + 0.05 * al); x.globalCompositeOperation = 'source-over'; }
    }

    // ---------- rockets (local coordinates 46 x 84, same as the R349 rockets) ----------
    function P2(d) { return new Path2D(d); }
    var BODY = 'M23 2C30 14 31 44 30 70H16C15 44 16 14 23 2Z';
    var RKS = {
      lv_ruby: { h: [[36, 34, 40], [92, 90, 100]], acc: [220, 40, 60], fin: 'swept', fc: [60, 24, 30], pan: 'ruby', eng: [255, 80, 70], tr: 'fine', rim: [255, 140, 150] },
      lv_sea: { h: [[8, 26, 64], [40, 100, 190]], acc: [90, 190, 255], fin: 'swept', fc: [10, 40, 96], pan: 'sea', eng: [90, 180, 255], tr: 'fluid', rim: [150, 215, 255] },
      lv_moss: { h: [[10, 36, 26], [50, 110, 70]], acc: [120, 230, 140], fin: 'wide', fc: [14, 50, 32], pan: 'moss', eng: [120, 230, 140], tr: 'motes', rim: [160, 245, 170] },
      lv_gold: { h: [[8, 8, 10], [38, 36, 34]], acc: [255, 200, 80], fin: 'layered', fc: [40, 32, 14], pan: 'gold', eng: [255, 200, 80], tr: 'streams', rim: [255, 225, 140] },
      lv_violet: { h: [[18, 10, 36], [70, 40, 120]], acc: [190, 130, 255], fin: 'gothic', fc: [40, 20, 76], pan: 'violet', eng: [190, 130, 255], tr: 'frag', rim: [220, 180, 255] },
      def_liv: { h: [[30, 32, 42], [96, 104, 122]], acc: [200, 214, 240], fin: 'swept', fc: [44, 48, 62], pan: 'plain', eng: [255, 190, 120], tr: 'soft', rim: [225, 235, 255] },
      sr_slate_rk: { h: [[30, 33, 40], [82, 90, 104]], acc: [190, 200, 215], fin: 'layered', fc: [38, 42, 52], pan: 'slate', eng: [200, 210, 230], tr: 'dark', rim: [205, 214, 228] },
      sr_copper_rk: { h: [[26, 22, 22], [60, 52, 50]], acc: [214, 128, 70], fin: 'wide', fc: [60, 40, 30], pan: 'copper', eng: [255, 160, 90], tr: 'sparks', rim: [232, 160, 100] },
      sr_crystal_rk: { h: [[8, 12, 26], [40, 60, 100]], acc: [150, 220, 255], fin: 'crystal', fc: [60, 120, 190], pan: 'crystal', eng: [160, 230, 255], tr: 'shards', rim: [190, 235, 255] },
      sr_aurora_rk: { h: [[6, 10, 22], [30, 44, 70]], acc: [120, 255, 200], fin: 'swept', fc: [16, 30, 48], pan: 'aurora', eng: [140, 255, 210], tr: 'ribbon', rim: [190, 255, 235] }
    };
    function hullG(x, path, a, b) { var g = x.createLinearGradient(14, 0, 32, 0); g.addColorStop(0, rgba(a, 1)); g.addColorStop(0.55, rgba(mix(a, b, 0.7), 1)); g.addColorStop(1, rgba(mix(a, K, 0.4), 1)); x.fillStyle = g; x.fill(path); }
    function rocketHull(x, id, t, o) {
      var s = RKS[id], c = o && o.c || s.acc, body = P2(BODY), i;
      // fins first (behind the hull)
      x.fillStyle = rgba(s.fc, 1); x.strokeStyle = rgba(s.acc, 0.5); x.lineWidth = 0.8;
      var fins = { swept: ['M16 50L5 76 16 68Z', 'M30 50L41 76 30 68Z'], wide: ['M16 46L2 74 16 70Z', 'M30 46L44 74 30 70Z'], layered: ['M16 50L6 74 16 68Z', 'M30 50L40 74 30 68Z', 'M16 38L9 58 16 54Z', 'M30 38L37 58 30 54Z'], crystal: ['M16 44L8 58 3 76 16 66Z', 'M30 44L38 58 43 76 30 66Z'], gothic: ['M16 36C8 46 4 62 3 78 11 70 16 68 16 68Z', 'M30 36C38 46 42 62 43 78 35 70 30 68 30 68Z'] }[s.fin];
      fins.forEach(function (d, k) { var p = P2(d); x.fill(p); x.stroke(p); if (s.fin === 'crystal') { x.fillStyle = rgba(s.acc, 0.35); x.fill(p); x.fillStyle = rgba(s.fc, 1); } });
      if (s.pan === 'violet') { x.fillStyle = rgba(s.acc, 0.22 + 0.1 * Math.sin(t * 2)); [P2('M16 36C8 46 4 62 3 78 11 70 16 68 16 68Z'), P2('M30 36C38 46 42 62 43 78 35 70 30 68 30 68Z')].forEach(function (p) { x.fill(p); }); }
      hullG(x, body, s.h[0], s.h[1]);
      x.save(); x.clip(body);
      if (s.pan === 'ruby') { [[17, 22, 12, 9], [17, 36, 12, 9], [17, 50, 12, 9]].forEach(function (q, k) { x.fillStyle = rgba(mix(s.acc, K, 0.15 + 0.1 * k), 0.95); x.fillRect(q[0], q[1], q[2], q[3]); x.fillStyle = rgba(WH, 0.3); x.fillRect(q[0], q[1], q[2], 1); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(q[0], q[1] + q[3] - 1, q[2], 1); }); }
      else if (s.pan === 'sea') { x.fillStyle = rgba(s.acc, 0.6); x.fillRect(14, 30, 18, 3); x.fillRect(14, 54, 18, 2); x.strokeStyle = rgba(WH, 0.3); x.lineWidth = 0.7; for (i = 0; i < 3; i++) { x.beginPath(); x.moveTo(15, 40 + i * 4); x.bezierCurveTo(20, 37 + i * 4, 26, 43 + i * 4, 31, 40 + i * 4); x.stroke(); } }
      else if (s.pan === 'moss') { var w = 0.5 + 0.5 * Math.sin(t * 1.2 + (o && o.age != null && o.age < 3 ? 0 : 1)) * 0 + (o && o.age != null ? Math.max(0, 1 - o.age) : 0); x.strokeStyle = rgba(s.acc, 0.55 + 0.4 * w); x.lineWidth = 1; x.lineCap = 'round'; [[23, 66, 23, 30], [23, 52, 17, 44], [23, 46, 30, 38], [23, 40, 18, 32], [23, 34, 28, 28]].forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); }); }
      else if (s.pan === 'gold') { x.fillStyle = rgba(s.acc, 0.92); [P2('M16 20L30 20 29 28 17 28Z'), P2('M15.5 36L30.5 36 30 46 16 46Z'), P2('M16 54L30 54 30 64 16 64Z')].forEach(function (p) { x.fill(p); }); x.strokeStyle = rgba(WH, 0.4); x.lineWidth = 0.6; x.strokeRect(17, 21, 12, 6); x.fillStyle = rgba(s.acc, 0.5 + 0.3 * Math.sin(t * 3)); x.fillRect(22.5, 4, 1, 60); }
      else if (s.pan === 'violet') { x.fillStyle = rgba(s.acc, 0.8); x.beginPath(); x.moveTo(23, 22); x.lineTo(27, 34); x.lineTo(23, 46); x.lineTo(19, 34); x.closePath(); x.fill(); x.fillStyle = rgba(WH, 0.5); x.beginPath(); x.arc(23, 34, 2, 0, TAU); x.fill(); }
      else if (s.pan === 'slate') { x.fillStyle = rgba(s.acc, 0.4); for (i = 0; i < 4; i++) x.fillRect(14, 22 + i * 11, 18, 1.2); x.fillStyle = rgba(WH, 0.12); x.fillRect(14, 26, 18, 4); }
      else if (s.pan === 'copper') { [[16, 24, 14, 12], [16, 42, 14, 14]].forEach(function (q, k) { x.fillStyle = rgba(mix(s.acc, K, 0.3 + 0.15 * k), 0.95); x.fillRect(q[0], q[1], q[2], q[3]); x.fillStyle = rgba([70, 160, 130], 0.5); x.fillRect(q[0], q[1] + q[3] - 3, q[2], 2); x.strokeStyle = 'rgba(0,0,0,.4)'; x.strokeRect(q[0] + 0.5, q[1] + 0.5, q[2] - 1, q[3] - 1); }); }
      else if (s.pan === 'crystal') { x.fillStyle = rgba(s.acc, 0.45); x.beginPath(); x.moveTo(23, 14); x.lineTo(29, 30); x.lineTo(23, 56); x.lineTo(17, 30); x.closePath(); x.fill(); x.fillStyle = rgba(WH, 0.35); x.beginPath(); x.moveTo(23, 14); x.lineTo(23, 56); x.lineTo(17, 30); x.closePath(); x.fill(); }
      else if (s.pan === 'aurora') { for (i = 0; i < 3; i++) { x.strokeStyle = rgba(i === 0 ? [120, 255, 190] : i === 1 ? [120, 160, 255] : [220, 120, 255], 0.85); x.lineWidth = 2.2; x.beginPath(); for (var k = 0; k <= 10; k++) { var yy = 14 + k * 5.4, xx = 23 + Math.sin(k * 0.8 + t * 1.6 + i * 2.1) * 5; k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } }
      else { x.fillStyle = rgba(s.acc, 0.35); x.fillRect(14, 52, 18, 2); x.fillRect(14, 28, 18, 1.4); }
      x.restore();
      x.strokeStyle = rgba(s.rim, 0.55); x.lineWidth = 0.9; x.beginPath(); x.moveTo(23, 2); x.bezierCurveTo(30, 14, 31, 44, 30, 70); x.stroke();
      x.fillStyle = rgba(mix(s.acc, K, 0.35), 0.95); x.beginPath(); x.arc(23, 30, 3.4, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(22.2, 29.2, 1.3, 0, TAU); x.fill();
      x.fillStyle = 'rgb(18,20,26)'; x.fill(P2('M17.5 70H28.5L27 75H19Z'));
      if (s.pan === 'violet') { x.save(); x.translate(23, 73); x.strokeStyle = rgba(s.acc, 0.9); x.lineWidth = 1.2; x.setLineDash([4, 3]); x.lineDashOffset = -t * 14; x.beginPath(); x.ellipse(0, 0, 8, 2.6, 0, 0, TAU); x.stroke(); x.restore(); }
    }
    function rocketFlame(x, id, fl, t, o) {
      var s = RKS[id], c = s.eng, wob = 0.9 + 0.2 * Math.sin(t * 40), L = fl * wob, age = o && o.age != null ? o.age : 9, ign = age < 0.5 ? 0.45 + age : 1; x.save(); x.globalCompositeOperation = 'lighter';
      function tongue(ox, w, len, col, core) { var g = x.createLinearGradient(0, 72, 0, 72 + len); g.addColorStop(0, rgba(core || WH, 0.95)); g.addColorStop(0.35, rgba(col, 0.85)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(ox - w, 72); x.quadraticCurveTo(ox - w * 0.6, 72 + len * 0.5, ox, 72 + len); x.quadraticCurveTo(ox + w * 0.6, 72 + len * 0.5, ox + w, 72); x.closePath(); x.fill(); }
      L *= ign;
      if (s.tr === 'fluid') { tongue(23, 2.6, L * 1.1, c, [230, 248, 255]); tongue(23, 4.6, L * 0.7, mix(c, WH, 0.2)); }
      else if (s.tr === 'streams') { tongue(23, 3, L * 1.0, c, [255, 245, 200]); tongue(19, 1.3, L * 0.8, [255, 160, 60]); tongue(27, 1.3, L * 0.8, [255, 160, 60]); }
      else if (s.tr === 'frag') { tongue(23, 3.4, L, c, [245, 230, 255]); }
      else if (s.tr === 'ribbon') { tongue(23, 2.8, L * 1.05, c, WH); tongue(23, 5, L * 0.55, [120, 160, 255]); }
      else if (s.tr === 'shards') { tongue(23, 2.6, L * 1.1, c, WH); }
      else if (s.tr === 'dark') { tongue(23, 3, L * 0.8, c, [235, 240, 250]); }
      else tongue(23, 3.6, L, c, [255, 245, 220]);
      glow(x, 23, 75, 8 * ign, c, 0.4); x.restore();
    }
    function rocketTrail(x, id, pts, t, H, o) {
      if (!pts || pts.length < 3) return; var s = RKS[id], n = pts.length, c = s.eng; x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; var r = rngf(hs(id) + 3);
      function dir(i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
      function line(w0, col, al, off) { x.strokeStyle = rgba(col, al); for (var k = 1; k < Math.min(n, 24); k++) { var u = k / 24, d = dir(k), q = pts[k], p0 = pts[k - 1], o1 = (off || 0) * u; x.lineWidth = Math.max(0.5, H * w0 * (1 - u)); x.globalAlpha = al * (1 - u); x.beginPath(); x.moveTo(p0.x - d[1] * (off || 0) * (k - 1) / 24, p0.y + d[0] * (off || 0) * (k - 1) / 24); x.lineTo(q.x - d[1] * o1, q.y + d[0] * o1); x.stroke(); } x.globalAlpha = 1; }
      function bits(col, kind, spread, step, sz) { for (var i = 2; i < n; i += step) { var u = i / n, d = dir(i), a = (r() - 0.5) * H * spread * (0.3 + u), px = pts[i].x - d[1] * a, py = pts[i].y + d[0] * a, rs = H * sz * (1 - u * 0.6); x.fillStyle = rgba(col, 0.9 * (1 - u)); x.strokeStyle = rgba(mix(col, WH, 0.5), 0.8 * (1 - u)); x.lineWidth = 0.6; if (kind === 'dia') { x.beginPath(); x.moveTo(px, py - rs); x.lineTo(px + rs * 0.7, py); x.lineTo(px, py + rs); x.lineTo(px - rs * 0.7, py); x.closePath(); x.fill(); x.stroke(); } else if (kind === 'sq') { x.save(); x.translate(px, py); x.rotate(i); x.fillRect(-rs, -rs, rs * 2, rs * 2); x.restore(); } else glow(x, px, py, rs * 1.6, col, 0.8 * (1 - u)); } }
      if (s.tr === 'fine') { line(0.1, c, 0.7, 0); bits([255, 100, 100], 'dot', 0.3, 3, 0.05); }
      else if (s.tr === 'fluid') { for (var k = 1; k < Math.min(n, 30); k++) { var u = k / 30, d = dir(k), w = H * (0.05 + 0.28 * u) * (1 - u * 0.5); glow(x, pts[k].x + Math.sin(k * 0.7 - t * 3) * H * 0.04 * u, pts[k].y, w, c, 0.35 * (1 - u)); } }
      else if (s.tr === 'motes') { line(0.05, c, 0.5, 0); bits([150, 255, 160], 'dot', 0.7, 2, 0.06); }
      else if (s.tr === 'streams') { line(0.12, c, 0.8, 0); line(0.05, [255, 150, 50], 0.6, H * 0.22); line(0.05, [255, 150, 50], 0.6, -H * 0.22); }
      else if (s.tr === 'frag') { line(0.07, c, 0.6, 0); bits(c, 'sq', 0.5, 3, 0.05); }
      else if (s.tr === 'dark') { x.globalCompositeOperation = 'source-over'; bits([60, 66, 78], 'dot', 0.4, 2, 0.09); x.globalCompositeOperation = 'lighter'; line(0.04, c, 0.4, 0); }
      else if (s.tr === 'sparks') { bits([255, 150, 70], 'dot', 0.6, 2, 0.04); line(0.04, c, 0.5, 0); }
      else if (s.tr === 'shards') { line(0.05, c, 0.5, 0); bits(c, 'dia', 0.5, 3, 0.07); }
      else if (s.tr === 'ribbon') { var cols = [[120, 255, 190], [120, 160, 255], [220, 120, 255]]; cols.forEach(function (cc, j) { line(0.06, cc, 0.7, (j - 1) * H * 0.12 + Math.sin(t * 2 + j) * H * 0.03); }); }
      else { for (var k2 = 1; k2 < Math.min(n, 22); k2++) { var u2 = k2 / 22; glow(x, pts[k2].x, pts[k2].y, H * (0.06 + 0.1 * u2), c, 0.45 * (1 - u2)); } }
      x.restore();
    }

    // ---------- default portal ----------
    function defPortal(x, L, th, t, al, e, rx, rp, col) {
      var K = col || [160, 180, 255], K2 = mix(K, [255, 255, 255], 0.62), K3 = mix(K, [255, 255, 255], 0.78); function kc(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
      al = al == null ? 1 : al; e = e == null ? 1 : e; L *= Math.max(0.1, e); th *= Math.max(0.2, e); x.save(); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.clip();
      var g = x.createRadialGradient(0, 0, 0, 0, 0, L); g.addColorStop(0, 'rgb(2,3,10)'); g.addColorStop(1, 'rgb(10,14,34)'); x.fillStyle = g; x.fillRect(-L, -th, 2 * L, 2 * th);
      x.strokeStyle = kc(K, 0.26); x.lineWidth = Math.max(0.8, th * 0.05); for (var i = 0; i < 4; i++) { x.beginPath(); x.ellipse(0, 0, L * (0.3 + 0.17 * ((i + t * 0.25) % 4) / 1), th * (0.3 + 0.17 * ((i + t * 0.25) % 4) / 1), 0, 0, TAU); x.stroke(); }
      x.restore(); x.shadowColor = kc(K, 0.9); x.shadowBlur = 12 * al; x.strokeStyle = kc(K2, 0.95 * al); x.lineWidth = Math.max(2, th * 0.12); x.beginPath(); x.ellipse(0, 0, L, th, 0, 0, TAU); x.stroke(); x.shadowBlur = 0; x.strokeStyle = 'rgba(140,160,240,' + (0.5 * al) + ')'; x.lineWidth = Math.max(1, th * 0.05); x.beginPath(); x.ellipse(0, 0, L * 0.93, th * 0.9, 0, 0, TAU); x.stroke();
      (rp || []).forEach(function (q) { var u = cl(q, 0, 1); if (u <= 0 || u >= 1) return; x.strokeStyle = kc(K2, 0.8 * (1 - u)); x.lineWidth = Math.max(1, th * 0.06); x.beginPath(); x.ellipse(0, 0, L * (1 + 0.3 * u), th * (1 + 0.3 * u), 0, 0, TAU); x.stroke(); });
      if (rx > 0.05) { x.strokeStyle = kc(K3, 0.7 * rx); x.lineWidth = Math.max(1, th * 0.08); x.beginPath(); x.ellipse(0, 0, L * (1 + 0.1 * rx), th * (1 + 0.1 * rx), 0, 0, TAU); x.stroke(); }
    }

    // ---------- titles, abilities, themes: small icons ----------
    var RCOL = { c: [154, 164, 178], r: [90, 169, 255], e: [179, 107, 255], l: [255, 180, 58], m: [255, 90, 122] };
    function motif(x, kw, cx, cy, s, t, col) {
      x.save(); x.translate(cx, cy); x.strokeStyle = rgba(col, 0.9); x.fillStyle = rgba(col, 0.9); x.lineWidth = Math.max(1, s * 0.12); x.lineCap = 'round';
      if (/night|midnight|owl|dark/.test(kw)) { x.beginPath(); x.arc(0, 0, s, 0.4, TAU - 0.4); x.arc(s * 0.45, -s * 0.1, s * 0.85, TAU - 0.9, 0.9, true); x.closePath(); x.fill(); }
      else if (/dawn|early|first light|bird/.test(kw)) { x.beginPath(); x.arc(0, s * 0.4, s * 0.8, Math.PI, TAU); x.stroke(); for (var i = 0; i < 5; i++) { var a = Math.PI + i * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(a) * s * 1.0, s * 0.4 + Math.sin(a) * s * 1.0); x.lineTo(Math.cos(a) * s * 1.35, s * 0.4 + Math.sin(a) * s * 1.35); x.stroke(); } }
      else if (/orbit/.test(kw)) { x.beginPath(); x.ellipse(0, 0, s * 1.3, s * 0.5, -0.4, 0, TAU); x.stroke(); x.beginPath(); x.arc(s * 0.2, 0, s * 0.35, 0, TAU); x.fill(); var a2 = t * 1.2; x.beginPath(); x.arc(Math.cos(a2) * s * 1.3 * Math.cos(-0.4) - Math.sin(a2) * s * 0.5 * Math.sin(-0.4) * -1, Math.sin(a2) * s * 0.5, s * 0.16, 0, TAU); x.fill(); }
      else if (/star|rising|legend|myth|living|eternal/.test(kw)) { x.beginPath(); for (var j = 0; j < 10; j++) { var rr = j % 2 ? s * 0.45 : s * 1.1, aa = -Math.PI / 2 + j * Math.PI / 5; j ? x.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : x.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } x.closePath(); x.fill(); }
      else if (/storm|loud|blaz|fire|hot/.test(kw)) { x.beginPath(); x.moveTo(s * 0.3, -s); x.lineTo(-s * 0.5, s * 0.1); x.lineTo(s * 0.1, s * 0.1); x.lineTo(-s * 0.3, s); x.lineTo(s * 0.7, -s * 0.2); x.lineTo(s * 0.1, -s * 0.2); x.closePath(); x.fill(); }
      else if (/calm|quiet|gentle|soft/.test(kw)) { for (var k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(-s, k * s * 0.5); x.bezierCurveTo(-s * 0.4, k * s * 0.5 - s * 0.35, s * 0.4, k * s * 0.5 + s * 0.35, s, k * s * 0.5); x.stroke(); } }
      else if (/sharp|shoot|keen|closer|full send/.test(kw)) { x.beginPath(); x.arc(0, 0, s, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, s * 0.45, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(-s * 1.3, 0); x.lineTo(s * 1.3, 0); x.moveTo(0, -s * 1.3); x.lineTo(0, s * 1.3); x.stroke(); }
      else if (/deal|ticket|tidy|clean|slate|steady|hands|focus/.test(kw)) { x.beginPath(); x.moveTo(-s * 0.9, 0.1 * s); x.lineTo(-s * 0.2, s * 0.7); x.lineTo(s, -s * 0.7); x.stroke(); }
      else { x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.8, 0); x.lineTo(0, s); x.lineTo(-s * 0.8, 0); x.closePath(); x.fill(); }
      x.restore();
    }
    function drawTitle(x, item, cx, cy, size, t, o) {
      var w = x.canvas.width, h = x.canvas.height, col = RCOL[item.r] || RCOL.c, nm = item.n, big = h > 120, fs = Math.round(h * (big ? 0.15 : 0.26)); x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
      var tier = TIERF[item.r] || 0, kw = nm.toLowerCase(), px = w / 2, py = h / 2, pulse = 0.6 + 0.4 * Math.sin(t * 1.4);
      // emblem sits above the name, frame around, text never covered
      x.fillStyle = 'rgba(0,0,0,.0)'; var mfs = fs; x.font = '700 ' + mfs + 'px Sora,Segoe UI,system-ui,sans-serif'; while (x.measureText(nm).width > w * 0.84 && mfs > 8) { mfs--; x.font = '700 ' + mfs + 'px Sora,Segoe UI,system-ui,sans-serif'; }
      var tw = x.measureText(nm).width; motif(x, kw, px, py - mfs * 1.25, mfs * 0.5, t, mix(col, WH, 0.25));
      x.shadowColor = rgba(col, 0.6 * pulse); x.shadowBlur = tier * 3 + 2; x.fillStyle = rgba(mix(col, WH, 0.72), 1); x.fillText(nm, px, py + mfs * 0.35); x.shadowBlur = 0;
      var fx0 = px - tw / 2 - mfs * 0.8, fx1 = px + tw / 2 + mfs * 0.8, fy0 = py - mfs * 2.2, fy1 = py + mfs * 1.15; fx0 = Math.max(3, fx0); fx1 = Math.min(w - 3, fx1); fy0 = Math.max(3, fy0); fy1 = Math.min(h - 3, fy1);
      x.strokeStyle = rgba(col, 0.55); x.lineWidth = 1.2;
      if (tier === 0) { x.beginPath(); x.moveTo(fx0 + 8, fy1); x.lineTo(fx1 - 8, fy1); x.stroke(); }
      else { var cn = Math.min(14, mfs * 0.9); [[fx0, fy0, 1, 1], [fx1, fy0, -1, 1], [fx0, fy1, 1, -1], [fx1, fy1, -1, -1]].forEach(function (q) { x.beginPath(); x.moveTo(q[0], q[1] + q[3] * cn); x.lineTo(q[0], q[1]); x.lineTo(q[0] + q[2] * cn, q[1]); x.stroke(); }); }
      if (tier >= 2) { x.strokeStyle = rgba(col, 0.28); x.strokeRect(fx0 + 3, fy0 + 3, fx1 - fx0 - 6, fy1 - fy0 - 6); }
      if (tier >= 3) { x.strokeStyle = rgba(col, 0.5); x.beginPath(); x.ellipse(px, py - mfs * 0.4, Math.min(w * 0.46, (fx1 - fx0) * 0.6), mfs * 2, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); for (var i = 0; i < 6; i++) { var ph = (t * 0.2 + i / 6) % 1, ang = Math.PI * (1.1 + 0.8 * ph); glow(x, px + Math.cos(ang) * Math.min(w * 0.46, (fx1 - fx0) * 0.6), py - mfs * 0.4 + Math.sin(ang) * mfs * 2, 3, col, 0.8 * Math.sin(ph * 3.14)); } }
      if (tier >= 4) { for (var j = 0; j < 8; j++) { var a2 = t * 0.5 + j * TAU / 8; glow(x, px + Math.cos(a2) * (tw / 2 + mfs), py - mfs * 0.4 + Math.sin(a2) * mfs * 1.4, 2.4, [255, 200, 230], 0.8); } }
      x.restore();
    }
    var ABD = { ab_dust: 'land', ab_pop: 'hit', ab_wake: 'launch', ab_ring: 'hit', ab_rain: 'land', ab_flare: 'launch', ab_storm: 'hit', ab_crown: 'land', ab_aurora: 'land' };
    function drawAbility(x, item, cx, cy, size, t, o) {
      var w = x.canvas.width, h = x.canvas.height, id = item.id, T = 3.2, u = (t % T) / T, col = RCOL[item.r] || RCOL.c, gy = h * 0.74, ev = ABD[id] || 'hit'; x.save();
      x.strokeStyle = 'rgba(170,180,210,.3)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(w * 0.12, gy); x.lineTo(w * 0.88, gy); x.stroke();
      var s = h * 0.075, bx = w * 0.5, by = gy - s, impact = 0.45, up = 0;
      if (ev === 'launch') { var ru = u < 0.35 ? 0 : (u - 0.35) / 0.65; bx = w * 0.3; by = gy - s * 1.4 - ru * ru * h * 0.6; x.fillStyle = 'rgb(200,210,230)'; x.beginPath(); x.moveTo(bx, by - s * 1.6); x.lineTo(bx + s, by + s); x.lineTo(bx - s, by + s); x.closePath(); x.fill(); if (u > 0.3) { x.globalCompositeOperation = 'lighter'; glow(x, bx, by + s * 1.4, s * 2, [255, 190, 100], 0.7); } impact = 0.36; }
      else if (ev === 'land') { var ru2 = u < 0.45 ? u / 0.45 : 1; by = gy - s * 1.4 - (1 - ru2 * ru2) * h * 0.5; x.fillStyle = 'rgb(200,210,230)'; x.beginPath(); x.moveTo(bx, by - s * 1.6); x.lineTo(bx + s, by + s); x.lineTo(bx - s, by + s); x.closePath(); x.fill(); by = gy - s * 0.4; }
      else { var f = u < 0.45 ? u / 0.45 : Math.abs(Math.sin((u - 0.45) * 5)) * Math.max(0, 1 - (u - 0.45) * 1.6) * 0.5; by = gy - s - (u < 0.45 ? (1 - f * f) * h * 0.4 : f * h * 0.5); x.fillStyle = 'rgb(130,138,156)'; x.beginPath(); x.arc(bx, by, s, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.stroke(); }
      var a = (u - impact) / 0.5; x.globalCompositeOperation = 'lighter';
      function burst(n, spread, len, c2) { for (var i = 0; i < n; i++) { var an = -Math.PI * (0.1 + 0.8 * (i + 0.5) / n) + (spread - 1) * 0.0, d = len * ease(a), al = 1 - a; glow(x, bx + Math.cos(an) * d * spread, gy + Math.sin(an) * d, Math.max(1.4, s * 0.3 * al), c2, al); } }
      function rocks(n, off) { for (var i = 0; i < n; i++) { var ph = cl(a - i * 0.05 - off, 0, 1), px = w * (0.25 + 0.5 * ((i * 37) % 10) / 10), py = -ph * 0 + h * 0.08 + ph * h * 0.7; if (ph <= 0 || ph >= 1) continue; x.fillStyle = rgba(mix(col, WH, 0.3), 1 - ph); x.beginPath(); x.arc(px, py, s * 0.35, 0, TAU); x.fill(); x.strokeStyle = rgba(col, 0.5 * (1 - ph)); x.beginPath(); x.moveTo(px, py); x.lineTo(px + s * 0.5, py - s * 1.5); x.stroke(); } }
      if (a > 0 && a < 1) {
        if (id === 'ab_dust') burst(8, 0.8, h * 0.18, [255, 210, 110]);
        else if (id === 'ab_pop') { burst(6, 0.6, h * 0.12, [255, 235, 190]); x.strokeStyle = rgba([255, 240, 200], 1 - a); x.beginPath(); x.arc(bx, gy, s * 2 * ease(a), Math.PI, TAU); x.stroke(); }
        else if (id === 'ab_wake') burst(12, 1.4, h * 0.3, [255, 200, 120]);
        else if (id === 'ab_ring') { burst(16, 2.2, h * 0.3, [255, 200, 120]); [0, 0.2].forEach(function (d0) { var q = cl(a - d0, 0, 1); x.strokeStyle = rgba(col, 0.8 * (1 - q)); x.beginPath(); x.ellipse(bx, gy, s * 6 * ease(q), s * 1.4 * ease(q), 0, 0, TAU); x.stroke(); }); }
        else if (id === 'ab_rain') rocks(6, 0.1);
        else if (id === 'ab_flare') { glow(x, bx, gy, h * 0.4 * ease(a), [255, 190, 110], 0.8 * (1 - a)); burst(18, 2, h * 0.4, [255, 220, 150]); }
        else if (id === 'ab_storm') { rocks(10, 0); burst(8, 1.2, h * 0.2, [220, 200, 170]); }
        else if (id === 'ab_crown') { rocks(7, 0); rocks(7, 0.35); }
        else if (id === 'ab_aurora') { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgba([120, 255, 200], 0.5 * Math.sin(a * 3.14))); g.addColorStop(0.6, rgba([140, 130, 255], 0.3 * Math.sin(a * 3.14))); g.addColorStop(1, rgba([200, 120, 255], 0)); x.fillStyle = g; x.fillRect(0, 0, w, h); }
        else burst(8, 1, h * 0.2, col);
      }
      x.restore();
    }
    var THD = { th_minimal: 'flat', th_crystal: 'cut', th_deco: 'deco', th_organic: 'round', th_obs: 'chart', th_cyber: 'cyber', th_gothic: 'arch', th_mist: 'soft', th_arc: 'arc', th_prism: 'prism' };
    function drawTheme(x, item, cx, cy, size, t, o) {
      var w = x.canvas.width, h = x.canvas.height, kind = THD[item.id] || 'flat', col = RCOL[item.r] || RCOL.c, bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, 'rgb(6,8,16)'); bg.addColorStop(1, 'rgb(2,3,8)'); x.save(); x.fillStyle = bg; x.fillRect(0, 0, w, h);
      var bw = w * 0.27, bh = h * 0.5, gap = w * 0.04, x0 = (w - 3 * bw - 2 * gap) / 2, y0 = h * 0.25;
      for (var i = 0; i < 3; i++) { var bx = x0 + i * (bw + gap), by = y0 + (i === 1 ? -h * 0.05 : 0), hh = bh + (i === 1 ? h * 0.1 : 0); x.save(); x.translate(bx, by); x.fillStyle = 'rgba(14,18,32,.95)'; x.strokeStyle = rgba(col, 0.7); x.lineWidth = Math.max(1, h * 0.02);
        x.beginPath();
        if (kind === 'flat') { x.rect(0, 0, bw, hh); }
        else if (kind === 'cut') { var c1 = bw * 0.16; x.moveTo(c1, 0); x.lineTo(bw, 0); x.lineTo(bw, hh - c1); x.lineTo(bw - c1, hh); x.lineTo(0, hh); x.lineTo(0, c1); x.closePath(); }
        else if (kind === 'cyber') { var c2 = bw * 0.2; x.moveTo(c2, 0); x.lineTo(bw, 0); x.lineTo(bw, hh - c2); x.lineTo(bw - c2, hh); x.lineTo(0, hh); x.lineTo(0, c2); x.closePath(); }
        else if (kind === 'deco') { var c3 = bw * 0.12; x.moveTo(c3, 0); x.lineTo(bw - c3, 0); x.lineTo(bw - c3, c3); x.lineTo(bw, c3); x.lineTo(bw, hh - c3); x.lineTo(bw - c3, hh - c3); x.lineTo(bw - c3, hh); x.lineTo(c3, hh); x.lineTo(c3, hh - c3); x.lineTo(0, hh - c3); x.lineTo(0, c3); x.lineTo(c3, c3); x.closePath(); }
        else if (kind === 'round') { var r1 = bw * 0.4; x.moveTo(r1, 0); x.quadraticCurveTo(bw, 0, bw, r1); x.lineTo(bw, hh - r1 * 0.5); x.quadraticCurveTo(bw, hh, bw - r1 * 0.5, hh); x.lineTo(r1 * 0.6, hh); x.quadraticCurveTo(0, hh, 0, hh - r1); x.lineTo(0, r1 * 0.6); x.quadraticCurveTo(0, 0, r1, 0); x.closePath(); }
        else if (kind === 'arch') { x.moveTo(0, hh); x.lineTo(0, bw * 0.55); x.quadraticCurveTo(0, bw * 0.12, bw / 2, 0); x.quadraticCurveTo(bw, bw * 0.12, bw, bw * 0.55); x.lineTo(bw, hh); x.closePath(); }
        else if (kind === 'arc') { x.moveTo(0, bw * 0.3); x.quadraticCurveTo(bw / 2, -bw * 0.18, bw, bw * 0.3); x.lineTo(bw, hh - bw * 0.3); x.quadraticCurveTo(bw / 2, hh + bw * 0.18, 0, hh - bw * 0.3); x.closePath(); }
        else if (kind === 'prism') { x.moveTo(bw / 2, 0); x.lineTo(bw, hh * 0.28); x.lineTo(bw, hh); x.lineTo(0, hh); x.lineTo(0, hh * 0.28); x.closePath(); }
        else if (kind === 'soft') { x.rect(0, 0, bw, hh); x.shadowColor = rgba(col, 0.6); x.shadowBlur = h * 0.1; }
        else { var r2 = bw * 0.1; x.moveTo(r2, 0); x.lineTo(bw - r2, 0); x.quadraticCurveTo(bw, 0, bw, r2); x.lineTo(bw, hh - r2); x.quadraticCurveTo(bw, hh, bw - r2, hh); x.lineTo(r2, hh); x.quadraticCurveTo(0, hh, 0, hh - r2); x.lineTo(0, r2); x.quadraticCurveTo(0, 0, r2, 0); x.closePath(); }
        x.fill(); if (kind === 'soft') { x.shadowBlur = 0; x.strokeStyle = rgba(col, 0.25); } x.stroke(); x.shadowBlur = 0;
        x.strokeStyle = rgba(col, 0.4); x.lineWidth = 1; var ly = hh * 0.3; x.beginPath(); x.moveTo(bw * 0.15, ly); x.lineTo(bw * 0.85, ly); x.moveTo(bw * 0.15, ly + hh * 0.14); x.lineTo(bw * 0.6, ly + hh * 0.14); x.stroke();
        if (kind === 'chart') { for (var k = 0; k < 5; k++) { var sx = bw * (0.2 + ((k * 37 + i * 11) % 10) * 0.065), sy = hh * (0.55 + ((k * 53) % 10) * 0.036); glow(x, sx, sy, 2.4, [255, 240, 200], 0.5 + 0.4 * Math.sin(t * 2 + k)); } x.strokeStyle = rgba(col, 0.3); x.beginPath(); x.arc(bw / 2, hh * 0.72, bw * 0.28, 0, TAU); x.stroke(); }
        if (kind === 'cyber') { x.strokeStyle = rgba([80, 255, 220], 0.6); x.beginPath(); x.moveTo(bw * 0.1, hh * 0.8); x.lineTo(bw * 0.45, hh * 0.8); x.lineTo(bw * 0.55, hh * 0.7); x.lineTo(bw * 0.9, hh * 0.7); x.stroke(); glow(x, bw * 0.45 + ((t * 20) % (bw * 0.45)), hh * 0.8, 2, [80, 255, 220], 0.8); }
        if (kind === 'deco') { x.strokeStyle = rgba([255, 214, 130], 0.7); x.beginPath(); x.moveTo(bw / 2, hh * 0.62); x.lineTo(bw * 0.2, hh * 0.9); x.moveTo(bw / 2, hh * 0.62); x.lineTo(bw * 0.8, hh * 0.9); x.moveTo(bw / 2, hh * 0.62); x.lineTo(bw / 2, hh * 0.92); x.stroke(); }
        if (kind === 'prism') { var gg = x.createLinearGradient(0, 0, bw, hh); gg.addColorStop(0, 'rgba(255,100,140,.3)'); gg.addColorStop(0.5, 'rgba(120,255,190,.25)'); gg.addColorStop(1, 'rgba(120,160,255,.3)'); x.fillStyle = gg; x.fill(); }
        if (kind === 'round') { x.strokeStyle = rgba([140, 220, 150], 0.6); x.beginPath(); x.moveTo(bw * 0.2, hh * 0.9); x.quadraticCurveTo(bw * 0.4, hh * 0.6, bw * 0.75, hh * 0.65); x.stroke(); }
        x.restore(); }
      x.restore();
    }

    // ---------- registration ----------
    var DEFS = [
      { id: 'sr_slate_rk', s: 'liv', n: 'Slate rocket', r: 'c', p: 240, c: [190, 200, 215], lore: 'Compact graphite hull, layered fins, silver engine glow and a trail of dark dust.' },
      { id: 'sr_copper_rk', s: 'liv', n: 'Copper rocket', r: 'c', p: 250, c: [214, 128, 70], lore: 'Dark hull with worn copper panels, a warm engine and copper sparks at launch.' },
      { id: 'sr_frost_ml', s: 'mlt', n: 'Frost moonlet', r: 'c', p: 260, c: [140, 170, 210], lore: 'A cratered little moon with a thin frost edge and a cool light in orbit.' },
      { id: 'sr_ember_ml', s: 'mlt', n: 'Ember moonlet', r: 'c', p: 260, c: [255, 140, 60], lore: 'A small dark body whose warm seams brighten gently as it moves.' },
      { id: 'sr_crystal_rk', s: 'liv', n: 'Crystal rocket', r: 'r', p: 780, c: [150, 220, 255], lore: 'Dark hull, crystal fins, a bright engine and fading crystal fragments.' },
      { id: 'sr_aurora_rk', s: 'liv', n: 'Aurora rocket', r: 'r', p: 800, c: [120, 255, 200], lore: 'A sleek dark hull with a moving colour band and a layered trail.' },
      { id: 'sr_ember_ml2', s: 'mlt', n: 'Ember Core moonlet', r: 'r', p: 820, c: [255, 150, 70], lore: 'A cracked body with a warm core and embers orbiting close.' },
      { id: 'sr_frost_ml2', s: 'mlt', n: 'Frost Ring moonlet', r: 'r', p: 840, c: [150, 190, 240], lore: 'Icy craters and a thin broken ring of ice that brightens when touched.' }
    ];
    DEFS.forEach(function (i) { i.from = '2026-12-22'; i.nofx = 1; A.by[i.id] = i; });
    var VIRT = { def_ast: { id: 'def_ast', s: 'ast', n: 'Default asteroid', r: 'c', c: [110, 112, 122], virt: 1 }, def_liv: { id: 'def_liv', s: 'liv', n: 'Default rocket', r: 'c', c: [200, 214, 240], virt: 1 }, def_mlt: { id: 'def_mlt', s: 'mlt', n: 'Default moonlet', r: 'c', c: [150, 158, 178], virt: 1 }, def_gate: { id: 'def_gate', s: 'gate', n: 'Default portal', r: 'c', c: [200, 215, 255], virt: 1 } };
    Object.keys(VIRT).forEach(function (k) { A.by[k] = VIRT[k]; });
    (function reg() { if (W.hubR312 && W.hubR312.addItems) W.hubR312.addItems(DEFS); else setTimeout(reg, 300); })();
    M.def = { b: [30, 30, 36], l: [118, 118, 132], cr: 11, over: [['layers', [110, 112, 126]], ['cavities', 6]], post: [], d: { c: [150, 146, 140], k: 'dust' }, t: { col: [140, 138, 134], sh: 'dot' } };

    function isOld(item) { return !!item && item.s === 'ast' && item.id.indexOf('sr_') !== 0 && !item.virt; }
    function mine(item) { return !!item && (isOld(item) || item.id === 'def_ast' || MLS[item.id] || RKS[item.id] || item.s === 'ttl' || item.s === 'abl' || item.s === 'thm' || item.id === 'def_gate'); }
    var P0 = A.paint, HAS0 = A.has, NEW0 = A.isNew, HULL0 = A.hull, FLAME0 = A.flame, TRAIL0 = A.trail, PORTAL0 = A.portal;
    A.paint = function (x, item, cx, cy, size, t, o) {
      if (!item) return P0.apply(this, arguments); o = o || {};
      if (item.id === 'def_ast') { x.save(); try { drawRock(x, { id: 'def_ast', r: 'c', n: 'Default' }, cx, cy, size, t, Object.assign({ spec: M.def }, o)); } finally { x.restore(); } return; }
      if (isOld(item)) { x.save(); try { drawRock(x, item, cx, cy, size, t, o); } finally { x.restore(); } return; }
      if (MLS[item.id]) { x.save(); try { drawMoonlet(x, item, cx, cy, size, t, o); } finally { x.restore(); } return; }
      if (RKS[item.id]) { x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); var k = size / 84; x.scale(k, k); x.translate(-23, -42); var fl = (o.fl != null ? o.fl : 0.5) * 34 * (0.85 + 0.3 * Math.sin(t * 31)); if (o.fl !== 0) rocketFlame(x, item.id, Math.max(8, fl), t, o); rocketHull(x, item.id, t, o); x.restore(); return; }
      if (item.id === 'def_gate') { x.save(); x.translate(cx, cy); x.rotate(o.rot || -0.3); defPortal(x, size, size * 0.62, t, 1, 1, o.react || 0, o.rp); x.restore(); return; }
      if (item.s === 'ttl') { drawTitle(x, item, cx, cy, size, t, o); return; }
      if (item.s === 'abl') { drawAbility(x, item, cx, cy, size, t, o); return; }
      if (item.s === 'thm') { drawTheme(x, item, cx, cy, size, t, o); return; }
      return P0.apply(this, arguments);
    };
    A.isNew = function (id) { return !!VIRT[id] && false || !!MLS[id] && id !== 'def_mlt' || !!RKS[id] && id !== 'def_liv' || (function () { var i = A.by[id] || (W.hubR312 && W.hubR312.byId[id]); return isOld(i); })() || NEW0(id); };
    A.has = function (i) { return !!i && (mine(i) || HAS0(i)); };
    A.hull = function (x, id, t, o) { if (RKS[id]) return rocketHull(x, id, t, o); return HULL0.apply(this, arguments); };
    A.flame = function (x, id, fl, t, o) { if (RKS[id]) return rocketFlame(x, id, fl, t, o); return FLAME0.apply(this, arguments); };
    A.trail = function (x, id, pts, t, H, o) { if (RKS[id]) return rocketTrail(x, id, pts, t, H, o); return TRAIL0.apply(this, arguments); };
    A.portal = function (x, id, L, th, t, al, e, sd, c, rx, rp) { if (id === 'def_gate') return defPortal(x, L, th, t, al, e, rx, rp, Array.isArray(c) ? c : null); return PORTAL0.apply(this, arguments); };
    // trail bits for the live asteroid (read by trailFor in script-146) and the impact colour
    A.L.trail = A.L.trail || {}; A.L.spec = specFor; A.L.mat = M; A.L.old = isOld;
    var iv = setInterval(function () { var h = W.hubR312; if (!h) return; clearInterval(iv); h.items.forEach(function (i) { if (isOld(i)) { var sp = specFor(i), t = sp.t || {}; A.L.trail[i.id] = Object.assign({}, A.L.trail[i.id] || {}, { col: t.col, sh: t.sh, spark: sp.d && sp.d.c }); } }); }, 400);
    // ---------- R352 live default looks (no switch: always on when nothing is equipped) ----------
    var defAt = 0, defV = true;
    function defOn() { var n = performance.now(); if (n - defAt > 500) { defAt = n; try { defV = !(W.hubR312 && W.hubR312.eqId && W.hubR312.eqId('ast')); } catch (e) { defV = true; } } return defV; }
    var slotAt = {}, slotV = {};
    function defSlot(slot) { var n = performance.now(); if (!slotAt[slot] || n - slotAt[slot] > 500) { slotAt[slot] = n; try { slotV[slot] = !(W.hubR312 && W.hubR312.eqId && W.hubR312.eqId(slot)); } catch (e) { slotV[slot] = true; } } return slotV[slot]; }
    // the default asteroid: new material painter inside the old rock canvas (same size, same tier glow, heat and fast-edge glow)
    function defPaint(x, p) {
      var C = p.C, R = 22, t = Date.now() / 1000;
      drawRock(x, { id: 'def_ast', r: 'c', n: 'Default' }, 0, 0, R, t, { spec: M.def, rot: p.tum || 0, react: 0, T: p.TT | 0 });
      var lp = function (k) { A.lump(x, 0, 0, R * k, A.hs('def_ast'), ((p.tum || 0) + t * 0.42) * 0.2); };
      x.save(); lp(1); x.clip(); x.globalCompositeOperation = 'lighter';
      var tt = p.TT || 0, g = Math.min(1, (tt >= 2 ? 0.2 + 0.05 * tt : 0.05) + 0.3 * (p.heat || 0) + 0.2 * (p.hot || 0) + (p.crack ? 0.25 * p.pu : 0));
      if (g > 0.03) { var gr = x.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.05); gr.addColorStop(0, 'rgba(' + C.t2[0] + ',' + C.t2[1] + ',' + C.t2[2] + ',' + (0.1 * g).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + C.t2[0] + ',' + C.t2[1] + ',' + C.t2[2] + ',' + (0.42 * g).toFixed(3) + ')'); x.fillStyle = gr; x.fillRect(-R, -R, 2 * R, 2 * R); }
      if (tt >= 1) { var pu = p.pu == null ? 0.5 : p.pu; x.strokeStyle = 'rgba(' + C.t4[0] + ',' + C.t4[1] + ',' + C.t4[2] + ',' + (Math.min(1, 0.25 + 0.08 * tt) * (0.7 + 0.3 * pu)).toFixed(3) + ')'; x.lineWidth = 1.2; lp(0.97); x.stroke(); }
      if ((p.hot || 0) > 0.02) { var hx = p.mx * R * 1.05, hy = p.my * R * 1.05, hg = x.createRadialGradient(hx, hy, 0, hx, hy, R * 1.25); hg.addColorStop(0, 'rgba(' + C.t4[0] + ',' + C.t4[1] + ',' + C.t4[2] + ',' + (0.8 * p.hot).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(' + C.t2[0] + ',' + C.t2[1] + ',' + C.t2[2] + ',0)'); x.fillStyle = hg; x.fillRect(-R * 2, -R * 2, 4 * R, 4 * R); }
      x.restore();
    }
    // the default rocket takes the app colour as its accent
    var accAt = 0;
    function defAcc() { var n = performance.now(); if (n - accAt < 2000) return; accAt = n; try { var v = (getComputedStyle(D.documentElement).getPropertyValue('--t4-rgb') || '').trim().split(',').map(parseFloat); if (v.length >= 3 && v.every(function (q) { return q === q; })) { RKS.def_liv.acc = [Math.round(v[0] * 0.5 + 100), Math.round(v[1] * 0.5 + 100), Math.round(v[2] * 0.5 + 100)]; RKS.def_liv.eng = [Math.min(255, v[0] + 20), Math.min(255, v[1] + 60), Math.min(255, v[2] + 80)]; } } catch (e) {} }
    var HULLd = A.hull; A.hull = function (x, id, t, o) { if (id === 'def_liv') defAcc(); return HULLd.apply(this, arguments); };
    W.hubR352 = { defOn: defOn, defSlot: defSlot, defPaint: defPaint, items: DEFS, mats: M, spec: specFor, named: NAMED, drawRock: drawRock, isOld: isOld, mine: mine, virt: VIRT, version: 1 };
  }
  boot();
})();

;
// ===== Round 352: entry-based stage progress. A saved NEW entry counts once for every equipped Legendary / Mythic item (asteroid, rocket, moonlet, portal skin). Counts are kept per item (hub_r312_shop.ep, synced with the shop key), stay when the item is unequipped and resume when it is equipped again. Stages unlock for good at fixed totals. Nothing is paid, nothing is deducted. Edits, imports, reloads, sync retries and duplicate calls never count: each entry is counted by its own id (hour + section + save time) kept in hub_r312_shop.epl (last 300). No credit for entries saved before this build. Deleting an entry never lowers a count or takes a stage away. =====
(function () {
  var W = window, D = document; if (W.hubR352p) return;
  var TH = { l: [0, 25, 75], m: [0, 35, 85, 160, 275] };   // owner table: cumulative entries while equipped, stage 1 = when obtained
  var SLOTS = ['ast', 'mlt', 'liv', 'gate'];
  function H() { return W.hubR312; }
  function by(id) { return H() && H().byId && H().byId[id]; }
  function th(item) { return item && TH[item.r] ? TH[item.r] : null; }
  function count(id) { var s = H().shop(); return (s.ep && s.ep[id]) || 0; }
  function stageFor(item, n) { var t = th(item); if (!t) return 1; var st = 1; for (var i = 0; i < t.length; i++) if (n >= t[i]) st = i + 1; return st; }
  function maxStage(item) { var k = W.hubR351l && W.hubR351l.count[item.id]; var t = th(item); return Math.min(k || 1, t ? t.length : 1); }
  function next(item) { var t = th(item), n = count(item.id), st = stageFor(item, n), mx = maxStage(item); if (!t || st >= mx) return null; return { stage: st + 1, at: t[st], left: t[st] - n }; }
  function need(id, v) { var it = by(id), t = it && th(it); return t && t[v - 1] != null ? t[v - 1] : null; }
  function equipped() { var out = []; SLOTS.forEach(function (sl) { var id = H().eqId(sl), it = id && by(id); if (it && th(it)) out.push(it); }); return out; }
  var pend = [];   // unlock reveals waiting to be shown
  // the one place that counts: called once per NEW saved entry
  function entry(eid) {
    try {
      if (!H() || !H().shop) return 0; var s = H().shop(); s.epl = s.epl || []; var key = String(eid || ('t' + Date.now()));
      if (s.epl.indexOf(key) >= 0) return 0;   // duplicate delivery / retry
      var eq = equipped(); s.epl.push(key); if (s.epl.length > 300) s.epl = s.epl.slice(-300);
      if (!eq.length) { H().shopSave(s); return 0; }
      s.ep = s.ep || {}; s.us = s.us || {}; var notes = [];
      eq.forEach(function (it) { var before = s.ep[it.id] || 0; s.ep[it.id] = before + 1; var st = Math.min(stageFor(it, s.ep[it.id]), maxStage(it)), u = Math.max(1, s.us[it.id] || 1); if (st > u) { s.us[it.id] = st; pend.push({ id: it.id, stage: st }); } notes.push(it); });
      H().shopSave(s); chip(notes); reveal(); return eq.length;
    } catch (e) { return 0; }
  }
  // ---- small progress update after a save (top right, never over a control, no pointer events)
  function chip(items) {
    var c = D.getElementById('r352Chip'); if (!c) { c = D.createElement('div'); c.id = 'r352Chip'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); D.body.appendChild(c); }
    c.innerHTML = items.map(function (it) { var n = count(it.id), nx = next(it); return '<div><b>' + esc(it.n) + '</b> ' + (nx ? n + ' / ' + nx.at + ' for stage ' + nx.stage : n + ' entries · final stage') + '</div>'; }).join('');
    c.classList.add('on'); clearTimeout(c.__t); c.__t = setTimeout(function () { c.classList.remove('on'); }, 2400);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // ---- reveal card: assembles the new stage; Equip new stage / Keep current stage; skippable; replayable from the item
  var cur = null, raf = 0;
  function reveal(replay) {
    if (cur && !replay) return; var q = replay || pend.shift(); if (!q) return; var it = by(q.id); if (!it) return reveal();
    var A = W.hubR349, el = D.createElement('div'); el.id = 'r352Rv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'New stage unlocked');
    var keep = W.hubR351l ? W.hubR351l.cur(q.id) : 1;
    el.innerHTML = '<canvas width="240" height="170"></canvas><div class="r352-t"><small>' + (it.r === 'm' ? 'Mythic' : 'Legendary') + '</small><b>' + esc(it.n) + ' · stage ' + q.stage + '</b><span>' + esc((W.hubR351l && W.hubR351l.stages[q.id] && W.hubR351l.stages[q.id][q.stage - 1]) || '') + '</span></div><div class="r352-b"><button type="button" class="r312-b" data-r="eq">Equip new stage</button><button type="button" class="r312-b" data-r="keep">Keep current stage (' + keep + ')</button><button type="button" class="r312-b" data-r="skip" aria-label="Skip">Skip</button></div>';
    D.body.appendChild(el); cur = el; var cv = el.querySelector('canvas'), x = cv.getContext('2d'), t0 = performance.now();
    function frame(now) { var t = (now - t0) / 1000, a = Math.min(1, t / (it.r === 'm' ? 2.6 : 1.8)); x.clearRect(0, 0, 240, 170); x.fillStyle = '#02030a'; x.fillRect(0, 0, 240, 170);
      var f = (it.r === 'm' ? 0.55 : 0.4) * Math.max(0, 1 - a); if (f > 0) { var g = x.createRadialGradient(120, 85, 0, 120, 85, 110); var c = it.c || [200, 220, 255]; g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + f + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 240, 170); }
      try { if (A) A.paint(x, it, 120, 85, 52 * (it.r === 'm' ? 1.0 : 0.95), t, { stage: q.stage, asm: a, react: a < 1 ? 0.25 * (1 - a) : 0, lean: !!W.__r348lean }); } catch (e) {}
      raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    function done() { cancelAnimationFrame(raf); if (el.parentNode) el.parentNode.removeChild(el); cur = null; if (!replay) setTimeout(reveal, 250); }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (!b) return; var k = b.getAttribute('data-r'); if (k === 'eq' && W.hubR351l) { W.hubR351l.setStage(q.id, q.stage); try { H().rerender && H().rerender(); } catch (er) {} } done(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') done(); });
    setTimeout(function () { var b = el.querySelector('[data-r=keep]'); if (b) b.focus({ preventScroll: true }); }, 50);
    return el;
  }
  // ---- progress block (shop showroom panel + Collection card)
  function block(i) {
    var t = th(i); if (!t) return ''; var n = count(i.id), st = Math.min(stageFor(i, n), maxStage(i)), nx = next(i), mx = maxStage(i), pct = nx ? Math.max(0, Math.min(100, Math.round(100 * (n - t[st - 1]) / (nx.at - t[st - 1])))) : 100, eq = H().eqId(i.s) === i.id;
    var h = '<div class="r352-pg"><div class="r352-pt"><b>Stage progress</b><span>' + (eq ? 'Counting now' : 'Paused · equip to count') + '</span></div><div class="r352-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + (nx ? nx.at : n) + '" aria-valuenow="' + n + '"><i style="width:' + pct + '%"></i></div><p>' + n + ' entr' + (n === 1 ? 'y' : 'ies') + ' saved while equipped · ' + (nx ? nx.left + ' more for stage ' + nx.stage + ' (' + nx.at + ' total)' : 'final stage unlocked') + '</p><p class="r352-ls">';
    h += t.slice(0, mx).map(function (v, k) { return 'Stage ' + (k + 1) + ': ' + (v ? v + ' entries' : 'when obtained') + (n >= v ? ' ✓' : ''); }).join(' · ') + '</p>';
    if (st > 1) h += '<button type="button" class="r312-b" data-a="r352_replay" data-i="' + i.id + '">Replay stage ' + st + ' reveal</button>';
    return h + '</div>';
  }
  function acquire(i) { var cr = i.crate || (i.p == null && !i.earn); return cr ? 'Crate only' : (i.p != null ? 'In the shop' : 'Earned'); }
  W.hubR352p = { entry: entry, count: count, stageFor: stageFor, next: next, need: need, block: block, replay: function (id) { var it = by(id); if (!it) return; reveal({ id: id, stage: Math.min(stageFor(it, count(id)), maxStage(it)) }); }, reveal: reveal, pending: function () { return pend.length; }, thresholds: TH, acquire: acquire, equipped: equipped };
  // wrap the stage gallery: real thresholds instead of 'awaiting requirements', plus the progress block
  (function wrap() { var G = W.hubR351l; if (!G) return setTimeout(wrap, 300); var g0 = G.gallery; G.gallery = function (i) { var h = g0.apply(this, arguments); try { h = h.replace(/Preview only: stage (\d) cannot be unlocked yet \(how it is earned is not decided\)\. /, function (m, v) { var nd = need(i.id, +v); return 'Preview only: stage ' + v + ' unlocks after ' + nd + ' entries saved while this item is equipped. '; }).replace(/Unlock stage (\d): awaiting requirements/, function (m, v) { return 'Stage ' + v + ' unlocks at ' + need(i.id, +v) + ' entries'; }); h += block(i); } catch (e) {} return h; }; })();
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-a=r352_replay]'); if (b) { e.preventDefault(); W.hubR352p.replay(b.getAttribute('data-i')); } }, true);
  // tiny style
  var st = D.createElement('style'); st.id = 'hubR352pst'; st.textContent = '#r352Chip{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:10px;z-index:2147483000;max-width:min(78vw,320px);padding:8px 12px;border-radius:14px;background:#000;color:#cfd6ea;font:12px/1.35 Sora,system-ui,sans-serif;box-shadow:0 0 16px rgba(120,140,220,.25);opacity:0;transform:translateY(-6px);transition:opacity .2s,transform .2s;pointer-events:none}#r352Chip.on{opacity:1;transform:none}#r352Chip b{color:#fff}' +
    '#r352Rv{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);transform:translateX(-50%);z-index:2147483100;width:min(92vw,300px);padding:12px;border-radius:22px;background:#000;box-shadow:0 0 28px rgba(140,160,255,.35);text-align:center;color:#dfe5f5;font:13px/1.4 Sora,system-ui,sans-serif}#r352Rv canvas{width:100%;height:auto;border-radius:16px;display:block}#r352Rv .r352-t{margin:8px 0}#r352Rv .r352-t small{display:block;opacity:.65;letter-spacing:.1em;text-transform:uppercase;font-size:10px}#r352Rv .r352-t b{display:block;font-size:15px}#r352Rv .r352-t span{display:block;opacity:.75;font-size:12px}#r352Rv .r352-b{display:flex;flex-direction:column;gap:6px}' +
    '.r352-pg{margin:10px 0;padding:10px;border-radius:16px;background:rgba(255,255,255,.03)}.r352-pt{display:flex;justify-content:space-between;gap:8px;font-size:12px}.r352-pt span{opacity:.7}.r352-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.08);margin:8px 0;overflow:hidden}.r352-bar i{display:block;height:100%;background:linear-gradient(90deg,#7f9bff,#c4a3ff);box-shadow:0 0 10px rgba(150,160,255,.6);border-radius:6px}.r352-pg p{margin:4px 0;font-size:12px}.r352-ls{opacity:.7}';
  D.head.appendChild(st);
})();

;
// ===== Round 352: Crescent cannon (portal gun look) + gun skins. Body is drawn in the gun's local coordinates (pivot 0,0, muzzle ring at x = 46) so aiming, the dotted line and the bolt keep working. The glow shows the NEXT portal colour. Skins are a shop slot (gun): Common to Mythic. =====
(function () {
  var W = window, D = document; if (W.hubR352g) return; var TAU = Math.PI * 2;
  var SK = {
    gn_slate: { n: 'Slate cannon', r: 'c', p: 280, tr: [150, 160, 182], ac: [190, 200, 220], lore: 'The plain crescent in matte graphite with a thin silver edge.', k: 'plain' },
    gn_copper: { n: 'Copper cannon', r: 'r', p: 820, tr: [200, 120, 70], ac: [236, 160, 100], lore: 'Dark crescent with copper trim, three cooling vents and a warm barrel ring.', k: 'vents' },
    gn_frost: { n: 'Frost cannon', r: 'e', p: 2100, tr: [150, 200, 245], ac: [200, 232, 255], lore: 'Crescent set with cut frost crystals; the muzzle ring sheds cold mist.', k: 'crystal' },
    gn_solar: { n: 'Solar cannon', r: 'l', crate: 1, tr: [255, 190, 80], ac: [255, 220, 130], lore: 'Gold petal fins open around the core and ember sparks drift off the horns.', k: 'petal' },
    gn_void: { n: 'Void cannon', r: 'm', crate: 1, tr: [160, 110, 255], ac: [200, 170, 255], lore: 'A hollow crescent with broken dark fragments orbiting the core and a split muzzle ring.', k: 'void' }
  };
  var DEFS = Object.keys(SK).map(function (id) { var s = SK[id], o = { id: id, s: 'gun', n: s.n, r: s.r, c: s.ac, lore: s.lore, from: '2026-12-22', nofx: 1 }; if (s.crate) o.crate = 1; else o.p = s.p; return o; });
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function skinId() { try { var h = W.hubR312; return h && h.eqId ? h.eqId('gun') : ''; } catch (e) { return ''; } }
  // x = context in gun space; col = next-portal colour [r,g,b]; flash 0..1; kick handled by caller; t seconds
  function body(x, now, col, flash, sid) {
    var sk = SK[sid] || null, t = now / 1000, trim = sk ? sk.tr : [120, 128, 150], ac = sk ? sk.ac : [190, 198, 220], kind = sk ? sk.k : 'base', s = 1;
    x.save(); x.shadowBlur = 0;
    // outer horns (back glow)
    x.fillStyle = '#0b0d14'; x.strokeStyle = rgba(trim, 0.6); x.lineWidth = 1.6; x.lineJoin = 'round';
    x.beginPath(); x.arc(-8, 0, 25, Math.PI * 0.5 - 0.0, Math.PI * 1.5 + 0.0, false); x.arc(2, 0, 17, Math.PI * 1.5 - 0.4, Math.PI * 0.5 + 0.4, true); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(190,198,224,.22)'; x.lineWidth = 1; x.beginPath(); x.arc(-8, 0, 21.5, Math.PI * 0.62, Math.PI * 1.38); x.stroke();
    // recessed core in the inner curve
    var g = x.createRadialGradient(-2, 0, 0, -2, 0, 12); g.addColorStop(0, rgba([255, 255, 255], 0.95)); g.addColorStop(0.3, rgba(col, 0.95)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = '#020306'; x.beginPath(); x.arc(-2, 0, 8.6, 0, TAU); x.fill(); x.strokeStyle = rgba(trim, 0.7); x.lineWidth = 1.2; x.stroke();
    x.shadowColor = rgba(col, 0.95); x.shadowBlur = 16; x.fillStyle = g; x.beginPath(); x.arc(-2, 0, 7 + 0.7 * Math.sin(t * 4), 0, TAU); x.fill(); x.shadowBlur = 0;
    // short barrel from the core to the muzzle ring
    x.fillStyle = '#0a0b11'; x.strokeStyle = rgba(trim, 0.6); x.lineWidth = 1.2; x.beginPath(); x.moveTo(5, -4.6); x.lineTo(36, -3.4); x.lineTo(36, 3.4); x.lineTo(5, 4.6); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = rgba(col, 0.7); x.lineWidth = 1.4; x.shadowColor = rgba(col, 0.9); x.shadowBlur = 8; x.beginPath(); x.moveTo(8, 0); x.lineTo(34, 0); x.stroke(); x.shadowBlur = 0;
    // muzzle ring (the bolt and dotted line start here)
    x.strokeStyle = rgba(col, 0.95); x.lineWidth = 2.4; x.shadowColor = rgba(col, 0.95); x.shadowBlur = 12; x.beginPath(); x.arc(46, 0, 7.5 + 0.5 * Math.sin(t * 5), 0, TAU); x.stroke(); x.shadowBlur = 0;
    x.strokeStyle = rgba(trim, 0.8); x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(36, -3); x.quadraticCurveTo(42, -9, 46, -9); x.moveTo(36, 3); x.quadraticCurveTo(42, 9, 46, 9); x.stroke();
    // skin details
    if (kind === 'vents') { x.strokeStyle = rgba(ac, 0.85); x.lineWidth = 1.6; for (var i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(-26 - Math.abs(i) * 1.5, i * 6); x.lineTo(-20 - Math.abs(i), i * 6); x.stroke(); } x.strokeStyle = rgba(ac, 0.7); x.lineWidth = 2; x.beginPath(); x.arc(46, 0, 11, -0.5, 0.5); x.stroke(); }
    if (kind === 'crystal') { for (var c = 0; c < 5; c++) { var a = Math.PI * (0.62 + 0.19 * c), px = -8 + Math.cos(a) * 25, py = Math.sin(a) * 25, L = 7 + (c % 2) * 3; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = rgba(ac, 0.85); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(0, -2.2); x.lineTo(L, 0); x.lineTo(0, 2.2); x.closePath(); x.fill(); x.stroke(); x.restore(); } x.globalCompositeOperation = 'lighter'; for (var m = 0; m < 4; m++) { var ph = (t * 0.7 + m * 0.25) % 1; x.fillStyle = rgba([210, 235, 255], 0.5 * (1 - ph)); x.beginPath(); x.arc(46 + ph * 14, (m % 2 ? 1 : -1) * ph * 8, 2.4 * (1 - ph) + 0.6, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    if (kind === 'petal') { var open = 0.5 + 0.5 * Math.sin(t * 1.1); for (var p = 0; p < 6; p++) { var an = -Math.PI * 0.62 + p * 0.5 * (Math.PI / 3) - 0.15; x.save(); x.translate(-2, 0); x.rotate((p - 2.5) * (0.42 + 0.12 * open)); x.fillStyle = rgba(ac, 0.9); x.strokeStyle = 'rgba(255,240,200,.8)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(10, 0); x.quadraticCurveTo(20, -5, 30 + 4 * open, 0); x.quadraticCurveTo(20, 5, 10, 0); x.fill(); x.stroke(); x.restore(); } x.globalCompositeOperation = 'lighter'; for (var e = 0; e < 7; e++) { var q = (t * 0.5 + e * 0.15) % 1, sx = -20 + Math.cos(e * 1.9) * 12, sy = (e % 2 ? 1 : -1) * 20; x.fillStyle = rgba([255, 170, 70], 0.8 * (1 - q)); x.beginPath(); x.arc(sx - q * 8, sy + (e % 2 ? 1 : -1) * q * 10, 1.8 * (1 - q) + 0.4, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    if (kind === 'void') { for (var f = 0; f < 5; f++) { var aa = t * (0.6 + f * 0.12) + f * 1.3, fr = 17 + (f % 3) * 4, fx = -2 + Math.cos(aa) * fr, fy = Math.sin(aa) * fr * 0.75; x.save(); x.translate(fx, fy); x.rotate(aa * 2); x.fillStyle = '#0b0714'; x.strokeStyle = rgba(ac, 0.9); x.lineWidth = 1; x.beginPath(); x.moveTo(0, -3.4); x.lineTo(3, 2.6); x.lineTo(-3, 2.6); x.closePath(); x.fill(); x.stroke(); x.restore(); } x.strokeStyle = rgba(ac, 0.8); x.lineWidth = 1.6; x.setLineDash([5, 4]); x.lineDashOffset = -t * 10; x.beginPath(); x.arc(46, 0, 11.5, 0, TAU); x.stroke(); x.setLineDash([]); }
    if (flash) { var f2 = flash; var fg = x.createRadialGradient(46, 0, 0, 46, 0, 32 * f2); fg.addColorStop(0, 'rgba(255,255,255,' + f2 + ')'); fg.addColorStop(0.4, rgba(col, 0.7 * f2)); fg.addColorStop(1, rgba(col, 0)); x.fillStyle = fg; x.beginPath(); x.arc(46, 0, 32 * f2, 0, TAU); x.fill(); }
    x.restore();
  }
  // card / showroom painter for the shop slot (gun in its own canvas, aimed right)
  function paint(x, item, cx, cy, size, t, o) { x.save(); var k = size / 26 * 0.9; x.translate(cx - 12 * k, cy); x.scale(k, k); body(x, t * 1000, (o && o.col) || [255, 140, 40], o && o.react ? Math.min(1, o.react) : 0, item.id); x.restore(); }
  W.hubR352g = { body: body, skins: SK, items: DEFS, skin: skinId, paint: paint };
  function boot() {
    var A = W.hubR349, h = W.hubR312; if (!A || !A.L || !h || !h.addItems) return setTimeout(boot, 300);
    DEFS.forEach(function (d) { A.by[d.id] = d; }); h.addItems(DEFS);
    var P0 = A.paint, N0 = A.isNew, H0 = A.has;
    A.paint = function (x, item, cx, cy, size, t, o) { if (item && item.s === 'gun') return paint(x, item, cx, cy, size, t, o || {}); return P0.apply(this, arguments); };
    A.isNew = function (id) { return !!SK[id] || N0(id); }; A.has = function (i) { return !!i && (i.s === 'gun' || H0(i)); };
  }
  boot();
})();

;
// ===== Round 352: extras. (1) soft signature sounds on asteroid / moonlet hits (rarity family + material signature, follows the sound setting), (2) Phoenix rocket (Legendary, crate only), (3) Preview loadout: shows every equipped look together, changes nothing. =====
(function () {
  var W = window, D = document; if (W.hubR352x) return; var TAU = Math.PI * 2;
  function A() { return W.hubR349; } function H() { return W.hubR312; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  // ---- sounds
  var au = null, last = 0, FAM = { c: 170, r: 230, e: 300, l: 390, m: 480 };
  function soundOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.sound !== false && c.sound !== 0; } catch (e) { return true; } }
  function hsh(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function hitSound(id, strong) {
    var it = H() && H().byId[id]; if (!it || !it.r || it.r === 'c' && !it.id) return; var n = performance.now(); if (n - last < 140 || !soundOn()) return; last = n;
    try { var AC = W.AudioContext || W.webkitAudioContext; if (!AC) return; au = au || new AC(); if (au.state === 'suspended') au.resume(); var t0 = au.currentTime, base = (FAM[it.r] || 200) * (0.9 + (hsh(id) % 30) / 100), len = 0.16 + (it.r === 'm' ? 0.18 : it.r === 'l' ? 0.1 : 0);
      var buf = au.createBuffer(1, Math.floor(au.sampleRate * len), au.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      var src = au.createBufferSource(); src.buffer = buf; var f = au.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = base * 3; f.Q.value = 2.2; var g = au.createGain(); g.gain.value = 0.05 * (strong ? 1 : 0.6); src.connect(f); f.connect(g); g.connect(au.destination); src.start(t0);
      if (it.r !== 'c') { var o = au.createOscillator(), g2 = au.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(base, t0); o.frequency.exponentialRampToValueAtTime(base * (it.r === 'r' ? 1.1 : 1.5), t0 + len); g2.gain.setValueAtTime(0.0001, t0); g2.gain.exponentialRampToValueAtTime(0.018, t0 + 0.02); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + len + 0.1); o.connect(g2); g2.connect(au.destination); o.start(t0); o.stop(t0 + len + 0.12); } } catch (e) {}
  }
  // ---- Phoenix rocket (whole animated phoenix; local rocket coordinates 46 x 84, tip up)
  var PH = { id: 'sr_phoenix', s: 'liv', n: 'Phoenix', r: 'l', crate: 1, c: [255, 150, 50], lore: 'A whole phoenix in flight: wings beat, a feather tail streams ember light and the trail is a river of fire.', from: '2026-12-22', nofx: 1 };
  function phoenix(x, t, o) {
    var fl = Math.sin(t * 6), wing = 0.55 + 0.45 * fl, col = [255, 150, 50];
    x.save(); x.lineJoin = 'round';
    // tail feathers
    for (var k = -2; k <= 2; k++) { var L = 20 - Math.abs(k) * 2.5 + 3 * Math.sin(t * 5 + k), sw = k * 4.5 + 2 * Math.sin(t * 4 + k); var g = x.createLinearGradient(23, 62, 23 + sw, 62 + L); g.addColorStop(0, rgba([255, 210, 90], 0.95)); g.addColorStop(1, rgba([255, 70, 30], 0)); x.fillStyle = g; x.beginPath(); x.moveTo(21, 58); x.quadraticCurveTo(23 + sw * 0.6, 62 + L * 0.5, 23 + sw, 62 + L); x.quadraticCurveTo(25 + sw * 0.6, 62 + L * 0.5, 25, 58); x.closePath(); x.fill(); }
    // wings, mirrored, beating
    [-1, 1].forEach(function (sd) { x.save(); x.translate(23, 40); x.scale(sd, 1); x.rotate(-0.25 - 0.5 * wing); for (var f = 0; f < 5; f++) { var a = -0.2 + f * 0.2, len = 30 - f * 3; x.fillStyle = rgba(mix(f), 0.95); x.strokeStyle = 'rgba(255,230,160,.8)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(3, 0); x.quadraticCurveTo(3 + len * 0.55, -len * 0.45 - f * 2 + a * 10, 3 + len, -len * 0.25 + a * 14); x.quadraticCurveTo(3 + len * 0.55, len * 0.02, 3, 4); x.closePath(); x.fill(); x.stroke(); } x.restore(); });
    function mix(f) { var u = f / 4; return [255, Math.round(80 + 140 * (1 - u)), Math.round(30 + 40 * (1 - u))]; }
    // body, neck, head, crest, beak
    var bg = x.createLinearGradient(23, 14, 23, 66); bg.addColorStop(0, rgba([255, 190, 70], 1)); bg.addColorStop(1, rgba([200, 40, 20], 1)); x.fillStyle = bg; x.beginPath(); x.moveTo(23, 10); x.bezierCurveTo(31, 22, 30, 44, 26, 64); x.lineTo(20, 64); x.bezierCurveTo(16, 44, 15, 22, 23, 10); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,230,170,.7)'; x.lineWidth = 0.8; x.stroke();
    x.fillStyle = rgba([255, 225, 120], 1); x.beginPath(); x.arc(23, 12, 5, 0, TAU); x.fill(); x.fillStyle = rgba([255, 120, 40], 1); for (var c = -1; c <= 1; c++) { x.beginPath(); x.moveTo(23 + c * 2, 8); x.quadraticCurveTo(23 + c * 5, 1 - Math.abs(c) * 0, 23 + c * 3 + 2 * Math.sin(t * 6), -3); x.quadraticCurveTo(23 + c * 2.4, 4, 23 + c * 2, 8); x.fill(); }
    x.fillStyle = rgba([255, 255, 255], 1); x.beginPath(); x.arc(24.6, 11, 1, 0, TAU); x.fill(); x.fillStyle = 'rgb(70,30,10)'; x.beginPath(); x.moveTo(23, 14); x.lineTo(27, 17); x.lineTo(23, 17); x.closePath(); x.fill();
    x.globalCompositeOperation = 'lighter'; var gl = x.createRadialGradient(23, 36, 0, 23, 36, 30); gl.addColorStop(0, rgba(col, 0.35 + 0.15 * wing)); gl.addColorStop(1, rgba(col, 0)); x.fillStyle = gl; x.fillRect(-10, 0, 66, 84); x.restore();
  }
  function embers(x, pts, t, H2) { if (!pts || pts.length < 3) return; x.save(); x.globalCompositeOperation = 'lighter'; for (var i = 1; i < pts.length; i += 2) { var u = i / pts.length, a = Math.sin(i * 12.9898 + t) * 43758.5; a -= Math.floor(a); var px = pts[i].x + (a - 0.5) * H2 * 0.5 * (0.2 + u), py = pts[i].y + (((a * 9) % 1) - 0.5) * H2 * 0.3; var gr = x.createRadialGradient(px, py, 0, px, py, H2 * (0.07 + 0.05 * (1 - u))); gr.addColorStop(0, rgba([255, 220, 120], 0.9 * (1 - u))); gr.addColorStop(1, rgba([255, 80, 20], 0)); x.fillStyle = gr; x.beginPath(); x.arc(px, py, H2 * 0.12, 0, TAU); x.fill(); } x.restore(); }
  // ---- loadout preview
  function loadout() {
    var h = H(), a = A(); if (!h || !a) return; var old = D.getElementById('r352Lo'); if (old) old.remove();
    var slots = [['ast', 'Asteroid', 30], ['mlt', 'Moonlet', 22], ['liv', 'Rocket', 56], ['gate', 'Portal', 30], ['gun', 'Gun', 26]], el = D.createElement('div'); el.id = 'r352Lo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Loadout preview');
    el.innerHTML = '<div class="r352-lh"><b>Your loadout</b><button type="button" class="r312-b" data-lo="x" aria-label="Close">✕</button></div><div class="r352-lg">' + slots.map(function (s) { var id = h.eqId(s[0]); return '<figure><canvas width="150" height="' + (s[0] === 'liv' ? 150 : 110) + '" data-s="' + s[0] + '"></canvas><figcaption>' + s[1] + ': ' + (id && h.byId[id] ? h.byId[id].n : 'default') + '</figcaption></figure>'; }).join('') + '</div><p class="r352-ln">Preview only. Nothing is changed, bought or equipped.</p>';
    D.body.appendChild(el); var raf = 0, cvs = [].slice.call(el.querySelectorAll('canvas'));
    function fr(n) { var t = n / 1000; cvs.forEach(function (cv) { var s = cv.getAttribute('data-s'), x = cv.getContext('2d'), id = h.eqId(s), it = id && h.byId[id]; x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = '#02030a'; x.fillRect(0, 0, cv.width, cv.height); var sz = { ast: 30, mlt: 22, liv: 56, gate: 34, gun: 26 }[s];
      try { if (!it) it = s === 'ast' ? a.by.def_ast : s === 'mlt' ? a.by.def_mlt : s === 'liv' ? a.by.def_liv : s === 'gate' ? a.by.def_gate : null; if (it) a.paint(x, it, cv.width / 2, cv.height / 2, sz, t, { c: it.c, react: 0.15 * (1 + Math.sin(t * 2)), fl: 0.5 }); else if (W.hubR352g) W.hubR352g.paint(x, { id: 'gn_none' }, cv.width / 2, cv.height / 2, 26, t, {}); } catch (e) {} }); raf = requestAnimationFrame(fr); }
    raf = requestAnimationFrame(fr);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-lo=x]')) { cancelAnimationFrame(raf); el.remove(); } }); el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cancelAnimationFrame(raf); el.remove(); } }); var b = el.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }
  function boot() {
    var a = A(), h = H(); if (!a || !a.L || !h || !h.addItems || !W.hubR352) return setTimeout(boot, 300);
    h.addItems([PH]); a.by[PH.id] = PH; var P0 = a.paint, N0 = a.isNew, H0 = a.has, HU = a.hull, FL = a.flame, TR = a.trail, HI = a.hit;
    a.paint = function (x, item, cx, cy, size, t, o) { if (item && item.id === PH.id) { o = o || {}; x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); var k = size / 84; x.scale(k, k); x.translate(-23, -42); phoenix(x, t, o); x.restore(); return; } return P0.apply(this, arguments); };
    a.isNew = function (id) { return id === PH.id || N0(id); }; a.has = function (i) { return !!i && (i.id === PH.id || H0(i)); };
    a.hull = function (x, id, t, o) { if (id === PH.id) return phoenix(x, t, o || {}); return HU.apply(this, arguments); };
    a.flame = function (x, id, fl, t, o) { if (id === PH.id) return; return FL.apply(this, arguments); };
    a.trail = function (x, id, pts, t, H2, o) { if (id === PH.id) { x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (var k = 1; k < Math.min(pts.length, 26); k++) { var u = k / 26; x.strokeStyle = rgba([255, 120 + 100 * (1 - u), 40], 0.7 * (1 - u)); x.lineWidth = Math.max(0.6, H2 * 0.16 * (1 - u)); x.beginPath(); x.moveTo(pts[k - 1].x, pts[k - 1].y); x.lineTo(pts[k].x, pts[k].y); x.stroke(); } x.restore(); embers(x, pts, t, H2); return; } return TR.apply(this, arguments); };
    a.hit = function (kind, tier, launch) { var r = HI.apply(this, arguments); try { if (!launch && (kind === 'ast' || kind === 'mlt')) { var id = h.eqId(kind); if (id) hitSound(id, tier >= 1); } } catch (e) {} return r; };
    // loadout button in the shop header
    setInterval(function () { var hd = D.querySelector('#r312Shop .r312-hd'); if (hd && !hd.querySelector('[data-a=r352_lo]')) { var b = D.createElement('button'); b.type = 'button'; b.className = 'r312-b'; b.setAttribute('data-a', 'r352_lo'); b.textContent = 'Preview loadout'; hd.appendChild(b); } }, 800);
    D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-a=r352_lo]'); if (b) { e.preventDefault(); loadout(); } }, true);
  }
  var st = D.createElement('style'); st.id = 'hubR352xst'; st.textContent = '#r352Lo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483200;width:min(94vw,560px);max-height:88vh;overflow:auto;padding:14px;border-radius:22px;background:#000;box-shadow:0 0 32px rgba(140,160,255,.35);color:#dfe5f5;font:13px/1.4 Sora,system-ui,sans-serif}.r352-lh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.r352-lg{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}#r352Lo figure{margin:0;text-align:center}#r352Lo canvas{width:100%;height:auto;border-radius:14px;display:block}#r352Lo figcaption{font-size:11px;opacity:.75;margin-top:4px}.r352-ln{opacity:.6;font-size:11px;margin:8px 0 0}';
  D.head.appendChild(st);
  W.hubR352x = { loadout: loadout, hitSound: hitSound, phoenix: PH };
  boot();
})();

;
// ===== Round 354: skin-specific tiers T0..T8. ONE engine (window.hubR354) draws the tier parts of whatever look is equipped (or the default look): T1 trail pieces from the material, T2 ring of the material, T3 swell, T4 companion = a small copy of the same look, T5 two light layers + hum, T6 shock at the real contact, T7 crown, T8 final (hi colour, full trail). The same engine draws the live asteroid (called from drawTier in script-115) and every showroom preview, so card / gallery / preview / app agree. The tier NUMBER is never calculated here: it is passed in (live = the existing tier, preview = the picked tier, nothing is saved).
(function () {
  var W = window, D = document, A = W.hubR349; if (!A || W.hubR354) return;
  var TAU = Math.PI * 2, rgba = A.rgba, mix = A.mix, hs = A.hs, rngf = A.rngf;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { u = cl(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function H() { return W.hubR312; }
  function itemOf(id) { return A.by[id] || (H() && H().byId[id]) || null; }
  function lean() { return !!W.__r348lean; }
  var WH = [255, 255, 255];

  // ---------- families: which pieces, crown, shock and hum a material uses ----------
  var FAM = {
    stone: { pk: ['chip', 'grain'], cr: 'shards', sh: 'dust', hm: 'rumble', g: 0.5, hi: 'own', d: 'Rock dust and chips' },
    iron: { pk: ['fleck', 'chip'], cr: 'plates', sh: 'spark', hm: 'ring', g: 0.6, hi: 'own', d: 'Metal filings and chipped plates' },
    rust: { pk: ['fleck', 'chip', 'grain'], cr: 'plates', sh: 'spark', hm: 'ring', g: 0.5, hi: 'warm', d: 'Rust dust, chipped metal, warm metal at the top' },
    volc: { pk: ['chip', 'ember', 'chip'], cr: 'ridge', sh: 'ember', hm: 'rumble', g: -0.3, hi: 'warm', d: 'Volcanic dust and shards, warm cracks' },
    molten: { pk: ['ember', 'chip', 'ember'], cr: 'ridge', sh: 'ember', hm: 'rumble', g: -0.8, hi: 'warm', d: 'Embers and molten fragments' },
    moss: { pk: ['mote', 'needle', 'mote'], cr: 'branch', sh: 'leaf', hm: 'soft', g: -0.2, hi: 'own', d: 'Green motes, needles and branches' },
    sand: { pk: ['grain', 'grain', 'chip'], cr: 'wind', sh: 'dust', hm: 'rumble', g: 0.2, hi: 'own', d: 'Flowing grains, wind-carved crown' },
    clay: { pk: ['chip', 'grain'], cr: 'wind', sh: 'dust', hm: 'rumble', g: 0.4, hi: 'warm', d: 'Baked dust and cracked fragments' },
    slate: { pk: ['slab', 'chip'], cr: 'plates', sh: 'dust', hm: 'rumble', g: 0.5, hi: 'own', d: 'Thin layered slate chips' },
    ice: { pk: ['ice', 'flake', 'ice'], cr: 'icepoints', sh: 'frost', hm: 'air', g: 0.3, hi: 'cool', d: 'Clear ice chips and clear points' },
    frost: { pk: ['flake', 'grain', 'flake'], cr: 'branch', sh: 'frost', hm: 'air', g: 0.2, hi: 'cool', fr: 1, d: 'Frost dust, branching frost' },
    glass: { pk: ['shard', 'shard', 'drop'], cr: 'facets', sh: 'facet', hm: 'chime', g: 0.2, hi: 'cool', d: 'Translucent shards, glass faces' },
    crystal: { pk: ['shard', 'ice'], cr: 'crystals', sh: 'facet', hm: 'chime', g: 0.2, hi: 'own', d: 'Crystal chips and points' },
    amber: { pk: ['drop', 'chip', 'drop'], cr: 'facets', sh: 'dust', hm: 'soft', g: 0.3, hi: 'warm', d: 'Warm translucent pieces' },
    jade: { pk: ['chip', 'grain', 'chip'], cr: 'shards', sh: 'vein', hm: 'soft', g: 0.3, hi: 'own', d: 'Polished fragments, veins light up' },
    petal: { pk: ['petal', 'petal', 'grain'], cr: 'petals', sh: 'petal', hm: 'soft', g: 0.15, hi: 'own', d: 'Mineral petals' },
    aurora: { pk: ['ribbon', 'spark'], cr: 'ribbons', sh: 'wave', hm: 'air', g: -0.3, hi: 'cool', d: 'Ribbons of colour' },
    void: { pk: ['frag', 'frag', 'spark'], cr: 'spires', sh: 'inward', hm: 'sub', g: 0, hi: 'cool', d: 'Dark fragments, light bends inward' },
    star: { pk: ['spark', 'ember'], cr: 'rays', sh: 'channel', hm: 'chime', g: -0.4, hi: 'warm', d: 'Star fragments and channels of light' },
    arch: { pk: ['arc', 'frag', 'arc'], cr: 'arches', sh: 'wave', hm: 'ring', g: 0, hi: 'cool', d: 'Arches and engraved fragments' },
    ash: { pk: ['grain', 'frag', 'grain'], cr: 'wind', sh: 'dust', hm: 'soft', g: -0.3, hi: 'warm', d: 'Ash and dark fragments' },
    pearl: { pk: ['drop', 'grain', 'drop'], cr: 'facets', sh: 'wave', hm: 'soft', g: 0.2, hi: 'cool', d: 'Smooth growths and soft plates' },
    toxic: { pk: ['mote', 'chip', 'mote'], cr: 'shards', sh: 'leaf', hm: 'soft', g: -0.3, hi: 'own', d: 'Green pockets light nearby fragments' },
    shell: { pk: ['arc', 'chip', 'arc'], cr: 'arches', sh: 'wave', hm: 'sub', g: 0, hi: 'cool', d: 'Shell pieces around a small world' },
    storm: { pk: ['spark', 'frag', 'spark'], cr: 'rays', sh: 'spark', hm: 'ring', g: 0, hi: 'cool', d: 'Core fragments and arcs' },
    mixed: { pk: ['chip', 'shard', 'drop', 'fleck'], cr: 'crystals', sh: 'dust', hm: 'rumble', g: 0.3, hi: 'own', d: 'Mixed minerals' }
  };
  var KW = [[/collector|curator/, 'mixed'], [/glacier|froststone|\bice\b/, 'ice'], [/frost/, 'frost'], [/glass|prism|opal/, 'glass'], [/aurora/, 'aurora'], [/void|abyss|onyx|midnight|phantom/, 'void'], [/nova|solar|pulsar|sun\b/, 'star'], [/magma|ember|coal|blazing|forge|phoenix/, 'molten'], [/basalt|pumice|flint|volcan/, 'volc'], [/iron|zinc|copper|surveyor/, 'iron'], [/rust/, 'rust'], [/moss|pine|verdant|seed/, 'moss'], [/sand|chalk|granite/, 'sand'], [/clay/, 'clay'], [/slate/, 'slate'], [/amber/, 'amber'], [/jade/, 'jade'], [/rose|bloom|petal/, 'petal'], [/eclipse|orrery|archiv|citadel|cathedral|tidal|horizon|mirror|halo/, 'arch'], [/ash|dusk|dust/, 'ash'], [/pearl|moonstone|marble/, 'pearl'], [/toxic/, 'toxic'], [/world/, 'shell'], [/storm/, 'storm'], [/cobalt|quartz|crystal|topaz|beryl|lapis|garnet|agate|comet|twinflare|orbit/, 'crystal']];
  var OVR = { def_ast: { f: 'stone', hi: [255, 238, 214] }, set_a: { f: 'mixed', bal: 1 }, set_b: { f: 'mixed', ela: 1 }, set_c: { f: 'arch', seq: 1 }, cx_prism: { f: 'glass', rb: 1 }, sr_prism: { f: 'glass', rb: 1 }, cx_pulsar: { f: 'star', pulse: 1 }, my_pulsar: { f: 'star', pulse: 1 }, cx_solar: { f: 'star', ch: 1 }, ast_nova: { f: 'star' }, sr_eclipse: { f: 'arch', arch: 1 }, sr_storm: { f: 'storm' }, sr_bloom: { f: 'petal', blade: 1 }, sr_solar: { f: 'star', ch: 1, mech: 1 }, sr_abyss: { f: 'void', crowned: 1 }, sr_world: { f: 'shell' }, sr_glacier: { f: 'ice', seam: 1 }, sr_emberforge: { f: 'molten', chan: 1 }, sr_verdant: { f: 'moss', vein: 1 }, ast_aurora: { f: 'aurora' }, cx_dusk: { f: 'ash', hi: [225, 160, 215] }, cx_void: { f: 'void' }, ast_ice: { f: 'ice' }, ast_frost: { f: 'frost' }, ast_glass: { f: 'glass' }, sr_froststone: { f: 'frost', pale: 1 }, sr_ironstone: { f: 'iron' }, sr_basalt: { f: 'volc' }, ast_basalt: { f: 'volc', dark: 1 }, cx_ash: { f: 'ash' }, cx_rose: { f: 'petal' }, cx_toxic: { f: 'toxic' }, cx_magma: { f: 'molten', plates: 1 }, ast_ember: { f: 'molten', crack: 1 } };
  var LC = {};
  function lang(id) {
    if (LC[id]) return LC[id]; var it = itemOf(id) || { id: id, n: id, c: [160, 164, 176] }, nm = String(it.n || id).toLowerCase(), o = OVR[id] || {}, fam = o.f;
    if (!fam) { for (var i = 0; i < KW.length; i++) if (KW[i][0].test(nm)) { fam = KW[i][1]; break; } }
    fam = fam || 'stone'; var F = FAM[fam], r = rngf(hs('r354|' + id)), sp = null; try { sp = W.hubR352 && W.hubR352.spec && it.s === 'ast' && id.indexOf('def_') !== 0 ? W.hubR352.spec(it) : null; } catch (e) {}
    var col = (sp && sp.l) || it.c || [170, 172, 184]; col = col.map(Math.round); var col2 = mix((sp && sp.b) || col, col, 0.35);
    var hi = o.hi || (F.hi === 'cool' ? mix(col, [190, 228, 255], 0.74) : F.hi === 'warm' ? mix(col, [255, 218, 150], 0.74) : mix(col, WH, 0.58));
    var L = { id: id, fam: fam, d: F.d, pk: F.pk, cr: F.cr, sh: F.sh, hm: F.hm, g: F.g, fr: F.fr, col: col, col2: col2, hi: hi.map(Math.round), o: o,
      rn: 9 + Math.floor(r() * 6), tilt: -0.55 + r() * 0.5, rs: 1.75 + r() * 0.3, dir: r() < 0.5 ? 1 : -1, cn: 5 + Math.floor(r() * 4), csp: 0.3 + r() * 0.14, cw: 0.9 + r() * 0.7, c0: r() * TAU, ct: -0.4 + r() * 0.8, q: r(), sz: 0.85 + r() * 0.5, cs: 0.8 + r() * 0.5, off: r() * TAU };
    if (o.bal) { L.rn = 12; L.cn = 6; } if (o.ela) { L.rn = 15; L.cn = 8; L.rs = 2.1; }
    return (LC[id] = L);
  }

  // ---------- small pieces (drawn at the origin, size s px, rotation a) ----------
  function pc(x, k, s, c, c2, a, q, t) {
    x.save(); x.rotate(a);
    if (k === 'grain') { x.fillStyle = rgba(c, 0.95); x.beginPath(); x.arc(0, 0, Math.max(0.6, s * 0.5), 0, TAU); x.fill(); }
    else if (k === 'chip') { x.fillStyle = rgba(c, 1); x.strokeStyle = rgba(c2, 0.9); x.lineWidth = 0.6; x.beginPath(); x.moveTo(-s, -s * 0.2 * (1 + q)); x.lineTo(-s * 0.3, -s * 0.9); x.lineTo(s * 0.9, -s * 0.3); x.lineTo(s * 0.6, s * 0.8); x.lineTo(-s * 0.7, s * 0.6); x.closePath(); x.fill(); x.stroke(); }
    else if (k === 'fleck') { x.fillStyle = rgba(c, 1); x.fillRect(-s * 1.2, -s * 0.28, s * 2.4, s * 0.56); x.fillStyle = rgba(c2, 0.9); x.fillRect(-s * 1.2, -s * 0.28, s * 2.4, s * 0.15); }
    else if (k === 'ember') { x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createRadialGradient(0, 0, 0, 0, 0, s * 1.9); g.addColorStop(0, rgba(c2, 0.95)); g.addColorStop(0.4, rgba(c, 0.55)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, s * 1.9, 0, TAU); x.fill(); x.restore(); }
    else if (k === 'ice') { x.fillStyle = rgba(c, 0.5); x.strokeStyle = rgba(WH, 0.85); x.lineWidth = 0.7; x.beginPath(); x.moveTo(0, -s * 1.1); x.lineTo(s * 0.75, 0); x.lineTo(0, s * 1.1); x.lineTo(-s * 0.75, 0); x.closePath(); x.fill(); x.stroke(); }
    else if (k === 'flake') { x.strokeStyle = rgba(mix(c, WH, 0.5), 0.95); x.lineWidth = Math.max(0.6, s * 0.16); for (var i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-s, 0); x.lineTo(s, 0); x.stroke(); x.beginPath(); x.moveTo(s * 0.55, -s * 0.28); x.lineTo(s * 0.8, 0); x.lineTo(s * 0.55, s * 0.28); x.stroke(); x.rotate(Math.PI / 3); } }
    else if (k === 'shard') { var g2 = x.createLinearGradient(-s, 0, s * 1.3, 0); g2.addColorStop(0, rgba(c2, 0.85)); g2.addColorStop(1, rgba(mix(c, WH, 0.35), 0.9)); x.fillStyle = g2; x.beginPath(); x.moveTo(-s * 0.9, -s * 0.36); x.lineTo(s * 1.4, 0); x.lineTo(-s * 0.9, s * 0.36); x.closePath(); x.fill(); x.strokeStyle = rgba(WH, 0.6); x.lineWidth = 0.5; x.beginPath(); x.moveTo(-s * 0.9, -s * 0.36); x.lineTo(s * 1.4, 0); x.stroke(); }
    else if (k === 'drop') { var g3 = x.createRadialGradient(-s * 0.25, -s * 0.3, 0, 0, 0, s); g3.addColorStop(0, rgba(mix(c, WH, 0.65), 0.95)); g3.addColorStop(1, rgba(c, 0.9)); x.fillStyle = g3; x.beginPath(); x.ellipse(0, 0, s * 0.95, s * 0.7, 0, 0, TAU); x.fill(); }
    else if (k === 'petal') { x.fillStyle = rgba(mix(c, c2, 0.2), 0.92); x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * 0.9, s * 1.2, 0); x.quadraticCurveTo(0, s * 0.9, -s, 0); x.closePath(); x.fill(); x.strokeStyle = rgba(mix(c, WH, 0.5), 0.6); x.lineWidth = 0.5; x.beginPath(); x.moveTo(-s * 0.8, 0); x.lineTo(s, 0); x.stroke(); }
    else if (k === 'mote') { x.save(); x.globalCompositeOperation = 'lighter'; var g4 = x.createRadialGradient(0, 0, 0, 0, 0, s * 1.5); g4.addColorStop(0, rgba(mix(c, WH, 0.35), 0.9)); g4.addColorStop(1, rgba(c, 0)); x.fillStyle = g4; x.beginPath(); x.arc(0, 0, s * 1.5, 0, TAU); x.fill(); x.restore(); }
    else if (k === 'needle') { x.strokeStyle = rgba(c, 0.95); x.lineWidth = Math.max(0.7, s * 0.22); x.lineCap = 'round'; x.beginPath(); x.moveTo(-s * 1.3, 0); x.lineTo(s * 1.3, 0); x.stroke(); x.fillStyle = rgba(c2, 1); x.beginPath(); x.arc(s * 1.3, 0, s * 0.22, 0, TAU); x.fill(); }
    else if (k === 'frag') { x.fillStyle = rgba(mix(c2, [0, 0, 0], 0.55), 1); x.strokeStyle = rgba(c, 0.85); x.lineWidth = 0.7; x.beginPath(); x.moveTo(-s, s * 0.2); x.lineTo(-s * 0.2, -s * 0.9); x.lineTo(s, -s * 0.1); x.lineTo(s * 0.3, s * 0.8); x.closePath(); x.fill(); x.stroke(); }
    else if (k === 'spark') { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(mix(c, WH, 0.5), 0.95); x.lineWidth = Math.max(0.6, s * 0.2); x.beginPath(); x.moveTo(-s * 1.4, 0); x.lineTo(s * 1.4, 0); x.moveTo(0, -s * 1.4); x.lineTo(0, s * 1.4); x.stroke(); x.fillStyle = rgba(WH, 0.9); x.beginPath(); x.arc(0, 0, s * 0.3, 0, TAU); x.fill(); x.restore(); }
    else if (k === 'slab') { x.fillStyle = rgba(c, 1); x.fillRect(-s * 1.1, -s * 0.38, s * 2.2, s * 0.76); x.strokeStyle = rgba(c2, 0.9); x.lineWidth = 0.6; x.beginPath(); x.moveTo(-s * 1.1, -s * 0.05); x.lineTo(s * 1.1, -s * 0.05); x.moveTo(-s * 1.1, s * 0.22); x.lineTo(s * 1.1, s * 0.22); x.stroke(); }
    else if (k === 'ribbon') { x.strokeStyle = rgba(c, 0.85); x.lineWidth = Math.max(0.8, s * 0.42); x.lineCap = 'round'; x.beginPath(); for (var j = 0; j <= 8; j++) { var u = j / 8; x.lineTo(-s * 1.6 + u * s * 3.2, Math.sin(u * 6 + (t || 0) * 4 + q * 6) * s * 0.5); } x.stroke(); }
    else if (k === 'arc') { x.strokeStyle = rgba(c, 0.95); x.lineWidth = Math.max(0.8, s * 0.3); x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, s, -0.9, 0.9); x.stroke(); x.strokeStyle = rgba(c2, 0.6); x.lineWidth = Math.max(0.5, s * 0.12); x.beginPath(); x.arc(0, 0, s * 0.8, -0.8, 0.8); x.stroke(); }
    x.restore();
  }
  function colAt(L, i, now, o) { if (L.o.rb) { var h = (i * 47 + now / 22) % 360; return hsl(h); } if (L.o.seq) { var u = (Math.sin(now / 520 - i * 0.7) + 1) / 2; return mix(L.col, L.hi, u); } return i % 3 === 2 ? L.col2 : L.col; }
  function hsl(h) { var a = (h % 360) / 60, c = 200, x2 = c * (1 - Math.abs(a % 2 - 1)), r = 0, g = 0, b = 0; if (a < 1) { r = c; g = x2; } else if (a < 2) { r = x2; g = c; } else if (a < 3) { g = c; b = x2; } else if (a < 4) { g = x2; b = c; } else if (a < 5) { r = x2; b = c; } else { r = c; b = x2; } return [r + 55, g + 55, b + 55]; }
  function occl(x, cx, cy, r) { x.beginPath(); x.rect(cx - 600, cy - 600, 1200, 1200); x.arc(cx, cy, r, 0, TAU, true); x.clip('evenodd'); }

  // ---------- crowns ----------
  function crownPiece(x, L, kind, len, w, i, e, now, rr) {
    var c = L.col, c2 = L.col2, hi = L.hi, q = (i * 0.618 + L.q) % 1;
    if (kind === 'shards' || kind === 'icepoints' || kind === 'crystals' || kind === 'facets') {
      var ice = kind === 'icepoints', cr = kind === 'crystals', fc = kind === 'facets', lw = cr ? w * 1.15 : w;
      var g = x.createLinearGradient(0, 0, len, 0); g.addColorStop(0, rgba(c2, ice || fc ? 0.55 : 1)); g.addColorStop(1, rgba(ice ? mix(c, WH, 0.7) : cr || fc ? mix(c, WH, 0.4) : hi, ice || fc ? 0.8 : 1)); x.fillStyle = g; x.strokeStyle = rgba(ice || fc ? WH : hi, 0.75); x.lineWidth = 0.7;
      x.beginPath(); if (cr) { x.moveTo(0, -lw * 0.5); x.lineTo(len * 0.78, -lw * 0.5); x.lineTo(len, 0); x.lineTo(len * 0.78, lw * 0.5); x.lineTo(0, lw * 0.5); } else if (fc) { x.moveTo(0, -lw * 0.6); x.lineTo(len * 0.5, -lw * 0.9); x.lineTo(len, 0); x.lineTo(len * 0.5, lw * 0.9); x.lineTo(0, lw * 0.6); } else { x.moveTo(0, -lw * 0.55); x.lineTo(len, (q - 0.5) * lw * 0.4); x.lineTo(0, lw * 0.55); } x.closePath(); x.fill(); x.stroke();
      if (cr || fc) { x.beginPath(); x.moveTo(len * 0.1, 0); x.lineTo(len * 0.92, 0); x.stroke(); }
    } else if (kind === 'plates') {
      x.fillStyle = rgba(i % 2 ? c2 : c, 1); x.strokeStyle = rgba(hi, 0.8); x.lineWidth = 0.8; x.beginPath(); x.moveTo(0, -w * 0.9); x.lineTo(len * 0.8, -w * 0.7); x.lineTo(len, -w * 0.3); x.lineTo(len, w * 0.3); x.lineTo(len * 0.8, w * 0.7); x.lineTo(0, w * 0.9); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(len * 0.35, -w * 0.75); x.lineTo(len * 0.35, w * 0.75); x.stroke();
    } else if (kind === 'ridge') {
      x.fillStyle = rgba(mix(c2, [0, 0, 0], 0.35), 1); x.strokeStyle = rgba(mix(c, hi, 0.4), 0.9); x.lineWidth = 0.9; x.beginPath(); x.moveTo(0, -w * 0.7); x.lineTo(len * 0.4, -w * 0.5); x.lineTo(len * 0.55, -w * 0.12); x.lineTo(len, 0); x.lineTo(len * 0.5, w * 0.2); x.lineTo(len * 0.35, w * 0.6); x.lineTo(0, w * 0.7); x.closePath(); x.fill(); x.stroke(); pc(x.save() || x, 'ember', w * 0.5, hi, hi, 0, 0); x.restore(); x.save(); x.translate(len, 0); pc(x, 'ember', w * 0.45, c, hi, 0, 0); x.restore();
    } else if (kind === 'branch') {
      x.strokeStyle = rgba(L.fr ? mix(c, WH, 0.55) : c, 0.95); x.lineWidth = Math.max(1, w * 0.3); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * 0.58, 0); x.stroke(); [-1, 1].forEach(function (sg) { x.beginPath(); x.moveTo(len * 0.5, 0); x.lineTo(len * 0.5 + len * 0.42 * Math.cos(0.65), sg * len * 0.42 * Math.sin(0.65)); x.stroke(); }); x.lineWidth = Math.max(0.7, w * 0.16); x.beginPath(); x.moveTo(len * 0.25, 0); x.lineTo(len * 0.25 + len * 0.2, -w * 0.9); x.moveTo(len * 0.25, 0); x.lineTo(len * 0.25 + len * 0.2, w * 0.9); x.stroke();
      [[len * 0.58, 0], [len * 0.5 + len * 0.42 * 0.8, -len * 0.42 * 0.6], [len * 0.5 + len * 0.42 * 0.8, len * 0.42 * 0.6]].forEach(function (p) { x.save(); x.translate(p[0], p[1]); pc(x, L.fr ? 'flake' : 'mote', w * 0.38, c, hi, i, q, now / 1000); x.restore(); });
    } else if (kind === 'wind') {
      x.fillStyle = rgba(i % 2 ? c2 : c, 1); x.strokeStyle = rgba(hi, 0.55); x.lineWidth = 0.7; x.beginPath(); x.moveTo(0, -w * 0.8); x.quadraticCurveTo(len * 0.3, -w * 0.9, len * 0.45, -w * 0.45); x.lineTo(len * 0.62, -w * 0.5); x.quadraticCurveTo(len * 0.95, -w * 0.2, len, 0); x.quadraticCurveTo(len * 0.9, w * 0.3, len * 0.6, w * 0.35); x.lineTo(len * 0.42, w * 0.55); x.quadraticCurveTo(len * 0.3, w * 0.9, 0, w * 0.8); x.closePath(); x.fill(); x.stroke();
    } else if (kind === 'petals') {
      var g5 = x.createLinearGradient(0, 0, len, 0); g5.addColorStop(0, rgba(c2, 0.95)); g5.addColorStop(1, rgba(mix(c, WH, 0.45), 0.95)); x.fillStyle = g5; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.5, -w * 1.5, len, 0); x.quadraticCurveTo(len * 0.5, w * 1.5, 0, 0); x.fill(); x.strokeStyle = rgba(hi, 0.55); x.lineWidth = 0.6; x.beginPath(); x.moveTo(len * 0.05, 0); x.lineTo(len * 0.9, 0); x.stroke();
    } else if (kind === 'ribbons') {
      x.strokeStyle = rgba(i % 2 ? hi : c, 0.85); x.lineWidth = Math.max(1, w * 0.5); x.lineCap = 'round'; x.beginPath(); for (var j = 0; j <= 10; j++) { var u = j / 10; x.lineTo(u * len, Math.sin(u * 5 + now / 380 + i) * w * 0.9 * u); } x.stroke();
    } else if (kind === 'spires') {
      var ln = len * (i % 2 ? 0.8 : 1.25); x.fillStyle = rgba(mix(c2, [0, 0, 0], 0.55), 1); x.strokeStyle = rgba(c, 0.9); x.lineWidth = 0.8; x.beginPath(); x.moveTo(0, -w * 0.4); x.lineTo(ln, 0); x.lineTo(0, w * 0.4); x.closePath(); x.fill(); x.stroke(); x.save(); x.translate(ln, 0); pc(x, 'mote', w * 0.4, hi, hi, 0, 0); x.restore();
    } else if (kind === 'rays') {
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(hi, 0.9); x.lineWidth = Math.max(1, w * 0.3); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * (0.85 + 0.15 * Math.sin(now / 240 + i)), 0); x.stroke(); x.restore(); x.save(); x.translate(len, 0); pc(x, 'spark', w * 0.55, c, hi, 0, 0); x.restore();
    }
  }
  function crownArches(x, L, rr, e, now, cx, cy) {
    var n = 2 + (L.cn > 6 ? 1 : 0), j; x.lineCap = 'round';
    for (j = 0; j < n; j++) { var ee = ease(e * 1.4 - j * 0.25); if (ee <= 0) continue; var R2 = rr * (1.25 + 0.24 * j), a0 = -Math.PI * 0.86, a1 = -Math.PI * 0.14; x.strokeStyle = rgba(j % 2 ? L.hi : L.col, 0.9 * ee); x.lineWidth = Math.max(1, rr * (0.1 - 0.02 * j)); x.beginPath(); x.arc(cx, cy, R2, a0, a0 + (a1 - a0) * ee); x.stroke(); x.strokeStyle = rgba(L.col2, 0.8 * ee); x.lineWidth = Math.max(0.6, rr * 0.03); x.beginPath(); x.arc(cx, cy, R2 - rr * 0.07, a0, a0 + (a1 - a0) * ee); x.stroke();
      var t0 = a0 + (a1 - a0) * ee; x.fillStyle = rgba(L.hi, 0.95 * ee); x.beginPath(); x.arc(cx + Math.cos(t0) * R2, cy + Math.sin(t0) * R2, Math.max(1, rr * 0.07), 0, TAU); x.fill(); }
  }

  // ---------- shocks ----------
  function drawShock(x, L, s, now, rr) {
    var p = (now - s.t0) / s.d; if (p < 0 || p >= 1) return false; var e = ease(p), a = (1 - p) * (1 - p) * 0.95, R = rr * (0.5 + 2.6 * e) * (s.big || 1), c = L.col, hi = L.hi, i, N = 14, kind = L.sh;
    x.save(); x.translate(s.x, s.y); x.lineCap = 'round';
    if (kind === 'frost') { x.strokeStyle = rgba(hi, a * 0.8); x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); for (i = 0; i < 6; i++) { var an = i * Math.PI / 3 + s.a; x.beginPath(); x.moveTo(Math.cos(an) * R * 0.25, Math.sin(an) * R * 0.25); x.lineTo(Math.cos(an) * R * 0.9, Math.sin(an) * R * 0.9); x.stroke(); var bx = Math.cos(an) * R * 0.6, by = Math.sin(an) * R * 0.6; [-1, 1].forEach(function (sg) { x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(an + sg * 0.8) * R * 0.2, by + Math.sin(an + sg * 0.8) * R * 0.2); x.stroke(); }); } }
    else if (kind === 'facet') { x.strokeStyle = rgba(hi, a); x.lineWidth = 1.2; x.beginPath(); for (i = 0; i <= 6; i++) { var an2 = i * TAU / 6 + s.a; x.lineTo(Math.cos(an2) * R, Math.sin(an2) * R); } x.stroke(); x.fillStyle = rgba(WH, a); for (i = 0; i < 6; i++) { var an3 = i * TAU / 6 + s.a; x.beginPath(); x.arc(Math.cos(an3) * R, Math.sin(an3) * R, 1.6 * (1 - p) + 0.4, 0, TAU); x.fill(); } }
    else if (kind === 'spark') { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(hi, a); x.lineWidth = 1.1; for (i = 0; i < 12; i++) { var an4 = i * TAU / 12 + s.a, r0 = R * 0.7, r1 = R * (0.95 + 0.25 * ((i * 7) % 3) / 2); x.beginPath(); x.moveTo(Math.cos(an4) * r0, Math.sin(an4) * r0); x.lineTo(Math.cos(an4) * r1, Math.sin(an4) * r1); x.stroke(); } x.strokeStyle = rgba(c, a * 0.6); x.beginPath(); x.arc(0, 0, R * 0.8, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, R * 0.55, 0, TAU); x.stroke(); x.restore(); }
    else if (kind === 'ember') { x.strokeStyle = rgba(c, a * 0.7); x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); for (i = 0; i < 10; i++) { var an5 = i * TAU / 10 + s.a, rv = R * (0.8 + 0.3 * ((i * 5) % 3) / 2); x.save(); x.translate(Math.cos(an5) * rv, Math.sin(an5) * rv - 14 * p); pc(x, 'ember', 1.6 * (1 - p) + 0.4, c, hi, 0, 0); x.restore(); } }
    else if (kind === 'leaf' || kind === 'petal') { x.strokeStyle = rgba(c, a * 0.4); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R * 0.8, 0, TAU); x.stroke(); for (i = 0; i < 9; i++) { var an6 = i * TAU / 9 + s.a + p * 1.6, rv2 = R * (0.55 + 0.45 * e); x.save(); x.translate(Math.cos(an6) * rv2, Math.sin(an6) * rv2); x.globalAlpha = a; pc(x, kind === 'petal' ? 'petal' : (i % 2 ? 'mote' : 'needle'), 2.6 * (1 - p * 0.4), c, hi, an6 + p * 3, 0.5); x.restore(); } }
    else if (kind === 'wave') { x.strokeStyle = rgba(hi, a); x.lineWidth = 1.6; x.beginPath(); for (i = 0; i <= 40; i++) { var an7 = i / 40 * TAU, rv3 = R * (1 + 0.07 * Math.sin(an7 * 6 + p * 9 + s.a)); x.lineTo(Math.cos(an7) * rv3, Math.sin(an7) * rv3); } x.stroke(); x.strokeStyle = rgba(c, a * 0.6); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R * 0.82, 0, TAU); x.stroke(); }
    else if (kind === 'inward') { var Rr = rr * (3 - 2.2 * ease(Math.min(1, p * 2))) * (p > 0.5 ? 1 : 1); x.strokeStyle = rgba([6, 8, 20], 0.9 * (1 - p)); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, p < 0.5 ? Rr : R, 0, TAU); x.stroke(); x.strokeStyle = rgba(hi, a); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, p < 0.5 ? Rr : R, 0, TAU); x.stroke(); }
    else if (kind === 'channel' || kind === 'vein') { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(hi, a); x.lineWidth = 1.2; for (i = 0; i < 9; i++) { var an8 = i * TAU / 9 + s.a; x.beginPath(); x.moveTo(Math.cos(an8) * R * 0.2, Math.sin(an8) * R * 0.2); x.lineTo(Math.cos(an8 + 0.15) * R * 0.55, Math.sin(an8 + 0.15) * R * 0.55); x.lineTo(Math.cos(an8) * R * 0.95, Math.sin(an8) * R * 0.95); x.stroke(); } x.strokeStyle = rgba(c, a * 0.5); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.restore(); }
    else { x.strokeStyle = rgba(c, a * 0.55); x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); for (i = 0; i < N; i++) { var an9 = i * TAU / N + s.a, rv4 = R * (0.85 + 0.2 * ((i * 3) % 4) / 3); x.save(); x.translate(Math.cos(an9) * rv4, Math.sin(an9) * rv4); x.globalAlpha = a; pc(x, L.pk[i % L.pk.length], 1.7 * (1 - p * 0.5), i % 2 ? L.col2 : c, L.hi, an9, 0.5); x.restore(); } }
    x.restore(); return true;
  }

  // ---------- instance ----------
  function Inst() { this.k = { tr: 0, ring: 0, sw: 0, cp: 0, hum: 0, cr: 0, gd: 0 }; this.born = {}; this.P = []; this.S = []; this.hist = []; this.last = 0; this.prev = -1; this.up = null; this.acc = 0; this.init = 0; this.ups = []; this.shAt = 0; }
  Inst.prototype.shock = function (px, py, nx, ny, big) { var n = performance.now(); if (n - this.shAt < 220) return; this.shAt = n; this.S.push({ x: px, y: py, t0: n, d: 1100, a: Math.atan2(ny, nx), big: big || 1 }); if (this.S.length > 4) this.S.shift(); };
  Inst.prototype.replay = function (T) { var map = ['', 'tr', 'ring', 'sw', 'cp', 'hum', 'sw', 'cr', 'gd'], n = map[T]; if (n) { this.k[n] = 0; } this.up = { t0: performance.now(), T: T }; if (T === 6) this.shAt = 0; };
  Inst.prototype.draw = function (x, o) {
    var now = o.now || performance.now(), L = lang(o.id), T = o.T | 0, rr = o.rr, u = rr / 22, cx = o.cx, cy = o.cy, k = this.k, ln = o.lean != null ? o.lean : lean(), vis = o.vis == null ? 1 : o.vis;
    var dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0.016; this.last = now; if (vis < 0.15) return;
    if (this.prev < 0) this.prev = T; if (T !== this.prev) { if (T > this.prev) this.up = { t0: now, T: T }; this.prev = T; }
    var tg = { tr: T >= 1, ring: T >= 2, sw: T >= 3, cp: T >= 4, hum: T >= 5, cr: T >= 7, gd: T >= 8 }, n;
    for (n in tg) { var g = tg[n] ? 1 : 0; if (!this.init) { k[n] = g; this.born[n] = now - 9000; continue; } if (g && k[n] < 0.004) this.born[n] = now; k[n] += (g - k[n]) * Math.min(1, dt * (g ? 3.2 : 4.5)); if (!g && k[n] < 0.004) k[n] = 0; } this.init = 1;
    var vx = o.vx || 0, vy = o.vy || 0, spd = Math.hypot(vx, vy), pulse = L.o.pulse ? 1 + 0.1 * Math.sin(now / 330) : 1;
    var h = this.hist, lh = h[h.length - 1]; if (!lh || Math.hypot(cx - lh.x, cy - lh.y) > 0.6) h.push({ x: cx, y: cy, t: now }); while (h.length && now - h[0].t > 700) h.shift(); if (lh && Math.hypot(cx - lh.x, cy - lh.y) > 160) h.length = 0;
    x.save();
    // T8 halo (behind everything)
    if (k.gd > 0.01) { var hg = x.createRadialGradient(cx, cy, rr * 0.6, cx, cy, rr * 2.7); hg.addColorStop(0, rgba(L.hi, 0.3 * k.gd * (0.85 + 0.15 * Math.sin(now / 200)))); hg.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = hg; x.beginPath(); x.arc(cx, cy, rr * 2.7, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; }
    // T3 swell: steadier glow + glints on the surface
    if (k.sw > 0.01) { var sg = x.createRadialGradient(cx, cy, rr * 0.7, cx, cy, rr * 1.9); sg.addColorStop(0, rgba(L.col, 0.22 * k.sw)); sg.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, rr * 1.9, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; if (!ln) for (var gi = 0; gi < 4; gi++) { var ga = now / 1500 * L.dir + gi * 1.57 + L.off, gp = 0.5 + 0.5 * Math.sin(now / 420 + gi * 2); x.save(); x.translate(cx + Math.cos(ga) * rr * 0.72, cy + Math.sin(ga) * rr * 0.72); x.globalAlpha = k.sw * gp; pc(x, 'spark', 1.4 * u, L.hi, L.hi, 0, 0); x.restore(); } }
    // T5: two coordinated layers (core pulse + rim sweep) and an inner ring every beat
    if (k.hum > 0.01) { var pf = L.o.pulse ? 330 : 520, pa = 0.5 + 0.5 * Math.sin(now / pf * 2); var cg = x.createRadialGradient(cx, cy, 0, cx, cy, rr * 1.2); cg.addColorStop(0, rgba(L.hi, 0.28 * k.hum * pa)); cg.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = cg; x.beginPath(); x.arc(cx, cy, rr * 1.2, 0, TAU); x.fill();
      var sw0 = -now / 1100 * L.dir; x.lineWidth = Math.max(1, 1.7 * u); x.lineCap = 'round'; x.strokeStyle = rgba(L.hi, 0.85 * k.hum); for (var si = 0; si < 2; si++) { x.beginPath(); x.arc(cx, cy, rr * 1.06, sw0 + si * Math.PI, sw0 + si * Math.PI + 1.15); x.stroke(); }
      var bp = ((now / 1700) % 1); x.strokeStyle = rgba(L.col, 0.5 * k.hum * (1 - bp)); x.lineWidth = Math.max(0.8, 1.2 * u); x.beginPath(); x.arc(cx, cy, rr * (1 + 0.55 * bp), 0, TAU); x.stroke(); x.globalCompositeOperation = 'source-over'; }
    // T2 ring: back half (hidden behind the rock)
    var ringN = ln ? Math.max(6, L.rn >> 1) : L.rn, ringPieces = [];
    if (k.ring > 0.01) { var ee = ease(k.ring), A0 = rr * L.rs * (0.62 + 0.38 * ee) * pulse, B0 = A0 * 0.34, ct = Math.cos(L.tilt), st = Math.sin(L.tilt); for (var ri = 0; ri < ringN; ri++) { var rq = (ri * 0.7548 + L.q) % 1, ang = ri / ringN * TAU + now / 1000 * 0.55 * L.dir * (0.8 + 0.4 * rq), ex = Math.cos(ang) * A0, ey = Math.sin(ang) * B0, dep = Math.sin(ang); ringPieces.push({ x: cx + ex * ct - ey * st, y: cy + ex * st + ey * ct, dep: dep, ang: ang, rq: rq, i: ri }); }
      x.save(); occl(x, cx, cy, rr * 0.97); ringPieces.forEach(function (p) { if (p.dep >= 0) return; x.save(); x.translate(p.x, p.y); x.globalAlpha = 0.55 * k.ring; pc(x, L.pk[p.i % L.pk.length], (1.2 + p.rq * 1.5) * u * L.sz * 0.85, colAt(L, p.i, now), L.col2, p.ang + p.i, p.rq, now / 1000); x.restore(); }); x.restore(); }
    // T4 companion: a small copy of the SAME look (back or front of the rock)
    var cp = null; if (k.cp > 0.01) { var ce = ease(k.cp), ca = now / 1000 * L.cw * L.dir + L.c0, CA = rr * 2.45 * pulse, CB = CA * 0.4, ctl = L.ct, ox = Math.cos(ca) * CA, oy = Math.sin(ca) * CB, px2 = cx + (ox * Math.cos(ctl) - oy * Math.sin(ctl)) * ce, py2 = cy + (ox * Math.sin(ctl) + oy * Math.cos(ctl)) * ce, dep2 = Math.sin(ca), csz = rr * 0.36 * L.cs * (0.9 + 0.12 * dep2) * (0.3 + 0.7 * ce); cp = { x: px2, y: py2, s: csz, dep: dep2, a: ca, e: ce };
      for (var tj = 6; tj >= 1; tj--) { var tq = ca - tj * 0.13 * L.dir, tx = Math.cos(tq) * CA, ty = Math.sin(tq) * CB; x.fillStyle = rgba(L.col, 0.3 * (1 - tj / 7) * k.cp); x.beginPath(); x.arc(cx + (tx * Math.cos(ctl) - ty * Math.sin(ctl)) * ce, cy + (tx * Math.sin(ctl) + ty * Math.cos(ctl)) * ce, Math.max(0.6, csz * 0.2 * (1 - tj / 8)), 0, TAU); x.fill(); }
      if (ce < 0.97) { for (var fi = 0; fi < 7; fi++) { var fa = fi * 0.9 + L.off, fp = ease((ce * 1.2) - fi * 0.04), fx = cx + Math.cos(fa) * rr * 0.95 * (1 - fp) + (px2 - cx) * fp, fy = cy + Math.sin(fa) * rr * 0.95 * (1 - fp) + (py2 - cy) * fp; x.save(); x.translate(fx, fy); x.globalAlpha = (1 - ce) * 0.9; pc(x, L.pk[fi % L.pk.length], 1.8 * u, L.col, L.col2, fa, 0.4); x.restore(); } }
      if (dep2 < 0) { x.save(); occl(x, cx, cy, rr * 0.97); this.paintComp(x, o, cp, now); x.restore(); } }
    // T2 ring: front half
    if (k.ring > 0.01) ringPieces.forEach(function (p) { if (p.dep < 0) return; x.save(); x.translate(p.x, p.y); x.globalAlpha = (0.7 + 0.3 * p.dep) * k.ring; pc(x, L.pk[p.i % L.pk.length], (1.2 + p.rq * 1.5) * u * L.sz * (1 + 0.15 * p.dep), colAt(L, p.i, now), L.col2, p.ang + p.i, p.rq, now / 1000); x.restore(); });
    if (cp && cp.dep >= 0) this.paintComp(x, o, cp, now);
    // T7 crown: grows piece by piece, anchored above the rock
    if (k.cr > 0.01) { var cb = now - (this.born.cr || now), kind = L.cr; if (kind === 'arches' || L.o.arch) crownArches(x, L, rr, Math.min(1, cb / 1100) * k.cr, now, cx, cy);
      if (kind !== 'arches') { var cn = ln ? Math.max(4, L.cn - 2) : L.cn, spread = L.csp; for (var ci = 0; ci < cn; ci++) { var ce2 = ease(cb / 1000 * 1.1 - ci * 0.12) * k.cr; if (ce2 <= 0.01) continue; var cq = (ci * 0.618 + L.q) % 1, cang = -Math.PI / 2 + (ci - (cn - 1) / 2) * spread + 0.05 * Math.sin(now / 700 + ci), cbr = rr * (1.0 + 0.1 * ce2), clen = rr * (0.46 + 0.44 * cq) * (L.o.crowned ? 1.15 : 1) * (kind === 'crystals' || kind === 'spires' || kind === 'icepoints' ? 1.2 : kind === 'plates' || kind === 'wind' ? 0.8 : 1) * ce2, cw2 = rr * (kind === 'plates' || kind === 'wind' ? 0.34 : 0.17) * (0.85 + 0.3 * cq);
          x.save(); x.translate(cx + Math.cos(cang) * cbr, cy + Math.sin(cang) * cbr); x.rotate(cang); x.globalAlpha = Math.min(1, ce2 * 1.3); crownPiece(x, L, kind, clen, cw2, ci, ce2, now, rr); x.restore(); } } }
    // T1 trail pieces from the material (and the T8 full trail)
    if (k.tr > 0.01) { var maxP = ln ? 16 : 44, rate = k.tr * (12 + 3 * T) * (spd > 40 ? 1.7 : 0.75) * (ln ? 0.5 : 1) * (T >= 8 ? 1.6 : 1); this.acc += rate * dt; while (this.acc >= 1 && this.P.length < maxP) { this.acc -= 1; var pq = Math.random(), pa2 = spd > 40 ? Math.atan2(-vy, -vx) + (pq - 0.5) * 1.3 : (L.g < 0 ? -Math.PI / 2 : Math.PI / 2) + (pq - 0.5) * 2.4; this.P.push({ x: cx + Math.cos(pa2) * rr * 0.9, y: cy + Math.sin(pa2) * rr * 0.9, vx: Math.cos(pa2) * 16 * u + (Math.random() - 0.5) * 10 * u, vy: Math.sin(pa2) * 16 * u, t0: now, life: 650 + Math.random() * 550, k: Math.floor(Math.random() * 9), s: (0.9 + Math.random() * 1.5) * u * L.sz, a: Math.random() * TAU, q: pq }); } if (this.acc > 3) this.acc = 0; }
    if (T >= 8 && k.gd > 0.05 && h.length > 3 && spd > 30) { x.save(); x.globalCompositeOperation = 'lighter'; for (var hi2 = 0; hi2 < h.length - 1; hi2 += 2) { var hp = h[hi2], hu = (now - hp.t) / 700; if (hu >= 1) continue; x.fillStyle = rgba(L.o.rb ? hsl(hi2 * 40 + now / 20) : L.hi, 0.35 * (1 - hu) * k.gd); x.beginPath(); x.arc(hp.x, hp.y, rr * 0.5 * (1 - hu * 0.7), 0, TAU); x.fill(); } x.restore(); }
    var self = this; this.P = this.P.filter(function (p) { var au = (now - p.t0) / p.life; if (au >= 1) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += L.g * 30 * u * dt; x.save(); x.translate(p.x, p.y); x.globalAlpha = Math.pow(1 - au, 1.2) * 0.95; pc(x, L.pk[p.k % L.pk.length], p.s * (1 - au * 0.35), L.o.rb ? hsl(p.k * 40 + now / 20) : p.k % 3 === 2 ? L.col2 : L.col, L.hi, p.a + au * 3, p.q, now / 1000); x.restore(); return true; });
    // T6 shocks (at the real contact)
    this.S = this.S.filter(function (s) { return drawShock(x, L, s, now, rr); });
    // tier-up: pieces of the look gather onto the rock
    if (this.up) { var uu = (now - this.up.t0) / 750; if (uu >= 1) this.up = null; else { var un = ln ? 6 : 10; for (var ui = 0; ui < un; ui++) { var ua = ui / un * TAU + L.off, ur = rr * (3.1 - 2.2 * ease(uu)); x.save(); x.translate(cx + Math.cos(ua) * ur, cy + Math.sin(ua) * ur); x.globalAlpha = Math.sin(uu * Math.PI) * 0.95; pc(x, L.pk[ui % L.pk.length], 1.9 * u, L.col, L.hi, ua + uu * 4, 0.5, now / 1000); x.restore(); } } }
    x.restore();
  };
  Inst.prototype.paintComp = function (x, o, cp, now) {
    var it = itemOf(o.id), L = lang(o.id); if (!it) return; try { x.save(); A.paint(x, it, cp.x, cp.y, cp.s, now / 1000 + L.q * 7, { rot: cp.a * 0.7, react: 0, T: 0, comp: 1, c: it.c }); x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
  };

  // ---------- live asteroid ----------
  var LIVE = new Inst(), liveId = '', liveAt = 0;
  function liveItem() { var n = performance.now(); if (n - liveAt > 400) { liveAt = n; try { liveId = (H() && H().eqId('ast')) || 'def_ast'; } catch (e) { liveId = 'def_ast'; } } return liveId; }
  function liveT() { try { return W.hubR269a && W.hubR269a.tier ? W.hubR269a.tier() | 0 : 0; } catch (e) { return 0; } }
  var HOOK = { px: 0, py: 0 };
  function live(x, o) { try { o.id = liveItem(); LIVE.draw(x, o); return true; } catch (e) { return false; } }
  function shockAuto(ax, ay, rr, vx, vy) { var sp = Math.hypot(vx, vy) || 0, nx = sp > 30 ? vx / sp : 0, ny = sp > 30 ? vy / sp : -1; LIVE.shock(ax + nx * rr * 0.95, ay + ny * rr * 0.95, nx, ny, 1); }
  // real contact point (script-146 calls this from the hit hook)
  function contact(kind, tier, launch, px, py) { try { if (kind !== 'ast' || liveT() < 6 || px == null || launch) return; var n = performance.now(); if (tier < 1) return; var a = W.hubR269a && W.hubR269a.pos ? W.hubR269a.pos() : null; var cx = a ? a.x : px, cy = a ? a.y : py; LIVE.shock(px, py, px - cx, py - cy, 1); } catch (e) {} }
  function hiCol(C, T) { if (T < 8) return C; var L = lang(liveItem()); return { t2: L.hi, t3: C.t3, t4: mix(L.hi, WH, 0.45).map(Math.round), g2: mix(L.hi, WH, 0.7).map(Math.round) }; }

  // ---------- sounds: one soft material sound for hum and tier-up, follows the sound setting ----------
  var au = null, sndAt = 0;
  function soundOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.sound !== false && c.sound !== 0; } catch (e) { return true; } }
  function tone(L, T, v, up) {
    var n = performance.now(); if (n - sndAt < 400 || !soundOn()) return; sndAt = n;
    try { var AC = W.AudioContext || W.webkitAudioContext; if (!AC) return; au = au || new AC(); if (au.state === 'suspended') au.resume(); var t0 = au.currentTime, hm = L.hm, g = au.createGain(), f0 = hm === 'rumble' ? 70 : hm === 'ring' ? 150 : hm === 'air' ? 880 : hm === 'chime' ? 660 : hm === 'sub' ? 52 : 220, dur = up ? 0.7 : 0.55, vol = (0.014 + 0.004 * Math.min(8, T)) * (0.6 + 0.4 * (v || 0));
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); g.connect(au.destination);
      if (hm === 'rumble' || hm === 'air') { var b = au.createBuffer(1, Math.floor(au.sampleRate * dur), au.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1); var s = au.createBufferSource(); s.buffer = b; var f = au.createBiquadFilter(); f.type = hm === 'rumble' ? 'lowpass' : 'highpass'; f.frequency.value = hm === 'rumble' ? f0 * 3 : f0 * 3; s.connect(f); f.connect(g); s.start(t0); }
      else { var o1 = au.createOscillator(); o1.type = hm === 'sub' ? 'sine' : hm === 'soft' ? 'triangle' : 'sine'; o1.frequency.value = f0 * (up ? 1.25 : 1); o1.connect(g); o1.start(t0); o1.stop(t0 + dur + 0.05); if (hm === 'ring' || hm === 'chime') { var o2 = au.createOscillator(); o2.type = 'sine'; o2.frequency.value = f0 * (hm === 'ring' ? 2.76 : 1.5); var g2 = au.createGain(); g2.gain.value = 0.5; o2.connect(g2); g2.connect(g); o2.start(t0); o2.stop(t0 + dur + 0.05); } } } catch (e) {}
  }
  function hum(T, v) { tone(lang(liveItem()), T, v, false); }
  function upSnd(T) { tone(lang(liveItem()), T, 1, true); }
  function upLive(T) { LIVE.up = { t0: performance.now(), T: T }; upSnd(T); }

  // ---------- moonlet / rocket / portal tier accents (they wear the same tier language in their own shape) ----------
  var PAINT0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    PAINT0.apply(this, arguments); o = o || {};
    try {
      var T = o.T | 0; if (!item || T < 1 || o.comp) return;
      if (item.s === 'mlt') mltAccent(x, item, cx, cy, size, t, T, o); else if (item.s === 'ast' && o.tierOverlay) { /* drawn by the engine */ }
    } catch (e) {}
  };
  function mltAccent(x, item, cx, cy, r, t, T, o) {
    var L = lang(item.id), n = lean() ? 3 : 5, now = t * 1000;
    x.save();
    if (T >= 3) { var g = x.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.2); g.addColorStop(0, rgba(L.col, 0.22 + (T >= 8 ? 0.15 : 0))); g.addColorStop(1, rgba(L.col, 0)); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.2, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; }
    if (T >= 2) for (var i = 0; i < n; i++) { var a = t * 1.1 * L.dir + i / n * TAU, rd = r * (1.8 + 0.25 * Math.sin(t + i)), px = cx + Math.cos(a) * rd, py = cy + Math.sin(a) * rd * 0.5; x.save(); x.translate(px, py); pc(x, L.pk[i % L.pk.length], Math.max(0.7, r * 0.11), L.col, L.col2, a, 0.5, t); x.restore(); }
    if (T >= 4) { var ca = t * 1.6 * L.dir + L.c0, cpx = cx + Math.cos(ca) * r * 2.7, cpy = cy + Math.sin(ca) * r * 1.2; x.save(); x.translate(cpx, cpy); pc(x, L.pk[0], Math.max(1, r * 0.2), L.col, L.hi, ca, 0.5, t); x.restore(); }
    if (T >= 5) { x.strokeStyle = rgba(L.hi, 0.55); x.lineWidth = Math.max(0.6, r * 0.1); x.beginPath(); x.arc(cx, cy, r * (1.25 + 0.12 * Math.sin(t * 3)), t, t + 1.3); x.stroke(); }
    if (T >= 6 && o.react > 0.15) { x.strokeStyle = rgba(L.hi, o.react * 0.8); x.lineWidth = Math.max(0.7, r * 0.12); x.beginPath(); x.arc(cx, cy, r * (1.4 + 1.6 * (1 - o.react)), 0, TAU); x.stroke(); }
    if (T >= 7) for (var j = 0; j < 3; j++) { var ja = -Math.PI / 2 + (j - 1) * 0.5; x.save(); x.translate(cx + Math.cos(ja) * r * 1.05, cy + Math.sin(ja) * r * 1.05); x.rotate(ja); crownPiece(x, L, L.cr === 'arches' ? 'shards' : L.cr, r * 0.7, r * 0.2, j, 1, now, r); x.restore(); }
    if (T >= 8) { x.globalCompositeOperation = 'lighter'; x.fillStyle = rgba(L.hi, 0.2); x.beginPath(); x.arc(cx, cy, r * 1.5, 0, TAU); x.fill(); }
    x.restore();
  }
  var FL0 = A.flame, TR0 = A.trail;
  A.flame = function (x, id, fl, t, o) {
    FL0.apply(this, arguments); var T = o && o.T | 0; if (T < 3) return;
    try { var L = lang(id); x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createRadialGradient(23, 72, 0, 23, 72, 14 + T); g.addColorStop(0, rgba(L.hi, 0.5)); g.addColorStop(1, rgba(L.col, 0)); x.fillStyle = g; x.beginPath(); x.arc(23, 72, 14 + T, 0, TAU); x.fill();
      if (T >= 5) { var pa = 0.5 + 0.5 * Math.sin(t * 5); [[4, 77], [42, 77]].forEach(function (p) { x.fillStyle = rgba(L.hi, 0.35 + 0.4 * pa); x.beginPath(); x.arc(p[0], p[1], 2.4, 0, TAU); x.fill(); }); }
      if (T >= 6) { var rp = (t * 0.9) % 1; x.strokeStyle = rgba(L.hi, 0.6 * (1 - rp)); x.lineWidth = 1.2; x.beginPath(); x.ellipse(23, 74, 6 + 10 * rp, 2 + 3 * rp, 0, 0, TAU); x.stroke(); }
      x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
  };
  A.trail = function (x, id, pts, t, Hh, o) {
    var T = o && o.T | 0; if (T >= 8 && pts && pts.length > 3) { try { var L = lang(id); x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba(L.hi, 0.18); x.lineWidth = Hh * 0.16; x.lineCap = 'round'; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.stroke(); x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} } }
    return TR0.apply(this, arguments);
  };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT0.apply(this, arguments); T = T | 0; if (T < 1) return r;
    try { var L = lang(id), col = Array.isArray(c) ? c : L.col, hi = mix(col, WH, 0.55), n = lean() ? 4 : 7, i; x.save(); x.globalCompositeOperation = 'lighter';
      if (T >= 2) for (i = 0; i < n; i++) { var a = t * 0.9 * L.dir + i / n * TAU; x.fillStyle = rgba(hi, 0.8); x.beginPath(); x.arc(Math.cos(a) * L0 * 1.04, Math.sin(a) * th * 1.1, 1.5 + (T >= 4 ? 0.5 : 0), 0, TAU); x.fill(); }
      if (T >= 4) { x.strokeStyle = rgba(col, 0.3); x.lineWidth = 1.2; x.beginPath(); x.ellipse(0, 0, L0 * 1.1, th * 1.22, 0, 0, TAU); x.stroke(); }
      if (T >= 6) [-1, 1].forEach(function (sg) { var g = x.createRadialGradient(sg * L0, 0, 0, sg * L0, 0, th * 1.4); g.addColorStop(0, rgba(hi, 0.6)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(sg * L0, 0, th * 1.4, 0, TAU); x.fill(); });
      if (T >= 8) { x.strokeStyle = rgba(hi, 0.7 + 0.2 * Math.sin(t * 4)); x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, L0, th, 0, 0, TAU); x.stroke(); }
      x.restore(); } catch (e2) { try { x.restore(); } catch (e3) {} }
    return r;
  };

  // ---------- showroom preview (local state only: nothing is saved, spent or equipped) ----------
  var PV = { T: 0, cmp: 0, i1: new Inst(), i2: new Inst(), sm: new Inst(), id: '' };
  function tiered(i) { return !!i && (i.s === 'ast' || i.s === 'mlt' || i.s === 'liv' || i.s === 'gate'); }
  function pvT() { return PV.T; }
  function pvPaint(x, i, cx, cy, s, t, w, h, small) {
    if (!i || !tiered(i)) return; if (PV.id !== i.id) { PV.id = i.id; PV.i1 = new Inst(); PV.i2 = new Inst(); PV.sm = new Inst(); }
    if (i.s !== 'ast') return; var now = performance.now(), inst = small ? PV.sm : PV.i1;
    inst.draw(x, { id: i.id, T: PV.T, cx: cx, cy: cy, rr: s, now: now, vx: 0, vy: 0, vis: 1, lean: false });
  }
  function chips(i) {
    if (!i) return ''; if (!tiered(i)) return '<p class="r349-fx r354-nt">Not tiered: this item has no tier upgrades, the preview shows how it looks.</p>';
    var h = '<div class="r354-tr" role="group" aria-label="Preview tier"><small>Preview tier (nothing is saved) · ' + (W.hubR351l && W.hubR351l.count && W.hubR351l.count[i.id] ? 'stage ' + ((W.hubR351l.cur && W.hubR351l.cur(i.id)) || 1) + ' · ' : '') + 'real tier now ' + liveT() + '</small><div>';
    for (var k = 0; k <= 8; k++) h += '<button class="r312-b' + (PV.T === k ? ' on' : '') + '" data-r354="' + k + '">T' + k + '</button>';
    h += '</div><div><button class="r312-b' + (PV.cmp ? ' on' : '') + '" data-r354="cmp">Compare with next</button><button class="r312-b" data-r354="replay">Replay tier-up</button></div><p class="r349-fx">' + TD[PV.T] + ' ' + descr(i, PV.T) + '</p>' + (i.s === 'ast' ? '<div class="r354-sm"><canvas class="r354-smc" width="120" height="80" aria-label="Actual in-app size"></canvas><small>Actual size in the app</small></div>' : '') + '</div>';
    return h;
  }
  var TD = ['T0 Rock: the finished resting look.', 'T1 Ember: a small trail from the material.', 'T2 Dust: a ring of the material.', 'T3 Swell: warmer, steadier glow.', 'T4 Companion: a small copy of this look.', 'T5 Hum: two light layers and a soft sound.', 'T6 Shock: its own ring at the contact point.', 'T7 Crown: a crown from its own pieces.', 'T8 Gold: the brightest, full-trail final form.'];
  function descr(i, T) { var L = lang(i.id); if (i.s !== 'ast') return i.s === 'mlt' ? 'The moonlet answers the tier with its own ring pieces and glow.' : i.s === 'liv' ? 'The rocket answers the tier with its engine glow, wing tips and trail.' : 'The portal answers the tier along its own frame.'; return T === 0 ? L.d + '.' : T === 4 ? 'Companion: a smaller ' + (itemOf(i.id) || {}).n + '.' : T === 7 ? 'Crown of ' + L.cr + '.' : T === 6 ? 'Shock: ' + L.sh + '.' : T === 1 || T === 2 ? 'Pieces: ' + L.pk.join(', ') + '.' : ''; }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r354]'); if (!b) return; e.preventDefault(); e.stopPropagation(); var a = b.getAttribute('data-r354');
    if (a === 'cmp') PV.cmp = PV.cmp ? 0 : 1; else if (a === 'replay') { PV.i1.replay(PV.T); if (PV.T === 6) { PV.i1.S.push({ x: 0, y: 0, t0: performance.now(), d: 1100, a: 0 }); } } else { PV.T = +a; PV.i1.prev = PV.T; PV.i1.init = 0; PV.i1.P = []; PV.i1.S = []; }
    var wrap = b.closest('.r354-tr'); if (wrap) { wrap.querySelectorAll('[data-r354]').forEach(function (q) { var v = q.getAttribute('data-r354'); q.classList.toggle('on', v === String(PV.T) || (v === 'cmp' && PV.cmp)); }); var p = wrap.querySelector('.r349-fx'); var it = W.hubR349s && itemOf(W.hubR349s.sel()); if (p && it) p.textContent = TD[PV.T] + ' ' + descr(it, PV.T); }
  }, true);
  // the small real-size canvas is repainted from the showroom loop
  function tick(ov, i) { try { var c = ov && ov.querySelector('.r354-smc'); if (!c || !i || i.s !== 'ast') return; var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); var cx = 60, cy = 40, r = 25; W.hubR349.paint(x, i, cx, cy, r, performance.now() / 1000, { T: PV.T }); pvPaint(x, i, cx, cy, r, 0, c.width, c.height, true); } catch (e) {} }
  // second (next-tier) rendering for the compare view
  function pvCompare(x, i, cx, cy, s, t, w, h) { if (!PV.cmp || !i || i.s !== 'ast') return false; var nT = Math.min(8, PV.T + 1); [[0.27, PV.T, PV.i1], [0.73, nT, PV.i2]].forEach(function (q) { x.save(); W.hubR349.paint(x, i, w * q[0], cy, s * 0.62, t, { T: q[1], rot: 0.3 }); q[2].draw(x, { id: i.id, T: q[1], cx: w * q[0], cy: cy, rr: s * 0.62, now: performance.now(), vx: 0, vy: 0, vis: 1 }); x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '600 11px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText('T' + q[1], w * q[0], h - 8); x.restore(); }); return true; }

  // ---------- catalogue (generated from the runtime registry) ----------
  function catalogue() {
    var rows = [], h = H(); if (!h) return rows; var CN = { ast: 'Asteroid', mlt: 'Moonlet', liv: 'Rocket', gate: 'Portal', ttl: 'Title', abl: 'Ability', thm: 'Theme', gun: 'Gun skin' };
    ['def_ast', 'def_mlt', 'def_liv', 'def_gate'].forEach(function (id) { var it = A.by[id]; rows.push({ id: id, n: it.n, slot: it.s, cat: CN[it.s], r: 'c', acq: 'default', tiered: it.s !== 'gate' || true, stages: 1, fam: lang(id).fam, d: lang(id).d, pk: lang(id).pk.join('+'), cr: lang(id).cr, sh: lang(id).sh, hm: lang(id).hm }); });
    h.items.forEach(function (i) { var t = tiered(i), L = t ? lang(i.id) : null, st = W.hubR351l && W.hubR351l.count ? (W.hubR351l.count[i.id] || 0) : 0; rows.push({ id: i.id, n: i.n, slot: i.s, cat: CN[i.s] || i.s, r: i.r, acq: i.crate ? 'crate only' : i.earn ? 'earned' : 'shop ' + i.p, tiered: t, stages: st || 1, fam: L && L.fam, d: L && L.d, pk: L && L.pk.join('+'), cr: L && L.cr, sh: L && L.sh, hm: L && L.hm }); });
    return rows;
  }
  W.hubR354 = { make: function () { return new Inst(); }, lang: lang, live: live, liveT: liveT, shockAuto: shockAuto, contact: contact, hiCol: hiCol, hum: hum, up: upLive, chips: chips, pv: pvPaint, pvCompare: pvCompare, pvT: pvT, tick: tick, tiered: tiered, catalogue: catalogue, FAM: FAM, state: PV, version: 1 };
})();

;
// ===== Round 355: skill-tree remodel layer (hubR355). Real: per-skill on/off (levels stay), rebindable Magnet key, pieces / copies / shards wear the equipped look, Boost III wake, skill guide + overview + history in the tree, safe practice area (isolated canvas, writes nothing). Demos use the equipped looks, the chosen tier and the real learned level. =====
(function () {
  var W = window, D = document, A = W.hubR349; if (W.hubR355 || !A) return;
  var KC = 'hub_r355_cfg', TAU = Math.PI * 2, rgba = A.rgba, mix = A.mix;
  function cfg() { try { var o = JSON.parse(localStorage.getItem(KC) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KC, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tree() { return W.hubR312tree; }
  var rawLv = null;
  // ---------- 148 / 243: each learned skill can be switched off and on, its purchased level stays ----------
  function off(id) { var c = cfg(); return !!(c.off && c.off[id]); }
  function setOff(id, v) { var c = cfg(); c.off = c.off || {}; if (v) c.off[id] = 1; else delete c.off[id]; save(c); }
  function install() { var t = tree(); if (!t || rawLv) return !!rawLv; rawLv = t.lv; t.rawLv = rawLv; t.lv = function (id) { return off(id) ? 0 : rawLv(id); }; return true; }
  install(); var ti = setInterval(function () { if (install()) clearInterval(ti); }, 300);
  // ---------- 50 / 198 / 247: rebindable keys (defaults keep today's behaviour: Alt) ----------
  var MODS = { alt: 'Alt', ctrl: 'Ctrl', shift: 'Shift', meta: 'Meta / Cmd' };
  function key(k) { var c = cfg(); return (c.keys && c.keys[k]) || 'alt'; }
  function modOn(e, k) { var m = key(k); return !!(m === 'alt' ? e.altKey : m === 'ctrl' ? e.ctrlKey : m === 'shift' ? e.shiftKey : e.metaKey); }
  function setKey(k, v) { var c = cfg(); c.keys = c.keys || {}; c.keys[k] = v; save(c); }
  // ---------- pieces wear the equipped look: a small cached sprite of the equipped asteroid ----------
  var SP = {};
  function lookId() { try { return (W.hubR312 && W.hubR312.eqId('ast')) || 'def_ast'; } catch (e) { return 'def_ast'; } }
  function sprite() {
    var id = lookId(), it = A.by[id] || (W.hubR312 && W.hubR312.byId[id]); if (!it) return null; var tr = 0; try { tr = W.hubR269a.tier() | 0; } catch (e) {}
    var k = id + '|' + tr; if (SP[k]) return SP[k]; var c = D.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d');
    try { A.paint(x, it, 32, 32, 22, 1.3, { rot: 0.6, T: 0 }); } catch (e) { return null; }
    var keys = Object.keys(SP); if (keys.length > 6) delete SP[keys[0]]; return (SP[k] = c);
  }
  function drawPiece(cx, p, c, now) {
    var s = sprite(); if (!s) return false; var R = p.r * 1.35, a = (p.rot || 0) + (now - p.t0) / 900 * (p.gen ? 2.5 : 1.4);
    cx.save(); cx.translate(p.x, p.y); cx.rotate(a); if (p.fire) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = 'rgba(255,150,60,.35)'; cx.beginPath(); cx.arc(0, 0, R * 1.5, 0, TAU); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
    cx.drawImage(s, -R, -R, R * 2, R * 2); cx.restore(); return true;
  }
  // ---------- 159 / 209: Boost wake (replaces the cracked-box effect): light trail along the path, lights moonlets and portal rims it passes ----------
  var WK = [], wcv = null, wraf = 0;
  function wake(pts, ms) {
    if (!pts || pts.length < 2) return; if (!wcv) { wcv = D.createElement('canvas'); wcv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:8'; D.body.appendChild(wcv); }
    var d = Math.min(2, W.devicePixelRatio || 1); wcv.width = innerWidth * d; wcv.height = innerHeight * d; wcv.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
    var col = [255, 210, 150]; try { var rk = A.rkSkin ? A.rkSkin() : null; var it = rk && A.by[rk]; if (it && it.c) col = it.c; else { var p0 = (getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb') || '').split(',').map(parseFloat); if (p0.length >= 3 && p0[0] === p0[0]) col = p0; } } catch (e) {}
    WK.push({ pts: pts.map(function (p) { return { x: p.x, y: p.y }; }), t0: performance.now(), ms: ms || 1400, col: col }); if (WK.length > 3) WK.shift(); if (!wraf) wraf = requestAnimationFrame(wstep);
  }
  function wstep(now) {
    wraf = 0; var x = wcv.getContext('2d'); x.clearRect(0, 0, innerWidth, innerHeight); var els = D.querySelectorAll('.r270-ml,#r312Po'), live = false;
    WK = WK.filter(function (w) {
      var u = (now - w.t0) / w.ms; if (u >= 1) return false; live = true; var n = w.pts.length, head = Math.min(n - 1, Math.floor(u * 1.6 * n)), tail = Math.max(0, head - Math.floor(n * 0.45)), c = w.col, i;
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (i = tail + 1; i <= head; i++) { var a = (1 - u) * (i - tail) / (head - tail + 1); x.strokeStyle = rgba(c, 0.55 * a); x.lineWidth = 2 + 5 * a; x.beginPath(); x.moveTo(w.pts[i - 1].x, w.pts[i - 1].y); x.lineTo(w.pts[i].x, w.pts[i].y); x.stroke(); }
      var hp = w.pts[head]; els.forEach && els.forEach(function (el) { var r = el.getBoundingClientRect(); if (!r.width) return; var cx = r.left + r.width / 2, cy = r.top + r.height / 2, dd = Math.hypot(cx - hp.x, cy - hp.y); if (dd < 90) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(14, r.width * 0.9)); g.addColorStop(0, rgba(c, 0.5 * (1 - dd / 90) * (1 - u))); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, Math.max(14, r.width * 0.9), 0, TAU); x.fill(); } });
      x.restore(); return true;
    });
    if (live) wraf = requestAnimationFrame(wstep); else x.clearRect(0, 0, innerWidth, innerHeight);
  }
  // ---------- skill facts (controls and cancel, 197 / 247) ----------
  var CTL = {
    a1: 'Throw the asteroid hard at the moon. Nothing to cancel.', a2: 'Throw hard at the moon. Copies fade by themselves.', a3: 'Copies that touch the moon break. Nothing to cancel.', a4: 'PC: hold on empty page, release. Phone: hold, release. Move away before releasing to cancel.', a5: 'Hold the asteroid and pull to aim. Let go of the slingshot far from the asteroid to cancel.', a6: 'PC: hold the Magnet key (default Alt, change it below) and move the mouse. Release the key to stop. No phone control.', a7: 'Automatic with every throw.',
    r1: 'Automatic after a launch. III: draw a path within 4 s (finger or mouse), lift to start.', r2: 'Tap or click within 3 s of a launch.', r3: 'Tap the docked rocket (12 s). II/III: pull back and release; release near the dock to cancel.', r4: 'Automatic at every launch.', r5: 'Automatic at every launch.', r6: 'Tap the flag. Flag leaves after 14 s.',
    m1: 'Automatic. Pinned moonlets cannot be dragged.', m2: 'Automatic.', m3: 'Hold a still finger or mouse on empty page. Move or lift to stop.', m4: 'Button in the tools. Tap again to cancel the aim.', m5: 'Button, then draw a loop. Lift with no loop to cancel.', m6: 'Automatic when a flying asteroid meets an orbiting moonlet.',
    p1: 'PC: right click = orange, Shift + right click = blue, Alt + left click = alternate. Phone: tap, alternating. Q or the small icon turns the gun on/off.', p2: 'Automatic when something crosses a portal.', p3: 'Place ends in different sections.', p4: 'Double-click a portal. Storm ends by itself after 10 s.', p5: 'Automatic at an exit.', p6: 'Automatic: portals stay.', p7: 'Automatic with enough pairs.', p8: 'Place a portal on the moon or a moonlet.', p9: 'Shoot the same place 5 times.', p10: 'Automatic.', p11: 'Place one end only.',
    e1: 'Passive.', e2: 'Passive (shop prices).', e3: 'Passive (shop Undo).', e4: 'Shop > Forge.', e5: 'Shop > weekly deal > Reroll.', e6: 'Shop item > Layaway.', f1: 'Passive.', f2: 'Collection tab.', f3: 'Passive.', f4: 'Collection tab.', f5: 'Passive.', f6: 'Collection tab > View card.'
  };
  var COMBO = { a1: 'Works with every other asteroid skill (copies of pieces can shatter).', p2: 'Needs Portal gun (p1) for a pair.', p7: 'Needs Portal gun (p1) and Stable portals (p6) for several pairs.', p8: 'Needs Portal gun (p1).', p9: 'Needs Portal gun (p1).', r6: 'Level III opens a portal: needs nothing else.', m5: 'Works with Moonlet fling (m4).', m6: 'Works with Split / Multiply copies.' };
  // ---------- practice / demo canvas: everything is drawn on its own canvas from the equipped looks; nothing is written ----------
  var DM = { open: 0, skill: 'a1', lvl: 1, T: 0, two: '', t0: 0, raf: 0, eng: null, trail: [] };
  function item(slot, fb) { var id = ''; try { id = (W.hubR312 && W.hubR312.eqId(slot)) || fb; } catch (e) { id = fb; } return A.by[id] || (W.hubR312 && W.hubR312.byId[id]) || A.by[fb]; }
  function pAst(x, cx, cy, r, t, rot) { var it = item('ast', 'def_ast'); try { A.paint(x, it, cx, cy, r, t, { rot: rot || 0, T: 0 }); } catch (e) {} }
  function pMl(x, cx, cy, r, t) { var it = item('mlt', 'def_mlt'); try { A.paint(x, it, cx, cy, r, t, { T: DM.T }); } catch (e) {} }
  function pRk(x, cx, cy, ang, s, t) { var it = item('liv', 'def_liv'); try { x.save(); x.translate(cx, cy); x.rotate(ang + Math.PI / 2); A.paint(x, it, 0, 0, s, t, { rot: 0, T: DM.T }); x.restore(); } catch (e) { x.restore(); } }
  function pPo(x, cx, cy, ang, c, t, L) { var id = ''; try { id = A.gateSkin && A.gateSkin() || 'def_gate'; } catch (e) { id = 'def_gate'; } try { x.save(); x.translate(cx, cy); x.rotate(ang); A.portal(x, id, L || 26, 8, t, 1, 1, cx * 0.01, c, 0, null, DM.T); x.restore(); } catch (e) { x.restore(); } }
  var OR = [255, 140, 40], BL = [70, 160, 255];
  function lnk(x, a, b, c, al) { x.strokeStyle = rgba(c, al); x.lineWidth = 1.2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  function lab(x, s, X, Y, c) { x.fillStyle = c || 'rgba(255,255,255,.78)'; x.font = '600 10px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText(s, X, Y); }
  function dash(x, pts, c, al) { x.save(); x.setLineDash([4, 4]); x.strokeStyle = rgba(c, al); x.lineWidth = 1.2; x.beginPath(); pts.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); x.restore(); }
  function stage(x, w, h, u, ctx) {   // moon + 4 moonlets common to all demos
    var mx = w * 0.5, my = h * 0.56, R = Math.min(w, h) * 0.17; x.save(); var g = x.createRadialGradient(mx - R * 0.3, my - R * 0.3, R * 0.1, mx, my, R); g.addColorStop(0, '#d8dbe6'); g.addColorStop(1, '#3a3d4a'); x.fillStyle = g; x.beginPath(); x.arc(mx, my, R, 0, TAU); x.fill(); x.restore();
    var ml = []; for (var i = 0; i < 4; i++) { var a = u * 0.6 + i * 1.57, X = mx + Math.cos(a) * R * 2.1, Y = my + Math.sin(a) * R * 1.4; ml.push([X, Y]); if (!ctx || !ctx.noMl) pMl(x, X, Y, R * 0.28, u); }
    return { mx: mx, my: my, R: R, ml: ml };
  }
  var DEMO = {
    a1: function (x, w, h, u, L, s) { var n = L + 1, p = Math.min(1, u / 1.3), X = w * 0.12 + (s.mx - s.R - w * 0.12) * p; if (u < 1.3) pAst(x, X, s.my - 4, s.R * 0.4, u, u * 3); else { var q = u - 1.3; for (var i = 0; i < n; i++) { var a = Math.PI + (i - (n - 1) / 2) * 0.6; pAst(x, s.mx - s.R - 6 + Math.cos(a) * q * 70 * -1 * -1, s.my - 4 + Math.sin(a) * q * 70, s.R * 0.27, u, q * 3 + i); } lab(x, n + ' pieces', w / 2, h - 8); } },
    a2: function (x, w, h, u, L, s) { var n = [3, 5, 8][L - 1], o = Math.min(1, u / 0.6); pAst(x, w * 0.2, s.my, s.R * 0.4, u, u); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.2; x.beginPath(); x.arc(w * 0.2, s.my, s.R * 0.55, 0, TAU); x.stroke(); for (var i = 0; i < n; i++) { var a = (L === 3 && u < 1.6 ? u * 2.4 : 0) + i / n * TAU, rr = L === 3 && u < 1.6 ? 34 : 34 + (u - (L === 3 ? 1.6 : 0.6)) * 55 * (0.5 + 0.1 * i); if (u > 0.6) pAst(x, w * 0.2 + Math.cos(a) * rr + (u > 1.6 ? (u - 1.6) * 60 : 0), s.my + Math.sin(a) * rr, s.R * 0.26, u, u + i); } lab(x, n + ' copies, original ringed', w / 2, h - 8); },
    a3: function (x, w, h, u, L, s) { var hit = 1.2, X = w * 0.15 + (s.mx - s.R - w * 0.15 - 8) * Math.min(1, u / hit); if (u < hit) pAst(x, X, s.my, s.R * 0.3, u, u * 3); else { var q = u - hit, n = 6 + L * 2; for (var i = 0; i < n; i++) { var a = i / n * TAU + 0.3, r2 = q * 60; var sx = s.mx - s.R - 8 + Math.cos(a) * r2, sy = s.my + Math.sin(a) * r2; if (L >= 2) { x.fillStyle = 'rgba(255,150,60,.35)'; x.beginPath(); x.arc(sx - Math.cos(a) * 8, sy - Math.sin(a) * 8, 3, 0, TAU); x.fill(); } pAst(x, sx, sy, s.R * (L >= 3 && q > 0.9 ? 0.1 : 0.15), u, i + q * 4); } } lab(x, L >= 3 ? 'shards break once more' : L >= 2 ? 'shards burn a fire line' : 'shards', w / 2, h - 8); },
    a4: function (x, w, h, u, L, s) { var pts = L >= 3 ? [[w * 0.25, h * 0.7], [w * 0.5, h * 0.8], [w * 0.75, h * 0.7]] : [[w * 0.5, h * 0.78]]; pts.forEach(function (p, i) { x.strokeStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(p[0], p[1], 10, 0, TAU); x.stroke(); if (L >= 3) lab(x, '' + (i + 1), p[0], p[1] + 3); var st = u - i * 0.9; if (st > 0) { var n = L >= 2 ? 7 : 4; for (var k = 0; k < n; k++) { var q = Math.min(1, st / 0.7), X = p[0] + (k - n / 2) * 8, Y = -10 + (p[1] + 0) * q - k * 6; if (q < 1) pAst(x, X, Y, s.R * 0.1 + 2, u, k); else { x.strokeStyle = 'rgba(255,200,120,' + (1 - Math.min(1, (st - 0.7) / 0.6)) + ')'; x.beginPath(); x.arc(X, p[1], (st - 0.7) * 16, 0, TAU); x.stroke(); } } } }); lab(x, L >= 3 ? 'chained showers in order' : L >= 2 ? 'bigger shower' : 'meteor shower', w / 2, h - 8); },
    a5: function (x, w, h, u, L, s) { var X = w * 0.15, Y = h * 0.8, pts = [[X, Y]], vx = 1, vy = -0.8, px = X, py = Y; for (var b = 0; b <= L; b++) { var tx = vx > 0 ? w - 8 : 8, ty = vy > 0 ? h - 8 : 8, tt = Math.min((tx - px) / vx, (ty - py) / vy); px += vx * tt * (b === L ? 0.6 : 1); py += vy * tt * (b === L ? 0.6 : 1); pts.push([px, py]); if (b < L) { if (Math.abs(px - tx) < 1) vx = -vx; else vy = -vy; } } var f = Math.min(1, u / 1.2); var tot = pts.length - 1, k = f * tot; dash(x, pts.slice(0, Math.floor(k) + 2), [255, 255, 255], 0.8); pts.forEach(function (p, i) { if (i > 0 && i <= k) { x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(p[0], p[1], 3, 0, TAU); x.fill(); if (i < tot) lab(x, 'bounce ' + i, p[0], p[1] - 6); } }); pAst(x, X, Y, s.R * 0.3, u, u); lab(x, L >= 3 ? '3 bounces, time slows' : L + ' bounce' + (L > 1 ? 's' : ''), w / 2, h - 8); },
    a6: function (x, w, h, u, L, s) { var cx = w * 0.5 + Math.cos(u) * 20, cy = h * 0.3; x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(cx, cy, 52, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 3, 0, TAU); x.fill(); var a = L >= 2 ? u * 3 : 0, r = Math.max(8, 48 - u * 14), ax = cx + Math.cos(a) * r, ay = cy + Math.sin(a) * r + (L < 2 ? 40 * Math.max(0, 1 - u) : 0); if (u < 3) { dash(x, [[w * 0.2, h * 0.85], [ax, ay]], [255, 255, 255], 0.5); pAst(x, ax, ay, s.R * 0.3, u, u); } else if (L >= 3) { var q = u - 3; pAst(x, ax + q * 90, ay + q * 40, s.R * 0.3, u, u); dash(x, [[ax, ay], [ax + 90, ay + 40]], [255, 220, 120], 0.8); lab(x, 'release fling', w / 2, h - 8); } else pAst(x, ax, ay, s.R * 0.3, u, u); lab(x, 'Magnet key: ' + MODS[key('mag')], w / 2, 12); },
    a7: function (x, w, h, u, L, s) { var X = w * 0.2 + u * 50, Y = h * 0.78 - Math.sin(u) * 20; pAst(x, X, Y, s.R * 0.3, u, u); var n = L >= 3 ? 2 : 1; for (var i = 0; i < n; i++) { var tx = w - X + i * 14, ty = Y - 28 - i * 26; pAst(x, tx, ty, s.R * 0.26, u, -u); } if (L >= 2) dash(x, [[X, Y], [w - X, Y - 28]], [255, 255, 255], 0.6); lab(x, L >= 3 ? 'two twins' : L >= 2 ? 'twin aims and swaps' : 'mirrored twin', w / 2, h - 8); },
    r1: function (x, w, h, u, L, s) { var t = (u * 0.5) % 1, ang = t * TAU, rx = s.R * 2.2, ry = s.R * 1.3, X, Y, dx, dy; if (L >= 2 && u > 2) { X = s.mx + Math.sin(ang) * rx; Y = s.my + Math.sin(ang * 2) * ry * 0.7; dx = Math.cos(ang) * rx; dy = Math.cos(ang * 2) * ry * 1.4; } else { X = s.mx + Math.cos(ang) * rx; Y = s.my + Math.sin(ang) * ry; dx = -Math.sin(ang) * rx; dy = Math.cos(ang) * ry; } for (var i = 12; i >= 1; i--) { var q = ang - i * 0.08, tx = L >= 2 && u > 2 ? s.mx + Math.sin(q) * rx : s.mx + Math.cos(q) * rx, ty = L >= 2 && u > 2 ? s.my + Math.sin(q * 2) * ry * 0.7 : s.my + Math.sin(q) * ry; x.fillStyle = 'rgba(255,200,140,' + (0.3 - i * 0.02) + ')'; x.beginPath(); x.arc(tx, ty, 3, 0, TAU); x.fill(); } pRk(x, X, Y, Math.atan2(dy, dx), s.R * 0.5, u); lab(x, L >= 3 ? 'drawn route supported' : L >= 2 ? 'figure-eight + comet arc' : 'loop', w / 2, h - 8); },
    r2: function (x, w, h, u, L, s) { var X = w * 0.2 + u * 50, Y = h * 0.8 - u * 30; pRk(x, X, Y, -0.5, s.R * 0.5, u); var q = (u % 2) / 2; x.strokeStyle = 'rgba(255,220,160,' + (1 - q) + ')'; x.lineWidth = 2; x.beginPath(); x.arc(X + 8, Y + 14, 8 + q * 40, 0, TAU); x.stroke(); if (L >= 3) { for (var i = 0; i < 18; i++) { var k = i / 18; x.fillStyle = 'rgba(255,215,150,' + (0.5 * (1 - k)) + ')'; x.beginPath(); x.arc(X - k * 70, Y + k * 40, 4 * (1 - k) + 1, 0, TAU); x.fill(); } } lab(x, L >= 3 ? 'boost wake lights nearby objects' : L >= 2 ? 'boost knocks the asteroid' : 'boost ring', w / 2, h - 8); },
    r3: function (x, w, h, u, L, s) { var a = -0.9, X = s.mx + Math.cos(a) * (s.R + 6), Y = s.my + Math.sin(a) * (s.R + 6); pRk(x, X, Y, a, s.R * 0.34, u); if (L >= 2) { var pl = 0.5 + 0.5 * Math.sin(u * 2); dash(x, [[X, Y], [X - 30 * pl, Y + 40 * pl]], [255, 255, 255], 0.8); lab(x, 'pull back + release', w / 2, h - 8); } else lab(x, 'tap to launch a loop', w / 2, h - 8); if (L >= 3) { pAst(x, X + 16, Y - 10, s.R * 0.2, u, u); dash(x, [[X, Y], [X + 16, Y - 10]], [255, 220, 120], 0.9); } },
    r4: function (x, w, h, u, L, s) { var n = L === 1 ? 1 : 3, bx = w * 0.2 + u * 50, by = h * 0.75 - u * 20; pRk(x, bx, by, -0.45, s.R * 0.5, u); for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) * 22; pRk(x, bx - 22 + o * 0.3, by + 26 + Math.abs(o) * 0.6 + (n === 1 ? 4 : 0), -0.45, s.R * 0.28, u); } if (L >= 3 && u > 1.5) s.ml.forEach(function (m, i) { var q = Math.min(1, (u - 1.5) * 0.7); lnk(x, [bx, by], [bx + (m[0] - bx) * q, by + (m[1] - by) * q], [255, 220, 140], 0.7); }); lab(x, L >= 3 ? 'formation + missiles at moonlets' : L >= 2 ? '3 in formation' : '1 wingman', w / 2, h - 8); },
    r5: function (x, w, h, u, L, s) { var n = [2, 4, 8][L - 1], bx = w * 0.18, by = h * 0.78; pRk(x, bx, by, -0.6, s.R * 0.45, u); for (var i = 0; i < n; i++) { var a = -0.6 + (i - (n - 1) / 2) * 0.3, q = Math.min(1, Math.max(0, (u - i * 0.1) / 1.4)), tx = s.mx - s.R * 0.8 + (i % 2) * 6, ty = s.my + (i - n / 2) * 4, mx = bx + (tx - bx) * q + Math.sin(q * 3 + i) * 10 * (1 - q), my = by + (ty - by) * q - Math.sin(q * 3.14) * 40; x.fillStyle = '#ffd7a0'; x.beginPath(); x.arc(mx, my, 2.4, 0, TAU); x.fill(); } lab(x, n + ' homing missiles', w / 2, h - 8); },
    r6: function (x, w, h, u, L, s) { var a = -Math.PI / 2 + 0.3, X = s.mx + Math.cos(a) * s.R, Y = s.my + Math.sin(a) * s.R; x.strokeStyle = '#ddd'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 3, Y - 28); x.stroke(); x.fillStyle = 'rgba(255,170,120,.9)'; x.beginPath(); x.moveTo(X + 3, Y - 28); x.lineTo(X + 24, Y - 22 + Math.sin(u * 4) * 2); x.lineTo(X + 3, Y - 14); x.fill(); if (L >= 2) { var q = (u % 1.6) / 1.6; x.strokeStyle = 'rgba(255,200,120,' + (1 - q) + ')'; x.beginPath(); x.arc(X, Y, q * 60, 0, TAU); x.stroke(); } if (L >= 3) { pPo(x, X + 46, Y - 20, -0.4, OR, u, 18); pPo(x, w * 0.8, h * 0.8, 1.2, BL, u, 18); } lab(x, L >= 3 ? 'tap: pulse + portal' : L >= 2 ? 'tap: meteor pulse' : 'flag on the moon', w / 2, h - 8); },
    m1: function (x, w, h, u, L, s) { var n = L === 1 ? 1 : L === 2 ? 3 : 4; s.ml.forEach(function (m, i) { if (i < n) { x.strokeStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(m[0], m[1], s.R * 0.4, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(m[0], m[1] - s.R * 0.4, 2, 0, TAU); x.fill(); } }); lab(x, 'pinned: ' + (L === 3 ? 'all' : n), w / 2, h - 8); },
    m2: function (x, w, h, u, L, s) { var m = s.ml, i; for (i = 0; i < 4; i++) { var j = (i + 1) % 4; if (L < 3 && j === 0) continue; lnk(x, m[i], m[j], [190, 170, 255], L >= 3 ? 0.9 : 0.6); } var q = (u * 0.6) % 1, k = Math.floor(u * 0.6) % 3, a = m[k], b = m[k + 1]; x.fillStyle = '#fff'; x.beginPath(); x.arc(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 3, 0, TAU); x.fill(); if (L >= 2) { x.strokeStyle = 'rgba(190,170,255,' + (1 - q) + ')'; x.beginPath(); x.arc(a[0], a[1], q * 26, 0, TAU); x.stroke(); } lab(x, L >= 3 ? 'closed cage' : L >= 2 ? 'ring pulses' : 'pulse along lines', w / 2, h - 8); },
    m3: function (x, w, h, u, L, s) { var cx = w * 0.3, cy = h * 0.35, r = L >= 3 ? 72 : 52; x.strokeStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 3, 0, TAU); x.fill(); var p = Math.min(1, u / 2), ax = w * 0.75 + (cx - w * 0.75) * p + 30 * (1 - p), ay = h * 0.75 + (cy - h * 0.75) * p; if (u < 2.4) { dash(x, [[cx, cy], [ax, ay]], [255, 255, 255], 0.5); pAst(x, ax, ay, s.R * 0.3, u, u); } else if (L >= 2) { var q = u - 2.4; pAst(x, ax + q * 60, ay + q * 30, s.R * 0.3, u, u); lab(x, 'release: push away', w / 2, h - 8); } else pAst(x, ax, ay, s.R * 0.3, u, u); },
    m4: function (x, w, h, u, L, s) { var n = L === 1 ? 1 : L === 2 ? 2 : 4, q = Math.min(1, (u % 2.2) / 1.2); s.ml.forEach(function (m, i) { if (i < n) { var X = m[0] + (s.mx - m[0]) * q * 0.75, Y = m[1] + (s.my - m[1]) * q * 0.75; dash(x, [m, [s.mx, s.my]], [190, 170, 255], 0.35); pMl(x, X, Y, s.R * 0.28, u); } }); lab(x, 'fling ' + (L === 3 ? 'all' : n), w / 2, h - 8); },
    m5: function (x, w, h, u, L, s) { var q = Math.min(1, u / 1.3), cx = s.mx, cy = s.my, rr = s.R * 2.8; x.strokeStyle = 'rgba(190,170,255,.9)'; x.lineWidth = 1.6; x.beginPath(); for (var i = 0; i <= q * 40; i++) { var a = i / 40 * TAU; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.65); } x.stroke(); var n = L === 1 ? 1 : L === 2 ? 3 : 4; if (q >= 1) s.ml.forEach(function (m, i) { if (i < n) { x.strokeStyle = '#fff'; x.beginPath(); x.arc(m[0], m[1], s.R * 0.42, 0, TAU); x.stroke(); } }); lab(x, 'lasso ' + (L === 3 ? 'all' : n), w / 2, h - 8); },
    m6: function (x, w, h, u, L, s) { var m = s.ml[0], q = Math.min(1, u / 1.2), X = m[0] - 70 * (1 - q), Y = m[1] - 50 * (1 - q); if (q < 1) { pAst(x, X, Y, s.R * 0.3, u, u); } else { var r = u - 1.2; pAst(x, m[0] + r * 60 * (1 + 0.25 * (L >= 2 ? 1 : 0)), m[1] - r * 70, s.R * 0.3, u, u); for (var i = 0; i < (L >= 3 ? 8 : 3); i++) { var a = i * 0.8; x.fillStyle = L >= 3 ? 'rgba(255,170,70,' + (1 - Math.min(1, r)) + ')' : 'rgba(255,255,255,' + (1 - Math.min(1, r)) + ')'; x.beginPath(); x.arc(m[0] + Math.cos(a) * r * 22, m[1] + Math.sin(a) * r * 22, 2, 0, TAU); x.fill(); } } lab(x, L >= 3 ? 'reflect with fire and sparks' : L >= 2 ? 'reflect 25 % faster' : 'deflect', w / 2, h - 8); },
    p1: function (x, w, h, u, L, s) { pPo(x, w * 0.2, h * 0.5, 0.5, OR, u); pPo(x, w * 0.8, h * 0.5, 2.6, BL, u); if (L >= 2) { pPo(x, w * 0.35, h * 0.25, 0.2, [255, 170, 80], u, 18); pPo(x, w * 0.65, h * 0.25, 2.9, [100, 190, 255], u, 18); } var q = (u * 0.5) % 1; pAst(x, w * 0.2 + (w * 0.6) * q, h * 0.5, s.R * 0.25, u, u); lab(x, L >= 3 ? '5 pairs' : L >= 2 ? '2 pairs' : '1 pair', w / 2, h - 8); },
    p2: function (x, w, h, u, L, s) { pPo(x, w * 0.25, h * 0.55, 0, OR, u); pPo(x, w * 0.75, h * 0.35, Math.PI, BL, u); var q = (u * 0.45) % 1, X = w * 0.25 + (q < 0.5 ? q * 2 * -1 * 0 + q * 60 : 0); if (q < 0.5) { var a = q * 2; var X1 = w * 0.1 + a * (w * 0.15), Y1 = h * 0.55; (L >= 2 && u % 2 > 1 ? pRk : pAst)(x, X1, Y1, L >= 2 && u % 2 > 1 ? 0 : s.R * 0.25, L >= 2 && u % 2 > 1 ? s.R * 0.35 : u, u); } else { var b = (q - 0.5) * 2; (L >= 2 && u % 2 > 1 ? pRk : pAst)(x, w * 0.75 + b * 50, h * 0.35 - b * 10, L >= 2 && u % 2 > 1 ? 0 : s.R * 0.25, L >= 2 && u % 2 > 1 ? s.R * 0.35 : u, u); } lab(x, L >= 3 ? 'speed kept' : L >= 2 ? 'rockets and moonlets too' : 'asteroid passes', w / 2, h - 8); },
    p3: function (x, w, h, u, L, s) { x.strokeStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(w / 2, 8); x.lineTo(w / 2, h - 18); x.stroke(); lab(x, 'section A', w * 0.25, 14); lab(x, 'section B', w * 0.75, 14); pPo(x, w * 0.3, h * 0.55, 0, OR, u); pPo(x, w * 0.7, h * 0.55, Math.PI, BL, u); lab(x, L >= 3 ? 'pairs kept between visits' : L >= 2 ? 'both directions' : 'ends belong to sections', w / 2, h - 6); },
    p4: function (x, w, h, u, L, s) { var n = L >= 2 ? 5 : 3; for (var i = 0; i < n; i++) { var a = i * 2.1 + 0.4, X = w * (0.15 + 0.7 * ((i * 0.37) % 1)), Y = h * (0.25 + 0.5 * ((i * 0.61) % 1)), life = (u * 0.7 + i * 0.2) % 1; x.save(); x.globalAlpha = Math.sin(life * Math.PI); pPo(x, X, Y, a, i % 2 ? BL : OR, u, 16); x.restore(); } lab(x, 'storm: random exits for 10 s', w / 2, h - 8); },
    p5: function (x, w, h, u, L, s) { pPo(x, w * 0.5, h * 0.7, -Math.PI / 2, OR, u, 24); var n = [6, 8, 8][L - 1]; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.28, r = ((u * 0.9 + i * 0.1) % 1) * 90; if (L === 1) { x.fillStyle = '#ffd7a0'; x.beginPath(); x.arc(w * 0.5 + Math.cos(a) * r, h * 0.7 + Math.sin(a) * r, 2, 0, TAU); x.fill(); } else pAst(x, w * 0.5 + Math.cos(a) * r, h * 0.7 + Math.sin(a) * r, L === 2 ? 4 : 6, u, i + r * 0.05); } lab(x, ['sparks', 'rocks', 'meteors'][L - 1] + ' from the exit', w / 2, h - 6); },
    p6: function (x, w, h, u, L, s) { var n = L + 1; for (var i = 0; i < n; i++) { var Y = h * (0.2 + 0.6 * i / Math.max(1, n - 1)) , c = [OR, BL][0]; pPo(x, w * 0.25, Y, 0.1, OR, u, 16); pPo(x, w * 0.75, Y, Math.PI, BL, u, 16); lab(x, '#' + (i + 1), w * 0.5, Y + 3); } lab(x, 'room for ' + n + ' pairs, kept after reload', w / 2, h - 6); },
    p7: function (x, w, h, u, L, s) { var P = [[w * 0.2, h * 0.3], [w * 0.5, h * 0.3], [w * 0.8, h * 0.3], [w * 0.5, h * 0.75]]; P.forEach(function (p, i) { pPo(x, p[0], p[1], i % 2 ? 2.6 : 0.5, i % 2 ? BL : OR, u, 14); lab(x, '' + (i + 1), p[0], p[1] + 24); }); var n = L === 1 ? 2 : 4, k = Math.floor(u * 0.9) % n, q = (u * 0.9) % 1, a = P[k], b = P[(k + 1) % n]; pAst(x, a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 5, u, u); if (L >= 3) dash(x, [P[3], P[0]], [255, 255, 255], 0.5); lab(x, L >= 3 ? 'loop: comes out where it began' : L >= 2 ? 'through every pair' : 'into the next pair', w / 2, h - 6); },
    p8: function (x, w, h, u, L, s) { x.save(); x.translate(s.mx, s.my); var q = Math.min(1, u / 0.7); x.strokeStyle = rgba(OR, 0.9); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, (s.R * 1.35) * q, 0, TAU); x.stroke(); x.strokeStyle = rgba(BL, 0.6); x.beginPath(); x.arc(0, 0, s.R * 1.6 * q, 0, TAU); x.stroke(); x.restore(); if (L >= 2) for (var i = 0; i < 6; i++) { var a = -1.2 + i * 0.35, r = ((u + i * 0.1) % 1) * 70; pAst(x, s.mx + Math.cos(a) * (s.R * 1.4 + r), s.my + Math.sin(a) * (s.R * 1.4 + r), 4, u, i); } if (L >= 3) dash(x, [[w * 0.9, h * 0.2], [s.mx + s.R, s.my - 6]], [255, 255, 255], 0.6); lab(x, 'ring around the moon', w / 2, h - 8); },
    p9: function (x, w, h, u, L, s) { var T0 = L >= 3 ? 4.5 : 3.2, ph = u % (T0 + 1.2), cx = w * 0.5, cy = h * 0.5; if (ph < T0) { var q = ph / T0, R = 24 * (1 - q * 0.85); x.strokeStyle = rgba(OR, 0.9); x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, Math.max(3, R), 0, TAU); x.stroke(); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, Math.max(2, R * 0.6), 0, TAU); x.fill(); for (var i = 0; i < 6; i++) { var a = i * 1.05 + u, r = 70 * (1 - ((u * 0.5 + i / 6) % 1)); pAst(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, u, i); } lab(x, 'pulling in', w / 2, h - 8); } else if (L >= 2) { var b = (ph - T0) / 1.2; x.strokeStyle = 'rgba(255,230,180,' + (1 - b) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, b * 80, 0, TAU); x.stroke(); for (var j = 0; j < 8; j++) { var a2 = j * 0.785; pAst(x, cx + Math.cos(a2) * b * 90, cy + Math.sin(a2) * b * 90, 4, u, j); } lab(x, 'final burst', w / 2, h - 8); } },
    p10: function (x, w, h, u, L, s) { pPo(x, w * 0.3, h * 0.5, 0, OR, u); pPo(x, w * 0.7, h * 0.5, Math.PI, BL, u); var q = (u * 0.5) % 1, sp = L >= 2 ? 1.15 : 1; if (q < 0.5) pAst(x, w * 0.1 + q * 2 * w * 0.2, h * 0.5, 5, u, u); else pAst(x, w * 0.7 - (q - 0.5) * 2 * w * 0.2 * sp, h * 0.5 + 2, 5, u, u); dash(x, [[w * 0.1, h * 0.75], [w * 0.3, h * 0.75]], OR, 0.8); dash(x, [[w * 0.7, h * 0.75], [w * 0.5, h * 0.75]], BL, 0.8); lab(x, 'in', w * 0.2, h * 0.72); lab(x, 'out (back the way it came)', w * 0.6, h * 0.72); },
    p11: function (x, w, h, u, L, s) { pPo(x, w * 0.5, h * 0.55, 0, OR, u, 34); var q = (u * 0.6) % 1, ang = L >= 2 ? 0.5 : 0; if (q < 0.5) pAst(x, w * 0.2 + q * 2 * (w * 0.3), h * 0.25 + q * 2 * (h * 0.3), 5, u, u); else { var b = (q - 0.5) * 2; pAst(x, w * 0.5 + b * 70, h * 0.55 - b * 70, 5, u, u); x.fillStyle = 'rgba(255,255,255,' + (1 - b) + ')'; x.beginPath(); x.arc(w * 0.5, h * 0.55, 5 * (1 - b) + 2, 0, TAU); x.fill(); } lab(x, 'unpaired end bounces bodies back', w / 2, h - 8); }
  };
  function infoPanel(x, w, h, id, L, u) {
    var t = W.hubR312, lines = [];
    try { if (id === 'e1') lines = ['Crate luck: +' + [1, 1.5, 2][L - 1] + ' % luck at this level', 'Applied by the crate code at opening time.']; else if (id === 'e2') lines = ['Theme prices: ' + [5, 8, 10][L - 1] + ' % cheaper', 'Real prices are shown in the shop when you buy.']; else if (id === 'e3') lines = ['Undo window: ' + ['30 min', '2 h', '1 day'][L - 1], 'Real expiry per purchase is shown in the shop.']; else if (id === 'e4') lines = ['Shard forge, level ' + L, 'Cost goes down with each level (see the shop).']; else if (id === 'e5') lines = ['Reroll the weekly deal ' + L + ' time' + (L > 1 ? 's' : '')]; else if (id === 'e6') lines = ['Layaway: hold a price ' + [3, 7, 14][L - 1] + ' days']; else if (id === 'f1') lines = ['Ability slots: +' + L]; else if (id === 'f2') lines = ['Trophy shelf shows ' + [3, 6, 9][L - 1] + ' items']; else if (id === 'f3') lines = ['One slot per ' + [10, 7, 5][L - 1] + ' owned items (max 6 slots)']; else if (id === 'f4') lines = ['Loadouts: ' + [2, 4, 6][L - 1]]; else if (id === 'f5') lines = ['Set bonus ' + L + ' of 3']; else if (id === 'f6') lines = ['Showcase card' + (L >= 2 ? ' shimmers' : '') + (L >= 3 ? ', saves as image' : '')]; } catch (e) {}
    x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 12px system-ui,sans-serif'; x.textAlign = 'center'; lines.forEach(function (s, i) { x.fillText(s, w / 2, h * 0.4 + i * 18); });
    var it = item('ast', 'def_ast'); pAst(x, w / 2, h * 0.75, 20, u, u);
  }
  function drawDemo(now) {
    var cv = D.getElementById('r355Cv'); if (!cv || !DM.open) { DM.raf = 0; return; } var x = cv.getContext('2d'), w = cv.width, h = cv.height, u = Math.max(0, (now - DM.t0) / 1000);
    x.clearRect(0, 0, w, h); x.fillStyle = '#04040a'; x.fillRect(0, 0, w, h); for (var i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.15 + 0.4 * ((i * 37) % 10) / 10) + ')'; x.fillRect((i * 97) % w, (i * 53) % h, 1.2, 1.2); }
    var id = DM.skill, fn = DEMO[id], L = DM.lvl, s;
    if (fn) { s = stage(x, w, h, u, { noMl: false }); fn(x, w, h, u % 6, L, s); if (DM.two && DEMO[DM.two] && DM.two !== id) { x.save(); x.globalAlpha = 0.85; var s2 = { mx: s.mx, my: s.my, R: s.R, ml: s.ml }; DEMO[DM.two](x, w, h, (u + 1) % 6, DM.lvl2 || 1, s2); x.restore(); lab(x, 'with ' + (tree().byId[DM.two] || {}).n, w / 2, 24, 'rgba(255,220,140,.9)'); } }
    else infoPanel(x, w, h, id, L, u);
    // tier parts on the demo asteroid position (T0 none)
    DM.raf = requestAnimationFrame(drawDemo);
  }
  function overlay(id) {
    if (D.getElementById('r355Pr')) close(); var n = tree().byId[id]; DM.skill = id; DM.open = 1; DM.t0 = performance.now(); var ph = innerWidth <= 820;
    var o = D.createElement('div'); o.id = 'r355Pr'; o.className = 'r355-pr'; var cw = Math.min(560, innerWidth - 24), ch = ph ? 300 : 340;
    var lv = rawLv(id) || 0; o.innerHTML = '<div class="r355-card r118-box"><div class="r355-h"><b>Practice: ' + esc(n.n) + '</b><button class="r312-b" data-r355="close" aria-label="Close practice">Close</button></div><canvas id="r355Cv" width="' + cw + '" height="' + ch + '" style="width:' + cw + 'px;height:' + ch + 'px"></canvas><div class="r355-row"><span>Level</span>' + [1, 2, 3].map(function (l) { return '<button class="r312-b' + (DM.lvl === l ? ' on' : '') + '" data-r355="lv' + l + '">' + ['I', 'II', 'III'][l - 1] + (lv >= l ? ' ✓' : '') + '</button>'; }).join('') + '<span>Tier</span><select data-r355="tier" aria-label="Preview tier">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (t) { return '<option value="' + t + '"' + (DM.T === t ? ' selected' : '') + '>T' + t + '</option>'; }).join('') + '</select></div><div class="r355-row"><span>Combine</span><select data-r355="two" aria-label="Second skill"><option value="">none</option>' + tree().nodes.filter(function (q) { return DEMO[q.id] && q.id !== id; }).map(function (q) { return '<option value="' + q.id + '">' + esc(q.n) + '</option>'; }).join('') + '</select><button class="r312-b" data-r355="reset">Reset practice</button></div><p class="r355-n">Practice only: nothing is bought, spent, equipped or saved. It uses your equipped looks.</p></div>';
    D.body.appendChild(o); DM.raf = requestAnimationFrame(drawDemo);
  }
  function close() { DM.open = 0; var o = D.getElementById('r355Pr'); if (o) o.remove(); }
  // ---------- tree panel: guide, switch, overview, history ----------
  function guide(id) {
    var t = tree(), n = t.byId[id], L = rawLv(id) | 0, dis = off(id), h = '<div class="r355-g r118-box" data-r355g="' + id + '">';
    h += '<b>' + esc(n.n) + '</b> · learned layer ' + (L ? ['I', 'II', 'III'][L - 1] : 'none') + (dis ? ' · <em>switched off</em>' : '');
    h += '<p class="r355-c"><b>Controls</b> ' + esc(CTL[id] || '') + '</p>' + (COMBO[id] ? '<p class="r355-c"><b>Works with</b> ' + esc(COMBO[id]) + '</p>' : '');
    if (L) h += '<button class="r312-b" data-r355="tg" data-i="' + id + '">' + (dis ? 'Switch on' : 'Switch off') + '</button> ';
    h += '<button class="r312-b" data-r355="pr" data-i="' + id + '">Practice ' + (DEMO[id] ? '' : '(info)') + '</button>';
    if (id === 'a6') h += '<div class="r355-row"><span>Magnet key</span><select data-r355="kmag" aria-label="Magnet key">' + Object.keys(MODS).map(function (k) { return '<option value="' + k + '"' + (key('mag') === k ? ' selected' : '') + '>' + MODS[k] + '</option>'; }).join('') + '</select></div><p class="r355-c">Portal gun uses Alt + left click. If both use Alt, change the Magnet key.</p>';
    if (L < 3) { var nx = n.d[L], c = t.cost(n, L + 1); h += '<p class="r355-c"><b>Next (' + ['I', 'II', 'III'][L] + ', ' + c + ' sp)</b> ' + esc(nx) + '</p>'; }
    return h + '</div>';
  }
  function overview() {
    var t = tree(), BRS = { ast: 'Asteroid', rkt: 'Rocket', moon: 'Moon', por: 'Portals', eco: 'Economy', col: 'Collection' }, rows = {};
    t.nodes.forEach(function (n) { var L = rawLv(n.id) | 0; (rows[n.br] = rows[n.br] || []).push({ n: n, L: L }); });
    var h = '<div class="r355-ov r118-box"><b>Branch overview</b>';
    Object.keys(rows).forEach(function (b) { var list = rows[b], next = list.filter(function (r) { return r.L < 3 && !t.need(r.n.id); })[0]; h += '<p class="r355-c"><b>' + BRS[b] + '</b> ' + list.map(function (r) { return esc(r.n.n.replace(' (PC)', '')) + ' ' + (r.L || '·') + (off(r.n.id) ? '⏻' : ''); }).join(' · ') + (next ? ' — next: ' + esc(next.n.n) + ' (' + t.cost(next.n, next.L + 1) + ' sp)' : '') + '</p>'; });
    var tot = 0, learned = []; t.nodes.forEach(function (n) { var L = rawLv(n.id) | 0; for (var l = 1; l <= L; l++) tot += t.cost(n, l); if (L) learned.push(n.n + ' ' + ['I', 'II', 'III'][L - 1]); });
    h += '<p class="r355-c"><b>Skill history</b> ' + (learned.length ? esc(learned.join(', ')) : 'nothing learned yet') + '. Points spent on skills: ' + tot + '. Purchase dates were never stored, so none are shown.</p></div>';
    return h;
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r || !tree() || !rawLv) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var sel = (tp.querySelector('[data-i]') || {}).getAttribute ? tp.querySelector('[data-i]').getAttribute('data-i') : ''; if (!sel) return;
    var old = tp.querySelector('.r355-w'); var want = sel + '|' + (rawLv(sel) | 0) + '|' + off(sel) + '|' + key('mag'); if (old && old.getAttribute('data-k') === want) return; if (old) old.remove();
    var w = D.createElement('div'); w.className = 'r355-w'; w.setAttribute('data-k', want); w.innerHTML = guide(sel) + overview(); tp.appendChild(w);
  }
  var mo = null; function watch() { var r = D.getElementById('r312Shop'); if (!r) return; if (mo) mo.disconnect(); var tm = 0; mo = new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 60); }); mo.observe(r, { childList: true, subtree: true }); try { decorate(); } catch (e) {} }
  setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r355) { r.__r355 = 1; watch(); } }, 500);
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r355]'); if (!b) return; var a = b.getAttribute('data-r355'), i = b.getAttribute('data-i');
    if (a === 'tg') { setOff(i, !off(i)); var r = D.getElementById('r312Shop'); if (r) { var k = r.querySelector('.r355-w'); if (k) k.remove(); decorate(); } try { W.hubR312.save && 0; } catch (e2) {} }
    else if (a === 'pr') { overlay(i); } else if (a === 'close') close(); else if (a === 'reset') { DM.t0 = performance.now(); DM.two = ''; var s = D.querySelector('[data-r355=two]'); if (s) s.value = ''; }
    else if (/^lv[123]$/.test(a)) { DM.lvl = +a[2]; D.querySelectorAll('#r355Pr [data-r355^=lv]').forEach(function (q) { q.classList.toggle('on', q === b); }); DM.t0 = performance.now(); }
    e.preventDefault(); e.stopPropagation();
  }, true);
  D.addEventListener('change', function (e) { var s = e.target; var a = s.getAttribute && s.getAttribute('data-r355'); if (!a) return; if (a === 'tier') DM.T = +s.value; else if (a === 'two') DM.two = s.value; else if (a === 'kmag') { setKey('mag', s.value); } });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && DM.open) close(); });
  W.hubR355 = { off: off, setOff: setOff, modOn: modOn, key: key, setKey: setKey, drawPiece: drawPiece, wake: wake, demos: Object.keys(DEMO), open: overlay, close: close, guide: guide, overview: overview, ctl: CTL, version: 1, state: DM, cfg: cfg };
})();

;
// ===== Round 351: shop usability on top of the showroom (script-145). Sorting, empty-filter message with a way back, last category / rarity / selected item per category remembered for the visit, live Daily refresh countdown. Only reads and reorders the existing cards; purchase, equip, prices and ownership are untouched. =====
(function () {
  var W = window, D = document; if (W.hubR351ux) return;
  var SK = 'r351_shop', RO = { c: 0, r: 1, e: 2, l: 3, m: 4 }, busy = false, ov = null, restored = false;
  function H() { return W.hubR312; }
  function ld() { try { return JSON.parse(sessionStorage.getItem(SK) || '{}'); } catch (e) { return {}; } }
  function sv(o) { try { sessionStorage.setItem(SK, JSON.stringify(o)); } catch (e) {} }
  function idOf(c) { var b = c.querySelector('[data-i]'); return b && b.getAttribute('data-i'); }
  function curCat() { var b = ov && ov.querySelector('.r312-cat.on,[data-a="cat"].on'); return b ? b.getAttribute('data-i') : ''; }
  function curRf() { var b = ov && ov.querySelector('.r312-fc.on'); return b ? b.getAttribute('data-i') || '' : ''; }
  function sortCards() {
    var g = ov.querySelector('.r312-g'); if (!g) return; var how = ld().sort || ''; if (!how) return;
    var h = H(), s = h && h.shop ? h.shop() : { own: {} }, by = h && h.byId ? h.byId : {};
    var key = { rarity: function (i) { return RO[i.r] || 0; }, name: function (i) { return String(i.n || '').toLowerCase(); }, price: function (i) { return typeof i.p === 'number' ? i.p : 1e9; }, owned: function (i) { return s.own[i.id] ? 0 : 1; } }[how]; if (!key) return;
    var groups = new Map(); Array.prototype.forEach.call(g.querySelectorAll('.r312-c'), function (c) { var p = c.parentNode; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(c); });   // cards stay inside their own category block
    groups.forEach(function (cards, par) {
      if (cards.length < 2) return; var ix = cards.map(function (c, n) { var i = by[idOf(c)] || {}; return { c: c, k: key(i), n: n }; }); ix.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : a.n - b.n; });
      if (ix.every(function (q, n) { return q.n === n; })) return; var last = cards[cards.length - 1], next = last.nextSibling, fr = D.createDocumentFragment(); ix.forEach(function (q) { fr.appendChild(q.c); }); par.insertBefore(fr, next);
    });
  }
  function addSort() {
    var f = ov.querySelector('.r312-flt'); if (!f || f.querySelector('.r351-sort')) return; var sel = D.createElement('select'); sel.className = 'r351-sort'; sel.setAttribute('aria-label', 'Sort items');
    sel.innerHTML = '<option value="">Sort: default</option><option value="rarity">Rarity</option><option value="name">Name</option><option value="price">Price</option><option value="owned">Owned first</option>'; sel.value = ld().sort || '';
    sel.addEventListener('change', function () { var o = ld(); o.sort = sel.value; sv(o); busy = true; sortCards(); busy = false; }); f.appendChild(sel);
  }
  function empty() {
    var g = ov.querySelector('.r312-g'); if (!g) return; var n = g.querySelectorAll('.r312-c').length, e = g.querySelector('.r351-empty'), rf = curRf();
    if (!n && rf && ov.querySelector('.r312-tb.on[data-i="looks"],.r312-tb.on')) { if (!e) { e = D.createElement('div'); e.className = 'r351-empty'; e.innerHTML = '<span>Nothing in this category at this rarity.</span> <button type="button" class="r312-b" data-a="rf" data-i="">Show all rarities</button>'; g.appendChild(e); } } else if (e) e.remove();
  }
  function remember() {
    var o = ld(), c = curCat(); o.cat = c; o.rf = curRf(); var sel = W.hubR349s && W.hubR349s.sel && W.hubR349s.sel(); if (sel && c) { o.sel = o.sel || {}; o.sel[c] = sel; } sv(o);
  }
  function restore() {
    if (restored) return; restored = true; var o = ld(); if (!o.cat) return; var go = function (sel) { var b = ov.querySelector(sel); if (b && !b.classList.contains('on')) { b.click(); return true; } return false; };
    if (curCat() !== o.cat) go('[data-a="cat"][data-i="' + o.cat + '"]'); setTimeout(function () { if (o.rf !== undefined && curRf() !== o.rf) go('.r312-fc[data-i="' + o.rf + '"]'); setTimeout(function () { var id = o.sel && o.sel[o.cat]; if (id && W.hubR349s) W.hubR349s.select(id); }, 120); }, 120);
  }
  function pass() { if (busy || !ov || ov.hidden) return; busy = true; try { addSort(); sortCards(); empty(); restore(); remember(); countdown(true); } catch (e) {} busy = false; }
  // Daily: live countdown next to the refresh time (shop day starts at 9:00 local time)
  function left() { var n = new Date(), t = new Date(n); t.setHours(9, 0, 0, 0); if (t <= n) t.setDate(t.getDate() + 1); var s = Math.max(0, Math.round((t - n) / 1000)), p = function (x) { return (x < 10 ? '0' : '') + x; }; return Math.floor(s / 3600) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60); }
  function countdown(wrap) {
    if (!ov || ov.hidden) return; var el = ov.querySelector('.r351-cd'); if (!el && wrap) { var dw = ov.querySelector('.r312-dw .r312-l, .r312-dw'); if (dw && /next in /.test(dw.textContent)) { var h = dw.innerHTML, m = h.replace(/next in ([^)]*)\)/, function (a, b) { return 'next in <span class="r351-cd">' + b + '</span>)'; }); if (m !== h) { dw.innerHTML = m; el = ov.querySelector('.r351-cd'); } } }
    if (el) { var v = left(); if (el.textContent !== v) el.textContent = v; }
  }
  function find() { var o = D.getElementById('r312Shop'); if (!o) return setTimeout(find, 600); ov = o; new MutationObserver(function () { if (busy) return; Promise.resolve().then(pass); }).observe(ov, { childList: true }); new MutationObserver(function () { if (!ov.hidden) pass(); }).observe(ov, { attributes: true, attributeFilter: ['hidden'] }); ov.addEventListener('click', function () { setTimeout(function () { if (!busy) remember(); }, 200); }, true); setInterval(function () { if (!D.hidden) countdown(false); }, 1000); pass(); }
  find();
  W.hubR351ux = { sortNow: function () { busy = true; sortCards(); busy = false; }, left: left, pass: pass };
})();

;
// ===== R231: custom colour picker (any colour / shade / gradient) – opens from the Colours pop-up, the phone Colour pop-up and Settings > Look =====
(function () {
  'use strict';
  var D = document, el = null, C, tgt = 'c', st = { c: [0, 0, 1], c2: [0, 0, 1] }, on2 = false;   // st = [hue 0..360, sat 0..1, val 0..1]
  function PAL() { return window.hubPalette; }
  function hex2hsv(h) { var r = PAL().custom.rgb(h); if (!r) return null; var R = r[0] / 255, G = r[1] / 255, B = r[2] / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn, hh = 0; if (d) { hh = mx === R ? ((G - B) / d + (G < B ? 6 : 0)) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; hh *= 60; } return [hh, mx ? d / mx : 0, mx]; }
  function hsv2hex(a) { var h = ((a[0] % 360) + 360) % 360 / 60, s = a[1], v = a[2], i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)), r, g, b;
    switch (i % 6) { case 0: r = v; g = t; b = p; break; case 1: r = q; g = v; b = p; break; case 2: r = p; g = v; b = t; break; case 3: r = p; g = q; b = v; break; case 4: r = t; g = p; b = v; break; default: r = v; g = p; b = q; }
    return '#' + [r, g, b].map(function (x) { return ('0' + Math.round(x * 255).toString(16)).slice(-2); }).join(''); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cur() { return tgt === 'c2' ? st.c2 : st.c; }
  function hexes() { return { c: hsv2hex(st.c), c2: on2 ? hsv2hex(st.c2) : '' }; }
  function push() { var x = hexes(); PAL().custom.live(x.c, x.c2); paintUi(); }
  function paintUi() {
    if (!el) return; var a = cur(), x = hexes(), q = el.querySelector.bind(el), fld = q('.r231-sv'), hb = q('.r231-hue');
    fld.style.backgroundColor = 'hsl(' + Math.round(a[0]) + ',100%,50%)'; q('.r231-sv i').style.left = (a[1] * 100) + '%'; q('.r231-sv i').style.top = ((1 - a[2]) * 100) + '%'; q('.r231-sv i').style.background = hsv2hex(a);
    q('.r231-hue i').style.left = (a[0] / 360 * 100) + '%'; q('.r231-hue i').style.background = 'hsl(' + Math.round(a[0]) + ',100%,50%)';
    var hx = q('.r231-hex'); if (D.activeElement !== hx) hx.value = hsv2hex(a).slice(1).toUpperCase();
    q('[data-r231t="c"] b').style.background = x.c; var t2 = q('[data-r231t="c2"] b'); t2.style.background = on2 ? x.c2 : 'transparent'; q('[data-r231t="c2"]').classList.toggle('off', !on2);
    q('[data-r231t="c"]').classList.toggle('on', tgt === 'c'); q('[data-r231t="c2"]').classList.toggle('on', tgt === 'c2'); q('.r231-rm').hidden = !on2;
    var T = PAL().tokens('custom'), g = q('.r231-prev'); g.style.background = 'linear-gradient(90deg,rgb(' + T[0].join(',') + '),rgb(' + T[1].join(',') + ') 30%,rgb(' + T[2].join(',') + ') 55%,rgb(' + T[3].join(',') + ') 80%,rgb(' + T[4].join(',') + '))';
    var u = q('.r231-used'); u.style.background = 'rgb(' + T[1].join(',') + ')'; u.title = 'Colour used by the app';
    q('.r231-rec').innerHTML = C.rec.map(function (h) { return '<button type="button" data-r231r="' + h + '" style="background:' + h + '" aria-label="' + h + '"></button>'; }).join('') || '<small>Your last colours show here</small>';
  }
  function drag(node, fn) {
    function mv(e) { var r = node.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1))), Math.max(0, Math.min(1, (e.clientY - r.top) / (r.height || 1)))); }
    node.addEventListener('pointerdown', function (e) { e.preventDefault(); try { node.setPointerCapture(e.pointerId); } catch (x) {} node.__d = 1; mv(e); });
    node.addEventListener('pointermove', function (e) { if (node.__d) mv(e); });
    function up() { node.__d = 0; } node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up); node.addEventListener('lostpointercapture', up);
  }
  function shut() { if (!el) return; try { PAL().custom.commit(); } catch (e) {} el.remove(); el = null; D.removeEventListener('keydown', kd, true); try { window.hubR191 && window.hubR191.redraw(); } catch (e) {} var d = D.getElementById('r117Look'); if (d && window.hubPalette) { try { d.dispatchEvent(new Event('r231done')); } catch (e) {} } }
  function kd(e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }
  function open() {
    if (el) return; var P = PAL(); if (!P || !P.custom) return; C = P.custom.get(); st.c = hex2hsv(C.c) || [220, 0.8, 1]; on2 = !!C.c2; st.c2 = (C.c2 && hex2hsv(C.c2)) || [(st.c[0] + 40) % 360, st.c[1], st.c[2]]; tgt = 'c';
    el = D.createElement('div'); el.id = 'r231Pick'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Custom colour');
    el.innerHTML = '<div class="r231-card r118-box"><div class="r231-h"><b>Custom colour</b><button type="button" class="r231-x" data-r231="x" aria-label="Close">✕</button></div>' +
      '<div class="r231-tg"><button type="button" class="r231-t on" data-r231t="c"><b></b>Main colour</button><button type="button" class="r231-t off" data-r231t="c2"><b></b>Second colour</button><button type="button" class="r231-rm" data-r231="rm" hidden>Remove</button></div>' +
      '<div class="r231-sv" role="slider" aria-label="Shade"><i></i></div><div class="r231-hue" role="slider" aria-label="Colour"><i></i></div>' +
      '<div class="r231-row"><label>#<input class="r231-hex" maxlength="7" spellcheck="false" autocomplete="off" inputmode="text" aria-label="Hex colour"></label><span class="r231-used"></span><small>colour in use</small></div>' +
      '<div class="r231-prev"></div><div class="r231-rec"></div>' +
      '<div class="r231-bt"><button type="button" data-r231="reset">Back to Blood red</button><button type="button" class="p" data-r231="x">Done</button></div></div>';
    D.body.appendChild(el); drag(el.querySelector('.r231-sv'), function (x, y) { var a = cur(); a[1] = x; a[2] = 1 - y; push(); }); drag(el.querySelector('.r231-hue'), function (x) { var a = cur(); a[0] = x * 360; if (a[1] < 0.02) a[1] = 0.6; if (a[2] < 0.1) a[2] = 0.8; push(); });
    el.addEventListener('click', function (e) {
      if (e.target === el) return shut(); var b = e.target.closest('[data-r231],[data-r231t],[data-r231r]'); if (!b) return;
      if (b.hasAttribute('data-r231t')) { tgt = b.getAttribute('data-r231t'); if (tgt === 'c2' && !on2) { on2 = true; push(); } else paintUi(); return; }
      if (b.hasAttribute('data-r231r')) { var h = hex2hsv(b.getAttribute('data-r231r')); if (h) { if (tgt === 'c2') { st.c2 = h; on2 = true; } else st.c = h; push(); } return; }
      var a = b.getAttribute('data-r231'); if (a === 'x') shut(); else if (a === 'rm') { on2 = false; tgt = 'c'; P.custom.clear2(); paintUi(); } else if (a === 'reset') { P.custom.reset(); el.remove(); el = null; D.removeEventListener('keydown', kd, true); try { window.hubR191 && window.hubR191.redraw(); } catch (x) {} }
    });
    el.querySelector('.r231-hex').addEventListener('input', function (e) { var h = P.custom.hex(e.target.value); if (!h) return; var v = hex2hsv(h), a = cur(); if (v[1] === 0) v[0] = a[0]; if (tgt === 'c2') st.c2 = v; else st.c = v; push(); });
    D.addEventListener('keydown', kd, true); paintUi(); P.custom.live(C.c, C.c2);
  }
  function wait() { if (window.hubPalette && window.hubPalette.custom) { window.hubPalette.openPicker = open; } else setTimeout(wait, 100); }
  wait();
})();

;
// ===== R232: second colour of the custom palette = gradient partner of the first colour, only where the first colour is painted =====
// Reads the page's own style sheets and writes an override sheet (#r232g) in which every gradient / glow / solid fill / shadow list that is painted in the first colour
// runs from the first colour to the second one instead. Nothing in the original sheets is changed; with no second colour the override sheet does not exist.
(function () {
  'use strict';
  var FAM = { 't1': 'b', 'accent': 'b', 'btn1': 'b', 't2': 'l', 't4': 'l', 't0': 'd', 't3': 'd', 'accent2': 'd', 'btn2': 'd' };
  var TOK = /var\(\s*--(t[0-4]|accent2|accent|btn[12])-rgb(?:\s*,[^)]*)?\)|var\(\s*--(t[0-4]|accent2|accent|btn[12])(?:\s*,[^)]*)?\)/g;
  function famOf(m) { var n = (m[1] || m[2]).replace(/^btn1$/, 'btn1'); return FAM[n === 'accent2' ? 'accent2' : n]; }
  function mixTok(m, k, n) { var f = FAM[m[1] || m[2]]; if (!f) return m[0]; var q = n > 1 ? Math.round(k / (n - 1) * 4) : 0, v = '--mx' + f + q + '-rgb'; return m[1] ? 'var(' + v + ')' : 'rgb(var(' + v + '))'; }
  // replace first-colour tokens inside ONE list (a gradient call or a comma list of shadows): k-th of n tokens gets the k/(n-1) mix of first -> second
  function mixList(txt) {
    var ms = [], m; TOK.lastIndex = 0; while ((m = TOK.exec(txt))) ms.push({ i: m.index, s: m[0], m: [m[0], m[1], m[2]] });
    if (ms.length < 2) return txt; var out = '', at = 0;
    ms.forEach(function (x, k) { out += txt.slice(at, x.i) + mixTok(x.m, k, ms.length); at = x.i + x.s.length; });
    return out + txt.slice(at);
  }
  function endOf(s, i) { var d = 0; for (var j = i; j < s.length; j++) { var c = s[j]; if (c === '(') d++; else if (c === ')') { d--; if (d === 0) return j; } } return s.length - 1; }
  function xGradients(v) {
    var re = /(?:repeating-)?(?:linear|radial|conic)-gradient\(/g, out = '', at = 0, m, hit = 0;
    while ((m = re.exec(v))) { var st = m.index, en = endOf(v, st + m[0].length - 1), g = v.slice(st, en + 1), g2 = mixList(g); if (g2 !== g) hit = 1; out += v.slice(at, st) + g2; at = en + 1; re.lastIndex = en + 1; }
    return hit ? out + v.slice(at) : '';
  }
  function splitTop(s, ch) { var o = [], d = 0, b = 0, a = 0; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (c === ch && d === 0) { o.push(s.slice(a, i)); a = i + 1; } } o.push(s.slice(a)); return o; }
  function bump(sel) {   // more specific than the original: html[data-grad][data-grad] ...
    sel = sel.trim(); if (/(^|[^(])\[data-theme\s*=\s*["']?light/.test(sel.replace(/:not\(\[data-theme\s*=\s*["']?light["']?\]\)/g, ''))) return '';
    var m = sel.match(/^(html|:root)(?![\w-])/); if (m) return m[1] + '[data-grad][data-grad]' + sel.slice(m[1].length);
    return 'html[data-grad][data-grad] ' + sel;
  }
  var PLAIN = /^\s*(?:var\(\s*--(?:t[0-4]|accent2?|btn[12])\s*(?:,[^)]*)?\)|rgba?\(\s*var\(\s*--t[0-4]-rgb(?:\s*,[^)]*)?\)\s*(?:,\s*[\d.]+\s*)?\))\s*$/;
  function solidGrad(v) { var a = v.trim(), m, f; TOK.lastIndex = 0; m = TOK.exec(a); if (!m) return ''; f = FAM[m[1] || m[2]]; if (!f) return ''; var c0 = a.replace(TOK, function (x, p1, p2) { return p1 ? 'var(--mx' + f + '0-rgb)' : 'rgb(var(--mx' + f + '0-rgb))'; }), c1 = a.replace(TOK, function (x, p1, p2) { return p1 ? 'var(--mx' + f + '4-rgb)' : 'rgb(var(--mx' + f + '4-rgb))'; }); return 'linear-gradient(135deg,' + c0 + ',' + c1 + ')'; }
  // box-shadow list: 2+ first-colour shadows run first -> second; one plain glow (x offset 0) is split into a first-colour half (left) and a second-colour half (right)
  // each half of a split glow carries about half the strength, so the two together are as strong as the one glow was (no brighter rim)
  function half(c) { return c.replace(/,\s*(\d*\.?\d+)\s*\)\s*$/, function (x, a) { return ',' + (+(parseFloat(a) * 0.55).toFixed(3)) + ')'; }); }
  function shadows(sh) {
    var items = splitTop(sh, ','), n = 0; items.forEach(function (it) { TOK.lastIndex = 0; if (TOK.test(it)) n++; }); TOK.lastIndex = 0;
    if (n >= 2) return mixList(sh);
    var out = [], hit = 0;
    items.forEach(function (it) {
      TOK.lastIndex = 0; if (!TOK.test(it)) { out.push(it); return; } TOK.lastIndex = 0;
      var m = it.trim().match(/^(inset\s+)?(-?[\d.]+)(px)?\s+(-?[\d.]+)(px)?\s+([\d.]+px)(?:\s+(-?[\d.]+px))?\s+(.+)$/);
      if (!m || parseFloat(m[2]) !== 0) { out.push(it); return; }
      var blur = parseFloat(m[6]), k = Math.max(1, Math.min(4, Math.round(blur / 8))), rest = (m[7] ? ' ' + m[7] : ''), col = m[8], ins = m[1] || '';
      var c0 = col.replace(TOK, function (x, a, b) { var f = FAM[a || b]; return a ? 'var(--mx' + f + '0-rgb)' : 'rgb(var(--mx' + f + '0-rgb))'; }), c4 = col.replace(TOK, function (x, a, b) { var f = FAM[a || b]; return a ? 'var(--mx' + f + '4-rgb)' : 'rgb(var(--mx' + f + '4-rgb))'; });
      out.push(ins + (-k) + 'px ' + m[4] + 'px ' + m[6] + rest + ' ' + half(c0), ins + k + 'px ' + m[4] + 'px ' + m[6] + rest + ' ' + half(c4)); hit = 1;
    });
    return hit ? out.join(',') : '';
  }
  // declarations of one rule body (parsed from the style sheet's own text: the CSS object model hides shorthands that hold var())
  function declsOf(body) {
    var o = {}; splitTop(body, ';').forEach(function (x) { var k = x.indexOf(':'); if (k < 0) return; var n = x.slice(0, k).trim().toLowerCase(), v = x.slice(k + 1).replace(/!important\s*$/i, '').trim(); if (n === 'background' || n === 'background-image' || n === 'background-color' || n === 'box-shadow') o[n] = v; });
    return o;
  }
  // the image of every layer of a background shorthand (position / size / clip stay with the original rule); '' when a layer is not a plain image
  function imagesOf(v) {
    var out = [], ok = true;
    splitTop(v, ',').forEach(function (L) {
      L = L.trim(); var m = L.match(/^(?:(?:repeating-)?(?:linear|radial|conic)-gradient\()/);
      if (m) { out.push(L.slice(0, endOf(L, m[0].length - 1) + 1)); return; }
      var u = L.match(/^(url\([^)]*\)|var\(\s*--(?:gly|fil)\s*\)|none)/); if (u) { out.push(u[1]); return; } ok = false;
    });
    return ok ? out.join(',') : '';
  }
  function ruleDecl(body) {
    var D = declsOf(body), d = [], bg = D['background'] || '', bgi = D['background-image'] || '', bgc = D['background-color'] || '', sh = D['box-shadow'] || '';
    if (bg && TOK.test(bg)) { TOK.lastIndex = 0; var x = xGradients(bg); if (x) { var im = imagesOf(x); if (im) d.push('background-image:' + im + '!important'); } else if (PLAIN.test(bg)) { var g = solidGrad(bg); if (g) d.push('background-image:' + g + '!important'); } }
    TOK.lastIndex = 0;
    if (bgi && TOK.test(bgi)) { TOK.lastIndex = 0; var y = xGradients(bgi); if (y) d.push('background-image:' + y + '!important'); }
    TOK.lastIndex = 0;
    if (bgc && !bg && !bgi && PLAIN.test(bgc)) { var g2 = solidGrad(bgc); if (g2) d.push('background-image:' + g2 + '!important'); }
    TOK.lastIndex = 0;
    if (sh && TOK.test(sh)) { TOK.lastIndex = 0; var z = shadows(sh); if (z && z !== sh) d.push('box-shadow:' + z + '!important'); }
    TOK.lastIndex = 0; return d.join(';');
  }
  // tiny CSS reader: rules, @media / @supports blocks (nested), everything else (@keyframes, @font-face, @import ...) skipped
  function parse(css, out, depth) {
    var i = 0, n = css.length;
    while (i < n) {
      var a = css.indexOf('{', i); if (a < 0) break; var head = css.slice(i, a).trim(), d = 1, j = a + 1;
      while (j < n && d > 0) { var c = css.charCodeAt(j); if (c === 123) d++; else if (c === 125) d--; j++; }
      var body = css.slice(a + 1, j - 1); i = j;
      var semi = head.lastIndexOf(';'); if (semi >= 0) head = head.slice(semi + 1).trim();   // drop preceding @import / @charset
      if (!head) continue;
      if (head.charAt(0) === '@') { if (/^@(media|supports)\b/i.test(head) && depth < 3) { var inner = []; parse(body, inner, depth + 1); if (inner.length) out.push(head + '{' + inner.join('') + '}'); } continue; }
      var cs = ruleDecl(body); if (!cs) continue;
      var sels = splitTop(head, ',').map(bump).filter(Boolean); if (!sels.length) continue;
      out.push(sels.join(',') + '{' + cs + '}');
    }
  }
  window.__r232Css = function (doc) {
    var out = [];
    try { var nodes = doc.querySelectorAll('style'); for (var i = 0; i < nodes.length; i++) { var nd = nodes[i]; if (nd.id === 'r232g') continue; var t = nd.textContent || ''; if (t.indexOf('--t') < 0 && t.indexOf('--accent') < 0 && t.indexOf('--btn') < 0) continue; parse(t.replace(/\/\*[\s\S]*?\*\//g, ''), out, 0); } } catch (e) {}
    return out.join('\n');
  };
})();
