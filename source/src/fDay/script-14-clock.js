/* Round 25 — Day End: time-clock chip in the header + live refresh of the report (runs inside this frame) */
(function () {
  'use strict';
  if (window.__hubClockF) return; window.__hubClockF = 1;
  var doc = document;
  function hr() { try { return window.parent && window.parent.hubHR; } catch (e) { return null; } }
  function mount() {
    var right = doc.querySelector('.header-right'); if (!right) return;
    if (doc.getElementById('clkChip')) return;
    var b = doc.createElement('button'); b.type = 'button'; b.id = 'clkChip'; b.className = 'clk-chip'; b.title = 'Time clock — clock in / out, breaks'; b.setAttribute('aria-label', 'Time clock');
    b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/></svg><span id="clkTxt">Clock in</span>';
    b.addEventListener('click', function () { var h = hr(); if (h) h.openClock(); });
    right.insertBefore(b, right.firstChild);
    var c = (hr() && hr().chip && hr().chip()) || null; if (c) window.__hubHRTick(c.text, c.state);
  }
  window.__hubHRTick = function (txt, st) { var t = doc.getElementById('clkTxt'), b = doc.getElementById('clkChip'); if (t) t.textContent = txt; if (b && b.getAttribute('data-clk') !== String(st)) b.setAttribute('data-clk', st); };
  window.__hubHRChanged = function () { try { if (typeof renderReport === 'function') renderReport(); } catch (e) {} };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', mount); else mount();
})();
/* Round 26 — adjustable exact times + clock strip on the moon/shift card */
(function () {
  'use strict';
  var doc = document;
  function hr() { try { return window.parent && window.parent.hubHR; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tm(ts) { var h = hr(); return h && ts ? h.time.t(ts) : ''; }
  // small time dialog
  function askTime(title, ms, cb) {
    var o = doc.createElement('div'); o.className = 'clk-ov'; var d = ms ? new Date(ms) : new Date();
    var v = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    o.innerHTML = '<div class="clk-dl"><b>' + esc(title) + '</b><input type="time" step="1" value="' + v + '"><div class="clk-ft"><button type="button" data-x>Cancel</button><button type="button" class="p" data-ok>Save</button></div></div>';
    doc.body.appendChild(o); var inp = o.querySelector('input'); setTimeout(function () { inp.focus(); }, 30);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); else if (e.target.hasAttribute('data-ok')) { var p = (inp.value || '').split(':'); if (p.length < 2) return; o.remove(); cb(+p[0], +p[1], +(p[2] || 0)); } });
  }
  function dayDate() { var k = (typeof state !== 'undefined' && state.date) || ''; var p = k.split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : new Date(); }
  doc.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-edat]'); if (!c) return;
    var en = c.closest('.entry'), del = en && en.querySelector('[data-del]'); if (!del) return;
    var hk = del.dataset.hk, sk = del.dataset.sk, i = parseInt(del.dataset.i, 10), slot = state.hours[hk], e0 = slot[sk][i], cur = atGet(slot, sk, i, e0);
    askTime('Exact time of this entry', cur || 0, function (h, m, s) {
      var d = dayDate(); d.setHours(h, m, s, 0); var ms = d.getTime();
      atSet(slot, sk, i, ms); if (e0 && typeof e0 === 'object') e0.at = ms;
      saveState(); renderBlocks(); renderReport(); try { toast('Time set to ' + xTime(ms)); } catch (x) {}
    });
  });
  // clock strip on the shift (moon) card
  function strip() {
    var card = doc.querySelector('.shift-card'); if (!card) return null; var s = doc.getElementById('clkStrip');
    if (!s) { s = doc.createElement('div'); s.id = 'clkStrip'; s.className = 'clk-strip'; card.appendChild(s);
      s.addEventListener('click', function (e) {
        var pkb = e.target.closest('[data-cpick]'); if (pkb) { var hh = hr(); if (hh && hh.pick) hh.pick(pkb.getAttribute('data-cpick'), pkb.getAttribute('data-cpick') === 'bs' ? { bt: 'meal' } : {}); return; }
        var b = e.target.closest('[data-ca]'); if (!b) return; var h = hr(); if (!h) return; var a = b.getAttribute('data-ca');
        if (a === 'bs') h.act('bs', { bt: 'meal' }); else h.act(a);
      });
      var lpT = null, lpDone = false;
      function pickFor(b) { var a = b.getAttribute('data-ca'), hh = hr(); if (hh && hh.pick) hh.pick(a, a === 'bs' ? { bt: 'meal' } : {}); }
      s.addEventListener('contextmenu', function (e) { var b = e.target.closest('[data-ca]'); if (!b) return; e.preventDefault(); pickFor(b); });
      s.addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-ca]'); if (!b || e.pointerType === 'mouse') return; lpDone = false; clearTimeout(lpT); lpT = setTimeout(function () { lpDone = true; pickFor(b); }, 550); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { s.addEventListener(ev, function () { clearTimeout(lpT); }); });
      s.addEventListener('click', function (e) { if (lpDone) { lpDone = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
      s.addEventListener('dblclick', function (e) { var d = e.target.closest('[data-pdel]'); if (!d) return; var h = hr(); if (h && h.delQuick) { e.preventDefault(); h.delQuick(state.date, d.getAttribute('data-id')); } });
      s.addEventListener('click', function (e) {
        if (e.target.closest('[data-pdel]')) { e.stopPropagation(); try { toast('Double-click the ✕ to delete this entry'); } catch (x) {} return; }
        var t = e.target.closest('[data-pt]'); if (!t) return; var h = hr(); if (!h) return; var k = state.date, id = t.getAttribute('data-id'), ms = +t.getAttribute('data-ms');
        askTime('Adjust ' + t.getAttribute('data-lb') + ' time', ms, function (hh, mm, ss) { var d = dayDate(); d.setHours(hh, mm, ss, 0); h.adjust(k, id, d.getTime(), 'Adjusted in Day End'); });
      });
    }
    return s;
  }
  function renderStrip() {
    var s = strip(), h = hr(); if (!s || !h) return; var k = state.date, st = h.status(), isToday = k === h.today(), lb = h.lastBy(k), btn = '';
    if (isToday) {
      var pk = function (a) { return ''; }, wb = function (a, cls, tx) { return '<span class="clk-bw"><button type="button"' + (cls ? ' class="' + cls + '"' : '') + ' data-ca="' + a + '" title="Tap to clock now · long-press or right-click to pick the time">' + tx + '</button>' + pk(a) + '</span>'; };
      if (st.state === 'out') btn = wb('in', 'p', 'Clock in');
      else if (st.state === 'work') btn = wb('bs', '', 'Break') + wb('out', 'p', 'Clock out');
      else btn = wb('be', 'p', 'End break') + wb('out', '', 'Clock out');
    }
    function chip(label, p) { return '<span class="clk-t' + (p ? '' : ' none') + '"' + (!p && isToday ? ' data-cpick="' + ({ In: 'in', Break: 'bs', Back: 'be', Out: 'out' })[label] + '" title="Tap to enter this time"' : '') + (p ? ' data-pt data-id="' + p.id + '" data-ms="' + p.at + '" data-lb="' + label + '" title="Tap to adjust"' : '') + '><small>' + label + '</small><b>' + (p ? esc(tm(p.at)) : '—') + '</b>' + (p ? '<button type="button" class="clk-del" data-pdel data-id="' + p.id + '" title="Double-click to delete" aria-label="Delete ' + label + ' entry (double-click)">×</button>' : '') + '</span>'; }
    s.innerHTML = '<div class="clk-b">' + btn + '</div><div class="clk-ts">' + chip('In', lb.in) + chip('Break', lb.bs) + chip('Back', lb.be) + chip('Out', lb.out) + '</div>';
  }
  var base = window.__hubHRTick;
  window.__hubHRTick = function (t, st) { if (base) base(t, st); var cw = doc.getElementById('countdownLabel'); if (cw) cw.removeAttribute('data-clk'); if (doc.getElementById('clkStrip') && !window.__stripT) { window.__stripT = setTimeout(function () { window.__stripT = 0; renderStrip(); }, 400); } };
  var bc = window.__hubHRChanged; window.__hubHRChanged = function () { if (bc) bc(); renderStrip(); };
  var wrap = doc.getElementById('countdownWrap'); if (wrap) wrap.addEventListener('click', function () { var h = hr(); if (h) h.openClock(); }); if (wrap) wrap.style.cursor = 'pointer';
  setTimeout(renderStrip, 600);
  var _sel = null; setInterval(function () { if (typeof state !== 'undefined' && state.date !== _sel) { _sel = state.date; renderStrip(); } }, 700);
})();
// moon shows the live clock state (worked time / break time) while clocked in or on break
(function () {
  var w = window, doc = document, busy = false;
  function hm(ms) { var d = new Date(ms), h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + (m < 10 ? '0' : '') + m + ap; }
  function apply() {
    if (busy) return; busy = true;
    try {
      var h = w.parent && w.parent.hubHR, c = h && h.chip && h.chip(), wr = doc.getElementById('countdownWrap'), ctr = wr && wr.querySelector('.countdown-center');
      var st = c && (c.state === 'work' || c.state === 'break') ? c.state : '', sm = doc.getElementById('clkSmall');
      if (wr) { if (st) wr.setAttribute('data-clk', st); else wr.removeAttribute('data-clk'); }
      // the big number stays the time LEFT in the shift; a small line under it says clocked in (with the time) / on break
      var tx = '';
      if (st && h) { var lb = h.lastBy(h.today()); tx = st === 'break' ? 'break' + (lb.bs ? ' · ' + hm(lb.bs.at) : '') : 'in' + (lb.in ? ' · ' + hm(lb.in.at) : ' · clocked'); }
      if (tx && ctr) { if (!sm) { sm = doc.createElement('div'); sm.id = 'clkSmall'; sm.className = 'clk-small'; ctr.appendChild(sm); } if (sm.textContent !== tx) sm.textContent = tx; sm.setAttribute('data-clk', st); }
      else if (sm) sm.remove();
    } catch (e) {}
    busy = false;
  }
  var base = w.__hubHRTick; w.__hubHRTick = function (t, st) { if (base) base(t, st); apply(); };
    setInterval(apply, 1000); setTimeout(apply, 300);
})();
