// ===== Round 32: efficiency tools - Follow-up dashboard, weekly/daily summary, goals, one-tap log call + template send, auto-backup, update notice, offline pill, voice notes =====
// Only adds things. Reads deals through window.hubDeals; writes only its own keys (hub_goals_v1, hub_autobk_v1, hub_ver_v1).
(function () {
  'use strict';
  if (window.__hubEff) return; window.__hubEff = true;
  var ls = { g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function toast(m) { try { if (window.hubKit && window.hubKit.toast) return window.hubKit.toast(m); } catch (e) {} var t = document.createElement('div'); t.className = 'ef-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); }
  function deals() { try { return window.hubDeals.deals().list || []; } catch (e) { return []; } }
  var CLOSED = /won|churn|lost|cancel|closed/i;
  function dayOf(d) { return ymd(d); }
  function weekStart() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); }
  function entries(from, to) { var o = []; deals().forEach(function (d) { (d.entries || []).forEach(function (e) { if (e.day && e.day >= from && e.day <= to) o.push({ d: d, e: e }); }); }); return o; }

  // ---- goals ----
  function goals() { try { return Object.assign({ day: 30, week: 150 }, JSON.parse(ls.g('hub_goals_v1') || '{}')); } catch (e) { return { day: 30, week: 150 }; } }
  function progress() { var t = ymd(new Date()), g = goals(), a = entries(t, t).length, b = entries(weekStart(), t).length; return { day: a, week: b, g: g }; }
  function bar(n, goal) { var p = Math.min(100, goal ? Math.round(n * 100 / goal) : 0); return '<div class="ef-bar"><i style="width:' + p + '%"></i></div><small>' + n + ' / ' + goal + ' (' + p + '%)</small>'; }

  // ---- summary text ----
  function summaryText(range) {
    var t = ymd(new Date()), from = range === 'day' ? t : (function () { var d = new Date(); d.setDate(d.getDate() - 6); return ymd(d); })();
    var es = entries(from, t), by = {}, uniq = {}; es.forEach(function (x) { var s = x.e.stage || x.d.stage || 'No stage'; by[s] = (by[s] || 0) + 1; uniq[x.d.key] = 1; });
    var lines = [(range === 'day' ? 'Day summary ' + t : 'Weekly summary ' + from + ' to ' + t), 'Entries: ' + es.length + ' · Contacts/deals touched: ' + Object.keys(uniq).length];
    Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).forEach(function (s) { lines.push('- ' + s + ': ' + by[s]); });
    return lines.join('\n');
  }

  // ---- modal ----
  var M = null;
  function close() { if (M) { M.remove(); M = null; } }
  function modal(title, body) { close(); M = document.createElement('div'); M.className = 'ef-ov'; M.innerHTML = '<div class="ef-box"><div class="ef-h"><b>' + esc(title) + '</b><button type="button" class="ef-x" data-ef="close" aria-label="Close">×</button></div><div class="ef-b">' + body + '</div></div>'; document.body.appendChild(M); M.addEventListener('click', onClick); M.addEventListener('mousedown', function (e) { if (e.target === M) close(); }); }
  function tplOptions() { var t = []; try { t = window.hubTools.templates() || []; } catch (e) {} return t.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name || 'Template') + '</option>'; }).join(''); }
  function dashboard() {
    var t = ymd(new Date()), L = deals(), p = progress(), over = [], today = [], stale = [];
    var cut = Date.now() - 7 * 864e5;
    L.forEach(function (d) { var f = d.meta && d.meta.follow; if (f) { if (f < t) over.push(d); else if (f === t) today.push(d); } else if (!CLOSED.test(d.stage || '') && (d.ts || d.last || 0) < cut && d.ts) stale.push(d); });
    stale.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    try { if (window.hubCalls) { var om = window.hubCalls.ORD; [over, today, stale].forEach(function (arr) { om.by(arr, 'followups', function (x) { return x; }, null, 'auto'); }); } } catch (e) {}
    function row(d, kind) {
      var n = (d.numbers || [])[0] || '', f = d.meta && d.meta.follow, od = f && f < t ? Math.round((new Date(t) - new Date(f)) / 864e5) : 0, esc2 = od ? '<span class="ef-od" style="--od:' + Math.min(od, 7) + '">' + od + 'd overdue</span>' : '';
      return '<div class="ef-row" data-key="' + esc(d.key) + '"><div class="ef-m"><b>' + esc(d.name) + '</b><i>' + esc(d.stage || 'No stage') + (n ? ' · ' + esc(n) : '') + (f ? ' · due ' + esc(f) : '') + '</i>' + (window.hubCalls ? window.hubCalls.pill(d) : '') + esc2 + '</div><div class="ef-a">' +
        (window.hubCalls ? '<button type="button" data-hc-log="' + esc(d.key) + '">Outcome</button>' : '') + '<button type="button" data-ef="call">Log call</button><select data-ef="tpl"><option value="">Send template…</option>' + tplOptions() + '</select>' + (d.email ? '<select data-ef="mtpl"><option value="">Email template…</option>' + tplOptions() + '</select>' : '') +
        '<button type="button" data-ef="snz1">+1d</button><button type="button" data-ef="snz3">+3d</button><button type="button" data-ef="snzm">Next Mon</button><button type="button" data-ef="tl">Timeline</button></div></div>';
    }
    function sec(h, a, k) { return '<div class="ef-s"><h4>' + h + ' <em>' + a.length + '</em></h4>' + (a.length ? a.slice(0, 40).map(function (d) { return row(d, k); }).join('') : '<p class="ef-e">Nothing here.</p>') + '</div>'; }
    var g = '<div class="ef-s"><h4>Goals</h4><div class="ef-g"><div>Today' + bar(p.day, p.g.day) + '</div><div>This week' + bar(p.week, p.g.week) + '</div></div><div class="ef-gs"><label>Daily<input type="number" min="1" id="efGd" value="' + p.g.day + '"></label><label>Weekly<input type="number" min="1" id="efGw" value="' + p.g.week + '"></label><button type="button" data-ef="gsave">Save goals</button></div></div>';
    modal('Follow-ups & goals', g + (window.hubCalls ? '<div class="ef-a" style="margin:0 0 6px">' + window.hubCalls.ORD.select('followups', 'auto') + '</div>' : '') + sec('Overdue follow-ups', over) + sec('Due today', today) + sec('Quiet for 7+ days', stale) + '<div class="ef-s"><h4>Summary</h4><div class="ef-a"><button type="button" data-ef="sumd">Copy today’s draft</button><button type="button" data-ef="sumw">Copy weekly summary</button></div></div>');
  }
  function keyOf(el) { var r = el.closest('.ef-row'); return r && r.getAttribute('data-key'); }
  function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function onClick(e) {
    var b = e.target.closest('[data-ef]'); if (!b || b.tagName === 'SELECT') return; var a = b.getAttribute('data-ef'), k;
    if (a === 'close') close();
    else if (a === 'call' && (k = keyOf(b))) { window.hubDeals.addNote(k, 'Call logged ' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes())); toast('Call logged'); }
    else if (a === 'snz1' || a === 'snz3') { k = keyOf(b); window.hubDeals.setFollow(k, plus(a === 'snz1' ? 1 : 3), ''); toast('Snoozed'); dashboard(); }
    else if (a === 'snzm' && (k = keyOf(b))) { var d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); window.hubDeals.setFollow(k, ymd(d), ''); toast('Snoozed to Monday'); dashboard(); }
    else if (a === 'tl' && (k = keyOf(b))) { if (window.hubEff2) window.hubEff2.timeline(k); }
    else if (a === 'gsave') { ls.s('hub_goals_v1', JSON.stringify({ day: Math.max(1, +M.querySelector('#efGd').value || 30), week: Math.max(1, +M.querySelector('#efGw').value || 150) })); toast('Goals saved'); dashboard(); }
    else if (a === 'sumd' || a === 'sumw') { var tx = summaryText(a === 'sumd' ? 'day' : 'week'); try { navigator.clipboard.writeText(tx); toast('Summary copied'); } catch (er) { prompt('Copy:', tx); } }
  }
  function vars(d) { var n = String(d.name || '').replace(/^\[[^\]]*\]\s*/, ''); return { name: n, deal: d.name, plan: d.plan || '', price: d.price || '', number: (d.numbers || [])[0] || '', email: d.email || '', stage: d.stage || '', today: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), me: ((window.hubHR && window.hubHR.state && window.hubHR.state().set.name) || '') }; }
  window.hubEffVars = vars;
  document.addEventListener('change', function (e) {
    var m = e.target; if (m && m.getAttribute && m.getAttribute('data-ef') === 'mtpl' && m.value) { var k2 = keyOf(m), d2 = deals().filter(function (x) { return x.key === k2; })[0], t2; try { t2 = window.hubTools.templates().filter(function (x) { return x.id === m.value; })[0]; } catch (er) {} if (d2 && t2 && d2.email) { var body = window.hubTools.fill(t2.text || t2.body || '', vars(d2)); try { window.hubDeals.markSent(k2, 'mail:' + t2.id); window.hubDeals.addNote(k2, 'Emailed template: ' + (t2.name || '')); } catch (er) {} location.href = 'mailto:' + encodeURIComponent(d2.email) + '?subject=' + encodeURIComponent(t2.name || 'Follow up') + '&body=' + encodeURIComponent(body); toast('Opened your mail app – logged as emailed'); } m.value = ''; return; }
    var s = e.target; if (!s || s.getAttribute('data-ef') !== 'tpl' || !s.value) return; var k = keyOf(s), d = deals().filter(function (x) { return x.key === k; })[0], t; try { t = window.hubTools.templates().filter(function (x) { return x.id === s.value; })[0]; } catch (er) {}
    if (!d || !t) return; var txt = window.hubTools.fill(t.text || t.body || '', vars(d)), n = String((d.numbers || [])[0] || '').replace(/\D/g, '');
    try { window.hubDeals.markSent(k, 'tpl:' + t.id); window.hubDeals.addNote(k, 'Sent template: ' + (t.name || '')); } catch (er) {}
    window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(txt), '_blank'); toast('Opened chat – logged as sent'); s.value = '';
  });

  // ---- tools menu entries ----
  var items = window.hubToolsItems = window.hubToolsItems || [];
  items.push({ label: 'Follow-ups & goals', icon: '⚑', fn: dashboard });
  items.push({ label: 'Weekly summary', icon: '✎', fn: function () { var tx = summaryText('week'); modal('Weekly summary', '<pre class="ef-pre">' + esc(tx) + '</pre><div class="ef-a"><button type="button" data-ef="sumw">Copy</button><button type="button" data-ef="sumd">Copy today’s draft</button></div>'); } });

  // ---- auto-backup (daily, keeps 3, own key, small only) ----
  function autoBackup() {
    try {
      var today = ymd(new Date()), A = JSON.parse(ls.g('hub_autobk_v1') || '[]'); if (A.length && A[0].day === today) return;
      var data = {}, size = 0; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k === 'hub_autobk_v1' || k === 'hub_hourly_v1' || k === 'hub_slip_img_v1' || !/^(dayEndReport_|dealsTracker_|followTasks_|crm_|tickets_|rules_|tools_|smartText_|hub_)/.test(k)) continue; var v = localStorage.getItem(k); size += v.length; data[k] = v; }
      if (size > 900000) return; var rep = ''; try { rep = (window.hubBackupPage && window.hubBackupPage.report) ? window.hubBackupPage.report() : ''; } catch (x) {} A.unshift({ day: today, ts: Date.now(), data: data, report: rep && rep.length < 400000 ? rep : '' });   // R223: the automatic copy is an All days report too A = A.slice(0, 3);
      while (A.length && !ls.s('hub_autobk_v1', JSON.stringify(A))) A.pop();
    } catch (e) {}
  }
  setTimeout(autoBackup, 6000);
  window.hubAutoBackups = { list: function () { try { return JSON.parse(ls.g('hub_autobk_v1') || '[]').map(function (x) { return { day: x.day, ts: x.ts, keys: Object.keys(x.data).length, hasReport: !!x.report }; }); } catch (e) { return []; } }, restore: function (i) { var A = JSON.parse(ls.g('hub_autobk_v1') || '[]'), x = A[i]; if (!x) return false; try { var cur = {}; for (var j = 0; j < localStorage.length; j++) { var kk = localStorage.key(j); if (kk !== 'hub_autobk_v1') cur[kk] = localStorage.getItem(kk); } sessionStorage.setItem('hub_prerestore', JSON.stringify(cur).slice(0, 4000000)); } catch (e) {} Object.keys(x.data).forEach(function (k) { ls.s(k, x.data[k]); }); return true; } };
  items.push({ label: 'Restore automatic backup', icon: '🔁', fn: function () {
    var L = window.hubAutoBackups.list(); modal('Automatic backups', L.length ? L.map(function (x, i) { return '<div class="ef-row"><div class="ef-m"><b>' + esc(x.day) + '</b><i>' + x.keys + ' items · saved ' + esc(new Date(x.ts).toLocaleTimeString()) + '</i></div><div class="ef-a">' + (x.hasReport ? '<button type="button" data-ef="rep" data-i="' + i + '">All days report</button>' : '') + '<button type="button" data-ef="rst" data-i="' + i + '">Restore</button></div></div>'; }).join('') + '<p class="ef-e">One is saved automatically each day (last 3 kept). Restoring replaces current data with that day’s copy and reloads.</p>' : '<p class="ef-e">No automatic backup yet – the first one is made a few seconds after opening the app each day.</p>');
    M.addEventListener('click', function (e) { var rp = e.target.closest('[data-ef=rep]'); if (rp) { try { var A2 = JSON.parse(ls.g('hub_autobk_v1') || '[]'), x2 = A2[+rp.getAttribute('data-i')]; if (x2 && x2.report) { var bl = new Blob([window.hubBackupPage.html({ at: new Date(x2.ts).toISOString(), days: '', entries: '', text: x2.report })], { type: 'text/html' }), a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'day-end-all-days-' + x2.day + '.html'; document.body.appendChild(a); a.click(); a.remove(); } } catch (x) {} return; } var r = e.target.closest('[data-ef=rst]'); if (r && confirm('Restore this backup? Current data will be replaced.')) { window.hubAutoBackups.restore(+r.getAttribute('data-i')); location.reload(); } });
  } });

  // ---- new version notice ----
  function sig(t) { var h = 0; for (var i = 0; i < t.length; i += 7) h = (h * 31 + t.charCodeAt(i)) | 0; return t.length + ':' + h; }
  var base = null;
  function checkVer() {
    if (!navigator.onLine || location.protocol === 'file:') return;
    fetch(location.pathname + '?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) { var s = sig(t); if (base === null) { base = s; return; } if (s !== base && !document.getElementById('efNew')) { var d = document.createElement('div'); d.id = 'efNew'; d.className = 'ef-pill ef-new'; d.innerHTML = 'New version available <button type="button">Refresh</button>'; d.querySelector('button').onclick = function () { location.reload(); }; document.body.appendChild(d); } }).catch(function () {});
  }
  setTimeout(checkVer, 4000); setInterval(checkVer, 600000);

  // ---- offline pill ----
  function net() { var p = document.getElementById('efOff'); if (navigator.onLine) { if (p) p.remove(); return; } if (!p) { p = document.createElement('div'); p.id = 'efOff'; p.className = 'ef-pill ef-off'; document.body.appendChild(p); } p.textContent = 'Offline – changes are saved on this device and will sync when you are back online'; }
  window.addEventListener('online', function () { net(); toast('Back online'); try { if (window.hubCloud && window.hubCloud.sync) window.hubCloud.sync(); } catch (e) {} }); window.addEventListener('offline', net); net();

  // ---- voice notes ----
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, target = null;
  function trackFocus(doc) { doc.addEventListener('focusin', function (e) { var t = e.target; if (t && t.tagName === 'TEXTAREA') target = t; }, true); }
  trackFocus(document);
  function hook() { Array.prototype.forEach.call(document.querySelectorAll('iframe'), function (f) { try { if (f.contentDocument && !f.contentDocument.__efF) { f.contentDocument.__efF = 1; trackFocus(f.contentDocument); } } catch (e) {} }); }
  setInterval(hook, 3000); hook();
  items.push({ label: function () { return 'Voice note' + (SR ? (rec ? ' (listening – tap to stop)' : '') : ' (not supported here)'); }, icon: '☎', fn: function () {
    if (!SR) { toast('Voice typing is not supported in this browser'); return; }
    if (rec) { rec.stop(); return; } if (!target) { toast('Tap into a notes box first, then choose Voice note'); return; }
    rec = new SR(); rec.interimResults = false; rec.continuous = true; rec.lang = 'en-US';
    rec.onresult = function (ev) { var s = ''; for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) s += ev.results[i][0].transcript; if (s && target) { target.value += (target.value && !/\s$/.test(target.value) ? ' ' : '') + s.trim(); target.dispatchEvent(new Event('input', { bubbles: true })); } };
    rec.onend = function () { rec = null; toast('Voice note stopped'); }; rec.onerror = function () { rec = null; toast('Could not use the microphone'); };
    try { rec.start(); toast('Listening… speak now'); } catch (e) { rec = null; }
  } });

  document.addEventListener('hubsort', function (e) { if (e.detail && e.detail.sec === 'followups' && document.querySelector('.ef-ov')) { try { dashboard(); } catch (x) {} } });
  var st = document.createElement('style'); st.textContent = '.ef-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px}.ef-box{width:min(720px,100%);max-height:88vh;overflow:auto;background:var(--panel,#111);color:var(--text,#eee);border:1px solid var(--line,#333);border-radius:14px;padding:14px;box-sizing:border-box}.ef-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.ef-x{background:none;border:0;color:inherit;font-size:1.5rem;cursor:pointer}.ef-s{margin:10px 0}.ef-s h4{margin:0 0 6px;font-size:.85rem}.ef-s h4 em{opacity:.6;font-style:normal}.ef-row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--line,#2a2a2a)}.ef-m{min-width:0;flex:1 1 180px}.ef-m b,.ef-m i{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:normal}.ef-m i{font-size:.72rem;opacity:.65}.ef-a{display:flex;gap:6px;flex-wrap:wrap}.ef-a button,.ef-a select,.ef-gs button{font:inherit;font-size:.75rem;padding:5px 9px;border-radius:8px;border:1px solid var(--line,#444);background:transparent;color:inherit;cursor:pointer;max-width:150px}.ef-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:.8rem}.ef-bar{height:7px;border-radius:5px;background:rgba(128,128,128,.25);margin:4px 0}.ef-bar i{display:block;height:100%;border-radius:5px;background:var(--accent,#e11d2e)}.ef-gs{display:flex;gap:8px;align-items:end;margin-top:8px;flex-wrap:wrap}.ef-gs label{font-size:.72rem;display:flex;flex-direction:column;gap:2px}.ef-gs input{width:80px;padding:5px;border-radius:8px;border:1px solid var(--line,#444);background:transparent;color:inherit}.ef-e{opacity:.6;font-size:.78rem;margin:4px 0}.ef-pre{white-space:pre-wrap;font:inherit;font-size:.85rem}.ef-pill{position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:2147482000;padding:7px 14px;border-radius:999px;font-size:.75rem;max-width:calc(100vw - 24px);background:#000;color:#fff;border:1px solid var(--accent,#e11d2e);box-sizing:border-box;text-align:center}.ef-new{bottom:56px}.ef-new button{margin-left:8px;font:inherit;border:1px solid #fff;background:transparent;color:#fff;border-radius:8px;padding:2px 8px;cursor:pointer}.ef-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:70px;z-index:2147483100;background:#000;color:#fff;padding:7px 14px;border-radius:999px;font-size:.78rem}'; document.head.appendChild(st);
  window.hubEff = { dashboard: dashboard, summary: summaryText, progress: progress };
})();
