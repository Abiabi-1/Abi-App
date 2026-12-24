
// ===== Hub: keeps the Day End Report and the Deals Tracker in sync =====
// Deals Tracker deals  =  "Closed Won All" tasks of the Day End Report (same records, two views).
var DAYS_KEY = 'dayEndReport_v6', OLD_KEY = 'dayEndReport_v5', DEALS_KEY = 'dealsTracker_v1', FLAG = 'hub_synced_v1';
var SEED = {"2026-11-15": {"shiftStart": "09:00", "shiftEnd": "21:00", "hours": {"10:00": {"tasks": [], "calls": [], "whatsapp": [], "tickets": ["[[TRAINING] SAMPLE TRADERS] Completed staff training. Covered making sales, managing bills, adding products and barcodes, receiving inventory, stock adjustments and purchase orders. Showed them how to add cost prices, create users and set permission levels. Each of the staff practised on their own."], "other": []}, "11:00": {"tasks": [], "calls": [], "whatsapp": [], "tickets": ["[[TRAINING] SAMPLE TRADERS] Second session. Repeated the stock and purchase-order steps, then went through end-of-day reports and refunds."], "other": []}, "12:00": {"tasks": ["[SIGNUP] Example Cafe, Called about the renewal. They have something to discuss about a new account and asked us to call back at 2:30.", "[SIGNUP] Sample Kitchen, Called about the renewal. Asked us to try the second contact instead - no answer there either.", "[SIGNUP] Demo Supplies Pvt Ltd, Trying it out. Will confirm a demo time and call back.", "[SIGNUP] Placeholder Point, Asked for a demo and would prefer 2:30pm today.", "[SIGNUP] Test Trading Pvt Ltd, Would like a demo at 5:30pm today."], "calls": ["Called to ask how to log in to the mobile app. Already signed in, sorted."], "whatsapp": ["Sent the current offer."], "tickets": [], "other": []}, "13:00": {"tasks": ["[SIGNUP] Island Mart, No answer, following up on WhatsApp.", "[SIGNUP] Northstone Private Limited, Also interested in hardware. Asked for details and a demo alongside the hardware setup.", "[SIGNUP] Sample Education, Moved to their own software. No complaints, just a switch.", "[SIGNUP] Placeholder Builders Pvt Ltd, Not in use yet, which is why it lapsed. Said they will pay and carry on."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "14:00": {"tasks": [], "calls": ["Called to ask how to edit print templates and how to take split payments."], "whatsapp": [], "tickets": ["[[ONLINE DEMO] PLACEHOLDER POINT] Gave a full demo. Asked how to reach us later - shared the support channel and the hotline hours."], "other": []}, "15:00": {"tasks": ["[SIGNUP] Sample Group, New account for the same owner. Asked us to set it up for them."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "16:00": {"tasks": ["[SIGNUP] Demo Toys, Their computer is broken and a new branch is being set up. Paused for now, will be back once the branch is ready and will need help setting it up.", "[SIGNUP] Skyline Sample, Called about the renewal. No answer.", "[SIGNUP] Example Maldives PVT LTD, Called about the renewal. No answer.", "[SIGNUP] Sample Aura, Asked for printer support to adjust the bill size. They had already set it up and asked whether someone could come by to help.", "[SIGNUP] Placeholder Ventures, Called about the renewal. No answer, following up on WhatsApp.", "[SIGNUP] Demo Family Store, Have not started yet and will contact us when they are ready."], "calls": [], "whatsapp": [], "tickets": [], "other": []}, "17:00": {"tasks": [], "calls": [], "whatsapp": ["Asked a quick question about the offer."], "tickets": [], "other": []}}}};
var WON = 'Closed Won All', current = 'day', snap = { day: '', deals: '' }, storageOK = true;
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
try { localStorage.setItem('__hub', '1'); localStorage.removeItem('__hub'); } catch (e) { storageOK = false; }
function pad(n) { return n < 10 ? '0' + n : '' + n; }
function isKey(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function keyOfDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function tmin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
function newId() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
// Round 144: readDays was parsing the whole history on every call - 148 times for one section
// switch, about 900 KB each time. The parse is now kept and reused while the stored text is
// byte-for-byte unchanged, so a stale copy is impossible. Only read-only callers get the shared
// object; everything that mutates a day uses readDaysFresh() below and so gets its own copy.
var dayCache = { raw: null, obj: null };
function readDays() {
  var raw = lsGet(DAYS_KEY);
  if (raw && dayCache.raw !== null && raw.length === dayCache.raw.length && raw === dayCache.raw) return dayCache.obj;
  var out = readDaysFresh();
  if (raw) { dayCache.raw = raw; dayCache.obj = out; }
  return out;
}
function readDaysFresh() {
  var raw = lsGet(DAYS_KEY);
  if (raw) { try { var p = JSON.parse(raw); if (p && p.days) return p.days; } catch (e) {} }
  var old = lsGet(OLD_KEY);
  if (old) { try { var q = JSON.parse(old); if (q && isKey(q.date)) { var o = {}; o[q.date] = q; return o; } } catch (e) {} }
  return JSON.parse(JSON.stringify(SEED));
}
function writeDays(d) { dayCache.raw = null; dayCache.obj = null; lsSet(DAYS_KEY, JSON.stringify({ v: 6, days: d })); }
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
// Round 144: tsOf, dmNum and dmName are pure - the same text in always gives the same text out -
// and they were being called once per entry, over and over, for every day in the history. The answer
// is kept now instead of worked out again. A profile of one switch into Lost spent 235 ms in dmNum
// and 92 ms in tsOf alone. The caches are capped so a long session cannot grow them without limit.
function memo1(fn, cap) {
  var m = new Map();
  return function (x) {
    var k = typeof x === 'string' ? x : String(x == null ? '' : x);
    if (m.has(k)) return m.get(k);
    var v = fn(x); if (m.size >= (cap || 4000)) m.clear(); m.set(k, v); return v;
  };
}
var tsParse = memo1(function (s) { var t = Date.parse(s); return isNaN(t) ? 0 : t; }, 4000);
function tsOf(k, hk, i) { return tsParse(k + 'T' + hk + ':00') + i; }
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
var dmNum = memo1(function (n) { var d = String(n == null ? '' : n).replace(/\D/g, ''); return d.length >= 6 ? d.slice(-7) : ''; }, 4000);
var dmName = memo1(function (s) { var k = String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, ''); return k.length >= 2 ? k : ''; }, 4000);
function dmKeys(t) { return { ph: [t.number].concat(t.phones || []).map(dmNum).filter(Boolean), nm: dmName(t.deal) }; }
function dmHas(o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) return true; return false; }
function dmMatch(g, k) {
  if (k.nm && g.nm[k.nm]) return true;                                  // same deal name
  if (!k.ph.some(function (p) { return g.ph[p]; })) return false;      // same number ...
  return !k.nm || !dmHas(g.nm);                                         // ... unless it carries a different deal name (that is a different deal)
}
function dmAbsorb(g, k) { k.ph.forEach(function (p) { g.ph[p] = 1; }); if (k.nm) g.nm[k.nm] = 1; }
function dmGroups(days) {
  var groups = [], byId = {}, ixN = {}, ixP = {};
  // R152: index of groups by deal name and by number, so a task is compared with the few groups that share a key (not with every group); the FIRST matching group still wins
  function ixAdd(g, gi, k) { k.ph.forEach(function (p) { (ixP[p] || (ixP[p] = [])).push(gi); }); if (k.nm) (ixN[k.nm] || (ixN[k.nm] = [])).push(gi); }
  function ixFind(keys) {
    var best = -1, c, j, n;
    if (keys.nm && (c = ixN[keys.nm])) for (j = 0; j < c.length; j++) if (best < 0 || c[j] < best) best = c[j];
    for (n = 0; n < keys.ph.length; n++) if ((c = ixP[keys.ph[n]])) for (j = 0; j < c.length; j++) if ((best < 0 || c[j] < best) && dmMatch(groups[c[j]], keys)) best = c[j];
    return best;
  }
  eachTask(days, function (t, k, hk, i) {
    var won = isWon(t), keys = dmKeys(t), g = null, manual = false;
    if (t.noMerge) { if (!won) return; }
    else {
      if (won && t.mergeInto && byId[t.mergeInto]) { g = byId[t.mergeInto]; manual = true; }
      if (!g) { var fi = ixFind(keys); if (fi >= 0) g = groups[fi]; }
    }
    if (g) {
      g.items.push({ t: t, day: k, hk: hk, i: i, won: won, manual: manual });
      if (won) { dmAbsorb(g, keys); ixAdd(g, groups.indexOf(g), keys); }
      if (t.id) byId[t.id] = g;
    } else if (won) {
      g = { head: t, day: k, hk: hk, i: i, ph: {}, nm: {}, items: [] };
      dmAbsorb(g, keys); groups.push(g); ixAdd(g, groups.length - 1, keys);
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
  mergeBothWays(); lsSet(FLAG, '1'); snapshot();
}
// Round 144: the union of both sides, lifted out of initialMerge unchanged so the both-changed case
// in syncNow can use it. Each one-way sync deletes what the other side does not have - syncFromDayEnd
// rebuilds the tracker from the day history, and syncFromTracker drops won entries the tracker has no
// row for - so when both sides have changed, running either one loses data. This keeps everything:
// every won entry in the day history stays, and a tracker row with no matching entry is added to it.
function mergeBothWays() {
  var days = readDaysFresh(), deals = readDeals(), idx = {};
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
  writeDays(days); writeDeals(deriveDeals(days));
}
function syncFromDayEnd() {
  var days = readDaysFresh(), dirty = false;
  eachTask(days, function (t) { if (isWon(t) && !t.id) { t.id = newId(); dirty = true; } });
  dmGroups(days).forEach(function (g) { g.items.forEach(function (x) { if (!x.t.id) { x.t.id = newId(); dirty = true; } }); });   // history entries need ids so they can be split out again
  if (dirty) writeDays(days);
  writeDeals(deriveDeals(days));
}
function syncFromTracker() {
  var days = readDaysFresh(), deals = readDeals(), seen = {}, byId = {}, keepRep = {};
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
  // Round 144: when BOTH sides have changed, the old code picked one direction and the other side's
  // data was dropped - syncFromDayEnd rewrites the tracker from the day history, so a deal that has
  // no matching Day End entry was deleted. Both always look changed before the first snapshot of a
  // session, and again after a cloud pull writes both keys, so this was reachable on an ordinary
  // load: 390 tracker deals went to 0 in a test. Now both run, tracker first, so a deal that is only
  // in the tracker is written into the day history before the tracker is rebuilt from it. Each
  // direction is the same code as before; only the both-changed case is new.
  if (dayChanged && dealsChanged) mergeBothWays();
  else if (from === 'deals' && dealsChanged) syncFromTracker();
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
  var days = readDaysFresh(), ta = null, tb = null, ia = -1, ib = -1, n = 0;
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
  var days = readDaysFresh(), hit = null;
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
  var days = readDaysFresh(), k = dmKeys({ number: number, deal: name }), hit = null;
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
    if (window.hubR426) window.hubR426.reset();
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
  try { n = window.hubLib && hubLib.won ? hubLib.won().length : (current === 'day' ? deriveDeals(readDays()).length : readDeals().length); } catch (e) { try { n = readDeals().length; } catch (e2) {} }   // R234: the Won Deals page list, same number whichever section is open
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

;

// ===== Smart Text: learns the sentences you type and suggests them again =====
// Self-contained add-on. It attaches to the Day End Report and Deals Tracker frames with delegated
// listeners (works for fields created later), stores everything locally (localStorage 'smartText_v1')
// and never sends anything anywhere.
(function () {
  'use strict';
  var KEY = 'smartText_v1', MAX_ITEMS = 700, DAY = 864e5, MAX_SHOW = 5;
  var STOP = {}; ('the a an and or to of in on for is are was were i we you it my me our at be this that with they he she not did do have has will can as by but if so them their').split(' ').forEach(function (w) { STOP[w] = 1; });
  var NOTE_RE = /note|comment|detail|descri|reason|message|inquiry|remark|body|subject|title/i;
  var SKIP_RE = /number|phone|price|mvr|e-?mail|sender|search|passw|otp|verification|card|iban/i;
  var LABELS = { deal: 'Deal name', notes: 'Notes', 'calls:reason': 'Call reason', 'whatsapp:inquiry': 'WhatsApp', 'tickets:desc': 'Ticket', 'tickets:type': 'Ticket type', 'other:note': 'Other' };
  var store = { learn: true, suggest: true, items: [] }, byNorm = {}, saveTimer = 0, loaded = false;
  var attached = [], panel = null, panelOpen = false;

  // ---------- text helpers ----------
  var LETTER = /[\p{L}\p{N}\p{M}]/u;
  function normMap(s, wantIdx) {
    var out = '', idx = wantIdx ? [] : null, i, c, lc, j;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === "'" || c === '’' || c === '`') continue;
      if (LETTER.test(c)) {
        lc = c.toLowerCase();
        for (j = 0; j < lc.length; j++) { out += lc.charAt(j); if (idx) idx.push(i); }
      } else if (out && out.charAt(out.length - 1) !== ' ') { out += ' '; if (idx) idx.push(i); }
    }
    return idx ? { n: out, idx: idx } : out;
  }
  function norm(s) { return normMap(String(s || '')).replace(/ $/, ''); }
  function toks(n) { return n ? n.split(' ') : []; }
  var bgC = {}, bgN = 0; // R152: bigram counts are kept per string (bounded), the fuzzy search compares one new text with thousands of saved ones
  function bigrams(s) { var c = bgC[s]; if (c) return c; if (bgN > 6000) { bgC = {}; bgN = 0; } bgN++; return (bgC[s] = bigrams0(s)); }
  function bigrams0(s) { var m = {}, n = 0, k; for (var i = 0; i < s.length - 1; i++) { k = s.substr(i, 2); m[k] = (m[k] || 0) + 1; n++; } return { m: m, n: n }; }
  function dice(a, b) {
    if (a === b) return 1; if (a.length < 2 || b.length < 2) return 0;
    var A = bigrams(a), B = bigrams(b), inter = 0, k;
    for (k in A.m) if (B.m[k]) inter += Math.min(A.m[k], B.m[k]);
    return 2 * inter / (A.n + B.n);
  }
  // same phrase = same id on every device, so two devices that learn the same text merge into one entry instead of duplicating
  function hid(t) { var n = norm(t), h = 5381, i; for (i = 0; i < n.length; i++) h = ((h * 33) ^ n.charCodeAt(i)) >>> 0; return 'h' + h.toString(36) + n.length.toString(36); }
  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function segments(t) {
    var out = [], re = /[.!?…]+["'”’)\]]*(?:\s+|$)|\n+/g, last = 0, m, seg;
    while ((m = re.exec(t))) {
      seg = t.slice(last, m.index + m[0].length).trim(); if (seg) out.push(seg);
      last = m.index + m[0].length; if (!m[0].length) re.lastIndex++;
    }
    seg = t.slice(last).trim(); if (seg) out.push(seg);
    return out;
  }
  function validUnit(u) {
    if (u.length < 3 || u.length > 600) return false;
    if (!/[\p{L}]/u.test(u)) return false;
    if (/(\d[\s\-().+]*){7,}/.test(u)) return false;       // phone-like numbers are never learned
    if (/@|https?:\/\/|www\./i.test(u)) return false;       // emails / links are never learned
    return true;
  }

  // ---------- storage ----------
  function fix(it) {
    it.text = String(it.text || ''); it.forms = it.forms && typeof it.forms === 'object' ? it.forms : {};
    if (!Object.keys(it.forms).length) it.forms[it.text] = 1;
    it.count = +it.count || 1; it.sel = +it.sel || 0; it.ign = +it.ign || 0; it.first = +it.first || Date.now(); it.last = +it.last || it.first;
    it.ctx = it.ctx && typeof it.ctx === 'object' ? it.ctx : {}; it.sub = it.sub && typeof it.sub === 'object' ? it.sub : {};
    it.pin = !!it.pin; it.man = !!it.man; it.kind = it.kind === 'phrase' || it.kind === 'paragraph' ? it.kind : 'sentence';
    it.id = it.id || hid(it.text); return it;
  }
  function reindex() {
    byNorm = {};
    store.items.forEach(function (it) {
      it.n = norm(it.text); delete it._t; byNorm[it.n] = it;
      for (var f in it.forms) { var k = norm(f); if (k && !byNorm[k]) byNorm[k] = it; }
    });
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && Array.isArray(p.items)) {
          store.learn = p.learn !== false; store.suggest = p.suggest !== false; store.bf = !!p.bf; store.seen = p.seen && typeof p.seen === 'object' ? p.seen : {};
          store.items = p.items.filter(function (x) { return x && typeof x.text === 'string' && x.text; }).map(fix);
        }
      }
    } catch (e) {}
    loaded = true; prune(); reindex();
  }
  function save(now) {
    if (now) { clearTimeout(saveTimer); saveTimer = 0; doSave(); return; }
    if (!saveTimer) saveTimer = setTimeout(function () { saveTimer = 0; doSave(); }, 350);
  }
  function doSave() {
    if (window.__cloudApplying) return;     // a cloud update is being applied: do not write the old in-memory copy over it
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, learn: store.learn, suggest: store.suggest, bf: !!store.bf, seen: store.seen || {}, items: store.items }, function (k, v) { return k.charAt(0) === '_' ? undefined : v; })); } catch (e) {}
  }
  function value(it) {
    if (it.pin || it.man) return 1e6;
    return 0.4 * Math.min(1, Math.log(1 + it.count) / Math.log(21)) + 0.3 * Math.pow(0.5, (Date.now() - it.last) / (21 * DAY)) + 0.3 * Math.min(1, Math.log(1 + it.sel) / Math.log(11));
  }
  function prune() {
    var now = Date.now(), keep = store.items.filter(function (it) {
      if (it.pin || it.man) return true;
      var age = now - it.last;
      if (it.count <= 1 && it.sel < 1 && age > 75 * DAY) return false;     // one-off sentences fade away
      if (it.count <= 3 && it.sel < 1 && age > 180 * DAY) return false;    // rarely used ones fade away
      return true;
    });
    if (keep.length > MAX_ITEMS) { keep.sort(function (a, b) { return value(b) - value(a); }); keep.length = MAX_ITEMS; }
    if (keep.length !== store.items.length) { store.items = keep; reindex(); }
  }

  // ---------- learning ----------
  function fuzzyFind(n) {
    var best = null, bd = 0.88, i, it, d, L = n.length;
    for (i = 0; i < store.items.length; i++) {
      it = store.items[i];
      if (Math.abs(it.n.length - L) > 0.3 * Math.max(it.n.length, L)) continue;
      d = dice(n, it.n); if (d >= bd) { bd = d; best = it; }
    }
    return best;
  }
  function learnUnit(text, kind, info, ids) {
    if (!validUnit(text)) return;
    var n = norm(text); if (n.length < 3) return;
    var it = byNorm[n] || fuzzyFind(n), now = Date.now();
    if (!it) {
      it = fix({ text: text, forms: {}, first: now, last: now, kind: kind }); it.count = 0;
      store.items.push(it); it.n = n; byNorm[n] = it;
    } else if (kind === 'sentence' && it.kind === 'phrase') it.kind = 'sentence';
    it.count++; it.last = now; it.forms[text] = (it.forms[text] || 0) + 1;
    var fk = Object.keys(it.forms);
    if (fk.length > 6) { fk.sort(function (a, b) { return it.forms[a] - it.forms[b]; }); delete it.forms[fk[0]]; }
    if (it.forms[text] >= (it.forms[it.text] || 0)) { it.text = text; }
    it.n = norm(it.text); byNorm[n] = it; byNorm[it.n] = it; delete it._t;
    if (info) { it.ctx[info.key] = (it.ctx[info.key] || 0) + 1; if (info.sub) it.sub[info.sub] = (it.sub[info.sub] || 0) + 1; }
    if (ids) ids[it.id] = 1;
  }
  function learnField(text, info) {
    var ids = {}, segs = segments(text.replace(/\r/g, '')).slice(0, 20);
    segs.forEach(function (sg) {
      if (sg.length > 400) return;
      var wc = toks(norm(sg)).length;
      if (segs.length === 1 ? (wc >= 1 && sg.length >= 3) : wc >= 2) learnUnit(sg, 'sentence', info, ids);
      if (wc >= 8) {
        var cl = sg.split(/\s*[,;—–]\s+|\s+-\s+/).map(function (c) { return c.trim(); }).filter(function (c) { return toks(norm(c)).length >= 3 && c.length >= 12; });
        if (cl.length >= 2) cl.slice(0, 6).forEach(function (c) { learnUnit(c.replace(/[,;]+$/, ''), 'phrase', info, ids); });
      }
    });
    var whole = text.trim();
    if (segs.length > 1 && whole.length >= 20 && whole.length <= 600) learnUnit(whole.replace(/\s*\n+\s*/g, '\n'), 'paragraph', info, ids);
    prune(); save();
    return ids;
  }

  // ---------- field context ----------
  function famOf(k) { return k === 'deal' ? 'deal' : k === 'tickets:type' ? 'type' : 'text'; }
  function fieldInfo(el) {
    var f = (el.dataset && el.dataset.f) || '', sec = el.closest ? el.closest('[data-section]') : null, section = sec ? sec.dataset.section : '', key, sub = '';
    if (el.id === 'fDeal' || f === 'deal') key = 'deal';
    else if (el.id === 'fNotes' || f === 'notes') key = 'notes';
    else if (/^(pnote|anote)\d*$/.test(f)) key = 'notes';
    else if (f) key = section ? section + ':' + f : f;
    else key = 'f:' + String(el.id || el.name || el.placeholder || 'text').toLowerCase().slice(0, 30);
    var st = sec && sec.querySelector('[data-f="stage"]'); sub = st && st.value ? st.value : (el.id && /^f[A-Z]/.test(el.id) ? 'Closed Won All' : '');
    var sib = ''; if (sec && f !== 'deal') { var d = sec.querySelector('[data-f="deal"]'); if (d && d !== el) sib = d.value || ''; }
    return { key: key, fam: famOf(key), sub: sub, sib: sib };
  }

  // ---------- suggestions ----------
  function fragStart(before) {
    var re = /[.!?…]+["'”’)\]]*\s+|\n\s*/g, m, end = 0;
    while ((m = re.exec(before))) { end = m.index + m[0].length; }
    return end;
  }
  function tokOf(it) { return it._t || (it._t = toks(it.n)); }
  function relevance(it, qn, qt, lastPartial) {
    var n = it.n;
    if (n.length >= qn.length && n.lastIndexOf(qn, 0) === 0) return 1;           // starts with what was typed
    var q = qn.replace(/ $/, ''), sig = 0, hit = 0, itt = tokOf(it), i, j, t, found;
    for (i = 0; i < qt.length; i++) {
      t = qt[i]; if (t.length < 3 || STOP[t]) continue; sig++;
      found = false;
      for (j = 0; j < itt.length; j++) { if (itt[j] === t || (i === qt.length - 1 && lastPartial && itt[j].lastIndexOf(t, 0) === 0)) { found = true; break; } }
      if (found) hit++;
    }
    if (sig && hit && hit / sig >= 0.6 && (sig >= 2 || q.length >= 4)) return 0.42 + 0.3 * (hit / sig);   // keywords anywhere
    if (q.length >= 5 && n.length >= q.length) {                                                      // similar wording / typos
      var d = dice(q, n.slice(0, q.length + 2)); if (d >= 0.8) return 0.4 + 0.35 * d;
    }
    return 0;
  }
  function score(it, r, info, surTokens) {
    var age = (Date.now() - it.last) / DAY;
    var F = Math.min(1, Math.log(1 + it.count) / Math.log(21)), R = Math.pow(0.5, age / 21), S = Math.min(1, Math.log(1 + it.sel) / Math.log(11));
    var c, keys = Object.keys(it.ctx);
    if (!keys.length) c = it.man ? 0.85 : 0.5;
    else if (it.ctx[info.key]) c = 1;
    else { c = 0.08; for (var i = 0; i < keys.length; i++) if (famOf(keys[i]) === info.fam) { c = 0.6; break; } }
    var s = r * (0.25 + 0.75 * (0.4 * F + 0.3 * R + 0.3 * S)) * c;
    if (info.sub && it.sub[info.sub]) s *= 1.12;
    if (surTokens.length) {
      var itt = tokOf(it), m = 0; surTokens.forEach(function (t) { if (itt.indexOf(t) >= 0) m++; });
      s *= 1 + 0.2 * (m / surTokens.length);
    }
    var net = it.ign - 2 * it.sel; if (net > 0) s /= 1 + 0.06 * net;
    if (it.kind === 'phrase') s *= 0.85;
    if (it.pin) s *= 1.4;
    return s;
  }
  function suggest(el) {
    var v = el.value, caret = el.selectionStart;
    if (caret == null || caret !== el.selectionEnd) return [];
    var nx = v.charAt(caret); if (nx && LETTER.test(nx)) return [];             // never inside a word
    var before = v.slice(0, caret), fs = fragStart(before), ws = before.length - before.replace(/^\s+/, '').length;
    var qs = [{ text: before.slice(fs), start: fs, scope: 'frag' }];
    if (fs > ws && before.length - ws <= 400) qs.push({ text: before.slice(ws), start: ws, scope: 'whole' });
    var info = fieldInfo(el), sur = toks(norm(before.slice(0, fs) + ' ' + info.sib)).filter(function (t) { return t.length >= 4 && !STOP[t]; });
    var maxLen = el.maxLength > 0 ? el.maxLength : 0, best = {}, i, k, q, qm, qn, qt, it, r, s, cur;
    for (k = 0; k < qs.length; k++) {
      q = qs[k]; qm = normMap(q.text, true); qn = qm.n.replace(/^ /, ''); if (qn.replace(/ /g, '').length < 2) continue;
      qs[k].qn = qn; qt = toks(qn.replace(/ $/, '')); var lp = !/\s$/.test(q.text);
      for (i = 0; i < store.items.length; i++) {
        it = store.items[i];
        if (!it.pin && !it.man && it.count < 2 && it.sel < 1 && tokOf(it).length < 3) continue;   // one-off short strings are noise
        r = relevance(it, qn, qt, lp); if (!r) continue;
        if (r < 1 && q.scope === 'whole') continue;
        if (r === 1 && it.n.length === qn.replace(/ $/, '').length && it.text === q.text.trim()) continue;
        if (it.n === qn.replace(/ $/, '') && r === 1 && it.text === q.text.trim()) continue;
        if (maxLen && v.length - (caret - q.start) + it.text.length > maxLen) continue;
        s = score(it, r, info, sur);
        cur = best[it.id];
        if (!cur || s > cur.s) best[it.id] = { it: it, s: s, r: r, start: q.start, end: caret, scope: q.scope, qn: qn, snap: v };
      }
    }
    var out = Object.keys(best).map(function (id) { return best[id]; }).filter(function (b) { return b.s >= 0.07; });
    out.sort(function (a, b) { return b.s - a.s || b.it.count - a.it.count; });
    return out.slice(0, MAX_SHOW);
  }
  function hlLen(b) {
    if (b.r !== 1) return 0;
    var m = normMap(b.it.text, true), len = b.qn.length; if (!len || len > m.n.length) return 0;
    var at = m.idx[len - 1]; return at == null ? 0 : at + 1;
  }

  // ---------- per-frame controller ----------
  var FRAME_CSS = '.st-pop{position:fixed;z-index:2147483000;display:none;overflow:auto;box-sizing:border-box;padding:4px;border:1px solid var(--border,rgba(128,128,128,.4));border-radius:12px;background:var(--bg,#fff);color:var(--text,#222);box-shadow:0 12px 32px rgba(0,0,0,.38);font-size:.84rem;line-height:1.35}' +
    '.st-pop.show{display:block}' +
    '.st-it{display:flex;gap:8px;align-items:flex-start;padding:7px 10px;border-radius:8px;cursor:pointer;color:var(--text,#222)}' +
    '.st-it:hover,.st-it.act{background:rgba(var(--accent-rgb,127,127,127),.16)}' +
    '.st-tx{flex:1;min-width:0;white-space:pre-line;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.st-dim{opacity:.55}.st-pin{flex:none;color:var(--accent,#c33);font-size:.75rem;line-height:1.6}' +
    '.st-ft{padding:3px 10px 2px;font-size:.68rem;color:var(--text2,#888);opacity:.8}' +
    '.st-hd{padding:3px 10px 4px;font-size:.62rem;letter-spacing:.08em;text-transform:uppercase;color:var(--text3,#888)}';

  function attach(win) {
    var doc; try { doc = win.document; } catch (e) { return; }
    if (!doc || !doc.body || doc.__stOn) return;
    doc.__stOn = true;
    var st = doc.createElement('style'); st.setAttribute('data-st', '1'); st.textContent = FRAME_CSS; (doc.head || doc.documentElement).appendChild(st);
    var pop = doc.createElement('div'); pop.className = 'st-pop'; pop.setAttribute('role', 'listbox'); pop.setAttribute('data-st', '1'); doc.body.appendChild(pop);
    var cur = { el: null, list: [], act: -1, sup: false }, sess = new WeakMap(), prog = false, comp = false;

    function S(el) { var s = sess.get(el); if (!s) { s = { start: el.value, last: el.value, touched: false, picked: false, shown: [] }; sess.set(el, s); } return s; }
    function isField(el) {
      if (!el || el.nodeType !== 1) return false;
      var t = el.tagName;
      if (t === 'INPUT') { if ((el.getAttribute('type') || 'text').toLowerCase() !== 'text') return false; } else if (t !== 'TEXTAREA') return false;
      if (el.readOnly || el.disabled || (el.dataset && el.dataset.stOff)) return false;
      if (doc.__stScoped && !(el.nextElementSibling && el.nextElementSibling.classList && el.nextElementSibling.classList.contains('q39-wrap'))) return false;   // hub: only the note boxes with quick-note chips
      var f0 = (el.dataset && el.dataset.f) || '', ph0 = el.placeholder || '';
      // note-like boxes are always on (extra-number notes, additional notes, reasons, descriptions ...) - a placeholder such as "Note for this number" must not switch them off
      if ((el.classList && (el.classList.contains('ph-note') || el.classList.contains('ph-anote'))) || /^(pnote|anote)\d*$/.test(f0) || (NOTE_RE.test(ph0) && !/search|passw|otp|verification|card|iban|e-?mail/i.test(ph0 + ' ' + el.id + ' ' + (el.name || '')) && !/^(number|phone|extra number)/i.test(ph0.trim()) && !/^(phone\d*|number|sender|email)$/i.test(f0))) return !(el.dataset && el.dataset.stOff);
      return !SKIP_RE.test([f0, el.id, el.name, ph0, el.getAttribute('autocomplete')].join(' '));
    }
    function hide() { pop.classList.remove('show'); cur.list = []; cur.act = -1; pop.textContent = ''; }
    function place() {
      var el = cur.el; if (!el || !pop.classList.contains('show')) return;
      var r = el.getBoundingClientRect(), vw = win.innerWidth, vh = win.innerHeight;
      if (r.bottom < 0 || r.top > vh) { hide(); return; }
      var w = Math.min(Math.max(r.width, 280), Math.min(560, vw - 16)), left = Math.min(Math.max(8, r.left), vw - w - 8);
      pop.style.width = w + 'px'; pop.style.left = left + 'px'; pop.style.maxHeight = '';
      var h = pop.offsetHeight, below = vh - r.bottom - 8, above = r.top - 8;
      if (h <= below || below >= above) { pop.style.top = (r.bottom + 4) + 'px'; if (h > below) pop.style.maxHeight = Math.max(90, below) + 'px'; }
      else { var hh = Math.min(h, above); pop.style.maxHeight = hh + 'px'; pop.style.top = (r.top - 4 - hh) + 'px'; }
    }
    function mark() {
      var kids = pop.children, i; for (i = 0; i < kids.length; i++) if (kids[i].className.indexOf('st-it') === 0) kids[i].className = 'st-it' + (+kids[i].getAttribute('data-i') === cur.act ? ' act' : '');
      var a = pop.querySelector('.act'); if (a && a.scrollIntoView) { try { a.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    }
    function render(el, list, head) {
      cur.el = el; cur.list = list; cur.act = -1; pop.textContent = '';
      if (head) { var hd = doc.createElement('div'); hd.className = 'st-hd'; hd.textContent = head; pop.appendChild(hd); }
      list.forEach(function (b, i) {
        var row = doc.createElement('div'); row.className = 'st-it'; row.setAttribute('role', 'option'); row.setAttribute('data-i', String(i));
        var tx = doc.createElement('div'), hl = hlLen(b), text = b.it.text; tx.className = 'st-tx';
        if (hl > 0 && hl < text.length) { var d = doc.createElement('span'); d.className = 'st-dim'; d.textContent = text.slice(0, hl); tx.appendChild(d); tx.appendChild(doc.createTextNode(text.slice(hl))); } else tx.textContent = text;
        row.appendChild(tx);
        if (b.it.pin) { var p = doc.createElement('span'); p.className = 'st-pin'; p.title = 'Pinned'; p.textContent = '★'; row.appendChild(p); }
        pop.appendChild(row);
      });
      var ft = doc.createElement('div'); ft.className = 'st-ft'; ft.textContent = 'Click to insert · ↑↓ then Enter · Esc to close'; pop.appendChild(ft);
      pop.classList.add('show'); place();
      var s = S(el); s.shown = list.slice(0, 1).map(function (b) { return b.it.id; });
    }
    function refresh(el) {
      if (!store.suggest || cur.sup || !isField(el) || doc.activeElement !== el) { hide(); return; }
      var list = suggest(el); if (!list.length) { hide(); return; }
      render(el, list);
    }
    // Round 54: a quick-note chip (or template) calls this after it wrote into the box -> focus, caret at the end, show the list (or the best options for this box)
    function options(el) {
      var v = el.value, info = fieldInfo(el), sur = toks(norm(info.sib)).filter(function (t) { return t.length >= 4 && !STOP[t]; }), nv = norm(v), maxLen = el.maxLength > 0 ? el.maxLength : 0;
      var start = v.replace(/\s+$/, '').length, sep = start ? (/[.!?\u2026]$/.test(v.replace(/\s+$/, '')) ? ' ' : '. ') : '', out = [];
      store.items.forEach(function (it) {
        if (!it.pin && !it.man && it.count < 2 && it.sel < 1) return;
        if (nv && (nv.indexOf(it.n) >= 0)) return;
        if (maxLen && start + sep.length + it.text.length > maxLen) return;
        var sc = score(it, 0.6, info, sur); if (sc < 0.05) return;
        out.push({ it: it, s: sc, r: 0, start: start, end: v.length, scope: 'opt', qn: '', snap: v, sep: sep });
      });
      out.sort(function (a, b) { return b.s - a.s || b.it.count - a.it.count; });
      return out.slice(0, MAX_SHOW);
    }
    doc.__stActivate = function (el) {
      try {
        if (!store.suggest || !isField(el)) return false;
        if (doc.activeElement !== el) el.focus();
        var L = el.value.length; try { el.setSelectionRange(L, L); } catch (e) {}
        cur.sup = false; S(el).picked = false;
        var list = suggest(el), head = '';
        if (!list.length) { list = options(el); head = 'Smart text options'; }
        if (!list.length) { hide(); return false; }
        render(el, list, head); return true;
      } catch (e) { return false; }
    };
    function fireInput(el) {
      prog = true;
      try { el.dispatchEvent(new win.InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' })); } catch (e) { try { el.dispatchEvent(new win.Event('input', { bubbles: true })); } catch (e2) {} }
      prog = false;
    }
    function accept(i) {
      var b = cur.list[i], el = cur.el; if (!b || !el) return;
      var v = el.value; if (v !== b.snap) { hide(); return; }
      var text = b.it.text; if (el.tagName === 'INPUT') text = text.replace(/\s*\n+\s*/g, ' ');
      var after = v.slice(b.end), ins = (b.sep || '') + text;
      if (after && !/^[\s.,;:!?)\]]/.test(after) && !/\s$/.test(ins)) ins += ' ';
      var nv = v.slice(0, b.start) + ins + after, caret = b.start + ins.length;
      el.value = nv; try { el.setSelectionRange(caret, caret); } catch (e) {}
      if (el.tagName === 'TEXTAREA' && caret === nv.length) el.scrollTop = el.scrollHeight;
      fireInput(el);
      var s = S(el); s.picked = true; s.touched = true; s.shown = [];
      b.it.sel++; b.it.last = Date.now();
      hide(); save();
    }
    function commit(el) {
      try {
        if (!store.learn || !isField(el)) return;
        var s = S(el), v = el.value;
        if (!v.trim() || !s.touched || v === s.last) { return; }
        var ids = learnField(v, fieldInfo(el));
        if (!s.picked) s.shown.forEach(function (id) { if (ids[id]) return; for (var i = 0; i < store.items.length; i++) if (store.items[i].id === id) { store.items[i].ign++; break; } });
        s.last = v; s.touched = false; s.picked = false; s.shown = [];
        if (panelOpen) renderPanel();
      } catch (e) {}
    }

    doc.addEventListener('focusin', function (e) { var el = e.target; if (!isField(el)) return; var s = S(el); s.start = el.value; s.last = el.value; s.touched = false; s.picked = false; s.shown = []; cur.sup = false; }, true);
    doc.addEventListener('focusout', function (e) { var el = e.target; if (!isField(el)) return; commit(el); if (cur.el === el) hide(); }, true);
    doc.addEventListener('compositionstart', function () { comp = true; }, true);
    doc.addEventListener('compositionend', function (e) { comp = false; if (isField(e.target)) { S(e.target).touched = true; refresh(e.target); } }, true);
    doc.addEventListener('input', function (e) {
      var el = e.target; if (!isField(el)) return;
      if (!prog) { S(el).touched = true; cur.sup = false; }
      if (comp || prog) return;
      refresh(el);
    }, true);
    doc.addEventListener('keydown', function (e) {
      try {
        var el = e.target; if (!isField(el) || e.isComposing || comp) return;
        var open = pop.classList.contains('show') && cur.el === el && cur.list.length;
        if (open) {
          var key = e.key, needAlt = el.tagName === 'TEXTAREA' && el.value.indexOf('\n') >= 0;
          if ((key === 'ArrowDown' || key === 'ArrowUp') && (!needAlt || e.altKey)) {
            e.preventDefault(); e.stopPropagation();
            var n = cur.list.length; cur.act = key === 'ArrowDown' ? (cur.act + 1) % n : (cur.act <= 0 ? n - 1 : cur.act - 1); mark(); return;
          }
          if ((key === 'Enter' || key === 'Tab') && cur.act >= 0) { e.preventDefault(); e.stopImmediatePropagation(); accept(cur.act); return; }
          if (key === 'Escape') { e.preventDefault(); e.stopPropagation(); cur.sup = true; hide(); return; }
        }
        if (e.key === 'Enter' && el.tagName === 'INPUT' && !e.shiftKey) commit(el);    // learn before the app submits and clears the field
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') hide();
      } catch (err) {}
    }, true);
    doc.addEventListener('mousedown', function (e) { if (pop.contains(e.target)) e.preventDefault(); else if (e.target !== cur.el) hide(); }, true);
    pop.addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('.st-it'); if (r) { e.preventDefault(); accept(+r.getAttribute('data-i')); } });
    doc.addEventListener('scroll', function () { place(); }, true);
    win.addEventListener('resize', function () { place(); });
    win.addEventListener('pagehide', function () { save(true); });
    attached.push({ win: win, hide: hide });
  }

  // ---------- manager panel (in the outer page) ----------
  var PANEL_CSS = '.st-open{margin-left:8px;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border);background:transparent;color:var(--text2);padding:7px 12px;border-radius:999px;font:600 .78rem inherit;font-family:inherit;cursor:pointer;white-space:nowrap}' +
    '.st-open:hover{color:var(--text);border-color:var(--accent)}@media (max-width:640px){.st-open{padding:7px 10px;margin-left:0}.st-lb{display:none}}' +
    '.st-ov{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:16px}' +
    '.st-ov.show{display:flex}' +
    '.st-md{width:min(640px,100%);max-height:min(86vh,760px);display:flex;flex-direction:column;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden;font-size:.85rem}' +
    '.st-hd{padding:16px 18px 10px;display:flex;align-items:flex-start;gap:10px}.st-hd h2{margin:0;font-size:1.05rem}.st-hd p{margin:4px 0 0;color:var(--text2);font-size:.76rem;line-height:1.4}' +
    '.st-x{margin-left:auto;border:0;background:transparent;color:var(--text2);font-size:1.1rem;cursor:pointer;padding:2px 6px;border-radius:6px}.st-x:hover{color:var(--text)}' +
    '.st-opts{display:flex;flex-wrap:wrap;gap:6px 18px;padding:2px 18px 10px}.st-opts label{display:inline-flex;align-items:center;gap:7px;cursor:pointer;color:var(--text)}' +
    '.st-tools{display:flex;gap:8px;padding:0 18px 10px;flex-wrap:wrap}' +
    '.st-tools input,.st-ed{flex:1;min-width:140px;background:transparent;color:var(--text);border:1px solid var(--border);border-radius:9px;padding:8px 10px;font:inherit}' +
    '.st-tools input:focus,.st-ed:focus{outline:none;border-color:var(--accent)}' +
    '.st-b{border:1px solid var(--border);background:transparent;color:var(--text2);border-radius:8px;padding:6px 10px;font:600 .76rem inherit;font-family:inherit;cursor:pointer}.st-b:hover{color:var(--text);border-color:var(--accent)}' +
    '.st-b.pri{background:rgba(var(--accent-rgb),.18);color:var(--text);border-color:rgba(var(--accent-rgb),.5)}.st-b.dng:hover{color:#ff6b6b;border-color:#ff6b6b}' +
    '.st-ls{flex:1;overflow:auto;padding:0 12px 6px;border-top:1px solid var(--border);min-height:120px}' +
    '.st-row{padding:10px 6px;border-bottom:1px solid var(--border)}.st-row:last-child{border-bottom:0}' +
    '.st-rt{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.4}.st-rm{margin-top:4px;color:var(--text2);font-size:.72rem}' +
    '.st-ra{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}.st-pinned{color:var(--accent)}' +
    '.st-ft2{display:flex;align-items:center;gap:10px;padding:10px 18px;border-top:1px solid var(--border);color:var(--text2);font-size:.74rem}.st-ft2 .st-b{margin-left:auto}' +
    '.st-em{padding:26px 8px;text-align:center;color:var(--text2);line-height:1.5}';
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ctxLabel(it) {
    var ks = Object.keys(it.ctx).sort(function (a, b) { return it.ctx[b] - it.ctx[a]; }).slice(0, 2);
    return ks.map(function (k) { return LABELS[k] || (k.indexOf('f:') === 0 ? 'Other' : k); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ');
  }
  var ui = {}, confirmTimer = 0, editing = null;
  function buildPanel() {
    if (panel) return;
    panel = h('div', 'st-ov'); panel.setAttribute('data-st-outer', '1');
    var md = h('div', 'st-md'); md.setAttribute('role', 'dialog'); md.setAttribute('aria-label', 'Smart text');
    var hd = h('div', 'st-hd'), t = h('div'); t.appendChild(h('h2', '', 'Smart text')); t.appendChild(h('p', '', 'Learns the sentences you type and suggests them again. Everything stays in this browser and is never sent anywhere.'));
    var x = h('button', 'st-x', '✕'); x.title = 'Close'; x.setAttribute('aria-label', 'Close'); x.onclick = closePanel; hd.appendChild(t); hd.appendChild(x);
    var opts = h('div', 'st-opts');
    function chk(label, prop) { var l = h('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = store[prop]; c.onchange = function () { store[prop] = c.checked; if (!store.suggest) attached.forEach(function (a) { a.hide(); }); save(true); }; l.appendChild(c); l.appendChild(document.createTextNode(label)); ui[prop] = c; return l; }
    opts.appendChild(chk('Learn from my typing', 'learn')); opts.appendChild(chk('Show suggestions', 'suggest'));
    var tools = h('div', 'st-tools'), q = document.createElement('input'); q.type = 'text'; q.placeholder = 'Search saved phrases'; q.oninput = renderPanel; ui.q = q; tools.appendChild(q);
    var add = document.createElement('input'); add.type = 'text'; add.placeholder = 'Add a phrase manually'; ui.add = add;
    var ab = h('button', 'st-b pri', 'Add'); function doAdd() { var v = add.value.trim(); if (!validUnit(v)) { add.focus(); return; } var it = byNorm[norm(v)]; if (it) { it.pin = true; it.man = true; } else { it = fix({ text: v, forms: {}, count: 1, man: true, pin: false }); it.n = norm(v); store.items.push(it); byNorm[it.n] = it; } add.value = ''; save(true); renderPanel(); }
    ab.onclick = doAdd; add.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); doAdd(); } };
    tools.appendChild(add); tools.appendChild(ab);
    ui.ls = h('div', 'st-ls');
    var ft = h('div', 'st-ft2'); ui.count = h('span'); ui.clear = h('button', 'st-b dng', 'Clear learned data');
    ui.clear.onclick = function () {
      if (ui.clear.getAttribute('data-c') !== '1') { ui.clear.setAttribute('data-c', '1'); ui.clear.textContent = 'Click again to delete everything'; clearTimeout(confirmTimer); confirmTimer = setTimeout(resetClear, 4000); return; }
      resetClear(); store.items = []; byNorm = {}; editing = null; save(true); renderPanel();
    };
    var lb = h('button', 'st-b', 'Learn from existing data'); lb.title = 'Reads your saved Day End notes, deals, tasks and tickets and learns their phrases'; lb.onclick = function () { store.seen = {}; var n = window.SmartText ? window.SmartText.backfill() : 0; lb.textContent = n ? 'Learned ' + n + ' new phrases' : 'Nothing new to learn'; setTimeout(function () { lb.textContent = 'Learn from existing data'; }, 2500); };
    ft.appendChild(ui.count); ft.appendChild(lb); ft.appendChild(ui.clear);
    md.appendChild(hd); md.appendChild(opts); md.appendChild(tools); md.appendChild(ui.ls); md.appendChild(ft); panel.appendChild(md);
    panel.addEventListener('mousedown', function (e) { if (e.target === panel) closePanel(); });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closePanel(); } });
    document.body.appendChild(panel);
  }
  function resetClear() { clearTimeout(confirmTimer); if (ui.clear) { ui.clear.removeAttribute('data-c'); ui.clear.textContent = 'Clear learned data'; } }
  function renderPanel() {
    if (!panel) return;
    ui.learn.checked = store.learn; ui.suggest.checked = store.suggest;
    var qq = norm(ui.q.value), list = store.items.filter(function (it) { return !qq || it.n.indexOf(qq) >= 0; });
    list.sort(function (a, b) { return (b.pin - a.pin) || (value(b) - value(a)) || (b.last - a.last); });
    ui.count.textContent = store.items.length + (store.items.length === 1 ? ' phrase' : ' phrases') + (qq ? ' · ' + list.length + ' shown' : '');
    ui.ls.textContent = '';
    if (!list.length) { ui.ls.appendChild(h('div', 'st-em', store.items.length ? 'No phrases match your search.' : 'Nothing learned yet. Phrases you type in the app will appear here, or add one above.')); return; }
    list.slice(0, 150).forEach(function (it) {
      var row = h('div', 'st-row');
      if (editing === it.id) {
        var ta = document.createElement('textarea'); ta.className = 'st-ed'; ta.rows = 3; ta.value = it.text; ta.style.width = '100%'; ta.style.resize = 'vertical'; row.appendChild(ta);
        var a = h('div', 'st-ra'), sv = h('button', 'st-b pri', 'Save'), cn = h('button', 'st-b', 'Cancel');
        sv.onclick = function () { var v = ta.value.trim(); if (!validUnit(v)) { ta.focus(); return; } editPhrase(it, v); editing = null; renderPanel(); };
        cn.onclick = function () { editing = null; renderPanel(); }; a.appendChild(sv); a.appendChild(cn); row.appendChild(a);
        setTimeout(function () { ta.focus(); }, 0);
      } else {
        var rt = h('div', 'st-rt'); if (it.pin) { rt.appendChild(h('span', 'st-pinned', '★ ')); } rt.appendChild(document.createTextNode(it.text)); row.appendChild(rt);
        var meta = [it.man ? 'Saved by you' : 'Used ' + it.count + '×']; if (it.sel) meta.push('Picked ' + it.sel + '×'); var cl = ctxLabel(it); if (cl) meta.push(cl);
        row.appendChild(h('div', 'st-rm', meta.join(' · ')));
        var ac = h('div', 'st-ra'), pn = h('button', 'st-b', it.pin ? 'Unpin' : 'Pin'), ed = h('button', 'st-b', 'Edit'), dl = h('button', 'st-b dng', 'Delete');
        pn.onclick = function () { it.pin = !it.pin; save(true); renderPanel(); };
        ed.onclick = function () { editing = it.id; renderPanel(); };
        dl.onclick = function () { removeItem(it); save(true); renderPanel(); };
        ac.appendChild(pn); ac.appendChild(ed); ac.appendChild(dl); row.appendChild(ac);
      }
      ui.ls.appendChild(row);
    });
  }
  function removeItem(it) { var i = store.items.indexOf(it); if (i >= 0) store.items.splice(i, 1); reindex(); }
  function editPhrase(it, v) {
    var n = norm(v), other = byNorm[n];
    if (other && other !== it) {                                  // edited into an existing phrase: merge, no duplicates
      other.count += it.count; other.sel += it.sel; other.pin = other.pin || it.pin; other.man = other.man || it.man; other.last = Math.max(other.last, it.last);
      for (var k in it.ctx) other.ctx[k] = (other.ctx[k] || 0) + it.ctx[k];
      removeItem(it); save(true); return;
    }
    it.text = v; it.forms = {}; it.forms[v] = it.count; it.man = true; reindex(); save(true);
  }
  function openPanel() { buildPanel(); editing = null; panelOpen = true; panel.classList.add('show'); renderPanel(); setTimeout(function () { ui.q.focus(); }, 0); }
  function closePanel() { panelOpen = false; resetClear(); if (panel) panel.classList.remove('show'); }

  // ---------- boot ----------
  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-st-outer]'), function (n) { n.remove(); });   // from a saved copy of this page
    load();
    var s = document.createElement('style'); s.setAttribute('data-st-outer', '1'); s.textContent = PANEL_CSS; document.head.appendChild(s);
    var bar = document.getElementById('bar');
    if (bar) { var b = h('button', 'st-open', '✦'); b.appendChild(h('span', 'st-lb', 'Smart text')); b.setAttribute('aria-label', 'Smart text'); b.type = 'button'; b.title = 'Learned phrases and settings'; b.setAttribute('data-st-outer', '1'); b.onclick = openPanel; bar.appendChild(b); }
    try { document.__stScoped = true; attach(window); } catch (e) {}   // Round 54: hub note boxes that carry quick-note chips (nothing else in the hub)
    ['fDay', 'fDeals'].forEach(function (id) {
      var f = document.getElementById(id); if (!f) return;
      function go() { try { attach(f.contentWindow); } catch (e) {} }
      f.addEventListener('load', function () { try { f.contentDocument.__stOn = false; } catch (e) {} go(); });
      try { var d = f.contentDocument; if (d && d.body && d.readyState !== 'loading') go(); } catch (e) {}
    });
    window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); if (panelOpen) renderPanel(); } });
    window.addEventListener('pagehide', function () { save(true); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) save(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panelOpen) closePanel(); });
    var orig = window.hubSaveApp;
    if (typeof orig === 'function') window.hubSaveApp = function () { closePanel(); return orig.apply(this, arguments); };
    // learn from what is already saved in the app (Day End notes, deals, tasks, tickets, contacts, lost deals ...): on first run, then again whenever data changes (only text not seen before)
    var NOTEK = /^(notes?|text|desc(ription)?|reason|subject|title|message|inquiry|remark|comment|body|detail|details|deal|name_?deal|dealname|summary|outcome|feedback|note_?text)$/i;
    var bfQ = null, bfSig = '', bfBusy = false;   // R169: background run reads first, learns in small slices (one run was 16 s in one block)
    function backfill(asyncMode) {
      var n0 = store.items.length; store.seen = store.seen || {};
      var info = function (key, stage, deal) { return { key: key, fam: famOf(key), sub: stage || '', sib: deal || '' }; };
      var rd = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
      var take = function (t, key, stage, deal) {
        if (typeof t !== 'string' || t.trim().length < 3 || t.length > 1500) return; var sh = hid(t) + ':' + key.charAt(0);
        if (store.seen[sh]) return; store.seen[sh] = 1;
        if (bfQ) { bfQ.push([t, info(key, stage, deal)]); return; }
        try { learnField(t, info(key, stage, deal)); } catch (e) {}
      };
      var walk = function (o, depth, ctx) {
        if (depth > 6 || !o) return;
        if (Array.isArray(o)) { o.forEach(function (x) { walk(x, depth + 1, ctx); }); return; }
        if (typeof o !== 'object') return;
        var st = typeof o.stage === 'string' ? o.stage : '', dl = typeof o.deal === 'string' ? o.deal : (typeof o.name === 'string' ? o.name : '');
        Object.keys(o).forEach(function (k) {
          var v = o[k];
          if (typeof v === 'string') { if (NOTEK.test(k)) take(v, /^(deal|dealname)$/i.test(k) ? 'deal' : 'notes', st, dl); }
          else if (v && typeof v === 'object') walk(v, depth + 1, ctx);
        });
      };
      if (asyncMode) {
        var sig = ['dayEndReport_v6', 'dealsTracker_v1', 'followTasks_v1', 'tickets_v1', 'crm_v1', 'hub_lost_v1', 'hub_notestage'].map(function (k) { try { var x = localStorage.getItem(k); return x ? x.length : 0; } catch (e) { return 0; } }).join(',');
        if (sig === bfSig) return 0; bfSig = sig; bfQ = [];
      }
      var dd = rd('dayEndReport_v6'), days = dd && dd.days ? dd.days : {};
      Object.keys(days).forEach(function (k) {
        var hs = (days[k] && days[k].hours) || {};
        Object.keys(hs).forEach(function (hk) {
          var h = hs[hk] || {};
          (h.tasks || []).forEach(function (t) { if (t && typeof t === 'object') { take(t.deal, 'deal'); take(t.notes, 'notes', t.stage, t.deal); (t.phoneNotes || t.pnotes || []).forEach && (t.phoneNotes || t.pnotes || []).forEach(function (n) { take(n, 'notes'); }); } else take(t, 'notes'); });
          ['calls', 'whatsapp', 'tickets', 'other'].forEach(function (c) { (h[c] || []).forEach(function (t) { take(typeof t === 'string' ? t.replace(/^[^:]*:\s*/, '') : (t && t.notes), 'notes'); }); });
        });
      });
      ['dealsTracker_v1', 'followTasks_v1', 'tickets_v1', 'crm_v1', 'hub_lost_v1', 'hub_notestage'].forEach(function (k) { walk(rd(k), 0); });
      if (bfQ) {
        var q = bfQ; bfQ = null; bfBusy = true; var qi = 0;
        (function slice() {
          var t0 = Date.now();
          while (qi < q.length && Date.now() - t0 < 8) { try { learnField(q[qi][0], q[qi][1]); } catch (e) {} qi++; }
          if (qi < q.length) { setTimeout(slice, 30); return; }
          bfBusy = false; store.bf = true; try { prune(); reindex(); save(true); } catch (e) {} if (panelOpen) renderPanel();
        })();
        return 0;
      }
      var ks = Object.keys(store.seen); if (ks.length > 12000) { store.seen = {}; ks.slice(-8000).forEach(function (x) { store.seen[x] = 1; }); }
      store.bf = true; prune(); reindex(); save(true); if (panelOpen) renderPanel();
      return store.items.length - n0;
    }
    var bfT = 0; function bfSoon(ms) { clearTimeout(bfT); bfT = setTimeout(function () { if (store.learn && !window.__cloudApplying && !bfBusy) { try { backfill(true); } catch (e) { bfQ = null; } } }, ms || 4000); }
    if (store.learn) bfSoon(20000); // R152: was 2.5 s, it blocked the page while it opened
    window.addEventListener('storage', function (e) { if (e.key && /dayEndReport_v6|dealsTracker_v1|followTasks_v1|tickets_v1|crm_v1/.test(e.key)) bfSoon(6000); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) bfSoon(3000); });
    setInterval(function () { if (!document.hidden) bfSoon(1); }, 90000);
    window.SmartText = { open: openPanel, store: store, flush: function () { save(true); }, backfill: backfill,
      // Round 154: shared pool (phrases the owner used at least twice go out; phrases from others come in as new, unused suggestions)
      has: function (t) { return !!byNorm[norm(t)]; },
      phrases: function () { return store.items.filter(function (it) { return it.count >= 2 && (it.kind === 'sentence' || it.kind === 'phrase') && it.text && it.text.length <= 160; }).map(function (it) { return it.text; }); },
      addShared: function (arr) { var c = 0, now = Date.now(); (arr || []).forEach(function (t) { if (typeof t !== 'string' || !validUnit(t)) return; var n = norm(t); if (n.length < 3 || byNorm[n]) return; var it = fix({ text: t, forms: {}, first: now, last: now, kind: 'sentence' }); it.count = 1; it.n = n; it.forms[t] = 1; store.items.push(it); byNorm[n] = it; c++; }); if (c) { reindex(); save(true); } return c; } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
