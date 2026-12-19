// ===== Round 34: Insights as a section inside Analytics (pipeline conversion, goals, activity, forecast, lost reasons, best hours, missing info) + Today strip on the Dashboard =====
(function () {
  'use strict';
  if (window.__hubIns) return; window.__hubIns = true;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var ST = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won'];
  var WEIGHT = [.1, .25, .5, .8, 1];
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function idx(s) { s = String(s || '').toLowerCase(); if (/closed won|^won/.test(s)) return 4; if (/going live/.test(s)) return 3; if (/demo/.test(s)) return 2; if (/interested/.test(s)) return 1; if (/^lead/.test(s)) return 0; return -1; }
  function deals() { try { return window.hubDeals.deals().list || []; } catch (e) { return []; } }
  function goals() { return Object.assign({ day: 30, week: 150, month: 10 }, ls('hub_goals_v1', {})); }
  function maxIdx(d) { var m = idx(d.stage); (d.entries || []).forEach(function (e) { m = Math.max(m, idx(e.stage)); }); return m; }
  // R161: deals imported from HubSpot as Closed Won All (no Day End history, plan unknown) are not part of the funnel or the Missing info list
  function impWon(d) { return d && d.src === 'manual' && d.stage === 'Closed Won All' && !(d.entries && d.entries.length); }   // Round 163: imported deals (d.imp) have no real date: only the All time funnel counts them
  // Round 164: one period for the whole Insights section (Today … All time, or any dates)
  var PERS = [['today', 'Today'], ['7', '7 days'], ['30', '30 days'], ['month', 'This month'], ['lastmonth', 'Last month'], ['90', '90 days'], ['year', 'This year'], ['all', 'All time'], ['custom', 'Custom']];
  function dAdd(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function rngOf(p) {
    var t = new Date(), T = ymd(t), f = '', to = '', lbl = '';
    if (p === 'today') { f = to = T; lbl = 'today'; }
    else if (p === '7' || p === '30' || p === '90') { f = ymd(dAdd(t, 1 - (+p))); to = T; lbl = 'last ' + p + ' days'; }
    else if (p === 'month') { f = T.slice(0, 8) + '01'; to = ymd(new Date(t.getFullYear(), t.getMonth() + 1, 0)); lbl = t.toLocaleString('en', { month: 'long' }); }
    else if (p === 'lastmonth') { var lm = new Date(t.getFullYear(), t.getMonth() - 1, 1); f = ymd(lm); to = ymd(new Date(t.getFullYear(), t.getMonth(), 0)); lbl = lm.toLocaleString('en', { month: 'long' }); }
    else if (p === 'year') { f = t.getFullYear() + '-01-01'; to = t.getFullYear() + '-12-31'; lbl = String(t.getFullYear()); }
    else if (p === 'custom') { var c = ls('hub_ins_range', {}); f = c.from || ''; to = c.to || ''; if (f && to && f > to) { var z = f; f = to; to = z; } lbl = (f || '…') + ' to ' + (to || '…'); }
    else { lbl = 'all time'; }
    var r = { p: p, from: f, to: to, label: lbl, all: !f && !to };
    r.fromMs = f ? new Date(f + 'T00:00:00').getTime() : 0; r.toMs = to ? new Date(to + 'T23:59:59').getTime() : 8.64e15;
    if (f && to) { var n = Math.round((new Date(to + 'T00:00:00') - new Date(f + 'T00:00:00')) / 864e5) + 1; r.n = n; r.prev = { from: ymd(dAdd(new Date(f + 'T00:00:00'), -n)), to: ymd(dAdd(new Date(f + 'T00:00:00'), -1)) }; }
    return r;
  }
  function inR(k, r) { return (!r.from || k >= r.from) && (!r.to || k <= r.to); }
  function sumR(m, r) { var s = 0; Object.keys(m).forEach(function (k) { if (inR(k, r)) s += m[k]; }); return s; }
  function winsR(from, to) { try { return wdM(from || '', to || '').length; } catch (e) { return 0; } }
  function funnel(p) {
    var rg = typeof p === 'object' ? p : rngOf(p), all = rg.all;
    var L = deals().filter(function (d) { if (impWon(d)) return false; if (d.imp && !all) return false; var t = d.first || d.ts || 0; return t >= rg.fromMs && t <= rg.toMs; }), reached = [0, 0, 0, 0, 0], days = [];
    L.forEach(function (d) { var m = maxIdx(d); for (var i = 0; i <= m && i < 5; i++) reached[i]++; if (m >= 4) { var t = null; (d.entries || []).forEach(function (e) { if (idx(e.stage) === 4 && (t == null || e.ts < t)) t = e.ts; }); if (t == null) t = d.ts; if (t && d.first && t >= d.first) days.push(Math.round((t - d.first) / 864e5)); } });
    days.sort(function (a, b) { return a - b; }); var med = days.length ? days[Math.floor(days.length / 2)] : null, avg = days.length ? Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length) : null;
    var wn = reached[4]; try { wn = window.hubLib.won(rg.from || '', rg.to || '').length; } catch (e) {}   // Round 100: the same Won Deals list as everywhere else
    reached[4] = wn;
    return { n: L.length, reached: reached, med: med, avg: avg, won: wn };
  }
  // Round 182: wonDeals takes ~90 ms on a large account and Analytics asked for it 3-4 times per redraw (every 4 s): same answer reused while the saved data is unchanged (max 20 s)
  var wdC = {}, wdS = '';
  function wdSig() { try { return ['dayEndReport_v6', 'deals_v1', 'tickets_v1'].map(function (k) { var v = localStorage.getItem(k); return v ? v.length : 0; }).join('.'); } catch (e) { return Math.random(); } }
  function wdM(a, b) { var k = a + '|' + b, n = Date.now(), g = wdSig(); if (g !== wdS) { wdC = {}; wdS = g; } var c = wdC[k]; if (c && n - c.t < 20000) return c.v; var v = window.hubLib.wonDeals(a, b); wdC[k] = { t: n, v: v }; return v; }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function bars(rows, mx, cls) { return rows.map(function (r) { return '<div class="in-b"><span>' + esc(r[0]) + '</span><div class="in-t"><i class="' + (cls || '') + '" style="width:' + Math.round((r[1] / (mx || 1)) * 100) + '%"></i></div><em>' + esc(r[2] != null ? r[2] : r[1]) + '</em></div>'; }).join(''); }
  function entriesByDay() {   // Round 163: the same count as the Dashboard (tasks + calls + WhatsApp + other, tickets once per day), not only entries that carry a deal name
    var m = {}; try { var DY = readDays() || {}; Object.keys(DY).forEach(function (k) { var hs = (DY[k] && DY[k].hours) || {}, n = 0; Object.keys(hs).forEach(function (h) { var x = hs[h] || {}; ['tasks', 'calls', 'whatsapp', 'other'].forEach(function (f) { n += (x[f] || []).length; }); }); try { n += window.hubTk.n(hs); } catch (e) { Object.keys(hs).forEach(function (h) { n += ((hs[h] || {}).tickets || []).length; }); } if (n) m[k] = n; }); } catch (e) {} return m;
  }
  function chart14(m, rg) {
    var a = [], mx = 1, end = new Date(), n = 14; if (rg && !rg.all && rg.to) { end = new Date(rg.to + 'T00:00:00'); if (end > new Date()) end = new Date(); n = Math.min(60, rg.n || 14); } else if (rg && rg.all) n = 30;
    for (var i = n - 1; i >= 0; i--) { var d = dAdd(end, -i), k = ymd(d), c = m[k] || 0; a.push([k.slice(8), c]); mx = Math.max(mx, c); }
    var W = 320, bw = W / a.length, fs = a.length > 30 ? 4 : 6; return '<svg viewBox="0 0 ' + W + ' 86" width="100%" role="img" aria-label="Entries per day">' + a.map(function (x, i) { var h = Math.round(x[1] / mx * 58); return '<rect x="' + (i * bw + 1) + '" y="' + (66 - h) + '" width="' + Math.max(1, bw - 2) + '" height="' + h + '" rx="2" fill="var(--accent,#e11d2e)" opacity=".9"/>' + (a.length <= 31 || i % 2 === 0 ? '<text x="' + (i * bw + bw / 2) + '" y="80" font-size="' + fs + '" text-anchor="middle" fill="currentColor" opacity=".6">' + x[0] + '</text>' : '') + (x[1] && a.length <= 31 ? '<text x="' + (i * bw + bw / 2) + '" y="' + (63 - h) + '" font-size="' + fs + '" text-anchor="middle" fill="currentColor">' + x[1] + '</text>' : ''); }).join('') + '</svg>';
  }
  function streak(m, g) { var n = 0, free = 0, real = 0, d = new Date(), off = function (x) { try { return window.hubOff && window.hubOff.isOff(x); } catch (e) { return false; } }; if ((m[ymd(d)] || 0) < g && !off(d)) d.setDate(d.getDate() - 1); var c = 0; while (c++ < 4000) { if ((m[ymd(d)] || 0) >= g) { real++; n += 1 + free; free = 0; } else if (off(d)) free++; else break; d.setDate(d.getDate() - 1); } return real ? n : 0; }   // Round 101: days off do not break it
  function monthSum(m, off) { var d = new Date(); d.setMonth(d.getMonth() + off, 1); var pre = d.getFullYear() + '-' + pad(d.getMonth() + 1), s = 0; Object.keys(m).forEach(function (k) { if (k.indexOf(pre) === 0) s += m[k]; }); return s; }
  function closesIn(off) { var d = new Date(); d.setMonth(d.getMonth() + off, 1); var pre = d.getFullYear() + '-' + pad(d.getMonth() + 1), n = 0; try { return wdM(pre + '-01', pre + '-31').length; } catch (e) {} /* Round 164: wins dated in that month, same list as the Dashboard */ deals().forEach(function (x) { var hit = false; (x.entries || []).forEach(function (e) { if (idx(e.stage) === 4 && String(e.day).indexOf(pre) === 0) hit = true; }); if (hit) n++; }); return n; }
  function noAns(t) { return /no answer|did not pick|didn't pick|not pick|no response|unreachable|left message|voicemail/i.test(String(t || '')); }
  function section() {
    var per = ls('hub_ins_per', '90'), rg = rngOf(per), F = funnel(rg), g = goals(), m = entriesByDay(), t = ymd(new Date()), L = deals();
    var wk0 = new Date(); wk0.setHours(0, 0, 0, 0); wk0.setDate(wk0.getDate() - ((wk0.getDay() + 6) % 7)); var wkS = 0, wkK = ymd(wk0); Object.keys(m).forEach(function (k) { if (k >= wkK && k <= t) wkS += m[k]; });
    var cl = closesIn(0), clp = closesIn(-1), mo = monthSum(m, 0), mop = monthSum(m, -1);
    var fr = ST.map(function (s, i) { return [s, F.reached[i], F.reached[i] + (i ? '  ·  ' + pct(F.reached[i], F.reached[i - 1]) + '% of ' + ST[i - 1] : '')]; });
    var fmx = Math.max.apply(null, F.reached.concat([1]));
    var open = L.filter(function (d) { return maxIdx(d) < 4 && !/churn|lost|cancel/i.test(d.stage || ''); }), fc = open.reduce(function (s, d) { var i = maxIdx(d); return s + (parseFloat(String(d.mvr || d.price || '').replace(/[^\d.]/g, '')) || 0) * (i >= 0 ? WEIGHT[i] : .1); }, 0);
    var plans = {}; try { window.hubLib.won().forEach(function (w) { if (w.plan) plans[w.plan] = (plans[w.plan] || 0) + 1; }); } catch (e) { L.filter(function (d) { return maxIdx(d) >= 4 && d.plan; }).forEach(function (d) { plans[d.plan] = (plans[d.plan] || 0) + 1; }); }   // Round 100: won list
    var pm = Object.keys(plans).sort(function (a, b) { return plans[b] - plans[a]; }).slice(0, 6).map(function (p) { return [p, plans[p]]; });
    var lost = {}; try { var LE = window.hubLost.entries(), ll = (LE.list || []).filter(function (e) { return e.kind === 'lost'; }); try { ll = window.hubLib.lostDeals(ll) || ll; } catch (e) {} var lnm = function (x) { return String(x || '').toLowerCase().replace(/\s+/g, ' ').trim(); }, seenL = {}; ll.forEach(function (e) { var r = String(e.reason || '').trim() || 'No reason noted'; lost[r] = (lost[r] || 0) + 1; seenL[lnm(e.name || e.deal)] = 1; }); L.forEach(function (d) { if (d.stage === 'Closed Lost All' && !seenL[lnm(d.name)]) { lost['No reason noted'] = (lost['No reason noted'] || 0) + 1; seenL[lnm(d.name)] = 1; } }); } catch (e) {}   // Round 163: the lost list is an object, not an array; deals only marked Closed Lost All count too
    var lr = Object.keys(lost).sort(function (a, b) { return lost[b] - lost[a]; }).slice(0, 6).map(function (r) { return [r, lost[r]]; });
    var bh = Object.assign({ t: 'all', m: 'all' }, ls('hub_ins_bh', {})), BT = [['all', 'All'], ['tasks', 'Tasks'], ['calls', 'Calls'], ['tickets', 'Support'], ['whatsapp', 'WhatsApp']], secs = bh.t === 'all' ? ['tasks', 'calls', 'whatsapp', 'tickets'] : [bh.t];
    var hrs = {}, byType = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0 }; try { var DYH = readDays() || {}; Object.keys(DYH).forEach(function (k) { if (!inR(k, rg)) return; var hs = (DYH[k] && DYH[k].hours) || {}; Object.keys(hs).forEach(function (hk) { var h = parseInt(String(hk).slice(0, 2), 10); if (isNaN(h)) return; var b = hs[hk] || {}; ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(function (sec) { (b[sec] || []).forEach(function (it) { byType[sec]++; if (secs.indexOf(sec) < 0) return; var txt = typeof it === 'string' ? it : [it && it.notes, it && it.text, it && it.reason].join(' '), o = hrs[h] = hrs[h] || { n: 0, a: 0 }; o.n++; if (!noAns(txt)) o.a++; }); }); }); }); } catch (e) {}   // Round 164: type + period filter (Round 163: every task / call / WhatsApp, not only deal-named ones)
    var totH = 0; Object.keys(hrs).forEach(function (h) { totH += hrs[h].n; }); var minN = (totH >= 60 && (rg.all || (rg.n || 99) > 31)) ? 3 : 1, useAns = bh.m !== 'all';
    var hrKeys = Object.keys(hrs).map(Number).sort(function (a, b) { return a - b; }).filter(function (h) { return hrs[h].n >= minN; });
    var hr = hrKeys.map(function (h) { var v = useAns ? hrs[h].a : hrs[h].n; return [(h % 12 || 12) + (h >= 12 ? 'pm' : 'am'), v, useAns ? pct(hrs[h].a, hrs[h].n) + '% answered of ' + hrs[h].n : hrs[h].n + ' entr' + (hrs[h].n === 1 ? 'y' : 'ies')]; });
    var topH = hrKeys.slice().sort(function (a, b) { var x = useAns ? hrs[b].a - hrs[a].a : hrs[b].n - hrs[a].n; return x || a - b; })[0];
    var bhChips = BT.map(function (x) { return '<button type="button" class="' + (bh.t === x[0] ? 'on' : '') + '" data-in="bht" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<span class="in-sp"></span>' + [['all', 'All entries'], ['ans', 'Answered']].map(function (x) { return '<button type="button" class="' + ((bh.m === 'all' ? 'all' : 'ans') === x[0] ? 'on' : '') + '" data-in="bhm" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    var typeRows = [['Tasks', byType.tasks], ['Calls', byType.calls], ['WhatsApp', byType.whatsapp], ['Support', byType.tickets]].filter(function (x) { return x[1]; });
    var wkd = [0, 0, 0, 0, 0, 0, 0], WN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], wrows = []; try { wdM(rg.from || '', rg.to || '').forEach(function (w) { if (!w.day) return; var dd = new Date(w.day + 'T00:00:00'); if (!isNaN(dd)) wkd[dd.getDay()]++; }); wrows = [1, 2, 3, 4, 5, 6, 0].map(function (i) { return [WN[i], wkd[i]]; }); } catch (e) {}
    var wonP = winsR(rg.from, rg.to), wonPrev = rg.prev ? winsR(rg.prev.from, rg.prev.to) : null, entP = sumR(m, rg), entPrev = rg.prev ? sumR(m, rg.prev) : null;
    var lostP = 0; try { var LE2 = window.hubLost.entries(), l2 = (LE2.list || []).filter(function (e) { return e.kind === 'lost'; }); try { l2 = window.hubLib.lostDeals(l2) || l2; } catch (e) {} l2.forEach(function (e) { var dk = String(e.day || e.date || '').slice(0, 10); if (rg.all || (dk && inR(dk, rg))) lostP++; }); } catch (e) {}
    var dlt = function (c, pv) { if (pv == null) return ''; if (!pv) return c ? '▲ new vs previous period' : ''; var q = Math.round(100 * (c - pv) / pv); return (q >= 0 ? '▲ ' : '▼ ') + Math.abs(q) + '% vs previous period'; };
    var workDays = 0; if (!rg.all && rg.from && rg.to) { var cd = new Date(rg.from + 'T00:00:00'), ed = new Date(Math.min(new Date(rg.to + 'T00:00:00'), new Date())); while (cd <= ed) { var offd = false; try { offd = !!(window.hubOff && window.hubOff.isOff(cd)); } catch (e) {} if (!offd) workDays++; cd.setDate(cd.getDate() + 1); } }
    var busy = null; Object.keys(m).forEach(function (k) { if (inR(k, rg) && (!busy || m[k] > m[busy])) busy = k; });
    var missing = L.filter(function (d) { return !d.imp && !impWon(d) && (!d.plan || !d.stage); }).slice(0, 8);
    var seg = PERS.map(function (x) { return '<button type="button" class="' + (per === x[0] ? 'on' : '') + '" data-in="per" data-p="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    var cr = ls('hub_ins_range', {}), custom = per === 'custom' ? '<div class="in-cr"><label>From<input type="date" data-in="cr" data-k="from" value="' + esc(cr.from || '') + '"></label><label>To<input type="date" data-in="cr" data-k="to" value="' + esc(cr.to || '') + '"></label></div>' : '';
    var mName = new Date().toLocaleString('en', { month: 'long' });
    var kp = function (l, v, s) { return '<div class="an-k"><span>' + l + '</span><b>' + v + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>'; };
    var h = '<section id="anIns" class="in-sec"><div class="in-hd"><h2>Pipeline &amp; insights <small class="in-pl">' + esc(rg.label) + '</small></h2><div class="in-seg">' + seg + '</div>' + custom + '</div>' +
      '<div class="an-ks">' + kp('Lead → Closed Won', Math.min(100, pct(F.won, F.reached[0])) + '%', F.won + ' of ' + F.reached[0] + ' deals') + kp('Won in ' + mName, cl, 'goal ' + g.month + (clp ? ' · last month ' + clp : '')) + kp('Won, ' + rg.label, wonP, dlt(wonP, wonPrev) || 'dated wins only') + kp('Entries, ' + rg.label, entP, dlt(entP, entPrev) + (workDays ? (dlt(entP, entPrev) ? ' · ' : '') + 'about ' + Math.round(entP / workDays) + ' a working day' : '')) + kp('Typical time to close', F.med == null ? '—' : F.med + ' days', F.avg == null ? 'no closed deals yet' : 'average ' + F.avg + ' days') + kp('Weighted forecast', Math.round(fc).toLocaleString(), open.length + ' open deals') + '</div>' +
      '<div class="in-grid">' +
      '<div class="an-c"><div class="an-ch"><b>Pipeline funnel</b></div><div class="in-fn">' + bars(fr, fmx, 'f') + '</div><p class="in-note">Each bar counts deals that reached that stage or went further, from their Day End history. Closed Won is the Won Deals list. Deals imported from HubSpot have no date and are only counted in All time. The percentage is how many of the previous stage moved on.</p></div>' +
      '<div class="an-c"><div class="an-ch"><b>Goals</b></div>' + goalBar('Won in ' + mName, cl, g.month) + paceLine(cl, g.month) + goalBar('Entries today', m[t] || 0, g.day) + goalBar('Entries this week', wkS, g.week) + '<p class="in-note">Streak: <b>' + streak(m, g.day) + '</b> day' + (streak(m, g.day) === 1 ? '' : 's') + ' at or above your daily goal</p><div class="in-gs"><label>Month<input type="number" min="1" data-in="g" data-k="month" value="' + g.month + '"></label><label>Day<input type="number" min="1" data-in="g" data-k="day" value="' + g.day + '"></label><label>Week<input type="number" min="1" data-in="g" data-k="week" value="' + g.week + '"></label></div></div>' +
      '<div class="an-c"><div class="an-ch"><b>Activity, ' + (rg.all ? 'last 30 days' : (rg.n && rg.n <= 60 ? rg.label : 'last 60 days of ' + rg.label)) + '</b></div>' + chart14(m, rg) + '<p class="in-note">' + (busy ? 'Busiest day ' + busy + ' (' + m[busy] + '). ' : '') + 'This month ' + mo + ' entries · last month ' + mop + (mop ? ' (' + (mo >= mop ? '+' : '') + Math.round((mo - mop) * 100 / mop) + '%)' : '') + '</p></div>' +
      '<div class="an-c"><div class="an-ch"><b>Best hours</b></div><div class="in-seg in-bh">' + bhChips + '</div>' + (hr.length ? (topH != null ? '<p class="in-note">Best hour: <b>' + (topH % 12 || 12) + (topH >= 12 ? 'pm' : 'am') + '</b> (' + rg.label + ')</p>' : '') + '<div class="in-fn">' + bars(hr, Math.max.apply(null, hr.map(function (x) { return x[1]; }).concat([1]))) + '</div><p class="in-note">' + (BT.filter(function (x) { return x[0] === bh.t; })[0] || ['', 'All'])[1] + ' entries per hour, from your Day End notes' + (minN > 1 ? ' (hours with 3+ entries)' : '') + '. Answered = not “no answer”.</p>' : '<p class="in-note">No ' + (bh.t === 'all' ? '' : (BT.filter(function (x) { return x[0] === bh.t; })[0] || ['', ''])[1].toLowerCase() + ' ') + 'entries in this period.</p>') + '</div>' +
      '<div class="an-c"><div class="an-ch"><b>Entries by type</b></div>' + (typeRows.length ? '<div class="in-fn">' + bars(typeRows, Math.max.apply(null, typeRows.map(function (x) { return x[1]; }))) + '</div>' : '<p class="in-note">No entries in this period.</p>') + '</div>' +
      '<div class="an-c"><div class="an-ch"><b>Wins per weekday</b></div>' + (wrows.some(function (x) { return x[1]; }) ? '<div class="in-fn">' + bars(wrows, Math.max.apply(null, wrows.map(function (x) { return x[1]; }))) + '</div><p class="in-note">Dated wins only (' + rg.label + ').</p>' : '<p class="in-note">No dated wins in this period.</p>') + '</div>' +
      '<div class="an-c"><div class="an-ch"><b>Win rate</b></div><div class="an-ks in-wr">' + kp('Won', wonP, rg.label) + kp('Lost', lostP, rg.all ? 'all time' : 'with a date') + kp('Win rate', (wonP + lostP ? pct(wonP, wonP + lostP) + '%' : '—'), 'won ÷ (won + lost)') + '</div></div>' +
      '<div class="an-c"><div class="an-ch"><b>Closed plans</b></div>' + (pm.length ? '<div class="in-fn">' + bars(pm, Math.max.apply(null, pm.map(function (x) { return x[1]; }))) + '</div>' : '<p class="in-note">No closed deals with a plan yet.</p>') + '</div>' +
      '<div class="an-c"><div class="an-ch"><b>Why deals are lost</b></div>' + (lr.length ? '<div class="in-fn">' + bars(lr, Math.max.apply(null, lr.map(function (x) { return x[1]; }))) + '</div>' : '<p class="in-note">No lost deals recorded.</p>') + '</div>' +
      ttCard(rg) + tierCard() +
      '<div class="an-c in-wide"><div class="an-ch"><b>Missing info</b></div>' + (missing.length ? missing.map(function (d) { var w = []; if (!d.plan) w.push('plan'); if (!d.stage) w.push('stage'); return '<div class="in-r" data-key="' + esc(d.key) + '"><span>' + esc(d.name || (d.numbers || [])[0] || 'Deal') + '<i>missing ' + w.join(', ') + '</i></span><button type="button" data-in="open">Open</button></div>'; }).join('') : '<p class="in-note">Every deal has a plan and stage.</p>') + '</div>' +
      '</div><div class="in-act"><button type="button" data-in="month">Copy month-end report</button><button type="button" data-in="csv">Export deals CSV</button><button type="button" data-in="queue">Call-back queue</button></div></section>';
    return h;
  }
  // Round 322 (tier special TS5): tier timeline of the last 30 days, in Analytics only (never in the Day End copy report)
  function tierCard() {
    try { var H = window.hubR312; if (!H || !H.tierData) return ''; var d = H.tierData(), TN = H.tierNames, now = new Date(), cells = '', top = 0;
      for (var i = 29; i >= 0; i--) { var dt = new Date(now); dt.setDate(now.getDate() - i); var k = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2), g = d.max[k] || 0; if (g > top) top = g; cells += '<i title="' + k + ' · ' + (g ? 'T' + g + ' ' + TN[g] : 'no tier') + '" style="--l:' + (g / 8).toFixed(2) + '"></i>'; }
      var chips = [1, 2, 3, 4, 5, 6, 7, 8].filter(function (n) { return d.per[n]; }).map(function (n) { var f = H.tierFrame(d.per[n]); return '<span class="in-tp" style="--rc:' + f[1] + '">T' + n + ' ' + TN[n] + ' · ' + d.per[n] + ' d · ' + f[0] + '</span>'; }).join('');
      return '<div class="an-c"><div class="an-ch"><b>Tier timeline</b></div><div class="r312-tl in-tl">' + cells + '</div><p class="in-note">Last 30 days, brighter = higher asteroid tier' + (top ? ' (best T' + top + ' ' + TN[top] + ')' : '') + '.</p>' + (chips ? '<div class="in-tps">' + chips + '</div>' : '') + '</div>\n'; } catch (e) { return ''; }
  }
  // Round 182: ticket time (R181 timer) for the chosen period
  function ttCard(rg) {
    var T; try { T = window.hubTT && window.hubTT.summary(rg.from || '', rg.to || ''); } catch (e) {} if (!T) return '';
    var f = window.hubTT.fmt, kp2 = function (l, v, s) { return '<div class="an-k"><span>' + l + '</span><b>' + v + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>'; };
    if (!T.n) return '<div class="an-c"><div class="an-ch"><b>Ticket time</b></div><p class="in-note">No timed tickets in this period.</p></div>\n';
    var rows = T.types.slice(0, 6).map(function (x) { return [x[0], x[1], f(x[1]) + '  ·  ' + x[2] + ' ticket' + (x[2] === 1 ? '' : 's')]; });
    return '<div class="an-c"><div class="an-ch"><b>Ticket time</b></div><div class="an-ks in-wr">' + kp2('Total time', f(T.ms), rg.label) + kp2('Tickets timed', T.n, T.done + ' finished') + kp2('Average', f(T.avg), 'per ticket') + kp2('Longest', f(T.longest), '') + '</div>' +
      '<div class="in-fn">' + bars(rows, Math.max.apply(null, rows.map(function (x) { return x[1]; }))) + '</div><p class="in-note">' + T.open + ' running, ' + T.paused + ' paused. Time is counted on the day it was worked.</p></div>\n';
  }
  // Round 106: how many wins are still needed and in how many working days (days off not counted)
  function paceLine(n, goal) {
    if (!goal) return ''; var left = goal - n; if (left <= 0) return '<div class="in-note">Month goal reached – every extra win is a bonus.</div>';
    var d = new Date(), end = new Date(d.getFullYear(), d.getMonth() + 1, 0), days = 0, c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    while (c <= end) { var off = false; try { off = !!(window.hubOff && window.hubOff.isOff(c)); } catch (e) { off = c.getDay() === 5; } if (!off) days++; c.setDate(c.getDate() + 1); }
    return '<div class="in-note">' + left + ' more win' + (left > 1 ? 's' : '') + ' needed in ' + days + ' working day' + (days === 1 ? '' : 's') + (days ? ' (about ' + (Math.round(left / days * 10) / 10) + ' a day)' : ' – no working days left this month') + '.</div>';
  }
  function goalBar(l, n, g) { var p = Math.min(100, g ? Math.round(n * 100 / g) : 0); return '<div class="in-go"><span>' + l + '</span><div class="in-t"><i style="width:' + p + '%"></i></div><em>' + n + ' / ' + g + '</em></div>'; }
  function hsh(x) { var h = 5381, i = x.length; while (i) h = (h * 33) ^ x.charCodeAt(--i); return x.length + ':' + (h >>> 0); }
  function mount() {
    var v = document.getElementById('analyticsView'); if (!v) return; var w = v.querySelector('.an-wrap'); if (!w) return;
    var cur = w.querySelector('#anIns'); var html = section(); if (cur) { if (cur.getAttribute('data-h') === hsh(html)) return; cur.outerHTML = html; w.querySelector('#anIns').setAttribute('data-h', hsh(html)); return; }
    var host = w.querySelector('.an-head'); var d = document.createElement('div'); d.innerHTML = html; var el = d.firstChild; el.setAttribute('data-h', hsh(html)); if (host && host.nextSibling) w.insertBefore(el, host.nextSibling); else w.appendChild(el);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#anIns [data-in]'); if (!b) return; var a = b.getAttribute('data-in');
    if (a === 'per') { lw('hub_ins_per', b.getAttribute('data-p')); mount(); }
    else if (a === 'bht' || a === 'bhm') { var o = ls('hub_ins_bh', {}); if (a === 'bht') o.t = b.getAttribute('data-v'); else o.m = b.getAttribute('data-v'); lw('hub_ins_bh', o); mount(); }
    else if (a === 'open') { var k = b.closest('[data-key]').getAttribute('data-key'); try { window.hubDeals.open(k); } catch (x) {} }
    else if (a === 'month') { try { var tx = window.hubEff2.monthReport(); navigator.clipboard.writeText(tx); window.hubLib.toast('Report copied'); } catch (x) {} }
    else if (a === 'csv') { try { window.hubEff2.csv(); } catch (x) {} }
    else if (a === 'queue') { try { window.hubEff2.queue(); } catch (x) {} }
  });
  document.addEventListener('change', function (e) { var i = e.target; if (i && i.getAttribute && i.getAttribute('data-in') === 'cr') { var c = ls('hub_ins_range', {}); c[i.getAttribute('data-k')] = i.value; lw('hub_ins_range', c); mount(); return; } if (!i || !i.getAttribute || i.getAttribute('data-in') !== 'g') return; var g = ls('hub_goals_v1', {}); g[i.getAttribute('data-k')] = Math.max(1, +i.value || 1); lw('hub_goals_v1', g); mount(); });
  var T = null; new MutationObserver(function () { var v = document.getElementById('analyticsView'); if (!v || !v.querySelector('.an-wrap') || v.querySelector('#anIns')) return; clearTimeout(T); T = setTimeout(mount, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(function () { var v = document.getElementById('analyticsView'); if (v && v.offsetParent && v.querySelector('#anIns')) mount(); }, 4000);

  // ---- Today strip at the top of the Dashboard ----
  function todayStrip() {
    var g = goals(), m = entriesByDay(), t = ymd(new Date()), due = 0, ovd = 0; deals().forEach(function (d) { var f = d.meta && d.meta.follow; if (f && f <= t) { due++; if (f < t) ovd++; } });
    var kp = function (l, v, s) { return '<div class="an-k"><span>' + l + '</span><b>' + v + '</b>' + (s ? '<i>' + s + '</i>' : '') + '</div>'; };
    return '<section id="dvToday" class="in-sec"><div class="in-hd"><h2>Today</h2></div><div class="an-ks">' + kp('Follow-ups due', due, ovd ? ovd + ' overdue' : 'none overdue') + kp('Entries today', (m[t] || 0) + ' / ' + g.day, 'streak ' + streak(m, g.day) + ' day' + (streak(m, g.day) === 1 ? '' : 's')) + kp('Closed this month', closesIn(0) + ' / ' + g.month, 'goal: close deals fast') + '</div><div class="in-act"><button type="button" data-in="queue">Start call-back queue</button><button type="button" data-in="fu">Follow-ups &amp; goals</button><button type="button" data-in="ins">Pipeline &amp; insights</button></div></section>';
  }
  function mountToday() {
    var v = document.getElementById('dashView'); if (!v || !v.offsetParent) return; var html = todayStrip(), cur = v.querySelector('#dvToday');
    if (cur) { if (cur.getAttribute('data-h') !== hsh(html)) { var d0 = document.createElement('div'); d0.innerHTML = html; d0.firstChild.setAttribute('data-h', hsh(html)); cur.replaceWith(d0.firstChild); } return; }
    var d = document.createElement('div'); d.innerHTML = html; var el = d.firstChild; el.setAttribute('data-h', hsh(html)); var host = v.firstElementChild || v; if (host.firstElementChild) host.insertBefore(el, host.firstElementChild.nextSibling || null); else host.appendChild(el);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#dvToday [data-in]'); if (!b) return; var a = b.getAttribute('data-in');
    if (a === 'queue') { try { window.hubEff2.queue(); } catch (x) {} } else if (a === 'fu') { try { window.hubEff.dashboard(); } catch (x) {} } else if (a === 'ins') { try { window.hubIns.open(); } catch (x) {} }
  });
  // (Dashboard already has its own Today / Needs attention card, so the extra strip is not mounted)
  window.hubIns = { mount: mount, entries: entriesByDay, funnel: funnel, range: rngOf, idx: idx, open: function () { try { window.hubShow('analytics'); } catch (e) {} setTimeout(function () { mount(); var s = document.getElementById('anIns'); if (s) s.scrollIntoView({ block: 'start' }); }, 400); } };
  var st = document.createElement('style');
  st.textContent = '.in-sec{margin:14px 0 22px}.in-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}.in-hd h2{margin:0;font-size:1.05rem;letter-spacing:.02em}.in-seg{display:flex;gap:6px;flex-wrap:wrap}.in-seg button,.in-act button,.in-r button{font:inherit;font-size:.76rem;padding:6px 12px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;cursor:pointer}.in-seg button.on{border-color:var(--accent,#e11d2e);background:rgba(var(--accent-rgb,225,42,57),.18);color:#fff}.in-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px;margin:12px 0}.in-wide{grid-column:1/-1}.in-b,.in-go{display:grid;grid-template-columns:minmax(70px,120px) 1fr minmax(60px,auto);gap:8px;align-items:center;font-size:.76rem;margin:7px 0}.in-b span,.in-go span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.in-b em,.in-go em{font-style:normal;opacity:.75;text-align:right;font-size:.7rem}.in-t{height:9px;border-radius:6px;background:rgba(128,128,128,.22);overflow:hidden}.in-t i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--accent2,#860a1a),var(--accent,#e11d2e))}.in-note{font-size:.72rem;opacity:.65;margin:8px 0 0;line-height:1.4}.in-gs{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.in-gs label{display:flex;flex-direction:column;gap:2px;font-size:.7rem;flex:1 1 70px}.in-gs input{padding:6px 8px;border-radius:9px;border:1px solid var(--line,rgba(255,255,255,.2));background:transparent;color:inherit;width:100%;box-sizing:border-box}.in-r{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--line,rgba(255,255,255,.08));font-size:.8rem}.in-r span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.in-r i{display:block;font-style:normal;font-size:.68rem;opacity:.6}.in-act{display:flex;gap:8px;flex-wrap:wrap}#anIns svg{color:inherit}@media (max-width:520px){.in-b,.in-go{grid-template-columns:84px 1fr auto}}';
  document.head.appendChild(st);
  var st2 = document.createElement('style'); st2.textContent = '.in-pl{font-size:.7rem;font-weight:500;opacity:.65;margin-left:6px}.in-cr{display:flex;gap:8px;flex-wrap:wrap;width:100%}.in-cr label{display:flex;flex-direction:column;gap:3px;font-size:.68rem;text-transform:uppercase;letter-spacing:.05em;min-width:0;flex:1 1 130px}.in-cr input{font:inherit;font-size:.82rem;text-transform:none;padding:8px 10px;border-radius:10px;border:1px solid var(--border,rgba(255,255,255,.2));background:var(--bg,#000);color:inherit;width:100%;min-width:0}.in-bh{margin:4px 0 6px}.in-sp{flex:1 0 8px}.in-wr{margin:0}.in-wr .an-k b{font-size:1.1rem}'; document.head.appendChild(st2);
})();
