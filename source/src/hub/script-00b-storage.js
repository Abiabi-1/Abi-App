// ===== Round 115: keep the data safe from a cleared browser (second copy in IndexedDB, wipe detection) + install helper =====
(function () {
  'use strict';
  if (window.__hubStore) return; window.__hubStore = true;
  var IDBN = 'hubMirror', LSK = 'hub_install_id', SKIP = /^(hub_snaps|hub_hourly_|hub_install_id$|hub_restored_at$|hub_mirror_)/, deferred = null, sigLast = '', busy = false;
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function idb(cb) { try { var r = indexedDB.open(IDBN, 1); r.onupgradeneeded = function () { r.result.createObjectStore('s'); }; r.onsuccess = function () { cb(r.result); }; r.onerror = function () { cb(null); }; r.onblocked = function () { cb(null); }; } catch (e) { cb(null); } }
  function get(k) { return new Promise(function (res) { idb(function (db) { if (!db) return res(null); try { var q = db.transaction('s').objectStore('s').get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; } catch (e) { res(null); } }); }); }
  function put(k, v) { return new Promise(function (res) { idb(function (db) { if (!db) return res(false); try { var t = db.transaction('s', 'readwrite'); t.objectStore('s').put(v, k); t.oncomplete = function () { res(true); }; t.onerror = t.onabort = function () { res(false); }; } catch (e) { res(false); } }); }); }
  function newId() { return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function entriesOf(json) { var n = 0; try { var o = JSON.parse(json || 'null'), ds = (o && o.days) || {}; Object.keys(ds).forEach(function (k) { var hs = (ds[k] && ds[k].hours) || {}; Object.keys(hs).forEach(function (h) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (s) { n += ((hs[h] || {})[s] || []).length; }); }); }); } catch (e) {} return n; }
  function snap() {
    try { var s0 = window.hubBackup && window.hubBackup.snapshot && window.hubBackup.snapshot(); if (!s0) return null; var keys = {}, n = 0; Object.keys(s0.keys).forEach(function (q) { if (!SKIP.test(q)) { keys[q] = s0.keys[q]; n++; } }); return n ? { keys: keys } : null; } catch (e) { return null; }
  }
  function weight(keys) { var e = entriesOf(keys.dayEndReport_v6); try { var t = JSON.parse(keys.dealsTracker_v1 || '[]'); if (Array.isArray(t)) e += t.length; } catch (x) {} try { var f = JSON.parse(keys.followTasks_v1 || '{}'); e += ((f && f.tasks) || []).length; } catch (x) {} return e; }
  async function mirror(force) {
    if (window.abiDesktop && window.abiDesktop.kv) return false;   // R338: the Windows app keeps its data in files, no second copy in IndexedDB
    if (busy) return false; busy = true;
    try {
      var s = snap(); if (!s) return false; var w = weight(s.keys); if (!w) return false;   // never copy an empty state over a copy that holds data
      var rec = { at: Date.now(), entries: entriesOf(s.keys.dayEndReport_v6), weight: w, keys: s.keys };
      var ok = await put('latest', rec); var best = await get('best'); if (!best || w > (best.weight || 0)) await put('best', rec);
      if (ok) { lset('hub_mirror_at', String(rec.at)); var m = await get('meta'); if (!m || m.id !== lget(LSK)) await put('meta', { id: lget(LSK), at: Date.now() }); }
      return ok;
    } catch (e) { return false; } finally { busy = false; }
  }
  function sig() { var n = 0, l = 0; try { n = localStorage.length; for (var i = 0; i < n; i++) { var k = localStorage.key(i); if (SKIP.test(k)) continue; l += (localStorage.getItem(k) || '').length; } } catch (e) {} return n + ':' + l; }
  async function pick() { var a = await get('latest'), b = await get('best'); if (!a) return b; if (!b) return a; return (a.weight || 0) < (b.weight || 0) * 0.5 ? b : a; }   // the latest copy, unless it is less than half of the fullest one
  async function restore(rec) {
    rec = rec || await pick(); if (!rec || !rec.keys) return { ok: false };
    try { Object.keys(rec.keys).forEach(function (k) { try { localStorage.setItem(k, rec.keys[k]); } catch (e) {} }); } catch (e) { return { ok: false }; }
    return { ok: true, at: rec.at, entries: rec.entries };
  }
  async function boot() {
    if (!lset('hub_probe_ls', '1')) return; try { localStorage.removeItem('hub_probe_ls'); } catch (e) {}
    var id = lget(LSK), meta = await get('meta');
    if (!id) {
      if (meta && meta.id) {   // normal storage was cleared by the browser, the second copy still knows this install
        var done = ''; try { done = sessionStorage.getItem('hub_restore_done') || ''; } catch (e) {}
        var r = done ? { ok: false } : await restore();
        lset(LSK, meta.id);
        if (r.ok) { lset('hub_restored_at', JSON.stringify({ at: r.at, entries: r.entries, now: Date.now() })); try { sessionStorage.setItem('hub_restore_done', '1'); } catch (e) {} setTimeout(function () { location.reload(); }, 50); return; }
      } else { id = newId(); lset(LSK, id); await put('meta', { id: id, at: Date.now() }); }
    } else if (!meta || meta.id !== id) { await put('meta', { id: id, at: Date.now() }); }
    persist(); setTimeout(function () { mirror(); }, 8000);
    setInterval(function () { var s = sig(); if (s !== sigLast) { sigLast = s; mirror(); } }, 45000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) mirror(); });
    addEventListener('pagehide', function () { mirror(); });
    setTimeout(restoredNotice, 3500);
  }
  function restoredNotice() {
    try { var r = JSON.parse(lget('hub_restored_at') || 'null'); if (!r || r.shown) return; if (!window.hubKit || !window.hubKit.notice) return setTimeout(restoredNotice, 2500);
      r.shown = 1; lset('hub_restored_at', JSON.stringify(r)); var when = ''; try { when = new Date(r.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) {}
      window.hubKit.notice({ id: 'hubwipe', html: 'Your browser had cleared this app’s storage. Your data was <b>restored</b> from the copy of <b>' + when + '</b>; cloud sync brings in anything newer.', buttons: [{ label: 'OK' }] }); } catch (e) {}
  }
  async function persist() { try { if (navigator.storage && navigator.storage.persist) { var p = navigator.storage.persisted ? await navigator.storage.persisted() : false; if (!p) await navigator.storage.persist(); } } catch (e) {} }
  addEventListener('beforeinstallprompt', function (e) { try { e.preventDefault(); } catch (x) {} deferred = e; });
  addEventListener('appinstalled', function () { deferred = null; });
  function standalone() { try { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; } }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  async function info() {
    var o = { persisted: false, supported: !!(navigator.storage && navigator.storage.persist), usage: 0, quota: 0, mirrorAt: +lget('hub_mirror_at') || 0, standalone: standalone(), canInstall: !!deferred, ios: isIOS() };
    try { if (navigator.storage && navigator.storage.persisted) o.persisted = await navigator.storage.persisted(); } catch (e) {}
    try { if (navigator.storage && navigator.storage.estimate) { var q = await navigator.storage.estimate(); o.usage = q.usage || 0; o.quota = q.quota || 0; } } catch (e) {}
    var b = await get('best'), l = await get('latest'); o.latest = l ? { at: l.at, entries: l.entries } : null; o.best = b ? { at: b.at, entries: b.entries } : null; return o;
  }
  async function install() { if (!deferred) return { ok: false, why: 'not available' }; try { deferred.prompt(); var c = await deferred.userChoice; deferred = null; return { ok: c && c.outcome === 'accepted', why: c && c.outcome }; } catch (e) { return { ok: false, why: String(e && e.message || e) }; } }
  window.hubStorage = { mirror: mirror, restore: restore, info: info, persist: persist, install: install, pick: pick, boot: boot };
  boot();
})();
