// ===== Round 106/107: morning briefing, week view, going-live tracker, week review, merge history, PDF export, storage check, select mode on deal cards =====
(function () {
  'use strict';
  if (window.__r106) return; window.__r106 = true;
  var D = document, $ = function (i) { return D.getElementById(i); }, CLOSED = ['Closed Won All', 'Closed Lost All', 'Churn'], DAY = 864e5;
  var STG = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addD(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function off(k) { try { return !!(window.hubOff && window.hubOff.isOff(k)); } catch (e) { return false; } }
  function dealsList() { try { return window.hubDeals.deals().list; } catch (e) { return []; } }
  function slotLabel(h) { try { return window.hubCalls.slotLabel(h); } catch (e) { return (h % 12 || 12) + (h >= 12 ? ' PM' : ' AM'); } }
  function nice(k) { try { return new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return k; } }
  function R5() { return window.hubR105 || {}; }
  function guard(l) { try { window.hubSafety && window.hubSafety.guard(l); } catch (e) {} }

  // ---------------------------------------------------------------- overlay shell (same look as Achievements)
  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; } }
  function shell(id, title, sub, body) {
    try { R5().close && R5().close(); } catch (e) {}
    if (!ov || ov.id !== id) { close(); ov = D.createElement('div'); ov.id = id; ov.className = 'r100-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title); ov.innerHTML = '<div class="r100-pg"></div>'; D.body.appendChild(ov); }
    ov.querySelector('.r100-pg').innerHTML = '<header><button type="button" class="r100-x" data-r106="close" aria-label="Close">✕</button><div><h2>' + esc(title) + '</h2><p>' + esc(sub) + '</p></div></header>' + body;
  }
  function goDeal(key) { close(); try { window.hubShow('dealboard'); } catch (e) {} setTimeout(function () { try { window.hubDeals.open(key); } catch (e) {} }, 350); }

  // ---------------------------------------------------------------- going-live tracker
  function liveList() {
    var n = (R5().cfg ? R5().cfg().live : 7) || 7, now = Date.now();
    return dealsList().filter(function (d) { return d.stage === 'Going Live'; }).map(function (d) { var since = d.since || d.ts || now; return { key: d.key, name: d.name || '(no name)', days: Math.max(0, Math.floor((now - since) / DAY)), slow: Math.floor((now - since) / DAY) >= n, follow: (d.meta && d.meta.follow) || '' }; }).sort(function (a, b) { return b.days - a.days; });
  }
  function slowLive() { return liveList().filter(function (x) { return x.slow; }); }
  function openLive() {
    var L = liveList(), n = (R5().cfg ? R5().cfg().live : 7) || 7;
    shell('r106Live', 'Going Live', L.length ? L.length + ' deal' + (L.length > 1 ? 's' : '') + ' in setup · slow after ' + n + ' days' : 'Nothing at Going Live', '<div class="r105-act"><label class="r105-mv">Flag as slow after <select data-r106live>' + [3, 5, 7, 10, 14].map(function (v) { return '<option' + (v === n ? ' selected' : '') + '>' + v + '</option>'; }).join('') + ' days</select></label></div><div class="r105-list">' + (L.map(function (x) { return '<div class="r105-row' + (x.slow ? ' r106-slow' : '') + '"><i>' + (x.slow ? 'Slow' : 'On track') + '</i><button type="button" class="r105-t" data-r106="deal" data-k="' + esc(x.key) + '"><b>' + esc(x.name) + '</b><small>' + x.days + ' day' + (x.days === 1 ? '' : 's') + ' since Going Live' + (x.follow ? ' · follow-up ' + esc(x.follow) : '') + '</small></button><label class="r105-mv">Follow-up <input type="date" data-r106fu="' + esc(x.key) + '" value="' + esc(x.follow) + '"></label></div>'; }).join('') || '<p class="r100-empty">No deals at Going Live.</p>') + '</div>');
  }

  // ---------------------------------------------------------------- merge history
  function openMerges() {
    var H = jg('hub_r106_merges', []);
    shell('r106Merges', 'Merge history', H.length ? H.length + ' merge' + (H.length > 1 ? 's' : '') + ' recorded' : 'No merges yet', '<div class="r105-list">' + (H.map(function (h, i) { return '<div class="r105-row"><i>' + (h.undone ? 'Undone' : 'Merged') + '</i><div class="r105-t"><b>' + esc(h.fromName) + ' → ' + esc(h.toName) + '</b><small>' + esc(new Date(h.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</small></div>' + (h.undone ? '' : '<button type="button" class="r105-b" data-r106="unmerge" data-i="' + i + '">Unmerge</button>') + '</div>'; }).join('') || '<p class="r100-empty">Nothing merged yet.</p>') + '</div>');
  }

  // ---------------------------------------------------------------- week view
  var weekOff = 0;
  function weekStart(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - d.getDay() + 7 * n); return ymd(d); }
  function openWeek() {
    var s = weekStart(weekOff), days = [], tasks = [], tk = (jg('tickets_v1', {}) || {}).tickets || [], L = dealsList(), t = today(); try { tasks = window.hubTasksOpenList(false); } catch (e) {}
    for (var i = 0; i < 7; i++) days.push(addD(s, i));
    var cols = days.map(function (k) {
      var it = [];
      tasks.filter(function (x) { return x.due === k; }).sort(function (a, b) { return (a.time || '99') < (b.time || '99') ? -1 : 1; }).forEach(function (x) { it.push('<div class="r106-it"><button type="button" class="r105-t" data-r106="task"><b>' + esc(x.title) + '</b><small>' + esc(x.time || 'task') + '</small></button><label class="r105-mv">Move <input type="date" data-r106mv="' + esc(x.id) + '"></label></div>'); });
      L.filter(function (d) { return d.meta && d.meta.follow === k && CLOSED.indexOf(d.stage || '') < 0; }).forEach(function (d) { it.push('<div class="r106-it"><button type="button" class="r105-t" data-r106="deal" data-k="' + esc(d.key) + '"><b>' + esc(d.name || '(no name)') + '</b><small>follow-up</small></button><label class="r105-mv">Move <input type="date" data-r106fu="' + esc(d.key) + '"></label></div>'); });
      tk.filter(function (x) { return x && !x.closed && x.due === k; }).forEach(function (x) { it.push('<div class="r106-it"><button type="button" class="r105-t" data-r106="ticket"><b>#' + esc(x.no) + ' ' + esc(x.subject) + '</b><small>ticket</small></button></div>'); });
      return '<section class="r106-day' + (k === t ? ' today' : '') + (off(k) ? ' off' : '') + '"><h4>' + esc(nice(k)) + (off(k) ? ' <em>off</em>' : '') + (k === t ? ' <em>today</em>' : '') + '</h4>' + (it.join('') || '<p class="r106-none">Nothing planned</p>') + '</section>';
    }).join('');
    shell('r106Week', 'Week plan', nice(days[0]) + ' – ' + nice(days[6]), '<div class="r105-act"><button type="button" class="r105-b" data-r106="wk" data-d="-1">‹ Previous</button><button type="button" class="r105-b" data-r106="wk" data-d="0">This week</button><button type="button" class="r105-b" data-r106="wk" data-d="1">Next ›</button></div><div class="r106-week">' + cols + '</div>');
  }

  // ---------------------------------------------------------------- week review
  function openReview() {
    var t = today(), s = weekStart(0), L = dealsList(), won = [], lost = 0, ent = 0, days = {}, d;
    try { won = window.hubLib.won(s, t); } catch (e) {}
    try { days = (jg('dayEndReport_v6', {}) || {}).days || {}; Object.keys(days).forEach(function (k) { if (k >= s && k <= t) Object.keys(days[k].hours || {}).forEach(function (hk) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (c) { ent += ((days[k].hours[hk] || {})[c] || []).length; }); }); }); } catch (e) {}
    try { lost = (window.hubLost.entries().list || []).filter(function (e) { return e.kind === 'lost' && e.day >= s && e.day <= t; }).length; } catch (e) {}
    var open = L.filter(function (x) { return CLOSED.indexOf(x.stage || '') < 0; }), rank = open.map(function (x) { var sc = 0, p = null; try { sc = window.hubCalls.scoreOf(x); p = window.hubCalls.profile(x.key); } catch (e) {} var b = null; try { b = window.hubCalls.best(p); } catch (e) {} return { d: x, sc: sc, h: b ? b.h : null }; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3);
    var tile = function (n, l) { return '<div class="r100-tl"><b>' + n + '</b><small>' + l + '</small></div>'; };
    shell('r106Review', 'Week review', nice(s) + ' – ' + nice(t), '<div class="r100-tiles">' + tile(won.length, 'won') + tile(lost, 'lost') + tile(ent, 'entries') + '</div>' + (won.length ? '<h3 class="r106-h">Won this week</h3><div class="r105-list">' + won.map(function (w) { return '<div class="r105-row"><i>' + esc(w.plan || 'Won') + '</i><div class="r105-t"><b>' + esc(w.deal) + '</b><small>' + esc(w.day) + '</small></div></div>'; }).join('') + '</div>' : '') +
      '<h3 class="r106-h">Open deals: ' + open.length + ' · start next week with</h3><div class="r105-list">' + (rank.map(function (r) { return '<div class="r105-row"><i>' + (r.h != null ? esc(slotLabel(r.h)) : 'any time') + '</i><button type="button" class="r105-t" data-r106="deal" data-k="' + esc(r.d.key) + '"><b>' + esc(r.d.name || '(no name)') + '</b><small>' + esc(r.d.stage || 'no stage') + '</small></button></div>'; }).join('') || '<p class="r100-empty">No open deals.</p>') + '</div>');
  }

  // ---------------------------------------------------------------- morning briefing (best-hour plan)
  function pace() {
    try { var g = Object.assign({ month: 10 }, jg('hub_goals_v1', {})), now = new Date(), s = ymd(new Date(now.getFullYear(), now.getMonth(), 1)), n = window.hubLib.won(s, today()).length, left = g.month - n; if (left <= 0) return 'Month goal reached.'; var c = new Date(now.getFullYear(), now.getMonth(), now.getDate()), end = new Date(now.getFullYear(), now.getMonth() + 1, 0), days = 0; while (c <= end) { if (!off(ymd(c))) days++; c.setDate(c.getDate() + 1); } return left + ' more win' + (left > 1 ? 's' : '') + ' needed in ' + days + ' working day' + (days === 1 ? '' : 's') + '.'; } catch (e) { return ''; }
  }
  function briefPlan() {
    var t = today(), items = [], seen = {}, tasks = [], HC = window.hubCalls; try { tasks = window.hubTasksOpenList(false); } catch (e) {}
    function add(key, name, why) { if (!key || seen[key]) return; seen[key] = 1; var h = null, p = null; try { p = HC.profile(key); var b = HC.best(p); if (b) h = b.h; } catch (e) {} items.push({ key: key, name: name, why: why, h: h }); }
    tasks.filter(function (x) { return x.due && x.due <= t; }).forEach(function (x) { var d = null; try { d = HC.dealForTask(x); } catch (e) {} if (d && d.key) add(d.key, d.name || (x.src && x.src.deal) || x.title, 'task due ' + x.due); });
    dealsList().filter(function (d) { return CLOSED.indexOf(d.stage || '') < 0 && d.meta && d.meta.follow && d.meta.follow <= t; }).forEach(function (d) { add(d.key, d.name || '(no name)', 'follow-up ' + d.meta.follow); });
    var by = {}, any = []; items.forEach(function (x) { if (x.h == null) any.push(x); else (by[x.h] = by[x.h] || []).push(x); });
    return { by: by, any: any, n: items.length, hours: Object.keys(by).map(Number).sort(function (a, b) { return a - b; }) };
  }
  function openBrief() {
    var P = briefPlan(), tk = ((jg('tickets_v1', {}) || {}).tickets || []).filter(function (x) { return x && !x.closed && x.due && x.due <= today(); }).length, od = 0; try { od = window.hubTasksOpenList(false).filter(function (x) { return x.due && x.due < today(); }).length; } catch (e) {}
    var rows = P.hours.map(function (h) { return '<div class="r105-row"><i>' + esc(slotLabel(h)) + '</i><div class="r105-t">' + P.by[h].map(function (x) { return '<button type="button" class="r106-chip" data-r106="deal" data-k="' + esc(x.key) + '" title="' + esc(x.why) + '">' + esc(x.name) + '</button>'; }).join('') + '</div></div>'; }).join('') + (P.any.length ? '<div class="r105-row"><i>Any time</i><div class="r105-t">' + P.any.map(function (x) { return '<button type="button" class="r106-chip" data-r106="deal" data-k="' + esc(x.key) + '" title="' + esc(x.why) + '">' + esc(x.name) + '</button>'; }).join('') + '</div></div>' : '');
    shell('r106Brief', 'Today’s plan', P.n ? P.n + ' deal' + (P.n > 1 ? 's' : '') + ' to call, grouped by their best hour' : 'No calls planned', '<div class="r105-list">' + (rows || '<p class="r100-empty">No follow-ups due today.</p>') + '</div><p class="r106-note">' + [od ? od + ' overdue task' + (od > 1 ? 's' : '') : '', tk ? tk + ' ticket' + (tk > 1 ? 's' : '') + ' due' : '', pace()].filter(Boolean).map(esc).join(' · ') + '</p><div class="r105-act"><button type="button" class="r105-b p" data-r106="queue">Start call queue</button><button type="button" class="r105-b" data-r106="next">Do next</button><button type="button" class="r105-b" data-r106="weekv">Week plan</button></div>');
  }

  // ---------------------------------------------------------------- PDF export of a report (no library: a small plain-text PDF)
  function pdfOf(text) {
    var W = 595, H = 842, M = 42, LH = 13, per = Math.floor((H - 2 * M) / LH), wrap = [], seen = 0;
    String(text).replace(/\r/g, '').split('\n').forEach(function (ln) { ln = ln.replace(/[^\x20-\x7E -ÿ]/g, function (c) { return c === '–' || c === '—' ? '-' : c === '’' || c === '‘' ? "'" : c === '“' || c === '”' ? '"' : '?'; }); while (ln.length > 92) { var cut = ln.lastIndexOf(' ', 92); if (cut < 40) cut = 92; wrap.push(ln.slice(0, cut)); ln = ln.slice(cut).replace(/^ /, ''); } wrap.push(ln); });
    var pages = []; for (var i = 0; i < wrap.length; i += per) pages.push(wrap.slice(i, i + per)); if (!pages.length) pages.push(['']);
    var objs = [], add = function (s) { objs.push(s); return objs.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>'); add(''); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    var kids = [];
    pages.forEach(function (pg) {
      var st = 'BT /F1 9 Tf ' + LH + ' TL ' + M + ' ' + (H - M) + ' Td ' + pg.map(function (l) { return '(' + l.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)') + ') Tj T*'; }).join(' ') + ' ET';
      var c = add('<< /Length ' + st.length + ' >>\nstream\n' + st + '\nendstream'), p = add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 3 0 R >> >> /Contents ' + c + ' 0 R >>'); kids.push(p + ' 0 R');
    });
    objs[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n', off = []; objs.forEach(function (o, i) { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var x = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + off.map(function (o) { return ('0000000000' + o).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF';
    return new Blob([out], { type: 'application/pdf' });
  }
  function reportText(kind) {
    var w = $('fDay') && $('fDay').contentWindow; if (!w) return '';
    try {
      if (kind === 'day') return (w.document.getElementById('reportPreview') || {}).textContent || '';
      var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1;
      return w.eval('(function(){var o=[periodMode,periodY,periodM];periodMode=' + JSON.stringify(kind) + ';periodY=' + y + ';periodM=' + m + ';try{return periodReportText()}finally{periodMode=o[0];periodY=o[1];periodM=o[2]}})()');
    } catch (e) { return ''; }
  }
  function openPdf() {
    shell('r106Pdf', 'Save a report as PDF', 'Pick what to save', '<div class="r105-oc"><button type="button" class="r105-b" data-r106="pdf" data-w="day">Day End on screen</button><button type="button" class="r105-b" data-r106="pdf" data-w="month">This month</button><button type="button" class="r105-b" data-r106="pdf" data-w="year">This year</button><button type="button" class="r105-b" data-r106="pdf" data-w="all">All days</button></div><p class="r106-note">The PDF holds the same text as the report you copy. Nothing is sent anywhere.</p>');
  }
  function savePdf(kind) {
    var tx = reportText(kind); if (!tx || !String(tx).trim()) return toast('That report is empty');
    var b = pdfOf(tx), u = URL.createObjectURL(b), a = D.createElement('a'); a.href = u; a.download = 'day-end-' + kind + '-' + today() + '.pdf'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); toast('PDF saved');
  }

  // ---------------------------------------------------------------- storage check
  function storageInfo() { var n = 0; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); n += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) {} var snaps = 0; try { snaps = ((localStorage.getItem('hub_snaps') || '').length) * 2; } catch (e) {} return { bytes: n, pct: Math.min(100, Math.round(n / (5 * 1024 * 1024) * 100)), snaps: snaps }; }
  function mb(b) { return (b / 1048576).toFixed(1) + ' MB'; }
  function trimSnaps() { try { var L = JSON.parse(localStorage.getItem('hub_snaps') || '[]'); if (L.length > 1) { localStorage.setItem('hub_snaps', JSON.stringify(L.slice(0, 1))); return L.length - 1; } } catch (e) {} return 0; }
  function storageNudge() { try { var s = storageInfo(); if (s.pct < 70 || !window.hubKit) return; var z = jg('hub_r105_nz', {}) || {}; if (z.stor === today()) return; z.stor = today(); localStorage.setItem('hub_r105_nz', JSON.stringify(z)); window.hubKit.notice({ id: 'r106stor', html: 'Browser storage is <b>' + s.pct + '%</b> full (' + mb(s.bytes) + '). Old restore points take ' + mb(s.snaps) + '.', buttons: [{ label: 'Keep newest restore point only', primary: true, fn: function () { toast('Removed ' + trimSnaps() + ' older restore point(s)'); } }, { label: 'Later' }] }); } catch (e) {} }

  // ---------------------------------------------------------------- briefing nudge (once a day, working days)
  function briefNudge() {
    try {
      if (D.hidden || !window.hubHR || !window.hubKit || !(R5().cfg && R5().cfg().on)) return; var t = today(); if (off(t) || !window.hubHR.isWork(t)) return;
      var z = jg('hub_r105_nz', {}) || {}; if (z.brief === t) return; var sf = window.hubHR.shiftOf(t) || {}, q = String(sf.s || '').split(':'), n = new Date(), nm = n.getHours() * 60 + n.getMinutes(), e = String(sf.e || '').split(':'); if (q.length < 2 || nm < (+q[0]) * 60 + (+q[1]) - 15) return; if (e.length > 1 && nm >= (+e[0]) * 60 + (+e[1])) return;
      z.brief = t; localStorage.setItem('hub_r105_nz', JSON.stringify(z)); var P = briefPlan(); window.hubKit.notice({ id: 'r106brief', html: 'Today: <b>' + P.n + '</b> deal' + (P.n === 1 ? '' : 's') + ' to call' + (P.hours.length ? ', first at <b>' + esc(slotLabel(P.hours[0])) + '</b>' : ''), buttons: [{ label: 'Open plan', primary: true, fn: openBrief }, { label: 'Later' }] });
    } catch (e) {}
  }
  setTimeout(briefNudge, 22000); setInterval(briefNudge, 300000); setTimeout(storageNudge, 30000);

  // ---------------------------------------------------------------- select mode on deal cards: set stage / follow-up for several at once
  var sel = {}, bar = null;
  function selKeys() { return Object.keys(sel); }
  function paintSel() {
    Array.prototype.forEach.call(D.querySelectorAll('#dealsView .cm-pc[data-key]'), function (c) { c.classList.toggle('r106-picked', !!sel[c.getAttribute('data-key')]); });
    if (!bar) return; var n = selKeys().length; bar.querySelector('b').textContent = n + ' selected';
  }
  function selOn() {
    window.__r106sel = true; D.body.classList.add('r106-selmode');
    if (!bar) { bar = D.createElement('div'); bar.id = 'r106Bar'; bar.innerHTML = '<b>0 selected</b><select data-r106s="stage"><option value="">Set stage…</option>' + STG.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select><label>Follow-up <input type="date" data-r106s="follow"></label><button type="button" data-r106="selall">All shown</button><button type="button" data-r106="seldone">Done</button>'; D.body.appendChild(bar); }
    paintSel();
  }
  function selOff() { window.__r106sel = false; D.body.classList.remove('r106-selmode'); sel = {}; if (bar) { bar.remove(); bar = null; } paintSel(); }
  function applySel(kind, v) {
    var keys = selKeys(); if (!keys.length || !v) return toast('Select deals first'); guard('Bulk edit on deal cards'); var H = window.hubDeals, old = {};
    keys.forEach(function (k) { old[k] = kind === 'stage' ? H.placeOf(k) : H.followOf(k); if (kind === 'stage') H.appStage(k, v, Date.now(), true); else H.setFollow(k, v, true); });
    try { window.hubKit.undo(keys.length + ' deal' + (keys.length > 1 ? 's' : '') + (kind === 'stage' ? ' set to ' + v : ' follow-up ' + v), function () { keys.forEach(function (k) { if (kind === 'stage') H.setPlace(k, old[k], true); else H.setFollow(k, old[k], true); }); try { H.setPlace(keys[0], H.placeOf(keys[0]), false); } catch (e) {} }); } catch (e) { toast('Done'); }
    try { H.setPlace(keys[0], H.placeOf(keys[0]), false); } catch (e) {}   // redraw once
    sel = {}; paintSel();
  }
  function addSelBtn() {
    var v = $('dealsView'); if (!v || v.style.display === 'none' || !v.querySelector('.cm-pc[data-key]') || $('r106SelBtn') && $('r106SelBtn').isConnected) return;
    var b = D.createElement('button'); b.type = 'button'; b.id = 'r106SelBtn'; b.textContent = '☑ Select'; b.setAttribute('data-r106', 'selon'); b.title = 'Pick several deal cards to set their stage or follow-up date together'; (v.querySelector('.tc-tools') || v).appendChild(b);
  }
  setInterval(function () { if (!D.hidden) { addSelBtn(); if (window.__r106sel) paintSel(); } }, 1200);

  // ---------------------------------------------------------------- clicks
  window.addEventListener('click', function (e) {   // on window (capture): before the deal record's own handler
    if (!window.__r106sel || !e.target.closest) return; var card = e.target.closest('#dealsView .cm-pc[data-key]'); if (!card || e.target.closest('#r106Bar')) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); var k = card.getAttribute('data-key'); if (sel[k]) delete sel[k]; else sel[k] = 1; paintSel();
  }, true);
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r106]'); if (!b) return; var a = b.getAttribute('data-r106'); e.preventDefault(); e.stopPropagation();
    if (a === 'close') close();
    else if (a === 'deal') goDeal(b.getAttribute('data-k'));
    else if (a === 'task') { close(); try { window.hubShow('tasks'); } catch (er) {} } else if (a === 'ticket') { close(); try { window.hubShow('tickets'); } catch (er) {} }
    else if (a === 'wk') { var dd = +b.getAttribute('data-d'); weekOff = dd === 0 ? 0 : weekOff + dd; openWeek(); }
    else if (a === 'queue') { close(); try { R5().queue(); } catch (er) {} } else if (a === 'next') { close(); try { R5().next(); } catch (er) {} } else if (a === 'weekv') openWeek();
    else if (a === 'pdf') savePdf(b.getAttribute('data-w'));
    else if (a === 'unmerge') { var H = jg('hub_r106_merges', []), h = H[+b.getAttribute('data-i')]; if (h) { guard('Unmerge deals'); window.hubDeals.unmerge(h.from); toast('Unmerged ' + h.fromName); openMerges(); } }
    else if (a === 'selon') selOn(); else if (a === 'seldone') selOff();
    else if (a === 'selall') { Array.prototype.forEach.call(D.querySelectorAll('#dealsView .cm-pc[data-key]'), function (c) { sel[c.getAttribute('data-key')] = 1; }); paintSel(); }
    else if (a === 'trim') { toast('Removed ' + trimSnaps() + ' older restore point(s)'); cardRefresh(); }
  }, true);
  D.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.getAttribute) return;
    if (el.hasAttribute('data-r106s')) { var kind = el.getAttribute('data-r106s'); applySel(kind, el.value); el.value = ''; return; }
    if (el.hasAttribute('data-r106live')) { try { R5().setCfg({ live: +el.value }); } catch (er) {} openLive(); return; }
    var fu = el.getAttribute('data-r106fu'); if (fu != null && el.value) { try { window.hubDeals.setFollow(fu, el.value); toast('Follow-up set to ' + el.value); } catch (er) {} if (ov && ov.id === 'r106Week') openWeek(); else if (ov && ov.id === 'r106Live') openLive(); return; }
    var mv = el.getAttribute('data-r106mv'); if (mv && el.value) { var n = R5().moveTasks ? R5().moveTasks([mv], el.value, 'Move task') : 0; toast(n ? 'Moved to ' + el.value : 'Could not move'); openWeek(); }
  }, true);
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (ov) { e.stopImmediatePropagation(); close(); } else if (window.__r106sel) { e.stopImmediatePropagation(); selOff(); } } }, true);

  // ---------------------------------------------------------------- Settings card (storage) + Tools menu
  function cardHtml() { var s = storageInfo(); return '<h5>Storage</h5><p class="st6-d">This browser keeps your data on the device. Used: <b>' + mb(s.bytes) + '</b> of about 5 MB (' + s.pct + '%). Restore points take ' + mb(s.snaps) + '.</p><div class="r101-days"><button type="button" data-r106="trim">Keep only the newest restore point</button></div>'; }
  function cardRefresh() { var c = $('r106Card'); if (c) c.innerHTML = cardHtml(); }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r106Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r106Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  setInterval(function () { if (!D.hidden) place(); }, 1500);
  // ---------------------------------------------------------------- Round 115: data protection + install (Settings card)
  function mbs(b) { return (b / 1048576).toFixed(1) + ' MB'; }
  async function paint115() {
    var c = $('r115Card'); if (!c || !window.hubStorage) return; var i = await window.hubStorage.info(), when = function (t) { try { return new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
    var prot = !i.supported ? 'not supported by this browser' : i.persisted ? 'yes – the browser will not clear it when space runs low' : 'not yet – ' + (i.standalone ? 'the browser has not granted it' : 'installing the app as an icon usually grants it');
    var inst = i.standalone ? 'Installed – this is running as an app.' : i.canInstall ? '<button type="button" class="st6-b p" data-r106="rinstall">Install app</button>' : i.ios ? 'On iPhone: tap Share, then “Add to Home Screen”.' : 'Use the browser menu → Install app / Add to Home Screen.';
    c.innerHTML = '<h5>Data protection &amp; app</h5><p class="st6-d">Protected from clearing: <b>' + esc(prot) + '</b>. Used: ' + mbs(i.usage) + (i.quota ? ' of ' + mbs(i.quota) : '') + '.</p><p class="st6-d">Second copy on this device: ' + (i.latest ? '<b>' + esc(when(i.latest.at)) + '</b> (' + i.latest.entries + ' entries)' + (i.best ? ', fullest ' + i.best.entries + ' entries' : '') : 'not made yet') + '. If the browser ever clears this app’s storage, the app restores it from there by itself.</p>' +
      '<div class="r101-days">' + (i.supported && !i.persisted ? '<button type="button" data-r106="rpersist">Ask the browser to protect it</button>' : '') + (i.latest ? '<button type="button" data-r106="rrestore">Restore from the second copy</button>' : '') + '<button type="button" data-r106="rcopy">Make a copy now</button></div><p class="st6-d">' + inst + '</p>';
  }
  function place115() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r115Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r115Card'; c.className = 'r86-card r88-card'; cards.appendChild(c); paint115(); }
  var t115 = 0; setInterval(function () { if (D.hidden) return; place115(); if (++t115 % 3 === 0) paint115(); }, 1500);
  D.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-r106^="r"]'); if (!b) return; var a = b.getAttribute('data-r106'); if (['rinstall', 'rpersist', 'rrestore', 'rcopy'].indexOf(a) < 0 || !window.hubStorage) return; e.preventDefault(); e.stopPropagation();
    if (a === 'rinstall') { var r = await window.hubStorage.install(); toast(r.ok ? 'Installing…' : 'Not installed (' + (r.why || 'cancelled') + ')'); }
    else if (a === 'rpersist') { await window.hubStorage.persist(); toast('Asked the browser'); }
    else if (a === 'rcopy') { var ok = await window.hubStorage.mirror(true); toast(ok ? 'Second copy updated' : 'Nothing to copy yet'); }
    else if (a === 'rrestore') { if (!confirm('Restore all data from the second copy on this device?\n\nThis replaces what is saved now (a restore point is taken first).')) return; guard('Restore from the second copy'); var rr = await window.hubStorage.restore(); if (rr.ok) { toast('Restored – reloading'); setTimeout(function () { location.reload(); }, 600); } else toast('No second copy found'); }
    paint115();
  }, true);
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Today’s plan', icon: '☀', fn: openBrief }, { label: 'Week plan', icon: '▦', fn: function () { weekOff = 0; openWeek(); } }, { label: 'Going Live tracker', icon: '⚑', fn: openLive }, { label: 'Week review', icon: '✓', fn: openReview }, { label: 'Merge history', icon: '⧉', fn: openMerges }, { label: 'Save report as PDF', icon: '⇩', fn: openPdf });
  window.hubR106 = { brief: openBrief, week: openWeek, live: openLive, review: openReview, merges: openMerges, pdf: openPdf, pdfOf: pdfOf, slowLive: slowLive, liveList: liveList, storage: storageInfo, briefPlan: briefPlan, briefNudge: briefNudge, selOn: selOn, selOff: selOff, close: close, pace: pace };
})();
