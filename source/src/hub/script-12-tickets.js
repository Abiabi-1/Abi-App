// ===== Tickets (new tab) =====
// Added feature. Support cases with pipelines (add / rename / remove), editable stages, board and list views, and two automatic columns:
// "Today" (open tickets due or touched today) and "Closed this month". Stored in tickets_v1. Nothing in the existing sections is touched.
(function () {
  'use strict';
  var KEY = 'tickets_v1', $ = function (i) { return document.getElementById(i); };
  var DEF_CATS = ['Billing', 'Setup', 'Training', 'Bug', 'Hardware', 'Feature request', 'Other'], DEF_PRI = ['Low', 'Medium', 'High', 'Urgent'], SRC = ['Call', 'WhatsApp', 'Email', 'Walk-in', 'Day End', 'Other'];
  var V = { n: {}, pg: 0, lp: 0, pid: null, mode: 'board', q: '', pri: '', cat: '', od: false, drag: null, type: '', sub: '' };
  // ---- Round 49: ticket types (Demo, Support, Product List, Setup, Hardware Delivery, Printer Setup, Training) with sub-types (Online / Physical / AnyDesk).
  // A ticket can sit under several types at once (e.g. "demo/support"). Phrases on each type file new tickets automatically. All of it is editable.
  var DEF_TYPES = [['Demo', 'demo'], ['Support', 'support'], ['Product List', 'product list, product-list, items list, menu upload'], ['Setup', 'setup, set up, set-up, install'], ['Hardware Delivery', 'delivery, deliver, hardware'], ['Printer Setup', 'printer setup, printer set up, printer'], ['Training', 'training, train']], DEF_SUBS = ['Online', 'Physical', 'AnyDesk'];
  function tyId(n) { return 'ty-' + String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function defTypes() { return DEF_TYPES.map(function (x) { return { id: tyId(x[0]), name: x[0], subs: DEF_SUBS.slice(), rules: x[1].split(/\s*,\s*/), defSub: 'Physical' }; }); }
  var SUBHINT = [['AnyDesk', /any\s*desk/i], ['Online', /\b(online|remote|zoom|teams|google meet|meet link|video call)\b/i], ['Physical', /\b(physical|on-?site|in person|in-person|visit|walk-?in)\b/i]];
  function typeOf(id) { return (D.types || []).filter(function (x) { return x.id === id; })[0]; }
  function subFor(ty, text) {
    var i, h; for (i = 0; i < SUBHINT.length; i++) { h = SUBHINT[i]; if (h[1].test(text) && ty.subs.indexOf(h[0]) >= 0) return h[0]; }
    return ty.subs.indexOf(ty.defSub) >= 0 ? ty.defSub : (ty.subs[0] || '');
  }
  // which types does this text belong to? A phrase that sits inside a longer matching phrase of another type (setup inside "printer setup") is dropped.
  function classify(text, cat, noFallback) {
    text = String(text || '').toLowerCase(); var hits = [];
    (D.types || []).forEach(function (ty) { var best = ''; (ty.rules || []).forEach(function (ph) { ph = String(ph).trim().toLowerCase(); if (ph && text.indexOf(ph) >= 0 && ph.length > best.length) best = ph; }); if (!best && text.indexOf(ty.name.toLowerCase()) >= 0) best = ty.name.toLowerCase(); if (best) hits.push({ ty: ty, ph: best }); });
    hits = hits.filter(function (a) { return !hits.some(function (b) { return b !== a && b.ph.length > a.ph.length && b.ph.indexOf(a.ph) >= 0; }); });
    var out = hits.map(function (h) { return { t: h.ty.id, s: subFor(h.ty, text) }; });
    if (!out.length && !noFallback && D.types && D.types.length) {
      var map = { setup: 'Setup', training: 'Training', hardware: 'Hardware Delivery' }, nm = map[String(cat || '').toLowerCase()] || 'Support', ty = (D.types.filter(function (x) { return x.name === nm; })[0] || D.types[0]);
      out = [{ t: ty.id, s: subFor(ty, text) }];
    }
    return out;
  }
  function ttOf(t) { return (t.tt || []).filter(function (x) { return typeOf(x.t); }); }
  function ttLabel(x) { var ty = typeOf(x.t); return ty ? (x.s ? x.s + ' ' + ty.name : ty.name) : ''; }
  function ttText(t) { return [t.subject, t.desc, t.deal].join(' '); }
  function ensureTypes() { var ch = false; D.tickets.forEach(function (t) { if (!Array.isArray(t.tt)) { t.tt = classify(ttText(t), t.category); t.ttAuto = true; ch = true; } }); return ch; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function dkey(ts) { var d = new Date(ts == null ? Date.now() : ts), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function fmt(ts) { var d = new Date(ts); if (window.hubTime && !isNaN(d)) return window.hubTime.dt(ts); return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  function toast(m) { var t = document.createElement('div'); t.className = 'bk-toast show'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }
  function defaults() {
    return { v: 1, pipelines: [{ id: 'p1', name: 'Support', stages: [{ id: 's1', name: 'Pending' }, { id: 's2', name: 'Waiting on us' }, { id: 's3', name: 'Waiting on contact' }, { id: 's4', name: 'Closed all', closed: true }] }], tickets: [], types: defTypes(), cats: DEF_CATS.slice(), pris: DEF_PRI.slice(), seq: 0 };
  }
  function load() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!o || typeof o !== 'object' || !Array.isArray(o.pipelines) || !o.pipelines.length) return defaults();
    o.tickets = Array.isArray(o.tickets) ? o.tickets : []; o.cats = o.cats && o.cats.length ? o.cats : DEF_CATS.slice(); o.pris = o.pris && o.pris.length ? o.pris : DEF_PRI.slice(); o.seq = o.seq || 0; if (!Array.isArray(o.types) || !o.types.length) o.types = defTypes(); return o;
  }
  var D = load(); try { if (ensureTypes()) { localStorage.setItem(KEY, JSON.stringify(D)); } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { toast('Could not save: storage is full or blocked'); } }
  function reloadD() { D = load(); try { ensureTypes(); } catch (e) {} }
  function pipe(id) { return D.pipelines.filter(function (p) { return p.id === id; })[0] || D.pipelines[0]; }
  function stageOf(p, id) { return p.stages.filter(function (s) { return s.id === id; })[0]; }
  function isClosed(t) { var p = pipe(t.pipeline), s = stageOf(p, t.stage); return !!(s && s.closed); }
  function openTickets() { return D.tickets.filter(function (t) { return !isClosed(t); }); }
  // ---- Day End "Tickets Attended" entries become tickets (closed, on their day) and stay in step with Day End ----
  function hash(str) { var h = 5381, i; for (i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function syncDayEnd() {
    var days; try { days = readDays(); } catch (e) { return false; }
    var p = D.pipelines[0], closed = p.stages.filter(function (s) { return s.closed; })[0] || p.stages[p.stages.length - 1], want = {}, changed = false;
    Object.keys(days).sort().forEach(function (k) {
      var hs = (days[k] && days[k].hours) || {}, n = 0;
      Object.keys(hs).sort().forEach(function (hk) {
        ((hs[hk] || {}).tickets || []).forEach(function (e) {
          var text = typeof e === 'string' ? e : (e && (e.notes || e.deal || '')) || ''; text = String(text).trim(); if (!text) return;
          n++; var id = 'de-' + hash(k + '|' + hk + '|' + text); if (D.hidden && D.hidden[id]) return; var m = text.match(/^\[\[([^\]]+)\]\s*([^\]]*)\]\s*([\s\S]*)$/), subj, body = text, contact = '';
          if (m) { subj = '[' + m[1] + '] ' + m[2]; body = m[3]; contact = m[2]; } else subj = text.split(/[.\n]/)[0].slice(0, 70);
          want[id] = { id: id, no: 'D' + k.replace(/-/g, '').slice(2) + '-' + n, pipeline: p.id, stage: closed.id, subject: subj.trim().slice(0, 90), desc: body, deal: '', priority: D.pris[1] || D.pris[0], category: '', source: 'Day End', due: '', created: Date.parse(k + 'T' + hk + ':00') || Date.now(), updated: Date.parse(k + 'T' + hk + ':00') || Date.now(), closed: Date.parse(k + 'T' + hk + ':00') || Date.now(), resolution: 'Logged in Day End', notes: [], history: [], auto: true, dayKey: k };
        });
      });
    });
    var have = {}; D.tickets.forEach(function (t) { if (t.auto) have[t.id] = t; });
    Object.keys(want).forEach(function (id) { if (!have[id] && !D.tickets.some(function (t) { return t.id === id; })) { want[id].tt = classify(ttText(want[id]), ''); want[id].ttAuto = true; D.tickets.push(want[id]); changed = true; } });
    var keep = D.tickets.filter(function (t) { if (t.auto && !want[t.id] && !t.touched) { changed = true; return false; } return true; });
    if (keep.length !== D.tickets.length) D.tickets = keep;
    if (changed) save();
    return changed;
  }
  // people and deals that already exist (Contacts, Day End deals) for the contact picker
  function candidates() {   // Round 47: deal names only (no contacts, no numbers, no emails)
    var out = [], seen = {};
    try { eachTask(readDays(), function (t) { var n = String(t.deal || '').trim(); if (n && !seen[n.toLowerCase()]) { seen[n.toLowerCase()] = 1; out.push({ name: n, number: '', email: '', deal: n }); } }); } catch (e) {}
    return out;
  }
  function updateBadge() { var b = $('ticketBadge'); if (b) { reloadD(); try { syncDayEnd(); } catch (e) {} b.textContent = String(openTickets().length); } }
  function overdue(t) { return !isClosed(t) && t.due && t.due < dkey(); }
  function isToday(t) { var k = dkey(); return !isClosed(t) && (t.due === k || dkey(t.updated) === k || dkey(t.created) === k); }
  function closedThisMonth(t) { return isClosed(t) && t.closed && dkey(t.closed).slice(0, 7) === dkey().slice(0, 7); }
  function match(t) {
    if (window.hubXF && !window.hubXF.pass('tc', { ts: t.updated, email: t.email, fu: t.due, due: t.due, status: isClosed(t) ? 'closed' : 'open', created: t.created, phone: !!String(t.number || '').replace(/\D/g, ''), note: !!((t.notes || []).length || t.desc), wa: function () { return window.hubDeals && hubDeals.reachState ? hubDeals.reachState({ numbers: [t.number || ''], email: t.email, meta: {} }, 'wa') : ''; }, mail: function () { return t.email ? 'none' : 'bad'; } })) return false;
    if (V.type && !ttOf(t).some(function (x) { return x.t === V.type && (!V.sub || x.s === V.sub); })) return false;
    if (V.pri && t.priority !== V.pri) return false; if (V.cat && t.category !== V.cat) return false; if (V.od && !overdue(t)) return false;
    var q = V.q.trim().toLowerCase(); if (!q) return true; var dg = q.replace(/\D/g, '');
    if (dg.length >= 3 && String(t.number || '').replace(/\D/g, '').indexOf(dg) >= 0) return true;
    return [t.subject, t.desc, t.contact, t.deal, t.email, t.category, ttOf(t).map(ttLabel).join(' '), '#' + t.no, (t.notes || []).map(function (n) { return n.text; }).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  function cleanP(v, k) { try { if (!window.hubPrivacy || window.hubPrivacy.cfg().block === false || /^(priority|category|source|due|stage)$/.test(k)) return v; return window.hubPrivacy.cleanText(v); } catch (e) { return v; } }
  function ttPills(t) { return ttOf(t).map(function (x) { var ty = typeOf(x.t); return '<span class="cm-pill tt-pill" title="' + esc(ttLabel(x)) + '"><b>' + esc(ty.name) + '</b>' + (x.s ? ' · ' + esc(x.s) : '') + '</span>'; }).join(''); }
  function pill(t) { return '<span class="tc-pri tc-' + String(t.priority || '').toLowerCase() + '">' + esc(t.priority || '') + '</span>'; }
  // Round 86: tickets due today or overdue sort to the top of their column and glow (data-due on the card)
  function dueRank(t) { return isClosed(t) ? 2 : overdue(t) ? 0 : (t.due && t.due === dkey()) ? 1 : 2; }
  function dueAttr(t) { var r = dueRank(t); return r === 0 ? ' data-due="od"' : r === 1 ? ' data-due="today"' : ''; }
  function cardH(t) {
    var last = (t.notes || []).slice(-1)[0], nt = last ? last.text : (t.desc || ''), ph = '';
    return '<div class="cm-pc tc-card" draggable="true" data-id="' + t.id + '" data-a="open"' + dueAttr(t) + '><b>' + esc(t.subject) + '</b>' + (t.deal ? '<div class="cm-sub">' + esc(t.deal) + '</div>' : '') + (ph ? '<div class="cm-sub">' + esc(ph) + '</div>' : '') +
      '<div class="cm-pcm">' + (function () { var sg = stageOf(pipe(t.pipeline), t.stage); return sg ? '<span class="cm-pill" data-tstage="1">' + esc(sg.name) + '</span>' : ''; })() + pill(t) + ttPills(t) + (t.category ? '<span class="cm-pill">' + esc(t.category) + '</span>' : '') + (t.due ? '<span class="cm-pill' + (overdue(t) ? ' r' : '') + '">Due ' + esc(t.due) + '</span>' : '') + '</div>' +
      '<div class="cm-sub">Updated ' + esc(fmt(t.updated)) + '</div>' + (nt ? '<div class="cm-sub cm-nl">Note: ' + esc(String(nt).slice(0, 70)) + (String(nt).length > 70 ? '…' : '') + '</div>' : '') +
      '<select class="dl-mv" data-a="mvt" data-id="' + t.id + '" aria-label="Move to stage"><option value="">Move to…</option>' + pipe(t.pipeline).stages.filter(function (x) { return x.id !== t.stage; }).map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join('') + '</select></div>';
  }
  // type chips (like the Deals sections): one row for the types, a second row for the sub-types of the chosen type
  function typeBar(p) {
    var base = D.tickets.filter(function (t) { return t.pipeline === p.id; }), n = function (f) { return base.filter(f).length; };
    var row1 = '<button type="button" class="tt-chip' + (V.type ? '' : ' on') + '" data-a="ttype" data-id="">All types <em>' + base.length + '</em></button>' + D.types.map(function (ty) { var c = n(function (t) { return ttOf(t).some(function (x) { return x.t === ty.id; }); }); return '<button type="button" class="tt-chip' + (V.type === ty.id ? ' on' : '') + '" data-a="ttype" data-id="' + ty.id + '">' + esc(ty.name) + ' <em>' + c + '</em></button>'; }).join('');
    var cur = typeOf(V.type), row2 = '';
    if (cur) row2 = '<div class="tt-row tt-sub"><button type="button" class="tt-chip' + (V.sub ? '' : ' on') + '" data-a="tsub" data-id="">All ' + esc(cur.name) + '</button>' + cur.subs.map(function (sb) { var c = n(function (t) { return ttOf(t).some(function (x) { return x.t === cur.id && x.s === sb; }); }); return '<button type="button" class="tt-chip' + (V.sub === sb ? ' on' : '') + '" data-a="tsub" data-id="' + esc(sb) + '">' + esc(sb + ' ' + cur.name) + ' <em>' + c + '</em></button>'; }).join('') + '</div>';
    return '<div class="tt-bar"><div class="tt-row">' + row1 + '</div>' + row2 + '</div>';
  }
  // a ticket is linked to a deal by the deal's name when the deal name appears in the ticket name (round 49)
  function linkByName() {
    var names; try { names = candidates().map(function (c) { return c.name; }).filter(function (n) { return n.length >= 4; }).sort(function (a, b) { return b.length - a.length; }); } catch (e) { return false; }
    var ch = false; if (!names.length) return false;
    D.tickets.forEach(function (t) {
      if (t.deal || t.dealNo) return; var low = String(t.subject || '').toLowerCase(), i, nm, at;
      for (i = 0; i < names.length; i++) { nm = names[i].toLowerCase(); at = low.indexOf(nm); if (at < 0) continue; if ((at > 0 && /[a-z0-9]/.test(low.charAt(at - 1))) || /[a-z0-9]/.test(low.charAt(at + nm.length) || ' ')) continue; t.deal = names[i]; t.dealAuto = true; ch = true; break; }
    });
    if (ch) save(); return ch;
  }

  // R205: tickets as type pages (like Deals stage pages) + paged list (25 / 50 / 100)
  function PH() { try { return window.matchMedia('(max-width:820px)').matches; } catch (e) { return false; } }
  function PS() { var n = 25; try { n = +localStorage.getItem('hub_r203_ps') || 25; } catch (e) {} return n === 50 || n === 100 ? n : 25; }
  function pagerT(total, size, pg, act, withSel) {
    if (!total) return ''; var pages = Math.ceil(total / size), from = pg * size + 1, to = Math.min(total, pg * size + size), nums = [], i;
    for (i = 0; i < pages; i++) { if (i === 0 || i === pages - 1 || Math.abs(i - pg) <= 1) nums.push(i); else if (nums[nums.length - 1] !== -1) nums.push(-1); }
    var sel = withSel ? '<label class="dl-ps">Per page<select id="tkPs">' + [25, 50, 100].map(function (n) { return '<option' + (n === PS() ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' : '';
    return '<div class="dl-pager"><span class="dl-pc">' + from + '–' + to + ' of ' + total + '</span>' + sel + '<div class="dl-pn"><button type="button" data-a="' + act + '" data-id="' + (pg - 1) + '"' + (pg <= 0 ? ' disabled' : '') + '>‹ Prev</button>' +
      nums.map(function (n) { return n < 0 ? '<i>…</i>' : '<button type="button" class="' + (n === pg ? 'on' : '') + '" data-a="' + act + '" data-id="' + n + '">' + (n + 1) + '</button>'; }).join('') +
      '<button type="button" data-a="' + act + '" data-id="' + (pg + 1) + '"' + (pg >= pages - 1 ? ' disabled' : '') + '>Next ›</button></div></div>';
  }
  function forType(id, sub) { var t0 = V.type, s0 = V.sub, r; V.type = id; V.sub = sub || ''; try { r = D.tickets.filter(function (t) { return t.pipeline === V.pid && match(t); }); } finally { V.type = t0; V.sub = s0; } return r.sort(function (a, b) { return dueRank(a) - dueRank(b) || b.updated - a.updated; }); }
  function cardsT(items, id) {
    var n = V.n[id] || 25, vis = items.slice(0, n);
    return '<div class="cm-cards dl-pgcards">' + (vis.length ? vis.map(cardH).join('') : '<div class="cm-sub cm-empty">Nothing here</div>') + '</div>' + (items.length > n ? '<button type="button" class="dl-more" data-a="tmore" data-id="' + esc(id) + '">Show ' + Math.min(25, items.length - n) + ' more</button>' : items.length > 25 ? '<div class="dl-end">All ' + items.length + ' shown</div>' : '');
  }
  function typePages(p, all) {
    if (!PH()) {
      var pgs = Math.max(1, Math.ceil(all.length / 40)); V.pg = Math.max(0, Math.min(V.pg || 0, pgs - 1));
      var items = all.slice().sort(function (a, b) { return dueRank(a) - dueRank(b) || b.updated - a.updated; });
      var ty = typeOf(V.type), nm = ty ? ty.name + (V.sub ? ' · ' + V.sub : '') : 'All types';
      return '<div class="dl-pgh"><b>' + esc(nm) + '</b><span class="cm-sub">' + all.length + ' tickets</span></div><div class="cm-cards dl-pgcards">' + (items.length ? items.slice(V.pg * 40, V.pg * 40 + 40).map(cardH).join('') : '<div class="cm-sub cm-empty">Nothing here</div>') + '</div>' + (pgs > 1 ? pagerT(all.length, 40, V.pg, 'tpg') : '');
    }
    var ids = [''].concat(D.types.map(function (t) { return t.id; })), ci = Math.max(0, ids.indexOf(V.type));
    return '<div class="dl-sw" id="tkSw">' + ids.map(function (id, i) { var ty = typeOf(id), items = forType(id, ''); window.__tkPages = window.__tkPages || {}; window.__tkPages[id] = items;
      return '<div class="dl-swp" data-i="' + i + '" data-id="' + esc(id) + '" data-f="' + (i === ci ? 1 : 0) + '"><div class="dl-swh"><b>' + esc(ty ? ty.name : 'All types') + '</b><span class="cm-sub">' + items.length + ' tickets</span></div>' + (i === ci ? cardsT(items, id) : '') + '</div>'; }).join('') + '</div>';
  }
  function wireT() {
    var sw = $('tkSw'); if (!sw || sw.__w) return; sw.__w = 1; var ids = [''].concat(D.types.map(function (t) { return t.id; })), ci = Math.max(0, ids.indexOf(V.type));
    sw.scrollLeft = sw.clientWidth * ci; var tm = 0;
    sw.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(function () {
      var i = Math.round(sw.scrollLeft / Math.max(1, sw.clientWidth)); if (i < 0 || i >= ids.length || ids[i] === V.type) return; V.type = ids[i]; V.sub = '';
      var pg = sw.querySelector('.dl-swp[data-i="' + i + '"]'); if (pg && pg.getAttribute('data-f') !== '1') { pg.setAttribute('data-f', '1'); pg.insertAdjacentHTML('beforeend', cardsT((window.__tkPages || {})[ids[i]] || [], ids[i])); }
      var chips = document.querySelectorAll('#ticketsView .tt-bar > .tt-row:first-child .tt-chip'); chips.forEach(function (c, k) { c.classList.toggle('on', k === i); if (k === i && c.scrollIntoView) { try { c.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} } });
      var sub = document.querySelector('#ticketsView .tt-sub'); if (sub) sub.remove();
    }, 90); }, { passive: true });
  }
  function render() {
    var v = $('ticketsView'); if (!v) return; reloadD(); try { syncDayEnd(); } catch (e) {} try { linkByName(); } catch (e) {}
    var p = pipe(V.pid); V.pid = p.id;
    var all = D.tickets.filter(function (t) { return t.pipeline === p.id && match(t); }), body;
    if (V.mode === 'board') {
      body = typePages(p, all);
        } else {
      body = '<div class="tc-tbl"><div class="tc-tr tc-th"><span>#</span><span>Subject</span><span>Deal</span><span>Stage</span><span>Priority</span><span>Type</span><span>Due</span><span>Updated</span></div>' +
        (function () { var srt = all.sort(function (a, b) { return b.updated - a.updated; }); V.lp = Math.max(0, Math.min(V.lp || 0, Math.ceil(srt.length / PS()) - 1)); V.__sl = srt.slice(V.lp * PS(), V.lp * PS() + PS()); V.__tot = srt.length; return V.__sl; })().map(function (t, ix) { ix += V.lp * PS(); var s = stageOf(p, t.stage); return '<div class="tc-tr" data-a="open" data-id="' + t.id + '"><span>' + (ix + 1) + '</span><span>' + esc(t.subject) + '</span><span>' + esc(t.deal || '') + '</span><span>' + esc(s ? s.name : '') + '</span><span>' + pill(t) + '</span><span class="tt-cell">' + (ttOf(t).map(function (x) { return '<i class="tt-tag">' + esc(ttLabel(x)) + '</i>'; }).join('') || esc(t.category)) + '</span><span class="' + (overdue(t) ? 'od' : '') + '">' + esc(t.due) + '</span><span>' + esc(fmt(t.updated)) + '</span></div>'; }).join('') + (all.length ? '' : '<div class="tc-empty">No tickets match.</div>') + '</div>' + pagerT(V.__tot, PS(), V.lp || 0, 'tlp', true);
    }
    v.innerHTML = '<div class="tc-wrap"><div class="tc-head"><h1>Tickets</h1><div class="tc-sub2">' + openTickets().length + ' open · ' + D.tickets.length + ' total</div></div>' +
      '<div class="tc-bar">'+
      '<div class="tc-seg"><button type="button" class="' + (V.mode === 'board' ? 'on' : '') + '" data-a="mode" data-v="board">Board</button><button type="button" class="' + (V.mode === 'list' ? 'on' : '') + '" data-a="mode" data-v="list">List</button></div></div>' +
      typeBar(p) +
      '<div class="tc-bar"><input type="search" id="tcQ" placeholder="Search subject, deal, note" value="' + esc(V.q) + '" autocomplete="off"><div class="tc-fsel"><select id="tcPri"><option value="">Any priority</option>' + D.pris.map(function (x) { return '<option' + (V.pri === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select><select id="tcCat"><option value="">Any category</option>' + D.cats.map(function (x) { return '<option' + (V.cat === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' + (window.hubXF ? window.hubXF.ui('tc', ['act', 'created', 'tstatus', 'wa', 'note', 'fu']) : '') + '<label class="tc-chk"><input type="checkbox" id="tcOd"' + (V.od ? ' checked' : '') + '> Overdue only</label></div>' +
      '<div class="tc-tools"><button type="button" class="tc-p" data-a="new">+ New ticket</button><div class="tc-more"><button type="button" data-a="stages">Edit stages</button><button type="button" data-a="types">Types &amp; automations</button><button type="button" data-a="lists">Categories &amp; priorities</button><button type="button" data-a="xlsx">Export Excel</button><button type="button" data-a="html">Download Report</button><button type="button" data-a="copy">Copy</button><button type="button" data-a="impf" title="Import an Excel export, a Download Report .html, or a .txt/.csv file">Import file</button><button type="button" data-a="impp">Paste report</button></div></div></div>' + body + '</div>';
    v.classList.toggle('dl-board', V.mode === 'board'); try { wireT(); } catch (e) {}
    var q = $('tcQ'); if (q && V._focus) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); V._focus = false; }
    updateBadge();
  }
  function modal(title, html, onSubmit, wide) {
    var o = document.createElement('div'); o.className = 'tc-ov';
    o.innerHTML = '<form class="tc-modal' + (wide ? ' wide' : '') + '"><h3>' + esc(title) + '</h3>' + html + '<div class="tc-mb"><button type="button" data-x="1">Close</button>' + (onSubmit ? '<button type="submit" class="tc-p">Save</button>' : '') + '</div></form>';
    document.body.appendChild(o); var f = o.querySelector('form');
    o.addEventListener('mousedown', function (e) { o._down = e.target === o; }); o.addEventListener('click', function (e) { if ((e.target === o && o._down) || e.target.getAttribute('data-x')) o.remove(); });
    if (onSubmit) f.addEventListener('submit', function (e) { e.preventDefault(); var r = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) r[x.name] = x.type === 'checkbox' ? x.checked : x.value; }); if (onSubmit(r, o) !== false) o.remove(); });
    setTimeout(function () { var i = f.querySelector('input:not([type=hidden]),textarea,select'); if (i) i.focus(); }, 30);
    return o;
  }
  function sel(name, opts, cur, blank) { return '<select name="' + name + '">' + (blank ? '<option value="">' + blank + '</option>' : '') + opts.map(function (x) { var v = typeof x === 'object' ? x.id : x, l = typeof x === 'object' ? x.name : x; return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>'; }
  function typeRows(t) {
    var cur = {}; (t ? ttOf(t) : []).forEach(function (x) { cur[x.t] = x.s; });
    return '<div class="tt-form"><b>Type <i>(pick every one that applies)</i></b>' + D.types.map(function (ty) {
      var on = cur[ty.id] !== undefined;
      return '<div class="tt-fr' + (on ? ' on' : '') + '"><label class="tc-chk"><input type="checkbox" name="tt_' + ty.id + '"' + (on ? ' checked' : '') + '> ' + esc(ty.name) + '</label><select name="ts_' + ty.id + '" aria-label="' + esc(ty.name) + ' kind">' + ty.subs.map(function (sb) { return '<option value="' + esc(sb) + '"' + ((on ? cur[ty.id] : ty.defSub) === sb ? ' selected' : '') + '>' + esc(sb + ' ' + ty.name) + '</option>'; }).join('') + '</select></div>';
    }).join('') + '</div>';
  }
  function readTypes(r) { var out = []; D.types.forEach(function (ty) { if (r['tt_' + ty.id]) out.push({ t: ty.id, s: r['ts_' + ty.id] || ty.defSub }); }); return out; }
  function openTicket(id) {
    var t = id ? D.tickets.filter(function (x) { return x.id === id; })[0] : null, p = t ? pipe(t.pipeline) : pipe(V.pid);
    var hist = t ? (t.history || []).concat((t.notes || []).map(function (n) { return { ts: n.ts, note: n.text }; })).sort(function (a, b) { return b.ts - a.ts; }) : [];
    var html = '<label>Subject<input name="subject" value="' + esc(t ? t.subject : '') + '" required></label><label>Description<textarea name="desc" rows="3">' + esc(t ? t.desc : '') + '</textarea></label>' +
      '<div class="tc-row"><label>Deal (optional)<input name="deal" list="tcDeals" autocomplete="off" value="' + esc(t ? t.deal : '') + '"></label></div><datalist id="tcDeals">' + candidates().filter(function (c) { return c.name; }).slice(0, 400).map(function (c) { return '<option value="' + esc(c.name) + '"></option>'; }).join('') + '</datalist>' +
      typeRows(t) +
      '<div class="tc-row"><label>Stage' + sel('stage', p.stages, t ? t.stage : p.stages[0].id) + '</label><label>Priority' + sel('priority', D.pris, t ? t.priority : D.pris[1] || D.pris[0]) + '</label></div>' +
      '<div class="tc-row"><label>Category' + sel('category', D.cats, t ? t.category : '', '—') + '</label><label>Source' + sel('source', SRC, t ? t.source : 'Call') + '</label></div>' +
      '<div class="tc-row"><label>Due date<input name="due" type="date" value="' + esc(t ? t.due : '') + '"></label><label>Resolution (when closing)<input name="resolution" value="' + esc(t ? t.resolution : '') + '"></label></div>' +
      (t ? '<label>Add a note<textarea name="newnote" rows="2" placeholder="Log what happened"></textarea></label><div class="tc-hist"><b>Timeline</b>' + (hist.length ? hist.map(function (h) { return '<div class="tc-h"><i>' + esc(fmt(h.ts)) + '</i> ' + (h.note ? esc(h.note) : 'Moved ' + esc(h.from) + ' → ' + esc(h.to)) + '</div>'; }).join('') : '<div class="tc-h">No activity yet.</div>') + '</div>' : '');
    var o = modal(t ? 'Ticket' : 'New ticket', html, function (r) {
      if (!r.subject.trim()) { toast('Add a subject'); return false; }
      var picked = readTypes(r); if (!picked.length) { toast('Pick at least one type (Demo, Support, …) and whether it is Online, Physical or AnyDesk'); return false; }
      var now = Date.now(), s = stageOf(p, r.stage), closing = s && s.closed;
      if (closing && !r.resolution.trim() && !(t && t.resolution)) { toast('Add a short resolution note to close this ticket'); return false; }
      if (!t) { D.seq++; t = { id: uid('t'), no: D.seq, pipeline: p.id, created: now, notes: [], history: [] }; D.tickets.push(t); }
      var oldStage = t.stage; ['subject', 'desc', 'deal', 'priority', 'category', 'source', 'due', 'resolution'].forEach(function (k) { t[k] = cleanP(String(r[k] || '').trim(), k); });
      if (r.stage !== oldStage) { var os = stageOf(p, oldStage); t.history.push({ ts: now, from: os ? os.name : 'New', to: s.name }); t.stage = r.stage; t.closed = closing ? now : null; }
      t.tt = picked; t.ttAuto = false; if (!String(r.deal || '').trim()) t.dealNo = true; else delete t.dealNo;
      if (r.newnote && r.newnote.trim()) t.notes.push({ ts: now, text: cleanP(r.newnote.trim(), 'note') });
      t.updated = now; t.touched = true; save(); render();
    });
    if (t) o.setAttribute('data-tid', t.id);
    else { var ff = o.querySelector('form'), hand = false; ff.addEventListener('change', function (e) { if (e.target.name && /^t[ts]_/.test(e.target.name)) hand = true; });
      var auto = function () { if (hand) return; var f = ff.elements, g = classify(f.subject.value + ' ' + f.desc.value, '', true), on = {}; g.forEach(function (x) { on[x.t] = x.s; }); D.types.forEach(function (ty) { var c = f['tt_' + ty.id]; if (!c) return; c.checked = on[ty.id] !== undefined; if (on[ty.id] !== undefined) f['ts_' + ty.id].value = on[ty.id]; c.closest('.tt-fr').classList.toggle('on', c.checked); }); };
      ff.addEventListener('input', function (e) { if (e.target.name === 'subject' || e.target.name === 'desc') auto(); }); }
    o.addEventListener('change', function (e) { var c = e.target.closest && e.target.closest('.tt-fr'); if (c && e.target.type === 'checkbox') c.classList.toggle('on', e.target.checked); });
    if (t) { var del = document.createElement('button'); del.type = 'button'; del.textContent = 'Delete ticket'; del.style.marginRight = 'auto'; del.addEventListener('click', function () { if (confirm('Delete ticket #' + t.no + '?')) { try { if (window.hubTools) window.hubTools.trash('ticket', JSON.parse(JSON.stringify(t)), 'Tickets'); } catch (e) {} if (t.auto) { D.hidden = D.hidden || {}; D.hidden[t.id] = 1; } D.tickets = D.tickets.filter(function (x) { return x.id !== t.id; }); save(); o.remove(); render(); } }); o.querySelector('.tc-mb').prepend(del); }
  }
  function moveTo(id, col) {
    var t = D.tickets.filter(function (x) { return x.id === id; })[0]; if (!t || col.indexOf('__') === 0) { if (col.indexOf('__') === 0) toast('That column fills itself'); return; }
    var p = pipe(t.pipeline), s = stageOf(p, col); if (!s || s.id === t.stage) return;
    if (s.closed && !t.resolution) { openTicket(id); toast('Add a resolution and choose the closed stage to close it'); return; }
    var os = stageOf(p, t.stage); t.history = t.history || []; t.history.push({ ts: Date.now(), from: os ? os.name : '', to: s.name }); t.stage = s.id; t.updated = Date.now(); t.touched = true; t.closed = s.closed ? Date.now() : null; save(); render();
  }
  function editPipeline() {
    var p = pipe(V.pid);
    var html = '<label>Pipeline name<input name="pname" value="' + esc(p.name) + '"></label><div class="tc-stl">' + p.stages.map(function (s, i) { return '<div class="tc-st" data-i="' + i + '"><input name="sn' + i + '" value="' + esc(s.name) + '"><label class="tc-chk"><input type="checkbox" name="sc' + i + '"' + (s.closed ? ' checked' : '') + '> closed</label><button type="button" data-m="up">↑</button><button type="button" data-m="dn">↓</button><button type="button" data-m="rm">Remove</button></div>'; }).join('') + '</div><button type="button" data-m="add">+ Add stage</button> <button type="button" data-m="delpipe">Delete this pipeline</button><div class="tc-note">Ticking "closed" makes tickets in that stage count as closed. Removing a stage asks where its tickets go.</div>';
    var o;
    o = modal('Edit pipeline', html, function (r) {
      var out = []; p.stages.forEach(function (s, i) { var nm = String(r['sn' + i] || '').trim() || s.name; out.push({ id: s.id, name: nm, closed: !!r['sc' + i] }); });
      if (!out.some(function (s) { return s.closed; })) { toast('Keep at least one closed stage'); return false; }
      p.name = String(r.pname || '').trim() || p.name; p.stages = out; D.tickets.forEach(function (t) { if (t.pipeline === p.id && !stageOf(p, t.stage)) t.stage = out[0].id; }); save(); render();
    }, true);
    o.addEventListener('click', function (e) {
      var m = e.target.getAttribute && e.target.getAttribute('data-m'); if (!m) return;
      var f = o.querySelector('form'), row = e.target.closest('.tc-st'), i = row ? +row.getAttribute('data-i') : -1;
      var cur = p.stages.map(function (s, k) { return { id: s.id, name: f.elements['sn' + k] ? f.elements['sn' + k].value : s.name, closed: f.elements['sc' + k] ? f.elements['sc' + k].checked : !!s.closed }; });
      if (m === 'up' && i > 0) { var a = cur[i]; cur[i] = cur[i - 1]; cur[i - 1] = a; }
      else if (m === 'dn' && i < cur.length - 1) { var b = cur[i]; cur[i] = cur[i + 1]; cur[i + 1] = b; }
      else if (m === 'add') cur.push({ id: uid('s'), name: 'New stage', closed: false });
      else if (m === 'rm') {
        if (cur.length < 2) return toast('A pipeline needs at least one stage');
        var gone = cur[i], left = cur.filter(function (_, k) { return k !== i; }), cnt = D.tickets.filter(function (t) { return t.pipeline === p.id && t.stage === gone.id; }).length, to = left[0].id;
        if (cnt) { var names2 = left.map(function (s, k) { return (k + 1) + ' ' + s.name; }).join('\n'), ans = prompt(cnt + ' ticket(s) are in "' + gone.name + '". Move them to which stage? Type the number:\n' + names2, '1'), k2 = parseInt(ans, 10); if (!k2 || k2 < 1 || k2 > left.length) return; to = left[k2 - 1].id; D.tickets.forEach(function (t) { if (t.pipeline === p.id && t.stage === gone.id) { t.stage = to; t.updated = Date.now(); } }); }
        cur = left;
      }
      else if (m === 'delpipe') {
        if (D.pipelines.length < 2) return toast('Keep at least one pipeline');
        var n = D.tickets.filter(function (t) { return t.pipeline === p.id; }).length;
        if (!confirm(n ? 'Delete this pipeline? Its ' + n + ' ticket(s) will move to the first stage of ' + pipe(D.pipelines.filter(function (x) { return x.id !== p.id; })[0].id).name + '.' : 'Delete this pipeline?')) return;
        var other = D.pipelines.filter(function (x) { return x.id !== p.id; })[0]; D.tickets.forEach(function (t) { if (t.pipeline === p.id) { t.pipeline = other.id; t.stage = other.stages[0].id; t.closed = null; } });
        D.pipelines = D.pipelines.filter(function (x) { return x.id !== p.id; }); V.pid = other.id; save(); o.remove(); render(); return;
      } else return;
      p.stages = cur; save(); o.remove(); render(); editPipeline();
    });
  }
  // ---- Types & automations editor ----
  function resort(includeHand) {
    var n = 0; D.tickets.forEach(function (t) { if (!includeHand && t.ttAuto === false) return; var g = classify(ttText(t), t.category); if (JSON.stringify(g) !== JSON.stringify(t.tt || [])) { t.tt = g; n++; } if (includeHand) t.ttAuto = true; });
    if (n || includeHand) save(); return n;
  }
  function editTypes(draft) {
    var T = draft || D.types.map(function (x) { return { id: x.id, name: x.name, subs: x.subs.slice(), rules: (x.rules || []).slice(), defSub: x.defSub }; });
    var html = '<div class="tc-note">Each type has its own kinds (Online / Physical / AnyDesk by default) and phrases. A new ticket whose name or description holds one of the phrases is filed under that type on its own, and under several types when it says e.g. “demo/support”.</div><div class="tt-ed">' +
      T.map(function (x, i) {
        return '<div class="tt-er" data-i="' + i + '"><div class="tt-er1"><input name="tn' + i + '" value="' + esc(x.name) + '" aria-label="Type name" placeholder="Type name"><button type="button" data-m="trm" title="Remove this type">Remove</button></div>' +
          '<label>Kinds <i>(separate with commas)</i><input name="tk' + i + '" value="' + esc(x.subs.join(', ')) + '" placeholder="Online, Physical, AnyDesk"></label>' +
          '<label>Default kind<select name="td' + i + '">' + x.subs.map(function (sb) { return '<option' + (sb === x.defSub ? ' selected' : '') + '>' + esc(sb) + '</option>'; }).join('') + '</select></label>' +
          '<label>Add to this type when the ticket name or description has… <i>(words or phrases, separate with commas)</i><input name="tr' + i + '" value="' + esc((x.rules || []).join(', ')) + '" placeholder="e.g. demo, trial"></label></div>';
      }).join('') + '</div><div class="tt-edb"><button type="button" data-m="tadd">+ Add a type</button></div><label class="tc-chk"><input type="checkbox" name="hand"> Also re-sort tickets I filed by hand with these phrases</label>';
    var o = modal('Ticket types & automations', html, function (r) {
      var out = [], names = {}, bad = '';
      T.forEach(function (x, i) {
        var nm = String(r['tn' + i] || '').trim(); if (!nm) { bad = 'Every type needs a name'; return; } if (names[nm.toLowerCase()]) { bad = 'Two types are called ' + nm; return; } names[nm.toLowerCase()] = 1;
        var subs = String(r['tk' + i] || '').split(',').map(function (z) { return z.trim(); }).filter(function (z, k, a) { return z && a.indexOf(z) === k; }); if (!subs.length) subs = DEF_SUBS.slice();
        out.push({ id: x.id, name: nm, subs: subs, rules: String(r['tr' + i] || '').split(',').map(function (z) { return z.trim(); }).filter(Boolean), defSub: subs.indexOf(r['td' + i]) >= 0 ? r['td' + i] : subs[0] });
      });
      if (bad) { toast(bad); return false; } if (!out.length) { toast('Keep at least one type'); return false; }
      var keepIds = {}; out.forEach(function (x) { keepIds[x.id] = 1; });
      D.types = out; D.tickets.forEach(function (t) { if (Array.isArray(t.tt)) { var k = t.tt.filter(function (x) { return keepIds[x.t]; }); if (k.length !== t.tt.length) { t.tt = k.length ? k : classify(ttText(t), t.category); } } });
      if (V.type && !typeOf(V.type)) { V.type = ''; V.sub = ''; }
      var n = resort(!!r.hand); save(); render(); toast('Types saved' + (n ? ' · ' + n + ' ticket' + (n === 1 ? '' : 's') + ' re-filed' : ''));
    }, true);
    o.addEventListener('click', function (e) {
      var m = e.target.getAttribute && e.target.getAttribute('data-m'); if (!m) return; var f = o.querySelector('form'), row = e.target.closest('.tt-er'), i = row ? +row.getAttribute('data-i') : -1;
      var cur = T.map(function (x, k) { var sb = f.elements['tk' + k] ? String(f.elements['tk' + k].value).split(',').map(function (z) { return z.trim(); }).filter(Boolean) : x.subs; if (!sb.length) sb = x.subs; return { id: x.id, name: f.elements['tn' + k] ? f.elements['tn' + k].value : x.name, subs: sb, defSub: f.elements['td' + k] ? f.elements['td' + k].value : x.defSub, rules: f.elements['tr' + k] ? String(f.elements['tr' + k].value).split(',').map(function (z) { return z.trim(); }).filter(Boolean) : x.rules }; });
      if (m === 'tadd') cur.push({ id: uid('ty'), name: 'New type', subs: DEF_SUBS.slice(), defSub: 'Physical', rules: [] });
      else if (m === 'trm') { if (cur.length < 2) return toast('Keep at least one type'); var gone = cur[i], c = D.tickets.filter(function (t) { return ttOf(t).some(function (x) { return x.t === gone.id; }); }).length; if (c && !confirm(c + ' ticket(s) are filed under ' + gone.name + '. They will be re-filed by the other types. Remove it?')) return; cur.splice(i, 1); }
      else return;
      o.remove(); editTypes(cur);
    });
  }
  function editLists() {
    modal('Categories & priorities', '<label>Categories (one per line)<textarea name="c" rows="7">' + esc(D.cats.join('\n')) + '</textarea></label><label>Priorities (one per line, lowest first)<textarea name="p" rows="4">' + esc(D.pris.join('\n')) + '</textarea></label>', function (r) {
      var L = function (s, d) { var a = s.split('\n').map(function (x) { return x.trim(); }).filter(function (x, i, z) { return x && z.indexOf(x) === i; }); return a.length ? a : d.slice(); };
      D.cats = L(r.c, DEF_CATS); D.pris = L(r.p, DEF_PRI); save(); render();
    });
  }
  function report() {
    var p = pipe(V.pid), L = D.tickets.filter(function (t) { return t.pipeline === p.id && match(t); }), out = ['Tickets Report — ' + p.name + ' — ' + dkey(), 'Open: ' + L.filter(function (t) { return !isClosed(t); }).length + ' | Closed: ' + L.filter(isClosed).length, ''];
    p.stages.forEach(function (s) {
      var ts = L.filter(function (t) { return t.stage === s.id; }); if (!ts.length) return; out.push(s.name + ' (' + ts.length + ')');
      ts.sort(function (a, b) { return a.created - b.created; }).forEach(function (t) {
        out.push(['#' + t.no, t.subject, t.deal || '', '', t.priority, t.category, t.due, dkey(t.created)].join(' | '));
        if (t.desc) t.desc.split('\n').forEach(function (l) { if (l.trim()) out.push('   ' + l.trim()); });
        (t.notes || []).forEach(function (n) { out.push('   Note: ' + n.text.replace(/\s*\n\s*/g, ' / ')); });
        if (t.resolution && isClosed(t)) out.push('   Resolution: ' + t.resolution);
      }); out.push('');
    });
    return out.join('\n');
  }
  var XW = [10, 36, 50, 22, 16, 24, 20, 18, 10, 14, 10, 12, 12, 12, 30, 40];
  function xrows() {
    var p = pipe(V.pid), rows = [['No', 'Subject', 'Description', 'Deal', 'Stage', 'Priority', 'Category', 'Source', 'Created', 'Due', 'Closed', 'Resolution', 'Notes']];
    D.tickets.filter(function (t) { return t.pipeline === p.id && match(t); }).sort(function (a, b) { return a.created - b.created; }).forEach(function (t) { var s = stageOf(p, t.stage); rows.push([t.no, t.subject, t.desc, t.deal, s ? s.name : '', t.priority, t.category, t.source, dkey(t.created), t.due, t.closed ? dkey(t.closed) : '', t.resolution, (t.notes || []).map(function (n) { return n.text; }).join(' / ')]); });
    return rows;
  }
  function addImported(items) {
    if (!items.length) return toast('No tickets found in that file');
    var p = pipe(V.pid), have = {}, made = 0, dup = 0, sg = function (t) { return [String(t.subject).trim().toLowerCase(), '', t.day].join('|'); };
    D.tickets.forEach(function (t) { have[sg({ subject: t.subject, number: t.number, day: dkey(t.created) })] = 1; });
    items.forEach(function (it) {
      var day = it.day || dkey(); if (have[sg({ subject: it.subject, number: it.number, day: day })]) { dup++; return; } have[sg({ subject: it.subject, number: it.number, day: day })] = 1;
      var st = p.stages.filter(function (s) { return s.name.toLowerCase() === String(it.stage || '').toLowerCase(); })[0] || p.stages[0], ts = Date.parse(day + 'T12:00:00') || Date.now(); D.seq++;
      D.tickets.push({ id: uid('t'), no: D.seq, pipeline: p.id, stage: st.id, subject: it.subject, desc: it.desc || '', deal: (window.hubPrivacy ? window.hubPrivacy.cleanText(it.deal || '') : (it.deal || '')), priority: D.pris.indexOf(it.priority) >= 0 ? it.priority : (D.pris[1] || D.pris[0]), category: it.category || '', source: it.source || 'Other', created: ts, updated: ts, due: it.due || '', closed: st.closed ? ts : null, resolution: st.closed ? (it.resolution || 'Imported') : (it.resolution || ''), notes: (it.notes || []).map(function (x) { return { ts: ts, text: x }; }), history: [], touched: true, tt: classify([it.subject, it.desc, it.deal].join(' '), it.category), ttAuto: true }); made++;
    });
    save(); render(); toast('Imported ' + made + (made === 1 ? ' ticket' : ' tickets') + (dup ? ', skipped ' + dup + ' already here' : ''));
  }
  function fromRows(rows) {
    return hubLib.table(rows).map(function (r) { return { subject: String(r.subject || r.title || '').trim(), desc: String(r.description || r.desc || '').trim(), deal: String(r.deal || '').trim(), stage: r.stage || r.status || '', priority: String(r.priority || '').trim(), category: String(r.category || '').trim(), source: String(r.source || '').trim(), day: String(r.created || r.date || '').slice(0, 10), due: String(r.due || r.duedate || '').slice(0, 10), resolution: String(r.resolution || '').trim(), notes: r.notes ? String(r.notes).split(' / ') : [] }; }).filter(function (x) { return x.subject; });
  }
  function fromText(text) {
    var items = [], cur = null, stage = '', saw = false;
    String(text).replace(/\r/g, '').split('\n').forEach(function (ln) {
      if (/^Tickets Report\s+—/.test(ln)) { saw = true; return; }
      var m = ln.match(/^(\S.*?) \(\d+\)$/); if (m && ln.indexOf(' | ') < 0) { stage = m[1]; return; }
      var f = ln.split(' | ');
      if (!/^\s/.test(ln) && f.length >= 8 && /^#/.test(f[0])) { cur = { stage: stage, subject: f[1].trim(), deal: f[2].trim(), priority: f[4].trim(), category: f[5].trim(), due: f[6].trim(), day: f[7].trim(), desc: '', notes: [] }; items.push(cur); return; }
      if (cur && /^\s{2,}\S/.test(ln)) { var t = ln.trim(); if (/^Note:/.test(t)) cur.notes.push(t.replace(/^Note:\s*/, '')); else if (/^Resolution:/.test(t)) cur.resolution = t.replace(/^Resolution:\s*/, ''); else cur.desc += (cur.desc ? '\n' : '') + t; }
    });
    return { saw: saw, items: items };
  }
  function importText(t) { var r = fromText(t); if (!r.saw && !r.items.length) return toast('That does not look like a Tickets report from this page'); addImported(r.items); }
  // Quick Add panel
  function qaTypes(r) { if (r.type && typeOf(r.type)) { var ty = typeOf(r.type); return [{ t: ty.id, s: r.tsub && ty.subs.indexOf(r.tsub) >= 0 ? r.tsub : subFor(ty, r.subject + ' ' + (r.desc || '')) }]; } return classify(r.subject + ' ' + (r.desc || ''), r.category); }
  function buildQuick() {
    var qa = document.createElement('div'); qa.id = 'tcQa'; qa.className = 'ld-qa'; qa.style.display = 'none'; document.body.appendChild(qa);
    var open = false; try { open = localStorage.getItem('quickAdd_tickets_open_v1') === '1'; } catch (e) {}
    qa.innerHTML = '<button type="button" id="tcQaTab" class="ld-qatab" aria-label="Quick Add"><span>⚡ Quick Add</span></button><div class="ld-qapanel"><div class="ld-qah"><b>Quick Add ticket</b><button type="button" data-q="close" aria-label="Close">✕</button></div><form id="tcQaForm"><label>Subject<input name="subject" autocomplete="off"></label><label>Deal (optional)<input name="deal" list="tcList2" autocomplete="off"></label><datalist id="tcList2"></datalist><div class="ld-row"><label>Priority<select name="priority"></select></label><label>Category<select name="category"></select></label></div><div class="ld-row"><label>Type<select name="type"></select></label><label>Kind<select name="tsub"></select></label></div><label>Due date<input name="due" type="date"></label><label>Description<textarea name="desc" rows="3"></textarea></label><button type="submit" class="ld-p ld-go">+ Add ticket</button></form></div>';
    function paint() { qa.classList.toggle('open', open); try { localStorage.setItem('quickAdd_tickets_open_v1', open ? '1' : '0'); } catch (e) {} if (open) fillQ(); }
    function fillQ() {
      var f = $('tcQaForm'), C = candidates(); f.elements.type.innerHTML = '<option value="">Auto (from the name)</option>' + D.types.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join(''); f.elements.tsub.innerHTML = '<option value="">Auto</option>' + DEF_SUBS.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join(''); f.elements.priority.innerHTML = D.pris.map(function (x) { return '<option' + (x === (D.pris[1] || D.pris[0]) ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); f.elements.category.innerHTML = '<option value="">—</option>' + D.cats.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('');
      $('tcList2').innerHTML = C.filter(function (c) { return c.name; }).slice(0, 400).map(function (c) { return '<option value="' + esc(c.name) + '"></option>'; }).join(''); 
    }
    qa.addEventListener('click', function (e) { if (e.target.closest('#tcQaTab')) { open = !open; paint(); } else if (e.target.closest('[data-q=close]')) { open = false; paint(); } });
    qa.addEventListener('submit', function (e) {
      e.preventDefault(); var f = $('tcQaForm'), r = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) r[x.name] = String(x.value || '').trim(); });
      if (!r.subject) return toast('Add a subject'); reloadD(); var p = pipe(V.pid), now = Date.now(); D.seq++;
      D.tickets.push({ id: uid('t'), no: D.seq, pipeline: p.id, stage: p.stages[0].id, subject: cleanP(r.subject, 'subject'), desc: cleanP(r.desc, 'desc'), deal: cleanP(r.deal || '', 'deal'), priority: r.priority, category: r.category, source: 'Call', created: now, updated: now, due: r.due, closed: null, resolution: '', notes: [], history: [], touched: true, tt: qaTypes(r), ttAuto: !r.type }); save(); render(); f.reset(); fillQ(); toast('Ticket added');
    });
    window.__tcQaShow = function (on) { qa.style.display = on ? '' : 'none'; if (on) paint(); };
  }
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), id = b.getAttribute('data-id');
    if (a === 'open') openTicket(id);
    else if (a === 'new') openTicket(null);
    else if (a === 'pipe') { V.pid = id; render(); }
    else if (a === 'mode') { V.mode = b.getAttribute('data-v'); render(); }
    else if (a === 'ttype') { V.type = id || ''; V.sub = ''; V.pg = 0; render(); }
    else if (a === 'tpg') { V.pg = Math.max(0, +id || 0); render(); var vv = $('ticketsView'); if (vv) vv.scrollTop = 0; }
    else if (a === 'tlp') { V.lp = Math.max(0, +id || 0); render(); var vw = $('ticketsView'); if (vw) vw.scrollTop = 0; }
    else if (a === 'tmore') { V.n[id] = (V.n[id] || 25) + 25; var pgE = document.querySelector('#ticketsView .dl-swp[data-id="' + id + '"]'); if (pgE) { var hd = pgE.querySelector('.dl-swh'); pgE.innerHTML = hd.outerHTML + cardsT((window.__tkPages || {})[id] || [], id); } }
    else if (a === 'tsub') { V.sub = id || ''; render(); }
    else if (a === 'types') editTypes();
    else if (a === 'stages') editPipeline();
    else if (a === 'lists') editLists();
    else if (a === 'newpipe') modal('New pipeline', '<label>Name<input name="n"></label><div class="tc-note">It starts with the stages Pending, Waiting on us, Waiting on contact and Closed all. Edit them afterwards.</div>', function (r) { var n = r.n.trim(); if (!n) return false; var np = { id: uid('p'), name: n, stages: [{ id: uid('s'), name: 'Pending' }, { id: uid('s'), name: 'Waiting on us' }, { id: uid('s'), name: 'Waiting on contact' }, { id: uid('s'), name: 'Closed all', closed: true }] }; D.pipelines.push(np); V.pid = np.id; save(); render(); });
    else if (a === 'copy') hubLib.copy(report(), 'Report copied');
    else if (a === 'html') { hubLib.download('tickets-report-' + dkey() + '.html', hubLib.reportHtml('Tickets Report', pipe(V.pid).name + ' · ' + dkey(), report()), 'text/html;charset=utf-8'); toast('Report HTML downloaded'); }
    else if (a === 'xlsx') { var rows = xrows(); if (rows.length < 2) return toast('Nothing to export'); var bl = hubLib.xlsx(rows, XW); if (bl) { hubLib.download('tickets-' + dkey() + '.xlsx', bl); toast('Excel file downloaded · ' + (rows.length - 1) + ' tickets'); } }
    else if (a === 'impf') hubLib.pickFile(function (r) { if (r.kind === 'rows') addImported(fromRows(r.rows)); else importText(r.text); });
    else if (a === 'impp') hubLib.ask('Paste report to import', 'Paste the text copied with Copy (Tickets Report — …)', importText);
  }
  var CSS = '#ticketsView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 60px;font-family:inherit}#ticketsView *{box-sizing:border-box}.tc-wrap{max-width:1300px;margin:0 auto}.tc-head h1{margin:0;font-size:1.5rem}.tc-sub2{opacity:.65;font-size:.8rem;margin:2px 0 12px}' +
    '.tc-bar{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;align-items:center}.tc-seg{display:inline-flex;flex-wrap:wrap;gap:4px;background:var(--bar);border:1px solid var(--border);border-radius:999px;padding:3px}.tc-seg button{font:600 .8rem inherit;font-family:inherit;border:0;background:transparent;color:var(--text2);padding:7px 14px;border-radius:999px;cursor:pointer}.tc-seg button.on{background:var(--accent);color:var(--on-t,#fff)}' +
    '.tc-bar input[type=search],.tc-bar select{font:inherit;font-size:.82rem;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:8px 14px}.tc-bar input[type=search]{flex:1;min-width:180px}.tc-chk{font-size:.78rem;display:inline-flex;align-items:center;gap:5px}' +
    '.tc-tools{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}.tc-tools button,.tc-modal button,.tc-st button{font:600 .78rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:9px;padding:8px 12px;cursor:pointer}button.tc-p{background:var(--accent)!important;border-color:var(--accent)!important;color:var(--on-t,#fff)!important}' +
    '.tc-board{display:flex;gap:12px;overflow-x:auto;padding-bottom:12px;align-items:flex-start}.tc-col{flex:0 0 270px;background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:10px;min-height:120px}.tc-col.smart{border-style:dashed}.tc-ch{display:flex;gap:8px;align-items:center;font-weight:700;font-size:.85rem;margin-bottom:8px}.tc-ch span{background:var(--border);border-radius:99px;padding:1px 8px;font-size:.72rem}.tc-cb{min-height:70px}.tc-ch i{margin-left:auto;font-size:.65rem;opacity:.6;font-style:normal}' +
    '.tc-card{background:var(--bg);border:1px solid var(--border);border-radius:11px;padding:10px 12px;margin-bottom:8px;cursor:pointer}.tc-card:hover{border-color:var(--accent)}.tc-c1{font-size:.85rem}.tc-c2{font-size:.75rem;opacity:.65;margin-top:3px}.tc-c3{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;font-size:.7rem}.tc-cat,.tc-pri,.tc-due{border:1px solid var(--border);border-radius:99px;padding:1px 8px}.tc-urgent{color:#ef5b5b;border-color:#ef5b5b}.tc-high{color:#f5b942;border-color:#f5b942}.od{color:#ef5b5b;font-weight:700}' +
    '.tc-tbl{background:var(--bar);border:1px solid var(--border);border-radius:14px;overflow-x:auto}.tc-tr{display:grid;grid-template-columns:50px minmax(180px,2fr) 1.4fr 1.1fr .8fr 1fr .9fr 1fr;gap:10px;padding:10px 14px;border-bottom:1px solid var(--border);font-size:.8rem;cursor:pointer;min-width:900px}.tc-tr:hover{background:rgba(128,128,128,.08)}.tc-th{font-weight:700;opacity:.7;cursor:default;font-size:.72rem;text-transform:uppercase}.tc-empty{padding:30px;text-align:center;opacity:.65}' +
    '.tt-bar{margin:6px 0 4px}.tt-row{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.tt-sub{padding-left:10px;border-left:2px solid var(--accent)}.tt-chip{font:600 .76rem inherit;font-family:inherit;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:6px 12px;cursor:pointer;white-space:nowrap}.tt-chip em{font-style:normal;opacity:.6;margin-left:3px;font-size:.7rem}.tt-chip.on{background:var(--accent);border-color:var(--accent);color:#fff}.tt-chip.on em{opacity:.85}' +
    '.tt-pill b{font-weight:700}.tt-cell{display:flex;flex-wrap:wrap;gap:3px}.tt-tag{font-style:normal;font-size:.7rem;border:1px solid var(--border);border-radius:999px;padding:2px 8px;background:var(--bg)}' +
    '.tt-form{margin:6px 0;display:flex;flex-direction:column;gap:6px}.tt-form>b{font-size:.78rem}.tt-form>b i{font-weight:400;opacity:.65}.tt-fr{display:flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:10px;padding:6px 10px;background:var(--bg)}.tt-fr.on{border-color:var(--accent)}.tt-fr .tc-chk{flex:1 1 auto;margin:0}.tt-fr select{flex:0 1 150px;min-width:0;font:inherit;font-size:.78rem;padding:5px 8px;border-radius:8px;background:var(--bar);color:var(--text);border:1px solid var(--border)}.tt-fr:not(.on) select{opacity:.45}' +
    '.tt-ed{display:flex;flex-direction:column;gap:10px;margin:8px 0}.tt-er{border:1px solid var(--border);border-radius:12px;padding:10px;background:var(--bg);display:flex;flex-direction:column;gap:6px}.tt-er1{display:flex;gap:8px}.tt-er1 input{flex:1;min-width:0}.tt-er label{font-size:.74rem}.tt-er label i{opacity:.6;font-weight:400}.tt-edb{margin:4px 0 10px}' +
    '.tc-ov{position:fixed;inset:0;z-index:2147480000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px}.tc-modal{width:100%;max-width:440px;max-height:92vh;overflow:auto;background:var(--bar);color:var(--text);border:1px solid var(--accent);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:10px;font-family:inherit}.tc-modal.wide{max-width:560px}.tc-modal h3{margin:0}.tc-modal label{display:flex;flex-direction:column;gap:4px;font-size:.75rem;flex:1}.tc-modal input,.tc-modal textarea,.tc-modal select{font:inherit;font-size:16px;background:transparent;color:var(--text);border:1px solid var(--border);border-radius:9px;padding:9px 10px;width:100%}.tc-modal input[type=checkbox]{width:auto}.tc-row{display:flex;gap:10px;flex-wrap:wrap}.tc-row>label{min-width:140px}.tc-mb{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}.tc-hist{font-size:.78rem}.tc-h{padding:5px 0;border-bottom:1px solid var(--border)}.tc-h i{opacity:.6;margin-right:6px;font-style:normal}.tc-note{font-size:.72rem;opacity:.65}.tc-st{display:flex;gap:6px;align-items:center;margin-bottom:6px}.tc-st input[type=text],.tc-st input:not([type]){flex:1}.tc-st .tc-chk{flex:none}';
  function init() {
    var v = $('ticketsView'); if (!v) return;
    if (!$('tcStyle')) { var s = document.createElement('style'); s.id = 'tcStyle'; s.textContent = CSS; document.head.appendChild(s); }
    v.addEventListener('click', onClick);
    v.addEventListener('input', function (e) { if (e.target.id === 'tcQ') { V.q = e.target.value; V.pg = 0; V.lp = 0; V._focus = true; render(); } });
    v.addEventListener('change', function (e) { var mv = e.target.closest && e.target.closest('select[data-a="mvt"]'); if (mv) { if (mv.value) moveTo(mv.getAttribute('data-id'), mv.value); return; } var i = e.target.id; if (i === 'tkPs') { try { localStorage.setItem('hub_r203_ps', e.target.value); } catch (x) {} V.lp = 0; render(); return; } if (i === 'tcPri') V.pri = e.target.value; else if (i === 'tcCat') V.cat = e.target.value; else if (i === 'tcOd') V.od = e.target.checked; else return; render(); });
    v.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('select[data-a="mvt"]')) e.stopPropagation(); }, true);
    v.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.tc-card'); if (c) { V.drag = c.getAttribute('data-id'); try { e.dataTransfer.setData('text/plain', V.drag); e.dataTransfer.effectAllowed = 'move'; } catch (er) {} } });
    v.addEventListener('dragover', function (e) { if (V.drag && e.target.closest('.tc-col')) e.preventDefault(); });
    v.addEventListener('drop', function (e) { var c = e.target.closest('.tc-col'); if (c && V.drag) { e.preventDefault(); var id = V.drag; V.drag = null; moveTo(id, c.getAttribute('data-col')); } });
    var prev = window.hubShow;
    window.hubShow = function (w) {
      if (w === 'tickets') {
        try { syncNow(current); } catch (e) {}
        ['fDay', 'fDeals', 'crmView', 'tasksView', 'lostView'].forEach(function (i) { var n = $(i); if (n) n.style.display = 'none'; });
        v.style.display = 'block'; current = 'tickets'; var qa0 = $('ldQa'); if (qa0) qa0.style.display = 'none'; if (window.__tcQaShow) window.__tcQaShow(true);
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'tickets'); });
        V.pid = V.pid || D.pipelines[0].id; render(); return;
      }
      v.style.display = 'none'; if (window.__tcQaShow) window.__tcQaShow(false);
      return prev.apply(this, arguments);
    };
    buildQuick(); updateBadge(); setInterval(function () { if (current !== 'tickets') updateBadge(); }, 4000);
    if (window.hubXF) window.hubXF.bind('ticketsView', 'tc', render);
    window.hubTickets = { close: function (id, note) { var t = D.tickets.filter(function (x) { return x.id === id; })[0]; if (!t) return false; var p = pipe(t.pipeline), st = p.stages.filter(function (x) { return x.closed; })[0]; if (!st) return false; note = String(note || '').trim(); if (note) { t.resolution = cleanP(note, 'resolution'); (t.notes = t.notes || []).push({ ts: Date.now(), text: 'Closed: ' + cleanP(note, 'note') }); } else if (!t.resolution) t.resolution = 'Closed'; moveTo(id, st.id); return true; }, openOld: openTicket, get: function (id) { return D.tickets.filter(function (x) { return x.id === id; })[0] || null; }, update: function (id, patch) { var t = D.tickets.filter(function (x) { return x.id === id; })[0]; if (!t) return false; Object.keys(patch || {}).forEach(function (k) { t[k] = patch[k]; }); t.updated = Date.now(); t.touched = true; save(); return true; }, refresh: function () { render(); }, values: function (k) { var o = {}; D.tickets.forEach(function (t) { if (t[k]) o[t[k]] = 1; }); return Object.keys(o); }, addNote: function (id, text) { var t = D.tickets.filter(function (x) { return x.id === id; })[0]; if (!t) return; (t.notes = t.notes || []).push({ ts: Date.now(), text: String(text) }); t.updated = Date.now(); t.touched = true; save(); render(); }, setDue: function (id, due) { var t = D.tickets.filter(function (x) { return x.id === id; })[0]; if (!t) return; t.due = due || ''; t.updated = Date.now(); save(); render(); }, stageName: function (t) { var p = pipe(t.pipeline), s = stageOf(p, t.stage); return s ? s.name : ''; }, remove: function (id) { D.tickets = D.tickets.filter(function (t) { return t.id !== id; }); save(); render(); }, open: openTicket, all: function () { return D.tickets.slice(); }, create: function (r) { D.seq++; var p = D.pipelines[0], t = { id: uid('t'), no: D.seq, pipeline: p.id, created: Date.now(), notes: [], history: [], subject: r.subject || '', desc: '', contact: r.contact || '', number: r.number || '', email: r.email || '', deal: r.deal || '', priority: (D.pris[1] || D.pris[0]), category: '', source: 'Other', due: '', resolution: '', stage: p.stages[0].id, updated: Date.now(), touched: true }; t.tt = classify(t.subject, ''); t.ttAuto = true; D.tickets.push(t); save(); render(); return t.id; }, restore: function (t) { if (D.hidden) delete D.hidden[t.id]; if (!D.tickets.some(function (x) { return x.id === t.id; })) D.tickets.push(t); save(); render(); }, newFor: function (pre) { openTicket(null); setTimeout(function () { var f = document.querySelector('.tc-ov form'); if (!f) return; Object.keys(pre || {}).forEach(function (k) { if (f.elements[k] && !f.elements[k].value) f.elements[k].value = pre[k]; }); }, 30); }, render: render, report: report, fromText: fromText, types: function () { return D.types.slice(); }, typeLabels: function (t) { return ttOf(t).map(ttLabel); }, classify: classify, editTypes: function () { reloadD(); editTypes(); }, resort: function (all) { return resort(all); }, filter: function (type, sub) { V.type = type || ''; V.sub = sub || ''; render(); }, syncDayEnd: syncDayEnd, data: function () { return D; } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
