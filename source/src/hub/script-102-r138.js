// ===== Round 138: five things HubSpot has that the app did not —
// last contacted + times contacted, Closed Won reason, saved Deals segments,
// follow-up cadences (sequences), and going cold. All added on top; nothing changed. =====
(function () {
  'use strict';
  if (window.__r138done) return; window.__r138done = 1;
  var D = document, CK = 'hub_r138_cfg', WK = 'hub_r138_won', RK = 'hub_r138_runs';
  var WON_REASONS = ['Price', 'Features', 'Support', 'Referral', 'Timing', 'Other'];
  // Round 142: 850 of this app's 878 deal entries are tasks - customer work is logged as a task, not as a
  // call - so leaving tasks out made contactOf() find nothing for 399 of every 400 deals, and every deal card
  // read "-" instead of a day count. A task counts as contact; the record still breaks the kinds down.
  var CONTACT_KINDS = { tasks: 1, calls: 1, whatsapp: 1, tickets: 1 };
  var CLOSED = { 'Closed Won All': 1, 'Closed Lost All': 1, 'Churn': 1 };
  var COLD0 = { 'Lead': 7, 'Interested': 7, 'Demo Completed': 5, 'Going Live': 10, 'No response': 14, 'Waiting on Contact': 5, 'Overdue': 3 };
  var CAD0 = [
    { id: 'signup', name: 'New signup', steps: [[0, 'call', 'Call the new signup'], [2, 'whatsapp', 'WhatsApp follow-up'], [5, 'call', 'Second call'], [10, 'call', 'Last try']] },
    { id: 'demo', name: 'Demo follow-up', steps: [[1, 'whatsapp', 'Thanks + next step'], [4, 'call', 'Check in after the demo'], [9, 'call', 'Decision call']] },
    { id: 'live', name: 'Going live check-in', steps: [[3, 'call', 'First week check-in'], [14, 'call', 'Two week check-in'], [30, 'call', 'One month check-in']] }
  ];

  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jget(k, d) { try { var v = JSON.parse(lg(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function cfg() { var c = jget(CK, {}) || {}; return { segments: c.segments || [], cold: Object.assign({}, COLD0, c.cold || {}), cadences: c.cadences || CAD0, askWon: c.askWon !== false, neverDays: c.neverDays == null ? 30 : c.neverDays }; }
  function setCfg(k, v) { var c = jget(CK, {}) || {}; c[k] = v; ls(CK, JSON.stringify(c)); }
  function wons() { return jget(WK, {}) || {}; }
  function setWon(key, r) { var w = wons(); w[key] = { r: r, ts: Date.now() }; ls(WK, JSON.stringify(w)); }
  function runs() { return jget(RK, {}) || {}; }
  function setRun(key, v) { var r = runs(); if (v) r[key] = v; else delete r[key]; ls(RK, JSON.stringify(r)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { var d = D.createElement('div'); d.className = 'r136-toast'; d.textContent = m; D.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function deals() { try { return (window.hubDeals.deals().list) || []; } catch (e) { return []; } }
  function dealBy(key) { var L = deals(); for (var i = 0; i < L.length; i++) if (L[i].key === key) return L[i]; return null; }

  // ---------- dates, days off always asked (R101) ----------
  function keyOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function today() { return keyOf(new Date()); }
  function isOff(d) { try { return !!(window.hubOff && window.hubOff.isOff(d)); } catch (e) { return false; } }
  function addWorking(n) { var d = new Date(), g = 0; if (n <= 0) { while (isOff(d) && g++ < 8) d.setDate(d.getDate() + 1); return keyOf(d); } while (n > 0 && g++ < 200) { d.setDate(d.getDate() + 1); if (!isOff(d)) n--; } return keyOf(d); }
  var WS = { m: {}, t: 0 };
  function workingSince(ts) {                      // working days between then and now, days off not counted
    if (!ts) return null;
    var d = new Date(ts); d.setHours(0, 0, 0, 0); var end = new Date(); end.setHours(0, 0, 0, 0);
    var ck = d.getTime() + '|' + end.getTime(); if (Date.now() - WS.t >= 60000) { WS.m = {}; WS.t = Date.now(); } if (WS.m[ck] != null) return WS.m[ck];
    var n = 0, g = 0;
    while (d < end && g++ < 400) { d.setDate(d.getDate() + 1); if (!isOff(d)) n++; }
    WS.m[ck] = n; return n;
  }
  function ago(ts) { var n = workingSince(ts); return n == null ? '' : n === 0 ? 'today' : n === 1 ? '1 day ago' : n + ' days ago'; }

  // ---------- 1. last contacted / times contacted ----------
  function contactOf(d) {
    var n = 0, last = 0, by = {};
    (d && d.entries || []).forEach(function (e) {
      var sk = e.sk || e.kind || '';
      if (!CONTACT_KINDS[sk]) return;
      n++; by[sk] = (by[sk] || 0) + 1;
      var ts = e.ts || 0; if (ts > last) last = ts;
    });
    return { n: n, last: last, by: by };
  }
  var KINDNAME = { tasks: 'task', calls: 'call', whatsapp: 'WhatsApp', tickets: 'ticket' };
  function breakdown(c) {
    var p = Object.keys(c.by || {}).map(function (k) { return c.by[k] + ' ' + KINDNAME[k] + (c.by[k] === 1 || k === 'whatsapp' ? '' : 's'); });
    return p.length > 1 ? ' (' + p.join(', ') + ')' : '';
  }
  function coldDays(d) { var c = cfg().cold, s = String(d.stage || '').trim(); return c[s] == null ? 10 : c[s]; }
  // Round 141: the first version called every deal with no Day End contact entry cold, which was most of
  // them (282 of 542). A deal that was never contacted through the app is judged on its own age instead,
  // against a separate and much longer threshold, and one with no date at all is never counted.
  function isCold(d) {
    if (!d || CLOSED[String(d.stage || '').trim()]) return false;
    var c = contactOf(d);
    if (c.last) { var n = workingSince(c.last); return n != null && n > coldDays(d); }
    var born = d.ts || d.first || 0; if (!born) return false;
    var age = workingSince(born), limit = cfg().neverDays;
    return age != null && age > limit;
  }
  var CL = { l: null, k: '', t: 0, v: [] };
  function coldList() { var L = deals(), k = ''; try { var cf = cfg(); k = JSON.stringify(cf.cold) + '|' + cf.neverDays; } catch (e) {} if (CL.l === L && CL.k === k && Date.now() - CL.t < 30000) return CL.v; CL = { l: L, k: k, t: Date.now(), v: L.filter(isCold) }; return CL.v; }

  // ---------- 4. cadences ----------
  function cadence(id) { var L = cfg().cadences; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function startCadence(key, id) {
    var d = dealBy(key), cad = cadence(id); if (!d || !cad) return null;
    var link = (d.links || []).filter(function (l) { return /hubspot\.com/i.test(l); })[0] || '';
    var run = { cad: id, name: cad.name, at: Date.now(), steps: [] };
    cad.steps.forEach(function (s, i) {
      var tid = 'r138_' + id + '_' + i + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      var t = { id: tid, title: s[2] + ' — ' + d.name, type: s[1], due: addWorking(s[0]), time: '', remind: null,
        priority: 'normal', done: false, created: Date.now(), auto: false, notes: '',
        src: { deal: d.name, number: link, label: cad.name + ' · step ' + (i + 1) } };
      try { window.hubTasksAdd(t); } catch (e) {}
      run.steps.push({ i: i, id: tid, day: s[0], type: s[1], title: s[2], due: t.due });
    });
    setRun(key, run); return run;
  }
  function stopCadence(key) {
    var run = runs()[key]; if (!run) return 0;
    var open = 0;
    try {
      var all = window.hubTasks && window.hubTasks.all ? window.hubTasks.all() : [];
      run.steps.forEach(function (s) {
        for (var i = all.length - 1; i >= 0; i--) if (all[i].id === s.id) { if (!all[i].done) { all.splice(i, 1); open++; } }
      });
      if (window.hubTasks && window.hubTasks.save) window.hubTasks.save();
    } catch (e) {}
    setRun(key, null); return open;
  }
  function stepState(run) {
    var all = []; try { all = window.hubTasks && window.hubTasks.all ? window.hubTasks.all() : []; } catch (e) {}
    var by = {}; all.forEach(function (t) { by[t.id] = t; });
    return (run.steps || []).map(function (s) { var t = by[s.id]; return { s: s, done: !!(t && t.done), gone: !t }; });
  }
  function cadenceHtml(key) {
    var run = runs()[key], C = cfg().cadences;
    if (!run) {
      return '<div class="rc-ach"><b>Follow-up cadence</b></div><div class="r138-cad"><select data-r138="cadpick">' +
        C.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + ' · ' + c.steps.length + ' steps</option>'; }).join('') +
        '</select><button type="button" class="r138-b p" data-r138="cadstart">Start cadence</button></div>';
    }
    var st = stepState(run), done = st.filter(function (x) { return x.done; }).length;
    return '<div class="rc-ach"><b>Follow-up cadence</b><span>' + done + ' / ' + st.length + '</span></div>' +
      '<div class="r138-steps">' + st.map(function (x) {
        return '<div class="r138-step' + (x.done ? ' on' : '') + (x.gone ? ' gone' : '') + '"><span class="r138-tick">' + (x.done ? '✓' : '') + '</span>' +
          '<span><b>' + esc(x.s.title) + '</b><i>day ' + x.s.day + ' · due ' + esc(x.s.due) + (x.gone ? ' · removed' : '') + '</i></span></div>';
      }).join('') + '</div>' +
      '<div class="r138-cad"><span class="r138-cn">' + esc(run.name) + '</span><button type="button" class="r138-b" data-r138="cadstop">Stop cadence</button></div>';
  }

  // ---------- 2. Closed Won reason ----------
  function askWon(key, name) {
    return; // R209: owner does not want the Closed Won All reason pop-up
    if (!cfg().askWon || wons()[key] || D.getElementById('r138Won')) return;
    var bar = D.createElement('div'); bar.className = 'r136-out'; bar.id = 'r138Won';
    bar.innerHTML = '<span>Won ' + esc(name) + ' — why?</span>' + WON_REASONS.map(function (r) { return '<button type="button" data-r138won="' + esc(r) + '">' + esc(r) + '</button>'; }).join('');
    D.body.appendChild(bar);
    var tm = setTimeout(function () { bar.remove(); }, 8000);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r138won]'); if (!b) return;
      clearTimeout(tm); setWon(key, b.getAttribute('data-r138won')); bar.remove(); toast('Won reason saved'); paintRecord(true);
    });
  }
  var seenWon = null;
  function watchWon() {
    var L = deals(), now = {};
    L.forEach(function (d) { if (String(d.stage || '').trim() === 'Closed Won All') now[d.key] = d.name; });
    if (seenWon === null) { seenWon = now; return; }                     // first pass only learns what is already won
    Object.keys(now).forEach(function (k) { if (!seenWon[k]) askWon(k, now[k]); });
    seenWon = now;
  }

  // ---------- record page: two props, the cadence card, won reason ----------
  function paintRecord(force) {
    var host = D.getElementById('recView'); if (!host || host.style.display === 'none') return;
    var cur = null; try { cur = window.hubRecord.current(); } catch (e) {}
    if (!cur || cur.kind !== 'd') return;
    var d = dealBy(cur.id); if (!d) return;
    var about = host.querySelector('.rc-l .rc-card:nth-of-type(2)') || host.querySelectorAll('.rc-l .rc-card')[1];
    if (about && (force || !about.querySelector('.r138-pr'))) {
      Array.prototype.forEach.call(about.querySelectorAll('.r138-pr'), function (n) { n.remove(); });
      var c = contactOf(d), w = wons()[d.key];
      var html = '<div class="rc-pr r138-pr"><i>Last contacted</i><span>' + (c.last ? esc(ago(c.last)) : 'never') + '</span></div>' +
        '<div class="rc-pr r138-pr"><i>Times contacted</i><span>' + c.n + esc(breakdown(c)) + '</span></div>' +
        (isCold(d) ? '<div class="rc-pr r138-pr cold"><i>Going cold</i><span>no contact for over ' + coldDays(d) + ' working days</span></div>' : '') +
        (w ? '<div class="rc-pr r138-pr"><i>Won reason</i><span>' + esc(w.r) + '</span></div>' : '');
      about.insertAdjacentHTML('beforeend', html);
    }
    var side = host.querySelector('.rc-r');
    if (side) {
      var card = side.querySelector('#r138Cad');
      if (!card) { card = D.createElement('div'); card.className = 'rc-ac'; card.id = 'r138Cad'; side.insertBefore(card, side.firstChild); }
      var next = cadenceHtml(d.key);
      if (card.getAttribute('data-k') !== d.key || card.__h !== next) { card.innerHTML = next; card.setAttribute('data-k', d.key); card.__h = next; }
    }
  }

  // ---------- 1b + 5: chips on deal cards, and the Going cold filter ----------
  var COLDF = false;
  var BN = { l: null, m: null };
  function paintCards() {
    var box = D.getElementById('dealsView'); if (!box || !box.offsetParent) return;
    var DL = deals(), byName = BN.l === DL ? BN.m : null;
    Array.prototype.forEach.call(box.querySelectorAll('.cm-pc,.cm-card,.tc-card'), function (c) {
      if (c.querySelector('.r138-chip')) return;
      if (!byName) { byName = {}; DL.forEach(function (d) { byName[String(d.name || '').toLowerCase()] = d; }); BN = { l: DL, m: byName }; }
      var t = c.querySelector('b,.cm-n,.cm-t,strong'); if (!t) return;
      var d = byName[String(t.textContent || '').trim().toLowerCase()]; if (!d) return;
      var cc = contactOf(d), n = cc.last ? workingSince(cc.last) : null;
      var s = D.createElement('span'); s.className = 'r138-chip' + (isCold(d) ? ' cold' : '');
      s.title = cc.last ? 'Last contacted ' + ago(cc.last) + ' · ' + cc.n + ' time' + (cc.n === 1 ? '' : 's') : 'Never contacted';
      s.textContent = n == null ? '—' : n + 'd';
      t.parentNode.insertBefore(s, t.nextSibling);
      if (COLDF && !isCold(d)) c.style.display = 'none'; else if (COLDF) c.style.display = '';
    });
    if (!COLDF) Array.prototype.forEach.call(box.querySelectorAll('.cm-pc,.cm-card,.tc-card'), function (c) { if (c.style.display === 'none') c.style.display = ''; });
  }
  function mountDeals() {
    var box = D.getElementById('dealsView'); if (!box || !box.offsetParent) return;
    var head = box.querySelector('.hl-sub') || box.querySelector('.tk-top') || box.querySelector('h1,h2');
    if (!head || box.querySelector('#r138Bar')) { paintCards(); return; }
    var bar = D.createElement('div'); bar.id = 'r138Bar'; bar.className = 'r138-bar';
    (head.parentNode || box).insertBefore(bar, head.nextSibling);
    paintBar();
  }
  function paintBar() {
    var bar = D.getElementById('r138Bar'); if (!bar) return;
    var segs = cfg().segments, n = coldList().length;
    bar.innerHTML = '<button type="button" class="r138-tab' + (COLDF ? ' on' : '') + '" data-r138="cold">Going cold <i>' + n + '</i></button>' +
      segs.map(function (s, i) { return '<button type="button" class="r138-tab" data-r138="seg" data-i="' + i + '">' + esc(s.name) + '<span class="r138-x" data-r138="segdel" data-i="' + i + '">✕</span></button>'; }).join('') +
      '<button type="button" class="r138-tab add" data-r138="segsave" title="Save the filters you have now as a tab">+</button>';
  }
  function dealFilters() {
    var box = D.getElementById('dealsView'); if (!box) return {};
    var o = {};
    Array.prototype.forEach.call(box.querySelectorAll('select,input[type="search"]'), function (el, i) {
      var id = el.id || el.getAttribute('data-f') || ('n' + i); o[id] = el.value;
    });
    o.__cold = COLDF; return o;
  }
  function applyFilters(f) {
    var box = D.getElementById('dealsView'); if (!box || !f) return;
    Array.prototype.forEach.call(box.querySelectorAll('select,input[type="search"]'), function (el, i) {
      var id = el.id || el.getAttribute('data-f') || ('n' + i);
      if (f[id] != null && el.value !== f[id]) { el.value = f[id]; el.dispatchEvent(new Event('change', { bubbles: true })); el.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    COLDF = !!f.__cold; paintBar(); setTimeout(paintCards, 300);
  }

  // ---------- Settings card ----------
  function cardHtml() {
    var c = cfg();
    return '<h5>Follow-up</h5><p class="st6-d">When a deal counts as going cold, and the cadences you can start on a deal.</p>' +
      '<div class="st6-d" style="margin:8px 0 2px">Ask for a Won reason</div><div class="r101-days">' +
      '<button type="button" data-r138s="askWon" data-v="1" class="' + (c.askWon ? 'on' : '') + '">On</button>' +
      '<button type="button" data-r138s="askWon" data-v="0" class="' + (c.askWon ? '' : 'on') + '">Off</button></div>' +
      '<div class="st6-d" style="margin:10px 0 2px">Going cold after (working days, by stage)</div><div class="r138-cold">' +
      Object.keys(c.cold).map(function (k) { return '<label>' + esc(k) + '<input type="number" min="1" max="90" value="' + c.cold[k] + '" data-r138c="' + esc(k) + '"></label>'; }).join('') + '</div>' +
      '<div class="st6-d" style="margin:10px 0 2px">Never contacted through the app: cold after <b>' + c.neverDays + '</b> working days</div>' +
      '<div class="st6-d" style="margin:10px 0 2px">Cadences</div><div class="r138-cads">' +
      c.cadences.map(function (x) { return '<div><b>' + esc(x.name) + '</b> <i>' + x.steps.map(function (s) { return 'day ' + s[0] + ' ' + s[1]; }).join(' · ') + '</i></div>'; }).join('') + '</div>';
  }
  function placeCard() {
    var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return;
    var c = D.getElementById('r138Card'); if (c && c.isConnected) return;
    c = D.createElement('section'); c.id = 'r138Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c);
  }

  // ---------- events ----------
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r138]'); if (b) {
      var a = b.getAttribute('data-r138');
      if (a === 'cadstart') {
        e.preventDefault(); var cur = window.hubRecord.current(); if (!cur) return;
        var sel = D.querySelector('[data-r138="cadpick"]'); if (!sel) return;
        if (runs()[cur.id] && !confirm('Replace the cadence already running on this deal?')) return;
        var r = startCadence(cur.id, sel.value);
        if (r) { toast(r.steps.length + ' follow-up tasks created'); paintRecord(true); try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (x) {} }
        return;
      }
      if (a === 'cadstop') { e.preventDefault(); var c2 = window.hubRecord.current(); if (!c2) return; var n = stopCadence(c2.id); toast(n + ' open step(s) removed'); paintRecord(true); try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (x) {} return; }
      if (a === 'cold') { e.preventDefault(); COLDF = !COLDF; paintBar(); paintCards(); return; }
      if (a === 'segsave') { e.preventDefault(); var nm = prompt('Name this segment'); if (!nm) return; var s = cfg().segments.slice(); s.push({ name: String(nm).slice(0, 24), f: dealFilters() }); setCfg('segments', s); paintBar(); toast('Segment saved'); return; }
      if (a === 'segdel') { e.preventDefault(); e.stopPropagation(); var s2 = cfg().segments.slice(); s2.splice(+b.getAttribute('data-i'), 1); setCfg('segments', s2); paintBar(); return; }
      if (a === 'seg') { e.preventDefault(); applyFilters((cfg().segments[+b.getAttribute('data-i')] || {}).f); return; }
    }
    var s3 = e.target.closest && e.target.closest('[data-r138s]');
    if (s3) { e.preventDefault(); setCfg(s3.getAttribute('data-r138s'), s3.getAttribute('data-v') === '1'); var cd = D.getElementById('r138Card'); if (cd) cd.innerHTML = cardHtml(); }
  });
  D.addEventListener('change', function (e) {
    var i = e.target.getAttribute && e.target.getAttribute('data-r138c');
    if (i) { var c = cfg().cold; c[i] = Math.max(1, Math.min(90, +e.target.value || 1)); setCfg('cold', c); paintBar(); }
  });

  // ---------- keep up with the app's own re-renders ----------
  function onChange() { placeCard(); paintRecord(false); mountDeals(); }   // Round 141: one shared page watcher and one shared timer, instead of this module's own
  function boot() {
    if (!D.body) return setTimeout(boot, 500);
    if (window.hubBus) window.hubBus.on('#dealsView, #recView, .st6-main', onChange);
    placeCard(); mountDeals(); paintRecord(false); watchWon();
    (window.hubSched ? window.hubSched.every.bind(window.hubSched) : setInterval)(8000, function () { watchWon(); paintRecord(false); mountDeals(); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 900); }); else setTimeout(boot, 900);

  window.hubR138 = { contactOf: contactOf, isCold: isCold, coldList: coldList, coldDays: coldDays, ago: ago, workingSince: workingSince,
    startCadence: startCadence, stopCadence: stopCadence, stepState: stepState, runs: runs, cadences: function () { return cfg().cadences; },
    askWon: askWon, wons: wons, setWon: setWon, cfg: cfg, setCfg: setCfg, addWorking: addWorking, paintBar: paintBar, paintCards: paintCards,
    paintRecord: paintRecord, card: cardHtml, segments: function () { return cfg().segments; }, applyFilters: applyFilters, dealFilters: dealFilters,
    coldFilterOn: function () { return COLDF; }, setColdFilter: function (v) { COLDF = !!v; paintBar(); paintCards(); } };
})();
