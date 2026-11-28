// Round 47: privacy layer – no phone numbers, no emails, no contacts are stored. Same script in the hub and both frames.
(function () {
  'use strict';
  if (window.hubPrivacy) return;
  var W = window, LS = null; try { LS = W.localStorage; } catch (e) {}
  var RAW_SET = null, RAW_GET = null; try { RAW_SET = W.Storage.prototype.setItem; RAW_GET = W.Storage.prototype.getItem; } catch (e) {}
  var CK = 'hub_priv_v1', DONE = 'hub_priv_done_v1', NOTE = 'hub_priv_note_v1', VER = '48';

  // ---------- settings (device level, tiny) ----------
  function cfg() { var o = {}; try { o = JSON.parse(RAW_GET.call(LS, CK)) || {}; } catch (e) {} return { block: o.block !== false, linkInReport: o.linkInReport === true }; }

  // ---------- detection ----------
  var URL_RX = /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+/gi;
  var EMAIL_RX = /[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(?:\.[A-Za-z0-9\-]+)+/g;
  var RUN_RX = /\+?\(?\d[\d  ().\-\/]{4,}\d/g;
  var DATE_RX = /^\(?\d{4}[-./]\d{1,2}[-./]\d{1,2}$|^\d{1,2}[-./]\d{1,2}[-./]\d{2,4}$/;
  function maskUrls(s, bag) { return String(s).replace(URL_RX, function (m) { bag.push(m); return '\u0001' + (bag.length - 1) + '\u0002'; }); }
  function unmask(s, bag) { return s.replace(/\u0001(\d+)\u0002/g, function (_, i) { return bag[+i] || ''; }); }
  function isPhoneRun(run, before) {
    var t = run.replace(/[\s ]+$/g, ''), d = t.replace(/\D/g, '').length;
    if (d < 7 || d > 15) return false;
    if (DATE_RX.test(t)) return false;
    var pc = before.slice(-1);
    if (/[A-Za-z_#]/.test(pc)) return false;                                // id such as INV2026…, d_1732…
    if (/[A-Za-z][\-_#:]$/.test(before.slice(-2))) return false;             // INV-2026-000123
    if (/\d[.,]$/.test(before.slice(-2))) return false;                      // part of 12,500,000 or 1.234567
    var groups = t.replace(/[()+]/g, '').split(/[\s .\-\/]+/).filter(Boolean);
    if (groups.length > 5) return false;
    if (groups.length > 1) { for (var i = 1; i < groups.length; i++) if (groups[i].length < 3 && !(i === 1 && groups[0].length >= 3)) return false; }
    if (/^\d+[.\/]\d{1,2}$/.test(t)) return false;                           // 1250.50
    return true;
  }
  function tidy(s) {
    return s.replace(/\(\s*\)/g, '').replace(/\s*[\/|&]\s*(?=[\/|&:;,]|\s*$)/g, ' ').replace(/([:;,])\s*(?=[:;,])/g, '').replace(/[  ]{2,}/g, ' ')
      .replace(/^[\s:;,\/|&\-]+/, '').replace(/[\s:;,\/|&\-]+$/, '').replace(/\s+([,;:.])/g, '$1');
  }
  // returns { s: cleaned text, n: how many phone numbers / emails were cut out }
  function stripText(text) {
    var src = String(text == null ? '' : text); if (!src) return { s: src, n: 0 };
    if (src.length < 5) return { s: src, n: 0 };
    var bag = [], t = maskUrls(src, bag), n = 0;
    if (t.indexOf('@') >= 0) t = t.replace(EMAIL_RX, function () { n++; return ''; });
    t = t.replace(RUN_RX, function (m, off, all) { if (isPhoneRun(m, all.slice(Math.max(0, off - 2), off))) { n++; return ''; } return m; });
    if (!n) return { s: src, n: 0 };
    return { s: tidy(unmask(t, bag)), n: n };
  }
  function cleanText(s) { return stripText(s).s; }
  function hasPII(s) { return stripText(s).n > 0; }
  // the HubSpot-link box keeps ONLY a link
  function firstUrl(s) { s = String(s == null ? '' : s); var m = s.match(URL_RX); return m ? m[0].replace(/[.,;]+$/, '') : ''; }
  function cleanLink(s) { return firstUrl(s); }
  function isLink(s) { return /^(?:https?:\/\/|www\.)\S+$/i.test(String(s || '').trim()); }
  function openUrl(s) { var u = firstUrl(s); if (!u) return ''; return /^https?:\/\//i.test(u) ? u : 'https://' + u; }

  // ---------- structured clean ----------
  var DROP = { phones: 1, phone: 1, mobile: 1, tel: 1, telephone: 1, email: 1, emails: 1, whatsappNumber: 1, waNumber: 1 };
  var SKIP = /^(id|key|sig|uid|uuid|day|date|hk|at|ts|created|updated|modified|due|time|stage|pipeline|kind|type|status|src|color|icon|ver|v|rule|ruleId|name_id|dealKey|to|from|ref)$/i;
  var DEALKEY_RX = /(^|[^\d])(\d{7,})\|/g;
  var STATS = null;
  function bump(area, n) { if (!STATS || !n) return; STATS[area] = (STATS[area] || 0) + n; }
  function cleanVal(v, area, k, depth) {
    if (v == null || depth > 12) return v;
    var t = typeof v;
    if (t === 'string') {
      if (k && SKIP.test(k)) return v;
      if (v.length > 20 && (v.charAt(0) === '{' || v.charAt(0) === '[')) { try { var o = JSON.parse(v), r = cleanVal(o, area, '', depth + 1); return JSON.stringify(r); } catch (e) {} }
      if (isLink(v)) return v;
      var r2 = stripText(v); if (r2.n) bump(area, r2.n); return r2.s;
    }
    if (t !== 'object') return v;
    if (Array.isArray(v)) { var a = []; for (var i = 0; i < v.length; i++) a.push(cleanVal(v[i], area, k, depth + 1)); return a; }
    var out = {};
    Object.keys(v).forEach(function (key) {
      if (DROP[key]) { if (v[key] && (!Array.isArray(v[key]) || v[key].length)) bump(area, Array.isArray(v[key]) ? v[key].length : 1); return; }
      if (key === 'number') { var u = firstUrl(v[key]); if (v[key] && !u) bump(area, 1); out[key] = u; return; }
      if (key === 'numbers') { var arr = (Array.isArray(v[key]) ? v[key] : []).map(firstUrl).filter(Boolean); if ((v[key] || []).length > arr.length) bump(area, (v[key] || []).length - arr.length); out[key] = arr; return; }
      out[key] = cleanVal(v[key], area, key, depth + 1);
    });
    return out;
  }
  // one-time migration: deal keys were "<last 9 digits of the number>|<name>"; the numbers are gone, so "|<name>"
  function migKey(s) { return String(s).replace(DEALKEY_RX, '$1|'); }
  function mergeInto(a, b) {
    if (a === undefined) return b; if (b === undefined) return a;
    if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
    if (a && b && typeof a === 'object' && typeof b === 'object') { var o = Object.assign({}, b); Object.keys(a).forEach(function (k) { o[k] = k in b ? mergeInto(a[k], b[k]) : a[k]; }); return o; }
    return a;
  }
  function migrate(v, depth) {
    if (v == null || depth > 10) return v;
    if (typeof v === 'string') return DEALKEY_RX.test(v) ? (DEALKEY_RX.lastIndex = 0, migKey(v)) : v;
    if (typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(function (x) { return migrate(x, depth + 1); });
    var o = {};
    Object.keys(v).forEach(function (key) { DEALKEY_RX.lastIndex = 0; var nk = DEALKEY_RX.test(key) ? migKey(key) : key; DEALKEY_RX.lastIndex = 0; var nv = migrate(v[key], depth + 1); o[nk] = nk in o ? mergeInto(o[nk], nv) : nv; });
    return o;
  }

  // ---------- Round 48: calls / WhatsApp that belong to a known number are moved to that deal BEFORE the number is cut ----------
  // The number -> deal list lives in memory only (never stored). Contact names become the deal name; numbers stay removed.
  var NUMMAP = {}, CONMAP = {};
  function tail9(s) { var d = String(s == null ? '' : s).replace(/\D/g, ''); return d.length >= 7 ? d.slice(-7) : ''; }   // last 7 digits: "+960 777 1234" and "777 1234" are the same number
  function lc(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }
  function clip(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function learn(o, depth) {
    if (!o || typeof o !== 'object' || depth > 9) return;
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) learn(o[i], depth + 1); return; }
    var name = clip(o.deal || o.dealName || o.company || (typeof o.name === 'string' && (o.number !== undefined || o.phones !== undefined) ? o.name : '')), nums = [];
    if (name && typeof name === 'string') {
      [o.number, o.phone, o.mobile, o.tel, o.whatsappNumber, o.waNumber].forEach(function (x) { if (x) nums.push(x); });
      [o.phones].forEach(function (a) { if (Array.isArray(a)) a.forEach(function (x) { if (x) nums.push(x); }); else if (a) nums.push(a); });
      nums.forEach(function (x) { var t = tail9(x); if (t && !NUMMAP[t]) NUMMAP[t] = name; });
      var pn = clip([o.first, o.last].filter(Boolean).join(' ')); if (pn && !CONMAP[lc(pn)]) CONMAP[lc(pn)] = name;
      if (typeof o.contact === 'string' && o.contact.trim() && !CONMAP[lc(o.contact)]) CONMAP[lc(o.contact)] = name;
    }
    for (var k in o) if (o.hasOwnProperty(k) && o[k] && typeof o[k] === 'object') learn(o[k], depth + 1);
  }
  function dealFor(num, con) { var t = tail9(num); if (t && NUMMAP[t]) return NUMMAP[t]; var c = lc(con); return c && CONMAP[c] ? CONMAP[c] : ''; }
  // "0771234567: asked about X" -> "Acme Ltd: asked about X";  "Sara: asked about X" (Sara = a known contact of Acme) -> "Acme Ltd: asked about X"
  function relink(str) {
    if (typeof str !== 'string' || !str) return str;
    var ix = str.indexOf(':'), head = ix > 0 ? str.slice(0, ix) : str, rest = ix > 0 ? str.slice(ix + 1) : '';
    var isNum = !!tail9(head) && stripText(head).n > 0, d = isNum ? dealFor(head, '') : dealFor('', head);
    if (!d) return str;
    var r = stripText(rest).s.trim(); bump('Linked calls / WhatsApp', 1);
    return r ? d + ': ' + r : d;
  }
  function relinkDays(o) {
    var days = o && (o.days || null); if (!days || typeof days !== 'object') return o;
    Object.keys(days).forEach(function (dk) { var day = days[dk], hrs = day && day.hours; if (!hrs || typeof hrs !== 'object') return;
      Object.keys(hrs).forEach(function (hk) { var h = hrs[hk]; if (!h || typeof h !== 'object') return;
        ['calls', 'whatsapp'].forEach(function (f) { if (Array.isArray(h[f])) h[f] = h[f].map(relink); }); }); });
    return o;
  }
  // a ticket keeps its deal: existing deal, else the deal of its number, else the deal of its contact name; the contact itself is dropped (as before)
  function relinkTickets(o) {
    function one(t) { if (!t || typeof t !== 'object') return; if (!clip(t.deal)) { var d = dealFor(t.number || t.phone, t.contact); if (d) { t.deal = d; bump('Linked calls / WhatsApp', 1); } } }
    if (o && Array.isArray(o.tickets)) o.tickets.forEach(one); else if (Array.isArray(o)) o.forEach(one); return o;
  }
  function learnAll(keys) {
    keys.forEach(function (key) { if (NEVER[key] || !(isData(key) || key === 'crm_v1')) return;
      try { var raw = RAW_GET.call(LS, key); if (raw && raw.length > 2 && (key === 'crm_v1' || /\d{7}|"contact"/.test(raw))) learn(JSON.parse(raw), 0); } catch (e) {} });
  }

  // ---------- which stored keys hold customer data ----------
  var DATA = { dayEndReport_v6: 'Day End entries', dayEndReport_v5: 'Day End entries', dealsTracker_v1: 'Won Deals', deals_v1: 'Deal notes & manual deals', tickets_v1: 'Tickets', lostDeals_v1: 'Lost deals', followTasks_v1: 'Tasks', hub_calls_v1: 'Call log', billing_v1: 'Billing', hub_invoices_v1: 'Invoices', hub_hist_v1: 'History', hub_dealdraft_v1: 'Deal drafts', hub_autobk_v1: 'Safety backups', hub_snaps: 'Restore points', hub_prerestore: 'Restore points', hub_runlog_v1: 'Automation log', hub_msgauto_v1: 'Message tasks', hub_nodup_v1: 'Duplicate list', hub_owners: 'Owners', hub_lists: 'Lists', hub_views: 'Saved views', hub_goals_v1: 'Goals', hub_obj_v1: 'Objectives', dash_v1: 'Dashboards', links_v1: 'Links', hub_last_v1: 'Last details', hub_order_v1: 'Order', hub_order_side_v1: 'Order', hub_hr_v1: 'HR' };
  var TEMPLATES = { hub_etpl_v1: 'Entry templates', hub_chips_v1: 'Quick notes', hub_snippets_v1: 'Snippets', smartText_v1: 'Smart Text', hub_templates: 'Message templates', hub_tplmeta_v1: 'Template info', hub_flows_v1: 'Automation studio', rules_v1: 'Rules' };
  var NEVER = { hub_priv_v1: 1, hub_priv_done_v1: 1, hub_priv_note_v1: 1, hub_device_id: 1, hub_device_name: 1 };
  function isData(k) { return !!DATA[k] || /^hub_(autobk|snaps|prerestore)/.test(k); }
  function areaOf(k) { return DATA[k] || (/^hub_(autobk|snaps|prerestore)/.test(k) ? 'Safety backups' : k); }
  var EMPTY_CRM = '{"v":1,"contacts":{},"tasks":{},"notes":{},"acts":{},"ignored":[]}';

  // cheap pre-check so a normal save is not parsed when nothing can be a phone / email
  var QUICK = /@|(?:["\s(+\-.\/]|[A-Za-z]:)\d{7,}|\d{3,4}[ \-.)]\d{3,4}[ \-.]\d{3,4}|"(?:phones?|emails?|mobile|tel|number)":\s*(?:"[^"]|\[[^\]])/;
  function cleanKeyValue(k, raw, mig) {
    if (k === 'crm_v1') return raw === EMPTY_CRM ? raw : EMPTY_CRM;
    if (typeof raw !== 'string' || raw.length < 3) return raw;
    if (!mig && !QUICK.test(raw)) return raw;
    var o; try { o = JSON.parse(raw); } catch (e) { return raw; }
    var area = areaOf(k);
    try { learn(o, 0); if (/^dayEndReport_v/.test(k)) relinkDays(o); else if (k === 'tickets_v1') relinkTickets(o); } catch (e) {}
    var r = cleanVal(o, area, '', 0);
    if (k === 'tickets_v1') r = cleanTickets(r, area);
    if (mig) r = migrate(r, 0);
    var s = JSON.stringify(r); return s === raw ? raw : s;
  }
  function cleanTickets(o, area) {
    function one(t) { if (t && typeof t === 'object') { ['contact', 'number', 'email'].forEach(function (f) { if (t[f]) bump(area, 1); delete t[f]; }); } return t; }
    if (o && Array.isArray(o.tickets)) o.tickets.forEach(one); else if (Array.isArray(o)) o.forEach(one); return o;
  }

  // ---------- storage guard ----------
  var hooked = false;
  function hook() {
    if (hooked || !RAW_SET) return; hooked = true;
    var raw = RAW_SET;
    W.Storage.prototype.setItem = function (k, v) {
      try { if (this === LS && !NEVER[k] && (k === 'crm_v1' || (typeof v === 'string' && isData(k)))) { var nv = cleanKeyValue(k, v, false); if (nv !== v) { try { W.dispatchEvent(new CustomEvent('hubprivacy', { detail: { key: k } })); } catch (e) {} v = nv; } } } catch (e) {}
      return raw.call(this, k, v);
    };
  }

  // ---------- scan & clear ----------
  function scanAll(opts) {
    opts = opts || {}; STATS = {}; var changed = [], tmpl = {}, i, k;
    var keys = []; try { for (i = 0; i < LS.length; i++) keys.push(LS.key(i)); } catch (e) {}
    learnAll(keys);   // Round 48: numbers are matched to deals first, then cut
    keys.forEach(function (key) {
      if (NEVER[key]) return;
      var raw = RAW_GET.call(LS, key);
      if (isData(key) || key === 'crm_v1') {
        var nv;
        if (key === 'crm_v1') { var c = 0; try { var o = JSON.parse(raw) || {}; c = Object.keys(o.contacts || {}).length + Object.keys(o.notes || {}).length + Object.keys(o.acts || {}).length + Object.keys(o.tasks || {}).length; } catch (e) {} if (c) bump('Contacts', c); nv = EMPTY_CRM; }
        else nv = cleanKeyValue(key, raw, !!opts.migrate);
        if (nv !== raw) { changed.push(key); if (!opts.dry) RAW_SET.call(LS, key, nv); }
      } else if (TEMPLATES[key]) {
        try { var o2 = JSON.parse(raw), before = (STATS[TEMPLATES[key]] || 0); var r = cleanVal(o2, TEMPLATES[key], '', 0); var s2 = JSON.stringify(r); if (s2 !== raw) { tmpl[key] = (STATS[TEMPLATES[key]] || 0) - before; if (opts.templates && !opts.dry) { RAW_SET.call(LS, key, s2); changed.push(key); } } } catch (e) {}
      }
    });
    var res = { stats: STATS, changed: changed, templates: tmpl, total: 0 }; STATS = null;
    Object.keys(res.stats).forEach(function (a) { if (!(TEMPLATES[a] && !opts.templates)) res.total += res.stats[a]; });
    return res;
  }
  // best effort: the sync base copies kept in IndexedDB
  function scrubIdb(done) {
    try {
      var q = W.indexedDB.open('hubCloud', 1); q.onerror = function () { done && done(0); };
      q.onsuccess = function () {
        var db = q.result, n = 0; try {
          var tx = db.transaction('base', 'readwrite'), st = tx.objectStore('base'), rq = st.openCursor();
          rq.onsuccess = function () { var cur = rq.result; if (!cur) return; var rec = cur.value; try { var key = rec.key; if (rec && typeof rec.value === 'string') { var nv = key === 'crm_v1' ? EMPTY_CRM : (isData(key) ? cleanKeyValue(key, rec.value, true) : rec.value); if (nv !== rec.value) { rec.value = nv; cur.update(rec); n++; } } } catch (e) {} cur.continue(); };
          tx.oncomplete = function () { try { db.close(); } catch (e) {} done && done(n); }; tx.onerror = function () { done && done(n); };
        } catch (e) { done && done(0); }
      };
    } catch (e) { done && done(0); }
  }
  function firstRun() {
    if (W.top !== W || !LS) return;
    var done = null; try { done = RAW_GET.call(LS, DONE); } catch (e) {}
    if (done === VER) return;
    var res = scanAll({ migrate: true });
    try { RAW_SET.call(LS, DONE, VER); var had = RAW_GET.call(LS, NOTE); if (res.total || !had) RAW_SET.call(LS, NOTE, JSON.stringify({ at: Date.now(), total: res.total, stats: res.stats, templates: res.templates })); } catch (e) {}
  }

  W.hubPrivacy = { cfg: cfg, setCfg: function (p) { var c = Object.assign(cfg(), p || {}); try { RAW_SET.call(LS, CK, JSON.stringify(c)); } catch (e) {} return c; },
    stripText: stripText, cleanText: cleanText, hasPII: hasPII, cleanLink: cleanLink, firstUrl: firstUrl, isLink: isLink, openUrl: openUrl,
    scan: scanAll, scrubIdb: scrubIdb, note: function () { try { return JSON.parse(RAW_GET.call(LS, NOTE)); } catch (e) { return null; } }, clearNote: function () { try { LS.removeItem(NOTE); } catch (e) {} },
    cleanKeyValue: cleanKeyValue, isData: isData, learn: function (o) { learn(o, 0); }, relink: relink, linkCount: function () { return Object.keys(NUMMAP).length; }, areas: { data: DATA, templates: TEMPLATES } };
  hook();
  try { firstRun(); } catch (e) {}

  // typing hint (Day End / Won Deals only): a short grey line under the box while a phone number or e-mail is being typed
  try {
    if (W.top !== W && W.document) {
      var D = W.document, pend = null;
      D.addEventListener('input', function (e) {
        var el = e.target; if (!el || el.__pvSkip || !(el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search)?$/.test(el.type)))) return;
        if (pend) return; pend = W.requestAnimationFrame ? W.requestAnimationFrame(function () { pend = null; run(el); }) : setTimeout(function () { pend = null; run(el); }, 16);
      }, true);
      function run(el) {
        try {
          var v = el.value || ''; var h = el.__pvHint, bad = v.length >= 5 && cfg().block && /@|\d[\d \-.()]{4,}\d/.test(v) && hasPII(v);
          if (!bad) { if (h && h.parentNode) h.remove(); return; }
          if (!h) { h = D.createElement('div'); h.className = 'pv-hint'; h.textContent = 'Phone numbers & e-mails aren\u2019t stored \u2013 they are cut out when you save'; el.__pvHint = h; }
          if (!h.parentNode) el.insertAdjacentElement('afterend', h);
        } catch (x) {}
      }
    }
  } catch (e) {}
})();
