/* Round 26 — Call log (outcomes), Renewals board, Speed reports */
(function () {
  'use strict';
  if (window.hubReports) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function keyOf(d) { d = d instanceof Date ? d : new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function jget(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function T(ts) { try { return window.hubTime.t(ts); } catch (e) { return ''; } }
  function dur(ms) { ms = Math.max(0, ms); var m = Math.round(ms / 6e4); if (m < 60) return m + ' min'; var h = m / 60; if (h < 48) return (Math.round(h * 10) / 10) + ' h'; return (Math.round(h / 24 * 10) / 10) + ' days'; }
  function panel(title, html, csv) {
    var o = document.createElement('div'); o.className = 'tp-ov hr-fm'; o.innerHTML = '<div class="tp-sh hr-sh hr-wide"><div class="tp-h"><b>' + esc(title) + '</b><button class="hr-x" data-x aria-label="Close">✕</button></div><div class="rp-body">' + html + '</div><div class="tp-ft">' + (csv ? '<button class="hr-b" data-csv>CSV</button>' : '') + '<button class="hr-b" data-x>Close</button></div></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-x')) o.remove(); else if (e.target.hasAttribute('data-csv') && csv) { try { window.hubLib.download(title.toLowerCase().replace(/\W+/g, '-') + '.csv', '﻿' + csv.map(function (r) { return r.map(function (x) { x = String(x == null ? '' : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\n'), 'text/csv'); } catch (er) {} } });
    return o;
  }
  function bars(map, total) { return Object.keys(map).sort(function (a, b) { return map[b] - map[a]; }).map(function (k) { return '<div class="rp-bar"><span>' + esc(k) + '</span><i style="width:' + Math.max(3, Math.round(map[k] / Math.max(1, total) * 100)) + '%"></i><b>' + map[k] + '</b></div>'; }).join(''); }

  // ---------- Call log ----------
  var OUT = ['Answered', 'No answer', 'Voicemail', 'Busy', 'Wrong number', 'Call back'];
  function calls(daysBack) {
    var D = (jget('dayEndReport_v6', {}).days) || {}, out = [], cut = daysBack ? keyOf(new Date(Date.now() - daysBack * 864e5)) : '';
    Object.keys(D).sort().forEach(function (k) { if (cut && k < cut) return; var hrs = D[k].hours || {}; Object.keys(hrs).sort().forEach(function (hk) { var sl = hrs[hk] || {}; (sl.calls || []).forEach(function (e, i) { var txt = typeof e === 'string' ? e : [e.number, e.reason].filter(Boolean).join(': '), m = /\[([^\]]+)\]/.exec(txt), oc = m && OUT.indexOf(m[1]) >= 0 ? m[1] : 'No outcome logged', at = (e && e.at) || (sl.at && sl.at.calls && sl.at.calls[i]) || 0; out.push({ day: k, hk: hk, txt: txt.replace(/\[[^\]]+\]\s*/, ''), oc: oc, at: at }); }); }); });
    return out;
  }
  function callLog(range) {
    range = range == null ? 30 : range; var L = calls(range), by = {}, byDay = {}; L.forEach(function (c) { by[c.oc] = (by[c.oc] || 0) + 1; var d = byDay[c.day] = byDay[c.day] || {}; d[c.oc] = (d[c.oc] || 0) + 1; });
    var ans = by.Answered || 0, h = '<div class="hr-acts">' + [[7, 'Last 7 days'], [30, 'Last 30 days'], [0, 'All time']].map(function (r) { return '<button class="hr-b' + (r[0] === range ? ' p' : '') + '" data-rg="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="hr-cards"><div class="hr-card"><small>Calls</small><b>' + L.length + '</b></div><div class="hr-card"><small>Answered</small><b>' + (L.length ? Math.round(ans / L.length * 100) + '%' : '—') + '</b><em>' + ans + ' of ' + L.length + '</em></div></div>' + (L.length ? bars(by, L.length) : '<div class="tp-none">No calls logged in this period.</div>');
    h += '<div class="tp-hint">Tip: pick an outcome chip when adding a call in Day End. Calls without one show as “No outcome logged”.</div><div class="tp-hint">Recent calls</div>' + L.slice().reverse().slice(0, 60).map(function (c) { return '<div class="hr-row"><span>' + esc(c.txt) + ' <em class="hr-ch">' + esc(c.oc) + '</em></span><b>' + esc(c.day.slice(5)) + (c.at ? ' · ' + esc(T(c.at)) : '') + '</b></div>'; }).join('');
    var o = panel('Call log', h, [['Day', 'Hour', 'Outcome', 'Call', 'Exact time']].concat(L.map(function (c) { return [c.day, c.hk, c.oc, c.txt, c.at ? T(c.at) : '']; })));
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-rg]'); if (b) { o.remove(); callLog(+b.getAttribute('data-rg')); } });
  }

  // ---------- Renewals board ----------
  function addM(k, n) { var x = new Date(k + 'T00:00:00'), dd = x.getDate(); x.setMonth(x.getMonth() + n); if (x.getDate() !== dd) x.setDate(0); return keyOf(x); }
  function board() {
    var R = window.hubRenew ? window.hubRenew.all() : [], t = keyOf(new Date()), cols = [['Overdue', function (n) { return n < 0; }], ['Next 7 days', function (n) { return n >= 0 && n <= 7; }], ['8–30 days', function (n) { return n > 7 && n <= 30; }], ['31–60 days', function (n) { return n > 30 && n <= 60; }], ['Later', function (n) { return n > 60; }]];
    var h = '<div class="rn-board">' + cols.map(function (c) {
      var list = R.filter(function (r) { return c[1](Math.round((new Date(r.due + 'T00:00:00') - new Date(t + 'T00:00:00')) / 864e5)); }), tot = 0; list.forEach(function (r) { tot += parseFloat(r.price) || 0; });
      return '<div class="rn-col"><div class="rn-h"><b>' + c[0] + '</b><span>' + list.length + (tot ? ' · $' + Math.round(tot) : '') + '</span></div>' + (list.map(function (r) { return '<div class="rn-c"><b>' + esc(r.name || r.number) + '</b><small>' + esc(r.plan + ' · ' + r.billing + (r.price ? ' · $' + r.price : '')) + '</small><small>Due ' + esc(r.due) + '</small><button class="hr-b" data-ren="' + esc(r.id) + '" data-due="' + esc(r.due) + '" data-b="' + esc(r.billing) + '">Mark renewed</button></div>'; }).join('') || '<div class="tp-none">—</div>') + '</div>';
    }).join('') + '</div>';
    var o = panel('Renewals board', h, [['Deal', 'Number', 'Plan', 'Billing', 'Price', 'Due']].concat(R.map(function (r) { return [r.name, r.number, r.plan, r.billing, r.price, r.due]; })));
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-ren]'); if (!b) return; var B = jget('billing_v1', {}), id = b.getAttribute('data-ren'), m = { Annual: 12, Biannual: 6, Monthly: 1 }[b.getAttribute('data-b')] || 1; B[id] = B[id] || {}; B[id].ren = addM(b.getAttribute('data-due'), m); B[id].renewedOn = t; try { localStorage.setItem('billing_v1', JSON.stringify(B)); } catch (er) {} o.remove(); try { window.hubLib.toast('Marked renewed'); } catch (er) {} board(); });
  }

  // ---------- Speed reports ----------
  function speed() {
    var tk = (jget('tickets_v1', {}).tickets) || [], rows = [], fr = [], rs = [];
    tk.forEach(function (t) { if (t.auto) return; var first = (t.notes || []).map(function (n) { return n.ts || n.at || 0; }).filter(Boolean).sort()[0], f = first && t.created ? first - t.created : null, r = t.closed && typeof t.closed === 'number' && t.created ? t.closed - t.created : null; if (f != null && f >= 0) fr.push(f); if (r != null && r >= 0) rs.push(r); rows.push({ t: t, f: f, r: r }); });
    function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
    var d = (window.hubDeals && window.hubDeals.deals().list) || [], win = [];
    d.forEach(function (x) { var won = /Closed Won/.test(x.stage || ''); if (won && x.first && x.ts && x.ts >= x.first) win.push({ n: x.name || x.numbers[0], ms: x.ts - x.first }); });
    var h = '<div class="hr-cards"><div class="hr-card"><small>Avg first response (tickets)</small><b>' + (fr.length ? dur(avg(fr)) : '—') + '</b><em>' + fr.length + ' ticket(s)</em></div><div class="hr-card"><small>Avg resolution (tickets)</small><b>' + (rs.length ? dur(avg(rs)) : '—') + '</b><em>' + rs.length + ' closed</em></div><div class="hr-card"><small>Avg time to win (deals)</small><b>' + (win.length ? dur(avg(win.map(function (w) { return w.ms; }))) : '—') + '</b><em>' + win.length + ' won</em></div></div>';
    h += '<div class="tp-hint">Slowest tickets to resolve</div>' + (rows.filter(function (x) { return x.r != null; }).sort(function (a, b) { return b.r - a.r; }).slice(0, 8).map(function (x) { return '<div class="hr-row"><span>#' + esc(x.t.no) + ' ' + esc(x.t.subject) + '</span><b>' + dur(x.r) + '</b></div>'; }).join('') || '<div class="tp-none">No closed tickets with timestamps yet.</div>');
    h += '<div class="tp-hint">Slowest deals to win</div>' + (win.sort(function (a, b) { return b.ms - a.ms; }).slice(0, 8).map(function (w) { return '<div class="hr-row"><span>' + esc(w.n) + '</span><b>' + dur(w.ms) + '</b></div>'; }).join('') || '<div class="tp-none">No won deals yet.</div>');
    panel('Speed report', h, [['Type', 'Item', 'Duration (min)']].concat(rows.filter(function (x) { return x.r != null; }).map(function (x) { return ['Ticket resolution', '#' + x.t.no + ' ' + x.t.subject, Math.round(x.r / 6e4)]; })).concat(win.map(function (w) { return ['Deal to win', w.n, Math.round(w.ms / 6e4)]; })));
  }
  window.hubReports = { callLog: callLog, board: board, speed: speed };
  var I = (window.hubToolsItems = window.hubToolsItems || []);
  I.push({ label: 'Call log', icon: '☎', fn: function () { callLog(30); } }); I.push({ label: 'Renewals board', icon: '🔁', fn: board }); I.push({ label: 'Speed report', icon: '⏱', fn: speed });
})();
