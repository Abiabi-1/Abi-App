// ===== Round 141: the Deals board. Windowed columns (40 cards at a time instead of all 542),
// the floating moon, the header, and the three wrong numbers. Added on top of script-13; nothing changed there. =====
(function () {
  'use strict';
  if (window.__r141d) return; window.__r141d = 1;
  var D = document, PAGE = 40;
  var shown = {};                                    // how many cards each column is currently showing

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function view() { var v = D.getElementById('dealsView'); return v && v.offsetParent ? v : null; }
  function colKey(col) { return col.getAttribute('data-stage') || col.getAttribute('data-col') || (col.querySelector('.cm-colh,.cm-h,.cm-hd,h3,b') || {}).textContent || 'c'; }
  // script-13 asks this before it builds a column, so the cards past the window are never created at all.
  // That is where the 1,344 ms went: building 542 cards, not drawing them.
  function slice(name, items) { var n = shown[name] || PAGE; return items.length <= n ? items : items.slice(0, n); }

  // ---------- 2a: window each column ----------
  function windowCols() {
    var v = view(); if (!v) return;
    Array.prototype.forEach.call(v.querySelectorAll('.cm-col'), function (col) {
      var cards = col.querySelectorAll('.cm-pc,.cm-card');
      if (!cards.length) return;
      var k = colKey(col), n = shown[k] || PAGE;
      var total = Number(col.getAttribute('data-total')) || cards.length;   // what the column really holds
      if (total <= PAGE) { show(cards, cards.length); drop(col); return; }
      show(cards, n);
      var more = total - Math.min(n, total);
      var foot = col.querySelector('.r141-more');
      if (!foot) {
        foot = D.createElement('button'); foot.type = 'button'; foot.className = 'r141-more'; foot.setAttribute('data-r141c', '1');
        col.appendChild(foot);
      } else if (foot !== col.lastElementChild) col.appendChild(foot);
      foot.setAttribute('data-k', k);
      foot.hidden = more <= 0;
      foot.textContent = more > 0 ? 'Show ' + Math.min(PAGE, more) + ' more (' + Math.min(n, total) + ' of ' + total + ')' : '';
      var head = col.querySelector('.cm-colh,.cm-h,.cm-hd,h3');
      if (head && !head.querySelector('.r141-of')) { var s = D.createElement('span'); s.className = 'r141-of'; head.appendChild(s); }
      var of = head && head.querySelector('.r141-of');
      if (of) of.textContent = more > 0 ? ' showing ' + Math.min(n, total) + ' of ' + total : '';
    });
  }
  function show(cards, n) { for (var i = 0; i < cards.length; i++) cards[i].classList.toggle('r141-hid', i >= n); }
  function drop(col) { var f = col.querySelector('.r141-more'); if (f) f.hidden = true; var o = col.querySelector('.r141-of'); if (o) o.textContent = ''; }

  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r141c]'); if (!b) return;
    e.preventDefault(); var k = b.getAttribute('data-k');
    shown[k] = (shown[k] || PAGE) + PAGE;
    try { window.hubDeals.render(); } catch (x) {}      // the next page of cards has to be built
    windowCols();
  });
  // scrolling a column to the bottom pulls the next page in, like a normal app
  D.addEventListener('scroll', function (e) {
    var col = e.target.closest && e.target.closest('.cm-col,.cm-cards'); if (!col) return;
    if (col.scrollTop + col.clientHeight < col.scrollHeight - 120) return;
    var c = col.closest('.cm-col') || col, k = colKey(c), cards = c.querySelectorAll('.cm-pc,.cm-card');
    var tot = Number(c.getAttribute('data-total')) || cards.length;
    if ((shown[k] || PAGE) < tot) { shown[k] = (shown[k] || PAGE) + PAGE; try { window.hubDeals.render(); } catch (x) {} windowCols(); }
  }, true);

  // ---------- 4a: the mini moon only belongs in Day End ----------
  function moon() {
    var m = D.getElementById('hbMoon'); if (!m) return;
    var day = D.getElementById('fDay');
    var inDay = !!(day && day.offsetParent);
    m.classList.remove('r141-nomoon');   // R168: the interactive moon is back in every section (owner)
  }

  // ---------- 5a + 5c: the header numbers come from one source ----------
  function numbers() {
    var v = view(); if (!v) return;
    var L = []; try { L = window.hubDeals.deals().list || []; } catch (e) { return; }
    var won = null; try { won = window.hubLib.wonDeals ? window.hubLib.wonDeals() : null; } catch (e) {}
    var mo = new Date().toISOString().slice(0, 8) + '01', today = new Date().toISOString().slice(0, 10);
    var wonMonth = won ? won.filter(function (x) { return x.day && x.day >= mo && x.day <= today; }).length : null;
    var open = L.filter(function (d) { return !/Closed Won All|Closed Lost All|Churn/.test(String(d.stage || '')); }).length;
    Array.prototype.forEach.call(v.querySelectorAll('.hc-rg,.ring,.r117-ring,[data-ring]'), function (r) {
      var lab = String(r.textContent || '');
      if (wonMonth != null && /won/i.test(lab) && /month/i.test(lab)) setRing(r, wonMonth);
      else if (/open/i.test(lab)) setRing(r, open);
    });
    var cold = 0; try { cold = window.hubR138 ? window.hubR138.coldList().length : 0; } catch (e) {}
    var chip = v.querySelector('[data-r138="cold"] i'); if (chip) chip.textContent = cold;
  }
  function setRing(r, v) {
    var b = r.querySelector('b,.num,text,em'); if (b && String(b.textContent).trim() !== String(v)) b.textContent = String(v);
  }

  // ---------- 4b/4c/4d: layout tidy, applied as classes so the CSS does the work ----------
  function layout() {
    var v = view(); if (!v) return;
    v.classList.add('r141-deals');
    Array.prototype.forEach.call(v.querySelectorAll('.cm-pc,.cm-card'), function (c) {
      if (c.__r141) return; c.__r141 = 1;
      var t = c.querySelector('b,.cm-n,strong'); if (t && !t.title) t.title = String(t.textContent || '').trim();
    });
  }

  function paint() { windowCols(); layout(); moon(); numbers(); }

  function boot() {
    if (!window.hubBus || !window.hubSched) return setTimeout(boot, 400);
    window.hubBus.on('#dealsView', paint);                    // only wakes when the Deals section changed
    window.hubSched.every(6000, function () { if (view()) { moon(); numbers(); } });
    setTimeout(paint, 900);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 700); }); else setTimeout(boot, 700);

  window.hubR141 = { slice: slice, paint: paint, windowCols: windowCols, page: PAGE, shownOf: function (k) { return shown[k] || PAGE; },
    setPage: function (k, n) { shown[k] = n; windowCols(); }, numbers: numbers, moon: moon };
})();

;
// ===== Backup / Restore: one-click copy of all app data to a file, and back again =====
// Added feature. It only reads and writes the app's own saved data (the keys below) and touches nothing else.
// Backup downloads a .json file. Restore asks first, downloads a backup of what is there now, then loads the chosen file.
(function () {
  'use strict';
  // every saved-data key of the app starts with one of these (add new prefixes here when a new section gets its own storage)
  var PREFIXES = ['dayEndReport_', 'dealsTracker_', 'followTasks_', 'hub_', 'crm_', 'smartText_', 'quickAdd_', 'lostDeals_', 'tickets_', 'deals_', 'tools_', 'billing_', 'rules_', 'dash_', 'links_'];
  var FORMAT = 'day-end-report-crm-backup', VERSION = 1;
  var $ = function (i) { return document.getElementById(i); };
  function mine(k) { if (k === 'hub_hourly_v1') return false; for (var i = 0; i < PREFIXES.length; i++) if (String(k).indexOf(PREFIXES[i]) === 0) return true; return false; }
  function keysNow() { var o = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (mine(k)) o.push(k); } } catch (e) { return null; } return o.sort(); }
  function stamp() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); }
  function toast(m) {
    var t = document.createElement('div'); t.className = 'bk-toast'; t.textContent = m; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 4200);
  }
  function snapshot() {
    var ks = keysNow(); if (ks === null) return null;
    var data = {}; ks.forEach(function (k) { data[k] = localStorage.getItem(k); });
    return { format: FORMAT, version: VERSION, exportedAt: new Date().toISOString(), keys: data };
  }
  function download(obj, name) {
    var blob = new Blob([JSON.stringify(obj)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  function backup(prefix) {
    var s = snapshot();
    if (!s) { toast('This browser is blocking storage, so there is nothing to back up.'); return false; }
    var n = Object.keys(s.keys).length;
    if (!n) { toast('Nothing saved yet, so there is nothing to back up.'); return false; }
    // R223: every backup is the All days report; the data needed to restore is inside the same file (falls back to the old .json file if the report cannot be built)
    try { var CB = window.hubBackupPage; if (CB && CB.page) { var html = CB.page(s); if (html && html.length > 200) { var blob = new Blob([html], { type: 'text/html' }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'day-end-all-days-' + (prefix ? prefix + '-' : 'backup-') + stamp() + '.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1500); return n; } } } catch (e) {}
    download(s, (prefix || 'backup') + '-' + stamp() + '.json');
    return n;
  }
  function restore(file) {
    var r = new FileReader();
    r.onerror = function () { toast('Could not read that file.'); };
    r.onload = function () {
      var o, txt = String(r.result); try { var hm = /<script type="application\/json" id="hubBackupData">([\s\S]*?)<\/script>/.exec(txt); o = JSON.parse(hm ? hm[1] : txt); } catch (e) { o = null; }   // R223: .html backups carry the data inside
      if (!o || o.format !== FORMAT || !o.keys || typeof o.keys !== 'object') { toast('That is not a backup file made by this app.'); return; }
      var ks = Object.keys(o.keys).filter(mine).filter(function (k) { return typeof o.keys[k] === 'string'; });
      if (!ks.length) { toast('That backup has no app data in it.'); return; }
      var when = o.exportedAt ? new Date(o.exportedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'unknown date';
      if (!confirm('Restore the backup from ' + when + '?\n\nThis replaces all data now saved in this browser (days, deals, contacts, tasks, notes).\nA backup of the current data is downloaded first, so you can undo this.')) return;
      if (keysNow() && keysNow().length) backup('before-restore');
      try {
        keysNow().forEach(function (k) { localStorage.removeItem(k); });
        ks.forEach(function (k) { localStorage.setItem(k, o.keys[k]); });
      } catch (e) { toast('Restore failed: ' + e.message); return; }
      toast('Backup restored. Reloading…');
      setTimeout(function () { location.reload(); }, 700);
    };
    r.readAsText(file);
  }
  function setup() {
    var bar = $('bar'); if (!bar || $('bkBackup')) return;
    function mk(id, icon, label, title) {
      var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'st-open bk-btn'; b.title = title; b.setAttribute('aria-label', label);
      var i = document.createElement('span'); i.textContent = icon; var l = document.createElement('span'); l.className = 'bk-lb'; l.textContent = label; b.append(i, l); return b;
    }
    var b1 = mk('bkBackup', '⬇', 'Backup', 'Download a backup of all your data (days, deals, contacts, tasks, notes)');
    var b2 = mk('bkRestore', '⬆', 'Restore', 'Restore your data from a backup file');
    var f = document.createElement('input'); f.type = 'file'; f.accept = '.html,.json,text/html,application/json'; f.id = 'bkFile'; f.style.display = 'none';
    b1.addEventListener('click', function () { var n = backup(); if (n) toast('Backup downloaded (' + n + ' saved items).'); });
    b2.addEventListener('click', function () { f.click(); });
    f.addEventListener('change', function () { var x = f.files && f.files[0]; f.value = ''; if (x) restore(x); });
    bar.append(b1, b2, f);
  }
  window.hubBackup = { backup: backup, restore: restore, snapshot: snapshot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();

;
// ===== Cloud login + sync (Supabase), local-first =====
// Added feature. Inert unless config.js defines window.CLOUD_CONFIG = { url, anonKey }: without it the app behaves exactly as before.
// Your data stays in this browser first (the app keeps working offline). When signed in, every change is also sent to your private
// cloud database, and changes made on another device are brought in. No library needed: plain fetch against Supabase's REST API.
(function () {
  'use strict';
  var CFG = window.CLOUD_CONFIG;
  // Round 48: the two cloud values are remembered in this browser, so uploading a new version (with a blank or missing config.js) can never switch sync off.
  // With no values anywhere, a small "Sync" button opens a box to paste them (nothing else changes in the app).
  var CFG_LS = 'hub_cloud_cfg_v1';
  function cfgGet() { try { var o = JSON.parse(localStorage.getItem(CFG_LS) || 'null'); if (o && o.url && o.anonKey) return o; } catch (e) {} return null; }
  if (CFG && CFG.url && CFG.anonKey) { try { localStorage.setItem(CFG_LS, JSON.stringify({ url: String(CFG.url).trim(), anonKey: String(CFG.anonKey).trim() })); } catch (e) {} }
  else { var sv = cfgGet(); if (sv) CFG = Object.assign({}, CFG || {}, sv); }
  // Round 51: the project address + public (publishable) key are built in, so a new device only asks for e-mail and password. Anything in config.js or saved on the device still wins.
  if (CFG && CFG.disabled === true) return;   // (used only by the test copy of the app: dist/config.js)
  var HB_PREFIX = 'hourly_alldays_';
  var BUILTIN = { url: 'https://xlogoqrnnqhxeuufpeqc.supabase.co', anonKey: 'sb_publishable_IEZqyzKEzsOtLq23KvMt3w_3r-gZ0Ke' };
  if (!CFG || !CFG.url || !CFG.anonKey) CFG = Object.assign({}, BUILTIN);
  if (!CFG || !CFG.url || !CFG.anonKey) { setupOnly(); return; }
  function setupOnly() {
    function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
    ready(function () {
      var bar = document.getElementById('bar'); if (!bar || document.getElementById('cloudPill')) return;
      var b = document.createElement('button'); b.type = 'button'; b.id = 'cloudPill'; b.className = 'st-open cl-pill cl-setup'; b.setAttribute('data-s', 'off'); b.setAttribute('aria-label', 'Set up cloud sync');
      b.innerHTML = '<span class="cl-dot"></span><span class="cl-lb">Sync</span>'; b.title = 'Set up cloud sync (sign in on every device)';
      var bk = document.getElementById('bkBackup'); bar.insertBefore(b, bk || null); if (!bk) bar.appendChild(b);
      b.addEventListener('click', function () {
        var o = document.getElementById('cloudLogin'); if (o) { o.remove(); }
        o = document.createElement('div'); o.id = 'cloudLogin'; o.className = 'cl-login'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
        o.innerHTML = '<form class="cl-card" autocomplete="off" novalidate><div class="cl-logo"></div><h2>Set up sync</h2><p class="cl-sub">Paste the two values from your Supabase project (Settings → API). They are kept in this browser only.</p>' +
          '<label>Project URL<input id="clCfgUrl" type="url" placeholder="https://xxxx.supabase.co" autocapitalize="off" spellcheck="false"></label>' +
          '<label>Anon public key<input id="clCfgKey" type="text" placeholder="eyJ…" autocapitalize="off" spellcheck="false"></label>' +
          '<div class="cl-msg" id="clCfgMsg" role="alert"></div><button type="submit" class="cb p cl-go">Save and continue</button>' +
          '<a href="#" class="cl-skip" id="clCfgSkip">Not now</a></form>';
        document.body.appendChild(o);
        o.querySelector('#clCfgSkip').addEventListener('click', function (e) { e.preventDefault(); o.remove(); });
        o.querySelector('form').addEventListener('submit', function (e) {
          e.preventDefault(); var u = o.querySelector('#clCfgUrl').value.trim(), k = o.querySelector('#clCfgKey').value.trim(), m = o.querySelector('#clCfgMsg');
          if (!/^https:\/\/[^\s/]+\.[^\s/]+/i.test(u) || k.length < 20) { m.textContent = 'Check the two values – the URL starts with https:// and the key is a long text.'; m.className = 'cl-msg bad'; return; }
          try { localStorage.setItem(CFG_LS, JSON.stringify({ url: u, anonKey: k })); } catch (er) { m.textContent = 'This browser would not save it.'; m.className = 'cl-msg bad'; return; }
          location.reload();
        });
        setTimeout(function () { var f = o.querySelector('#clCfgUrl'); if (f) f.focus(); }, 30);
      });
    });
  }
  var BASE = String(CFG.url).replace(/\/+$/, ''), ANON = String(CFG.anonKey);
  // Saved-data keys that follow you between devices. (Per-device things stay local: theme, panel open/closed, Smart text phrases, old v5 key.)
  var SYNC_KEYS = ['hub_r165_saved', 'dayEndReport_v6', 'dealsTracker_v1', 'hub_r86_sent_v1', 'hub_r88_ach', 'hub_r88_cfg', 'hub_r97_keys', 'hub_r101_off', 'hub_r103_today', 'hub_r105_cfg', 'hub_r117_cfg', 'hub_r126_cfg', 'hub_r312_shop', 'hub_r312_pc2', 'hub_r312_tree', 'hub_r312_tiers', 'hub_r266_tkask', 'hub_r128_look', 'hub_r128_cfg', 'crm_v1', 'followTasks_v1', 'lostDeals_v1', 'tickets_v1', 'smartText_v1', 'deals_v1', 'tools_v1', 'hub_order_v1', 'hub_order_side_v1', 'hub_tools_hidden_v1', 'hub_snippets_v1', 'billing_v1', 'rules_v1', 'dash_v1', 'links_v1', 'hub_hr_v1', 'hub_owners', 'hub_views', 'hub_templates', 'hub_lists', 'hub_goals', 'hub_hr_files', 'hub_calls_v1', 'hub_sortmode_v1', 'hub_goals_v1', 'hub_recur_v1', 'hub_etpl_v1', 'hub_chips_v1', 'hub_runlog_v1', 'hub_bday_v1', 'hub_greet_v1', 'hub_obj_v1', 'hub_invoices_v1', 'hub_dtile_v1', 'hub_shortcuts_v1', 'hub_nodup_v1', 'hub_auto2_v1', 'hub_msgauto_v1', 'hub_flows_v1', 'hub_feat_v1', 'hub_qa_cfg_v1', 'hub_tools_cfg_v1', 'hub_priv_v1'];
  var TICK = CFG.tickMs || 1000, DEBOUNCE = CFG.debounceMs || 1000, PULL = CFG.pullMs || 6000;   // Round 43: faster
  var LS_SESSION = 'cloud_session_v1', LS_WS = 'cloud_ws_v1', LS_CONFLICTS = 'cloud_conflicts_v1';
  var $ = function (i) { return document.getElementById(i); };
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) {
    // Round 144: a write from here is a same-tab setItem, which fires no storage event, so anything
    // holding a parsed copy of a key has to be told. readDays notices on its own (its cache is keyed
    // on the stored text); the days-off setting does not, so drop it by hand.
    try { if (k === 'hub_r101_off' && window.hubOff && window.hubOff.drop) window.hubOff.drop(); } catch (e) {}
    try { localStorage.setItem(k, v); return true; } catch (e) { return false; }
  }
  function ldel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var S = null;                       // session { access, refresh, exp, user:{id,email} }
  var ST = { ws: null, busy: false, lastSeen: {}, lastChange: {}, needApply: {}, pushFail: {}, recreate: {}, storm: {}, dirtyAt: {}, lastPull: 0, status: 'off', loops: false, forced: false };

  // ---------- small IndexedDB store: the last version of each key that is known to be in the cloud (the merge base) ----------
  var mem = {}, idbP = null;
  function idb() {
    if (idbP) return idbP;
    idbP = new Promise(function (res) {
      try { var q = indexedDB.open('hubCloud', 1); q.onupgradeneeded = function () { q.result.createObjectStore('base', { keyPath: 'key' }); }; q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); }; q.onblocked = function () { res(null); }; setTimeout(function () { res(null); }, 4000); } catch (e) { res(null); }
    });
    return idbP;
  }
  // Round 66 (sync hardening): a tiny record of the last synced version of each key is also kept in localStorage
  // ({ws, version, h = fingerprint of the synced text}). Safari clears IndexedDB for sites not opened for a while; without
  // the merge base a deletion looks like an addition and the "cloud already has data" question comes back. If this device's
  // copy still has the recorded fingerprint, that copy IS the base.
  var META = 'cloud_base_meta_v1';
  function fp(s) { s = String(s == null ? '' : s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length; }
  function metaAll() { try { return JSON.parse(lget(META) || '{}') || {}; } catch (e) { return {}; } }
  function metaPut(rec) { if (!rec || !rec.key || rec.key === '__ws') return; var m = metaAll(); m[rec.key] = { ws: rec.ws, version: rec.version, h: fp(rec.value) }; lset(META, JSON.stringify(m)); }
  function bget(k) { return bget0(k).then(function (r) {
    if (r || k === '__ws') return r;
    var m = metaAll()[k], L = lget(k);
    if (m && L != null && fp(L) === m.h) return { key: k, ws: m.ws, version: m.version, value: L, fromMeta: true };
    return null;
  }); }
  function bget0(k) { return idb().then(function (db) { if (!db) return mem[k] || null; return new Promise(function (res) { try { var r = db.transaction('base').objectStore('base').get(k); r.onsuccess = function () { res(r.result || null); }; r.onerror = function () { res(null); }; } catch (e) { res(mem[k] || null); } }); }); }
  function bput(rec) { metaPut(rec); return idb().then(function (db) { if (!db) { mem[rec.key] = rec; return; } return new Promise(function (res) { try { var t = db.transaction('base', 'readwrite'); t.objectStore('base').put(rec); t.oncomplete = res; t.onerror = res; t.onabort = res; } catch (e) { mem[rec.key] = rec; res(); } }); }); }
  function bclear(keepWs) { mem = {}; if (keepWs) { var m0 = metaAll(), m1 = {}; Object.keys(m0).forEach(function (k) { if (m0[k] && m0[k].ws === keepWs) m1[k] = m0[k]; }); lset(META, JSON.stringify(m1)); } else ldel(META); return idb().then(function (db) { if (!db) return; return new Promise(function (res) { try { var t = db.transaction('base', 'readwrite'); t.objectStore('base').clear(); t.oncomplete = res; t.onerror = res; t.onabort = res; } catch (e) { res(); } }); }); }

  // ---------- three-way merge: base = last synced, local = this device, remote = cloud ----------
  function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
  function idOf(x) { return isObj(x) && x.id != null && typeof x.id !== 'object' ? String(x.id) : null; }
  function isCont(x) { return x !== null && typeof x === 'object'; }
  function allIds(a) { var seen = {}; for (var i = 0; i < a.length; i++) { var d = idOf(a[i]); if (d === null || seen[d]) return false; seen[d] = 1; } return true; }
  function merge3(b, l, r, path, cf) {
    if (eq(l, r)) return l;
    if (eq(l, b)) return r;
    if (eq(r, b)) return l;
    if (isObj(l) && isObj(r)) {
      var bb = isObj(b) ? b : {}, out = {}, ks = {};
      [l, r, bb].forEach(function (o) { Object.keys(o).forEach(function (k) { ks[k] = 1; }); });
      Object.keys(ks).forEach(function (k) {
        var hl = k in l, hr = k in r, hb = k in bb;
        if (hl && hr) out[k] = merge3(bb[k], l[k], r[k], path + '/' + k, cf);
        // Round 67 (sync fix): when one side no longer has a whole day / list (the Day End drops a day with no entries left) and
        // the other side changed something small in it (a shift time, one new entry), the whole thing used to be kept – and
        // every entry the first side had deleted came back. Now the part that was removed stays removed: the changed side is
        // merged against "nothing", so only what it really added or changed survives.
        else if (hl) { if (!(hb && eq(l[k], bb[k]))) out[k] = (hb && isCont(l[k]) && isCont(bb[k])) ? merge3(bb[k], l[k], Array.isArray(l[k]) ? [] : {}, path + '/' + k, cf) : l[k]; }          // gone in the cloud: drop it only if we did not change it
        else if (hr) { if (!(hb && eq(r[k], bb[k]))) out[k] = (hb && isCont(r[k]) && isCont(bb[k])) ? merge3(bb[k], Array.isArray(r[k]) ? [] : {}, r[k], path + '/' + k, cf) : r[k]; }          // gone here: drop it only if the cloud did not change it
      });
      return out;
    }
    if (Array.isArray(l) && Array.isArray(r)) {
      var ba = Array.isArray(b) ? b : [];
      if (allIds(l) && allIds(r) && allIds(ba)) {
        var map = function (a) { var m = {}; a.forEach(function (x) { m[idOf(x)] = x; }); return m; }, ml = map(l), mr = map(r), mb = map(ba), res = [], done = {};
        l.concat(r).forEach(function (x) {
          var id = idOf(x); if (done[id]) return; done[id] = 1;
          var hl = id in ml, hr = id in mr, hb = id in mb;
          if (hl && hr) res.push(merge3(mb[id], ml[id], mr[id], path + '[' + id + ']', cf));
          else if (hl) { if (!(hb && eq(ml[id], mb[id]))) res.push(ml[id]); }
          else if (!(hb && eq(mr[id], mb[id]))) res.push(mr[id]);
        });
        return res;
      }
      // entries without ids: keep the base entries nobody removed, then what each side added
      var has = function (a, x) { var s = JSON.stringify(x); for (var i = 0; i < a.length; i++) if (JSON.stringify(a[i]) === s) return true; return false; };
      var gone = ba.filter(function (x) { return !has(l, x) || !has(r, x); });
      var out2 = ba.filter(function (x) { return !has(gone, x); });
      l.forEach(function (x) { if (!has(ba, x) && !has(out2, x)) out2.push(x); });
      r.forEach(function (x) { if (!has(ba, x) && !has(out2, x)) out2.push(x); });
      return out2;
    }
    cf.push({ path: path || '/', remote: r });    // both sides changed the same value differently: this device wins, the cloud copy is kept in the conflict log
    return l;
  }
  // same data, different key order: not a change (stops two devices from endlessly re-uploading each other's formatting)
  function canon(s) {
    try { return JSON.stringify(JSON.parse(s), function (k, v) { if (v && typeof v === 'object' && !Array.isArray(v)) { var o = {}; Object.keys(v).sort().forEach(function (x) { o[x] = v[x]; }); return o; } return v; }); } catch (e) { return s; }
  }
  function sameData(a, b) { return a === b || canon(a) === canon(b); }
  function mergeStr(baseS, localS, remoteS, cf) {
    var pj = function (s) { try { return s == null ? undefined : JSON.parse(s); } catch (e) { return undefined; } };
    var l = pj(localS), r = pj(remoteS), b = pj(baseS);
    if (l === undefined || r === undefined) { cf.push({ path: '/', remote: remoteS }); return localS; }
    return JSON.stringify(merge3(b, l, r, '', cf));
  }
  function logConflicts(key, cf) {
    if (!cf.length) return;
    var all = []; try { all = JSON.parse(lget(LS_CONFLICTS)) || []; } catch (e) {}
    cf.forEach(function (c) { all.push({ at: new Date().toISOString(), key: key, path: c.path, cloudValue: typeof c.remote === 'string' && c.remote.length > 4000 ? c.remote.slice(0, 4000) + '…' : c.remote }); });
    lset(LS_CONFLICTS, JSON.stringify(all.slice(-60)));
  }

  // ---------- HTTP + auth ----------
  var refreshing = null;
  function mkErr(msg, status, data) { var e = new Error(msg); e.status = status; e.data = data; return e; }
  async function http(path, o) {
    o = o || {};
    var h = { apikey: ANON, 'Content-Type': 'application/json' };
    // legacy anon keys are JWTs and go in Authorization too; the newer sb_publishable_ keys are not JWTs and go in apikey only
    var anonJwt = ANON.slice(0, 3) === 'eyJ';
    if (o.auth === false) { if (o.token || anonJwt) h.Authorization = 'Bearer ' + (o.token || ANON); }
    else { await ensureToken(); if (!S) throw mkErr('Signed out', 401); h.Authorization = 'Bearer ' + S.access; }
    if (o.headers) Object.keys(o.headers).forEach(function (k) { h[k] = o.headers[k]; });
    var res;
    var ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac ? setTimeout(function () { ac.abort(); }, CFG.timeoutMs || 20000) : 0;
    var bodyS = o.body == null ? undefined : JSON.stringify(o.body);
    var keep = !!(document.hidden && bodyS && bodyS.length < 60000);   // Round 66: a small save sent while the app is closing is allowed to finish (bigger ones stay marked as unsent and go out at the next start)
    try { res = await fetch(BASE + path, { method: o.method || 'GET', headers: h, body: bodyS, signal: ac ? ac.signal : undefined, keepalive: keep }); }
    catch (e) { clearTimeout(tm); var er = new Error('offline'); er.offline = true; throw er; }
    var txt0; try { txt0 = await res.text(); } catch (e) { clearTimeout(tm); var er2 = new Error('offline'); er2.offline = true; throw er2; } clearTimeout(tm);
    var txt = txt0, data = null;
    try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (res.status === 401 && o.auth !== false && !o._retry) {
      try { await refresh(); } catch (e) { if (e.offline) throw e; }
      if (S) return http(path, Object.assign({}, o, { _retry: true }));
    }
    if (!res.ok) throw mkErr((data && (data.error_description || data.msg || data.message || data.error)) || ('HTTP ' + res.status), res.status, data);
    return data;
  }
  function sessFrom(j, prev) {
    var u = j.user || (prev && prev.user) || null;
    return { access: j.access_token, refresh: j.refresh_token || (prev && prev.refresh), exp: j.expires_at ? j.expires_at * 1000 : Date.now() + (j.expires_in || 3600) * 1000, user: u ? { id: u.id, email: u.email } : null };
  }
  // Round 70 (stops "Your session ended"): Supabase refresh tokens are single-use. When the app is open in two windows (or the
  // installed app + a browser tab) they share this saved session; the second window used to try the token the first one had already
  // used, was refused, signed itself out AND deleted the good saved session for both. Now every window first looks at the saved
  // session, uses a newer one if there is one, and only signs out when the saved session itself is refused.
  function storedSess() { try { var o = JSON.parse(lget(LS_SESSION) || 'null'); return o && o.refresh && o.access ? o : null; } catch (e) { return null; } }
  function adoptNewer() { var o = storedSess(); if (o && S && (o.refresh !== S.refresh || o.exp > S.exp)) { S = o; try { rtToken(); } catch (x) {} return true; } return false; }
  // R235: a second copy of the sign-in lives in IndexedDB; if the browser clears normal storage (it does so for home-screen apps and idle pages) the sign-in comes back from it
  function sessDb(op, val) {
    return new Promise(function (res) {
      try {
        var q = indexedDB.open('hubSess', 1); q.onupgradeneeded = function () { q.result.createObjectStore('s'); }; q.onerror = function () { res(null); };
        q.onsuccess = function () { var db = q.result, t = db.transaction('s', op === 'get' ? 'readonly' : 'readwrite'), o = t.objectStore('s'), r = op === 'get' ? o.get('v') : op === 'put' ? o.put(val, 'v') : o.delete('v'); t.oncomplete = function () { db.close(); res(op === 'get' ? r.result || null : true); }; t.onerror = t.onabort = function () { try { db.close(); } catch (e) {} res(null); }; };
      } catch (e) { res(null); }
    });
  }
  function saveSession() { if (S) { lset(LS_SESSION, JSON.stringify(S)); sessDb('put', JSON.stringify(S)); } else { var st = storedSess(); if (!st || !signingOutFrom || st.refresh === signingOutFrom) { ldel(LS_SESSION); sessDb('del'); } } }
  var signingOutFrom = '';
  async function ensureToken() { if (S && S.exp - Date.now() < 60000) { if (document.hidden && S.exp > Date.now()) return; await refresh(); } }   // R235: a refresh that is cut off when the phone locks loses the single-use token, so it waits for the app to be in front
  function refresh() {
    if (!S) return Promise.resolve();
    if (refreshing) return refreshing;
    refreshing = (async function () {
      try {
        if (adoptNewer() && S.exp - Date.now() > 60000) return;   // another window already refreshed: use its session
        var j = null, tries = 0;
        while (true) {
          var used = S.refresh;
          try { j = await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: used } }); break; }
          catch (e) {
            if (e.offline || !(e.status === 400 || e.status === 401 || e.status === 403)) throw e;
            if (adoptNewer() && S.refresh !== used) { if (S.exp - Date.now() > 60000) return; continue; }   // refused because another window had just used it: take that window's session
            if (tries++ < 1) { await new Promise(function (r) { setTimeout(r, 1500); }); if (adoptNewer() && S.refresh !== used) { if (S.exp - Date.now() > 60000) return; } continue; }   // one more try before giving up
            throw e;
          }
        }
        S = sessFrom(j, S); saveSession(); try { rtToken(); } catch (x) {}
      } catch (e) {
        if (!e.offline && (e.status === 400 || e.status === 401 || e.status === 403)) { signingOutFrom = S ? S.refresh : ''; S = null; saveSession(); signingOutFrom = ''; showLogin('Your session ended. Please sign in again.'); stopLoops(); setStatus('signedout'); }
        throw e;
      } finally { refreshing = null; }
    })();
    return refreshing;
  }
  async function signIn(email, pw) { DV.fresh = true; var j = await http('/auth/v1/token?grant_type=password', { method: 'POST', auth: false, body: { email: email, password: pw } }); S = sessFrom(j); saveSession(); }
  async function signUp(email, pw) {
    DV.fresh = true;
    var j = await http('/auth/v1/signup', { method: 'POST', auth: false, body: { email: email, password: pw } });
    if (j && j.access_token) { S = sessFrom(j); saveSession(); return { signedIn: true }; }
    return { signedIn: false };
  }
  async function ensureWs() {
    var c = null; try { c = JSON.parse(lget(LS_WS)); } catch (e) {}
    if (c && S && c.user === S.user.id && c.ws) return c.ws;
    var ws = await http('/rest/v1/rpc/ensure_workspace', { method: 'POST', body: {} });
    if (ws && typeof ws === 'object') ws = ws.ensure_workspace || ws.id || ws[0];
    lset(LS_WS, JSON.stringify({ user: S.user.id, ws: ws }));
    return ws;
  }

  // ---------- rows ----------
  var enc = encodeURIComponent;
  // Round 148: the cloud returns at most 1000 rows per request. This account has more, so keys past the first 1000 were never
  // seen (Sync check said "only on this device", changes from another device were never pulled). Read page after page, sorted by key.
  async function fetchRows(ws, light) {
    var base = '/rest/v1/kv?workspace_id=eq.' + ws + '&key=not.like.' + HB_PREFIX + '*&select=' + (light ? 'key,version' : 'key,value,version') + '&order=key.asc', out = [], seen = {};
    for (var pg = 0; pg < 30; pg++) {
      var a = (await http(base + '&limit=1000&offset=' + (pg * 1000))) || [], fresh = 0;
      a.forEach(function (r) { if (!seen[r.key]) { seen[r.key] = 1; out.push(r); fresh++; } });
      if (a.length < 1000 || !fresh) break;
    }
    return out;
  }
  async function fetchRow(ws, key) { var a = await http('/rest/v1/kv?workspace_id=eq.' + ws + '&key=eq.' + enc(key) + '&select=key,value,version'); return (a && a[0]) || null; }
  async function insertRow(ws, key, value) {
    try { var a = await http('/rest/v1/kv', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { workspace_id: ws, key: key, value: value } }); return (a && a[0]) || null; }
    catch (e) { if (e.status === 409) return null; throw e; }
  }
  async function updateRow(ws, key, value, ver) {
    var a = await http('/rest/v1/kv?workspace_id=eq.' + ws + '&key=eq.' + enc(key) + '&version=eq.' + ver, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { value: value, version: (+ver || 0) + 1 } });   // Round 67: the version is raised here too, so two devices saving at once are noticed even if the cloud's own counter is missing
    return (a && a[0]) || null;
  }

  // ---------- status pill, menu, banner, toast ----------
  function toast(m) {
    var t = document.createElement('div'); t.className = 'bk-toast'; t.textContent = m; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 4500);
  }
  var LABEL = { off: 'Cloud', signedout: 'Sign in', syncing: 'Syncing…', synced: 'Synced', offline: 'Offline', error: 'Sync problem', pending: 'Update ready', waiting: 'Waiting to send' };
  function setStatus(s, detail) {
    ST.status = s; ST.detail = detail || '';
    try { (ST.hist = ST.hist || []).push([Date.now() % 1e6, s, String(detail || '').slice(0, 40), (new Error().stack || '').split('\n').slice(2, 4).map(function (x) { return x.trim().replace(/^at /, '').slice(0, 50); }).join(' < ')]); if (ST.hist.length > 25) ST.hist.shift(); } catch (e) {}
    var p = $('cloudPill'); if (!p) return;
    if (p.getAttribute('data-s') !== s) p.setAttribute('data-s', s);
    var lbEl = p.querySelector('.cl-lb');
    var lb = (LABEL[s] || s) + (ST.pendN && (s === 'offline' || s === 'error' || s === 'syncing' || s === 'waiting') ? ' · ' + ST.pendN : '');
    if (lbEl && lbEl.textContent !== lb) lbEl.textContent = lb;
    var ti = (detail || '') ? LABEL[s] + ': ' + detail : (s === 'offline' ? 'Offline: changes are saved on this device and will be sent when you are back online' : s === 'synced' ? 'All changes are saved to the cloud' : 'Cloud sync');
    if (p.title !== ti) p.title = ti;
  }
  function drafts() {
    var docs = [document]; ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); try { if (f && f.contentDocument) docs.push(f.contentDocument); } catch (e) {} });
    for (var i = 0; i < docs.length; i++) {
      try { var ae = docs[i].activeElement; if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && !/^(checkbox|radio|button|submit|range|file)$/i.test(ae.type || '') && !ae.readOnly && !ae.closest('#cloudLogin')) return true; } catch (e) {}   // Round 37: never reload while a box is focused
      var els = docs[i].querySelectorAll('input,textarea');
      for (var j = 0; j < els.length; j++) {
        var e = els[j], t = (e.type || 'text').toLowerCase();
        if (!e.value || e.readOnly || e.disabled || e.closest('#cloudLogin') || ['text', 'tel', 'email', 'number', 'url', ''].indexOf(t) < 0 && e.tagName !== 'TEXTAREA') continue;
        if (e.id === 'crmQ' || e.id === 'tkQ' || t === 'search') continue;
        return true;
      }
    }
    // Round 137: a leftover overlay that is hidden (or left behind by a section you switched away from)
    // used to count as "a pop-up is open" for the rest of the session and held every update back.
    var ovs = document.querySelectorAll('.cm-ov,.fu-ov,.st-ov,.ld-ov,.tc-ov');
    for (var o = 0; o < ovs.length; o++) { var ov = ovs[o]; if (ov.offsetParent || ov.getClientRects().length) return true; }
    return false;
  }
  function banner(on) {
    var b = $('cloudBanner');
    if (!on) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement('div'); b.id = 'cloudBanner'; b.className = 'cl-banner';
    b.innerHTML = '<span>An update from your other device is waiting. It applies by itself when you pause.<b id="cloudWhy" style="display:block;font-weight:600;opacity:.8"></b></span><button type="button" class="cb p" id="cloudApplyNow">Apply now</button><span class="cl-small">Half-typed text in a box is kept until you add or clear it.</span>';
    document.body.appendChild(b);
    $('cloudApplyNow').addEventListener('click', function () { ST.forced = true; ST.holdUntil = 0; ST.applyLog = []; cycle(true); });
  }
  function openMenu() {
    var m = $('cloudMenu'); if (m) { m.remove(); return; }
    var n = 0; try { n = (JSON.parse(lget(LS_CONFLICTS)) || []).length; } catch (e) {}
    m = document.createElement('div'); m.id = 'cloudMenu'; m.className = 'cl-menu';
    m.innerHTML = '<div class="cl-who">' + (S ? 'Signed in as<br><b>' + esc(S.user && S.user.email) + '</b>' : 'Not signed in') + '</div>' +
      '<div class="cl-small">' + esc(ST.status === 'synced' ? 'All changes are in the cloud.' : ST.status === 'offline' ? 'Offline. Changes are saved on this device.' : ST.detail || LABEL[ST.status] || '') + '</div>' +
      (S && ST.why ? '<div class="cl-small">Waiting because: ' + esc(ST.why) + '.</div><button type="button" data-c="apply">Apply now</button>' : '') +
      (S ? '<button type="button" data-c="sync">Sync now</button><button type="button" data-c="dev">Devices &amp; settings</button>' : '<button type="button" data-c="login">Sign in</button>') +
      (n ? '<button type="button" data-c="conf">Download conflict log (' + n + ')</button>' : '') +
      (S ? '<button type="button" data-c="out">Sign out</button>' : '');
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c'); if (!c) return; m.remove();
      if (c === 'sync') { setStatus('syncing'); ST.syncSince = Date.now(); ST.nudged = 0; (ST.ws ? cycle(true) : start()).then(function () { toast(ST.status === 'synced' ? 'Synced' : LABEL[ST.status]); }); }   // Round 137: with no workspace yet, cycle() returns at once and nothing happens — reconnect instead
      else if (c === 'apply') { ST.forced = true; ST.holdUntil = 0; ST.applyLog = []; cycle(true); }
      else if (c === 'dev') { if (window.hubSettings) window.hubSettings.open('sync'); }
      else if (c === 'login') showLogin('');
      else if (c === 'out') signOut();
      else if (c === 'conf') { var blob = new Blob([lget(LS_CONFLICTS) || '[]'], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sync-conflicts.json'; document.body.appendChild(a); a.click(); a.remove(); }
    });
    setTimeout(function () { document.addEventListener('click', function off(e) { if (!m.contains(e.target) && e.target.id !== 'cloudPill' && !e.target.closest('#cloudPill')) { m.remove(); } document.removeEventListener('click', off); }); }, 0);
  }

  // ---------- login screen ----------
  var mode = 'in';
  function showLogin(msg, recovery) {
    var o = $('cloudLogin');
    if (!o) {
      o = document.createElement('div'); o.id = 'cloudLogin'; o.className = 'cl-login'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
      o.innerHTML = '<form class="cl-card" autocomplete="on" novalidate><div class="cl-logo"></div><h2 id="clTitle">Sign in</h2><p class="cl-sub" id="clSub">Your Day End Report, deals, tickets and tasks, on every device.</p>' +
        '<label id="clEmailL">Email<input id="clEmail" type="email" autocomplete="username" placeholder="you@example.com"></label>' +
        '<label>Password<input id="clPass" type="password" autocomplete="current-password" placeholder="Password"></label>' +
        '<div class="cl-msg" id="clMsg" role="alert"></div>' +
        '<button type="submit" class="cb p cl-go" id="clGo">Sign in</button>' +
        '<div class="cl-links"><a href="#" id="clSwitch">Create account</a><a href="#" id="clForgot">Forgot password?</a></div>' +
        '<a href="#" class="cl-skip" id="clSkip">Use this device only for now</a></form>';
      document.body.appendChild(o);
      o.querySelector('form').addEventListener('submit', onSubmit);
      $('clSwitch').addEventListener('click', function (e) { e.preventDefault(); mode = mode === 'in' ? 'up' : 'in'; paint(); });
      $('clForgot').addEventListener('click', async function (e) {
        e.preventDefault(); var em = $('clEmail').value.trim(); if (!em) return say('Type your email first, then press "Forgot password?".', true);
        try { await http('/auth/v1/recover', { method: 'POST', auth: false, body: { email: em } }); say('If that email has an account, a reset link is on its way.', false); } catch (er) { say(er.offline ? 'You are offline.' : er.message, true); }
      });
      $('clSkip').addEventListener('click', function (e) { e.preventDefault(); try { sessionStorage.setItem('cloud_skip', '1'); } catch (x) {} o.remove(); setStatus('signedout'); });
    }
    if (recovery) mode = 'reset';
    paint(); if (msg) say(msg, true);
    setTimeout(function () { var f = $(mode === 'reset' ? 'clPass' : 'clEmail'); if (f) f.focus(); }, 30);
  }
  function say(t, bad) { var m = $('clMsg'); if (!m) return; m.textContent = t || ''; m.className = 'cl-msg' + (t ? (bad ? ' bad' : ' ok') : ''); }
  function paint() {
    if (!$('clTitle')) return;
    $('clTitle').textContent = mode === 'up' ? 'Create account' : mode === 'reset' ? 'Choose a new password' : 'Sign in';
    $('clGo').textContent = mode === 'up' ? 'Create account' : mode === 'reset' ? 'Save password' : 'Sign in';
    $('clSwitch').textContent = mode === 'up' ? 'I already have an account' : 'Create account';
    $('clEmailL').style.display = mode === 'reset' ? 'none' : '';
    $('clForgot').style.display = mode === 'in' ? '' : 'none'; $('clSwitch').style.display = mode === 'reset' ? 'none' : '';
    $('clPass').autocomplete = mode === 'in' ? 'current-password' : 'new-password';
    $('clSub').textContent = mode === 'reset' ? 'Type the new password for your account.' : 'Your Day End Report, deals, tickets and tasks, on every device.';
    say('', false);
  }
  async function onSubmit(e) {
    e.preventDefault();
    var em = $('clEmail').value.trim(), pw = $('clPass').value, go = $('clGo');
    if (mode !== 'reset' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return say('Type a valid email address.', true);
    if (!pw) return say('Type your password.', true);
    if (mode !== 'in' && pw.length < 6) return say('Use at least 6 characters for the password.', true);
    go.disabled = true; say('', false);
    try {
      if (mode === 'reset') {
        await http('/auth/v1/user', { method: 'PUT', auth: false, token: S && S.access, body: { password: pw } });
        try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {}
        saveSession(); closeLogin(); toast('Password updated.'); start(); return;
      }
      if (mode === 'up') {
        var r = await signUp(em, pw);
        if (!r.signedIn) { go.disabled = false; mode = 'in'; paint(); return say('Account created. Check your email to confirm it, then sign in.', false); }
      } else await signIn(em, pw);
      closeLogin(); start();
    } catch (er) {
      say(er.offline ? 'You are offline. Connect to the internet to sign in.' : (/invalid login/i.test(er.message) ? 'Wrong email or password.' : er.message), true);
    } finally { go.disabled = false; }
  }
  function closeLogin() { var o = $('cloudLogin'); if (o) o.remove(); }

  // ---------- sync ----------
  function backupLocal() { try { if (window.hubBackup) window.hubBackup.backup('before-cloud'); } catch (e) {} }
  function askChoice() {
    return new Promise(function (res) {
      var o = document.createElement('div'); o.className = 'cl-login'; o.id = 'cloudChoice';
      o.innerHTML = '<div class="cl-card"><h2>Your cloud already has data</h2><p class="cl-sub">This device also has saved data, and the two are different. What should happen?</p>' +
        '<button type="button" class="cb p cl-go" data-c="cloud">Use the cloud data (recommended for a new device) – anything only on this device is kept too</button>' +
        '<button type="button" class="cb cl-go" data-c="merge">Combine both</button>' +
        '<button type="button" class="cb cl-go" data-c="cancel">Cancel and sign out</button>' +
        '<p class="cl-small">A backup of this device\'s data is downloaded first, so nothing is lost.</p></div>';
      document.body.appendChild(o);
      o.addEventListener('click', function (e) { var c = e.target.getAttribute && e.target.getAttribute('data-c'); if (c) { o.remove(); res(c); } });
    });
  }
  // Round 46: a full reload is only used for the very first cloud load and for data that is held in memory by hub modules
  // (and then only while you are idle). It is rate limited silently: no pop-up, no message.
  function cloudReload(ms) {
    var now = Date.now(), L = [];
    try { L = JSON.parse(sessionStorage.getItem('cloud_rl') || '[]').filter(function (t) { return now - t < 60000; }); } catch (e) {}
    if (L.length >= 3) { var lv = 1; try { lv = (+sessionStorage.getItem('cloud_rl_lv') || 0) + 1; sessionStorage.setItem('cloud_rl_lv', String(lv)); } catch (e) {} window.__cloudApplying = false; ST.holdUntil = now + Math.min(300000, 20000 * Math.pow(2, lv - 1)); return false; }   // Round 150: the wait grows while updates keep coming
    if (!L.length) { try { sessionStorage.removeItem('cloud_rl_lv'); } catch (e) {} }
    L.push(now); try { sessionStorage.setItem('cloud_rl', JSON.stringify(L)); } catch (e) {}
    setTimeout(function () { location.reload(); }, ms); return true;
  }
  // ---------- Round 46: apply updates in place, never while you are busy ----------
  var VOLATILE = ['hub_runlog_v1', 'hub_msgauto_v1', 'hub_flows_v1', 'hub_hist_v1'];                       // background records: merged silently
  var LIVE = ['hub_r165_saved', 'hub_r312_shop', 'hub_r312_pc2', 'hub_r312_tree', 'hub_r312_tiers', 'followTasks_v1', 'smartText_v1', 'hub_auto2_v1', 'hub_hr_v1', 'hub_snippets_v1', 'hub_order_v1', 'hub_order_side_v1', 'hub_tools_hidden_v1', 'hub_feat_v1', 'hub_qa_cfg_v1', 'hub_tools_cfg_v1', 'hub_chips_v1', 'hub_etpl_v1', 'hub_templates'];   // modules re-read these on a change event
  var FRAME_OF = { dayEndReport_v6: 'fDay', dealsTracker_v1: 'fDeals' };                                      // only that frame is redrawn
  var IDLE_MS = CFG.idleMs != null ? CFG.idleMs : 12000, hooked = {};
  function frameDocs() { var out = [document]; ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.documentElement) out.push(f.contentDocument); } catch (e) {} }); return out; }
  function trackActivity() {
    frameDocs().forEach(function (d) {
      if (d.__clAct) return; d.__clAct = 1;
      ['keydown', 'input', 'pointerdown', 'touchstart', 'wheel', 'touchmove'].forEach(function (n) { d.addEventListener(n, function () { ST.lastAct = Date.now(); }, { capture: true, passive: true }); });
    });
  }
  function autoOff() { return lget('hub_cloud_auto') === '0'; }
  function idleEnough() { trackActivity(); return Date.now() - (ST.lastAct || 0) >= IDLE_MS || (document.hidden && !drafts()); }
  function notifyHub(keys) { keys.forEach(function (k) { try { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: lget(k), storageArea: window.localStorage })); } catch (e) {} }); }
  function reloadFrame(id) {
    try {
      var f = $(id), w = f && f.contentWindow; if (!w) return;
      var y = 0; try { y = w.scrollY || (w.document.scrollingElement || {}).scrollTop || 0; } catch (e) {}
      f.addEventListener('load', function once() { f.removeEventListener('load', once); [0, 250, 800].forEach(function (ms) { setTimeout(function () { try { f.contentWindow.scrollTo(0, y); } catch (e) {} }, ms); }); });
      w.location.reload();
    } catch (e) {}
  }
  function tooBusyLoop() { var now = Date.now(); ST.applyLog = (ST.applyLog || []).filter(function (t) { return now - t < 60000; }); return ST.applyLog.length >= 6; }
  async function maybeApply() {
    var ks = Object.keys(ST.needApply); if (!ks.length) { ST.waitSince = 0; banner(false); return false; }
    var plan = [], i, k, R, L, B, cf, merged;
    for (i = 0; i < ks.length; i++) {          // work out what each update would change on THIS device
      k = ks[i]; R = ST.needApply[k]; L = lget(k); B = await bget(k); cf = [];
      if (L == null || (B && B.ws === ST.ws && sameData(L, B.value))) merged = R.value;
      else if (L === R.value) merged = L;
      else merged = mergeStr(B && B.ws === ST.ws ? B.value : null, L, R.value, cf);
      if (L != null && sameData(L, merged)) { await bput({ key: k, ws: ST.ws, version: R.version, value: R.value }); delete ST.needApply[k]; continue; }   // nothing would change: no redraw, no reload
      plan.push({ k: k, R: R, merged: merged, cf: cf });
    }
    if (!plan.length) { ST.waitSince = 0; banner(false); return false; }
    var needsIdle = plan.some(function (p) { return VOLATILE.indexOf(p.k) < 0; }), full = plan.some(function (p) { return VOLATILE.indexOf(p.k) < 0 && LIVE.indexOf(p.k) < 0 && !FRAME_OF[p.k]; });
    var heavy = plan.some(function (p) { return !!FRAME_OF[p.k] || (VOLATILE.indexOf(p.k) < 0 && LIVE.indexOf(p.k) < 0); });
    var why = ST.forced ? '' : (autoOff() && needsIdle) ? 'automatic apply is switched off' : (drafts() && needsIdle) ? 'a box on this device has text in it (or a pop-up is open)' : (heavy && !idleEnough()) ? 'the app is in use' : tooBusyLoop() ? 'too many updates in one minute' : (full && Date.now() < (ST.holdUntil || 0)) ? 'waiting after a reload' : '';
    ST.why = why;
    if (why) {
      if (!ST.waitSince) ST.waitSince = Date.now();
      if (Date.now() - ST.waitSince > (window.matchMedia && window.matchMedia('(max-width:820px)').matches ? 180000 : 20000) || autoOff()) { banner(true); setStatus('pending'); try { var cw = $('cloudWhy'); if (cw) cw.textContent = 'Waiting because: ' + why + '.'; } catch (e) {} }
      return false;
    }
    var frames = {};
    for (i = 0; i < plan.length; i++) {
      var p = plan[i]; logConflicts(p.k, p.cf);
      // Round 67: if an update from the cloud would leave this device with FEWER Day End entries, this device's current data is backed up first (the backup keeps the fullest copy)
      if (p.k === 'dayEndReport_v6') { try { if (hbCount(p.merged).entries < hbCount(lget(p.k)).entries) await hbRun(true); } catch (e) {} }
      lset(p.k, p.merged); await bput({ key: p.k, ws: ST.ws, version: p.R.version, value: p.R.value }); delete ST.needApply[p.k];
      if (FRAME_OF[p.k]) frames[FRAME_OF[p.k]] = 1;
    }
    ST.forced = false; ST.waitSince = 0; ST.why = ''; banner(false); (ST.applyLog = ST.applyLog || []).push(Date.now());
    window.__cloudApplying = true; setTimeout(function () { window.__cloudApplying = false; }, 2500);
    notifyHub(plan.map(function (p) { return p.k; }));
    if (full) { if (cloudReload(300)) return true; }
    Object.keys(frames).forEach(reloadFrame);
    return false;
  }

  // ---------- Round 67: hourly backup (the "All days" report + the data to rebuild it), replaced every hour ----------
  // Saved on this device and in the cloud (one row per device that is replaced in place, so it never grows), plus one extra
  // row that keeps the FULLEST copy that was replaced – so if the data ever shrinks, the full copy is still there.
  var HB_LS = 'hub_hourly_v1', HB_AT = 'hub_hourly_at', HB_BEST_N = 'hub_hourly_bestn', HB_EVERY = 3600e3;
  function hbCount(daysJson) {
    var n = 0, d = 0; try { var o = JSON.parse(daysJson || 'null') || {}; var ds = o.days || {}; Object.keys(ds).forEach(function (k) { var c = 0, hs = (ds[k] && ds[k].hours) || {}; Object.keys(hs).forEach(function (h) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) { c += ((hs[h] || {})[sk] || []).length; }); }); if (c) { d++; n += c; } }); } catch (e) {}
    return { days: d, entries: n };
  }
  function hbReportText() {
    try { var f = $('fDay'), w = f && f.contentWindow; if (w) { var t = w.eval("(function(){var m=periodMode;periodMode='all';try{return periodReportText()}finally{periodMode=m}})()"); if (t && String(t).length > 20) return String(t); } } catch (e) {}
    return '';
  }
  function hbMake() {
    var dj = lget('dayEndReport_v6'), wj = lget('dealsTracker_v1'), c = hbCount(dj), text = hbReportText();
    var data = { dayEndReport_v6: dj, dealsTracker_v1: wj };
    SYNC_KEYS.forEach(function (k) { if (data[k] == null) { var v = lget(k); if (v != null) data[k] = v; } });   // Round 83: the backup holds everything that syncs (tickets, tasks, lost deals, notes…), not only Day End + Won Deals
    return { v: 1, at: new Date().toISOString(), device: devId(), name: lget('hub_device_name') || '', days: c.days, entries: c.entries, text: text, data: data };
  }
  function hbSaveLocal(b) {
    b = Object.assign({}, b, { data: b.data ? { dayEndReport_v6: b.data.dayEndReport_v6, dealsTracker_v1: b.data.dealsTracker_v1 } : null });   // Round 83: the copy kept on this device stays as before (Day End + Won Deals) so it still fits; the cloud copy has everything
    var s = JSON.stringify(b); if (lset(HB_LS, s)) return true;
    b = { v: b.v, at: b.at, device: b.device, name: b.name, days: b.days, entries: b.entries, text: b.text, data: null }; return lset(HB_LS, JSON.stringify(b));   // no room for the data: at least the report
  }
  async function hbUpsert(key, value) {
    var r = await fetchRow(ST.ws, key);
    if (!r) { var row = await insertRow(ST.ws, key, value); if (row) return row; r = await fetchRow(ST.ws, key); if (!r) return null; }
    return await updateRow(ST.ws, key, value, r.version);
  }
  async function hbCloud(b) {
    if (!S || !ST.ws) return false;
    var me = devId(), kLatest = HB_PREFIX + me, kBest = HB_PREFIX + 'best_' + me, old = await fetchRow(ST.ws, kLatest);
    if (old) {   // the copy that is about to be replaced is kept as the "fullest" copy when it holds more than the one kept so far
      var oldN = 0; try { oldN = (JSON.parse(old.value) || {}).entries || 0; } catch (e) {}
      var bestN = +lget(HB_BEST_N); if (isNaN(bestN)) { var br = await fetchRow(ST.ws, kBest); bestN = 0; try { bestN = br ? (JSON.parse(br.value) || {}).entries || 0 : 0; } catch (e) {} }
      if (oldN > b.entries && oldN > bestN) { if (await hbUpsert(kBest, old.value)) lset(HB_BEST_N, String(oldN)); }   // only when the data got smaller
    }
    var ok = !!(await hbUpsert(kLatest, JSON.stringify(b)));
    // Round 83: one copy per day for the last 14 days (14 slots that are reused in turn, so nothing has to be deleted); the newest copy of the day replaces the earlier one of that day
    try { var dn = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); await hbUpsert(HB_PREFIX + 'day' + (dn % 14) + '_' + me, JSON.stringify(b)); } catch (e) {}
    return ok;
  }
  // ---------- Round 68: "Sync check" – shows exactly where this device and the cloud differ, and why an update is waiting ----------
  function rowCnt(k, v) {
    try { var o = JSON.parse(v); if (k === 'dayEndReport_v6') { var c = hbCount(v); return c.days + ' days · ' + c.entries + ' entries'; } if (Array.isArray(o)) return o.length + ' items'; if (o && typeof o === 'object') return Object.keys(o).length + ' items'; } catch (e) {}
    return v == null ? 'none' : String(v).length + ' chars';
  }
  async function syncCheck() {
    if (!S || !ST.ws) return { ok: false, msg: 'Not signed in' };
    var out = { ok: true, ws: String(ST.ws).slice(0, 8), device: devId().slice(0, 6), status: ST.status, why: ST.why || '', waiting: Object.keys(ST.needApply), lastPull: ST.lastPull || 0, auto: !autoOff(), live: !!RT.on, rows: [], err: '' };
    var rows = []; try { rows = await fetchRows(ST.ws, false); } catch (e) { out.ok = false; out.err = e.offline ? 'offline' : String(e.message || e).slice(0, 80); return out; }
    var by = {}; rows.forEach(function (r) { by[r.key] = r; });
    for (var i = 0; i < SYNC_KEYS.length; i++) {
      var k = SYNC_KEYS[i], L = lget(k), R = by[k], B = await bget(k); if (L == null && !R) continue;
      var st, same = L != null && R && sameData(L, R.value), baseOk = B && B.ws === ST.ws, mine = L != null && !(baseOk && sameData(B.value, L)), theirs = R && !(baseOk && B.version === R.version);
      st = same ? 'same' : !R ? 'only on this device (not sent yet)' + (ST.pushFail[k] ? ' – ' + ST.pushFail[k].why : '') : L == null ? 'only in the cloud (not here yet)' : mine && theirs ? 'both changed' : mine ? 'this device has changes not sent' + (stormHold(k) ? ' – slowed down because it keeps changing' : '') : theirs ? 'the cloud has changes not applied here' : 'differs';
      out.rows.push({ key: k, state: st, fail: ST.pushFail[k] ? ST.pushFail[k].why : '', same: !!same, here: rowCnt(k, L), cloud: R ? rowCnt(k, R.value) : 'none', ver: R ? R.version : null, base: baseOk ? B.version : null });
    }
    return out;
  }
  async function fixNow() {   // send what this device has, bring in what the cloud has (nothing is removed on either side), apply it now
    ST.forced = true; ST.holdUntil = 0; ST.applyLog = []; ST.pushFail = {}; ST.storm = {}; ST.fullPull = true; ST.lastPull = 0;
    await cycle(true); ST.forced = true; await cycle(true); ST.forced = false;
    return syncCheck();
  }
  var hbBusy = false;
  async function hbRun(force) {
    if (hbBusy) return null; hbBusy = true;
    try {
      var last = +lget(HB_AT) || 0; if (!force && Date.now() - last < HB_EVERY - 30000) return null;
      var b = hbMake(); if (!b.text && !b.entries && !force) return null;
      hbSaveLocal(b); lset(HB_AT, String(Date.now()));
      try { await hfWrite(b, false); } catch (e) {}   // Round 114: the chosen report file (if any) is rewritten
      var cloud = false, err = '';
      try { cloud = await hbCloud(b); } catch (e) { err = e.offline ? 'offline' : String(e.message || e).slice(0, 80); }
      lset('hub_hourly_cloud', JSON.stringify({ at: b.at, ok: cloud, err: err }));
      return { backup: b, cloud: cloud, err: err };
    } catch (e) { return null; } finally { hbBusy = false; }
  }
  // Round 114: the All days report as one HTML page, always the same file name; optional "write this file every hour" (computer browsers that can overwrite a chosen file)
  function hbHtml(b, snap) {
    var e = function (x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }, when = '';
    try { when = new Date(b.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }); } catch (x) {}
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Day End Report – all days</title><style>body{background:#000;color:#eee;font:14px/1.55 ui-monospace,Menlo,Consolas,monospace;margin:0;padding:18px}main{max-width:920px;margin:0 auto}h1{font-size:1.15rem;margin:0 0 4px}.meta{color:#999;margin:0 0 16px}pre{white-space:pre-wrap;word-wrap:break-word;margin:0}</style></head><body><main><h1>Day End Report – all days</h1><p class="meta">Saved ' + e(when) + ' · ' + e(b.days) + ' days · ' + e(b.entries) + ' entries</p><pre>' + e(b.text || 'No report yet.') + '</pre></main>' + (snap ? '<script type="application/json" id="hubBackupData">' + JSON.stringify(snap).replace(/</g, '\\u003c') + '</' + 'script>' : '') + '</body></html>';   // R223: a backup file = the All days report, with the restorable data tucked inside
  }
  window.hubBackupPage = { page: function (snap) { return hbHtml(hbMake(), snap); }, report: hbReportText, html: hbHtml };   // R223: also there before the cloud is set up (used by the Backup button and the automatic daily copy)
  var HF_IDB = 'hubHbFile', hfMem = null;
  function hfOpen(cb) { try { var rq = indexedDB.open(HF_IDB, 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('h'); }; rq.onsuccess = function () { cb(rq.result); }; rq.onerror = function () { cb(null); }; } catch (e) { cb(null); } }
  function hfGet() { return new Promise(function (res) { if (hfMem) return res(hfMem); hfOpen(function (db) { if (!db) return res(null); try { var r = db.transaction('h').objectStore('h').get('file'); r.onsuccess = function () { hfMem = r.result || null; res(hfMem); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } }); }); }
  function hfPut(h) { hfMem = h; return new Promise(function (res) { hfOpen(function (db) { if (!db) return res(false); try { var t = db.transaction('h', 'readwrite'); t.objectStore('h').put(h, 'file'); t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); }; } catch (e) { res(false); } }); }); }   // a handle that cannot be saved still works until the page closes
  function hfSupported() { return typeof window.showSaveFilePicker === 'function'; }
  function hfLog(o) { var c = {}; try { c = JSON.parse(lget('hub_hourly_file') || '{}') || {}; } catch (e) {} Object.keys(o).forEach(function (k) { c[k] = o[k]; }); lset('hub_hourly_file', JSON.stringify(c)); }
  async function hfWrite(b, ask) {
    var h = await hfGet(); if (!h) return { ok: false, why: 'no file chosen' };
    try {
      var perm = h.queryPermission ? await h.queryPermission({ mode: 'readwrite' }) : 'granted';
      if (perm !== 'granted') { if (!ask) { hfLog({ need: true }); hfNotice(); return { ok: false, why: 'needs permission' }; } perm = h.requestPermission ? await h.requestPermission({ mode: 'readwrite' }) : 'denied'; if (perm !== 'granted') return { ok: false, why: 'permission refused' }; }
      var w = await h.createWritable(); await w.write(hbHtml(b)); await w.close();   // createWritable() starts empty, so the file is replaced
      hfLog({ at: Date.now(), name: h.name || '', need: false, err: '' }); return { ok: true };
    } catch (e) { hfLog({ err: String(e && e.message || e).slice(0, 80) }); return { ok: false, why: String(e && e.message || e).slice(0, 80) }; }
  }
  function hfNotice() {
    try { if (!window.hubKit || !window.hubKit.notice) return; window.hubKit.notice({ id: 'hbfile', html: 'The hourly report file needs your OK to be updated.', buttons: [{ label: 'Allow', primary: true, fn: async function () { var b = null; try { b = JSON.parse(lget(HB_LS) || 'null'); } catch (e) {} b = b || hbMake(); var r = await hfWrite(b, true); try { window.hubLib.toast(r.ok ? 'Report file updated' : 'Not updated: ' + r.why); } catch (e) {} } }, { label: 'Later' }] }); } catch (e) {}
  }
  async function hfPick() {
    if (!hfSupported()) return { ok: false, why: 'unsupported' };
    try { var h = await window.showSaveFilePicker({ suggestedName: 'day-end-all-days.html', types: [{ description: 'HTML report', accept: { 'text/html': ['.html'] } }] }); await hfPut(h); hfLog({ name: h.name || 'day-end-all-days.html', need: false, err: '' }); var b = null; try { b = JSON.parse(lget(HB_LS) || 'null'); } catch (e) {} if (!b) b = hbMake(); return await hfWrite(b, true); }
    catch (e) { return { ok: false, why: e && e.name === 'AbortError' ? 'cancelled' : String(e && e.message || e).slice(0, 80) }; }
  }
  function hfInfo() { var c = {}; try { c = JSON.parse(lget('hub_hourly_file') || '{}') || {}; } catch (e) {} return { supported: hfSupported(), name: c.name || '', at: c.at || 0, need: !!c.need, err: c.err || '' }; }
  function hbInfo() {
    var b = null, c = null; try { b = JSON.parse(lget(HB_LS) || 'null'); } catch (e) {} try { c = JSON.parse(lget('hub_hourly_cloud') || 'null'); } catch (e) {}
    return { at: b && b.at, days: b ? b.days : 0, entries: b ? b.entries : 0, hasData: !!(b && b.data), cloudOk: !!(c && c.ok), cloudAt: c && c.at, cloudErr: c && c.err, hasReport: !!(b && b.text) };
  }
  function hbDownload(kind) {
    var b = null; try { b = JSON.parse(lget(HB_LS) || 'null'); } catch (e) {} if (!b) return false;
    var day = String(b.at || '').slice(0, 10), name = kind === 'html' ? 'day-end-all-days.html' : kind === 'json' ? 'day-end-backup-' + day + '.json' : 'day-end-all-days-' + day + '.txt', body = kind === 'html' ? hbHtml(b) : kind === 'json' ? JSON.stringify(b) : (b.text || '');
    try { var blob = new Blob([body], { type: kind === 'html' ? 'text/html' : kind === 'json' ? 'application/json' : 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 500); return true; } catch (e) { return false; }
  }
  async function hbList() {
    if (!S || !ST.ws) return [];
    var rows = (await http('/rest/v1/kv?workspace_id=eq.' + ST.ws + '&key=like.' + HB_PREFIX + '*&select=key,version')) || [], out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = await fetchRow(ST.ws, rows[i].key), o = null; try { o = JSON.parse(r.value); } catch (e) {} if (!o) continue;
      out.push({ key: rows[i].key, at: o.at, days: o.days || 0, entries: o.entries || 0, name: o.name || '', best: rows[i].key.indexOf(HB_PREFIX + 'best_') === 0, daily: /^hourly_alldays_day\d+_/.test(rows[i].key), mine: rows[i].key.slice(-devId().length) === devId(), hasData: !!o.data });
    }
    return out.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
  }
  // restoring only ADDS what is missing (days, entries, Won Deals); nothing that is there now is removed
  function hbUnion(cur, bak) {
    var added = 0, o = {}; try { o = JSON.parse(cur || 'null') || {}; } catch (e) { o = {}; } o.v = o.v || 6; o.days = o.days || {};
    var b = {}; try { b = JSON.parse(bak || 'null') || {}; } catch (e) {}
    Object.keys(b.days || {}).forEach(function (k) {
      var bd = b.days[k]; if (!bd) return;
      if (!o.days[k]) { o.days[k] = bd; added++; return; }
      var hs = bd.hours || {}; o.days[k].hours = o.days[k].hours || {};
      Object.keys(hs).forEach(function (h) {
        var cs = o.days[k].hours[h]; if (!cs) { o.days[k].hours[h] = hs[h]; added++; return; }
        ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) {
          var have = (cs[sk] = cs[sk] || []).map(function (x) { return JSON.stringify(x && x.id != null ? x.id : x); }), at = hs[h].at && hs[h].at[sk];
          (hs[h][sk] || []).forEach(function (e, i) { var key = JSON.stringify(e && e.id != null ? e.id : e); if (have.indexOf(key) >= 0) return; cs[sk].push(e); added++; if (at && at[i] != null) { cs.at = cs.at || {}; cs.at[sk] = cs.at[sk] || []; while (cs.at[sk].length < cs[sk].length - 1) cs.at[sk].push(null); cs.at[sk].push(at[i]); } });
        });
      });
    });
    return { text: JSON.stringify(o), added: added };
  }
  function hbUnionWon(cur, bak) {
    var a = [], b = []; try { a = JSON.parse(cur || '[]') || []; b = JSON.parse(bak || '[]') || []; } catch (e) {} if (!Array.isArray(a)) a = []; if (!Array.isArray(b)) b = [];
    var ids = {}; a.forEach(function (x) { if (x && x.id != null) ids[x.id] = 1; }); var n = 0; b.forEach(function (x) { if (x && (x.id == null || !ids[x.id])) { a.push(x); n++; } });
    return { text: JSON.stringify(a), added: n };
  }
  // Round 83: generic "add what is missing" merge for any saved value (lists matched by id, otherwise by content; settings already here win)
  function hbUnionAny(cur, bak) {
    var a, b, n = 0; try { b = JSON.parse(bak); } catch (e) { return { text: null, added: 0 }; }
    if (cur == null) return { text: bak, added: 1 }; try { a = JSON.parse(cur); } catch (e) { return { text: null, added: 0 }; }
    function sig(x) { return x && typeof x === 'object' && x.id != null ? 'id:' + x.id : 'j:' + JSON.stringify(x); }
    function mg(x, y) {
      if (Array.isArray(x) && Array.isArray(y)) { var have = {}; x.forEach(function (e) { have[sig(e)] = 1; }); y.forEach(function (e) { if (!have[sig(e)]) { x.push(e); n++; } }); return x; }
      if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y)) { Object.keys(y).forEach(function (k) { if (!(k in x)) { x[k] = y[k]; n++; } else x[k] = mg(x[k], y[k]); }); return x; }
      return x;
    }
    var out = mg(a, b); return { text: n ? JSON.stringify(out) : null, added: n };
  }
  async function hbRestore(key) {
    var r = await fetchRow(ST.ws, key); if (!r) return { ok: false, msg: 'That backup is no longer in the cloud.' };
    var o = null; try { o = JSON.parse(r.value); } catch (e) {} if (!o || !o.data) return { ok: false, msg: 'That backup has no data to restore (only the report).' };
    await hbRun(true);   // this device's current data is backed up first
    var u = hbUnion(lget('dayEndReport_v6'), o.data.dayEndReport_v6), w = o.data.dealsTracker_v1 ? hbUnionWon(lget('dealsTracker_v1'), o.data.dealsTracker_v1) : { text: null, added: 0 };
    if (u.added) lset('dayEndReport_v6', u.text); if (w.added && w.text) lset('dealsTracker_v1', w.text);
    // Round 83: the other data in the backup (tickets, tasks, lost deals…) is ADDED the same way: whatever is missing comes back, nothing that is here now is removed or changed
    var more = 0; Object.keys(o.data).forEach(function (k) { if (k === 'dayEndReport_v6' || k === 'dealsTracker_v1' || SYNC_KEYS.indexOf(k) < 0 || o.data[k] == null) return; var r = hbUnionAny(lget(k), o.data[k]); if (r.added && r.text) { lset(k, r.text); more += r.added; } });
    return { ok: true, added: u.added + more, won: w.added };
  }
  function hbStart() { if (hbStart.on) return; hbStart.on = true; setTimeout(function () { hbRun(false); }, 45000); setInterval(function () { hbRun(false); }, 5 * 60000); }
  async function connect() {
    setStatus('syncing');
    ST.ws = await ensureWs();
    var w = await bget('__ws'), foreign = !!(w && w.ws && w.ws !== ST.ws);   // R220: this browser held ANOTHER account's data (signed in before as someone else): that data must never be copied into this account
    if (!w || w.ws !== ST.ws) { await bclear(!w ? ST.ws : null); await bput({ key: '__ws', ws: ST.ws }); }   // Round 66: a lost local database of the same account keeps the safety record
    var rows = await fetchRows(ST.ws), remote = {}; rows.forEach(function (r) { remote[r.key] = r; });
    var fresh = [], k, i, L, R, B, choice = 'cloud';
    var MM = metaAll();
    for (i = 0; i < SYNC_KEYS.length; i++) {
      k = SYNC_KEYS[i]; B = await bget(k);
      if (!(B && B.ws === ST.ws) && MM[k] && MM[k].ws === ST.ws && remote[k] && remote[k].version === MM[k].version) { await bput({ key: k, ws: ST.ws, version: remote[k].version, value: remote[k].value }); B = { ws: ST.ws }; }   // the cloud is unchanged since our last sync: it is the base
      if (!(B && B.ws === ST.ws)) fresh.push(k);
    }
    // A device that was only opened (never used) holds the Day End's built-in starter days. That is not "its own data":
    // it must not be merged into the cloud (it would bring back days that were deleted there), so it counts as empty.
    function starterOnly(k, L) {
      if (k !== 'dayEndReport_v6' || L == null) return false;
      try {
        var w = document.getElementById('fDay').contentWindow, seed = w.eval('SEED_DAYS'), d = JSON.parse(L).days || {}, ks = Object.keys(d);
        function cnt(day) { var n = 0; Object.keys((day && day.hours) || {}).forEach(function (h) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sec) { n += (day.hours[h][sec] || []).length; }); }); return n; }
        return ks.every(function (x) { return seed[x] && cnt(d[x]) <= cnt(seed[x]); });
      } catch (e) { return false; }
    }
    if (foreign) { backupLocal(); try { var pcf = JSON.parse(lget('hub_preconnect_v1') || '{}'); fresh.forEach(function (k) { var v0 = lget(k); if (v0 != null && !pcf[k]) pcf[k] = v0; }); lset('hub_preconnect_v1', JSON.stringify(pcf)); } catch (e) {} ldel('hub_r154_pool'); }   // a copy of the other account's data stays in this browser (hub_preconnect_v1 + the normal backup), nothing is lost
    var differ = !foreign && fresh.some(function (k) { return remote[k] && lget(k) != null && lget(k) !== remote[k].value && !starterOnly(k, lget(k)); });
    if (differ) { choice = await askChoice(); if (choice === 'cancel') { await signOut(); return; } backupLocal(); }
    var reload = false;
    for (i = 0; i < fresh.length; i++) {
      k = fresh[i]; L = lget(k); R = remote[k];
      if (foreign) { if (R) { if (L !== R.value) { lset(k, R.value); reload = true; } await bput({ key: k, ws: ST.ws, version: R.version, value: R.value }); } else if (L != null) { ldel(k); reload = true; } continue; }   // R220: another account's data is replaced by this account's cloud copy (or by nothing), never uploaded
      if (!R && L == null) continue;
      if (!R) { var row = await insertRow(ST.ws, k, L); if (row) await bput({ key: k, ws: ST.ws, version: row.version, value: L }); continue; }
      if (L == null || L === R.value || starterOnly(k, L)) { if (L !== R.value) { lset(k, R.value); reload = true; } await bput({ key: k, ws: ST.ws, version: R.version, value: R.value }); continue; }
      // Round 67 (sync fix, DATA LOSS): "Use the cloud data" used to REPLACE this device's data with the cloud copy, so everything
      // this device had not sent yet (a day of offline work, a phone that was cleared) was thrown away – and then removed on the
      // other devices too. Both choices now keep everything: the cloud copy wins where the two disagree, and anything that exists
      // only on this device is added to it. A copy of this device's data is also kept in the browser (hub_preconnect_v1).
      var cf = [], merged = choice === 'cloud' ? mergeStr(null, R.value, L, cf) : mergeStr(null, L, R.value, cf); logConflicts(k, cf);
      try { var pc = JSON.parse(lget('hub_preconnect_v1') || '{}'); if (!pc[k]) { pc[k] = L; lset('hub_preconnect_v1', JSON.stringify(pc)); } } catch (e) {}
      lset(k, merged); reload = true; await bput({ key: k, ws: ST.ws, version: R.version, value: R.value });
    }
    if (reload) { toast('Loading your cloud data…'); window.__cloudApplying = true; if (cloudReload(400)) return; }
    SYNC_KEYS.forEach(function (k) { ST.lastSeen[k] = lget(k); });
    setStatus('synced'); startLoops();
  }
  async function pushKey(k) {
    var L = lget(k), B = await bget(k), row, hasBase = !!(B && B.ws === ST.ws && !ST.recreate[k]);
    if (L == null) return;
    stormNote(k);
    row = hasBase ? await updateRow(ST.ws, k, L, B.version) : await insertRow(ST.ws, k, L);
    if (!row) {
      var R = await fetchRow(ST.ws, k);
      if (R) { ST.needApply[k] = R; delete ST.pushFail[k]; delete ST.recreate[k]; return; }   // somebody else saved first: merge below
      // Round 148: no cloud row at all. The saved "last synced" record was stale (row deleted or never stored), so the
      // update matched nothing for ever. Nothing exists in the cloud to overwrite, so create the row.
      if (hasBase) row = await insertRow(ST.ws, k, L);
    }
    if (row) { await bput({ key: k, ws: ST.ws, version: row.version, value: L }); ST.lastSeen[k] = L; delete ST.pushFail[k]; delete ST.recreate[k]; return; }
    pushFailed(k, 'the cloud did not accept the save');
  }
  // Round 149: storm guard. A key pushed 4 times within 60 s (two copies of the app overwriting each other, 330 KB each time) is held
  // back: 60 s, then 2 min ... up to 5 min while it goes on; resets after 5 quiet minutes. The newest value is sent when the hold ends.
  function stormHold(k) { var m = ST.storm[k]; return !!(m && Date.now() < m.until); }
  function stormNote(k) {
    var now = Date.now(), m = ST.storm[k] || (ST.storm[k] = { t: [], lvl: 0, until: 0, last: 0 });
    if (now - m.last > 300000) m.lvl = 0;
    m.last = now; m.t = m.t.filter(function (x) { return x > now - 60000; }); m.t.push(now);
    // Round 439: the Day End and Won Deals change with every entry, so four saves in a minute are normal work there. They are held
    // only after 10 saves in a minute, and for 10 to 40 seconds (before: 1 to 4 minutes, while the pill said "Synced").
    var own = !!FRAME_OF[k];
    if (m.t.length >= (own ? 10 : 4)) { m.lvl = Math.min(m.lvl + 1, 3); m.until = now + (own ? 5000 : 30000) * Math.pow(2, m.lvl); m.t = []; }
  }
  // Round 148: remember why a key could not be sent and wait longer before trying again (5 s, 10 s … 5 min)
  function pushFailed(k, why) { var f = ST.pushFail[k] || { n: 0 }; f.n++; f.why = why; f.at = Date.now(); f.next = f.at + Math.min(300000, 5000 * Math.pow(2, f.n - 1)); ST.pushFail[k] = f; }
  // Round 148: a key this device believes is synced (its saved "last synced" record matches) but that has NO row in the cloud
  // was never stored, or the row was removed. It is sent again (insert only, so a row that appeared meanwhile is merged, never overwritten).
  function missingRows(rows) {
    if (!rows || !rows.length) return;
    var have = {}; rows.forEach(function (r) { have[r.key] = 1; });
    SYNC_KEYS.forEach(function (k) { if (!have[k] && lget(k) != null && !ST.needApply[k]) ST.recreate[k] = true; });
  }
  async function pullAll() {
    if (ST.fullPull) {   // Round 68 "Fix now": compare every row's content, not just its version number
      ST.fullPull = false; var all = await fetchRows(ST.ws, false);
      missingRows(all);
      for (var j = 0; j < all.length; j++) { var q = all[j]; if (SYNC_KEYS.indexOf(q.key) < 0) continue; var Lq = lget(q.key); if (Lq == null || !sameData(Lq, q.value)) ST.needApply[q.key] = q; else { var Bq = await bget(q.key); if (!Bq || Bq.ws !== ST.ws || Bq.version !== q.version) await bput({ key: q.key, ws: ST.ws, version: q.version, value: q.value }); } }
      ST.lastPull = Date.now(); return;
    }
    var rows = await fetchRows(ST.ws, true);
    missingRows(rows);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i]; if (SYNC_KEYS.indexOf(r.key) < 0) continue;
      var B = await bget(r.key);
      if (!B || B.ws !== ST.ws || r.version !== B.version) { var R = await fetchRow(ST.ws, r.key); if (R) ST.needApply[r.key] = R; }   // Round 68: !== (was >): a row that was re-created in the cloud has a LOWER version and was never pulled again
    }
    ST.lastPull = Date.now();
  }
  async function cycle(force) {
    if (ST.busy && Date.now() - (ST.busyAt || 0) > 60000) ST.busy = false;   // a stuck cycle must never stop syncing for good
    if (ST.busy || !S || !ST.ws) return;
    ST.busy = true; ST.busyAt = Date.now();
    try {
      var pend = [], i, k, L, B;
      for (i = 0; i < SYNC_KEYS.length; i++) {
        k = SYNC_KEYS[i]; L = lget(k); B = await bget(k);
        if (L !== ST.lastSeen[k]) { ST.lastSeen[k] = L; ST.lastChange[k] = Date.now(); delete ST.pushFail[k]; }
        var dirty = L != null && (!B || B.ws !== ST.ws || !sameData(B.value, L) || !!ST.recreate[k]);
        if (dirty) ST.dirtyAt[k] = ST.dirtyAt[k] || Date.now(); else delete ST.dirtyAt[k];
        if (dirty && !ST.needApply[k] && (force || !ST.pushFail[k] || Date.now() >= ST.pushFail[k].next) && (force || !stormHold(k)) && (force || Date.now() - (ST.lastChange[k] || 0) >= DEBOUNCE)) pend.push(k);
      }
      ST.pendN = pend.length; try { var pl0 = $('cloudPill'), t0 = pend.length ? pend.length + ' change' + (pend.length === 1 ? '' : 's') + ' waiting to sync' : 'All changes synced'; if (pl0 && pend.length && pl0.getAttribute('title') !== t0) pl0.setAttribute('title', t0); } catch (e) {}
      if (pend.length) setStatus('syncing');
      for (i = 0; i < pend.length; i++) { try { await pushKey(pend[i]); } catch (e) { if (e.offline || e.status === 401 || !S) throw e; pushFailed(pend[i], String(e.message || e).slice(0, 80)); } }
      if (force || pend.length || Date.now() - ST.lastPull >= PULL) await pullAll();
      var reloading = await maybeApply();
      // Round 439: "Synced" only when nothing is held back, waiting for another try, or unsent for 4 seconds
      var held = []; for (i = 0; i < SYNC_KEYS.length; i++) { k = SYNC_KEYS[i]; if (VOLATILE.indexOf(k) >= 0 || !ST.dirtyAt[k] || !ST.pushFail[k] && !stormHold(k) && Date.now() - ST.dirtyAt[k] < 4000) continue; L = lget(k); B = await bget(k); if (L != null && (!B || B.ws !== ST.ws || !sameData(B.value, L))) held.push(k); }
      ST.pendN = held.length;
      if (S && !reloading && !Object.keys(ST.needApply).length) { if (held.length) setStatus('waiting', 'saved on this device, will be sent by itself in a moment. "Sync now" sends it at once'); else setStatus('synced'); }
    } catch (e) {
      if (e.offline) setStatus('offline');
      else if (e.status === 401 || !S) { /* sign-in screen is shown by refresh() */ }
      else if (S) setStatus('error', e.message);
    } finally { ST.busy = false; }
  }
  // ---------- Round 43: live push (Supabase Realtime over WebSocket) + instant sync after a change ----------
  var RT = { ws: null, ref: 0, hb: null, retry: 0, on: false, timer: null };
  function rtStart() {
    if (CFG.realtime === false || typeof WebSocket !== 'function' || !S || !ST.ws || RT.ws) return;
    try {
      var u = BASE.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(ANON) + '&vsn=1.0.0', w = new WebSocket(u); RT.ws = w;
      var send = function (o) { try { w.send(JSON.stringify(o)); } catch (e) {} };
      w.onopen = function () {
        send({ topic: 'realtime:hub-kv', event: 'phx_join', ref: String(++RT.ref), payload: { config: { broadcast: { self: false }, presence: { key: '' }, postgres_changes: [{ event: '*', schema: 'public', table: 'kv', filter: 'workspace_id=eq.' + ST.ws }] }, access_token: S && S.access } });
        RT.hb = setInterval(function () { send({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++RT.ref) }); }, 25000);
      };
      w.onmessage = function (m) {
        RT.last = Date.now();
        var d; try { d = JSON.parse(m.data); } catch (e) { return; }
        if (d.event === 'phx_reply' && d.topic === 'realtime:hub-kv') { RT.on = d.payload && d.payload.status === 'ok'; if (RT.on) RT.retry = 0; rtLabel(); }
        else if (d.event === 'postgres_changes') { ST.lastPull = 0; cycle(false); }
      };
      var down = function () { if (RT.ws !== w) return; RT.ws = null; RT.on = false; clearInterval(RT.hb); rtLabel(); if (!S || !ST.loops) return; clearTimeout(RT.timer); RT.timer = setTimeout(rtStart, Math.min(60000, 2000 * Math.pow(2, RT.retry++))); };
      w.onclose = down; w.onerror = function () { try { w.close(); } catch (e) {} };
    } catch (e) { RT.ws = null; }
  }
  // Round 66 (sync hardening): the live connection used the sign-in token it was opened with and went quiet when that token
  // expired (about an hour), and a phone that slept kept a dead connection. It now gets every refreshed token, and it is
  // checked (and reopened) whenever the app wakes up.
  function rtToken() { var w = RT.ws; if (!w || w.readyState !== 1 || !S) return; try { w.send(JSON.stringify({ topic: 'realtime:hub-kv', event: 'access_token', payload: { access_token: S.access }, ref: String(++RT.ref) })); } catch (e) {} }
  function rtWake() {
    if (!S || !ST.loops) return;
    var w = RT.ws, quiet = !RT.last || Date.now() - RT.last > 60000;
    if (w && (w.readyState > 1 || (quiet && w.readyState === 1))) { try { w.close(); } catch (e) {} RT.ws = null; RT.on = false; clearInterval(RT.hb); }
    if (!RT.ws) { clearTimeout(RT.timer); RT.retry = 0; rtStart(); }
  }
  setInterval(function () { try { if (S && RT.ws && RT.ws.readyState === 1 && S.exp - Date.now() < 5 * 60000) refresh().catch(function () {}); } catch (e) {} }, 60000);
  function rtStop() { clearTimeout(RT.timer); var w = RT.ws; RT.ws = null; RT.on = false; clearInterval(RT.hb); try { if (w) w.close(); } catch (e) {} }
  function rtLabel() { try { var p = $('cloudPill'); if (p) p.setAttribute('data-live', RT.on ? '1' : '0'); } catch (e) {} }
  function hookWrites() {
    if (hookWrites.done) return; hookWrites.done = true;
    try {
      var orig = Storage.prototype.setItem, t = 0;
      Storage.prototype.setItem = function (k) { var r = orig.apply(this, arguments); try { if (this === window.localStorage && SYNC_KEYS.indexOf(k) >= 0 && ST.loops) { clearTimeout(t); t = setTimeout(function () { cycle(false); }, DEBOUNCE + 50); } } catch (e) {} return r; };
    } catch (e) {}
  }

  // ---------- Round 46: devices (who is signed in right now) ----------
  var DV = { ok: null, timer: null, fresh: false, rows: [] };
  function devId() { var i = lget('hub_device_id'); if (!i) { try { i = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ''; } catch (e) {} if (!i) i = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); lset('hub_device_id', i); } return i; }
  function devInfo() {
    var u = navigator.userAgent || '', pf = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows PC' : /Macintosh|Mac OS/.test(u) ? 'Mac' : /CrOS/.test(u) ? 'Chromebook' : /Linux/.test(u) ? 'Linux PC' : 'Device';
    var br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /FxiOS|Firefox/.test(u) ? 'Firefox' : /CriOS|Chrome/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'Browser', app = false;
    try { app = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
    return { platform: pf, browser: br + (app ? ' (installed app)' : ''), name: lget('hub_device_name') || (pf + ' – ' + br + (app ? ' app' : '')) };
  }
  function dvMissing(e) { return e && (e.status === 404 || /does not exist|schema cache|PGRST20|relation/i.test(String(e.message))); }
  async function dvRegister(fresh) {
    if (!S || !ST.ws || CFG.devices === false) return;
    var id = devId(), i = devInfo();
    try {
      if (!fresh) { var a = await http('/rest/v1/devices?workspace_id=eq.' + ST.ws + '&device_id=eq.' + enc(id) + '&select=removed'); if (a && a[0] && a[0].removed) { dvRemovedHere(); return; } }
      await http('/rest/v1/devices?on_conflict=workspace_id,device_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { workspace_id: ST.ws, device_id: id, name: i.name, platform: i.platform, browser: i.browser, last_seen: new Date().toISOString(), removed: false } });
      DV.ok = true; DV.fresh = false;
    } catch (e) { if (dvMissing(e)) DV.ok = false; }
  }
  async function dvBeat() {
    if (!S || !ST.ws || DV.ok === false || document.hidden && DV.lastBeat && Date.now() - DV.lastBeat < 120000) return;
    DV.lastBeat = Date.now();
    try {
      var r = await http('/rest/v1/devices?workspace_id=eq.' + ST.ws + '&device_id=eq.' + enc(devId()), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { last_seen: new Date().toISOString(), name: devInfo().name } });
      if (r && r[0]) { if (r[0].removed) dvRemovedHere(); } else await dvRegister(true);
      DV.ok = true;
    } catch (e) { if (dvMissing(e)) DV.ok = false; }
  }
  async function dvRemovedHere() {
    if (!S) return; DV.removedHere = true;
    try { await signOut(); } catch (e) {}
    showLogin('This device was removed from your account. Sign in again to sync here.');
  }
  function dvStart() { if (DV.timer || CFG.devices === false) return; dvRegister(DV.fresh).then(function () { return dvBeat(); }); DV.timer = setInterval(dvBeat, CFG.deviceMs || 30000); }
  function dvStop() { clearInterval(DV.timer); DV.timer = null; }
  window.addEventListener('pagehide', function () { try { if (S && ST.ws && DV.ok) dvBeat(); } catch (e) {} });
  async function dvList() {
    if (!S || !ST.ws) return { ok: false, rows: [], reason: 'signedout' };
    try { var a = await http('/rest/v1/devices?workspace_id=eq.' + ST.ws + '&select=device_id,name,platform,browser,first_seen,last_seen,removed&order=last_seen.desc'); DV.ok = true; DV.rows = a || []; return { ok: true, rows: DV.rows, me: devId() }; }
    catch (e) { if (dvMissing(e)) { DV.ok = false; return { ok: false, rows: [], reason: 'table' }; } return { ok: false, rows: [], reason: e.offline ? 'offline' : 'error', msg: e.message }; }
  }
  async function dvRemove(id) {
    await http('/rest/v1/devices?workspace_id=eq.' + ST.ws + '&device_id=eq.' + enc(id), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { removed: true, removed_at: new Date().toISOString() } });
    if (id === devId()) dvRemovedHere();
  }
  async function dvRemoveOthers() {
    await http('/rest/v1/devices?workspace_id=eq.' + ST.ws + '&device_id=neq.' + enc(devId()) + '&removed=eq.false', { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { removed: true, removed_at: new Date().toISOString() } });
    try { await http('/auth/v1/logout?scope=others', { method: 'POST' }); } catch (e) {}
  }
  function dvRename(n) { n = String(n || '').trim().slice(0, 40); if (n) lset('hub_device_name', n); else ldel('hub_device_name'); return dvBeat(); }
  // Round 137: the pill must never sit on "Syncing…" for ever. After 90s it is forced to try again,
  // after another 90s it is called a problem. Reaching synced / pending / offline resets the clock.
  function watchdog() {
    var now = Date.now();
    if (ST.status !== 'syncing') { ST.syncSince = 0; ST.nudged = 0; return; }
    if (!ST.syncSince) { ST.syncSince = now; return; }
    var age = now - ST.syncSince;
    if (age > 90000 && !ST.nudged) { ST.nudged = 1; ST.busy = false; try { (ST.hist = ST.hist || []).push([now % 1e6, 'watchdog', 'forced retry', '']); } catch (e) {} if (ST.ws) cycle(true); else start(); return; }
    if (age > 180000) { ST.nudged = 0; ST.syncSince = 0; setStatus('error', 'Sync did not finish — tap the pill and choose Sync now'); }
  }
  setInterval(watchdog, 15000);
  function startLoops() {
    if (ST.loops) return; ST.loops = true;
    ST.timer = setInterval(function () { cycle(false); }, TICK);
    window.addEventListener('storage', function (ev) { if (ev && ev.key === LS_SESSION) { try { adoptNewer(); } catch (e) {} } });   // Round 70: another window refreshed the session
    ST.onVis = function () { if (!document.hidden) { try { adoptNewer(); } catch (e) {} ST.lastPull = 0; rtWake(); cycle(false); } else cycle(true); };   // leaving the app: push everything now
    document.addEventListener('visibilitychange', ST.onVis); window.addEventListener('focus', ST.onVis); window.addEventListener('online', ST.onVis); window.addEventListener('pagehide', function () { cycle(true); });
    rtStart(); hookWrites(); dvStart();
    window.addEventListener('offline', function () { setStatus('offline'); });
    cycle(false);
  }
  function stopLoops() { rtStop(); dvStop(); if (ST.timer) clearInterval(ST.timer); ST.loops = false; if (ST.onVis) { document.removeEventListener('visibilitychange', ST.onVis); window.removeEventListener('focus', ST.onVis); window.removeEventListener('online', ST.onVis); } banner(false); }
  async function signOut() {
    try { if (S) await http('/auth/v1/logout', { method: 'POST' }); } catch (e) {}
    S = null; saveSession(); stopLoops(); ST.ws = null; ST.needApply = {}; setStatus('signedout'); showLogin('You are signed out. Your data stays on this device.');
  }
  async function start() {
    try {
      // fast path: this device has synced before, so keep working at once and sync in the background
      var c = null; try { c = JSON.parse(lget(LS_WS)); } catch (e) {}
      var w = await bget('__ws');
      if (c && S && S.user && c.user === S.user.id && w && w.ws === c.ws) {
        ST.ws = c.ws; SYNC_KEYS.forEach(function (k) { ST.lastSeen[k] = lget(k); ST.lastChange[k] = 0; }); setStatus('synced'); startLoops(); return;
      }
      await connect();
    } catch (e) {
      if (e.offline) { setStatus('offline'); return; }
      // Round 137: this used to return with no status change, so the pill stayed on "Syncing…" for ever,
      // the loops never started and nothing synced at all. Always say what happened.
      if (e.status === 401 || !S) { setStatus('signedout', 'Your sign-in has expired — tap to sign in again'); return; }
      setStatus('error', e.message); toast('Could not connect to the cloud: ' + e.message);
    }
  }
  function pill() {
    var bar = $('bar'); if (!bar || $('cloudPill')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'cloudPill'; b.className = 'st-open cl-pill';
    b.innerHTML = '<span class="cl-dot"></span><span class="cl-lb">Cloud</span>'; b.setAttribute('aria-label', 'Cloud sync');
    b.addEventListener('click', openMenu);
    var bkb = $('bkBackup'); if (bkb && bkb.parentNode === bar) bar.insertBefore(b, bkb); else bar.appendChild(b);
  }
  function init() {
    var has = false; try { has = !!storedSess(); } catch (e) {}
    if (has || !window.indexedDB || String(location.hash || '').indexOf('type=recovery') >= 0) return init0();
    sessDb('get').then(function (v) { try { if (v && JSON.parse(v).refresh) lset(LS_SESSION, v); } catch (e) {} init0(); }, function () { init0(); });
  }
  function init0() {
    pill();
    window.hubCloudBackup = { all: async function () { if (!S || !ST.ws) return null; try { return await http('/rest/v1/kv?workspace_id=eq.' + ST.ws + '&key=like.' + HB_PREFIX + '*&select=key,value'); } catch (e) { return null; } }, get: async function (key) { if (!S || !ST.ws) return null; var r = await fetchRow(ST.ws, key); try { return r ? JSON.parse(r.value) : null; } catch (e) { return null; } }, run: hbRun, info: hbInfo, download: hbDownload, html: hbHtml, report: hbReportText, page: function (snap) { return hbHtml(hbMake(), snap); }, filePick: hfPick, fileWrite: function () { var b = null; try { b = JSON.parse(lget(HB_LS) || 'null'); } catch (e) {} return hfWrite(b || hbMake(), true); }, fileInfo: hfInfo, list: hbList, restore: hbRestore, signedIn: function () { return !!(S && ST.ws); } };
    hbStart();
    window.hubCloud = { http: function (path, o) { return http(path, o); }, devices: { id: devId, info: devInfo, list: dvList, remove: dvRemove, removeOthers: dvRemoveOthers, rename: dvRename, supported: function () { return DV.ok !== false; }, beat: dvBeat }, setAuto: function (on) { if (on) ldel('hub_cloud_auto'); else lset('hub_cloud_auto', '0'); }, autoOn: function () { return !autoOff(); }, signedIn: function () { return !!S; }, email: function () { return S && S.user ? S.user.email : ''; }, applyNow: function () { ST.forced = true; ST.holdUntil = 0; ST.applyLog = []; return cycle(true); }, live: function () { return RT.on; }, syncNow: function () { return cycle(true); }, check: syncCheck, fixNow: fixNow, status: function () { return ST.status; }, pending: function () { return ST.pendN || 0; }, signOut: signOut, mergeStr: mergeStr, debug: function () { return { busy: ST.busy, busyFor: ST.busy ? Date.now() - (ST.busyAt || 0) : 0, needApply: Object.keys(ST.needApply), status: ST.status, loops: ST.loops, hist: ST.hist || [] }; } };
    // password-reset link from the email (Supabase puts the tokens in the address after #)
    var hp = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    if (hp.get('type') === 'recovery' && hp.get('access_token')) {
      S = { access: hp.get('access_token'), refresh: hp.get('refresh_token') || '', exp: Date.now() + (+hp.get('expires_in') || 3600) * 1000, user: null };
      setStatus('signedout'); showLogin('', true); return;
    }
    S = (function () { try { return JSON.parse(lget(LS_SESSION)); } catch (e) { return null; } })();
    if (S && S.access && S.user) { setStatus('syncing'); start(); return; }
    S = null;
    var skip = false; try { skip = sessionStorage.getItem('cloud_skip') === '1'; } catch (e) {}
    setStatus('signedout'); if (!skip) showLogin('');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
