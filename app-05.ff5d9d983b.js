// ===== Round 83: Dashboard › Today (motivation), weekly summary card, Day End reminder, Undo bar, add-button tags for the nav-bar button look =====
// Only adds things. Reads the app's own data; writes only its own keys (hub_r83_*), the shared daily goal (hub_goals_v1.day) when the owner edits it,
// and – only when Undo is pressed – the values that were there a moment before.
(function () {
  'use strict';
  if (window.__r83) return; window.__r83 = true;
  var $ = function (i) { return document.getElementById(i); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function jg(k, d) { try { var v = JSON.parse(lg(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function add(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function today() { return ymd(new Date()); }
  function nice(k) { var d = new Date(k + 'T12:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }

  // ------------------------------------------------------------------ numbers per day
  var M = [['entries', 'Entries'], ['tasks', 'Deal updates'], ['calls', 'Calls'], ['whatsapp', 'WhatsApp'], ['tickets', 'Tickets'], ['won', 'Won deals'], ['done', 'Tasks done']];
  function perDay() {   // { 'YYYY-MM-DD': {entries, tasks, calls, whatsapp, tickets, won, done} }
    var out = {}; function at(k) { return out[k] || (out[k] = { entries: 0, tasks: 0, calls: 0, whatsapp: 0, tickets: 0, won: 0, done: 0 }); }
    var days = (jg('dayEndReport_v6', {}) || {}).days || {};
    Object.keys(days).forEach(function (k) { var hs = (days[k] && days[k].hours) || {}; var TF = {}; try { TF = window.hubTk.firsts(hs); } catch (e2) {} Object.keys(hs).forEach(function (h) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (f) { var n = ((hs[h] || {})[f] || []).length; if (f === 'tickets') n = ((hs[h] || {}).tickets || []).filter(function (e, i) { return TF[h + '|' + i]; }).length; if (!n) return; var o = at(k); o.entries += n; if (o[f] != null) o[f] += n; }); }); });
    try { window.hubLib.won().forEach(function (w) { if (w.day) at(String(w.day)).won++; }); } catch (e) {}
    ((jg('followTasks_v1', {}) || {}).tasks || []).forEach(function (t) { if (t && t.done && t.doneAt) at(ymd(new Date(t.doneAt))).done++; });
    return out;
  }
  function zero() { return { entries: 0, tasks: 0, calls: 0, whatsapp: 0, tickets: 0, won: 0, done: 0 }; }
  function goal() { var g = jg('hub_goals_v1', {}) || {}; return +g.day > 0 ? +g.day : 30; }
  function setGoal(n) { var g = jg('hub_goals_v1', {}) || {}; g.day = n; ls('hub_goals_v1', JSON.stringify(g)); }
  function OFFd(k) { try { return !!(window.hubOff && window.hubOff.isOff(k)); } catch (e) { return false; } }
  function streak(P, from) {   // days in a row with entries, counting back from `from`. Round 101: a day off with no entries does not break it and counts as a day in it (never a streak of days off only)
    var n = 0, free = 0, real = 0, k = from, g = 0; while (g++ < 4000) { if (P[k] && P[k].entries > 0) { real++; n += 1 + free; free = 0; } else if (OFFd(k)) free++; else break; k = add(k, -1); } return real ? n : 0;
  }
  function bestStreak(P) { var ks = Object.keys(P).filter(function (k) { return P[k].entries > 0; }).sort(); if (!ks.length) return 0; var best = 0, run = 0, free = 0, k = ks[0], end = today(), g = 0; while (k <= end && g++ < 6000) { if (P[k] && P[k].entries > 0) { run += 1 + free; free = 0; if (run > best) best = run; } else if (OFFd(k)) free++; else { run = 0; free = 0; } k = add(k, 1); } return best; }
  function stats() {
    var P = perDay(), t = today(), ks = Object.keys(P).sort(), active = ks.filter(function (k) { return P[k].entries > 0 || P[k].won > 0 || P[k].done > 0; });
    var tot = zero(), best = {}, bestPrev = {};
    M.forEach(function (m) { best[m[0]] = { v: 0, k: '' }; bestPrev[m[0]] = 0; });
    ks.forEach(function (k) { M.forEach(function (m) { var v = P[k][m[0]]; tot[m[0]] += v; if (v > best[m[0]].v) best[m[0]] = { v: v, k: k }; if (k < t && v > bestPrev[m[0]]) bestPrev[m[0]] = v; }); });
    var avg = {}; M.forEach(function (m) { avg[m[0]] = active.length ? tot[m[0]] / active.length : 0; });
    var cur = (P[t] && P[t].entries) || OFFd(t) ? streak(P, t) : streak(P, add(t, -1));
    return { P: P, t: t, tot: tot, best: best, bestPrev: bestPrev, avg: avg, active: active.length, streak: cur, bestStreak: bestStreak(P) };
  }

  // ------------------------------------------------------------------ Dashboard sub-tabs: Overview | Today
  var TABK = 'hub_r83_dtab', CMPK = 'hub_r83_cmp';
  function dtab() { return lg(TABK) === 'today' ? 'today' : 'overview'; }
  function line(S) {
    var td = S.P[S.t] || zero(), g = goal(), left = g - td.entries;
    if (!td.entries) return 'A fresh day. Your first entry starts the count' + (S.streak ? ' – and keeps your ' + S.streak + '-day streak going.' : '.');
    if (left > 0) return left + ' more ' + (left === 1 ? 'entry' : 'entries') + ' to reach today’s target. You’ve got this.';
    var recs = M.filter(function (m) { return td[m[0]] > 0 && td[m[0]] > S.bestPrev[m[0]]; });
    if (recs.length) return 'Target reached and a new personal best in ' + recs.map(function (m) { return m[1].toLowerCase(); }).join(', ') + '!';
    return 'Target reached! Every extra entry now is a bonus.';
  }
  function ring(p, big, small) {
    var r = 52, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, p));
    return '<div class="r83-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + r + '" class="bg"/><circle cx="60" cy="60" r="' + r + '" class="fg" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg><div><b>' + esc(big) + '</b><span>' + esc(small) + '</span></div></div>';
  }
  function arrow(a, b) { if (a === b) return '<em class="eq">= same</em>'; var d = a - b; return '<em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲ +' : '▼ ') + d + '</em>'; }
  function f1(x) { return x >= 10 ? Math.round(x) : Math.round(x * 10) / 10; }
  function todayHtml() {
    var S = stats(), t = S.t, td = S.P[t] || zero(), g = goal(), cmp = lg(CMPK) || '', ck = cmp && cmp < t ? cmp : add(t, -1), cd = S.P[ck] || zero();
    var h = '<div class="r83-hero"><div class="r83-hl">' + ring(td.entries / g, td.entries + ' / ' + g, 'entries today') + '</div><div class="r83-hr"><h2>' + esc(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) + '</h2><p class="r83-line">' + esc(line(S)) + '</p>' +
      '<div class="r83-chips"><span class="r83-chip"><b>' + S.streak + '</b> day streak</span><span class="r83-chip">best streak <b>' + S.bestStreak + '</b></span><span class="r83-chip"><b>' + S.active + '</b> active days</span></div>' +
      '<label class="r83-goal">Daily target <input type="number" min="1" max="999" inputmode="numeric" id="r83Goal" value="' + g + '" aria-label="Daily target (entries)"> entries</label></div></div>';
    h += '<div class="r83-h3"><h3>Today vs ' + esc(ck === add(t, -1) ? 'yesterday' : nice(ck)) + '</h3><label class="r83-cmp">Compare with <input type="date" id="r83Cmp" max="' + add(t, -1) + '" value="' + ck + '"></label></div>' +
      '<div class="r83-grid">' + M.map(function (m) { var v = td[m[0]], rec = v > 0 && v > S.bestPrev[m[0]]; return '<div class="r83-t' + (rec ? ' rec' : '') + '"><span>' + m[1] + '</span><b>' + v + '</b>' + arrow(v, cd[m[0]]) + '<small>' + esc(ck === add(t, -1) ? 'yesterday' : nice(ck)) + ': ' + cd[m[0]] + '</small>' + (rec ? '<i class="r83-new">New record</i>' : '') + '</div>'; }).join('') + '</div>';
    h += '<div class="r83-h3"><h3>High scores</h3><span class="r83-sub">your best single day</span></div><div class="r83-grid">' + M.map(function (m) { var b = S.best[m[0]]; return '<div class="r83-t hs"><span>' + m[1] + '</span><b>' + b.v + '</b><small>' + (b.k ? esc(nice(b.k)) + (b.k === t ? ' · today!' : '') : 'no record yet') + '</small></div>'; }).join('') + '</div>';
    h += '<div class="r83-h3"><h3>Averages &amp; all-time totals</h3><span class="r83-sub">average per active day</span></div><div class="r83-grid">' + M.map(function (m) { return '<div class="r83-t"><span>' + m[1] + '</span><b>' + f1(S.avg[m[0]]) + '</b><small>a day · ' + S.tot[m[0]].toLocaleString() + ' in total</small></div>'; }).join('') + '</div>';
    h += '<div class="r83-h3"><h3>Day End reminder</h3><span class="r83-sub">a notice while the app is open</span></div>' + remHtml();
    return h;
  }
  function weekHtml() {
    var S = stats(), t = S.t, d = new Date(t + 'T12:00:00'), mon = add(t, -((d.getDay() + 6) % 7)), lmon = add(mon, -7), lsun = add(mon, -1);
    function sum(a, b) { var o = zero(), k = a; while (k <= b) { var x = S.P[k]; if (x) M.forEach(function (m) { o[m[0]] += x[m[0]]; }); k = add(k, 1); } return o; }
    function closed(a, b) { var n = 0; ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (x) { if (x && x.closed) { var k = ymd(new Date(x.closed)); if (k >= a && k <= b) n++; } }); return n; }
    function act(a, b) { var n = 0, k = a; while (k <= b) { if (S.P[k] && S.P[k].entries) n++; k = add(k, 1); } return n; }
    var a = sum(mon, t), b = sum(lmon, lsun); var sm = jg('hub_r86_sent_v1', {}) || {}; function sent(x, y) { var n = 0, k = x; while (k <= y) { if (sm[k]) n++; k = add(k, 1); } return n; }
    var rows = [['Won deals', a.won, b.won], ['Tickets closed', closed(mon, t), closed(lmon, lsun)], ['Day End entries', a.entries, b.entries], ['Days with entries', act(mon, t), act(lmon, lsun)], ['Tasks done', a.done, b.done], ['Day End sent', sent(mon, t), sent(lmon, lsun)]];
    return '<div class="r83-wk"><div class="r83-wkh"><b>This week</b><span>' + esc(nice(mon)) + ' – today, compared with last week</span><button type="button" class="r83-link" data-r88b="report">Copy report</button><button type="button" class="r83-link" data-r83="today">Open Today ›</button></div><div class="r83-wkg">' +
      rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b>' + arrow(r[1], r[2]) + '<small>last week ' + r[2] + '</small></div>'; }).join('') + '</div></div>';
  }
  var painting = false;
  function paint() {
    var v = $('dashView'); if (!v || painting) return; painting = true;
    try {
      var bar = $('r83Sub'), tab = dtab();
      if (!bar || bar.parentNode !== v) { bar = document.createElement('div'); bar.id = 'r83Sub'; bar.className = 'r83-sub-bar'; bar.setAttribute('role', 'tablist'); bar.innerHTML = '<button type="button" role="tab" data-r83="overview">Overview</button><button type="button" role="tab" data-r83="today">Today</button>'; v.insertBefore(bar, v.firstChild); }
      Array.prototype.forEach.call(bar.children, function (b) { var on = b.getAttribute('data-r83') === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      v.classList.toggle('r83-today', tab === 'today');
      var wk = $('r83Week'), wrap = v.querySelector('#dbMain>.tc-wrap'), hd = wrap && wrap.firstElementChild;   // under the Dashboard title
      if (!wk) { wk = document.createElement('div'); wk.id = 'r83Week'; }
      if (hd && hd !== wk) { if (hd.nextSibling !== wk) wrap.insertBefore(wk, hd.nextSibling); } else if (wk.parentNode !== v) v.insertBefore(wk, bar.nextSibling);
      wk.innerHTML = weekHtml();
      var tp = $('r83Today'); if (!tp || tp.parentNode !== v) { tp = document.createElement('div'); tp.id = 'r83Today'; v.appendChild(tp); }
      if (tab === 'today' && !(tp.contains(document.activeElement))) tp.innerHTML = todayHtml();
    } catch (e) {}
    setTimeout(function () { painting = false; }, 0);
  }
  var PT = 0; function soon() { clearTimeout(PT); PT = setTimeout(paint, 60); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r83]'); if (!b) return; var w = b.getAttribute('data-r83');
    if (w === 'overview' || w === 'today') { ls(TABK, w); paint(); var v = $('dashView'); if (v) { v.classList.remove('r83-in'); void v.offsetWidth; v.classList.add('r83-in'); setTimeout(function () { v.classList.remove('r83-in'); }, 260); } try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) {} }
    else if (w === 'remsave') remSave();
    else if (w === 'remdone') { ls('hub_r83_remdone', today()); hideRem(); }
    else if (w === 'remlater') { ls('hub_r83_remsnooze', String(Date.now() + 30 * 6e4)); hideRem(); }
    else if (w === 'remopen') { hideRem(); try { (window.hubShow || function () {})('day'); } catch (x) {} }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'r83Goal') { var n = Math.round(+e.target.value); if (n > 0 && n < 1000) { setGoal(n); toast('Daily target: ' + n + ' entries'); var tp = $('r83Today'); if (tp) tp.innerHTML = todayHtml(); } }
    else if (e.target.id === 'r83Cmp') { ls(CMPK, e.target.value || ''); var tp2 = $('r83Today'); if (tp2) tp2.innerHTML = todayHtml(); }
  });

  // ------------------------------------------------------------------ Day End reminder (works while the app is open on this device)
  function rem() { var r = jg('hub_r83_rem', null); return r && typeof r === 'object' ? r : { on: false, time: '17:30' }; }
  function remHtml() { var r = rem(); return '<div class="r83-rem"><label class="r83-sw"><input type="checkbox" id="r83RemOn"' + (r.on ? ' checked' : '') + '> Remind me</label><label>at <input type="time" id="r83RemT" value="' + esc(r.time || '17:30') + '"></label><button type="button" class="r83-link" data-r83="remsave">Save</button><small>If today’s Day End is not marked done by then, a notice appears. Only while the app is open.</small></div>'; }
  function remSave() { var on = $('r83RemOn'), t = $('r83RemT'); ls('hub_r83_rem', JSON.stringify({ on: !!(on && on.checked), time: (t && t.value) || '17:30' })); toast(on && on.checked ? 'Reminder set for ' + ((t && t.value) || '17:30') : 'Reminder off'); }
  function hideRem() { var b = $('r83RemBar'); if (b) b.remove(); }
  function remCheck() {
    var r = rem(); if (!r.on || !r.time || $('r83RemBar')) return;
    var t = today(); if (lg('hub_r83_remdone') === t) return;
    if (OFFd(t)) return;   // Round 101: no Day End reminder on a day off
    try { if ((JSON.parse(lg('hub_r86_sent_v1') || '{}') || {})[t]) return; } catch (e) {}   // Round 86: already marked as sent
    var n = new Date(); if (pad(n.getHours()) + ':' + pad(n.getMinutes()) < r.time) return;
    var sn = +lg('hub_r83_remsnooze') || 0; if (sn > Date.now()) return;
    if (lg('hub_r83_remshown') === t && !sn) return;   // already shown today and not snoozed: no nagging
    ls('hub_r83_remshown', t); ls('hub_r83_remsnooze', '0');
    var P = perDay()[t] || zero(), b = document.createElement('div'); b.id = 'r83RemBar'; b.className = 'r83-bar'; b.setAttribute('role', 'status');
    b.innerHTML = '<span><b>Day End time.</b> ' + (P.entries ? P.entries + ' entries today – finish and send your report.' : 'Nothing entered today yet.') + '</span><button type="button" data-r83="remopen">Open Day End</button><button type="button" data-r83="remlater">In 30 min</button><button type="button" data-r83="remdone">Done for today</button>';
    document.body.appendChild(b);
  }
  setTimeout(remCheck, 5000); setInterval(remCheck, 30000);

  // ------------------------------------------------------------------ Undo bar after a delete or a bulk change (10 seconds)
  var DATA = ['dayEndReport_v6', 'dealsTracker_v1', 'crm_v1', 'followTasks_v1', 'lostDeals_v1', 'tickets_v1', 'deals_v1', 'hub_lost_v1', 'hub_calls_v1', 'billing_v1', 'hub_invoices_v1', 'hub_msgauto_v1', 'tools_v1', 'hub_snippets_v1', 'links_v1', 'dash_v1', 'rules_v1', 'hub_templates', 'hub_lists', 'hub_views', 'hub_hr_v1', 'smartText_v1'];
  var DEL = /^\s*(?:🗑\s*)?(?:delete|remove|sure\??|clear|merge|archive)\b/i, BULK = '#tkBulk,.dl-bulk,#bkBar,.bk-bar,[class*="bulk"],.bk-md';
  var snap = null, watchT = 0, undoT = 0;
  function take() { var o = {}; DATA.forEach(function (k) { o[k] = lg(k); }); return o; }
  function changed(a) { return DATA.filter(function (k) { return lg(k) !== a[k]; }); }
  function onPress(e) {
    var b = e.target && e.target.closest && e.target.closest('button,[role=button],a,input[type=submit]'); if (!b || b.closest('#r83Undo')) return;
    var da = b.getAttribute('data-a') || '';
    var isDel = DEL.test(b.textContent || b.value || '') || /^(del|remove|rm|delete)$/i.test(da) || /delete|remove/i.test(b.getAttribute('aria-label') || ''), isBulk = !!b.closest(BULK);
    if (!isDel && !isBulk) return;
    if (!snap || Date.now() - snap.at > 30000) snap = { at: Date.now(), v: take(), kind: isDel ? 'del' : 'bulk' };
    var until = Date.now() + (isBulk ? 30000 : 4000); clearInterval(watchT);
    watchT = setInterval(function () { if (!snap) { clearInterval(watchT); return; } var ch = changed(snap.v); if (ch.length) { clearInterval(watchT); showUndo(snap, ch); snap = null; } else if (Date.now() > until) { clearInterval(watchT); snap = null; } }, 400);
  }
  function hook(doc) { if (!doc || doc.__r83u) return; doc.__r83u = 1; doc.addEventListener('click', onPress, true); }
  hook(document);
  function hookFrames() { ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument) hook(f.contentDocument); if (f && !f.__r83l) { f.__r83l = 1; f.addEventListener('load', function () { try { hook(f.contentDocument); } catch (e) {} }); } } catch (e) {} }); }
  setTimeout(hookFrames, 1500); setTimeout(hookFrames, 6000);
  // Round 88: the last 10 undoable actions of this session (Settings → Undo history). Only the keys an action changed are kept, and only while they are small.
  var HIST = [];
  function restoreKeys(before, keys, after) {
    var skip = keys.filter(function (k) { return lg(k) !== after[k]; }), ok = keys.filter(function (k) { return skip.indexOf(k) < 0; });
    ok.forEach(function (k) { if (before[k] == null) { try { localStorage.removeItem(k); } catch (e) {} } else ls(k, before[k]); try { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: before[k], storageArea: window.localStorage })); } catch (e) {} });
    var fr = { dayEndReport_v6: 'fDay', dealsTracker_v1: 'fDeals' }; ok.forEach(function (k) { var id = fr[k]; if (id) { try { $(id).contentWindow.location.reload(); } catch (e) {} } });
    try { if (window.hubShow && window.current) window.hubShow(window.current); } catch (e) {}
    return { skipped: skip.length, restored: ok.length };
  }
  function pushHist(label, s, keys, after) {
    var before = {}, aft = {}, size = 0; keys.forEach(function (k) { before[k] = s.v[k]; aft[k] = after[k]; size += String(s.v[k] || '').length + String(after[k] || '').length; });
    HIST.unshift({ id: 'h' + Date.now().toString(36), label: label, at: Date.now(), keys: keys.slice(), before: size > 3e6 ? null : before, after: size > 3e6 ? null : aft, undone: false }); if (HIST.length > 10) HIST.length = 10;
  }
  function showUndo(s, keys) {
    var old = $('r83Undo'); if (old) old.remove(); clearTimeout(undoT);
    var after = {}; keys.forEach(function (k) { after[k] = lg(k); });   // what the delete left; Undo only puts back a key nobody (e.g. a sync update) has changed since
    var label = s.label || (s.kind === 'del' ? 'Deleted.' : 'Change made.'); pushHist(label, s, keys, after); var hid = HIST[0] && HIST[0].id;
    var b = document.createElement('div'); b.id = 'r83Undo'; b.className = 'r83-bar'; b.setAttribute('role', 'status');
    b.innerHTML = '<span>' + label + '</span><button type="button" class="r83-undo">Undo</button><i class="r83-tm"></i>';
    document.body.appendChild(b);
    b.querySelector('button').addEventListener('click', function () {
      var r = restoreKeys(s.v, keys, after); keys = keys.filter(function (k) { return lg(k) === s.v[k] || true; });
      var h = HIST.filter(function (x) { return x.id === hid; })[0]; if (h && !r.skipped) h.undone = true;
      b.remove(); toast(r.skipped ? 'Could not undo: the data changed again (for example a sync update) – nothing was overwritten' : 'Undone');
    });
    undoT = setTimeout(function () { b.remove(); }, 10000);
  }

  // ------------------------------------------------------------------ add buttons keep their solid look; everything else gets the nav-bar look (CSS)
  var ADD = /^\s*(?:\+\s*)?(?:new|add)\b/i;
  function tagAdds(root) { Array.prototype.forEach.call((root || document).querySelectorAll('button:not(.r83-keep):not(.r83-chk)'), function (b) { b.classList.add('r83-chk'); if (ADD.test(b.textContent || '') && !/folder/i.test(b.textContent || '')) b.classList.add('r83-keep'); }); }
  var TG = 0; new MutationObserver(function (ms) { var dash = false; ms.forEach(function (m) { if (m.target && m.target.closest && m.target.closest('#dashView') && !m.target.closest('#r83Today,#r83Week,#r83Sub') && !Array.prototype.every.call(m.addedNodes, function (n) { return n.id === 'r83Week' || n.id === 'r83Sub' || n.id === 'r83Today'; })) dash = true; }); if (dash) soon(); if (!TG) TG = setTimeout(function () { TG = 0; tagAdds(); }, 120); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('storage', function (e) { if (e.key && /dayEndReport_v6|dealsTracker_v1|followTasks_v1|tickets_v1|hub_goals_v1/.test(e.key)) soon(); });
  var prev = window.hubShow; if (typeof prev === 'function') window.hubShow = function (w) { var r = prev.apply(this, arguments); if (w === 'dashboard') soon(); return r; };
  setTimeout(function () { tagAdds(); paint(); }, 800);
  window.hubToday = { stats: stats, perDay: perDay, paint: paint };
  window.hubUndo = { history: function () { return HIST.map(function (h) { return { id: h.id, label: h.label, at: h.at, undone: h.undone, canUndo: !!h.before && !h.undone }; }); }, undoId: function (id) { var h = HIST.filter(function (x) { return x.id === id; })[0]; if (!h || !h.before || h.undone) return { ok: false, msg: 'Nothing to undo' }; var r = restoreKeys(h.before, h.keys, h.after); if (!r.skipped) h.undone = true; return { ok: !r.skipped, msg: r.skipped ? 'The data changed again since – nothing was overwritten' : 'Undone' }; }, snap: take, show: function (label, v) { var ch = changed(v); if (ch.length) { showUndo({ kind: 'x', label: label, v: v }, ch); try { window.hubExtras.buzz(8); } catch (e) {} } } };   // Round 86: other features can offer Undo too
})();
