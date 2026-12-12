/* Round 25 — Time clock, exact time, and HR suite (single-user). Storage: hub_hr_v1 (covered by backup via hub_ prefix). */
(function () {
  'use strict';
  if (window.hubHR) return;
  var KEY = 'hub_hr_v1', DAY = 864e5, HR = 36e5;
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function uid() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function keyOf(d) { d = d instanceof Date ? d : new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dateOf(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(k, n) { var d = dateOf(k); d.setDate(d.getDate() + n); return keyOf(d); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }

  // ---------- state ----------
  var DEF = { sec: true, shiftStart: '09:00', shiftEnd: '17:00', grace: 10, round: 0, punchRound: 0, autoBreakMin: 0, autoBreakAfterH: 5, autoOutH: 0, accrue: false, pensionEmp: 0, pensionEr: 0, taxPct: 0, geo: false, otApproval: false, dayH: 8, weekH: 48, mealAfterH: 5, mealMin: 30, otNormal: 1.25, otRest: 1.5, week: [0, 1, 2, 3, 4, 6], rate: 0, rateType: 'hour', cur: 'MVR', name: '', joined: '', remind: true,
    leaveTypes: [{ id: 'annual', name: 'Annual leave', days: 30 }, { id: 'sick', name: 'Sick leave', days: 30 }, { id: 'other', name: 'Other / unpaid', days: 0 }] };
  var S;
  function load() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} o = o && typeof o === 'object' ? o : {}; o.set = Object.assign({}, DEF, o.set || {}); o.punches = o.punches || {}; o.audit = o.audit || []; o.col = o.col || {}; o.ts = o.ts || {}; o.notes = o.notes || {}; return o; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  S = load();
  window.addEventListener('storage', function (e) { if (e.key === KEY) { S = load(); changed(); } });
  function audit(what, why) { S.audit.unshift({ at: Date.now(), what: what, why: why || '' }); if (S.audit.length > 1500) S.audit.length = 1500; }

  // ---------- exact time helpers ----------
  function h12(d, sec) { var h = d.getHours(), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + pad(d.getMinutes()) + (sec ? ':' + pad(d.getSeconds()) : '') + ' ' + ap; }
  var Time = {
    t: function (ts) { if (!ts) return ''; var d = new Date(ts); return isNaN(d) ? '' : h12(d, S.set.sec); },
    dt: function (ts) { if (!ts) return ''; var d = new Date(ts); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + h12(d, S.set.sec); },
    full: function (ts) { if (!ts) return ''; var d = new Date(ts); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + h12(d, S.set.sec); },
    dur: function (ms, noSec) { ms = Math.max(0, Math.round(ms / 1000)); var h = Math.floor(ms / 3600), m = Math.floor(ms % 3600 / 60), s = ms % 60; return h ? h + 'h ' + pad(m) + 'm' + (noSec ? '' : ' ' + pad(s) + 's') : m + 'm' + (noSec ? '' : ' ' + pad(s) + 's'); },
    clock: function (ms) { ms = Math.max(0, Math.floor(ms / 1000)); return pad(Math.floor(ms / 3600)) + ':' + pad(Math.floor(ms % 3600 / 60)) + ':' + pad(ms % 60); },
    now: function () { return Date.now(); }
  };
  window.hubTime = Time;

  // ---------- punches and calculation ----------
  function today() { return keyOf(new Date()); }
  function isWork(k) { var dd = (S.set.dayoff || {})[k]; if (dd === 1) return false; if (dd === 0) return true; var sc = (S.set.sched || {})[dateOf(k).getDay()]; if (sc && sc.off === true) return false; if (sc && sc.off === false) return true; var wd0 = dateOf(k).getDay(); return (S.set.week.indexOf(wd0) >= 0 || (!S.set.weekSet && (wd0 === 6 || usualDays()[wd0]))) && !(window.hubOff && window.hubOff.isOff(dateOf(k))); }
  // R230: a weekday on which the Day End shows entries on 3+ different dates in the last 10 weeks is a normal work day for this person, unless the work week was saved in HR Settings. Before, such a day (e.g. every Saturday of an account whose week was still Sun–Thu) counted as a day off and ALL its hours were overtime.
  var UD = { at: 0, v: {} };
  function usualDays() {
    var n = Date.now(); if (n - UD.at < 60000) return UD.v; UD.at = n; var v = {};
    try { var D = JSON.parse(localStorage.getItem('dayEndReport_v6')).days, lo = keyOf(new Date(n - 70 * DAY)), c = {};
      Object.keys(D).forEach(function (k) { if (k < lo || k > today()) return; var hs = (D[k] && D[k].hours) || {}, e = 0; Object.keys(hs).forEach(function (h) { var x = hs[h] || {}; e += (x.tasks || []).length + (x.calls || []).length + (x.whatsapp || []).length + (x.tickets || []).length + (x.other || []).length; }); if (e) { var w = dateOf(k).getDay(); c[w] = (c[w] || 0) + 1; } });
      Object.keys(c).forEach(function (w) { if (c[w] >= 3) v[w] = true; }); } catch (e) {}
    return (UD.v = v);
  }
  function calc(key, nowMs, vps) {
    var ps = (vps || S.punches[key] || []).slice().sort(function (a, b) { return a.at - b.at; }), ses = [], cur = null, br = null, orphanBe = false, now = nowMs || Date.now(), past = key < today();
    ps.forEach(function (p) {
      if (p.k === 'in') { if (!cur) { cur = { s: p.at, e: null, br: [], id: p.id }; ses.push(cur); } }
      else if (p.k === 'bs') { if (cur && !br) { br = { s: p.at, e: null, t: p.bt || 'other', n: p.n || '', id: p.id }; cur.br.push(br); if (orphanBe && p.ed) { br.e = p.at; br = null; } orphanBe = false; } }   // R184: a break start hand-edited to AFTER its Back time is a zero-length break, not an open one
      else if (p.k === 'be') { if (br) { br.e = p.at; br = null; } else if (cur) orphanBe = true; }
      else if (p.k === 'out') { if (cur) { if (br) { br.e = p.at; br = null; } cur.e = p.at; cur = null; } }
    });
    var auto = false; if (cur && S.set.autoOutH > 0 && now - cur.s > S.set.autoOutH * HR) { cur.e = cur.s + S.set.autoOutH * HR; if (br) { br.e = cur.e; br = null; } cur = null; auto = true; }
    var rdn = function (ms) { var r = S.set.punchRound * 6e4; return r > 0 ? Math.round(ms / r) * r : ms; };
    var worked = 0, brk = 0, missed = false;
    ses.forEach(function (s) {
      var open = !s.e, end = s.e || ((past && now - s.s > 16 * HR) ? s.s : now); if (open && past && now - s.s > 16 * HR) missed = true;
      var b = 0; s.br.forEach(function (x) { b += Math.max(0, (x.e || end) - x.s); });
      brk += b; worked += Math.max(0, rdn(end) - rdn(s.s) - b);
    });
    var mealTaken = ses.some(function (s) { return s.br.some(function (x) { return x.t === 'meal'; }); }), autoBr = false;
    if (!mealTaken && S.set.autoBreakMin > 0 && ses.length && worked >= S.set.autoBreakAfterH * HR) { worked -= S.set.autoBreakMin * 6e4; brk += S.set.autoBreakMin * 6e4; autoBr = true; }
    return { ses: ses, worked: worked, brk: brk, open: !!cur && !missed, onBreak: !!br && !missed, missed: missed, first: ses[0] ? ses[0].s : 0, last: ses.length ? (ses[ses.length - 1].e || 0) : 0, n: ps.length, mealTaken: mealTaken, punches: ps, auto: auto, autoBr: autoBr };
  }
  function keyActive() { var t = today(), y = addDays(t, -1), c = calc(y); if (c.open) return y; return t; }
  function status() { var k = keyActive(), c = calc(k); return { key: k, c: c, state: c.onBreak ? 'break' : c.open ? 'work' : 'out' }; }
  function setFor(key) { var o = { s: S.set.shiftStart, e: S.set.shiftEnd }; var sc0 = (S.set.sched || {})[dateOf(key).getDay()]; if (sc0 && sc0.s) { o.s = sc0.s; o.e = sc0.e || o.e; } var wdn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dateOf(key).getDay()]; (S.col.rota || []).forEach(function (x) { if (x.weekday === wdn && x.start) { o.s = x.start; o.e = x.end || o.e; } }); (S.col.shifts || []).forEach(function (x) { if (x.date === key && x.start) { o.s = x.start; o.e = x.end || o.e; } }); var ds0 = (S.set.dayshift || {})[key]; if (ds0 && ds0.s) { o.s = ds0.s; o.e = ds0.e || o.e; } try { var d = JSON.parse(localStorage.getItem('dayEndReport_v6')).days[key]; if (d && d.shiftStart) { o.s = d.shiftStart; o.e = d.shiftEnd || o.e; } } catch (e) {} var fx0 = fx(); if (fx0.on) { o.s = fx0.s; o.e = fx0.e; } return o; }
  function minOf(t) { var p = String(t || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function lateMin(key, c) { if (!c.first) return 0; var sh = setFor(key), d = new Date(c.first), m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; return Math.max(0, Math.round(m - minOf(sh.s) - S.set.grace)); }
  function earlyMin(key, c) { if (!c.last || c.open) return 0; var sh = setFor(key), d = new Date(c.last), m = d.getHours() * 60 + d.getMinutes(); return Math.max(0, Math.round(minOf(sh.e) - S.set.grace - m)); }
  // R227: fixed shift (owner: 9-5). Overtime = every second worked after the fixed end; breaks after the end are taken off. Off unless switched on.
  function fx() { var f = S.set.fixed || {}; return { on: !!f.on, s: f.s || '09:00', e: f.e || '17:00' }; }
  function otFixed(key, c) {
    var f = fx(), lim = dateOf(key).getTime() + minOf(f.e) * 6e4, now = Date.now(), past = key < today(), tot = 0;
    (c.ses || []).forEach(function (s) {
      var end = s.e || ((past && now - s.s > 16 * HR) ? s.s : now), cur = s.s;
      var seg = function (a, b) { if (b > a) tot += Math.max(0, b - Math.max(a, lim)); };
      s.br.slice().sort(function (a, b) { return a.s - b.s; }).forEach(function (b) { seg(cur, Math.min(b.s, end)); cur = Math.max(cur, b.e || end); });
      seg(cur, end);
    });
    return Math.min(tot, c.worked);
  }
  function otMs(key, c) { if (!isWork(key) || holiday(key)) return c.worked; if (fx().on) return otFixed(key, c); var lim = S.set.dayH * HR; return Math.max(0, c.worked - lim); }
  function weekStart(k) { var w = S.set.week, first = w.filter(function (d) { return w.indexOf((d + 6) % 7) < 0; })[0]; if (first == null) first = 0; return addDays(k, -((dateOf(k).getDay() - first + 7) % 7)); }
  function weekKeys(k) { var s = weekStart(k), a = []; for (var i = 0; i < 7; i++) a.push(addDays(s, i)); return a; }

  function act(kind, o) {
    o = o || {}; var st = status(), k = st.key, now = Date.now(), p;
    if (kind === 'in') { if (st.state !== 'out') return toast('Already clocked in'); k = today(); }
    else if (kind === 'bs') { if (st.state !== 'work') return toast(st.state === 'break' ? 'Already on break' : 'Clock in first'); }
    else if (kind === 'be') { if (st.state !== 'break') return toast('Not on a break'); }
    else if (kind === 'out') { if (st.state === 'out') return toast('Not clocked in'); }
    if (S.ts[weekStart(k)] && S.ts[weekStart(k)].st === 'approved' && !o.force) return toast('This week is locked (approved timesheet)');
    p = { id: uid(), k: kind, at: now }; if (o.bt) p.bt = o.bt; if (o.n) p.n = o.n;
    (S.punches[k] = S.punches[k] || []).push(p);
    audit({ in: 'Clock in', bs: 'Break start' + (o.bt ? ' (' + o.bt + ')' : ''), be: 'Break end', out: 'Clock out' }[kind] + ' @ ' + Time.t(now), '');
    if (S.set.geo && navigator.geolocation) { try { navigator.geolocation.getCurrentPosition(function (pos) { p.loc = { lat: Math.round(pos.coords.latitude * 1e4) / 1e4, lon: Math.round(pos.coords.longitude * 1e4) / 1e4, acc: Math.round(pos.coords.accuracy) }; save(); }, function () {}, { timeout: 8000, maximumAge: 60000 }); } catch (e) {} }
    save(); changed();
    toast({ in: 'Clocked in at ', bs: 'Break started at ', be: 'Break ended at ', out: 'Clocked out at ' }[kind] + Time.t(now));
    return p;
  }
  var listeners = [];
  function changed() {
    tick(true); fire();
    try { if (ov && ov.classList.contains('open')) render(); } catch (e) {}
    try { if (sheet) renderSheet(); } catch (e) {}
  }
  function fire() {
    listeners.forEach(function (f) { try { f(); } catch (e) {} });
    ['fDay', 'fDeals'].forEach(function (id) { try { var w = $(id).contentWindow; if (w && typeof w.__hubHRChanged === 'function') w.__hubHRChanged(); } catch (e) {} });
  }

  // ---------- Day End report lines ----------
  function dayLines(key, shS, shE) {
    var c = calc(key); if (!c.n) return [];
    var L = ['Time Clock'];
    c.ses.forEach(function (s, i) {
      L.push((c.ses.length > 1 ? 'Session ' + (i + 1) + ' — ' : '') + 'Clock in: ' + Time.t(s.s));
      s.br.forEach(function (b, j) { L.push('  Break ' + (j + 1) + ' (' + cap(b.t) + '): ' + Time.t(b.s) + ' – ' + (b.e ? Time.t(b.e) + ' (' + Time.dur(b.e - b.s) + ')' : 'not ended')); });
      L.push('Clock out: ' + (s.e ? Time.t(s.e) : 'not recorded'));
    });
    var ot = otMs(key, c), late = lateMin(key, c), early = earlyMin(key, c);
    L.push('Worked: ' + Time.dur(c.worked) + ' · Breaks: ' + Time.dur(c.brk) + ' · Overtime: ' + (ot ? Time.dur(ot) : 'none'));
    if (late) L.push('Late by ' + late + ' min (after ' + S.set.grace + ' min grace)');
    if (early) L.push('Left ' + early + ' min early');
    if (c.auto) L.push('Auto clock-out applied after ' + S.set.autoOutH + 'h');
    if (c.autoBr) L.push('Meal break of ' + S.set.autoBreakMin + ' min deducted automatically');
    if (c.missed) L.push('⚠ Missing clock-out');
    L.push(''); return L;
  }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function dayCells(key) { var c = calc(key); if (!c.n) return ['', '', '', '', '']; var br = []; c.ses.forEach(function (s) { s.br.forEach(function (b) { br.push(Time.t(b.s) + '–' + (b.e ? Time.t(b.e) : '?')); }); }); return [Time.t(c.first), c.last ? Time.t(c.last) : '', br.join(' | '), Time.dur(c.brk, true), Time.dur(c.worked, true)]; }

  // ---------- holidays ----------
  var HOL = [['01-01', 'New Year’s Day'], ['05-01', 'Labour Day'], ['07-26', 'Independence Day'], ['11-03', 'Victory Day'], ['11-11', 'Republic Day']];
  function holiday(k) {
    var md = k.slice(5), r = null; HOL.forEach(function (h) { if (h[0] === md) r = h[1]; });
    (S.col.holidays || []).forEach(function (h) { if (h.date === k) r = h.name || 'Holiday'; });
    return r;
  }
  // ---------- leave ----------
  function leaveDays(r) {
    if (!r.from) return 0; var to = r.to || r.from, n = 0, k = r.from, g = 0; while (k <= to && g++ < 400) { if (isWork(k) && !holiday(k)) n++; k = addDays(k, 1); }
    if (r.half && r.half !== 'Full day') n = n ? 0.5 * (r.from === to ? 1 : n) : 0; return n;
  }
  function leaveOn(k) { var f = null; (S.col.leave || []).forEach(function (r) { if (r.status !== 'Rejected' && r.status !== 'Cancelled' && r.from && k >= r.from && k <= (r.to || r.from)) f = r; }); return f; }
  var lyear = new Date().getFullYear();
  function balances(year, depth) {
    year = year || new Date().getFullYear(); depth = depth || 0; var cy = new Date().getFullYear(), mo = new Date().getMonth() + 1;
    return S.set.leaveTypes.map(function (t) {
      var used = 0, pend = 0; (S.col.leave || []).forEach(function (r) { if (r.type === t.name && r.from && +r.from.slice(0, 4) === year) { if (r.status === 'Approved') used += leaveDays(r); else if (r.status === 'Pending') pend += leaveDays(r); } });
      var ent = +t.days || 0; if (S.set.accrue) ent = Math.round(ent * (year < cy ? 12 : year === cy ? mo : 12) / 12 * 100) / 100;
      var carry = 0; if (+t.carry > 0 && depth < 4) { var pb = balances(year - 1, depth + 1).filter(function (x) { return x.t.id === t.id; })[0]; if (pb) carry = Math.max(0, Math.min(+t.carry, pb.left)); }
      return { t: t, used: used, pend: pend, ent: ent, carry: carry, left: Math.round((ent + carry - used) * 100) / 100 };
    });
  }

  // ---------- header chip + clock sheet ----------
  var chip, sheet, tickT = null, flags = {};
  function mountChip() {
    var right = $('barRight'); if (!right) return setTimeout(mountChip, 300); if ($('hbClock')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'hbClock'; b.className = 'hb-btn'; b.title = 'Time clock'; b.setAttribute('aria-label', 'Time clock');
    b.innerHTML = '<span><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/></svg></span><span class="hb-lb" id="hbClockLb">Clock in</span>';
    b.addEventListener('click', function (e) { e.stopPropagation(); openClock(); });
    right.insertBefore(b, $('hbToday') || $('hbPal') || $('hbTools') || null); chip = b; tick(true);
  }
  function tick(force) {
    var st = status(), lb = $('hbClockLb'), now = Date.now(), txt, cls;
    if (st.state === 'out') { txt = 'Clock in'; cls = ''; }
    else { var c = st.c, brkNow = 0; if (st.state === 'break') { var b = c.ses[c.ses.length - 1].br; b = b[b.length - 1]; brkNow = now - b.s; txt = '☕ ' + Time.clock(brkNow); } else txt = '● ' + Time.clock(c.worked); cls = st.state; }
    if (lb) lb.textContent = txt; if (chip && chip.getAttribute('data-clk') !== cls) { chip.setAttribute('data-clk', cls); }
    window.__hrChip = { text: txt, state: st.state };
    var tl = $('hrTrkLive'); if (tl && S.timer) tl.textContent = Time.clock(Date.now() - S.timer.start);
    var el = $('hrSheetTimer'); if (el) { el.textContent = st.state === 'out' ? '--:--:--' : st.state === 'break' ? Time.clock(brkNow) : Time.clock(st.c.worked); }
    try { var f = $('fDay').contentWindow; if (f && typeof f.__hubHRTick === 'function') f.__hubHRTick(txt, st.state); } catch (e) {}
    if (S.set.remind && st.state === 'work' && !force) {
      var k = st.key + st.c.first;
      if (!st.c.mealTaken && st.c.worked >= S.set.mealAfterH * HR && !flags['m' + k]) { flags['m' + k] = 1; toast('You have worked ' + S.set.mealAfterH + 'h without a meal break — take your ' + S.set.mealMin + ' min break'); }
      if (fx().on ? (st.key === today() && isWork(st.key) && otFixed(st.key, st.c) > 0) : st.c.worked >= S.set.dayH * HR) { if (!flags['o' + k]) { flags['o' + k] = 1; toast(fx().on ? 'Overtime started' : 'Overtime started — ' + S.set.dayH + 'h reached'); } }
    }
  }
  function startTick() { if (!tickT) tickT = setInterval(function () { tick(false); }, 1000); }

  function openClock() { closeClock(); var o = document.createElement('div'); o.className = 'tp-ov hr-ov2'; o.innerHTML = '<div class="tp-sh hr-sh" role="dialog" aria-label="Time clock"></div>'; document.body.appendChild(o); sheet = o; o.addEventListener('click', function (e) { if (e.target === o) closeClock(); }); renderSheet(); }
  function closeClock() { if (sheet) { sheet.remove(); sheet = null; } }
  function missedKeys() { var a = []; Object.keys(S.punches).forEach(function (k) { if (k < today() && calc(k).missed) a.push(k); }); return a.sort(); }
  function renderSheet() {
    if (!sheet) return; var sh = sheet.firstChild, st = status(), c = st.c, h = '', k = st.key;
    h += '<div class="tp-h"><b>Time clock</b><button class="hr-x" data-a="cx" aria-label="Close">✕</button></div>';
    h += '<div class="hr-big"><div id="hrSheetTimer">--:--:--</div><span class="hr-st ' + st.state + '">' + (st.state === 'out' ? 'Clocked out' : st.state === 'break' ? 'On break' : 'Working') + '</span></div>';
    var mk = missedKeys(); if (mk.length) h += '<div class="hr-warn">⚠ Missing clock-out on ' + mk.map(function (x) { return '<a href="#" data-a="fix" data-k="' + x + '">' + fmtDay(x) + '</a>'; }).join(', ') + ' — tap to fix</div>';
    h += '<div class="hr-acts">';
    if (st.state === 'out') h += '<button class="hr-b p" data-a="in">Clock in</button>';
    if (st.state === 'work') h += '<div class="hr-brk"><button class="hr-b" data-a="bs" data-bt="meal">Meal break</button><button class="hr-b" data-a="bs" data-bt="prayer">Prayer break</button><button class="hr-b" data-a="bs" data-bt="other">Other break</button></div><button class="hr-b p" data-a="out">Clock out</button>';
    if (st.state === 'break') h += '<button class="hr-b p" data-a="be">End break</button><button class="hr-b" data-a="out">Clock out</button>';
    h += '</div>';
    h = h.replace(/<button class="hr-b([^"]*)" data-a="(in|bs|be|out)"/g, '<button class="hr-b$1" title="Tap to clock now · long-press or right-click to pick the time" data-a="$2"');
    var today0 = calc(today());
    h += '<div class="hr-grid"><div><small>Clock in</small><b>' + (today0.first ? Time.t(today0.first) : '—') + '</b></div><div><small>Clock out</small><b>' + (today0.last ? Time.t(today0.last) : '—') + '</b></div><div><small>Worked</small><b>' + Time.dur(today0.worked) + '</b></div><div><small>Breaks</small><b>' + Time.dur(today0.brk) + '</b></div><div><small>Overtime</small><b>' + (otMs(today(), today0) ? Time.dur(otMs(today(), today0)) : '—') + '</b></div><div><small>Shift</small><b>' + esc(setFor(today()).s + '–' + setFor(today()).e) + '</b></div></div>';
    h += '<div class="tp-hint">Today’s punches</div><div class="hr-pl">' + (today0.punches.length ? today0.punches.map(function (p) { return '<div><span>' + ({ in: 'Clock in', bs: 'Break start' + (p.bt ? ' · ' + p.bt : ''), be: 'Break end', out: 'Clock out' })[p.k] + '</span><button type="button" class="r227-pe" data-pe data-k="' + today() + '" data-id="' + p.id + '" title="Tap to change this time" aria-label="Change this time">' + Time.t(p.at) + ' <i aria-hidden="true">✎</i></button><button type="button" class="hr-pdq" data-pdq data-k="' + today() + '" data-id="' + p.id + '" title="Double-click to delete" aria-label="Delete this entry (double-click)">✕</button></div>'; }).join('') : '<div class="tp-none">No punches yet today</div>') + '</div>';
    h += '<div class="tp-ft"><button class="hr-b" data-a="open">Open HR &amp; timesheets</button><button class="hr-b" data-a="cx">Close</button></div>';
    sh.innerHTML = h; tick(true);
    sh.ondblclick = function (e) { var q = e.target.closest('[data-pdq]'); if (q) { e.preventDefault(); delPunchQuick(q.getAttribute('data-k'), q.getAttribute('data-id')); } };
    var lp = null, lpd = false;
    function pk0(el) { var b = el && el.closest && el.closest('[data-a=in],[data-a=bs],[data-a=be],[data-a=out]'); if (b) pickTime(b.getAttribute('data-a'), { bt: b.getAttribute('data-bt') || undefined }); return !!b; }
    sh.oncontextmenu = function (e) { if (e.target.closest('[data-a=in],[data-a=bs],[data-a=be],[data-a=out]')) { e.preventDefault(); pk0(e.target); } };
    sh.onpointerdown = function (e) { if (e.pointerType === 'mouse' || !e.target.closest('[data-a=in],[data-a=bs],[data-a=be],[data-a=out]')) return; lpd = false; clearTimeout(lp); var t = e.target; lp = setTimeout(function () { lpd = true; pk0(t); }, 550); };
    sh.onpointerup = sh.onpointercancel = function () { clearTimeout(lp); };
    sh.onclick = function (e) {
      if (lpd) { lpd = false; e.preventDefault(); return; }
      if (e.target.closest('[data-pdq]')) { toast('Double-click the ✕ to delete this entry'); return; }
      var pe = e.target.closest('[data-pe]'); if (pe) { e.preventDefault(); editPunch(pe.getAttribute('data-k'), pe.getAttribute('data-id')); return; }
      var pk = e.target.closest('[data-pick]'); if (pk) { e.preventDefault(); pickTime(pk.getAttribute('data-pick'), { bt: pk.getAttribute('data-bt') || undefined }); return; }
      var b = e.target.closest('[data-a]'); if (!b) return; e.preventDefault(); var a = b.getAttribute('data-a');
      if (a === 'cx') closeClock(); else if (a === 'open') { closeClock(); openHR('dash'); } else if (a === 'fix') fixMissed(b.getAttribute('data-k'));
      else if (a === 'bs') act('bs', { bt: b.getAttribute('data-bt') }); else act(a);
    };
  }
  // R227b: change the time of one of today's punches from the Time clock pop-up (same rules as the HR day page: order check, locked weeks, audit log)
  function editPunch(k, id) {
    var a = S.punches[k] || [], p = null; a.forEach(function (x) { if (x.id === id) p = x; }); if (!p) return;
    var lb = { in: 'Clock in', bs: 'Break start', be: 'Break end', out: 'Clock out' }[p.k] || 'Time', d0 = new Date(p.at);
    form('Change time · ' + lb, [{ k: 'time', label: 'Time', type: 'time', value: pad(d0.getHours()) + ':' + pad(d0.getMinutes()) }, { k: 'why', label: 'Reason (optional)', ph: 'e.g. forgot to clock in' }], function (v) {
      if (!v.time) return toast('Pick a valid time'); var q = v.time.split(':'), d = dateOf(keyOf(p.at)); d.setHours(+q[0], +q[1], 0, 0); var ms = d.getTime();
      if (isNaN(ms)) return toast('Pick a valid time'); if (ms > Date.now() + 60000) return toast('That time is still in the future');
      adjust(k, id, ms, v.why || 'Changed in the Time clock');
    });
  }
  function fmtDay(k) { return dateOf(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function fixMissed(k) {
    var c = calc(k), s = c.ses[c.ses.length - 1]; var def = setFor(k).e;
    form('Fix missing clock-out — ' + fmtDay(k), [{ k: 't', label: 'Actual clock-out time', type: 'time', value: def }, { k: 'why', label: 'Reason (kept in audit log)', value: 'Forgot to clock out' }], function (v) {
      if (!v.t) return; var d = dateOf(k), p = v.t.split(':'); d.setHours(+p[0], +p[1], 0, 0); var at = d.getTime(); if (at <= s.s) at += DAY;
      // close any open break first
      var l = c.ses[c.ses.length - 1], ob = l.br[l.br.length - 1]; if (ob && !ob.e) S.punches[k].push({ id: uid(), k: 'be', at: at - 1, ed: 1 });
      S.punches[k].push({ id: uid(), k: 'out', at: at, ed: 1, n: v.why }); audit('Fixed missing clock-out ' + k + ' → ' + Time.t(at), v.why); save(); changed();
    });
  }

  // ---------- mini form ----------
  function form(title, fields, cb, init) {
    var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; init = init || {};
    var h = '<div class="tp-sh hr-sh"><div class="tp-h"><b>' + esc(title) + '</b></div><form>';
    fields.forEach(function (f) {
      var v = init[f.k] != null ? init[f.k] : (f.value != null ? f.value : ''), t = f.type || 'text';
      h += '<label class="hr-l"><span>' + esc(f.label) + '</span>';
      if (t === 'textarea') h += '<textarea name="' + f.k + '" rows="3" placeholder="' + esc(f.ph || '') + '">' + esc(v) + '</textarea>';
      else if (t === 'select') h += '<select name="' + f.k + '">' + f.opts.map(function (x) { return '<option' + (String(x) === String(v) ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>';
      else if (t === 'check') h += '<input type="checkbox" name="' + f.k + '"' + (v ? ' checked' : '') + '>';
      else h += '<input type="' + t + '" name="' + f.k + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '"' + (t === 'number' ? ' step="any" inputmode="decimal"' : '') + '>';
      h += '</label>';
    });
    h += '<div class="tp-ft"><button type="button" class="hr-b" data-x>Cancel</button><button type="submit" class="hr-b p">Save</button></div></form></div>';
    o.innerHTML = h; document.body.appendChild(o);
    function done() { o.remove(); }
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) done(); });
    o.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); var v = {}; fields.forEach(function (f) { var el = o.querySelector('[name="' + f.k + '"]'); v[f.k] = f.type === 'check' ? el.checked : (f.type === 'number' ? (el.value === '' ? '' : +el.value) : el.value.trim()); });
      for (var i = 0; i < fields.length; i++) if (fields[i].req && !v[fields[i].k] && v[fields[i].k] !== 0) { toast('Please fill: ' + fields[i].label); return; }
      done(); cb(v);
    });
    var f0 = o.querySelector('input,textarea,select'); if (f0 && !window.matchMedia('(max-width:640px)').matches) f0.focus();
  }

  // ---------- generic collections ----------
  var C = {
    leave: { label: 'Leave requests', ttl: 'type', sub: ['from', 'to', 'half', 'status'], date: 'from', f: [{ k: 'type', label: 'Leave type', type: 'select', opts: function () { return S.set.leaveTypes.map(function (t) { return t.name; }); } }, { k: 'from', label: 'From', type: 'date', req: 1 }, { k: 'to', label: 'To (blank = one day)', type: 'date' }, { k: 'half', label: 'Length', type: 'select', opts: ['Full day', 'Half day (morning)', 'Half day (afternoon)'] }, { k: 'reason', label: 'Reason', type: 'textarea' }, { k: 'status', label: 'Status', type: 'select', opts: ['Pending', 'Approved', 'Rejected', 'Cancelled'] }] },
    holidays: { label: 'Holidays', ttl: 'name', sub: ['date', 'kind'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', req: 1 }, { k: 'name', label: 'Holiday name', req: 1 }, { k: 'kind', label: 'Kind', type: 'select', opts: ['Public holiday', 'Islamic holiday', 'Company / personal'] }] },
    expenses: { label: 'Expenses', ttl: 'desc', sub: ['date', 'category', 'amount', 'status'], date: 'date', sum: 'amount', f: [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'desc', label: 'Description', req: 1 }, { k: 'category', label: 'Category', type: 'select', opts: ['Travel', 'Meals', 'Equipment', 'Phone / data', 'Training', 'Other'] }, { k: 'amount', label: 'Amount', type: 'number' }, { k: 'status', label: 'Status', type: 'select', opts: ['Draft', 'Submitted', 'Approved', 'Reimbursed', 'Rejected'] }, { k: 'note', label: 'Receipt / note', type: 'textarea' }] },
    goals: { label: 'Goals & OKRs', ttl: 'title', sub: ['parent', 'kind', 'progress', 'due', 'status'], date: 'due', prog: 'progress', f: [{ k: 'title', label: 'Goal / objective', req: 1 }, { k: 'parent', label: 'Parent goal (cascade)', type: 'select', opts: function () { return ['(none)'].concat((S.col.goals || []).map(function (g) { return g.title; })); } }, { k: 'kind', label: 'Kind', type: 'select', opts: ['Goal', 'Objective (OKR)', 'Key result', 'Habit'] }, { k: 'progress', label: 'Progress %', type: 'number' }, { k: 'due', label: 'Due', type: 'date' }, { k: 'status', label: 'Status', type: 'select', opts: ['On track', 'At risk', 'Behind', 'Done', 'Paused'] }, { k: 'note', label: 'Notes', type: 'textarea' }] },
    reviews: { label: 'Reviews, 1:1s & feedback', ttl: 'topic', sub: ['date', 'kind', 'with', 'rating'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'kind', label: 'Kind', type: 'select', opts: ['1:1', 'Performance review', 'Feedback received', 'Feedback given', 'Self-review'] }, { k: 'topic', label: 'Topic', req: 1 }, { k: 'with', label: 'With' }, { k: 'rating', label: 'Rating (1–5)', type: 'number' }, { k: 'note', label: 'Notes / action items', type: 'textarea' }] },
    learning: { label: 'Learning & certifications', ttl: 'title', sub: ['kind', 'provider', 'status', 'hours'], date: 'due', f: [{ k: 'title', label: 'Course / skill', req: 1 }, { k: 'kind', label: 'Kind', type: 'select', opts: ['Course', 'Certification', 'Book', 'Skill', 'Workshop'] }, { k: 'provider', label: 'Provider' }, { k: 'status', label: 'Status', type: 'select', opts: ['Planned', 'In progress', 'Completed'] }, { k: 'hours', label: 'Hours', type: 'number' }, { k: 'due', label: 'Target date', type: 'date' }, { k: 'note', label: 'Notes', type: 'textarea' }] },
    docs: { label: 'Documents & expiry', ttl: 'title', sub: ['kind', 'number', 'expires'], date: 'expires', exp: 'expires', f: [{ k: 'title', label: 'Document', req: 1 }, { k: 'kind', label: 'Kind', type: 'select', opts: ['Contract', 'ID / passport', 'Work permit', 'Certificate', 'Insurance', 'Licence', 'Other'] }, { k: 'number', label: 'Number / reference' }, { k: 'issued', label: 'Issued', type: 'date' }, { k: 'expires', label: 'Expires', type: 'date' }, { k: 'note', label: 'Notes (where it is kept)', type: 'textarea' }] },
    directory: { label: 'People directory', ttl: 'name', sub: ['role', 'dept', 'phone', 'birthday'], f: [{ k: 'name', label: 'Name', req: 1 }, { k: 'role', label: 'Role' }, { k: 'dept', label: 'Department' }, { k: 'manager', label: 'Reports to' }, { k: 'phone', label: 'Phone', type: 'tel' }, { k: 'email', label: 'Email', type: 'email' }, { k: 'birthday', label: 'Birthday', type: 'date' }, { k: 'joined', label: 'Joined', type: 'date' }, { k: 'note', label: 'Notes', type: 'textarea' }] },
    onboarding: { label: 'Onboarding / offboarding', ttl: 'item', sub: ['list', 'owner', 'due'], date: 'due', check: 'done', f: [{ k: 'item', label: 'Checklist item', req: 1 }, { k: 'list', label: 'List', type: 'select', opts: ['Onboarding', 'Offboarding'] }, { k: 'owner', label: 'Owner' }, { k: 'due', label: 'Due', type: 'date' }, { k: 'done', label: 'Done', type: 'check' }] },
    announce: { label: 'Announcements & recognition', ttl: 'title', sub: ['date', 'kind', 'to'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'kind', label: 'Kind', type: 'select', opts: ['Announcement', 'Recognition / kudos', 'Milestone', 'Win'] }, { k: 'title', label: 'Title', req: 1 }, { k: 'to', label: 'To / about' }, { k: 'body', label: 'Message', type: 'textarea' }] },
    requests: { label: 'HR requests & helpdesk', ttl: 'subject', sub: ['date', 'type', 'status'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'type', label: 'Type', type: 'select', opts: ['Letter / certificate', 'Equipment', 'Schedule change', 'Payroll query', 'Benefits', 'Complaint / grievance', 'Other'] }, { k: 'subject', label: 'Subject', req: 1 }, { k: 'status', label: 'Status', type: 'select', opts: ['Open', 'In progress', 'Resolved', 'Closed'] }, { k: 'note', label: 'Details', type: 'textarea' }] },
    pulse: { label: 'Mood, pulse & eNPS', ttl: 'mood', sub: ['date', 'energy', 'enps'], date: 'date', pulse: 1, f: [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'mood', label: 'Mood', type: 'select', opts: ['😄 Great', '🙂 Good', '😐 Okay', '🙁 Low', '😞 Bad'] }, { k: 'energy', label: 'Energy (1–5)', type: 'number' }, { k: 'enps', label: 'Would you recommend this workplace? (0–10)', type: 'number' }, { k: 'note', label: 'Note', type: 'textarea' }] },
    policies: { label: 'Policies & acknowledgments', ttl: 'title', sub: ['version', 'ackOn'], check: 'acked', f: [{ k: 'title', label: 'Policy', req: 1 }, { k: 'version', label: 'Version' }, { k: 'summary', label: 'Summary', type: 'textarea' }, { k: 'acked', label: 'Acknowledged', type: 'check' }, { k: 'ackOn', label: 'Acknowledged on', type: 'date' }] },
    hiring: { label: 'Hiring pipeline', ttl: 'name', sub: ['role', 'stage', 'interview', 'rating'], date: 'interview', f: [{ k: 'name', label: 'Candidate', req: 1 }, { k: 'role', label: 'Role' }, { k: 'stage', label: 'Stage', type: 'select', opts: ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'] }, { k: 'source', label: 'Source' }, { k: 'phone', label: 'Phone', type: 'tel' }, { k: 'email', label: 'Email', type: 'email' }, { k: 'interview', label: 'Interview date', type: 'date' }, { k: 'rating', label: 'Rating (1–5)', type: 'number' }, { k: 'note', label: 'Notes', type: 'textarea' }] },
    shifts: { label: 'Shift schedule', ttl: 'shift', sub: ['date', 'start', 'end', 'note'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', req: 1 }, { k: 'shift', label: 'Shift name', value: 'Day' }, { k: 'start', label: 'Start', type: 'time', value: '09:00' }, { k: 'end', label: 'End', type: 'time', value: '17:00' }, { k: 'note', label: 'Note' }] },
    tracker: { label: 'Tracked time', ttl: 'task', sub: ['project'], manual: 1, f: [{ k: 'project', label: 'Project', type: 'select', opts: function () { return ['(no project)'].concat((S.col.projects || []).map(function (p) { return p.name; })); } }, { k: 'task', label: 'Description' }, { k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'st', label: 'Start', type: 'time', value: '09:00' }, { k: 'en', label: 'End', type: 'time', value: '10:00' }] },
    projects: { label: 'Projects', ttl: 'name', sub: ['client', 'rate', 'billable'], f: [{ k: 'name', label: 'Project', req: 1 }, { k: 'client', label: 'Client' }, { k: 'rate', label: 'Hourly rate (billable)', type: 'number' }, { k: 'billable', label: 'Billable', type: 'select', opts: ['Billable', 'Non-billable'] }] },
    rota: { label: 'Weekly rota', ttl: 'shift', sub: ['weekday', 'start', 'end'], f: [{ k: 'weekday', label: 'Weekday', type: 'select', opts: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] }, { k: 'shift', label: 'Shift name', value: 'Day' }, { k: 'start', label: 'Start', type: 'time', value: '09:00' }, { k: 'end', label: 'End', type: 'time', value: '17:00' }] },
    swaps: { label: 'Shift swaps', ttl: 'myShift', sub: ['date', 'with', 'theirShift', 'status'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', req: 1 }, { k: 'myShift', label: 'My shift', req: 1 }, { k: 'with', label: 'Swap with' }, { k: 'theirShift', label: 'Their shift' }, { k: 'status', label: 'Status', type: 'select', opts: ['Requested', 'Agreed', 'Approved', 'Declined', 'Done'] }, { k: 'note', label: 'Note', type: 'textarea' }] },
    openshifts: { label: 'Open shifts', ttl: 'role', sub: ['date', 'start', 'end'], date: 'date', check: 'claimed', f: [{ k: 'date', label: 'Date', type: 'date', req: 1 }, { k: 'role', label: 'Role / shift', req: 1 }, { k: 'start', label: 'Start', type: 'time' }, { k: 'end', label: 'End', type: 'time' }, { k: 'claimed', label: 'Claimed', type: 'check' }] },
    otreq: { label: 'Overtime requests', ttl: 'reason', sub: ['date', 'hours', 'status'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'hours', label: 'Hours', type: 'number' }, { k: 'reason', label: 'Reason', req: 1 }, { k: 'status', label: 'Status', type: 'select', opts: ['Pending', 'Approved', 'Rejected'] }] },
    compoff: { label: 'Comp-off (time off in lieu)', ttl: 'reason', sub: ['earned', 'days', 'status'], date: 'earned', f: [{ k: 'earned', label: 'Earned on', type: 'date', value: today() }, { k: 'days', label: 'Days', type: 'number' }, { k: 'reason', label: 'For working on…', req: 1 }, { k: 'status', label: 'Status', type: 'select', opts: ['Earned', 'Used', 'Expired'] }] },
    reviewtpl: { label: 'Review templates', ttl: 'name', sub: [], f: [{ k: 'name', label: 'Template name', req: 1 }, { k: 'questions', label: 'Questions (one per line)', type: 'textarea' }] },
    cycles: { label: 'Review cycles', ttl: 'name', sub: ['from', 'to', 'status', 'template'], date: 'to', f: [{ k: 'name', label: 'Cycle (e.g. 2026 H2)', req: 1 }, { k: 'from', label: 'From', type: 'date' }, { k: 'to', label: 'To', type: 'date' }, { k: 'template', label: 'Template', type: 'select', opts: function () { return ['(none)'].concat((S.col.reviewtpl || []).map(function (t) { return t.name; })); } }, { k: 'status', label: 'Status', type: 'select', opts: ['Planned', 'Self-review', 'Manager review', 'Completed'] }, { k: 'self', label: 'Self rating (1–5)', type: 'number' }, { k: 'manager', label: 'Manager rating (1–5)', type: 'number' }, { k: 'note', label: 'Answers / notes', type: 'textarea' }] },
    feedback360: { label: '360 feedback', ttl: 'from', sub: ['date', 'relation', 'rating'], date: 'date', f: [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'from', label: 'From (name or “anonymous”)', req: 1 }, { k: 'relation', label: 'Relationship', type: 'select', opts: ['Manager', 'Peer', 'Direct report', 'Customer', 'Self'] }, { k: 'rating', label: 'Rating (1–5)', type: 'number' }, { k: 'strengths', label: 'Strengths', type: 'textarea' }, { k: 'note', label: 'To improve', type: 'textarea' }] },
    competencies: { label: 'Competencies', ttl: 'name', sub: ['level', 'target'], f: [{ k: 'name', label: 'Competency', req: 1 }, { k: 'level', label: 'Current level (1–5)', type: 'number' }, { k: 'target', label: 'Target level (1–5)', type: 'number' }, { k: 'note', label: 'Evidence', type: 'textarea' }] },
    surveys: { label: 'Surveys', ttl: 'title', sub: ['anon'], survey: 1, f: [{ k: 'title', label: 'Survey title', req: 1 }, { k: 'questions', label: 'Questions (one per line, answered 1–5)', type: 'textarea' }, { k: 'anon', label: 'Anonymous', type: 'select', opts: ['Named', 'Anonymous'] }] },
    benefits: { label: 'Benefits & insurance', ttl: 'name', sub: ['provider', 'cover', 'renews'], date: 'renews', exp: 'renews', f: [{ k: 'name', label: 'Benefit', req: 1 }, { k: 'provider', label: 'Provider' }, { k: 'policy', label: 'Policy number' }, { k: 'cover', label: 'Cover / value' }, { k: 'renews', label: 'Renews on', type: 'date' }, { k: 'note', label: 'Notes', type: 'textarea' }] },
    assets: { label: 'Equipment & assets', ttl: 'item', sub: ['serial', 'issued', 'status'], date: 'issued', f: [{ k: 'item', label: 'Item', req: 1 }, { k: 'serial', label: 'Serial / tag' }, { k: 'issued', label: 'Issued on', type: 'date' }, { k: 'returned', label: 'Returned on', type: 'date' }, { k: 'status', label: 'Status', type: 'select', opts: ['In use', 'Returned', 'Lost', 'Repair'] }, { k: 'note', label: 'Notes', type: 'textarea' }] },
    payitems: { label: 'Allowances & deductions', ttl: 'name', sub: ['kind', 'amount', 'every'], sum: 'amount', f: [{ k: 'name', label: 'Name', req: 1 }, { k: 'kind', label: 'Kind', type: 'select', opts: ['Allowance', 'Deduction'] }, { k: 'amount', label: 'Amount (per month)', type: 'number' }, { k: 'every', label: 'Applies', type: 'select', opts: ['Every month', 'One-off'] }, { k: 'month', label: 'Month if one-off (YYYY-MM)' }] }
  };
  function fields(c) { return c.f.map(function (f) { return Object.assign({}, f, { opts: typeof f.opts === 'function' ? f.opts() : f.opts }); }); }
  var colQ = {};
  function rollup(g, d) { var kids = (S.col.goals || []).filter(function (x) { return x.parent && x.parent !== '(none)' && x.parent === g.title && x.id !== g.id; }); if (!kids.length || (d || 0) > 4) return { p: +g.progress || 0, n: 0 }; var t = 0; kids.forEach(function (k) { t += rollup(k, (d || 0) + 1).p; }); return { p: Math.round(t / kids.length), n: kids.length }; }
  function colHtml(id) {
    var c = C[id], arr = (S.col[id] = S.col[id] || []).slice(), q = (colQ[id] || '').toLowerCase(), h = '';
    if (q) arr = arr.filter(function (r) { return JSON.stringify(r).toLowerCase().indexOf(q) >= 0; });
    arr.sort(function (a, b) { var x = c.date ? (b[c.date] || '') : '', y = c.date ? (a[c.date] || '') : ''; return x < y ? -1 : x > y ? 1 : (b.at || 0) - (a.at || 0); });
    h += '<div class="hr-bar"><input class="hr-q" data-col="' + id + '" placeholder="Search ' + esc(c.label.toLowerCase()) + '" value="' + esc(colQ[id] || '') + '"><button class="hr-b p" data-a="cadd" data-c="' + id + '">+ Add</button><button class="hr-b" data-a="ccsv" data-c="' + id + '">CSV</button></div>';
    var all = S.col[id], sum = '';
    if (c.sum) { var t = 0; all.forEach(function (r) { t += +r.amount || 0; }); sum = 'Total: ' + S.set.cur + ' ' + t.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
    if (c.prog && all.length) { var p = 0, top = all.filter(function (r) { return !r.parent || r.parent === '(none)' || !all.some(function (x) { return x.title === r.parent; }); }); top.forEach(function (r) { p += rollup(r).p; }); sum = 'Average progress ' + Math.round(p / Math.max(1, top.length)) + '%' + (top.length < all.length ? ' (sub-goals roll up into their parents)' : ''); }
    if (c.pulse && all.length) { var m = 0, mn = 0, pr = 0, de = 0; all.forEach(function (r) { var i = ['Great', 'Good', 'Okay', 'Low', 'Bad'].map(function (x) { return String(r.mood || '').indexOf(x) >= 0; }).indexOf(true); if (i >= 0) { m += 5 - i; mn++; } if (r.enps !== '' && r.enps != null) { if (+r.enps >= 9) pr++; else if (+r.enps <= 6) de++; } }); var ne = all.filter(function (r) { return r.enps !== '' && r.enps != null; }).length; sum = (mn ? 'Average mood ' + (m / mn).toFixed(1) + '/5' : '') + (ne ? ' · eNPS ' + Math.round((pr - de) / ne * 100) : ''); }
    if (id === 'hiring' && all.length) { var cnt = {}; all.forEach(function (r) { cnt[r.stage] = (cnt[r.stage] || 0) + 1; }); sum = Object.keys(cnt).map(function (k) { return k + ' ' + cnt[k]; }).join(' · '); }
    if (id === 'onboarding') h += '<div class="hr-acts"><button class="hr-b" data-a="tpl" data-t="on">Load onboarding template</button><button class="hr-b" data-a="tpl" data-t="off">Load offboarding template</button></div>';
    if (sum) h += '<div class="hr-sum">' + esc(sum) + '</div>';
    if (!arr.length) h += '<div class="tp-none">' + (q ? 'No matches' : 'Nothing here yet. Tap “+ Add”.') + '</div>';
    arr.forEach(function (r) {
      var chips = c.sub.map(function (k) { var v = r[k]; if (v === '' || v == null || v === '(none)') return ''; if (k === 'parent') v = '↳ ' + v; return '<span class="hr-ch">' + esc(String(k === 'amount' ? S.set.cur + ' ' + v : k === 'progress' ? (id === 'goals' && rollup(r).n ? rollup(r).p + '% (rolled up from ' + rollup(r).n + ')' : v + '%') : v)) + '</span>'; }).join('');
      var ex = c.exp && r[c.exp] ? daysTo(r[c.exp]) : null, exh = ex == null ? '' : '<span class="hr-ch ' + (ex < 0 ? 'bad' : ex <= 30 ? 'warn' : '') + '">' + (ex < 0 ? 'Expired ' + (-ex) + 'd ago' : ex + ' days left') + '</span>';
      var lv = id === 'leave' ? '<span class="hr-ch">' + leaveDays(r) + ' day(s)</span>' : '';
      h += '<div class="hr-it" data-id="' + r.id + '">' + (c.check ? '<input type="checkbox" class="hr-ck" data-a="ctog" data-c="' + id + '" data-id="' + r.id + '"' + (r[c.check] ? ' checked' : '') + '>' : '') + '<div class="hr-ib"><b>' + esc(r[c.ttl] || '(untitled)') + '</b><div>' + chips + exh + lv + '</div>' + (r.note || r.reason || r.body || r.summary ? '<p>' + esc(r.note || r.reason || r.body || r.summary) + '</p>' : '') + extraInfo(id, r) + '<small>Added ' + esc(Time.dt(r.at)) + '</small></div><div class="hr-ia">' + extraBtns(id, r) + '<button class="hr-b" data-a="cedit" data-c="' + id + '" data-id="' + r.id + '">Edit</button><button class="hr-b" data-a="cdel" data-c="' + id + '" data-id="' + r.id + '" aria-label="Delete">✕</button></div></div>';
    });
    return h;
  }
  function extraBtns(id, r) {
    if (id === 'docs') return r.fileId ? '<button class="hr-b" data-a="openf" data-c="docs" data-id="' + r.id + '">Open file</button><button class="hr-b" data-a="rmf" data-c="docs" data-id="' + r.id + '">Remove file</button>' : '<button class="hr-b" data-a="attach" data-c="docs" data-id="' + r.id + '">Attach file</button>';
    if (id === 'policies' && !r.signedAt) return '<button class="hr-b" data-a="sign" data-id="' + r.id + '">Sign</button>';
    if (id === 'surveys') return '<button class="hr-b p" data-a="respond" data-id="' + r.id + '">Respond</button>';
    return '';
  }
  function extraInfo(id, r) {
    if (id === 'policies' && r.signedAt) return '<div class="hr-ch">✍ Signed by ' + esc(r.signedBy) + ' · ' + esc(Time.full(r.signedAt)) + '</div>';
    if (id === 'docs' && r.fileName) return '<div class="hr-ch">📎 ' + esc(r.fileName) + '</div>';
    if (id === 'surveys') { var qs = String(r.questions || '').split('\n').filter(Boolean), rs = r.resp || []; if (!rs.length) return '<small>No responses yet</small>'; return '<div>' + qs.map(function (q, i) { var t = 0, n = 0; rs.forEach(function (x) { if (x.a[i] != null) { t += +x.a[i]; n++; } }); return '<span class="hr-ch">' + esc(q.slice(0, 40)) + ': ' + (n ? (t / n).toFixed(1) : '—') + '</span>'; }).join('') + '<span class="hr-ch">' + rs.length + ' response(s)</span></div>'; }
    return '';
  }
  // ---- file attachments (IndexedDB on this device) ----
  function idb(cb) { try { var rq = indexedDB.open('hub_hr_files', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('f'); }; rq.onsuccess = function () { cb(rq.result); }; rq.onerror = function () { toast('File storage is not available'); }; } catch (e) { toast('File storage is not available'); } }
  function fput(id, blob, done) { idb(function (db) { var t = db.transaction('f', 'readwrite'); t.objectStore('f').put(blob, id); t.oncomplete = done; }); }
  function fget(id, cb) { idb(function (db) { var q = db.transaction('f').objectStore('f').get(id); q.onsuccess = function () { cb(q.result); }; }); }
  function fdel(id) { idb(function (db) { db.transaction('f', 'readwrite').objectStore('f').delete(id); }); }
  var FK = 'hub_hr_files', FMAX = 600 * 1024, FTOT = 3 * 1024 * 1024;
  function fLoad() { try { return JSON.parse(localStorage.getItem(FK)) || {}; } catch (e) { return {}; } }
  function fSave(o) { try { localStorage.setItem(FK, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function fTotal(o) { var n = 0; Object.keys(o).forEach(function (k) { n += (o[k].d || '').length; }); return n; }
  function blobToUrl(b, cb) { var r = new FileReader(); r.onload = function () { cb(r.result); }; r.readAsDataURL(b); }
  function attach(rid) {
    var r = (S.col.docs || []).filter(function (x) { return x.id === rid; })[0]; if (!r) return; var i = document.createElement('input'); i.type = 'file'; i.style.display = 'none'; document.body.appendChild(i);
    i.onchange = function () {
      var f = i.files[0]; i.remove(); if (!f) return; if (f.size > FMAX) return toast('File is over 600 KB. Attached files are kept inside the app so they sync and back up — please compress it first');
      blobToUrl(f, function (url) { var o = fLoad(); if (fTotal(o) + url.length > FTOT) return toast('Attached files are full (3 MB). Remove an old file first'); var fid = 'f' + uid(); o[fid] = { n: f.name, d: url }; if (!fSave(o)) return toast('Not enough storage to keep this file'); r.fileId = fid; r.fileName = f.name; audit('Attached file to ' + r.title + ': ' + f.name, ''); save(); changed(); toast('File attached'); });
    }; i.click();
  }
  function download(name, url) { var a = document.createElement('a'); a.href = url; a.download = name || 'file'; document.body.appendChild(a); a.click(); a.remove(); }
  function openFile(rid) {
    var r = (S.col.docs || []).filter(function (x) { return x.id === rid; })[0]; if (!r || !r.fileId) return; var o = fLoad(), f = o[r.fileId];
    if (f) return download(r.fileName || f.n, f.d);
    fget(r.fileId, function (b) { if (!b) return toast('File not found on this device'); blobToUrl(b, function (url) { download(r.fileName, url); }); });
  }
  function rmFile(rid) { var r = (S.col.docs || []).filter(function (x) { return x.id === rid; })[0]; if (!r) return; var o = fLoad(); delete o[r.fileId]; fSave(o); try { fdel(r.fileId); } catch (e) {} audit('Removed file from ' + r.title, ''); delete r.fileId; delete r.fileName; save(); changed(); }
  function migrateFiles() { (S.col.docs || []).forEach(function (r) { if (!r.fileId || fLoad()[r.fileId]) return; fget(r.fileId, function (b) { if (!b || b.size > FMAX) return; blobToUrl(b, function (url) { var o = fLoad(); if (fTotal(o) + url.length > FTOT) return; o[r.fileId] = { n: r.fileName, d: url }; fSave(o); }); }); }); }
  function signPolicy(rid) { var r = (S.col.policies || []).filter(function (x) { return x.id === rid; })[0]; if (!r) return; form('Sign — ' + r.title, [{ k: 'n', label: 'Type your full name to sign', value: S.set.name, req: 1 }], function (v) { r.signedBy = v.n; r.signedAt = Date.now(); r.acked = true; r.ackOn = today(); audit('Signed policy ' + r.title + ' as ' + v.n, ''); save(); changed(); }); }
  function respond(rid) {
    var r = (S.col.surveys || []).filter(function (x) { return x.id === rid; })[0]; if (!r) return; var qs = String(r.questions || '').split('\n').filter(Boolean); if (!qs.length) return toast('Add questions to this survey first (Edit)');
    form('Respond — ' + r.title, qs.map(function (q, i) { return { k: 'q' + i, label: q + ' (1–5)', type: 'number' }; }), function (v) { (r.resp = r.resp || []).push({ at: Date.now(), who: r.anon === 'Anonymous' ? '' : S.set.name, a: qs.map(function (q, i) { return v['q' + i]; }) }); audit('Survey response: ' + r.title, ''); save(); changed(); });
  }
  var TPL = { on: ['Sign contract', 'Provide ID and bank details', 'Receive equipment and accounts', 'Read policies and acknowledge', 'Meet manager and team', 'First 30-day goals agreed'], off: ['Hand over work and files', 'Return equipment and keys', 'Final timesheet and leave balance', 'Final pay and documents', 'Exit interview', 'Remove access to accounts'] };
  function loadTpl(k) { var list = k === 'on' ? 'Onboarding' : 'Offboarding', have = (S.col.onboarding || []).map(function (x) { return x.item; }), n = 0; TPL[k].forEach(function (t) { if (have.indexOf(t) < 0) { (S.col.onboarding = S.col.onboarding || []).push({ id: uid(), at: Date.now(), item: t, list: list, done: false }); n++; } }); audit('Loaded ' + list + ' template (' + n + ' items)', ''); save(); changed(); toast(n + ' item(s) added'); }
  // ---- project / task time tracker ----
  function trkProj(name) { return (S.col.projects || []).filter(function (p) { return p.name === name; })[0]; }
  function tracker() {
    var T = S.timer, projs = S.col.projects || [], h = '', now = Date.now();
    if (T) h += '<div class="hr-card hr-run"><small>Running · ' + esc(T.project || 'No project') + (T.task ? ' · ' + esc(T.task) : '') + '</small><b id="hrTrkLive">' + Time.clock(now - T.start) + '</b><em>Started ' + esc(Time.t(T.start)) + '</em><button class="hr-b p" data-a="trkstop">Stop</button></div>';
    else h += '<div class="hr-bar"><select id="hrTrkP" class="hr-q"><option value="">(no project)</option>' + projs.map(function (p) { return '<option>' + esc(p.name) + '</option>'; }).join('') + '</select><input id="hrTrkT" class="hr-q" placeholder="What are you working on?"><button class="hr-b p" data-a="trkstart">Start timer</button></div>';
    h += '<div class="hr-acts"><button class="hr-b" data-a="cadd" data-c="tracker">+ Add time manually</button><button class="hr-b" data-a="ccsv" data-c="tracker">CSV</button></div>';
    var ent = (S.col.tracker || []).slice().sort(function (a, b) { return b.start - a.start; }), byDay = {}, tot = {}, cut = now - 30 * DAY;
    ent.forEach(function (e) { var k = keyOf(e.start); (byDay[k] = byDay[k] || []).push(e); if (e.start >= cut) { var d = (e.end || now) - e.start, p = trkProj(e.project); var o = tot[e.project || '(no project)'] = tot[e.project || '(no project)'] || { ms: 0, amt: 0 }; o.ms += d; if (p && p.billable === 'Billable') o.amt += d / HR * (+p.rate || 0); } });
    if (Object.keys(tot).length) h += '<div class="tp-hint">Last 30 days</div><div class="hr-cards">' + Object.keys(tot).map(function (k) { return card(esc(k), Time.dur(tot[k].ms, true), tot[k].amt ? money(tot[k].amt) + ' billable' : ''); }).join('') + '</div>';
    Object.keys(byDay).sort().reverse().slice(0, 14).forEach(function (k) { var sum = 0; byDay[k].forEach(function (e) { sum += (e.end || now) - e.start; }); h += '<div class="tp-hint">' + fmtDay(k) + ' · ' + Time.dur(sum, true) + '</div>' + byDay[k].map(function (e) { return '<div class="hr-it"><div class="hr-ib"><b>' + esc(e.task || '(no description)') + '</b><div><span class="hr-ch">' + esc(e.project || 'No project') + '</span><span class="hr-ch">' + esc(Time.t(e.start)) + ' – ' + (e.end ? esc(Time.t(e.end)) : 'running') + '</span><span class="hr-ch">' + Time.dur((e.end || now) - e.start, true) + '</span></div></div><div class="hr-ia"><button class="hr-b" data-a="tedit" data-id="' + e.id + '">Edit</button><button class="hr-b" data-a="cdel" data-c="tracker" data-id="' + e.id + '">✕</button></div></div>'; }).join(''); });
    if (!ent.length && !T) h += '<div class="tp-none">No tracked time yet. Start the timer above.</div>';
    return h + '<div class="tp-hint hr-sec">Projects</div>' + colHtml('projects');
  }
  function trkEdit(id) { var e = (S.col.tracker || []).filter(function (x) { return x.id === id; })[0]; if (!e) return; var d = new Date(e.start), z = e.end ? new Date(e.end) : null; form('Adjust tracked time', [{ k: 'date', label: 'Date', type: 'date' }, { k: 'st', label: 'Start', type: 'time' }, { k: 'en', label: 'End', type: 'time' }, { k: 'task', label: 'Description' }], function (v) { var a = v.st.split(':'), b = v.en.split(':'), D = dateOf(v.date), s0 = new Date(D), e0 = new Date(D); s0.setHours(+a[0], +a[1], 0, 0); e0.setHours(+b[0], +b[1], 0, 0); if (e0 <= s0) e0 = new Date(e0.getTime() + DAY); audit('Adjusted tracked time ' + (e.task || ''), Time.t(e.start) + ' → ' + Time.t(s0.getTime())); e.start = s0.getTime(); e.end = e0.getTime(); e.task = v.task; save(); changed(); }, { date: keyOf(d), st: pad(d.getHours()) + ':' + pad(d.getMinutes()), en: z ? pad(z.getHours()) + ':' + pad(z.getMinutes()) : '', task: e.task || '' }); }
  function daysTo(k) { return Math.round((dateOf(k) - dateOf(today())) / DAY); }
  function colAdd(id) { var c = C[id]; form('Add — ' + c.label, fields(c), function (v) { v.id = uid(); v.at = Date.now(); if (id === 'tracker') { var a = v.st.split(':'), b = v.en.split(':'), D = dateOf(v.date), s0 = new Date(D), e0 = new Date(D); s0.setHours(+a[0], +a[1], 0, 0); e0.setHours(+b[0], +b[1], 0, 0); if (e0 <= s0) e0 = new Date(e0.getTime() + DAY); v.start = s0.getTime(); v.end = e0.getTime(); if (v.project === '(no project)') v.project = ''; } (S.col[id] = S.col[id] || []).push(v); audit('Added ' + c.label + ': ' + (v[c.ttl] || ''), ''); save(); changed(); }); }
  function colEdit(id, rid) { var c = C[id], r = (S.col[id] || []).filter(function (x) { return x.id === rid; })[0]; if (!r) return; form('Edit — ' + c.label, fields(c), function (v) { var was = JSON.stringify(r); Object.assign(r, v); r.upd = Date.now(); audit('Edited ' + c.label + ': ' + (r[c.ttl] || ''), 'Was ' + was.slice(0, 160)); save(); changed(); }, r); }
  function colDel(id, rid) { var a = S.col[id] || []; for (var i = 0; i < a.length; i++) if (a[i].id === rid) { var r = a.splice(i, 1)[0]; audit('Deleted ' + C[id].label + ': ' + (r[C[id].ttl] || ''), ''); break; } save(); changed(); toast('Deleted'); }
  function csvOf(rows) { return rows.map(function (r) { return r.map(function (x) { x = String(x == null ? '' : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\n'); }
  function dl(name, text) { try { window.hubLib.download(name, '﻿' + text, 'text/csv'); } catch (e) {} }
  function colCsv(id) { if (id === 'tracker') { var tr = [['Project', 'Task', 'Start', 'End', 'Duration']]; (S.col.tracker || []).forEach(function (e) { tr.push([e.project, e.task, Time.full(e.start), e.end ? Time.full(e.end) : '', Time.dur((e.end || Date.now()) - e.start, true)]); }); return dl('time-tracker-' + today() + '.csv', csvOf(tr)); } var c = C[id], hd = c.f.map(function (f) { return f.label; }).concat(['Added at']); var rows = [hd]; (S.col[id] || []).forEach(function (r) { rows.push(c.f.map(function (f) { return r[f.k]; }).concat([Time.full(r.at)])); }); dl('hr-' + id + '-' + today() + '.csv', csvOf(rows)); }

  // ---------- overlay ----------
  var ov, tab = 'dash', cal = today().slice(0, 7), wk = today(), payMonth = today().slice(0, 7);
  var TABS = [['dash', 'Dashboard'], ['att', 'Attendance'], ['cald', 'Calendar'], ['ts', 'Timesheets'], ['trk', 'Time tracker'], ['leave', 'Leave'], ['hol', 'Holidays'], ['shifts', 'Shifts'], ['sched', 'Weekly schedule'], ['rota', 'Rota & swaps'], ['pay', 'Pay & payslip'], ['slips', 'Salary slips'], ['ot', 'Overtime & comp-off'], ['exp', 'Expenses'], ['goals', 'Goals'], ['rev', 'Reviews & 1:1'], ['cyc', 'Review cycles'], ['learn', 'Learning'], ['docs', 'Documents'], ['ben', 'Benefits & assets'], ['dir', 'People'], ['onb', 'On/offboarding'], ['ann', 'Announcements'], ['req', 'Requests'], ['pulse', 'Mood & pulse'], ['sur', 'Surveys'], ['pol', 'Policies'], ['hire', 'Hiring'], ['an', 'Analytics'], ['audit', 'Audit log'], ['set', 'Settings']];
  var STACK = { rota: ['rota', 'swaps', 'openshifts'], ot: ['otreq', 'compoff'], cyc: ['reviewtpl', 'cycles', 'feedback360', 'competencies'], ben: ['benefits', 'assets'], sur: ['surveys'] };
  var COLMAP = { leave: 'leave', hol: 'holidays', shifts: 'shifts', exp: 'expenses', goals: 'goals', rev: 'reviews', learn: 'learning', docs: 'docs', dir: 'directory', onb: 'onboarding', ann: 'announce', req: 'requests', pulse: 'pulse', pol: 'policies', hire: 'hiring' };
  // ---------- Round 34: weekly schedule (shift per weekday, off days) + per-date shift / off day ----------
  var DOWS = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday'], [0, 'Sunday']];
  function schedTab() {
    var sc = S.set.sched = S.set.sched || {}, h = '<div class="tp-hint">Set a shift for each day of the week, or mark a day as Off. Day End attendance, lateness and overtime use this. A date-specific shift or off day (from a day in Attendance) wins over it.</div><div class="hr-sch">';
    DOWS.forEach(function (d) {
      var n = d[0], r = sc[n] || {}, off = r.off === true || (r.off == null && S.set.week.indexOf(n) < 0), s = r.s || S.set.shiftStart, e = r.e || S.set.shiftEnd;
      h += '<div class="hr-sr' + (off ? ' off' : '') + '"><b>' + d[1] + '</b><button type="button" class="hr-b hr-tg' + (off ? '' : ' on') + '" data-a="sdoff" data-d="' + n + '">' + (off ? 'Off' : 'Working') + '</button><span class="hr-tm"><input type="time" data-sd="' + n + '" data-sf="s" value="' + esc(s) + '"' + (off ? ' disabled' : '') + '><i>–</i><input type="time" data-sd="' + n + '" data-sf="e" value="' + esc(e) + '"' + (off ? ' disabled' : '') + '></span></div>';
    });
    h += '</div><div class="hr-acts"><button type="button" class="hr-b" data-a="sall">Copy Monday’s times to all working days</button></div>';
    var ov0 = S.set.dayoff || {}, ds = S.set.dayshift || {}, ks = Object.keys(ov0).concat(Object.keys(ds).filter(function (k) { return ov0[k] == null; })).sort();
    h += '<div class="tp-hint">Specific dates</div>' + (ks.length ? ks.map(function (k) { var lab = ov0[k] === 1 ? 'Off day' : ov0[k] === 0 ? 'Working day' : 'Shift ' + (ds[k] ? ds[k].s + ' – ' + ds[k].e : ''); if (ov0[k] != null && ds[k]) lab += ' · ' + ds[k].s + ' – ' + ds[k].e; return '<div class="hr-row"><span>' + fmtDay(k) + ' · ' + esc(lab) + '</span><button type="button" class="hr-b" data-a="sdrm" data-k="' + k + '">Remove</button></div>'; }).join('') : '<div class="tp-none">None. Open a day in Attendance to set a shift or mark it off.</div>');
    return h;
  }
  function schedChange(e) {
    var t = e.target; if (t && t.getAttribute && t.getAttribute('data-a') === 'cjump') { if (t.value) { ca = t.value; render(); } return; }
    if (!t || !t.getAttribute || t.getAttribute('data-sd') == null) return; var n = +t.getAttribute('data-sd'), f = t.getAttribute('data-sf'); var sc = S.set.sched = S.set.sched || {}; var r = sc[n] = sc[n] || {}; r[f] = t.value; if (r.s && !r.e) r.e = S.set.shiftEnd; if (r.e && !r.s) r.s = S.set.shiftStart; save(); changed(); toast('Schedule saved');
  }
  function schedClick(b) {
    var a = b.getAttribute('data-a'), sc = S.set.sched = S.set.sched || {};
    if (a === 'sdoff') { var n = +b.getAttribute('data-d'), r = sc[n] = sc[n] || {}, off = r.off === true || (r.off == null && S.set.week.indexOf(n) < 0); r.off = !off; if (!r.s) { r.s = S.set.shiftStart; r.e = S.set.shiftEnd; } audit((r.off ? 'Set off: ' : 'Working: ') + DOWS.filter(function (x) { return x[0] === n; })[0][1], 'weekly schedule'); save(); changed(); render(); return true; }
    if (a === 'sall') { var m = sc[1] || {}, s0 = m.s || S.set.shiftStart, e0 = m.e || S.set.shiftEnd; DOWS.forEach(function (d) { var r = sc[d[0]] = sc[d[0]] || {}, off = r.off === true || (r.off == null && S.set.week.indexOf(d[0]) < 0); if (!off) { r.s = s0; r.e = e0; r.off = false; } }); save(); changed(); render(); toast('Applied ' + s0 + ' – ' + e0 + ' to working days'); return true; }
    if (a === 'sdrm') { var k = b.getAttribute('data-k'); if (S.set.dayoff) delete S.set.dayoff[k]; if (S.set.dayshift) delete S.set.dayshift[k]; audit('Removed date override ' + k, ''); save(); changed(); render(); toast('Removed'); return true; }
    return false;
  }
  function dayShiftForm(k, after) {
    var cur = setFor(k); form('Shift for ' + fmtDay(k), [{ k: 's', label: 'Start', type: 'time', value: cur.s }, { k: 'e', label: 'End', type: 'time', value: cur.e }], function (v) { S.set.dayshift = S.set.dayshift || {}; S.set.dayshift[k] = { s: v.s || cur.s, e: v.e || cur.e }; audit('Shift set for ' + k + ' ' + v.s + ' – ' + v.e, 'edited'); save(); changed(); if (after) after(); });
  }

  // ---------- Round 34: salary slips – log each month's real slip (figures synced with HR, photo of the slip kept on this device) ----------
  var SLIP_IMG = 'hub_slip_img_v1';
  function slipImgs() { try { return JSON.parse(localStorage.getItem(SLIP_IMG) || '{}'); } catch (e) { return {}; } }
  function slipImgSave(o) { try { localStorage.setItem(SLIP_IMG, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function mLabel(m) { var d = new Date(m + '-01T12:00:00'); return isNaN(d) ? m : d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); }
  function slipsTab() {
    var A = (S.slips = S.slips || []).slice().sort(function (a, b) { return a.month < b.month ? 1 : -1; }), imgs = slipImgs(), h = '<div class="hr-bar"><button class="hr-b p" data-a="slipadd">+ Add salary slip</button><button class="hr-b" data-a="slipcsv">Export CSV</button></div>';
    if (!A.length) return h + '<div class="tp-none">No salary slips yet. Add each month’s slip (basic, allowances, deductions, net pay) and attach a photo of it. Totals and the trend appear here.</div>';
    var yr = String(new Date().getFullYear()), ytd = A.filter(function (x) { return x.month.slice(0, 4) === yr; }), sum = function (L, k) { return L.reduce(function (t, x) { return t + (+x[k] || 0); }, 0); };
    var avg = A.length ? sum(A, 'net') / A.length : 0, last = A[0], prev = A[1], dif = prev ? (+last.net || 0) - (+prev.net || 0) : null;
    h += '<div class="hr-cards">' + card('Latest net', money(last.net), mLabel(last.month)) + card('Change vs previous', dif == null ? '—' : (dif >= 0 ? '+' : '−') + money(Math.abs(dif))) + card('Net this year', money(sum(ytd, 'net')), ytd.length + ' slip' + (ytd.length === 1 ? '' : 's')) + card('Average net', money(avg)) + card('Deductions this year', money(sum(ytd, 'ded'))) + '</div>';
    var tl = A.slice(0, 12).reverse(), mx = Math.max.apply(null, tl.map(function (x) { return +x.net || 0; }).concat([1])), W = 320, bw = W / tl.length;
    h += '<div class="tp-hint">Net pay by month</div><svg viewBox="0 0 ' + W + ' 90" width="100%" role="img" aria-label="Net pay by month" style="color:inherit">' + tl.map(function (x, i) { var hh = Math.round((+x.net || 0) / mx * 60); return '<rect x="' + (i * bw + 3) + '" y="' + (68 - hh) + '" width="' + (bw - 6) + '" height="' + hh + '" rx="3" fill="var(--accent,#e11d2e)" opacity=".9"/><text x="' + (i * bw + bw / 2) + '" y="82" font-size="6" text-anchor="middle" fill="currentColor" opacity=".7">' + mLabel(x.month).slice(0, 3) + '</text>'; }).join('') + '</svg>';
    h += '<div class="tp-hint">Slips</div>' + A.map(function (x) { return '<div class="hr-it" data-id="' + x.id + '"><div class="hr-ib"><b>' + mLabel(x.month) + ' · net ' + money(x.net) + '</b><p>Gross ' + money(x.gross) + ' · Deductions ' + money(x.ded) + (x.note ? '<br>' + esc(x.note) : '') + '</p></div><div class="hr-ia">' + (imgs[x.id] ? '<button class="hr-b" data-a="slipview" data-id="' + x.id + '">View slip</button>' : '') + '<button class="hr-b" data-a="slipedit" data-id="' + x.id + '">Edit</button><button class="hr-b" data-a="slipdel" data-id="' + x.id + '">Delete</button></div></div>'; }).join('');
    return h;
  }
  function compress(file, cb) {
    var r = new FileReader(); r.onerror = function () { cb(null); }; r.onload = function () { if (!/^image\//.test(file.type)) { cb(String(r.result).length < 900000 ? r.result : null); return; } var im = new Image(); im.onerror = function () { cb(null); }; im.onload = function () { var sc = Math.min(1, 1100 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', .68)); }; im.src = r.result; }; r.readAsDataURL(file);
  }
  function slipForm(id) {
    var A = S.slips = S.slips || [], cur = id ? A.filter(function (x) { return x.id === id; })[0] : null, o = document.createElement('div'); o.className = 'tp-ov hr-fm';
    var v = cur || { month: today().slice(0, 7), gross: '', ded: '', net: '', note: '' }, img = null, imgs = slipImgs();
    o.innerHTML = '<div class="tp-sh hr-sh"><div class="tp-h"><b>' + (cur ? 'Edit' : 'Add') + ' salary slip</b><button class="hr-x" data-x>✕</button></div><form class="hr-sf" id="slipF"><label class="hr-l"><span>Month</span><input name="month" type="month" value="' + esc(v.month) + '" required></label><label class="hr-l"><span>Gross pay (basic + allowances)</span><input name="gross" type="number" step="any" inputmode="decimal" value="' + esc(v.gross) + '"></label><label class="hr-l"><span>Deductions (pension, tax, advances…)</span><input name="ded" type="number" step="any" inputmode="decimal" value="' + esc(v.ded) + '"></label><label class="hr-l"><span>Net pay (what you received)</span><input name="net" type="number" step="any" inputmode="decimal" value="' + esc(v.net) + '"></label><label class="hr-l"><span>Note</span><input name="note" value="' + esc(v.note || '') + '"></label><label class="hr-l"><span>Photo or PDF of the slip (optional, kept on this device)</span><input name="file" type="file" accept="image/*,application/pdf"></label><div class="tp-hint" id="slipH"></div><div class="tp-ft"><button type="button" class="hr-b" data-x>Cancel</button><button type="submit" class="hr-b p">Save slip</button></div></form></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); });
    o.querySelector('[name=gross]').addEventListener('input', fillNet); o.querySelector('[name=ded]').addEventListener('input', fillNet);
    function fillNet() { var g = parseFloat(o.querySelector('[name=gross]').value), d = parseFloat(o.querySelector('[name=ded]').value) || 0, n = o.querySelector('[name=net]'); if (!isNaN(g) && !n.dataset.touched) n.value = Math.round((g - d) * 100) / 100; }
    o.querySelector('[name=net]').addEventListener('input', function () { this.dataset.touched = '1'; });
    o.querySelector('[name=file]').addEventListener('change', function () { var f = this.files && this.files[0]; if (!f) return; o.querySelector('#slipH').textContent = 'Reading the file…'; compress(f, function (d) { img = d; o.querySelector('#slipH').textContent = d ? 'Slip attached.' : 'Could not use that file (try a photo, under about 1 MB).'; }); });
    o.querySelector('#slipF').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target.elements, rec = cur || { id: uid() }; rec.month = f.month.value; rec.gross = parseFloat(f.gross.value) || 0; rec.ded = parseFloat(f.ded.value) || 0; rec.net = f.net.value === '' ? Math.max(0, rec.gross - rec.ded) : (parseFloat(f.net.value) || 0); rec.note = f.note.value.trim();
      if (!cur) A.push(rec); if (img) { imgs[rec.id] = img; if (!slipImgSave(imgs)) toast('Slip saved, but the photo did not fit in this browser’s storage'); }
      audit((cur ? 'Edited' : 'Added') + ' salary slip ' + rec.month, ''); save(); changed(); o.remove(); render(); toast('Salary slip saved');
    });
  }
  function slipClick(b) {
    var a = b.getAttribute('data-a'), id = b.getAttribute('data-id'), A = S.slips = S.slips || [];
    if (a === 'slipadd') { slipForm(); return true; } if (a === 'slipedit') { slipForm(id); return true; }
    if (a === 'slipdel') { var i = A.map(function (x) { return x.id; }).indexOf(id); if (i >= 0) { var r = A.splice(i, 1)[0], im = slipImgs(); delete im[id]; slipImgSave(im); audit('Deleted salary slip ' + r.month, ''); save(); changed(); render(); toast('Deleted'); } return true; }
    if (a === 'slipview') { var d = slipImgs()[id]; if (!d) return true; var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; o.innerHTML = '<div class="tp-sh hr-sh"><div class="tp-h"><b>Salary slip</b><button class="hr-x" data-x>✕</button></div>' + (/^data:image/.test(d) ? '<img alt="Salary slip" src="' + d + '" style="width:100%;border-radius:12px">' : '<a class="hr-b" href="' + d + '" download="salary-slip.pdf">Download PDF</a>') + '</div>'; document.body.appendChild(o); o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); }); return true; }
    if (a === 'slipcsv') { var rows = [['Month', 'Gross', 'Deductions', 'Net', 'Note']].concat(A.slice().sort(function (x, y) { return x.month < y.month ? -1 : 1; }).map(function (x) { return [x.month, x.gross, x.ded, x.net, x.note || '']; })); var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); try { hubLib.download('salary-slips.csv', csv, 'text/csv'); } catch (e) {} return true; }
    return false;
  }

  function openHR(t) { if (t) tab = t; if (!ov) { ov = document.createElement('div'); ov.id = 'hrOv'; ov.setAttribute('role', 'dialog'); document.body.appendChild(ov); ov.addEventListener('click', onClick); ov.addEventListener('change', schedChange); (function () {   // R205: phone only - swipe left / right moves to the next / previous HR page
    var x0 = 0, y0 = 0, t0 = 0, ok = false;
    ov.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); ok = !!(e.touches.length === 1 && e.target.closest && e.target.closest('.hr-main') && !e.target.closest('input,select,textarea,.hr-tabs,table,.hr-cal,[data-noswipe]')); }, { passive: true });
    ov.addEventListener('touchend', function (e) {
      if (!ok) return; ok = false; if (!window.matchMedia('(max-width:820px)').matches) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6 || Date.now() - t0 > 700) return;
      var i = -1; TABS.forEach(function (q, n) { if (q[0] === tab) i = n; }); var n2 = i + (dx < 0 ? 1 : -1); if (i < 0 || n2 < 0 || n2 >= TABS.length) return;
      tab = TABS[n2][0]; render(); var m = ov.querySelector('.hr-main'); if (m) { m.style.animation = 'hrSw' + (dx < 0 ? 'L' : 'R') + ' .22s ease-out'; }
      var on = ov.querySelector('.hr-tabs .on'); if (on && on.scrollIntoView) { try { on.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (x) {} }
    }, { passive: true });
    if (!document.getElementById('hrSwCss')) { var st = document.createElement('style'); st.id = 'hrSwCss'; st.textContent = '@keyframes hrSwL{from{transform:translateX(40px);opacity:.3}to{transform:none;opacity:1}}@keyframes hrSwR{from{transform:translateX(-40px);opacity:.3}to{transform:none;opacity:1}}'; document.head.appendChild(st); }
  })(); ov.addEventListener('click', function (e) { var q = e.target.closest && e.target.closest('[data-pdq]'); if (q) toast('Double-click the ✕ to delete this entry'); }); ov.addEventListener('dblclick', function (e) { var q = e.target.closest && e.target.closest('[data-pdq]'); if (q) { e.preventDefault(); delPunchQuick(q.getAttribute('data-k'), q.getAttribute('data-id')); } }); ov.addEventListener('input', function (e) { var q = e.target.getAttribute && e.target.getAttribute('data-col'); if (q) { colQ[q] = e.target.value; var pos = e.target.selectionStart; render(); var n = ov.querySelector('.hr-q[data-col="' + q + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } } }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && ov.classList.contains('open') && !document.querySelector('.hr-fm')) closeHR(); }); } ov.classList.add('open'); document.documentElement.classList.add('hr-lock'); render(); }
  function closeHR() { if (ov) ov.classList.remove('open'); document.documentElement.classList.remove('hr-lock'); }
  // ---------- R208: grouped navigation, Calendar page, Dashboard ----------
  var GRP = [['today', 'Today', ['dash', 'trk']], ['time', 'Time', ['att', 'cald', 'ts', 'shifts', 'sched', 'rota']], ['leave', 'Leave', ['leave', 'hol', 'req', 'ot']], ['pay', 'Pay', ['pay', 'slips', 'exp', 'ben']], ['people', 'People', ['dir', 'goals', 'rev', 'cyc', 'learn', 'docs', 'onb', 'ann', 'pulse', 'sur', 'pol', 'hire']], ['admin', 'Admin', ['an', 'audit', 'set']]], GL = {};
  function tname(id) { var r = ''; TABS.forEach(function (t) { if (t[0] === id) r = t[1]; }); return r || id; }
  function grpOf(id) { var r = 0; GRP.forEach(function (g, n) { if (g[2].indexOf(id) >= 0) r = n; }); return r; }
  var cv = 'w', ca = today(), legOn = false;
  function shortD(k) { return dateOf(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function calRange() {
    if (cv === 'm') { var y = +ca.slice(0, 4), m = +ca.slice(5, 7) - 1, f = keyOf(new Date(y, m, 1)), l = keyOf(new Date(y, m + 1, 0)); return { s: weekStart(f), e: addDays(weekStart(l), 6), mo: ca.slice(0, 7) }; }
    var s = weekStart(ca); return { s: s, e: addDays(s, cv === 'w' ? 6 : 13), mo: '' };
  }
  // R209: attendance for the calendar from Day End entry times (first entry hour start - last entry hour end) on days with no real punches. Shown only; saved by "Save as attendance".
  var DEM = null, DEMAt = 0, DEMSrc = null;
  function deMap() {
    var days = {}; try { days = (typeof readDays === 'function' ? readDays() : {}) || {}; } catch (e) {}
    if (DEM && DEMSrc === days && Date.now() - DEMAt < 4000) return DEM;
    var out = {}, hm = function (x) { var q = String(x || '').split(':'); return q.length > 1 ? (+q[0]) * 60 + (+q[1] || 0) : null; };
    Object.keys(days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return; var hs = (days[k] || {}).hours || {}, lo = null, hi = null;
      Object.keys(hs).forEach(function (h) { var sl = hs[h] || {}, n = 0, m = hm(h); if (m == null) return; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) { n += (sl[sk] || []).length; }); if (!n) return; if (lo == null || m < lo) lo = m; if (hi == null || m + 60 > hi) hi = m + 60; });
      if (lo != null) out[k] = [lo, hi];
    });
    DEM = out; DEMAt = Date.now(); DEMSrc = days; return out;
  }
  function deVirt(k) {
    if ((S.punches[k] || []).length || holiday(k) || leaveOn(k) || lockedWeek(k) || (S.set.dayoff || {})[k] === 1) return null;
    var r = deMap()[k]; if (!r) return null; var t = today(); if (k > t) return null;
    var a = msAt(k, r[0]), b = msAt(k, r[1]); if (k === t) { b = Math.min(b, Date.now()); if (b <= a) return null; }
    return [{ id: 'de' + k + 'i', k: 'in', at: a, src: 'dayend' }, { id: 'de' + k + 'o', k: 'out', at: b, src: 'dayend' }];
  }
  function dayInfo(k, t) {
    var c = calc(k), lv = leaveOn(k), hn = holiday(k), wk = isWork(k), o = { cls: '', lab: '', pct: 0, io: '', sh: '', c: c, wk: wk }, lim = S.set.dayH * HR, vp = null;
    if (!c.n && (vp = deVirt(k))) { c = calc(k, null, vp); o.c = c; o.de = 1; }
    if (c.n) { o.cls = 'pr'; o.lab = Time.dur(c.worked, true); if (lateMin(k, c)) o.cls = 'lt'; if (c.missed) o.cls = 'ms'; o.pct = lim ? Math.min(100, Math.round(c.worked / lim * 100)) : 0; o.io = Time.t(c.first) + ' – ' + (c.last && !c.open ? Time.t(c.last) : (c.open ? 'now' : '?')); }
    else if (lv) { o.cls = 'lv'; o.lab = lv.type || 'Leave'; } else if (hn) { o.cls = 'hd'; o.lab = hn; } else if (!wk) { o.cls = 'wk'; o.lab = 'Day off'; } else if (k < t) { o.cls = 'ab'; o.lab = 'No record'; } else { o.cls = 'fu'; o.lab = ''; }
    if (wk && !hn && !lv) { var sf = setFor(k); if (sf && sf.s) o.sh = sf.s + '–' + (sf.e || ''); }
    return o;
  }
  function cdHtml(k, t, dim) {
    var i = dayInfo(k, t), d = dateOf(k);
    return '<button type="button" class="hr-cd ' + i.cls + (k === t ? ' td' : '') + (dim ? ' dim' : '') + '" data-a="day" data-k="' + k + '" title="' + esc(fmtDay(k) + (i.lab ? ' · ' + i.lab : '')) + '"><span class="hr-cdh"><i>' + d.toLocaleDateString('en-GB', { weekday: 'short' }) + '</i><b>' + d.getDate() + '</b>' + (i.c.n ? '<em>' + i.pct + '%</em>' : '') + '</span><span class="hr-cdbar"><u style="width:' + i.pct + '%"></u></span><span class="hr-cdl">' + esc(i.lab) + (i.de ? ' · Day End' : '') + '</span>' + (i.io ? '<span class="hr-cdt">' + esc(i.io) + '</span>' : '') + (i.sh ? '<span class="hr-cds">Shift ' + esc(i.sh) + '</span>' : '') + '</button>';
  }
  function calTab() {
    var t = today(), R = calRange(), keys = [], k = R.s, g = 0; while (k <= R.e && g++ < 60) { keys.push(k); k = addDays(k, 1); }
    var st = { w: 0, tg: 0, lv: 0, lt: 0, ms: 0, p: 0 };
    keys.forEach(function (x) { if (R.mo && x.slice(0, 7) !== R.mo) return; var i = dayInfo(x, t); if (i.de) st.de = (st.de || 0) + 1; if (i.c.n) { st.w += i.c.worked; st.p++; if (i.cls === 'lt') st.lt++; if (i.cls === 'ms') st.ms++; } if (i.cls === 'lv') st.lv++; if (i.wk && !holiday(x) && !leaveOn(x) && x <= t) st.tg += S.set.dayH * HR; });
    var lab = cv === 'm' ? dateOf(R.mo + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : shortD(R.s) + ' – ' + shortD(R.e) + ' ' + R.e.slice(0, 4);
    var h = '<div class="hr-cbar"><div class="hr-cnav"><button type="button" class="hr-b" data-a="cnav" data-d="-1" aria-label="Previous">‹</button><button type="button" class="hr-b" data-a="ctoday">Today</button><button type="button" class="hr-b" data-a="cnav" data-d="1" aria-label="Next">›</button></div>' +
      '<label class="hr-crange"><span>' + esc(lab) + '</span><input type="date" data-a="cjump" value="' + ca + '" aria-label="Jump to a date"></label>' +
      '<div class="hr-seg" role="tablist">' + [['w', 'Week'], ['2w', '2 weeks'], ['m', 'Month']].map(function (v) { return '<button type="button" class="' + (cv === v[0] ? 'on' : '') + '" data-a="cview" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="hr-b" data-a="cleg">Legend</button>' + (st.de ? '<button type="button" class="hr-b p" data-a="fillde" title="Days marked Day End are not saved yet">Save ' + st.de + ' day' + (st.de === 1 ? '' : 's') + ' as attendance</button>' : '') + '</div>';
    if (legOn) h += '<div class="hr-legend hr-cleg"><span class="pr">Present</span><span class="lt">Late</span><span class="ms">Missing clock-out</span><span class="lv">Leave</span><span class="hd">Holiday</span><span class="wk">Day off</span><span class="ab">No record</span></div>';
    h += '<div class="hr-kpis">' + kpi('Worked', Time.dur(st.w, true), st.p + ' day' + (st.p === 1 ? '' : 's') + ' with time') + kpi('Target so far', Time.dur(st.tg, true), st.tg ? Math.round(st.w / st.tg * 100) + '% reached' : '') + kpi('Leave days', String(st.lv), 'in this range') + kpi('Late / missing', st.lt + ' / ' + st.ms, 'days to check') + '</div>';
    var names = keys.slice(0, 7).map(function (x) { return '<i>' + dateOf(x).toLocaleDateString('en-GB', { weekday: 'short' }) + '</i>'; }).join('');
    h += '<div class="hr-cwh ' + cv + '">' + names + '</div><div class="hr-cgrid ' + cv + '">' + keys.map(function (x) { return cdHtml(x, t, !!R.mo && x.slice(0, 7) !== R.mo); }).join('') + '</div>';
    h += '<div class="tp-hint">Tap a day to see or add its times.</div>';
    return h;
  }
  function kpi(l, v, s, cls) { return '<div class="hr-kpi' + (cls ? ' ' + cls : '') + '"><small>' + l + '</small><b>' + v + '</b>' + (s ? '<em>' + s + '</em>' : '') + '</div>'; }
  function r208Click(b, a) {
    if (a === 'grp') { var gid = b.getAttribute('data-g'), gg = null; GRP.forEach(function (x) { if (x[0] === gid) gg = x; }); if (gg) { tab = GL[gid] && gg[2].indexOf(GL[gid]) >= 0 ? GL[gid] : gg[2][0]; render(); } return true; }
    if (a === 'cview') { cv = b.getAttribute('data-v'); render(); return true; }
    if (a === 'ctoday') { ca = today(); render(); return true; }
    if (a === 'cleg') { legOn = !legOn; render(); return true; }
    if (a === 'cnav') { var d = +b.getAttribute('data-d'); if (cv === 'm') { var x = new Date(+ca.slice(0, 4), +ca.slice(5, 7) - 1 + d, 1); ca = keyOf(x); } else ca = addDays(ca, d * (cv === 'w' ? 7 : 14)); render(); return true; }
    return false;
  }
  function render() {
    if (!ov || !ov.classList.contains('open')) return; var keep = ov.querySelector('.hr-main'), sc = keep ? keep.scrollTop : 0, tsc = ov.querySelector('.hr-tabs'), ts0 = tsc ? tsc.scrollLeft : 0;
    var gi = grpOf(tab); GL[GRP[gi][0]] = tab;
    var h = '<div class="hr-top"><button class="hr-b hr-menu" data-a="menu" title="Side menu" aria-label="Open side menu"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="hr-ttl"><b>HR &amp; Time</b><small>' + esc(new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })) + '</small></div><span class="hr-chipb" data-a="clk" id="hrTopChip">' + esc((window.__hrChip || {}).text || 'Clock in') + '</span><button class="hr-b" data-a="pal" id="hrPalBtn" title="Colour palette">🎨 Colours</button><button class="hr-b" data-a="thm" title="Light / dark">◐ Theme</button><button class="hr-b" data-a="close">Close ✕</button></div>';
    h += '<div class="hr-grps" role="tablist">' + GRP.map(function (g, n) { return '<button type="button" role="tab" class="' + (n === gi ? 'on' : '') + '" data-a="grp" data-g="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="hr-tabw"><div class="hr-tabs">' + GRP[gi][2].map(function (id) { return '<button class="' + (id === tab ? 'on' : '') + '" data-a="tab" data-t="' + id + '">' + tname(id) + '</button>'; }).join('') + '</div><button type="button" class="hr-more" data-a="tabs" title="All sections" aria-label="Show all sections">☰ All</button></div><div class="hr-main">';
    try { h += body(); } catch (e) { h += '<div class="tp-none">Could not draw this tab: ' + esc(e.message) + '</div>'; }
    ov.innerHTML = h + '</div>'; var m = ov.querySelector('.hr-main'); if (m) m.scrollTop = sc; var t2 = ov.querySelector('.hr-tabs'); if (t2) { t2.scrollLeft = ts0; var on = t2.querySelector('.on'); if (on && !ts0) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  }
  function card(t, v, s) { return '<div class="hr-card"><small>' + t + '</small><b>' + v + '</b>' + (s ? '<em>' + s + '</em>' : '') + '</div>'; }
  function body() {
    if (STACK[tab]) return stackHtml(tab); if (tab === 'slips') return slipsTab(); if (tab === 'sched') return schedTab(); if (tab === 'trk') return tracker(); if (tab === 'cald') return calTab(); if (tab === 'dash') return dash(); if (tab === 'att') return att(); if (tab === 'ts') return tsheet(); if (tab === 'pay') return pay(); if (tab === 'an') return analytics(); if (tab === 'audit') return auditTab(); if (tab === 'set') return settings();
    if (COLMAP[tab]) { var id = COLMAP[tab], h = ''; if (tab === 'dir') h += orgChart(); if (tab === 'leave') h += '<div class="hr-bar"><button class="hr-b" data-a="ly" data-d="-1">‹</button><b class="hr-mo">Leave year ' + lyear + '</b><button class="hr-b" data-a="ly" data-d="1">›</button><button class="hr-b" data-a="ics">Export calendar (.ics)</button></div><div class="hr-cards">' + balances(lyear).map(function (b) { return card(esc(b.t.name), b.left + ' left', b.used + ' used of ' + b.ent + (b.carry ? ' + ' + b.carry + ' carried' : '') + (b.pend ? ' · ' + b.pend + ' pending' : '')); }).join('') + '</div><div class="tp-hint">Entitlements are editable defaults — please check them against your contract (Settings).</div>'; if (tab === 'hol') h += '<div class="tp-hint">Built-in fixed-date holidays: ' + HOL.map(function (x) { return x[0] + ' ' + x[1]; }).join(' · ') + '. Islamic holidays move every year — add them below.</div>'; if (tab === 'shifts') h += '<div class="tp-hint">Default shift ' + esc(S.set.shiftStart + '–' + S.set.shiftEnd) + ' on ' + weekNames() + '. Add per-day shifts below.</div>'; if (tab === 'onb') h += '<div class="tp-hint">' + onbProg() + '</div>'; return h + colHtml(id); }
    return '';
  }
  function orgChart() {
    var P = S.col.directory || [], me = S.set.name || 'You', kids = {}, names = {}; P.forEach(function (p) { names[(p.name || '').toLowerCase()] = 1; var m = (p.manager || '').trim().toLowerCase(); (kids[m] = kids[m] || []).push(p); });
    function node(p, d) { var c = kids[(p.name || '').toLowerCase()] || []; return '<div class="hr-oc" style="margin-left:' + (d ? 16 : 0) + 'px"><span>' + esc(p.name) + (p.role ? ' <small>' + esc(p.role) + '</small>' : '') + '</span>' + c.map(function (x) { return node(x, 1); }).join('') + '</div>'; }
    var roots = P.filter(function (p) { var m = (p.manager || '').trim().toLowerCase(); return !m || !names[m]; });
    if (!P.length) return '<div class="tp-hint">Org chart appears here once you add people and who they report to.</div>';
    return '<div class="tp-hint">Org chart (from “Reports to”)</div><div class="hr-orgc">' + roots.map(function (p) { return node(p, 0); }).join('') + '</div>';
  }
  function stackHtml(t) {
    var h = ''; if (t === 'ot') { var ea = 0, us = 0; (S.col.compoff || []).forEach(function (r) { if (r.status === 'Used') us += +r.days || 0; else if (r.status === 'Earned') ea += +r.days || 0; }); h += '<div class="hr-cards">' + card('Comp-off available', ea + ' day(s)', us + ' used') + '</div><div class="tp-hint">Overtime needs approval to count in pay when “Overtime counts in pay only when approved” is on (Settings).</div>'; }
    if (t === 'rota') h += '<div class="tp-hint">The weekly rota sets your usual shift per weekday. A dated shift (Shifts tab) overrides it for that day.</div>';
    if (t === 'cyc') { var cs = S.col.competencies || []; if (cs.length) h += '<div class="tp-hint">Competency gap: ' + cs.map(function (c) { return esc(c.name) + ' ' + (c.level || 0) + '/' + (c.target || 0); }).join(' · ') + '</div>'; }
    STACK[t].forEach(function (id) { h += '<div class="tp-hint hr-sec">' + esc(C[id].label) + '</div>' + colHtml(id); });
    return h;
  }
  function weekNames() { return S.set.week.map(function (d) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]; }).join(', '); }
  function onbProg() { var a = S.col.onboarding || [], d = a.filter(function (x) { return x.done; }).length; return a.length ? d + ' of ' + a.length + ' checklist items done' : 'Add checklist items for onboarding or offboarding.'; }

  function dash() {
    var st = status(), t = today(), c = calc(t), wkc = weekTotals(t), g = weekGap(t), bal = balances()[0], h = '', hr = new Date().getHours(), nm = String(S.set.name || '').trim().split(' ')[0];
    var state = st.state === 'out' ? 'Clocked out' : st.state === 'break' ? 'On break' : 'Working';
    h += '<div class="hr-hero"><div><b>' + (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + (nm ? ', ' + esc(nm) : '') + '</b><small>' + (c.first ? 'In at ' + Time.t(c.first) : 'Not clocked in today') + ' · ' + esc(g.target ? Time.dur(g.worked, true) + ' of ' + S.set.weekH + 'h this week' : 'No weekly target set') + '</small></div><div class="hr-heroa"><button class="hr-b p" data-a="clk">Open time clock</button><button class="hr-b" data-a="tab" data-t="cald">Calendar</button></div></div>';
    h += '<div class="hr-kpis">' + kpi('Status', state, c.first ? 'In ' + Time.t(c.first) : 'Not clocked in today') + kpi('Today', Time.dur(c.worked), 'Breaks ' + Time.dur(c.brk)) + kpi('This week', Time.dur(wkc.worked, true), 'of ' + S.set.weekH + 'h · OT ' + Time.dur(wkc.ot, true)) + (bal ? kpi(esc(bal.t.name), bal.left + ' days', 'left this year') : '') + '</div>';
    // week bars: hours per day against the day target
    var wk = weekKeys(t), lim = S.set.dayH * HR;
    h += '<div class="hr-box"><div class="hr-bh"><b>This week</b><span>' + (g.short ? 'Still to do ' + Time.dur(g.short, true) + (g.daysLeft ? ' · about ' + Time.dur(g.short / g.daysLeft, true) + ' a day' : '') : (g.target ? 'Target reached ✓' : '')) + '</span></div><div class="hr-wbars">' + wk.map(function (k) {
      var cc = calc(k), pc = lim ? Math.min(100, Math.round(cc.worked / lim * 100)) : 0, lv = leaveOn(k), hn = holiday(k), off = !isWork(k);
      return '<button type="button" class="hr-wb' + (k === t ? ' td' : '') + (off ? ' off' : '') + (lv ? ' lv' : '') + (hn ? ' hd' : '') + '" data-a="day" data-k="' + k + '"><u><s style="height:' + pc + '%"></s></u><i>' + dateOf(k).toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 3) + '</i><em>' + (cc.n ? Time.dur(cc.worked, true) : lv ? 'Leave' : hn ? 'Holiday' : off ? 'Off' : '–') + '</em></button>';
    }).join('') + '</div>' + (g.target ? '<div class="hr-prog"><u style="width:' + Math.min(100, Math.round(g.worked / g.target * 100)) + '%"></u></div>' : '') +
      (g.early.length ? '<div class="hr-note">Left early on ' + g.early.length + ' day' + (g.early.length > 1 ? 's' : '') + ' this week</div>' : '') + '</div>';
    var up = upcoming();
    h += '<div class="hr-two"><div class="hr-box"><div class="hr-bh"><b>Coming up</b><span>next 30 days</span></div>' + (up.length ? up.map(function (x) { return '<div class="hr-row"><span>' + esc(x.t) + '</span><b>' + esc(x.d) + '</b></div>'; }).join('') : '<div class="tp-none">Nothing in the next 30 days</div>') + '</div>' +
      '<div class="hr-box"><div class="hr-bh"><b>Quick actions</b></div><div class="hr-acts"><button class="hr-b" data-a="tab" data-t="ts">Timesheet</button><button class="hr-b" data-a="cadd" data-c="leave">Request leave</button><button class="hr-b" data-a="cadd" data-c="pulse">Mood check-in</button><button class="hr-b" data-a="tab" data-t="att">Attendance</button></div></div></div>';
    var mk = missedKeys(); if (mk.length) h += '<div class="hr-warn">⚠ Missing clock-out on ' + mk.map(fmtDay).join(', ') + '. <a href="#" data-a="fix" data-k="' + mk[0] + '">Fix</a></div>';
    return h;
  }
  function upcoming() {
    var out = [], t = today(), i, k; for (i = 0; i <= 30; i++) { k = addDays(t, i); var hn = holiday(k); if (hn) out.push({ at: k, t: hn, d: fmtDay(k) }); var lv = leaveOn(k); if (lv && i === 0) out.push({ at: k, t: 'On leave: ' + lv.type, d: 'today' }); }
    (S.col.docs || []).forEach(function (d) { if (d.expires) { var n = daysTo(d.expires); if (n <= 30) out.push({ at: d.expires, t: 'Document expires: ' + d.title, d: n < 0 ? 'expired' : n + ' days' }); } });
    var md = function (b) { if (!b) return null; var p = b.split('-'), y = new Date().getFullYear(), x = new Date(y, +p[1] - 1, +p[2]); if (x < dateOf(t)) x = new Date(y + 1, +p[1] - 1, +p[2]); return keyOf(x); };
    (S.col.directory || []).forEach(function (p) { var b = md(p.birthday), j = md(p.joined); if (b && daysTo(b) <= 30) out.push({ at: b, t: '🎂 ' + p.name + '’s birthday', d: fmtDay(b) }); if (j && daysTo(j) <= 30) out.push({ at: j, t: '🎉 ' + p.name + ' work anniversary', d: fmtDay(j) }); });
    if (S.set.joined) { var a = md(S.set.joined); if (a && daysTo(a) <= 30) out.push({ at: a, t: '🎉 Your work anniversary', d: fmtDay(a) }); }
    (S.col.goals || []).forEach(function (g) { if (g.due && g.status !== 'Done') { var n = daysTo(g.due); if (n <= 14) out.push({ at: g.due, t: 'Goal due: ' + g.title, d: n < 0 ? 'overdue' : n + ' days' }); } });
    return out.sort(function (a, b) { return a.at < b.at ? -1 : 1; });
  }
  function weekTotals(k) { var w = weekKeys(k), worked = 0, ot = 0, brk = 0, days = 0; w.forEach(function (x) { var c = calc(x); worked += c.worked; brk += c.brk; if (c.n) days++; ot += otMs(x, c); }); var wo = Math.max(0, worked - S.set.weekH * HR); return { worked: worked, brk: brk, ot: Math.max(ot, wo), days: days }; }

  // Round 106: hours against the weekly target, and the days you left before the shift end
  function weekGap(k) {
    var w = weekKeys(k), t = today(), worked = 0, early = [], target = S.set.weekH * HR, left = 0;
    w.forEach(function (x) { var c = calc(x); worked += c.worked; if (x <= t && c.last && !c.open) { var sf = setFor(x), q = String(sf.e || '').split(':'); if (q.length > 1) { var e = dateOf(x); e.setHours(+q[0], +q[1], 0, 0); if (c.last < e.getTime() - 15 * 60000) early.push({ k: x, mins: Math.round((e.getTime() - c.last) / 60000) }); } } if (x >= t && isWork(x) && !leaveOn(x) && !holiday(x)) left++; });
    return { worked: worked, target: target, short: Math.max(0, target - worked), early: early, daysLeft: left };
  }
  function gapHtml(k) {
    var g = weekGap(k); if (!g.target) return '';
    var h = '<div class="tp-hint">This week against your ' + S.set.weekH + 'h target</div><div class="hr-cards">' + card('Worked', Time.dur(g.worked, true), 'of ' + S.set.weekH + 'h') + card(g.short ? 'Still to do' : 'Target reached', g.short ? Time.dur(g.short, true) : '✓', g.short && g.daysLeft ? 'about ' + Time.dur(g.short / g.daysLeft, true) + ' a day, ' + g.daysLeft + ' working day' + (g.daysLeft > 1 ? 's' : '') + ' left' : '') + card('Left early', g.early.length ? String(g.early.length) : '0', g.early.length ? g.early.map(function (e) { return fmtDay(e.k) + ' (' + e.mins + 'm)'; }).join(', ') : 'none this week') + '</div>';
    return h;
  }
  function att() {
    var y = +cal.slice(0, 4), m = +cal.slice(5) - 1, first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate(), h = '', t = today(), stats = { p: 0, l: 0, a: 0, lv: 0, w: 0 };
    h += '<div class="hr-bar"><button class="hr-b" data-a="cm" data-d="-1">‹</button><b class="hr-mo">' + first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button class="hr-b" data-a="cm" data-d="1">›</button><button class="hr-b" data-a="addp">+ Add punch</button><button class="hr-b" data-a="fillde" title="Fill days without punches from your Day End reports">⤓ Fill from Day End</button>' + (S.lastFill && S.lastFill.length ? '<button class="hr-b" data-a="unfill">Undo last fill (' + S.lastFill.length + ' days)</button>' : '') + '</div><div class="hr-cal">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) { return '<i>' + d + '</i>'; }).join('');
    for (var i = 0; i < first.getDay(); i++) h += '<u></u>';
    for (var d = 1; d <= n; d++) {
      var k = cal + '-' + pad(d), c = calc(k), cls = '', lab = '', lv = leaveOn(k), hn = holiday(k);
      if (c.n) { cls = 'pr'; lab = Time.dur(c.worked, true); stats.p++; w(); if (lateMin(k, c)) { cls = 'lt'; stats.l++; } if (c.missed) cls = 'ms'; stats.w += c.worked; }
      else if (lv) { cls = 'lv'; lab = 'Leave'; stats.lv++; } else if (hn) { cls = 'hd'; lab = 'Holiday'; } else if (!isWork(k)) { cls = 'wk'; lab = 'Off'; } else if (k < t) { cls = 'ab'; lab = 'No record'; stats.a++; }
      h += '<button class="' + cls + (k === t ? ' td' : '') + '" data-a="day" data-k="' + k + '"><b>' + d + '</b><span>' + lab + '</span></button>';
    }
    function w() {} h += '</div><div class="hr-legend"><span class="pr">Present</span><span class="lt">Late</span><span class="ms">Missing out</span><span class="lv">Leave</span><span class="hd">Holiday</span><span class="ab">No record</span></div>';
    var gone = []; for (var gi = 1; gi <= 45 && gone.length < 12; gi++) { var gk = addDays(t, -gi); if (gk < (S.set.joined || '0000') ) break; if (!calc(gk).n && isWork(gk) && !leaveOn(gk) && !holiday(gk)) gone.push(gk); }   // Round 103: forgotten days
    if (gone.length) h += '<div class="hr-gone"><small>Forgot to clock? Tap a day to add its times</small><div>' + gone.map(function (gk) { return '<button class="hr-b" data-a="dtimes" data-k="' + gk + '">' + fmtDay(gk) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="hr-cards">' + card('Days present', stats.p) + card('Late days', stats.l) + card('No record', stats.a) + card('Leave days', stats.lv) + card('Hours worked', Time.dur(stats.w, true)) + '</div>';
    return h;
  }
  function daySheet(k) {
    var c = calc(k), h = '<div class="tp-h"><b>' + fmtDay(k) + '</b><button class="hr-x" data-x>✕</button></div>', ps = c.punches;
    h += '<div class="hr-grid"><div><small>In</small><b>' + (c.first ? Time.t(c.first) : '—') + '</b></div><div><small>Out</small><b>' + (c.last ? Time.t(c.last) : '—') + '</b></div><div><small>Worked</small><b>' + Time.dur(c.worked) + '</b></div><div><small>Breaks</small><b>' + Time.dur(c.brk) + '</b></div><div><small>Late</small><b>' + (lateMin(k, c) ? lateMin(k, c) + 'm' : '—') + '</b></div><div><small>Overtime</small><b>' + (otMs(k, c) ? Time.dur(otMs(k, c)) : '—') + '</b></div></div>';
    h += '<div class="hr-acts"><button class="hr-b p" data-a="dtimes" data-k="' + k + '">✎ Edit times (in · break · out)</button></div>';   // Round 103
    h += '<div class="hr-pl">' + (ps.length ? ps.map(function (p) { return '<div><span>' + ({ in: 'Clock in', bs: 'Break start' + (p.bt ? ' · ' + p.bt : ''), be: 'Break end', out: 'Clock out' })[p.k] + (p.ed ? ' <em>(edited)</em>' : '') + '</span><b>' + Time.t(p.at) + '</b><button class="hr-b" data-a="pdel" data-k="' + k + '" data-id="' + p.id + '">✕</button></div>'; }).join('') : '<div class="tp-none">No punches</div>') + '</div>';
    var hn = holiday(k), lv = leaveOn(k); if (hn) h += '<div class="tp-hint">Holiday: ' + esc(hn) + '</div>'; if (lv) h += '<div class="tp-hint">Leave: ' + esc(lv.type) + ' (' + esc(lv.status) + ')</div>';
    h += '<label class="hr-l"><span>Day note</span><textarea id="hrDayNote" rows="2">' + esc(S.notes[k] || '') + '</textarea></label><div class="hr-acts"><button class="hr-b" data-a="dshift" data-k="' + k + '">Edit shift</button><button class="hr-b" data-a="doff" data-k="' + k + '">' + (isWork(k) ? 'Mark off day' : 'Make working day') + '</button>' + (((S.set.dayshift || {})[k]) ? '<button class="hr-b" data-a="drms" data-k="' + k + '">Remove my shift</button>' : '') + '</div><div class="tp-ft"><button class="hr-b" data-a="addp" data-k="' + k + '">+ Add punch</button><button class="hr-b p" data-a="dnote" data-k="' + k + '">Save note</button></div>';
    var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; o.innerHTML = '<div class="tp-sh hr-sh">' + h + '</div>'; document.body.appendChild(o);
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-a=dshift],[data-a=doff],[data-a=drms]'); if (!b) return; var a = b.getAttribute('data-a'); if (a === 'dshift') { o.remove(); dayShiftForm(k); } else if (a === 'doff') { S.set.dayoff = S.set.dayoff || {}; S.set.dayoff[k] = isWork(k) ? 1 : 0; audit((S.set.dayoff[k] === 1 ? 'Marked off day ' : 'Marked working day ') + k, ''); save(); changed(); o.remove(); toast(S.set.dayoff[k] === 1 ? 'Marked as off day' : 'Marked as working day'); } else { if (S.set.dayshift) delete S.set.dayshift[k]; save(); changed(); o.remove(); toast('Shift removed'); } });
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'); if (a === 'dtimes') { o.remove(); dayTimes(k); } else if (a === 'pdel') { o.remove(); delPunch(k, b.getAttribute('data-id')); } else if (a === 'addp') { o.remove(); addPunch(k); } else if (a === 'dnote') { var v = o.querySelector('#hrDayNote').value.trim(); if (v) S.notes[k] = v; else delete S.notes[k]; save(); o.remove(); toast('Note saved'); } });
  }

  // ---------- Round 103: one sheet to set a whole day's times (clock in, break out, break in, clock out) ----------
  function hhmm(ms) { if (!ms) return ''; var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dayTimes(k) {
    if (lockedWeek(k)) return toast('This week is locked — unlock it in Timesheets first');
    var old = document.querySelector('.hr-dt'); if (old) old.remove();
    function mine(key) { var a = (S.punches[key] || []).slice().sort(function (x, y) { return x.at - y.at; }), o = { extra: a.length > 4 }; a.forEach(function (p) { if (p.k === 'in' && !o.i) o.i = p; else if (p.k === 'bs' && !o.bs) o.bs = p; else if (p.k === 'be' && !o.be) o.be = p; else if (p.k === 'out') o.o = p; }); return o; }
    var ov = document.createElement('div'); ov.className = 'tp-ov hr-fm hr-dt';
    function paint() {
      var m = mine(k), sf = setFor(k), N = [['i', 'Clock in', 'in'], ['bs', 'Break out', 'bs'], ['be', 'Break in', 'be'], ['o', 'Clock out', 'out']];
      ov.innerHTML = '<div class="tp-sh hr-sh"><div class="tp-h"><button class="hr-b" data-d="-1" aria-label="Previous day">‹</button><b>' + fmtDay(k) + '</b><button class="hr-b" data-d="1" aria-label="Next day">›</button><button class="hr-x" data-x>✕</button></div>' +
        '<div class="hr-dtg">' + N.map(function (n) { return '<label class="hr-l"><span>' + n[1] + '</span><input type="time" data-t="' + n[0] + '" value="' + hhmm(m[n[0]] && m[n[0]].at) + '"></label>'; }).join('') + '</div>' +
        '<div class="hr-acts"><button class="hr-b" data-q="shift">Use shift ' + esc(sf.s || '') + '–' + esc(sf.e || '') + '</button><button class="hr-b" data-q="prev">Same as the day before</button><button class="hr-b" data-q="clear">Clear all</button></div>' +
        (m.extra ? '<div class="tp-hint">This day has more punches than these four. Only the first in, first break and last out are edited here; the others stay.</div>' : '') +
        '<label class="hr-l"><span>Reason (kept in the audit log)</span><input type="text" data-why value="Added later – forgot to clock"></label>' +
        '<div class="hr-acts"><button class="hr-b p" data-q="save">Save times</button><button class="hr-b" data-q="day">Open the day</button></div></div>';
    }
    function fill(f) { ['i', 'bs', 'be', 'o'].forEach(function (c) { var el = ov.querySelector('[data-t=' + c + ']'); if (el) { el.value = f[c] || ''; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } }); }
    function save() {
      var v = {}; ['i', 'bs', 'be', 'o'].forEach(function (c) { v[c] = ov.querySelector('[data-t=' + c + ']').value; });
      var ms = function (t) { if (!t) return 0; var q = t.split(':'), d = dateOf(k); d.setHours(+q[0], +q[1], 0, 0); return d.getTime(); };
      var T = { i: ms(v.i), bs: ms(v.bs), be: ms(v.be), o: ms(v.o) };
      if (!!T.bs !== !!T.be) return toast('Add both break out and break in, or neither');
      var seq = ['i', 'bs', 'be', 'o'].filter(function (c) { return T[c]; }); for (var q = 1; q < seq.length; q++) if (T[seq[q]] <= T[seq[q - 1]]) return toast('Times must go in order: in, break out, break in, out');
      if ((T.bs || T.o) && !T.i) return toast('Add the clock in time first');
      var why = (ov.querySelector('[data-why]').value || '').trim() || 'Edited in Day times', m = mine(k), kinds = { i: 'in', bs: 'bs', be: 'be', o: 'out' }, did = [];
      var arr = S.punches[k] = S.punches[k] || [];
      ['i', 'bs', 'be', 'o'].forEach(function (c) {
        var p = m[c];
        if (T[c] && p) { if (p.at !== T[c]) { audit('Changed ' + KIND_LB[kinds[c]] + ' ' + k + ': ' + Time.t(p.at) + ' → ' + Time.t(T[c]), why); p.at = T[c]; p.ed = 1; did.push(c); } }
        else if (T[c]) { var o = { id: uid(), k: kinds[c], at: T[c], ed: 1, n: why }; if (c === 'bs') o.bt = 'meal'; arr.push(o); audit('Added ' + KIND_LB[kinds[c]] + ' ' + k + ' ' + Time.t(T[c]), why); did.push(c); }
        else if (p) { S.punches[k] = arr = arr.filter(function (x) { return x !== p; }); audit('Removed ' + KIND_LB[kinds[c]] + ' ' + k + ' ' + Time.t(p.at), why); did.push(c); }
      });
      if (!arr.length) delete S.punches[k];
      if (!did.length) { ov.remove(); return toast('Nothing changed'); }
      save0(); changed(); ov.remove(); toast('Times saved for ' + fmtDay(k));
    }
    var save0 = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.hasAttribute('data-x')) { ov.remove(); return; }
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-d')) { k = addDays(k, +b.getAttribute('data-d')); if (lockedWeek(k)) toast('This week is locked'); paint(); return; }
      var q = b.getAttribute('data-q'); if (!q) return;
      if (q === 'save') save();
      else if (q === 'shift') { var sf = setFor(k); fill({ i: sf.s, o: sf.e }); }
      else if (q === 'prev') { var pk = addDays(k, -1), pm = mine(pk); if (!pm.i) { toast('No times on the day before'); return; } fill({ i: hhmm(pm.i.at), bs: pm.bs ? hhmm(pm.bs.at) : '', be: pm.be ? hhmm(pm.be.at) : '', o: pm.o ? hhmm(pm.o.at) : '' }); }
      else if (q === 'clear') fill({});
      else if (q === 'day') { ov.remove(); daySheet(k); }
    });
    document.body.appendChild(ov); paint();
  }
  function lockedWeek(k) { var s = S.ts[weekStart(k)]; return s && s.st === 'approved'; }
  // ---------- Round 30: fill attendance from the hours worked on previous Day End reports ----------
  function deDays() {
    var days = {}; try { days = (typeof readDays === 'function' ? readDays() : (window.parent && window.parent.readDays ? window.parent.readDays() : {})) || {}; } catch (e) {}
    var out = [], t = today(), hm = function (x) { var p = String(x || '').split(':'); return p.length > 1 ? (+p[0]) * 60 + (+p[1] || 0) : null; };
    Object.keys(days).sort().forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k >= t) return; var d = days[k] || {}, hs = d.hours || {}, used = [];
      Object.keys(hs).forEach(function (h) { var sl = hs[h] || {}, n = 0; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) { n += (sl[sk] || []).length; }); if (n && hm(h) != null) used.push(hm(h)); });
      if (!used.length) return;
      if ((S.punches[k] || []).length || holiday(k) || leaveOn(k) || lockedWeek(k) || (S.set.dayoff || {})[k] === 1) return;
      var sh = setFor(k), s0 = hm(d.shiftStart) != null ? hm(d.shiftStart) : hm(sh.s), e0 = hm(d.shiftEnd) != null ? hm(d.shiftEnd) : hm(sh.e);
      used.sort(function (a, b) { return a - b; });
      out.push({ k: k, shift: [s0, e0 > s0 ? e0 : s0 + 60], entries: [used[0], used[used.length - 1] + 60], n: used.length });
    });
    return out;
  }
  function msAt(k, min) { var d = dateOf(k); d.setHours(0, 0, 0, 0); return d.getTime() + min * 60000; }
  function tm2(min) { return pad(Math.floor(min / 60) % 24) + ':' + pad(min % 60); }
  function fillFromDayEnd() {
    var list = deDays(); if (!list.length) return toast('No past Day End days without punches to fill');
    var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; var mode = 'shift';
    function draw() {
      o.innerHTML = '<div class="tp-sh hr-sh"><div class="tp-h"><b>Fill attendance from Day End</b></div><div class="hr-l"><span>Use for the in / out times</span><select data-m><option value="shift"' + (mode === 'shift' ? ' selected' : '') + '>That day’s shift start – end</option><option value="entries"' + (mode === 'entries' ? ' selected' : '') + '>First – last Day End entry hour</option></select></div>' +
        '<div class="tp-hint">Days with Day End entries but no clock punches. For each day choose Fill, Off day or Skip, and change the in / out times if you like. Holidays, leave and locked weeks are already left out.</div><div class="hr-pl" style="max-height:44vh;overflow:auto">' + list.map(function (x) { var r = x[mode]; return '<div class="hr-fr" data-fr="' + x.k + '"><span style="flex:1 1 120px">' + fmtDay(x.k) + '<small style="display:block;opacity:.7">' + x.n + ' hr' + (x.n === 1 ? '' : 's') + ' with entries</small></span><select data-d="' + x.k + '"><option value="fill">Fill</option><option value="off">Off day</option><option value="skip">Skip</option></select><span class="hr-tm"><input type="time" data-fi="' + x.k + '" value="' + tm2(r[0]) + '"><i>–</i><input type="time" data-fo="' + x.k + '" value="' + tm2(r[1]) + '"></span></div>'; }).join('') + '</div>' +
        '<div class="tp-ft"><button type="button" class="hr-b" data-x>Cancel</button><button type="button" class="hr-b p" data-go>Fill selected days</button></div></div>';
    }
    draw(); document.body.appendChild(o);
    o.addEventListener('change', function (e) { if (e.target.hasAttribute('data-m')) { mode = e.target.value; draw(); } });
    o.addEventListener('click', function (e) {
      if (e.target === o || e.target.hasAttribute('data-x')) return o.remove();
      if (!e.target.hasAttribute('data-go')) return;
      var choice = {}; Array.prototype.forEach.call(o.querySelectorAll('select[data-d]'), function (c) { choice[c.getAttribute('data-d')] = c.value; });
      var tmin = function (v, d) { var p = String(v || '').split(':'); return p.length > 1 ? (+p[0]) * 60 + (+p[1] || 0) : d; }, made = [], offN = 0;
      list.forEach(function (x) { if (choice[x.k] === 'off') { S.set.dayoff = S.set.dayoff || {}; S.set.dayoff[x.k] = 1; offN++; audit('Marked off day ' + x.k, 'from Fill from Day End'); } });
      list.filter(function (x) { return choice[x.k] === 'fill'; }).forEach(function (x) {
        var r = x[mode].slice(), ii = o.querySelector('[data-fi="' + x.k + '"]'), oo = o.querySelector('[data-fo="' + x.k + '"]'); r[0] = tmin(ii && ii.value, r[0]); r[1] = tmin(oo && oo.value, r[1]); if (r[1] <= r[0]) r[1] = r[0] + 60;
        var a = { id: uid(), k: 'in', at: msAt(x.k, r[0]), ed: 1, src: 'dayend' }, b = { id: uid(), k: 'out', at: msAt(x.k, r[1]), ed: 1, src: 'dayend' };
        S.punches[x.k] = [a, b]; made.push(x.k); audit('Filled attendance from Day End ' + x.k + ' ' + Time.t(a.at) + ' – ' + Time.t(b.at), mode === 'shift' ? 'shift times' : 'first–last entry');
      });
      S.lastFill = made; save(); o.remove(); changed(); toast('Filled ' + made.length + ' day' + (made.length === 1 ? '' : 's') + (offN ? ', ' + offN + ' marked off' : '') + ' from Day End');
    });
  }
  function undoFill() {
    var ks = S.lastFill || [], n = 0; ks.forEach(function (k) { var a = S.punches[k] || []; var keep = a.filter(function (p) { return p.src !== 'dayend'; }); if (keep.length !== a.length) { n++; if (keep.length) S.punches[k] = keep; else delete S.punches[k]; } });
    S.lastFill = []; audit('Undid fill from Day End (' + n + ' days)', ''); save(); changed(); toast('Removed the filled punches from ' + n + ' day' + (n === 1 ? '' : 's'));
  }
  function addPunch(k) {
    if (lockedWeek(k || today())) return toast('This week is locked — unlock it in Timesheets first');
    form('Add punch', [{ k: 'k', label: 'Type', type: 'select', opts: ['Clock in', 'Break start', 'Break end', 'Clock out'] }, { k: 'bt', label: 'Break type (for break start)', type: 'select', opts: ['meal', 'prayer', 'other'] }, { k: 'date', label: 'Date', type: 'date', value: k || today() }, { k: 'time', label: 'Exact time', type: 'time', step: 1, value: Time.t(Date.now()) && (pad(new Date().getHours()) + ':' + pad(new Date().getMinutes())) }, { k: 'why', label: 'Reason (kept in audit log)', req: 1 }], function (v) {
      var p = v.time.split(':'), d = dateOf(v.date); d.setHours(+p[0], +p[1], 0, 0); var kind = { 'Clock in': 'in', 'Break start': 'bs', 'Break end': 'be', 'Clock out': 'out' }[v.k], o = { id: uid(), k: kind, at: d.getTime(), ed: 1, n: v.why }; if (kind === 'bs') o.bt = v.bt;
      (S.punches[v.date] = S.punches[v.date] || []).push(o); audit('Added punch ' + v.k + ' ' + v.date + ' ' + Time.t(o.at), v.why); save(); changed();
    });
  }
  // Round 29: stamp a punch at a time the user picks (any date) – for the times that were forgotten. Audit-logged and marked edited.
  var KIND_LB = { in: 'Clock in', bs: 'Break start', be: 'Break end', out: 'Clock out' };
  function actAt(kind, ms, o) {
    o = o || {}; ms = +ms; if (!ms || isNaN(ms)) { toast('Pick a valid time'); return null; }
    var k = keyOf(ms), st = status();
    if (lockedWeek(k)) { toast('This week is locked'); return null; }
    if (k === today() && ms > Date.now() + 60000) { toast('That time is still in the future'); return null; }
    if (k === today() && st.key === k) {
      if (kind === 'in' && st.state !== 'out') { toast('Already clocked in'); return null; }
      if (kind === 'bs' && st.state !== 'work') { toast(st.state === 'break' ? 'Already on break' : 'Clock in first'); return null; }
      if (kind === 'be' && st.state !== 'break') { toast('Not on a break'); return null; }
      if (kind === 'out' && st.state === 'out') { toast('Not clocked in'); return null; }
    }
    var p = { id: uid(), k: kind, at: ms, ed: 1 }; if (o.bt) p.bt = o.bt; if (o.why) p.n = o.why;
    (S.punches[k] = S.punches[k] || []).push(p);
    audit(KIND_LB[kind] + ' set manually @ ' + Time.t(ms) + ' on ' + k, o.why || 'time picked by user'); save(); changed();
    toast(KIND_LB[kind] + ' set to ' + Time.t(ms)); return p;
  }
  function pickTime(kind, o) {
    o = o || {}; var n = new Date(), hh = pad(n.getHours()) + ':' + pad(n.getMinutes());
    form('Set time · ' + KIND_LB[kind], [{ k: 'date', label: 'Date', type: 'date', value: today() }, { k: 'time', label: 'Time', type: 'time', value: hh }, { k: 'why', label: 'Reason (optional)', ph: 'e.g. forgot to clock in' }], function (v) {
      var d = new Date(v.date + 'T' + (v.time || '00:00') + ':00'); if (isNaN(d)) return toast('Pick a valid date and time');
      actAt(kind, d.getTime(), { bt: o.bt, why: v.why });
    });
  }
  // quick delete (hover ✕, then double-click to confirm) – audit-logged, no reason form
  function delPunchQuick(k, id) {
    if (lockedWeek(k)) { toast('This week is locked'); return false; }
    var a = S.punches[k] || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) { audit('Deleted punch ' + a[i].k + ' ' + k + ' ' + Time.t(a[i].at), 'Quick delete (double-click)'); a.splice(i, 1); if (!a.length) delete S.punches[k]; save(); changed(); toast('Clock entry deleted'); return true; }
    return false;
  }
  function delPunch(k, id) {
    if (lockedWeek(k)) return toast('This week is locked'); form('Delete punch', [{ k: 'why', label: 'Reason (kept in audit log)', req: 1 }], function (v) { var a = S.punches[k] || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) { audit('Deleted punch ' + a[i].k + ' ' + k + ' ' + Time.t(a[i].at), v.why); a.splice(i, 1); break; } if (!a.length) delete S.punches[k]; save(); changed(); });
  }

  function tsheet() {
    var w = weekKeys(wk), ws = w[0], st = S.ts[ws] || { st: 'draft' }, tot = weekTotals(wk), h = '';
    h += '<div class="hr-bar"><button class="hr-b" data-a="wm" data-d="-7">‹</button><b class="hr-mo">' + fmtDay(w[0]) + ' – ' + fmtDay(w[6]) + '</b><button class="hr-b" data-a="wm" data-d="7">›</button><span class="hr-st ' + st.st + '">' + cap(st.st) + '</span></div>';
    h += '<div class="hr-tw"><table><thead><tr><th>Day</th><th>In</th><th>Out</th><th>Breaks</th><th>Worked</th><th>OT</th><th>Note</th></tr></thead><tbody>' + w.map(function (k) { var c = calc(k), hn = holiday(k), lv = leaveOn(k), note = hn ? hn : lv ? lv.type : !isWork(k) ? 'Day off' : c.missed ? 'Missing out' : lateMin(k, c) ? 'Late ' + lateMin(k, c) + 'm' : ''; return '<tr data-a="day" data-k="' + k + '"><td>' + fmtDay(k) + '</td><td>' + (c.first ? Time.t(c.first) : '') + '</td><td>' + (c.last ? Time.t(c.last) : '') + '</td><td>' + (c.n ? Time.dur(c.brk, true) : '') + '</td><td>' + (c.n ? Time.dur(c.worked, true) : '') + '</td><td>' + (otMs(k, c) ? Time.dur(otMs(k, c), true) : '') + '</td><td>' + esc(note) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><td>Total</td><td></td><td></td><td>' + Time.dur(tot.brk, true) + '</td><td>' + Time.dur(tot.worked, true) + '</td><td>' + Time.dur(tot.ot, true) + '</td><td>' + tot.days + ' days</td></tr></tfoot></table></div>';
    h += '<div class="hr-acts"><button class="hr-b" data-a="tcsv">Export CSV</button><button class="hr-b" data-a="tcopy">Copy</button>' + (st.st === 'draft' ? '<button class="hr-b p" data-a="tsub">Submit week</button>' : '') + (st.st === 'submitted' ? '<button class="hr-b p" data-a="tapp">Approve &amp; lock</button><button class="hr-b" data-a="tdraft">Back to draft</button>' : '') + (st.st === 'approved' ? '<button class="hr-b" data-a="tdraft">Unlock</button>' : '') + '</div>';
    if (st.at) h += '<div class="tp-hint">' + cap(st.st) + ' at ' + esc(Time.full(st.at)) + '</div>';
    return h;
  }
  function tsText() { var w = weekKeys(wk), L = ['Timesheet ' + fmtDay(w[0]) + ' – ' + fmtDay(w[6])]; w.forEach(function (k) { var c = calc(k); if (c.n) L.push(fmtDay(k) + ': ' + Time.t(c.first) + ' – ' + (c.last ? Time.t(c.last) : '?') + ' · breaks ' + Time.dur(c.brk, true) + ' · worked ' + Time.dur(c.worked, true) + (otMs(k, c) ? ' · OT ' + Time.dur(otMs(k, c), true) : '')); }); var t = weekTotals(wk); L.push('Total: ' + Time.dur(t.worked, true) + ' · OT ' + Time.dur(t.ot, true)); return L.join('\n'); }

  function hourly() { var r = +S.set.rate || 0; if (S.set.rateType === 'hour') return r; var wd = 0, k = payMonth + '-01', e = addDays(addDays(k, 31).slice(0, 8) + '01', 0); for (var x = k; x.slice(0, 7) === payMonth; x = addDays(x, 1)) if (isWork(x)) wd++; return r / Math.max(1, wd * S.set.dayH); }
  function payCalc() {
    var reg = 0, ot = 0, otPay = 0, hr = hourly(), k = payMonth + '-01', wd = 0, days = 0;
    for (var x = k; x.slice(0, 7) === payMonth; x = addDays(x, 1)) { var c = calc(x); if (isWork(x)) wd++; if (!c.n) continue; days++; var o = otMs(x, c), rest = !isWork(x) || holiday(x); var rw = S.set.round > 0 ? Math.round(c.worked / (S.set.round * 6e4)) * S.set.round * 6e4 : c.worked; reg += Math.max(0, rw - o); ot += o; otPay += o / HR * hr * (rest ? S.set.otRest : S.set.otNormal); }
    var base = S.set.rateType === 'month' ? +S.set.rate || 0 : reg / HR * hr, al = 0, de = 0;
    (S.col.payitems || []).forEach(function (p) { if (p.every === 'One-off' && p.month !== payMonth) return; if (p.kind === 'Deduction') de += +p.amount || 0; else al += +p.amount || 0; });
    if (S.set.otApproval && ot > 0) { var ap = 0; (S.col.otreq || []).forEach(function (r) { if (r.status === 'Approved' && String(r.date).slice(0, 7) === payMonth) ap += +r.hours || 0; }); otPay *= Math.min(1, ap * HR / ot); }
    var gross = base + otPay + al, pen = gross * (S.set.pensionEmp || 0) / 100, tax = gross * (S.set.taxPct || 0) / 100, er = gross * (S.set.pensionEr || 0) / 100;
    return { reg: reg, ot: ot, base: base, otPay: otPay, al: al, de: de, pen: pen, tax: tax, er: er, gross: gross, net: gross - de - pen - tax, hr: hr, days: days, wd: wd };
  }
  function money(n) { return S.set.cur + ' ' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pay() {
    var p = payCalc(), h = '';
    h += '<div class="hr-bar"><button class="hr-b" data-a="pm" data-d="-1">‹</button><b class="hr-mo">' + dateOf(payMonth + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button class="hr-b" data-a="pm" data-d="1">›</button><button class="hr-b" data-a="pslip">Copy payslip</button><button class="hr-b" data-a="pdl">Download</button><button class="hr-b" data-a="phtml">Payslip (print/PDF)</button><button class="hr-b" data-a="pbank">Bank CSV</button></div>';
    h += '<div class="hr-cards">' + card('Regular hours', Time.dur(p.reg, true)) + card('Overtime hours', Time.dur(p.ot, true)) + card('Base pay', money(p.base)) + card('Overtime pay', money(p.otPay), '× ' + S.set.otNormal + ' / ' + S.set.otRest) + card('Allowances', money(p.al)) + card('Deductions', money(p.de)) + card('Pension (you)', money(p.pen), 'Employer ' + money(p.er)) + card('Income tax', money(p.tax), S.set.taxPct + '% flat') + card('Net estimate', money(p.net), 'Gross ' + money(p.gross)) + '</div>';
    if (!+S.set.rate) h += '<div class="hr-warn">Set your pay rate in Settings to see money amounts.</div>';
    h += '<div class="tp-hint">Estimate only — not a legal payslip. Overtime multipliers and the rate are yours to set.</div><div class="tp-hint">Allowances &amp; deductions</div>' + colHtml('payitems');
    return h;
  }
  function slip() { var p = payCalc(), L = ['Payslip estimate — ' + payMonth, S.set.name ? 'Name: ' + S.set.name : '', 'Days worked: ' + p.days, 'Regular hours: ' + Time.dur(p.reg, true), 'Overtime hours: ' + Time.dur(p.ot, true), 'Base pay: ' + money(p.base), 'Overtime pay: ' + money(p.otPay), 'Allowances: ' + money(p.al), 'Deductions: ' + money(p.de), 'Pension (your share): ' + money(p.pen), 'Income tax: ' + money(p.tax), 'Employer pension: ' + money(p.er), 'Gross: ' + money(p.gross), 'Net estimate: ' + money(p.net)]; return L.filter(Boolean).join('\n'); }

  function analytics() {
    var t = today(), days = [], i, h = ''; for (i = 29; i >= 0; i--) days.push(addDays(t, -i));
    var worked = 0, n = 0, late = 0, ot = 0, brk = 0, inMin = 0, onTime = 0, max = 1, bars = [];
    days.forEach(function (k) { var c = calc(k); if (c.n) { n++; worked += c.worked; brk += c.brk; ot += otMs(k, c); var d = new Date(c.first); inMin += d.getHours() * 60 + d.getMinutes(); if (lateMin(k, c)) late++; else onTime++; } max = Math.max(max, c.worked); bars.push([k, c.worked]); });
    var avgIn = n ? Math.round(inMin / n) : 0, lv = {}; (S.col.leave || []).forEach(function (r) { if (r.status === 'Approved') lv[r.type] = (lv[r.type] || 0) + leaveDays(r); });
    h += '<div class="tp-hint">Last 30 days</div><div class="hr-cards">' + card('Days worked', n) + card('Total hours', Time.dur(worked, true)) + card('Average / day', n ? Time.dur(worked / n, true) : '—') + card('Overtime', Time.dur(ot, true)) + card('Avg break / day', n ? Time.dur(brk / n, true) : '—') + card('Average clock-in', n ? h12(new Date(2000, 0, 1, Math.floor(avgIn / 60), avgIn % 60), false) : '—') + card('Punctuality', n ? Math.round(onTime / n * 100) + '%' : '—', late + ' late day(s)') + '</div>';
    h += '<div class="tp-hint">Hours per day (last 30 days)</div><div class="hr-bars">' + bars.map(function (b) { return '<i title="' + fmtDay(b[0]) + ': ' + Time.dur(b[1], true) + '" style="height:' + Math.max(2, Math.round(b[1] / max * 100)) + '%"></i>'; }).join('') + '</div>';
    h += '<div class="tp-hint">Leave taken</div>' + (Object.keys(lv).length ? Object.keys(lv).map(function (k) { return '<div class="hr-row"><span>' + esc(k) + '</span><b>' + lv[k] + ' days</b></div>'; }).join('') : '<div class="tp-none">No approved leave yet</div>');
    var wkly = []; for (i = 7; i >= 0; i--) { var ws = addDays(weekStart(t), -7 * i), tt = weekTotals(ws); wkly.push('<div class="hr-row"><span>Week of ' + fmtDay(ws) + '</span><b>' + Time.dur(tt.worked, true) + (tt.ot ? ' · OT ' + Time.dur(tt.ot, true) : '') + '</b></div>'); }
    h += '<div class="tp-hint">Weekly hours</div>' + wkly.join('');
    var P = S.col.directory || [], tn = 0, tc = 0; P.forEach(function (p) { if (p.joined) { tn += (Date.now() - dateOf(p.joined)) / (365.25 * DAY); tc++; } });
    var hr = S.col.hiring || [], cnt = {}; hr.forEach(function (x) { cnt[x.stage] = (cnt[x.stage] || 0) + 1; }); var hired = cnt.Hired || 0, ex = {}, et = 0; (S.col.expenses || []).forEach(function (e) { ex[e.category || 'Other'] = (ex[e.category || 'Other'] || 0) + (+e.amount || 0); et += +e.amount || 0; });
    var gl = S.col.goals || [], gd = gl.filter(function (g) { return g.status === 'Done'; }).length, lh = 0; (S.col.learning || []).forEach(function (l) { if (l.status === 'Completed') lh += +l.hours || 0; });
    var tk = 0; (S.col.tracker || []).forEach(function (e) { if (e.start > Date.now() - 30 * DAY) tk += (e.end || Date.now()) - e.start; });
    h += '<div class="tp-hint">People &amp; talent</div><div class="hr-cards">' + card('Headcount (directory)', P.length) + card('Average tenure', tc ? (tn / tc).toFixed(1) + ' yrs' : '—') + card('Candidates', hr.length, hired + ' hired' + (hr.length ? ' · ' + Math.round(hired / hr.length * 100) + '% conversion' : '')) + card('Goals done', gl.length ? gd + ' of ' + gl.length : '—') + card('Learning completed', lh + ' h') + card('Tracked time (30 d)', Time.dur(tk, true)) + card('Expenses total', money(et)) + '</div>';
    if (Object.keys(ex).length) h += '<div class="tp-hint">Expenses by category</div>' + Object.keys(ex).map(function (k) { return '<div class="hr-row"><span>' + esc(k) + '</span><b>' + money(ex[k]) + '</b></div>'; }).join('');
    return h;
  }
  function auditTab() { var h = '<div class="hr-bar"><button class="hr-b" data-a="acsv">CSV</button></div>'; if (!S.audit.length) return h + '<div class="tp-none">No changes recorded yet</div>'; return h + S.audit.slice(0, 300).map(function (a) { return '<div class="hr-row"><span>' + esc(a.what) + (a.why ? ' — <em>' + esc(a.why) + '</em>' : '') + '</span><b>' + esc(Time.full(a.at)) + '</b></div>'; }).join(''); }
  function settings() {
    var s = S.set, h = '<div class="tp-hint">Defaults follow common Maldives practice (Sun–Thu week, 8 h day, 48 h week, overtime ×1.25 / ×1.5, 30-min meal break after 5 h). Please verify against your own contract and the Employment Act.</div>';
    h += '<form id="hrSetF" class="hr-sf">';
    function f(l, n, v, t, ex) { return '<label class="hr-l"><span>' + l + '</span><input name="' + n + '" type="' + (t || 'text') + '" value="' + esc(v) + '"' + (t === 'number' ? ' step="any" inputmode="decimal"' : '') + (ex || '') + '></label>'; }
    h += f('Your name', 'name', s.name) + f('Joined (work anniversary)', 'joined', s.joined, 'date') + f('Default shift start', 'shiftStart', s.shiftStart, 'time') + f('Default shift end', 'shiftEnd', s.shiftEnd, 'time') + f('Late grace (minutes)', 'grace', s.grace, 'number') + f('Round paid time to nearest (min, 0 = exact)', 'round', s.round, 'number') + f('Round clock in/out to nearest (min, 0 = exact)', 'punchRound', s.punchRound, 'number') + f('Auto-deduct meal break (min, 0 = off)', 'autoBreakMin', s.autoBreakMin, 'number') + f('…if worked more than (hours) with no meal break', 'autoBreakAfterH', s.autoBreakAfterH, 'number') + f('Auto clock-out after (hours, 0 = off)', 'autoOutH', s.autoOutH, 'number') + f('Pension — your share %', 'pensionEmp', s.pensionEmp, 'number') + f('Pension — employer share %', 'pensionEr', s.pensionEr, 'number') + f('Income tax % (flat, your own number)', 'taxPct', s.taxPct, 'number') + f('Hours per day', 'dayH', s.dayH, 'number') + f('Hours per week', 'weekH', s.weekH, 'number') + f('Meal break reminder after (hours)', 'mealAfterH', s.mealAfterH, 'number') + f('Meal break length (min)', 'mealMin', s.mealMin, 'number') + f('Overtime ×  normal day', 'otNormal', s.otNormal, 'number') + f('Overtime ×  rest day / holiday', 'otRest', s.otRest, 'number') + f('Pay rate', 'rate', s.rate, 'number') + f('Currency', 'cur', s.cur);
    var fxv = fx(); h += '<div class="tp-hint">Fixed shift: when ticked, every second worked after the end time is overtime, whatever shift is set in Day End. ' + fxDetect() + '</div>';
    h += '<label class="hr-l hr-inl"><span>Fixed shift</span><input type="checkbox" name="fxOn"' + (fxv.on ? ' checked' : '') + '></label>' + f('Fixed shift start', 'fxS', fxv.s, 'time') + f('Fixed shift end (overtime starts)', 'fxE', fxv.e, 'time');
    h += '<label class="hr-l"><span>Rate is</span><select name="rateType"><option value="hour"' + (s.rateType === 'hour' ? ' selected' : '') + '>per hour</option><option value="month"' + (s.rateType === 'month' ? ' selected' : '') + '>per month</option></select></label>';
    h += '<div class="hr-l"><span>Work week</span><div class="hr-wk">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d, i) { return '<label><input type="checkbox" name="wd' + i + '"' + (s.week.indexOf(i) >= 0 ? ' checked' : '') + '>' + d + '</label>'; }).join('') + '</div></div>';
    h += '<label class="hr-l hr-inl"><span>Show seconds in times</span><input type="checkbox" name="sec"' + (s.sec ? ' checked' : '') + '></label><label class="hr-l hr-inl"><span>Meal-break &amp; overtime reminders</span><input type="checkbox" name="remind"' + (s.remind ? ' checked' : '') + '></label><label class="hr-l hr-inl"><span>Monthly leave accrual (days/12 per month)</span><input type="checkbox" name="accrue"' + (s.accrue ? ' checked' : '') + '></label><label class="hr-l hr-inl"><span>Stamp location on clock punches (asks permission)</span><input type="checkbox" name="geo"' + (s.geo ? ' checked' : '') + '></label><label class="hr-l hr-inl"><span>Overtime counts in pay only when approved</span><input type="checkbox" name="otApproval"' + (s.otApproval ? ' checked' : '') + '></label><div class="hr-acts"><button type="button" class="hr-b" data-a="notif">Enable browser reminders</button></div>';
    h += '<div class="tp-hint">Leave types: name · days per year · max days carried over</div>' + s.leaveTypes.map(function (t, i) { return '<div class="hr-lt"><input name="lt' + i + 'n" value="' + esc(t.name) + '"><input name="lt' + i + 'd" type="number" step="any" value="' + t.days + '" title="Days per year"><input name="lt' + i + 'c" type="number" step="any" value="' + (t.carry || 0) + '" title="Max days carried over to next year" placeholder="carry"><button type="button" class="hr-b" data-a="ltdel" data-i="' + i + '">✕</button></div>'; }).join('') + '<button type="button" class="hr-b" data-a="ltadd">+ Leave type</button>';
    h += '<div class="tp-ft"><button class="hr-b p" type="submit">Save settings</button></div></form>'; return h;
  }
  function fxDetect() {
    try { var D = JSON.parse(localStorage.getItem('dayEndReport_v6')).days, n = {}, best = '', bn = 0, tot = 0;
      Object.keys(D).forEach(function (k) { var d = D[k]; if (!d || !d.shiftStart) return; var x = d.shiftStart + '-' + (d.shiftEnd || ''); n[x] = (n[x] || 0) + 1; tot++; });
      Object.keys(n).forEach(function (x) { if (n[x] > bn) { bn = n[x]; best = x; } });
      if (!best) return ''; var p = best.split('-'); return 'Your Day End days mostly use ' + h12(new Date(2000, 0, 1, +p[0].slice(0, 2), +p[0].slice(3, 5)), false) + ' – ' + h12(new Date(2000, 0, 1, +p[1].slice(0, 2), +p[1].slice(3, 5)), false) + ' (' + bn + ' of ' + tot + ' days).';
    } catch (e) { return ''; }
  }
  function saveSettings() {
    var f = ov.querySelector('#hrSetF'); if (!f) return; var g = function (n) { return f.elements[n]; }, s = S.set, num = function (n, d) { var v = parseFloat(g(n).value); return isNaN(v) ? d : v; };
    s.name = g('name').value.trim(); s.joined = g('joined').value; s.shiftStart = g('shiftStart').value || s.shiftStart; s.shiftEnd = g('shiftEnd').value || s.shiftEnd; s.grace = num('grace', s.grace); s.round = num('round', 0); s.punchRound = num('punchRound', 0); s.autoBreakMin = num('autoBreakMin', 0); s.autoBreakAfterH = num('autoBreakAfterH', 5); s.autoOutH = num('autoOutH', 0); s.pensionEmp = num('pensionEmp', 0); s.pensionEr = num('pensionEr', 0); s.taxPct = num('taxPct', 0); s.dayH = num('dayH', s.dayH); s.weekH = num('weekH', s.weekH); s.mealAfterH = num('mealAfterH', s.mealAfterH); s.mealMin = num('mealMin', s.mealMin); s.otNormal = num('otNormal', s.otNormal); s.otRest = num('otRest', s.otRest); s.rate = num('rate', 0); s.cur = g('cur').value.trim() || 'MVR'; s.rateType = g('rateType').value;
    s.week = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return g('wd' + i).checked; }); if (!s.week.length) s.week = [0, 1, 2, 3, 4, 6]; s.weekSet = true; s.sec = g('sec').checked; s.fixed = { on: g('fxOn').checked, s: g('fxS').value || '09:00', e: g('fxE').value || '17:00' }; s.remind = g('remind').checked; s.accrue = g('accrue').checked; s.geo = g('geo').checked; s.otApproval = g('otApproval').checked;
    s.leaveTypes = s.leaveTypes.map(function (t, i) { var n = g('lt' + i + 'n'), d = g('lt' + i + 'd'); var cc = g('lt' + i + 'c'); return n ? { id: t.id, name: n.value.trim() || t.name, days: parseFloat(d.value) || 0, carry: cc ? parseFloat(cc.value) || 0 : (t.carry || 0) } : t; });
    audit('Settings changed', ''); save(); changed(); toast('Settings saved');
  }

  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), id = b.getAttribute('data-c'), rid = b.getAttribute('data-id');
    if ((a === 'sdoff' || a === 'sall' || a === 'sdrm') && schedClick(b)) return;
    if (r208Click(b, a)) return;
    if (/^slip/.test(a) && slipClick(b)) return;
    if (a === 'close') closeHR(); else if (a === 'menu') { try { window.hubNav.open(); } catch (x) {} } else if (a === 'pal') { try { window.hubPalette.toggle(b, e); } catch (x) {} } else if (a === 'thm') { try { var tt = document.getElementById('fDay').contentDocument.getElementById('themeToggle'); tt.click(); } catch (x) { var r0 = document.documentElement; r0.setAttribute('data-theme', r0.getAttribute('data-theme') === 'light' ? 'dark' : 'light'); } }
    else if (a === 'tabs') { var tm0 = ov.querySelector('.hr-tmenu'); if (tm0) tm0.remove(); else { var mm = document.createElement('div'); mm.className = 'hr-tmenu'; mm.innerHTML = TABS.map(function (t) { return '<button type="button" class="' + (t[0] === tab ? 'on' : '') + '" data-a="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join(''); ov.querySelector('.hr-tabw').appendChild(mm); } }
    else if (a === 'fillde') fillFromDayEnd(); else if (a === 'unfill') undoFill();
    else if (a === 'tab') { tab = b.getAttribute('data-t'); render(); } else if (a === 'clk') openClock();
    else if (a === 'cadd') colAdd(id); else if (a === 'cedit') colEdit(id, rid); else if (a === 'cdel') { if (window.hubLib && hubLib.ask) hubLib.ask('Delete this item?', function () { colDel(id, rid); }); else colDel(id, rid); } else if (a === 'ccsv') colCsv(id);
    else if (a === 'ctog') { var r = (S.col[id] || []).filter(function (x) { return x.id === rid; })[0]; if (r) { var ck = C[id].check; r[ck] = b.checked; if (id === 'policies' && b.checked && !r.ackOn) r.ackOn = today(); audit((b.checked ? 'Ticked ' : 'Unticked ') + C[id].label + ': ' + (r[C[id].ttl] || ''), ''); save(); render(); } }
    else if (a === 'trkstart') { var pe = ov.querySelector('#hrTrkP'), te = ov.querySelector('#hrTrkT'); S.timer = { start: Date.now(), project: pe ? pe.value : '', task: te ? te.value.trim() : '' }; audit('Timer started ' + (S.timer.project || ''), ''); save(); render(); }
    else if (a === 'trkstop') { var T = S.timer; if (T) { (S.col.tracker = S.col.tracker || []).push({ id: uid(), at: Date.now(), project: T.project, task: T.task, start: T.start, end: Date.now() }); S.timer = null; audit('Timer stopped ' + (T.project || ''), ''); save(); render(); toast('Time saved'); } }
    else if (a === 'tedit') trkEdit(rid); else if (a === 'attach') attach(rid); else if (a === 'openf') openFile(rid); else if (a === 'rmf') rmFile(rid); else if (a === 'sign') signPolicy(rid); else if (a === 'respond') respond(rid); else if (a === 'tpl') loadTpl(b.getAttribute('data-t'));
    else if (a === 'ly') { lyear += +b.getAttribute('data-d'); render(); } else if (a === 'ics') exportIcs(); else if (a === 'notif') askNotif(); else if (a === 'cm') { var d = new Date(+cal.slice(0, 4), +cal.slice(5) - 1 + (+b.getAttribute('data-d')), 1); cal = keyOf(d).slice(0, 7); render(); }
    else if (a === 'wm') { wk = addDays(wk, +b.getAttribute('data-d')); render(); } else if (a === 'pm') { var d2 = new Date(+payMonth.slice(0, 4), +payMonth.slice(5) - 1 + (+b.getAttribute('data-d')), 1); payMonth = keyOf(d2).slice(0, 7); render(); }
    else if (a === 'day') { var dk = b.getAttribute('data-k'); if (b.classList.contains('ab') || b.classList.contains('ms')) dayTimes(dk); else daySheet(dk); } else if (a === 'dtimes') dayTimes(b.getAttribute('data-k')); else if (a === 'addp') addPunch(b.getAttribute('data-k')); else if (a === 'fix') { e.preventDefault(); fixMissed(b.getAttribute('data-k')); }
    else if (a === 'tcsv') { var w = weekKeys(wk), rows = [['Date', 'Clock in', 'Clock out', 'Breaks', 'Worked', 'Overtime']]; w.forEach(function (k) { var c = calc(k); rows.push([k, c.first ? Time.t(c.first) : '', c.last ? Time.t(c.last) : '', Time.dur(c.brk, true), Time.dur(c.worked, true), Time.dur(otMs(k, c), true)]); }); dl('timesheet-' + w[0] + '.csv', csvOf(rows)); }
    else if (a === 'tcopy') { try { hubLib.copy(tsText()); } catch (x) {} toast('Timesheet copied'); }
    else if (a === 'tsub' || a === 'tapp' || a === 'tdraft') { var ws = weekStart(wk); S.ts[ws] = { st: a === 'tsub' ? 'submitted' : a === 'tapp' ? 'approved' : 'draft', at: Date.now() }; audit('Timesheet ' + ws + ' → ' + S.ts[ws].st, ''); save(); render(); }
    else if (a === 'pslip') { try { hubLib.copy(slip()); } catch (x) {} toast('Payslip copied'); } else if (a === 'pdl') { try { hubLib.download('payslip-' + payMonth + '.txt', slip(), 'text/plain'); } catch (x) {} }
    else if (a === 'phtml') { var pp = payCalc(), rowsH = [['Days worked', pp.days], ['Regular hours', Time.dur(pp.reg, true)], ['Overtime hours', Time.dur(pp.ot, true)], ['Base pay', money(pp.base)], ['Overtime pay', money(pp.otPay)], ['Allowances', money(pp.al)], ['Deductions', money(pp.de)], ['Pension (your share)', money(pp.pen)], ['Income tax', money(pp.tax)], ['Gross', money(pp.gross)], ['Net estimate', money(pp.net)]]; try { hubLib.download('payslip-' + payMonth + '.html', '<!doctype html><meta charset="utf-8"><title>Payslip ' + payMonth + '</title><style>body{font:15px system-ui;max-width:560px;margin:30px auto}td{padding:6px 10px;border-bottom:1px solid #ddd}td+td{text-align:right}</style><h2>Payslip estimate — ' + payMonth + '</h2><p>' + esc(S.set.name) + '</p><table width="100%">' + rowsH.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table><p style="color:#777;font-size:12px">Estimate only. Generated ' + esc(Time.full(Date.now())) + '. Open and use Print → Save as PDF.</p>', 'text/html'); } catch (x) {} }
    else if (a === 'pbank') { var pb = payCalc(); dl('bank-transfer-' + payMonth + '.csv', csvOf([['Name', 'Month', 'Currency', 'Net amount'], [S.set.name || 'Me', payMonth, S.set.cur, Math.round(pb.net * 100) / 100]])); }
    else if (a === 'acsv') { var ar = [['When', 'What', 'Reason']]; S.audit.forEach(function (x) { ar.push([Time.full(x.at), x.what, x.why]); }); dl('hr-audit.csv', csvOf(ar)); }
    else if (a === 'ltdel') { S.set.leaveTypes.splice(+b.getAttribute('data-i'), 1); save(); render(); } else if (a === 'ltadd') { saveSettings(); S.set.leaveTypes.push({ id: uid(), name: 'New leave type', days: 0 }); save(); render(); }
  }
  document.addEventListener('submit', function (e) { if (e.target && e.target.id === 'hrSetF') { e.preventDefault(); saveSettings(); } });

  function lastBy(key) { var o = {}; (S.punches[key] || []).slice().sort(function (x, y) { return x.at - y.at; }).forEach(function (p) { o[p.k] = p; }); return o; }
  function adjust(key, id, ms, why) {
    if (lockedWeek(key)) { toast('This week is locked'); return false; }
    var a = S.punches[key] || [];
    // R184: a time that would put the punches out of order (e.g. Break after Back) is refused with a clear message
    var seq = function (arr) { return arr.slice().sort(function (x, y) { return x.at - y.at || 0; }).map(function (x) { return x.id; }).join(); };
    var cp = a.map(function (x) { return x.id === id ? { id: x.id, at: ms } : { id: x.id, at: x.at }; });
    var tgt = a.filter(function (x) { return x.id === id; })[0];
    if (tgt && seq(cp) !== seq(a.map(function (x) { return { id: x.id, at: x.at }; }))) { var nm = { in: 'Clock in', bs: 'Break', be: 'Back', out: 'Clock out' }; toast(nm[tgt.k] + ' at ' + Time.t(ms) + ' would be out of order with the other times of the day. Check AM / PM.'); return false; }
    for (var i = 0; i < a.length; i++) if (a[i].id === id) { audit('Adjusted ' + a[i].k + ' ' + key + ': ' + Time.t(a[i].at) + ' → ' + Time.t(ms), why || 'Adjusted in Day End'); a[i].at = ms; a[i].ed = 1; save(); changed(); toast('Time adjusted to ' + Time.t(ms)); return true; }
    return false;
  }
  function icsDate(k) { return k.replace(/-/g, ''); }
  function exportIcs() {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Abi CRM//HR//EN'], y = new Date().getFullYear();
    function ev(k, e, name) { L.push('BEGIN:VEVENT', 'UID:' + uid() + '@abi', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + icsDate(k), 'DTEND;VALUE=DATE:' + icsDate(addDays(e || k, 1)), 'SUMMARY:' + name.replace(/[,;\n]/g, ' '), 'END:VEVENT'); }
    HOL.forEach(function (h) { ev(y + '-' + h[0], null, h[1]); }); (S.col.holidays || []).forEach(function (h) { if (h.date) ev(h.date, null, h.name || 'Holiday'); });
    (S.col.leave || []).forEach(function (r) { if (r.from && r.status !== 'Rejected' && r.status !== 'Cancelled') ev(r.from, r.to || r.from, 'Leave: ' + r.type + ' (' + r.status + ')'); });
    (S.col.shifts || []).forEach(function (r) { if (r.date) ev(r.date, null, 'Shift: ' + (r.shift || '') + ' ' + (r.start || '') + '-' + (r.end || '')); });
    L.push('END:VCALENDAR'); try { hubLib.download('hr-calendar.ics', L.join('\r\n'), 'text/calendar'); } catch (e) {}
  }
  function askNotif() { try { Notification.requestPermission().then(function (p) { toast(p === 'granted' ? 'Browser reminders enabled' : 'Browser reminders not allowed'); }); } catch (e) { toast('This browser does not support notifications'); } }
  function reminders() {
    try {
      var t = today(), last = localStorage.getItem('hub_hr_remind'); if (last === t) return; var items = upcoming().filter(function (x) { return x.at <= addDays(t, 3); }).map(function (x) { return x.t + ' (' + x.d + ')'; });
      var mk = missedKeys(); if (mk.length) items.unshift('Missing clock-out on ' + mk.map(fmtDay).join(', '));
      if (!items.length) return; localStorage.setItem('hub_hr_remind', t); toast('HR reminders: ' + items.slice(0, 3).join(' · ') + (items.length > 3 ? ' · +' + (items.length - 3) + ' more' : ''));
      if (window.Notification && Notification.permission === 'granted') new Notification('HR reminders', { body: items.slice(0, 4).join('\n') });
    } catch (e) {}
  }
  // ---------- public API ----------
  window.hubHR = {
    fillDeDays: deDays, fillDe: fillFromDayEnd, undoFill: undoFill, tabs: function () { return TABS.map(function (t) { return [t[0], t[1]]; }); }, lastBy: lastBy, delQuick: delPunchQuick, actAt: actAt, pick: pickTime, adjust: adjust, act: act, status: status, calc: calc, dayLines: dayLines, dayCells: dayCells, openClock: openClock, open: openHR, close: closeHR, on: function (f) { listeners.push(f); }, time: Time,
    // Round 105: helpers for the nudges (forgotten days, fill with the shift times)
    shiftOf: function (k) { return setFor(k); }, weekGap: weekGap, weekKeys: weekKeys,
    isWork: function (k) { return isWork(k) && !leaveOn(k) && !holiday(k); },
    forgotten: function (max) { var g = [], t = today(), gi; for (gi = 1; gi <= 45 && g.length < (max || 12); gi++) { var gk = addDays(t, -gi); if (gk < (S.set.joined || '0000')) break; if (!calc(gk).n && isWork(gk) && !leaveOn(gk) && !holiday(gk)) g.push(gk); } return g; },
    fillShift: function (keys, onlyIn) { var n = 0, ms = function (k, t) { var q = String(t || '').split(':'); if (q.length < 2) return 0; var d = dateOf(k); d.setHours(+q[0], +q[1], 0, 0); return d.getTime(); };
      (keys || []).forEach(function (k) { if (lockedWeek(k) || (S.punches[k] || []).length) return; var sf = setFor(k), a = ms(k, sf.s), b = ms(k, sf.e); if (!a) return; var arr = S.punches[k] = []; arr.push({ id: uid(), k: 'in', at: a, ed: 1, n: 'Filled with the shift time' }); if (b && !onlyIn && b > a) arr.push({ id: uid(), k: 'out', at: b, ed: 1, n: 'Filled with the shift time' }); audit('Filled ' + k + ' with the shift times', 'Suggested by the app, accepted by you'); n++; });
      if (n) { save(); changed(); } return n; },
    usualDays: usualDays, fixed: fx, overtime: function (k) { try { var c = calc(k); return c.n ? otMs(k, c) : 0; } catch (e) { return 0; } },
    state: function () { return S; }, today: today, chip: function () { return window.__hrChip || { text: 'Clock in', state: 'out' }; }
  };
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'HR & Time', icon: '👥', fn: function () { openHR(); } });
  window.hubToolsItems.push({ label: 'Time clock', icon: '⏱', fn: openClock });
  // keyboard: G then R = HR & Time, G then K = time clock
  var gk = 0; document.addEventListener('keydown', function (e) {
    var t = e.target, tag = t && t.tagName; if (e.ctrlKey || e.metaKey || e.altKey || (t && (t.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'))) return;
    var k = (e.key || '').toLowerCase(); if (k === 'g') { gk = Date.now(); return; }
    if (Date.now() - gk < 1500 && (k === 'r' || k === 'k')) { gk = 0; e.preventDefault(); if (k === 'r') openHR(); else openClock(); }
  });
  mountChip(); startTick(); setTimeout(reminders, 4000); setTimeout(migrateFiles, 2500); setInterval(reminders, 3600000);
})();

// ===== Round 34: delete with two taps (first tap arms "Sure?", second tap deletes; no pop-up) – clock entries, day-sheet entries, list items =====
(function () {
  'use strict';
  if (window.__hrTwoTap) return; window.__hrTwoTap = true;
  var armed = null, T = 0, orig = '';
  function disarm() { if (armed) { armed.classList.remove('armed'); armed.textContent = orig; armed = null; } clearTimeout(T); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.hr-pdq,[data-a=pdel],[data-a=cdel],[data-a=slipdel],[data-a=sdrm]');
    if (!b || !b.closest('#hrOv,.hr-fm,#hrSheet,.hr-sh')) { if (armed) disarm(); return; }
    if (armed === b) {
      var isPdq = b.classList.contains('hr-pdq'), isPdel = b.getAttribute('data-a') === 'pdel'; disarm();
      if (isPdq) { e.stopImmediatePropagation(); e.preventDefault(); try { window.hubHR.delQuick(b.getAttribute('data-k'), b.getAttribute('data-id')); } catch (x) {} return; }
      if (isPdel) { e.stopImmediatePropagation(); e.preventDefault(); var fm = b.closest('.hr-fm'); try { window.hubHR.delQuick(b.getAttribute('data-k'), b.getAttribute('data-id')); } catch (x) {} if (fm) fm.remove(); return; }
      var L = window.hubLib, o = L && L.ask; if (L && o) { L.ask = function (t, cb) { cb(); }; setTimeout(function () { L.ask = o; }, 0); }   // list item: skip the pop-up, delete straight away
      return;
    }
    e.stopImmediatePropagation(); e.preventDefault();
    disarm(); armed = b; orig = b.textContent; b.classList.add('armed'); b.textContent = 'Sure? Tap again'; T = setTimeout(disarm, 3200);
  }, true);
  document.addEventListener('dblclick', function (e) { if (e.target.closest && e.target.closest('.hr-pdq')) e.stopImmediatePropagation(); }, true);
})();
