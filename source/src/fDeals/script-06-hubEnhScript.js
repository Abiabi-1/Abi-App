
(function () {
  'use strict';
  // ===== Added: breakdown pop-ups, Follow-up buttons and scroll shortcut (runs inside this frame) =====
  if (window.__hubEnh) return; window.__hubEnh = 1;
  var doc = document, win = window;
  var $ = function (i) { return doc.getElementById(i); };
  function h(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function inHub() { try { return win.parent !== win && typeof win.parent.hubFollowUp === 'function'; } catch (e) { return false; } }
  function followUp(ctx) { if (inHub()) win.parent.hubFollowUp(ctx, doc); }

  // ---------- details pop-up ----------
  // o = { title, sub, rows: [{ main, sub, note, side, noSide, chip, task }], foot, empty }
  var ov = null, onKey = null;
  function closePop() {
    if (ov) { ov.remove(); ov = null; }
    if (onKey) { doc.removeEventListener('keydown', onKey, true); onKey = null; }
  }
  function openPop(o) {
    closePop();
    ov = h('div', 'bd-ov');
    var card = h('div', 'bd-card'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', o.title);
    var head = h('div', 'bd-head'), tt = h('div');
    tt.append(h('div', 'bd-title', o.title)); if (o.sub) tt.append(h('div', 'bd-sub', o.sub));
    var x = h('button', 'bd-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', closePop);
    head.append(tt, h('span', 'bd-count', String(o.rows.length)), x);
    var list = h('div', 'bd-list');
    if (!o.rows.length) list.append(h('div', 'bd-empty', o.empty || 'Nothing here for this period.'));
    o.rows.forEach(function (r) {
      var row = h('div', 'bd-row'), l = h('div', 'bd-l');
      l.append(h('div', 'bd-main', r.main));
      if (r.sub) l.append(h('div', 'bd-subline', r.sub));
      if (r.note) l.append(h('div', 'bd-note', r.note));
      var rt = h('div', 'bd-r');
      if (r.side) rt.append(h('div', 'bd-side', r.side)); else if (r.noSide) rt.append(h('div', 'bd-side none', r.noSide));
      if (r.chip) rt.append(h('div', 'bd-chip', r.chip));
      if (r.task && r.task.kind === 'deal' && r.task.dealId) {
        var gb = h('button', 'bd-fu bd-go', 'Go to entry'); gb.type = 'button'; gb.title = 'Open that day and show this deal';
        gb.addEventListener('click', function () { goDeal(r.task); });
        rt.append(gb);
      }
      if (r.task && inHub()) {
        var b = h('button', 'bd-fu', '+ Follow-up'); b.type = 'button'; b.title = 'Add a follow-up task for this';
        b.addEventListener('click', function () { followUp(r.task); });
        rt.append(b);
      }
      row.append(l, rt); list.append(row);
    });
    card.append(head, list); if (o.foot) card.append(h('div', 'bd-foot', o.foot));
    ov.append(card);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) closePop(); });
    doc.body.appendChild(ov);
    onKey = function (e) { if (e.key === 'Escape' && ov && !doc.querySelector('.fu-ov')) { e.preventDefault(); closePop(); } };
    doc.addEventListener('keydown', onKey, true);
    try { x.focus(); } catch (e) {}
  }
  function totalsFoot(items) {
    var usd = 0, pn = 0, mvr = 0, mn = 0;
    items.forEach(function (e) {
      var p = parsePrice(e.price); if (isNaN(p)) return; usd += p; pn++;
      var m = parsePrice(e.mvr); if (hasVal(e.mvr) && !isNaN(m)) { mvr += m; mn++; }
    });
    return pn ? 'Total · ' + totText(usd, mvr, pn, mn) + '  (' + pn + ' priced)' : '';
  }

    // ----- Deals Tracker -----
  function scopeDeals() {
    var list;
    if (statScope === 'day') list = dayList();
    else if (statScope === 'month') list = deals.filter(function (d) { return dayOf(d).slice(0, 7) === selDay.slice(0, 7); });
    else if (statScope === 'year') list = deals.filter(function (d) { return dayOf(d).slice(0, 4) === selDay.slice(0, 4); });
    else list = deals.slice();
    return list.slice().sort(function (a, b) { var x = dayOf(a), y = dayOf(b); return x < y ? -1 : x > y ? 1 : ((a.ts || 0) - (b.ts || 0)); });
  }
  function scopeLabel() {
    return statScope === 'day' ? fmtDay(selDay) : statScope === 'month' ? MONTHS[+selDay.slice(5, 7) - 1] + ' ' + selDay.slice(0, 4) : statScope === 'year' ? selDay.slice(0, 4) : 'All days';
  }
  function goDeal(c) {
    closePop();
    try { if (selDay !== c.day && isKey(c.day)) setDay(c.day); } catch (e) {}
    var tries = 0;
    (function find() {
      var en = doc.querySelector('#entries .entry[data-id="' + String(c.dealId).replace(/"/g, '') + '"]');
      if (!en) { if (++tries < 12) return setTimeout(find, 120); return; }
      doc.querySelectorAll('.go-hl').forEach(function (n) { n.classList.remove('go-hl'); });
      try { en.scrollIntoView({ block: 'center' }); } catch (e) { en.scrollIntoView(); }
      en.classList.add('go-hl'); [450, 1000].forEach(function (ms) { setTimeout(function () { try { if (en.classList.contains('go-hl')) en.scrollIntoView({ block: 'center' }); } catch (e) {} }, ms); }); setTimeout(function () { en.classList.remove('go-hl'); }, 3500);
    })();
  }
  function dealCtx(d) {
    return { kind: 'deal', day: dayOf(d), dealId: d.id, deal: d.deal || '', number: d.number || '', label: d.deal || '' };
  }
  function openPlan(plan, cyc) {
    var items = scopeDeals().filter(function (d) {
      if (normPlan(d.plan) !== plan) return false;
      return !cyc || (cyc === '__none' ? !cycleOf(d) : cycleOf(d) === cyc);
    });
    var rows = items.map(function (d) {
      var pr = hasVal(d.price) ? priceText(d) : '';
      return { main: d.deal || '(no deal name)', side: pr, noSide: pr ? '' : 'No price', chip: fmtDay(dayOf(d)), task: dealCtx(d) };
    });
    openPop({ title: plan + (cyc ? ' · ' + (cyc === '__none' ? 'No billing set' : cyc) : ''), sub: scopeLabel(), rows: rows, foot: totalsFoot(items), empty: 'No deals here for this period.' });
  }
  var sg = $('statGrid');
  if (sg) sg.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.stat-tile'); if (!t) return;
    var n = t.querySelector('.stat-name'); if (!n) return;
    var mini = e.target.closest('.mini'), note = e.target.closest('.stat-note');
    openPlan(n.textContent, mini ? (mini.querySelector('span') || {}).textContent : note ? '__none' : '');
  });

  // Follow-up button on every deal card (render() calls this)
  window.__fuDealBtn = function (d) {
    if (!inHub()) return null;
    var b = h('button', 'icon-btn', 'Follow-up'); b.type = 'button'; b.title = 'Add a follow-up task';
    b.addEventListener('click', function () { followUp(dealCtx(d)); });
    return b;
  };
  try { if (typeof render === 'function' && loaded) render(); } catch (e) {}


  function installScrollNav(win, doc, getScroller) {
  var ZONE = 84, reduce = false, coarse = false;
  try { reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { coarse = win.matchMedia('(pointer: coarse)').matches; } catch (e) {}
  if (!doc.getElementById('snStyle')) {
    var st = doc.createElement('style'); st.id = 'snStyle';
    st.textContent = '.sn-btn{position:fixed;z-index:120;width:38px;height:38px;border-radius:50%;border:1px solid var(--border-strong,var(--border));background:var(--card-solid,var(--bar,#111));color:var(--text);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 6px 20px rgba(0,0,0,.35);opacity:0;transform:scale(.75);pointer-events:none;transition:opacity .18s ease,transform .18s ease,border-color .15s,color .15s}' +
      '.sn-btn.on{opacity:.94;transform:none;pointer-events:auto}.sn-btn:hover{border-color:var(--accent);color:var(--accent);opacity:1}.sn-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.sn-btn svg{display:block}';
    (doc.head || doc.documentElement).appendChild(st);
  }
  Array.prototype.forEach.call(doc.querySelectorAll('[data-sn]'), function (n) { n.remove(); });
  function mk(dir) {
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'sn-btn'; b.setAttribute('data-sn', dir);
    b.setAttribute('aria-label', dir === 'up' ? 'Scroll to top' : 'Scroll to bottom'); b.title = dir === 'up' ? 'Scroll to top' : 'Scroll to bottom';
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (dir === 'up' ? '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>' : '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>') + '</svg>';
    return b;
  }
  var up = mk('up'), dn = mk('down'); doc.body.appendChild(up); doc.body.appendChild(dn);
  var my = -1, inside = false, touchUntil = 0, touchT = 0;
  function rectOf(el) {
    if (el === doc.scrollingElement || el === doc.documentElement || el === doc.body) return { top: 0, bottom: win.innerHeight, right: win.innerWidth };
    return el.getBoundingClientRect();
  }
  function update() {
    var el = getScroller();
    if (!el) { up.classList.remove('on'); dn.classList.remove('on'); return; }
    var r = rectOf(el), top = el.scrollTop, max = el.scrollHeight - el.clientHeight;
    var canUp = top > 24, canDn = max - top > 24, touch = Date.now() < touchUntil;
    var nearTop = inside && my >= r.top && my <= r.top + ZONE, nearBot = inside && my <= r.bottom && my >= r.bottom - ZONE;
    var right = Math.max(8, win.innerWidth - r.right + 16);
    up.style.top = (r.top + 12) + 'px'; up.style.right = right + 'px';
    dn.style.bottom = Math.max(8, win.innerHeight - r.bottom + 16) + 'px'; dn.style.right = right + 'px';
    up.classList.toggle('on', canUp && (nearTop || touch));
    dn.classList.toggle('on', canDn && (nearBot || touch));
  }
  function go(toTop) {
    var el = getScroller(); if (!el) return;
    var y = toTop ? 0 : el.scrollHeight;
    try { el.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { el.scrollTop = y; }
  }
  up.addEventListener('click', function () { go(true); });
  dn.addEventListener('click', function () { go(false); });
  doc.addEventListener('mousemove', function (e) { my = e.clientY; inside = true; update(); }, { passive: true });
  doc.documentElement.addEventListener('mouseleave', function () { inside = false; update(); });
  win.addEventListener('blur', function () { inside = false; update(); });
  doc.addEventListener('scroll', function () {
    if (coarse) { touchUntil = Date.now() + 1800; clearTimeout(touchT); touchT = setTimeout(update, 1850); }
    update();
  }, true);
  win.addEventListener('resize', update);
  return { update: update };
}

  try { installScrollNav(win, doc, function () { return doc.scrollingElement || doc.documentElement; }); } catch (e) {}
})();
