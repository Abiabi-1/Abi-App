// ===== R215: Day End desktop - "Needs you" strip, hour chart, customize layout (desktop only, only adds) =====
(function () {
  'use strict';
  if (window.__r215) return; window.__r215 = 1;
  var SK = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'], LAY = 'hub_r215_layout', MODE = 'hub_r215_mode';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hrsOn() { return document.documentElement.classList.contains('r191-hrs'); }
  function phone() { var h = document.documentElement; return h.classList.contains('r191d') || h.classList.contains('r128-ph'); }
  function st() { try { return state; } catch (e) { return null; } }
  function sel() { try { return selDay; } catch (e) { return ''; } }
  function lab(hk) { try { return fmt12(hk); } catch (e) { return hk; } }
  function hasLink(s) { return /^(https?:\/\/|www\.)\S+/i.test(String(s || '').trim()); }
  function dayOff() { try { return !!(parent && parent.hubOff && parent.hubOff.isOff(sel())); } catch (e) { return false; } }
  function hours() { var o = []; document.querySelectorAll('#blocks .hour-block[data-hk]').forEach(function (b) { o.push(b.getAttribute('data-hk')); }); return o; }
  function ents(hk) { var d = st(), h = d && d.hours && d.hours[hk] || {}, o = []; SK.forEach(function (k) { (h[k] || []).forEach(function (e) { o.push({ k: k, e: e }); }); }); return o; }

  // ---------- data for the two cards ----------
  function scan() {
    var hs = hours(), r = { nolink: [], nostage: [], tk: [], empty: [], per: {}, tper: {}, hs: hs };
    hs.forEach(function (hk) {
      var L = ents(hk); r.per[hk] = L.length; r.tper[hk] = L.filter(function (x) { return x.k === 'tickets'; }).length;
      L.forEach(function (x) {
        var e = x.e; if (!e || typeof e !== 'object') return;
        var deal = String(e.deal || '').trim(); if (!deal) return;
        if (!hasLink(e.number)) r.nolink.push(hk); else if (!String(e.stage || '').trim()) r.nostage.push(hk);
      });
    });
    try { var all = window.__r181 && window.__r181.all ? window.__r181.all() : {}; Object.keys(all).forEach(function (id) { var t = all[id]; if (t && (t.st === 'open' || t.st === 'paused') && t.home === sel()) r.tk.push(t); }); } catch (e) {}
    var now = new Date(), today = sel() === (function () { var p = function (n) { return n < 10 ? '0' + n : '' + n; }; return now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate()); })();
    if (today && !dayOff()) { var cur = now.getHours() * 60 + now.getMinutes(); hs.forEach(function (hk) { var m = parseInt(hk, 10) * 60; if (m + 60 <= cur && !r.per[hk]) r.empty.push(hk); }); }
    return r;
  }
  function openHour(hk) {
    var b = $('#blocks .hour-block[data-hk="' + hk + '"]'); if (!b) return;
    if (!b.classList.contains('open')) { var h = $('.hour-head', b); if (h) h.click(); }
    setTimeout(function () { try { b.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { b.scrollIntoView(); } }, 40);
  }

  // ---------- cards ----------
  function mk(id, cls, after) {
    var el = document.getElementById(id); if (el) return el;
    el = document.createElement('div'); el.id = id; el.className = 'r215-card ' + cls; var a = $(after); if (!a || !a.parentNode) return null; a.parentNode.insertBefore(el, a.nextSibling); return el;
  }
  function drawNeeds(r) {
    var el = mk('r215Needs', 'r215-needs', '.shift-card'); if (!el) return;
    var L = [];
    if (r.nolink.length) L.push(['link', r.nolink[0], r.nolink.length + (r.nolink.length === 1 ? ' deal has' : ' deals have') + ' no HubSpot link']);
    if (r.nostage.length) L.push(['stage', r.nostage[0], r.nostage.length + (r.nostage.length === 1 ? ' deal has' : ' deals have') + ' no stage']);
    if (r.tk.length) L.push(['tk', '', r.tk.length + (r.tk.length === 1 ? ' ticket is' : ' tickets are') + ' still ' + (r.tk.some(function (t) { return t.st === 'open'; }) ? 'running' : 'paused')]);
    if (r.empty.length) L.push(['empty', r.empty[0], r.empty.length + (r.empty.length === 1 ? ' hour' : ' hours') + ' over with no entry (' + r.empty.slice(0, 3).map(lab).join(', ') + (r.empty.length > 3 ? '…' : '') + ')']);
    var h = '<div class="r215-h">Needs you' + (L.length ? '<span class="r215-n">' + L.length + '</span>' : '') + '</div>';
    h += L.length ? '<div class="r215-list">' + L.map(function (x) { return '<button type="button" class="r215-row" data-k="' + x[0] + '" data-hk="' + esc(x[1]) + '"><span class="r215-dot"></span><span>' + esc(x[2]) + '</span><span class="r215-go">Go</span></button>'; }).join('') + '</div>' : '<div class="r215-ok">All clear</div>';
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  // ---- R251: stacked colours, usual line, shift awareness, goal line, week heat map ----
  var GOAL = 'hub_r215_goal', USL = 'hub_r215_usual', COL = { tasks: '74,222,128', calls: 'var(--t1-rgb,239,51,64)', whatsapp: '251,191,36', tickets: '167,139,250', other: '236,72,153' }, NM = { tasks: 'Tasks', calls: 'Calls', whatsapp: 'WhatsApp', tickets: 'Tickets', other: 'Other' };
  function dayObj(k) { try { return days[k]; } catch (e) { return null; } }
  function tkN(o, hk) { var n = o.tickets; try { if (!n && window.__r181 && window.__r181.mins && window.__r181.mins(sel(), hk) >= 15) n = 1; } catch (e) {} return n; }   // R264: 15+ min of ticket time in the hour counts as 1
  function per(d, hk) { var h = d && d.hours && d.hours[hk] || {}, o = { t: 0 }; SK.forEach(function (k) { var n = (h[k] || []).length; o[k] = n; o.t += n; }); return o; }
  function dayTot(d) { var t = 0; if (d && d.hours) Object.keys(d.hours).forEach(function (hk) { t += per(d, hk).t; }); return t; }
  function wd(k) { return new Date(k + 'T12:00:00').getDay(); }
  function getGoal() { try { var g = parseInt(localStorage.getItem(GOAL), 10); return isNaN(g) ? 1 : Math.max(0, Math.min(99, g)); } catch (e) { return 1; } }
  // the usual count for one hour = average of the last 4 earlier days with the same weekday that had entries
  function usualMap(hs, tm) {
    var out = {}, sd = sel(), all = []; try { all = Object.keys(days).filter(function (k) { return k < sd && /^\d{4}-\d{2}-\d{2}$/.test(k) && wd(k) === wd(sd) && dayTot(days[k]) > 0; }).sort().slice(-4); } catch (e) {}
    hs.forEach(function (hk) { if (!all.length) { out[hk] = null; return; } var t = 0; all.forEach(function (k) { var o = per(days[k], hk); t += tm ? o.tickets : o.t; }); out[hk] = t / all.length; });
    out.__n = all.length; return out;
  }
  function inShift(hk, d) { var a = parseInt(String(d && d.shiftStart || '09:00'), 10), b = String(d && d.shiftEnd || '17:00'), e = parseInt(b, 10) + (/:00$/.test(b) ? 0 : 1); if (e <= a) e += 24; var h = parseInt(hk, 10); return (h >= a && h < e) || (h + 24 >= a && h + 24 < e); }
  function dn(k) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][k]; }
  function drawWeek(el, r) {
    var cut = new Date(); cut.setDate(cut.getDate() - 56); var ck = cut.getFullYear() + '-' + ('0' + (cut.getMonth() + 1)).slice(-2) + '-' + ('0' + cut.getDate()).slice(-2);
    var sum = {}, cnt = {}, mx = 0, best = null, ks = []; try { ks = Object.keys(days); } catch (e) {}
    ks.forEach(function (k) { if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < ck || dayTot(days[k]) === 0) return; var w = wd(k); cnt[w] = (cnt[w] || 0) + 1; r.hs.forEach(function (hk) { sum[w + '|' + hk] = (sum[w + '|' + hk] || 0) + per(days[k], hk).t; }); });
    var AV = {}; [1, 2, 3, 4, 5, 6, 0].forEach(function (w) { r.hs.forEach(function (hk) { var a = cnt[w] ? (sum[w + '|' + hk] || 0) / cnt[w] : 0; AV[w + '|' + hk] = a; if (a > mx) { mx = a; best = [w, hk, a]; } }); });
    var tw = new Date().getDay(), td = dayObj(todayStr());
    var h = '<div class="r215-h">Entries by hour<span class="r215-info" data-def="Hover a cell for details"></span><span class="r215-seg">' + segBtns('wk') + '</span></div><div class="r215-wk" style="grid-template-columns:38px repeat(' + r.hs.length + ',1fr)"><span></span>';
    r.hs.forEach(function (hk, i) { h += '<em>' + (i % 3 === 0 ? esc(lab(hk).replace(/m$/, '')) : '') + '</em>'; });
    [1, 2, 3, 4, 5, 6, 0].forEach(function (w) {
      h += '<b' + (w === tw ? ' class="tr"' : '') + '>' + dn(w) + '</b>';
      r.hs.forEach(function (hk) { var a = AV[w + '|' + hk], q = mx ? a / mx : 0, lv = !a ? 0 : q < .34 ? 1 : q < .67 ? 2 : 3, f = Math.round(a * 10) / 10, isB = best && best[0] === w && best[1] === hk, tn = Math.round(a * 10) / 10;
        h += '<i class="r215-hc l' + lv + (isB ? ' bst' : '') + '" data-tt="' + esc('<b>' + dn(w) + ' ' + lab(hk) + '</b><br>Average ' + f + (cnt[w] ? ' (' + cnt[w] + (cnt[w] === 1 ? ' day' : ' days') + ')' : ' (no days)') + (w === tw && td ? '<br>Today ' + per(td, hk).t : '')) + '">' + (tn ? tn : '') + '</i>'; });
    });
    h += '</div><div class="r215-ft"><span class="r215-mut">' + (best ? 'Best: ' + dn(best[0]) + ' ' + esc(lab(best[1])) + ' (average ' + (Math.round(best[2] * 10) / 10) + ')' : 'No data yet') + '</span><span class="r215-mut">Last 8 weeks · numbers = average entries</span></div>';
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  function segBtns(m) { return [['all', 'Count'], ['tk', 'Tickets'], ['wk', 'Week']].map(function (x) { return '<button type="button" data-m="' + x[0] + '"' + (m === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join(''); }
  // R270: phone Hours page = roomy rows (shift hours + hours with entries); everything else about the chart is unchanged
  function phHours(r) { var d = st() || {}, keep = r.hs.filter(function (hk) { return inShift(hk, d) || per(d, hk).t > 0; }), o = {}; for (var k in r) o[k] = r[k]; o.hs = keep.length ? keep : r.hs; o.hid = r.hs.length - o.hs.length; return o; }
  function drawRows(el, r, m) {
    var tm = m === 'tk', d = st() || {}, goal = tm ? Math.max(1, getGoal()) : getGoal(), mx = Math.max(1, goal), cur = new Date().getHours(), isToday = sel() === todayStr(), off = dayOff(), P = {}, tot = 0, met = 0, sh = 0, best = null, sk = window.__r270sel || '';
    r.hs.forEach(function (hk) { P[hk] = per(d, hk); var n = tm ? tkN(P[hk], hk) : P[hk].t; if (n > mx) mx = n; });
    var rows = '';
    r.hs.forEach(function (hk) {
      var o = P[hk], n = tm ? tkN(o, hk) : o.t, ins = inShift(hk, d), hr = parseInt(hk, 10), past = !isToday || hr < cur, hit = (goal > 0 && n >= goal) || !!tkN(o, hk), miss = ins && !n && past && !off;
      tot += n; if (ins) { sh++; if (hit) met++; } if (n && (!best || n > best.n)) best = { n: n, hk: hk };
      var tk = tkN(o, hk), gp = goal > 0 ? Math.round(goal / mx * 100) : 0;
      var tt = '<b>' + esc(lab(hk)) + '</b> · ' + n + (n === 1 ? ' entry' : ' entries');
      rows += '<button type="button" class="r270-row' + (n ? '' : ' z') + (hr === cur && isToday ? ' now' : '') + (ins ? '' : ' out') + (ins && isToday && hr > cur && !n ? ' fut' : '') + (miss ? ' miss' : '') + (hit && ins ? ' hit' : '') + (sk === hk ? ' sel' : '') + '" data-hk="' + hk + '" data-tt="' + esc(tt) + '"><em>' + esc(lab(hk).replace(/m$/, '')) + '</em><span class="r270-trk">' + (tk ? '<s class="r270-tg" style="width:' + Math.max(4, gp) + '%"></s>' : '') + '<span class="r270-fill" style="width:' + (n ? Math.max(4, Math.round(n / mx * 100)) : 0) + '%"></span>' + (goal > 0 ? '<s class="r270-gl" style="left:' + gp + '%"></s>' : '') + '</span><b>' + (n || '·') + '</b></button>';
      if (sk === hk) {
        var chips = ''; (tm ? ['tickets'] : SK).forEach(function (k) { if (o[k]) chips += '<span class="r270-ch"><i style="background:rgb(' + COL[k] + ');box-shadow:0 0 6px rgb(' + COL[k] + ')"></i>' + NM[k] + ' <b>' + o[k] + '</b></span>'; });
        rows += '<div class="r270-det">' + (chips || '<span class="r270-mut">No entries in this hour</span>') + (goal > 0 ? '<span class="r270-mut">Goal ' + goal + (hit ? ' – met' : '') + '</span>' : '') + (tk ? '<span class="r270-mut">Ticket hour – counts as goal</span>' : '') + '<button type="button" class="r270-open" data-r270log="' + hk + '">Open this hour in the log</button></div>';
      }
    });
    if (r.hid) rows += '<div class="r270-more">Other hours · no entries</div>';
    var h = '<div class="r215-h">Entries by hour<span class="r215-seg">' + segBtns(m) + '</span></div><div class="r270-tiles"><div><span>Total</span><b>' + tot + '</b></div><div><span>Best hour</span><b>' + (best ? esc(lab(best.hk).replace(/m$/, '')) : '–') + '</b><small>' + (best ? best.n : '') + '</small></div><div><span>Goals hit</span><b>' + (goal > 0 ? met + '<small>/' + sh + '</small>' : '–') + '</b></div></div><div class="r270-rows">' + rows + '</div>';
    h += '<div class="r215-ft"><span class="r215-gb">Goal <button type="button" data-g="-1" aria-label="Lower goal">−</button><b>' + (goal || 'off') + '</b><button type="button" data-g="1" aria-label="Raise goal">+</button></span></div>';
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  function drawChart(r) {
    var el = mk('r215Chart', 'r215-chart', '.shift-card'); if (!el) return;
    var m = 'all'; try { var sv = localStorage.getItem(MODE); m = sv === 'tk' || sv === 'wk' ? sv : 'all'; } catch (e) {}
    var ph = hrsOn(); if (m === 'wk') { drawWeek(el, ph ? phHours(r) : r); return; }
    if (ph) { drawRows(el, phHours(r), m); return; }
    var tm = m === 'tk', d = st() || {}, goal = tm ? Math.max(1, getGoal()) : getGoal(), um = usualMap(r.hs, tm), mx = Math.max(1, goal), cur = new Date().getHours(), isToday = sel() === todayStr(), off = dayOff();
    var P = {}; r.hs.forEach(function (hk) { P[hk] = per(d, hk); var n = tm ? tkN(P[hk], hk) : P[hk].t; if (n > mx) mx = n; if (um[hk] != null && um[hk] > mx) mx = um[hk]; });
    var h = '<div class="r215-h">Entries by hour<span class="r215-info" data-def="@@DEF@@"></span><span class="r215-seg">' + segBtns(m) + '</span></div><div class="r215-bars">', met = 0, sh = 0, tot = 0;
    r.hs.forEach(function (hk) {
      var o = P[hk], n = tm ? tkN(o, hk) : o.t, ins = inShift(hk, d), hr = parseInt(hk, 10), past = !isToday || hr < cur, hit = (goal > 0 && n >= goal) || !!tkN(o, hk);
      tot += n; if (ins) { sh++; if (hit) met++; }
      var miss = ins && !n && past && !off && (!isToday || hr < cur);
      var u = um[hk], uh = u == null || !u ? '' : '<s class="r215-us" style="height:' + Math.max(3, Math.round(u / mx * 100)) + '%"></s>', gl = goal > 0 ? '<s class="r215-gl" style="bottom:' + Math.round(goal / mx * 100) + '%"></s>' : '';
      var seg = ''; (tm ? ['tickets'] : SK).forEach(function (k) { if (o[k]) seg += '<u class="r215-sg" style="flex:' + o[k] + ' 1 0;--c:' + COL[k] + '"></u>'; });
      var tt = '<b>' + esc(lab(hk)) + '</b> · ' + n + (n === 1 ? ' entry' : ' entries'); (tm ? ['tickets'] : SK).forEach(function (k) { if (o[k]) tt += '<br><span class="r215-d" style="background:rgb(' + COL[k] + ')"></span>' + NM[k] + ' ' + o[k]; });
      if (u != null) { var df = Math.round((n - u) * 10) / 10; tt += '<br>Usual ' + (Math.round(u * 10) / 10) + ' · today ' + n + ' (' + (df > 0 ? '+' : '') + df + ')'; } if (tkN(o, hk)) tt += '<br>Ticket hour – counts as goal'; if (goal > 0) tt += '<br>Goal ' + goal + (hit ? ' – met' : ''); if (!ins) tt += '<br>Outside shift'; else if (miss) tt += '<br>No entry this hour'; else if (isToday && hr > cur && !n) tt += '<br>Not reached yet';
      h += '<button type="button" class="r215-bar' + (n ? '' : ' z') + (hr === cur && isToday ? ' now' : '') + (ins ? '' : ' out') + (ins && isToday && hr > cur && !n ? ' fut' : '') + (miss ? ' miss' : '') + (hit && ins ? ' hit' : '') + '" style="background:transparent" data-hk="' + hk + '" data-tt="' + esc(tt) + '"><span class="r215-v">' + (n || '') + '</span><span class="r215-pl">' + gl + uh + (tkN(o, hk) ? '<s class="r215-tg" style="height:' + Math.max(6, Math.round(Math.max(1, goal) / mx * 100)) + '%"></s>' : '') + '<span class="r215-stk" style="height:' + (n ? Math.max(8, Math.round(n / mx * 100)) : 2) + '%">' + seg + '</span></span><em>' + esc(lab(hk).replace(/m$/, '')) + '</em></button>';
    });
    h = h.replace('@@DEF@@', esc(tot + (tot === 1 ? ' entry' : ' entries') + (isToday ? ' today' : ' on this day') + ' · hover a bar for details'));
    var su = false; try { su = localStorage.getItem(USL) === '1'; } catch (e) {} el.classList.toggle('r215-showu', su);
    h += '</div><div class="r215-ft"><span class="r215-gb">Goal <button type="button" data-g="-1" aria-label="Lower goal">−</button><b>' + (goal || 'off') + '</b><button type="button" data-g="1" aria-label="Raise goal">+</button>' + (goal > 0 && sh ? '<span class="r215-mut">met in ' + met + ' of ' + sh + '</span>' : '') + '</span><button type="button" class="r215-ub' + (su ? ' on' : '') + '" data-u="1">Show usual' + (um.__n ? ' (' + um.__n + 'd)' : '') + '</button></div>';
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  function todayStr() { var n = new Date(), p = function (x) { return x < 10 ? '0' + x : '' + x; }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()); }

  // ---------- layout ----------
  var PANELS = [['day', '.day-card', 'Day and date'], ['shift', '.shift-card', 'Shift'], ['chart', '#r215Chart', 'Hour chart'], ['hours', '#blocks', 'Hours'], ['stats', '#statsCard', 'Deal Stage Breakdown'], ['final', '#r215Final', 'Final Report'], ['period', '#periodCard', 'Period report']];
  function lay() { try { var o = JSON.parse(localStorage.getItem(LAY) || 'null'); if (o && Array.isArray(o.order)) return o; } catch (e) {} return null; }
  function saveLay(o) { try { if (o) localStorage.setItem(LAY, JSON.stringify(o)); else localStorage.removeItem(LAY); } catch (e) {} }
  function tagFinal() { var p = document.getElementById('reportPreview'); var c = p && p.closest('.report-card'); if (c && !c.id) c.id = 'r215Final'; }
  function applyLay() {
    var w = $('.wrap'); if (!w) return; tagFinal(); var o = lay(), on = !!o && !phone();
    w.classList.toggle('r215-lay', on);
    PANELS.forEach(function (p, i) { var e = $(p[1]); if (!e) return; if (!on) { e.style.removeProperty('order'); e.classList.remove('r215-hide'); return; } var ix = o.order.indexOf(p[0]); e.style.order = String((ix < 0 ? 50 + i : ix) + 2); e.classList.toggle('r215-hide', (o.hide || []).indexOf(p[0]) >= 0); });
  }
  function curOrder() { var o = lay(); var base = PANELS.map(function (p) { return p[0]; }); if (!o) return { order: base, hide: [] }; var ord = o.order.filter(function (k) { return base.indexOf(k) >= 0; }); base.forEach(function (k) { if (ord.indexOf(k) < 0) ord.push(k); }); return { order: ord, hide: o.hide || [] }; }
  function menu() {
    var m = document.getElementById('r215Menu'); if (m) { m.remove(); return; }
    var o = curOrder(); m = document.createElement('div'); m.id = 'r215Menu'; m.className = 'r215-menu';
    var nm = {}; PANELS.forEach(function (p) { nm[p[0]] = p[2]; });
    function paint() {
      m.innerHTML = '<div class="r215-mh">Layout<button type="button" data-a="reset">Reset</button></div>' + o.order.map(function (k, i) { var hid = o.hide.indexOf(k) >= 0; return '<div class="r215-mi' + (hid ? ' off' : '') + '" draggable="true" data-k="' + k + '"><span class="r215-grip">⋮⋮</span><span class="r215-nm">' + esc(nm[k]) + '</span><button type="button" data-a="up" ' + (i ? '' : 'disabled') + ' aria-label="Move up">↑</button><button type="button" data-a="dn" ' + (i < o.order.length - 1 ? '' : 'disabled') + ' aria-label="Move down">↓</button><button type="button" data-a="eye" aria-label="Show or hide">' + (hid ? 'Show' : 'Hide') + '</button></div>'; }).join('');
    }
    function commit() { saveLay({ order: o.order, hide: o.hide }); applyLay(); paint(); }
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), it = b.closest('.r215-mi'), k = it && it.getAttribute('data-k'), i = o.order.indexOf(k);
      if (a === 'reset') { saveLay(null); o = curOrder(); applyLay(); paint(); return; }
      if (a === 'up' && i > 0) { o.order.splice(i - 1, 0, o.order.splice(i, 1)[0]); commit(); }
      else if (a === 'dn' && i < o.order.length - 1) { o.order.splice(i + 1, 0, o.order.splice(i, 1)[0]); commit(); }
      else if (a === 'eye') { var j = o.hide.indexOf(k); if (j >= 0) o.hide.splice(j, 1); else o.hide.push(k); commit(); }
    });
    var dragK = null;
    m.addEventListener('dragstart', function (e) { var it = e.target.closest && e.target.closest('.r215-mi'); if (!it) return; dragK = it.getAttribute('data-k'); try { e.dataTransfer.setData('text/plain', dragK); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
    m.addEventListener('dragover', function (e) { if (dragK) e.preventDefault(); });
    m.addEventListener('drop', function (e) { var it = e.target.closest && e.target.closest('.r215-mi'); if (!it || !dragK) return; e.preventDefault(); var to = o.order.indexOf(it.getAttribute('data-k')), from = o.order.indexOf(dragK); if (from < 0 || to < 0 || from === to) return; o.order.splice(to, 0, o.order.splice(from, 1)[0]); dragK = null; commit(); });
    paint(); document.body.appendChild(m);
    setTimeout(function () { document.addEventListener('click', function off(ev) { if (!m.parentNode) { document.removeEventListener('click', off, true); return; } if (m.contains(ev.target) || ev.target.closest('#r215LayBtn')) return; m.remove(); document.removeEventListener('click', off, true); }, true); }, 0);
  }
  function btn() {
    if (document.getElementById('r215LayBtn')) return; var hr = $('.header-right'); if (!hr) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'r215LayBtn'; b.className = 'btn r215-laybtn'; b.textContent = 'Layout'; b.title = 'Hide or move the Day End panels'; b.addEventListener('click', menu); hr.insertBefore(b, hr.firstChild);
  }

  // ---------- run ----------
  var sig = '';
  function tick(force) {
    if (phone() && !hrsOn()) { var a = document.getElementById('r215Needs'), c = document.getElementById('r215Chart'); if (a) a.style.display = 'none'; if (c) c.style.display = 'none'; return; }   // R269: the phone shows the chart only on its Hours page
    if (document.hidden && !force) return; var d = st(); if (!d) return;
    var s = sel() + '|' + JSON.stringify(d.hours || {}).length + '|' + d.shiftStart + d.shiftEnd + '|' + Math.floor(Date.now() / 60000) + '|' + document.querySelectorAll('#blocks .hour-block').length;
    try { var all = window.__r181 && window.__r181.all ? window.__r181.all() : {}; s += '|' + Object.keys(all).map(function (k) { return k + all[k].st; }).join(','); } catch (e) {}
    try { s += '|' + localStorage.getItem(MODE) + '|' + localStorage.getItem(LAY) + '|' + localStorage.getItem(GOAL) + '|' + localStorage.getItem(USL); } catch (e) {}
    if (s === sig && !force) return; sig = s; var r = scan(); var nd = document.getElementById('r215Needs'); if (nd && nd.parentNode) nd.parentNode.removeChild(nd); drawChart(r); btn(); applyLay();
    var a2 = document.getElementById('r215Needs'), c2 = document.getElementById('r215Chart'); if (a2) a2.style.display = ''; if (c2) c2.style.display = '';
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#r215Needs .r215-row'), b = e.target.closest && e.target.closest('#r215Chart .r215-bar'), m = e.target.closest && e.target.closest('#r215Chart .r215-seg button'), g = e.target.closest && e.target.closest('#r215Chart [data-g]');
    var rw = e.target.closest && e.target.closest('#r215Chart .r270-row'), ol = e.target.closest && e.target.closest('#r215Chart [data-r270log]');
    if (ol) { var lk = ol.getAttribute('data-r270log'); try { var ch = document.querySelector('#qaHours [data-hk="' + lk + '"]'); if (ch) ch.click(); window.__r191go.log(lk); } catch (x) {} return; }
    if (rw) { var hk2 = rw.getAttribute('data-hk'); window.__r270sel = window.__r270sel === hk2 ? '' : hk2; tick(true); return; }
    var ub = e.target.closest && e.target.closest('#r215Chart [data-u]'); if (ub) { try { localStorage.setItem(USL, localStorage.getItem(USL) === '1' ? '0' : '1'); } catch (x) {} tick(true); return; }
    if (g) { try { localStorage.setItem(GOAL, String(Math.max(0, Math.min(99, getGoal() + parseInt(g.getAttribute('data-g'), 10))))); } catch (x) {} tick(true); return; }
    if (r) { var hk = r.getAttribute('data-hk'); if (hk) openHour(hk); else { var bl = $('#blocks'); if (bl) bl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
    else if (b) { if (hrsOn()) tipOn(e); else openHour(b.getAttribute('data-hk')); }   // R269: on the phone's Hours page a tap shows the bar's details
    else if (m) { try { var mv = m.getAttribute('data-m'); localStorage.setItem(MODE, mv === 'tk' || mv === 'wk' ? mv : 'all'); } catch (x) {} tick(true); }
  });
  // hover / touch card (R251): follows the pointer inside the chart card
  function tipOn(e) {
    var c = document.getElementById('r215Chart'); if (!c) return; var inf = c.querySelector('.r215-info'); if (!inf) return;
    var t = e.target.closest && e.target.closest('#r215Chart [data-tt]');
    var h = t ? t.getAttribute('data-tt').replace(/<br>/g, '<i class="r215-sp"></i>') : esc(inf.getAttribute('data-def') || '');
    if (inf.__h !== h) { inf.innerHTML = h; inf.__h = h; inf.classList.toggle('on', !!t); }
  }
  document.addEventListener('mousemove', tipOn); document.addEventListener('mouseover', tipOn); document.addEventListener('mouseleave', function () { tipOn({ target: document.body }); }, true);
  window.__r215tick = tick;
  function boot() { tick(true); setInterval(tick, 1500); window.addEventListener('resize', function () { tick(true); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); }); else setTimeout(boot, 400);
  window.__r215 = { tick: function () { tick(true); }, scan: scan, layout: lay };
})();
