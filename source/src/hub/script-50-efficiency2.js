// ===== Round 33: Today screen, call-back queue, timeline, health, snooze presets, insights/charts/forecast, streaks, month report, CSV, shortcuts, clock-out check =====
(function () {
  'use strict';
  if (window.__hubEff2) return; window.__hubEff2 = true;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function plus(n, from) { var d = from ? new Date(from) : new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function nextMon() { var d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return ymd(d); }
  function toast(m) { try { window.hubKit.toast(m); } catch (e) { var t = document.createElement('div'); t.className = 'ef-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3000); } }
  function H() { return window.hubDeals; }
  function deals() { try { return H().deals().list || []; } catch (e) { return []; } }
  var CLOSED = /won|churn|lost|cancel|closed/i;
  var WEIGHT = { lead: .1, interested: .25, 'demo completed': .5, 'going live': .8, 'waiting on contact': .3, won: 1 };
  function w(st) { return WEIGHT[String(st || '').toLowerCase()] != null ? WEIGHT[String(st).toLowerCase()] : .15; }
  function dealNotes(key) { try { return (JSON.parse(localStorage.getItem('dealsTracker_v1') || '{}').notes || {})[key] || []; } catch (e) { return []; } }
  function days(d) { return Math.floor((Date.now() - (d.ts || 0)) / 864e5); }
  function health(d) { var f = d.meta && d.meta.follow, t = ymd(new Date()); if (CLOSED.test(d.stage || '')) return 'g'; if (f && f < t) return 'r'; var n = days(d); return n >= 7 ? 'r' : n >= 3 ? 'y' : 'g'; }
  function action(d) { var f = d.meta && d.meta.follow, t = ymd(new Date()), n = days(d); if (CLOSED.test(d.stage || '')) return /won/i.test(d.stage) ? 'Check in / ask for referral' : 'Win-back call later'; if (f && f < t) return 'Follow-up overdue – call now'; if (f === t) return 'Follow up today'; if (n >= 7) return 'Quiet ' + n + ' days – send a template'; if (n >= 3) return 'Quiet ' + n + ' days – check in'; return 'On track'; }
  var HC = { r: '#e5394a', y: '#e8b339', g: '#3fb26b' };
  function dot(d) { var h = health(d); return '<span class="e2-dot" style="background:' + HC[h] + '" title="' + esc(action(d)) + '"></span>'; }
  function due() { var t = ymd(new Date()), o = []; deals().forEach(function (d) { var f = d.meta && d.meta.follow; if (f && f <= t) o.push(d); }); o.sort(function (a, b) { return String(a.meta.follow).localeCompare(String(b.meta.follow)); }); return o; }
  function sig() { return window.hubEff ? window.hubEff : null; }
  function bar(n, goal) { var p = Math.min(100, goal ? Math.round(n * 100 / goal) : 0); return '<div class="ef-bar"><i style="width:' + p + '%"></i></div><small>' + n + ' / ' + goal + ' (' + p + '%)</small>'; }
  function entriesBy() { var m = {}; deals().forEach(function (d) { (d.entries || []).forEach(function (e) { if (e.day) m[e.day] = (m[e.day] || 0) + 1; }); }); return m; }
  function goalDay() { try { return +(JSON.parse(localStorage.getItem('hub_goals_v1') || '{}').day) || 30; } catch (e) { return 30; } }
  function streak() { var m = entriesBy(), g = goalDay(), n = 0, d = new Date(); if ((m[ymd(d)] || 0) < g) d.setDate(d.getDate() - 1); while ((m[ymd(d)] || 0) >= g && n < 400) { n++; d.setDate(d.getDate() - 1); } return n; }

  // ---- modal (own, same look as round 32) ----
  var M = null;
  function close() { if (M) { M.remove(); M = null; } }
  function modal(title, body, wide) { close(); M = document.createElement('div'); M.className = 'ef-ov'; M.innerHTML = '<div class="ef-box"><div class="ef-h"><b>' + esc(title) + '</b><button type="button" class="ef-x" data-e2="close" aria-label="Close">×</button></div><div class="ef-b">' + body + '</div></div>'; document.body.appendChild(M); M.addEventListener('click', onClick); M.addEventListener('mousedown', function (e) { if (e.target === M) close(); }); return M; }
  function numOf(d) { return String((d.numbers || [])[0] || ''); }
  function digits(d) { return numOf(d).replace(/\D/g, ''); }
  function contactBtns(d) { var n = digits(d); return n ? '<a class="e2-b" href="tel:+' + (n.length === 7 ? '960' + n : n) + '">Call</a><a class="e2-b" target="_blank" rel="noopener" href="https://wa.me/' + (n.length === 7 ? '960' + n : n) + '">WhatsApp</a>' : ''; }
  function snooze(k) { return '<button type="button" data-e2="sn" data-d="1">Tomorrow</button><button type="button" data-e2="sn" data-d="mon">Next Mon</button><button type="button" data-e2="sn" data-d="7">+1 week</button>'; }
  function row(d) {
    return '<div class="ef-row" data-key="' + esc(d.key) + '"><div class="ef-m"><b>' + dot(d) + esc(d.name || numOf(d)) + '</b><i>' + esc(d.stage || 'No stage') + ' · ' + esc(action(d)) + '</i>' + (window.hubCalls ? window.hubCalls.pill(d) : '') + '</div><div class="ef-a">' + contactBtns(d) + '<button type="button" data-e2="tl">Timeline</button><button type="button" data-e2="log">Log call</button>' + (window.hubCalls ? '<button type="button" data-hc-log="' + esc(d.key) + '">Outcome</button>' : '') + '</div></div>';
  }
  function today() {
    var L = deals(), t = ymd(new Date()), dueL = due(), m = entriesBy(), g = goalDay(), s = streak();
    var chip = ''; try { chip = window.hubHR.chip().text; } catch (e) {}
    var open = L.filter(function (d) { return !CLOSED.test(d.stage || ''); });
    var fc = open.reduce(function (a, d) { var v = parseFloat(String(d.mvr || d.price || '').replace(/[^\d.]/g, '')) || 0; return a + v * w(d.stage); }, 0);
    var next = L.filter(function (d) { return !CLOSED.test(d.stage || '') && health(d) !== 'g'; }).sort(function (a, b) { return (health(a) === 'r' ? 0 : 1) - (health(b) === 'r' ? 0 : 1) || (a.ts || 0) - (b.ts || 0); }); try { if (window.hubCalls) window.hubCalls.ORD.by(next, 'today', function (x) { return x; }, null, 'auto'); } catch (e) {} next = next.slice(0, 5);
    modal('Today · ' + t, '<div class="ef-s"><div class="ef-g"><div>Entries today' + bar(m[t] || 0, g) + '</div><div>Streak<br><b style="font-size:1.4rem">' + s + '</b> day' + (s === 1 ? '' : 's') + '</div></div>' + (chip ? '<p class="ef-e">Clock: ' + esc(chip) + '</p>' : '') + (fc ? '<p class="ef-e">Weighted pipeline (open deals): ' + Math.round(fc).toLocaleString() + '</p>' : '') + '</div>' +
      '<div class="ef-s"><h4>Follow-ups due or overdue <em>' + dueL.length + '</em></h4>' + (dueL.slice(0, 8).map(row).join('') || '<p class="ef-e">All clear.</p>') + '</div><div class="ef-s"><h4>Next 5 actions</h4>' + (window.hubCalls ? '<div class="ef-a" style="margin:0 0 6px">' + window.hubCalls.ORD.select('today', 'auto') + '</div>' : '') + (next.map(row).join('') || '<p class="ef-e">Nothing needs attention.</p>') + '</div>' +
      '<div class="ef-a"><button type="button" data-e2="queue">Start call-back queue</button><button type="button" data-e2="ins">Insights</button></div>');
  }
  // ---- call-back queue ----
  var Q = { list: [], i: 0 };
  function queue() {
    Q.list = due(); Q.i = 0; try { Q.auto = true; } catch (e) {} if (!Q.list.length) { Q.list = deals().filter(function (d) { return !CLOSED.test(d.stage || '') && health(d) === 'r'; }).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }); }
    try { if (window.hubCalls) window.hubCalls.ORD.by(Q.list, 'queue', function (x) { return x; }, null, 'auto'); } catch (e) {}
    drawQ();
  }

  function suggestText(d) { var n = String(d.name || '').replace(/^\[[^\]]*\]\s*/, '') || 'there', i = ({ lead: 0, interested: 1, demo: 2, live: 3, won: 4 })[(/won/i.test(d.stage || '') ? 'won' : /going live/i.test(d.stage || '') ? 'live' : /demo/i.test(d.stage || '') ? 'demo' : /interested/i.test(d.stage || '') ? 'interested' : 'lead')];
    return ['Hi ' + n + ', thanks for your interest. Would you like me to walk you through how it works?', 'Hi ' + n + ', just checking in. Can I help with any questions, or book a short demo for you?', 'Hi ' + n + ', hope the demo was useful. Shall we go ahead and get you set up?', 'Hi ' + n + ', how is the setup going? Let me know if you need any help going live.', 'Hi ' + n + ', thank you for choosing us. Please tell me if you need anything.'][i]; }
  function suggest(d) { var t = suggestText(d), n = digits(d); return '<div class="ef-s"><h4>Suggested message</h4><p class="ef-e" style="white-space:pre-wrap;opacity:.85">' + esc(t) + '</p><div class="ef-a"><button type="button" data-e2="copymsg">Copy message</button>' + (n ? '<a class="e2-b" target="_blank" rel="noopener" href="https://wa.me/' + (n.length === 7 ? '960' + n : n) + '?text=' + encodeURIComponent(t) + '">Send on WhatsApp</a>' : '') + '</div></div>'; }
  function drawQ() {
    var d = Q.list[Q.i]; if (!d) { modal('Call-back queue', '<p class="ef-e">Queue finished – nice work.</p>'); return; }
    var notes = dealNotes(d.key).slice(-2), last = (d.entries || []).slice(-1)[0];
    modal('Call-back queue ' + (Q.i + 1) + ' / ' + Q.list.length, '<div class="ef-row" data-key="' + esc(d.key) + '" style="border:0"><div class="ef-m"><b style="font-size:1.1rem">' + dot(d) + esc(d.name || numOf(d)) + '</b><i style="white-space:normal">' + esc(d.stage || 'No stage') + ' · ' + esc(numOf(d)) + (d.meta && d.meta.follow ? ' · due ' + esc(d.meta.follow) : '') + '</i>' + (window.hubCalls ? window.hubCalls.pill(d) : '') + '</div></div>' + (window.hubCalls ? '<div class="ef-a" style="margin:4px 0 8px">' + window.hubCalls.ORD.select('queue', 'auto') + '</div>' : '') +
      (last && last.notes ? '<p class="ef-e" style="white-space:pre-wrap">Last note: ' + esc(last.notes.slice(0, 220)) + '</p>' : '') + (notes.length ? '<p class="ef-e">Saved note: ' + esc(String(notes[notes.length - 1].text).slice(0, 160)) + '</p>' : '') +
      '<div class="ef-a" style="margin:8px 0">' + contactBtns(d) + '</div>' + suggest(d) + '<div class="ef-s ef-row2" data-key="' + esc(d.key) + '"><h4>Outcome</h4><div class="ef-a"><button type="button" data-e2="out" data-o="spoke">Spoke – clear follow-up</button><button type="button" data-e2="out" data-o="noans">No answer – try tomorrow</button><button type="button" data-e2="out" data-o="later">Call back next Mon</button><button type="button" data-e2="skip">Skip</button></div></div>');
  }
  // ---- timeline ----
  function timeline(key) {
    var d = deals().filter(function (x) { return x.key === key; })[0]; if (!d) return; var ev = [];
    (d.entries || []).forEach(function (e) { ev.push({ ts: e.ts || 0, k: 'Day End', s: e.stage, t: e.notes }); });
    dealNotes(key).forEach(function (n) { ev.push({ ts: n.ts || 0, k: 'Note', t: n.text }); });
    var sent = (d.meta && d.meta.sent) || {}; Object.keys(sent).forEach(function (k) { ev.push({ ts: sent[k], k: 'Sent', t: String(k).replace(/^tpl:/, 'template ') }); });
    ev.sort(function (a, b) { return b.ts - a.ts; });
    modal('Timeline · ' + (d.name || numOf(d)), '<p class="ef-e">' + esc(d.stage || 'No stage') + ' · ' + esc(numOf(d)) + '</p>' + (ev.map(function (e) { return '<div class="ef-row"><div class="ef-m" style="flex-basis:100%"><b style="white-space:normal">' + esc(e.k) + (e.s ? ' · ' + esc(e.s) : '') + '</b><i style="white-space:pre-wrap">' + esc(new Date(e.ts).toLocaleString()) + '</i><div style="font-size:.8rem;white-space:pre-wrap">' + esc(String(e.t || '').slice(0, 400)) + '</div></div></div>'; }).join('') || '<p class="ef-e">No history yet.</p>') + '<div class="ef-a" style="margin-top:8px">' + snooze() + '</div>');
    M.querySelector('.ef-b').setAttribute('data-key', key);
  }
  // ---- insights ----
  function insights() {
    var m = entriesBy(), L = deals(), t = new Date(), a = [], mx = 1;
    for (var i = 13; i >= 0; i--) { var d = new Date(); d.setDate(t.getDate() - i); var k = ymd(d), n = m[k] || 0; a.push([k.slice(5), n]); mx = Math.max(mx, n); }
    var W = 320, bw = W / a.length, svg = '<svg viewBox="0 0 ' + W + ' 90" width="100%" role="img" aria-label="Entries per day">' + a.map(function (x, i) { var h = Math.round(x[1] / mx * 64); return '<rect x="' + (i * bw + 2) + '" y="' + (70 - h) + '" width="' + (bw - 4) + '" height="' + h + '" rx="2" fill="var(--accent,#e11d2e)"/><text x="' + (i * bw + bw / 2) + '" y="84" font-size="6" text-anchor="middle" fill="currentColor" opacity=".6">' + x[0].slice(3) + '</text>' + (x[1] ? '<text x="' + (i * bw + bw / 2) + '" y="' + (67 - h) + '" font-size="6" text-anchor="middle" fill="currentColor">' + x[1] + '</text>' : ''); }).join('') + '</svg>';
    var wk = a.slice(7).reduce(function (s, x) { return s + x[1]; }, 0), pw = a.slice(0, 7).reduce(function (s, x) { return s + x[1]; }, 0);
    var by = {}; L.forEach(function (d) { var s = d.stage || 'No stage'; by[s] = (by[s] || 0) + 1; }); var bm = Math.max.apply(null, Object.keys(by).map(function (k) { return by[k]; }).concat([1]));
    var stages = Object.keys(by).sort(function (x, y) { return by[y] - by[x]; }).map(function (s) { return '<div class="e2-hb"><span>' + esc(s) + '</span><div class="ef-bar"><i style="width:' + Math.round(by[s] / bm * 100) + '%"></i></div><em>' + by[s] + '</em></div>'; }).join('');
    var fc = L.filter(function (d) { return !CLOSED.test(d.stage || ''); }).reduce(function (s, d) { return s + (parseFloat(String(d.mvr || d.price || '').replace(/[^\d.]/g, '')) || 0) * w(d.stage); }, 0);
    modal('Insights', '<div class="ef-s"><h4>Entries, last 14 days</h4>' + svg + '<p class="ef-e">Last 7 days: ' + wk + ' · previous 7: ' + pw + (pw ? ' (' + (wk >= pw ? '+' : '') + Math.round((wk - pw) * 100 / pw) + '%)' : '') + ' · streak ' + streak() + '</p></div><div class="ef-s"><h4>Deals by stage</h4>' + stages + '</div><p class="ef-e">Weighted forecast of open deals: ' + Math.round(fc).toLocaleString() + ' (stage weights are estimates, not promises)</p><div class="ef-a"><button type="button" data-e2="month">Copy month-end report</button><button type="button" data-e2="csv">Export deals CSV</button></div>');
  }
  function monthReport() {
    var now = new Date(), pre = now.getFullYear() + '-' + pad(now.getMonth() + 1), n = 0, by = {}, touched = {}; deals().forEach(function (d) { (d.entries || []).forEach(function (e) { if (String(e.day).indexOf(pre) === 0) { n++; touched[d.key] = 1; var s = e.stage || d.stage || 'No stage'; by[s] = (by[s] || 0) + 1; } }); });
    var L = ['Month-end report ' + pre, 'Entries: ' + n + ' · Deals/contacts touched: ' + Object.keys(touched).length]; Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).forEach(function (s) { L.push('- ' + s + ': ' + by[s]); });
    var won = window.hubLib.won().length;   // Round 83: same number as the Won Deals page L.push('Won deals (all time): ' + won); return L.join('\n');
  }
  function csv() {
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }, rows = [['Name', 'Numbers', 'Email', 'Stage', 'Plan', 'Price', 'Follow-up', 'Last activity', 'Entries'].map(q).join(',')];
    deals().forEach(function (d) { rows.push([d.name, (d.numbers || []).join(' / '), d.email, d.stage, d.plan, d.price, d.meta && d.meta.follow, d.ts ? new Date(d.ts).toISOString().slice(0, 10) : '', (d.entries || []).length].map(q).join(',')); });
    var b = new Blob(['﻿' + rows.join('\n')], { type: 'text/csv' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'deals-' + ymd(new Date()) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); toast('CSV downloaded');
  }
  function keyOf(el) { var r = el.closest('[data-key]'); return r && r.getAttribute('data-key'); }
  function onClick(e) {
    var b = e.target.closest('[data-e2]'); if (!b) return; var a = b.getAttribute('data-e2'), k = keyOf(b);
    if (a === 'close') close();
    else if (a === 'queue') queue(); else if (a === 'ins') { close(); if (window.hubIns) window.hubIns.open(); else insights(); }
    else if (a === 'tl' && k) timeline(k);
    else if (a === 'log' && k) { H().addNote(k, 'Call logged ' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes())); toast('Call logged'); }
    else if (a === 'sn' && k) { var dd = b.getAttribute('data-d'); H().setFollow(k, dd === 'mon' ? nextMon() : plus(+dd), ''); toast('Snoozed to ' + (dd === 'mon' ? nextMon() : plus(+dd))); close(); }
    else if (a === 'out' && k) { var o = b.getAttribute('data-o'), now = pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()); try { if (window.hubCalls) window.hubCalls.log(k, o === 'spoke' ? 'Answered' : o === 'noans' ? 'No answer' : 'Call back', Date.now(), { quiet: true }); } catch (er) {} if (o === 'spoke') { H().addNote(k, 'Spoke ' + now); H().setFollow(k, '', ''); } else if (o === 'noans') { H().addNote(k, 'No answer ' + now); H().setFollow(k, plus(1), ''); } else { H().addNote(k, 'Call back requested ' + now); H().setFollow(k, nextMon(), ''); } try { if (navigator.vibrate) navigator.vibrate(15); } catch (er) {} Q.i++; drawQ(); }
    else if (a === 'skip') { Q.i++; drawQ(); }
    else if (a === 'copymsg') { var dq = Q.list[Q.i]; if (dq) { try { navigator.clipboard.writeText(suggestText(dq)); toast('Message copied'); } catch (er) {} } }
    else if (a === 'month') { var tx = monthReport(); try { navigator.clipboard.writeText(tx); toast('Report copied'); } catch (er) { prompt('Copy:', tx); } }
    else if (a === 'csv') csv();
  }
  // tools menu + shortcuts
  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Today', icon: '📅', fn: today }); items.push({ label: 'Call-back queue', icon: '☎', fn: queue }); items.push({ label: 'Insights', icon: '✦', fn: function () { if (window.hubIns) window.hubIns.open(); else insights(); } });
  document.addEventListener('keydown', function (e) { if (!e.altKey || e.ctrlKey || e.metaKey) return; var k = e.key.toLowerCase(), f = k === 't' ? today : k === 'q' ? queue : k === 'i' ? function () { if (window.hubIns) window.hubIns.open(); else insights(); } : k === 'f' ? (window.hubEff && window.hubEff.dashboard) : null; if (f) { e.preventDefault(); f(); } });
  // end-of-shift check
  function wrapHR() {
    if (!window.hubHR || window.hubHR.__e2) return false; var o = window.hubHR.act; if (typeof o !== 'function') return false; window.hubHR.__e2 = 1;
    window.hubHR.act = function (a) { var r = o.apply(this, arguments); try { if (a === 'out') setTimeout(function () { var n = due().length; if (n) toast(n + ' follow-up' + (n === 1 ? '' : 's') + ' still due – Alt+Q or Tools → Call-back queue'); }, 700); } catch (e) {} return r; }; return true;
  }
  var tries = 0, iv = setInterval(function () { if (wrapHR() || ++tries > 40) clearInterval(iv); }, 500);
  var st = document.createElement('style'); st.textContent = '.e2-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px;vertical-align:middle}.e2-b{font:inherit;font-size:.75rem;padding:5px 10px;border-radius:8px;border:1px solid var(--line,#444);color:inherit;text-decoration:none}.e2-hb{display:grid;grid-template-columns:110px 1fr 28px;gap:8px;align-items:center;font-size:.76rem}.e2-hb .ef-bar{margin:0}.e2-hb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ef-b svg{color:inherit}'; document.head.appendChild(st);
  document.addEventListener('hubsort', function (e) { if (e.detail && e.detail.sec === 'queue' && Q.list.length && M_open()) { var done = Q.list.slice(0, Q.i), rest = Q.list.slice(Q.i); try { window.hubCalls.ORD.by(rest, 'queue', function (x) { return x; }, null, 'auto'); } catch (x) {} Q.list = done.concat(rest); drawQ(); } });
  document.addEventListener('hubsort', function (e) { if (e.detail && e.detail.sec === 'today' && document.querySelector('.ef-ov')) { try { today(); } catch (x) {} } });
  function M_open() { return !!document.querySelector('.ef-ov'); }
  window.hubEff2 = { csv: csv, insightsModal: insights, today: today, queue: queue, insights: insights, timeline: timeline, health: health, streak: streak, monthReport: monthReport };
})();
