// ===== Round 85: one design everywhere (nav-bar glow), Today extras, phone comfort – see FEATURES_V85_DESIGN_UNIFY.md =====
// Looks and helpers only. Writes nothing to the app's data; its own small keys: hub_r85_tgt, hub_r85_pulse (per device).
(function () {
  'use strict';
  if (window.__r85) return; window.__r85 = true;
  var $ = function (i) { return document.getElementById(i); }, D = document, root = D.documentElement;
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jg(k, d) { try { var v = JSON.parse(lg(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDay(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var REDUCED = false; try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function frames() { var o = []; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.documentElement) o.push(f.contentDocument); } catch (e) {} }); return o; }

  // ---------------------------------------------------------------- 7. shades of the app colour, from the current palette
  function trip(s, d) { var m = String(s || '').match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/); return m ? [+m[1], +m[2], +m[3]] : d; }
  var lastPal = '';
  function shades() {
    var cs = getComputedStyle(root), t0 = trip(cs.getPropertyValue('--t0-rgb'), [90, 5, 17]), t1 = trip(cs.getPropertyValue('--t1-rgb'), [225, 42, 57]), t2 = trip(cs.getPropertyValue('--t2-rgb'), [254, 89, 104]), t4 = trip(cs.getPropertyValue('--t4-rgb'), [255, 135, 145]);
    if (root.getAttribute('data-theme') === 'light') { var ac = trip(cs.getPropertyValue('--accent-rgb'), t1), mix = function (c, w, f) { return c.map(function (v, i) { return Math.round(v + (w[i] - v) * f); }); }; t1 = ac; t0 = mix(ac, [255, 255, 255], 0.72); t2 = mix(ac, [0, 0, 0], 0.15); t4 = mix(ac, [0, 0, 0], 0.3); }   // light mode: pale = dim, deep = bright
    var key = [t0, t1, t2, t4].join('|'); if (key === lastPal) return; lastPal = key;
    var stops = [[0, t0], [0.6, t1], [0.85, t2], [1, t4]];
    function at(k) { for (var i = 1; i < stops.length; i++) if (k <= stops[i][0]) { var a = stops[i - 1], b = stops[i], f = (k - a[0]) / (b[0] - a[0]); return a[1].map(function (v, j) { return Math.round(v + (b[1][j] - v) * f); }).join(','); } return t4.join(','); }
    var css = [100, 85, 70, 60, 50, 40, 30, 20, 15].map(function (n) { return '--r85-s' + n + ':' + at(n / 100); }).join(';');
    [D].concat(frames()).forEach(function (d) { var s = d.getElementById('r85Shades'); if (!s) { s = d.createElement('style'); s.id = 'r85Shades'; (d.head || d.documentElement).appendChild(s); } s.textContent = 'html:root{' + css + '}'; });   /* html:root = higher than the defaults in the stylesheets that come later in the page */
  }

  // ---------------------------------------------------------------- 1 + 14. sliding glowing pill
  var HOSTS = '#r83Sub, #ticketsView .tc-seg, #dealsView .tc-seg, #tasksView .tk-seg, #tasksView .tk-dcs, #lostView .ld-seg, #ticketsView .tt-row, #hbTrail, #dock49 .dk-sc, .i2-seg, .hl-sub';   // Round 122: the Deals | Tickets pill slides like the other toggles
  function placePills() {
    Array.prototype.forEach.call(D.querySelectorAll(HOSTS), function (h) {
      if (!h.offsetParent && h.id !== 'r83Sub') return;
      var a = null; for (var i = 0; i < h.children.length; i++) { var c = h.children[i]; if (c.classList.contains('r85-pill')) continue; if (/^(BUTTON|A)$/.test(c.tagName) && (c.classList.contains('on') || c.classList.contains('active') || c.getAttribute('aria-selected') === 'true')) { a = c; break; } }
      var p = h.querySelector(':scope>.r85-pill');
      if (!a) { h.classList.remove('r85-has'); return; }
      if (!p) { p = D.createElement('i'); p.className = 'r85-pill'; p.setAttribute('aria-hidden', 'true'); h.insertBefore(p, h.firstChild); h.classList.add('r85-host'); p.style.transition = 'none'; }
      var w = a.offsetWidth + 'px', hh = a.offsetHeight + 'px', tr = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)';
      if (p.style.width !== w || p.style.height !== hh || p.style.transform !== tr) { p.style.width = w; p.style.height = hh; p.style.transform = tr; }
      h.classList.add('r85-has'); if (p.style.transition === 'none') { void p.offsetWidth; p.style.transition = ''; }
    });
  }

  // ---------------------------------------------------------------- 4 (+8, 12, 15, 16). the same look inside the Day End and Won Deals pages
  var FRAME_CSS = [
    'html[data-text=large]{font-size:112.5%}',
    '#themeToggle{display:none!important}',   /* Round 90: light/dark button hidden (code and saved choice kept) */
    ':root{--r85-glow:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.34),rgba(var(--t1-rgb,225,42,57),.12) 55%,rgba(var(--t1-rgb,225,42,57),0) 100%)}',
    'button:not(#r85z):not(#r85y):not(.btn-add,.qa-tab,.qa-submit,.plus-btn,.r83-keep,[style*=background],[class*=swatch],[class*=pal-]){background:transparent!important;border-color:transparent!important;box-shadow:none!important;transition:background .18s,color .18s,text-shadow .18s}',
    'button:not(#r85z):not(#r85y):not(.btn-add,.qa-tab,.qa-submit,.plus-btn,.r83-keep,[style*=background],[class*=swatch],[class*=pal-]):is(:hover,:active,.on,.active,[aria-pressed=true],[aria-selected=true]){background:var(--r85-glow)!important;color:var(--on-t,#fff)!important;text-shadow:0 0 12px rgba(var(--t2-rgb,254,89,104),.85)}',
    'button:not(#r85z):not(#r85y):not(.btn-add,.qa-tab,.qa-submit,.plus-btn):active{transform:scale(.97)}',
    'html[data-theme=light] button:not(#r85z):not(#r85y):not(.btn-add,.qa-tab,.qa-submit,.plus-btn,.r83-keep,[style*=background]):is(:hover,:active,.on,.active){background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--accent-rgb,225,42,57),.16),rgba(var(--accent-rgb,225,42,57),0) 100%)!important;color:var(--accent)!important;text-shadow:none}',
    ':is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),select,textarea):not(#r85z):focus{outline:0!important;box-shadow:inset 0 0 0 1px rgba(var(--t2-rgb,254,89,104),.55),0 0 0 3px rgba(var(--t1-rgb,225,42,57),.18),0 0 18px rgba(var(--t1-rgb,225,42,57),.25)!important}',
    'input[type=search]:not(#r85z){border-radius:14px!important}',
    '.toast:not(#r85z){background:#0d0d10!important;color:#f2f2f4!important;border:1px solid rgba(var(--t1-rgb,225,42,57),.45)!important;border-radius:999px!important;box-shadow:0 10px 30px rgba(0,0,0,.55),0 0 22px rgba(var(--t1-rgb,225,42,57),.28)!important}',
    'html[data-theme=light] .toast:not(#r85z){background:#fff!important;color:#17171a!important}',
    '.badge:not(#r85z){border-radius:999px!important;box-shadow:0 0 10px rgba(var(--t1-rgb,225,42,57),.35)}'
  ].join('\n');
  function frameStyles() { frames().forEach(function (d) { if (!d.getElementById('r85Frame')) { var s = d.createElement('style'); s.id = 'r85Frame'; s.textContent = FRAME_CSS; (d.head || d.documentElement).appendChild(s); } hookKeys(d); }); lastPal = ''; shades(); }
  ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(frameStyles, 60); }); });

  // ---------------------------------------------------------------- 5. soft glow at the top of every section
  function topGlow() { if (!$('r85Top') && D.body) { var g = D.createElement('div'); g.id = 'r85Top'; g.setAttribute('aria-hidden', 'true'); D.body.insertBefore(g, D.body.firstChild); } }

  // ---------------------------------------------------------------- 6. rings (Analytics goals, HR hours)
  function ring(p, big, label) { var r = 40, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, p || 0)); return '<div class="r85-ring"><div><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="' + r + '" class="bg"/><circle cx="46" cy="46" r="' + r + '" class="fg" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg><b>' + esc(big) + '</b></div><span>' + esc(label) + '</span></div>'; }
  function goalRings() {
    var card = null; Array.prototype.forEach.call(D.querySelectorAll('#analyticsView .an-c'), function (c) { var h = c.querySelector('.an-ch b'); if (h && /^Goals$/.test(h.textContent.trim())) card = c; });
    if (!card || card.querySelector(':scope>.r85-rings')) return;
    // the rings show exactly the numbers of the bars under them (same counting as Analytics)
    var tx = card.textContent.replace(/\s+/g, ' '), html = '';
    [['(?:Closed this month|Won in [A-Za-z]+)', 'Won this month'], ['Entries today', 'Entries today'], ['Entries this week', 'Entries this week']].forEach(function (x) { var m = new RegExp(x[0] + ' ?(\\d+) ?/ ?(\\d+)').exec(tx); if (m) html += ring(+m[1] / Math.max(1, +m[2]), m[1] + '/' + m[2], x[1]); });
    if (!html) return;
    var box = card.querySelector(':scope>.r85-rings'); if (!box) { box = D.createElement('div'); box.className = 'r85-rings'; var hd = card.querySelector('.an-ch'); card.insertBefore(box, hd ? hd.nextSibling : card.firstChild); }
    if (box.__h !== html) { box.innerHTML = html; box.__h = html; }
  }
  function hrRing() {
    var big = D.querySelector('.hr-sh .hr-big'); if (!big || !window.hubHR) return;
    var S = window.hubHR.state(), dayH = (S && S.set && +S.set.dayH) || 8, c = window.hubHR.calc(window.hubHR.today()), hrs = (c.worked || 0) / 36e5;
    var html = '<div class="r227-moon" role="img" aria-label="' + hrs.toFixed(1) + ' hours of ' + dayH + ' hours today"><canvas></canvas><div class="r227-t"><b>' + hrs.toFixed(1) + 'h</b><small>of ' + dayH + 'h today</small></div></div>', box = big.parentNode.querySelector('.r85-hring');
    if (!box) { box = D.createElement('div'); box.className = 'r85-hring'; big.parentNode.insertBefore(box, big.nextSibling); }
    if (box.__h !== html) { box.innerHTML = html; box.__h = html; }   // R227b: a mini moon (same artwork and phase look as the Day End moon) replaces the ring; phase = hours worked / day hours
    var cv = box.querySelector('canvas'), ph = Math.max(0, Math.min(1, hrs / dayH)), key = ph.toFixed(3);
    if (cv && window.hubMoonDraw && cv.__ph !== key) { cv.__ph = key; try { window.hubMoonDraw(cv, ph, hrs > dayH, true); } catch (e) {} }
  }
  setInterval(hrRing, 30000);

  // ---------------------------------------------------------------- 7 (cards) + 13 (Lost count line)
  function tagCards() {
    Array.prototype.forEach.call(D.querySelectorAll('#tasksView .tk-card:not([data-r85pri])'), function (c) { var t = (c.querySelector('.tk-chips') || {}).textContent || ''; c.setAttribute('data-r85pri', /High priority/.test(t) ? 'high' : /Low priority/.test(t) ? 'low' : 'normal'); });
    var lv = $('lostView'); if (lv && lv.offsetParent !== null) {
      var churn = Array.prototype.some.call(lv.querySelectorAll('.on,.active'), function (b) { return /^\s*Churn/.test(b.textContent); });
      Array.prototype.forEach.call(lv.querySelectorAll('.ld-card'), function (c) { var k = churn ? 'churn' : 'lost'; if (c.getAttribute('data-r85k') !== k) c.setAttribute('data-r85k', k); });
      var hd = lv.querySelector('.ld-head'); if (hd && !hd.querySelector('.r85-cnt')) { var e = null; try { e = window.hubLost.entries(); } catch (x) {} if (e) { var nl = e.list.filter(function (x) { return x.kind === 'lost'; }).length, nc = e.list.length - nl, txt = nl + ' lost · ' + nc + ' churned · all time'; var s = hd.querySelector('.r85-cnt'); if (!s) { s = D.createElement('span'); s.className = 'r85-cnt'; hd.appendChild(s); } if (s.textContent !== txt) s.textContent = txt; } }
    }
  }

  // ---------------------------------------------------------------- 17. numbers count up
  var NUM = /^(\$?)(\d[\d,]*)(\.\d+)?(%?)$/, seen = {};
  function countUp() {
    if (REDUCED) return;
    Array.prototype.forEach.call(D.querySelectorAll('#dbMain .db-tile>b, #dbMain .db-att-n>b, #r83Today .r83-t>b, #r83Week .r83-wkg b, .r85-ring b'), function (b) {
      var raw = b.textContent.trim(); if (b.__r85 === raw || b.__r85run) return; var m = NUM.exec(raw); if (!m) { b.__r85 = raw; return; }
      var key = (b.closest('[id]') || {}).id + '|' + ((b.parentElement.querySelector('span,small,i') || b.parentElement).textContent || '').replace(/[\d.,$%]/g, '').slice(0, 40), to = parseFloat((m[2] + (m[3] || '')).replace(/,/g, '')), from = seen[key] != null ? seen[key] : 0;
      seen[key] = to; b.__r85 = raw; if (from === to) return;
      var dec = m[3] ? m[3].length - 1 : 0, comma = /,/.test(m[2]) || to >= 1000, t0 = performance.now(), dur = 650; b.__r85run = 1;
      (function step(now) { var f = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - f, 3), v = from + (to - from) * e, s = dec ? v.toFixed(dec) : String(Math.round(v)); if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); b.textContent = m[1] + s + m[4]; if (f < 1 && b.isConnected) requestAnimationFrame(step); else { b.textContent = raw; b.__r85 = raw; b.__r85run = 0; } })(t0);
    });
  }

  // ---------------------------------------------------------------- 18, 24, 25, 26. Today page extras
  var FLAME = '<svg class="r85-flame" viewBox="0 0 14 16" aria-hidden="true"><defs><linearGradient id="r85fg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="rgb(var(--t1-rgb,225,42,57))"/><stop offset=".6" stop-color="#ff8a3c"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs><path d="M7 0C8 3 12 5 12 9.5A5 5 0 0 1 2 9.5C2 7 3.5 5.5 4.5 4.5 4.5 6.5 5.5 7.5 6.5 7.5 6 5 6 2.5 7 0Z"/></svg>';
  function todayExtras() {
    var T = $('r83Today'); if (!T || !T.offsetParent || !window.hubToday || T.querySelector('.r85-week')) return;   // once per repaint of the Today page
    var S = window.hubToday.stats(), t = S.t, g = Object.assign({ day: 30 }, jg('hub_goals_v1', {})).day || 30, td = (S.P[t] && S.P[t].entries) || 0;
    // 24. flame on the streak chip, growing with the streak
    var chip = T.querySelector('.r83-chip'); if (chip && !chip.querySelector('.r85-flame') && S.streak > 0) { chip.insertAdjacentHTML('afterbegin', FLAME); var fl = chip.querySelector('.r85-flame'); fl.style.transform = 'scale(' + (0.85 + Math.min(S.streak, 30) / 30 * 0.75).toFixed(2) + ')'; }
    // 26. week strip, Sunday to Saturday
    var hr = T.querySelector('.r83-hr'); if (hr) {
      var sun = addDay(t, -new Date(t + 'T12:00:00').getDay()), days = [], mx = g; for (var i = 0; i < 7; i++) { var k = addDay(sun, i), n = (S.P[k] && S.P[k].entries) || 0; days.push([k, n]); if (n > mx) mx = n; }
      var w = D.createElement('div'); w.className = 'r85-week'; w.setAttribute('aria-label', 'Entries this week, Sunday to Saturday');
      w.innerHTML = days.map(function (x, i) { var off = window.hubOff && window.hubOff.isOff(x[0]); return '<div class="' + (x[0] === t ? 'td ' : '') + (x[1] >= g ? 'hit ' : '') + (off ? 'r101-off' : '') + '" title="' + esc(x[0]) + ': ' + x[1] + ' entries' + (off ? ' · day off' : '') + '"><i style="height:' + Math.max(4, Math.round(x[1] / mx * 46)) + 'px"></i><small>' + 'SMTWTFS'.charAt(i) + '</small></div>'; }).join('');
      var ch = hr.querySelector('.r83-chips'); hr.insertBefore(w, ch ? ch.nextSibling : null);
    }
    // 25. target reached: ring sweep on the page
    T.classList.toggle('r85-done', td >= g);
    // 18. record pulse once per day per tile
    var pz = jg('hub_r85_pulse', {}), list = pz[t] || [], changed = false;
    Array.prototype.forEach.call(T.querySelectorAll('.r83-t.rec, .r83-t.hs'), function (c) { var lab = (c.querySelector('span') || {}).textContent || '', isNow = c.classList.contains('rec') || /today!/.test(c.textContent); if (!isNow) return; var id = (c.classList.contains('hs') ? 'hs:' : 'rec:') + lab; if (list.indexOf(id) >= 0) return; list.push(id); changed = true; c.classList.add('r85-pulse'); try { window.hubExtras.buzz(22); } catch (e) {} });
    if (changed) { pz = {}; pz[t] = list; ls('hub_r85_pulse', JSON.stringify(pz)); }
  }
  // 25. "Target reached" banner, once a day, wherever you are
  function targetCheck() {
    if (!window.hubToday) return; var t = today(); if (lg('hub_r85_tgt') === t) return;
    var g = Object.assign({ day: 30 }, jg('hub_goals_v1', {})).day || 30, P = window.hubToday.perDay(), n = (P[t] && P[t].entries) || 0; if (n < g) return;
    ls('hub_r85_tgt', t); try { window.hubExtras.buzz([30, 40, 30]); } catch (e) {} try { window.hubR88b.confetti(); } catch (e) {} var b = D.createElement('div'); b.className = 'r83-bar'; b.setAttribute('role', 'status');
    b.innerHTML = '<span><b>Target reached!</b> ' + n + ' entries today. Every extra one is a bonus.</span><button type="button">Nice</button><i class="r83-tm"></i>';
    D.body.appendChild(b); b.querySelector('button').onclick = function () { b.remove(); }; setTimeout(function () { b.remove(); }, 8000);
  }
  setTimeout(targetCheck, 6000); setInterval(targetCheck, 20000);

  // ---------------------------------------------------------------- 28. one loading spinner
  var LOADING = /^(Loading|Checking|Backing up|Syncing|Connecting|Reading the file|Reloading|Learning|Listening)[^…]{0,30}…$/;
  function markLoading(el) { if (!el || el.nodeType !== 1 || el.id === 'r85Top') return; if (el.children.length) return; var on = LOADING.test((el.textContent || '').trim()); if (on !== el.classList.contains('r85-loading')) el.classList.toggle('r85-loading', on); }

  // ---------------------------------------------------------------- 21. sticky header on phone
  var sticky = null;
  function curView() { var v = null; Array.prototype.forEach.call(D.querySelectorAll('#dashView,#analyticsView,#dealsView,#lostView,#ticketsView,#tasksView'), function (x) { if (x.offsetParent !== null && x.offsetHeight) v = x; }); return v; }
  function stickyCheck() {
    if (innerWidth > 820) { if (sticky) sticky.classList.remove('on'); return; }
    var v = curView(), h = v && v.querySelector('h1, .tk-h'); if (!h) { if (sticky) sticky.classList.remove('on'); return; }
    var show = h.getBoundingClientRect().bottom < 0;
    if (!sticky) { sticky = D.createElement('div'); sticky.id = 'r85Sticky'; sticky.innerHTML = '<b></b><button type="button" data-r85s="find" aria-label="Search this section"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button><button type="button" data-r85s="top" aria-label="Back to the top">↑ Top</button>'; D.body.appendChild(sticky);
      sticky.addEventListener('click', function (e) { var b = e.target.closest('[data-r85s]'); if (!b) return; var vv = curView(); if (b.getAttribute('data-r85s') === 'top') { var sc = vv && scroller(vv.querySelector('h1, .tk-h') || vv), how = { top: 0, behavior: REDUCED ? 'auto' : 'smooth' }; if (sc) sc.scrollTo(how); scrollTo(how); return; } var q = vv && vv.querySelector('input[type=search]'); if (q) { q.scrollIntoView({ block: 'center' }); setTimeout(function () { q.focus(); }, 250); } else scrollTo({ top: 0 }); }); }
    sticky.querySelector('b').textContent = h.textContent.trim(); sticky.classList.toggle('on', show);
  }
  addEventListener('scroll', function () { if (!stickyCheck.t) stickyCheck.t = requestAnimationFrame(function () { stickyCheck.t = 0; stickyCheck(); }); }, { passive: true, capture: true });   // capture: on phones the section scrolls inside its own box
  function scroller(el) { for (var e = el; e && e !== D.body && e !== root; e = e.parentElement) { var o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2) return e; } return null; }

  // ---------------------------------------------------------------- 27. keyboard: 1–6 jump to sections, Esc closes the top pop-up
  var ORDER = ['day', 'dashboard', 'analytics', 'dealboard', 'tasks', 'tickets'], OVS = '.bk-ov,.cal-ov,.ef-ov,.fc-ov,.kt-ov,.ld-ov,.lk-ov,.pg-ov,.qe-ov,.sn-ov,.tc-ov,.tp-ov,.tpg-ov,#hrOv';
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function topOverlay() { var all = Array.prototype.filter.call(D.querySelectorAll(OVS), function (o) { return o.isConnected && getComputedStyle(o).display !== 'none' && o.offsetHeight; }); return all[all.length - 1] || null; }
  function onKey(e) {
    if (e.key === 'Escape') { var o = topOverlay(); if (!o) return; setTimeout(function () { if (!o.isConnected || getComputedStyle(o).display === 'none') return; var x = o.querySelector('[data-x],.ef-x,.hr-x,[data-a=cx],[data-a=close],.qa-x,[aria-label=Close],[aria-label="Close HR"]'); if (x) x.click(); else { o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); o.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }, 0); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || innerWidth <= 820) return;
    var n = '123456'.indexOf(e.key); if (n < 0 || topOverlay()) return; e.preventDefault(); try { window.hubShow(ORDER[n]); } catch (x) {}
  }
  function hookKeys(d) { if (d.__r85k) return; d.__r85k = 1; d.addEventListener('keydown', onKey); }
  hookKeys(D);

  // ---------------------------------------------------------------- one observer, debounced
  var T1 = 0;
  function run() { T1 = 0; try { shades(); topGlow(); placePills(); tagCards(); goalRings(); hrRing(); todayExtras(); countUp(); stickyCheck(); } catch (e) {} }
  new MutationObserver(function (ms) {
    var real = false, own = /\br85-(has|host)\b/g; for (var q = 0; q < ms.length; q++) { var mq = ms[q], tg = mq.target, el = tg && (tg.nodeType === 1 ? tg : tg.parentElement); if (el && el.closest && el.closest('#bar,#hbMoon,#hbClock,#hbNight,#hbMoonTab,.mn-t')) continue; if (mq.type === 'attributes' && mq.attributeName === 'class' && mq.oldValue != null && String(mq.oldValue).replace(own, '').replace(/\s+/g, ' ').trim() === String(tg.className).replace(own, '').replace(/\s+/g, ' ').trim()) continue; real = true; break; }   // Round 100: our own r85-has / r85-host toggles are not a change (they used to wake this up ~20 times a second)   // Round 100: the ticking moon clock is not a layout change – do not redo all the placement work every second
    if (!real) return;
    for (var i = 0; i < ms.length; i++) { var m = ms[i]; if (m.type === 'characterData') markLoading(m.target.parentElement); else { markLoading(m.target); for (var j = 0; j < m.addedNodes.length; j++) { var a = m.addedNodes[j]; if (a.nodeType === 3) markLoading(a.parentElement); else if (a.nodeType === 1) { markLoading(a); if (a.querySelectorAll && a.childElementCount < 40) Array.prototype.forEach.call(a.querySelectorAll('*'), markLoading); } } } }
    if (!T1) T1 = setTimeout(run, 90);
  }).observe(D.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'aria-selected', 'data-theme'] });
  addEventListener('resize', function () { placePills(); stickyCheck(); });
  setTimeout(function () { frameStyles(); run(); }, 700); setTimeout(frameStyles, 4000);
  window.hubR85 = { run: run, shades: shades };
})();
