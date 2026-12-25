// Round 135: data beyond the 5 MB localStorage limit goes to IndexedDB ("spill"). Same localStorage calls, nothing else in the app changes.
// Normal case (everything fits): nothing is spilled and the app starts exactly as before.
(function () {
  'use strict';
  if (window.__hubKV) return;
  var DB = 'hubData', ST = 'kv', LIST = 'hub_idb_spill', STUB = '\u0001hub-idb', DEL = { d: 1 };
  var L0; try { L0 = window.localStorage; } catch (e) { return; }
  // R338: inside the Windows app (window.abiDesktop.kv) the whole store is held in memory and saved to files by the app shell. localStorage is replaced by a Proxy over that memory, nothing touches the browser storage.
  var DK = null, dm = null, dkFresh = false, dkKeys = null, wins = [], dpend = Object.create(null), ddel = [], dtimer = 0;
  try { if (window.abiDesktop && window.abiDesktop.kv) { var ld0 = window.abiDesktop.kv.load(); if (ld0 && ld0.ok) { DK = window.abiDesktop.kv; dm = Object.create(null); Object.keys(ld0.data).forEach(function (k) { dm[k] = ld0.data[k]; }); dkFresh = !!ld0.fresh; } } } catch (e) { DK = null; }
  function dflush() { dtimer = 0; try { var ks = Object.keys(dpend); if (ks.length) { var o = {}; ks.forEach(function (k) { o[k] = dpend[k]; }); dpend = Object.create(null); DK.set(o); } if (ddel.length) { var d = ddel; ddel = []; DK.del(d); } } catch (e) {} }
  function dsched() { if (!dtimer) dtimer = setTimeout(dflush, 300); }
  function dfire(from, k, nv, ov) { wins.forEach(function (w) { if (w === from) return; try { setTimeout(function () { try { w.dispatchEvent(new w.StorageEvent('storage', { key: k, newValue: nv, oldValue: ov, storageArea: w.localStorage, url: String(w.location.href) })); } catch (e) {} }, 0); } catch (e) {} }); }
    var SMALL = 2048;
  function installDesk(win) {   // the real Storage object stays (other scripts wrap Storage.prototype and build StorageEvents with it) but it only holds an INDEX: every key, value only when tiny. Reads and writes use the memory copy.
    var P, L, N; try { P = win.Storage.prototype; L = win.localStorage; N = { g: P.getItem, s: P.setItem, r: P.removeItem, c: P.clear }; } catch (e) { return; }
    if (P.__hubDK) return; P.__hubDK = 1; wins.push(win);
    function small(v) { return v.length < SMALL ? v : ''; }
    Object.defineProperty(P, 'getItem', { configurable: true, writable: true, value: function (k) { if (this !== L) return N.g.apply(this, arguments); k = String(k); return k in dm ? dm[k] : null; } });
    Object.defineProperty(P, 'setItem', { configurable: true, writable: true, value: function (k, v) {
      if (this !== L) return N.s.apply(this, arguments); k = String(k); v = String(v); var ov = k in dm ? dm[k] : null; if (ov === v) return;
      dm[k] = v; dpend[k] = v; var i = ddel.indexOf(k); if (i >= 0) ddel.splice(i, 1); dsched();
      if (ov === null) { try { N.s.call(this, k, small(v)); } catch (e) {} if (v.length >= SMALL) dfire(win, k, v, ov); } else dfire(win, k, v, ov);
    } });
    Object.defineProperty(P, 'removeItem', { configurable: true, writable: true, value: function (k) {
      if (this !== L) return N.r.apply(this, arguments); k = String(k); if (!(k in dm)) { try { N.r.call(this, k); } catch (e) {} return; }
      delete dm[k]; delete dpend[k]; ddel.push(k); dsched(); try { N.r.call(this, k); } catch (e) {}
    } });
    Object.defineProperty(P, 'clear', { configurable: true, writable: true, value: function () {
      if (this === L) { Object.keys(dm).forEach(function (k) { delete dm[k]; }); dpend = Object.create(null); ddel = []; try { DK.clear(); } catch (e) {} }
      return N.c.apply(this, arguments);
    } });
  }
  function dindex() { try { N0.c.call(L0); Object.keys(dm).forEach(function (k) { try { N0.s.call(L0, k, dm[k].length < SMALL ? dm[k] : ''); } catch (e) {} }); } catch (e) {} }
  function migrateDesk0() {   // first start of the app (no files yet): copy what the browser storage holds into the files, at once (keys that overflowed into IndexedDB follow in migrateDesk)
    if (!dkFresh) return; var o = {}, i, k, v;
    try { for (i = 0; i < L0.length; i++) { k = L0.key(i); if (k === LIST) continue; v = N0.g.call(L0, k); if (v != null && v !== STUB && !(k in dm)) { o[k] = v; dm[k] = v; } } } catch (e) {}
    try { if (Object.keys(o).length) DK.set(o); } catch (e) {}
  }
  function migrateDesk() {
    if (!dkFresh) return; var o = {}; Object.keys(spill).forEach(function (k) { if (mem[k] != null && !(k in dm)) { o[k] = mem[k]; dm[k] = mem[k]; } });
    try { if (Object.keys(o).length) DK.set(o); DK.ready(); } catch (e) {} dkFresh = false; dindex();
  }
  var mem = Object.create(null), spill = Object.create(null), pend = Object.create(null), timer = 0, fails = 0, started = false, idbOK = true;
  var N0 = { g: Storage.prototype.getItem, s: Storage.prototype.setItem, r: Storage.prototype.removeItem, c: Storage.prototype.clear };
  try { var a0 = JSON.parse(N0.g.call(L0, LIST) || '[]'); if (Array.isArray(a0)) a0.forEach(function (k) { spill[k] = 1; }); } catch (e) {}
  function idb(cb) { try { var r = indexedDB.open(DB, 1); r.onupgradeneeded = function () { r.result.createObjectStore(ST); }; r.onsuccess = function () { cb(r.result); }; r.onerror = r.onblocked = function () { cb(null); }; } catch (e) { cb(null); } }
  function writeList() { try { N0.s.call(L0, LIST, JSON.stringify(Object.keys(spill))); return true; } catch (e) { return false; } }
  function quota(e) { return !!e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014 || /quota/i.test(String(e.message))); }
  function sched(ms) { if (!timer) timer = setTimeout(flush, ms == null ? 40 : ms); }
  function flush() {
    timer = 0; var keys = Object.keys(pend); if (!keys.length) return; var batch = pend; pend = Object.create(null);
    function back() { keys.forEach(function (k) { if (!(k in pend)) pend[k] = batch[k]; }); if (++fails < 6) sched(2000); }
    idb(function (db) {
      if (!db) return back();
      try {
        var t = db.transaction(ST, 'readwrite'), s = t.objectStore(ST);
        keys.forEach(function (k) { if (batch[k] === DEL) s.delete(k); else s.put(batch[k], k); });
        t.oncomplete = function () { fails = 0; keys.forEach(function (k) { if (batch[k] !== DEL && spill[k] && mem[k] === batch[k]) { try { N0.s.call(L0, k, STUB); } catch (e) {} } }); try { db.close(); } catch (e) {} };
        t.onerror = t.onabort = back;
      } catch (e) { back(); }
    });
  }
  function flushNow() { if (timer) { clearTimeout(timer); timer = 0; } flush(); if (dtimer) { clearTimeout(dtimer); dflush(); } }   // R455: dtimer = the Windows app's file queue; closing right after a change lost it
  addEventListener('pagehide', flushNow); document.addEventListener('visibilitychange', function () { if (document.hidden) flushNow(); });
  function install(win) {
    if (DK) return installDesk(win);
    var P, L, N; try { P = win.Storage.prototype; L = win.localStorage; N = { g: P.getItem, s: P.setItem, r: P.removeItem, c: P.clear }; } catch (e) { return; }
    if (P.__hubKV) return;
    function spillKey(k, v, err) {
      if (!idbOK) throw err;
      var had = spill[k]; spill[k] = 1; mem[k] = v;
      if (!writeList()) { if (!had) delete spill[k]; delete mem[k]; throw err; }
      pend[k] = v; sched(0);
    }
    Object.defineProperty(P, 'getItem', { configurable: true, writable: true, value: function (k) {
      if (this === L) { k = String(k); if (k === LIST) return null; if (spill[k]) return k in mem ? mem[k] : null; }
      return N.g.apply(this, arguments);
    } });
    Object.defineProperty(P, 'setItem', { configurable: true, writable: true, value: function (k, v) {
      if (this !== L) return N.s.apply(this, arguments);
      k = String(k); v = String(v); if (k === LIST) return;
      if (spill[k]) { mem[k] = v; pend[k] = v; sched(); return; }
      try { return N.s.call(this, k, v); } catch (e) { if (!quota(e)) throw e; spillKey(k, v, e); }
    } });
    Object.defineProperty(P, 'removeItem', { configurable: true, writable: true, value: function (k) {
      if (this === L) { k = String(k); if (k === LIST) return; if (spill[k]) { delete spill[k]; delete mem[k]; pend[k] = DEL; writeList(); sched(); } }
      return N.r.apply(this, arguments);
    } });
    Object.defineProperty(P, 'clear', { configurable: true, writable: true, value: function () {
      if (this === L) { Object.keys(spill).forEach(function (k) { pend[k] = DEL; }); spill = Object.create(null); mem = Object.create(null); sched(); }
      return N.c.apply(this, arguments);
    } });
    P.__hubKV = 1;
  }
  function hydrate(done) {
    var keys = Object.keys(spill); if (!keys.length) return done(true);
    idb(function (db) {
      if (!db) { idbOK = false; }
      var bad = 0, left = keys.length;
      function one(k, v) {
        if (v == null) { var nv = null; try { nv = N0.g.call(L0, k); } catch (e) {} if (nv != null && nv !== STUB) { mem[k] = nv; pend[k] = nv; } else bad++; } else mem[k] = v;
        if (!--left) { if (Object.keys(pend).length) sched(0); done(!bad); }
      }
      keys.forEach(function (k) {
        if (!db) return one(k, null);
        try { var q = db.transaction(ST).objectStore(ST).get(k); q.onsuccess = function () { one(k, q.result); }; q.onerror = function () { one(k, null); }; } catch (e) { one(k, null); }
      });
    });
  }
  var dcl = document.readyState !== 'loading' && document.readyState !== 'interactive', ld = document.readyState === 'complete';
  document.addEventListener('DOMContentLoaded', function () { dcl = true; }); addEventListener('load', function () { ld = true; });
  function P(v) { try { if (window.__r152P) window.__r152P(v); } catch (e) {} }   // Round 152: moon opening screen fills with real steps
  function run() {
    // bundles are fetched first (in parallel), then every script runs in one go, so timing equals the inline build (no event fires between scripts)
    var q = [].slice.call(document.querySelectorAll('script[type="text/hub-gate"]')), left = q.length, bad = false;
    function go() {
      P(0.78);
      q.forEach(function (o) { var n = document.createElement('script'); n.textContent = o.__t != null ? o.__t : o.textContent; o.parentNode.replaceChild(n, o); });
      document.querySelectorAll('iframe[data-srcdoc]').forEach(function (f) { f.srcdoc = f.getAttribute('data-srcdoc'); f.removeAttribute('data-srcdoc'); });
      // replay only the events that already really happened (readyState 'interactive' can come just BEFORE the real DOMContentLoaded: replaying then ran every start-up twice)
      if (dcl) { try { document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true })); } catch (e) {} }
      if (ld) { try { window.dispatchEvent(new Event('load')); } catch (e) {} }
      P(0.95); window.__r151Ran = Date.now();   // Round 151: the opening screen (moon) waits for this
    }
    function one() { P(0.32 + 0.42 * (1 - left / Math.max(1, q.length))); if (--left === 0) { if (bad) fail(); else go(); } }
    if (!left) return go();
    q.forEach(function (o) {
      var src = o.getAttribute('data-src');
      if (!src) return one();
      fetch(src).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { o.__t = t; one(); }, function () { bad = true; one(); });
    });
  }
  function fail() {
    var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000;color:#fff;font:600 16px system-ui,sans-serif;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;padding:24px;text-align:center';
    d.innerHTML = '<div>The app could not open its saved data.<br>Nothing was deleted. Close the app fully and open it again.</div><button type="button" style="background:#e0364b;color:#fff;border:0;border-radius:12px;padding:12px 20px;font:700 16px system-ui,sans-serif">Try again</button>';
    d.querySelector('button').onclick = function () { location.reload(); }; (document.body || document.documentElement).appendChild(d);
    try { document.documentElement.classList.add('r128-ready'); } catch (e) {}
  }
  window.__hubGo = function () { if (started) return; started = true; hydrate(function (good) { P(0.32); if (DK) { migrateDesk(); good = true; } if (good) run(); else fail(); }); };
  window.__hubKV = { desk: function () { return !!DK; }, dm: function () { return dm; }, install: install, spilled: function () { return Object.keys(spill); }, flush: flushNow };
  if (DK) { migrateDesk0(); dindex(); } install(window);
})();
