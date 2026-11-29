// ===== Round 21: Today view, stuck-deal badges, goals, keyboard shortcuts (additive; nothing existing is changed) =====
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var CLOSED = ['Closed Won All', 'Closed Lost All', 'Churn'], KS = 'hub_stuck_days', KG = 'hub_goals', DAY = 864e5;
  function stuckDays() { return +ls(KS, 7) || 7; }
  function R() { try { return window.hubDeals && window.hubDeals.deals(); } catch (e) { return null; } }
  function last(d, D) { var t = d.ts || 0; ((D.notes || {})[d.key] || []).forEach(function (n) { if (n.ts > t) t = n.ts; }); return t; }
  function today() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  function data() {
    var r = R(); if (!r) return null; var D = r.D || {}, now = Date.now(), N = stuckDays(), td = today(), mk = new Date(); mk = new Date(mk.getFullYear(), mk.getMonth(), 1).getTime();
    var o = { follow: [], stuck: [], won: 0, rev: 0, map: {} };
    (r.list || []).forEach(function (d) {
      var m = (D.meta || {})[d.key] || {}, f = m.follow || d.follow, st = d.stage || '';
      if (CLOSED.indexOf(st) >= 0) { return; }
      if (f && f <= td) o.follow.push({ d: d, f: f });
      var days = Math.floor((now - last(d, D)) / DAY); if (last(d, D) && days >= N) { o.stuck.push({ d: d, days: days }); o.map[d.key] = days; }
    });
    // Round 83: won this month = Won Deals page entries dated this month (was: deals whose latest stage is won, which disagreed with the Won Deals page)
    try { window.hubLib.won(td.slice(0, 8) + '01', td).forEach(function (w) { o.won++; o.rev += parseFloat(String(w.price || '').replace(/[^\d.]/g, '')) || 0; }); } catch (e) {}
    o.follow.sort(function (a, b) { return a.f < b.f ? -1 : 1; }); o.stuck.sort(function (a, b) { return b.days - a.days; }); return o;
  }
  // ---- stuck badges on deal cards / rows ----
  var busy = false;
  function badges() {
    if (busy) return; var v = $('dealsView'); if (!v) return; busy = true;
    try { var o = data(); var cards = v.querySelectorAll('[data-key]'); Array.prototype.forEach.call(cards, function (c) { var k = c.getAttribute('data-key'), b = c.querySelector(':scope > .wf-stuck'); var days = o && o.map[k]; if (days == null) { if (b) b.remove(); return; } if (!(c.classList.contains('cm-pc') || c.classList.contains('tc-tr'))) return; if (!b) { b = document.createElement('span'); b.className = 'wf-stuck'; c.appendChild(b); } b.textContent = 'Stuck ' + days + 'd'; b.title = 'No activity for ' + days + ' days'; }); } catch (e) {}
    busy = false;
  }
  var bt; function bsoon() { clearTimeout(bt); bt = setTimeout(badges, 250); }
  function watch() { var v = $('dealsView'); if (!v) return setTimeout(watch, 500); new MutationObserver(function () { if (!busy) bsoon(); }).observe(v, { childList: true, subtree: true }); bsoon(); }
  // ---- Today panel ----
  var panel = null;
  function ring(p, label, a, b) { p = Math.max(0, Math.min(1, p)); var C = 2 * Math.PI * 30; return '<div class="wf-ring"><svg viewBox="0 0 72 72" width="84" height="84"><circle cx="36" cy="36" r="30" class="bg"/><circle cx="36" cy="36" r="30" class="fg" stroke-dasharray="' + (C * p).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 36 36)"/></svg><b>' + a + '</b><i>' + esc(label) + '</i><small>' + esc(b) + '</small></div>'; }
  function render() {
    var o = data() || { follow: [], stuck: [], won: 0, rev: 0 }, G = ls(KG, { won: 10, rev: 5000 }), tk = 0; try { tk = window.hubTasks.open(); } catch (e) {}
    function rows(L, fn) { return L.length ? L.slice(0, 12).map(fn).join('') + (L.length > 12 ? '<div class="wf-more">+ ' + (L.length - 12) + ' more</div>' : '') : '<div class="wf-none">Nothing here. You are on top of it.</div>'; }
    function row(x, tag) { var d = x.d; return '<button type="button" class="wf-r" data-key="' + esc(d.key) + '"><b>' + esc(d.name || '(no deal name)') + '</b><span>' + esc(d.stage || '') + '</span><em>' + esc(tag) + '</em></button>'; }
    panel.innerHTML = '<div class="wf-in"><div class="wf-hd"><h2>Today</h2><span>' + new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) + '</span><button type="button" class="wf-x" data-a="close" aria-label="Close">×</button></div>' +
      '<div class="wf-grid"><section class="wf-c"><h3>Follow-ups due <small>' + o.follow.length + '</small></h3>' + rows(o.follow, function (x) { return row(x, x.f < today() ? 'Overdue ' + x.f : 'Today'); }) + '</section>' +
      '<section class="wf-c"><h3>Stuck deals <small>' + o.stuck.length + '</small></h3><div class="wf-th">No activity for <select id="wfN">' + [3, 5, 7, 14, 30].map(function (n) { return '<option' + (n === stuckDays() ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select> days</div>' + rows(o.stuck, function (x) { return row(x, x.days + 'd quiet'); }) + '</section>' +
      '<section class="wf-c"><h3>Goals this month</h3><div class="wf-rings">' + ring(o.won / (G.won || 1), 'Won deals', o.won + ' / ' + G.won, Math.round(100 * o.won / (G.won || 1)) + '%') + ring(o.rev / (G.rev || 1), 'Revenue', Math.round(o.rev) + ' / ' + G.rev, Math.round(100 * o.rev / (G.rev || 1)) + '%') + '</div><div class="wf-th">Targets <input id="wfGW" type="number" min="1" value="' + G.won + '"> deals <input id="wfGR" type="number" min="1" value="' + G.rev + '"> revenue</div></section>' +
      (window.hubSales ? window.hubSales.forecastHtml() : '') + '<section class="wf-c"><h3>Open tasks <small>' + tk + '</small></h3><button type="button" class="wf-go" data-a="tasks">Open Tasks</button></section></div></div>';
  }
  function open() { if (!panel) { panel = document.createElement('div'); panel.id = 'wfToday'; document.body.appendChild(panel); panel.addEventListener('click', onClick); panel.addEventListener('change', onChange); } render(); panel.classList.add('open'); document.body.classList.add('wf-open'); }
  function close() { if (panel) panel.classList.remove('open'); document.body.classList.remove('wf-open'); }
  function onChange(e) { var t = e.target; if (t.id === 'wfN') { ss(KS, +t.value); render(); bsoon(); } else if (t.id === 'wfGW' || t.id === 'wfGR') { ss(KG, { won: Math.max(1, +$('wfGW').value || 1), rev: Math.max(1, +$('wfGR').value || 1) }); render(); } }
  function onClick(e) {
    var b = e.target.closest('[data-a],[data-key],[data-fc]'); if (!b) { if (e.target === panel) close(); return; }
    if (b.getAttribute('data-fc') === 'w') { window.hubSales.editWeights(); return; }
    if (b.getAttribute('data-a') === 'close') return close();
    if (b.getAttribute('data-a') === 'tasks') { close(); try { window.hubShow('tasks'); } catch (x) {} return; }
    var k = b.getAttribute('data-key'); if (k) { close(); try { if (window.hubRecord && window.hubRecord.open('d', k)) return; window.hubDeals.open(k); } catch (x) {} }
  }
  function mount() {
    var right = $('barRight'); if (!right) return setTimeout(mount, 300); if ($('hbToday')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'hbToday'; b.className = 'hb-btn'; b.title = 'Today'; b.setAttribute('aria-label', 'Today');
    b.innerHTML = '<span><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6"/></svg></span><span class="hb-lb">Today</span>';
    b.addEventListener('click', function (e) { e.stopPropagation(); if (panel && panel.classList.contains('open')) close(); else open(); });
    right.insertBefore(b, $('hbPal') || $('hbTools') || null);
  }
  // ---- keyboard shortcuts ----
  var gAt = 0, help = null;
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function showHelp() {
    if (!help) { help = document.createElement('div'); help.id = 'wfHelp'; document.body.appendChild(help); help.addEventListener('click', function () { help.classList.remove('open'); }); }
    help.innerHTML = '<div class="wf-hp"><h3>Keyboard shortcuts</h3>' + [['/', 'Search'], ['N', 'Quick add for this section'], ['T', 'Today'], ['G then D', 'Day End Report'], ['G then R', 'HR & Time'], ['G then K', 'Time clock'], ['G then H', 'Dashboard'], ['G then A', 'Analytics'], ['G then C', 'Contacts'], ['G then T', 'Tasks'], ['?', 'This list'], ['Esc', 'Close']].map(function (r) { return '<div><kbd>' + r[0] + '</kbd><span>' + r[1] + '</span></div>'; }).join('') + '</div>'; help.classList.add('open');
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); if (help) help.classList.remove('open'); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, now = Date.now();
    if (now - gAt < 1200) { gAt = 0; var m = { d: 'day', h: 'dashboard', a: 'analytics', t: 'tasks' }[k]; if (m) { e.preventDefault(); close(); try { window.hubShow(m); } catch (x) {} return; } }
    if (k === 'g') { gAt = now; return; }
    if (k === '/') { var s = $('hbSearch'); if (s) { e.preventDefault(); s.click(); } }
    else if (k === 'n') { var q = $('hbQuick'); if (q) { e.preventDefault(); q.click(); } }
    else if (k === 't') { e.preventDefault(); if (panel && panel.classList.contains('open')) close(); else open(); }
    else if (k === '?') { e.preventDefault(); showHelp(); }
  });
  window.hubWorkflow = { refresh: function () { if (panel && panel.classList.contains('open')) render(); }, today: open, closeToday: close, stuck: function () { var o = data(); return o ? o.stuck.length : 0; }, help: showHelp };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); watch(); }); else { mount(); watch(); }
})();
