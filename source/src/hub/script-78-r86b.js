// ===== Round 86 (part 2): What's next, tile drag, Saturday check-in, Settings overview + backup health, restore-one-item, Day End preview + Sent, Won Deals menu + chart =====
// See FEATURES_V86_CLEAN_TASKS_DEALS.md. Own keys: hub_r86_sat (on/off), hub_r86_sat_done, hub_r86_nopreview, hub_r86_sent_v1 (synced: which days were sent).
(function () {
  'use strict';
  if (window.__r86b) return; window.__r86b = true;
  var D = document;
  function $(i) { return D.getElementById(i); }
  function qa(r, s) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jg(k, d) { try { var v = JSON.parse(lg(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDays(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function nice(k) { var d = new Date(k + 'T12:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function buzz(ms) { try { if (window.hubExtras) window.hubExtras.buzz(ms); } catch (e) {} }
  function poke(k) { try { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: lg(k), storageArea: window.localStorage })); } catch (e) {} }
  function ago(iso) { var t = typeof iso === 'number' ? iso : Date.parse(iso); if (!t) return 'never'; var m = Math.round((Date.now() - t) / 6e4); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.round(m / 60); if (h < 24) return h + ' h ago'; var d = Math.round(h / 24); return d + ' day' + (d === 1 ? '' : 's') + ' ago'; }
  function arrow(a, b) { if (a === b) return '<em class="eq">= same</em>'; var d = a - b; return '<em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲ +' : '▼ ') + d + '</em>'; }
  var REDUCED = false; try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // =============================================================== 15. "What's next" on the Dashboard
  var CLOSED = ['Closed Won All', 'Closed Lost All', 'Churn'];
  function nextItems() {
    var t = today(), out = [];
    var tasks = (jg('followTasks_v1', {}) || {}).tasks || [];
    tasks.filter(function (x) { return x && !x.done && x.due && x.due < t; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }).forEach(function (x) { out.push({ p: 0, k: 'task', id: x.id, kind: 'Task', title: x.title, sub: 'Overdue · ' + nice(x.due) }); });
    tasks.filter(function (x) { return x && !x.done && x.due === t; }).sort(function (a, b) { return (a.time || '99') < (b.time || '99') ? -1 : 1; }).forEach(function (x) { out.push({ p: 1, k: 'task', id: x.id, kind: 'Task', title: x.title, sub: 'Due today' + (x.time ? ' · ' + x.time : '') }); });
    var tk = ((jg('tickets_v1', {}) || {}).tickets || []).filter(function (x) { return x && !x.closed && x.due && x.due <= t; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    tk.forEach(function (x) { out.push({ p: 2, k: 'ticket', id: x.id, kind: 'Ticket', title: '#' + x.no + ' ' + x.subject, sub: (x.due < t ? 'Overdue · ' : 'Due today · ') + nice(x.due) }); });
    try {
      var L = window.hubDeals.deals().list, stuckN = +jg('hub_stuck_days', 7) || 7;
      L.filter(function (d) { return d.meta && d.meta.follow && d.meta.follow <= t && CLOSED.indexOf(d.stage || '') < 0; }).sort(function (a, b) { return a.meta.follow < b.meta.follow ? -1 : 1; }).forEach(function (d) { out.push({ p: 3, k: 'deal', id: d.key, kind: 'Follow-up', title: d.name || '(no name)', sub: (d.meta.follow < t ? 'Was due ' : 'Due ') + nice(d.meta.follow) + (d.meta.followNote ? ' · ' + d.meta.followNote : '') }); });
      L.filter(function (d) { return d.ts && CLOSED.indexOf(d.stage || '') < 0 && (Date.now() - d.ts) / 864e5 >= stuckN; }).sort(function (a, b) { return a.ts - b.ts; }).slice(0, 2).forEach(function (d) { out.push({ p: 4, k: 'deal', id: d.key, kind: 'Stuck deal', title: d.name || '(no name)', sub: 'No update for ' + Math.floor((Date.now() - d.ts) / 864e5) + ' days' }); });
    } catch (e) {}
    var seen = {}; return out.filter(function (x) { var k = x.k + x.id; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 3);
  }
  function nextHtml() {
    var L = nextItems();
    return '<div class="r86-nh"><b>What’s next</b><span>the most useful things to do now</span><button type="button" class="r105-mini" data-r105="opennext">Do next ▸</button><button type="button" class="r105-mini" data-r105="openqueue">Call queue ▸</button></div><div class="r86-ng">' + (L.length ? L.map(function (x) { return '<button type="button" class="r86-nc" data-r86n="' + esc(x.k) + '|' + esc(x.id) + '"><i>' + esc(x.kind) + '</i><b>' + esc(x.title) + '</b><span>' + esc(x.sub) + '</span><em>Open ›</em></button>'; }).join('') : '<div class="r86-nc r86-nok"><i>All caught up</i><b>Nothing overdue, nothing due today.</b><span>Good moment to add follow-ups or review your deals.</span></div>') + '</div>';
  }

  // =============================================================== 20. Saturday check-in (Sun–Sat week)
  function weekRange(t, back) { var d = new Date(t + 'T12:00:00'), sun = addDays(t, -d.getDay() - 7 * back); return [sun, addDays(sun, 6)]; }
  function weekStats(a, b, P) {
    var o = { entries: 0, won: 0, closed: 0, done: 0, active: 0, sent: 0, best: { n: 0, k: '' } }, k = a, sentMap = jg('hub_r86_sent_v1', {}) || {};
    while (k <= b) { var x = P[k]; if (x) { o.entries += x.entries; o.done += x.done; if (x.entries) o.active++; if (x.entries > o.best.n) o.best = { n: x.entries, k: k }; } if (sentMap[k]) o.sent++; k = addDays(k, 1); }
    try { o.won = window.hubLib.won(a, b).length; } catch (e) {}
    ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (x) { if (x && x.closed) { var d = ymd(new Date(x.closed)); if (d >= a && d <= b) o.closed++; } });
    return o;
  }
  function satHtml() {
    if (new Date().getDay() !== 6 || lg('hub_r86_sat') === '0') return '';
    var t = today(), w0 = weekRange(t, 0), w1 = weekRange(t, 1); if (lg('hub_r86_sat_done') === w0[0]) return '';
    var P = {}; try { P = window.hubToday.perDay(); } catch (e) {}
    var a = weekStats(w0[0], w0[1], P), b = weekStats(w1[0], w1[1], P);
    var rows = [['Entries', a.entries, b.entries], ['Won deals', a.won, b.won], ['Tickets closed', a.closed, b.closed], ['Tasks done', a.done, b.done], ['Days with entries', a.active, b.active], ['Day End sent', a.sent, b.sent]];
    return '<div class="r86-sh"><div><b>Saturday check-in</b><span>' + esc(nice(w0[0])) + ' – ' + esc(nice(w0[1])) + ' · compared with the week before</span></div><button type="button" data-r88b="report">Copy report</button><button type="button" data-r86n="satx">Got it</button></div><div class="r86-sg">' + rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b>' + arrow(r[1], r[2]) + '<small>last week ' + r[2] + '</small></div>'; }).join('') + '</div><p class="r86-sb">' + (a.best.n ? 'Best day: <b>' + esc(nice(a.best.k)) + '</b> · ' + a.best.n + ' entries.' : 'No entries this week yet.') + '</p>';
  }
  function dashRefresh() {
    var v = $('dashView'); if (!v) return; var wrap = v.querySelector('#dbMain>.tc-wrap'), head = wrap && wrap.firstElementChild; if (!wrap || !head) return;
    var wk = $('r83Week'), anchor = wk || head, n = $('r86Next'), s = $('r86Sat');
    if (!n) { n = D.createElement('section'); n.id = 'r86Next'; n.className = 'r86-next'; }
    var h = nextHtml(); if (n.__h !== h) { n.__h = h; n.innerHTML = h; }
    var sh = satHtml();
    if (sh) { if (!s) { s = D.createElement('section'); s.id = 'r86Sat'; s.className = 'r86-sat'; } if (s.__h !== sh) { s.__h = sh; s.innerHTML = sh; } } else if (s) { s.remove(); s = null; }
    var after = anchor; if (s && s.previousElementSibling !== after) { after.parentNode.insertBefore(s, after.nextSibling); } if (s) after = s;
    if (n.previousElementSibling !== after || n.parentNode !== wrap) after.parentNode.insertBefore(n, after.nextSibling);
  }
  function openItem(k, id) { try { window.hubR86.openItem({ k: k, id: id }); } catch (e) {} }
  var satBar = false;
  function satNotice() {
    if (satBar || new Date().getDay() !== 6 || lg('hub_r86_sat') === '0') return; var w0 = weekRange(today(), 0)[0]; if (lg('hub_r86_sat_done') === w0 || lg('hub_r86_sat_shown') === w0) return;
    satBar = true; ls('hub_r86_sat_shown', w0); var b = D.createElement('div'); b.className = 'r83-bar'; b.setAttribute('role', 'status');
    b.innerHTML = '<span><b>Saturday check-in.</b> Your week is ready to look at.</span><button type="button" data-r86n="satopen">Open</button><button type="button" data-r86n="satlater">Later</button>'; D.body.appendChild(b); setTimeout(function () { b.remove(); }, 20000);
  }

  // =============================================================== 29. tap-and-hold a Dashboard tile, drag to reorder (PC mouse + phone touch)
  var TD = null, tdT = 0, td0 = null, tdEnd = 0, TK = 'hub_dtile_v1';
  function tileLabel(t) { return (t.querySelector('span') || {}).textContent; }
  function tileStart(tile, x, y) {
    var r = tile.getBoundingClientRect(), g = tile.cloneNode(true); g.className += ' r86-tghost'; g.style.cssText = 'position:fixed;z-index:2147483200;pointer-events:none;width:' + r.width + 'px;left:' + (x - r.width / 2) + 'px;top:' + (y - 24) + 'px';
    D.body.appendChild(g); tile.classList.add('r86-tlift'); D.body.classList.add('r86-dragging'); TD = { tile: tile, g: g, w: r.width, host: tile.parentNode }; buzz(16);
  }
  function tileMove(x, y) {
    if (!TD) return; TD.g.style.left = (x - TD.w / 2) + 'px'; TD.g.style.top = (y - 24) + 'px';
    var e = D.elementFromPoint(x, y), over = e && e.closest ? e.closest('.db-tile') : null; if (!over || over === TD.tile || over.parentNode !== TD.host) return;
    var r = over.getBoundingClientRect(), after = (x - r.left) / r.width > 0.5 || (y - r.top) / r.height > 0.75; TD.host.insertBefore(TD.tile, after ? over.nextSibling : over);
  }
  function tileEnd(save) {
    if (!TD) return; var s = TD; TD = null; s.g.remove(); s.tile.classList.remove('r86-tlift'); D.body.classList.remove('r86-dragging'); tdEnd = Date.now();
    if (!save) return; var gi = qa(D, '#dbMain .db-tiles').indexOf(s.host), O = jg(TK, {}); O[gi] = qa(s.host, '.db-tile').map(tileLabel); ls(TK, JSON.stringify(O)); poke(TK); buzz(10);
  }
  function tileDown(e, x, y) {
    var tile = e.target.closest && e.target.closest('#dbMain .db-tile'); clearTimeout(tdT); td0 = null; if (!tile || e.target.closest('button, a, input, select')) return; td0 = { x: x, y: y };
    tdT = setTimeout(function () { if (td0) tileStart(tile, td0.x, td0.y); }, 450);
  }
  D.addEventListener('touchstart', function (e) { if (e.touches.length === 1) tileDown(e, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  D.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (TD) { e.preventDefault(); tileMove(t.clientX, t.clientY); } else if (td0 && (Math.abs(t.clientX - td0.x) > 9 || Math.abs(t.clientY - td0.y) > 9)) { clearTimeout(tdT); td0 = null; } }, { passive: false });
  D.addEventListener('touchend', function () { clearTimeout(tdT); td0 = null; tileEnd(true); }, { passive: true });
  D.addEventListener('touchcancel', function () { clearTimeout(tdT); td0 = null; tileEnd(false); }, { passive: true });
  D.addEventListener('mousedown', function (e) { if (e.button === 0) tileDown(e, e.clientX, e.clientY); });
  D.addEventListener('mousemove', function (e) { if (TD) tileMove(e.clientX, e.clientY); else if (td0 && (Math.abs(e.clientX - td0.x) > 9 || Math.abs(e.clientY - td0.y) > 9)) { clearTimeout(tdT); td0 = null; } });
  D.addEventListener('mouseup', function () { clearTimeout(tdT); td0 = null; tileEnd(true); });

  // =============================================================== 17, 33, 35. Settings overview
  var TEXT = { n: 'Normal', l: 'Large' };
  function row(label, ctl, hint) { return '<div class="r86-row"><div class="m"><b>' + label + '</b>' + (hint ? '<i>' + hint + '</i>' : '') + '</div><div class="s">' + ctl + '</div></div>'; }
  function settingsHome() {
    var big = lg('hub_r86_text') === 'l', rem = jg('hub_r83_rem', { on: false, time: '17:30' }) || {}, hap = jg('hub_haptics', true) !== false, sat = lg('hub_r86_sat') !== '0', pre = lg('hub_r86_nopreview') !== '1';
    var seg = '<span class="r86-segb">' + Object.keys(TEXT).map(function (k) { return '<button type="button" data-r86s="text" data-v="' + k + '" class="' + ((big ? 'l' : 'n') === k ? 'on' : '') + '">' + TEXT[k] + '</button>'; }).join('') + '</span>';
    var go = function (s, t) { return '<button type="button" class="st6-b" data-s="' + s + '">' + t + '</button>'; };
    return '<h4>Overview</h4><p class="st6-d">The things you change most, in five cards. Every other setting is still in the groups on the left.</p><div class="r86-cards">' +
      '<section class="r86-card"><h5>Look</h5>' + row('Text size', seg, 'Large makes everything about 12% bigger.') + row('Colours and moon', '<button type="button" class="st6-b" data-r86s="colours">Open</button>') + row('More looks', go('look', 'Appearance & phone')) + '</section>' +
      '<section class="r86-card"><h5>Sync &amp; backup</h5><div id="r86Health" class="r86-health">Checking…</div><div class="r86-btns"><button type="button" class="st6-b p" data-r86s="backup">Back up now</button>' + go('sync', 'Sync & devices') + '</div></section>' +
      '<section class="r86-card"><h5>Day End</h5>' + row('Quick Add', go('qa', 'Open')) + row('Features on / off', go('feat', 'Open')) + row('Menus &amp; sections', go('menus', 'Open')) + row('Preview before copying', '<label class="r86-sw"><input type="checkbox" data-r86s="preview"' + (pre ? ' checked' : '') + '> On</label>', 'Shows exactly what will be copied.') + '</section>' +
      '<section class="r86-card"><h5>Reminders</h5>' + row('Day End reminder', '<label class="r86-sw"><input type="checkbox" id="r86RemOn"' + (rem.on ? ' checked' : '') + '> On</label> <input type="time" id="r86RemT" value="' + esc(rem.time || '17:30') + '"> <button type="button" class="st6-b" data-r86s="remsave">Save</button>', 'A notice if today’s Day End is not marked sent.') + row('Saturday check-in', '<label class="r86-sw"><input type="checkbox" data-r86s="sat"' + (sat ? ' checked' : '') + '> On</label>', 'Your week against the week before.') + row('Vibration on phone', '<label class="r86-sw"><input type="checkbox" data-r86s="hap"' + (hap ? ' checked' : '') + '> On</label>', 'A tiny tick when you finish something. Android only.') + '</section>' +
      '<section class="r86-card"><h5>Privacy</h5>' + row('Privacy rules', go('priv', 'Open'), 'No phone numbers or e-mails are kept.') + row('Data &amp; safety', go('data', 'Open')) + '</section></div>';
  }
  function healthRow(ok, text) { return '<div class="r86-hr"><i class="' + (ok === true ? 'ok' : ok === false ? 'bad' : '') + '"></i><span>' + text + '</span></div>'; }
  function settingsHomeAfter(main) {
    var box = main && main.querySelector('#r86Health'); if (!box) return;
    var B = window.hubCloudBackup, C = window.hubCloud; if (!B || !B.signedIn()) { box.innerHTML = healthRow(null, 'Not signed in – backups stay on this device (' + esc(ago(B && B.info().at)) + '). Sign in to keep a cloud copy.'); return; }
    var i = B.info(); box.innerHTML = healthRow(!!i.cloudOk, 'Last cloud backup: <b>' + esc(ago(i.cloudAt || i.at)) + '</b>' + (i.cloudOk ? '' : ' – ' + esc(i.cloudErr || 'waiting'))) + healthRow(null, 'Last daily copy: checking…') + healthRow(null, 'Sync between devices: checking…');
    B.list().then(function (L) { var d = L.filter(function (x) { return x.daily && x.mine; }).sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }), n = L.filter(function (x) { return x.daily; }).length; var el = box.querySelectorAll('.r86-hr')[1]; if (el) el.innerHTML = '<i class="' + (d.length ? 'ok' : 'bad') + '"></i><span>Last daily copy: <b>' + (d.length ? esc(ago(d[0].at)) : 'none yet') + '</b> · ' + n + ' kept (up to 14 days)</span>'; }).catch(function () {});
    if (C && C.check) C.check().then(function (r) { var el = box.querySelectorAll('.r86-hr')[2]; if (!el) return; if (!r || !r.ok) { el.innerHTML = '<i class="bad"></i><span>Sync between devices: ' + esc(r && r.err ? r.err : 'could not check') + '</span>'; return; } var bad = r.rows.filter(function (x) { return !x.same; }); el.innerHTML = '<i class="' + (bad.length ? 'bad' : 'ok') + '"></i><span>Sync between devices: <b>' + (bad.length ? bad.length + ' part' + (bad.length > 1 ? 's' : '') + ' differ – open Sync &amp; devices, then “Fix now”' : 'everything the same as the cloud') + '</b></span>'; }).catch(function () {});
  }

  // =============================================================== 36. restore ONE item from a cloud backup
  var PK = [
    { k: 'followTasks_v1', path: 'tasks', label: 'Task', name: function (x) { return x.title; } },
    { k: 'tickets_v1', path: 'tickets', label: 'Ticket', name: function (x) { return (x.no ? '#' + x.no + ' ' : '') + x.subject; } },
    { k: 'dealsTracker_v1', path: '', label: 'Won deal', name: function (x) { return x.deal; } },
    { k: 'deals_v1', path: 'manual', label: 'Deal', name: function (x) { return x.name; } },
    { k: 'lostDeals_v1', path: 'manual', label: 'Lost deal', name: function (x) { return x.deal; } }
  ];
  function listOf(o, path) { return path ? ((o && o[path]) || []) : (Array.isArray(o) ? o : []); }
  function scrub(x) { var c = JSON.parse(JSON.stringify(x)); delete c.email; delete c.phones; delete c.phone; delete c.contact; if (c.number && !/^(?:https?:\/\/|www\.)\S+$/i.test(String(c.number).trim())) c.number = ''; return c; }   // privacy: no phone numbers / e-mails come back
  function missingFrom(bk) {
    var out = []; PK.forEach(function (p) {
      var raw = bk.data && bk.data[p.k]; if (!raw) return; var theirs = null, mine = null; try { theirs = JSON.parse(raw); } catch (e) { return; } try { mine = JSON.parse(lg(p.k)); } catch (e) {}
      var have = {}; listOf(mine, p.path).forEach(function (x) { if (x && x.id != null) have[x.id] = 1; });
      listOf(theirs, p.path).forEach(function (x) { if (x && x.id != null && !have[x.id] && p.name(x)) out.push({ p: p, x: x, name: String(p.name(x)) }); });
    });
    return out;
  }
  function applyPicked(items) {
    var by = {}; items.forEach(function (it) { (by[it.p.k] = by[it.p.k] || []).push(it); }); var n = 0;
    Object.keys(by).forEach(function (k) {
      var p = by[k][0].p, mine = null; try { mine = JSON.parse(lg(k)); } catch (e) {} if (p.path) { mine = (mine && typeof mine === 'object') ? mine : {}; mine[p.path] = Array.isArray(mine[p.path]) ? mine[p.path] : []; } else mine = Array.isArray(mine) ? mine : [];
      var arr = p.path ? mine[p.path] : mine; by[k].forEach(function (it) { arr.push(scrub(it.x)); n++; }); ls(k, JSON.stringify(mine)); poke(k);
    });
    try { if (window.current) window.hubShow(window.current); } catch (e) {} return n;
  }
  function openPick(key) {
    var o = D.createElement('div'); o.className = 'r86-ov'; o.innerHTML = '<div class="r86-box wide" role="dialog" aria-label="Pick items to restore"><h3>Pick items to restore</h3><p>Only items that are in this backup but missing here are listed. Nothing that is here now is changed or removed.</p><div class="r86-pk"><div class="tc-note">Loading the backup…</div></div><div class="r86-bt"><button type="button" data-x="1">Close</button><button type="button" class="r86-primary" data-go="1" disabled>Restore selected</button></div></div>'; D.body.appendChild(o);
    var list = o.querySelector('.r86-pk'), go = o.querySelector('[data-go]'), items = [];
    function sel() { return qa(o, '.r86-pk input:checked').map(function (c) { return items[+c.value]; }); }
    function upd() { var n = sel().length; go.disabled = !n; go.textContent = n ? 'Restore ' + n + ' selected' : 'Restore selected'; }
    window.hubCloudBackup.get(key).then(function (bk) {
      if (!bk) { list.innerHTML = '<div class="tc-note">Could not read that backup (offline?).</div>'; return; }
      items = missingFrom(bk); if (!items.length) { list.innerHTML = '<div class="tc-note">Nothing is missing – every task, ticket and deal in this backup is already here.</div>'; return; }
      list.innerHTML = '<input type="search" class="r86-pq" placeholder="Filter…" data-st-off="1" autocomplete="off">' + items.map(function (it, i) { return '<label class="r86-pi"><input type="checkbox" value="' + i + '"><span>' + esc(it.name) + '</span><i>' + esc(it.p.label) + '</i></label>'; }).join('');
    });
    o.addEventListener('input', function (e) { if (e.target.classList.contains('r86-pq')) { var q = e.target.value.toLowerCase(); qa(o, '.r86-pi').forEach(function (l) { l.style.display = !q || l.textContent.toLowerCase().indexOf(q) >= 0 ? '' : 'none'; }); } });
    o.addEventListener('change', upd);
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.getAttribute && e.target.getAttribute('data-x'))) { o.remove(); return; } if (e.target.getAttribute && e.target.getAttribute('data-go')) { var n = applyPicked(sel()); o.remove(); toast(n + ' item' + (n === 1 ? '' : 's') + ' restored'); } });
  }

  // =============================================================== clicks for everything above
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var n = t.closest('[data-r86n]'); if (n) {
      var v = n.getAttribute('data-r86n'); e.preventDefault(); e.stopPropagation();
      if (v === 'satx') { ls('hub_r86_sat_done', weekRange(today(), 0)[0]); dashRefresh(); }
      else if (v === 'satopen') { var b = n.closest('.r83-bar'); if (b) b.remove(); try { window.hubShow('dashboard'); } catch (x) {} setTimeout(function () { var s = $('r86Sat'); if (s) s.scrollIntoView({ block: 'center' }); }, 500); }
      else if (v === 'satlater') { var b2 = n.closest('.r83-bar'); if (b2) b2.remove(); }
      else { var p = v.split('|'); openItem(p[0], p.slice(1).join('|')); }
      return;
    }
    var s = t.closest('[data-r86s]'); if (!s) return; var w = s.getAttribute('data-r86s');
    if (w === 'text') { window.hubR86.setText(s.getAttribute('data-v') === 'l'); qa(s.parentNode, 'button').forEach(function (b) { b.classList.toggle('on', b === s); }); }
    else if (w === 'colours') { var pb = $('hbPal'); if (pb) pb.click(); }
    else if (w === 'backup') { s.disabled = true; s.textContent = 'Backing up…'; window.hubCloudBackup.run(true).then(function () { s.disabled = false; s.textContent = 'Back up now'; toast('Backup made'); var m = s.closest('.st6-main'); if (m) settingsHomeAfter(m); }, function () { s.disabled = false; s.textContent = 'Back up now'; }); }
    else if (w === 'remsave') { var on = $('r86RemOn'), tm = $('r86RemT'); ls('hub_r83_rem', JSON.stringify({ on: !!(on && on.checked), time: (tm && tm.value) || '17:30' })); toast(on && on.checked ? 'Reminder set for ' + ((tm && tm.value) || '17:30') : 'Reminder off'); }
    else if (w === 'pick') openPick(s.getAttribute('data-key'));
  }, true);
  D.addEventListener('change', function (e) {
    var s = e.target.closest && e.target.closest('[data-r86s]'); if (!s) return; var w = s.getAttribute('data-r86s');
    if (w === 'sat') ls('hub_r86_sat', s.checked ? '1' : '0'); else if (w === 'hap') ls('hub_haptics', JSON.stringify(!!s.checked)); else if (w === 'preview') ls('hub_r86_nopreview', s.checked ? '0' : '1');
  });

  // =============================================================== frames: Day End (23, 24) and Won Deals (25, 26)
  function sentMap() { return jg('hub_r86_sent_v1', {}) || {}; }
  function markSent(day, on) {
    var m = sentMap(); if (on) m[day] = Date.now(); else delete m[day]; ls('hub_r86_sent_v1', JSON.stringify(m)); poke('hub_r86_sent_v1');
    if (on && day === today()) { var b = $('r83RemBar'); if (b) b.remove(); }
  }
  var FR_CSS = [
    '.r86-fov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.62);display:flex;align-items:flex-start;justify-content:center;padding:6vh 12px 12px;overflow:auto}',
    '.r86-fbox{width:min(640px,100%);max-height:88vh;display:flex;flex-direction:column;padding:16px;border-radius:20px;background:#050506;color:#eee;border:1px solid rgba(var(--t1-rgb,225,42,57),.3);box-shadow:0 20px 60px rgba(0,0,0,.7),0 0 34px rgba(var(--t1-rgb,225,42,57),.2)}',
    '.r86-fbox h3{margin:0 0 4px;font-size:1.05rem}.r86-fbox p{margin:0 0 10px;font-size:.8rem;opacity:.7}',
    '.r86-fbox pre{flex:1;min-height:120px;overflow:auto;margin:0;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.05);white-space:pre-wrap;overflow-wrap:anywhere;font:500 .8rem/1.5 ui-monospace,Menlo,monospace}',
    '.r86-fbox label{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:.78rem;opacity:.85}',
    '.r86-fbt{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}',
    '.r86-fbt button{border:0;background:rgba(255,255,255,.07);color:inherit;font:700 .84rem system-ui,sans-serif;min-height:44px;padding:0 18px;border-radius:999px;cursor:pointer}',
    '.r86-fbt button:hover{background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.34),rgba(var(--t1-rgb,225,42,57),0) 100%)}',
    '.r86-fbt .p{background:linear-gradient(120deg,var(--accent,#e12a39),rgba(var(--accent-rgb,225,42,57),.6));color:#fff!important}',
    'html[data-theme=light] .r86-fbox{background:#fff;color:#17171a}html[data-theme=light] .r86-fbox pre{background:rgba(0,0,0,.05)}',
    '.r86-sentb.on{box-shadow:0 0 16px rgba(var(--t1-rgb,225,42,57),.6)!important;color:#fff!important}',
    '.r86-fdots{border:0;background:transparent;color:inherit;width:36px;height:36px;border-radius:50%;font:700 1.2rem/1 system-ui;cursor:pointer;flex:0 0 36px;align-self:flex-start}',
    '.r86-fdots:hover{background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.34),rgba(var(--t1-rgb,225,42,57),0) 100%)}',
    '.entry.r86-ed>.entry-actions{display:none!important}.entry.r86-ed{cursor:pointer}',
    '.r86-fmenu{position:fixed;z-index:2147483100;min-width:180px;padding:6px;border-radius:16px;background:#050506;border:1px solid rgba(var(--t1-rgb,225,42,57),.32);box-shadow:0 18px 50px rgba(0,0,0,.7),0 0 26px rgba(var(--t1-rgb,225,42,57),.22)}',
    '.r86-fmenu button{display:block;width:100%;text-align:left;border:0;background:transparent;color:#eee;font:600 .86rem system-ui,sans-serif;padding:11px 14px;min-height:44px;border-radius:11px;cursor:pointer}',
    '.r86-fmenu button:hover{background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.34),rgba(var(--t1-rgb,225,42,57),0) 100%)}.r86-fmenu .d{color:#ff8791}',
    'html[data-theme=light] .r86-fmenu{background:#fff}html[data-theme=light] .r86-fmenu button{color:#17171a}',
    '.r86-chart{margin:0 0 16px;padding:14px 16px;border-radius:18px;background:radial-gradient(ellipse 80% 120% at 0% 0%,rgba(var(--t1-rgb,225,42,57),.10),transparent 70%),rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08)}',
    '.r86-ch{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}.r86-ch b{font-size:1rem}.r86-ch span{font-size:.76rem;opacity:.7}',
    '.r86-cb{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;align-items:end;height:130px}',
    '.r86-cb>div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%;min-width:0}',
    '.r86-cb i{display:block;width:100%;max-width:26px;min-height:3px;border-radius:7px 7px 3px 3px;background:rgba(var(--t1-rgb,225,42,57),.4);transition:height .5s ease}',
    '.r86-cb .now i{background:var(--accent,#e12a39);box-shadow:0 0 12px rgba(var(--t2-rgb,254,89,104),.7)}',
    '.r86-cb em{font:700 .72rem ui-monospace,monospace;font-style:normal}.r86-cb small{font:600 .58rem ui-monospace,monospace;opacity:.65;white-space:nowrap}.r86-cb u{text-decoration:none;font:600 .56rem ui-monospace,monospace;opacity:.8;white-space:nowrap}',
    '@media (max-width:620px){.r86-cb{gap:3px}.r86-cb u{display:none}.r86-cb small{font-size:.52rem}}',
    'html[data-theme=light] .r86-chart{background:#fff;border-color:rgba(0,0,0,.1)}'
  ].join('\n');
  function frameDocs() { var o = []; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.documentElement) o.push({ id: id, d: f.contentDocument, w: f.contentWindow }); } catch (e) {} }); return o; }
  function ensureCss(d) { if (!d.getElementById('r86Fr')) { var s = d.createElement('style'); s.id = 'r86Fr'; s.textContent = FR_CSS; (d.head || d.documentElement).appendChild(s); } }

  // ---- Day End: preview before copying + "Sent" tick
  function dayKey(w) { try { return w.eval('state.date'); } catch (e) { return today(); } }
  // Round 105/106: what is still missing in today's Day End (stage; plan + price on Closed Won; deal name) – each one can be fixed from the list
  var STG = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  function missingDetails(w) {
    var out = [], k = dayKey(w), day = null; try { day = w.eval('days')[k]; } catch (e) {} if (!day) return out;
    Object.keys(day.hours || {}).forEach(function (hk) { ((day.hours[hk] || {}).tasks || []).forEach(function (t, i) {
      if (!t) return; var nm = t.deal || (/^https?:/i.test(t.number || '') ? 'HubSpot deal' : ''); if (!nm) { out.push({ txt: hk + ' – an entry has no deal name', hk: hk, i: i, kind: 'name' }); return; }
      if (!t.stage) out.push({ txt: nm + ' – no stage', hk: hk, i: i, kind: 'stage' }); else if (/closed ?won/i.test(t.stage) && (!t.plan || !t.price)) out.push({ txt: nm + ' – Closed Won without ' + (!t.plan ? 'plan' : 'price'), hk: hk, i: i, kind: 'won' });
    }); }); return out;
  }
  function missingHtml(w, mi) { return '<b>⚠ ' + mi.length + ' entr' + (mi.length > 1 ? 'ies are' : 'y is') + ' missing details</b>' + mi.slice(0, 12).map(function (x, n) { return '<div class="r105-mr">' + esc(x.txt) + (x.kind === 'stage' ? ' <select data-r106fix="' + n + '"><option value="">Set stage…</option>' + STG.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select>' : ' <button type="button" data-r106go="' + n + '">Go to entry</button>') + '</div>'; }).join('') + (mi.length > 12 ? '<div>…and ' + (mi.length - 12) + ' more</div>' : ''); }
  function goEntry(d, w, x) { try { w.eval('(function(){var b=document.querySelector(\'.hour-block[data-hk="' + x.hk + '"]\');if(b){b.classList.add("open");b.scrollIntoView({behavior:"smooth",block:"center"})}})()'); } catch (e) {} }
  function copyNow(d, w, text) {
    var outAt = ''; try { outAt = w.eval('r230AutoOut()') || ''; if (outAt) text = (d.getElementById('reportPreview') || {}).textContent || text; } catch (e) {}   // R230: copying today's report while clocked in clocks out and puts the time in the report
    var done = function () { try { w.toast(outAt ? 'Copied · clocked out at ' + outAt : 'Copied to clipboard'); } catch (e) {} markSent(dayKey(w), true); sentUi(d, w); buzz(12); };
    var fallback = function () { var ok = false; try { var ta = d.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; d.body.appendChild(ta); ta.select(); ok = d.execCommand('copy'); ta.remove(); } catch (e) {} if (ok) done(); else { try { w.toast('Copy failed'); } catch (e) {} } };
    try { w.navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
  }
  function hookDay(f) {
    var d = f.d, w = f.w; ensureCss(d); var btn = d.getElementById('copyBtn'); if (!btn || btn.__r86) return; btn.__r86 = 1;
    var sb = d.createElement('button'); sb.type = 'button'; sb.id = 'r86Sent'; sb.className = 'btn r86-sentb'; btn.parentNode.insertBefore(sb, btn); sb.addEventListener('click', function () { var k = dayKey(w); markSent(k, !sentMap()[k]); sentUi(d, w); });
    btn.addEventListener('click', function (e) {
      var text = (d.getElementById('reportPreview') || {}).textContent || '';
      if (lg('hub_r86_nopreview') === '1') { e.stopImmediatePropagation(); e.preventDefault(); copyNow(d, w, text); return; }
      e.stopImmediatePropagation(); e.preventDefault();
      var o = d.createElement('div'); o.className = 'r86-fov'; o.innerHTML = '<div class="r86-fbox" role="dialog" aria-label="Preview"><h3>Preview</h3><p>This is exactly what will be copied.</p><pre></pre><label><input type="checkbox"> Don’t show this preview again (you can switch it back on in Settings)</label><div class="r86-fbt"><button type="button" data-x="1">Cancel</button><button type="button" class="p" data-c="1">Copy and mark as sent</button></div></div>';
      o.querySelector('pre').textContent = text;
      try { var mi = missingDetails(w); if (mi.length) { var mb = d.createElement('div'); mb.className = 'r105-miss'; mb.innerHTML = missingHtml(w, mi); o.querySelector('pre').parentNode.insertBefore(mb, o.querySelector('pre'));
        mb.addEventListener('change', function (ev) { var sel = ev.target.closest('[data-r106fix]'); if (!sel || !sel.value) return; var x = mi[+sel.getAttribute('data-r106fix')], k = dayKey(w); try { w.eval('(function(){var t=days["' + k + '"].hours["' + x.hk + '"].tasks[' + x.i + '];t.stage=' + JSON.stringify(sel.value) + ';saveState();renderBlocks();renderReport()})()'); } catch (er) { return; } var txt2 = (d.getElementById('reportPreview') || {}).textContent || text; o.querySelector('pre').textContent = txt2; text = txt2; mi = missingDetails(w); if (mi.length) mb.innerHTML = missingHtml(w, mi); else mb.remove(); });
        mb.addEventListener('click', function (ev) { var g = ev.target.closest('[data-r106go]'); if (!g) return; var x = mi[+g.getAttribute('data-r106go')]; o.remove(); goEntry(d, w, x); }); } } catch (e) {}   // Round 105/106
      d.body.appendChild(o);
      o.addEventListener('click', function (ev) { if (ev.target === o || ev.target.getAttribute('data-x')) { o.remove(); return; } if (ev.target.getAttribute('data-c')) { if (o.querySelector('input').checked) ls('hub_r86_nopreview', '1'); o.remove(); copyNow(d, w, text); } });
      d.addEventListener('keydown', function esc2(ev) { if (ev.key === 'Escape') { o.remove(); d.removeEventListener('keydown', esc2); } });
    }, true);
    sentUi(d, w);
  }
  function sentUi(d, w) { var sb = d.getElementById('r86Sent'); if (!sb) return; var k = dayKey(w), t = sentMap()[k], txt = t ? '✓ Sent · ' + new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Mark as sent'; if (sb.textContent !== txt) sb.textContent = txt; if (sb.classList.contains('on') !== !!t) sb.classList.toggle('on', !!t); var ti = t ? 'This day’s report was sent. Tap to undo.' : 'Tap after you send the report'; if (sb.title !== ti) sb.title = ti; }

  // ---- Won Deals: ⋯ menu, side panel, monthly chart
  var fm = null;
  function closeFMenu() { if (fm) { fm.remove(); fm = null; } }
  function entryModel(e) {
    var title = (e.querySelector('.entry-title') || {}).textContent || '', link = e.querySelector('.entry-link'), rows = [];
    if (link) rows.push(['HubSpot', '<a href="' + esc(link.getAttribute('href')) + '" target="_blank" rel="noopener">↗ Open the HubSpot deal</a>', true]);
    qa(e, '.entry-line').forEach(function (l) { var b = l.querySelector('b'), k = b ? b.textContent : '', v = l.textContent.replace(k, '').trim(); if (k && v) rows.push([k, v]); });
    var notes = qa(e, '.hist-item').slice(-4).reverse().map(function (h) { var wh = (h.querySelector('.when') || {}).textContent || '', st = (h.querySelector('.stg') || {}).textContent || '', tx = h.textContent.replace(wh, '').replace(st, '').replace(/Make separate deal/g, '').trim(); return [wh + (st ? ' · ' + st : ''), tx]; });
    var m = { title: title, sub: 'Won deal', rows: rows, notes: notes, actions: [], groups: [] };
    qa(e, '.entry-actions>button').forEach(function (b, i) { var lab = b.textContent.trim(), del = /delete/i.test(lab); m.actions.push({ label: lab, primary: i === 0, danger: del, run: function () { b.click(); } }); });
    return m;
  }
  function openFMenu(e, btn, d) {
    closeFMenu(); var m = d.createElement('div'); m.className = 'r86-fmenu'; m.setAttribute('role', 'menu'); var acts = qa(e, '.entry-actions>button');
    m.innerHTML = '<button type="button" data-i="p">Open details</button>' + acts.map(function (b, i) { return '<button type="button" data-i="' + i + '" class="' + (/delete/i.test(b.textContent) ? 'd' : '') + '">' + esc(b.textContent.trim()) + '</button>'; }).join('');
    d.body.appendChild(m); fm = m; var r = btn.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight, vw = d.documentElement.clientWidth, vh = d.documentElement.clientHeight;
    m.style.left = Math.min(Math.max(8, r.right - w), vw - w - 8) + 'px'; m.style.top = (r.bottom + h + 12 > vh ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
    m.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); closeFMenu(); var i = b.getAttribute('data-i'); if (i === 'p') { try { window.hubPanel.show(entryModel(e)); } catch (x) {} } else if (acts[+i]) acts[+i].click(); });
  }
  function tagEntries(f) {
    var d = f.d; qa(d, '.entry:not(.r86-ed)').forEach(function (e) {
      e.classList.add('r86-ed'); var b = d.createElement('button'); b.type = 'button'; b.className = 'r86-fdots'; b.setAttribute('aria-label', 'More actions'); b.textContent = '⋯'; e.appendChild(b);
    });
    if (!d.__r86e) { d.__r86e = 1;
      d.addEventListener('click', function (ev) {
        var t = ev.target; if (!t.closest) return; var dots = t.closest('.r86-fdots'); if (dots) { ev.preventDefault(); ev.stopPropagation(); openFMenu(dots.closest('.entry'), dots, d); return; }
        if (fm && !t.closest('.r86-fmenu')) closeFMenu();
        var e = t.closest('.entry.r86-ed'); if (e && !t.closest('button, a, input, select, textarea, label, .hist')) { ev.preventDefault(); ev.stopPropagation(); try { window.hubPanel.show(entryModel(e)); } catch (x) {} }
      }, true);
      d.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeFMenu(); });
    }
  }
  function chartHtml() {
    var won = []; try { won = window.hubLib.won(); } catch (e) {} var now = new Date(), months = [], map = {};
    for (var i = 11; i >= 0; i--) { var m = new Date(now.getFullYear(), now.getMonth() - i, 1), k = m.getFullYear() + '-' + pad(m.getMonth() + 1); months.push({ k: k, lab: m.toLocaleDateString('en-GB', { month: 'short' }), n: 0, v: 0 }); map[k] = months[months.length - 1]; }
    won.forEach(function (x) { var m = map[String(x.day || '').slice(0, 7)]; if (m) { m.n++; var p = 0; try { p = window.hubLib.num(x.price); } catch (e) {} m.v += p || 0; } });
    var mx = Math.max.apply(null, months.map(function (m) { return m.n; }).concat([1])), cur = months[11], prev = months[10], tot = months.reduce(function (a, m) { return a + m.n; }, 0), val = months.reduce(function (a, m) { return a + m.v; }, 0);
    function money(v) { return v >= 1000 ? '$' + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k' : '$' + Math.round(v); }
    return '<div class="r86-ch"><b>Won per month</b><span>' + tot + ' deals in the last 12 months · ' + money(val) + ' · this month ' + cur.n + (prev.n ? ' (last month ' + prev.n + ')' : '') + '</span></div><div class="r86-cb" role="img" aria-label="Won deals per month">' + months.map(function (m, i) { return '<div class="' + (i === 11 ? 'now' : '') + '" title="' + esc(m.k) + ': ' + m.n + ' won · ' + money(m.v) + '"><em>' + (m.n || '') + '</em><i style="height:' + Math.max(3, Math.round(m.n / mx * 84)) + 'px"></i><small>' + m.lab + '</small><u>' + (m.v ? money(m.v) : '') + '</u></div>'; }).join('') + '</div>';
  }
  function hookWon(f) {
    var d = f.d; ensureCss(d); tagEntries(f); var wrap = d.querySelector('.wrap'), card = d.querySelector('.day-card'); if (!wrap || !card) return;
    var c = d.getElementById('r86Chart'); if (!c) { c = d.createElement('div'); c.id = 'r86Chart'; c.className = 'r86-chart'; wrap.insertBefore(c, card.nextSibling); }
    var h = chartHtml(); if (c.__h !== h) { c.__h = h; c.innerHTML = h; }
  }
  function sweep() { frameDocs().forEach(function (f) { try { if (f.id === 'fDay') hookDay(f); else { hookWon(f); } if (f.id === 'fDay') sentUi(f.d, f.w); } catch (e) {} }); }
  ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(sweep, 120); setTimeout(sweep, 900); }); });

  // reminder + weekly card learn about "sent" (script-75)
  window.hubR86b = { settingsHome: settingsHome, settingsHomeAfter: settingsHomeAfter, nextItems: nextItems, sentMap: sentMap, markSent: markSent, weekStats: weekStats, satHtml: satHtml, openPick: openPick, missingFrom: missingFrom, applyPicked: applyPicked, parseChart: chartHtml };

  // one debounced observer + slow refresh
  var T1 = 0;
  function run() { T1 = 0; try { dashRefresh(); } catch (e) { try { console.error('r86b', e); } catch (x) {} } }
  new MutationObserver(function (ms) { var hit = false; for (var i = 0; i < ms.length && !hit; i++) { var t = ms[i].target; if (t && t.closest && t.closest('#dashView') && !(t.closest('#r86Next, #r86Sat'))) hit = true; } if (hit && !T1) T1 = setTimeout(run, 120); }).observe(D.body, { childList: true, subtree: true });
  window.addEventListener('storage', function (e) { if (e.key && /followTasks_v1|tickets_v1|deals_v1|dealsTracker_v1|dayEndReport_v6|hub_r86/.test(e.key)) { setTimeout(run, 150); setTimeout(sweep, 300); } });
  setInterval(function () { if ($('dashView') && $('dashView').offsetParent) run(); sweep(); }, 20000); setInterval(function () { frameDocs().forEach(function (f) { if (f.id === 'fDay') sentUi(f.d, f.w); else tagEntries(f); }); }, 1500);
  setTimeout(function () { run(); sweep(); satNotice(); }, 1500); setTimeout(function () { sweep(); satNotice(); }, 6000);
  var prev = window.hubShow; if (typeof prev === 'function') window.hubShow = function (w) { var r = prev.apply(this, arguments); if (w === 'dashboard') setTimeout(run, 80); return r; };
})();
