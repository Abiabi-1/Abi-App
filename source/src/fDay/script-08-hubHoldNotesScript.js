
(function () {
  'use strict';
  if (window.__hubHoldNotes) return; window.__hubHoldNotes = true;

  // ---------- 1) Quick Add: hold an hour to scroll the main view to that hour ----------
  try {
    var hoursEl = document.getElementById('qaHours');
    if (hoursEl) {
      var HOLD_MS = 450, timer = null, flashT = null, sx = 0, sy = 0, held = false;
      var stop = function () { if (timer) { clearTimeout(timer); timer = null; } };
      var goTo = function (hk) {
        var block = document.querySelector('#blocks .hour-block[data-hk="' + hk + '"]'); if (!block) return;
        block.classList.add('open');
        block.scrollIntoView({ behavior: 'smooth', block: 'start' });
        document.querySelectorAll('#blocks .hour-block.qa-flash').forEach(function (b) { b.classList.remove('qa-flash'); });
        block.classList.add('qa-flash'); clearTimeout(flashT);
        flashT = setTimeout(function () { block.classList.remove('qa-flash'); }, 1400);
      };
      hoursEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        var b = e.target.closest && e.target.closest('[data-hk]'); if (!b) return;
        try { if (window.parent.hubFeat && !window.parent.hubFeat.on('hold')) return; } catch (x) {}
        stop(); held = false; sx = e.clientX; sy = e.clientY;
        timer = setTimeout(function () { timer = null; held = true; goTo(b.dataset.hk); }, HOLD_MS);
      });
      hoursEl.addEventListener('pointermove', function (e) { if (timer && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) stop(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { hoursEl.addEventListener(n, stop); });
      hoursEl.addEventListener('contextmenu', function (e) { if (timer || held) e.preventDefault(); });
    }
  } catch (e) {}

  var HOLD_MS0 = 450;
  // ---------- 1b) Round 46: hold a type (Task / Call / WhatsApp / Ticket / Other) to scroll to that section of the selected hour ----------
  try {
    var typesEl = document.getElementById('qaTypes');
    if (typesEl) {
      var tT = null, tFl = null, tx0 = 0, ty0 = 0, tHeld = false;
      var tStop = function () { if (tT) { clearTimeout(tT); tT = null; } };
      var goSec = function (type) {
        var act = document.querySelector('#qaHours [data-hk].active'), hk = act ? act.dataset.hk : null; if (!hk) return;
        var block = document.querySelector('#blocks .hour-block[data-hk="' + hk + '"]'); if (!block) return;
        block.classList.add('open');
        var sec = block.querySelector('.section[data-section="' + type + '"]') || block;
        try { sec.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { sec.scrollIntoView(); }
        document.querySelectorAll('#blocks .section.qa-flash').forEach(function (b) { b.classList.remove('qa-flash'); });
        sec.classList.add('qa-flash'); clearTimeout(tFl); tFl = setTimeout(function () { sec.classList.remove('qa-flash'); }, 1600);
      };
      typesEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        var b = e.target.closest && e.target.closest('[data-type]'); if (!b) return;
        try { if (window.parent.hubFeat && !window.parent.hubFeat.on('hold')) return; } catch (x) {}
        tStop(); tHeld = false; tx0 = e.clientX; ty0 = e.clientY;
        tT = setTimeout(function () { tT = null; tHeld = true; goSec(b.dataset.type); }, HOLD_MS0);
      });
      typesEl.addEventListener('pointermove', function (e) { if (tT && (Math.abs(e.clientX - tx0) > 10 || Math.abs(e.clientY - ty0) > 10)) tStop(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { typesEl.addEventListener(n, tStop); });
      typesEl.addEventListener('click', function (e) { if (tHeld) { tHeld = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
      typesEl.addEventListener('contextmenu', function (e) { if (tT || tHeld) e.preventDefault(); });
      var stl = document.createElement('style'); stl.textContent = '.section.qa-flash{outline:2px solid var(--accent);outline-offset:2px;border-radius:12px}'; document.head.appendChild(stl);
    }
  } catch (e) {}

  // ---------- 2) Additional notes: any number of extra note boxes under the numbers ----------
  function noteVals(root) { return Array.prototype.map.call(root.querySelectorAll('.ph-anote'), function (i) { return i.value.trim(); }).filter(Boolean); }
  function holder(anchor, create) {
    var n = anchor.nextElementSibling; if (n && n.classList.contains('ph-addnotes')) return n;
    if (!create) return null;
    var c = document.createElement('div'); c.className = 'input-row ph-addnotes'; anchor.insertAdjacentElement('afterend', c); return c;
  }
  function addBox(root, val, idx, focus) {
    var anchor = root && root.querySelector('.phone-row'); if (!anchor) return null;
    var c = holder(anchor, true);
    if (!idx) { idx = 1; c.querySelectorAll('[data-f]').forEach(function (i) { idx = Math.max(idx, (+i.dataset.f.slice(5) || 0) + 1); }); }
    var w = document.createElement('div'); w.className = 'ph-anrow';
    var inp = document.createElement('input'); inp.type = 'text'; inp.className = 'ph-anote'; inp.dataset.f = 'anote' + idx;
    inp.placeholder = 'Additional note'; inp.autocomplete = 'off'; inp.value = val || '';
    if (root.id !== 'qaForm') inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); var b = root.querySelector('[data-add]'); if (b) addEntry(b); }
    });
    var x = document.createElement('button'); x.type = 'button'; x.className = 'ph-x'; x.title = 'Remove'; x.setAttribute('aria-label', 'Remove additional note'); x.textContent = '✕';
    x.addEventListener('click', function () { w.remove(); if (!c.children.length) c.remove(); });
    w.append(inp, x); c.append(w);
    if (focus) inp.focus();
    return inp;
  }
  window.__hubAddNoteBox = addBox;

  // "+ Note" button next to Copy notes (revealed on hover)
  var origTools = phNoteTools;
  phNoteTools = function (getRoot) {
    var d = origTools.apply(this, arguments);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ph-addnote'; b.textContent = '+ Note';
    b.title = 'Add an additional note (goes below the numbers when you copy or save)';
    b.addEventListener('click', function () { addBox(getRoot(), '', 0, true); });
    d.append(b);
    return d;
  };

  // Copy / save: "Number 1 - Note", "Number 2 - Note", then each additional note on its own line
  var origCombined = phCombined;
  phCombined = function (root, sep) {
    var base = origCombined.apply(this, arguments);
    if (!root || !root.querySelector('.phone-row .ph-row')) return base;
    var ad = noteVals(root); if (!ad.length) return base;
    if (base) return base + sep + ad.join(sep);
    var mt = root.querySelector('[data-f="notes"]');
    return [mt ? mt.value.trim() : ''].concat(ad).filter(Boolean).join(sep);
  };

  // keep typed additional notes when the hour blocks redraw
  var origRestore = restoreUI;
  restoreUI = function (ui) {
    var r = origRestore.apply(this, arguments);
    try {
      var blocksEl = document.getElementById('blocks'), focusEl = null;
      Object.keys((ui && ui.values) || {}).forEach(function (key) {
        var m = key.match(/^(.+)\|tasks\|anote(\d+)$/); if (!m) return;
        var sec = blocksEl.querySelector('.section[data-section="tasks"][data-hk="' + m[1] + '"]');
        if (!sec || sec.querySelector('[data-f="anote' + m[2] + '"]')) return;
        var inp = addBox(sec, ui.values[key], +m[2], false);
        if (inp && ui.focus && ui.focus.key === key) focusEl = inp;
      });
      if (focusEl) { focusEl.focus(); try { focusEl.setSelectionRange(ui.focus.start, ui.focus.end); } catch (e) {} }
    } catch (e) {}
    return r;
  };
})();
