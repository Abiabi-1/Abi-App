// ===== Round 105: Do next + Call queue, call-back suggestion, wrap-up / clock / weekly-hours nudges, duplicate finder that merges =====
(function () {
  'use strict';
  if (window.__r105) return; window.__r105 = true;
  var D = document, $ = function (i) { return D.getElementById(i); }, CLOSED = ['Closed Won All', 'Closed Lost All', 'Churn'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function js(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  function off(k) { try { return !!(window.hubOff && window.hubOff.isOff(k)); } catch (e) { return false; } }
  function cfg() { var c = jg('hub_r105_cfg', {}) || {}; return { on: c.on !== false, wd: c.wd == null ? 4 : c.wd, nodup: c.nodup || [], snz: c.snz || {}, live: c.live || 7, auto: c.auto !== false }; }
  function setCfg(p) { var c = Object.assign(cfg(), p); js('hub_r105_cfg', c); }
  function mins(t) { var q = String(t || '').split(':'); return q.length < 2 ? null : (+q[0]) * 60 + (+q[1]); }
  // Round 106: snooze (hide an item until a later working day) and moving tasks to any day
  function addWork(n) { var d = new Date(); d.setHours(12, 0, 0, 0); var left = n; while (left > 0) { d.setDate(d.getDate() + 1); if (!off(ymd(d))) left--; } return ymd(d); }
  function snoozed(k, id) { var u = cfg().snz[k + '|' + id]; return !!u && u > today(); }
  function snooze(k, id, days) { var z = cfg().snz, t = today(); Object.keys(z).forEach(function (q) { if (z[q] <= t) delete z[q]; }); z[k + '|' + id] = addWork(days); setCfg({ snz: z }); }
  function moveTasks(ids, date, label) {
    if (!ids.length || !date) return 0; try { window.hubSafety && window.hubSafety.guard(label || 'Move tasks'); } catch (e) {}
    var n = 0; ids.forEach(function (id) { try { if (window.hubTasksPatch(id, { due: date, edited: true })) n++; } catch (e) {} }); return n;
  }
  function dealOf(key) { try { return window.hubDeals.deals().list.filter(function (d) { return d.key === key; })[0] || null; } catch (e) { return null; } }
  function goDeal(key) { close(); try { window.hubShow('dealboard'); } catch (e) {} setTimeout(function () { try { window.hubDeals.open(key); } catch (e) {} }, 350); }

  // ---------------------------------------------------------------- overlay shell (same look as the Achievements page)
  var ov = null, mode = '', Q = null;
  function close() { if (ov) { ov.remove(); ov = null; } }
  function shell(id, title, sub, body) {
    if (!ov || ov.id !== id) { close(); ov = D.createElement('div'); ov.id = id; ov.className = 'r100-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title); ov.innerHTML = '<div class="r100-pg"></div>'; D.body.appendChild(ov); }
    ov.querySelector('.r100-pg').innerHTML = '<header><button type="button" class="r100-x" data-r105="close" aria-label="Close">✕</button><div><h2>' + esc(title) + '</h2><p>' + esc(sub) + '</p></div></header>' + body;
  }

  // ---------------------------------------------------------------- 6. Do next
  function nextList() {
    var t = today(), out = [], tasks = [], tk = []; try { tasks = window.hubTasksOpenList(false); } catch (e) {} tk = (jg('tickets_v1', {}) || {}).tickets || [];
    tasks.filter(function (x) { return x.due && x.due < t; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }).forEach(function (x) { out.push({ k: 'task', id: x.id, kind: 'Overdue task', title: x.title, sub: x.due }); });
    tasks.filter(function (x) { return x.due === t; }).sort(function (a, b) { return (a.time || '99') < (b.time || '99') ? -1 : 1; }).forEach(function (x) { out.push({ k: 'task', id: x.id, kind: 'Today', title: x.title, sub: x.time || 'today' }); });
    tk.filter(function (x) { return x && !x.closed && x.due && x.due <= t; }).forEach(function (x) { out.push({ k: 'ticket', id: x.id, kind: 'Ticket', title: '#' + x.no + ' ' + x.subject, sub: x.due < t ? 'overdue' : 'due today' }); });
    var L = []; try { L = window.hubDeals.deals().list; } catch (e) {} var open = L.filter(function (d) { return CLOSED.indexOf(d.stage || '') < 0; }), stuckN = +jg('hub_stuck_days', 7) || 7;
    open.filter(function (d) { return d.meta && d.meta.follow && d.meta.follow <= t; }).sort(function (a, b) { return a.meta.follow < b.meta.follow ? -1 : 1; }).forEach(function (d) { out.push({ k: 'deal', id: d.key, kind: 'Follow-up', title: d.name || '(no name)', sub: d.meta.follow }); });
    open.filter(function (d) { return !d.stage; }).slice(0, 6).forEach(function (d) { out.push({ k: 'deal', id: d.key, kind: 'No stage', title: d.name || '(no name)', sub: 'set a stage' }); });
    open.filter(function (d) { return d.stage && !(d.links || []).length; }).slice(0, 6).forEach(function (d) { out.push({ k: 'deal', id: d.key, kind: 'No HubSpot link', title: d.name || '(no name)', sub: d.stage }); });
    open.filter(function (d) { return d.ts && (Date.now() - d.ts) / 864e5 >= stuckN; }).sort(function (a, b) { return a.ts - b.ts; }).slice(0, 5).forEach(function (d) { out.push({ k: 'deal', id: d.key, kind: 'Stuck deal', title: d.name || '(no name)', sub: Math.floor((Date.now() - d.ts) / 864e5) + ' days quiet' }); });
    try { if (window.hubR106) window.hubR106.slowLive().forEach(function (d) { out.push({ k: 'deal', id: d.key, kind: 'Slow go-live', title: d.name || '(no name)', sub: d.days + ' days since Going Live' }); }); } catch (e) {}
    var seen = {}; return out.filter(function (x) { var q = x.k + x.id + x.kind; if (seen[q]) return false; seen[q] = 1; return !snoozed(x.k, x.id); }).slice(0, 25);
  }
  function openNext() {
    var L = nextList();
    shell('r105Next', 'Do next', L.length ? L.length + ' things, most urgent first' : 'Nothing waiting', '<div class="r105-list">' + (L.map(function (x, i) { return '<div class="r105-row" data-i="' + i + '"><i>' + esc(x.kind) + '</i><button type="button" class="r105-t" data-r105="go" data-i="' + i + '"><b>' + esc(x.title) + '</b><small>' + esc(x.sub) + '</small></button>' + (x.k === 'task' ? '<button type="button" class="r105-b" data-r105="done" data-i="' + i + '">Done</button><label class="r105-mv" title="Move to another day">Move <input type="date" data-r105m="' + i + '"></label>' : '') + '<button type="button" class="r105-b" data-r105="snz" data-d="1" data-i="' + i + '">Not today</button><button type="button" class="r105-b" data-r105="snz" data-d="2" data-i="' + i + '">+2 days</button>' + '</div>'; }).join('') || '<p class="r100-empty">All clear.</p>') + '</div><div class="r105-act"><button type="button" class="r105-b p" data-r105="queue">Start call queue</button><label class="r105-mv">Move all overdue to <input type="date" data-r105m="overdue"></label></div>');
    mode = 'next'; ov.__L = L;
  }

  // ---------------------------------------------------------------- 7. Call queue
  function buildQueue() {
    var t = today(), seen = {}, q = [], tasks = []; try { tasks = window.hubTasksOpenList(false); } catch (e) {}
    tasks.filter(function (x) { return x.due && x.due <= t && !snoozed('task', x.id); }).forEach(function (x) { var d = null; try { d = window.hubCalls.dealForTask(x); } catch (e) {} if (!d || !d.key || seen[d.key]) return; seen[d.key] = 1; q.push({ key: d.key, name: d.name || (x.src && x.src.deal) || x.title, task: x.id, why: 'Task due ' + x.due }); });
    try { window.hubDeals.deals().list.filter(function (d) { return CLOSED.indexOf(d.stage || '') < 0 && d.meta && d.meta.follow && d.meta.follow <= t && !seen[d.key] && !snoozed('deal', d.key); }).forEach(function (d) { seen[d.key] = 1; q.push({ key: d.key, name: d.name || '(no name)', why: 'Follow-up ' + d.meta.follow }); }); } catch (e) {}
    q.forEach(function (c) { var p = null; try { p = window.hubCalls.profile(c.key); c.fit = window.hubCalls.fit(p); c.best = window.hubCalls.best(p); } catch (e) {} c.fit = c.fit || 0; });
    q.sort(function (a, b) { return b.fit - a.fit; }); return q;
  }
  function paintQueue() {
    var c = Q.L[Q.i], n = Q.L.length;
    if (!c) { shell('r105Queue', 'Call queue', 'Finished', '<p class="r100-empty">Queue finished – ' + Q.done + ' of ' + n + ' handled.</p><div class="r105-act"><button type="button" class="r105-b" data-r105="close">Close</button></div>'); return; }
    var d = dealOf(c.key) || {}, OUTS = (window.hubCalls && window.hubCalls.OUTS) || [], bt = c.best ? window.hubCalls.slotLabel(c.best.h) : '';
    shell('r105Queue', 'Call queue', (Q.i + 1) + ' of ' + n, '<div class="r105-card"><b>' + esc(c.name) + '</b><small>' + esc([d.stage, c.why].filter(Boolean).join(' · ')) + '</small>' + (d.lastTxt ? '<p>' + esc(String(d.lastTxt).slice(0, 220)) + '</p>' : '') + '<small class="r105-fit">' + (bt ? 'Best time to call: ' + esc(bt) + (c.fit === 2 ? ' · now is a good time' : '') : 'No call history yet') + '</small></div>' +
      '<div class="r105-oc">' + OUTS.map(function (o) { return '<button type="button" class="r105-b" data-r105="oc" data-o="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="r105-act">' + (c.task ? '<button type="button" class="r105-b" data-r105="qdone">Done task</button>' : '') + '<button type="button" class="r105-b" data-r105="skip">Skip</button><button type="button" class="r105-b" data-r105="qsnz">Not today</button><button type="button" class="r105-b" data-r105="qopen">Open deal</button></div>');
  }
  function startQueue() { var L = buildQueue(); if (!L.length) { toast('No follow-ups due today'); return; } Q = { L: L, i: 0, done: 0 }; mode = 'queue'; paintQueue(); }

  // ---------------------------------------------------------------- 2. call-back suggestion after an unanswered call
  D.addEventListener('hubcalls', function (e) {
    try {
      var det = e.detail || {}; if (!cfg().on || ['No answer', 'Busy', 'Voicemail', 'Call back'].indexOf(det.oc) < 0 || !det.key) return;
      var d = window.hubCalls.dealByKey(det.key) || {}, nm = d.name || 'this deal', nt = null, hr = 10, date = '';
      try { nt = window.hubCalls.nextTry(window.hubCalls.profile(det.key)); } catch (x) {}
      if (nt) { hr = nt.h; date = nt.date; } else { var k = new Date(Date.now() + 864e5), g = 0; while (off(ymd(k)) && g++ < 8) k.setDate(k.getDate() + 1); date = ymd(k); }
      var lab = nt ? nt.day + ' ' + nt.label : date + ' ' + (hr % 12 || 12) + (hr >= 12 ? ' PM' : ' AM');
      window.hubKit.notice({ id: 'r105cb', html: 'Call back <b>' + esc(nm) + '</b> ' + esc(lab) + '?', buttons: [{ label: 'Add task', primary: true, fn: function () { var num = ((d.links || [])[0]) || ''; window.hubTasksAdd({ id: 'r105-' + det.key + '-' + date, title: 'Call back – ' + nm, due: date, time: pad(hr) + ':00', src: { deal: nm, number: num }, priority: 'normal' }); toast('Call-back task added'); } }, { label: 'No' }] });
      setTimeout(function () { try { window.hubKit.noticeClose('r105cb'); } catch (x) {} }, 20000);
    } catch (x) {}
  });

  // ---------------------------------------------------------------- 12 / 13 / 14: end-of-day wrap-up, clock suggestions, weekly hours
  function once(id, scope) { var z = jg('hub_r105_nz', {}) || {}; if (z[id] === scope) return false; z[id] = scope; js('hub_r105_nz', z); return true; }
  function entriesToday(t) { var n = 0; try { var h = ((jg('dayEndReport_v6', {}) || {}).days || {})[t]; h = (h && h.hours) || {}; Object.keys(h).forEach(function (k) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (s) { n += ((h[k] || {})[s] || []).length; }); }); } catch (e) {} return n; }
  function nudges() {
    try {
      if (!cfg().on || D.hidden || !window.hubHR || !window.hubKit || !window.hubKit.notice) return;
      var H = window.hubHR, t = today(), now = new Date(), nm = now.getHours() * 60 + now.getMinutes(); if (off(t) || !H.isWork(t)) return;
      var sf = H.shiftOf(t) || {}, sM = mins(sf.s), eM = mins(sf.e), c = H.calc(t);
      // 13: not clocked in 20 minutes after the shift start
      if (sM != null && nm >= sM + 20 && (eM == null || nm < eM) && !c.n && once('clk', t)) { window.hubKit.notice({ id: 'r105clk', html: 'You have not clocked in today. Add <b>' + esc(sf.s) + '</b>?', buttons: [{ label: 'Add ' + sf.s, primary: true, fn: function () { H.fillShift([t], true); toast('Clocked in at ' + sf.s); } }, { label: 'Later' }] }); return; }
      var gone = H.forgotten(10); if (gone.length && once('gone', t) && (eM == null || nm >= (sM || 0))) { window.hubKit.notice({ id: 'r105gone', html: '<b>' + gone.length + '</b> working day' + (gone.length > 1 ? 's have' : ' has') + ' no clock times.', buttons: [{ label: 'Fill with shift times', primary: true, fn: function () { var n = H.fillShift(gone); toast('Filled ' + n + ' day' + (n === 1 ? '' : 's') + ' (you can edit each one)'); } }, { label: 'Choose in HR', fn: function () { H.open('att'); } }, { label: 'Later' }] }); return; }
      if (eM != null && nm >= eM) {
        // 14: weekly hours on the chosen day (default Thursday), once per week
        var wk = H.weekKeys(t), w0 = wk[0];
        if (now.getDay() === cfg().wd && once('wk', w0)) { var worked = 0, pres = 0, miss = 0; wk.forEach(function (k) { if (k > t) return; var cc = H.calc(k); worked += cc.worked; if (cc.n) pres++; else if (H.isWork(k) && !off(k)) miss++; }); window.hubKit.notice({ id: 'r105wk', html: 'This week: <b>' + H.time.dur(worked, true) + '</b> worked · ' + pres + ' day' + (pres === 1 ? '' : 's') + ' present' + (miss ? ' · <b>' + miss + '</b> without times' : ''), buttons: [{ label: 'Week review', primary: true, fn: function () { if (window.hubR106) window.hubR106.review(); } }, { label: 'Open HR', fn: function () { H.open('att'); } }].concat(miss ? [{ label: 'Fill missing', fn: function () { toast('Filled ' + H.fillShift(H.forgotten(10)) + ' days'); } }] : []).concat([{ label: 'OK' }]) }); return; }
        // 12: end-of-day wrap-up
        if (once('wrap', t)) {
          var won = 0, fu = 0, sent = !!(jg('hub_r86_sent_v1', {}) || {})[t], tm = ymd(new Date(Date.now() + 864e5)); try { won = window.hubLib.won(t, t).length; fu = window.hubTasksOpenList(false).filter(function (x) { return x.due && x.due <= tm; }).length; } catch (e) {}
          window.hubKit.notice({ id: 'r105wrap', html: 'Wrap-up: <b>' + entriesToday(t) + '</b> entries · <b>' + won + '</b> won · <b>' + fu + '</b> follow-ups for tomorrow' + (c.open ? ' · <b>not clocked out</b>' : '') + (sent ? '' : ' · Day End not sent'), buttons: [{ label: 'Open Day End', primary: true, fn: function () { window.hubShow('day'); } }].concat(c.open ? [{ label: 'Clock out', fn: function () { H.openClock(); } }] : []).concat([{ label: 'OK' }]) });
        }
      }
    } catch (e) {}
  }
  setTimeout(nudges, 20000); setInterval(nudges, 300000);

  // ---------------------------------------------------------------- 16. duplicate finder (Round 116: finds the same link in any format, the same name ignoring capitals / accents / punctuation, and similar names; merge that survives the privacy clean-up)
  var NOISE = { the: 1, and: 1, co: 1, company: 1, ltd: 1, limited: 1, pvt: 1, private: 1, inc: 1, llc: 1, pte: 1, plc: 1, corp: 1, corporation: 1 };
  function norm(n) { var t = String(n || '').toLowerCase(); try { t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {} var raw = t.replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim(), kept = raw.split(' ').filter(function (w) { return !NOISE[w]; }).join(' '); return kept || raw; }   // Round 124: "The Blue Cafe Pvt Ltd" and "Blue Cafe" are the same name
  function lev1(a, b) { if (a === b) return true; if (Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length === b.length) { i++; j++; } else if (a.length > b.length) i++; else j++; } return d + (a.length - i) + (b.length - j) <= 1; }
  function swap1(a, b) { if (a.length !== b.length) return false; for (var i = 0; i < a.length - 1; i++) if (a[i] !== b[i]) return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); return false; }   // two neighbouring letters swapped
  function lev2(a, b) { if (Math.abs(a.length - b.length) > 2) return false; var p = [], c, i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length] <= 2; }
  function nums(x) { return x.split(' ').filter(function (w) { return /\d/.test(w); }).join(' '); }
  function similar(x, y) {   // x, y are normalised, different
    if (x.length < 5 || y.length < 5) return false;
    if (nums(x) !== nums(y)) return false;                                                                    // "cafe 2" and "cafe 3" are two shops, not a typo
    if (y.indexOf(x + ' ') === 0 || x.indexOf(y + ' ') === 0) return true;                                   // "sunrise hotel" starts "sunrise hotel and resort"
    var tx = x.split(' '), ty = y.split(' '), wx = tx.slice().sort().join(' '), wy = ty.slice().sort().join(' '); if (wx === wy) return true;   // same words, other order
    var sh = tx.length <= ty.length ? tx : ty, lg = sh === tx ? ty : tx; if (sh.length >= 2 && sh.every(function (w) { return lg.indexOf(w) >= 0; })) return true;   // every word of the shorter name is in the longer one
    var m = Math.min(x.length, y.length); return (m >= 6 && (lev1(x, y) || swap1(x, y))) || (m >= 14 && lev2(x, y));   // one letter off / two letters swapped / two off in a long name
  }
  function safeIds() { var a = cfg().nodup || []; return a.map(function (x) { return typeof x === 'string' ? x : (x && x.id) || ''; }); }
  // Round 162: the finder ignores the source tag ([SIGNUP] / [WEBSITE] / [VISIT] ...), never chains groups, is fast, keeps the most recent deal and can merge the obvious ones by itself
  function stripTag(n) { return String(n == null ? '' : n).replace(/^\s*[\[\(]\s*[A-Za-z][A-Za-z ]{0,20}\s*[\]\)]\s*/, '').replace(/^\s*[A-Za-z]{3,12}\]\s*/, ''); }
  function tagOf(n) { var m = String(n == null ? '' : n).match(/^\s*[\[\(]?\s*([A-Za-z][A-Za-z ]{0,20}?)\s*[\]\)]/); return m ? m[1].toLowerCase() : ''; }
  function linkName(n) { return /^\s*(?:https?:\/\/|www\.)\S+\s*$/i.test(String(n || '')); }
  function lastAct(d) { var t = 0; (d.entries || []).forEach(function (e) { if ((e.ts || 0) > t) t = e.ts; }); return t || d.ts || 0; }
  function keeperSort(a) { return a.sort(function (p, q) { return ((q.entries || []).length ? 1 : 0) - ((p.entries || []).length ? 1 : 0) || lastAct(q) - lastAct(p) || ((q.links || []).length ? 1 : 0) - ((p.links || []).length ? 1 : 0); }); }
  function dupGroups() {
    var L = []; try { L = window.hubDeals.deals().list; } catch (e) {} var skip = safeIds(), n = L.length, par = [], sz = [], soft = [], why = {};
    for (var i0 = 0; i0 < n; i0++) { par[i0] = i0; sz[i0] = 1; soft[i0] = false; }
    function find(x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }
    function uni(a, b, r, isSoft, cap) { a = find(a); b = find(b); if (a === b) return; if (cap && sz[a] + sz[b] > cap) return; par[b] = a; sz[a] += sz[b]; soft[a] = soft[a] || soft[b] || !!isSoft; var w = Math.min(why[a] == null ? 9 : why[a], why[b] == null ? 9 : why[b], r); why[a] = w; }   // r: 0 link, 1 same name, 2 similar
    var S = L.map(function (d) { return linkName(d.name) ? '' : norm(stripTag(d.name)); }), F = L.map(function (d, i) { return S[i].length >= 3 ? tagOf(d.name) + '|' + S[i] : ''; });
    var byL = {}, byF = {}, byS = {};
    L.forEach(function (d, i) { (d.links || []).forEach(function (l) { var id = String((window.hubLink && window.hubLink.key ? window.hubLink.key(l) : l) || l).toLowerCase(); (byL[id] = byL[id] || []).push(i); }); if (F[i]) (byF[F[i]] = byF[F[i]] || []).push(i); if (S[i].length >= 4) (byS[S[i]] = byS[S[i]] || []).push(i); });
    Object.keys(byL).forEach(function (k) { byL[k].forEach(function (x) { uni(byL[k][0], x, 0, false); }); });
    Object.keys(byF).forEach(function (k) { byF[k].forEach(function (x) { uni(byF[k][0], x, 1, false); }); });
    Object.keys(byS).forEach(function (k) { byS[k].forEach(function (x) { uni(byS[k][0], x, 1, true); }); });   // same name, other tag: ask the owner
    // similar names: only candidate pairs (shared word or shared start), and a group never grows past 4 deals
    var names = Object.keys(byS).filter(function (k) { return k.length >= 5; }), W = {}, P = {}, seen = {};
    names.forEach(function (k, ni) { k.split(' ').forEach(function (w) { if (w.length >= 4) (W[w] = W[w] || []).push(ni); }); var p4 = k.slice(0, 4); (P[p4] = P[p4] || []).push(ni); });
    [W, P].forEach(function (M) { Object.keys(M).forEach(function (k) { var a = M[k]; if (a.length < 2 || a.length > 60) return; for (var x = 0; x < a.length; x++) for (var y = x + 1; y < a.length; y++) { var key = a[x] * 100003 + a[y]; if (seen[key]) continue; seen[key] = 1; if (similar(names[a[x]], names[a[y]])) uni(byS[names[a[x]]][0], byS[names[a[y]]][0], 2, true, 4); } }); });
    var buckets = {}; for (var i = 0; i < n; i++) { var r = find(i); (buckets[r] = buckets[r] || []).push(i); }
    var gs = []; Object.keys(buckets).forEach(function (r) {
      var ix = buckets[r]; if (ix.length < 2) return; var deals = keeperSort(ix.map(function (i) { return L[i]; })), id = deals.map(function (d) { return d.key; }).sort().join('~'); if (skip.indexOf(id) >= 0) return;
      var rk = why[find(+r)] == null ? 2 : why[find(+r)], obv = !soft[find(+r)] && ix.length <= 6;
      if (obv && rk === 0) { var k0 = S[L.indexOf(deals[0])]; obv = ix.every(function (i) { return !S[i] || !k0 || S[i] === k0 || similar(S[i], k0) || (S[i].length < 5 && k0.length < 5 && S[i] === k0); }); }   // same HubSpot link but two different names: ask
      gs.push({ id: id, label: rk === 0 ? 'Same HubSpot link' : rk === 1 ? 'Same name' : 'Similar name', rank: rk, deals: deals, obvious: obv });
    });
    gs.sort(function (p, q) { return p.rank - q.rank; }); return gs;
  }
  function autoMerge(manual) {
    var c = cfg(); if (!manual && !c.auto) return 0; var G; try { G = dupGroups(); } catch (e) { return 0; }
    var H = []; try { H = JSON.parse(localStorage.getItem('hub_r106_merges') || '[]'); } catch (e) {} var undone = {}; H.forEach(function (h) { if (h.undone) undone[h.from] = 1; });
    var pairs = []; G.forEach(function (g) { if (!g.obvious) return; var keep = g.deals[0]; g.deals.slice(1).forEach(function (d) { if (!undone[d.key]) pairs.push([d.key, keep.key]); }); });
    if (!pairs.length) return 0;
    try { window.hubSafety && window.hubSafety.guard('Merge obvious duplicate deals'); } catch (er) {}
    var m = window.hubDeals.mergeMany(pairs, true); if (!m) return 0; toast('Merged ' + m + ' duplicate deal' + (m > 1 ? 's' : '') + ' into the most recent one');
    try { window.hubKit.undo('Merged ' + m + ' duplicates', function () { pairs.forEach(function (pr) { window.hubDeals.unmerge(pr[0]); }); if (ov && mode === 'dupes') openDupes(); }); } catch (er) {}
    return m;
  }
  setTimeout(function () { try { autoMerge(false); } catch (e) {} }, 25000); setInterval(function () { if (!D.hidden) { try { autoMerge(false); } catch (e) {} } }, 600000);
  var dupSel = {};
  // ---- R280: manual Website -> Signup merge (rows for every [WEBSITE] deal, pick the [SIGNUP] deal, one tap; never automatic)
  function wsScore(w, s) {
    var a = linkName(w.name) ? '' : norm(stripTag(w.name)), b = linkName(s.name) ? '' : norm(stripTag(s.name)), sc = 0;
    try { var la = (w.links || []).map(function (l) { return String((window.hubLink && window.hubLink.key ? window.hubLink.key(l) : l) || l).toLowerCase(); }); (s.links || []).forEach(function (l) { var k = String((window.hubLink && window.hubLink.key ? window.hubLink.key(l) : l) || l).toLowerCase(); if (la.indexOf(k) >= 0) sc = Math.max(sc, 95); }); } catch (e) {}
    if (a && b) { if (a === b) sc = Math.max(sc, 100); else if (similar(a, b)) sc = Math.max(sc, 80); else if (a.split(' ')[0] === b.split(' ')[0] && a.split(' ')[0].length >= 3) sc = Math.max(sc, 55); else if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) sc = Math.max(sc, 50); }
    return sc;
  }
  function wsRows() {
    var L = []; try { L = window.hubDeals.deals().list; } catch (e) {} var W = [], S = [];
    L.forEach(function (d) { var t = tagOf(d.name); if (t === 'website') W.push(d); else if (t === 'signup') S.push(d); });
    return W.map(function (w) { var c = []; S.forEach(function (s) { var x = wsScore(w, s); if (x >= 50) c.push({ d: s, sc: x }); }); c.sort(function (p, q) { return q.sc - p.sc || lastAct(q.d) - lastAct(p.d); }); return { w: w, c: c.slice(0, 6) }; }).sort(function (p, q) { return (q.c.length ? q.c[0].sc : -1) - (p.c.length ? p.c[0].sc : -1); });
  }
  function dInfo(d) { var lid = ''; try { lid = (d.links || [])[0] ? String(window.hubLink.id(d.links[0]) || '').slice(-6) : ''; } catch (e) {} return [d.stage || 'no stage', lid ? 'link …' + lid : 'no link', (d.entries || []).length + ' entries'].join(' · '); }
  function openWs() {
    mode = 'ws'; var R = wsRows(), shown = R.slice(0, 60);
    shell('r105Dup', 'Website → Signup', R.length ? R.length + ' website deal' + (R.length > 1 ? 's' : '') + ' – merge each into its signup deal by hand' : 'No [WEBSITE] deals', '<div class="r105-act"><input type="search" class="r105-q" data-r280q="1" placeholder="Search a name" autocomplete="off"><button type="button" class="r105-b" data-r105="dupes">Duplicate deals</button></div>' + shown.map(function (r, i) {
      var opts = r.c.map(function (x, j) { return '<option value="' + j + '">' + esc(x.d.name + ' – ' + dInfo(x.d)) + '</option>'; }).join('');
      return '<section class="r105-g" data-r280n="' + esc(norm(stripTag(r.w.name)) + ' ' + r.c.map(function (x) { return norm(stripTag(x.d.name)); }).join(' ')) + '"><h3>' + esc(r.w.name || '(no name)') + '</h3><small>' + esc(dInfo(r.w)) + '</small>' + (r.c.length ? '<select class="r105-sel" data-r280s="' + i + '">' + opts + '</select><div class="r105-act"><button type="button" class="r105-b p" data-r105="wsmerge" data-i="' + i + '">Merge into Signup</button></div>' : '<p class="r100-empty">No [SIGNUP] deal found. Search above to pick one.</p>') + '</section>';
    }).join('') + (R.length > shown.length ? '<p class="r100-empty">Showing the best ' + shown.length + ' of ' + R.length + ' – use the search box for the rest.</p>' : '') + mergedHtml());
    ov.__R = shown; ov.__ALL = R;
  }
  function wsSearch(q) {
    q = norm(q); var pg = ov && ov.querySelector('.r100-pg'); if (!pg) return;
    if (q) { var have = {}; [].forEach.call(pg.querySelectorAll('.r105-g[data-r280n]'), function (g) { g.style.display = g.getAttribute('data-r280n').indexOf(q) >= 0 ? '' : 'none'; }); }
    else [].forEach.call(pg.querySelectorAll('.r105-g[data-r280n]'), function (g) { g.style.display = ''; });
    var old = pg.querySelector('.r280x'); if (old) old.remove(); if (!q) return;
    var extra = (ov.__ALL || []).slice(ov.__R.length).filter(function (r) { return (norm(stripTag(r.w.name)) + ' ' + r.c.map(function (x) { return norm(stripTag(x.d.name)); }).join(' ')).indexOf(q) >= 0; }).slice(0, 15);
    if (extra.length) { var h = D.createElement('div'); h.className = 'r280x'; h.innerHTML = extra.map(function (r) { var k = ov.__ALL.indexOf(r); return '<section class="r105-g"><h3>' + esc(r.w.name) + '</h3><small>' + esc(dInfo(r.w)) + '</small>' + (r.c.length ? '<select class="r105-sel" data-r280s="' + k + '">' + r.c.map(function (x, j) { return '<option value="' + j + '">' + esc(x.d.name + ' – ' + dInfo(x.d)) + '</option>'; }).join('') + '</select><div class="r105-act"><button type="button" class="r105-b p" data-r105="wsmerge" data-i="' + k + '">Merge into Signup</button></div>' : '') + '</section>'; }).join(''); pg.appendChild(h); }
  }
  function mergedHtml() {
    var M = {}; try { M = (JSON.parse(localStorage.getItem('deals_v1') || '{}') || {}).merge || {}; } catch (e) {} var ks = Object.keys(M), L = []; try { L = window.hubDeals.deals().list; } catch (e) {} if (!ks.length) return '';
    var nameOf = function (k) { var d = L.filter(function (x) { return x.key === k; })[0]; return d ? (d.name || '(no name)') : String(k).slice(String(k).indexOf('|') + 1) || k; };
    return '<h3 class="r106-h">Merged deals</h3><div class="r105-list">' + ks.map(function (k) { var to = window.hubDeals.mergeTarget(M[k]); return '<div class="r105-row"><i>Merged</i><div class="r105-t"><b>' + esc(nameOf(k)) + ' → ' + esc(nameOf(to)) + '</b></div><button type="button" class="r105-b" data-r105="unm" data-k="' + esc(k) + '">Undo</button></div>'; }).join('') + '</div>';
  }
  function dupBar(G) { var o = G.filter(function (g) { return g.obvious; }).length; return '<div class="r105-act"><button type="button" class="r105-b p" data-r105="ws">Website → Signup</button></div><div class="r105-act">' + (o ? '<button type="button" class="r105-b" data-r105="mall">Merge all obvious (' + o + ')</button>' : '') + '<button type="button" class="r105-b" data-r105="atog">Auto-merge obvious: ' + (cfg().auto ? 'on' : 'off') + '</button></div>'; }
  function openDupes() {
    var G = dupGroups(); mode = 'dupes';
    shell('r105Dup', 'Duplicate deals', G.length ? G.length + ' group' + (G.length > 1 ? 's' : '') + ' to check – pick the one to keep' : 'No duplicates found', (dupBar(G) + G.map(function (g, gi) {
      var keep = dupSel[g.id] != null ? dupSel[g.id] : 0;
      return '<section class="r105-g"><h3>' + esc(g.label) + '</h3>' + g.deals.map(function (d, di) { var lid = ''; try { lid = (d.links || [])[0] ? String(window.hubLink.id(d.links[0]) || '').slice(-6) : ''; } catch (e) {} return '<label class="r105-dr"><input type="radio" name="dup' + gi + '" data-r105="pick" data-g="' + gi + '" data-d="' + di + '"' + (di === keep ? ' checked' : '') + '><span><b>' + esc(d.name || '(no name)') + '</b><small>' + esc([d.stage || 'no stage', lid ? 'link …' + lid : 'no link', (d.entries || []).length + ' entries', d.ts ? new Date(d.ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''].filter(Boolean).join(' · ')) + '</small></span></label>'; }).join('') + '<div class="r105-act"><button type="button" class="r105-b p" data-r105="merge" data-g="' + gi + '">Merge into the selected</button><button type="button" class="r105-b" data-r105="notdup" data-g="' + gi + '">Not duplicates</button></div></section>';
    }).join('') || '<p class="r100-empty">Nothing to merge.</p>') + mergedHtml() + '<div class="r105-act"><button type="button" class="r105-b" data-r105="mhist">Merge history</button></div>');
    ov.__G = G;
  }

  // ---------------------------------------------------------------- clicks
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r105]'); if (!b) return; var a = b.getAttribute('data-r105'); e.preventDefault(); e.stopPropagation();
    if (a === 'close') close();
    else if (a === 'opennext') openNext(); else if (a === 'openqueue' || a === 'queue') startQueue();
    else if (a === 'go') { var x = ov && ov.__L && ov.__L[+b.getAttribute('data-i')]; if (!x) return; if (x.k === 'deal') goDeal(x.id); else { close(); try { window.hubShow(x.k === 'ticket' ? 'tickets' : 'tasks'); } catch (er) {} } }
    else if (a === 'done') { var y = ov && ov.__L && ov.__L[+b.getAttribute('data-i')]; if (y) { try { window.hubTasksPatch(y.id, { done: true }); } catch (er) {} openNext(); } }
    else if (a === 'oc' && Q) { var c = Q.L[Q.i]; try { window.hubCalls.log(c.key, b.getAttribute('data-o'), null, { quiet: true }); } catch (er) {} Q.done++; Q.i++; paintQueue(); }
    else if (a === 'skip' && Q) { Q.i++; paintQueue(); }
    else if (a === 'qsnz' && Q) { var c4 = Q.L[Q.i]; snooze(c4.task ? 'task' : 'deal', c4.task || c4.key, 1); Q.i++; paintQueue(); }
    else if (a === 'snz') { var z1 = ov && ov.__L && ov.__L[+b.getAttribute('data-i')]; if (z1) { snooze(z1.k, z1.id, +b.getAttribute('data-d')); toast('Hidden until ' + addWork(+b.getAttribute('data-d'))); openNext(); } }
    else if (a === 'ws') openWs();
    else if (a === 'dupes') openDupes();
    else if (a === 'wsmerge') {
      var A = ov && ov.__ALL, rr = A && A[+b.getAttribute('data-i')]; if (!rr) return; var sel = ov.querySelector('select[data-r280s="' + b.getAttribute('data-i') + '"]'), cand = rr.c[sel ? +sel.value : 0]; if (!cand) return;
      try { window.hubSafety && window.hubSafety.guard('Merge website deal into signup'); } catch (er) {}
      var fk = rr.w.key, tk = cand.d.key, m = window.hubDeals.mergeMany([[fk, tk, 1]]); toast(m ? 'Merged ' + (rr.w.name || 'deal') + ' into ' + (cand.d.name || 'signup deal') : 'Could not merge');
      try { window.hubKit.undo('Merged website deal into signup', function () { window.hubDeals.unmerge(fk); if (ov && mode === 'ws') openWs(); }); } catch (er) {}
      openWs(); }
    else if (a === 'mall') { var mm = autoMerge(true); if (!mm) toast('No obvious duplicates'); openDupes(); }
    else if (a === 'atog') { setCfg({ auto: !cfg().auto }); openDupes(); }
    else if (a === 'mhist') { if (window.hubR106) window.hubR106.merges(); }
    else if (a === 'qdone' && Q) { var c2 = Q.L[Q.i]; try { window.hubTasksPatch(c2.task, { done: true }); } catch (er) {} Q.done++; Q.i++; paintQueue(); }
    else if (a === 'qopen' && Q) goDeal(Q.L[Q.i].key);
    else if (a === 'pick') { var g0 = ov.__G[+b.getAttribute('data-g')]; dupSel[g0.id] = +b.getAttribute('data-d'); }
    else if (a === 'merge') { try { window.hubSafety && window.hubSafety.guard('Merge deals'); } catch (er) {} var g = ov.__G[+b.getAttribute('data-g')], keep = g.deals[dupSel[g.id] || 0], from = g.deals.filter(function (d) { return d !== keep; }).map(function (d) { return d.key; }); window.hubDeals.mergeMany(from.map(function (k) { return [k, keep.key]; })); toast('Merged ' + from.length + ' into ' + (keep.name || 'the deal')); try { window.hubKit.undo('Merged into ' + (keep.name || 'deal'), function () { from.forEach(function (k) { window.hubDeals.unmerge(k); }); if (ov && mode === 'dupes') openDupes(); }); } catch (er) {} openDupes(); }
    else if (a === 'notdup') { var g2 = ov.__G[+b.getAttribute('data-g')], c3 = cfg(); c3.nodup.push({ id: g2.id }); setCfg({ nodup: c3.nodup }); openDupes(); }   // saved as {id}: the privacy clean-up leaves "id" alone
    else if (a === 'unm') { try { window.hubSafety && window.hubSafety.guard('Undo a merge'); } catch (er) {} window.hubDeals.unmerge(b.getAttribute('data-k')); openDupes(); }
    else if (a === 'cfgon') { setCfg({ on: b.getAttribute('data-v') === '1' }); cardRefresh(); }
    else if (a === 'cfgwd') { setCfg({ wd: +b.getAttribute('data-v') }); cardRefresh(); }
  }, true);
  D.addEventListener('input', function (e) { var el = e.target; if (el && el.getAttribute && el.getAttribute('data-r280q') != null && mode === 'ws') wsSearch(el.value); }, true);
  D.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.getAttribute || el.getAttribute('data-r105m') == null || !el.value) return; var w = el.getAttribute('data-r105m'), L = ov && ov.__L, ids = [];
    if (w === 'overdue') ids = (L || []).filter(function (x) { return x.k === 'task' && x.kind === 'Overdue task'; }).map(function (x) { return x.id; }); else if (L && L[+w]) ids = [L[+w].id];
    var n = moveTasks(ids, el.value, 'Move tasks'); toast(n ? 'Moved ' + n + ' task' + (n > 1 ? 's' : '') + ' to ' + el.value : 'Nothing to move'); if (ov && mode === 'next') openNext();
  }, true);
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov) { e.stopImmediatePropagation(); close(); } }, true);

  // ---------------------------------------------------------------- Settings card + Tools menu
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function cardHtml() { var c = cfg(); return '<h5>Reminders: wrap-up, clock, weekly hours</h5><p class="st6-d">Quiet notices after your shift: end-of-day wrap-up, “not clocked in”, days without times, and the weekly hours. Never on days off.</p><div class="r101-days"><button type="button" data-r105="cfgon" data-v="1" class="' + (c.on ? 'on' : '') + '">On</button><button type="button" data-r105="cfgon" data-v="0" class="' + (c.on ? '' : 'on') + '">Off</button></div><p class="st6-d">Weekly hours summary on:</p><div class="r101-days">' + DAYS.map(function (n, i) { return '<button type="button" data-r105="cfgwd" data-v="' + i + '" class="' + (c.wd === i ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div>'; }
  function cardRefresh() { var c = $('r105Card'); if (c) c.innerHTML = cardHtml(); }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r105Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r105Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  setInterval(function () { if (!D.hidden) place(); }, 1200);
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Do next', icon: '➜', fn: openNext }, { label: 'Call queue', icon: '☎', fn: startQueue }, { label: 'Duplicate deals', icon: '⧉', fn: openDupes });
  setTimeout(function () { try { window.hubDeals.repairMerges(); } catch (e) {} }, 4000); setTimeout(function () { try { window.hubDeals.repairMerges(); } catch (e) {} }, 25000);
  window.hubR105 = { snooze: snooze, moveTasks: moveTasks, addWork: addWork, cfg: cfg, setCfg: setCfg, next: openNext, queue: startQueue, dupes: openDupes, nudges: nudges, close: close, dupGroups: dupGroups, wsMerge: openWs, wsRows: wsRows, autoMerge: autoMerge, nextList: nextList, buildQueue: buildQueue };
})();
