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
      layer.appendChild(el); stars.push({ el: el, z: z, x: 0, y: 0, px: x / 100, py: y / 100, h: sz / 2 });
    }
    var sky = $('r191Sky'); if (sky && sky.parentNode) sky.parentNode.insertBefore(layer, sky.nextSibling); else D.body.insertBefore(layer, D.body.firstChild);
  }
  // R455: star places come from their % and the window size; reading them from the page every frame stalled each section switch
  var vw = innerWidth, vh = innerHeight; window.addEventListener('resize', function () { vw = innerWidth; vh = innerHeight; });
  function loop() {
    raf = 0; var still = true, R = 150;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], tx = 0, ty = 0, el = s.el;
      if (ptr && ptr.on) { var dx = s.px * vw + s.h - ptr.x, dy = s.py * vh + s.h - ptr.y, d = Math.sqrt(dx * dx + dy * dy); if (d < R && d > .1) { var k = Math.pow(1 - d / R, 2) * 16 * (.4 + s.z); tx += dx / d * k; ty += dy / d * k; } }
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
