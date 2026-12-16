// ===== Deals (new tab): one record per deal, built live from Day End; contacts and tickets are attached to it =====
// Added feature. Nothing is copied: stages, notes, plan and price come straight from the Day End tasks, so this view is always current.
// Stored here (deals_v1): extra pipelines and which deals sit in them, notes you add on a deal, and deals added by hand.
(function () {
  'use strict';
  var L = window.hubLib, KEY = 'deals_v1', $ = function (i) { return document.getElementById(i); }, esc = L.esc, num = L.num, money = L.money, today = L.today, toast = L.toast;
  // same stage list and order as the Contacts pipeline (and the Day End stages)
  var SALES = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  var V = { pid: 'sales', mode: 'board', q: '', stage: '', plan: '', tag: '', open: null, drag: null, sel: {} };
  function load() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    o = o && typeof o === 'object' ? o : {};
    return { v: 1, pipelines: Array.isArray(o.pipelines) ? o.pipelines : [], place: o.place && typeof o.place === 'object' ? o.place : {}, notes: o.notes && typeof o.notes === 'object' ? o.notes : {}, manual: Array.isArray(o.manual) ? o.manual : [], meta: o.meta && typeof o.meta === 'object' ? o.meta : {}, fields: Array.isArray(o.fields) ? o.fields : [], saved: Array.isArray(o.saved) ? o.saved : [], merge: o.merge && typeof o.merge === 'object' ? o.merge : {} };
  }
  // Round 165: read-only copy cached by the stored text (the board asked for a fresh parse of ~1 MB for every card); callers must not change it
  var RO = { raw: null, v: null };
  function loadRO() { var raw = null; try { raw = localStorage.getItem(KEY); } catch (e) {} if (RO.v && RO.raw === raw) return RO.v; RO.v = load(); RO.raw = raw; return RO.v; }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { toast('Could not save: storage is full or blocked'); } }
  function digits(x) { return String(x || '').replace(/\D/g, ''); }
  function trash(kind, item) { try { if (window.hubTools) window.hubTools.trash(kind, item, 'Deals'); } catch (e) {} }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function stageName(s) { var l = String(s || '').toLowerCase().replace(/[^a-z]/g, ''); var m = { lead: 'Lead', noresponse: 'No response', interested: 'Interested', democompleted: 'Demo Completed', goinglive: 'Going Live', waitingoncontact: 'Waiting on Contact', closedwonall: 'Closed Won All', closedwon: 'Closed Won All', won: 'Closed Won All', closedlostall: 'Closed Lost All', closedlost: 'Closed Lost All', lost: 'Closed Lost All', churn: 'Churn', overdue: 'Overdue' }; return m[l] || ''; }
  function fmtDay(k) { var d = new Date(k + 'T00:00:00'); return isNaN(d) ? k : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }

  // reads a note and returns a stage only when it is clear; otherwise '' (stage left alone)
  try { window.hubNoteStage = localStorage.getItem('hub_notestage') === '1'; } catch (e) { window.hubNoteStage = false; }
  function noteStage(t) {
    var x = String(t || '').toLowerCase(); if (x.length < 4) return '';
    if (/\b(not interested|lost to|went with (another|a competitor)|chose (another|a competitor))\b/.test(x)) return 'Closed Lost All';
    if (/\b(cancel(l)?ed|cancellation|cancelling|terminated|churn(ed)?)\b/.test(x)) return 'Churn';
    if (/\b(subscribed|paid|payment (received|done)|signed up and paid|closed won)\b/.test(x)) return 'Closed Won All';
    if (/\b(going live|go live|went live|is live|now live|setting up|being set up)\b/.test(x)) return 'Going Live';
    if (/\b(demo (done|completed|given)|gave (them )?(a )?(complete |full )?demo|completed (the )?demo|did (the|a) demo)\b/.test(x)) return 'Demo Completed';
    if (/\b(no (answer|response|reply)|did ?n.t (pick|answer|reply)|not (picking|answering|responding)|unreachable|voicemail)\b/.test(x)) return 'No response';
    if (/\b(waiting (on|for) (the )?(contact|customer|client|them|reply|response)|will (get|come) back|call (me )?back|asked (us )?to (call|contact) (later|back))\b/.test(x)) return 'Waiting on Contact';
    if (/\b(interested|wants? (a )?demo|would like a demo|trying (it )?out|requested (a )?demo)\b/.test(x)) return 'Interested';
    return '';
  }
  // WhatsApp / email "sent" state: pressed here, or (WhatsApp) a Day End WhatsApp entry exists for the number
  var _sup = null, _supAt = 0;
  // Round 48: Day End calls / WhatsApp entries are filed by deal NAME ("Deal name: what was said")
  function supIndex() {
    if (_sup && Date.now() - _supAt < 4000) return _sup; var o = {};
    try { var days = readDays(); Object.keys(days).forEach(function (k) { var hs = (days[k] && days[k].hours) || {}; Object.keys(hs).forEach(function (hk) { ['calls', 'whatsapp'].forEach(function (f) { ((hs[hk] || {})[f] || []).forEach(function (e, i) {
      var txt = typeof e === 'string' ? e : [e && e.deal, e && e.notes].filter(Boolean).join(': '), ix = txt.indexOf(':'), head = (ix > 0 ? txt.slice(0, ix) : txt).trim().toLowerCase(); if (head.length < 3) return;
      (o[head] = o[head] || []).push({ kind: f, day: k, hk: hk, ts: tsOf(k, hk, i), text: (ix > 0 ? txt.slice(ix + 1) : '').trim() }); }); }); }); }); } catch (e) {}
    _sup = o; _supAt = Date.now(); return o;
  }
  function supportOf(d) { var n = String(d && d.name || '').trim().toLowerCase(); return n.length >= 3 ? (supIndex()[n] || []) : []; }
  var UNABLE = {
    mail: /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able|no way)\b[^.\n]{0,40}\be-?mail|\be-?mail\b[^.\n]{0,40}\b(?:bounc\w*|invalid|wrong|not working|unable|failed|undeliverable|doesn.?t exist|does not exist|rejected)\b|\bno e-?mail\b/i,
    wa: /\b(?:unable|can.?t|cannot|could ?n.?t|couldn.?t|failed|fail(?:ed)? to|not able)\b[^.\n]{0,40}\bwhats ?app|\bwhats ?app\b[^.\n]{0,40}\b(?:unable|failed|not (?:available|working|installed|registered)|no account|blocked)\b|\b(?:not|isn.?t|no)\s+(?:on|in|using|have|has)\s+whats ?app\b|\bno whats ?app\b/i
  };
  function reachState(d, kind) {
    var m = d.meta || {}, rx = (m.rx || {})[kind];
    if (rx === 'n') return 'bad'; if (rx === 'y') return 'sent';
    // Round 29: red only when the LATEST note says it could not be done; otherwise neutral (or green once sent)
    if (kind === 'mail') return UNABLE.mail.test(d.lastTxt || '') ? 'bad' : (m.sent || {}).mail ? 'sent' : 'none';
    if (kind === 'wa') { if (UNABLE.wa.test(d.lastTxt || '')) return 'bad'; return ((m.sent || {}).wa || supportOf(d).some(function (x) { return x.kind === 'whatsapp'; })) ? 'sent' : 'none'; }
    return 'none';
  }
  // Round 48: WhatsApp + Email icons are back (no links – there is no number / address any more) with one ✓ / ✗ confirmation button beneath each
  var RX_T = { y: '✓', n: '✗', '': '' }, RX_L = { wa: 'WhatsApp', mail: 'Email' };
  function rxStateOf(key, k) { try { var m = (loadRO().meta || {})[key] || {}; return (m.rx || {})[k] || ''; } catch (e) { return ''; } }
  function rxBtn(key, k, s) {
    return '<button type="button" class="rx-t" data-a="rx" data-k="' + k + '" data-key="' + esc(key) + '" data-s="' + s + '" title="' + RX_L[k] + ': ' + (s === 'y' ? 'confirmed (tap for ✗)' : s === 'n' ? 'not possible (tap to clear)' : 'not marked (tap to confirm)') + '" aria-label="' + RX_L[k] + ' confirmation">' + RX_T[s] + '</button>';
  }
  function reachH(d) {
    var tiles = ['wa', 'mail'].map(function (k) {
      var st = reachState(d, k), s = rxStateOf(d.key, k);
      return '<span class="rx-p" data-k="' + k + '"><span class="dl-ic ' + k + ' st-' + st + '" title="' + RX_L[k] + (st === 'sent' ? ' (sent)' : st === 'bad' ? ' (unable)' : '') + '" aria-label="' + RX_L[k] + '">' + svg(k === 'wa' ? 'wa' : 'mail') + '</span>' + rxBtn(d.key, k, s) + '</span>';
    }).join('');
    return '<span class="dl-acts">' + linkA(d) + tiles + (window.hubCalls ? window.hubCalls.tile(d) : '') + '</span>';
  }
  function rxH(key, cls) {   // record page: icon + label with the confirmation beneath
    return ['wa', 'mail'].map(function (k) { var s = rxStateOf(key, k);
      return '<span class="rx-p rx-rc" data-k="' + k + '"><span class="rc-a ' + (s === 'y' ? 'rx-y' : s === 'n' ? 'rx-n' : '') + '"><span>' + svg(k === 'wa' ? 'wa' : 'mail') + '</span><i>' + RX_L[k] + '</i></span>' + rxBtn(key, k, s) + '</span>'; }).join('');
  }
  function rxPaint(key, k, s) {
    Array.prototype.forEach.call(document.querySelectorAll('.rx-t[data-key="' + String(key).replace(/"/g, '\\"') + '"][data-k="' + k + '"]'), function (b) {
      b.setAttribute('data-s', s); b.textContent = RX_T[s]; var p = b.closest('.rx-p'), ic = p && p.querySelector('.dl-ic'), rc = p && p.querySelector('.rc-a');
      b.title = RX_L[k] + ': ' + (s === 'y' ? 'confirmed (tap for ✗)' : s === 'n' ? 'not possible (tap to clear)' : 'not marked (tap to confirm)');
      if (ic) { ic.classList.remove('st-none', 'st-sent', 'st-bad'); ic.classList.add(s === 'y' ? 'st-sent' : s === 'n' ? 'st-bad' : 'st-none'); }
      if (rc) { rc.classList.toggle('rx-y', s === 'y'); rc.classList.toggle('rx-n', s === 'n'); }
    });
  }
  function rxSet(key, k, s) {
    var D = load(), m = D.meta[key] = D.meta[key] || {}; m.rx = m.rx || {}; m.sent = m.sent || {};
    if (s) { m.rx[k] = s; if (s === 'y') m.sent[k] = Date.now(); else delete m.sent[k]; } else { delete m.rx[k]; delete m.sent[k]; }
    save(D); rxPaint(key, k, s); return s;
  }
  function rxCycle(key, k) { var cur = rxStateOf(key, k); return rxSet(key, k, cur === '' ? 'y' : cur === 'y' ? 'n' : ''); }

  // ---------- deals, live ----------
  function stuckOf(d) {
    if (['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') >= 0) return false;
    var n = 7; try { n = +JSON.parse(localStorage.getItem('hub_stuck_days')) || 7; } catch (e) {}
    var t = d.ts || 0, nt = ((d.meta && d.meta.__notes) || []); try { var D0 = loadRO(); ((D0.notes || {})[d.key] || []).forEach(function (x) { if (x.ts > t) t = x.ts; }); } catch (e) {}
    return !!t && (Date.now() - t) / 864e5 >= n;
  }
  function hasLink(arr, u) { return (arr || []).some(function (x) { return x === u || (window.hubLink && window.hubLink.same(x, u)); }); }   // Round 55
  function isLink(s) { return /^(?:https?:\/\/|www\.)\S+$/i.test(String(s || '').trim()); }
  function linkHref(s) { s = String(s || '').trim(); return /^https?:\/\//i.test(s) ? s : 'https://' + s; }
  function linkA(d, cls) { var u = (d.links || [])[0]; return u ? '<a class="' + (cls || 'dl-hs') + '" href="' + esc(linkHref(u)) + '" target="_blank" rel="noopener" title="Open the HubSpot deal" aria-label="Open the HubSpot deal" onclick="event.stopPropagation()">↗ HubSpot</a>' : ''; }
  // Round 116: the merge target. New data: {to: key}. Old data: a text that the privacy clean-up had cut the digits out of ("222222222|name" became "name") – matched back by name when exactly one deal has it.
  function mergeTo(v, by) {
    var t = v && typeof v === 'object' ? v.to : v; if (typeof t !== 'string' || !t) return '';
    if (by[t]) return t; var nm = t.replace(/^\|/, '').trim(), c = Object.keys(by).filter(function (k) { return k.slice(k.indexOf('|') + 1).trim() === nm; });
    return c.length === 1 ? c[0] : '';
  }
  function mergeFrom(k, to, by) {   // the deal that was merged away; an old saved key may have lost its link digits ("222222222|name" became "|name")
    if (by[k]) return k; var nm = k.slice(k.indexOf('|') + 1).trim(), c = Object.keys(by).filter(function (q) { return q !== to && q.slice(q.indexOf('|') + 1).trim() === nm; });
    return c.length === 1 ? c[0] : '';
  }
  // Round 146: deals() rebuilds the list by walking every entry in the whole history, and one tap on
  // Quick Add called it 15-19 times (184-247 ms); closing it called it 16-17 times. Its answer depends
  // on exactly three stored things, so it is kept and reused while all three are unchanged. The day
  // history is compared by object identity, which is free and exact: R144 made readDays() hand back
  // the same object while the stored text is byte-for-byte unchanged, and a new one as soon as it is
  // not. The other two are small enough to compare as text. Any write to any of them changes the key,
  // so a stale list is impossible and there are no invalidation hooks to get wrong.
  var dCache = null;
  function dKey() {
    var day = null, tr = '', own = '';
    try { day = readDays(); } catch (e) {}
    try { tr = localStorage.getItem('dealsTracker_v1') || ''; } catch (e) {}
    try { own = localStorage.getItem(KEY) || ''; } catch (e) {}
    return { day: day, tr: tr, own: own };
  }
  function deals() {
    var k = dKey();
    if (dCache && dCache.k.day === k.day && dCache.k.tr === k.tr && dCache.k.own === k.own) return dCache.v;
    var v = dealsFresh();
    dCache = { k: k, v: v };
    return v;
  }
  function dealsFresh() {
    var D = load(), map = {}, list = [];
    try {
      eachTask(readDays(), function (t, k, hk, i, sk) {
        var nm = String(t.deal || '').trim(), dg = digits(t.number); if (!nm && !dg) return;
        var key = (dg ? dg.slice(-9) : '') + '|' + nm.toLowerCase(), d = map[key];
        if (!d) d = map[key] = { key: key, src: 'day', name: nm, numbers: [], links: [], email: '', entries: [], stage: '', plan: '', billing: '', price: '', mvr: '', regs: '', ts: 0, first: 0, pipeline: 'sales' };
        var ts = (t && t.at) || tsOf(k, hk, i), st = stageName(t.stage);
        if (isLink(t.number) && !hasLink(d.links, t.number)) d.links.push(window.hubLink ? window.hubLink.clean(t.number) : t.number);   // Round 47: no phone numbers or emails – only the HubSpot link
        d.entries.push({ at: (t && t.at) || 0, ts: ts, day: k, hk: hk, stage: st, notes: String(t.notes || ''), plan: t.plan || '', price: t.price || '', aw: t.aw ? 1 : 0, sk: sk || 'tasks' });
        if (!d.first || ts < d.first) d.first = ts;
        if (ts >= d.ts) { d.ts = ts; if (st) d.stage = st; }
        if (t.plan && !t.aw && (!d.plan || ts < (d.pts || 0))) { d.pts = ts; d.plan = t.plan; d.billing = t.billing || ''; d.price = t.price || ''; d.mvr = t.mvr || ''; d.regs = t.regs || ''; }   // Round 119: the plan details belong to the FIRST entry that has them – a later task or call never overrides them
      });
    } catch (e) {}
    Object.keys(map).forEach(function (k) { list.push(map[k]); });
    D.manual.forEach(function (m) { list.push({ imp: m.imp ? 1 : 0, key: m.id, src: 'manual', name: m.name, numbers: [], links: isLink(m.number) ? [window.hubLink ? window.hubLink.clean(m.number) : m.number] : [], email: '', entries: [], stage: m.stage || '', plan: m.plan || '', billing: m.billing || '', price: m.price || '', mvr: m.mvr || '', regs: m.regs || '', ts: m.ts || 0, first: m.ts || 0, pipeline: m.pipeline || 'sales', notes0: m.notes || '' }); });
    // Round 35: merged duplicates – entries, numbers and the latest stage join the chosen deal
    (function () {
      var by0 = {}, linked = {}, unl = [], M = {};   // Round 86: a deal entered once WITH and once WITHOUT its HubSpot link is one deal (only when exactly one linked deal has that name)
      list.forEach(function (d) { by0[d.key] = d; if (d.src !== 'day') return; var nm = String(d.name || '').trim().toLowerCase(); if (nm.length < 2) return; if (d.key.charAt(0) === '|') unl.push([nm, d]); else (linked[nm] = linked[nm] || []).push(d); });
      unl.forEach(function (u) { var l = linked[u[0]]; if (l && l.length === 1 && !(D.merge || {})[u[1].key]) M[u[1].key] = l[0].key; });
      Object.keys(D.merge || {}).forEach(function (k) { var t = mergeTo(D.merge[k], by0), fk = t ? mergeFrom(k, t, by0) : ''; if (fk) M[fk] = t; });   // Round 116: a merge target may be saved as {to} (safe from the privacy clean-up) or, in old data, as a damaged text
      Object.keys(M).forEach(function (k) { var t = M[k], g = 0; while (M[t] && g++ < 20) t = M[t]; if (t === k) delete M[k]; else M[k] = t; });   // Round 124: A into B and B into C ends in C (a chain never loses entries)
      var ks = Object.keys(M); if (!ks.length) return; var by = {}; list.forEach(function (d) { by[d.key] = d; });
      ks.forEach(function (from) { var f = by[from], t = by[M[from]]; if (!f || !t || f === t) return;
        var mv = (D.merge || {})[from]; if (!(mv && typeof mv === 'object' && mv.kl)) (f.links || []).forEach(function (n) { t.links = t.links || []; if (!hasLink(t.links, n)) t.links.push(n); });   // R280: kl = the merged-away deal's HubSpot link is not carried over
        t.entries = (t.entries || []).concat(f.entries || []); if (f.first && (!t.first || f.first < t.first)) t.first = f.first;
        if ((f.ts || 0) > (t.ts || 0)) { t.ts = f.ts; if (f.stage) t.stage = f.stage; }
        if (f.plan && !t.plan) { t.plan = f.plan; t.billing = f.billing; t.price = f.price; t.mvr = f.mvr; t.regs = f.regs; }   // Round 119: a merge never replaces plan details the kept deal already has
        (t.__from = t.__from || []).push(f.key); f.__merged = true; });
      for (var i = list.length - 1; i >= 0; i--) if (list[i].__merged) list.splice(i, 1);
    })();
    var TR = []; try { TR = readDeals(); } catch (e) {}   // Round 119: a deal that is in the Won Deals tracker shows the tracker's plan details (the deal's own Closed Won All), so both always agree
    list.forEach(function (d) {
      if (d.src === 'day' && TR.length) { var dn = dmName(d.name), dl = (d.links || []).map(dmNum).filter(Boolean), tr = null; TR.forEach(function (r) { if (tr || !r) return; var rn = dmName(r.deal), rp = dmNum(r.number); if ((dn && rn && dn === rn) || (rp && dl.indexOf(rp) >= 0 && (!dn || !rn))) tr = r; }); if (tr && tr.plan) { d.plan = tr.plan; d.billing = tr.billing || ''; d.price = tr.price || ''; d.mvr = tr.mvr || ''; d.regs = tr.regs || ''; } }
      d.meta = D.meta[d.key] || {}; ((d.meta.extraLinks) || []).forEach(function (u) { if (!hasLink(d.links, u)) (d.links = d.links || []).push(u); });   // Round 103: links added in the app (not in Day End)
       (d.__from || []).forEach(function (fk) { var fm = D.meta[fk]; if (fm) { var u = Object.assign({}, fm, d.meta); if (fm.tags || d.meta.tags) u.tags = (d.meta.tags || []).concat((fm.tags || []).filter(function (x) { return (d.meta.tags || []).indexOf(x) < 0; })); d.meta = u; } });   // Round 86: data kept under the merged-in key still shows
      d.tags = d.meta.tags || []; var pl = D.place[d.key]; d.nn = (D.notes[d.key] || []).length + (d.__from || []).reduce(function (n, fk) { return n + (D.notes[fk] || []).length; }, 0);
      // Round 29: the stage follows ONLY the latest task / note. "No response" and "Waiting on Contact" read from
      // note text become a flag on the deal (d.flag) instead of moving the stage, unless hub_notestage is switched on.
      var best = 0, bs = '', all = [], NS = window.hubNoteStage === true; d.flag = '';
      (d.entries || []).forEach(function (e) { all.push({ ts: e.ts || 0, st: e.stage || '', txt: e.notes }); });
      (D.notes[d.key] || []).forEach(function (n) { all.push({ ts: n.ts || 0, st: '', txt: n.text }); });
      all.sort(function (a, b) { return a.ts - b.ts; });
      var lat = all[all.length - 1]; d.lastTxt = lat ? String(lat.txt || '') : '';
      if (lat) {
        var inf = noteStage(lat.txt), soft = inf === 'No response' || inf === 'Waiting on Contact';
        if (soft && !NS) { d.flag = inf; inf = ''; }
        var cand = lat.st || inf;
        if (cand) { bs = cand; best = lat.ts; }
        else for (var q = all.length - 2; q >= 0; q--) if (all[q].st) { bs = all[q].st; best = all[q].ts; break; }   // latest explicit stage still stands
      }
      if (bs) d.stage = bs;
      if (pl) { d.pipeline = pl.pipeline; if (pl.pipeline !== 'sales' || !pl.ts || pl.ts >= best) d.stage = pl.stage; }
      if (!d.stage) d.stage = '';
      // Round 88: how long the deal has been in its current stage (days in stage badge, timeline, panel)
      (function () { var es = (d.entries || []).slice().sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }), cur = '', since = d.first || 0; es.forEach(function (e) { if (e.stage && e.stage !== cur) { cur = e.stage; since = e.ts || since; } });
        d.since = (pl && pl.stage === d.stage && pl.ts) ? pl.ts : (cur === d.stage ? since : (d.ts || since)); })();
    });
    return { list: list, D: D };
  }
  function pipelines(D) { return [{ id: 'sales', name: 'Sales', stages: SALES, fixed: true }].concat(D.pipelines.map(function (p) { return { id: p.id, name: p.name, stages: p.stages }; })); }
  function pipeOf(D, id) { var P = pipelines(D); return P.filter(function (p) { return p.id === id; })[0] || P[0]; }
  function crmContacts() { try { var c = (JSON.parse(localStorage.getItem('crm_v1')) || {}).contacts || []; if (!Array.isArray(c)) c = Object.keys(c).map(function (k) { return c[k]; }); return c; } catch (e) { return []; } }
  function contactsOf(d) {
    var nums = d.numbers.map(digits).filter(Boolean).map(function (x) { return x.slice(-9); });
    return crmContacts().filter(function (c) {
      if (!c || c.archived) return false;
      var ph = (c.phones || []).map(digits).map(function (x) { return x.slice(-9); }), em = (c.emails || []).map(function (e) { return String(e).toLowerCase(); });
      return nums.some(function (n) { return ph.indexOf(n) >= 0; }) || (d.email && em.indexOf(String(d.email).toLowerCase()) >= 0) || (c.company && d.name && String(c.company).toLowerCase() === d.name.toLowerCase());
    });
  }
  function ticketsOf(d) {
    var T = []; try { T = (JSON.parse(localStorage.getItem('tickets_v1')) || {}).tickets || []; if (!Array.isArray(T)) T = []; } catch (e) {}
    var nums = d.numbers.map(digits).filter(Boolean).map(function (x) { return x.slice(-9); }), nm = d.name.toLowerCase();
    return T.filter(function (t) { var tn = digits(t.number).slice(-9); return (tn && nums.indexOf(tn) >= 0) || (nm && (String(t.deal).toLowerCase() === nm || String(t.contact).toLowerCase() === nm)); });
  }
  function passTag(d) { return !V.tag || (d.tags || []).indexOf(V.tag) >= 0; }
  function matchQ(d) {
    if (!passTag(d)) return false;
    if (window.hubXF && !window.hubXF.pass('dl', { ts: d.ts, billing: d.billing, email: d.email, fu: (d.meta || {}).follow, wa: function () { return reachState(d, 'wa'); }, mail: function () { return reachState(d, 'mail'); }, note: function () { return !!(d.nn || (d.entries || []).some(function (e) { return e.notes; }) || d.notes); }, phone: (d.numbers || []).length > 0, price: d.price, tk: function () { return ticketsOf(d).length; }, done: (d.entries || []).length, created: d.first || d.ts, stuck: function () { return stuckOf(d); } })) return false;
    var q = V.q.trim().toLowerCase(); if (!q) return true; var dg = q.replace(/\D/g, '');
    if (dg.length >= 3 && d.numbers.some(function (n) { return digits(n).indexOf(dg) >= 0; })) return true;
    return [d.name, d.email, d.stage, d.plan, d.entries.map(function (e) { return e.notes; }).join(' '), supportOf(d).map(function (x) { return x.text; }).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  function addMonths(k, n) { var d = new Date(k + 'T00:00:00'); if (isNaN(d)) return ''; d.setMonth(d.getMonth() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function renewalOf(d) { var m = d.meta || {}; if (m.renewal) return m.renewal; var _w = (!m.start && window.hubRenew) ? window.hubRenew.forName(d.name) : ''; if (_w) return _w; if (m.start && d.billing) return addMonths(m.start, d.billing === 'Annual' ? 12 : d.billing === 'Biannual' ? 6 : 1); return ''; }
  function mrrOf(d) { var p = num(d.price); if (!p || d.stage !== 'Closed Won All') return 0; return d.billing === 'Annual' ? p / 12 : d.billing === 'Biannual' ? p / 6 : p; }
  var SVGP = { tel: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>', mail: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/><path d="m3.5 7 8.5 6 8.5-6"/>', wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5zM9.2 8.6c.1 2.4 2.3 4.6 4.6 4.7l1-1.1 1.9.8v1.2c0 .5-.4.9-.9.9-3.3-.2-6-2.9-6.2-6.2 0-.5.4-.9.9-.9h1.2l.8 1.9z"/>' };
  function svg(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVGP[k] + '</svg>'; }
  function telH(n) { return ''; }   // Round 47: no call / WhatsApp buttons
  function updateBadge() { var b = $('dealBoardBadge'); if (b) { try { b.textContent = String(deals().list.length); } catch (e) {} } }

  // ---------- list / board ----------
  function allTags(list) { var m = {}; list.forEach(function (d) { (d.tags || []).forEach(function (t) { m[t] = 1; }); }); return Object.keys(m).sort(); }
  function planTxt(d) { return d.plan ? d.plan + (d.billing && d.plan !== 'Free' ? ' (' + d.billing + ')' : '') : ''; }
  // Round 88: "12 d" = days in the current stage; glows when longer than the stuck limit (Settings: stuck days, default 7). Not shown for closed stages.
  function stuckLimit() { var n = 7; try { n = +JSON.parse(localStorage.getItem('hub_stuck_days')) || 7; } catch (e) {} return n; }
  function ageH(d) { if (!d.since || ['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') >= 0) return ''; var n = Math.max(0, Math.floor((Date.now() - d.since) / 864e5)); return '<span class="dl-age' + (n >= stuckLimit() ? ' slow' : '') + '" title="In this stage for ' + n + ' day' + (n === 1 ? '' : 's') + '">' + n + ' d</span>'; }
  function cardH(d) {
    var t = ticketsOf(d), open = t.filter(function (x) { return !x.closed; }).length, cs = 0;
    var P0 = pipeOf(loadRO(), V.pid), ren = renewalOf(d);
    return '<div class="cm-pc" draggable="true" data-a="open" data-key="' + esc(d.key) + '" data-stage="' + esc(d.stage || '') + '"><b>' + esc(d.name || '(no deal name)') + '</b>' + ageH(d) + (window.hubCalls ? window.hubCalls.pill(d) : '') + '<div class="dl-cr">' + reachH(d) + '</div><div class="cm-pcm">' + (planTxt(d) ? '<span class="tc-cat">' + esc(planTxt(d)) + '</span> ' : '') + (d.price ? '<span class="tc-cat">$' + esc(d.price) + '</span> ' : '') + (cs ? '<span class="tc-cat">' + cs + ' contact' + (cs > 1 ? 's' : '') + '</span> ' : '') + (open ? '<span class="tc-due od">' + open + ' open ticket' + (open > 1 ? 's' : '') + '</span> ' : '') + (d.tags || []).map(function (t) { return '<span class="tc-cat">#' + esc(t) + '</span> '; }).join('') + ((d.meta || {}).follow ? '<span class="tc-due">⏰ ' + esc(d.meta.follow) + '</span> ' : '') + (ren ? '<span class="tc-cat">↻ ' + esc(ren) + '</span>' : '') + '</div><select class="dl-mv" data-a="mv" data-key="' + esc(d.key) + '"><option value="">Move to…</option>' + P0.stages.filter(function (x) { return x !== d.stage; }).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></div>';
  }
  function ordD(arr, sec) { var o = window.hubCalls && window.hubCalls.ORD.mode(sec); return o && o.m ? window.hubCalls.ORD.sort(arr, sec) : arr.sort(function (a, b) { return b.ts - a.ts; }); }
  // R203: Deals = stage pages (like the Tickets types). Never more than one page of cards is built: 40 per page on a computer,
  // 25 at a time per stage on a phone (swipe between stages), and a HubSpot-style list with 25 / 50 / 100 per page. No pipelines.
  var PH = function () { return window.matchMedia && window.matchMedia('(max-width:820px)').matches; };
  V.mode = 'stages'; V.cur = ''; V.pg = 0; V.lp = 0; V.ps = 25; V.n = {};
  try { var ps0 = +localStorage.getItem('hub_r203_ps'); if (ps0 === 25 || ps0 === 50 || ps0 === 100) V.ps = ps0; } catch (e) {}
  function pagerH(total, size, pg, act) {
    var pages = Math.max(1, Math.ceil(total / size)), from = total ? pg * size + 1 : 0, to = Math.min(total, (pg + 1) * size), nums = [], i;
    for (i = 0; i < pages; i++) if (i === 0 || i === pages - 1 || Math.abs(i - pg) <= 1) nums.push(i); else if (nums[nums.length - 1] !== -1) nums.push(-1);
    return '<div class="dl-pager"><span class="dl-pc">' + from + '–' + to + ' of ' + total + '</span><div class="dl-pn"><button type="button" data-a="' + act + '" data-id="' + (pg - 1) + '"' + (pg <= 0 ? ' disabled' : '') + '>‹ Prev</button>' +
      nums.map(function (n) { return n < 0 ? '<i>…</i>' : '<button type="button" data-a="' + act + '" data-id="' + n + '" class="' + (n === pg ? 'on' : '') + '">' + (n + 1) + '</button>'; }).join('') +
      '<button type="button" data-a="' + act + '" data-id="' + (pg + 1) + '"' + (pg >= pages - 1 ? ' disabled' : '') + '>Next ›</button></div></div>';
  }
  function stageCards(items, stage) {
    var phone = PH(), size = phone ? (V.n[stage] || 25) : 40, list = ordD(items.slice(), 'deals'), pgs = Math.max(1, Math.ceil(list.length / 40)), pg = Math.min(V.pg, pgs - 1), vis;
    if (phone) vis = list.slice(0, size); else vis = list.slice(pg * 40, pg * 40 + 40);
    return '<div class="cm-cards dl-pgcards">' + (vis.length ? vis.map(cardH).join('') : '<div class="cm-sub cm-empty">Nothing here</div>') + '</div>' +
      (phone ? (list.length > vis.length ? '<button type="button" class="dl-more" data-a="more" data-id="' + esc(stage) + '">Show 25 more (' + vis.length + ' of ' + list.length + ')</button>' : (list.length > 25 ? '<div class="dl-end">' + list.length + ' of ' + list.length + '</div>' : '')) : (list.length > 40 ? pagerH(list.length, 40, pg, 'pg') : ''));
  }
  function fillSwipe(i) {
    var pg = document.querySelector('#dealsView .dl-swp[data-i="' + i + '"]'); if (!pg || pg.getAttribute('data-f') === '1') return;
    var items = (window.__dlStages || [])[i]; if (!items) return; pg.innerHTML = stageCards(items.items, items.name); pg.setAttribute('data-f', '1');
  }
  function render() {
    var v = $('dlMain'); if (!v) return; var R = deals(), D = R.D, p = pipeOf(D, 'sales'); V.pid = p.id;
    var base = R.list.filter(function (d) { return d.pipeline === p.id && matchQ(d) && (!V.plan || d.plan === V.plan); }), body, phone = PH();
    var cols = p.stages.map(function (s) { return { name: s, items: base.filter(function (d) { return d.stage === s; }) }; }); var none = base.filter(function (d) { return p.stages.indexOf(d.stage) < 0; }); if (none.length) cols.push({ name: 'No stage', items: none });
    window.__dlStages = cols;
    var all = V.stage ? base.filter(function (d) { return d.stage === V.stage; }) : base;
    if (V.mode !== 'list') {
      if (!cols.some(function (c) { return c.name === V.cur; })) { V.cur = (cols.filter(function (c) { return c.items.length; })[0] || cols[0]).name; V.pg = 0; }
      var chips = '<div class="tt-bar"><div class="tt-row dl-chips">' + cols.map(function (c) { var val = c.items.reduce(function (s2, d) { return s2 + num(d.price); }, 0); return '<button type="button" class="tt-chip' + (c.name === V.cur ? ' on' : '') + '" data-a="dstage" data-id="' + esc(c.name) + '" title="' + (val ? '$' + money(val) : '') + '">' + esc(c.name) + ' <em>' + c.items.length + '</em></button>'; }).join('') + '</div></div>';
      if (phone) {
        var ci = Math.max(0, cols.map(function (c) { return c.name; }).indexOf(V.cur)); V.ci = ci;
        body = chips + '<div class="dl-sw" id="dlSw">' + cols.map(function (c, i) { return '<div class="dl-swp" data-i="' + i + '" data-f="0"><div class="dl-swh"><b>' + esc(c.name) + '</b><span class="cm-sub">' + c.items.length + '</span></div></div>'; }).join('') + '</div>';
      } else {
        var cc = cols.filter(function (c) { return c.name === V.cur; })[0]; body = chips + '<div class="dl-pgh"><b>' + esc(cc.name) + '</b><span class="cm-sub">' + cc.items.length + ' deals</span></div>' + stageCards(cc.items, cc.name);
      }
    } else {
      var nsel = Object.keys(V.sel).length, sorted = ordD(all.slice(), 'deals'), pages = Math.max(1, Math.ceil(sorted.length / V.ps)); if (V.lp >= pages) V.lp = pages - 1; var rows = sorted.slice(V.lp * V.ps, V.lp * V.ps + V.ps);
      var pgBar = '<div class="dl-lbar">' + pagerH(sorted.length, V.ps, V.lp, 'lpg') + '<label class="dl-ps">Rows <select id="dlPs">' + [25, 50, 100].map(function (n) { return '<option value="' + n + '"' + (V.ps === n ? ' selected' : '') + '>' + n + ' per page</option>'; }).join('') + '</select></label></div>';
      body = (nsel ? '<div class="dl-bulk"><b>' + nsel + ' selected</b>' + '<select id="dlBulkStage"><option value="">Move to stage…</option>' + p.stages.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select><label class="dl-bf">Follow-up <input type="date" id="dlBulkFollow"></label>' + '<button type="button" data-a="bulktag">Add tag</button><button type="button" data-a="bulkdel">Delete (manual deals)</button><button type="button" data-a="bulkclear">Clear</button></div>' : '') +
        pgBar + '<div class="tc-tbl"><div class="tc-tr dl-tr dl-th"><span><input type="checkbox" data-a="selall" aria-label="Select all"></span><span>Deal</span><span>Reach</span><span>HubSpot</span><span>Stage</span><span>Plan</span><span>Price</span><span>Tags</span><span>Follow-up</span><span>Renewal</span></div>' + rows.map(function (d) { var m = d.meta || {}; return '<div class="tc-tr dl-tr" data-a="open" data-key="' + esc(d.key) + '" data-stage="' + esc(d.stage || '') + '"><span><input type="checkbox" data-a="sel" data-key="' + esc(d.key) + '"' + (V.sel[d.key] ? ' checked' : '') + ' aria-label="Select"></span><span><b>' + esc(d.name || '(no deal name)') + '</b>' + (window.hubCalls ? '<br>' + window.hubCalls.pill(d) : '') + '</span><span>' + reachH(d) + '</span><span>' + (linkA(d) || '') + '</span><span>' + esc(d.stage || '') + '</span><span>' + esc(planTxt(d)) + '</span><span>' + (d.price ? '$' + esc(d.price) : '') + '</span><span>' + (d.tags || []).map(function (t) { return '<span class="tc-cat">' + esc(t) + '</span>'; }).join(' ') + (d.flag ? ' <span class="tc-cat dl-flag" title="From the latest note — the stage was not changed">⚑ ' + esc(d.flag) + '</span>' : '') + '</span><span>' + esc(m.follow || '') + '</span><span>' + esc(renewalOf(d)) + '</span></div>'; }).join('') + (all.length ? '' : '<div class="tc-empty">No deals match.</div>') + '</div>' + pgBar;
    }
    var keepQ = $('dlQ') && document.activeElement === $('dlQ');
    v.innerHTML = '<div class="tc-wrap"><div class="tc-head"><h1>Deals</h1><div class="tc-sub2">' + base.length + ' deals · built live from Day End, with contacts and tickets attached</div></div>' +
      '<div class="tc-bar"><div class="tc-seg"><button type="button" class="' + (V.mode !== 'list' ? 'on' : '') + '" data-a="mode" data-v="stages">Stages</button><button type="button" class="' + (V.mode === 'list' ? 'on' : '') + '" data-a="mode" data-v="list">List</button></div></div>' +
      '<div class="tc-bar"><input type="search" id="dlQ" placeholder="Search deal, note" value="' + esc(V.q) + '" autocomplete="off"><div class="dl-fsel">' + (V.mode === 'list' ? '<select id="dlStage"><option value="">Any stage</option>' + p.stages.map(function (s) { return '<option' + (V.stage === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>' : '') + '<select id="dlPlan"><option value="">Any plan</option>' + L.PLANS.map(function (s) { return '<option' + (V.plan === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select><select id="dlTag"><option value="">Any tag</option>' + allTags(R.list).map(function (s) { return '<option' + (V.tag === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>' + (window.hubXF ? window.hubXF.ui('dl', ['act', 'created', 'billing', 'mail', 'wa', 'price', 'note', 'tk', 'done', 'fu', 'stuck']) : '') + '<select id="dlSaved"><option value="">Saved filters</option>' + D.saved.map(function (f, i) { return '<option value="' + i + '">' + esc(f.name) + '</option>'; }).join('') + '</select><button type="button" class="dl-btn" data-a="savefilter">Save filter</button>' + (D.saved.length ? '<button type="button" class="dl-btn" data-a="delfilter">Delete saved</button>' : '') + '</div>' +
      (window.hubCalls ? window.hubCalls.ORD.select('deals', '') : '') + '<div class="tc-tools"><button type="button" class="tc-p" data-a="new">+ New deal</button><div class="tc-more"><button type="button" data-a="fields">Custom fields</button><button type="button" data-a="xlsx">Export Excel</button><button type="button" data-a="html">Download Report</button><button type="button" data-a="copy">Copy</button><button type="button" data-a="impf" title="Import an Excel export, a Download Report .html, or a .txt/.csv file">Import file</button><button type="button" data-a="impp">Paste report</button></div></div></div>' + body + '</div>';
    if (keepQ) { var q = $('dlQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    var dv = $('dealsView'); if (dv) dv.classList.remove('dl-board');
    if (V.mode !== 'list' && phone) { var sw = $('dlSw'); fillSwipe(V.ci); if (sw) { sw.scrollLeft = V.ci * sw.clientWidth; wireSwipe(sw); } }
    updateBadge();
  }
  function wireSwipe(sw) {
    var t = 0; sw.addEventListener('scroll', function () {
      clearTimeout(t); t = setTimeout(function () {
        var i = Math.round(sw.scrollLeft / Math.max(1, sw.clientWidth)); if (i === V.ci) return; V.ci = i; var c = (window.__dlStages || [])[i]; if (!c) return; V.cur = c.name; fillSwipe(i);
        Array.prototype.forEach.call(document.querySelectorAll('#dealsView .dl-chips .tt-chip'), function (b, k) { b.classList.toggle('on', k === i); if (k === i && b.scrollIntoView) { try { b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) {} } });
      }, 90);
    }, { passive: true });
  }
  // ---------- deal record ----------
  function openDeal(key) {
    var R = deals(), d = R.list.filter(function (x) { return x.key === key; })[0]; if (!d) return;
    var notes = (R.D.notes[key] || []).slice(), tl = d.entries.map(function (e) { return { ts: e.ts, sk: e.sk, k: 'Day End', stage: e.stage, text: e.notes, when: fmtDay(e.day) + ' · ' + (e.at && window.hubTime ? window.hubTime.t(e.at) : e.hk) }; }).concat(notes.map(function (n) { return { ts: n.ts, k: 'Note', text: n.text, when: window.hubTime ? window.hubTime.dt(n.ts) : new Date(n.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }; }));
    if (d.notes0) tl.push({ ts: d.ts, k: 'Note', text: d.notes0, when: 'Added' });
    supportOf(d).forEach(function (x) { tl.push({ ts: x.ts, k: x.kind === 'whatsapp' ? 'WhatsApp' : 'Call', text: x.text, when: fmtDay(x.day) + ' · ' + x.hk }); });
    tl.sort(function (a, b) { return b.ts - a.ts; });
    var cs = contactsOf(d), tk = ticketsOf(d);
    var SUP = supportOf(d);   // Round 120: a call / WhatsApp / ticket saved with a deal stage is listed as a call / WhatsApp / ticket, not as a task
    tl = tl.filter(function (x) { return !(x.sk && x.sk !== 'tasks' && x.sk !== 'tickets' && SUP.some(function (s) { return s.kind === x.sk && s.text === x.text; })); });
    tl.forEach(function (x) { if (x.sk === 'calls') x.k = 'Call'; else if (x.sk === 'whatsapp') x.k = 'WhatsApp'; else if (x.sk === 'tickets') x.k = 'Ticket'; });
    var o = document.createElement('div'); o.className = 'tc-ov dl-ov'; o.setAttribute('data-key', key);
    o.innerHTML = '<div class="tc-modal wide dl-rec"><div class="dl-rh"><div><h3>' + esc(d.name || '(no deal name)') + '</h3><div class="tc-note">' + (linkA(d) || 'No HubSpot link yet') + '</div><div style="margin-top:8px">' + reachH(d) + '</div></div><button type="button" data-x="1" aria-label="Close">✕</button></div>' +
      '<div class="dl-props"><div><i>Stage</i><b>' + esc(d.stage || '—') + '</b></div><div><i>Plan</i><b>' + esc(planTxt(d) || '—') + '</b></div><div><i>Price</i><b>' + (d.price ? '$' + esc(d.price) + (d.mvr ? ' (' + esc(d.mvr) + ' MVR)' : '') : '—') + '</b></div><div><i>Registers</i><b>' + (d.regs ? '+' + esc(d.regs) : '—') + '</b></div><div><i>First activity</i><b>' + (d.first ? esc(fmtDay(new Date(d.first).toISOString().slice(0, 10))) : '—') + '</b></div></div>' +
      planSecHtml(d) +
      '<div class="dl-sec"><b>Tickets (' + tk.length + ')</b>' + tk.slice(0, 8).map(function (t) { return '<div class="dl-li">#' + esc(t.no) + ' ' + esc(t.subject) + ' <i>' + (t.closed ? 'closed' : 'open') + '</i></div>'; }).join('') + '<button type="button" data-a="newticket">+ New ticket for this deal</button></div>' +
      '<div class="dl-sec"><b>Details</b><div class="dl-grid"><label>Tags (comma separated)<input id="dmTags" value="' + esc((d.tags || []).join(', ')) + '"></label><label>Follow-up date<input id="dmFollow" type="date" value="' + esc((d.meta || {}).follow || '') + '"></label><label>Follow-up note<input id="dmFNote" value="' + esc((d.meta || {}).followNote || '') + '"></label><label>Start date<input id="dmStart" type="date" value="' + esc((d.meta || {}).start || '') + '"></label><label>Renewal date' + (renewalOf(d) && !(d.meta || {}).renewal ? ' (auto: ' + esc(renewalOf(d)) + ')' : '') + '<input id="dmRenew" type="date" value="' + esc((d.meta || {}).renewal || '') + '"></label>' + R.D.fields.map(function (f) { return '<label>' + esc(f.name) + '<input data-cf="' + esc(f.id) + '" type="' + (f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text') + '" value="' + esc(((d.meta || {}).custom || {})[f.id] || '') + '"></label>'; }).join('') + '</div><button type="button" class="tc-p" data-a="savemeta">Save details</button></div>' +
      '<div class="dl-sec"><b>Message templates</b><div id="dlTpl"></div></div>' +
      '<div class="dl-sec"><b>Add a note</b><textarea id="dlNote" rows="2" placeholder="What happened?"></textarea><button type="button" class="tc-p" data-a="addnote">Add note</button></div>' +
      '<div class="dl-sec"><b>Timeline</b>' + (tl.length ? tl.map(function (x) { return '<div class="tc-h"><i>' + esc(x.when) + '</i> <span class="tc-cat">' + esc(x.k) + (x.stage ? ' · ' + esc(x.stage) : '') + '</span> ' + esc(x.text || '') + '</div>'; }).join('') : '<div class="tc-note">No activity yet.</div>') + '</div>' +
      (d.src === 'manual' ? '<div class="tc-mb"><button type="button" data-a="delmanual">Delete this deal</button></div>' : '') + '</div>';
    document.body.appendChild(o);
    (function () { var pf = o.querySelector('#dlPlanF'); if (!pf) return; var e = pf.elements; e.plan.value = L.normPlan(d.plan) || ''; e.billing.value = L.normCycle(d.billing) || ''; e.regs.value = d.regs || ''; e.price.value = d.price || ''; e.mvr.value = d.mvr || ''; wirePrice(pf); })();
    try { var tp = window.hubTools ? window.hubTools.templates() : [], th = $('dlTpl');
      if (th) th.innerHTML = tp.length ? tp.map(function (t, i) { var txt = window.hubTools.fill(t.text, { name: d.name, deal: d.name, price: d.price ? '$' + d.price : '', plan: planTxt(d), number: '' }); return '<div class="dl-li"><b>' + esc(t.name) + '</b> <button type="button" data-a="tpcopy" data-tp="' + i + '">Copy</button> <a class="dl-act" target="_blank" rel="noopener" href="https://wa.me/' + digits(d.numbers[0]) + '?text=' + encodeURIComponent(txt) + '">' + svg('wa') + '<span>WhatsApp</span></a><a class="dl-act" href="mailto:' + esc(d.email || '') + '?subject=' + encodeURIComponent(t.name) + '&body=' + encodeURIComponent(txt) + '">' + svg('mail') + '<span>Mail</span></a></div>'; }).join('') : '<div class="tc-note">No templates yet. Add some in Tools, then Templates.</div>';
    } catch (e) {}
    o.addEventListener('mousedown', function (e) { o._d = e.target === o; });
    o.addEventListener('click', function (e) {
      if ((e.target === o && o._d) || (e.target.getAttribute && e.target.getAttribute('data-x'))) return o.remove();
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'contacts') { o.remove(); window.hubShow('crm'); }
      else if (a === 'addnote') { var t = $('dlNote').value.trim(); if (!t) return; var D = load(); (D.notes[key] = D.notes[key] || []).push({ ts: Date.now(), text: t }); save(D); o.remove(); render(); openDeal(key); }
      else if (a === 'newticket') { o.remove(); window.hubShow('tickets'); if (window.hubTickets && window.hubTickets.newFor) window.hubTickets.newFor({ subject: '', deal: d.name }); }
      else if (a === 'tpcopy') { var tt = window.hubTools.templates()[+b.getAttribute('data-tp')]; L.copy(window.hubTools.fill(tt.text, { name: d.name, deal: d.name, price: d.price ? '$' + d.price : '', plan: planTxt(d), number: d.numbers[0] || '' }), 'Template copied'); }
      else if (a === 'saveplan') {   // Round 119: plan details edited in the Deals overview (written to the deal's own Closed Won All, so Won Deals shows the same)
        var pe = $('dlPlanF').elements, pv = { plan: pe.plan.value, billing: L.isPaid(pe.plan.value) ? pe.billing.value : '', regs: L.hasRegs(pe.plan.value) && parseInt(pe.regs.value, 10) > 0 ? String(parseInt(pe.regs.value, 10)) : '', price: pe.price.value, mvr: pe.mvr.value }, prev = null;
        if (d.src === 'manual') { var D5 = load(), m5 = D5.manual.filter(function (m) { return m.id === key; })[0]; if (m5) { prev = { plan: m5.plan, billing: m5.billing, regs: m5.regs, price: m5.price, mvr: m5.mvr }; Object.keys(pv).forEach(function (f) { m5[f] = pv[f]; }); save(D5); } }
        else { var rs = window.hubSetPlan ? window.hubSetPlan((d.links || [])[0] || '', d.name, pv) : null; if (!rs || !rs.ok) return toast(rs ? rs.msg : 'Plan details can be changed in the combined app only'); prev = rs.before; }
        o.remove(); render(); toast('Plan details saved');
        if (prev && window.hubKit) hubKit.undo('Plan details of ' + (d.name || 'deal') + ' changed', function () { if (d.src === 'manual') { var D6 = load(), m6 = D6.manual.filter(function (m) { return m.id === key; })[0]; if (m6) { Object.keys(prev).forEach(function (f) { m6[f] = prev[f]; }); save(D6); } } else if (window.hubSetPlan) window.hubSetPlan((d.links || [])[0] || '', d.name, prev); render(); });
      }
      else if (a === 'savemeta') {
        var D3 = load(), m = D3.meta[key] = D3.meta[key] || {}; m.tags = $('dmTags').value.split(',').map(function (x) { return x.trim().replace(/^#/, ''); }).filter(Boolean); m.follow = $('dmFollow').value; m.followNote = $('dmFNote').value.trim(); m.start = $('dmStart').value; m.renewal = $('dmRenew').value; m.custom = m.custom || {};
        Array.prototype.forEach.call(o.querySelectorAll('[data-cf]'), function (i) { m.custom[i.getAttribute('data-cf')] = i.value; }); save(D3); followTask(d, m); o.remove(); render(); toast('Details saved'); }
      else if (a === 'delmanual') { if (confirm('Delete this deal?')) { trash('deal', d); var D2 = load(); D2.manual = D2.manual.filter(function (m) { return m.id !== key; }); delete D2.place[key]; save(D2); o.remove(); render(); } }
    });
  }
  function followTask(d, m) {
    if (!window.hubTasksAdd) return; var id = 'dlf-' + String(d.key).replace(/[^a-z0-9]/gi, '').slice(0, 24);
    if (m.follow) window.hubTasksAdd({ id: id, title: 'Follow up — ' + (d.name || d.numbers[0] || 'deal'), notes: m.followNote || '', due: m.follow, src: 'deal' }); else window.hubTasksAdd({ id: id }, true);
  }
  // Round 119: plan details in the deal record. Only a deal that has its own Closed Won All (or one added by hand) can have them; "already in Closed Won All" entries never carry any.
  function planSecHtml(d) {
    var ok = d.src === 'manual' || d.entries.some(function (e) { return e.stage === 'Closed Won All' && !e.aw; });
    if (!ok) return '<div class="dl-sec"><b>Plan details</b><div class="tc-note">Plan details are set on the deal\'s first Closed Won All.</div></div>';
    return '<div class="dl-sec"><b>Plan details</b><form id="dlPlanF" onsubmit="return false"><div class="dl-grid"><label>Plan<select name="plan"><option value="">—</option>' + L.PLANS.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label><label>Billing<select name="billing"><option value="">—</option>' + L.CYCLES.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label><label>Extra registers<input name="regs" type="number" min="0" step="1"></label><label>Price (USD)<input name="price" type="number" step="0.01"></label><label>Price (MVR)<input name="mvr" type="number" step="0.01"></label></div></form><button type="button" class="tc-p" data-a="saveplan">Save plan details</button></div>';
  }
  function dealForm(p, st) {
    return '<label>Deal name<input name="name" autocomplete="off"></label><label>HubSpot deal link<input name="number" type="text" inputmode="url" autocomplete="off" placeholder="Paste the HubSpot deal link"></label><div class="ld-row"><label>Stage<select name="stage">' + p.stages.map(function (s) { return '<option' + (s === st ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></label><label>Plan<select name="plan"><option value="">—</option>' + L.PLANS.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label></div><div class="ld-row"><label data-w="billing">Billing<select name="billing"><option value="">—</option>' + L.CYCLES.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label><label>Extra registers<input name="regs" type="number" min="0" step="1"></label></div><div class="ld-row"><label>Price (USD)<input name="price" type="number" step="0.01"></label><label>Price (MVR)<input name="mvr" type="number" step="0.01"></label></div><label>Notes<textarea name="notes" rows="2"></textarea></label>';
  }
  function wirePrice(f) {
    var custom = false;
    function sync(t) { var p = f.elements.plan.value; if (!L.isPaid(p)) f.elements.billing.value = ''; if (!L.hasRegs(p)) f.elements.regs.value = ''; if (!custom || t === 'plan') { var c = L.calcPrice(p, f.elements.billing.value, f.elements.regs.value); if (c) { f.elements.price.value = c[0]; f.elements.mvr.value = c[1]; custom = false; } } }
    f.addEventListener('change', function (e) { if (['plan', 'billing', 'regs'].indexOf(e.target.name) >= 0) sync(e.target.name); }); f.addEventListener('input', function (e) { if (e.target.name === 'price' || e.target.name === 'mvr') custom = true; else if (e.target.name === 'regs') sync('regs'); });
  }
  function newDeal(pre) {
    var D = load(), p = pipeOf(D, V.pid), o = document.createElement('div'); o.className = 'ld-ov';
    o.innerHTML = '<form class="ld-modal"><h3>New deal in ' + esc(p.name) + '</h3>' + dealForm(p, p.stages[0]) + '<div class="ld-mb"><button type="button" data-x="1">Cancel</button><button type="submit" class="ld-p">Add deal</button></div></form>';
    document.body.appendChild(o); var f = o.querySelector('form'); wirePrice(f);
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.getAttribute && e.target.getAttribute('data-x'))) o.remove(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); var r = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) r[x.name] = String(x.value || '').trim(); }); if (!r.name && !r.number) return toast('Add a deal name or number'); addManual([r], p.id); o.remove(); });
  }
  function addManual(items, pid) {
    var D = load(), have = {}, made = 0, dup = 0; deals().list.forEach(function (d) { have[String((d.links || [])[0] || '').toLowerCase() + '|' + String(d.name || '').toLowerCase()] = 1; });
    items.forEach(function (r) {
      var k = (isLink(r.number) ? String(r.number).toLowerCase() : '') + '|' + String(r.name).toLowerCase(); if (have[k]) { dup++; return; } have[k] = 1;
      var p = pipeOf(D, pid || 'sales'); D.manual.push({ id: uid('d'), name: r.name, number: r.number, email: r.email || '', plan: L.normPlan(r.plan), billing: L.normCycle(r.billing), regs: r.regs || '', price: r.price || '', mvr: r.mvr || '', pipeline: p.id, stage: p.stages.indexOf(r.stage) >= 0 ? r.stage : p.stages[0], notes: r.notes || '', ts: Date.now() }); made++;
      var id = D.manual[D.manual.length - 1].id, mt = {}, cu = {};
      if (r.tags) mt.tags = String(r.tags).split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      if (r.follow) mt.follow = r.follow; if (r.start) mt.start = r.start; if (r.renewal) mt.renewal = r.renewal;
      if (r.custom && typeof r.custom === 'object') D.fields.forEach(function (f) { var v = r.custom[f.name.toLowerCase().replace(/[^a-z0-9]/g, '')]; if (v != null && v !== '') cu[f.id] = String(v); });
      if (Object.keys(cu).length) mt.custom = cu; if (Object.keys(mt).length) D.meta[id] = mt;
    });
    save(D); render(); toast(made ? 'Added ' + made + (made === 1 ? ' deal' : ' deals') + (dup ? ', skipped ' + dup + ' already here' : '') : (dup ? 'Already here, nothing added' : 'Nothing to add'));
  }
  function exportList() { var R = deals(), p = pipeOf(R.D, V.pid); return R.list.filter(function (d) { return d.pipeline === p.id && matchQ(d) && (!V.stage || d.stage === V.stage) && (!V.plan || d.plan === V.plan); }).sort(function (a, b) { return a.first - b.first; }); }
  var XW = [30, 30, 18, 16, 14, 10, 12, 12, 14, 50, 20, 14, 14, 14];
  function xrows(list) {
    var rows = [['Deal', 'HubSpot link', 'Stage', 'Plan', 'Billing', 'Registers', 'Price (USD)', 'Price (MVR)', 'Tickets', 'Latest note', 'Tags', 'Follow-up', 'Start date', 'Renewal']].map(function (r) { return r.concat(load().fields.map(function (f) { return f.name; })); });
    list.forEach(function (d) { var ln = d.entries.filter(function (e) { return e.notes; }).sort(function (a, b) { return b.ts - a.ts; })[0]; rows.push([d.name, (d.links || [])[0] || '', d.stage, d.plan, d.billing, d.regs ? +d.regs : '', d.price !== '' && !isNaN(+d.price) ? +d.price : d.price, d.mvr !== '' && !isNaN(+d.mvr) ? +d.mvr : d.mvr, ticketsOf(d).length, ln ? ln.notes : d.notes0 || '', (d.tags || []).join(', '), (d.meta || {}).follow || '', (d.meta || {}).start || '', renewalOf(d)].concat(load().fields.map(function (f) { return ((d.meta || {}).custom || {})[f.id] || ''; }))); });
    return rows;
  }
  function report() {
    var R = deals(), p = pipeOf(R.D, V.pid), list = exportList(), out = ['Deals Report — ' + p.name + ' — ' + today(), 'Total: ' + list.length, ''];
    p.stages.concat(['']).forEach(function (s) { var ds = list.filter(function (d) { return (d.stage || '') === s || (!s && p.stages.indexOf(d.stage) < 0); }); if (!ds.length) return; out.push((s || 'No stage') + ' (' + ds.length + ')'); ds.forEach(function (d) { out.push([d.name, d.numbers[0] || '', planTxt(d), d.regs ? '+' + d.regs : '', d.price ? '$' + d.price + (d.mvr ? ' (' + d.mvr + ' MVR)' : '') : '', d.email].join(' | ')); }); out.push(''); });
    return out.join('\n');
  }
  function fromText(text) {
    var items = [], stage = '', saw = false;
    String(text).replace(/\r/g, '').split('\n').forEach(function (ln) {
      if (/^Deals Report\s+—/.test(ln)) { saw = true; return; }
      var m = ln.match(/^(\S.*?) \(\d+\)$/); if (m && ln.indexOf(' | ') < 0) { stage = m[1]; return; }
      var f = ln.split(' | '); if (!/^\s/.test(ln) && f.length >= 6) { var pm = f[2].match(/^(\w+)(?:\s*\(([^)]*)\))?/), pr = f[4].match(/\$([\d.,]+)/), mv = f[4].match(/([\d.,]+)\s*MVR/); items.push({ name: f[0].trim(), number: f[1].trim(), plan: pm ? pm[1] : '', billing: pm && pm[2] ? pm[2] : '', regs: f[3].replace(/\D/g, ''), price: pr ? pr[1].replace(/,/g, '') : '', mvr: mv ? mv[1].replace(/,/g, '') : '', email: f[5].trim(), stage: stage === 'No stage' ? '' : stage }); }
    });
    return { saw: saw, items: items };
  }
  function fromRows(rows) { return L.table(rows).map(function (r) { return { name: String(r.deal || r.dealname || r.company || '').trim(), number: String(r.number || r.phone || '').split(',')[0].trim(), email: String(r.email || '').trim(), stage: stageName(r.stage) || String(r.stage || ''), plan: r.plan || '', billing: r.billing || '', regs: r.registers ? String(r.registers) : '', price: r.priceusd == null ? (r.price == null ? '' : String(r.price)) : String(r.priceusd), mvr: r.pricemvr == null ? '' : String(r.pricemvr), notes: String(r.latestnote || r.notes || ''), tags: String(r.tags || ''), follow: String(r.followup || ''), start: String(r.startdate || ''), renewal: String(r.renewal || ''), custom: r }; }).filter(function (x) { return x.name || x.number; }); }
  function importText(t) { var r = fromText(t); if (!r.saw && !r.items.length) return toast('That does not look like a Deals report from this page'); addManual(r.items, V.pid); }
  function editPipeline() {
    var D = load(), p = D.pipelines.filter(function (x) { return x.id === V.pid; })[0]; if (!p) return;
    L.ask('Edit pipeline: first line is the name, then one stage per line', '', function (t) {
      var ls = t.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); if (ls.length < 2) return toast('Add a name and at least one stage');
      var D2 = load(), q = D2.pipelines.filter(function (x) { return x.id === p.id; })[0]; q.name = ls[0]; q.stages = ls.slice(1).filter(function (s, i, z) { return z.indexOf(s) === i; });
      Object.keys(D2.place).forEach(function (k) { var pl = D2.place[k]; if (pl.pipeline === p.id && q.stages.indexOf(pl.stage) < 0) pl.stage = q.stages[0]; }); D2.manual.forEach(function (m) { if (m.pipeline === p.id && q.stages.indexOf(m.stage) < 0) m.stage = q.stages[0]; }); save(D2); render();
    }, 'Save'); setTimeout(function () { var ta = document.querySelector('.tc-ov textarea'); if (ta) ta.value = [p.name].concat(p.stages).join('\n'); }, 40);
  }
  // move a deal to another stage. In Sales the move is logged as a real Day End task (so Day End, Contacts, Won/Lost and the Dashboard all agree); custom pipelines keep their own placement.
  function moveTo(key, stage) {
    var R = deals(), d = R.list.filter(function (x) { return x.key === key; })[0]; if (!d || !stage || d.stage === stage) return;
    var D = load(), p = pipeOf(D, V.pid), from = d.stage || 'No stage';
    if (p.fixed && d.src === 'day' && window.hubToDay && window.hubToDay.on()) {   // Round 103: only when you allowed app changes to be written into Day End (Settings)
      var f = document.getElementById('fDay'), w = f && f.contentWindow;
      if (!w || !w.__hubAddTask) return toast('Day End is still loading, try again in a moment');
      var last = d.entries.slice().sort(function (a, b) { return b.ts - a.ts; })[0] || {};
      var e = { number: d.numbers[0] || '', deal: d.name, notes: 'Stage changed from ' + from + ' to ' + stage + ' (Deals board)', stage: stage, plan: '', billing: '', price: '' };
      if (stage === 'Closed Won All') {
        if (d.entries.some(function (x) { return x.stage === 'Closed Won All' && !x.aw; })) e.aw = 1;   // Round 119: already in the tracker – this entry carries no plan details
        else { e.plan = d.plan || ''; e.billing = d.billing || ''; e.price = d.price || ''; if (d.mvr) e.mvr = d.mvr; if (d.regs) e.regs = String(d.regs); }
      }
      if (d.numbers.length > 1) e.phones = d.numbers.slice(1);
      var td = today(), ref = w.__hubAddTask(e, td, last.day === td ? last.hk : ''); render();
      if (window.hubKit) hubKit.undo((d.name || 'Deal') + ' moved to ' + stage, function () { w.__hubRemoveTask(ref); render(); });
      try { if (window.hubTools) window.hubTools.log('Moved deal ' + (d.name || d.numbers[0]) + ': ' + from + ' → ' + stage); } catch (er) {}
      return;
    }
    var man = D.manual.filter(function (m) { return m.id === key; })[0], old = D.place[key] ? JSON.parse(JSON.stringify(D.place[key])) : null, oldMan = man ? { stage: man.stage, pipeline: man.pipeline } : null;
    D.place[key] = { pipeline: V.pid, stage: stage, ts: Date.now() }; if (man) { man.stage = stage; man.pipeline = V.pid; } save(D); render();
    if (window.hubKit) hubKit.undo((d.name || 'Deal') + ' moved to ' + stage, function () { var D2 = load(); if (old) D2.place[key] = old; else delete D2.place[key]; var m2 = D2.manual.filter(function (m) { return m.id === key; })[0]; if (m2 && oldMan) { m2.stage = oldMan.stage; m2.pipeline = oldMan.pipeline; } save(D2); render(); });
  }
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), id = b.getAttribute('data-id');
    if (a === 'reach') { e.stopPropagation(); var k = b.getAttribute('data-k'), ky = b.getAttribute('data-key'); if ((k === 'wa' || k === 'mail') && !(k === 'mail' && b.classList.contains('st-bad'))) { var Dm = load(), mm = Dm.meta[ky] = Dm.meta[ky] || {}; mm.sent = mm.sent || {}; mm.sent[k] = Date.now(); save(Dm); Array.prototype.forEach.call(document.querySelectorAll('.dl-ic[data-key="' + ky + '"][data-k="' + k + '"]'), function (x) { x.classList.remove('st-none'); x.classList.add('st-sent'); }); } return; }
    if (a === 'rx') { e.stopPropagation(); e.preventDefault(); rxCycle(b.getAttribute('data-key'), b.getAttribute('data-k')); return; }
    if (a === 'sel') { var k0 = b.getAttribute('data-key'); if (b.checked) V.sel[k0] = 1; else delete V.sel[k0]; render(); return; }
    else if (a === 'selall') { exportList().forEach(function (d) { if (b.checked) V.sel[d.key] = 1; else delete V.sel[d.key]; }); render(); return; }
    else if (a === 'bulkclear') { V.sel = {}; render(); return; }
    else if (a === 'bulktag') { L.ask('Tag to add to the selected deals', 'one tag, e.g. hot', function (t) { var D = load(), tg = t.trim().replace(/^#/, ''); if (!tg) return; Object.keys(V.sel).forEach(function (k) { var m = D.meta[k] = D.meta[k] || {}; m.tags = m.tags || []; if (m.tags.indexOf(tg) < 0) m.tags.push(tg); }); save(D); render(); toast('Tag added'); }, 'Add'); return; }
    else if (a === 'bulkdel') { var D5 = load(), n5 = 0; Object.keys(V.sel).forEach(function (k) { var it = D5.manual.filter(function (m) { return m.id === k; })[0]; if (it) { trash('deal', it); D5.manual = D5.manual.filter(function (m) { return m.id !== k; }); delete D5.place[k]; n5++; } }); save(D5); V.sel = {}; render(); toast(n5 ? n5 + ' deal(s) moved to Trash' : 'Only manual deals can be deleted, the others come from Day End'); return; }
    else if (a === 'savefilter') { L.ask('Name for this filter', 'e.g. Professional, no reply', function (t) { var D = load(); D.saved.push({ name: t.trim().slice(0, 40), q: V.q, stage: V.stage, plan: V.plan, tag: V.tag, pid: V.pid }); save(D); render(); toast('Filter saved'); }, 'Save'); return; }
    else if (a === 'delfilter') { var sf = $('dlSaved'); if (sf && sf.value !== '') { var D6 = load(); D6.saved.splice(+sf.value, 1); save(D6); render(); } else toast('Pick a saved filter first'); return; }
    else if (a === 'fields') { var D7 = load(); L.ask('Custom fields: one per line as  name | text, number or date', '', function (t) { var D = load(), old = {}; D.fields.forEach(function (f) { old[f.name.toLowerCase()] = f; }); D.fields = t.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { var pr = l.split('|'), nm = pr[0].trim(), ty = (pr[1] || 'text').trim().toLowerCase(); return { id: (old[nm.toLowerCase()] || {}).id || uid('f'), name: nm, type: ['number', 'date'].indexOf(ty) >= 0 ? ty : 'text' }; }); save(D); render(); }, 'Save'); setTimeout(function () { var ta = document.querySelector('.tc-ov textarea'); if (ta) ta.value = D7.fields.map(function (f) { return f.name + ' | ' + f.type; }).join('\n'); }, 40); return; }
    if (a === 'open') openDeal(b.getAttribute('data-key'));
    else if (a === 'pipe') { return; }
    else if (a === 'mode') { V.mode = b.getAttribute('data-v'); V.pg = 0; V.lp = 0; render(); }
    else if (a === 'dstage') { V.cur = id; V.pg = 0; render(); }
    else if (a === 'pg') { V.pg = Math.max(0, +id || 0); render(); var dvv = $('dealsView'); if (dvv) dvv.scrollTop = 0; }
    else if (a === 'lpg') { V.lp = Math.max(0, +id || 0); render(); var dv2 = $('dealsView'); if (dv2) dv2.scrollTop = 0; }
    else if (a === 'more') { V.n[id] = (V.n[id] || 25) + 25; var pgEl = document.querySelector('#dealsView .dl-swp[data-i="' + V.ci + '"]'), st0 = pgEl ? pgEl.scrollTop : 0, c0 = (window.__dlStages || [])[V.ci]; if (pgEl && c0) { pgEl.innerHTML = stageCards(c0.items, c0.name); } }
    else if (a === 'contacts') window.hubShow('crm');
    else if (a === 'new') newDeal();
    else if (a === 'newpipe') L.ask('New pipeline: first line is the name, then one stage per line', '', function (t) { var ls = t.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); if (ls.length < 2) return toast('Add a name and at least one stage'); var D = load(), np = { id: uid('p'), name: ls[0], stages: ls.slice(1).filter(function (s, i, z) { return z.indexOf(s) === i; }) }; D.pipelines.push(np); save(D); V.pid = np.id; render(); }, 'Create');
    else if (a === 'stages') editPipeline();
    else if (a === 'addto') { var R = deals(), pick = R.list.filter(function (d) { return d.pipeline !== V.pid; }); var o = document.createElement('div'); o.className = 'tc-ov'; o.innerHTML = '<div class="tc-modal"><h3>Add an existing deal to this pipeline</h3><input id="dlPick" placeholder="Search deals" autocomplete="off"><div id="dlPickL" style="max-height:50vh;overflow:auto"></div><div class="tc-mb"><button type="button" data-x="1">Close</button></div></div>'; document.body.appendChild(o);
      function fill() { var q = $('dlPick').value.toLowerCase(); $('dlPickL').innerHTML = pick.filter(function (d) { return !q || (d.name + ' ' + d.numbers.join(' ')).toLowerCase().indexOf(q) >= 0; }).slice(0, 40).map(function (d) { return '<div class="dl-li" data-k="' + esc(d.key) + '" style="cursor:pointer">' + esc(d.name || '(no name)') + ' <i>' + esc(d.numbers[0] || '') + '</i></div>'; }).join(''); } fill();
      o.addEventListener('input', fill); o.addEventListener('click', function (ev) { if (ev.target === o || (ev.target.getAttribute && ev.target.getAttribute('data-x'))) return o.remove(); var li = ev.target.closest('[data-k]'); if (li) { var D = load(), p = pipeOf(D, V.pid); D.place[li.getAttribute('data-k')] = { pipeline: p.id, stage: p.stages[0] }; save(D); o.remove(); render(); } }); }
    else if (a === 'copy') L.copy(report(), 'Report copied');
    else if (a === 'html') { L.download('deals-report-' + today() + '.html', L.reportHtml('Deals Report', pipeOf(load(), V.pid).name + ' · ' + today(), report()), 'text/html;charset=utf-8'); toast('Report HTML downloaded'); }
    else if (a === 'xlsx') { var list = exportList(); if (!list.length) return toast('Nothing to export'); var bl = L.xlsx(xrows(list), XW); if (bl) { L.download('deals-' + today() + '.xlsx', bl); toast('Excel file downloaded · ' + list.length + ' deals'); } }
    else if (a === 'impf') L.pickFile(function (r) { if (r.kind === 'rows') addManual(fromRows(r.rows), V.pid); else importText(r.text); });
    else if (a === 'impp') L.ask('Paste report to import', 'Paste the text copied with Copy (Deals Report — …)', importText);
  }
  function buildQuick() {
    var qa = document.createElement('div'); qa.id = 'dlQa'; qa.className = 'ld-qa'; qa.style.display = 'none'; document.body.appendChild(qa);
    var open = false; try { open = localStorage.getItem('quickAdd_deals2_open_v1') === '1'; } catch (e) {}
    qa.innerHTML = '<button type="button" id="dlQaTab" class="ld-qatab" aria-label="Quick Add"><span>⚡ Quick Add</span></button><div class="ld-qapanel"><div class="ld-qah"><b>Quick Add deal</b><button type="button" data-q="close" aria-label="Close">✕</button></div><form id="dlQaForm"></form></div>';
    function paint() { qa.classList.toggle('open', open); try { localStorage.setItem('quickAdd_deals2_open_v1', open ? '1' : '0'); } catch (e) {} if (open) fillF(); }
    function fillF() { var D = load(), p = pipeOf(D, V.pid), f = $('dlQaForm'); f.innerHTML = dealForm(p, p.stages[0]) + '<button type="submit" class="ld-p ld-go">+ Add deal to ' + esc(p.name) + '</button>'; wirePrice(f); }
    qa.addEventListener('click', function (e) { if (e.target.closest('#dlQaTab')) { open = !open; paint(); } else if (e.target.closest('[data-q=close]')) { open = false; paint(); } });
    qa.addEventListener('submit', function (e) { e.preventDefault(); var f = $('dlQaForm'), r = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) r[x.name] = String(x.value || '').trim(); }); if (!r.name && !r.number) return toast('Add a deal name or number'); addManual([r], V.pid); fillF(); });
    window.__dlQaShow = function (on) { qa.style.display = on ? '' : 'none'; if (on) paint(); };
  }
  var CSS = '#dealsView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 80px;font-family:inherit;-webkit-overflow-scrolling:touch}#dealsView *{box-sizing:border-box}.dl-btn{font:600 .8rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:9px 16px;cursor:pointer}' +
    '.dl-tr{grid-template-columns:34px minmax(150px,2fr) 124px 1.4fr 1.2fr 1.2fr .7fr 1.2fr 1fr 1fr!important;min-width:1010px}.dl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px}.dl-grid label{display:flex;flex-direction:column;gap:3px;font-size:.72rem;opacity:.9}.dl-bulk{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;padding:8px 10px;border:1px solid var(--accent);border-radius:12px;background:rgba(var(--accent-rgb),.08)}.dl-call{text-decoration:none;margin-left:4px}.dl-th{cursor:default}.dl-ov .dl-rec{max-width:640px}.dl-rh{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.dl-rh button{border:0!important;background:transparent!important;font-size:1.1rem!important}' +
    '.dl-props{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}.dl-props div{background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:8px 10px}.dl-props i{display:block;font-style:normal;font-size:.68rem;opacity:.6;text-transform:uppercase;letter-spacing:.05em}.dl-props b{font-size:.85rem}' +
    '.dl-sec{display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--border);padding-top:10px;font-size:.82rem}.dl-li{padding:5px 0;border-bottom:1px solid var(--border)}.dl-li i{opacity:.6;font-style:normal;margin-left:6px}.dl-sec button{align-self:flex-start}' +
    '.dl-pgcards{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;overflow:visible!important;max-height:none!important;height:auto!important}.dl-pgh{display:flex;align-items:baseline;gap:10px;margin:6px 2px 10px;font-size:1.05rem}.dl-pager{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin:14px 0}.dl-pn{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.dl-pn button{min-width:34px;height:34px;padding:0 10px;border:0;border-radius:12px;background:rgba(255,255,255,.05);color:inherit;font:600 .8rem inherit;font-family:inherit;cursor:pointer}.dl-pn button.on{background:rgba(var(--accent-rgb),.28);text-shadow:0 0 10px rgba(var(--accent-rgb),.9)}.dl-pn button:disabled{opacity:.35;cursor:default}.dl-pn i{opacity:.5;font-style:normal}.dl-pc{font-size:.8rem;opacity:.7}.dl-lbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}.dl-lbar .dl-pager{margin:8px 0}.dl-ps select{margin-left:6px}.dl-more{display:block;width:100%;margin:12px 0;height:44px;border:0;border-radius:16px;background:rgba(var(--accent-rgb),.14);color:inherit;font:700 .85rem inherit;font-family:inherit;text-shadow:0 0 12px rgba(var(--accent-rgb),.8)}.dl-end{text-align:center;opacity:.5;font-size:.75rem;margin:10px 0}' +
    '.dl-sw{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 -12px;align-items:flex-start}.dl-sw::-webkit-scrollbar{display:none}.dl-swp{flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always;padding:0 12px;min-height:60vh}.dl-swp .dl-pgcards{grid-template-columns:1fr}.dl-swh{display:flex;align-items:baseline;gap:10px;margin:4px 2px 10px;font-size:1.05rem}' +
    'html body #dealsView .tc-wrap>:is(.dl-sw,.dl-pgh,.dl-pgcards,.dl-pager,.dl-lbar,.dl-bulk,.tc-tbl){order:9!important}html body #dealsView .dl-chips{flex-wrap:nowrap!important;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 0 6px}html body #dealsView .dl-chips::-webkit-scrollbar{display:none}html body #dealsView .dl-chips .tt-chip{flex:0 0 auto}' +
    '@media(max-width:640px){#dealsView{padding:12px 12px 90px}}';
  function init() {
    var v = $('dealsView'); if (!v) return;
    if (!$('dlStyle')) { var s = document.createElement('style'); s.id = 'dlStyle'; s.textContent = CSS; document.head.appendChild(s); }
    v.innerHTML = '<div id="dlMain"></div>'; buildQuick();
    v.addEventListener('click', onClick);
    v.addEventListener('input', function (e) { if (e.target.id === 'dlQ') { V.q = e.target.value; V.pg = 0; V.lp = 0; clearTimeout(V._qt); V._qt = setTimeout(render, 160); } });
    v.addEventListener('change', function (e) { if (e.target.id === 'dlStage') { V.stage = e.target.value; V.lp = 0; } else if (e.target.id === 'dlPlan') V.plan = e.target.value; else if (e.target.id === 'dlTag') V.tag = e.target.value;
      else if (e.target.id === 'dlSaved') { var D = load(), f = D.saved[+e.target.value]; if (f) { V.q = f.q; V.stage = f.stage; V.plan = f.plan; V.tag = f.tag; if (f.pid) V.pid = f.pid; } }
      else if (e.target.id === 'dlPs') { V.ps = +e.target.value || 25; V.lp = 0; try { localStorage.setItem('hub_r203_ps', String(V.ps)); } catch (er) {} }
      else if (e.target.classList.contains('dl-mv')) { if (e.target.value) moveTo(e.target.getAttribute('data-key'), e.target.value); return; }
      else if (e.target.id === 'dlBulkFollow') { var fd = e.target.value, D3 = load(); if (!fd) return; try { window.hubSafety && window.hubSafety.guard('Bulk follow-up date'); } catch (er) {} Object.keys(V.sel).forEach(function (k) { (D3.meta[k] = D3.meta[k] || {}).follow = fd; }); save(D3); V.sel = {}; toast('Follow-up set'); }
    else if (e.target.id === 'dlBulkStage') { var st = e.target.value, D2 = load(); if (!st) return; try { window.hubSafety && window.hubSafety.guard('Bulk stage change'); } catch (er) {} Object.keys(V.sel).forEach(function (k) { var man = D2.manual.filter(function (m) { return m.id === k; })[0]; D2.place[k] = { pipeline: V.pid, stage: st, ts: Date.now() }; if (man) { man.stage = st; man.pipeline = V.pid; } }); save(D2); V.sel = {}; toast('Moved'); }
      else return; render(); });
    v.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.cm-pc'); if (c) { V.drag = c.getAttribute('data-key'); try { e.dataTransfer.setData('text/plain', V.drag); e.dataTransfer.effectAllowed = 'move'; } catch (er) {} } });
    v.addEventListener('dragover', function (e) { if (V.drag && e.target.closest('.cm-col')) e.preventDefault(); });
    v.addEventListener('drop', function (e) { var c = e.target.closest('.cm-col'); if (c && V.drag) { e.preventDefault(); var k = V.drag, st = c.getAttribute('data-col'); V.drag = null; moveTo(k, st); } });
    var prev = window.hubShow;
    window.hubShow = function (w) {
      if (w === 'dealboard') {
        try { syncNow(current); } catch (e) {}
        ['fDay', 'fDeals', 'crmView', 'tasksView', 'lostView', 'ticketsView', 'dashView'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        ['ldQa', 'tcQa'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        v.style.display = 'block'; current = 'dealboard';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'dealboard'); });
        render(); if (window.__dlQaShow) window.__dlQaShow(true); return;
      }
      v.style.display = 'none'; if (window.__dlQaShow) window.__dlQaShow(false);
      return prev.apply(this, arguments);
    };
    updateBadge(); setInterval(function () { if (current !== 'dealboard') updateBadge(); }, 5000);
    if (window.hubXF) window.hubXF.bind('dealsView', 'dl', render);
    window.hubDeals = { repairMerges: function () { if (!Object.keys(loadRO().merge || {}).length) return 0; var D = load(), L = deals().list, by = {}, ch = false; L.forEach(function (d) { by[d.key] = d; }); var N = {}; Object.keys(D.merge || {}).forEach(function (k) { var v = D.merge[k], t = mergeTo(v, by), cur = v && typeof v === 'object' ? v.to : v, want = t || cur, fk = (t && mergeFrom(k, t, by)) || k; if (!(v && typeof v === 'object') || v.to !== want || fk !== k) ch = true; N[fk] = (v && typeof v === 'object' && v.kl) ? { to: want, kl: 1 } : { to: want }; }); if (ch) { D.merge = N; save(D); } return ch; }, mergeTarget: function (v) { return v && typeof v === 'object' ? v.to : v; }, placeOf: function (key) { var p = loadRO().place[key]; return p ? JSON.parse(JSON.stringify(p)) : null; }, setPlace: function (key, p, quiet) { var D = load(); if (p) D.place[key] = p; else delete D.place[key]; save(D); if (!quiet) render(); return true; }, followOf: function (key) { return ((loadRO().meta[key] || {}).follow) || ''; }, setFollow: function (key, v, quiet) { var D = load(), m = D.meta[key] = D.meta[key] || {}; if (v) m.follow = v; else delete m.follow; save(D); if (!quiet) render(); return true; }, mergeMany: function (pairs, auto) { if (!pairs || !pairs.length) return 0; var D = load(); D.merge = D.merge || {}; var by = {}; deals().list.forEach(function (d) { by[d.key] = d; }); var H = []; try { H = JSON.parse(localStorage.getItem('hub_r106_merges') || '[]'); } catch (e) {} var n = 0;   // Round 162: many merges, one save, one redraw
      pairs.forEach(function (pr) { var from = pr[0], to = pr[1]; if (!from || !to || from === to) return; for (var g = 0; g < 20 && D.merge[to] && typeof D.merge[to] === 'object' && D.merge[to].to && D.merge[to].to !== to; g++) to = D.merge[to].to; if (to === from) return; D.merge[from] = pr[2] ? { to: to, kl: 1 } : { to: to }; var nf = by[from], nt = by[to]; var h = { ts: Date.now(), from: from, to: to, fromName: nf ? (nf.name || '(no name)') : from, toName: nt ? (nt.name || '(no name)') : to }; if (auto) h.auto = 1; H.unshift(h); n++; });
      try { localStorage.setItem('hub_r106_merges', JSON.stringify(H.slice(0, 400))); } catch (e) {} if (n) { save(D); render(); } return n; }, mergeInto: function (from, to) { if (!from || !to || from === to) return false; var D = load(); D.merge = D.merge || {}; for (var g = 0; g < 20 && D.merge[to] && typeof D.merge[to] === 'object' && D.merge[to].to && D.merge[to].to !== to; g++) to = D.merge[to].to; if (to === from) return false;   // Round 124: merging into a deal that was itself merged goes to its final deal
 D.merge[from] = { to: to }; try { var H = JSON.parse(localStorage.getItem('hub_r106_merges') || '[]'), nm = function (k) { var d = deals().list.filter(function (x) { return x.key === k; })[0]; return d ? (d.name || '(no name)') : k; }; H.unshift({ ts: Date.now(), from: from, to: to, fromName: nm(from), toName: nm(to) }); localStorage.setItem('hub_r106_merges', JSON.stringify(H.slice(0, 200))); } catch (e) {} save(D); render(); return true; }, unmerge: function (from) { var D = load(); if (D.merge) delete D.merge[from]; save(D); try { var H = JSON.parse(localStorage.getItem('hub_r106_merges') || '[]'); H.forEach(function (h) { if (h.from === from && !h.undone) h.undone = Date.now(); }); localStorage.setItem('hub_r106_merges', JSON.stringify(H)); } catch (e) {} render(); return true; }, appStage: function (key, stage, ts, quiet) { var D = load(); if (stage) D.place[key] = { pipeline: 'sales', stage: stage, ts: ts || Date.now() }; else delete D.place[key]; save(D); if (!quiet) render(); return true; }, appLinkRemove: function (key, url) { var D = load(), m = D.meta[key]; if (m && m.extraLinks) { m.extraLinks = m.extraLinks.filter(function (x) { return x !== url; }); save(D); render(); } return true; }, appLink: function (key, url, quiet) { var D = load(), m = D.meta[key] = D.meta[key] || {}; m.extraLinks = m.extraLinks || []; if (m.extraLinks.indexOf(url) < 0) m.extraLinks.push(url); save(D); if (!quiet) render(); return true; }, create: function (r) { var D = load(), id = uid('d'); D.manual.push({ imp: r.imp ? 1 : 0, id: id, name: r.name || '', number: r.number || '', email: r.email || '', plan: r.plan || '', billing: r.billing || '', regs: '', price: r.price || '', mvr: r.mvr || '', pipeline: 'sales', stage: r.stage || 'Lead', notes: r.notes || '', ts: Date.now() }); if (r.tags && r.tags.length) { (D.meta[id] = D.meta[id] || {}).tags = r.tags; } save(D); if (!r.quiet) render(); return id; }, remove: function (ids) { var D = load(), n = 0; (ids || []).forEach(function (k) { var it = D.manual.filter(function (m) { return m.id === k; })[0]; if (it) { D.manual = D.manual.filter(function (m) { return m.id !== k; }); delete D.place[k]; n++; } }); save(D); render(); return n; }, bulkSet: function (keys, patch) { var D = load(), n = 0; (keys || []).forEach(function (k) { var m = D.manual.filter(function (x) { return x.id === k; })[0]; if (m) { Object.keys(patch).forEach(function (f) { m[f] = patch[f]; }); n++; } }); save(D); render(); return n; }, tagEdit: function (keys, add, rem) { var D = load(); (keys || []).forEach(function (k) { var m = D.meta[k] = D.meta[k] || {}, t = (m.tags || []).filter(function (x) { return !rem || x.toLowerCase() !== rem.toLowerCase(); }); if (add && t.map(function (x) { return x.toLowerCase(); }).indexOf(add.toLowerCase()) < 0) t.push(add); m.tags = t; }); save(D); render(); },  xrows: function () { return xrows(exportList()); }, open: openDeal, openOld: openDeal, rec: function (key) { var R = deals(), d = R.list.filter(function (x) { return x.key === key; })[0]; if (!d) return null; return { d: d, notes: (R.D.notes[key] || []).concat((d.__from || []).reduce(function (a, fk) { return a.concat(R.D.notes[fk] || []); }, [])).sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }), contacts: contactsOf(d), tickets: ticketsOf(d), renewal: renewalOf(d) }; },
      addNote: function (key, text) { var D = load(); (D.notes[key] = D.notes[key] || []).push({ ts: Date.now(), text: String(text) }); save(D); render(); },
      setFollow: function (key, date, note) { var D = load(), m = D.meta[key] = D.meta[key] || {}; m.follow = date || ''; m.fnote = note || ''; save(D); render(); },
      markSent: function (key, k) { var D = load(), m = D.meta[key] = D.meta[key] || {}; m.sent = m.sent || {}; m.sent[k] = Date.now(); save(D); },
      reach: function (d) { return reachH(d); }, rxH: rxH, rxCycle: rxCycle, rxState: rxStateOf, support: supportOf, reachState: function (d, k) { return reachState(d, k); }, stages: function () { return SALES.slice(); }, moveTo: moveTo, render: render, deals: deals, report: report, fromText: fromText };
  }
  document.addEventListener('hubsort', function (e) { if (e.detail && e.detail.sec === 'deals') { try { render(); } catch (x) {} } });
  document.addEventListener('hubcalls', function () { try { var v = $('dlMain'); if (v && v.offsetParent) render(); } catch (x) {} });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
