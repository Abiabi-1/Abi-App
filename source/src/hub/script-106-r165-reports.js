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
  var V = Object.assign({ type: 'daily', per: '7', from: '', to: '', g: 'day' }, ls(CK, {}));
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
        var b = hs[hk] || {}, h = parseInt(String(hk).slice(0, 2), 10), n = 0, ho = o.hours[h] = o.hours[h] || { tasks: 0, calls: 0, whatsapp: 0, tickets: 0, ans: 0, tot: 0 };
        ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(function (s) { (b[s] || []).forEach(function (it) { o[s]++; ho[s]++; n++; if (s !== 'tickets') { o.tot++; ho.tot++; if (!noAns(txtOf(it))) { o.ans++; ho.ans++; } } else { ho.tot++; if (!noAns(txtOf(it))) ho.ans++; } }); });
        o.other += (b.other || []).length; if (n || (b.other || []).length) o.hrs++;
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
        var rows = Object.keys(A).sort().reverse().map(function (k) { var o = A[k]; return [glab(k, g), o.e, o.t, o.c, o.w, o.tk, o.ot, o.won, o.lost, o.h]; });
        var tot = sumCols(rows, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
        return { cols: ['Date', 'Entries', 'Tasks', 'Calls', 'WhatsApp', 'Tickets', 'Other', 'Won', 'Lost', 'Hours with entries'], rows: rows, total: tot, num: 1, kpi: [['Entries', tot[0]], ['Days with entries', Object.keys(D).length], ['Average a day', Object.keys(D).length ? Math.round(tot[0] / Object.keys(D).length) : 0], ['Won', tot[6]]] };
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
  function typeOf(id) { return TYPES.filter(function (t) { return t.id === id; })[0] || TYPES[0]; }
  function saved() { var s = ls(SK, []); return Array.isArray(s) ? s : []; }

  function build() {
    var t0 = performance.now(), ty = typeOf(V.type), r = rangeOf(V.per, V.from, V.to), res = ty.run(r, V.g);
    res.title = ty.name; res.label = r.label; res.type = ty; res.range = r; res.ms = Math.round(performance.now() - t0); return res;
  }
  function cell(v, res, i) { var m = res.money && res.money.indexOf(i) >= 0; if (m) return v ? '$' + (Math.round(v * 100) / 100).toLocaleString() : ''; return typeof v === 'number' ? v.toLocaleString() : String(v == null ? '' : v); }
  var CAP = 300;
  function render() {
    var v = $('reportsView'); if (!v) return; var res = last = build(), ty = res.type, sv = saved();
    var pills = TYPES.map(function (t) { return '<button type="button" class="' + (V.type === t.id ? 'on' : '') + '" data-rp="type" data-v="' + t.id + '">' + esc(t.name) + '</button>'; }).join('');
    var spills = sv.length ? '<div class="rp-saved"><span class="rp-sl">Saved</span>' + sv.map(function (s) { return '<span class="rp-sp' + (sid === s.id ? ' on' : '') + '"><button type="button" data-rp="open" data-v="' + esc(s.id) + '">★ ' + esc(s.name) + '</button><button type="button" class="rp-x" data-rp="del" data-v="' + esc(s.id) + '" aria-label="Delete saved report">✕</button></span>'; }).join('') + '</div>' : '';
    var per = PER.map(function (p) { return '<button type="button" class="' + (V.per === p[0] ? 'on' : '') + '" data-rp="per" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('');
    var cust = V.per === 'custom' ? '<div class="rp-cr"><label>From<input type="date" data-rp="cr" data-k="from" value="' + esc(V.from) + '"></label><label>To<input type="date" data-rp="cr" data-k="to" value="' + esc(V.to) + '"></label></div>' : '';
    var grp = ty.grp ? '<select data-rp="grp" aria-label="Group">' + GRP.map(function (g) { return '<option value="' + g[0] + '"' + (V.g === g[0] ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') + '</select>' : '';
    var kp = (res.kpi || []).map(function (k) { return '<div class="an-k"><span>' + esc(k[0]) + '</span><b>' + esc(typeof k[1] === 'number' ? k[1].toLocaleString() : k[1]) + '</b></div>'; }).join('');
    var shown = res.rows.slice(0, CAP);
    var tb = '<table class="rp-t"><thead><tr>' + res.cols.map(function (c, i) { return '<th' + (i >= res.num && res.num ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + (shown.length ? shown.map(function (row) { return '<tr>' + row.map(function (c, i) { return '<td' + (res.num && i >= res.num ? ' class="n"' : '') + '>' + esc(cell(c, res, i)) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + res.cols.length + '" class="rp-empty">Nothing in this period.</td></tr>') + '</tbody>' + (res.total && shown.length ? '<tfoot><tr><td>Total</td>' + res.total.slice(0, res.cols.length - 1).concat([]).map(function (c, i) { return '<td' + (res.num && i + 1 >= res.num ? ' class="n"' : '') + '>' + esc(cell(c, res, i + 1)) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table>';
    var sy = v.scrollTop, act = document.activeElement, keep = act && act.getAttribute && act.getAttribute('data-rp') === 'nm';
    v.innerHTML = '<div class="rp-wrap"><div class="rp-head"><h1>Reports</h1><div class="rp-sub">Pick a report and a day or period, then save it or export it.</div></div>' + spills +
      '<div class="rp-types">' + pills + '</div><div class="rp-bar"><div class="rp-per">' + per + '</div>' + cust + grp + '</div>' +
      '<div class="rp-title"><b>' + esc(res.title) + '</b><span>' + esc(res.label) + '</span><em>' + esc(ty.ds) + '</em></div><div class="an-ks rp-ks">' + kp + '</div>' +
      '<div class="rp-act"><input class="rp-nm" data-rp="nm" placeholder="Name this report" maxlength="40" value="' + esc(T.nm || '') + '"><button type="button" data-rp="save">★ Save report</button><button type="button" data-rp="xlsx">Excel</button><button type="button" data-rp="csv">CSV</button><button type="button" data-rp="pdf">PDF</button><button type="button" data-rp="copy">Copy</button><button type="button" data-rp="print">Print</button></div>' +
      '<div class="rp-tw">' + tb + '</div>' + (res.rows.length > CAP ? '<div class="rp-note">Showing ' + CAP + ' of ' + res.rows.length + ' rows. Exports have all of them.</div>' : '') + (res.note ? '<div class="rp-note">' + esc(res.note) + '</div>' : '') + '</div>';
    v.scrollTop = sy; if (keep) { var i = v.querySelector('[data-rp=nm]'); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} } }
  }
  // ---- Export ----
  function matrix(res) { var m = [res.cols].concat(res.rows.map(function (r) { return r.map(function (c, i) { return typeof c === 'number' ? c : String(c == null ? '' : c); }); })); if (res.total && res.rows.length) m.push(['Total'].concat(res.total.slice(0, res.cols.length - 1))); return m; }
  function fname(res, ext) { return (res.title + ' ' + (res.range.a || 'start') + ' to ' + (res.range.b || 'now')).replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim() + '.' + ext; }
  function csvOf(m) { return '﻿' + m.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n'); }
  function textOf(res) { var m = matrix(res), w = res.cols.map(function (c, i) { return Math.min(28, Math.max.apply(null, m.map(function (r) { return String(r[i] == null ? '' : r[i]).length; }))); }); return res.title + '\n' + res.label + '\n\n' + m.map(function (r) { return r.map(function (c, i) { c = String(c == null ? '' : c); return (c.length > w[i] ? c.slice(0, w[i] - 1) + '.' : c).padEnd(w[i]); }).join('  ').replace(/\s+$/, ''); }).join('\n'); }
  function dl(name, data, mime) { try { window.hubLib.download(name, data, mime); } catch (e) {} }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function exportAs(kind) {
    var res = last || build(), m = matrix(res); if (res.rows.length === 0) { toast('Nothing to export in this period'); return; }
    if (kind === 'xlsx') { var b = window.hubLib.xlsx(m, res.cols.map(function (c, i) { return i === 1 && /Deal|Ticket/.test(c) ? 34 : 16; }), res.title.slice(0, 28)); if (b) { dl(fname(res, 'xlsx'), b); toast('Excel downloaded · ' + res.rows.length + ' rows'); } }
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
    var s = saved(), ex = s.filter(function (x) { return x.name.toLowerCase() === nm.toLowerCase(); })[0], o = { id: ex ? ex.id : 'rp' + Date.now().toString(36), name: nm, type: V.type, per: V.per, from: V.from, to: V.to, g: V.g };
    if (ex) s[s.indexOf(ex)] = o; else s.push(o); lw(SK, s); sid = o.id; T.nm = ''; toast('Report saved'); render();
  }
  function openSaved(id) { var o = saved().filter(function (x) { return x.id === id; })[0]; if (!o) return; V = Object.assign(V, { type: o.type, per: o.per, from: o.from || '', to: o.to || '', g: o.g || 'day' }); sid = id; lw(CK, V); render(); }
  function click(e) {
    var b = e.target.closest && e.target.closest('[data-rp]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return; var a = b.getAttribute('data-rp'), v = b.getAttribute('data-v');
    if (a === 'type') { V.type = v; sid = ''; } else if (a === 'per') { V.per = v; sid = ''; if (v === 'custom' && !V.from && !V.to) { V.from = V.to = ymd(new Date()); } }
    else if (a === 'save') { save(); return; } else if (a === 'open') { openSaved(v); return; }
    else if (a === 'del') { lw(SK, saved().filter(function (x) { return x.id !== v; })); if (sid === v) sid = ''; render(); return; }
    else if (['xlsx', 'csv', 'pdf', 'copy', 'print'].indexOf(a) >= 0) { exportAs(a); return; } else return;
    lw(CK, V); render();
  }
  function change(e) {
    var t = e.target, a = t.getAttribute && t.getAttribute('data-rp'); if (!a) return;
    if (a === 'cr') { V[t.getAttribute('data-k')] = t.value; V.per = 'custom'; sid = ''; } else if (a === 'grp') { V.g = t.value; sid = ''; } else return;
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
  var tries = 0, done = false;
  function init() {
    var v = $('reportsView'); if (!v || document.readyState === 'loading' || !window.hubShow) { if (!done && ++tries < 200) setTimeout(init, 50); return; }
    if (done) return; done = true; css();
    v.addEventListener('click', click); v.addEventListener('change', change);
    v.addEventListener('input', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-rp') === 'nm') T.nm = t.value; });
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
    window.hubReports = { render: render, types: function () { return TYPES.map(function (t) { return t.id; }); }, set: function (o) { V = Object.assign(V, o); sid = ''; render(); return last; }, build: build, matrix: function () { return matrix(last || build()); }, save: function (nm) { T.nm = nm; save(); }, saved: saved, exportAs: exportAs, last: function () { return last; } };
  }
  setTimeout(init, 80);
})();
