// ===== Round 165: Reports section – report types, any day or period, saved reports, export (Excel / CSV / PDF / copy / print) =====
(function () {
  'use strict';
  if (window.__hubR165) return; window.__hubR165 = true;
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var SK = 'hub_r165_saved', CK = 'hub_r165_cur';
  var PER = [['today', 'Today'], ['yesterday', 'Yesterday'], ['7', '7 days'], ['30', '30 days'], ['month', 'This month'], ['lastmonth', 'Last month'], ['year', 'This year'], ['all', 'All time'], ['custom', 'Custom']];
  var GRP = [['day', 'By day'], ['week', 'By week'], ['month', 'By month']];
  var V = Object.assign({ rv: 'home', rs: 'reports', type: 'daily', per: '7', from: '', to: '', g: 'day', pg: 'weekday', inc: 'tcwko', tt: 1, dk: '', dq: '', rq: '' }, ls(CK, {}));
  var sid = '', last = null, T = {};

  function dAdd(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function rangeOf(per, f, t) {
    var n = new Date(), T0 = ymd(n), a = '', b = '', lb = '';
    if (per === 'today') { a = b = T0; lb = 'Today'; }
    else if (per === 'yesterday') { a = b = ymd(dAdd(n, -1)); lb = 'Yesterday'; }
    else if (per === '7' || per === '30') { a = ymd(dAdd(n, 1 - (+per))); b = T0; lb = 'Last ' + per + ' days'; }
    else if (per === 'month') { a = T0.slice(0, 8) + '01'; b = T0; lb = n.toLocaleString('en', { month: 'long', year: 'numeric' }); }
    else if (per === 'lastmonth') { var lm = new Date(n.getFullYear(), n.getMonth() - 1, 1); a = ymd(lm); b = ymd(new Date(n.getFullYear(), n.getMonth(), 0)); lb = lm.toLocaleString('en', { month: 'long', year: 'numeric' }); }
    else if (per === 'year') { a = n.getFullYear() + '-01-01'; b = T0; lb = String(n.getFullYear()); }
    else if (per === 'custom') { a = f || ''; b = t || ''; if (a && b && a > b) { var z = a; a = b; b = z; } lb = a && b ? (a === b ? a : a + ' to ' + b) : (a ? 'From ' + a : (b ? 'Until ' + b : 'All time')); }
    else { lb = 'All time'; }
    return { a: a, b: b, label: lb, all: !a && !b };
  }
  function inR(k, r) { return !!k && (!r.a || k >= r.a) && (!r.b || k <= r.b); }
  function gk(day, g) { if (g === 'month') return day.slice(0, 7); if (g === 'week') { var d = new Date(day + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); } return day; }
  function glab(k, g) { return g === 'week' ? 'Week of ' + k : k; }
  function noAns(t) { return /no answer|did not pick|didn't pick|not pick|no response|unreachable|left message|voicemail/i.test(String(t || '')); }
  function txtOf(it) { return typeof it === 'string' ? it : [it && it.notes, it && it.text, it && it.reason].join(' '); }
  function money(n) { return n ? '$' + (Math.round(n * 100) / 100).toLocaleString() : ''; }
  function B() { return window.hubDashBuilder; }
  function brows(src, r, extra) { var f = Object.assign({ period: r.all ? 'all' : 'custom', from: r.a, to: r.b, stage: '', plan: '', billing: '', reason: '', text: '', open: '' }, extra || {}); try { return B().apply({ source: src, f: f }); } catch (e) { return []; } }

  // ---- Day End data per day (one pass, cached for this render) ----
  function dayData(r) {
    var out = {}, DY = {}; try { DY = readDays() || {}; } catch (e) {}
    Object.keys(DY).forEach(function (k) {
      if (!inR(k, r)) return; var hs = (DY[k] && DY[k].hours) || {}, o = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0, ans: 0, tot: 0, hrs: 0, hours: {} };
      Object.keys(hs).forEach(function (hk) {
        var b = hs[hk] || {}, h = parseInt(String(hk).slice(0, 2), 10), n = 0, ho = o.hours[h] = o.hours[h] || { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0, ans: 0, tot: 0 };
        ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(function (s) { (b[s] || []).forEach(function (it) { o[s]++; ho[s]++; n++; if (s !== 'tickets') { o.tot++; ho.tot++; if (!noAns(txtOf(it))) { o.ans++; ho.ans++; } } else { ho.tot++; if (!noAns(txtOf(it))) ho.ans++; } }); });
        o.other += (b.other || []).length; ho.other += (b.other || []).length; if (n || (b.other || []).length) o.hrs++;
      });
      try { o.tickets = window.hubTk.n(hs); } catch (e) {}
      o.all = o.tasks + o.calls + o.whatsapp + o.tickets + o.other; if (o.all) out[k] = o;
    });
    return out;
  }
  function countByDay(src, r) { var m = {}; brows(src, r).forEach(function (x) { if (x.day) m[x.day] = (m[x.day] || 0) + 1; }); return m; }
  function sumCols(rows, cols) { var t = cols.map(function () { return 0; }); rows.forEach(function (r) { cols.forEach(function (c, i) { t[i] += +r[c] || 0; }); }); return t; }
  function pct(a, b) { return b ? Math.round(a * 100 / b) + '%' : '–'; }

  // ---- Report types ----
  var TYPES = [
    { id: 'daily', name: 'Day End summary', ds: 'Entries per day, week or month, with wins and hours worked.', grp: 1,
      run: function (r, g) {
        var D = dayData(r), W = countByDay('won', r), L = countByDay('lost', r), A = {};
        var keys = {}; Object.keys(D).concat(Object.keys(W), Object.keys(L)).forEach(function (k) { if (inR(k, r)) keys[k] = 1; });
        Object.keys(keys).forEach(function (k) { var x = gk(k, g), o = A[x] = A[x] || { e: 0, t: 0, c: 0, w: 0, tk: 0, ot: 0, won: 0, lost: 0, h: 0, d: 0 }, d = D[k]; if (d) { o.e += d.all; o.t += d.tasks; o.c += d.calls; o.w += d.whatsapp; o.tk += d.tickets; o.ot += d.other; o.h += d.hrs; o.d++; } o.won += W[k] || 0; o.lost += L[k] || 0; });
        var fxo = null; try { fxo = window.hubHR && window.hubHR.fixed().on ? window.hubHR : null; } catch (e) {}   // R227: Overtime column only while the fixed shift is on
        Object.keys(keys).forEach(function (k) { var x = gk(k, g); if (A[x]) A[x].ovt = (A[x].ovt || 0) + (fxo ? fxo.overtime(k) : 0); });
        var rows = Object.keys(A).sort().reverse().map(function (k) { var o = A[k], r1 = [glab(k, g), o.e, o.t, o.c, o.w, o.tk, o.ot, o.won, o.lost, o.h]; if (fxo) r1.push(Math.round((o.ovt || 0) / 36e5 * 100) / 100); return r1; });
        var tot = sumCols(rows, fxo ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [1, 2, 3, 4, 5, 6, 7, 8, 9]);
        return { cols: ['Date', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Other', 'Won', 'Lost', 'Hours with entries'].concat(fxo ? ['Overtime (h)'] : []), rows: rows, total: tot, num: 1, kpi: [['Entries', tot[0]], ['Days with entries', Object.keys(D).length], ['Average a day', Object.keys(D).length ? Math.round(tot[0] / Object.keys(D).length) : 0], ['Won', tot[6]]] };
      } },
    { id: 'hourly', name: 'Hourly activity', ds: 'Which hours you work the most, and how many were answered.',
      run: function (r) {
        var D = dayData(r), H = {}; Object.keys(D).forEach(function (k) { Object.keys(D[k].hours).forEach(function (h) { var s = D[k].hours[h], o = H[h] = H[h] || { t: 0, c: 0, w: 0, tk: 0, a: 0, n: 0 }; o.t += s.tasks; o.c += s.calls; o.w += s.whatsapp; o.tk += s.tickets; o.a += s.ans; o.n += s.tot; }); });
        var rows = Object.keys(H).map(Number).sort(function (a, b) { return a - b; }).map(function (h) { var o = H[h]; return [(h % 12 || 12) + (h >= 12 ? ' pm' : ' am'), o.t + o.c + o.w + o.tk, o.t, o.c, o.w, o.tk, pct(o.a, o.n)]; });
        var tot = sumCols(rows, [1, 2, 3, 4, 5]), best = rows.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
        return { cols: ['Hour', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Answered'], rows: rows, total: tot.concat(['']), num: 1, kpi: [['Entries', tot[0]], ['Busiest hour', best ? best[0] : '–'], ['Hours used', rows.length]] };
      } },
    { id: 'calls', name: 'Calls & WhatsApp', ds: 'Calls and WhatsApp per day with the answered rate.', grp: 1,
      run: function (r, g) {
        var D = dayData(r), A = {}; Object.keys(D).forEach(function (k) { var x = gk(k, g), o = A[x] = A[x] || { c: 0, w: 0, a: 0, n: 0 }, d = D[k]; var c = 0, w = 0, a = 0, n = 0; Object.keys(d.hours).forEach(function (h) { var s = d.hours[h]; c += s.calls; w += s.whatsapp; }); o.c += d.calls; o.w += d.whatsapp; o.a += d.ans; o.n += d.tot; });
        var rows = Object.keys(A).sort().reverse().filter(function (k) { return A[k].c || A[k].w; }).map(function (k) { var o = A[k]; return [glab(k, g), o.c, o.w, o.c + o.w, pct(o.a, o.n)]; });
        var tot = sumCols(rows, [1, 2, 3]);
        return { cols: ['Date', 'Calls', 'WhatsApp', 'Total', 'Answered (all entries)'], rows: rows, total: tot.concat(['']), num: 1, kpi: [['Calls', tot[0]], ['WhatsApp', tot[1]], ['Total', tot[2]]] };
      } },
    { id: 'sales', name: 'Won deals', ds: 'Every won deal in the period with plan, billing and price.',
      run: function (r) {
        var L = brows('won', r).sort(function (a, b) { return String(b.day).localeCompare(String(a.day)); }), sum = 0;
        var rows = L.map(function (x) { sum += x.price || 0; return [x.day || '', x.name || '', x.plan || '', x.billing || '', x.price || 0]; });
        return { cols: ['Date', 'Deal', 'Plan', 'Billing', 'Price'], rows: rows, total: ['', '', '', sum], num: 4, money: [4], kpi: [['Won deals', rows.length], ['Total value', money(sum) || '$0'], ['Average', rows.length ? money(sum / rows.length) || '$0' : '–']], note: r.all ? 'All time includes deals imported without a date.' : 'Deals without a date are only in All time.' };
      } },
    { id: 'plans', name: 'Revenue by plan', ds: 'Won deals grouped by plan and billing cycle, with monthly revenue.',
      run: function (r) {
        var L = brows('won', r), A = {}; L.forEach(function (x) { var k = (x.plan || 'No plan') + '|' + (x.billing || '–'), o = A[k] = A[k] || { p: x.plan || 'No plan', b: x.billing || '–', n: 0, v: 0, m: 0 }; o.n++; o.v += x.price || 0; var mo = x.billing === 'Annual' ? 12 : x.billing === 'Biannual' ? 6 : 1; o.m += (x.price || 0) / mo; });
        var rows = Object.keys(A).map(function (k) { return A[k]; }).sort(function (a, b) { return b.v - a.v; }).map(function (o) { return [o.p, o.b, o.n, o.v, Math.round(o.m * 100) / 100]; });
        var tot = sumCols(rows, [2, 3, 4]);
        return { cols: ['Plan', 'Billing', 'Deals', 'Total value', 'Monthly revenue'], rows: rows, total: [''].concat(tot), num: 2, money: [3, 4], kpi: [['Deals', tot[0]], ['Total value', money(tot[1]) || '$0'], ['Monthly revenue', money(tot[2]) || '$0']] };
      } },
    { id: 'pipeline', name: 'Pipeline by stage', ds: 'Deals per stage with their value (dated deals in the period; All time includes imports).',
      run: function (r) {
        var L = brows('deals', r), A = {}; L.forEach(function (x) { var o = A[x.stage] = A[x.stage] || { n: 0, v: 0 }; o.n++; o.v += x.price || 0; });
        var ORD = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'Waiting on Contact', 'No response', 'Overdue', 'Churn', 'Closed Lost All', 'No stage'];
        var ks = Object.keys(A).sort(function (a, b) { var x = ORD.indexOf(a), y = ORD.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || b.length - a.length; });
        var rows = ks.map(function (k) { return [k, A[k].n, A[k].v, pct(A[k].n, L.length)]; });
        var tot = sumCols(rows, [1, 2]);
        return { cols: ['Stage', 'Deals', 'Value', 'Share'], rows: rows, total: tot.concat(['']).slice(0, 1).concat([tot[1], '']), num: 1, money: [2], kpi: [['Deals', L.length], ['Stages', rows.length], ['Value', money(tot[1]) || '$0']] };
      } },
    { id: 'lost', name: 'Lost & churn', ds: 'Lost and churned deals with the reason.',
      run: function (r) {
        var L = brows('lost', r).map(function (x) { return ['Lost', x]; }).concat(brows('churn', r).map(function (x) { return ['Churn', x]; })).sort(function (a, b) { return String(b[1].day).localeCompare(String(a[1].day)); });
        var rows = L.map(function (p) { return [p[1].day || '', p[1].name || '', p[0], p[1].reason || 'No reason noted']; }), by = {}; rows.forEach(function (x) { by[x[3]] = (by[x[3]] || 0) + 1; });
        var top = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; })[0];
        return { cols: ['Date', 'Deal', 'Kind', 'Reason'], rows: rows, total: null, num: 0, kpi: [['Lost / churned', rows.length], ['Top reason', top || '–']] };
      } },
    { id: 'tickets', name: 'Tickets', ds: 'Support tickets opened in the period by stage and category.',
      run: function (r) {
        var L = brows('tickets', r).sort(function (a, b) { return String(b.day).localeCompare(String(a.day)); }), by = {};
        var rows = L.map(function (x) { by[x.stage || 'No stage'] = (by[x.stage || 'No stage'] || 0) + 1; return [x.day || '', x.name || '', x.stage || '', x.reason || '', x.priority || '']; });
        return { cols: ['Opened', 'Ticket', 'Stage', 'Category', 'Priority'], rows: rows, total: null, num: 0, kpi: [['Tickets', rows.length]].concat(Object.keys(by).slice(0, 3).map(function (k) { return [k, by[k]]; })) };
      } },
    { id: 'tt', name: 'Ticket time', ds: 'Time spent on each ticket, per day, from the ticket timer in Day End.',
      run: function (r) {
        var L = []; try { L = window.hubTT.list(); } catch (e) {} var rows = [], ms = 0, ids = {}, by = {};
        L.forEach(function (t) { Object.keys(t.perDay).sort().reverse().forEach(function (k) { if (!inR(k, r)) return; var v = t.perDay[k]; ms += v; ids[t.id] = 1; by[t.tag] = (by[t.tag] || 0) + v; rows.push([k, t.name || t.deal || '', t.tag, t.st === 'closed' ? 'Finished' : (t.st === 'paused' ? 'Paused' : 'Running'), Math.round(v / 60000), window.hubTT.fmt(v)]); }); });
        rows.sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
        var top = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; })[0], n = Object.keys(ids).length;
        return { cols: ['Date', 'Ticket', 'Type', 'Status', 'Minutes', 'Time'], rows: rows, total: null, num: 0, kpi: [['Total time', window.hubTT.fmt(ms)], ['Tickets', n], ['Average', n ? window.hubTT.fmt(ms / n) : '–'], ['Top type', top || '–']] };
      } },
    { id: 'moon', name: 'Moonlets', ds: 'One line per day: moonlets earned (hours at your goal) and perfect days. Uses the goal you have set now.',
      run: function (r) {
        var M = {}; try { M = document.getElementById('fDay').contentWindow.__r258.moonDays() || {}; } catch (e) {}
        var rows = Object.keys(M).filter(function (k) { return inR(k, r); }).sort().reverse().map(function (k) { return [k, M[k].perfect ? 'Perfect' : '', M[k].n]; });
        var tot = 0, pf = 0, best = 0; rows.forEach(function (x) { tot += x[2]; if (x[1]) pf++; if (x[2] > best) best = x[2]; });
        return { cols: ['Date', 'Perfect day', 'Moonlets'], rows: rows, total: null, num: 2, kpi: [['Moonlets', tot], ['Perfect days', pf], ['Best day', best]] };
      } },
    { id: 'follow', name: 'Follow-ups', ds: 'Deals with a follow-up date in the period.',
      run: function (r) {
        var t0 = ymd(new Date()), L = []; try { window.hubDeals.deals().list.forEach(function (d) { var f = d.meta && d.meta.follow; if (f && inR(f, r)) L.push([f, d.name || '', d.stage || '', f < t0 ? 'Overdue' : (f === t0 ? 'Today' : 'Upcoming')]); }); } catch (e) {}
        L.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
        var od = L.filter(function (x) { return x[3] === 'Overdue'; }).length;
        return { cols: ['Follow-up', 'Deal', 'Stage', 'Status'], rows: L, total: null, num: 0, kpi: [['Follow-ups', L.length], ['Overdue', od]] };
      } },
    { id: 'weekly', name: 'Weekly summary', ds: 'One line per week: entries, wins, lost and tickets.',
      run: function (r) {
        var D = dayData(r), W = countByDay('won', r), L = countByDay('lost', r), A = {};
        var keys = {}; Object.keys(D).concat(Object.keys(W), Object.keys(L)).forEach(function (k) { if (inR(k, r)) keys[k] = 1; });
        Object.keys(keys).forEach(function (k) { var x = gk(k, 'week'), o = A[x] = A[x] || { e: 0, w: 0, l: 0, t: 0, d: 0 }; if (D[k]) { o.e += D[k].all; o.t += D[k].tickets; o.d++; } o.w += W[k] || 0; o.l += L[k] || 0; });
        var rows = Object.keys(A).sort().reverse().map(function (k) { var o = A[k]; return ['Week of ' + k, o.d, o.e, o.w, o.l, o.t]; });
        var tot = sumCols(rows, [1, 2, 3, 4, 5]);
        return { cols: ['Week', 'Days worked', 'Entries', 'Won', 'Lost', 'Tickets'], rows: rows, total: tot, num: 1, kpi: [['Weeks', rows.length], ['Entries', tot[1]], ['Won', tot[2]]] };
      } }
  ];

  // ---- R166: masking, detail, deal history, performance ----
  function mask(x) { return String(x == null ? '' : x).replace(/(https?:\/\/\S+)|([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})|(\+?\d[\d\s().\-]{5,}\d)/g, function (m, u, e, n) { if (u) return u; if (e) return '[e-mail]'; return n.replace(/\D/g, '').length >= 7 ? '[number]' : n; }); }
  var KIND = { tasks: 'Task', calls: 'Call', whatsapp: 'WhatsApp', tickets: 'Ticket', other: 'Other' }, INC = { tasks: 't', calls: 'c', whatsapp: 'w', tickets: 'k', other: 'o' };
  function hlab(h) { h = parseInt(h, 10); return isNaN(h) ? '' : (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); }
  function entText(it) { if (typeof it === 'string') return ['', mask(it), '']; it = it || {}; return [mask(it.deal || it.name || ''), mask([it.notes, it.text, it.reason].filter(Boolean).join(' · ')), it.stage || '']; }
  var WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  TYPES.push(
    { id: 'detail', name: 'Day End detailed', topic: 'Day End', ds: 'Every Day End entry in the period: date, hour, type, deal or text, stage.', inc: 1,
      run: function (r, g, inc) {
        var DY = {}; try { DY = readDays() || {}; } catch (e) {} var rows = [], by = { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, other: 0 }; inc = inc || V.inc;
        Object.keys(DY).sort().reverse().forEach(function (k) {
          if (!inR(k, r)) return; var hs = (DY[k] && DY[k].hours) || {};
          Object.keys(hs).sort().forEach(function (hk) { var b = hs[hk] || {}; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) { if (inc.indexOf(INC[sk]) < 0) return; (b[sk] || []).forEach(function (it) { var e = entText(it); by[sk]++; rows.push([k, hlab(hk), KIND[sk], e[0], e[1], e[2]]); }); }); });
        });
        return { cols: ['Date', 'Hour', 'Type', 'Deal', 'Notes', 'Stage'], rows: rows, total: null, num: 0, kpi: [['Entries', rows.length], ['Tasks', by.tasks], ['Calls', by.calls], ['WhatsApp', by.whatsapp], ['Tickets', by.tickets], ['Other', by.other]], note: 'Every ticket line is listed. The Day End summary counts a ticket worked over several hours once a day. Numbers and e-mail addresses in notes are masked.' };
      } },
    { id: 'deal', name: 'Deal history', topic: 'Deals', ds: 'Search a deal for its full timeline, or see every deal with activity in the period.', deal: 1,
      run: function (r) {
        var L = []; try { L = window.hubDeals.deals().list || []; } catch (e) {} var q = String(V.dk || '').toLowerCase(), one = q ? L.filter(function (d) { return String(d.name || '').toLowerCase() === q && d.entries.length; })[0] : null;
        if (one) {
          var es = one.entries.filter(function (e) { return inR(e.day, r); }).sort(function (a, b) { return String(b.day + b.hk).localeCompare(String(a.day + a.hk)); });
          var rows = es.map(function (e) { return [e.day, hlab(e.hk), KIND[e.sk] || 'Task', e.stage || '', mask(e.notes)]; });
          return { cols: ['Date', 'Hour', 'Type', 'Stage', 'Notes'], rows: rows, total: null, num: 0, kpi: [['Deal', one.name], ['Entries', rows.length], ['Current stage', one.stage || '–'], ['First entry', rows.length ? rows[rows.length - 1][0] : '–']], note: (one.links && one.links[0] ? 'HubSpot link: ' + one.links[0] : '') };
        }
        var f = String(V.dq || '').toLowerCase(), rows2 = [];
        L.forEach(function (d) { if (!d.entries.length || (f && String(d.name || '').toLowerCase().indexOf(f) < 0)) return; var es = d.entries.filter(function (e) { return inR(e.day, r); }); if (!es.length) return; var ds = es.map(function (e) { return e.day; }).sort(); rows2.push([d.name || '', es.length, ds[0], ds[ds.length - 1], d.stage || '', (d.links && d.links[0]) || '']); });
        rows2.sort(function (a, b) { return b[1] - a[1] || String(a[0]).localeCompare(String(b[0])); });
        var tot = rows2.reduce(function (a, x) { return a + x[1]; }, 0);
        return { cols: ['Deal', 'Entries', 'First day', 'Last day', 'Stage', 'HubSpot link'], rows: rows2, total: [tot, '', '', '', ''], num: 1, kpi: [['Deals with activity', rows2.length], ['Entries', tot]], note: 'Pick a deal above to see its timeline.' };
      } },
    { id: 'perf', name: 'Performance', topic: 'Day End', ds: 'Your activity by weekday or by hour: entries, average a day, answered rate, wins.', gv: 'pg', gl: [['weekday', 'By weekday'], ['hour', 'By hour']],
      run: function (r, g) {
        var D = dayData(r), W = countByDay('won', r);
        if (g === 'hour') {
          var H = {}; Object.keys(D).forEach(function (k) { var d = D[k]; Object.keys(d.hours).forEach(function (h) { var s = d.hours[h], o = H[h] = H[h] || { t: 0, c: 0, w: 0, k: 0, ot: 0, a: 0, n: 0 }; o.t += s.tasks; o.c += s.calls; o.w += s.whatsapp; o.k += s.tickets; o.ot += s.other; o.a += s.ans; o.n += s.tot; }); });
          var rows = Object.keys(H).map(Number).sort(function (a, b) { return a - b; }).map(function (h) { var o = H[h]; return [hlab(h), o.t + o.c + o.w + o.k + o.ot, o.t, o.c, o.w, o.k, o.ot, pct(o.a, o.n)]; });
          var tot = sumCols(rows, [1, 2, 3, 4, 5, 6]);
          return { cols: ['Hour', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Other', 'Answered'], rows: rows, total: tot.concat(['']), num: 1, kpi: [['Entries', tot[0]], ['Busiest hour', rows.length ? rows.slice().sort(function (a, b) { return b[1] - a[1]; })[0][0] : '–']], note: 'Tickets are counted per line here; the Day End summary counts a ticket worked over several hours once a day.' };
        }
        var A = {}; for (var i = 0; i < 7; i++) A[i] = { d: 0, e: 0, c: 0, w: 0, a: 0, n: 0, won: 0 };
        var days = {}; Object.keys(D).concat(Object.keys(W)).forEach(function (k) { days[k] = 1; });
        Object.keys(days).forEach(function (k) { if (!inR(k, r)) return; var wd = (new Date(k + 'T00:00:00').getDay() + 6) % 7, o = A[wd], d = D[k]; if (d) { o.d++; o.e += d.all; o.c += d.calls; o.w += d.whatsapp; o.a += d.ans; o.n += d.tot; } o.won += W[k] || 0; });
        var rows3 = WD.map(function (nm, i) { var o = A[i]; return [nm, o.d, o.e, o.d ? Math.round(o.e * 10 / o.d) / 10 : 0, o.c, o.w, pct(o.a, o.n), o.won]; }).filter(function (x) { return x[1] || x[7]; });
        var t = sumCols(rows3, [1, 2, 4, 5, 7]), an = 0, nn = 0; WD.forEach(function (x, i) { an += A[i].a; nn += A[i].n; });
        var best = rows3.slice().sort(function (a, b) { return b[3] - a[3]; })[0];
        return { cols: ['Weekday', 'Days worked', 'Entries', 'Average a day', 'Calls', 'WhatsApp', 'Answered', 'Won'], rows: rows3, total: [t[0], t[1], t[0] ? Math.round(t[1] * 10 / t[0]) / 10 : 0, t[2], t[3], pct(an, nn), t[4]], num: 1, kpi: [['Entries', t[1]], ['Days worked', t[0]], ['Best weekday', best ? best[0] : '–'], ['Won', t[4]]] };
      } });
  var TOPICS = ['Day End', 'Sales', 'Deals', 'Support'], TOP = { daily: 'Day End', hourly: 'Day End', calls: 'Day End', tickets: 'Support', tt: 'Support', moon: 'Day End', sales: 'Sales', plans: 'Sales', weekly: 'Sales', pipeline: 'Deals', lost: 'Deals', follow: 'Deals' };
  TYPES.forEach(function (t) { t.topic = t.topic || TOP[t.id] || 'Day End'; });
  function typeOf(id) { return TYPES.filter(function (t) { return t.id === id; })[0] || TYPES[0]; }
  function saved() { var s = ls(SK, []); return Array.isArray(s) ? s : []; }

  function build() {
    var t0 = performance.now(), ty = typeOf(V.type), r = rangeOf(V.per, V.from, V.to), res = ty.run(r, V[ty.gv || 'g']);
    res.title = ty.name; res.label = r.label; res.type = ty; res.range = r; res.ms = Math.round(performance.now() - t0); return res;
  }
  function cell(v, res, i) { var m = res.money && res.money.indexOf(i) >= 0; if (m) return v ? '$' + (Math.round(v * 100) / 100).toLocaleString() : ''; return typeof v === 'number' ? v.toLocaleString() : String(v == null ? '' : v); }
  var CAP = 300;
  function dealPick() {
    if (V.dk) return '<div class="rp-dk"><span>Deal: <b>' + esc(V.dk) + '</b></span><button type="button" data-rp="cleardeal" aria-label="Clear deal">✕</button></div>';
    var q = String(V.dq || '').toLowerCase(), hit = '';
    if (q) { var L = []; try { L = window.hubDeals.deals().list || []; } catch (e) {} var n = 0, seen = {}; for (var i = 0; i < L.length && n < 8; i++) { var d = L[i], nm = String(d.name || ''); if (!d.entries.length || nm.toLowerCase().indexOf(q) < 0 || seen[nm]) continue; seen[nm] = 1; n++; hit += '<button type="button" data-rp="pickdeal" data-v="' + esc(nm) + '">' + esc(nm) + ' · ' + d.entries.length + '</button>'; } if (!hit) hit = '<span class="rp-note">No deal with Day End entries matches.</span>'; }
    return '<input class="rp-nm" data-rp="dq" placeholder="Search a deal for its history" maxlength="60" value="' + esc(V.dq || '') + '">' + (hit ? '<div class="rp-hits">' + hit + '</div>' : '');
  }
  var lastRv = '';
  function render() {
    var v = $('reportsView'); if (!v) return; var res = last = build(), ty = res.type, sv = saved(), rq = String(V.rq || '').toLowerCase().trim();
    var spills = sv.length ? '<div class="rp-saved"><span class="rp-sl">Saved</span>' + sv.map(function (s) { return '<span class="rp-sp' + (sid === s.id ? ' on' : '') + '"><button type="button" data-rp="open" data-v="' + esc(s.id) + '">★ ' + esc(s.name) + '</button><button type="button" class="rp-x" data-rp="del" data-v="' + esc(s.id) + '" aria-label="Delete saved report">✕</button></span>'; }).join('') + '</div>' : '';
    var groups = TOPICS.map(function (tp) { var l = TYPES.filter(function (t) { return t.topic === tp && (!rq || (t.name + ' ' + tp).toLowerCase().indexOf(rq) >= 0); }); return l.length ? '<div class="rp-gh">' + esc(tp) + '</div><div class="rp-types">' + l.map(function (t) { return '<button type="button" class="' + (V.type === t.id ? 'on' : '') + '" data-rp="type" data-v="' + t.id + '" title="' + esc(t.ds) + '">' + esc(t.name) + '</button>'; }).join('') + '</div>' : ''; }).join('') || '<div class="rp-note">No report matches “' + esc(V.rq) + '”.</div>';
    var per = PER.map(function (p) { return '<button type="button" class="' + (V.per === p[0] ? 'on' : '') + '" data-rp="per" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('');
    var cust = V.per === 'custom' ? '<div class="rp-cr"><label>From<input type="date" data-rp="cr" data-k="from" value="' + esc(V.from) + '"></label><label>To<input type="date" data-rp="cr" data-k="to" value="' + esc(V.to) + '"></label></div>' : '';
    var gk2 = ty.gv || 'g', gl = ty.gl || GRP, grp = ty.grp || ty.gl ? '<label class="rp-gs">Group<select data-rp="grp" data-k="' + gk2 + '" aria-label="Group">' + gl.map(function (g) { return '<option value="' + g[0] + '"' + (V[gk2] === g[0] ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') + '</select></label>' : '';
    var opts = '';
    if (ty.inc) opts += '<div class="rp-ck"><span>Include</span>' + [['t', 'Tasks'], ['c', 'Calls'], ['w', 'WhatsApp'], ['k', 'Tickets'], ['o', 'Other']].map(function (x) { return '<label><input type="checkbox" data-rp="inc" data-k="' + x[0] + '"' + (V.inc.indexOf(x[0]) >= 0 ? ' checked' : '') + '>' + x[1] + '</label>'; }).join('') + '</div>';
    if (ty.deal) opts += '<div class="rp-dl">' + dealPick() + '</div>';
    if (res.total) opts += '<div class="rp-ck"><label><input type="checkbox" data-rp="tot"' + (V.tt !== 0 ? ' checked' : '') + '>Include the total row in downloads</label></div>';
    var kp = (res.kpi || []).map(function (k) { return '<div class="an-k"><span>' + esc(k[0]) + '</span><b>' + esc(typeof k[1] === 'number' ? k[1].toLocaleString() : k[1]) + '</b></div>'; }).join('');
    var shown = res.rows.slice(0, CAP), nr = res.rows.length;
    var tb = '<table class="rp-t"><thead><tr>' + res.cols.map(function (c, i) { return '<th' + (i >= res.num && res.num ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + (shown.length ? shown.map(function (row) { return '<tr>' + row.map(function (c, i) { return '<td' + (res.num && i >= res.num ? ' class="n"' : '') + '>' + esc(cell(c, res, i)) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + res.cols.length + '" class="rp-empty">Nothing in this period.</td></tr>') + '</tbody>' + (res.total && shown.length && V.tt !== 0 ? '<tfoot><tr><td>Total</td>' + res.total.slice(0, res.cols.length - 1).map(function (c, i) { return '<td' + (res.num && i + 1 >= res.num ? ' class="n"' : '') + '>' + esc(cell(c, res, i + 1)) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table>';
    var DL = [['xlsx', 'XLSX', 'Excel sheet', 'All ' + nr + ' rows'], ['csv', 'CSV', 'Comma separated', 'All ' + nr + ' rows'], ['pdf', 'PDF', 'Printable report', 'Text layout']];
    if (!ty.inc && ty.topic === 'Day End') DL.push(['dcsv', 'CSV', 'Detailed entries for this period', 'Every entry']);
    DL.push(['copy', 'TEXT', 'Copy to clipboard', 'Paste into a message or sheet'], ['print', 'PAPER', 'Print', 'Opens the print dialog']);
    var dl = DL.map(function (x) { return '<div class="rp-dr"><span class="rp-bd">' + x[1] + '</span><span class="rp-dn">' + esc(x[2]) + '<small>' + esc(x[3]) + '</small></span><button type="button" data-rp="' + x[0] + '">Download</button></div>'; }).join('').replace(/>Download<\/button><\/div>(?=[^]*TEXT)/g, function (m) { return m; });
    dl = dl.replace(/(data-rp="(?:copy|print)">)Download/g, function (m, a2) { return a2 + (/copy/.test(a2) ? 'Copy' : 'Print'); });
    var sy = v.scrollTop, act = document.activeElement, ak = act && act.getAttribute ? act.getAttribute('data-rp') : '', keep = ['nm', 'dq', 'rq'].indexOf(ak) >= 0;
    var CH = '<svg class="rp-chv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
    var DI = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';
    var IC = { pdf: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>', csv: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 11h16M4 15h16M10 5v14"/></svg>' };
    function xrow(a, kind, t1, t2) { return '<div class="rp-xr" data-rp="' + a + '" role="button" tabindex="0"><span class="rp-xi ' + kind + '">' + IC[kind] + '</span><span class="rp-xt"><b>' + esc(t1) + '</b><small>' + esc(t2) + '</small></span><button type="button" class="rp-xd" data-rp="' + a + '" aria-label="' + esc(t1) + '">' + DI + '</button></div>'; }
    var home, detail = V.rv === 'detail';
    if (!detail) {
      var seg = '<div class="rp-seg"><button type="button" class="' + (V.rs !== 'saved' ? 'on' : '') + '" data-rp="seg" data-v="reports">Reports</button><button type="button" class="' + (V.rs === 'saved' ? 'on' : '') + '" data-rp="seg" data-v="saved">Saved' + (sv.length ? ' · ' + sv.length : '') + '</button></div>';
      var body;
      if (V.rs === 'saved') body = sv.length ? '<div class="rp-gh">Saved reports</div>' + sv.map(function (x) { return '<div class="rp-c r173-tile"><button type="button" class="rp-cb" data-rp="open" data-v="' + esc(x.id) + '"><span class="rp-ct"><b>★ ' + esc(x.name) + '</b><small>' + esc((TYPES.filter(function (t) { return t.id === x.type; })[0] || {}).name || '') + '</small></span>' + CH + '</button><button type="button" class="rp-x" data-rp="del" data-v="' + esc(x.id) + '" aria-label="Delete saved report">✕</button></div>'; }).join('') : '<div class="rp-note">Nothing saved yet. Open a report, set it up, then press Save report.</div>';
      else body = '<input class="rp-q" data-rp="rq" type="search" placeholder="Search reports" maxlength="40" value="' + esc(V.rq || '') + '">' + (TOPICS.map(function (tp) { var l = TYPES.filter(function (t) { return t.topic === tp && (!rq || (t.name + ' ' + tp).toLowerCase().indexOf(rq) >= 0); }); return l.length ? '<div class="rp-gh">' + esc(tp) + '</div><div class="rp-list">' + l.map(function (t) { return '<button type="button" class="rp-c r173-tile" data-rp="type" data-v="' + t.id + '"><span class="rp-ct"><b>' + esc(t.name) + '</b><small>' + esc(t.ds) + '</small></span>' + CH + '</button>'; }).join('') + '</div>' : ''; }).join('') || '<div class="rp-note">No report matches “' + esc(V.rq) + '”.</div>');
      v.innerHTML = '<div class="rp-wrap rp-home"><div class="rp-head"><h1>Reports</h1><div class="rp-sub">Pick a report, choose what to include, then export it.</div></div>' + seg + body + '</div>';
    } else {
      var xp = xrow('pdf', 'pdf', 'PDF', 'Printable report') + xrow('print', 'pdf', 'Print', 'Opens the print dialog');
      var xc = xrow('csv', 'csv', 'CSV', 'All ' + nr + ' rows · open in Excel or Sheets') + xrow('xlsx', 'csv', 'Excel (XLSX)', 'All ' + nr + ' rows') + ((!ty.inc && ty.topic === 'Day End') ? xrow('dcsv', 'csv', 'Detailed entries (CSV)', 'Every entry in this period') : '') + xrow('copy', 'csv', 'Copy as text', 'Paste into a message or sheet');
      v.innerHTML = '<div class="rp-wrap rp-detail"><div class="rp-top"><button type="button" class="rp-back r173-tile" data-rp="home" aria-label="Back to reports"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg></button><span>Report</span></div>' +
        '<div class="rp-head"><h2 class="rp-h2">' + esc(ty.name) + '</h2><div class="rp-sub">' + esc(ty.ds) + '</div></div>' +
        '<div class="rp-gh">Period</div><div class="rp-card r173-box"><div class="rp-bar"><div class="rp-per">' + per + '</div>' + cust + '</div></div>' +
        (grp ? '<div class="rp-gh">Group</div><div class="rp-card r173-box">' + grp + '</div>' : '') +
        (opts ? '<div class="rp-gh">Options</div><div class="rp-card r173-box">' + opts + '</div>' : '') +
        '<div class="rp-gh">PDF exports</div><div class="rp-card r173-box rp-xs">' + xp + '</div>' +
        '<div class="rp-gh">CSV exports</div><div class="rp-card r173-box rp-xs">' + xc + '</div>' +
        '<div class="rp-gh">Save</div><div class="rp-card r173-box"><div class="rp-act"><input class="rp-nm" data-rp="nm" placeholder="Name this report" maxlength="40" value="' + esc(T.nm || '') + '"><button type="button" data-rp="save">★ Save report</button></div></div>' +
        '<div class="rp-gh">Preview</div><div class="rp-title"><b>' + esc(res.title) + '</b><span>' + esc(res.label) + '</span></div><div class="an-ks rp-ks">' + kp + '</div>' +
        '<div class="rp-tw">' + tb + '</div>' + (nr > CAP ? '<div class="rp-note">Showing ' + CAP + ' of ' + nr + ' rows. Exports have all of them.</div>' : '') + (res.note ? '<div class="rp-note">' + esc(res.note) + '</div>' : '') + '</div>';
    }
    if (lastRv !== V.rv + V.rs) { lastRv = V.rv + V.rs; sy = 0; }
    v.scrollTop = sy; if (keep) { var i = v.querySelector('[data-rp=' + ak + ']'); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} } }
  }
  // ---- Export ----
  function matrix(res) { var m = [res.cols].concat(res.rows.map(function (r) { return r.map(function (c, i) { return typeof c === 'number' ? c : String(c == null ? '' : c); }); })); if (res.total && res.rows.length && V.tt !== 0) m.push(['Total'].concat(res.total.slice(0, res.cols.length - 1))); return m; }
  function fname(res, ext) { return (res.title + ' ' + (res.range.a || 'start') + ' to ' + (res.range.b || 'now')).replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim() + '.' + ext; }
  function csvOf(m) { return '﻿' + m.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n'); }
  function textOf(res) { var m = matrix(res), w = res.cols.map(function (c, i) { return Math.min(28, Math.max.apply(null, m.map(function (r) { return String(r[i] == null ? '' : r[i]).length; }))); }); return res.title + '\n' + res.label + '\n\n' + m.map(function (r) { return r.map(function (c, i) { c = String(c == null ? '' : c); return (c.length > w[i] ? c.slice(0, w[i] - 1) + '.' : c).padEnd(w[i]); }).join('  ').replace(/\s+$/, ''); }).join('\n'); }
  function dl(name, data, mime) { try { window.hubLib.download(name, data, mime); } catch (e) {} }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function exportAs(kind) {
    var res = last || build(), m = matrix(res); if (res.rows.length === 0) { toast('Nothing to export in this period'); return; }
    if (kind === 'xlsx') { var b = window.hubLib.xlsx(m, res.cols.map(function (c, i) { return i === 1 && /Deal|Ticket/.test(c) ? 34 : 16; }), res.title.slice(0, 28)); if (b) { dl(fname(res, 'xlsx'), b); toast('Excel downloaded · ' + res.rows.length + ' rows'); } }
    else if (kind === 'dcsv') { var dt = typeOf('detail').run(res.range, 'day', 'tcwko'), dm = [dt.cols].concat(dt.rows); if (!dt.rows.length) { toast('No entries in this period'); return; } dl('Day End detailed ' + (res.range.a || 'start') + ' to ' + (res.range.b || 'now') + '.csv', csvOf(dm), 'text/csv'); toast('CSV downloaded · ' + dt.rows.length + ' entries'); }
    else if (kind === 'csv') { dl(fname(res, 'csv'), csvOf(m), 'text/csv'); toast('CSV downloaded · ' + res.rows.length + ' rows'); }
    else if (kind === 'pdf') { try { var pb = window.hubR106.pdfOf(textOf(res)); dl(fname(res, 'pdf'), pb); toast('PDF downloaded'); } catch (e) { toast('PDF is not available here'); } }
    else if (kind === 'copy') { try { window.hubLib.copy(m.map(function (r) { return r.join('\t'); }).join('\n'), 'Copied ' + res.rows.length + ' rows'); } catch (e) {} }
    else if (kind === 'print') {
      var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
      var d = f.contentWindow.document; d.open(); d.write('<!doctype html><title>' + esc(res.title) + '</title><style>body{font:12px Arial;margin:24px}h2{margin:0 0 4px}p{margin:0 0 12px;color:#555}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:4px 6px;text-align:left}th{background:#eee}</style><h2>' + esc(res.title) + '</h2><p>' + esc(res.label) + '</p><table>' + m.map(function (r, i) { return '<tr>' + r.map(function (c) { return '<' + (i ? 'td' : 'th') + '>' + esc(c) + '</' + (i ? 'td' : 'th') + '>'; }).join('') + '</tr>'; }).join('') + '</table>'); d.close();
      setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); }, 4000); }, 250);
    }
  }
  function save() {
    var nm = (T.nm || '').trim(); if (!nm) { var i = document.querySelector('#reportsView [data-rp=nm]'); if (i) { i.focus(); i.placeholder = 'Type a name first'; } return; }
    var s = saved(), ex = s.filter(function (x) { return x.name.toLowerCase() === nm.toLowerCase(); })[0], o = { id: ex ? ex.id : 'rp' + Date.now().toString(36), name: nm, type: V.type, per: V.per, from: V.from, to: V.to, g: V.g, pg: V.pg, inc: V.inc, tt: V.tt, dk: V.dk };
    if (ex) s[s.indexOf(ex)] = o; else s.push(o); lw(SK, s); sid = o.id; T.nm = ''; toast('Report saved'); render();
  }
  function openSaved(id) { var o = saved().filter(function (x) { return x.id === id; })[0]; if (!o) return; V = Object.assign(V, { type: o.type, per: o.per, from: o.from || '', to: o.to || '', g: o.g || 'day', pg: o.pg || 'weekday', inc: o.inc || 'tcwko', tt: o.tt === 0 ? 0 : 1, dk: o.dk || '', dq: '', rv: 'detail' }); sid = id; lw(CK, V); render(); }
  function click(e) {
    var b = e.target.closest && e.target.closest('[data-rp]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return; var a = b.getAttribute('data-rp'), v = b.getAttribute('data-v');
    if (a === 'home') { V.rv = 'home'; } else if (a === 'seg') { V.rs = v; } else if (a === 'type') { V.type = v; V.rv = 'detail'; sid = ''; } else if (a === 'per') { V.per = v; sid = ''; if (v === 'custom' && !V.from && !V.to) { V.from = V.to = ymd(new Date()); } }
    else if (a === 'save') { save(); return; } else if (a === 'open') { openSaved(v); return; }
    else if (a === 'del') { lw(SK, saved().filter(function (x) { return x.id !== v; })); if (sid === v) sid = ''; render(); return; }
    else if (a === 'pickdeal') { V.dk = v; V.dq = ''; sid = ''; } else if (a === 'cleardeal') { V.dk = ''; sid = ''; }
    else if (['xlsx', 'csv', 'pdf', 'copy', 'print', 'dcsv'].indexOf(a) >= 0) { exportAs(a); return; } else return;
    lw(CK, V); render();
  }
  function change(e) {
    var t = e.target, a = t.getAttribute && t.getAttribute('data-rp'); if (!a) return;
    if (a === 'cr') { V[t.getAttribute('data-k')] = t.value; V.per = 'custom'; sid = ''; } else if (a === 'grp') { V[t.getAttribute('data-k') || 'g'] = t.value; sid = ''; } else if (a === 'inc') { var kk = t.getAttribute('data-k'), cur = V.inc.replace(kk, ''); V.inc = t.checked ? cur + kk : cur; if (!V.inc) V.inc = kk; sid = ''; } else if (a === 'tot') { V.tt = t.checked ? 1 : 0; } else return;
    lw(CK, V); render();
  }
  function css() {
    var s = document.createElement('style'); s.id = 'hubR165s'; s.textContent = '#reportsView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 90px;font-family:inherit;-webkit-overflow-scrolling:touch}#reportsView *{box-sizing:border-box}.rp-wrap{max-width:1200px;margin:0 auto}.rp-head h1{margin:0;font-size:1.5rem;display:inline-block;background:linear-gradient(120deg,var(--text) 30%,var(--accent) 70%,var(--accent2,var(--accent)));-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.rp-sub{opacity:.65;font-size:.8rem;margin:2px 0 12px}' +
      '.rp-types,.rp-per,.rp-saved,.rp-act{display:flex;gap:6px;flex-wrap:wrap}.rp-types{margin-bottom:10px}.rp-types button,.rp-per button,.rp-act button,.rp-sp button{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:99px;padding:7px 14px;cursor:pointer;white-space:nowrap}.rp-types button.on,.rp-per button.on{background:var(--accent);color:var(--on-t,#fff);border-color:var(--accent)}.rp-saved{align-items:center;margin-bottom:10px}.rp-sl{font-size:.7rem;opacity:.65;text-transform:uppercase;letter-spacing:.05em}.rp-sp{display:inline-flex}.rp-sp>button:first-child{border-radius:99px 0 0 99px}.rp-sp .rp-x{border-radius:0 99px 99px 0;padding:7px 10px;border-left:0}.rp-sp.on>button{border-color:var(--accent)}' +
      '.rp-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px;border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;background:linear-gradient(135deg,rgba(var(--accent-rgb),.08),transparent 60%),var(--bar);margin-bottom:12px}.rp-cr{display:flex;gap:8px;flex-wrap:wrap}.rp-cr label{display:flex;flex-direction:column;gap:3px;font-size:.68rem;text-transform:uppercase;letter-spacing:.05em}.rp-cr input,.rp-bar select,.rp-nm{font:inherit;font-size:.82rem;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);min-width:0}' +
      '.rp-title{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin:4px 0 8px}.rp-title b{font-size:1.05rem}.rp-title span{color:var(--accent);font-size:.85rem}.rp-title em{opacity:.6;font-size:.76rem;font-style:normal;flex:1 1 100%}.rp-ks{margin-bottom:10px}.rp-act{margin:8px 0 12px;align-items:center}.rp-nm{flex:1 1 160px;max-width:260px}' +
      '.rp-tw{overflow:auto;max-height:62vh;border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;background:var(--bar)}.rp-t{width:100%;border-collapse:collapse;font-size:.82rem}.rp-t th,.rp-t td{padding:8px 12px;text-align:left;white-space:nowrap;border-bottom:1px solid rgba(255,255,255,.07)}.rp-t th{position:sticky;top:0;background:var(--bar);font-size:.7rem;text-transform:uppercase;letter-spacing:.05em;opacity:.9}.rp-t .n{text-align:right;font-variant-numeric:tabular-nums}.rp-t tfoot td{font-weight:700;position:sticky;bottom:0;background:var(--bar)}.rp-t td:nth-child(2){max-width:300px;overflow:hidden;text-overflow:ellipsis}.rp-empty{text-align:center!important;opacity:.6;padding:26px!important}.rp-note{font-size:.74rem;opacity:.65;margin:8px 2px}' +
      '@media(max-width:820px){#reportsView{padding:12px 12px 96px}.rp-types{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.rp-per{flex-wrap:nowrap;overflow-x:auto;width:100%;padding-bottom:4px}.rp-nm{max-width:none;flex-basis:100%}.rp-t th,.rp-t td{padding:7px 9px}}';
    document.head.appendChild(s);
  }
  function css2() {
    var s = document.createElement('style'); s.id = 'hubR166s'; s.textContent = '.rp-q{width:100%;max-width:420px;margin:0 0 10px;font:inherit;font-size:.85rem;padding:9px 12px;border-radius:99px;border:1px solid var(--border);background:var(--bar);color:var(--text)}.rp-gh{font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;opacity:.65;margin:8px 0 5px}.rp-card{border:1px solid rgba(var(--accent-rgb),.18);border-radius:14px;background:linear-gradient(135deg,rgba(var(--accent-rgb),.06),transparent 60%),var(--bar);padding:12px 14px;margin:10px 0}.rp-card h3{margin:0 0 8px;font-size:.9rem}.rp-card .rp-bar{border:0;background:none;padding:0;margin:0 0 6px}.rp-gs{display:flex;flex-direction:column;gap:3px;font-size:.68rem;text-transform:uppercase;letter-spacing:.05em}.rp-ck{display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-size:.8rem;margin-top:8px}.rp-ck label{display:flex;gap:6px;align-items:center;cursor:pointer}.rp-ck>span{opacity:.65;font-size:.7rem;text-transform:uppercase;letter-spacing:.05em}.rp-dl{margin-top:8px}.rp-dl .rp-nm{max-width:360px}.rp-hits{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.rp-hits button,.rp-dk button{font:600 .76rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:99px;padding:6px 12px;cursor:pointer}.rp-dk{display:flex;gap:8px;align-items:center;font-size:.82rem}.rp-dls{margin-top:10px;display:flex;flex-direction:column}.rp-dr{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.07)}.rp-bd{font:700 .62rem inherit;font-family:inherit;letter-spacing:.06em;padding:3px 7px;border-radius:6px;background:rgba(var(--accent-rgb),.15);color:var(--accent);min-width:46px;text-align:center}.rp-dn{flex:1;font-size:.84rem;display:flex;flex-direction:column}.rp-dn small{opacity:.55;font-size:.7rem}.rp-dr button{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:99px;padding:7px 14px;cursor:pointer}@media(max-width:820px){.rp-q{max-width:none}.rp-gs{flex:1 1 100%}}';
    document.head.appendChild(s);
  }
  var tries = 0, done = false;
  function init() {
    var v = $('reportsView'); if (!v || document.readyState === 'loading' || !window.hubShow) { if (!done && ++tries < 200) setTimeout(init, 50); return; }
    if (done) return; done = true; css(); css2();
    v.addEventListener('click', click); v.addEventListener('change', change);
    v.addEventListener('input', function (e) { var t = e.target, a = t && t.getAttribute && t.getAttribute('data-rp'); if (a === 'nm') T.nm = t.value; else if (a === 'rq' || a === 'dq') { V[a] = t.value; sid = ''; clearTimeout(T.dbn); T.dbn = setTimeout(function () { lw(CK, V); render(); }, 140); } });
    v.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-rp') === 'nm') { e.preventDefault(); save(); } });
    window.addEventListener('storage', function (e) { if (e.key === SK && v.style.display === 'block') render(); });
    var prev = window.hubShow;
    window.hubShow = function (w) {
      if (w === 'reports') {
        try { syncNow(current); } catch (e) {}
        ['fDay', 'fDeals', 'crmView', 'tasksView', 'lostView', 'ticketsView', 'dealsView', 'dashView', 'analyticsView', 'ldQa', 'tcQa', 'dlQa'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        v.style.display = 'block'; current = 'reports';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'reports'); });
        render(); try { window.dispatchEvent(new Event('resize')); } catch (e) {} return;
      }
      v.style.display = 'none'; return prev.apply(this, arguments);
    };
    window.hubR165 = { render: render, types: function () { return TYPES.map(function (t) { return t.id; }); }, mask: mask, set: function (o) { V = Object.assign(V, { rv: 'detail' }, o); sid = ''; render(); return last; }, build: build, matrix: function () { return matrix(last || build()); }, save: function (nm) { T.nm = nm; save(); }, saved: saved, exportAs: exportAs, last: function () { return last; } };
  }
  setTimeout(init, 80);
})();
