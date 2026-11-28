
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
      if (r.task && r.task.kind === 'day' && r.task.hk) {
        var gb = h('button', 'bd-fu bd-go', 'Go to entry'); gb.type = 'button'; gb.title = 'Open the day and show where this was entered';
        gb.addEventListener('click', function () { goEntry(r.task); });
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
  // jump to the entry in the day report: open its day, clear a hiding filter, open the hour, scroll, highlight
  function goEntry(c) {
    closePop();
    try { if (win.hubReach38 && win.hubReach38.filter) { win.hubReach38.filter(''); try { localStorage.setItem('hub_fl_day', ''); } catch (e) {} } } catch (e) {}
    try { if (selDay !== c.day) setDay(c.day); } catch (e) {}
    var tries = 0;
    (function find() {
      var blk = doc.querySelector('.hour-block[data-hk="' + c.hk + '"]'); if (blk && !blk.classList.contains('open')) blk.classList.add('open');
      var btn = doc.querySelector('[data-del][data-hk="' + c.hk + '"][data-sk="' + c.sk + '"][data-i="' + c.i + '"]'), en = btn && btn.closest('.entry');
      if (!en) { if (++tries < 12) return setTimeout(find, 120); var sec = blk && blk.querySelector('.section[data-section="' + c.sk + '"]'); if (sec) sec.scrollIntoView({ block: 'center' }); else if (blk) blk.scrollIntoView({ block: 'center' }); return; }
      doc.querySelectorAll('.go-hl').forEach(function (n) { n.classList.remove('go-hl'); });
      try { en.scrollIntoView({ block: 'center' }); } catch (e) { en.scrollIntoView(); }
      en.classList.add('go-hl'); [450, 1000].forEach(function (ms) { setTimeout(function () { try { if (en.classList.contains('go-hl')) en.scrollIntoView({ block: 'center' }); } catch (e) {} }, ms); }); setTimeout(function () { en.classList.remove('go-hl'); }, 3500);
    })();
  }
  function totalsFoot(items) {
    var usd = 0, pn = 0, mvr = 0, mn = 0;
    items.forEach(function (e) {
      var p = parsePrice(e.price); if (isNaN(p)) return; usd += p; pn++;
      var m = parsePrice(e.mvr); if (hasVal(e.mvr) && !isNaN(m)) { mvr += m; mn++; }
    });
    return pn ? 'Total · ' + totText(usd, mvr, pn, mn) + '  (' + pn + ' priced)' : '';
  }

    // ----- Day End Report -----
  function scopeKeys() {
    var keys = Object.keys(days);
    if (statScope === 'day') keys = [selDay];
    else if (statScope === 'month') keys = keys.filter(function (k) { return k.slice(0, 7) === selDay.slice(0, 7); });
    else if (statScope === 'year') keys = keys.filter(function (k) { return k.slice(0, 4) === selDay.slice(0, 4); });
    return keys.sort();
  }
  function scopeLabel() {
    return statScope === 'day' ? fmtDay(selDay) : statScope === 'month' ? MONTHS[+selDay.slice(5, 7) - 1] + ' ' + selDay.slice(0, 4) : statScope === 'year' ? selDay.slice(0, 4) : 'All days';
  }
  function collect(sk) {
    var out = [];
    scopeKeys().forEach(function (k) {
      var d = days[k]; if (!d) return;
      Object.keys(d.hours || {}).sort().forEach(function (hk) {
        ((d.hours[hk] || {})[sk] || []).forEach(function (e, i) { if (e != null) out.push({ e: e, day: k, hk: hk, sk: sk, i: i }); });
      });
    });
    return out;
  }
  function parseE(e) {
    if (typeof e === 'string') {
      var m = e.match(/^\s*(\+?\d[\d\s().+-]{4,}?)\s*:\s*([\s\S]*)$/), num = m ? m[1].trim() : '', rest = m ? m[2].trim() : e.trim(), name = rest, notes = '', c = rest.indexOf(',');
      if (c > 0 && c <= 60) { name = rest.slice(0, c).trim(); notes = rest.slice(c + 1).trim(); }
      return { name: name, number: num, notes: notes };
    }
    var nums = [e.number].concat(Array.isArray(e.phones) ? e.phones : []).filter(Boolean).join(' / ');
    return { name: e.deal || '', number: nums, notes: e.notes || '' };
  }
  function idPart(t) { t = String(t).trim(); var i = t.indexOf(': '); return (i < 0 ? t : t.slice(0, i)).trim(); }
  function restPart(t) { t = String(t).trim(); var i = t.indexOf(': '); return i < 0 ? '' : t.slice(i + 2).trim(); }
  function taskCtx(r, p) { return { kind: 'day', day: r.day, hk: r.hk, sk: r.sk, i: r.i, deal: p.name, number: p.number, label: clip(entryText(r.sk, r.e), 220) }; }

  function openStage(name) {
    var rows = collect('tasks').filter(function (r) {
      var st = typeof r.e === 'string' ? '' : normStage(r.e.stage);
      return name === 'No stage' ? !st : st === name;
    }).map(function (r) {
      var p = parseE(r.e);
      return { main: p.name || '(no deal name)', sub: p.number, note: name === 'No stage' ? p.notes : '', chip: fmtDay(r.day), task: taskCtx(r, p) };
    });
    openPop({ title: name, sub: scopeLabel(), rows: rows, empty: 'No entries in this stage for this period.' });
  }
  function openPlan(plan, cyc) {
    var items = collect('tasks').filter(function (r) {
      if (typeof r.e === 'string' || normStage(r.e.stage) !== WON || normPlan(r.e.plan) !== plan) return false;
      return !cyc || (cyc === '__none' ? !cycleOf(r.e) : cycleOf(r.e) === cyc);
    });
    var rows = items.map(function (r) {
      var p = parseE(r.e), pr = hasVal(r.e.price) ? priceText(r.e) : '';
      return { main: p.name || '(no deal name)', side: pr, noSide: pr ? '' : 'No price', chip: fmtDay(r.day), task: taskCtx(r, p) };
    });
    openPop({ title: plan + (cyc ? ' · ' + (cyc === '__none' ? 'No billing set' : cyc) : ''), sub: 'Closed Won All · ' + scopeLabel(), rows: rows,
      foot: totalsFoot(items.map(function (r) { return r.e; })), empty: 'No deals here for this period.' });
  }
  var ACT_NAMES = { 'Support Calls': 'calls', 'Whatsapp Inquiries': 'whatsapp', 'Tickets Attended': 'tickets', 'Other': 'other' };
  var ACT_TITLES = { calls: 'Support Calls', whatsapp: 'Whatsapp Inquiries', tickets: 'Tickets Attended', other: 'Other' };
  function openAct(kind, label) {
    var items = collect(kind).map(function (r) { r.text = entryText(kind, r.e); return r; }), rows, unit = kind === 'calls' ? 'call' : 'message';
    if ((kind === 'calls' || kind === 'whatsapp') && label) {
      var wantRepeat = /^repeat/i.test(label), groups = {}, order = [];
      items.forEach(function (r) {
        var id = idKey(r.text); if (!id) return;
        if (!groups[id]) { groups[id] = { raw: idPart(r.text), n: 0, last: r }; order.push(id); }
        groups[id].n++; groups[id].last = r;
      });
      rows = order.filter(function (id) { return !wantRepeat || groups[id].n > 1; }).map(function (id) {
        var g = groups[id], r = g.last;
        return { main: g.raw, side: g.n + ' ' + unit + (g.n === 1 ? '' : 's'), note: restPart(r.text), chip: 'Latest · ' + fmtDay(r.day), task: { kind: 'day', day: r.day, hk: r.hk, sk: kind, i: r.i, number: g.raw, label: clip(r.text, 220) } };
      });
    } else if (kind === 'tickets') {
      rows = items.filter(function (r) {
        if (!label) return true;
        var sp = splitTicket(r.text), t = sp ? ticketKind(sp.type) : '';
        return label === 'No type' ? !t : t === label;
      }).map(function (r) {
        var sp = splitTicket(r.text), t = sp ? ticketKind(sp.type) : '';
        return { main: sp ? (sp.desc || r.text) : r.text, sub: t, chip: fmtDay(r.day), task: { kind: 'day', day: r.day, hk: r.hk, sk: kind, i: r.i, label: clip(r.text, 220) } };
      });
    } else {
      rows = items.map(function (r) {
        var id = kind === 'other' ? '' : idPart(r.text);
        return { main: kind === 'other' ? r.text : (id || r.text), note: kind === 'other' ? '' : restPart(r.text), chip: fmtDay(r.day), task: { kind: 'day', day: r.day, hk: r.hk, sk: kind, i: r.i, number: id, label: clip(r.text, 220) } };
      });
    }
    openPop({ title: ACT_TITLES[kind] + (label ? ' · ' + label : ''), sub: scopeLabel(), rows: rows, empty: 'Nothing logged for this period.' });
  }

  function bind(id, fn) { var el = $(id); if (el) el.addEventListener('click', fn); }
  bind('statGrid', function (e) {
    var t = e.target.closest && e.target.closest('.stat-tile'); if (!t) return;
    var n = t.querySelector('.stat-name'); if (!n) return;
    var name = n.textContent;
    if (name === WON) return;   // Closed Won All keeps its own "View deals" link; its plans are in the section below
    openStage(name);
  });
  bind('planGrid', function (e) {
    var t = e.target.closest && e.target.closest('.stat-tile'); if (!t) return;
    var n = t.querySelector('.stat-name'); if (!n) return;
    var mini = e.target.closest('.mini'), note = e.target.closest('.stat-note');
    openPlan(n.textContent, mini ? (mini.querySelector('span') || {}).textContent : note ? '__none' : '');
  });
  bind('actGrid', function (e) {
    var t = e.target.closest && e.target.closest('.act-tile'); if (!t) return;
    var n = t.querySelector('.act-name'), kind = n && ACT_NAMES[n.textContent]; if (!kind) return;
    var row = e.target.closest('.act-row'), sp = row && row.querySelector('span');
    openAct(kind, sp ? sp.textContent : '');
  });

  // Follow-up button on every entry
  var blocksEl = $('blocks');
  if (blocksEl) blocksEl.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fu]'); if (!b) return;
    var hk = b.dataset.hk, sk = b.dataset.sk, i = parseInt(b.dataset.i, 10);
    var en = (((state.hours || {})[hk] || {})[sk] || [])[i]; if (en == null) return;
    var text = entryText(sk, en), ctx;
    if (sk === 'tasks') { var p = parseE(en); ctx = { deal: p.name, number: p.number }; }
    else ctx = { number: sk === 'other' ? '' : idPart(text) };
    ctx.kind = 'day'; ctx.day = selDay; ctx.hk = hk; ctx.sk = sk; ctx.i = i; ctx.label = clip(text, 220);
    if (inHub()) followUp(ctx);
  });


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
