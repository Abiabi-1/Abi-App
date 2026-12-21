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
