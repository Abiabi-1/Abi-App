// ===== R189: a brand-new account starts with the owner's settings (look, order, Quick Add, goals, privacy ...) =====
// Only for an account whose cloud space has NO data and NO settings yet. Only keys that are absent on this device are written; saved values always win.
// Settings only: no deals, no entries, no automations, no templates, no contact data.
(function () {
  'use strict';
  var MARK = 'hub_r189_seeded';
  var SEED = {
    dash_v1: '{"v":1,"widgets":[],"hidden":["Churn"],"period":"all"}',
    dayEndReport_theme: 'dark',
    hub_palette: 'red',
    hub_r117_cfg: '{"density":"comfortable"}',
    hub_order_v1: '{"v":1,"order":["deals","lost","tickets","dashboard","day","dealboard","tasks","analytics"],"hidden":[]}',
    hub_r167_side: '{"on":1,"rail":1}',
    hub_feat_v1: '{"calltile":false}',
    hub_goals: '{"won":50,"rev":5000}',
    hub_goals_v1: '{"day":50,"calls":5}',
    hub_priv_v1: '{"block":true,"linkInReport":false}',
    hub_qa_cfg_v1: '{"rows":{"recent":false,"notes":true,"tpl":false,"outcome":false,"contact":false},"outcomes":[{"v":"Answered","l":"Answered","on":false},{"v":"No answer","l":"No answer","on":false},{"v":"Busy","l":"Busy","on":false},{"v":"Voicemail","l":"Voicemail","on":false},{"v":"Call back","l":"Call back","on":false},{"v":"Wrong number","l":"Wrong number","on":false}],"contacts":[{"k":"wa","l":"WhatsApp","on":true},{"k":"nwa","l":"No WhatsApp","on":true},{"k":"twa","l":"WhatsApp today","on":true},{"k":"em","l":"Email","on":true},{"k":"nem","l":"No email","on":true},{"k":"tem","l":"Email today","on":true}],"compact":true,"cstyle":"icons","labels":true,"maxOut":2,"sugg":"chips","last":"rows","typing":"near"}',
    hub_r105_cfg: '{"on":true,"wd":4,"snz":{},"live":7,"auto":true}',
    hub_ins_per: '"all"',
    hub_sortmode_v1: '{"deals":{"m":"","d":1}}',
    hub_tools_cfg_v1: '{"pin":[],"use":{},"byUse":true}',
    quickAdd_day_open_v1: '0', quickAdd_deals2_open_v1: '1', quickAdd_lost_open_v1: '0', quickAdd_tickets_open_v1: '0'
  };
  // keys that prove the account already has something in the cloud (settings above + the data keys)
  var DATA = ['dayEndReport_v6', 'deals_v1', 'dealsTracker_v1', 'tickets_v1', 'followTasks_v1', 'lostDeals_v1', 'smartText_v1', 'hub_hr_v1'];
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function hasLocalData() { try { var j = JSON.parse(ls('dayEndReport_v6') || '{}'), d = j.days || {}, n = 0; Object.keys(d).forEach(function (k) { var h = d[k].hours || {}; Object.keys(h).forEach(function (x) { ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (s) { n += (h[x][s] || []).length; }); }); }); return n > 0; } catch (e) { return false; } }
  var tries = 0, busy = false;
  async function run() {
    if (busy || ls(MARK)) return; var C = window.hubCloud; if (!C || !C.http || !C.signedIn || !C.signedIn()) return;
    busy = true;
    try {
      var rows = await C.http('/rest/v1/kv?select=key&limit=1000');
      if (!Array.isArray(rows)) { busy = false; return; }
      var keys = {}; rows.forEach(function (r) { keys[r.key] = 1; });
      var fresh = !Object.keys(SEED).concat(DATA).some(function (k) { return keys[k]; });
      try { localStorage.setItem(MARK, fresh ? 'seeded' : 'no'); } catch (e) {}
      if (!fresh) { busy = false; return; }
      var wrote = 0; Object.keys(SEED).forEach(function (k) { if (ls(k) == null) { try { localStorage.setItem(k, SEED[k]); wrote++; } catch (e) {} } });
      if (wrote && !hasLocalData()) { try { location.reload(); } catch (e) {} }   // one reload so every section starts with the seeded settings
    } catch (e) { busy = false; if (++tries > 20) { try { localStorage.setItem(MARK, 'err'); } catch (x) {} } }
  }
  setInterval(run, 2500); setTimeout(run, 1200);
  window.hubR189 = { run: run, seed: function () { return Object.keys(SEED); } };
})();
