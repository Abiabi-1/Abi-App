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
