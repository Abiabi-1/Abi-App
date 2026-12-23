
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
