// ===== Round 47: "calm watcher" layer – loaded first in the hub and in both frames =====
// ~20 separate watchers (MutationObservers that add buttons / rows / hints to the page) used to wake up every second
// because the clock, countdown and badge counters rewrite their text every second even when it did not change.
// This wrapper drops page changes that changed nothing (same text / same markup written again) before the watchers hear
// about them. Real changes pass through untouched.
(function () {
  'use strict';
  var W = window; if (W.__hubCalm) return; W.__hubCalm = true;
  var MO = W.MutationObserver; if (!MO) return;
  var stats = { seen: 0, calm: 0, wake: 0, batches: 0 };
  function sig(list) {
    var s = '', n, i;
    for (i = 0; i < list.length; i++) {
      n = list[i];
      if (n.nodeType === 3) s += 't:' + n.nodeValue + '|';
      else if (n.nodeType === 1) { if (n.childNodes.length > 40) return null; var h = n.outerHTML; if (h.length > 3000) return null; s += 'e:' + h + '|'; }
      else s += 'o' + n.nodeType + '|';
    }
    return s;
  }
  // elements whose text is rewritten by a timer (clock, countdown, shift label, badge counters): a text swap there is never a layout change
  var TICK = '#countdownTime,#countdownLabel,#clkTxt,#shiftPhaseText,#hbClockLb,.badge,.clk-ts,.countdown-time,.countdown-label';
  function textOnly(a, d) { var i; for (i = 0; i < a.length; i++) if (a[i].nodeType !== 3) return false; for (i = 0; i < d.length; i++) if (d[i].nodeType !== 3) return false; return true; }
  function noisy(r) {
    try {
      if (r.type === 'childList') {
        if (r.target && r.target.nodeType === 1 && r.target.matches && textOnly(r.addedNodes, r.removedNodes) && r.target.matches(TICK)) return true;
        var a = r.addedNodes, d = r.removedNodes;
        if (!a.length && !d.length) return true;
        if (a.length !== d.length) return false;
        var sa = sig(a); if (sa === null) return false;
        return sa === sig(d);
      }
      if (r.type === 'attributes') return r.oldValue !== null && r.oldValue !== undefined && r.target.getAttribute && r.target.getAttribute(r.attributeName) === r.oldValue;
      if (r.type === 'characterData') return r.oldValue !== null && r.oldValue !== undefined && r.target.data === r.oldValue;
    } catch (e) {}
    return false;
  }
  var leaks = {};
  function nm(n) { return !n ? '?' : n.nodeType === 3 ? '#text' : (n.nodeName || '') + (n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className ? '.' + n.className.split(' ')[0] : ''); }
  function dbg(r) { var k = r.type + ' @' + nm(r.target) + (r.type === 'childList' ? ' +[' + Array.prototype.slice.call(r.addedNodes, 0, 3).map(nm) + '] -[' + Array.prototype.slice.call(r.removedNodes, 0, 3).map(nm) + ']' : (r.attributeName ? ' attr:' + r.attributeName : '')); leaks[k] = (leaks[k] || 0) + 1; }
  function Calm(cb) {
    var self = this, mo = new MO(function (recs) {
      var keep = [], i; stats.seen += recs.length; stats.batches++;
      for (i = 0; i < recs.length; i++) { if (noisy(recs[i])) stats.calm++; else { keep.push(recs[i]); if (W.__calmDebug) dbg(recs[i]); } }
      if (keep.length) { stats.wake++; try { cb.call(self, keep, self); } catch (e) { setTimeout(function () { throw e; }); } }
    });
    self.observe = function (t, o) { return mo.observe(t, o); };
    self.disconnect = function () { return mo.disconnect(); };
    self.takeRecords = function () { return mo.takeRecords(); };
  }
  Calm.prototype = MO.prototype;
  W.MutationObserver = Calm;
  W.hubCalm = { leaks: function () { return leaks; }, stats: function () { return { seen: stats.seen, calm: stats.calm, wake: stats.wake, batches: stats.batches }; } };

  // The big glass cards (backdrop-filter blur) are re-blurred on every key typed inside them – measured at ~45 ms per key on a
  // day with 120 entries. While you are typing inside one the blur is switched off for that card (it comes back when you leave the box).
  try {
    var st = document.createElement('style'); st.id = 'hubCalmCss';
    st.textContent = '.hour-block:focus-within,.day-card:focus-within,.deals-card:focus-within,.report-card:focus-within,.shift-card:focus-within{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();
