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
