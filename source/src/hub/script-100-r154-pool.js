// ===== Round 154: shared pool – deal names + HubSpot links + autofill phrases shared between accounts the owner invites =====
// Only these three things are shared. Never contact data: names / phrases with an e-mail or a run of 7+ digits are dropped on the way out AND on the way in.
(function () {
  'use strict';
  var D = document, KEY = 'hub_r154_pool', MAXN = 20000, MAXP = 1500, busy = false, msg = '';
  // R169: admin (the owner of a pool) sees who signed up. The list lives ONLY in memory (e-mails are never written to storage).
  var adm = null, admAt = 0, admBusy = false, ppl = null, pplOpen = false, pplQ = '', pplBusy = false;
  function $(i) { return D.getElementById(i); }
  function load() { var c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {} c.names = Array.isArray(c.names) ? c.names : []; c.phrases = Array.isArray(c.phrases) ? c.phrases : []; return c; }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bad(s) { return /@/.test(s) || /\d{7,}/.test(s.replace(/[\s().+-]/g, '')) || /\b(?:https?:|www\.)/i.test(s); }
  function cleanName(s) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length >= 2 && s.length <= 80 && !bad(s) ? s : ''; }
  function cleanPhrase(s) { s = String(s == null ? '' : s).replace(/[ \t]+/g, ' ').trim(); return s.length >= 3 && s.length <= 160 && !bad(s) ? s : ''; }
  function cleanStage(s) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length >= 2 && s.length <= 30 && !bad(s) ? s : ''; }
  function cleanLink(s) { s = String(s == null ? '' : s).trim(); return /^https?:\/\/[^\s"<>]+$/i.test(s) && s.length <= 300 ? s : ''; }
  function nk(n) { return String(n).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function lk(l) { try { return window.hubLink && window.hubLink.key ? String(window.hubLink.key(l) || l) : String(l); } catch (e) { return String(l); } }
  // union by deal name (a link is filled in when only one side has it)
  function mergeNames(a, b) {
    var m = {}, out = [];
    [a, b].forEach(function (L) { (L || []).forEach(function (x) {
      var n = cleanName(x && x[0]); if (!n) return; var k = nk(n); if (!k) return; var l = cleanLink(x[1]), st = cleanStage(x[2]), ts = Number(x[3]) || 0; var cur = m[k];
      var xl = (Array.isArray(x[4]) ? x[4] : []).map(cleanLink).filter(Boolean);   // R213: more than one HubSpot deal can carry the same name: the others travel as a 5th item
      if (!cur) { cur = m[k] = [n, l, st, ts]; out.push(cur); }
      else { if (!cur[1] && l) cur[1] = l; if (st && (!cur[2] || ts > cur[3])) { cur[2] = st; cur[3] = ts; } }
      var have = {}; if (cur[1]) have[lk(cur[1])] = 1; (cur[4] || []).forEach(function (q) { have[lk(q)] = 1; });
      (cur[1] === l ? xl : [l].concat(xl)).forEach(function (q) { if (!q || have[lk(q)]) return; if (!cur[4]) cur[4] = []; if (cur[4].length >= 6) return; have[lk(q)] = 1; cur[4].push(q); });
      // R157: the most recent stage wins (see above)
    }); });
    return out.map(function (x) { var e = x[4] && x[4].length ? x[4] : null; if (e) return [x[0], x[1], x[2] || '', x[3] || 0, e]; return x[2] ? x : (x[1] ? [x[0], x[1]] : [x[0], '']); });
  }
  function mergePhrases(a, b) { var seen = {}, out = []; [a, b].forEach(function (L) { (L || []).forEach(function (t) { var p = cleanPhrase(t); if (!p) return; var k = p.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push(p); }); }); return out; }
  function localNames() {
    var out = [];
    try { (window.hubDeals.deals().list || []).forEach(function (d) { if (d && d.name) out.push([d.name, (d.links || [])[0] || '', d.stage || '', Number(d.ts) || 0, (d.links || []).slice(1)]); }); } catch (e) {}
    return out;
  }
  function localPhrases() { try { return window.SmartText ? window.SmartText.phrases() : []; } catch (e) { return []; } }
  function hc() { return window.hubCloud; }
  function ready() { return hc() && hc().http && hc().signedIn && hc().signedIn(); }
  async function rows(pid) { var a = (await hc().http('/rest/v1/pool_kv?pool_id=eq.' + pid + '&select=key,value,version')) || [], o = {}; a.forEach(function (r) { o[r.key] = r; }); return o; }
  function parse(r) { try { var j = JSON.parse(r.value); return Array.isArray(j) ? j : []; } catch (e) { return []; } }
  async function push(pid, key, list, row) {
    var val = JSON.stringify(list);
    if (row) { var a = await hc().http('/rest/v1/pool_kv?pool_id=eq.' + pid + '&key=eq.' + key + '&version=eq.' + row.version, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { value: val } }); return !!(a && a[0]); }
    try { await hc().http('/rest/v1/pool_kv', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { pool_id: pid, key: key, value: val } }); return true; } catch (e) { if (e.status === 409) return false; throw e; }
  }
  // R188: an account the admin added (or that signed up while "automatic" is on) never pressed Create / Join, so it did not know its pool: look it up (own membership row only), also notice a removal
  async function discover() {
    if (!ready()) return false;
    try {
      var a = await hc().http('/rest/v1/pool_members?select=pool_id,created_at&order=created_at.asc&limit=1');
      if (!Array.isArray(a)) return false;
      if (!a.length) {   // R217: not in the pool (signed up before "automatic" was on, or the sign-up trigger did not run): ask the cloud to add this account while "automatic" is on. Needs the new function in schema_pool.sql; without it nothing changes.
        try { var j = await rpc('pool_auto_join'); var jp = j && typeof j === 'object' ? (j.pool_id || '') : String(j || '').replace(/"/g, ''); if (jp && jp !== 'null') a = [{ pool_id: jp }]; } catch (e2) { var c9 = load(); c9.auto404 = !!(e2 && e2.status === 404); save(c9); }
      }
      var c = load(), pid = a[0] && a[0].pool_id ? String(a[0].pool_id) : '';
      c.dAt = Date.now();
      if (pid && pid !== c.pid) { c.pid = pid; c.names = []; c.phrases = []; c.last = 0; c.err = ''; c.code = ''; save(c); paint(); return true; }
      if (!pid && c.pid) { c = { names: [], phrases: [], dAt: Date.now() }; save(c); paint(); return false; }
      save(c);
    } catch (e) {}
    return false;
  }
  async function sync(manual) {
    var c = load(); if (busy || !ready()) return false;
    if (!c.pid || Date.now() - (c.dAt || 0) > 600000) { await discover(); c = load(); }
    if (!c.pid) { var c8 = load(); c8.err = 'Not in the shared pool yet. Ask the admin to add this account.'; save(c8); paint(); return false; } busy = true;
    try {
      for (var tries = 0; tries < 3; tries++) {
        var R = await rows(c.pid), ok = true;
        var rn = parse(R.names || { value: '[]' });   // R157: Smart text is never shared
        var names = mergeNames(rn, localNames()).slice(0, MAXN);
        if (JSON.stringify(names) !== JSON.stringify(mergeNames(rn, []))) ok = (await push(c.pid, 'names', names, R.names)) && ok;
        if (ok) { c.names = names; c.phrases = []; c.last = Date.now(); c.err = ''; save(c); msg = manual ? 'Synced.' : msg; return true; }
      }
      c.err = 'Busy, try again'; save(c); return false;
    } catch (e) { c.err = e && e.offline ? 'Offline' : (e && e.status === 404 ? 'Run schema_pool.sql in Supabase first' : String((e && e.message) || e).slice(0, 80)); save(c); return false; }
    finally { busy = false; paint(); }
  }
  async function rpc(name, body) { return hc().http('/rest/v1/rpc/' + name, { method: 'POST', body: body || {} }); }
  async function act(a, val) {
    var c = load();
    try {
      if (a === 'create') { var id = await rpc('pool_ensure'); c.pid = String(id).replace(/"/g, ''); save(c); msg = 'Pool ready.'; await sync(true); }
      else if (a === 'invite') { if (!c.pid) { var id2 = await rpc('pool_ensure'); c.pid = String(id2).replace(/"/g, ''); save(c); } var code = await rpc('pool_invite'); c.code = String(code).replace(/"/g, ''); c.codeAt = Date.now(); save(c); msg = 'Code ready (one use, 7 days).'; }
      else if (a === 'join') { var code2 = String(val || '').trim(); if (!code2) { msg = 'Paste the code first.'; paint(); return; } var jid = await rpc('pool_join', { c: code2 }); c.pid = String(jid).replace(/"/g, ''); c.names = []; c.phrases = []; save(c); msg = 'Joined.'; await sync(true); }
      else if (a === 'leave') { await rpc('pool_leave'); c = { names: [], phrases: [] }; save(c); msg = 'You left the pool.'; }
      else if (a === 'sync') { await sync(true); }
      else if (a === 'people') { pplOpen = !pplOpen; if (pplOpen) await loadPeople(); }
      else if (a === 'padd' || a === 'prem') { var r = await rpc(a === 'padd' ? 'pool_admin_add' : 'pool_admin_remove', { u: val }); if (ppl) ppl.forEach(function (x) { if (x.user_id === val) x.in_pool = a === 'padd'; }); msg = a === 'padd' ? 'Added to the pool.' : 'Removed from the pool.'; adm = null; admState(true); }
      else if (a === 'pauto') { var on = !(adm && adm.auto); await rpc('pool_admin_auto', { on_: on }); if (adm) adm.auto = on; msg = on ? 'New sign-ups now join the pool automatically.' : 'New sign-ups no longer join automatically.'; }
    } catch (e) { msg = e && e.status === 404 ? 'Run schema_pool.sql in Supabase first.' : e && e.offline ? 'Offline.' : String((e && e.message) || e).slice(0, 100); }
    paint();
  }
  async function admState(force) {
    if (!ready() || admBusy) return adm; if (!force && adm && Date.now() - admAt < 60000) return adm;
    admBusy = true; try { var r = await rpc('pool_admin_state'); adm = (r && typeof r === 'object') ? r : { admin: false }; } catch (e) { adm = { admin: false }; } admBusy = false; admAt = Date.now(); paint(); return adm;
  }
  async function loadPeople() {
    pplBusy = true; paint();
    try { var a = await rpc('pool_admin_users'); ppl = Array.isArray(a) ? a : []; msg = ''; } catch (e) { ppl = []; msg = e && e.status === 404 ? 'Run schema_pool.sql again in Supabase first (the admin part is new).' : String((e && e.message) || e).slice(0, 100); }
    pplBusy = false; paint();
  }
  function ago(t) { if (!t) return 'never'; var d = Math.round((Date.now() - new Date(t).getTime()) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; }
  function peopleHtml() {
    if (!adm || !adm.admin) return '';
    var h = '<div class="st6-d" style="margin:12px 0 4px">You are the admin. ' + (adm.members || 0) + ' in the pool · ' + (adm.users || 0) + ' accounts signed up</div>' +
      '<div class="r101-days"><button type="button" data-r154="pauto" class="' + (adm.auto ? 'on' : '') + '">Add new sign-ups automatically: ' + (adm.auto ? 'on' : 'off') + '</button><button type="button" data-r154="people" class="' + (pplOpen ? 'on' : '') + '">' + (pplOpen ? 'Hide people' : 'Manage people') + '</button></div>';
    if (!pplOpen) return h;
    if (pplBusy && !ppl) return h + '<p class="st6-d">Loading…</p>';
    var q = pplQ.toLowerCase(), L = (ppl || []).filter(function (x) { return !q || String(x.email || '').toLowerCase().indexOf(q) >= 0; });
    h += '<input id="r169Q" type="text" autocomplete="off" spellcheck="false" placeholder="Search people" value="' + esc(pplQ) + '" style="width:100%;box-sizing:border-box;margin:8px 0 6px;background:transparent;color:inherit;border:0;padding:8px 10px;border-radius:10px;font:inherit">';
    h += '<div class="r169-ppl" style="display:flex;flex-direction:column;gap:6px;max-height:340px;overflow:auto">' + (L.length ? L.map(function (x) {
      var me = x.role === 'owner';
      return '<div class="r169-p" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 4px"><div style="flex:1 1 150px;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.email || '(no e-mail)') + '</b><small class="st6-d">signed up ' + esc(ago(x.created_at)) + ' · seen ' + esc(ago(x.last_sign_in_at)) + (x.in_pool ? ' · in the pool' : '') + '</small></div>' +
        (me ? '<span class="st6-d">admin</span>' : x.in_pool ? '<button type="button" data-r154="prem" data-u="' + esc(x.user_id) + '">Remove</button>' : '<button type="button" data-r154="padd" data-u="' + esc(x.user_id) + '">Add to pool</button>') + '</div>';
    }).join('') : '<p class="st6-d">Nobody found.</p>') + '</div>';
    return h;
  }
  function cardHtml() {
    var c = load(), si = ready(), h = '<h5>Shared pool</h5><p class="st6-d">Deal names, HubSpot links and deal stages shared with accounts you invite. Your Smart text, your Day End and everything else stays private. No phone numbers or e-mails are ever shared.</p>';
    if (!si) return h + '<p class="st6-d">Sign in to the cloud first.</p>';
    if (!c.pid && c.err && si) h += '<p class="st6-d" style="margin-top:8px">' + esc(c.err) + '</p>';
    if (!c.pid) h += '<div class="r101-days" style="margin-top:8px"><button type="button" data-r154="create">Create shared pool</button></div><div class="st6-d" style="margin:10px 0 4px">Or join with a code</div>';
    else h += '<p class="st6-d">Shared: <b>' + c.names.length + '</b> deal names' + (c.last ? ' · synced ' + esc(new Date(c.last).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : '') + (c.err ? ' · ' + esc(c.err) : '') + '</p><div class="r101-days" style="margin-top:8px"><button type="button" data-r154="sync">Sync now</button><button type="button" data-r154="invite">New invite code</button><button type="button" data-r154="leave">Leave pool</button></div>' + (c.code ? '<p class="st6-d" style="margin-top:8px">Invite code: <b id="r154Code" style="letter-spacing:.12em;user-select:all">' + esc(c.code) + '</b> <button type="button" data-r154="copy">Copy</button></p>' : '') + '<div class="st6-d" style="margin:10px 0 4px">Join another pool with a code</div>';
    h += '<div class="r101-days"><input id="r154In" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code" style="min-width:0;flex:1 1 120px;background:transparent;color:inherit;border:0;padding:8px 10px;border-radius:10px;font:inherit"><button type="button" data-r154="join">Join</button></div>';
    return h + (c.pid ? peopleHtml() : '') + (msg ? '<p class="st6-d" style="margin-top:8px">' + esc(msg) + '</p>' : '');
  }
  function paint() { var c = $('r154Card'); if (!c) return; var inp = $('r154In'), keep = inp ? inp.value : '', foc = inp && D.activeElement === inp, q0 = $('r169Q'), qf = q0 && D.activeElement === q0, qs = q0 ? q0.selectionStart : 0; c.innerHTML = cardHtml(); inp = $('r154In'); if (inp) { inp.value = keep; if (foc) inp.focus(); } q0 = $('r169Q'); if (q0 && qf) { q0.focus(); try { q0.setSelectionRange(qs, qs); } catch (e) {} } }
  function place() { var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return; var c = $('r154Card'); if (c && c.isConnected) return; c = D.createElement('section'); c.id = 'r154Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r154]'); if (!b) return; var a = b.getAttribute('data-r154'); e.preventDefault();
    if (a === 'copy') { var t = (load().code || ''); try { navigator.clipboard.writeText(t); msg = 'Copied.'; } catch (x) { msg = 'Select the code and copy it.'; } paint(); return; }
    act(a, a === 'join' ? ($('r154In') || {}).value : b.getAttribute('data-u') || '');
  }, true);
  D.addEventListener('input', function (e) { if (e.target && e.target.id === 'r169Q') { pplQ = e.target.value; paint(); } }, true);
  setInterval(function () { if (!D.hidden) { place(); if ($('r154Card') && load().pid && ready() && (!adm || Date.now() - admAt > 60000)) admState(); } }, 1200);
  setTimeout(function () { sync(false); }, 8000);
  // R217: an account that is not in a pool yet looks again every minute (the admin may add it while the app is open)
  setInterval(function () { var c = load(); if (!c.pid && !D.hidden && ready() && !busy) sync(false); }, 60000);   // R157: pulls the shared names even if this account has typed nothing yet
  setInterval(function () { var c = load(); if (c.pid && !D.hidden && Date.now() - (c.last || 0) > 120000) sync(false); }, 30000);
  // R212: a NEW sign-up has no pool id yet (it is found by discover() inside sync) and the cloud may not be signed in 8 s after opening: keep trying every 4 s (max 4 min) until the first sync worked, and let a focus in the deal / link box try again
  var firstOk = false, tries0 = 0;
  var fT = setInterval(function () { if (firstOk || ++tries0 > 60) { clearInterval(fT); return; } if (D.hidden || busy || !ready()) return; var c0 = load(); if (c0.pid && c0.last) { firstOk = true; return; } sync(false).then(function (ok) { var c1 = load(); if (ok || c1.last) firstOk = true; else if (!c1.pid && !c1.err) firstOk = false; }); }, 4000);
  // R213: anything new (a deal, a link, a stage) is shared within about half a minute instead of waiting for the 5 minute round
  var chT = 0;
  window.addEventListener('storage', function (e) { if (!e.key || !/^(dayEndReport_v6|deals_v1|dealsTracker_v1)$/.test(e.key)) return; clearTimeout(chT); chT = setTimeout(function () { var c = load(); if (c.pid && ready() && !D.hidden) sync(false); }, 25000); });
  function touch() { var c = load(); if (!c.pid) { if (ready() && !busy && Date.now() - (touch.at || 0) > 15000) { touch.at = Date.now(); sync(false); } return; } if (Date.now() - (c.last || 0) > 60000) sync(false); }
  setInterval(function () { if (!D.hidden) sync(false); }, 300000);
  // used by Day End / Quick Add autofill: shared names that are not already deals
  function entries() { return load().names.map(function (x) { return { name: x[0], links: (x[1] ? [x[1]] : []).concat(Array.isArray(x[4]) ? x[4] : []), key: 'pool:' + nk(x[0]), ts: 0, pool: 1, stage: x[2] || '' }; }); }
  window.hubPool = { discover: discover, admin: function () { return adm; }, people: function () { return ppl; }, touch: touch, entries: entries, sync: sync, act: act, cfg: load, clean: { name: cleanName, phrase: cleanPhrase, link: cleanLink }, mergeNames: mergeNames };
})();
