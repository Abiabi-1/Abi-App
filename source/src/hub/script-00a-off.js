// ===== Round 101: days off (Friday by default). One place that every schedule, streak and reminder asks. =====
(function () {
  'use strict';
  if (window.hubOff) return; var K = 'hub_r101_off', NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // Round 144: days() read and JSON-parsed localStorage on every call, and isOff() calls days()
  // every time. One switch into the Deals board did this 268,640 times, because the schedules,
  // streaks and counters all ask per day and per deal. The parse is kept now and reused until the
  // setting changes - set() below clears it, and so does a write from another tab. A fresh array is
  // still handed back each call, so a caller that sorts or splices it cannot disturb anyone else.
  var cache = null;
  function read() {
    try { var o = JSON.parse(localStorage.getItem(K)); if (o && Array.isArray(o.days)) return o.days.map(Number).filter(function (n) { return n >= 0 && n <= 6; }); } catch (e) {}
    return [5];
  }
  function days() { if (cache === null) cache = read(); return cache.slice(); }
  function drop() { cache = null; }
  try { window.addEventListener('storage', function (e) { if (!e || !e.key || e.key === K) drop(); }); } catch (e) {}
  function dow(x) { if (x instanceof Date) return x.getDay(); var s = String(x || ''); var d = new Date(s.length <= 10 ? s + 'T12:00:00' : s); return d.getDay(); }
  function isOff(x) { return days().indexOf(dow(x)) >= 0; }
  function next(x) { var d = x instanceof Date ? new Date(x.getTime()) : new Date(String(x) + 'T12:00:00'), g = 0; do { d.setDate(d.getDate() + 1); } while (isOff(d) && days().length < 7 && g++ < 8); return d; }
  function set(arr) { drop(); try { localStorage.setItem(K, JSON.stringify({ days: arr })); } catch (e) {} try { window.dispatchEvent(new StorageEvent('storage', { key: K })); } catch (e) {} }
  window.hubOff = { days: days, isOff: isOff, drop: drop, next: next, set: set, key: K, names: NAMES, working: function (a, b) { var n = 0, d = new Date(a + 'T12:00:00'), e = new Date(b + 'T12:00:00'); while (d <= e) { if (!isOff(d)) n++; d.setDate(d.getDate() + 1); } return n; } };
})();
