
(function () {
  'use strict';
  if (window.__hubNotes) return; window.__hubNotes = true;

  function noteVals(list) {
    var c = list && list.nextElementSibling;
    if (!c || !c.classList.contains('ph-addnotes')) return [];
    return Array.prototype.map.call(c.querySelectorAll('.ph-anote'), function (i) { return i.value.trim(); }).filter(Boolean);
  }
  function dropBoxes(list) { var c = list && list.nextElementSibling; if (c && c.classList.contains('ph-addnotes')) c.remove(); }
  function addBox(list, focus) {
    if (!list) return null;
    var c = list.nextElementSibling;
    if (!c || !c.classList.contains('ph-addnotes')) { c = document.createElement('div'); c.className = 'ph-addnotes'; list.insertAdjacentElement('afterend', c); }
    var w = document.createElement('div'); w.className = 'ph-anrow';
    var inp = document.createElement('input'); inp.type = 'text'; inp.className = 'ph-anote'; inp.placeholder = 'Additional note'; inp.autocomplete = 'off';
    if (list.id === 'phoneList') inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submitDeal(); } });
    var x = document.createElement('button'); x.type = 'button'; x.className = 'ph-x'; x.title = 'Remove'; x.setAttribute('aria-label', 'Remove additional note'); x.textContent = '✕';
    x.addEventListener('click', function () { w.remove(); if (!c.children.length) c.remove(); });
    w.append(inp, x); c.append(w);
    if (focus) inp.focus();
    return inp;
  }

  // "+ Note" button next to Copy notes (revealed on hover)
  var origTools = phNoteTools;
  phNoteTools = function (getList) {
    var d = origTools.apply(this, arguments);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ph-addnote'; b.textContent = '+ Note';
    b.title = 'Add an additional note (goes below the numbers when you copy or save)';
    b.addEventListener('click', function () { addBox(getList(), true); });
    d.append(b);
    return d;
  };

  // Copy / save: "Number 1 - Note", "Number 2 - Note", then each additional note on its own line
  var origCombined = phCombined;
  phCombined = function (list, numEl, noteEl) {
    var base = origCombined.apply(this, arguments);
    if (!list || !list.querySelector('.ph-row')) return base;
    var ad = noteVals(list); if (!ad.length) return base;
    if (base) return base + '\n' + ad.join('\n');
    return [noteEl ? noteEl.value.trim() : ''].concat(ad).filter(Boolean).join('\n');
  };

  // start clean whenever the extra numbers are cleared (new deal, edit, after saving)
  var origClear = clearPhones;
  clearPhones = function () { dropBoxes(document.getElementById('phoneList')); return origClear.apply(this, arguments); };
  ['phoneList', 'qPhoneList'].forEach(function (id) {
    var list = document.getElementById(id); if (!list || !window.MutationObserver) return;
    new MutationObserver(function () { if (!list.querySelector('.ph-row')) dropBoxes(list); }).observe(list, { childList: true });
  });
})();
