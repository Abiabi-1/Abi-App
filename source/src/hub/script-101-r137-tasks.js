// ===== Round 137 (part B): the three things R136 left — bulk bar additions, reminder offsets,
// relative presets in the bulk date form, and a Tasks card in Settings. All added on top; nothing changed. =====
(function () {
  'use strict';
  if (window.__r137done) return; window.__r137done = 1;
  var D = document, CK = 'hub_r137_cfg';
  var OFFS = [['0', 'At the time'], ['15', '15 minutes before'], ['60', '1 hour before'], ['1440', '1 day before']];

  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function cfg() { var c = {}; try { c = JSON.parse(lg(CK) || '{}') || {}; } catch (e) {} return { type: c.type || 'todo', off: c.off == null ? '0' : String(c.off), first: c.first || 'table' }; }
  function setCfg(k, v) { var c = cfg(); c[k] = v; ls(CK, JSON.stringify(c)); }
  function R136() { return window.hubR136 || null; }
  function api() { return window.hubTasks && window.hubTasks.all ? window.hubTasks : null; }
  function tasks() { var a = api(); return a ? a.all() : []; }
  function save() { var a = api(); if (a) a.save(); }
  function redraw() { var a = api(); if (a) a.render(); var r = R136(); if (r) r.paint(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { var d = D.createElement('div'); d.className = 'r136-toast'; d.textContent = m; D.body.appendChild(d); setTimeout(function () { d.remove(); }, 2400); }
  function offLabel(v) { var x = OFFS.filter(function (o) { return o[0] === String(v); })[0]; return x ? x[1] : 'At the time'; }

  // selection is read from the page, so script-06 keeps full ownership of its own list
  function picked() {
    return Array.prototype.map.call(D.querySelectorAll('#tkList .tk-card.bk-picked, #tkList .tk-sel:checked'), function (n) {
      var c = n.closest ? (n.closest('.tk-card') || n) : n; return c.getAttribute('data-id');
    }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
  }
  function chosen() { var ids = {}; picked().forEach(function (i) { ids[i] = 1; }); return tasks().filter(function (t) { return ids[t.id]; }); }

  // ---------- B1: four more buttons on the bulk bar ----------
  function addBulk() {
    var bar = D.getElementById('tkBulk'); if (!bar || bar.querySelector('[data-r137]')) return;
    var html = '<button type="button" data-r137="type">Type</button>' +
      '<button type="button" data-r137="rem">Add a reminder</button>' +
      '<button type="button" data-r137="nodue">Clear due date</button>' +
      '<button type="button" data-r137="allover">Select all overdue</button>';
    var w = D.createElement('span'); w.className = 'r137-bk'; w.innerHTML = html;
    var clear = bar.querySelector('[data-b="clear"]');
    if (clear) bar.insertBefore(w, clear); else bar.appendChild(w);
  }
  function pickBox(title, opts, onPick) {
    var ov = D.createElement('div'); ov.className = 'r136-ov'; ov.id = 'r137Pick';
    ov.innerHTML = '<div class="r136-sheet"><h4>' + esc(title) + '</h4><div class="r137-opts">' +
      opts.map(function (o) { return '<button type="button" data-r137p="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') +
      '</div><button type="button" class="r136-b" data-r137p="__x">Cancel</button></div>';
    D.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r137p]'); if (!b) return;
      var v = b.getAttribute('data-r137p'); ov.remove(); if (v !== '__x') onPick(v);
    });
  }
  function bulk(a) {
    var L = chosen();
    if (a === 'allover') {
      var r = R136(); if (!r) return;
      var over = {}; r.tabList('over').forEach(function (t) { over[t.id] = 1; });
      var n = 0;
      Array.prototype.forEach.call(D.querySelectorAll('#tkList .tk-card'), function (c) {
        var id = c.getAttribute('data-id'), box = c.querySelector('.tk-sel');
        if (over[id] && box && !box.checked) { box.click(); n++; }
      });
      return toast(n ? n + ' overdue task(s) selected' : 'No overdue tasks here');
    }
    if (!L.length) return toast('Select tasks first');
    if (a === 'type') return pickBox('Set the type of ' + L.length + ' task(s)',
      [['todo', '☑ To-do'], ['call', '☎ Call'], ['whatsapp', '💬 WhatsApp'], ['email', '✉ E-mail'], ['ticket', '🎫 Ticket']],
      function (v) { L.forEach(function (t) { t.type = v; t.edited = true; }); save(); redraw(); toast('Type set on ' + L.length); });
    if (a === 'rem') return pickBox('Remind for ' + L.length + ' task(s)', OFFS,
      function (v) { L.forEach(function (t) { if (t.due) { t.remindOff = v; t.remind = typeof t.remind === 'number' ? t.remind : 0; t.edited = true; } }); save(); redraw(); toast('Reminder set: ' + offLabel(v)); });
    if (a === 'nodue') { L.forEach(function (t) { t.due = ''; t.edited = true; }); save(); redraw(); return toast('Due date cleared on ' + L.length); }
  }

  // ---------- B2: the reminder offset shown on a task row ----------
  function markRows() {
    var box = D.getElementById('tkList'); if (!box) return;
    var by = {}; tasks().forEach(function (t) { by[t.id] = t; });
    Array.prototype.forEach.call(box.querySelectorAll('.tk-card'), function (c) {
      var t = by[c.getAttribute('data-id')]; if (!t || t.remindOff == null || c.querySelector('.r137-ro')) return;
      var chips = c.querySelector('.tk-chips'); if (!chips) return;
      var s = D.createElement('span'); s.className = 'tk-chip au r137-ro'; s.textContent = '🔔 ' + offLabel(t.remindOff);
      chips.appendChild(s);
    });
  }

  // ---------- B3: presets in the bulk date form + a reminder row in New / Edit ----------
  function enhanceForm(m) {
    if (!m || m.__r137) return; m.__r137 = 1;
    var date = m.querySelector('input[type="date"]');
    if (date && !m.querySelector('.r136-pre') && R136()) {
      var w = D.createElement('div'); w.className = 'r136-pre';
      w.innerHTML = R136().presets().map(function (p) {
        return '<button type="button" data-r136mdue="' + esc(p[0]) + '"><b>' + esc(p[1]) + '</b></button>';
      }).join('');
      date.parentNode.insertBefore(w, date);
    }
    if (date && !m.querySelector('[data-r137="foff"]')) {
      var l = D.createElement('label'); l.className = 'r136-mt';
      l.innerHTML = 'Remind me <select data-r137="foff">' + OFFS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cfg().off ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
      date.parentNode.appendChild(l);
    }
  }

  // ---------- Settings card ----------
  function cardHtml() {
    var c = cfg();
    return '<h5>Tasks</h5><p class="st6-d">What a new task starts with, and which view opens first.</p>' +
      '<div class="st6-d" style="margin:8px 0 2px">Outcome chips when you complete a task</div><div class="r101-days">' +
      '<button type="button" data-r137s="outcome" data-v="1" class="' + (R136() && R136().cfg().outcome ? 'on' : '') + '">On</button>' +
      '<button type="button" data-r137s="outcome" data-v="0" class="' + (R136() && R136().cfg().outcome ? '' : 'on') + '">Off</button></div>' +
      '<div class="st6-d" style="margin:8px 0 2px">New tasks start as</div><div class="r101-days">' +
      [['todo', 'To-do'], ['call', 'Call'], ['whatsapp', 'WhatsApp'], ['email', 'E-mail'], ['ticket', 'Ticket']].map(function (x) {
        return '<button type="button" data-r137s="type" data-v="' + x[0] + '" class="' + (c.type === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="st6-d" style="margin:8px 0 2px">Reminder offered by default</div><div class="r101-days">' +
      OFFS.map(function (o) { return '<button type="button" data-r137s="off" data-v="' + o[0] + '" class="' + (c.off === o[0] ? 'on' : '') + '">' + o[1].replace(' before', '') + '</button>'; }).join('') + '</div>' +
      '<div class="st6-d" style="margin:8px 0 2px">Tasks opens as</div><div class="r101-days">' +
      '<button type="button" data-r137s="first" data-v="table" class="' + (c.first === 'table' ? 'on' : '') + '">Table</button>' +
      '<button type="button" data-r137s="first" data-v="board" class="' + (c.first === 'board' ? 'on' : '') + '">Board</button></div>';
  }
  function placeCard() {
    var cards = D.querySelector('.st6-main .r86-cards'); if (!cards) return;
    var c = D.getElementById('r137Card'); if (c && c.isConnected) return;
    c = D.createElement('section'); c.id = 'r137Card'; c.className = 'r86-card r88-card'; c.innerHTML = cardHtml(); cards.appendChild(c);
  }

  // ---------- events ----------
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r137]');
    if (b && !/^(foff)$/.test(b.getAttribute('data-r137'))) { e.preventDefault(); return bulk(b.getAttribute('data-r137')); }
    var s = e.target.closest && e.target.closest('[data-r137s]');
    if (s) {
      e.preventDefault(); var k = s.getAttribute('data-r137s'), v = s.getAttribute('data-v');
      if (k === 'outcome') { if (R136()) R136().setCfg('outcome', v === '1'); }
      else setCfg(k, v);
      var card = D.getElementById('r137Card'); if (card) card.innerHTML = cardHtml();
      if (k === 'first' && R136()) { R136().setCfg('board', v === 'board'); R136().paint(); }
    }
  });
  // a new task picks up the default type, and the chosen reminder offset is kept
  D.addEventListener('change', function (e) {
    var sel = e.target; if (!sel.getAttribute) return;
    if (sel.getAttribute('data-r137') === 'foff') { var f = sel.closest('.tk-modal, .fu-ov, form, div'); if (f) f.__r137off = sel.value; }
  });
  function stampNew() {
    var c = cfg(), changed = false;
    tasks().forEach(function (t) { if (t.type == null) { t.type = c.type; changed = true; } });
    if (changed) save();
  }

  function onChange() {
    addBulk(); markRows(); placeCard();
    var m = D.querySelector('.tk-modal, .fu-ov'); if (m) enhanceForm(m);
  }   // Round 141: one shared page watcher and one shared timer, instead of this module's own
  function boot() {
    if (!D.body) return setTimeout(boot, 400);
    if (window.hubBus) window.hubBus.on('#tasksView, .st6-main, .tk-modal, .fu-ov', onChange);
    addBulk(); markRows(); placeCard();
    if (cfg().first === 'board' && R136()) { R136().setCfg('board', true); }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 600); }); else setTimeout(boot, 600);

  window.hubR137 = { cfg: cfg, setCfg: setCfg, bulk: bulk, picked: picked, offLabel: offLabel, offs: OFFS, card: cardHtml, stampNew: stampNew, addBulk: addBulk, markRows: markRows };
})();
