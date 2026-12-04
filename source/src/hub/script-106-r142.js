// ===== Round 142: one clock and one watcher for the WHOLE app.
// R141 converted the four modules it wrote; the other 27 are converted here from the outside, so not a line
// inside them changes. Only WHEN they are called changes: from "every mutation, at once" to "once a frame,
// at most every 150 ms", and from 61 separate timers to one. Two conservative rules decide what is routed. =====
(function () {
  'use strict';
  if (window.__r142done) return; window.__r142done = 1;

  // 2000 ms, not 1000. At 1000 the app's own one-second jobs - including the shift countdown clock - were
  // routed, and under load the shared budget starved them, so the clock would have stuttered. Everything at
  // one second or faster keeps its own timer; two seconds and slower is housekeeping and is safe to spread.
  var SLOW_MS = 2000;
  var THROTTLE = 150;        // a routed watcher runs at most this often
  var OFFSET = 900000000;    // routed timer ids live above this, so clearInterval can tell them apart

  // ------------------------------------------------------------------ B1: every slow timer joins one clock
  var nativeSet = window.setInterval, nativeClear = window.clearInterval;
  var routedTimers = 0, nativeTimers = 0;
  window.setInterval = function (fn, ms) {
    var sched = window.hubSched;
    // only a plain function on a slow cadence is routed. A string body, an animation, or no scheduler yet
    // all fall through to the real setInterval untouched.
    if (sched && typeof fn === 'function' && arguments.length <= 2 && typeof ms === 'number' && ms >= SLOW_MS) {
      routedTimers++;
      return OFFSET + sched.every(ms, fn);
    }
    nativeTimers++;
    return nativeSet.apply(window, arguments);
  };
  window.clearInterval = function (id) {
    if (typeof id === 'number' && id >= OFFSET) { if (window.hubSched) window.hubSched.clear(id - OFFSET); return; }
    return nativeClear.call(window, id);
  };

  // ------------------------------------------------------------------ B2: every page-wide sweep joins one watcher
  var NativeMO = window.MutationObserver;
  var routedObs = 0, nativeObs = 0;
  function isRoot(n) { return n === document.body || n === document.documentElement || n === document; }

  function Wrapped(cb) {
    var real = new NativeMO(cb);
    var self = this;
    this.__cb = cb; this.__real = real; this.__sub = null; this.__last = 0; this.__routed = false;
    this.observe = function (target, opts) {
      opts = opts || {};
      // routed only when it watches the whole page AND the callback ignores its records
      var qualifies = window.hubBus && isRoot(target) && opts.subtree && typeof cb === 'function' && cb.length === 0;
      if (!qualifies) { nativeObs++; return real.observe(target, opts); }
      if (self.__sub != null) return;
      routedObs++; self.__routed = true;
      self.__sub = window.hubBus.on('', function () {
        var now = Date.now(); if (now - self.__last < THROTTLE) return; self.__last = now;
        try { cb([], self); } catch (e) {}
      });
    };
    this.disconnect = function () {
      if (self.__sub != null) { if (window.hubBus) window.hubBus.off(self.__sub); self.__sub = null; return; }
      return real.disconnect();
    };
    this.takeRecords = function () { return self.__sub != null ? [] : real.takeRecords(); };
  }
  Wrapped.prototype = NativeMO.prototype;
  window.MutationObserver = Wrapped;

  window.hubR142 = {
    counts: function () { return { routedTimers: routedTimers, nativeTimers: nativeTimers, routedObservers: routedObs, nativeObservers: nativeObs }; },
    slowMs: SLOW_MS, throttle: THROTTLE, offset: OFFSET, nativeSetInterval: nativeSet, NativeMutationObserver: NativeMO
  };
})();
