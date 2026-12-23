/* Round 181 — Ticket timer (Start / Pause / Continue later / Finish / Reopen) + ticket type picker (Day End Quick Add). Plan: FEATURES_V181_TICKET_TIMER.md */
(function () {
  'use strict';
  if (window.__r181) return; window.__r181 = 1;
  var doc = document, form = doc.getElementById('qaForm'), ATT = 'hub_r181_att', att = null, busy = false, strT = null, pullT = null, filled = '';
  if (!form) return;
  try { att = localStorage.getItem(ATT) || null; } catch (e) {}
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function P(n) { return n < 10 ? '0' + n : '' + n; }
  function dKey(ms) { var d = new Date(ms); return d.getFullYear() + '-' + P(d.getMonth() + 1) + '-' + P(d.getDate()); }
  function at(k, hk) { var p = k.split('-'), h = hk.split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +h[0], +h[1], 0, 0).getTime(); }
  function g(n) { return form.querySelector('[data-f="' + n + '"]'); }
  function nk(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function tagOf(s) { var m = /^\s*(\[[^\]]*\])/.exec(s || ''); return m ? m[1] : ''; }
  function baseOf(s) { return String(s || '').replace(/^\s*(\[[^\]]*\]\s*)+/, '').trim(); }
  function tagFrom(typeVal) { var t = tagOf(typeVal); if (t) return t; t = String(typeVal || '').trim(); return t ? '[' + t.toUpperCase() + ']' : ''; }
  function nameOf(typeVal, dealVal) { var tag = tagFrom(typeVal); return tag ? (tag + ' ' + baseOf(dealVal)).trim() : String(dealVal || '').trim(); }
  function dur(ms) { ms = Math.max(0, Math.round(ms / 60000)); var h = Math.floor(ms / 60), m = ms % 60; return h ? h + 'h ' + P(m) + 'm' : m + 'm'; }
  function tm(ms) { try { if (typeof xTime === 'function') return xTime(ms); } catch (e) {} var d = new Date(ms), h = d.getHours(), ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + P(d.getMinutes()) + ap; }
  function say(m) { try { toast(m); } catch (e) {} }

  // ---------- registry (inside the day object where the ticket started, so it syncs with the day data) ----------
  function all() { var o = {}; Object.keys(days).forEach(function (k) { var t = days[k] && days[k].tt; if (t) Object.keys(t).forEach(function (id) { o[id] = t[id]; }); }); return o; }
  function getT(id) { return id ? all()[id] || null : null; }
  function put(t) { var d = getDay(t.home); d.tt = d.tt || {}; d.tt[t.id] = t; }
  function endOf(s, now) { return s.e == null ? now : s.e; }
  function total(t, now) { var n = 0; (t.s || []).forEach(function (s) { n += Math.max(0, endOf(s, now) - s.s); }); return n; }
  function perDay(t, now) {
    var o = {}; (t.s || []).forEach(function (s) {
      var a = s.s, b = endOf(s, now);
      while (a < b || (a === b && !o[dKey(a)])) {
        var d = new Date(a), nx = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(), e = Math.min(b, nx), k = dKey(a);
        o[k] = (o[k] || 0) + Math.max(0, e - a); if (e >= b) break; a = e;
      }
    }); return o;
  }

  // ---------- hours covered -> entries in every hour (same tid = counted once per day) ----------
  function wanted(t, now) {
    var W = {};
    (t.s || []).forEach(function (s, si) {
      var a = s.s, b = endOf(s, now), k0 = dKey(a), k1 = dKey(b), k = k0, guard = 0;
      while (guard++ < 40) {
        var d = getDay(k), hs = generateHours(d), hit = 0;
        hs.forEach(function (hk) { var h0 = at(k, hk), h1 = h0 + 3600000; if ((a < h1 && b > h0) || (a === b && a >= h0 && a < h1)) { (W[k] = W[k] || {})[hk] = 1; hit++; } });
        if (!hit && k === k0 && hs.length) { var f0 = at(k, hs[0]); (W[k] = W[k] || {})[a < f0 ? hs[0] : hs[hs.length - 1]] = 1; }
        if (k === k1) break;
        var p = k.split('-'), nd = new Date(+p[0], +p[1] - 1, +p[2] + 1); k = dKey(nd.getTime());
      }
    });
    (t.xh || []).forEach(function (x) { var q = String(x).split('|'); if (W[q[0]] && W[q[0]][q[1]]) delete W[q[0]][q[1]]; });   // R185: hours the owner deleted by hand
    return W;
  }
  function tmins(k, hk) { var n = 0; try { var h0 = at(k, hk), h1 = h0 + 3600000, now = Date.now(), A = all(); Object.keys(A).forEach(function (id) { (A[id].s || []).forEach(function (sg) { var a = Math.max(sg.s, h0), b = Math.min(endOf(sg, now), h1); if (b > a) n += b - a; }); }); } catch (e) {} return Math.round(n / 60000); }
  function build(t) {
    var v = Object.assign({}, t.v || {}, { deal: t.name, number: t.link || '' });
    var e = makeSupport('tickets', v, '', t.note || '');
    if (typeof e === 'string') e = { deal: t.name, number: t.link || '', notes: e, text: e, f: { a: '', b: t.note || '' } };
    e.tid = t.id; e.tt = 1; return e;
  }
  function same(a, b) { try { return JSON.stringify(a) === JSON.stringify(b); } catch (x) { return false; } }
  function rehome(t) { var h = dKey((t.s[0] || {}).s || Date.now()); if (h === t.home) return; var od = days[t.home]; if (od && od.tt) delete od.tt[t.id]; t.home = h; put(t); }
  function sync(t, prune) {
    var now = Date.now(), W = wanted(t, now), ch = false, fd = 0, first = (t.s && t.s[0] && t.s[0].s) || now;
    Object.keys(W).forEach(function (k) {
      var d = getDay(k);
      Object.keys(W[k]).forEach(function (hk) {
        var slot = ensureHourSlot(hk, d), ent = build(t), idx = -1;
        for (var i = 0; i < slot.tickets.length; i++) { var x = slot.tickets[i]; if (x && typeof x === 'object' && x.tid === t.id) { idx = i; break; } }
        if (idx < 0) { if (!fd && k === dKey(first)) { ent.at = first; fd = 1; } slot.tickets.push(ent); ch = true; }
        else { var old = slot.tickets[idx], keep = {}; if (old.id) keep.id = old.id; if (old.at) keep.at = old.at; ['wa', 'em', 'tk'].forEach(function (f) { if (old[f] != null) keep[f] = old[f]; }); var nw = Object.assign(ent, keep); if (!same(old, nw)) { slot.tickets[idx] = nw; ch = true; } }
      });
    });
    // the exact start time belongs to the first hour only (also after the start was moved)
    Object.keys(W).forEach(function (k) { var d = getDay(k); Object.keys(W[k]).forEach(function (hk) { var arr = (d.hours[hk] || {}).tickets || []; arr.forEach(function (x) { if (x && x.tid === t.id) { var isF = k === dKey(first) && new Date(first).getHours() === parseInt(String(hk).slice(0, 2), 10); if (isF && x.at !== first) { x.at = first; ch = true; } else if (!isF && x.at) { delete x.at; ch = true; } } }); }); });
    if (prune) Object.keys(days).forEach(function (k) {
      var d = days[k]; if (!d || !d.hours) return;
      Object.keys(d.hours).forEach(function (hk) {
        var arr = (d.hours[hk] || {}).tickets; if (!arr) return;
        for (var i = arr.length - 1; i >= 0; i--) { var x = arr[i]; if (x && typeof x === 'object' && x.tid === t.id && !(W[k] && W[k][hk])) { arr.splice(i, 1); ch = true; } }
      });
    });
    return ch;
  }
  function commit(ids, prune) {
    var ch = false; (ids || []).forEach(function (t) { if (t) ch = sync(t, prune) || ch; });
    try { saveState(); renderBlocks(); renderReport(); } catch (e) {}
    return ch;
  }

  // ---------- form <-> ticket ----------
  var STAGEKEYS = ['stage', 'plan', 'billing', 'pricing', 'price', 'mvr', 'regs', 'aw'];
  function readStage() { var v = {}; STAGEKEYS.forEach(function (n) { var i = g(n); if (i && i.value) v[n] = i.value; }); return v; }
  function readForm() { var d = g('deal'), l = g('number'), ty = g('type'), n = g('desc'); return { deal: d ? d.value.trim() : '', link: l ? l.value.trim() : '', type: ty ? ty.value.trim() : '', note: n ? n.value.trim() : '', v: readStage() }; }
  function setVal(n, val, ev) { var i = g(n); if (!i) return; if (i.value === val) return; i.value = val; if (ev) { try { i.dispatchEvent(new Event(ev, { bubbles: true })); } catch (e) {} } }
  function fillFrom(t) {
    busy = true;
    try {
      setVal('deal', baseOf(t.deal || ''), 'input'); setVal('number', t.link || '', 'input'); setVal('type', t.tag || '', 'input');
      var n = g('desc'); if (n && (!n.value.trim() || filled !== t.id)) { n.value = t.note || ''; try { n.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} }
      STAGEKEYS.forEach(function (k) { var i = g(k); if (i && (t.v || {})[k] != null && i.value !== t.v[k]) { i.value = t.v[k]; } });
      var st = g('stage'); if (st) { try { st.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} }
      try { syncStageRow(form); } catch (e) {}
    } finally { busy = false; }
    filled = t.id;
  }
  function clearForm() {
    busy = true;
    try { form.querySelectorAll('[data-f]').forEach(function (i) { if (i.value !== '') { i.value = ''; } }); try { syncStageRow(form); } catch (e) {} form.__ttSel = null; form.__ttTxt = ''; form.__ttAt = 0; } finally { busy = false; }
    filled = '';
  }
  function pull() {     // form edits while attached -> every hour entry
    var t = getT(att); if (!t || t.st === 'closed') return; var f = readForm();
    t.deal = f.deal; t.link = f.link; t.tag = tagFrom(f.type); t.note = f.note; t.v = f.v; t.name = nameOf(f.type, f.deal) || t.name;
    put(t); commit([t], false); strip();
  }
  function setAtt(id) { att = id || null; try { if (att) localStorage.setItem(ATT, att); else localStorage.removeItem(ATT); } catch (e) {} }

  // ---------- actions ----------
  function mk(f, at) {
    var now = Date.now(), t0 = at && at <= now ? at : now, t = { id: 'tk' + now.toString(36) + Math.random().toString(36).slice(2, 6), home: dKey(t0), deal: f.deal, link: f.link, tag: tagFrom(f.type), note: f.note, v: f.v, name: nameOf(f.type, f.deal), st: 'open', s: [{ s: t0, e: null }] };
    return t;
  }
  function askOn() { try { return localStorage.getItem('hub_r266_tkask') !== '0'; } catch (e) { return true; } }   // R266: time pop-up on Start / Pause / Finish (default on)
  function startAsk() {
    if (!askOn() || form.__ttAt) { start(); return; }
    var f = readForm(); if (!nameOf(f.type, f.deal)) { say('Enter the deal name and ticket type first'); return; }
    ask('Start at', Date.now(), function (x) { if (x > Date.now()) { say('That time is in the future'); return; } form.__ttAt = x; start(); });
  }
  function tkRocket(t) {   // R266: every finished ticket of the day is one rocket tier higher
    try {
      var fin = t.fin || Date.now(), day = dKey(fin), n = 0, A = all(); Object.keys(A).forEach(function (id) { var x = A[id]; if (x.st === 'closed' && x.fin && dKey(x.fin) === day) n++; }); if (n < 1) n = 1;
      var hd = new Date(fin); window.__r266Tier = { tier: n, hk: P(hd.getHours()) + ':00' };
      var b = form.querySelector('[data-tta="finish"]') || form.querySelector('.clk-b button') || null;
      if (window.__r126Launch) window.__r126Launch('tickets', b);
      window.__r266Tier = null;
    } catch (e) { window.__r266Tier = null; }
  }
  function start() {
    var f = readForm(), nm = nameOf(f.type, f.deal); if (!nm) { say('Enter the deal name and ticket type first'); return; }
    var at = form.__ttAt; form.__ttAt = 0; var t = mk(f, at); put(t); setAtt(t.id); filled = t.id; commit([t], false); strip(); reveal(); say('Ticket started · ' + t.name);
  }
  function pause(ms) {
    var t = getT(att); if (!t || t.st !== 'open') return; var s = t.s[t.s.length - 1]; var e = Math.min(Date.now(), Math.max(s.s, ms || Date.now())); s.e = e; t.st = 'paused';
    pullInto(t); put(t); commit([t], true); setAtt(null); clearForm(); strip(); say('Ticket paused · ' + t.name + ' · ' + dur(total(t, Date.now())));
  }
  function pullInto(t) { var f = readForm(); t.deal = f.deal; t.link = f.link; t.tag = tagFrom(f.type) || t.tag; t.note = f.note; t.v = f.v; t.name = nameOf(f.type, f.deal) || t.name; }
  function cont(t) {
    t = t || getT(att); if (!t || t.st === 'closed') return;
    if (t.st === 'open') return;
    t.s.push({ s: Date.now(), e: null }); t.st = 'open'; delete t.fin; setAtt(t.id); if (filled !== t.id) fillFrom(t); put(t); commit([t], false); strip(); reveal(); say('Ticket continued · ' + t.name);
  }
  function later() { var t = getT(att); if (!t) return; pullInto(t); put(t); commit([t], true); setAtt(null); clearForm(); strip(); say('Saved as paused – continue it later by typing its name'); }
  function finish(ms) {
    var t = getT(att); if (!t) return; var now = Date.now();
    if (t.st === 'open') { var s = t.s[t.s.length - 1]; s.e = Math.min(now, Math.max(s.s, ms || now)); }
    pullInto(t); t.st = 'closed'; t.fin = (t.s[t.s.length - 1] || {}).e || now; if (ms && t.fin && ms > t.fin) t.fin = Math.min(now, ms); put(t); commit([t], true); setAtt(null); clearForm(); strip(); say('Ticket finished · ' + t.name + ' · ' + dur(total(t, now))); tkRocket(t);
  }
  function reopen(t) { if (!t || t.st !== 'closed') return; t.st = 'paused'; delete t.fin; put(t); commit([t], false); fillFrom(t); strip(); reveal(); say('Ticket reopened – it is paused now, press Continue'); }

  // ---------- time dialog (same look as the clock) ----------
  function ask(title, ms, cb) {
    var o = doc.createElement('div'); o.className = 'clk-ov'; var d = new Date(ms || Date.now());
    o.innerHTML = '<div class="clk-dl"><b>' + esc(title) + '</b><input type="time" step="1" value="' + P(d.getHours()) + ':' + P(d.getMinutes()) + ':' + P(d.getSeconds()) + '"><div class="clk-ft"><button type="button" data-x>Cancel</button><button type="button" class="p" data-ok>Save</button></div></div>';
    doc.body.appendChild(o); var inp = o.querySelector('input'); setTimeout(function () { inp.focus(); }, 30);
    o.addEventListener('click', function (e) {
      if (e.target === o || e.target.hasAttribute('data-x')) o.remove();
      else if (e.target.hasAttribute('data-ok')) { var q = (inp.value || '').split(':'); if (q.length < 2) return; o.remove(); cb(new Date(d.getFullYear(), d.getMonth(), d.getDate(), +q[0], +q[1], +(q[2] || 0), 0).getTime()); }
    });
  }
  function editChip(which) {
    var t = getT(att); if (!t) return; var now = Date.now(), last = t.s[t.s.length - 1];
    if (which === 'start') ask('Adjust start time', last.s, function (x) {
      var lo = t.s.length > 1 ? (t.s[t.s.length - 2].e || 0) : 0, hi = last.e != null ? last.e : now;
      if (x > now) { say('That time is in the future'); return; } if (x < lo) { say('That is before the previous part of this ticket'); return; } if (x > hi) { say('Start must be before the pause time'); return; }
      last.s = x; if (t.s.length === 1) rehome(t); put(t); commit([t], true); strip(); say('Start moved to ' + tm(x));
    });
    else if (which === 'pause') {
      if (t.st === 'open') ask('Pause at', now, function (x) { if (x < last.s || x > now) { say('Pick a time between the start and now'); return; } pause(x); });
      else ask('Adjust pause time', last.e, function (x) { if (x < last.s || x > now) { say('Pick a time between the start and now'); return; } last.e = x; put(t); commit([t], true); strip(); });
    } else if (which === 'finish') { if (t.st === 'open') ask('Finish at', now, function (x) { if (x < last.s || x > now) { say('Pick a time between the start and now'); return; } finish(x); }); else ask('Finish at', last.e || now, function (x) { if (x < (last.e || last.s) || x > now) { say('Pick a time between the pause time and now'); return; } finish(x); }); }
  }

  // ---------- finding tickets by name ----------
  function findBy(name, st) {
    var k = nk(name), best = null; if (!k) return null; var A = all();
    Object.keys(A).forEach(function (id) { var t = A[id]; if (t.st === st && nk(t.name) === k) { var la = (t.s[t.s.length - 1] || {}).s || 0; if (!best || la > best.la) best = { t: t, la: la }; } });
    return best && best.t;
  }

  // ---------- strip ----------
  function btn(a, tx, cls) { return '<span class="clk-bw"><button type="button"' + (cls ? ' class="' + cls + '"' : '') + ' data-tta="' + a + '">' + tx + '</button></span>'; }
  function chip(label, ms, w, tip) { return '<span class="clk-t' + (ms ? '' : ' none') + '" data-ttc="' + w + '" title="' + esc(tip) + '"><small>' + label + '</small><b>' + (ms ? esc(tm(ms)) : '—') + '</b></span>'; }
  function strip() {
    if (form.getAttribute('data-section') !== 'tickets') return; var el = form.querySelector('.tt-strip'); if (!el) return;
    var t = getT(att), f = readForm(), nm = nameOf(f.type, f.deal), html = '', now = Date.now();
    if (att && !t) setAtt(null);
    if (t && t.st === 'closed') { setAtt(null); t = null; }
    if (t) {
      var last = t.s[t.s.length - 1], run = t.st === 'open';
      html = '<div class="tt-top"><span class="tt-name">' + esc(t.name) + '</span><span class="tt-tot" data-tt-tot>⏱ ' + dur(total(t, now)) + '</span><span class="tt-st ' + t.st + '">' + (run ? 'running' : 'paused') + '</span></div>' +
        '<div class="clk-b">' + (run ? btn('pause', 'Pause') + btn('finish', 'Finish', 'p') : btn('cont', 'Continue', 'p') + btn('later', 'Continue later') + btn('finish', 'Finish')) + '</div>' +
        '<div class="clk-ts">' + chip('Start', last.s, 'start', 'Tap to adjust') + chip('Pause', run ? 0 : last.e, 'pause', run ? 'Tap to pause at a time' : 'Tap to adjust') + chip('Finish', 0, 'finish', 'Tap to finish at a time') + '</div>';
    } else {
      var pz = nm && findBy(nm, 'paused'), cl = nm && !pz && findBy(nm, 'closed');
      if (pz) { html = '<div class="tt-top"><span class="tt-name">' + esc(pz.name) + '</span><span class="tt-tot">⏱ ' + dur(total(pz, now)) + ' so far</span><span class="tt-st paused">paused</span></div><div class="clk-b">' + btn('cont', 'Continue', 'p') + btn('start', 'Start new') + '</div><div class="clk-ts"><span class="clk-t none" data-ttc="pzfin" title="Tap to finish this ticket at a time"><small>Finish</small><b>—</b></span></div>'; }
      else html = '<div class="clk-b">' + btn('start', 'Start', 'p') + (cl ? btn('reopen', 'Reopen') : '') + '</div><div class="clk-ts"><span class="clk-t' + (form.__ttAt ? '' : ' none') + '" data-ttc="pre" title="Tap to start at another time"><small>Start at</small><b>' + (form.__ttAt ? esc(tm(form.__ttAt)) : 'now') + '</b></span></div>' + (cl ? '<div class="tt-top"><span class="tt-name">' + esc(cl.name) + '</span><span class="tt-tot">closed · ' + dur(total(cl, now)) + '</span></div>' : '');
    }
    if (el.__h !== html) { el.__h = html; el.innerHTML = html; }
  }
  function reveal() { setTimeout(function () { try { var e = form.querySelector('.tt-strip'); if (e) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {} }, 60); }
  function tickSoon() { clearTimeout(strT); strT = setTimeout(strip, 120); }

  // ---------- inject UI into the Ticket form (the form is rebuilt by Quick Add, so watch it) ----------
  var CATS = [
    { id: 'demo', n: 'Demo', q: ['Online', 'Physical'] }, { id: 'support', n: 'Support', q: ['Online', 'Physical', 'AnyDesk'] }, { id: 'list', n: 'Product List', q: [] },
    { id: 'setup', n: 'Setup', q: ['Physical', 'Online'] }, { id: 'hw', n: 'Hardware Delivery', q: [] }, { id: 'printer', n: 'Printer Setup', q: ['Online', 'Physical'] }, { id: 'training', n: 'Training', q: ['Online', 'Physical'] }
  ];
  function fmtSel(sel) {
    var items = []; CATS.forEach(function (c) { if (sel[c.id]) items.push({ q: '', l: c.n, n: c.n }); c.q.forEach(function (q) { if (sel[c.id + ':' + q]) items.push({ q: q, l: q + ' ' + c.n, n: c.n }); }); });
    if (!items.length) return '';
    var f = items[0]; return '[' + items.map(function (x, i) { return i && x.q && x.q === f.q ? x.n : x.l; }).join('/') + ']';
  }
  window.__r181Fmt = fmtSel;
  function parseSel(txt) {
    var m = /^\s*\[([^\]]*)\]/.exec(txt || ''), sel = {}; if (!m) return sel;
    m[1].split('/').forEach(function (tok) { tok = nk(tok); CATS.forEach(function (c) { if (nk(c.n) === tok) sel[c.id] = 1; c.q.forEach(function (q) { if (nk(q + ' ' + c.n) === tok) sel[c.id + ':' + q] = 1; }); }); });
    return sel;
  }
  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; doc.removeEventListener('mousedown', outside, true); } }
  function outside(e) { if (pop && !pop.contains(e.target) && !(e.target.closest && e.target.closest('.tt-pk'))) closePop(); }
  function openPop(btnEl) {
    if (pop) { closePop(); return; }
    var ty = g('type'); if (!ty) return; var sel = (form.__ttTxt && form.__ttTxt === ty.value.trim() && form.__ttSel) ? form.__ttSel : parseSel(ty.value);
    pop = doc.createElement('div'); pop.className = 'tt-pop'; pop.setAttribute('role', 'listbox');
    function draw() {
      pop.innerHTML = CATS.map(function (c) {
        var any = c.q.some(function (q) { return sel[c.id + ':' + q]; });
        return '<div class="tt-cat' + (pop.__open === c.id ? ' open' : '') + '"><div class="tt-row' + (sel[c.id] ? ' on' : '') + '" data-c="' + c.id + '" role="option" aria-selected="' + (sel[c.id] ? 'true' : 'false') + '"><i class="tt-ck"></i><span>' + esc(c.n) + '</span>' + (any ? '<em>' + c.q.filter(function (q) { return sel[c.id + ':' + q]; }).length + '</em>' : '') + (c.q.length ? '<button type="button" class="tt-ar" data-ar="' + c.id + '" aria-label="Sub categories of ' + esc(c.n) + '">›</button>' : '') + '</div>' +
          (c.q.length ? '<div class="tt-subs">' + c.q.map(function (q) { var id = c.id + ':' + q; return '<div class="tt-row sub' + (sel[id] ? ' on' : '') + '" data-c="' + id + '" role="option" aria-selected="' + (sel[id] ? 'true' : 'false') + '"><i class="tt-ck"></i><span>' + esc(q + ' ' + c.n) + '</span></div>'; }).join('') + '</div>' : '') + '</div>';
      }).join('');
    }
    pop.__open = null;
    CATS.forEach(function (c) { if (c.q.some(function (q) { return sel[c.id + ':' + q]; })) pop.__open = pop.__open || c.id; });
    draw();
    pop.addEventListener('click', function (e) {
      var ar = e.target.closest('[data-ar]'); if (ar) { e.stopPropagation(); pop.__open = pop.__open === ar.getAttribute('data-ar') ? null : ar.getAttribute('data-ar'); var sc = pop.scrollTop; draw(); pop.scrollTop = sc; return; }
      var r = e.target.closest('[data-c]'); if (!r) return; var id = r.getAttribute('data-c'), c0 = id.split(':')[0], cat = CATS.filter(function (c) { return c.id === c0; })[0];
      if (id.indexOf(':') < 0) { if (sel[id]) delete sel[id]; else { sel[id] = 1; cat.q.forEach(function (q) { delete sel[id + ':' + q]; }); } }
      else { if (sel[id]) delete sel[id]; else { sel[id] = 1; delete sel[c0]; } }
      var txt = fmtSel(sel); form.__ttSel = sel; form.__ttTxt = txt; busy = true; ty.value = txt; busy = false;
      try { ty.dispatchEvent(new Event('input', { bubbles: true })); ty.dispatchEvent(new Event('change', { bubbles: true })); } catch (x) {}
      var sc2 = pop.scrollTop; draw(); pop.scrollTop = sc2; onType(false); place(btnEl);
    });
    doc.body.appendChild(pop); place(btnEl); setTimeout(function () { doc.addEventListener('mousedown', outside, true); }, 0);
  }
  function place(btnEl) {
    if (!pop) return; var ty = g('type'), r = (ty || btnEl).getBoundingClientRect(), vh = window.innerHeight, vw = window.innerWidth, below = vh - r.bottom - 12, above = r.top - 12;
    var up = below < 220 && above > below, mh = Math.max(140, Math.min(380, up ? above : below)), w = Math.min(Math.max(r.width, 250), vw - 16);
    pop.style.maxHeight = mh + 'px'; pop.style.width = w + 'px'; pop.style.left = Math.max(8, Math.min(r.left, vw - w - 8)) + 'px';
    if (up) { pop.style.top = 'auto'; pop.style.bottom = (vh - r.top + 6) + 'px'; } else { pop.style.bottom = 'auto'; pop.style.top = (r.bottom + 6) + 'px'; }
  }
  function ensureUI() {
    if (form.getAttribute('data-section') !== 'tickets') { closePop(); return; }
    var ty = g('type'), changed = false;
    if (ty && !ty.closest('.tt-inline')) {
      var w = doc.createElement('div'); w.className = 'qa-inline tt-inline'; ty.parentNode.insertBefore(w, ty); w.appendChild(ty);
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'plus-btn tt-pk'; b.title = 'Pick the ticket type'; b.setAttribute('aria-label', 'Pick the ticket type'); b.innerHTML = '▾'; w.appendChild(b); changed = true;
      var b2 = doc.createElement('button'); b2.type = 'button'; b2.className = 'plus-btn tt-pk tt-pz'; b2.title = 'Pick a paused ticket'; b2.setAttribute('aria-label', 'Pick a paused ticket'); b2.innerHTML = '▾'; w.appendChild(b2);
    }
    if (!form.querySelector('.tt-strip')) {
      var s = doc.createElement('div'); s.className = 'clk-strip tt-strip'; var sr = form.querySelector('.stage-row'); if (sr && sr.parentNode) sr.parentNode.insertBefore(s, sr.nextSibling); else form.appendChild(s); changed = true;
    }
    if (changed) {
      if (att) { var t = getT(att); if (t && t.st !== 'closed') { var f = readForm(); if (!f.deal && !f.link && !f.type && !f.note) fillFrom(t); } }
      strip();
    }
  }
  var mo = new MutationObserver(function () { ensureUI(); });
  mo.observe(form, { childList: true, attributes: true, attributeFilter: ['data-section'] });

  // ---------- type box: paste a full ticket name, autofill from a paused ticket ----------
  function onType(fromPaste) {
    var ty = g('type'); if (!ty || busy) return; var v = ty.value, m = /^\s*(\[[^\]]*\])\s*(.+)$/.exec(v);
    if (m && fromPaste) {
      var tag = m[1], rest = m[2].trim(), full = tag + ' ' + rest, pz = findBy(full, 'paused');
      busy = true; ty.value = tag; busy = false; form.__ttTxt = ''; form.__ttSel = null;
      if (pz && !att) fillFrom(pz); else { var d = g('deal'); if (d && !d.value.trim() && rest) { busy = true; d.value = rest; busy = false; try { d.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} } }
    } else if (!fromPaste) { /* picker / typing */ }
    var nm = nameOf(ty.value, (g('deal') || {}).value), pz2 = !att && nm && findBy(nm, 'paused'); if (pz2 && filled !== pz2.id) fillFrom(pz2);
    tickSoon();
  }
  form.addEventListener('paste', function (e) { var t = e.target; if (t && t.matches && t.matches('[data-f="type"]')) setTimeout(function () { onType(true); }, 0); }, true);
  form.addEventListener('change', function (e) { var t = e.target; if (!t || !t.matches || busy) return; if (t.matches('[data-f="type"]')) { form.__ttTxt = ''; onType(/^\s*\[[^\]]*\]\s*\S/.test(t.value)); } else if (t.matches('[data-f]')) { schedulePull(); tickSoon(); } }, true);
  form.addEventListener('input', function (e) { var t = e.target; if (!t || !t.matches || busy || !t.matches('[data-f]')) return; if (t.matches('[data-f="deal"],[data-f="type"],[data-f="number"]')) { var nm = nameOf((g('type') || {}).value, (g('deal') || {}).value), pz = !att && nm && findBy(nm, 'paused'); if (pz && filled !== pz.id) fillFrom(pz); } schedulePull(); tickSoon(); }, true);
  function schedulePull() { if (!att) return; clearTimeout(pullT); pullT = setTimeout(pull, 400); }
  form.addEventListener('click', function (e) {
    var pk = e.target.closest && e.target.closest('.tt-pk'); if (pk) { e.preventDefault(); if (pk.classList.contains('tt-pz')) openPz(pk); else openPop(pk); return; }
    var b = e.target.closest && e.target.closest('[data-tta]'); if (b) {
      e.preventDefault(); var a = b.getAttribute('data-tta');
      if (a === 'start') startAsk(); else if (a === 'pause') { if (askOn() && getT(att)) editChip('pause'); else pause(); } else if (a === 'finish') { if (askOn() && getT(att)) editChip('finish'); else finish(); } else if (a === 'later') later();
      else if (a === 'cont') { var t0 = getT(att) || findBy(nameOf((g('type') || {}).value, (g('deal') || {}).value), 'paused'); cont(t0); }
      else if (a === 'reopen') reopen(findBy(nameOf((g('type') || {}).value, (g('deal') || {}).value), 'closed'));
      return;
    }
    var c = e.target.closest && e.target.closest('[data-ttc]'); if (c) { if (c.getAttribute('data-ttc') === 'pzfin') { var pzt = findBy(nameOf((g('type') || {}).value, (g('deal') || {}).value), 'paused'); if (pzt) { var le = (pzt.s[pzt.s.length - 1] || {}).e || Date.now(); ask('Finish at', le, function (x) { if (x < le || x > Date.now()) { say('Pick a time between the pause time and now'); return; } if (filled !== pzt.id) fillFrom(pzt); setAtt(pzt.id); finish(x); }); } } else if (c.getAttribute('data-ttc') === 'pre') ask('Start the ticket at', form.__ttAt || Date.now(), function (x) { if (x > Date.now()) { say('That time is in the future'); return; } form.__ttAt = x; var el = form.querySelector('.tt-strip'); if (el) el.__h = ''; strip(); }); else editChip(c.getAttribute('data-ttc')); }
  });
  // a timed ticket is not added with the normal Add button / Enter (it is already in the hours)
  function guard(e) {
    if (!att || !getT(att) || form.getAttribute('data-section') !== 'tickets') return;
    var isAdd = e.type === 'click' ? (e.target.closest && e.target.closest('#qaAdd')) : (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT' && form.contains(e.target));
    if (!isAdd) return; e.stopImmediatePropagation(); e.preventDefault(); say('This ticket is timed – use Pause, Continue later or Finish');
  }
  doc.addEventListener('click', guard, true); form.addEventListener('keydown', guard, true);

  // ---------- badge in the hour entries + clock tick ----------

  // ---------- R185: delete dialog / hold to delete all, paused picker ----------
  function entryOf(btn) { try { var sl = state.hours[btn.dataset.hk]; var e = sl && sl[btn.dataset.sk] && sl[btn.dataset.sk][parseInt(btn.dataset.i, 10)]; return e && typeof e === 'object' && e.tid ? e : null; } catch (x) { return null; } }
  function delAll(tid) {
    var t = getT(tid), n = 0;
    Object.keys(days).forEach(function (k) { var d = days[k]; if (!d || !d.hours) return; Object.keys(d.hours).forEach(function (hk) { var arr = (d.hours[hk] || {}).tickets; if (!arr) return; for (var i = arr.length - 1; i >= 0; i--) { var x = arr[i]; if (x && typeof x === 'object' && x.tid === tid) { try { if (typeof atDel === 'function') atDel(d.hours[hk], 'tickets', i); } catch (e) {} arr.splice(i, 1); n++; } } }); });
    if (t) { var od = days[t.home]; if (od && od.tt) delete od.tt[tid]; }
    if (att === tid) { setAtt(null); clearForm(); }
    try { saveState(); renderBlocks(); renderReport(); } catch (e) {} strip(); say('Deleted all entries of the ticket (' + n + ')');
  }
  function delOne(btn, e) {
    var t = getT(e.tid), hk = btn.dataset.hk; if (t) { t.xh = t.xh || []; var k = state.date; if (t.xh.indexOf(k + '|' + hk) < 0) t.xh.push(k + '|' + hk); put(t); }
    try { if (typeof atDel === 'function') atDel(state.hours[hk], btn.dataset.sk, parseInt(btn.dataset.i, 10)); } catch (x) {}
    state.hours[hk][btn.dataset.sk].splice(parseInt(btn.dataset.i, 10), 1);
    try { saveState(); renderBlocks(); renderReport(); } catch (x) {} say('Entry deleted');
  }
  function delDialog(btn, e) {
    var o = doc.createElement('div'); o.className = 'clk-ov'; o.innerHTML = '<div class="clk-dl"><b>Delete ticket entry</b><div class="tt-dl-t">' + esc(e.deal || '') + '</div><div class="clk-ft tt-dl-f"><button type="button" data-x>Cancel</button><button type="button" data-one>Delete this entry</button><button type="button" class="p" data-all>Delete all entries</button></div></div>';
    doc.body.appendChild(o);
    o.addEventListener('click', function (ev) {
      if (ev.target === o || ev.target.hasAttribute('data-x')) o.remove();
      else if (ev.target.hasAttribute('data-one')) { o.remove(); delOne(btn, e); }
      else if (ev.target.hasAttribute('data-all')) { o.remove(); delAll(e.tid); }
    });
  }
  var holdT = null, held = false;
  doc.addEventListener('pointerdown', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-del]'); if (!b) return; var e = entryOf(b); if (!e) return; held = false; clearTimeout(holdT);
    holdT = setTimeout(function () { held = true; delAll(e.tid); }, 650);
  }, true);
  ['pointerup', 'pointercancel', 'pointerleave', 'pointermove'].forEach(function (n) { doc.addEventListener(n, function (ev) { if (n === 'pointermove' && !(ev.target.closest && ev.target.closest('[data-del]'))) clearTimeout(holdT); else if (n !== 'pointermove') clearTimeout(holdT); }, true); });
  doc.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-del]'); if (!b) return; var e = entryOf(b); if (!e) { held = false; return; }
    ev.stopImmediatePropagation(); ev.preventDefault();
    if (held) { held = false; return; }
    delDialog(b, e);
  }, true);
  // paused tickets picker (second arrow)
  function openPz(btnEl) {
    if (pop) { closePop(); return; }
    var P0 = Object.values(all()).filter(function (t) { return t.st === 'paused'; }).sort(function (a, b) { return ((b.s[b.s.length - 1] || {}).s || 0) - ((a.s[a.s.length - 1] || {}).s || 0); });
    pop = doc.createElement('div'); pop.className = 'tt-pop'; pop.setAttribute('role', 'listbox');
    pop.innerHTML = P0.length ? P0.map(function (t) { return '<div class="tt-row" data-pz="' + esc(t.id) + '" role="option"><span>' + esc(t.name) + '</span><em>' + dur(total(t, Date.now())) + '</em></div>'; }).join('') : '<div class="tt-row tt-none"><span>No paused tickets</span></div>';
    pop.addEventListener('click', function (ev) { var r = ev.target.closest('[data-pz]'); if (!r) return; var t = getT(r.getAttribute('data-pz')); closePop(); if (t && t.st === 'paused') { if (att) return say('Pause or finish the running ticket first'); fillFrom(t); form.__ttSel = null; form.__ttTxt = ''; strip(); reveal(); } });
    doc.body.appendChild(pop); place(btnEl); setTimeout(function () { doc.addEventListener('mousedown', outside, true); }, 0);
  }

  window.ttBadge = function (e) {
    try {
      if (!e || typeof e !== 'object' || !e.tt) return ''; var t = getT(e.tid); if (!t) return '';
      var parts = (t.s || []).map(function (x) { return tm(x.s) + ' – ' + (x.e == null ? 'now' : tm(x.e)); }).join(', ');
      return '<span class="chip amber tt-badge" title="' + esc(t.name + ' · ' + parts) + '">⏱ ' + dur(total(t, Date.now())) + (t.st === 'open' ? ' · running' : t.st === 'paused' ? ' · paused' : ' · closed') + '</span>';
    } catch (x) { return ''; }
  };
  function tick() {
    var A = all(), open = Object.keys(A).filter(function (id) { return A[id].st === 'open'; }).map(function (id) { return A[id]; });
    if (open.length) { var ch = false; open.forEach(function (t) { if (sync(t, false)) ch = true; }); if (ch) { try { saveState(); renderBlocks(); renderReport(); } catch (e) {} } }
    var tot = form.querySelector('[data-tt-tot]'), t = getT(att); if (tot && t) tot.textContent = '⏱ ' + dur(total(t, Date.now()));
  }
  setInterval(function () { if (!doc.hidden) tick(); }, 30000);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });
  setTimeout(tick, 1500);

  // ---------- ticket naming for the normal Add (type picked / pasted as [..] = ticket name uses the deal name) ----------
  window.__r181Values = function (sel, v) {
    try {
      if (sel !== 'tickets') return; var tag = tagOf(v.type); if (!tag || !(v.deal || '').trim()) return;
      v.deal = (tag + ' ' + baseOf(v.deal)).trim(); v.type = '';
    } catch (e) {}
  };

  // ---------- report: Ticket Breakdown (R416: start, end and total per ticket) ----------
  window.ticketTimeLines = function (keys) {
    try {
      var A = all(), now = Date.now(), set = {}, items = [], sum = 0, many = keys && keys.length > 1; (keys || []).forEach(function (k) { set[k] = 1; });
      function clock(ms) { var d = new Date(ms), h = d.getHours(); return (h % 12 || 12) + ':' + P(d.getMinutes()) + (h >= 12 ? ' PM' : ' AM'); }
      function long(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + P(m % 60) + 'm'; }
      function day(k) { return many ? fmtDay(k, true) + ': ' : ''; }
      Object.keys(A).forEach(function (id) {
        var t = A[id], parts = [], tot = 0;
        (t.s || []).forEach(function (s) {
          var a = s.s, b = endOf(s, now);
          do {   // a part that runs past midnight is split by day
            var d = new Date(a), nx = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(), e = Math.min(b, nx), k = dKey(a);
            if (set[k]) { parts.push({ lost: s.lost, k: k, a: a, e: e, run: s.e == null && e === b, ms: Math.max(0, e - a) }); tot += Math.max(0, e - a); }
            a = e;
          } while (a < b);
        });
        if (!parts.length) return;
        var lines = parts.map(function (x) { if (x.lost) return day(x.k) + clock(x.a) + ' – finish time not recovered'; return day(x.k) + clock(x.a) + ' – ' + (x.run ? 'now' : clock(x.e)) + ' · ' + long(x.ms); });
        if (parts.length > 1) lines.push('Total: ' + long(tot));
        if (total(t, now) - tot >= 60000) lines.push('All days total: ' + long(total(t, now)));   // ticket also worked on other days
        sum += tot;
        items.push({ at: parts[0].a, name: t.name, st: t.st === 'open' ? 'Running' : t.st === 'paused' ? 'Paused' : 'Closed', lines: lines });
      });
      // tickets added with the plain Add button have no timer: only the time they were logged
      (keys || []).forEach(function (k) {
        var d = days[k], seen = {};
        Object.keys((d && d.hours) || {}).sort().forEach(function (hk) {
          var slot = d.hours[hk] || {};
          (slot.tickets || []).forEach(function (e, i) {
            if (e && typeof e === 'object' && e.tid && A[e.tid]) return;
            var key = tkKey(e); if (seen[key]) return; seen[key] = 1;
            var lg = atGet(slot, 'tickets', i, e);
            var gone = e && typeof e === 'object' && e.tt;   // timed ticket whose times were lost: only the start survives (on the entry)
            items.push({ at: lg || at(k, hk), name: (e && typeof e === 'object' && e.deal) || entryText('tickets', e), st: gone ? 'Times lost' : 'No timer', lines: [day(k) + (gone ? (lg ? 'Started ' + clock(lg) + ' · finish time lost' : 'Start and finish time lost') : (lg ? 'Logged ' + clock(lg) : 'Time not recorded'))] });
          });
        });
      });
      if (!items.length) return [];
      items.sort(function (x, y) { return x.at - y.at; });
      var out = ['Ticket Breakdown'];
      items.forEach(function (it, i) { out.push(''); out.push((i + 1) + '. ' + it.name + ' — ' + it.st); it.lines.forEach(function (l) { out.push('   ' + l); }); });
      out.push(''); out.push('Tickets: ' + items.length + ' · Total time: ' + long(sum));
      return out;
    } catch (e) { return []; }
  };
  window.__r181 = { tick: tick, strip: strip, all: all, fmt: fmtSel, name: nameOf, dur: dur, mins: tmins };   // R264: minutes of ticket time inside one hour
  ensureUI();
  // R416: the report was first drawn before this file loaded, so draw it again with the Ticket Breakdown
  try { renderReport(); } catch (e) {}
  try { renderPeriod(); } catch (e) {}
})();
