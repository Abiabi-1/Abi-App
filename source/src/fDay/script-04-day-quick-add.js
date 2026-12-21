
(function () {
  'use strict';
  var LS = 'quickAdd_day_open_v1';
  var LABEL = { tasks: 'Task', calls: 'Call', whatsapp: 'WhatsApp', tickets: 'Ticket', other: 'Other' };
  var q = function (id) { return document.getElementById(id); };
  var tab = q('qaTab'), panel = q('qaPanel'), hoursEl = q('qaHours'), typesEl = q('qaTypes'),
      form = q('qaForm'), addBtn = q('qaAdd'), dateEl = q('qaDate'),
      daysEl = q('qaDays'), pickEl = q('qaPick');
  var selHk = null, selType = 'tasks', drafts = {}, lastDay = null;

  function defOf(k) { return SECTION_DEFS.filter(function (d) { return d.key === k; })[0]; }
  function slotCount(hk, sk) {
    var s = (state.hours || {})[hk]; if (!s) return 0;
    if (sk) return (s[sk] || []).length;
    var n = 0; SECTION_KEYS.forEach(function (k) { n += (s[k] || []).length; }); return n;
  }
  function nowHk() { return state.date === todayKey() ? pad(new Date().getHours()) + ':00' : ''; }
  function defaultHour() {
    var hs = generateHours(); if (!hs.length) return null;
    var c = nowHk(); return (c && hs.indexOf(c) >= 0) ? c : hs[0];
  }

  // ---------- rendering ----------
  function shortDay(k) { return parseKey(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function renderDaysQ() {
    var today = todayKey(), cur = state.date, n = days[today] ? entryCount(days[today]) : 0;
    daysEl.innerHTML = '<button type="button" class="qa-chip' + (cur === today ? ' active' : '') + ' now" data-day="' + today +
      '" title="' + fmtDay(today, true) + '">Today' + (n ? '<i>' + n + '</i>' : '') + '</button>';
    pickEl.value = cur;
  }
  function renderHours() {
    var hs = generateHours(), cur = nowHk();
    hoursEl.innerHTML = hs.map(function (hk) {
      var n = slotCount(hk);
      return '<button type="button" class="qa-chip' + (hk === selHk ? ' active' : '') + (hk === cur ? ' now' : '') +
        '" data-hk="' + hk + '" title="' + fmt12(hk) + ' – ' + fmt12(minToTime(timeToMin(hk) + 60)) + (n ? ' · ' + n + ' entries' : '') + '">' +
        fmt12(hk) + (n ? '<i>' + n + '</i>' : '') + '</button>';
    }).join('');
  }
  function renderTypes() {
    typesEl.innerHTML = SECTION_DEFS.map(function (d) {
      var n = selHk ? slotCount(selHk, d.key) : 0;
      return '<button type="button" class="qa-type ' + d.color + (d.key === selType ? ' active' : '') + '" data-type="' + d.key + '">' +
        d.icon + LABEL[d.key] + (n ? '<em>' + n + '</em>' : '') + '</button>';
    }).join('');
  }
  function updateBtn() {
    addBtn.textContent = selHk ? '+ Add ' + LABEL[selType] + ' to ' + fmt12(selHk) : '+ Add';
    addBtn.disabled = !selHk;
  }
  function refresh() {
    try {
      var hs = generateHours();
      if (lastDay !== state.date) { lastDay = state.date; selHk = defaultHour(); }
      else if (hs.indexOf(selHk) < 0) selHk = defaultHour();
      dateEl.textContent = fmtDay(state.date, true) + ' · ' + fmt12(state.shiftStart) + ' – ' + fmt12(state.shiftEnd);
      renderDaysQ(); renderHours(); renderTypes(); updateBtn();
    } catch (e) {}
  }

  // ---------- form ----------
  function buildForm(key) {
    var def = defOf(key), h = '<div class="input-row">';
    def.fields.forEach(function (f, i) {
      var inp = '<input type="text" data-f="' + f.name + '" placeholder="' + f.placeholder + '" autocomplete="off">';
      h += (isTL(key) && i === 0)
        ? '<div class="qa-inline">' + inp + OPEN_LINK_BTN + '</div>'
        : inp;
    });
    h += '</div>';
    if (isTL(key)) h += stageRowHtml();
    form.setAttribute('data-section', key);
    form.innerHTML = h;
  }
  function addPhone(val, idx) {
    var row = form.querySelector('.phone-row'); if (!row) return null;
    if (!idx) { idx = 1; row.querySelectorAll('[data-f]').forEach(function (i) { idx = Math.max(idx, +i.dataset.f.slice(5) + 1); }); }
    var w = document.createElement('div'); w.className = 'ph-row';
    var inp = document.createElement('input'); inp.type = 'text'; inp.className = 'ph-extra'; inp.dataset.f = 'phone' + idx; inp.placeholder = 'Extra number'; inp.autocomplete = 'off'; inp.value = val || '';
    var note = document.createElement('input'); note.type = 'text'; note.className = 'ph-note'; note.dataset.f = 'pnote' + idx; note.placeholder = 'Note for this number'; note.autocomplete = 'off';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'ph-x'; x.dataset.rmphone = '1'; x.title = 'Remove'; x.textContent = '✕';
    w.append(inp, note, x, phNoteTools(function () { return form; })); row.append(w); return inp;
  }
  function readVals() { var v = {}; form.querySelectorAll('[data-f]').forEach(function (i) { v[i.dataset.f] = i.value; }); return v; }
  function restore(v) {
    if (!v) return; var late = {};
    Object.keys(v).forEach(function (k) {
      if (/^phone\d+$/.test(k)) { if (v[k] || v['pnote' + k.slice(5)]) addPhone(v[k], +k.slice(5)); return; }
      if (/^anote\d+$/.test(k)) { if (v[k] && window.__hubAddNoteBox) window.__hubAddNoteBox(form, v[k], +k.slice(5)); return; }
      var i = form.querySelector('[data-f="' + k + '"]'); if (i) i.value = v[k]; else if (v[k]) late[k] = v[k];
    });
    // Round 36: fields added a moment later by other add-ons (the email box) get their saved text back too
    if (Object.keys(late).length) setTimeout(function () { Object.keys(late).forEach(function (k) { var i2 = form.querySelector('[data-f="' + k + '"]'); if (i2 && !i2.value) { i2.value = late[k]; try { i2.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} } }); }, 0);
    if (isTL(selType)) syncStageRow(form);
  }
  // Round 49: on a phone, picking an hour / day / type must not pop the keyboard (it made the panel jump around), so only desktops auto-focus
  function focusFirst() { try { if ((window.matchMedia && (matchMedia('(pointer:coarse)').matches || matchMedia('(max-width:820px)').matches))) return; } catch (e) {} var i = form.querySelector('input[data-f]'); if (i) i.focus({ preventScroll: true }); }
  function setType(k) {
    if (k === selType) { focusFirst(); return; }
    drafts[selType] = readVals(); selType = k;
    buildForm(k); restore(drafts[k]); renderTypes(); updateBtn(); focusFirst();
  }

  function submit() {
    if (!selHk) { toast('Pick an hour first'); return; }
    var def = defOf(selType), values = {};
    form.querySelectorAll('[data-f]').forEach(function (i) { values[i.dataset.f] = i.value.trim(); });
    if (selType === 'tasks') values.notes = phFinalNotes(form, '; ');
    if (privClean(selType, values)) toast('Phone numbers & emails aren’t stored – they were left out');
    if (!Object.keys(values).some(function (k) { return values[k]; })) { toast('Nothing to add yet'); focusFirst(); return; }
    var missing = (def.required || []).filter(function (r) { return !values[r]; });
    if (missing.length) { toast('Missing: ' + missing.join(', ')); return; }
    if (isTL(selType) && values.price && isNaN(parsePrice(values.price))) { toast('Price should be a number'); return; }
    if (isTL(selType) && values.mvr && isNaN(parsePrice(values.mvr))) { toast('MVR price should be a number'); return; }
    try { if (window.__r181Values) window.__r181Values(selType, values); } catch (e) {}   // Round 181: ticket name = picked type + deal name
    var entry = def.make ? def.make(values) : def.join(values);
    if (!entry) return;
    try { if (window.__r134Tk) window.__r134Tk(form, selType, entry); } catch (e) {}   // Round 134: WhatsApp / Email sent ticks
    var hk = selHk;
    if (entry && typeof entry === 'object' && !entry.at) entry.at = Date.now();
    ensureHourSlot(hk)[selType].push(entry);
    lastAddedEntry = { hk: hk, sk: selType };
    try { if (window.__r126Launch) window.__r126Launch(selType, addBtn); } catch (e) {}   // Round 126
    try { var __p = window.parent && window.parent.hubR352p; if (__p) __p.entry(hk + '|' + selType + '|' + (entry && entry.at || Date.now())); } catch (e) {}   // Round 352: stage progress
    saveState(); renderBlocks(); renderReport();
    var block = document.querySelector('.hour-block[data-hk="' + hk + '"]'); if (block) block.classList.add('open');
    drafts[selType] = null; buildForm(selType); focusFirst();
    toast('Added to ' + fmt12(hk) + ' · ' + LABEL[selType]);
  }

  // ---------- open / close ----------
  function setOpen(on, silent) {
    panel.classList.toggle('open', on); tab.classList.toggle('open', on);
    document.body.classList.toggle('qa-open', on);
    panel.setAttribute('aria-hidden', on ? 'false' : 'true'); tab.setAttribute('aria-expanded', on ? 'true' : 'false');
    tab.textContent = on ? '✕ Close' : '⚡ Quick Add';
    if (!silent) { try { localStorage.setItem(LS, on ? '1' : '0'); } catch (e) {} }
    if (on) { refresh(); }
  }
  tab.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
  q('qaClose').addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'q' || e.key === 'Q' || e.code === 'KeyQ')) { e.preventDefault(); setOpen(!panel.classList.contains('open')); }
  });
  try { if (window.parent && window.parent !== window) window.parent.addEventListener('keydown', function (e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyQ') && window.frameElement && window.frameElement.style.display !== 'none') { e.preventDefault(); setOpen(!panel.classList.contains('open')); }
  }); } catch (e) {}

  daysEl.addEventListener('click', function (e) { var b = e.target.closest('[data-day]'); if (b) { setDay(b.dataset.day); focusFirst(); } });
  q('qaPrev').addEventListener('click', function () { setDay(shiftDayKey(state.date, -1)); });
  q('qaNext').addEventListener('click', function () { setDay(shiftDayKey(state.date, 1)); });
  pickEl.addEventListener('change', function (e) { if (isKey(e.target.value)) { setDay(e.target.value); focusFirst(); } else renderDaysQ(); });
  hoursEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hk]'); if (!b) return;
    selHk = b.dataset.hk; renderHours(); renderTypes(); updateBtn(); focusFirst();
  });
  typesEl.addEventListener('click', function (e) { var b = e.target.closest('[data-type]'); if (b) setType(b.dataset.type); });
  addBtn.addEventListener('click', submit);
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') { e.preventDefault(); submit(); }
  });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.matches && t.matches('[data-f="stage"],[data-f="plan"],[data-f="billing"],[data-f="pricing"]')) syncStageRow(form, t.dataset.f === 'stage' ? 'plan' : t.dataset.f);
  });
  form.addEventListener('input', function (e) {
    var t = e.target; if (t && t.matches && t.matches('[data-f="price"],[data-f="mvr"]')) syncStageRow(form, t.dataset.f);
  });
  form.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-reg],[data-addphone],[data-rmphone]'); if (!t) return;
    if (t.hasAttribute('data-reg')) regsStep(deAcc(form), +t.dataset.reg);
    else if (t.hasAttribute('data-rmphone')) t.closest('.ph-row').remove();
  });

  // keep the panel in step with the main view (day change, new entries, shift change, hourly tick)
  var origRender = renderBlocks;
  renderBlocks = function () { var r = origRender.apply(this, arguments); refresh(); return r; };

  buildForm(selType); refresh();
  var wasOpen = false; try { wasOpen = localStorage.getItem(LS) === '1'; } catch (e) {}
  if (wasOpen) setOpen(true, true);
})();
