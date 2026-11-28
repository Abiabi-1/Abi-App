// ===== Round 24: empty states, skeleton shimmer, light workflows (rules) =====
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(m) { try { window.hubLib.toast(m); } catch (e) {} }
  // ---------- empty states ----------
  var ES = [
    { view: 'crmView', has: 'tr[data-id]', host: '#crmMain', icon: '👤', t: 'No contacts yet', s: 'Add one, or import your deals or a CSV file.', b: [['+ New contact', '[data-a="new"]'], ['Import CSV', function () { window.hubImport.open('contacts'); }]] },
    { view: 'ticketsView', has: '.cm-pc[data-id],tr[data-id]', host: '.tc-wrap', icon: '🎫', t: 'No tickets yet', s: 'Tickets appear here when you create one or a Day End entry needs it.', b: [['+ New ticket', '[data-a="new"]']] },
    { view: 'lostView', has: '.ld-card[data-id]', host: '.ld-wrap', icon: '📭', t: 'No lost deals in this period', s: 'Lost and churned deals from Day End show up here.', b: [] }
  ];
  var busy = false, tm;
  function checkEmpty() {
    if (busy) return; busy = true;
    try { ES.forEach(function (c) {
      var v = $(c.view); if (!v || getComputedStyle(v).display === 'none') return; var h = v.querySelector(c.host); if (!h) return;
      var n = v.querySelectorAll(c.has).length, e = v.querySelector(':scope .es-box, .es-box');
      if (n === 0 && !e && !v.querySelector('input[type=search]:not(:placeholder-shown)')) {
        var d = document.createElement('div'); d.className = 'es-box'; d.innerHTML = '<div class="es-i">' + c.icon + '</div><b>' + esc(c.t) + '</b><span>' + esc(c.s) + '</span><div class="es-b"></div>';
        c.b.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.addEventListener('click', function () { if (typeof x[1] === 'function') x[1](); else { var t = v.querySelector(x[1]); if (t) t.click(); } }); d.querySelector('.es-b').appendChild(b); });
        h.appendChild(d);
      } else if (n > 0 && e) e.remove();
    }); } catch (e) {}
    busy = false;
  }
  function soon() { clearTimeout(tm); tm = setTimeout(checkEmpty, 120); }
  // ---------- skeleton shimmer after switching section (never blocks clicks) ----------
  function skeleton(id) {
    var v = $(id); if (!v || v.querySelector('.wf-skwrap') || document.documentElement.hasAttribute('data-calm')) return;
    var w = document.createElement('div'); w.className = 'wf-skwrap'; w.innerHTML = '<i class="wf-skel" style="height:34px;width:42%"></i><i class="wf-skel" style="height:64px"></i><i class="wf-skel" style="height:64px"></i><i class="wf-skel" style="height:64px;width:80%"></i>'; v.appendChild(w); setTimeout(function () { w.remove(); }, 380);
  }
  var MAP = { crm: 'crmView', tickets: 'ticketsView', tasks: 'tasksView', lost: 'lostView', dealboard: 'dealsView', dashboard: 'dashView', analytics: 'analyticsView' };
  // ---------- light workflows ----------
  var KW = 'hub_wf', KSEEN = 'hub_wf_seen';
  function rules() { return ls(KW, []); }
  function runRules() {
    var R = rules(); if (!R.length || !window.hubDeals) return; var r; try { r = window.hubDeals.deals(); } catch (e) { return; }
    var seen = ls(KSEEN, null), first = seen === null; seen = seen || {}; var made = 0, tagged = 0, changed = [];
    var quiet = R.filter(function (x) { return x.when === 'quiet'; });
    r.list.forEach(function (d) {
      var st = d.stage || '', prev = seen[d.key];
      if (!first && prev !== undefined && prev !== st) R.forEach(function (x) { if (x.when === 'stage' && x.stage === st) { try { var due = new Date(Date.now() + (+x.days || 0) * 864e5), k = due.getFullYear() + '-' + ('0' + (due.getMonth() + 1)).slice(-2) + '-' + ('0' + due.getDate()).slice(-2); window.hubTasksAdd({ id: 'wf' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: x.title || 'Follow up', notes: 'Created by workflow: stage became ' + st, due: k, priority: 'normal', src: { label: 'Deal: ' + (d.name || d.numbers[0] || ''), deal: d.name } }); made++; } catch (e) {} } });
      seen[d.key] = st;
    });
    quiet.forEach(function (x) { try { var days = +x.days || 7, t = 0; r.list.forEach(function (d) { if (['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') >= 0) return; var last = d.ts || 0; ((r.D.notes || {})[d.key] || []).forEach(function (n) { if (n.ts > last) last = n.ts; }); var tg = (((r.D.meta || {})[d.key] || {}).tags || []); if (last && (Date.now() - last) / 864e5 >= days && tg.indexOf(x.tag || 'Stuck') < 0) { window.hubDeals.tagEdit([d.key], x.tag || 'Stuck', ''); t++; } }); tagged += t; } catch (e) {} });
    ss(KSEEN, seen); if (made) { try { window.hubTasksRefresh && window.hubTasksRefresh(); } catch (e) {} toast('Workflows created ' + made + ' task' + (made === 1 ? '' : 's')); } if (tagged) toast('Workflows tagged ' + tagged + ' quiet deal' + (tagged === 1 ? '' : 's'));
  }
  function panel() {
    var o = document.createElement('div'); o.className = 'tp-ov'; document.body.appendChild(o); var stages = []; try { stages = window.hubDeals.stages(); } catch (e) {}
    function draw() { var R = rules(); o.innerHTML = '<div class="tp-sh"><div class="tp-h"><b>Workflows</b><button class="tp-x" data-a="x" aria-label="Close">×</button></div><div class="tp-hint">Simple “if this, then that” rules for deals. They run when the app opens, every few minutes, and when a deal changes stage.</div><div class="tp-list">' +
      (R.map(function (x, i) { return '<div class="tp-it"><div class="tp-row"><span style="flex:1;align-self:center;font-size:.86rem">' + (x.when === 'stage' ? 'When a deal moves to <b>' + esc(x.stage) + '</b> → create task “' + esc(x.title) + '” due in ' + (+x.days || 0) + ' day(s)' : 'When a deal has no activity for <b>' + (+x.days || 7) + '</b> days → add tag <b>' + esc(x.tag || 'Stuck') + '</b>') + '</span><button class="tp-del" data-a="del" data-i="' + i + '" aria-label="Delete rule">🗑</button></div></div>'; }).join('') || '<div class="tp-none">No rules yet.</div>') + '</div>' +
      '<div class="tp-it"><b style="font-size:.84rem">Add a rule</b><select id="wfW"><option value="stage">When a deal moves to a stage → create a task</option><option value="quiet">When a deal is quiet for N days → add a tag</option></select><select id="wfS">' + stages.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</select><input id="wfT" placeholder="Task title (e.g. Send quote)"><input id="wfD" type="number" min="0" value="2" placeholder="Days"><input id="wfG" placeholder="Tag (e.g. Stuck)" value="Stuck" style="display:none"><button class="tp-p" data-a="add" style="padding:9px;border-radius:10px;border:0;background:linear-gradient(135deg,var(--btn1,#e12a39),var(--btn2,#5a0511));color:var(--on-t,#fff);font:700 .82rem inherit;cursor:pointer;min-height:40px">Add rule</button></div><div class="tp-ft"><button class="tp-s" data-a="run">Run now</button><button class="tp-p" data-a="x">Close</button></div></div>';
      var w = o.querySelector('#wfW'); function sync() { var q = w.value === 'quiet'; o.querySelector('#wfS').style.display = q ? 'none' : ''; o.querySelector('#wfT').style.display = q ? 'none' : ''; o.querySelector('#wfG').style.display = q ? '' : 'none'; } w.addEventListener('change', sync); sync(); }
    draw(); o.addEventListener('click', function (e) {
      if (e.target === o) return o.remove(); var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), R = rules();
      if (a === 'x') o.remove(); else if (a === 'del') { R.splice(+b.getAttribute('data-i'), 1); ss(KW, R); draw(); }
      else if (a === 'run') { runRules(); toast('Workflows ran'); }
      else if (a === 'add') { var q = o.querySelector('#wfW').value === 'quiet', d = +o.querySelector('#wfD').value || 0; if (q) R.push({ when: 'quiet', days: d || 7, tag: o.querySelector('#wfG').value.trim() || 'Stuck' }); else { var t = o.querySelector('#wfT').value.trim(); if (!t) return toast('Give the task a title'); R.push({ when: 'stage', stage: o.querySelector('#wfS').value, title: t, days: d }); } ss(KW, R); draw(); }
    });
  }
  function init() {
    ES.forEach(function (c) { var v = $(c.view); if (v) new MutationObserver(function () { if (!busy) soon(); }).observe(v, { childList: true, subtree: true }); });
    var prev = window.hubShow; if (typeof prev === 'function') { var w = function (x) { var r = prev.apply(this, arguments); try { if (MAP[x]) skeleton(MAP[x]); } catch (e) {} soon(); return r; }; window.hubShow = w; }
    soon(); setTimeout(runRules, 3000); setInterval(runRules, 300000);
    var d = $('dealsView'); if (d) new MutationObserver(function () { clearTimeout(window.__wfT); window.__wfT = setTimeout(runRules, 1500); }).observe(d, { childList: true });
  }
  (window.hubToolsItems = window.hubToolsItems || []).push({ label: 'Workflows', icon: '⚙', fn: panel });
  window.hubPolish = { checkEmpty: checkEmpty, runRules: runRules, rules: rules, workflows: panel };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 600); }); else setTimeout(init, 600);
})();
