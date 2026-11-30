// ===== Round 101: days off (Friday by default). One place that every schedule, streak and reminder asks. =====
(function () {
  'use strict';
  if (window.hubOff) return; var K = 'hub_r101_off', NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function days() { try { var o = JSON.parse(localStorage.getItem(K)); if (o && Array.isArray(o.days)) return o.days.map(Number).filter(function (n) { return n >= 0 && n <= 6; }); } catch (e) {} return [5]; }
  function dow(x) { if (x instanceof Date) return x.getDay(); var s = String(x || ''); var d = new Date(s.length <= 10 ? s + 'T12:00:00' : s); return d.getDay(); }
  function isOff(x) { return days().indexOf(dow(x)) >= 0; }
  function next(x) { var d = x instanceof Date ? new Date(x.getTime()) : new Date(String(x) + 'T12:00:00'), g = 0; do { d.setDate(d.getDate() + 1); } while (isOff(d) && days().length < 7 && g++ < 8); return d; }
  function set(arr) { try { localStorage.setItem(K, JSON.stringify({ days: arr })); } catch (e) {} try { window.dispatchEvent(new StorageEvent('storage', { key: K })); } catch (e) {} }
  window.hubOff = { days: days, isOff: isOff, next: next, set: set, key: K, names: NAMES, working: function (a, b) { var n = 0, d = new Date(a + 'T12:00:00'), e = new Date(b + 'T12:00:00'); while (d <= e) { if (!isOff(d)) n++; d.setDate(d.getDate() + 1); } return n; } };
})();
