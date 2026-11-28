
(function () {
  'use strict';
  var LS = 'quickAdd_deals_open_v1';
  var q = function (id) { return document.getElementById(id); };
  var tab = q('qaTab'), panel = q('qaPanel'), daysEl = q('qaDays'), addBtn = q('qaAdd'), dateEl = q('qaDate');
  var tDay = selDay, lastMain = selDay;
  var IDS = { plan: 'qPlan', billing: 'qBilling', regs: 'qRegs', pricing: 'qPricing', price: 'qPrice', mvr: 'qMvr' };
  var ACC = {
    get: function (n) { return q(IDS[n]).value; },
    set: function (n, v) { q(IDS[n]).value = v; if (n === 'regs') q('qRegsVal').textContent = v || '0'; },
    auto: function (n, v) { var e = q(IDS[n]); if (v === undefined) return e.dataset.auto === '1'; e.dataset.auto = v ? '1' : ''; },
    ro: function (on) { ['qPrice', 'qMvr'].forEach(function (id) { q(id).readOnly = on; q(id).classList.toggle('ro', on); }); }
  };

  function sync(trigger) {
    var p = q('qPlan').value, paid = isPaid(p);
    q('qBillingF').classList.toggle('hidden', !paid); if (!paid) q('qBilling').value = '';
    q('qPricingF').classList.toggle('hidden', !p); if (!p) q('qPricing').value = '';
    q('qRegsF').classList.toggle('hidden', !hasRegs(p));
    if (!hasRegs(p) && q('qRegs').value && trigger === 'plan') { q('qRegs').value = ''; q('qRegsVal').textContent = '0'; }
    pricingSync(ACC, trigger);
  }
  function addPhone(val) {
    var row = document.createElement('div'); row.className = 'ph-row';
    var inp = document.createElement('input'); inp.type = 'tel'; inp.className = 'ph-extra'; inp.placeholder = 'Extra number'; inp.autocomplete = 'off'; inp.value = val || '';
    var note = document.createElement('input'); note.type = 'text'; note.className = 'ph-note'; note.placeholder = 'Note for this number'; note.autocomplete = 'off';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'ph-x'; x.textContent = '✕'; x.title = 'Remove';
    x.addEventListener('click', function () { row.remove(); q('qPhoneF').classList.toggle('hidden', !q('qPhoneList').children.length); });
    row.append(inp, note, x, phNoteTools(function () { return q('qPhoneList'); }, function () { return q('qNumber'); }, function () { return q('qNotes'); })); q('qPhoneList').append(row); q('qPhoneF').classList.remove('hidden'); if (!val) inp.focus();
  }
  function phones() { return Array.prototype.map.call(q('qPhoneList').querySelectorAll('input.ph-extra'), function (i) { return i.value.trim(); }).filter(Boolean); }
  function clearForm() {
    ['qNumber', 'qEmail', 'qDeal', 'qPlan', 'qBilling', 'qPrice', 'qMvr', 'qRegs', 'qPricing', 'qNotes'].forEach(function (id) { q(id).value = ''; delete q(id).dataset.auto; });
    q('qRegsVal').textContent = '0'; q('qPhoneList').replaceChildren(); q('qPhoneF').classList.add('hidden');
    sync();
  }

  // ---------- days ----------
  function short(k) { return parseKey(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function renderDaysQ() {
    var today = dayKey(), n = 0;
    deals.forEach(function (d) { if (dayOf(d) === today) n++; });
    daysEl.innerHTML = '<button type="button" class="qa-chip' + (tDay === today ? ' active' : '') + ' now" data-day="' + today + '" title="' + fmtDay(today, true) + '">Today' + (n ? '<i>' + n + '</i>' : '') + '</button>';
    q('qaPick').value = tDay;
    dateEl.textContent = fmtDay(tDay, true) + (tDay === today ? ' · Today' : '');
    addBtn.textContent = '+ Add deal to ' + (tDay === today ? 'today' : short(tDay));
  }
  function pickDay(k) { if (!isKey(k)) { renderDaysQ(); return; } tDay = k; renderDaysQ(); var d = q('qDeal'); if (d) d.focus(); }

  // ---------- submit ----------
  function submit() {
    var rawLink = q('qNumber').value.trim(), rawDeal = q('qDeal').value.trim(), rawNotes = phFinalNotes(q('qPhoneList'), q('qNumber'), q('qNotes'));
    var data = {
      number: cleanL(rawLink), email: '', deal: cleanT(rawDeal),
      notes: cleanT(rawNotes), plan: q('qPlan').value.trim(),
      billing: '', price: q('qPrice').value.trim(), mvr: q('qMvr').value.trim(), regs: '',
      pricing: q('qPricing').value === 'custom' ? 'custom' : '', phones: []
    };
    if ((rawLink && !data.number) || rawDeal !== data.deal || rawNotes !== data.notes) toast('Phone numbers & emails aren’t stored – they were left out');
    if (data.plan === 'Starter' || data.plan === 'Professional') { data.billing = q('qBilling').value; data.regs = q('qRegs').value; }
    if (!data.price && !data.mvr) data.pricing = '';
    if (data.price && isNaN(parsePrice(data.price))) { toast('Price should be a number'); q('qPrice').focus(); return; }
    if (data.mvr && isNaN(parsePrice(data.mvr))) { toast('MVR price should be a number'); q('qMvr').focus(); return; }
    if (!data.deal) { toast('Missing: deal name'); q('qDeal').focus(); return; }
    try { if (window.hubQn39) hubQn39.saved(q('qNotes'), data.number, data.deal, data.notes); } catch (e) {}
    var day = tDay;
    deals.push(Object.assign({ id: 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2), ts: Date.now(), day: day }, data));
    clearForm(); q('qNumber').focus();
    render();
    toast('Deal added to ' + (day === dayKey() ? 'today' : short(day)));
  }

  // ---------- open / close ----------
  function setOpen(on, silent) {
    panel.classList.toggle('open', on); tab.classList.toggle('open', on);
    document.body.classList.toggle('qa-open', on);
    panel.setAttribute('aria-hidden', on ? 'false' : 'true'); tab.setAttribute('aria-expanded', on ? 'true' : 'false');
    tab.textContent = on ? '✕ Close' : '⚡ Quick Add';
    if (!silent) { try { localStorage.setItem(LS, on ? '1' : '0'); } catch (e) {} }
    if (on) renderDaysQ();
  }
  tab.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
  q('qaClose').addEventListener('click', function () { setOpen(false); });
  function altQ(e) { return e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyQ'; }
  document.addEventListener('keydown', function (e) { if (altQ(e)) { e.preventDefault(); setOpen(!panel.classList.contains('open')); } });
  try { if (window.parent && window.parent !== window) window.parent.addEventListener('keydown', function (e) {
    if (altQ(e) && window.frameElement && window.frameElement.style.display !== 'none') { e.preventDefault(); setOpen(!panel.classList.contains('open')); }
  }); } catch (e) {}

  daysEl.addEventListener('click', function (e) { var b = e.target.closest('[data-day]'); if (b) pickDay(b.dataset.day); });
  q('qaPrev').addEventListener('click', function () { pickDay(shiftDay(tDay, -1)); });
  q('qaNext').addEventListener('click', function () { pickDay(shiftDay(tDay, 1)); });
  q('qaPick').addEventListener('change', function (e) { pickDay(e.target.value); });
  q('qaView').addEventListener('click', function () { setDay(tDay); });
  addBtn.addEventListener('click', submit);
  q('qaForm').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') { e.preventDefault(); submit(); }
  });
  q('qPlan').addEventListener('change', function () { sync('plan'); });
  q('qBilling').addEventListener('change', function () { sync('billing'); });
  q('qPricing').addEventListener('change', function () { sync('pricing'); });
  q('qPrice').addEventListener('input', function () { sync('price'); });
  q('qMvr').addEventListener('input', function () { sync('mvr'); });
  q('qRegUp').addEventListener('click', function () { regsStep(ACC, 1); });
  q('qRegDn').addEventListener('click', function () { regsStep(ACC, -1); });
  q('qAddPhone').addEventListener('click', function () { var u = linkUrl(q('qNumber').value); if (u) window.open(u, '_blank', 'noopener'); else { toast('Paste the HubSpot deal link first'); q('qNumber').focus(); } });

  // follow the main view when its day changes, and keep counts fresh
  var origRenderDays = renderDays;
  renderDays = function () {
    var r = origRenderDays.apply(this, arguments);
    try { if (lastMain !== selDay) { lastMain = selDay; tDay = selDay; } renderDaysQ(); } catch (e) {}
    return r;
  };

  sync(); renderDaysQ();
  var wasOpen = false; try { wasOpen = localStorage.getItem(LS) === '1'; } catch (e) {}
  if (wasOpen) setOpen(true, true);
})();
