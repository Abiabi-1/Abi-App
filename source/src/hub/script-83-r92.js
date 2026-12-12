// ===== Round 92: our own date / month / time pickers and drop-down lists (black glass, glow), save flash =====
// The real <input> / <select> stays in the page: its value is set and its input + change events are fired, so saving and syncing work as before.
// Works in the hub and in both embedded pages. If anything fails the browser's own control still works (the handlers only open ours when they can).
(function () {
  'use strict';
  if (window.__r92) return; window.__r92 = true;
  var D = document, MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], MS = MON.map(function (m) { return m.slice(0, 3); });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function small(doc) { var w = doc.defaultView; if (w.innerWidth <= 820) return true; var q = w.__r92mq; if (q === undefined) { try { q = w.__r92mq = w.matchMedia ? w.matchMedia('(pointer: coarse)') : null; } catch (e) { q = w.__r92mq = null; } } return !!(q && q.matches); }
  function fire(doc, el) { var w = doc.defaultView; try { el.dispatchEvent(new w.Event('input', { bubbles: true })); el.dispatchEvent(new w.Event('change', { bubbles: true })); } catch (e) {} }

  // ---------------------------------------------------------------- pop-up shell
  function closePop(doc) { var p = doc.__r92p; if (!p) return; doc.__r92p = null; try { p.el.remove(); if (p.bd) p.bd.remove(); } catch (e) {} doc.removeEventListener('keydown', p.key, true); doc.removeEventListener('pointerdown', p.out, true); doc.removeEventListener('scroll', p.scr, true); try { if (p.anchor && !p.keepFocus) p.anchor.focus({ preventScroll: true }); } catch (e) {} }
  function openShell(doc, anchor, html, cls, onKey) {
    closePop(doc); var w = doc.defaultView, sheet = small(doc), el = doc.createElement('div'), bd = null;
    el.className = 'r92-pop ' + cls + (sheet ? ' r92-sheet' : ''); el.innerHTML = html; el.setAttribute('tabindex', '-1');
    if (sheet) { bd = doc.createElement('div'); bd.className = 'r92-bd'; doc.body.appendChild(bd); }
    doc.body.appendChild(el);
    var p = { el: el, bd: bd, anchor: anchor };
    p.key = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePop(doc); return; } if (onKey && onKey(e)) { e.preventDefault(); e.stopPropagation(); } };
    p.out = function (e) { if (!el.contains(e.target) && e.target !== anchor) closePop(doc); };
    p.scr = function (e) { if (!el.contains(e.target) && !sheet) closePop(doc); };
    doc.addEventListener('keydown', p.key, true); doc.addEventListener('pointerdown', p.out, true); doc.addEventListener('scroll', p.scr, true);
    doc.__r92p = p;
    if (!sheet) {   // below the box, flipped above when there is no room; always inside the screen
      var r = anchor.getBoundingClientRect(), vw = w.innerWidth, vh = w.innerHeight; el.style.minWidth = Math.min(Math.max(r.width, 150), vw - 16) + 'px'; el.style.maxHeight = Math.min(360, vh - 16) + 'px';
      var h = el.offsetHeight, wd = el.offsetWidth, top = r.bottom + 6; if (top + h > vh - 8) top = Math.max(8, r.top - h - 6); if (top + h > vh - 8) top = Math.max(8, vh - h - 8);
      el.style.top = Math.round(top) + 'px'; el.style.left = Math.round(Math.min(Math.max(8, r.left), vw - wd - 8)) + 'px';
    }
    return p;
  }

  // ---------------------------------------------------------------- drop-down list
  function openSelect(doc, sel) {
    var rows = [], i = 0;
    Array.prototype.forEach.call(sel.children, function (c) {
      if (c.tagName === 'OPTGROUP') { rows.push({ g: c.label }); Array.prototype.forEach.call(c.children, function (o) { if (o.tagName === 'OPTION' && !o.hidden) rows.push({ o: o }); }); }
      else if (c.tagName === 'OPTION' && !c.hidden) rows.push({ o: c });
    });
    var hot = -1; rows.forEach(function (r, k) { if (r.o && r.o.index === sel.selectedIndex) hot = k; });
    var html = rows.map(function (r, k) { return r.g != null ? '<div class="r92-gh">' + esc(r.g) + '</div>' : '<div class="r92-opt' + (r.o.index === sel.selectedIndex ? ' on' : '') + (r.o.disabled ? ' dis' : '') + '" role="option" data-k="' + k + '">' + (esc(r.o.textContent) || '&nbsp;') + '</div>'; }).join('');
    var buf = '', bt = 0;
    function mark(k) { var all = p.el.querySelectorAll('.r92-opt'); Array.prototype.forEach.call(all, function (x) { x.classList.toggle('hot', +x.getAttribute('data-k') === k); }); var h = p.el.querySelector('.r92-opt.hot'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'nearest' }); hot = k; }
    function step(d) { var k = hot; do { k += d; } while (k >= 0 && k < rows.length && (!rows[k].o || rows[k].o.disabled)); if (k >= 0 && k < rows.length) mark(k); }
    function pick(k) { var r = rows[k]; if (!r || !r.o || r.o.disabled) return; sel.selectedIndex = r.o.index; closePop(doc); fire(doc, sel); }
    var p = openShell(doc, sel, '<div class="r92-lst" role="listbox">' + html + '</div>', 'r92-list', function (e) {
      if (e.key === 'ArrowDown') { step(1); return true; } if (e.key === 'ArrowUp') { step(-1); return true; }
      if (e.key === 'Enter' || e.key === ' ') { if (hot >= 0) pick(hot); return true; }
      if (e.key === 'Home') { step(-9999); return true; } if (e.key === 'End') { mark(rows.length); step(-1); return true; }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { clearTimeout(bt); buf += e.key.toLowerCase(); bt = setTimeout(function () { buf = ''; }, 700); for (var k = 0; k < rows.length; k++) if (rows[k].o && !rows[k].o.disabled && rows[k].o.textContent.trim().toLowerCase().indexOf(buf) === 0) { mark(k); break; } return true; }
      return false;
    });
    try { var nOpt = rows.filter(function (r) { return r.o; }).length; if (small(doc) && nOpt >= 8 && rows.every(function (r) { return r.g != null || String(r.o.textContent || '').trim().length <= 8; })) p.el.classList.add('r92-hours'); } catch (e) {}
    p.el.addEventListener('click', function (e) { var o = e.target.closest('.r92-opt'); if (o) pick(+o.getAttribute('data-k')); });
    p.el.addEventListener('pointermove', function (e) { var o = e.target.closest && e.target.closest('.r92-opt'); if (o && !o.classList.contains('hot')) mark(+o.getAttribute('data-k')); });
    mark(hot); var on = p.el.querySelector('.r92-opt.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
  }

  // ---------------------------------------------------------------- date / month picker
  function limits(inp) { return { min: inp.min || '', max: inp.max || '' }; }
  function openDate(doc, inp) {
    var month = inp.type === 'month', L = limits(inp), now = new Date(), v = inp.value || '', sel = v, base = v ? new Date((month ? v + '-01' : v) + 'T12:00:00') : now; if (isNaN(base)) base = now;
    var y = base.getFullYear(), m = base.getMonth();
    function dis(k) { return (L.min && k < L.min) || (L.max && k > L.max); }
    function paint() {
      var html = '<div class="r92-ch"><span class="r92-nv" data-a="prev" aria-label="Previous">‹</span><b class="r92-ttl">' + (month ? y : MON[m] + ' ' + y) + '</b><span class="r92-nv" data-a="next" aria-label="Next">›</span></div>';
      if (month) html += '<div class="r92-mg">' + MS.map(function (n, i) { var k = y + '-' + pad(i + 1); return '<span class="r92-d' + (k === sel ? ' on' : '') + (k === now.getFullYear() + '-' + pad(now.getMonth() + 1) ? ' td' : '') + (dis(k) ? ' dis' : '') + '" data-v="' + k + '">' + n + '</span>'; }).join('') + '</div>';
      else {
        var first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), t = ymd(now), g = 'SMTWTFS'.split('').map(function (c) { return '<i class="r92-w">' + c + '</i>'; }).join('');
        for (var i = 0; i < first; i++) g += '<i></i>';
        for (var d = 1; d <= days; d++) { var k = y + '-' + pad(m + 1) + '-' + pad(d); g += '<span class="r92-d' + (k === sel ? ' on' : '') + (k === t ? ' td' : '') + (dis(k) ? ' dis' : '') + '" data-v="' + k + '">' + d + '</span>'; }
        html += '<div class="r92-cg">' + g + '</div>';
      }
      html += '<div class="r92-cf"><span class="r92-b" data-a="today">' + (month ? 'This month' : 'Today') + '</span>' + (inp.required ? '' : '<span class="r92-b" data-a="clear">Clear</span>') + '<span class="r92-b" data-a="done">Done</span></div>';
      p.el.innerHTML = html;
    }
    var p = openShell(doc, inp, '', 'r92-cal');
    function set(val) { inp.value = val; sel = val; fire(doc, inp); }
    p.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-a],[data-v]'); if (!t) return; var a = t.getAttribute('data-a'), val = t.getAttribute('data-v');
      if (val) { if (t.classList.contains('dis')) return; set(val); closePop(doc); return; }
      if (a === 'prev') { if (month) y--; else { m--; if (m < 0) { m = 11; y--; } } paint(); } else if (a === 'next') { if (month) y++; else { m++; if (m > 11) { m = 0; y++; } } paint(); }
      else if (a === 'today') { var k = month ? now.getFullYear() + '-' + pad(now.getMonth() + 1) : ymd(now); if (!dis(k)) { set(k); closePop(doc); } }
      else if (a === 'clear') { set(''); closePop(doc); } else if (a === 'done') closePop(doc);
    });
    paint();
  }

  // ---------------------------------------------------------------- time picker
  function openTime(doc, inp) {
    var v = /^(\d\d):(\d\d)/.exec(inp.value || ''), h24 = v ? +v[1] : 12, mi = v ? +v[2] : 0, stepM = inp.step && +inp.step >= 60 ? Math.round(+inp.step / 60) : 1;
    var h = h24 % 12 || 12, pm = h24 >= 12;
    function val() { return pad((h % 12) + (pm ? 12 : 0)) + ':' + pad(mi); }
    function paint() {
      var H = '', M = '', i; for (i = 1; i <= 12; i++) H += '<span class="r92-d' + (i === h ? ' on' : '') + '" data-h="' + i + '">' + pad(i) + '</span>';
      for (i = 0; i < 60; i += stepM) M += '<span class="r92-d' + (i === mi ? ' on' : '') + '" data-m="' + i + '">' + pad(i) + '</span>';
      p.el.innerHTML = '<div class="r92-tc"><div class="r92-col" data-c="h">' + H + '</div><div class="r92-col" data-c="m">' + M + '</div><div class="r92-col r92-ap"><span class="r92-d' + (!pm ? ' on' : '') + '" data-p="0">AM</span><span class="r92-d' + (pm ? ' on' : '') + '" data-p="1">PM</span></div></div><div class="r92-cf"><span class="r92-b" data-a="now">Now</span><span class="r92-b" data-a="done">Done</span></div>';
      Array.prototype.forEach.call(p.el.querySelectorAll('.r92-d.on'), function (x) { var c = x.parentNode; if (c.scrollTop !== undefined) c.scrollTop = Math.max(0, x.offsetTop - c.clientHeight / 2 + x.offsetHeight / 2 - c.offsetTop); });
    }
    var p = openShell(doc, inp, '', 'r92-time');
    function apply() { inp.value = val(); fire(doc, inp); }
    p.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-h],[data-m],[data-p],[data-a]'); if (!t) return;
      if (t.hasAttribute('data-h')) h = +t.getAttribute('data-h'); else if (t.hasAttribute('data-m')) mi = +t.getAttribute('data-m'); else if (t.hasAttribute('data-p')) pm = t.getAttribute('data-p') === '1';
      else { var a = t.getAttribute('data-a'); if (a === 'done') { closePop(doc); return; } if (a === 'now') { var n = new Date(); h = n.getHours() % 12 || 12; pm = n.getHours() >= 12; mi = n.getMinutes() - (n.getMinutes() % stepM); } }
      apply(); paint();
    });
    paint();
  }

  // ---------------------------------------------------------------- hooks
  var PK = { date: 1, month: 1, time: 1 };
  function usable(el) { return el && !el.disabled && !el.readOnly && !el.hasAttribute('data-native') && el.getClientRects().length > 0; }
  function openFor(doc, el) { if (el.tagName === 'SELECT') openSelect(doc, el); else if (el.type === 'time') openTime(doc, el); else openDate(doc, el); }
  function hook(doc) {
    if (!doc || doc.__r92 || !doc.body) return; doc.__r92 = 1; var w = doc.defaultView;
    var src = D.getElementById('hubR92'); if (doc !== D && src && !doc.getElementById('r92Fr')) { var s = doc.createElement('style'); s.id = 'r92Fr'; s.textContent = src.textContent; (doc.head || doc.documentElement).appendChild(s); }
    var swallow = null;
    function target(e) {
      var t = e.target; if (!t || !t.closest) return null; var sel = t.closest('select'); if (sel && !sel.multiple && !(sel.size > 1) && usable(sel)) return sel;
      var inp = t.tagName === 'INPUT' ? t : null; if (inp && PK[inp.type] && usable(inp)) { var r = inp.getBoundingClientRect(); if (small(doc) || e.clientX > r.right - 36) return inp; }
      return hit(e);
    }
    // R198: on a phone the date / time / month boxes cannot be touched (pointer-events none), so the tap lands on what is behind them: find the box by position
    function hit(e) {
      if (!small(doc)) return null; var x = e.clientX, y = e.clientY, tt = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]); if (tt) { x = tt.clientX; y = tt.clientY; }
      if (x == null || (!x && !y)) return null; var L = doc.querySelectorAll('input,select');
      for (var i = 0; i < L.length; i++) { var n = L[i]; if (n.tagName === 'SELECT' ? (n.multiple || n.size > 1 || !usable(n)) : (!PK[n.type] || !usable(n))) continue; var r = n.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
        var top = null; try { n.style.setProperty('pointer-events', 'auto', 'important'); top = doc.elementFromPoint(x, y); } catch (er) {} finally { n.style.removeProperty('pointer-events'); }   // is this box the topmost thing at that point (nothing laid over it)?
        var lb = n.labels && n.labels.length ? n.labels[0] : null; if (top === n || (lb && top && (lb === top || lb.contains(top)))) return n; }
      return null;
    }
    doc.addEventListener('mousedown', function (e) { if (e.button) return; var el = target(e); if (!el) return; e.preventDefault(); swallow = el; if (!small(doc)) { try { el.focus({ preventScroll: true }); } catch (x) {} } openFor(doc, el); }, true);
    // touch (iPhone): stop the native picker – open only the app one on a clean tap
    var tp = null;
    // R194: while a finger is on a drop-down / date / time box the native control cannot be hit, so the iPhone's own picker can never open beside ours
    var npe = null; function pe(el, on) { try { if (on) { if (!npe) { npe = { el: el, v: el.style.getPropertyValue('pointer-events'), p: el.style.getPropertyPriority('pointer-events') }; el.style.setProperty('pointer-events', 'none', 'important'); } } else if (npe) { var o = npe; npe = null; if (o.v) o.el.style.setProperty('pointer-events', o.v, o.p); else o.el.style.removeProperty('pointer-events'); } } catch (x) {} }
    doc.addEventListener('touchstart', function (e) { var t = e.touches && e.touches[0]; tp = t && target(e) ? { x: t.clientX, y: t.clientY, el: target(e) } : null; pe(null, false); if (tp) pe(tp.el, true); }, { capture: true, passive: true });
    doc.addEventListener('touchcancel', function () { pe(null, false); }, true);
    doc.addEventListener('touchend', function () { setTimeout(function () { pe(null, false); }, 450); }, { capture: true, passive: true });
    doc.addEventListener('touchend', function (e) { if (!tp) return; var t = e.changedTouches && e.changedTouches[0], el = tp.el, mv = t ? Math.abs(t.clientX - tp.x) + Math.abs(t.clientY - tp.y) : 99; tp = null; if (mv > 10 || !el.isConnected) return; e.preventDefault(); swallow = el; if (!PK[el.type] && !small(doc)) { try { el.focus({ preventScroll: true }); } catch (x) {} } if (!(doc.__r92p && doc.__r92p.anchor === el)) openFor(doc, el); }, { capture: true, passive: false });
    doc.addEventListener('click', function (e) { var el = target(e); if (!el) return; e.preventDefault(); if (swallow === el) { swallow = null; return; } if (!(doc.__r92p && doc.__r92p.anchor === el)) openFor(doc, el); }, true);   // touch browsers that skip mousedown
    doc.addEventListener('keydown', function (e) { var t = e.target; if (!t || !t.tagName || doc.__r92p) return; var isSel = t.tagName === 'SELECT' && !t.multiple && usable(t), isIn = t.tagName === 'INPUT' && PK[t.type] && usable(t); if (!isSel && !isIn) return; if ((isSel && (e.key === ' ')) || e.key === 'F4' || (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp'))) { e.preventDefault(); openFor(doc, t); } }, true);
    // R209: on a phone the browser's own suggestion list (<input list>) is replaced by the app's list, so the iPhone never draws its own beside it
    var dlp = null;
    function dlClose() { if (dlp) { try { dlp.remove(); } catch (x) {} dlp = null; } }
    function dlConv(t) { if (t && t.tagName === 'INPUT' && t.hasAttribute('list') && small(doc)) { t.setAttribute('data-dl', t.getAttribute('list')); t.removeAttribute('list'); } }
    function dlShow(t) {
      dlClose(); if (!small(doc) || !t.getAttribute('data-dl')) return; var q = String(t.value || '').trim().toLowerCase(); if (!q) return;
      var l = doc.getElementById(t.getAttribute('data-dl')); if (!l) return; var all = [], seen = {}, i, v;
      for (i = 0; i < l.options.length && all.length < 400; i++) { v = l.options[i].value; if (v && !seen[v] && v.toLowerCase().indexOf(q) >= 0 && v.toLowerCase() !== q) { seen[v] = 1; all.push(v); } }
      all.sort(function (a, b) { return (a.toLowerCase().indexOf(q) === 0 ? 0 : 1) - (b.toLowerCase().indexOf(q) === 0 ? 0 : 1); }); all = all.slice(0, 8); if (!all.length) return;
      var r = t.getBoundingClientRect(), vh = (w.visualViewport && w.visualViewport.height) || w.innerHeight, el = doc.createElement('div'); el.className = 'r92-dl';
      el.innerHTML = all.map(function (x) { return '<button type="button" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
      el.style.left = Math.max(6, r.left) + 'px'; el.style.width = Math.min(r.width, w.innerWidth - 12) + 'px';
      if (r.bottom + 260 > vh && r.top > 200) el.style.bottom = (w.innerHeight - r.top + 4) + 'px'; else el.style.top = (r.bottom + 4) + 'px';
      el.addEventListener('mousedown', function (e) { e.preventDefault(); }); el.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
      el.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b) return; e.preventDefault(); e.stopPropagation(); t.value = b.getAttribute('data-v'); t.__dpOk = 1; fire(doc, t); t.__dpOk = 0; dlClose(); });
      (doc.body || doc.documentElement).appendChild(el); dlp = el;
    }
    doc.addEventListener('touchstart', function (e) { dlConv(e.target); }, { capture: true, passive: true });
    doc.addEventListener('focusin', function (e) { dlConv(e.target); }, true);
    doc.addEventListener('input', function (e) { var t = e.target; if (t && t.tagName === 'INPUT') { dlConv(t); if (t.getAttribute('data-dl')) dlShow(t); } }, true);
    doc.addEventListener('focusout', function () { setTimeout(dlClose, 150); }, true);
    doc.addEventListener('scroll', dlClose, true);
    var npw = -1; function np() { try { if (npw === w.innerWidth) return; npw = w.innerWidth; doc.documentElement.classList.toggle('r92-np', small(doc)); } catch (x) {} } np(); w.addEventListener('resize', np);
    try { var P0 = w.HTMLInputElement.prototype, of = P0.focus; if (of && !P0.__r198f) { P0.__r198f = 1; P0.focus = function () { if (PK[this.type] && this.ownerDocument.documentElement.classList.contains('r92-np')) return; return of.apply(this, arguments); }; } } catch (e) {}
    try { var P = w.HTMLInputElement.prototype, orig = P.showPicker; if (orig && !P.__r92) { P.__r92 = 1; P.showPicker = function () { if (PK[this.type] && usable(this)) { openFor(doc, this); return; } return orig.apply(this, arguments); }; } } catch (e) {}
    // save flash: a short glow on the card you last touched when a "saved" style notice appears
    var last = null; doc.addEventListener('pointerdown', function (e) { last = e.target && e.target.closest ? e.target.closest('.tk-card,.cm-card,.dl-card,.ld-card,.entry,.section') : null; }, true);
    doc.__r92last = function () { return last; };
  }
  function flash(el) { if (!el || !el.isConnected) return; el.classList.remove('r92-flash'); void el.offsetWidth; el.classList.add('r92-flash'); setTimeout(function () { el.classList.remove('r92-flash'); }, 900); }
  // notices come from the hub (toasts / undo bar) – flash the card last touched in whichever page it was
  new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && /bk-toast|r83-bar/.test(n.className || '')) { var docs = [D].concat(['fDay', 'fDeals'].map(function (id) { var f = D.getElementById(id); return f && f.contentDocument; })); docs.forEach(function (d) { if (d && d.__r92last) flash(d.__r92last()); }); } }); }); }).observe(D.body, { childList: true });
  function sweep() { hook(D); ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id); if (f && f.contentDocument && f.contentDocument.body) hook(f.contentDocument); } catch (e) {} }); }
  ['fDay', 'fDeals'].forEach(function (id) { var f = D.getElementById(id); if (f) f.addEventListener('load', function () { setTimeout(sweep, 80); setTimeout(sweep, 800); }); });
  sweep(); setTimeout(sweep, 1500); setInterval(sweep, 4000);
  window.hubR92 = { sweep: sweep, openSelect: openSelect, openDate: openDate, openTime: openTime, close: function () { closePop(D); } };
})();
