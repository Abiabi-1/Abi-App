
// ===== Hub: keeps the Day End Report and the Deals Tracker in sync =====
// Deals Tracker deals  =  "Closed Won All" tasks of the Day End Report (same records, two views).
var DAYS_KEY = 'dayEndReport_v6', OLD_KEY = 'dayEndReport_v5', DEALS_KEY = 'dealsTracker_v1', FLAG = 'hub_synced_v1';
var SEED = {"2026-11-15": {"shiftStart": "09:00", "shiftEnd": "21:00", "hours": {"10:00": {"tasks": [], "calls": [], "whatsapp": [], "tickets": ["[[TRAINING] AL KANZ] Completed staff training. Explained how to make sales and manage bills. Owner wanted to know how to add products, add barcodes to them and so on. He also wanted to know how to receive inventory, adjust stock, do purchase orders and so on. Some of their products did not have cost prices entered. Have shown them how to add and adjust. Taught them how to make users and manage permission levels. Each of the staff tried on their own to learn."], "other": []}, "11:00": {"tasks": [], "calls": [], "whatsapp": [], "tickets": ["[[TRAINING] AL KANZ] Completed staff training. Explained how to make sales and manage bills. Owner wanted to know how to add products, add barcodes to them and so on. He also wanted to know how to receive inventory, adjust stock, do purchase orders and so on. Some of their products did not have cost prices entered. Have shown them how to add and adjust. Taught them how to make users and manage permission levels. Each of the staff tried on their own to learn."], "other": []}, "12:00": {"tasks": ["+960-790-1790: [SIGNUP] Nice and Spice, Called regarding cancellation. They said they have something important to talk about regarding a new account and some other things. Requested to call them at 2:30.", "+960-979-8004: [SIGNUP] GOMeal, Called regarding cancellation. Asked to call +960-997-1988.  +960-997-1988 - Did not pick up.", "+960-747-0260: [SIGNUP] Anemo Pnt Ltd, He said he is trying it out and that he will confirm a time for the demo and call us back", "+960-797-7117: [SIGNUP] Stark Point, They said they want a demo and that they would prefer one at 2:30pm today.", "+960-787-7422: [SIGNUP] DDM Maldives Pvt Ltd, They would like a demo at 5:30pm today"], "calls": ["+960-777-7203: Called to ask how to login to mobile app. He was already logged in and he said it is okay now."], "whatsapp": ["+960 999-0568: Offer"], "tickets": [], "other": []}, "13:00": {"tasks": ["+960-791-1677: [SIGNUP] Mithachara Mart, Did not pick up, sending them a message on Whatsapp.", "+960-919-6663: [SIGNUP] North Stone Private Limited, Interested in buying hardware as well. Requested to send him the details and to schedule the demo along with the hardware setup.", "+960-980-9917: [SIGNUP] Dhas Education, They started using their own software. They said they have no issues with Ewity and that they just switched to their own one.", "+960-777-9613: [SIGNUP] Beach Builders Pvt Ltd They are currently not using it so that was why it was canceled, Called regarding cancellation. They said they will make the payment at that they will be using Ewity."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "14:00": {"tasks": [], "calls": ["+960-779-1004: Called to ask how to edit print templates and how to do split payments"], "whatsapp": [], "tickets": ["[[ONLINE DEMO] STARK POINT] Gave them a complete demo. They asked how to contact us for any further questions. Gave them our Whatsapp number and informed them the times that our hotline is available."], "other": []}, "15:00": {"tasks": ["+960-790-1790: [SIGNUP] MANAROSA, Nice and Spice new account. They asked us to make it for them."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "16:00": {"tasks": ["+960-953-2132: [SIGNUP] Toys City, They said their computer is broken and that they are setting up a new location. They are not using anything temporarily. They said they will be using Ewity again after the new location is ready. They said they will need some assistance setting up the new location and that they will contact us then.", "+960-756-9690: [SIGNUP] SKYLINE, Called regarding cancellation. Did not pick up.", "+960-999-4705: [SIGNUP] Rankolhaa Maldives PVT LTD, Called regarding cancellation. Did not pick up.", "+960-753-1775: [SIGNUP] Orchid's Aura, +960-753-1775 Called and requested printer support to adjust the size of their bills. They already set it up on their own and they asked if we could send one of our staff to help.", "+960-952-4804: [SIGNUP] Ovation Maldives, Called regarding cancellation. Did not pick up. Sending them a message on Whatsapp.", "+960-777-0663: [SIGNUP] loogy family, They said they have not been able to start yet and that they will contact us once they are ready"], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "17:00": {"tasks": [], "calls": [], "whatsapp": ["+960 799-3635: dfg"], "tickets": [], "other": []}}}};
var WON = 'Closed Won All', current = 'day', snap = { day: '', deals: '' }, storageOK = true;
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
try { localStorage.setItem('__hub', '1'); localStorage.removeItem('__hub'); } catch (e) { storageOK = false; }
function pad(n) { return n < 10 ? '0' + n : '' + n; }
function isKey(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function keyOfDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function tmin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
function newId() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function readDays() {
  var raw = lsGet(DAYS_KEY);
  if (raw) { try { var p = JSON.parse(raw); if (p && p.days) return p.days; } catch (e) {} }
  var old = lsGet(OLD_KEY);
  if (old) { try { var q = JSON.parse(old); if (q && isKey(q.date)) { var o = {}; o[q.date] = q; return o; } } catch (e) {} }
  return JSON.parse(JSON.stringify(SEED));
}
function writeDays(d) { lsSet(DAYS_KEY, JSON.stringify({ v: 6, days: d })); }
function readDeals() { try { var a = JSON.parse(lsGet(DEALS_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function writeDeals(a) { lsSet(DEALS_KEY, JSON.stringify(a)); }
function isWon(t) { if (t && t.aw) return false; var l = String(t.stage || '').toLowerCase().replace(/[^a-z]/g, ''); return l === 'closedwonall' || l === 'closedwon' || l === 'won'; }
function eachTask(days, fn) {
  Object.keys(days).sort().forEach(function (k) {
    var hs = (days[k] && days[k].hours) || {};
    Object.keys(hs).sort().forEach(function (hk) {
      ((hs[hk] || {}).tasks || []).forEach(function (t, i) { if (t && typeof t === 'object') fn(t, k, hk, i, 'tasks'); });
      // Round 111: a call / WhatsApp / ticket entry that carries a deal stage counts like a task (deal stage, lost, Won Deals tracker)
      ['calls', 'whatsapp', 'tickets'].forEach(function (sk) { ((hs[hk] || {})[sk] || []).forEach(function (t, i) { if (t && typeof t === 'object' && t.stage) fn(t, k, hk, i, sk); }); });   // Round 120: 5th argument = which list it came from
    });
  });
}
function tsOf(k, hk, i) { var t = Date.parse(k + 'T' + hk + ':00'); return (isNaN(t) ? 0 : t) + i; }
// WhatsApp / Email marks on a Day End task: 'g' green, 'r' red, 'x' switched off by hand, none = decided by the task text ("sending / sent them a message on Whatsapp", "emailed them")
var HUB_MK = { wa: /\b(?:sending|sent|send|messaged|messaging|texted|texting)\b[^.;\n]{0,60}?\bwhats\s?app\b|\bwhats\s?apped\b/i, em: /\be-?mailed\b|\b(?:sending|sent|send)\b[^.;\n]{0,40}?\be-?mail\b/i };
var HUB_MK_RED = { wa: /\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,25}?\b(?:send|sending|message|messaging|text|texting|reach|contact)\b[^.;,\n]{0,60}?\bwhats\s?app\b/i, em: /\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,25}?\b(?:send|sending)\b[^.;,\n]{0,60}?\be-?mail\b|\b(?:unable|not able|can'?t|cannot|couldn'?t|could not|failed|fail)\b[^.;,\n]{0,15}?\be-?mail(?:ed|ing)?\b/i };
function hubMark(t, k) { if (t && t[k]) return t[k] === 'x' ? '' : t[k]; var tx = [t.deal, t.notes].filter(Boolean).join(', '); return HUB_MK_RED[k].test(tx) ? 'r' : HUB_MK[k].test(tx) ? 'g' : ''; }
// ---- Deal merging: one deal per customer. The FIRST Closed Won All is the deal; every later task for the same deal (matched by number or deal name)
// is not a new deal: it goes into that deal's note history and updates its stage. Deals can also be merged by hand (search by number or deal name). ----
var DM_STAGES = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
function dmStage(s) {
  var l = String(s == null ? '' : s).toLowerCase().replace(/[^a-z]/g, '');
  if (!l) return '';
  if (l === 'closedwon' || l === 'won') return WON;
  for (var i = 0; i < DM_STAGES.length; i++) if (DM_STAGES[i].toLowerCase().replace(/[^a-z]/g, '') === l) return DM_STAGES[i];
  return String(s).trim();
}
function dmNum(n) { var d = String(n == null ? '' : n).replace(/\D/g, ''); return d.length >= 6 ? d.slice(-7) : ''; }
function dmName(s) { var k = String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, ''); return k.length >= 2 ? k : ''; }
function dmKeys(t) { return { ph: [t.number].concat(t.phones || []).map(dmNum).filter(Boolean), nm: dmName(t.deal) }; }
function dmHas(o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) return true; return false; }
function dmMatch(g, k) {
  if (k.nm && g.nm[k.nm]) return true;                                  // same deal name
  if (!k.ph.some(function (p) { return g.ph[p]; })) return false;      // same number ...
  return !k.nm || !dmHas(g.nm);                                         // ... unless it carries a different deal name (that is a different deal)
}
function dmAbsorb(g, k) { k.ph.forEach(function (p) { g.ph[p] = 1; }); if (k.nm) g.nm[k.nm] = 1; }
function dmGroups(days) {
  var groups = [], byId = {};
  eachTask(days, function (t, k, hk, i) {
    var won = isWon(t), keys = dmKeys(t), g = null, manual = false;
    if (t.noMerge) { if (!won) return; }
    else {
      if (won && t.mergeInto && byId[t.mergeInto]) { g = byId[t.mergeInto]; manual = true; }
      if (!g) for (var n = 0; n < groups.length; n++) if (dmMatch(groups[n], keys)) { g = groups[n]; break; }
    }
    if (g) {
      g.items.push({ t: t, day: k, hk: hk, i: i, won: won, manual: manual });
      if (won) dmAbsorb(g, keys);
      if (t.id) byId[t.id] = g;
    } else if (won) {
      g = { head: t, day: k, hk: hk, i: i, ph: {}, nm: {}, items: [] };
      dmAbsorb(g, keys); groups.push(g);
      if (t.id) byId[t.id] = g;
    }
  });
  // Round 119: a deal that is already in the tracker keeps its own Closed Won All as the deal (and so its plan details), even when a Closed Won All is added for an EARLIER day / hour
  var tr = {}; readDeals().forEach(function (d) { if (d && d.id) tr[d.id] = 1; });
  groups.forEach(function (g) {
    if (g.head.id && tr[g.head.id]) return;
    for (var n = 0; n < g.items.length; n++) {
      var x = g.items[n];
      if (x.won && !x.manual && x.t.id && tr[x.t.id]) { g.items[n] = { t: g.head, day: g.day, hk: g.hk, i: g.i, won: true, manual: false }; g.head = x.t; g.day = x.day; g.hk = x.hk; g.i = x.i; break; }
    }
  });
  return groups;
}
function deriveDeals(days) {
  return dmGroups(days).map(function (g) {
    var t = g.head, k = g.day, hk = g.hk, i = g.i;
    var d = { id: t.id, day: k, hk: hk, ts: t.ts || tsOf(k, hk, i), number: t.number || '', email: t.email || '', deal: t.deal || '', notes: t.notes || '',
      plan: t.plan || '', billing: t.billing || '', price: t.price || '' };
    if (t.mvr) d.mvr = t.mvr; if (t.regs) d.regs = t.regs; if (t.pricing) d.pricing = t.pricing;
    if (t.phones && t.phones.length) d.phones = t.phones.slice();
    if (g.items.length) {
      d.status = WON;
      d.history = g.items.map(function (x) {
        var e = x.t, st = dmStage(e.stage);
        if (st) d.status = st;
        var h = { tid: e.id || '', day: x.day, hk: x.hk, ts: e.ts || tsOf(x.day, x.hk, x.i), stage: st, deal: e.deal || '', number: e.number || '', notes: e.notes || '', won: x.won };
        if (e.plan) h.plan = e.plan; if (e.billing) h.billing = e.billing; if (e.price) h.price = e.price;
        if (x.manual) h.manual = true;
        return h;
      });
    }
    return d;
  });
}
function setOpt(t, f, v) { if (v !== undefined && v !== null && String(v) !== '') t[f] = v; else delete t[f]; }
function applyDeal(t, d) {
  t.number = d.number || ''; t.deal = d.deal || ''; t.notes = d.notes || ''; t.stage = WON;
  t.plan = d.plan || ''; t.billing = d.billing || ''; t.price = d.price || '';
  setOpt(t, 'email', d.email); setOpt(t, 'mvr', d.mvr); setOpt(t, 'regs', d.regs ? String(d.regs) : ''); setOpt(t, 'pricing', d.pricing);
  if (d.phones && d.phones.length) t.phones = d.phones.slice(); else delete t.phones;
  if (d.ts) t.ts = d.ts;
}
function slotArr(days, k, hk) {
  var h = days[k].hours; if (!h[hk]) h[hk] = {};
  ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (s) { if (!Array.isArray(h[hk][s])) h[hk][s] = []; });
  return h[hk].tasks;
}
function slotFor(days, k) {
  var d = days[k];
  if (!d) {
    var ref = null; Object.keys(days).filter(function (x) { return x < k; }).sort().forEach(function (x) { ref = days[x]; });
    d = days[k] = { date: k, shiftStart: ref ? ref.shiftStart : '09:00', shiftEnd: ref ? ref.shiftEnd : '17:00', hours: {} };
  }
  if (!d.hours) d.hours = {};
  var s = d.shiftStart || '09:00', e = d.shiftEnd || '17:00', hk = s;
  if (k === keyOfDate(new Date())) {
    var cand = pad(new Date().getHours()) + ':00', a = tmin(s), b = tmin(e); if (b <= a) b = a + 60;
    if (tmin(cand) >= a && tmin(cand) < b) hk = cand;
  }
  return hk;
}
function sigK(k, n, d) { return [k, String(n || '').trim().toLowerCase(), String(d || '').trim().toLowerCase()].join('|'); }
function snapshot() { snap.day = lsGet(DAYS_KEY) || ''; snap.deals = lsGet(DEALS_KEY) || ''; }

// First run: merge whatever each app already holds, so nothing is lost.
function initialMerge() {
  if (!storageOK || lsGet(FLAG)) return;
  var days = readDays(), deals = readDeals(), idx = {};
  eachTask(days, function (t, k) { if (isWon(t)) { if (!t.id) t.id = newId(); (idx[sigK(k, t.number, t.deal)] = idx[sigK(k, t.number, t.deal)] || []).push(t); } });
  deals.forEach(function (d) {
    var k = isKey(d.day) ? d.day : keyOfDate(new Date(d.ts || Date.now())), arr = idx[sigK(k, d.number, d.deal)], t = arr && arr.length ? arr.shift() : null;
    if (t) {
      ['email', 'notes', 'plan', 'billing', 'price', 'mvr', 'regs', 'pricing'].forEach(function (f) { if ((t[f] === undefined || t[f] === '') && d[f] !== undefined && d[f] !== '') t[f] = d[f]; });
      if (!(t.phones && t.phones.length) && d.phones && d.phones.length) t.phones = d.phones.slice();
      if (!t.ts && d.ts) t.ts = d.ts;
    } else {
      var nt = { id: newId() }; applyDeal(nt, d); slotArr(days, k, slotFor(days, k)); days[k].hours[slotFor(days, k)].tasks.push(nt);
    }
  });
  writeDays(days); writeDeals(deriveDeals(days)); lsSet(FLAG, '1'); snapshot();
}
function syncFromDayEnd() {
  var days = readDays(), dirty = false;
  eachTask(days, function (t) { if (isWon(t) && !t.id) { t.id = newId(); dirty = true; } });
  dmGroups(days).forEach(function (g) { g.items.forEach(function (x) { if (!x.t.id) { x.t.id = newId(); dirty = true; } }); });   // history entries need ids so they can be split out again
  if (dirty) writeDays(days);
  writeDeals(deriveDeals(days));
}
function syncFromTracker() {
  var days = readDays(), deals = readDeals(), seen = {}, byId = {}, keepRep = {};
  eachTask(days, function (t, k, hk) { if (isWon(t) && t.id) byId[t.id] = t; });
  deals.forEach(function (d) {
    if (!d.id) d.id = newId();
    var k = isKey(d.day) ? d.day : keyOfDate(new Date()); seen[d.id] = 1;
    if (byId[d.id]) applyDeal(byId[d.id], d);
    else { var hk = d.hk && days[k] && days[k].hours && days[k].hours[d.hk] ? d.hk : slotFor(days, k), t = { id: d.id }; applyDeal(t, d); slotArr(days, k, hk).push(t); }
  });
  // Later Closed Won All tasks of a deal (its note history) are not deals of their own: keep them while their deal is still in the tracker, drop them with it.
  dmGroups(days).forEach(function (g) { if (g.head.id && seen[g.head.id]) g.items.forEach(function (x) { if (x.won && x.t.id) keepRep[x.t.id] = 1; }); });
  Object.keys(days).forEach(function (k) {
    var hs = days[k].hours || {};
    Object.keys(hs).forEach(function (hk) {
      ['tasks', 'calls', 'whatsapp', 'tickets'].forEach(function (sk) { if (Array.isArray(hs[hk][sk])) hs[hk][sk] = hs[hk][sk].filter(function (t) { return !(t && typeof t === 'object' && isWon(t) && t.id && !seen[t.id] && !keepRep[t.id]); }); });
    });
  });
  writeDays(days); writeDeals(deriveDeals(days));
}
function syncNow(from) {
  if (!storageOK) return;
  var dayChanged = (lsGet(DAYS_KEY) || '') !== snap.day, dealsChanged = (lsGet(DEALS_KEY) || '') !== snap.deals;
  if (from === 'deals' && dealsChanged) syncFromTracker();
  else if (from === 'day' && dayChanged) syncFromDayEnd();
  else if (dayChanged) syncFromDayEnd();
  else if (dealsChanged) syncFromTracker();
}
// Called by the Day End Report right after a task is saved: says whether it merged into an existing deal (read-only, nothing is written here).
function hubAfterTask(entry) {
  try {
    if (!entry || typeof entry !== 'object') return '';
    var same = function (a, b) { return ['number', 'deal', 'notes', 'stage', 'plan', 'price'].every(function (f) { return String(a[f] || '') === String(b[f] || ''); }); }, found = null;
    dmGroups(readDays()).forEach(function (g) { g.items.forEach(function (x) { if (same(x.t, entry)) found = { g: g, x: x }; }); });
    if (!found) return '';
    var nm = found.g.head.deal || found.g.head.number || 'deal', st = dmStage(entry.stage);
    return found.x.won ? 'Already won: added to "' + nm + '" note history, not a new deal' : 'Merged into deal "' + nm + '"' + (st ? ' - stage: ' + st : '');
  } catch (e) { return ''; }
}
// Manual merge from the Deals Tracker: the earlier Closed Won All stays the deal, the other becomes part of its note history.
function hubMergeDeals(aId, bId) {
  if (!storageOK) return { ok: false, msg: 'Storage is not available here' };
  syncNow('deals');
  var days = readDays(), ta = null, tb = null, ia = -1, ib = -1, n = 0;
  eachTask(days, function (t) { if (t.id === aId) { ta = t; ia = n; } if (t.id === bId) { tb = t; ib = n; } n++; });
  if (!ta || !tb || ta === tb) return { ok: false, msg: 'Could not find both deals' };
  var keep = ia <= ib ? ta : tb, drop = keep === ta ? tb : ta;
  drop.mergeInto = keep.id; delete drop.noMerge;
  writeDays(days); writeDeals(deriveDeals(days)); snapshot(); updateBadge();
  return { ok: true, msg: 'Merged "' + (drop.deal || drop.number || 'deal') + '" into "' + (keep.deal || keep.number || 'deal') + '" (first Closed Won All kept)' };
}
// Takes one entry out of a deal's note history (a Closed Won All entry becomes its own deal again).
function hubSplitTask(tid) {
  if (!storageOK || !tid) return { ok: false, msg: 'Could not find that entry' };
  syncNow('deals');
  var days = readDays(), hit = null;
  eachTask(days, function (t) { if (t.id === tid) hit = t; });
  if (!hit) return { ok: false, msg: 'Could not find that entry' };
  hit.noMerge = true; delete hit.mergeInto;
  writeDays(days); writeDeals(deriveDeals(days)); snapshot(); updateBadge();
  return { ok: true, msg: isWon(hit) ? 'Now its own deal again' : 'Removed from the deal history' };
}
// Round 119: plan details of a deal in the Won Deals tracker, edited from the Deals overview. Only the deal's own (first) Closed Won All entry is changed.
function hubSetPlan(number, name, f) {
  if (!storageOK) return { ok: false, msg: 'Storage is not available here' };
  syncNow('deals');
  var days = readDays(), k = dmKeys({ number: number, deal: name }), hit = null;
  dmGroups(days).forEach(function (g) { if (!hit && dmMatch(g, k)) hit = g; });
  if (!hit) return { ok: false, msg: 'This deal is not in the Won Deals tracker yet' };
  var t = hit.head, before = { plan: t.plan || '', billing: t.billing || '', price: t.price || '', mvr: t.mvr || '', regs: t.regs || '', pricing: t.pricing || '' };
  t.plan = f.plan || ''; t.billing = f.billing || ''; t.price = f.price || '';
  setOpt(t, 'mvr', f.mvr); setOpt(t, 'regs', f.regs ? String(f.regs) : ''); setOpt(t, 'pricing', f.pricing);
  writeDays(days); writeDeals(deriveDeals(days)); snapshot(); updateBadge();
  return { ok: true, msg: 'Plan details saved', before: before };
}
function hubShow(which) {
  var from = current;
  if (which !== from) {
    syncNow(from);
    var f = document.getElementById(which === 'day' ? 'fDay' : 'fDeals');
    try { if (f.contentWindow.__hubReload) f.contentWindow.__hubReload(); } catch (e) {}
    snapshot();
  }
  current = which;
  document.getElementById('fDay').style.display = which === 'day' ? '' : 'none';
  document.getElementById('fDeals').style.display = which === 'deals' ? '' : 'none';
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) { b.classList.toggle('active', b.dataset.t === which); });
  mirrorTheme(); updateBadge();
}
function updateBadge() {
  var n = 0;
  try { n = current === 'day' ? deriveDeals(readDays()).length : readDeals().length; } catch (e) {}
  var b = document.getElementById('dealBadge'); if (b) b.textContent = String(n);
}
function mirrorTheme() {
  try {
    var fd = document.getElementById('fDay').contentDocument.documentElement, fw = document.getElementById('fDeals').contentDocument.documentElement;
    // one app, one theme: Won Deals follows the app's theme (Day End's) when it opens; while open, its own toggle drives the app
    if (current !== 'deals') fw.__hubSynced = false;
    if (current === 'deals' && !fw.__hubSynced) { fw.__hubSynced = true; var t0 = fd.getAttribute('data-theme'); if (t0 && fw.getAttribute('data-theme') !== t0) fw.setAttribute('data-theme', t0); }
    var f = document.getElementById(current === 'deals' ? 'fDeals' : 'fDay'), t = f.contentDocument.documentElement.getAttribute('data-theme');
    if (!t) t = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
}
function hubSaveApp() {
  var blob = new Blob(['<!DOCTYPE html>' + document.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
  var url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'day-end-report-and-deals.html'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
}
// ---- Old imports: a "Deal Name, Note" saved as one merged line is split back into Deal Name + Notes ----
function splitDealNotes(rest) {
  var s = String(rest == null ? '' : rest).trim(), c = s.indexOf(',');
  if (c < 1 || c > 80) return null;
  var a = s.slice(0, c).trim(), b = s.slice(c + 1).trim();
  return a && b ? [a, b] : null;
}
function fixMergedEntry(e) {
  if (typeof e !== 'string') return e;
  var s = e.trim(), i = s.indexOf(': ');
  if (i < 1 || i > 60) return e;
  var head = s.slice(0, i).trim(), sp = splitDealNotes(s.slice(i + 2));
  if (!sp || (head.match(/\d/g) || []).length < 5) return e;
  var o = { number: head, deal: sp[0], notes: sp[1], stage: '', plan: '', billing: '', price: '' };
  var np = head.split(/\s+\/\s+/);
  if (np.length > 1 && np.every(function (p) { return (p.match(/\d/g) || []).length >= 5; })) { o.number = np[0]; o.phones = np.slice(1); }
  return o;
}
// A staged entry (e.g. Closed Won All) can legitimately be named "Name, Branch": only split when the tail reads like a note.
function splitStagedDeal(deal) {
  var sp = splitDealNotes(deal);
  if (!sp) return null;
  if (/^(inc|ltd|llc|llp|pvt|pte|plc|co|corp|limited|private|company)\b/i.test(sp[1])) return null;
  if (!(/\s/.test(sp[1]) || /[.!?]$/.test(sp[1]))) return null;
  return sp;
}
// Old imports kept "Deal Name, Note" together in Deal Name for entries that have a stage: split them back (returns a copy, or the same object when nothing to fix).
function fixMergedObject(e) {
  if (!e || typeof e !== 'object' || !e.stage || String(e.notes || '').trim()) return e;
  var sp = splitStagedDeal(e.deal); if (!sp) return e;
  var o = {}; Object.keys(e).forEach(function (k) { o[k] = e[k]; }); o.deal = sp[0]; o.notes = sp[1]; return o;
}
function fixMergedDays(days, fixed) {
  var n = 0;
  Object.keys(days || {}).forEach(function (k) {
    var hs = (days[k] && days[k].hours) || {};
    Object.keys(hs).forEach(function (hk) {
      var arr = hs[hk] && hs[hk].tasks; if (!Array.isArray(arr)) return;
      arr.forEach(function (e, i) {
        var f = fixMergedEntry(e);
        if (f === e) { f = fixMergedObject(e); if (f !== e && e.id && fixed) fixed[e.id] = { was: e.deal, deal: f.deal, notes: f.notes }; }
        if (f !== e) { arr[i] = f; n++; }
      });
    });
  });
  return n;
}
// The Deals Tracker keeps its own copy of each Closed Won deal: repair those that match a repaired entry (same id), so the two sides never re-mix each other.
function fixMergedDealIds(fixed) {
  try {
    var arr = JSON.parse(lsGet(DEALS_KEY) || '[]'), n = 0; if (!Array.isArray(arr)) return;
    arr.forEach(function (d) { var f = d && fixed[d.id]; if (f && d.deal === f.was && !String(d.notes || '').trim()) { d.deal = f.deal; d.notes = f.notes; n++; } });
    if (n) lsSet(DEALS_KEY, JSON.stringify(arr));
  } catch (e) {}
}
function fixMergedStore() {
  if (!storageOK) return;
  try {
    var raw = lsGet(DAYS_KEY); if (!raw) return;
    var p = JSON.parse(raw); if (!p || !p.days) return;
    var fixed = {};
    if (fixMergedDays(p.days, fixed)) { lsSet(DAYS_KEY, JSON.stringify(p)); fixMergedDealIds(fixed); }
  } catch (e) {}
}
fixMergedStore();
initialMerge();
window.addEventListener('DOMContentLoaded', function () {
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) { b.addEventListener('click', function () { hubShow(b.dataset.t); }); });
  ['fDay', 'fDeals'].forEach(function (id) {
    var f = document.getElementById(id);
    f.addEventListener('load', function () {
      try { new MutationObserver(mirrorTheme).observe(f.contentDocument.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) {}
      mirrorTheme();
    });
  });
  if (!storageOK) document.getElementById('hint').textContent = 'This browser is blocking storage, so data cannot be kept or synced. Open the file directly in a normal browser window.';
  updateBadge(); setInterval(updateBadge, 1500);
});

// Round 134: one ticket worked over several hours counts once per day (same key rule as the Day End page: tid, else HubSpot link, else text)
window.hubTk = (function () {
  function key(e) {
    if (e && typeof e === 'object' && e.tid) return String(e.tid);
    var l = (e && typeof e === 'object' && e.number) ? String(e.number).toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '') : '';
    if (l) return 'l:' + l;
    var t = typeof e === 'string' ? e : (e && typeof e === 'object' ? [e.deal, e.text != null ? e.text : e.notes].filter(Boolean).join(' \u2013 ') : '');
    return 't:' + String(t).toLowerCase().replace(/[^a-z0-9]+/g, '');
  }
  function firsts(hs) { var seen = {}, f = {}; Object.keys(hs || {}).sort().forEach(function (h) { ((hs[h] || {}).tickets || []).forEach(function (e, i) { var k = key(e); if (!seen[k]) { seen[k] = 1; f[h + '|' + i] = 1; } }); }); return f; }
  function n(hs) { var c = 0, f = firsts(hs); Object.keys(f).forEach(function () { c++; }); return c; }
  return { key: key, firsts: firsts, n: n };
})();
