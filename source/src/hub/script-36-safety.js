// ===== Round 24: undo for bulk actions + daily restore points (snapshots of the app's own data on this device) =====
(function () {
  'use strict';
  var KS = 'hub_snaps', KEEP = 6, MAXB = 700000;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m, undo) { try { if (undo) { var t = document.createElement('div'); t.className = 'sf-toast'; t.innerHTML = '<span>' + esc(m) + '</span><button type="button">Undo</button>'; document.body.appendChild(t); var k = setTimeout(function () { t.remove(); }, 15000); t.querySelector('button').addEventListener('click', function () { clearTimeout(k); t.remove(); undo(); }); } else window.hubLib.toast(m); } catch (e) {} }
  function skip(k) { return k === KS || k === 'hub_hourly_v1' || k === 'hub_hr_files' || k === 'hub_synced_v1' || /^cloud_|^sb-|supabase|hub_palette|hub_calm|quickAdd_/.test(k); }
  function dump() { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (!skip(k)) o[k] = localStorage.getItem(k); } } catch (e) {} return o; }
  function list() { try { var v = JSON.parse(localStorage.getItem(KS)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function put(L) { try { localStorage.setItem(KS, JSON.stringify(L)); return true; } catch (e) { return false; } }
  function snapshot(label, auto) {
    var d = dump(), size = JSON.stringify(d).length; if (size > MAXB) return null;
    var L = list(), s = { id: 's' + Date.now().toString(36), ts: Date.now(), label: label || 'Snapshot', auto: !!auto, data: d };
    L.unshift(s); while (L.length > KEEP) L.pop(); if (!put(L)) { L = L.slice(0, 2); if (!put(L)) return null; } return s.id;
  }
  function restore(id) {
    var s = list().filter(function (x) { return x.id === id; })[0]; if (!s) return false;
    try { snapshot('Before restore', true); Object.keys(dump()).forEach(function (k) { if (!(k in s.data)) localStorage.removeItem(k); }); Object.keys(s.data).forEach(function (k) { localStorage.setItem(k, s.data[k]); }); } catch (e) { return false; }
    setTimeout(function () { location.reload(); }, 150); return true;
  }
  // guard(): call before a destructive / bulk change; shows an Undo toast afterwards
  function guard(label, msg) { var id = snapshot(label); if (id) toast(msg || label, function () { restore(id); }); else toast(msg || label); return id; }
  function when(ts) { var d = new Date(ts); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); }
  function panel() {
    var ov = document.createElement('div'); ov.className = 'tp-ov'; document.body.appendChild(ov);
    function draw() { var L = list(); ov.innerHTML = '<div class="tp-sh"><div class="tp-h"><b>Restore points</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-hint">A copy of your data is kept on this device once a day, and before bulk changes. Restoring replaces current data (a copy of it is saved first).</div><div class="tp-list">' + (L.length ? L.map(function (s) { return '<div class="tp-it sf-it"><div><b>' + esc(s.label) + '</b><br><span class="tp-hint">' + esc(when(s.ts)) + (s.auto ? ' · automatic' : '') + '</span></div><button type="button" class="tp-s sf-b" data-a="r" data-id="' + esc(s.id) + '">Restore</button></div>'; }).join('') : '<div class="tp-none">No restore points yet.</div>') + '</div><div class="tp-ft"><button class="tp-s" data-a="now">Save one now</button><button class="tp-p" data-a="x">Close</button></div></div>'; }
    draw(); ov.addEventListener('click', function (e) { if (e.target === ov) return ov.remove(); var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'); if (a === 'x') ov.remove(); else if (a === 'now') { snapshot('Manual restore point'); draw(); } else if (a === 'r') { if (restore(b.getAttribute('data-id'))) ov.remove(); } });
  }
  function daily() { var L = list(), last = L.filter(function (s) { return s.auto && s.label === 'Daily'; })[0]; if (!last || new Date(last.ts).toDateString() !== new Date().toDateString()) snapshot('Daily', true); }
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Restore points…', icon: '⟲', fn: panel });
  window.hubSafety = { snapshot: snapshot, restore: restore, guard: guard, list: list, panel: panel, toast: toast };
  setTimeout(daily, 4000);
})();
