/* R417: bring back ticket start / finish times (day.tt) that the old app-start bug threw away, from any backup copy that still has them. Only adds; never changes a ticket that exists. */
(function () {
  'use strict';
  if (window.hubR417) return;
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function js(s) { try { return typeof s === 'string' ? JSON.parse(s) : s; } catch (e) { return null; } }
  function frame() { try { var w = document.getElementById('fDay').contentWindow; return w && w.__r181 ? w : null; } catch (e) { return null; } }
  function missing(w) {
    return w.eval("(function(){var have=window.__r181.all(),out={};Object.keys(days).forEach(function(k){var h=days[k].hours||{};Object.keys(h).forEach(function(hk){(h[hk].tickets||[]).forEach(function(e){if(e&&e.tt&&e.tid&&!have[e.tid])out[e.tid]=1;});});});return Object.keys(out);})()");
  }
  function score(t) { var l = (t.s || [])[(t.s || []).length - 1] || {}; return [t.st === 'closed' ? 1 : 0, (t.s || []).filter(function (s) { return s.e != null; }).length, l.e || l.s || 0]; }
  function better(a, b) { if (!a) return b; var x = score(a), y = score(b); for (var i = 0; i < 3; i++) if (x[i] !== y[i]) return y[i] > x[i] ? b : a; return a; }
  function scan(daysJson, want, best) {
    var o = js(daysJson), ds = o && o.days; if (!ds) return;
    Object.keys(ds).forEach(function (k) { var tt = ds[k] && ds[k].tt; if (!tt) return; Object.keys(tt).forEach(function (id) { var t = tt[id]; if (want[id] && t && t.s && t.s.length) best[id] = better(best[id], t); }); });
  }
  function local(want, best) {
    scan(lg('dayEndReport_v6'), want, best);
    var h = js(lg('hub_hourly_v1')); if (h && h.data) scan(h.data.dayEndReport_v6, want, best);
    (js(lg('hub_snaps')) || []).forEach(function (s) { if (s && s.data) scan(s.data.dayEndReport_v6, want, best); });
    (js(lg('cloud_conflicts_v1')) || []).forEach(function (c) { if (c) { scan(c.remote, want, best); scan(c.local, want, best); scan(c.value, want, best); } });
  }
  function mirror(want, best) {
    return new Promise(function (res) {
      try {
        var r = indexedDB.open('hubMirror', 1); r.onupgradeneeded = function () { r.result.createObjectStore('s'); }; r.onerror = function () { res(); };
        r.onsuccess = function () {
          try {
            var st = r.result.transaction('s').objectStore('s'), n = 2;
            ['latest', 'best'].forEach(function (k) { var q = st.get(k); q.onsuccess = function () { if (q.result && q.result.keys) scan(q.result.keys.dayEndReport_v6, want, best); if (!--n) res(); }; q.onerror = function () { if (!--n) res(); }; });
          } catch (e) { res(); }
        };
      } catch (e) { res(); }
    });
  }
  async function cloud(want, best) {
    if (!window.hubCloudBackup || !window.hubCloudBackup.all) return false;
    try { var rows = await window.hubCloudBackup.all(); if (!rows) return false; rows.forEach(function (r) { var b = js(r.value); if (b && b.data) scan(b.data.dayEndReport_v6, want, best); }); return true; } catch (e) { return false; }
  }
  function put(w, list) {
    w.__r417in = JSON.stringify(list);
    w.eval("(function(){JSON.parse(window.__r417in).forEach(function(t){t.s.forEach(function(s){if(s.e==null){s.e=s.s;s.lost=1;t.st='paused';}});var d=getDay(t.home);d.tt=d.tt||{};if(!d.tt[t.id])d.tt[t.id]=t;});delete window.__r417in;saveState();try{renderBlocks();renderReport();renderPeriod();}catch(e){}})()");
  }
  async function run() {
    var w = frame(); if (!w) return { ready: false };
    var ids = missing(w); if (!ids.length) return { ready: true, missing: 0, found: 0, cloud: true };
    var want = {}, best = {}; ids.forEach(function (i) { want[i] = 1; });
    local(want, best); await mirror(want, best); var c = await cloud(want, best);
    var list = Object.keys(best).map(function (i) { return best[i]; });
    if (list.length) { put(w, list); try { window.hubSafety.toast('Recovered times for ' + list.length + ' ticket' + (list.length > 1 ? 's' : '')); } catch (e) {} }
    return { ready: true, missing: ids.length, found: list.length, cloud: c };
  }
  var tries = 0;
  async function go() { var r = null; try { r = await run(); } catch (e) {} if (++tries < 12 && (!r || !r.ready || !r.cloud)) setTimeout(go, 4000); }
  window.hubR417 = { run: run };
  setTimeout(go, 2500);
})();
