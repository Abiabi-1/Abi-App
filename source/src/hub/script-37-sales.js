// ===== Round 24: reminders, forecast, lists, required fields on Closed Won =====
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function today() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  function ov(html) { var o = document.createElement('div'); o.className = 'tp-ov'; o.innerHTML = '<div class="tp-sh">' + html + '</div>'; document.body.appendChild(o); o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); return o; }
  // ---------- reminders ----------
  var KT = 'followTasks_v1';
  function dueTasks() { var t = today(), L = []; try { ((JSON.parse(localStorage.getItem(KT)) || {}).tasks || []).forEach(function (x) { if (!x.done && x.due && x.due <= t && !x.folder) L.push(x); }); } catch (e) {} return L; }
  function dueFollow() { var t = today(), L = []; try { var r = window.hubDeals.deals(); r.list.forEach(function (d) { var m = (r.D.meta || {})[d.key] || {}; if (m.follow && m.follow <= t && ['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') < 0) L.push(d); }); } catch (e) {} return L; }
  function counts() { var a = dueTasks(), b = dueFollow(); return { tasks: a.length, follow: b.length, total: a.length + b.length, over: a.filter(function (x) { return x.due < today(); }).length }; }
  var banner = null, lastN = -1;
  function drawBanner() {
    var c = counts(), dis = ls('hub_rem_dismiss', ''); if (!banner) { banner = document.createElement('div'); banner.id = 'rmBanner'; banner.innerHTML = '<span></span><button type="button" data-a="open">Open Today</button><button type="button" data-a="x" aria-label="Dismiss">×</button>'; document.body.appendChild(banner); banner.addEventListener('click', function (e) { var a = e.target.getAttribute('data-a'); if (a === 'open') { banner.classList.remove('open'); window.hubWorkflow && window.hubWorkflow.today(); } else if (a === 'x') { banner.classList.remove('open'); ss('hub_rem_dismiss', today() + '|' + counts().total); } }); }
    var show = c.total > 0 && dis !== today() + '|' + c.total && ls('hub_rem_on', true); banner.classList.toggle('open', !!show);
    if (show) banner.firstChild.textContent = c.total + ' due today or overdue: ' + c.tasks + ' task' + (c.tasks === 1 ? '' : 's') + ', ' + c.follow + ' follow-up' + (c.follow === 1 ? '' : 's') + (c.over ? ' (' + c.over + ' overdue)' : '');
    var t = $('hbToday'); if (t) { var b = t.querySelector('.rm-dot'); if (c.total) { if (!b) { b = document.createElement('i'); b.className = 'rm-dot'; t.appendChild(b); } b.textContent = c.total > 9 ? '9+' : c.total; } else if (b) b.remove(); }
    if (c.total !== lastN && c.total && 'Notification' in window && Notification.permission === 'granted' && ls('hub_rem_notify', false) && lastN !== -1) { try { new Notification('Day End: ' + c.total + ' due today', { body: c.tasks + ' tasks, ' + c.follow + ' follow-ups' }); } catch (e) {} }
    lastN = c.total;
  }
  function askNotify() { if (!('Notification' in window)) return toast('This browser has no notifications'); Notification.requestPermission().then(function (p) { ss('hub_rem_notify', p === 'granted'); toast(p === 'granted' ? 'Notifications on' : 'Notifications blocked'); }); }
  // ---------- forecast ----------
  var KW = 'hub_forecast_w', DEFW = { 'Lead': 0.05, 'Interested': 0.2, 'Demo Completed': 0.5, 'Going Live': 0.8, 'No response': 0.02, 'Waiting on Contact': 0.1, 'Overdue': 0.1 };
  function weights() { return Object.assign({}, DEFW, ls(KW, {})); }
  function forecast() {
    var W = weights(), tot = 0, wt = 0, by = {}; try { window.hubDeals.deals().list.forEach(function (d) { var st = d.stage || ''; if (['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(st) >= 0) return; var p = parseFloat(String(d.price || '').replace(/[^\d.]/g, '')) || 0, w = W[st] != null ? W[st] : 0.1; if (!p) return; tot += p; wt += p * w; (by[st] = by[st] || { n: 0, v: 0, w: w }).n++; by[st].v += p; }); } catch (e) {}
    return { total: tot, weighted: wt, by: by };
  }
  function forecastHtml() {
    var f = forecast(), G = ls('hub_goals', { won: 10, rev: 5000 }), rows = Object.keys(f.by).map(function (k) { return '<div class="fc-r"><span>' + esc(k) + ' <small>' + f.by[k].n + ' · ' + Math.round(f.by[k].w * 100) + '%</small></span><b>' + Math.round(f.by[k].v * f.by[k].w) + '</b></div>'; }).join('');
    return '<section class="wf-c"><h3>Forecast <small>weighted</small></h3><div class="fc-big">' + Math.round(f.weighted) + '<span> / ' + Math.round(f.total) + ' open value</span></div>' + (rows || '<div class="wf-none">Add prices to open deals to see a forecast.</div>') + '<div class="wf-th">Monthly revenue goal: ' + G.rev + '. <button type="button" class="fc-edit" data-fc="w">Edit stage chances</button></div></section>';
  }
  function editWeights() {
    var W = weights(), o = ov('<div class="tp-h"><b>Chance of closing per stage</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-hint">Used for the weighted forecast (percent).</div><div class="tp-list">' + Object.keys(DEFW).map(function (k) { return '<div class="tp-row"><span style="flex:1;align-self:center">' + esc(k) + '</span><input type="number" min="0" max="100" data-k="' + esc(k) + '" value="' + Math.round(W[k] * 100) + '" style="max-width:90px"></div>'; }).join('') + '</div><div class="tp-ft"><button class="tp-p" data-a="x">Save</button></div>');
    o.addEventListener('input', function (e) { var k = e.target.getAttribute('data-k'); if (k) { var w = ls(KW, {}); w[k] = Math.max(0, Math.min(100, +e.target.value || 0)) / 100; ss(KW, w); } });
    o.addEventListener('click', function (e) { if (e.target.getAttribute('data-a') === 'x') { o.remove(); window.hubWorkflow && window.hubWorkflow.refresh && window.hubWorkflow.refresh(); } });
  }
  // ---------- lists ----------
  var KL = 'hub_lists';
  function lists() { return ls(KL, []); }
  function addTo(kind, ids, name) { var L = lists(), l = L.filter(function (x) { return x.name.toLowerCase() === name.toLowerCase(); })[0]; if (!l) { l = { id: 'l' + Date.now().toString(36), name: name, items: [] }; L.push(l); } var n = 0; ids.forEach(function (id) { if (!l.items.some(function (i) { return i.k === kind && i.id === id; })) { l.items.push({ k: kind, id: id }); n++; } }); ss(KL, L); return n; }
  function pickList(kind, ids) {
    var L = lists(), o = ov('<div class="tp-h"><b>Add ' + ids.length + ' to a list</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-chips">' + L.map(function (l) { return '<button type="button" class="tp-chip" data-a="pick" data-n="' + esc(l.name) + '">' + esc(l.name) + ' · ' + l.items.length + '</button>'; }).join('') + '</div><label class="bk-lab">New list<input id="lsNew" placeholder="List name" style="font-size:16px;background:#000;color:#eee;border:1px solid rgba(var(--accent-rgb,225,42,57),.35);border-radius:10px;padding:9px;width:100%;box-sizing:border-box"></label><div class="tp-ft"><button class="tp-s" data-a="x">Cancel</button><button class="tp-p" data-a="new">Create &amp; add</button></div>');
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'); if (a === 'x') o.remove(); else if (a === 'pick') { var n = addTo(kind, ids, b.getAttribute('data-n')); o.remove(); toast(n + ' added to ' + b.getAttribute('data-n')); } else if (a === 'new') { var nm = o.querySelector('#lsNew').value.trim(); if (!nm) return; var n2 = addTo(kind, ids, nm); o.remove(); toast(n2 + ' added to ' + nm); } });
  }
  function nameOf(i) { try { if (i.k === 'd') { var r = window.hubDeals.rec(i.id); return r ? r.d.name : i.id; } var M = window.hubRecord.model(i.k, i.id); return M ? M.name : i.id; } catch (e) { return i.id; } }
  function managePanel() {
    var o = ov(''); function draw() { var L = lists(); o.firstChild.innerHTML = '<div class="tp-h"><b>Lists</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div>' + (L.length ? '<div class="tp-list">' + L.map(function (l, i) { return '<div class="tp-it"><div class="tp-row"><b style="flex:1;align-self:center">' + esc(l.name) + ' <small class="tp-hint">' + l.items.length + '</small></b><button class="sf-b" data-a="view" data-i="' + i + '">Open</button><button class="sf-b" data-a="exp" data-i="' + i + '">Export</button><button class="tp-del" data-a="del" data-i="' + i + '" aria-label="Delete list">🗑</button></div></div>'; }).join('') + '</div>' : '<div class="tp-none">No lists yet. Select records in Deals, Contacts or Tickets and choose “Add to list”.</div>') + '<div class="tp-ft"><button class="tp-p" data-a="x">Close</button></div>'; }
    draw(); o.addEventListener('click', function (e) {
      if (e.target === o) return o.remove(); var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), i = +b.getAttribute('data-i'), L = lists();
      if (a === 'x') o.remove(); else if (a === 'del') { if (confirm('Delete the list “' + L[i].name + '”? The records stay.')) { L.splice(i, 1); ss(KL, L); draw(); } }
      else if (a === 'exp') { var rows = [['Name', 'Type']].concat(L[i].items.map(function (x) { return [nameOf(x), { d: 'Deal', c: 'Contact', t: 'Ticket' }[x.k]]; })); window.hubLib.download(L[i].name + '.csv', '﻿' + window.hubBulk.csv(rows), 'text/csv'); }
      else if (a === 'view') { var l = L[i]; o.firstChild.innerHTML = '<div class="tp-h"><b>' + esc(l.name) + '</b><button class="tp-x" data-a="back" aria-label="Back">←</button></div><div class="tp-list">' + (l.items.map(function (x, j) { return '<div class="tp-it"><div class="tp-row"><button class="sf-b" style="flex:1;text-align:left" data-a="go" data-k="' + x.k + '" data-id="' + esc(x.id) + '">' + esc(nameOf(x)) + ' <small class="tp-hint">' + { d: 'Deal', c: 'Contact', t: 'Ticket' }[x.k] + '</small></button><button class="tp-del" data-a="rm" data-i="' + i + '" data-j="' + j + '" aria-label="Remove">×</button></div></div>'; }).join('') || '<div class="tp-none">Empty list.</div>') + '</div>'; }
      else if (a === 'back') draw(); else if (a === 'rm') { var j = +b.getAttribute('data-j'); L[i].items.splice(j, 1); ss(KL, L); b.closest('.tp-it').remove(); }
      else if (a === 'go') { o.remove(); try { window.hubRecord.open(b.getAttribute('data-k'), b.getAttribute('data-id')); } catch (er) {} }
    });
  }
  // ---------- required fields when a deal is moved to Closed Won ----------
  window.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.matches || el.__ok || !ls('hub_req_on', true) || !el.matches('#dealsView select.dl-mv') || el.value !== 'Closed Won All') return;
    var key = el.getAttribute('data-key'), r = null; try { r = window.hubDeals.rec(key); } catch (x) {} if (!r) return; var d = r.d, miss = [];
    if (!d.plan) miss.push('plan'); if (!d.billing) miss.push('billing'); if (!(parseFloat(d.price) > 0)) miss.push('price');
    if (!miss.length) return; e.stopImmediatePropagation(); e.preventDefault();
    var o = ov('<div class="tp-h"><b>This deal is missing details</b></div><div class="tp-hint"><b>' + esc(d.name || 'This deal') + '</b> has no ' + miss.join(', ') + '. Closed Won deals feed revenue reports, so it is better to fill ' + (miss.length > 1 ? 'them' : 'it') + ' in first.</div><div class="tp-ft"><button class="tp-s" data-a="cancel">Cancel</button><button class="tp-s" data-a="go">Move anyway</button><button class="tp-p" data-a="open">Open deal to fill in</button></div>');
    o.addEventListener('click', function (ev) { var a = ev.target.getAttribute('data-a'); if (!a) return; o.remove(); if (a === 'cancel') { el.value = ''; } else if (a === 'open') { el.value = ''; try { window.hubRecord.open('d', key); } catch (x) { window.hubDeals.open(key); } } else { el.__ok = true; el.dispatchEvent(new Event('change', { bubbles: true })); el.__ok = false; } });
  }, true);
  // ---------- tools menu ----------
  var T = (window.hubToolsItems = window.hubToolsItems || []);
  T.push({ label: 'Lists', icon: '☰', fn: managePanel });
  T.push({ label: function () { return 'Reminders: ' + (ls('hub_rem_on', true) ? 'on' : 'off'); }, icon: '🔔', fn: function () { var v = !ls('hub_rem_on', true); ss('hub_rem_on', v); drawBanner(); toast('Reminders ' + (v ? 'on' : 'off')); if (v && 'Notification' in window && Notification.permission === 'default') askNotify(); } });
  T.push({ label: function () { return 'Ask before Closed Won without details: ' + (ls('hub_req_on', true) ? 'on' : 'off'); }, icon: '✔', fn: function () { var v = !ls('hub_req_on', true); ss('hub_req_on', v); toast('Required details ' + (v ? 'on' : 'off')); } });
  window.hubSales = { counts: counts, forecast: forecast, forecastHtml: forecastHtml, editWeights: editWeights, lists: lists, addTo: addTo, pickList: pickList, manageLists: managePanel, banner: drawBanner };
  setTimeout(drawBanner, 2500); setInterval(drawBanner, 60000);
})();
