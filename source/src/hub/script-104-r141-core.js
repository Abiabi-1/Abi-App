// ===== Round 141 core: hubBig (the heavy keys live in IndexedDB, not localStorage),
// hubBus (one page watcher instead of 31) and hubSched (one timer instead of 112), plus a storage meter.
// The cloud sync, the Supabase schema and hubStorage's own mirror are not touched. =====
(function () {
  'use strict';
  if (window.__r141done) return; window.__r141done = 1;
  var D = document;

  // ---------------------------------------------------------------- hubBig
  // These four filled 4.1 MB of a 5 MB localStorage cap between them. They are not synced to the cloud
  // (the hourly backup already skips them), so moving them is invisible to every other device.
  var BIG = ['hub_hist_v1', 'hub_autobk_v1', 'hub_hourly_v1', 'smartText_v1'];
  var CAPS = { hub_hist_v1: 200, hub_autobk_v1: 3, hub_hourly_v1: 24 };
  var DBN = 'hubBigStore', STORE = 'kv', ARCH = 'archive', PTR = '__big__';
  var mem = {}, dbp = null, ready = false;

  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open(DBN, 1);
      r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE); if (!d.objectStoreNames.contains(ARCH)) d.createObjectStore(ARCH, { autoIncrement: true }); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function idbGet(k, store) {
    return db().then(function (d) {
      return new Promise(function (res) {
        var t = d.transaction(store || STORE, 'readonly').objectStore(store || STORE).get(k);
        t.onsuccess = function () { res(t.result == null ? null : t.result); }; t.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }
  function idbPut(k, v, store) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction(store || STORE, 'readwrite'), q = tx.objectStore(store || STORE).put(v, k);
        q.onsuccess = function () { res(true); }; q.onerror = function () { rej(q.error); };
      });
    });
  }
  function idbAdd(v) { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction(ARCH, 'readwrite').objectStore(ARCH).add(v); q.onsuccess = function () { res(true); }; q.onerror = function () { res(false); }; }); }).catch(function () { return false; }); }

  function cap(key, raw) {
    var n = CAPS[key]; if (!n || raw == null) return { keep: raw, cut: null };
    var a; try { a = JSON.parse(raw); } catch (e) { return { keep: raw, cut: null }; }
    if (!Array.isArray(a) || a.length <= n) return { keep: raw, cut: null };
    return { keep: JSON.stringify(a.slice(0, n)), cut: JSON.stringify({ key: key, at: Date.now(), rows: a.slice(n) }) };
  }

  var realGet = Storage.prototype.getItem, realSet = Storage.prototype.setItem, realDel = Storage.prototype.removeItem;
  function isBig(k) { return BIG.indexOf(k) >= 0; }
  // Safety: IndexedDB loads asynchronously, so for the first few milliseconds of a page load mem is empty.
  // A module that reads a big key then, gets null and writes a fresh empty list back would wipe real history.
  // So before the load finishes every write is queued, and on arrival the LONGER of the two wins; the other
  // is archived rather than dropped. Nothing can shrink a big key by racing the loader.
  var queued = {};
  function len(v) { try { var a = JSON.parse(v); return Array.isArray(a) ? a.length : -1; } catch (e) { return -1; } }
  function settleQueued() {
    Object.keys(queued).forEach(function (k) {
      var q = queued[k], have = mem[k];
      if (have == null || len(q) >= len(have)) { if (have != null && len(have) > 0) idbAdd({ key: k, at: Date.now(), rows: have });
        mem[k] = q; idbPut(k, q).catch(function () {}); }
      else { idbAdd({ key: k, at: Date.now(), rows: q }); }
    });
    queued = {};
  }

  // the shim: same getItem / setItem shape the existing code already calls, different place underneath
  Storage.prototype.getItem = function (k) {
    if (this === window.localStorage && isBig(k)) {
      if (Object.prototype.hasOwnProperty.call(mem, k)) return mem[k];
      var v = realGet.call(this, k);
      return v === PTR ? null : v;                       // not loaded yet: the caller gets null, and boot() fills mem
    }
    return realGet.call(this, k);
  };
  Storage.prototype.setItem = function (k, v) {
    if (this === window.localStorage && isBig(k)) {
      var c = cap(k, String(v));
      if (!ready) { queued[k] = c.keep; if (c.cut) idbAdd(c.cut); return; }
      mem[k] = c.keep;
      if (c.cut) idbAdd(c.cut);                          // trimmed rows are archived, never dropped
      idbPut(k, c.keep).catch(function () {});
      try { realSet.call(window.localStorage, k, PTR); } catch (e) {}
      return;
    }
    return realSet.call(this, k, v);
  };
  Storage.prototype.removeItem = function (k) {
    if (this === window.localStorage && isBig(k)) { delete mem[k]; idbPut(k, null).catch(function () {}); }
    return realDel.call(this, k);
  };

  // move whatever is still in localStorage across, once, and only delete after the write succeeded
  function migrate() {
    var jobs = BIG.map(function (k) {
      var cur = realGet.call(window.localStorage, k);
      if (cur != null && cur !== PTR) {
        var c = cap(k, cur);
        return (c.cut ? idbAdd(c.cut) : Promise.resolve()).then(function () { return idbPut(k, c.keep); })
          .then(function () { mem[k] = c.keep; try { realSet.call(window.localStorage, k, PTR); } catch (e) {} return k + ':moved'; })
          .catch(function () { return k + ':kept'; });   // the write failed, so localStorage keeps it
      }
      return idbGet(k).then(function (v) { if (v != null) mem[k] = v; return k + ':loaded'; });
    });
    return Promise.all(jobs).then(function (r) { ready = true; settleQueued(); return r; });
  }

  // ---------------------------------------------------------------- the storage meter
  function lsBytes() { var n = 0; for (var k in localStorage) { if (Object.prototype.hasOwnProperty.call(localStorage, k)) n += (realGet.call(localStorage, k) || '').length + k.length; } return n; }
  function bigBytes() { var n = 0; Object.keys(mem).forEach(function (k) { n += (mem[k] || '').length; }); return n; }
  function info() {
    var ls = lsBytes(), pct = Math.round(100 * ls / (5 * 1024 * 1024));
    return { localKB: Math.round(ls / 1024), bigKB: Math.round(bigBytes() / 1024), pct: pct, warn: pct >= 80 };
  }
  function tidy() {
    var moved = 0;
    BIG.forEach(function (k) { if (mem[k] != null) { var c = cap(k, mem[k]); if (c.cut) { idbAdd(c.cut); mem[k] = c.keep; idbPut(k, c.keep); moved++; } } });
    try { Object.keys(localStorage).forEach(function (k) { if (/^__probe|^hub_prerestore$/.test(k)) realDel.call(localStorage, k); }); } catch (e) {}
    return moved;
  }

  // ---------------------------------------------------------------- hubBus: one page watcher
  var subs = [], pending = false, touched = [];
  // R168: a watcher that costs more than 6 ms is slowed down (next run after 8x its own cost, at most 2 s) so one heavy watcher
  // can no longer eat every frame; whatever changed in between is handed to it on its next run.
  var laterT = 0;
  function later(ms) { if (laterT) return; laterT = setTimeout(function () { laterT = 0; if (!pending) { pending = true; requestAnimationFrame(flush); } }, Math.max(30, ms)); }
  function flush() {
    pending = false; var t = touched; touched = []; var now = Date.now(), wait = 0;
    subs.forEach(function (s) {
      if (s.next && now < s.next) { s.q = (s.q || t).concat(s.q ? t : []).slice(-400); var w = s.next - now; wait = wait ? Math.min(wait, w) : w; return; }
      var tt = s.q ? s.q.concat(t) : t; s.q = null;
      var a0 = performance.now();
      if (!s.sel) { try { s.fn(tt); } catch (e) {} }
      else for (var i = 0; i < tt.length; i++) {
        var n = tt[i]; if (!n || n.nodeType !== 1) continue;
        try { if (n.matches(s.sel) || n.closest(s.sel) || n.querySelector(s.sel)) { s.fn(tt); break; } } catch (e) {}
      }
      var c = performance.now() - a0; s.cost = c; s.tot = (s.tot || 0) + c; s.runs = (s.runs || 0) + 1;
      s.next = c > 6 ? Date.now() + Math.min(2000, c * 8) : 0;
      if (s.next) { var w2 = s.next - Date.now(); wait = wait ? Math.min(wait, w2) : w2; }
    });
    if (wait) later(wait);
  }
  var busMo = null;
  function busStart() {
    if (busMo) return;
    busMo = new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length && touched.length < 400; i++) { touched.push(ms[i].target); }
      if (!pending) { pending = true; requestAnimationFrame(flush); }      // at most once a frame, whatever the burst
    });
    busMo.observe(D.body, { childList: true, subtree: true });
  }
  var hubBus = {
    on: function (sel, fn) { subs.push({ sel: sel || '', fn: fn }); busStart(); return subs.length - 1; },
    off: function (i) { if (subs[i]) subs[i] = { sel: '#__never', fn: function () {} }; },
    count: function () { return subs.length; },
    stats: function () { return subs.map(function (s, i) { return { i: i, sel: s.sel, runs: s.runs || 0, ms: Math.round(s.tot || 0), last: Math.round(s.cost || 0) }; }); }
  };

  // ---------------------------------------------------------------- hubSched: one timer
  // (named hubSched, not hubTick: script-66-mob41.js already owns window.hubTick for the haptic tick sound)
  var jobs = [], tickTimer = null, n0 = 0, nativeInterval = window.setInterval;
  // Round 142: R141 ran ONE job per tick. With five jobs that was invisible; with the ~65 that routing the
  // app's own timers adds, a job asking for every four seconds would have run about once a minute.
  // Now every due job runs, inside a time budget, and whatever does not fit carries over from where it stopped.
  var BUDGET = 16;
  function tickRun() {
    if (D.hidden) return;                                                  // nothing runs while the tab is away
    var now = Date.now(), t0 = (performance && performance.now) ? performance.now() : 0, due = [], i;
    for (i = 0; i < jobs.length; i++) { var j = jobs[i]; if (j && now - j.last >= j.ms) due.push(j); }
    if (!due.length) return;
    // Sorted by how late each job is RELATIVE to its own cadence, not by raw lateness: a one-second job that
    // is one second late matters more than a one-minute job that is two seconds late. Sorting by raw lateness
    // starves the quick jobs, which is exactly what the first attempt did.
    due.sort(function (a, b) { return ((now - b.last) / b.ms) - ((now - a.last) / a.ms); });
    for (i = 0; i < due.length; i++) {
      due[i].last = now;
      try { due[i].fn(); } catch (e) {}
      if (t0 && (performance.now() - t0) > BUDGET) break;                  // the rest are more overdue next tick
    }
  }
  var hubSched = {
    every: function (ms, fn) { jobs.push({ ms: ms, fn: fn, last: Date.now() + (n0++ % 5) * 300 }); if (!tickTimer) tickTimer = nativeInterval.call(window, tickRun, 1000); return jobs.length - 1; },
    clear: function (i) { if (jobs[i]) jobs[i] = { ms: 1e9, fn: function () {}, last: Date.now() }; },
    count: function () { return jobs.length; }
  };

  // ---------------------------------------------------------------- Settings card
  function cardHtml() {
    var i = info();
    return '<h5>Storage</h5><p class="st6-d">Where the app keeps things on this device. The big ones live in the browser database, which has no 5&nbsp;MB limit.</p>' +
      '<div class="r141-meter' + (i.warn ? ' warn' : '') + '"><i style="width:' + Math.min(100, i.pct) + '%"></i></div>' +
      '<div class="st6-d">Small store: <b>' + i.localKB + ' KB</b> of about 5,120 KB (' + i.pct + '%)' + (i.warn ? ' — getting full' : '') + '</div>' +
      '<div class="st6-d">Database: <b>' + i.bigKB + ' KB</b> (history and backups)</div>' +
      '<button type="button" class="r141-b" data-r141="tidy">Tidy up now</button>';
  }
  function placeCard() {
    var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return;
    var c = D.getElementById('r141Card'); if (c && c.isConnected) return;
    c = D.createElement('section'); c.id = 'r141Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c);
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r141="tidy"]'); if (!b) return;
    e.preventDefault(); var n = tidy(); var c = D.getElementById('r141Card'); if (c) c.innerHTML = cardHtml();
    var t = D.createElement('div'); t.className = 'r136-toast'; t.textContent = n ? 'Tidied ' + n + ' store(s)' : 'Nothing to tidy';
    D.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  });

  window.hubBig = { keys: BIG, info: info, tidy: tidy, ready: function () { return ready; }, mem: function () { return mem; }, migrate: migrate, archive: idbAdd, cap: cap };
  window.hubBus = hubBus;
  window.hubSched = hubSched;

  migrate().then(function () {
    hubBus.on('.st6-main', placeCard);
    hubSched.every(10000, placeCard);
    placeCard();
  });
})();
