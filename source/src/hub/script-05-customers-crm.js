
(function () {
  'use strict';
  // ===== Customers (CRM) - Stage 1. Data access is isolated in DB so it can move to Firebase later. =====
  var KEY = 'crm_v1', T = ['contacts', 'tasks', 'notes', 'acts'];
  var $ = function (i) { return document.getElementById(i); };
  var D = (function () { try { var d = JSON.parse(lsGet(KEY)); if (d && d.contacts) return d; } catch (e) {} return { v: 1, contacts: {}, tasks: {}, notes: {}, acts: {}, ignored: [] }; })();
  T.forEach(function (t) { D[t] = D[t] || {}; }); D.ignored = D.ignored || [];
  var DB = {
    all: function (t) { return Object.keys(D[t]).map(function (k) { return D[t][k]; }); },
    get: function (t, id) { return D[t][id]; },
    put: function (t, o) { o.modified = Date.now(); D[t][o.id] = o; lsSet(KEY, JSON.stringify(D)); resetCache(); return o; },
    del: function (t, id) { delete D[t][id]; lsSet(KEY, JSON.stringify(D)); },
    flush: function () { lsSet(KEY, JSON.stringify(D)); }
  };
  // Live data: normally read from storage like the other tabs. When the browser blocks storage (e.g. the file is opened inside a preview pane),
  // read straight from the open Deals Tracker and Day End tabs instead, so customers still appear.
  function liveDays() { if (storageOK) return readDays(); try { var w = $('fDay').contentWindow, d = w && w.eval('days'); if (d && typeof d === 'object') return d; } catch (e) {} return readDays(); }
  function liveDeals() {
    var a = readDeals();
    if (!storageOK) {
      a = []; try { var w = $('fDeals').contentWindow; if (w && Array.isArray(w.deals)) a = w.deals.slice(); } catch (e) {}
      var seen = {}; a.forEach(function (d) { seen[sigK(d.day, d.number, d.deal)] = 1; });
      try { deriveDeals(liveDays()).forEach(function (d) { if (!seen[sigK(d.day, d.number, d.deal)]) a.push(d); }); } catch (e) {}
    }
    a.forEach(function (d) { if (d && typeof d === 'object' && !d.id) d.id = 'sig:' + sigK(d.day, d.number, d.deal); });
    return a;
  }
  var VS = (function () { try { return JSON.parse(lsGet('crm_view_v1')) || {}; } catch (e) { return {}; } })();
  var V = { c: null, pt: 'overview', q: '', arch: false, mode: 'list', view: VS.view === 'pipeline' ? 'pipeline' : 'list', grp: ['stage', 'type', 'plan'].indexOf(VS.grp) >= 0 ? VS.grp : 'stage', f: {} };
  function saveView() { lsSet('crm_view_v1', JSON.stringify({ view: V.view, grp: V.grp })); }
  var DEALS_C = null, DM = {}, TN_C = null;
  function resetCache() { DEALS_C = null; DM = {}; DN_C = null; TN_C = null; }
  var DN_C = null;
  // A customer is a number + deal name pair. Names are compared on letters / digits only (case, spaces and punctuation ignored).
  function nmk(s) { return String(s == null ? '' : s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, ''); }
  function dealNm() { if (!DN_C) { DN_C = {}; (DEALS_C = DEALS_C || liveDeals()).forEach(function (d) { if (d && d.id) DN_C[d.id] = nmk(d.deal); }); } return DN_C; }
  // The deal names sync knows a customer by: the name it was created under + the names of its deals. A customer with none (typed in by hand or imported) matches any name on its number.
  function cNames(c, dn) {
    var o = {}, add = function (s) { var k = nmk(s); if (k) o[k] = 1; };
    add(c.syncCo); (c.altNames || []).forEach(add); (c.dealIds || []).forEach(function (i) { if (dn && dn[i]) o[dn[i]] = 1; });
    return o;
  }
  function nameOK(o, k) { if (!k) return true; var any = false; for (var x in o) if (Object.prototype.hasOwnProperty.call(o, x)) { any = true; break; } return !any || !!o[k]; }
  var TYPES = ['Call', 'WhatsApp', 'Email', 'Meeting', 'Demo', 'Follow-up', 'Other'];
  var TTYPES = ['Call', 'WhatsApp follow-up', 'Email', 'Meeting', 'Demo', 'Follow-up', 'Send quotation', 'Payment follow-up', 'General task', 'Custom task'];
  var TSTAT = ['Not started', 'In progress', 'Completed', 'Deferred', 'Cancelled'];
  var uid = function (p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fd(ts) { return ts ? (window.hubTime ? window.hubTime.full(ts) : new Date(ts).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })) : '—'; }
  function today() { return keyOfDate(new Date()); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-US'); }
  // phones are matched on a normalised key (digits only, no 00 / 960 prefix); the contact keeps its own permanent id
  function pk(p) { var d = String(p || '').replace(/\D/g, '').replace(/^00/, ''); if (d.length === 10 && d.indexOf('960') === 0) d = d.slice(3); return d; }
  function keys(c) { return (c.phones || []).map(pk).filter(Boolean); }
  function lines(s) { return String(s || '').split(/\n|,/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function name(c) { return ((c.first || '') + ' ' + (c.last || '')).trim() || c.company || (c.phones || [])[0] || 'Unnamed'; }
  function dealKeys(d) { return [d.number].concat(d.phones || []).map(pk).filter(Boolean); }
  function dealsOf(c) {
    if (DM[c.id]) return DM[c.id];
    var ck = keys(c), em = (c.emails || []).map(function (e) { return e.toLowerCase(); }), ids = c.dealIds || [];
    DEALS_C = DEALS_C || liveDeals();
    var cn = cNames(c, dealNm());
    return (DM[c.id] = DEALS_C.filter(function (d) {
      return (d.id && ids.indexOf(d.id) >= 0) || ((dealKeys(d).some(function (k) { return ck.indexOf(k) >= 0; }) || (d.email && em.indexOf(String(d.email).toLowerCase()) >= 0)) && nameOK(cn, nmk(d.deal)));
    }));
  }
  function val(d) { var n = parseFloat(String(d.price || '').replace(/[^0-9.]/g, '')); return isNaN(n) ? 0 : n; }
  // Day End task notes of a contact. A task belongs to a contact the same way its deal stage does (number / email + deal name).
  // Read live from the Day End data, so editing or deleting a task shows here at once and nothing is stored twice.
  function dayNoteIdx() {
    if (TN_C) return TN_C;
    var ix = { k: {}, m: {}, n: {} }, add = function (map, k, r) { if (k) (map[k] = map[k] || []).push(r); };
    try {
      eachTask(liveDays(), function (t, k, hk, i) {
        var r = { ts: tsOf(k, hk, i), day: k, hk: hk, st: stg(t.stage), deal: String(t.deal || ''), nm: nmk(t.deal), notes: String(t.notes || '').trim() };
        var ph = [t.number].concat(t.phones || []).map(pk).filter(Boolean), em = String(t.email || '').trim().toLowerCase();
        ph.forEach(function (x) { add(ix.k, x, r); }); add(ix.m, em, r);
        if (!ph.length && !em) add(ix.n, String(t.deal || '').trim().toLowerCase(), r);
      });
    } catch (e) {}
    return (TN_C = ix);
  }
  function dayNotesOf(c) {
    var ix = dayNoteIdx(), cn = cNames(c, dealNm()), rs = [], seen = [];
    var take = function (l) { (l || []).forEach(function (r) { if (seen.indexOf(r) < 0 && nameOK(cn, r.nm)) { seen.push(r); rs.push(r); } }); };
    keys(c).forEach(function (x) { take(ix.k[x]); }); (c.emails || []).forEach(function (e) { take(ix.m[String(e).toLowerCase()]); });
    if (!keys(c).length && !(c.emails || []).length) take(ix.n[String(c.company || '').trim().toLowerCase()]);
    return rs.sort(function (a, b) { return b.ts - a.ts; });
  }
  function latestNote(c) { var l = dayNotesOf(c).filter(function (r) { return r.notes; })[0]; return l ? l : null; }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function contactsOfDeal(d) { var k = dealKeys(d); return DB.all('contacts').filter(function (c) { return !c.archived && ((d.id && (c.dealIds || []).indexOf(d.id) >= 0) || keys(c).some(function (x) { return k.indexOf(x) >= 0; })); }); }
  function overdue(t) { return t.status !== 'Completed' && t.status !== 'Cancelled' && t.due && t.due < today(); }
  function open(t) { return t.status !== 'Completed' && t.status !== 'Cancelled'; }

  function timeline(c) {
    var it = [];
    DB.all('acts').forEach(function (a) { if ((a.contactIds || []).indexOf(c.id) >= 0) it.push({ ts: a.ts, k: a.type, t: a.title, d: a.desc, o: a.outcome }); });
    DB.all('notes').forEach(function (n) { if (n.contactId === c.id) it.push({ ts: n.created, k: 'Note', t: n.title || 'Note', d: n.content }); });
    DB.all('tasks').forEach(function (t) {
      if (t.contactId !== c.id) return;
      it.push({ ts: t.created, k: 'Task created', t: t.title, d: t.type + (t.due ? ' · due ' + t.due : '') });
      if (t.completedAt) it.push({ ts: t.completedAt, k: 'Task completed', t: t.title, d: t.completionNotes, o: t.outcome });
    });
    dayNotesOf(c).forEach(function (r) { it.push({ ts: r.ts, k: 'Day End task', t: (r.st || 'No stage') + (r.deal ? ' · ' + r.deal : ''), d: r.notes }); });
    dealsOf(c).forEach(function (d) { it.push({ ts: d.ts || 0, k: 'Deal', t: 'Deal: ' + (d.deal || ''), d: (d.plan ? d.plan + (d.billing ? ' (' + d.billing + ')' : '') : '') + (d.price ? ' · $' + d.price : '') }); });
    return it.sort(function (a, b) { return b.ts - a.ts; });
  }
  function lastInter(c) { var l = timeline(c).filter(function (x) { return x.k !== 'Deal' && x.k !== 'Task created' && x.k !== 'Day End task'; })[0]; return l ? l.ts : 0; }

  // ---------- Day End tasks + deals -> customers sync ----------
  // Every Day End task, whatever its stage (or none), becomes / updates a customer. A customer is one number + deal name pair:
  // the same number under a different deal name is a different customer, and the same number + same deal name is never added twice.
  // Deals stay the source of truth for phones, emails and the business name; anything the user typed into a customer by hand is never overwritten or removed.
  // Customers that are exact copies of each other (same numbers, emails and names) are merged automatically.
  function dedupeExact() {
    var seen = {}, list = DB.all('contacts').filter(function (c) { return !c.archived; }).sort(function (a, b) { return (a.created || 0) - (b.created || 0); });
    list.forEach(function (c) {
      var sig = [keys(c).sort().join(','), (c.emails || []).map(function (e) { return String(e).trim().toLowerCase(); }).sort().join(','), nmk(c.first), nmk(c.last), nmk(c.company)].join('|');
      if (!keys(c).length && !(c.emails || []).length && !nmk(c.first) && !nmk(c.last) && !nmk(c.company)) return;
      if (seen[sig] && D.contacts[seen[sig].id] && !seen[sig].archived) doMerge(seen[sig], c, seen[sig].id, c.id); else seen[sig] = c;
    });
  }
  function syncCustomers() {
    return { made: 0, upd: 0 };   // Round 47: contacts are no longer created or stored
  }
  function syncCustomersOld() {
    var deals = liveDeals().filter(function (d) { return d && typeof d === 'object'; }), now = Date.now(), made = 0, upd = {}, links = {}, tl = {}, before;
    resetCache();
    try { dedupeExact(); } catch (e) {}
    before = JSON.stringify(D.contacts);
    deals.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    var dn = {}; deals.forEach(function (d) { if (d.id) dn[d.id] = nmk(d.deal); });
    var byId = {}, byKey = {}, byMail = {}, byNm = {};
    function res(c) { var g = 0; while (c && c.mergedInto && D.contacts[c.mergedInto] && g++ < 20) c = D.contacts[c.mergedInto]; return c; }
    function put(map, k, c) { var o = map[k]; if (!o || (o.archived && !c.archived)) map[k] = c; }
    function putL(map, k, c) { var l = map[k] = map[k] || []; if (l.indexOf(c) < 0) l.push(c); }
    function index(c) {
      (c.dealIds || []).forEach(function (i) { put(byId, i, c); });
      keys(c).forEach(function (k) { putL(byKey, k, c); });
      (c.emails || []).forEach(function (e) { put(byMail, String(e).toLowerCase(), c); });
      if (!keys(c).length && !(c.emails || []).length) Object.keys(cNames(c, dn)).forEach(function (k) { putL(byNm, k, c); });
    }
    function phonesOfDeal(d) { return [d.number].concat(d.phones || []).map(function (p) { return String(p == null ? '' : p).trim(); }).filter(function (p) { return pk(p); }); }
    // the customer a record belongs to: same id, else same number AND same deal name (a customer without a known name matches any name on its number), else same email / name only
    function find(r) {
      var c = r.id ? res(byId[r.id]) : null, i, j, l, arc = null;
      if (c) return c;
      for (i = 0; i < r.keys.length; i++) { l = byKey[r.keys[i]] || []; for (j = 0; j < l.length; j++) { c = res(l[j]); if (!c || !nameOK(cNames(c, dn), r.nm)) continue; if (!c.archived) return c; arc = arc || c; } }
      if (arc) return arc;
      if (r.mail) { c = res(byMail[r.mail]); if (c && nameOK(cNames(c, dn), r.nm)) return c; }
      if (!r.keys.length && !r.mail && r.nm) { l = byNm[r.nm] || []; for (j = 0; j < l.length; j++) { c = res(l[j]); if (c && !c.archived) return c; arc = arc || c; } return arc; }
      return null;
    }
    DB.all('contacts').forEach(index);
    // src = a deal (d is set) or a Day End task of any stage (d is null)
    function take(src, d) {
      var em = String(src.email || '').trim(), r = { id: d ? d.id : null, keys: [src.number].concat(src.phones || []).map(pk).filter(Boolean), mail: em.toLowerCase(), nm: nmk(src.deal) };
      var c = find(r);
      if (!c) {
        var ph = [];
        phonesOfDeal(src).forEach(function (p) { if (ph.map(pk).indexOf(pk(p)) < 0) ph.push(p); });
        c = { id: uid('c'), created: src.ts || now, modified: now, phones: ph, emails: em ? [em] : [], company: src.deal || '', first: '', last: '', type: 'Customer', status: 'Active', source: d ? 'Deals Tracker' : 'Day End Report', tags: [], dealIds: [], syncCo: src.deal || '', syncPh: ph.slice(), syncEm: em ? [em] : [] };
        r.keys.forEach(function (k) { (byKey[k] || []).forEach(function (o) { var oc = res(o); if (oc && !oc.archived) (oc.emails || []).forEach(function (x) { if (c.emails.map(function (y) { return String(y).toLowerCase(); }).indexOf(String(x).toLowerCase()) < 0) c.emails.push(x); }); }); });   // Round 32: same number = same emails
        D.contacts[c.id] = c; index(c); made++;
      }
      ((d ? links : tl)[c.id] = (d ? links : tl)[c.id] || []).push(src);
      if (c.archived) return;
      c.dealIds = c.dealIds || [];
      if (d && d.id && c.dealIds.indexOf(d.id) < 0) { c.dealIds.push(d.id); put(byId, d.id, c); upd[c.id] = 1; }
      c.phones = c.phones || []; c.emails = c.emails || [];
      phonesOfDeal(src).forEach(function (p) {
        if (c.phones.map(pk).indexOf(pk(p)) < 0) { c.phones.push(p); (c.syncPh = c.syncPh || []).push(p); putL(byKey, pk(p), c); upd[c.id] = 1; }
      });
      if (em && c.emails.map(function (x) { return String(x).toLowerCase(); }).indexOf(em.toLowerCase()) < 0) { c.emails.push(em); (c.syncEm = c.syncEm || []).push(em); put(byMail, em.toLowerCase(), c); upd[c.id] = 1; }
      // Round 32: an email typed with a number belongs to EVERY contact that has that number (even under another deal name)
      if (em) r.keys.forEach(function (k) { (byKey[k] || []).forEach(function (o) { var oc = res(o); if (!oc || oc === c || oc.archived) return; oc.emails = oc.emails || []; if (oc.emails.map(function (x) { return String(x).toLowerCase(); }).indexOf(em.toLowerCase()) < 0) { oc.emails.push(em); put(byMail, em.toLowerCase(), oc); upd[oc.id] = 1; } }); });
    }
    deals.forEach(function (d) { take(d, d); });
    try {
      eachTask(liveDays(), function (t, k, hk, i) {
        if (!(phonesOfDeal(t).length || String(t.email || '').trim() || nmk(t.deal))) return;   // nothing to identify a customer by
        take({ number: t.number, phones: t.phones, email: t.email, deal: t.deal, ts: tsOf(k, hk, i) }, null);
        (Array.isArray(t.emails) ? t.emails : []).forEach(function (x, j) { if (String(x || '').trim()) take({ number: (t.phones || [])[j] || t.number, phones: [], email: x, deal: t.deal, ts: tsOf(k, hk, i) }, null); });   // Round 29: email of an extra number
      });
    } catch (e) {}
    var ids = {}; Object.keys(links).concat(Object.keys(tl)).forEach(function (id) { ids[id] = 1; });
    Object.keys(ids).forEach(function (id) {
      var c = D.contacts[id]; if (!c || c.archived) return;
      var ds = links[id] || [], first = ds[0], ph = {}, em = {};
      ds.concat(tl[id] || []).forEach(function (d) { [d.number].concat(d.phones || []).forEach(function (p) { if (pk(p)) ph[pk(p)] = 1; }); if (d.email) em[String(d.email).trim().toLowerCase()] = 1; });
      // numbers / emails that sync added and that no deal or task of this customer carries any more (it was edited) are taken off again
      if ((c.syncPh || []).some(function (p) { return !ph[pk(p)]; })) {
        var gone = c.syncPh.filter(function (p) { return !ph[pk(p)]; }).map(pk);
        c.phones = c.phones.filter(function (p) { return gone.indexOf(pk(p)) < 0; });
        c.syncPh = c.syncPh.filter(function (p) { return ph[pk(p)]; }); upd[id] = 1;
      }
      if ((c.syncEm || []).some(function (e) { return !em[String(e).toLowerCase()]; })) {
        var ge = c.syncEm.filter(function (e) { return !em[String(e).toLowerCase()]; }).map(function (e) { return String(e).toLowerCase(); });
        c.emails = c.emails.filter(function (e) { return ge.indexOf(String(e).toLowerCase()) < 0; });
        c.syncEm = c.syncEm.filter(function (e) { return em[String(e).toLowerCase()]; }); upd[id] = 1;
      }
      // business name follows the customer's first deal, unless it was edited by hand
      if (!c.first && !c.last && first && first.deal) {
        if (c.syncCo === undefined && c.source === 'Existing deal') c.syncCo = c.company;
        if (!c.company || c.company === c.syncCo) { if (c.company !== first.deal) { c.company = first.deal; upd[id] = 1; } c.syncCo = first.deal; }
      }
    });
    // deal stage = stage of the customer's most recent Day End task (ordered by day, hour slot, then position in the slot); last contacted = when their latest task was added
    try {
      var T = { k: {}, m: {}, n: {} }, add = function (map, k, r) { if (k) (map[k] = map[k] || []).push(r); };
      eachTask(liveDays(), function (t, k, hk, i) {
        var r = { ts: tsOf(k, hk, i), st: stg(t.stage), nm: nmk(t.deal), wa: hubMark(t, 'wa'), em: hubMark(t, 'em') }, ph = [t.number].concat(t.phones || []).map(pk).filter(Boolean), em = String(t.email || '').trim().toLowerCase();
        ph.forEach(function (x) { add(T.k, x, r); }); add(T.m, em, r);
        if (!ph.length && !em) add(T.n, String(t.deal || '').trim().toLowerCase(), r);
      });
      DB.all('contacts').forEach(function (c) {
        if (c.archived) return;
        var cn = cNames(c, dn), rs = [], seen = [], take = function (l) { (l || []).forEach(function (r) { if (seen.indexOf(r) < 0 && nameOK(cn, r.nm)) { seen.push(r); rs.push(r); } }); };
        keys(c).forEach(function (x) { take(T.k[x]); }); (c.emails || []).forEach(function (e) { take(T.m[String(e).toLowerCase()]); });
        if (!keys(c).length && !(c.emails || []).length) take(T.n[String(c.company || '').trim().toLowerCase()]);
        var last = 0, ls = null; rs.forEach(function (r) { if (r.ts > last) last = r.ts; if (r.st && (!ls || r.ts >= ls.ts)) ls = r; });
        var sig = rs.length + ':' + (ls ? ls.ts + ls.st : '');
        if ((c.lastDayTask || 0) !== last) { c.lastDayTask = last; upd[c.id] = 1; }
        if (c.curSig !== sig) { c.curSig = sig; upd[c.id] = 1; }
        var mw = '', me = '', tw = -1, te = -1;   // WhatsApp / Email mark of the customer = the mark on their latest marked task
        rs.forEach(function (r) { if (r.wa && r.ts >= tw) { tw = r.ts; mw = r.wa; } if (r.em && r.ts >= te) { te = r.ts; me = r.em; } });
        if ((c.waMark || '') !== mw) { c.waMark = mw; upd[c.id] = 1; }
        if ((c.emMark || '') !== me) { c.emMark = me; upd[c.id] = 1; }
        if (ls && c.stageSig !== sig) { c.stage = ls.st; c.stageSig = sig; upd[c.id] = 1; }
        else if (!ls && !stg(c.stage) && (c.dealIds || []).length) { c.stage = WON; c.stageSig = sig; upd[c.id] = 1; }
      });
    } catch (e) {}
    Object.keys(upd).forEach(function (id) { if (D.contacts[id]) D.contacts[id].modified = now; });
    if (JSON.stringify(D.contacts) !== before) DB.flush();
    resetCache();
    return { made: made };
  }
  function toast(m) { var t = document.createElement('div'); t.className = 'cm-toast'; t.textContent = m; $('crmView').appendChild(t); setTimeout(function () { t.remove(); }, 4500); }

  // ---------- modal ----------
  function modal(title, fields, vals, ok) {
    var h = '<div class="cm-ov"><form class="cm"><h3>' + esc(title) + '</h3>';
    fields.forEach(function (f) {
      var v = vals[f[0]]; v = v == null ? '' : v;
      h += '<label>' + esc(f[1]) + (f[2] === 'ta' ? '<textarea name="' + f[0] + '">' + esc(v) + '</textarea>' :
        f[2] === 'sel' ? '<select name="' + f[0] + '">' + f[3].map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>' :
        '<input name="' + f[0] + '" type="' + (f[2] || 'text') + '" value="' + esc(v) + '">') + '</label>';
    });
    h += '<div class="cm-a"><button type="button" class="cb" data-x>Cancel</button><button class="cb p">Save</button></div></form></div>';
    var w = document.createElement('div'); w.innerHTML = h; var ov = w.firstChild; $('crmView').appendChild(ov);
    ov.querySelector('[data-x]').onclick = function () { ov.remove(); };
    ov.firstChild.onsubmit = function (e) { e.preventDefault(); var o = {}; new FormData(ov.firstChild).forEach(function (v, k) { o[k] = String(v).trim(); }); if (ok(o) !== false) { ov.remove(); render(); } };
  }

  // ---------- contact forms ----------
  var CF = [['first', 'First name'], ['last', 'Last name'], ['phones', 'Phones (first = primary, one per line)', 'ta'], ['emails', 'Emails (one per line)', 'ta'], ['company', 'Company'], ['title', 'Job title'], ['owner', 'Owner / assigned to'], ['source', 'Source'],
    ['type', 'Customer type', 'sel', ['Customer', 'Prospect', 'Partner', 'Other']], ['stage', 'Deal stage', 'sel', ['No stage'].concat(STAGES)], ['address', 'Address'], ['city', 'City'], ['country', 'Country'], ['website', 'Website'], ['tags', 'Tags (comma separated)'], ['nextFollowUp', 'Next follow-up', 'date'], ['desc', 'Description', 'ta']];
  function dupsFor(c) {
    var ck = keys(c), em = (c.emails || []).map(function (e) { return e.toLowerCase(); });
    return DB.all('contacts').filter(function (o) { return o.id !== c.id && !o.archived && (keys(o).some(function (k) { return ck.indexOf(k) >= 0; }) || (o.emails || []).some(function (e) { return em.indexOf(e.toLowerCase()) >= 0; })); });
  }
  function editContact(id, pre) {
    var c = id ? DB.get('contacts', id) : null, v = Object.assign({}, pre || {}, c || {});
    v.phones = (v.phones || []).join('\n'); v.emails = (v.emails || []).join('\n'); v.tags = (v.tags || []).join(', ');
    modal(c ? 'Edit contact' : 'New contact', CF, v, function (o) {
      var n = Object.assign(c || { id: uid('c'), created: Date.now() }, o); n.phones = lines(o.phones); n.emails = lines(o.emails); n.tags = lines(o.tags);
      n.stage = o.stage === 'No stage' ? '' : (o.stage || ''); if ((c ? c.stage || '' : '') !== n.stage) n.stageSig = n.curSig || '';
      if (!n.phones.length && !n.emails.length && !n.first && !n.last) { alert('Add a name, phone or email.'); return false; }
      var d = dupsFor(n);
      if (d.length && !confirm('Possible duplicate of: ' + d.map(name).join(', ') + '.\nSave as a separate contact anyway? (Cancel, then use Review duplicates to merge.)')) return false;
      DB.put('contacts', n); if (!c) V.c = null;
    }, null);
  }
  function mergeInto(keep, drop) {
    var a = DB.get('contacts', keep), b = DB.get('contacts', drop); if (!a || !b) return;
    if (!confirm('Merge "' + name(b) + '" into "' + name(a) + '"?\nAll deals, notes, tasks and history move to the kept contact. The merged contact stays in Archived.')) return;
    doMerge(a, b, keep, drop);
  }
  function doMerge(a, b, keep, drop) {
    ['phones', 'emails', 'tags'].forEach(function (f) { var s = (a[f] || []).slice(); (b[f] || []).forEach(function (x) { if (f === 'phones' ? s.map(pk).indexOf(pk(x)) < 0 : s.indexOf(x) < 0) s.push(x); }); a[f] = s; });
    ['dealIds', 'syncPh', 'syncEm'].forEach(function (f) { var u = (a[f] || []).slice(); (b[f] || []).forEach(function (x) { if (u.indexOf(x) < 0) u.push(x); }); if (u.length) a[f] = u; });
    ['first', 'last', 'company', 'title', 'owner', 'source', 'address', 'city', 'country', 'website', 'desc'].forEach(function (f) { if (!a[f] && b[f]) a[f] = b[f]; });
    // remember every name the dropped customer was known by, so sync never re-creates it from its deals / Day End tasks
    try { var an = (a.altNames || []).slice(), dnm = dealNm(), addN = function (x) { if (x && an.indexOf(x) < 0) an.push(x); };
      addN(b.syncCo); addN(b.company); (b.altNames || []).forEach(addN); (b.dealIds || []).forEach(function (i) { if (dnm[i]) addN(dnm[i]); }); a.altNames = an.filter(function (x) { return nmk(x); }); } catch (e) {}
    DB.all('notes').forEach(function (n) { if (n.contactId === drop) { n.contactId = keep; DB.put('notes', n); } });
    DB.all('tasks').forEach(function (t) { if (t.contactId === drop) { t.contactId = keep; DB.put('tasks', t); } });
    DB.all('acts').forEach(function (x) { x.contactIds = (x.contactIds || []).map(function (i) { return i === drop ? keep : i; }).filter(function (i, p, r) { return r.indexOf(i) === p; }); DB.put('acts', x); });
    try { if (window.hubLinks) window.hubLinks.repoint('c:' + drop, 'c:' + keep); } catch (e) {}
    b.archived = true; b.mergedInto = keep; DB.put('contacts', b); DB.put('contacts', a);
    DB.put('acts', { id: uid('a'), type: 'Other', title: 'Contact merged', desc: name(b) + ' was merged into this contact', ts: Date.now(), contactIds: [keep] });
  }

  // ---------- views ----------
  function row(c) {
    var ds = dealsOf(c), tot = ds.reduce(function (s, d) { return s + val(d); }, 0), li = lastInter(c);
    return '<tr data-a="open" data-id="' + c.id + '"><td><b>' + esc(name(c)) + '</b><div class="cm-sub">' + esc(c.company || '') + '</div>' + noteLine(c) + '</td><td>' + esc((c.phones || [])[0] || '') + '</td><td class="hm">' + esc((c.emails || [])[0] || '') + '</td><td>' + ds.length + (tot ? ' · ' + money(tot) : '') + '</td><td class="hm">' + esc(planFull(c)) + '</td><td class="hm">' + esc(c.stage || '—') + '</td><td class="hm">' + (lastTask(c) ? fd(lastTask(c)) : '—') + '</td><td class="hm">' + (li ? fd(li) : '—') + '</td><td class="hm">' + esc(c.nextFollowUp || '') + '</td></tr>';
  }
  function noteLine(c) { var n = latestNote(c); return n ? '<div class="cm-sub cm-ln" title="' + esc(n.notes) + '">Note: ' + esc(clip(n.notes, 90)) + '</div>' : ''; }
  function haystack(c) {
    var s = [name(c), c.company, (c.phones || []).join(' '), (c.phones || []).map(pk).join(' '), (c.emails || []).join(' '), (c.tags || []).join(' '), c.city, c.owner];
    dealsOf(c).forEach(function (d) { s.push(d.deal, d.notes); });
    DB.all('notes').forEach(function (n) { if (n.contactId === c.id) s.push(n.title, n.content); });
    DB.all('tasks').forEach(function (t) { if (t.contactId === c.id) s.push(t.title); });
    dayNotesOf(c).forEach(function (r) { s.push(r.notes); });
    return s.join(' ').toLowerCase();
  }
  function unlinked() {
    var g = {};
    liveDeals().forEach(function (d) { if (contactsOfDeal(d).length) return; var k = dealKeys(d)[0] || ('e:' + (d.email || d.id)); (g[k] = g[k] || []).push(d); });
    return g;
  }
  // ---------- filters, list view, pipeline view ----------
  function latestPlan(c) { return dealsOf(c).filter(function (d) { return d.plan; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); })[0]; }
  function planOf(c) { var l = latestPlan(c); return l ? l.plan : ''; }
  function planFull(c) { var l = latestPlan(c); return l ? l.plan + (l.billing && l.plan !== 'Free' ? ' (' + l.billing + ')' : '') : ''; }
  function valueOf(c) { return dealsOf(c).reduce(function (s, d) { return s + val(d); }, 0); }
  function fuDue(c) { return !!((c.nextFollowUp && c.nextFollowUp <= today()) || DB.all('tasks').some(function (t) { return t.contactId === c.id && open(t) && t.due && t.due <= today(); })); }
  function facet(fn) { var s = {}; DB.all('contacts').forEach(function (c) { if (!!c.archived === V.arch) fn(c).forEach(function (x) { if (x) s[x] = 1; }); }); return Object.keys(s).sort(function (a, b) { return a.localeCompare(b); }); }
  function passes(c) {
    var f = V.f;
    if (f.stage && (f.stage === 'none' ? !!stg(c.stage) : c.stage !== f.stage)) return false;
    if (f.lc) {
      var lt = lastTask(c), age = lt ? (Date.now() - lt) / 864e5 : Infinity;
      if (f.lc === 'never' ? lt : f.lc === 'today' ? (!lt || dstr(lt) !== today()) : f.lc === '7' ? age > 7 : f.lc === '30' ? age > 30 : f.lc === 'o7' ? age <= 7 : age <= 30) return false;
    }
    if (f.type && (c.type || '') !== f.type) return false;
    if (f.owner && (c.owner || '') !== f.owner) return false;
    if (f.source && (c.source || '') !== f.source) return false;
    if (f.tag && (c.tags || []).indexOf(f.tag) < 0) return false;
    if (f.plan) { var p = planOf(c).toLowerCase(); if (f.plan === 'none' ? !!p : p !== f.plan.toLowerCase()) return false; }
    if (f.deals) { var n = dealsOf(c).length; if (f.deals === 'with' ? !n : !!n) return false; }
    if (f.fu === 'due' && !fuDue(c)) return false;
    if (f.fu === 'none' && c.nextFollowUp) return false;
    if (f.wa && (f.wa === 'none' ? !!c.waMark : c.waMark !== f.wa)) return false;
    if (f.em && (f.em === 'none' ? !!c.emMark : c.emMark !== f.em)) return false;
    if (f.ph && ((f.ph === 'with') !== !!(c.phones || []).filter(Boolean).length)) return false;
    if (f.mail && ((f.mail === 'with') !== !!(c.emails || []).filter(Boolean).length)) return false;
    if (f.nt) { var hn = !!latestNote(c) || DB.all('notes').some(function (n) { return n.contactId === c.id; }) || !!c.notes; if ((f.nt === 'with') !== hn) return false; }
    if (f.cr) { var ct = c.created || c.ts || 0, cd = ct ? (Date.now() - ct) / 864e5 : 1e9; if (f.cr === 'today' ? new Date(ct).toDateString() !== new Date().toDateString() : f.cr === '7' ? cd > 7 : f.cr === '30' ? cd > 30 : f.cr === 'o30' ? cd <= 30 : false) return false; }
    if (f.bill && (planFull(c) || '').toLowerCase().indexOf(f.bill.toLowerCase()) < 0) return false;
    return true;
  }
  function anyFilter() { return !!(V.q.trim() || Object.keys(V.f).some(function (k) { return V.f[k]; })); }
  function filtered() {
    var q = V.q.toLowerCase().trim(), qd = pk(q);
    var cs = DB.all('contacts').filter(function (c) { return !!c.archived === V.arch; }).filter(passes).filter(function (c) { if (!q) return true; var h = haystack(c); return h.indexOf(q) >= 0 || (qd.length > 3 && h.indexOf(qd) >= 0); });
    cs.sort(function (a, b) { return name(a).localeCompare(name(b)); });
    try { if (window.hubCalls) window.hubCalls.ORD.by(cs, 'contacts', window.hubCalls.asDeal); } catch (e) {}
    return cs;
  }
  function listRows(cs) {
    cs = cs || filtered();
    return cs.length ? cs.map(function (c) { try { return row(c); } catch (e) { return ''; } }).join('') : '<tr><td colspan="9" class="cm-sub" style="padding:24px;text-align:center">' + (anyFilter() ? 'No customers match these filters.' : 'No contacts here yet.') + '</td></tr>';
  }
  // Deal stages = the stages of the Day End Report's tasks (same order)
  var STAGES = ['Lead', 'Interested', 'Demo Completed', 'Going Live', 'Closed Won All', 'No response', 'Waiting on Contact', 'Overdue', 'Churn', 'Closed Lost All'];
  function stg(s) { var l = String(s || '').toLowerCase().replace(/[^a-z]/g, ''); for (var i = 0; i < STAGES.length; i++) if (STAGES[i].toLowerCase().replace(/[^a-z]/g, '') === l) return STAGES[i]; return ''; }
  function stgF(s) {
    var x = stg(s); if (x) return x; var l = String(s || '').toLowerCase().replace(/[^a-z]/g, ''); if (!l) return '';
    var R = [[/closedwon|^won/, 'Closed Won All'], [/lost/, 'Closed Lost All'], [/demo/, 'Demo Completed'], [/wait/, 'Waiting on Contact'], [/noresp|noreply|noanswer/, 'No response'], [/golive|goinglive|^live/, 'Going Live'], [/interest/, 'Interested'], [/churn/, 'Churn'], [/overdue/, 'Overdue'], [/^lead/, 'Lead']];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(l)) return R[i][1]; return '';
  }
  function stageIdx(c) { var i = STAGES.indexOf(c.stage); return i < 0 ? 99 : i; }
  function byDeal(a, b) { return (stageIdx(a) - stageIdx(b)) || name(a).localeCompare(name(b)); }
  function setGroup(c, v) { if (V.grp === 'stage') { c.stage = v; c.stageSig = c.curSig || ''; } else c[V.grp] = v; }
  function lastTask(c) { var m = c.lastDayTask || 0; DB.all('tasks').forEach(function (t) { if (t.contactId === c.id && (t.created || 0) > m) m = t.created; }); return m; }
  var GRP = { stage: STAGES, type: ['Prospect', 'Customer', 'Partner', 'Other'], plan: ['Free', 'Starter', 'Professional'] };
  function colOf(c) {
    if (V.grp === 'plan') { var p = planOf(c); return p ? (GRP.plan.indexOf(p) >= 0 ? p : 'Other plan') : 'No plan'; }
    if (V.grp === 'stage') return stg(c.stage) || 'No stage';
    return GRP[V.grp].indexOf(c[V.grp]) >= 0 ? c[V.grp] : 'Unassigned';
  }
  function card(c, mv) {
    var ds = dealsOf(c), tot = valueOf(c), pf = planFull(c), nm = name(c);
    return '<div class="cm-pc" data-a="open" data-id="' + c.id + '"' + (mv ? ' draggable="true"' : '') + '><b>' + esc(nm) + '</b>' + (c.company && c.company !== nm ? '<div class="cm-sub">' + esc(c.company) + '</div>' : '') +
      '<div class="cm-sub">' + esc((c.phones || [])[0] || (c.emails || [])[0] || '') + '</div><div class="cm-pcm">' + (pf ? '<span class="cm-pill">' + esc(pf) + '</span>' : '') +
      (ds.length ? '<span class="cm-pill g">' + ds.length + ' deal' + (ds.length > 1 ? 's' : '') + (tot ? ' · ' + money(tot) : '') + '</span>' : '') + (fuDue(c) ? '<span class="cm-pill r">Follow-up due</span>' : '') + '</div>' +
      (lastTask(c) ? '<div class="cm-sub">Last contacted ' + fd(lastTask(c)) + '</div>' : '') + noteLine(c) + (c.nextFollowUp ? '<div class="cm-sub">Follow-up ' + esc(c.nextFollowUp) + '</div>' : '') +
      (mv ? '<select data-mv="' + c.id + '" title="Move to another column"><option value="">Move to…</option>' + GRP[V.grp].map(function (o) { return '<option' + (o === c[V.grp] ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>' : '') + '</div>';
  }
  function board(cs) {
    var cols = GRP[V.grp].slice(), ex = V.grp === 'plan' ? ['Other plan', 'No plan'] : V.grp === 'stage' ? ['No stage'] : ['Unassigned'], map = {}, can = V.grp !== 'plan';
    cols.concat(ex).forEach(function (k) { map[k] = []; });
    cs.forEach(function (c) { map[colOf(c)].push(c); });
    ex.forEach(function (k) { if (map[k].length) cols.push(k); });
    return '<div class="cm-board">' + cols.map(function (k) {
      var l = map[k], tot = l.reduce(function (s, c) { return s + valueOf(c); }, 0), drop = can && GRP[V.grp].indexOf(k) >= 0;
      return '<div class="cm-col' + (l.length ? '' : ' cm-ec') + '" data-col="' + esc(k) + '"' + (drop ? ' data-drop="1"' : '') + '><div class="cm-colh"><b>' + esc(k) + '</b><span class="cm-sub">' + l.length + (tot ? ' · ' + money(tot) : '') + '</span></div><div class="cm-cards">' +
        (l.length ? l.map(function (c) { return card(c, can); }).join('') : '<div class="cm-sub cm-empty">Nothing here</div>') + '</div></div>';
    }).join('') + '</div>';
  }
  function bodyHtml(cs) {
    if (V.view === 'pipeline') return board(cs);
    return '<div class="cm-card" style="padding:0;overflow:auto"><table class="cm-tbl"><thead><tr><th>Contact</th><th>Phone</th><th class="hm">Email</th><th>Deals</th><th class="hm">Plan</th><th class="hm">Deal stage</th><th class="hm">Last contacted</th><th class="hm">Last interaction</th><th class="hm">Follow-up</th></tr></thead><tbody id="crmRows">' + listRows(cs) + '</tbody></table></div>';
  }
  function renderBody() {
    var b = $('crmBody'); if (!b) return;
    var cs = filtered(), total = DB.all('contacts').filter(function (c) { return !!c.archived === V.arch; }).length;
    var ob = b.querySelector('.cm-board'), sl = ob ? ob.scrollLeft : null;
    b.innerHTML = bodyHtml(cs);
    var nb = b.querySelector('.cm-board'), fc = b.querySelector('.cm-col:not(.cm-ec)');
    if (nb) nb.scrollLeft = sl != null ? sl : (fc ? Math.max(0, fc.offsetLeft - 4) : 0);
    var n = $('crmCount'); if (n) n.textContent = (anyFilter() ? cs.length + ' of ' + total : total) + ' contact' + (total === 1 ? '' : 's') + (V.arch ? ' (archived)' : '');
    var x = $('crmClr'); if (x) x.style.display = anyFilter() ? '' : 'none';
  }
  function fsel(key, all, opts) {
    return '<select data-f="' + key + '" title="' + esc(all) + '"><option value="">' + esc(all) + '</option>' + opts.map(function (o) { o = typeof o === 'string' ? [o, o] : o; return '<option value="' + esc(o[0]) + '"' + (V.f[key] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function vList() {
    var ug = Object.keys(unlinked()).length, tk = DB.all('tasks').filter(function (t) { return open(t) && t.due && t.due <= today(); }).length;
    var ow = facet(function (c) { return [c.owner]; }), so = facet(function (c) { return [c.source]; }), tg = facet(function (c) { return c.tags || []; });
    return (storageOK ? '' : '<div class="cm-sub" style="padding:0 0 10px">⚠ This browser is blocking storage, so customers are built from what is open right now and are not kept after you close this page. Open the file directly in a normal browser window to keep your data.</div>') +
      '<div class="cm-bar"><input type="search" id="crmQ" placeholder="Search contacts, phones, emails, deals, notes, tasks…" value="' + esc(V.q) + '"><button class="cb p" data-a="new">+ New contact</button>' +
      '<button class="cb" data-a="dups">Review duplicates</button><button class="cb" data-a="imp">Import from deals' + (ug ? ' (' + ug + ')' : '') + '</button>' +
      '<label class="cm-sub"><input type="checkbox" data-a="arch"' + (V.arch ? ' checked' : '') + '> Archived</label>' + (tk ? '<span class="cm-pill r">' + tk + ' task' + (tk > 1 ? 's' : '') + ' due / overdue</span>' : '') +
      '<span class="cm-tools">' + (window.hubCalls ? window.hubCalls.ORD.select('contacts', '') : '') + xsel() + '<button class="cb" data-a="impf" title="Import an Excel export, a Download Report .html, or a .txt report">Import file</button><button class="cb" data-a="impp" title="Paste the text of a Customers report to import it">Paste report</button><button class="cb" data-a="xl" title="Exports the customers chosen in the Export list">Export Excel</button><button class="cb" data-a="rep" title="Downloads the customers chosen in the Export list as a report">Download Report</button><button class="cb" data-a="cp" title="Copies the report of the customers chosen in the Export list">Copy</button></span></div>' +
      '<div class="cm-bar cm-filt"><span class="cm-seg"><button class="cb' + (V.view === 'list' ? ' on' : '') + '" data-a="view" data-v="list">List</button><button class="cb' + (V.view === 'pipeline' ? ' on' : '') + '" data-a="view" data-v="pipeline">Pipeline</button></span>' +
      (V.view === 'pipeline' ? '<select data-f="grp" title="Pipeline columns"><option value="stage"' + (V.grp === 'stage' ? ' selected' : '') + '>Columns: Deal stage</option><option value="type"' + (V.grp === 'type' ? ' selected' : '') + '>Columns: Type</option><option value="plan"' + (V.grp === 'plan' ? ' selected' : '') + '>Columns: Plan</option></select>' : '') +
      fsel('stage', 'All deal stages', STAGES.concat([['none', 'No stage']])) + fsel('lc', 'Last contacted: any', [['today', 'Today'], ['7', 'Within 7 days'], ['30', 'Within 30 days'], ['o7', 'Over 7 days ago'], ['o30', 'Over 30 days ago'], ['never', 'Never contacted']]) + fsel('type', 'All types', ['Customer', 'Prospect', 'Partner', 'Other']) + fsel('plan', 'All plans', ['Free', 'Starter', 'Professional', ['none', 'No plan']]) +
      fsel('deals', 'Any deals', [['with', 'With deals'], ['without', 'No deals']]) + (ow.length ? fsel('owner', 'All owners', ow) : '') + (so.length ? fsel('source', 'All sources', so) : '') + (tg.length ? fsel('tag', 'All tags', tg) : '') +
      fsel('fu', 'Any follow-up', [['due', 'Follow-up due / overdue'], ['none', 'No follow-up set']]) +
      fsel('wa', 'WhatsApp: any', [['g', 'WhatsApp: messaged (green)'], ['r', 'WhatsApp: red'], ['none', 'WhatsApp: not marked']]) + fsel('em', 'Email: any', [['g', 'Email: emailed (green)'], ['r', 'Email: red'], ['none', 'Email: not marked']]) + fsel('ph', 'Number: any', [['with', 'Has a number'], ['without', 'No number']]) + fsel('mail', 'Has email: any', [['with', 'Has an email'], ['without', 'No email']]) + fsel('nt', 'Notes: any', [['with', 'Has notes'], ['without', 'No notes']]) + fsel('cr', 'Created: any', [['today', 'Today'], ['7', 'Within 7 days'], ['30', 'Within 30 days'], ['o30', 'Over 30 days ago']]) + fsel('bill', 'Billing: any', [['Monthly', 'Monthly'], ['Biannual', 'Biannual'], ['Annual', 'Annual']]) +
      '<button class="cb" data-a="clr" id="crmClr" style="display:none">Clear filters</button><span class="cm-sub" id="crmCount"></span></div><div id="crmBody"></div>';
  }

  // ---------- export / import (Excel + report), same formats as the Deals Tracker ----------
  function cx() { var f = $('fDeals'); return f && f.contentWindow; }
  function dstr(ts) { return keyOfDate(new Date(ts)); }
  function longDate() { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function save(fn, data, mime) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: mime }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  var XW = [14, 14, 26, 16, 24, 28, 24, 18, 16, 16, 12, 18, 24, 14, 14, 22, 20, 14, 40, 12, 14, 22, 7, 14];
  function xrows(cs) {
    var rows = [['First name', 'Last name', 'Company', 'Number', 'Extra numbers', 'Email', 'Extra emails', 'Job title', 'Owner', 'Source', 'Type', 'Deal stage', 'Address', 'City', 'Country', 'Website', 'Tags', 'Next follow-up', 'Description', 'Created', 'Last contacted', 'Plan', 'Deals', 'Total value (USD)']];
    cs.forEach(function (c) {
      var ph = c.phones || [], em = c.emails || [], tot = valueOf(c);
      rows.push([c.first || '', c.last || '', c.company || '', ph[0] || '', ph.slice(1).join(', '), em[0] || '', em.slice(1).join(', '), c.title || '', c.owner || '', c.source || '', c.type || '', c.stage || '', c.address || '', c.city || '', c.country || '', c.website || '', (c.tags || []).join(', '), c.nextFollowUp || '', c.desc || '', c.created ? dstr(c.created) : '', lastTask(c) ? dstr(lastTask(c)) : '', planFull(c), dealsOf(c).length, tot ? Math.round(tot * 100) / 100 : '']);
    });
    return rows;
  }
  function xlsxBlob(rows, widths, sheet) {
    var W = cx(), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', RN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PR = 'http://schemas.openxmlformats.org/package/2006/relationships';
    var sx = H + '<worksheet xmlns="' + NS + '"><cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>';
    rows.forEach(function (r, ri) {
      sx += '<row r="' + (ri + 1) + '">';
      r.forEach(function (v, ci) {
        var ref = W.colLetter(ci) + (ri + 1);
        if (typeof v === 'number') sx += '<c r="' + ref + '"><v>' + v + '</v></c>';
        else if (v !== '' && v != null) sx += '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + W.xmlEsc(v) + '</t></is></c>';
      });
      sx += '</row>';
    });
    sx += '</sheetData></worksheet>';
    return W.zipStore([
      { name: '[Content_Types].xml', data: W.utf8(H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>') },
      { name: '_rels/.rels', data: W.utf8(H + '<Relationships xmlns="' + PR + '"><Relationship Id="rId1" Type="' + RN + '/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
      { name: 'xl/workbook.xml', data: W.utf8(H + '<workbook xmlns="' + NS + '" xmlns:r="' + RN + '"><sheets><sheet name="' + W.xmlEsc(sheet) + '" sheetId="1" r:id="rId1"/></sheets></workbook>') },
      { name: 'xl/_rels/workbook.xml.rels', data: W.utf8(H + '<Relationships xmlns="' + PR + '"><Relationship Id="rId1" Type="' + RN + '/worksheet" Target="worksheets/sheet1.xml"/></Relationships>') },
      { name: 'xl/worksheets/sheet1.xml', data: W.utf8(sx) }
    ]);
  }
  // what the export buttons use: the current view, every customer in deal-stage order, or one deal stage
  function exportSet() {
    var x = V.xs || 'view'; if (x === 'view') return { cs: filtered(), grp: false, tag: '' };
    var all = DB.all('contacts').filter(function (c) { return !c.archived; }).sort(byDeal);
    if (x === 'all') return { cs: all, grp: true, tag: 'all-deal-order-' };
    if (/^[my]:/.test(x)) { var pp = x.slice(2); return { cs: all.filter(function (c) { return c.created && dstr(c.created).indexOf(pp) === 0; }), grp: true, tag: 'added-' + pp + '-' }; }
    var st = x.slice(2); return { cs: all.filter(function (c) { return (stg(c.stage) || 'No stage') === st; }), grp: true, tag: st.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' };
  }
  function xsel() {
    var all = DB.all('contacts').filter(function (c) { return !c.archived; }), cnt = {};
    all.forEach(function (c) { var k = stg(c.stage) || 'No stage'; cnt[k] = (cnt[k] || 0) + 1; });
    var o = [['view', 'Export: shown customers'], ['all', 'Export: all, in deal-stage order (' + all.length + ')']].concat(STAGES.concat(['No stage']).map(function (k) { return ['s:' + k, 'Export: ' + k + ' (' + (cnt[k] || 0) + ')']; }));
    var mc = {}, yc = {}, MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    all.forEach(function (c) { if (!c.created) return; var k = dstr(c.created); yc[k.slice(0, 4)] = (yc[k.slice(0, 4)] || 0) + 1; mc[k.slice(0, 7)] = (mc[k.slice(0, 7)] || 0) + 1; });
    Object.keys(yc).sort().reverse().forEach(function (y) { o.push(['y:' + y, 'Export: added in ' + y + ' (' + yc[y] + ')']); });
    Object.keys(mc).sort().reverse().forEach(function (m) { o.push(['m:' + m, 'Export: added in ' + MN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4) + ' (' + mc[m] + ')']); });
    return '<select id="crmXs" title="Which customers Export Excel, Download Report and Copy use">' + o.map(function (x) { return '<option value="' + esc(x[0]) + '"' + ((V.xs || 'view') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
  }
  function exportXlsx() {
    var X = exportSet(), cs = X.cs; if (!cs.length) return toast('No customers to export');
    try { save('customers-' + X.tag + today() + '.xlsx', xlsxBlob(xrows(cs), XW, 'Customers')); toast('Excel file downloaded · ' + cs.length + ' customer' + (cs.length === 1 ? '' : 's')); }
    catch (e) { toast('Export failed. Please try again.'); }
  }
  function reportText(cs, grp) {
    var L = ['Customers Report — ' + longDate(), 'Total customers: ' + cs.length, ''];
    cs.forEach(function (c, i) {
      var ph = c.phones || [], em = c.emails || [], one = function (s) { return String(s || '').replace(/\s*\n\s*/g, ' / ').trim(); }, tot = valueOf(c), ds = dealsOf(c);
      var sk = stg(c.stage) || 'No stage';
      if (grp && (!i || (stg(cs[i - 1].stage) || 'No stage') !== sk)) { L.push('— ' + sk + ' (' + cs.filter(function (x) { return (stg(x.stage) || 'No stage') === sk; }).length + ')', ''); }
      L.push((i + 1) + '. ' + name(c));
      [['Name', ((c.first || '') + ' ' + (c.last || '')).trim()], ['Company', c.company], ['Number', ph[0]], ['Extra numbers', ph.slice(1).join(', ')], ['Email', em[0]], ['Extra emails', em.slice(1).join(', ')], ['Job title', c.title], ['Owner', c.owner], ['Source', c.source], ['Type', c.type], ['Deal stage', c.stage],
        ['Address', c.address], ['City', c.city], ['Country', c.country], ['Website', c.website], ['Tags', (c.tags || []).join(', ')], ['Next follow-up', c.nextFollowUp], ['Description', one(c.desc)], ['Plan', planFull(c)], ['Deals', ds.length ? String(ds.length) : ''], ['Total value', tot ? money(tot) : '']]
        .forEach(function (x) { if (x[1]) L.push('   • ' + x[0] + ': ' + one(x[1])); });
      L.push('');
    });
    return L.join('\n').replace(/\n+$/, '\n');
  }
  function escH(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function downloadReport() {
    var X = exportSet(), cs = X.cs; if (!cs.length) return toast('No customers to report');
    var dark = (document.documentElement.getAttribute('data-theme') || 'dark') !== 'light', ds = longDate();
    var bg = dark ? '#000000' : '#eef1f8', fg = dark ? '#f6eceb' : '#1a2135', cd = dark ? '#0a0304' : '#ffffff', mu = dark ? '#b9a2a4' : '#4a5470', ac = dark ? 'var(--t1)' : '#3b6fe0';
    var html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Customers Report — ' + escH(ds) + '</title><style>body{margin:0;font-family:system-ui,sans-serif;background:' + bg + ';color:' + fg + ';padding:32px 18px} .sheet{max-width:760px;margin:0 auto;background:' + cd + ';border-radius:16px;padding:28px} h1{color:' + ac + ';margin:0 0 6px} .sub{color:' + mu + ';font-size:.82rem;margin-bottom:22px} pre{font-family:ui-monospace,Menlo,monospace;white-space:pre-wrap;font-size:.82rem;line-height:1.7}</style></head><body><div class="sheet"><h1>Customers Report</h1><div class="sub">' + escH(ds) + '</div><pre>' + escH(reportText(cs, X.grp)) + '</pre></div></body></html>';
    save('customers-report-' + X.tag + today() + '.html', html, 'text/html;charset=utf-8'); toast('Report HTML downloaded');
  }
  async function copyReport() {
    var X = exportSet(), cs = X.cs; if (!cs.length) return toast('No customers to copy');
    var text = reportText(cs, X.grp);
    try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); return; } catch (e) {}
    try { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove(); toast(ok ? 'Copied to clipboard' : 'Copy failed'); } catch (e) { toast('Copy failed'); }
  }
  var HM = { firstname: 'first', first: 'first', givenname: 'first', lastname: 'last', last: 'last', surname: 'last', familyname: 'last', name: 'full', fullname: 'full', contactname: 'full', contact: 'full',
    company: 'company', companyname: 'company', business: 'company', organisation: 'company', organization: 'company', dealname: 'company', deal: 'company', customer: 'company', customername: 'company',
    number: 'phone', phone: 'phone', phonenumber: 'phone', mobile: 'phone', primaryphone: 'phone', tel: 'phone', telephone: 'phone', extranumbers: 'phones', extraphones: 'phones', phones: 'phones', otherphones: 'phones', additionalphones: 'phones',
    email: 'email', emailaddress: 'email', primaryemail: 'email', extraemails: 'emails', emails: 'emails', otheremails: 'emails', jobtitle: 'title', title: 'title', position: 'title', role: 'title',
    owner: 'owner', assignedto: 'owner', assignee: 'owner', source: 'source', type: 'type', customertype: 'type', status: 'status', dealstage: 'stage', stage: 'stage', dealstatus: 'stage', pipeline: 'stage', pipelinestage: 'stage', lifecyclestage: 'stage', address: 'address', city: 'city', country: 'country', website: 'website', tags: 'tags',
    nextfollowup: 'fu', followup: 'fu', nextfollowupdate: 'fu', description: 'desc', desc: 'desc', notes: 'desc', note: 'desc', created: 'created', createdon: 'created', dateadded: 'created' };
  function hk(h) { return HM[String(h).toLowerCase().replace(/[^a-z0-9]/g, '')] || ''; }
  function cs_(v) { return v == null ? '' : typeof v === 'number' ? String(v) : String(v).trim(); }
  function splitL(s) { return String(s || '').split(/[\n,;]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function normD(v) {
    if (typeof v === 'number' && v > 20000) { var dt = new Date(Math.round((v - 25569) * 86400000)); return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate()); }
    var m = cs_(v).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]) : '';
  }
  function pick(list, v, def) { var l = String(v || '').toLowerCase(); for (var i = 0; i < list.length; i++) if (list[i].toLowerCase() === l) return list[i]; return def; }
  function addCustomers(items, extra) {
    var ex = DB.all('contacts').filter(function (c) { return !c.archived; }), sk = {}, sm = {}, ss = {}, made = 0, dup = 0, restaged = 0, apply = [];
    var sg = function (c) { return [c.first, c.last, c.company].map(function (x) { return String(x || '').trim().toLowerCase(); }).join('|'); };
    var reg = function (c) { keys(c).forEach(function (k) { sk[k] = sk[k] || c; }); (c.emails || []).forEach(function (e) { var l = String(e).toLowerCase(); sm[l] = sm[l] || c; }); ss[sg(c)] = ss[sg(c)] || c; };
    ex.forEach(reg);
    items.forEach(function (it) {
      var ph = [], em = [], fs = stgF(it.stage);
      it.phones.forEach(function (p) { if (pk(p) && ph.map(pk).indexOf(pk(p)) < 0) ph.push(p); });
      it.emails.forEach(function (e) { if (em.map(function (x) { return x.toLowerCase(); }).indexOf(e.toLowerCase()) < 0) em.push(e); });
      var c = { id: uid('c'), created: it.created || Date.now(), phones: ph, emails: em, first: it.first, last: it.last, company: it.company, title: it.title, owner: it.owner, source: it.source || 'Import', type: pick(['Customer', 'Prospect', 'Partner', 'Other'], it.type, 'Customer'), status: pick(['Active', 'Lead', 'Inactive'], it.status, 'Active'),
        address: it.address, city: it.city, country: it.country, website: it.website, tags: it.tags, nextFollowUp: it.fu, desc: it.desc };
      var k = keys(c), hit = null, i;
      for (i = 0; i < k.length && !hit; i++) hit = sk[k[i]];
      for (i = 0; i < em.length && !hit; i++) hit = sm[em[i].toLowerCase()];
      if (!hit && !k.length && !em.length) hit = ss[sg(c)];
      if (hit) { dup++; if (fs && hit.stage !== fs) { apply.push([hit, fs]); restaged++; } return; }   // already a customer: keep it, but take the deal stage from the file
      c.modified = Date.now(); D.contacts[c.id] = c; reg(c); made++; if (fs) apply.push([c, fs]);
    });
    if (made || apply.length) { DB.flush(); try { syncCustomers(); } catch (e) {}
      // the stage in the file wins now; a newer task for the customer still moves it later
      apply.forEach(function (x) { x[0].stage = x[1]; x[0].stageSig = x[0].curSig || ''; x[0].modified = Date.now(); });
      DB.flush(); }
    resetCache(); render();
    var msg = 'Imported ' + made + ' customer' + (made === 1 ? '' : 's');
    if (restaged) msg += ', updated deal stage on ' + restaged + ' existing';
    if (dup - restaged > 0) msg += ', skipped ' + (dup - restaged) + ' already here';
    if (extra) msg += ', skipped ' + extra + ' with no name, number or email';
    toast(msg);
  }
  function importRows(rows) {
    var hi = -1, map = {}, r;
    for (r = 0; r < rows.length && hi < 0; r++) {
      var m = {}, n = 0; (rows[r] || []).forEach(function (h, c) { var k = hk(h); if (k && !(k in m)) { m[k] = c; n++; } });
      if (n >= 2 && ['first', 'last', 'full', 'company', 'phone', 'email'].some(function (k) { return k in m; })) { hi = r; map = m; }
    }
    if (hi < 0) return toast('Couldn’t find customer columns (Company, Number, Email…) in that file');
    var items = [], skip = 0;
    for (r = hi + 1; r < rows.length; r++) {
      var row = rows[r] || [], g = function (k) { return (k in map) ? cs_(row[map[k]]) : ''; };
      var it = { first: g('first'), last: g('last'), company: g('company'), phones: splitL(g('phone')).concat(splitL(g('phones'))), emails: splitL(g('email')).concat(splitL(g('emails'))), title: g('title'), owner: g('owner'), source: g('source'), type: g('type'), status: g('status'), stage: stgF(g('stage')) || stgF(g('status')),
        address: g('address'), city: g('city'), country: g('country'), website: g('website'), tags: splitL(g('tags')), fu: ('fu' in map) ? normD(row[map.fu]) : '', desc: ('desc' in map) ? String(row[map.desc] == null ? '' : row[map.desc]).trim() : '', created: 0 };
      if (g('full') && !it.first && !it.last) { var p = g('full').split(/\s+/); it.first = p.shift(); it.last = p.join(' '); }
      var cd = ('created' in map) ? normD(row[map.created]) : ''; if (cd) { var q = cd.split('-'); it.created = new Date(+q[0], +q[1] - 1, +q[2]).getTime(); }
      if (!it.first && !it.last && !it.company && !it.phones.length && !it.emails.length) { if (row.some(function (v) { return cs_(v) !== ''; })) skip++; continue; }
      items.push(it);
    }
    if (!items.length) return toast('No customers found in that file');
    addCustomers(items, skip);
  }
  function importReportText(text) {
    var lines = String(text).replace(/\r/g, '').split('\n'), items = [], saw = false, cur = null, m, hs = '';
    function flush() { if (cur) { if (!cur.first && !cur.last && !cur.company) cur.company = cur.head; if (!cur.stage) cur.stage = hs; items.push(cur); } cur = null; }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (/^Customers Report\s+—/.test(line)) { saw = true; continue; }
      if ((m = line.match(/^—\s+(.+?)\s+\(\d+\)\s*$/))) { flush(); hs = m[1] === 'No stage' ? '' : stgF(m[1]); continue; }
      if ((m = line.match(/^\d+\.\s+(.*)$/))) { flush(); cur = { head: m[1].trim(), first: '', last: '', company: '', phones: [], emails: [], title: '', owner: '', source: '', type: '', status: '', stage: '', address: '', city: '', country: '', website: '', tags: [], fu: '', desc: '', created: 0 }; continue; }
      if (cur && (m = line.match(/^\s*•\s+(Name|Company|Number|Extra numbers|Email|Extra emails|Job title|Owner|Source|Type|Status|Deal stage|Address|City|Country|Website|Tags|Next follow-up|Description):\s?(.*)$/))) {
        var k = m[1], v = m[2].trim();
        if (k === 'Name') { var p = v.split(/\s+/); cur.first = p.shift() || ''; cur.last = p.join(' '); }
        else if (k === 'Company') cur.company = v;
        else if (k === 'Number') cur.phones.unshift(v);
        else if (k === 'Extra numbers') cur.phones = cur.phones.concat(splitL(v));
        else if (k === 'Email') cur.emails.unshift(v);
        else if (k === 'Extra emails') cur.emails = cur.emails.concat(splitL(v));
        else if (k === 'Job title') cur.title = v;
        else if (k === 'Deal stage') cur.stage = stgF(v);
        else if (k === 'Tags') cur.tags = splitL(v);
        else if (k === 'Next follow-up') cur.fu = normD(v);
        else if (k === 'Description') cur.desc = v;
        else cur[{ Owner: 'owner', Source: 'source', Type: 'type', Status: 'status', Address: 'address', City: 'city', Country: 'country', Website: 'website' }[k]] = v;
      }
    }
    flush();
    if (!saw) return toast('That doesn’t look like a customers report from this page');
    if (!items.length) return toast('No customers found in that report');
    addCustomers(items, 0);
  }
  async function importAny(f) {
    var n = (f.name || '').toLowerCase();
    if (/\.xlsx$/.test(n) || /spreadsheetml/.test(f.type || '')) {
      var rows; try { rows = await cx().readXlsx(await f.arrayBuffer()); } catch (e) { return toast('Couldn’t read that file. Use an Excel file exported from this page.'); }
      return importRows(rows);
    }
    var text; try { text = await f.text(); } catch (e) { return toast('Couldn’t read that file'); }
    if (/\.html?$/.test(n) || /^\s*<(!doctype|html)/i.test(text)) {
      var pre = new DOMParser().parseFromString(text, 'text/html').querySelector('pre');
      if (!pre) return toast('No report found in that HTML. Use a file from Download Report.');
      text = pre.textContent;
    }
    importReportText(text);
  }

  function pasteReport() {
    modal('Paste report to import', [['text', 'Paste the text copied from a Customers report (the Copy button). Customers already here are skipped.', 'ta']], {}, function (o) {
      var t = String(o.text || '').replace(/\r/g, '').replace(/ /g, ' ').split('\n').map(function (l) { return l.trim(); }).join('\n');
      if (!t.trim()) { toast('Paste a report first'); return false; }
      if (!/^Customers Report\s+—/m.test(t)) { toast('That doesn’t look like a customers report from this page'); return false; }
      importReportText(t);
    });
    var ov = $('crmView').lastElementChild, b = ov && ov.querySelector('.cb.p'), ta = ov && ov.querySelector('textarea');
    if (b) b.textContent = 'Import';
    if (ta) { ta.style.minHeight = '260px'; ta.style.fontFamily = 'ui-monospace,Menlo,Consolas,monospace'; ta.placeholder = 'Customers Report — …'; ta.focus(); }
  }

  function vImport() {
    var g = unlinked(), ks = Object.keys(g), h = '<div class="cm-bar"><button class="cb" data-a="back">← Back</button><b>Import contacts from existing deals</b></div><p class="cm-sub">Deals that match no contact are grouped by phone number. Nothing is created until you confirm. Deals are never copied — contacts only link to them.</p>';
    if (!ks.length) return h + '<div class="cm-card">Every deal is already linked to a contact.</div>';
    h += '<button class="cb p" data-a="mkall" style="margin-bottom:10px">Create all ' + ks.length + ' contacts</button>';
    return h + ks.map(function (k) { var d = g[k]; return '<div class="cm-row"><div><b>' + esc(d[0].deal) + '</b><div class="cm-sub">' + esc([d[0].number].concat(d[0].phones || []).filter(Boolean).join(' / ')) + ' · ' + d.length + ' deal' + (d.length > 1 ? 's' : '') + '</div></div><button class="cb" data-a="mk" data-k="' + esc(k) + '">Create contact</button></div>'; }).join('');
  }
  function vDups() {
    var cs = DB.all('contacts').filter(function (c) { return !c.archived; }), pairs = [];
    cs.forEach(function (a, i) { cs.slice(i + 1).forEach(function (b) {
      var id = [a.id, b.id].sort().join('|'); if (D.ignored.indexOf(id) >= 0) return;
      var why = keys(a).some(function (k) { return keys(b).indexOf(k) >= 0; }) ? 'same phone' : (a.emails || []).some(function (e) { return (b.emails || []).map(function (x) { return x.toLowerCase(); }).indexOf(e.toLowerCase()) >= 0; }) ? 'same email' : (keys(a).some(function (k) { return k.length >= 7 && keys(b).some(function (j) { return j.slice(-7) === k.slice(-7); }); }) ? 'similar phone' : (nmk(a.company) && nmk(a.company) === nmk(b.company) ? 'same name' : ''));
      if (why) pairs.push([a, b, why, id]);
    }); });
    var h = '<div class="cm-bar"><button class="cb" data-a="back">← Back</button><b>Review possible duplicates</b></div><p class="cm-sub">Shared phone numbers are only suggestions. You decide whether two records are the same person.</p>';
    if (!pairs.length) return h + '<div class="cm-card">No possible duplicates found.</div>';
    return h + pairs.map(function (p) { return '<div class="cm-card"><span class="cm-pill r">' + p[2] + '</span><div class="cm-row"><div><b>' + esc(name(p[0])) + '</b><div class="cm-sub">' + esc((p[0].phones || []).join(', ')) + ' · ' + dealsOf(p[0]).length + ' deals</div></div><button class="cb" data-a="merge" data-k="' + p[0].id + '" data-d="' + p[1].id + '">Keep this, merge other into it</button></div>' +
      '<div class="cm-row"><div><b>' + esc(name(p[1])) + '</b><div class="cm-sub">' + esc((p[1].phones || []).join(', ')) + ' · ' + dealsOf(p[1]).length + ' deals</div></div><button class="cb" data-a="merge" data-k="' + p[1].id + '" data-d="' + p[0].id + '">Keep this, merge other into it</button></div><button class="cb" data-a="ign" data-id="' + p[3] + '">Not the same person</button></div>'; }).join('');
  }
  function vProfile(c) {
    var ds = dealsOf(c), tasks = DB.all('tasks').filter(function (t) { return t.contactId === c.id; }), pt = V.pt, tl = timeline(c);
    var tot = ds.reduce(function (s, d) { return s + val(d); }, 0), ot = tasks.filter(open), nx = ot.filter(function (t) { return t.due; }).sort(function (a, b) { return (a.due + (a.time || '')).localeCompare(b.due + (b.time || '')); })[0], li = lastInter(c);
    var h = '<div class="cm-bar"><button class="cb" data-a="back">← Contacts</button><button class="cb" data-a="edit">Edit</button>' + (c.archived ? '<button class="cb" data-a="restore">Restore</button>' : '<button class="cb d" data-a="archive">Archive</button>') + '</div>' +
      '<div class="cm-card"><h2 style="margin:0">' + esc(name(c)) + (c.archived ? ' <span class="cm-pill r">Archived</span>' : '') + '</h2><div class="cm-sub">' + esc([c.title, c.company].filter(Boolean).join(' · ')) + '</div><div style="margin-top:8px">' +
      (c.phones || []).map(function (p, i) { return '<span class="cm-pill">' + esc(p) + (i ? '' : ' ★') + '</span>'; }).join('') + (c.emails || []).map(function (e) { return '<span class="cm-pill">' + esc(e) + '</span>'; }).join('') + (c.tags || []).map(function (t) { return '<span class="cm-pill g">#' + esc(t) + '</span>'; }).join('') + '</div></div>' +
      '<div class="cm-tabs">' + [['overview', 'Overview'], ['deals', 'Deals (' + ds.length + ')'], ['acts', 'Activities'], ['notes', 'Notes'], ['tasks', 'Tasks (' + ot.length + ')'], ['info', 'Information']].map(function (t) { return '<button class="cb' + (pt === t[0] ? ' on' : '') + '" data-a="pt" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (pt === 'overview') {
      h += '<div class="cm-grid"><div class="cm-stat"><b>' + ds.length + '</b><span>Total deals</span></div><div class="cm-stat"><b>' + ds.length + '</b><span>Won deals</span></div><div class="cm-stat"><b>' + money(tot) + '</b><span>Total deal value</span></div><div class="cm-stat"><b>' + ot.length + '</b><span>Open tasks</span></div><div class="cm-stat"><b>' + ot.filter(overdue).length + '</b><span>Overdue</span></div></div>' +
        '<div class="cm-card" style="margin-top:12px"><div class="cm-row"><span>Deal stage</span><b>' + esc(c.stage || '—') + '</b></div><div class="cm-row"><span>Last contacted (last task added)</span><b>' + (lastTask(c) ? fd(lastTask(c)) : '—') + '</b></div><div class="cm-row"><span>Last interaction</span><b>' + (li ? fd(li) : '—') + '</b></div><div class="cm-row"><span>Next scheduled activity</span><b>' + (nx ? esc(nx.title) + ' · ' + nx.due : '—') + '</b></div><div class="cm-row"><span>Next follow-up date</span><b>' + esc(c.nextFollowUp || '—') + '</b></div>' + (function () { var n = latestNote(c); return n ? '<div class="cm-row"><span>Latest Day End note</span><b class="cm-lnb">' + esc(n.notes) + '</b></div>' : ''; })() + '</div><h3>Recent timeline</h3>' + tlHtml(tl.slice(0, 6));
    } else if (pt === 'deals') {
      h += '<div class="cm-bar"><button class="cb" data-a="gdeals">Open Won Deals</button></div>' + (ds.length ? ds.map(function (d) { return '<div class="cm-row"><div><b>' + esc(d.deal) + '</b><div class="cm-sub">' + esc([d.number].concat(d.phones || []).filter(Boolean).join(' / ')) + (d.plan ? ' · ' + esc(d.plan + (d.billing ? ' (' + d.billing + ')' : '')) : '') + (d.regs ? ' · ' + esc(d.regs) + ' extra register' + (+d.regs === 1 ? '' : 's') : '') + (d.email ? ' · ' + esc(d.email) : '') + ' · ' + fd(d.ts) + '</div>' + (d.notes ? '<div class="cm-sub">' + esc(d.notes) + '</div>' : '') + '</div><div><span class="cm-pill g">Closed Won All</span><div style="text-align:right">' + (d.price ? '$' + esc(d.price) : '') + (d.mvr ? '<div class="cm-sub">' + esc(d.mvr) + ' MVR</div>' : '') + '</div></div></div>'; }).join('') : '<p class="cm-sub">No deals are linked to this contact’s phone numbers or emails.</p>');
    } else if (pt === 'acts') {
      h += '<div class="cm-bar"><button class="cb p" data-a="addact">+ Log interaction</button></div>' + tlHtml(tl);
    } else if (pt === 'notes') {
      var ns = DB.all('notes').filter(function (n) { return n.contactId === c.id; }).sort(function (a, b) { return b.created - a.created; });
      h += '<div class="cm-bar"><button class="cb p" data-a="addnote">+ Add note</button></div>' + (ns.map(function (n) { return '<div class="cm-card"><div class="cm-row" style="border:0;padding:0"><b>' + esc(n.title || 'Note') + '</b><span><button class="cb" data-a="editnote" data-id="' + n.id + '">Edit</button> <button class="cb d" data-a="delnote" data-id="' + n.id + '">Delete</button></span></div><div class="cm-sub">' + fd(n.created) + (n.modified > n.created + 1000 ? ' · edited ' + fd(n.modified) : '') + '</div><p style="white-space:pre-wrap">' + esc(n.content) + '</p></div>'; }).join('') || '<p class="cm-sub">No notes yet. Each note is its own record.</p>');
      var dn = dayNotesOf(c);
      h += '<h3>From Day End tasks</h3><p class="cm-sub">Read-only. These come from this contact\'s Day End tasks; edit them in the Day End Report.</p>' + (dn.map(function (r) { return '<div class="cm-card"><div class="cm-row" style="border:0;padding:0"><b>' + esc((r.st || 'No stage') + (r.deal ? ' · ' + r.deal : '')) + '</b><span class="cm-pill">Day End</span></div><div class="cm-sub">' + fd(r.ts) + '</div><p style="white-space:pre-wrap">' + (r.notes ? esc(r.notes) : '<span class="cm-sub">No note on this task.</span>') + '</p></div>'; }).join('') || '<p class="cm-sub">No Day End tasks for this contact yet.</p>');
    } else if (pt === 'tasks') {
      h += '<div class="cm-bar"><button class="cb p" data-a="addtask">+ Add task</button></div>' + (tasks.sort(function (a, b) { return (open(b) - open(a)) || String(a.due || '9').localeCompare(String(b.due || '9')); }).map(function (t) { return '<div class="cm-row"><div><b>' + esc(t.title) + '</b> ' + (overdue(t) ? '<span class="cm-pill r">Overdue</span>' : t.status === 'Completed' ? '<span class="cm-pill g">Completed</span>' : '<span class="cm-pill">' + esc(t.status) + '</span>') + '<div class="cm-sub">' + esc(t.type) + ' · ' + esc(t.priority) + ' priority' + (t.due ? ' · due ' + t.due + ' ' + (t.time || '') : '') + '</div>' + (t.outcome ? '<div class="cm-sub">Outcome: ' + esc(t.outcome) + '</div>' : '') + '</div><span>' + (open(t) ? '<button class="cb p" data-a="done" data-id="' + t.id + '">Complete</button> ' : '') + '<button class="cb" data-a="edittask" data-id="' + t.id + '">Edit / reschedule</button></span></div>'; }).join('') || '<p class="cm-sub">No tasks yet.</p>');
    } else {
      var f = [['Owner', c.owner], ['Source', c.source], ['Type', c.type], ['Deal stage', c.stage], ['Address', c.address], ['City', c.city], ['Country', c.country], ['Website', c.website], ['Created', fd(c.created)], ['Last modified', fd(c.modified)], ['Last contacted', c.lastContacted ? fd(c.lastContacted) : '—'], ['Next follow-up', c.nextFollowUp], ['Description', c.desc]];
      h += '<div class="cm-card">' + f.map(function (x) { return '<div class="cm-row"><span class="cm-sub">' + x[0] + '</span><span>' + esc(x[1] || '—') + '</span></div>'; }).join('') + '<div class="cm-row"><span class="cm-sub">Phones</span><span>' + (c.phones || []).map(function (p, i) { return esc(p) + (i ? ' <button class="cb" data-a="prim" data-i="' + i + '">Make primary</button>' : ' ★ primary') ; }).join('<br>') + '</span></div></div>';
    }
    return h;
  }
  function tlHtml(tl) { return tl.length ? '<div class="cm-tl">' + tl.map(function (x) { return '<div><b>' + esc(x.t) + '</b> <span class="cm-pill">' + esc(x.k) + '</span><div class="cm-sub">' + fd(x.ts) + '</div>' + (x.d ? '<div style="white-space:pre-wrap">' + esc(x.d) + '</div>' : '') + (x.o ? '<div class="cm-sub">Outcome: ' + esc(x.o) + '</div>' : '') + '</div>'; }).join('') + '</div>' : '<p class="cm-sub">Nothing recorded yet.</p>'; }

  document.addEventListener('hubsort', function (e) { if (e.detail && e.detail.sec === 'contacts') { try { render(); } catch (x) {} } });
  function render() {
    var m = $('crmMain'), c = V.c && DB.get('contacts', V.c);
    m.innerHTML = V.mode === 'imp' ? vImport() : V.mode === 'dups' ? vDups() : c ? vProfile(c) : vList();
    if ($('crmBody')) renderBody();
    var q = $('crmQ'); if (q && V.focusQ) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } V.focusQ = false;
  }
  function mkContact(group) {
    var d = group[0], ph = [], em = [];
    group.forEach(function (x) { [x.number].concat(x.phones || []).filter(Boolean).forEach(function (p) { if (ph.map(pk).indexOf(pk(p)) < 0) ph.push(p); }); if (x.email && em.indexOf(x.email) < 0) em.push(x.email); });
    return DB.put('contacts', { id: uid('c'), created: Date.now(), phones: ph, emails: em, company: d.deal || '', first: '', last: '', type: 'Customer', status: 'Active', source: 'Existing deal', tags: [] });
  }
  function nowLocal() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); }
  var TF = [['title', 'Task title'], ['type', 'Type', 'sel', TTYPES], ['due', 'Due date', 'date'], ['time', 'Due time', 'time'], ['priority', 'Priority', 'sel', ['Medium', 'High', 'Low']], ['status', 'Status', 'sel', TSTAT], ['assignee', 'Assigned user'], ['desc', 'Description', 'ta']];

  function click(e) {
    var b = e.target.closest('[data-a]'); if (!b || e.target.closest('select')) return; var a = b.dataset.a, id = b.dataset.id, c = V.c && DB.get('contacts', V.c);
    if (a === 'open') { V.c = id; V.pt = 'overview'; V.mode = 'list'; }
    else if (a === 'back') { V.c = null; V.mode = 'list'; }
    else if (a === 'view') { V.view = b.dataset.v; saveView(); }
    else if (a === 'clr') { V.f = {}; V.q = ''; }
    else if (a === 'impf') return $('crmFile').click();
    else if (a === 'impp') return pasteReport();
    else if (a === 'xl') return exportXlsx();
    else if (a === 'rep') return downloadReport();
    else if (a === 'cp') return copyReport();
    else if (a === 'new') return editContact();
    else if (a === 'edit') return editContact(V.c);
    else if (a === 'arch') { V.arch = b.checked; }
    else if (a === 'imp' || a === 'dups') V.mode = a;
    else if (a === 'mk') { var g = unlinked()[b.dataset.k]; if (g) mkContact(g); }
    else if (a === 'mkall') { var u = unlinked(); Object.keys(u).forEach(function (k) { mkContact(u[k]); }); }
    else if (a === 'ign') { D.ignored.push(id); DB.flush(); }
    else if (a === 'merge') { mergeInto(b.dataset.k, b.dataset.d); }
    else if (a === 'pt') V.pt = b.dataset.t;
    else if (a === 'archive') { if (confirm('Archive this contact? It can be restored later.')) { c.archived = true; DB.put('contacts', c); V.c = null; } }
    else if (a === 'restore') { c.archived = false; DB.put('contacts', c); }
    else if (a === 'gdeals') return window.hubShow('deals');
    else if (a === 'prim') { var i = +b.dataset.i, p = c.phones.splice(i, 1)[0]; c.phones.unshift(p); DB.put('contacts', c); }
    else if (a === 'addnote' || a === 'editnote') { var n = id ? DB.get('notes', id) : null; return modal(n ? 'Edit note' : 'Add note', [['title', 'Title'], ['content', 'Content', 'ta'], ['tags', 'Tags']], n || {}, function (o) { if (!o.content) return false; DB.put('notes', Object.assign(n || { id: uid('n'), created: Date.now(), contactId: V.c, author: 'You' }, o)); }); }
    else if (a === 'delnote') { if (confirm('Delete this note?')) DB.del('notes', id); }
    else if (a === 'addact') return modal('Log interaction', [['type', 'Type', 'sel', TYPES], ['title', 'Title'], ['when', 'Date and time', 'datetime-local'], ['outcome', 'Outcome'], ['desc', 'Description', 'ta']], { when: nowLocal() }, function (o) {
      if (!o.title) return false; var ts = o.when ? new Date(o.when).getTime() : Date.now();
      DB.put('acts', { id: uid('a'), type: o.type, title: o.title, desc: o.desc, outcome: o.outcome, ts: ts, contactIds: [V.c] }); if (ts > (c.lastContacted || 0)) { c.lastContacted = ts; DB.put('contacts', c); } });
    else if (a === 'addtask' || a === 'edittask') { var t = id ? DB.get('tasks', id) : null; return modal(t ? 'Edit / reschedule task' : 'Add task', TF, t || { status: 'Not started', priority: 'Medium', type: 'Follow-up' }, function (o) { if (!o.title) return false; DB.put('tasks', Object.assign(t || { id: uid('t'), created: Date.now(), contactId: V.c }, o)); }); }
    else if (a === 'done') { var tk = DB.get('tasks', id); return modal('Complete task', [['outcome', 'Outcome'], ['completionNotes', 'Completion notes', 'ta']], {}, function (o) { tk.status = 'Completed'; tk.completedAt = Date.now(); tk.outcome = o.outcome; tk.completionNotes = o.completionNotes; DB.put('tasks', tk); var cc = DB.get('contacts', tk.contactId); if (cc) { cc.lastContacted = tk.completedAt; DB.put('contacts', cc); } }); }
    render();
  }
  function init() {
    var s = document.createElement('style'); s.textContent = CRM_CSS + CRM_CSS2; document.head.appendChild(s);
    try { syncCustomers(); } catch (e) {}
    var v = $('crmView'); v.innerHTML = '<div id="crmMain"></div><input type="file" id="crmFile" accept=".xlsx,.html,.htm,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/html,text/plain" style="display:none">'; v.addEventListener('click', click);
    v.addEventListener('input', function (e) { if (e.target.id === 'crmQ') { V.q = e.target.value; renderBody(); } });
    $('crmFile').addEventListener('change', function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) importAny(f); });
    v.addEventListener('change', function (e) {
      var t = e.target, d = t.dataset || {};
      if (t.id === 'crmXs') V.xs = t.value;
      else if (d.f) { if (d.f === 'grp') { V.grp = t.value; saveView(); } else V.f[d.f] = t.value; renderBody(); }
      else if (d.mv) { var c = DB.get('contacts', d.mv); if (c && t.value) { setGroup(c, t.value); DB.put('contacts', c); renderBody(); } }
    });
    var dragId = null;
    v.addEventListener('dragstart', function (e) { var t = e.target.closest && e.target.closest('.cm-pc'); if (!t) return; dragId = t.dataset.id; t.classList.add('drag'); try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
    v.addEventListener('dragend', function () { dragId = null; Array.prototype.forEach.call(v.querySelectorAll('.drag,.over'), function (n) { n.classList.remove('drag', 'over'); }); });
    v.addEventListener('dragover', function (e) {
      var col = e.target.closest && e.target.closest('.cm-col[data-drop]');
      Array.prototype.forEach.call(v.querySelectorAll('.cm-col.over'), function (n) { if (n !== col) n.classList.remove('over'); });
      if (col && dragId) { e.preventDefault(); col.classList.add('over'); }
    });
    v.addEventListener('drop', function (e) {
      var col = e.target.closest && e.target.closest('.cm-col[data-drop]'); if (!col || !dragId) return; e.preventDefault();
      var c = DB.get('contacts', dragId); dragId = null;
      if (c && c[V.grp] !== col.dataset.col) { setGroup(c, col.dataset.col); DB.put('contacts', c); }
      renderBody();
    });
    window.hubCRM = { sync: function () { try { syncCustomers(); } catch (e) {} }, open: function (id) { if (!DB.get('contacts', id)) return false; window.hubShow('crm'); V.c = id; V.pt = 'overview'; V.mode = 'list'; render(); return true; }, current: function () { return V.c; }, openOld: function (id) { if (!DB.get('contacts', id)) return false; window.hubShow('crm'); V.c = id; V.pt = 'overview'; V.mode = 'list'; render(); return true; },
      record: function (id) { var c = DB.get('contacts', id); if (!c) return null; return { c: c, tl: timeline(c), tasks: DB.all('tasks').filter(function (t) { return t.contactId === id; }), deals: (function () { try { return dealsOf(c); } catch (e) { return []; } })() }; },
      addNote: function (id, text) { DB.put('notes', { id: uid('n'), created: Date.now(), contactId: id, author: 'You', title: '', content: String(text) }); render(); },
      addTask: function (id, title, due) { DB.put('tasks', { id: uid('t'), created: Date.now(), contactId: id, title: String(title), due: due || '', status: 'Not started', priority: 'Medium', type: 'Follow-up' }); render(); },
      completeTask: function (tid) { var t = DB.get('tasks', tid); if (!t) return; t.status = 'Completed'; t.completedAt = Date.now(); DB.put('tasks', t); render(); }, all: function () { return DB.all('contacts').filter(function (c) { return !c.archived; }); }, get: function (id) { return DB.get('contacts', id); }, update: function (id, patch) { var c = DB.get('contacts', id); if (!c) return false; Object.keys(patch || {}).forEach(function (k) { c[k] = patch[k]; }); DB.put('contacts', c); return true; }, archive: function (ids, on) { var n = 0; (ids || []).forEach(function (i) { var c = DB.get('contacts', i); if (c) { c.archived = on !== false; DB.put('contacts', c); n++; } }); render(); return n; }, create: function (r) { var c = { id: uid('c'), created: Date.now(), phones: r.number ? [r.number] : [], emails: r.email ? [r.email] : [], company: r.name || '', first: '', last: '', type: r.type || 'Customer', status: r.status || 'Active', source: r.source || 'Manual', tags: r.tags || [], dealIds: [] }; if (r.first) c.first = r.first; if (r.last) c.last = r.last; DB.put('contacts', c); if (!r.quiet) render(); return c.id; }, remove: function (ids) { var n = 0; (ids || []).forEach(function (i) { if (DB.get('contacts', i)) { try { DB.del ? DB.del('contacts', i) : DB.remove('contacts', i); n++; } catch (e) {} } }); render(); return n; }, name: name, sync: function () { try { return syncCustomers(); } catch (e) { return null; } }, render: function () { render(); } };
    var orig = window.hubShow;
    window.hubCRMStages = function () { return STAGES.slice(); };   // read-only, used to keep the Deals pipeline identical
    window.hubShow = function (w) {
      if (w === 'crm') w = 'dealboard';   // Round 47: the Contacts page was removed
      if (w === 'crm') {
        try { syncNow(current); } catch (e) {}
        try { var sr = syncCustomers(); if (sr.made) toast(sr.made + ' new customer' + (sr.made === 1 ? '' : 's') + ' added from tasks'); } catch (e) {}
        $('fDay').style.display = 'none'; $('fDeals').style.display = 'none'; v.style.display = 'block'; current = 'crm';
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('active', t.dataset.t === 'crm'); });
        V.mode = 'list'; V.c = null; render(); return;
      }
      v.style.display = 'none'; var ret = orig.apply(this, arguments); try { syncCustomers(); } catch (e) {} return ret;
    };
  }
  var CRM_CSS = "  /* ===== Customers (CRM) ===== */\n  #crmView{position:absolute;top:0;left:0;right:0;bottom:0;overflow:auto;display:none;background:var(--bg);color:var(--text);padding:16px 18px 40px}\n  #crmView *{box-sizing:border-box}\n  .cm-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}\n  .cm-bar input[type=search],.cm input,.cm select,.cm textarea{background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:9px;padding:8px 10px;font:inherit;font-size:.85rem;width:100%}\n  .cm-bar input[type=search]{flex:1 1 220px;width:auto}\n  .cm textarea{min-height:64px}\n  .cb{border:1px solid var(--border);background:transparent;color:var(--text2);padding:7px 13px;border-radius:999px;font:600 .78rem inherit;font-family:inherit;cursor:pointer}\n  .cb:hover{color:var(--text);border-color:var(--accent)}\n  .cb.p{background:linear-gradient(120deg,var(--accent),rgba(var(--accent-rgb),.6));color:var(--on-t,#fff);border-color:transparent}\n  .cb.d:hover{color:#f87171;border-color:#f87171}\n  .cm-card{background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:14px;margin-bottom:12px}\n  .cm-tbl{width:100%;border-collapse:collapse;font-size:.83rem}\n  .cm-tbl th{text-align:left;font-size:.66rem;text-transform:uppercase;letter-spacing:.08em;color:var(--text2);padding:8px;border-bottom:1px solid var(--border)}\n  .cm-tbl td{padding:10px 8px;border-bottom:1px solid var(--border);vertical-align:top}\n  .cm-tbl tr[data-a=open]{cursor:pointer}.cm-tbl tr[data-a=open]:hover{background:rgba(var(--accent-rgb),.07)}\n  .cm-sub{color:var(--text2);font-size:.75rem}\n  .cm-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}\n  .cm-tabs .cb.on{background:rgba(var(--accent-rgb),.18);color:var(--accent);border-color:var(--accent)}\n  .cm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}\n  .cm-stat{background:var(--bar);border:1px solid var(--border);border-radius:12px;padding:10px 12px}\n  .cm-stat b{display:block;font-size:1.2rem}.cm-stat span{font-size:.68rem;color:var(--text2);text-transform:uppercase;letter-spacing:.06em}\n  .cm-pill{display:inline-block;font-size:.68rem;padding:2px 9px;border-radius:999px;background:rgba(var(--accent-rgb),.16);color:var(--accent);margin:0 4px 3px 0}\n  .cm-pill.r{background:rgba(248,113,113,.18);color:#f87171}.cm-pill.g{background:rgba(74,222,128,.16);color:#4ade80}\n  .cm-tl{border-left:2px solid var(--border);margin-left:8px;padding-left:16px}\n  .cm-tl>div{position:relative;margin-bottom:14px}.cm-tl>div:before{content:'';position:absolute;left:-22px;top:5px;width:10px;height:10px;border-radius:50%;background:var(--accent)}\n  .cm-row{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--border)}\n  .cm-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:50;display:flex;align-items:center;justify-content:center;padding:14px}\n  .cm{background:var(--bar);border:1px solid var(--border);border-radius:16px;padding:18px;width:min(560px,100%);max-height:90vh;overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:10px}\n  .cm h3{grid-column:1/-1;margin:0 0 4px}.cm label{font-size:.68rem;color:var(--text2);text-transform:uppercase;letter-spacing:.06em;display:flex;flex-direction:column;gap:4px}\n  .cm label:has(textarea){grid-column:1/-1}.cm-a{grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px}\n  @media(max-width:640px){.cm{grid-template-columns:1fr}.cm-tbl .hm{display:none}#crmView{padding:12px 10px 40px}}\n";
  var CRM_CSS2 = ".cm-filt{gap:6px}.cm-bar select{background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:999px;padding:6px 10px;font-family:inherit;font-size:.75rem;font-weight:600;max-width:100%}.cm-bar select:hover,.cm-bar select:focus{border-color:var(--accent);outline:0}.cm-seg{display:inline-flex;border:1px solid var(--border);border-radius:999px;overflow:hidden}.cm-seg .cb{border:0;border-radius:0}.cm-seg .cb.on{background:rgba(var(--accent-rgb),.18);color:var(--accent)}.cm-tools{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}.cm-board{display:flex;gap:12px;overflow-x:auto;align-items:flex-start;padding-bottom:10px;position:relative}.cm-col.cm-ec{flex:0 0 132px;min-width:132px}.cm-col.cm-ec .cm-empty{display:none}.cm-col{flex:1 0 250px;max-width:340px;min-width:250px;background:var(--bar);border:1px solid var(--border);border-radius:14px;padding:10px}.cm-col.over{border-color:var(--accent);background:rgba(var(--accent-rgb),.08)}.cm-colh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}.cm-cards{display:flex;flex-direction:column;gap:8px;min-height:40px}.cm-pc{background:var(--bg);border:1px solid var(--border);border-radius:11px;padding:10px;cursor:pointer;font-size:.83rem}.cm-pc:hover{border-color:var(--accent)}.cm-pc[draggable=true]{cursor:grab}.cm-pc.drag{opacity:.45}.cm-pc select{margin-top:8px;width:100%;font-size:.7rem;padding:4px 8px;background:var(--bar);color:var(--text);border:1px solid var(--border);border-radius:8px;font-family:inherit}.cm-pcm{margin-top:6px}.cm-empty{padding:10px;text-align:center}.cm-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:var(--bar);color:var(--text);border:1px solid var(--accent);border-radius:999px;padding:9px 18px;font-size:.82rem;z-index:60;box-shadow:0 6px 24px rgba(0,0,0,.4);max-width:90vw}@media(max-width:640px){.cm-tools{margin-left:0}}#crmView:has(#crmBody>.cm-board){padding-bottom:0}#crmView:has(#crmBody>.cm-board) #crmMain{height:100%;display:flex;flex-direction:column}#crmView:has(#crmBody>.cm-board) #crmMain>:not(#crmBody){flex:0 0 auto}#crmView:has(#crmBody>.cm-board) #crmBody{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}#crmView:has(#crmBody>.cm-board) .cm-board{flex:1 1 auto;min-height:240px;overflow-x:auto;overflow-y:hidden;align-items:stretch}#crmView:has(#crmBody>.cm-board) .cm-col{display:flex;flex-direction:column;min-height:0}#crmView:has(#crmBody>.cm-board) .cm-colh{flex:0 0 auto}#crmView:has(#crmBody>.cm-board) .cm-cards{flex:1 1 auto;min-height:0;overflow-y:auto}";
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

