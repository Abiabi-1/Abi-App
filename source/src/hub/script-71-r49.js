// Round 49: tasks for deals without a HubSpot link (button + optional automatic switch)
(function () {
  'use strict';
  if (window.__hubR49) return; window.__hubR49 = true;
  var KEY = 'hub_hl_auto_v1', FOLDER = 'Add HubSpot link';
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 40); }
  function folderId() {
    if (!window.hubRules) return ''; var L = []; try { L = window.hubRules.folders() || []; } catch (e) {}
    var f = L.filter(function (x) { return x.name === FOLDER; })[0]; if (f) return f.id;
    try { f = window.hubRules.addFolder(FOLDER, null, '🔗'); return (f && f.id) || ''; } catch (e) { return ''; }
  }
  // one task per deal that has no HubSpot link; never twice for the same deal (a done task is not re-made)
  function run() {
    if (!window.hubDeals || !window.hubTasksAdd || !window.hubTasksOpenList) return 0;
    var fid = folderId(); if (!fid) return 0; var made = 0, have = {}, st = jget(KEY, {}) || {}, seen = st.seen || {};
    try { window.hubTasksOpenList(true).forEach(function (t) { have[t.id] = 1; }); } catch (e) {}
    var list = []; try { list = window.hubDeals.deals().list || []; } catch (e) {}
    list.forEach(function (d) {
      if (!d || !d.name || (d.links || []).length || d.__merged) return;
      if (['Closed Lost All', 'Churn'].indexOf(d.stage || '') >= 0) return;
      var id = 'hl-' + slug(d.name); if (!slug(d.name) || have[id] || seen[id]) return;
      window.hubTasksAdd({ id: id, title: 'Add HubSpot link – ' + d.name, notes: d.stage ? 'Stage: ' + d.stage : '', due: today(), time: '', remind: null, priority: 'normal', folder: fid, nums: [], created: Date.now(), auto: false, src: { kind: 'deal', deal: d.name, label: d.name } });
      seen[id] = 1; made++;
    });
    if (made) { st.seen = seen; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (e) {} }
    return made;
  }
  function auto() { return !!(jget(KEY, {}) || {}).auto; }
  function setAuto(on) { var st = jget(KEY, {}) || {}; st.auto = !!on; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (on) run(); }
  setInterval(function () { if (auto()) run(); }, 60000); setTimeout(function () { if (auto()) run(); }, 6000);
  window.hubLinkTasks = { run: run, auto: auto, setAuto: setAuto };
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Tasks for deals without a HubSpot link', icon: '🔗', fn: function () { var n = run(); try { window.hubLib.toast(n ? n + ' task' + (n === 1 ? '' : 's') + ' made in “' + FOLDER + '”' : 'Every deal already has a link or a task'); } catch (e) {} } });
})();
