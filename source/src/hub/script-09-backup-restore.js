// ===== Backup / Restore: one-click copy of all app data to a file, and back again =====
// Added feature. It only reads and writes the app's own saved data (the keys below) and touches nothing else.
// Backup downloads a .json file. Restore asks first, downloads a backup of what is there now, then loads the chosen file.
(function () {
  'use strict';
  // every saved-data key of the app starts with one of these (add new prefixes here when a new section gets its own storage)
  var PREFIXES = ['dayEndReport_', 'dealsTracker_', 'followTasks_', 'hub_', 'crm_', 'smartText_', 'quickAdd_', 'lostDeals_', 'tickets_', 'deals_', 'tools_', 'billing_', 'rules_', 'dash_', 'links_'];
  var FORMAT = 'day-end-report-crm-backup', VERSION = 1;
  var $ = function (i) { return document.getElementById(i); };
  function mine(k) { if (k === 'hub_hourly_v1') return false; for (var i = 0; i < PREFIXES.length; i++) if (String(k).indexOf(PREFIXES[i]) === 0) return true; return false; }
  function keysNow() { var o = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (mine(k)) o.push(k); } } catch (e) { return null; } return o.sort(); }
  function stamp() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); }
  function toast(m) {
    var t = document.createElement('div'); t.className = 'bk-toast'; t.textContent = m; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 4200);
  }
  function snapshot() {
    var ks = keysNow(); if (ks === null) return null;
    var data = {}; ks.forEach(function (k) { data[k] = localStorage.getItem(k); });
    return { format: FORMAT, version: VERSION, exportedAt: new Date().toISOString(), keys: data };
  }
  function download(obj, name) {
    var blob = new Blob([JSON.stringify(obj)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  function backup(prefix) {
    var s = snapshot();
    if (!s) { toast('This browser is blocking storage, so there is nothing to back up.'); return false; }
    var n = Object.keys(s.keys).length;
    if (!n) { toast('Nothing saved yet, so there is nothing to back up.'); return false; }
    // R223: every backup is the All days report; the data needed to restore is inside the same file (falls back to the old .json file if the report cannot be built)
    try { var CB = window.hubBackupPage; if (CB && CB.page) { var html = CB.page(s); if (html && html.length > 200) { var blob = new Blob([html], { type: 'text/html' }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'day-end-all-days-' + (prefix ? prefix + '-' : 'backup-') + stamp() + '.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1500); return n; } } } catch (e) {}
    download(s, (prefix || 'backup') + '-' + stamp() + '.json');
    return n;
  }
  function restore(file) {
    var r = new FileReader();
    r.onerror = function () { toast('Could not read that file.'); };
    r.onload = function () {
      var o, txt = String(r.result); try { var hm = /<script type="application\/json" id="hubBackupData">([\s\S]*?)<\/script>/.exec(txt); o = JSON.parse(hm ? hm[1] : txt); } catch (e) { o = null; }   // R223: .html backups carry the data inside
      if (!o || o.format !== FORMAT || !o.keys || typeof o.keys !== 'object') { toast('That is not a backup file made by this app.'); return; }
      var ks = Object.keys(o.keys).filter(mine).filter(function (k) { return typeof o.keys[k] === 'string'; });
      if (!ks.length) { toast('That backup has no app data in it.'); return; }
      var when = o.exportedAt ? new Date(o.exportedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'unknown date';
      if (!confirm('Restore the backup from ' + when + '?\n\nThis replaces all data now saved in this browser (days, deals, contacts, tasks, notes).\nA backup of the current data is downloaded first, so you can undo this.')) return;
      if (keysNow() && keysNow().length) backup('before-restore');
      try {
        keysNow().forEach(function (k) { localStorage.removeItem(k); });
        ks.forEach(function (k) { localStorage.setItem(k, o.keys[k]); });
      } catch (e) { toast('Restore failed: ' + e.message); return; }
      toast('Backup restored. Reloading…');
      setTimeout(function () { location.reload(); }, 700);
    };
    r.readAsText(file);
  }
  function setup() {
    var bar = $('bar'); if (!bar || $('bkBackup')) return;
    function mk(id, icon, label, title) {
      var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'st-open bk-btn'; b.title = title; b.setAttribute('aria-label', label);
      var i = document.createElement('span'); i.textContent = icon; var l = document.createElement('span'); l.className = 'bk-lb'; l.textContent = label; b.append(i, l); return b;
    }
    var b1 = mk('bkBackup', '⬇', 'Backup', 'Download a backup of all your data (days, deals, contacts, tasks, notes)');
    var b2 = mk('bkRestore', '⬆', 'Restore', 'Restore your data from a backup file');
    var f = document.createElement('input'); f.type = 'file'; f.accept = '.html,.json,text/html,application/json'; f.id = 'bkFile'; f.style.display = 'none';
    b1.addEventListener('click', function () { var n = backup(); if (n) toast('Backup downloaded (' + n + ' saved items).'); });
    b2.addEventListener('click', function () { f.click(); });
    f.addEventListener('change', function () { var x = f.files && f.files[0]; f.value = ''; if (x) restore(x); });
    bar.append(b1, b2, f);
  }
  window.hubBackup = { backup: backup, restore: restore, snapshot: snapshot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
