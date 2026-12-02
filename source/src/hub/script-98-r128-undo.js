// ===== Round 128: one Undo / Redo for the last action (desktop + phone). Undo = the toast's own undo function; Redo = the data as it was before that undo. =====
(function () {
  'use strict';
  var K = window.hubKit; if (!K || K.__r128) return; K.__r128 = 1;
  var orig = K.undo, stack = [], redo = [], BAD = /^(hub_snaps|hub_hourly|hub_mirror|supabase|sb-|__|hub_install|hub_hb_|hub_hbfile)/;
  function snap() { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (BAD.test(k)) continue; var v = localStorage.getItem(k); if (v != null && v.length < 3e6) o[k] = v; } } catch (e) {} return o; }
  function run(rec) {
    if (!rec || rec.done) return false; rec.done = true; var s = snap(); try { rec.fn(); } catch (e) {}
    var after = snap(), diff = {}; Object.keys(s).forEach(function (k) { if (after[k] !== s[k]) diff[k] = s[k]; });
    var i = stack.indexOf(rec); if (i >= 0) stack.splice(i, 1); if (Object.keys(diff).length) { redo.push({ msg: rec.msg, diff: diff }); if (redo.length > 20) redo.shift(); }
    return true;
  }
  function record(msg, fn, toast) {
    var rec = { msg: msg, fn: fn, done: false }; stack.push(rec); if (stack.length > 30) stack.shift(); redo.length = 0;
    if (toast) orig.call(K, msg, function () { run(rec); });
    return rec;
  }
  K.undo = function (msg, fn) { return record(msg, fn, true); };   // every existing undo toast is recorded too
  function undo() { for (var i = stack.length - 1; i >= 0; i--) if (!stack[i].done) { var m = stack[i].msg; if (run(stack[i])) { try { notice('Undone: ' + m); } catch (e) {} return true; } } return false; }
  function doRedo() {
    var r = redo.pop(); if (!r) return false; var cur = snap(), back = {};
    Object.keys(r.diff).forEach(function (k) { back[k] = cur[k]; try { localStorage.setItem(k, r.diff[k]); } catch (e) {} });
    stack.push({ msg: r.msg, fn: function () { Object.keys(back).forEach(function (k) { try { if (back[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, back[k]); } catch (e) {} }); setTimeout(function () { location.reload(); }, 50); }, done: false });
    setTimeout(function () { location.reload(); }, 60); return true;
  }
  function notice(t) { if (K.notice) K.notice(t); }
  window.hubR128 = { record: record, undo: undo, redo: doRedo, canUndo: function () { return stack.some(function (r) { return !r.done; }); }, canRedo: function () { return redo.length > 0; } };
})();
