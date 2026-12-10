// ===== Round 100: Achievements section (≈70, with how many times each was earned) + fix deals from Tasks (smart folders: No deal stage / No HubSpot link) =====
(function () {
  'use strict';
  if (window.__r100) return; window.__r100 = true;
  var D = document, $ = function (i) { return D.getElementById(i); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function today() { return ymd(new Date()); }
  function nice(k) { var d = new Date(k + 'T12:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function num(x) { return parseFloat(String(x == null ? '' : x).replace(/[^\d.]/g, '')) || 0; }
  function sunOf(k) { return add(k, -new Date(k + 'T12:00:00').getDay()); }
  function monOf(k) { return k.slice(0, 7); }

  // ------------------------------------------------------------------ data
  function gather() {
    var P = {}; try { P = window.hubToday.perDay(); } catch (e) {}
    var G = { P: P, days: Object.keys(P).sort(), goal: Object.assign({ day: 30, week: 150, month: 10, calls: 10, won: 1 }, jg('hub_goals_v1', {})), early: {}, late: {}, closed: {}, sent: jg('hub_r86_sent_v1', {}) || {}, wonRows: [], wonDay: {}, wonUsd: 0, lostWith: [], tot: { entries: 0, calls: 0, done: 0, tickets: 0 } };
    var days = (jg('dayEndReport_v6', {}) || {}).days || {};
    Object.keys(days).forEach(function (k) { var hs = (days[k] && days[k].hours) || {}; Object.keys(hs).forEach(function (h) { var n = 0; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (f) { n += ((hs[h] || {})[f] || []).length; }); if (!n) return; var hh = parseInt(h, 10); if (hh < 9) G.early[k] = 1; if (hh >= 20) G.late[k] = 1; }); });
    ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (t) { if (t && t.closed) { var k = ymd(new Date(t.closed)); G.closed[k] = (G.closed[k] || 0) + 1; } });
    try { G.wonRows = window.hubLib.won() || []; } catch (e) {}
    G.wonRows.forEach(function (w) { G.wonUsd += num(w.price); if (w.day) G.wonDay[w.day] = (G.wonDay[w.day] || 0) + 1; });
    try { window.hubLost.entries().list.forEach(function (e) { if (e.kind === 'lost' && String(e.reason || '').trim()) G.lostWith.push(e.day || ''); }); } catch (e) {}
    G.days.forEach(function (k) { var x = P[k]; G.tot.entries += x.entries; G.tot.calls += x.calls; G.tot.done += x.done; });
    Object.keys(G.closed).forEach(function (k) { G.tot.tickets += G.closed[k]; });
    G.tt = []; G.ttDay = {}; G.ttN = {}; G.ttFin = {}; G.ttLongest = 0;   // Round 182: ticket time
    try { window.hubTT.list().forEach(function (t) { G.tt.push(t); if (t.ms > G.ttLongest) G.ttLongest = t.ms; Object.keys(t.perDay).forEach(function (k) { G.ttDay[k] = (G.ttDay[k] || 0) + t.perDay[k]; G.ttN[k] = (G.ttN[k] || 0) + 1; }); if (t.finDay) G.ttFin[t.finDay] = (G.ttFin[t.finDay] || 0) + 1; }); } catch (e) {}
    // every date that has anything, so streaks and weeks see quiet days too
    var all = {}; G.days.concat(Object.keys(G.closed), Object.keys(G.ttDay), Object.keys(G.wonDay), Object.keys(G.sent).filter(function (k) { return G.sent[k]; })).forEach(function (k) { if (/^\d{4}-\d\d-\d\d$/.test(k)) all[k] = 1; }); G.all = Object.keys(all).sort();
    return G;
  }
  function val(G, m, k) { var x = G.P[k] || {}; if (m === 'entries') return x.entries || 0; if (m === 'calls') return x.calls || 0; if (m === 'done') return x.done || 0; if (m === 'won') return G.wonDay[k] || 0; if (m === 'tickets') return G.closed[k] || 0; if (m === 'ttmin') return Math.round((G.ttDay[k] || 0) / 60000); if (m === 'ttn') return G.ttN[k] || 0; if (m === 'ttfin') return G.ttFin[k] || 0; if (m === 'sent') return G.sent[k] ? 1 : 0; if (m === 'early') return G.early[k] ? 1 : 0; if (m === 'late') return G.late[k] ? 1 : 0; return 0; }
  // ------------------------------------------------------------------ calculators → { times, last, best, cur, goal }
  function dayCount(G, m, thr) { var t = 0, last = '', best = 0; G.all.forEach(function (k) { var v = val(G, m, k); if (v > best) best = v; if (v >= thr) { t++; last = k; } }); return { times: t, last: last, best: best, cur: best, goal: thr }; }
  function bucketCount(G, m, thr, of) { var b = {}; G.all.forEach(function (k) { var key = of(k); b[key] = (b[key] || 0) + val(G, m, k); }); var t = 0, last = '', best = 0; Object.keys(b).sort().forEach(function (k) { if (b[k] > best) best = b[k]; if (b[k] >= thr) { t++; last = k; } }); return { times: t, last: last, best: best, cur: best, goal: thr }; }
  function offd(k) { try { return !!(window.hubOff && window.hubOff.isOff(k)); } catch (e) { return false; } }
  function runs(G, test, L) {   // consecutive calendar days where test(k) is true; a day off with nothing counts as a free day (never a run of days off only). Counts every run of length >= L
    var t = 0, best = 0, run = 0, real = 0, last = '', cur = 0, first = G.all[0], end = today();
    if (!first) return { times: 0, last: '', best: 0, cur: 0, goal: L };
    var k = first, counted = false, g = 0;
    while (k <= end && g++ < 6000) { var ok = test(k), fr = !ok && offd(k); if (ok || fr) { run++; if (ok) real++; if (real && run > best) best = run; if (real && run >= L && !counted) { t++; last = k; counted = true; } } else { run = 0; real = 0; counted = false; } k = add(k, 1); }
    var kk = end, r = 0, rl = 0, c = 0; while (c++ < 6000) { var o2 = test(kk), f2 = !o2 && offd(kk); if (o2) { r++; rl++; } else if (f2) r++; else if (kk === end) { kk = add(kk, -1); continue; } else break; kk = add(kk, -1); } cur = rl ? r : 0;
    return { times: t, last: last, best: best, cur: cur, goal: L };
  }
  function totalAt(G, m, thr) {   // milestone: reached once the running total hits thr; date = the day it happened
    var run = 0, last = '', ks = G.all; for (var i = 0; i < ks.length; i++) { run += val(G, m, ks[i]); if (run >= thr && !last) last = ks[i]; }
    var tot = m === 'won' ? Math.max(run, G.wonRows.length) : run; return { times: tot >= thr ? 1 : 0, last: tot >= thr ? last || today() : '', best: tot, cur: tot, goal: thr };
  }
  function wonUsdAt(G, thr) { return { times: G.wonUsd >= thr ? 1 : 0, last: '', best: Math.round(G.wonUsd), cur: Math.round(G.wonUsd), goal: thr }; }
  function activeDays(G, thr) { var n = G.days.filter(function (k) { return G.P[k].entries > 0; }).length; return { times: n >= thr ? 1 : 0, last: '', best: n, cur: n, goal: thr }; }
  function records(G, m) { var t = 0, max = 0, last = ''; G.all.forEach(function (k) { var v = val(G, m, k); if (v > max && max > 0) { t++; last = k; } if (v > max) max = v; }); return { times: t, last: last, best: max, cur: max, goal: max + 1 }; }
  function bounce(G) { var t = 0, last = '', g = G.goal.day; G.all.forEach(function (k, i) { if (i && val(G, 'entries', k) >= g && val(G, 'entries', G.all[i - 1]) < g / 2) { t++; last = k; } }); return { times: t, last: last, best: t, cur: t, goal: 1 }; }
  function lessons(G, thr) { var n = G.lostWith.length; return { times: n >= thr ? 1 : 0, last: '', best: n, cur: n, goal: thr }; }
  function atTarget(G, mult) { return dayCount(G, 'entries', Math.max(1, Math.round(G.goal.day * mult))); }
  // ------------------------------------------------------------------ the list
  var DEFS = [];
  function A(cat, icon, name, desc, f) { DEFS.push({ id: 'a' + DEFS.length, cat: cat, icon: icon, name: name, desc: desc, f: f }); }
  (function build() {
    [10, 25, 50, 75, 100, 150].forEach(function (n) { A('Day End', '✎', n + ' entries in a day', 'Log ' + n + ' or more Day End entries in one day.', function (G) { return dayCount(G, 'entries', n); }); });
    A('Day End', '◎', 'Hit the daily target', 'Reach your daily entry target.', function (G) { return atTarget(G, 1); });
    A('Day End', '◎◎', 'Double target', 'Reach twice your daily target in one day.', function (G) { return atTarget(G, 2); });
    A('Day End', '◎◎◎', 'Triple target', 'Reach three times your daily target in one day.', function (G) { return atTarget(G, 3); });
    [3, 5, 10, 20].forEach(function (n) { A('Day End', '▲', n + ' days at target in a row', 'Reach the daily target ' + n + ' days running.', function (G) { return runs(G, function (k) { return val(G, 'entries', k) >= G.goal.day; }, n); }); });
    [3, 7, 14, 30, 60, 100].forEach(function (n) { A('Consistency', '🔥', n + '-day streak', 'Log entries ' + n + ' days in a row.', function (G) { return runs(G, function (k) { return val(G, 'entries', k) > 0; }, n); }); });
    A('Day End', '▣', 'Weekly target', 'Reach your weekly entry target (Sun–Sat).', function (G) { return bucketCount(G, 'entries', G.goal.week, sunOf); });
    A('Day End', '▣▣', 'Double weekly target', 'Reach twice your weekly target in a week.', function (G) { return bucketCount(G, 'entries', G.goal.week * 2, sunOf); });
    A('Day End', '▦', 'Busy month', 'Log 400 or more entries in a month.', function (G) { return bucketCount(G, 'entries', 400, monOf); });
    A('Day End', '▦▦', 'Huge month', 'Log 800 or more entries in a month.', function (G) { return bucketCount(G, 'entries', 800, monOf); });
    A('Day End', '☀', 'Early bird', 'Log an entry before 9 am.', function (G) { return dayCount(G, 'early', 1); });
    A('Day End', '☾', 'Night owl', 'Log an entry after 8 pm.', function (G) { return dayCount(G, 'late', 1); });
    A('Day End', '↯', 'New entries record', 'Beat your best day for entries.', function (G) { return records(G, 'entries'); });
    A('Day End', '↺', 'Bounce back', 'Hit the target the day after a day under half of it.', bounce);
    [100, 500, 1000, 2500, 5000, 10000].forEach(function (n) { A('Day End', '∑', n.toLocaleString('en-US') + ' entries', 'Log ' + n.toLocaleString('en-US') + ' entries in total.', function (G) { return totalAt(G, 'entries', n); }); });
    [10, 20, 30, 50].forEach(function (n) { A('Calls', '✆', n + ' calls in a day', 'Log ' + n + ' or more calls in one day.', function (G) { return dayCount(G, 'calls', n); }); });
    A('Calls', '✆✓', 'Calls target', 'Reach your daily calls target.', function (G) { return dayCount(G, 'calls', G.goal.calls); });
    A('Calls', '↯', 'New calls record', 'Beat your best day for calls.', function (G) { return records(G, 'calls'); });
    [100, 500, 1000, 2500].forEach(function (n) { A('Calls', '∑', n.toLocaleString('en-US') + ' calls', 'Log ' + n.toLocaleString('en-US') + ' calls in total.', function (G) { return totalAt(G, 'calls', n); }); });
    A('Won deals', '★', 'First win', 'Close your first deal.', function (G) { return totalAt(G, 'won', 1); });
    A('Won deals', '★', 'A day with a win', 'Win at least one deal in a day.', function (G) { return dayCount(G, 'won', 1); });
    [2, 3, 5].forEach(function (n) { A('Won deals', '★', n + ' wins in a day', 'Win ' + n + ' or more deals in one day.', function (G) { return dayCount(G, 'won', n); }); });
    A('Won deals', '★★', 'Won target', 'Reach your daily won-deals target.', function (G) { return dayCount(G, 'won', G.goal.won); });
    [3, 5, 10].forEach(function (n) { A('Won deals', '▣', n + ' wins in a week', 'Win ' + n + ' or more deals in a week (Sun–Sat).', function (G) { return bucketCount(G, 'won', n, sunOf); }); });
    [10, 20, 30].forEach(function (n) { A('Won deals', '▦', n + ' wins in a month', 'Win ' + n + ' or more deals in a month.', function (G) { return bucketCount(G, 'won', n, monOf); }); });
    [2, 3, 5].forEach(function (n) { A('Won deals', '🔥', n + ' winning days in a row', 'Win at least one deal ' + n + ' days running.', function (G) { return runs(G, function (k) { return val(G, 'won', k) > 0; }, n); }); });
    [10, 25, 50, 100, 250, 500].forEach(function (n) { A('Won deals', '∑', n + ' deals won', 'Win ' + n + ' deals in total.', function (G) { return totalAt(G, 'won', n); }); });
    [1000, 5000, 10000, 50000].forEach(function (n) { A('Won deals', '$', '$' + n.toLocaleString('en-US') + ' won', 'Close ' + n.toLocaleString('en-US') + ' in total won value.', function (G) { return wonUsdAt(G, n); }); });
    [3, 5, 10].forEach(function (n) { A('Tickets', '🎫', n + ' tickets closed in a day', 'Close ' + n + ' or more tickets in one day.', function (G) { return dayCount(G, 'tickets', n); }); });
    [25, 100, 250, 500].forEach(function (n) { A('Tickets', '∑', n + ' tickets closed', 'Close ' + n + ' tickets in total.', function (G) { return totalAt(G, 'tickets', n); }); });
    [5, 10, 20].forEach(function (n) { A('Tasks', '✓', n + ' tasks done in a day', 'Complete ' + n + ' or more tasks in one day.', function (G) { return dayCount(G, 'done', n); }); });
    A('Tasks', '↯', 'New tasks record', 'Beat your best day for tasks done.', function (G) { return records(G, 'done'); });
    [25, 100, 250, 1000].forEach(function (n) { A('Tasks', '∑', n.toLocaleString('en-US') + ' tasks done', 'Complete ' + n.toLocaleString('en-US') + ' tasks in total.', function (G) { return totalAt(G, 'done', n); }); });
    [5, 10, 20].forEach(function (n) { A('Day End sent', '✉', n + ' days sent in a row', 'Mark Day End as sent ' + n + ' days running.', function (G) { return runs(G, function (k) { return val(G, 'sent', k) > 0; }, n); }); });
    [10, 30, 100].forEach(function (n) { A('Day End sent', '∑', n + ' days sent', 'Mark Day End as sent on ' + n + ' days.', function (G) { return totalAt(G, 'sent', n); }); });
    [7, 30, 100, 250, 365].forEach(function (n) { A('Consistency', '▤', n + ' active days', 'Log entries on ' + n + ' different days.', function (G) { return activeDays(G, n); }); });
    A('Consistency', '▥', 'A full working week', 'Log entries on every working day of a week (Sun–Sat, days off excluded).', function (G) { var t = 0, last = '', best = 0, w = {}, need = 0; for (var i = 0; i < 7; i++) { var dd = new Date(2026, 0, 4 + i); if (!(window.hubOff && window.hubOff.isOff(dd))) need++; } need = need || 7; G.all.forEach(function (k) { if (val(G, 'entries', k) > 0 && !offd(k)) { var s = sunOf(k); w[s] = (w[s] || 0) + 1; } }); Object.keys(w).sort().forEach(function (s) { if (w[s] > best) best = w[s]; if (w[s] >= need) { t++; last = s; } }); return { times: t, last: last, best: best, cur: best, goal: need }; });
    [5, 10, 25].forEach(function (n) { A('Lessons', '✎', n + ' lost deals with a reason', 'Note why ' + n + ' lost deals were lost.', function (G) { return lessons(G, n); }); });
    // Round 182: ticket time (R181 timer)
    var HM = function (m) { return m % 60 ? (Math.floor(m / 60) + 'h ' + (m % 60) + 'm') : (m / 60) + ' hour' + (m === 60 ? '' : 's'); };
    [120, 240, 360].forEach(function (m) { A('Ticket time', '⏱', HM(m) + ' of ticket time in a day', 'Spend ' + HM(m) + ' on tickets in one day.', function (G) { return dayCount(G, 'ttmin', m); }); });
    [10, 50, 100, 250, 500].forEach(function (h) { A('Ticket time', '∑', h + ' hours of ticket time', 'Spend ' + h + ' hours on tickets in total.', function (G) { return totalAt(G, 'ttmin', h * 60); }); });
    [60, 180, 300].forEach(function (m) { A('Ticket time', '⏳', 'One ticket worked for ' + HM(m), 'Work a single ticket for ' + HM(m) + ' or more.', function (G) { var best = Math.round(G.ttLongest / 60000), t = 0, last = ''; G.tt.forEach(function (x) { if (x.ms >= m * 60000) { t++; last = x.finDay || x.home; } }); return { times: t, last: last, best: best, cur: best, goal: m }; }); });
    [3, 5, 10].forEach(function (n) { A('Ticket time', '🎫', n + ' tickets timed in a day', 'Start or work ' + n + ' different timed tickets in one day.', function (G) { return dayCount(G, 'ttn', n); }); });
    [3, 5, 8].forEach(function (n) { A('Ticket time', '✔', n + ' tickets finished in a day', 'Finish ' + n + ' timed tickets in one day.', function (G) { return dayCount(G, 'ttfin', n); }); });
    [10, 50, 100, 250].forEach(function (n) { A('Ticket time', '∑', n + ' timed tickets finished', 'Finish ' + n + ' timed tickets in total.', function (G) { return totalAt(G, 'ttfin', n); }); });
    [1, 10, 25].forEach(function (n) { A('Ticket time', '⚡', n === 1 ? 'Quick fix' : n + ' quick fixes', n === 1 ? 'Finish a timed ticket in under 15 minutes.' : 'Finish ' + n + ' timed tickets in under 15 minutes each.', function (G) { var t = 0, last = ''; G.tt.forEach(function (x) { if (x.fin && x.ms > 0 && x.ms < 900000) { t++; last = x.finDay; } }); return { times: t >= n ? 1 : 0, last: t >= n ? last : '', best: t, cur: t, goal: n }; }); });
    [1, 10].forEach(function (n) { A('Ticket time', '⏯', n === 1 ? 'Paused and continued' : n + ' tickets paused and continued', 'Pause a timed ticket and pick it up again' + (n > 1 ? ' on ' + n + ' tickets.' : '.'), function (G) { var t = 0, last = ''; G.tt.forEach(function (x) { if (x.sessions >= 2) { t++; last = x.finDay || x.home; } }); return { times: t >= n ? 1 : 0, last: t >= n ? last : '', best: t, cur: t, goal: n }; }); });
    [3, 5].forEach(function (n) { A('Ticket time', '🗂', n + ' ticket types timed', 'Time tickets of ' + n + ' different types.', function (G) { var o = {}; G.tt.forEach(function (x) { if (x.tag !== 'No type') o[x.tag] = 1; }); var c = Object.keys(o).length; return { times: c >= n ? 1 : 0, last: '', best: c, cur: c, goal: n }; }); });
    [3, 5, 10].forEach(function (n) { A('Ticket time', '🔥', n + ' days of ticket time in a row', 'Track ticket time ' + n + ' days running (days off do not break it).', function (G) { return runs(G, function (k) { return val(G, 'ttmin', k) > 0; }, n); }); });
  })();
  var CATS = ['Day End', 'Calls', 'Won deals', 'Tickets', 'Ticket time', 'Tasks', 'Day End sent', 'Consistency', 'Lessons'];
  function compute() { var G = gather(); return DEFS.map(function (d) { var r = {}; try { r = d.f(G); } catch (e) { r = { times: 0, best: 0, cur: 0, goal: 1 }; } return { id: d.id, cat: d.cat, icon: d.icon, name: d.name, desc: d.desc, times: r.times || 0, last: r.last || '', best: r.best || 0, cur: r.cur || 0, goal: r.goal || 1 }; }); }

  // ------------------------------------------------------------------ section (overlay page)
  var ov = null, F = { show: 'all', cat: 'All' }, cache = null;
  function card(a) {
    var on = a.times > 0, pct = on ? 100 : Math.max(0, Math.min(100, Math.round(a.cur / Math.max(1, a.goal) * 100)));
    return '<div class="r100-a' + (on ? ' on' : '') + '"><i class="r100-ic">' + esc(a.icon) + '</i><div class="r100-tx"><b>' + esc(a.name) + '</b><small>' + esc(a.desc) + '</small>' +
      (on ? '<span class="r100-meta">' + (a.last ? 'last ' + esc(/^\d{4}-\d\d$/.test(a.last) ? a.last : nice(a.last)) : 'earned') + (a.best > a.goal ? ' · best ' + a.best.toLocaleString('en-US') : '') + '</span>' : '<span class="r100-meta">' + Math.min(a.cur, a.goal).toLocaleString('en-US') + ' / ' + a.goal.toLocaleString('en-US') + '</span><s style="width:' + pct + '%"></s>') + '</div><em class="r100-n">' + (on ? '×' + a.times.toLocaleString('en-US') : '–') + '</em></div>';
  }
  function paint() {
    if (!ov) return; var L = cache || (cache = compute()), earned = L.filter(function (a) { return a.times > 0; }), total = earned.reduce(function (s, a) { return s + a.times; }, 0);
    var shown = L.filter(function (a) { return (F.cat === 'All' || a.cat === F.cat) && (F.show === 'all' || (F.show === 'earned' ? a.times > 0 : a.times === 0)); }).sort(function (a, b) { return (b.times > 0) - (a.times > 0) || b.times - a.times || (b.cur / b.goal) - (a.cur / a.goal); });
    var seg = function (id, items, cur) { return '<span class="r100-seg">' + items.map(function (x) { return '<button type="button" data-r100="' + id + '" data-v="' + esc(x[0]) + '" class="' + (cur === x[0] ? 'on' : '') + '">' + esc(x[1]) + '</button>'; }).join('') + '</span>'; };
    // Round 102: grouped by section – summary tiles, "next up", one header per group (unlocked x / y + bar), collapsible
    var pctOf = function (a) { return a.times > 0 ? 100 : Math.max(0, Math.min(100, Math.round(a.cur / Math.max(1, a.goal) * 100))); };
    var by = {}; shown.forEach(function (a) { (by[a.cat] = by[a.cat] || []).push(a); });
    var next = L.filter(function (a) { return a.times === 0 && a.cur > 0; }).sort(function (a, b) { return pctOf(b) - pctOf(a); }).slice(0, 3);
    var groups = CATS.filter(function (c) { return by[c]; }).map(function (c) {
      var all = L.filter(function (a) { return a.cat === c; }), got = all.filter(function (a) { return a.times > 0; }), col = !!(F.col && F.col[c]), pc = Math.round(100 * got.length / Math.max(1, all.length));
      return '<section class="r100-grp' + (col ? ' col' : '') + '" data-grp="' + esc(c) + '"><button type="button" class="r100-gh" data-r100="grp" data-v="' + esc(c) + '" aria-expanded="' + (col ? 'false' : 'true') + '"><b>' + esc(c) + '</b><span>' + got.length + ' / ' + all.length + ' unlocked</span><s><i style="width:' + pc + '%"></i></s><em>' + (col ? '＋' : '－') + '</em></button>' +
        (col ? '' : '<div class="r100-grid">' + by[c].map(card).join('') + '</div>') + '</section>';
    }).join('');
    var seg = function (id, items, cur) { return '<span class="r100-seg">' + items.map(function (x) { return '<button type="button" data-r100="' + id + '" data-v="' + esc(x[0]) + '" class="' + (cur === x[0] ? 'on' : '') + '">' + esc(x[1]) + '</button>'; }).join('') + '</span>'; };
    var tile = function (n, l) { return '<div class="r100-tl"><b>' + n + '</b><small>' + l + '</small></div>'; };
    ov.querySelector('.r100-pg').innerHTML = '<header><button type="button" class="r100-x" data-r100="close" aria-label="Close">✕</button><div><h2>Achievements</h2><p>' + earned.length + ' of ' + L.length + ' unlocked · earned ' + total.toLocaleString('en-US') + ' times in total</p></div></header>' +
      '<div class="r100-tiles">' + tile(earned.length + ' / ' + L.length, 'unlocked') + tile(total.toLocaleString('en-US'), 'times earned') + tile(CATS.filter(function (c) { var x = L.filter(function (a) { return a.cat === c; }); return x.length && x.every(function (a) { return a.times > 0; }); }).length + ' / ' + CATS.length, 'groups complete') + '</div>' +
      (next.length && F.show !== 'earned' ? '<div class="r100-next"><small>Next up</small>' + next.map(function (a) { return '<span title="' + esc(a.desc) + '"><i>' + esc(a.icon) + '</i>' + esc(a.name) + ' <em>' + pctOf(a) + '%</em></span>'; }).join('') + '</div>' : '') +
      '<div class="r100-bar">' + seg('show', [['all', 'All'], ['earned', 'Earned'], ['locked', 'Locked']], F.show) + seg('cat', [['All', 'All groups']].concat(CATS.map(function (c) { return [c, c]; })), F.cat) + '</div>' +
      (groups || '<p class="r100-empty">Nothing here yet.</p>');
  }
  function open() {
    close(); cache = null; ov = D.createElement('div'); ov.id = 'r100Ach'; ov.className = 'r100-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Achievements'); ov.innerHTML = '<div class="r100-pg"></div>'; D.body.appendChild(ov); paint();
    ov.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r100]'); if (!b) return; var a = b.getAttribute('data-r100'); if (a === 'close') close(); else if (a === 'show') { F.show = b.getAttribute('data-v'); paint(); } else if (a === 'cat') { F.cat = b.getAttribute('data-v'); paint(); } else if (a === 'grp') { var g = b.getAttribute('data-v'); F.col = F.col || {}; F.col[g] = !F.col[g]; paint(); } });
  }
  function close() { if (ov) { ov.remove(); ov = null; } }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r100a=open]'); if (b) { e.preventDefault(); open(); } }, true);
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov) { e.stopImmediatePropagation(); close(); } }, true);
  // new "×" → toast + confetti (first run only records the starting point)
  function watch() {
    try {
      var L = compute(), snap = jg('hub_r100_snap', null), now = {}; L.forEach(function (a) { now[a.id] = a.times; });
      if (snap) { var up = L.filter(function (a) { return a.times > (snap[a.id] || 0); }); if (up.length) { toast('Achievement: ' + up[0].name + (up.length > 1 ? ' (+' + (up.length - 1) + ' more)' : '')); try { window.hubR88b.confetti(); } catch (e) {} } }
      localStorage.setItem('hub_r100_snap', JSON.stringify(now)); cache = null;
    } catch (e) {}
  }
  setTimeout(watch, 9000); setInterval(function () { if (!D.hidden) watch(); }, 60000);
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Achievements', icon: '★', fn: open });
  window.hubAch = { open: open, close: close, compute: compute, defs: DEFS };
})();

// ===== Round 100 (part 2): fix deals straight from Tasks – smart folders "No deal stage" and "No HubSpot link" =====
(function () {
  'use strict';
  if (window.__r100f) return; window.__r100f = true;
  var D = document, $ = function (i) { return D.getElementById(i); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  var STAGES = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  var mode = '', shownN = 30;
  function proper(u) { try { return !!(window.hubLink && window.hubLink.id(String(u || '').trim())); } catch (e) { return false; } }
  // one entry per deal: { key, name, tasks, stage, hasLink }
  // R168: scan() parsed every task and looked up its deal twice per tick (every 1.5 s while Tasks is open): 2-4 s of freezing with real data.
  // The result is now reused for 8 s while the task list is unchanged, and dropped at once on any click / change / bust.
  var SC = null, SCt = 0, SCraw = '';
  function scanDirty() { SC = null; }
  D.addEventListener('click', scanDirty, true); D.addEventListener('change', scanDirty, true);
  try { if (window.hubCalls && window.hubCalls.bust && !window.hubCalls.__r168b) { var ob = window.hubCalls.bust; window.hubCalls.bust = function () { scanDirty(); return ob.apply(this, arguments); }; window.hubCalls.__r168b = 1; } } catch (e) {}
  function scan() {
    var raw = ''; try { raw = localStorage.getItem('followTasks_v1') || ''; } catch (e) {}
    var now = Date.now(); if (SC && raw === SCraw && now - SCt < 8000) return SC;
    SC = scanNow(); SCraw = raw; SCt = now; return SC;
  }
  function scanNow() {
    var T = ((jg('followTasks_v1', {}) || {}).tasks || []).filter(function (t) { return t && !t.done; }), map = {}, HC = window.hubCalls, out = { stage: [], link: [] };
    T.forEach(function (t) {
      var d = null; try { d = HC && HC.dealForTask(t); } catch (e) {} if (!d || !d.key) return;
      var o = map[d.key] || (map[d.key] = { key: d.key, name: d.name || (t.src && t.src.deal) || '(no name)', n: 0, stage: d.stage || '', links: d.links || [], plan: d.plan || '', billing: d.billing || '', price: d.price || '' }); o.n++;
    });
    Object.keys(map).forEach(function (k) { var o = map[k]; if (!o.stage) out.stage.push(o); if (!o.links.some(proper)) out.link.push(o); });
    out.stage.sort(function (a, b) { return b.n - a.n; }); out.link.sort(function (a, b) { return b.n - a.n; }); return out;
  }
  function addEntry(o, e, label) {
    var f = $('fDay'), w = f && f.contentWindow; if (!w || !w.__hubAddTask) { toast('Day End is still loading, try again in a moment'); return false; }
    var td = today(), ref = w.__hubAddTask(e, td, ''); try { if (window.hubCalls && window.hubCalls.bust) window.hubCalls.bust(); } catch (x) {}
    try { if (window.hubKit) window.hubKit.undo(label, function () { try { w.__hubRemoveTask(ref); window.hubCalls.bust(); } catch (z) {} paint(); }); else toast(label); } catch (x2) {}
    try { if (window.hubTools) window.hubTools.log(label); } catch (x3) {}
    return true;
  }
  // Round 103: by default the change lives in the app only; it goes into Day End only when you allowed that in Settings
  function appOnly(o, label, fn, undo) {
    try { fn(); } catch (x) { toast('Could not save that'); return false; }
    try { if (window.hubCalls && window.hubCalls.bust) window.hubCalls.bust(); } catch (x1) {}
    try { if (window.hubKit) window.hubKit.undo(label, function () { try { undo(); window.hubCalls.bust(); } catch (z) {} paint(); }); else toast(label); } catch (x2) {}
    try { if (window.hubTools) window.hubTools.log(label); } catch (x3) {}
    return true;
  }
  function toDay() { return !!(window.hubToDay && window.hubToDay.on()); }
  function setStage(o, stage) {
    if (!toDay()) { var oldP = window.hubDeals.placeOf(o.key); return appOnly(o, o.name + ' set to ' + stage, function () { window.hubDeals.appStage(o.key, stage); }, function () { window.hubDeals.setPlace(o.key, oldP); }); }
    var e = { number: (o.links[0] || ''), deal: o.name, notes: 'Stage set to ' + stage + ' (from Tasks)', stage: stage, plan: '', billing: '', price: '' };
    if (stage === 'Closed Won All') { e.plan = o.plan; e.billing = o.billing; e.price = o.price; }
    return addEntry(o, e, o.name + ' set to ' + stage);
  }
  function setLink(o, url) {
    url = String(url || '').trim(); if (window.hubLink) url = window.hubLink.clean(url);
    if (!proper(url)) { toast('Paste a HubSpot deal link (it must contain the deal id)'); return false; }
    if (!toDay()) return appOnly(o, 'HubSpot link added to ' + o.name, function () { window.hubDeals.appLink(o.key, url); }, function () { window.hubDeals.appLinkRemove(o.key, url); });
    return addEntry(o, { number: url, deal: o.name, notes: 'HubSpot link added (from Tasks)', stage: o.stage || '', plan: '', billing: '', price: '' }, 'HubSpot link added to ' + o.name);
  }
  // ---------------------------------------------------------------- UI
  function host() { return $('r100Fix'); }
  function paint() {
    var h = host(); if (!h) return; var S = scan();
    if (!mode) {   // a quiet strip above the list shows what needs fixing; tap to open the fix list
      D.body.classList.remove('r100-fix'); if (!S.stage.length && !S.link.length) { h.style.display = 'none'; return; }
      var st = '<div class="r100-strip">' + (S.stage.length ? '<button type="button" class="r100-chip r100-sb" data-r100c="stage">🧩 ' + S.stage.length + ' deal' + (S.stage.length > 1 ? 's' : '') + ' with open tasks have no stage</button>' : '') + (S.link.length ? '<button type="button" class="r100-chip r100-sb" data-r100c="link">🔗 ' + S.link.length + ' without a HubSpot link</button>' : '') + '</div>';
      h.style.display = ''; h.classList.add('r100-quiet'); if (h.__h !== st) { h.__h = st; h.innerHTML = st; } return;
    }
    h.classList.remove('r100-quiet'); var L = S[mode], title = mode === 'stage' ? 'No deal stage' : 'No HubSpot link';
    h.style.display = ''; D.body.classList.add('r100-fix');
    var rows = L.slice(0, shownN).map(function (o, i) {
      var ctl = mode === 'stage'
        ? '<select class="r100-in" data-r100f="stage" data-i="' + i + '" aria-label="Deal stage"><option value="">Choose stage…</option>' + STAGES.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</select>'
        : '<input class="r100-in" type="text" data-r100f="link" data-i="' + i + '" placeholder="Paste the HubSpot deal link" autocomplete="off" aria-label="HubSpot deal link"><button type="button" class="r100-b" data-r100f="savelink" data-i="' + i + '">Save</button>';
      return '<div class="r100-row"><div class="r100-nm"><b>' + esc(o.name) + '</b><small>' + o.n + ' open task' + (o.n > 1 ? 's' : '') + '</small></div><div class="r100-ctl">' + ctl + '<button type="button" class="r100-b ghost" data-r100f="copy" data-i="' + i + '" title="Copy the deal name to search HubSpot">Copy name</button></div></div>';
    }).join('');
    var html = '<div class="r100-fh"><b>' + title + '</b><span>' + L.length + ' deal' + (L.length === 1 ? '' : 's') + ' with open tasks' + (mode === 'stage' ? ' – pick the stage' : ' – paste the link') + '</span><button type="button" class="r100-b ghost" data-r100f="close">Done</button></div>' + (rows || '<p class="r100-empty">Nothing to fix here. ✓</p>') + (L.length > shownN ? '<button type="button" class="r100-b more" data-r100f="more">Show more (' + (L.length - shownN) + ')</button>' : '');
    h._list = L.slice(0, shownN); if (h.__h === html) return; h.__h = html; h.innerHTML = html;   // only when something changed, so typing in a link box is never wiped
  }
  function ensureHost() {
    var tv = $('tasksView'); if (!tv) return null; var h = host(); if (h && h.isConnected) return h;
    var lb = $('tkList'); if (!lb || !lb.parentNode) return null; h = D.createElement('section'); h.id = 'r100Fix'; h.className = 'r100-fix'; h.style.display = 'none'; lb.parentNode.insertBefore(h, lb);
    h.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-r100f]'); if (!b) return; var a = b.getAttribute('data-r100f'), o = (h._list || [])[+b.getAttribute('data-i')];
      if (a === 'close') { mode = ''; paint(); markChips(); } else if (a === 'more') { shownN += 30; paint(); }
      else if (a === 'copy' && o) { try { window.hubLib.copy(o.name); toast('Name copied'); } catch (x) {} }
      else if (a === 'savelink' && o) { var inp = h.querySelector('input[data-r100f=link][data-i="' + b.getAttribute('data-i') + '"]'); if (inp && setLink(o, inp.value)) { setTimeout(function () { paint(); markChips(); }, 250); } }
    });
    h.addEventListener('change', function (e) { var s = e.target; if (s.getAttribute && s.getAttribute('data-r100f') === 'stage' && s.value) { var o = (h._list || [])[+s.getAttribute('data-i')]; if (o && setStage(o, s.value)) setTimeout(function () { paint(); markChips(); }, 250); } });
    h.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-r100f') === 'link') { var o = (h._list || [])[+e.target.getAttribute('data-i')]; if (o && setLink(o, e.target.value)) setTimeout(function () { paint(); markChips(); }, 250); } });
    return h;
  }
  function chips() {
    var fo = $('tkFolders'); if (!fo) return; var S = scan();
    function chip(id, label, n) { var b = fo.querySelector('[data-r100c="' + id + '"]'); if (!b) { b = D.createElement('button'); b.type = 'button'; b.className = 'tk-fo r100-chip'; b.setAttribute('data-r100c', id); fo.appendChild(b); } var html = label + ' <span class="tk-n">' + n + '</span>'; if (b.__h !== html) { b.innerHTML = html; b.__h = html; } b.classList.toggle('on', mode === id); }
    chip('stage', '🧩 No deal stage', S.stage.length); chip('link', '🔗 No HubSpot link', S.link.length);
  }
  function markChips() { var fo = $('tkFolders'); if (!fo) return; Array.prototype.forEach.call(fo.querySelectorAll('.r100-chip'), function (b) { b.classList.toggle('on', mode === b.getAttribute('data-r100c')); }); }
  D.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-r100c]'); if (c) { var id = c.getAttribute('data-r100c'); mode = mode === id ? '' : id; shownN = 30; ensureHost(); paint(); markChips(); return; }
    var f = e.target.closest && e.target.closest('#tkFolders .tk-fo:not(.r100-chip),#tkFolders .tkdd-i'); if (f && mode) { mode = ''; paint(); markChips(); }
  }, true);
  var T = 0; function tick() { T = 0; if (D.hidden) return; var tv = $('tasksView'); if (!tv || tv.style.display === 'none' || !tv.getClientRects().length) {   /* R168: no forced layout while the view is hidden */ if (mode) { mode = ''; D.body.classList.remove('r100-fix'); } return; } ensureHost(); chips(); paint(); }
  setInterval(tick, 1500); D.addEventListener('click', function () { if (!T) T = setTimeout(tick, 300); }, true);
})();
