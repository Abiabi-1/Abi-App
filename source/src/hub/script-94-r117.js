// ===== Round 117: look and feel – tooltips, section transition, popups that grow, items that settle, sparklines, header rings, density, accent row, scroll fades, bottom bar feedback, pull to refresh =====
(function () {
  'use strict';
  if (window.__r117) return; window.__r117 = true;
  var D = document, $ = function (i) { return D.getElementById(i); }, KEY = 'hub_r117_cfg', REDUCED = false, touchOnly = false;
  try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; touchOnly = !matchMedia('(hover:hover)').matches; } catch (e) {}
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cfg() { var c = jg(KEY, {}) || {}; return { density: c.density === 'compact' ? 'compact' : 'comfortable' }; }
  function setCfg(p) { var c = Object.assign(cfg(), p); try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function frameDocs() { var a = []; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id), d = f && f.contentDocument; if (d && d.documentElement && d.body) a.push(d); } catch (e) {} }); return a; }
  function alldocs() { return [D].concat(frameDocs()); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function buzz(ms) { try { window.hubExtras && window.hubExtras.buzz(ms); } catch (e) {} }

  // ---------------------------------------------------------------- 12. density
  function applyDensity() { var v = cfg().density; alldocs().forEach(function (d) { if (d.documentElement.getAttribute('data-density') !== v) d.documentElement.setAttribute('data-density', v); }); }
  // ---------------------------------------------------------------- 11. tooltips: long-press on a phone (hover on a computer is the R97 bubble, restyled)
  function hookTips(d) {
    if (d.__r117tip) return; d.__r117tip = 1; var bub = null, cur = null, lp = 0;
    function bubble() { if (!bub || !bub.isConnected) { bub = d.createElement('div'); bub.className = 'r117-tip'; bub.setAttribute('role', 'tooltip'); d.body.appendChild(bub); } return bub; }
    function show(el, text) {
      var b = bubble(); b.textContent = text; b.classList.remove('on'); b.style.left = '0px'; b.style.top = '0px'; var r = el.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, vw = d.documentElement.clientWidth, x = Math.max(6, Math.min(vw - w - 6, r.left + r.width / 2 - w / 2)), y = r.top - h - 8; if (y < 6) y = r.bottom + 8;
      b.style.left = x + 'px'; b.style.top = y + 'px'; requestAnimationFrame(function () { b.classList.add('on'); });
    }
    function hide() { if (bub) bub.classList.remove('on'); if (cur) { try { if (cur.__r117t != null) cur.setAttribute('title', cur.__r117t); } catch (e) {} cur = null; } }
    function take(el) { var t = el.getAttribute('title'); if (!t) return ''; el.__r117t = t; if (!el.getAttribute('aria-label') && !/\S/.test(el.textContent || '')) el.setAttribute('aria-label', t); el.removeAttribute('title'); return t; }
    // (the computer's hover tooltip already exists – R97 – and is only restyled in the sheet; this adds the phone's long-press)
    d.addEventListener('scroll', hide, true); d.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') hide(); }, true);
    d.addEventListener('touchstart', function (e) { clearTimeout(lp); var el = e.target && e.target.closest ? e.target.closest('[title],[data-r117t]') : null; if (!el) return; lp = setTimeout(function () { var t = el.getAttribute('title') || el.__r117t; if (!t) return; hide(); if (el.getAttribute('title')) take(el); cur = el; show(el, t); setTimeout(hide, 1800); }, 450); }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach(function (n) { d.addEventListener(n, function () { clearTimeout(lp); }, { passive: true }); });
  }
  // ---------------------------------------------------------------- 4. section change transition
  var VIEWS = ['frames', 'dashView', 'tasksView', 'dealsView', 'lostView', 'ticketsView', 'analyticsView'];
  function bump() { if (REDUCED) return; VIEWS.forEach(function (id) { var e = $(id); if (!e || e.style.display === 'none' || !e.offsetParent && id !== 'frames') return; e.classList.remove('r117-in'); void e.offsetWidth; e.classList.add('r117-in'); setTimeout(function () { e.classList.remove('r117-in'); }, 280); }); }
  function wrapShow() { var o = window.hubShow; if (typeof o !== 'function' || o.__r117) return; var w = function () { var r = o.apply(this, arguments); setTimeout(bump, 40); return r; }; w.__r117 = 1; window.hubShow = w; }
  setTimeout(wrapShow, 3600); setTimeout(wrapShow, 9000); setInterval(wrapShow, 15000);
  // ---------------------------------------------------------------- 5. popups grow from the pressed button, 6. items settle in
  var press = { x: 0, y: 0, t: 0 }; D.addEventListener('pointerdown', function (e) { press.x = e.clientX; press.y = e.clientY; press.t = Date.now(); }, true);
  var POP = '.tp-ov,.tc-ov,.ld-ov,.cm-ov,.fu-ov,.kt-ov,.qe-ov,.r86-menu,#r86Menu,.kt-pop', BOX = '.tp-sh,.tc-modal,.ld-modal,.qe-box,.kt-box,.kt-sheet,.r86-menu';
  var SETTLE = '#dealsView .cm-pc,#tasksView .tk-card,#lostView .ld-card,#ticketsView .tc-card,.r105-row,.r106-it', FADE = '.tp-sh,.tc-modal,.ld-modal,.qe-list,.qe-box,.r100-pg,.r86-ps,.kt-pop,.kt-body,.r105-list,.r86-pbody', ready = Date.now() + 4000;
  function fade(el) { if (!el || el.nodeType !== 1 || el.clientHeight < 80) return; var t = el.scrollTop > 4, b = el.scrollTop + el.clientHeight < el.scrollHeight - 4; el.classList.toggle('r117-fade-t', t); el.classList.toggle('r117-fade-b', b); }
  new MutationObserver(function (ms) {
    var settled = 0, adds = [];
    ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) { var n = m.addedNodes[i]; if (n.nodeType === 1) adds.push(n); } });
    adds.forEach(function (n) {
      try {
        if (!REDUCED && Date.now() - press.t < 700 && n.matches && n.matches(POP)) { var box = (n.matches(BOX) ? n : n.querySelector(BOX)) || n.firstElementChild; if (box) { var r = box.getBoundingClientRect(); box.style.setProperty('--r117-ox', Math.max(0, Math.min(r.width, press.x - r.left)) + 'px'); box.style.setProperty('--r117-oy', Math.max(0, Math.min(r.height, press.y - r.top)) + 'px'); box.classList.add('r117-grow'); setTimeout(function () { box.classList.remove('r117-grow'); }, 300); } }
        if (n.matches && (n.matches(FADE) || n.querySelector(FADE))) setTimeout(function () { (n.matches(FADE) ? [n] : [].slice.call(n.querySelectorAll(FADE))).forEach(fade); }, 60);
        if (!REDUCED && Date.now() > ready && adds.length <= 6 && n.matches && n.matches(SETTLE) && settled++ < 6) { n.classList.add('r117-new'); setTimeout(function () { n.classList.remove('r117-new'); }, 340); }
      } catch (e) {}
    });
  }).observe(D.body, { childList: true, subtree: true });
  alldocs().forEach(function (d) { d.addEventListener('scroll', function (e) { var t = e.target; if (t && t.nodeType === 1 && t.matches && t.matches(FADE)) fade(t); }, true); });
  // ---------------------------------------------------------------- 7. sparklines on the Dashboard tiles
  var MAPF = [[/call/i, 'calls'], [/whatsapp/i, 'whatsapp'], [/ticket/i, 'tickets'], [/won/i, 'won'], [/task|update/i, 'tasks'], [/entr/i, 'entries']];
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function sparks() {
    var v = $('dashView'); if (!v || !v.offsetParent || !window.hubToday || !window.hubToday.perDay) return; var tiles = v.querySelectorAll('.db-tile:not([data-r117])'); if (!tiles.length) return; var P = window.hubToday.perDay();
    [].forEach.call(tiles, function (t) {
      t.setAttribute('data-r117', '1'); var lab = (t.querySelector('span') || {}).textContent || '', f = ''; MAPF.forEach(function (m) { if (!f && m[0].test(lab)) f = m[1]; }); if (!f) return;
      var a = [], d = new Date(); for (var i = 13; i >= 0; i--) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i); a.push((P[ymd(x)] || {})[f] || 0); } var mx = Math.max.apply(null, a); if (!mx) return;
      var pts = a.map(function (n, i) { return [Math.round(i * 100 / 13), Math.round(20 - n * 18 / mx)]; }), path = 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L'), last = pts[pts.length - 1];
      t.insertAdjacentHTML('beforeend', '<svg class="r117-spark" viewBox="0 0 100 22" preserveAspectRatio="none" aria-label="Last 14 days"><path d="' + path + '"/><circle cx="' + last[0] + '" cy="' + last[1] + '" r="2"/></svg>');
    });
  }
  setInterval(function () { if (!D.hidden) { try { sparks(); } catch (e) {} } }, 2000);
  // ---------------------------------------------------------------- 10. rings on the Deals header
  function ringHtml(label, n, frac) { var c = 2 * Math.PI * 15, off = c * (1 - Math.max(0, Math.min(1, frac))); var SH = { 'open deals': 'Open', 'won this month': 'Won (month)', 'follow-ups due': 'Follow-ups' }; return '<span class="r117-ring" title="' + esc(n + ' ' + label) + '"><span class="r117-rg"><svg viewBox="0 0 38 38"><circle class="bg" cx="19" cy="19" r="15"/><circle class="fg" cx="19" cy="19" r="15" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + n + '</b></span><i>' + esc(SH[label] || label) + '</i></span>'; }   // Round 122: number inside the ring, short label under it
  function rings() {
    var v = $('dealsView'); if (!v || !v.offsetParent) return; var head = v.querySelector('.tc-head'); if (!head || !window.hubDeals) return; var L = []; try { L = window.hubDeals.deals().list; } catch (e) { return; }
    var CL = ['Closed Won All', 'Closed Lost All', 'Churn'], open = L.filter(function (d) { return CL.indexOf(d.stage || '') < 0; }), t = ymd(new Date()), due = open.filter(function (d) { return d.meta && d.meta.follow && d.meta.follow <= t; }).length, now = new Date(), ms = ymd(new Date(now.getFullYear(), now.getMonth(), 1)), won = 0, goal = 10;
    try { won = window.hubLib.won(ms, t).length; goal = (jg('hub_goals_v1', {}) || {}).month || 10; } catch (e) {}
    var h = ringHtml('open deals', open.length, L.length ? open.length / L.length : 0) + ringHtml('won this month', won, goal ? won / goal : 0) + ringHtml('follow-ups due', due, open.length ? due / open.length : 0), box = head.querySelector('.r117-rings');
    if (!box) { box = D.createElement('div'); box.className = 'r117-rings'; head.appendChild(box); } if (box.__h !== h) { box.__h = h; box.innerHTML = h; }
  }
  setInterval(function () { if (!D.hidden) { try { rings(); } catch (e) {} } }, 3000);
  // ---------------------------------------------------------------- 14 / 12. Settings → Overview: accent colours + density
  function lookHtml() {
    var P = [], cur = ''; try { P = window.hubPalette.list(); cur = window.hubPalette.current(); } catch (e) {} var c = cfg();
    return '<h5>Look</h5><p class="st6-d">Glow colour</p><div class="r117-sw">' + P.map(function (p) { var col = '#e11d2e'; try { var tk = window.hubPalette.tokens(p.id)[0]; col = 'rgb(' + tk.slice(0, 3).join(',') + ')'; } catch (e) {} return '<button type="button" data-r117="pal" data-id="' + esc(p.id) + '" class="' + (p.id === cur ? 'on' : '') + '" style="--c:' + col + '" title="' + esc(p.name) + '" aria-label="' + esc(p.name) + '"></button>'; }).join('') + '<button type="button" data-r117="pal" data-id="custom" class="' + (cur === 'custom' ? 'on' : '') + '" style="--c:' + (function () { try { var tk = window.hubPalette.tokens('custom')[1]; return cur === 'custom' ? 'rgb(' + tk.join(',') + ')' : 'conic-gradient(#f43f5e,#f59e0b,#84cc16,#10b981,#06b6d4,#3b82f6,#8b5cf6,#ec4899,#f43f5e)'; } catch (e) { return '#2f6bff'; } })() + '" title="Custom colour" aria-label="Custom colour"></button></div><p class="st6-d">Spacing</p><div class="r101-days"><button type="button" data-r117="dens" data-v="comfortable" class="' + (c.density === 'comfortable' ? 'on' : '') + '">Comfortable</button><button type="button" data-r117="dens" data-v="compact" class="' + (c.density === 'compact' ? 'on' : '') + '">Compact</button></div>';
  }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r117Look'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r117Look'; c.className = 'r86-card r88-card'; c.innerHTML = lookHtml(); cards.insertBefore(c, cards.firstChild ? cards.children[Math.min(1, cards.children.length - 1)] : null); }
  setInterval(function () { if (!D.hidden) place(); }, 1600);
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r117]'); if (!b) return; var a = b.getAttribute('data-r117'); e.preventDefault(); e.stopPropagation();
    if (a === 'pal') { try { if (b.getAttribute('data-id') === 'custom') window.hubPalette.openPicker(); else window.hubPalette.apply(b.getAttribute('data-id')); } catch (x) {} } else if (a === 'dens') { setCfg({ density: b.getAttribute('data-v') }); applyDensity(); }
    var c = $('r117Look'); if (c) c.innerHTML = lookHtml();
  }, true);
  // ---------------------------------------------------------------- 16. bottom bar press feedback
  D.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('#dock49 .dk-i'); if (!t) return; t.classList.add('r117-press'); buzz(8); var off = function () { t.classList.remove('r117-press'); }; setTimeout(off, 220); }, true);
  // ---------------------------------------------------------------- 17. pull down to refresh (Dashboard)
  var ptr = null, y0 = 0, pulling = false, pd = 0;
  function ptrEl() { if (!ptr || !ptr.isConnected) { ptr = D.createElement('div'); ptr.className = 'r117-ptr'; ptr.innerHTML = '<svg viewBox="0 0 34 34"><circle class="bg" cx="17" cy="17" r="14"/><circle class="fg" cx="17" cy="17" r="14"/></svg>'; D.body.appendChild(ptr); } return ptr; }
  function atTop() { var v = ['dashView', 'dealsView', 'ticketsView'].map($).filter(function (x) { return x && x.offsetParent; })[0]; return v && (v.scrollTop || 0) === 0 && (window.scrollY || 0) === 0; }   // Round 128: where it is useful – Dashboard, Deals, Tickets
  D.addEventListener('touchstart', function (e) { pulling = false; pd = 0; if (!atTop() || e.touches.length !== 1 || !e.target.closest('#dashView,#dealsView,#ticketsView')) return; y0 = e.touches[0].clientY; pulling = true; }, { passive: true });
  D.addEventListener('touchmove', function (e) { if (!pulling) return; pd = e.touches[0].clientY - y0; if (pd <= 6) return; var p = ptrEl(); p.style.opacity = Math.min(1, pd / 50); p.style.transform = 'translateY(' + Math.min(24, pd / 3) + 'px)'; p.querySelector('.fg').style.strokeDashoffset = 88 * (1 - Math.min(1, pd / 90)); }, { passive: true });
  D.addEventListener('touchend', function () {
    if (!pulling) return; pulling = false; var p = ptr; if (!p) return;
    if (pd >= 90) { p.classList.add('spin'); p.style.opacity = 1; p.style.transform = 'translateY(24px)'; buzz(14); Promise.resolve(window.hubCloud && window.hubCloud.syncNow ? window.hubCloud.syncNow() : null).then(function () { toast(window.hubCloud && window.hubCloud.syncNow ? 'Synced' : 'Refreshed'); }, function () { toast('Could not sync (offline?)'); }).then(function () { p.classList.remove('spin'); p.style.opacity = 0; p.style.transform = 'translateY(-20px)'; try { window.hubToday && window.hubToday.paint(); } catch (e) {} }); }
    else { p.style.opacity = 0; p.style.transform = 'translateY(-20px)'; }
  }, { passive: true });
  // ---------------------------------------------------------------- frames: tooltips, density, fades
  function hookFrames() { frameDocs().forEach(function (d) { hookTips(d); if (!d.__r117f) { d.__r117f = 1; d.addEventListener('scroll', function (e) { var t = e.target; if (t && t.nodeType === 1 && t.matches && t.matches(FADE)) fade(t); }, true); } }); applyDensity(); }
  hookTips(D); applyDensity(); hookFrames(); setInterval(hookFrames, 3000); ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(hookFrames, 120); }); });
  window.hubR117 = { applyDensity: applyDensity, cfg: cfg, sparks: sparks, rings: rings, bump: bump };
})();
