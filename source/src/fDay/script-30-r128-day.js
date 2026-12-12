// ===== Round 128: Day End – Quick Add selectors, recent deals bar, Undo / Redo, last choice memory, name suggestions, long-press move, phone Today card + hour pager =====
(function () {
  'use strict';
  if (window.__r128day) return; window.__r128day = 1;
  var D = document, P = null; try { P = window.parent !== window ? window.parent : null; } catch (e) {}
  var $ = function (id) { return D.getElementById(id); };
  var phone = function () { try { var f = localStorage.getItem('hub_phone_force'); if (f === '0' || (f !== '1' && !(matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || '')))) return false; return matchMedia('(max-width:820px)').matches; } catch (e) { return false; } };
  function el(tag, cls, html) { var n = D.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function deals() { try { return (P && P.hubDeals && P.hubDeals.deals().list) || []; } catch (e) { return []; } }
  function hap(p) { try { if (P && P.hubHaptic) P.hubHaptic(p); } catch (e) {} }
  function rec(msg, fn, toast) { try { if (P && P.hubR128) P.hubR128.record(msg, fn, toast); setTimeout(function () { try { var u = $('r128Undo'), r = $('r128Redo'); var cu = !P.hubR128.canUndo(), cr = !P.hubR128.canRedo(); if (u && u.disabled !== cu) u.disabled = cu; if (r && r.disabled !== cr) r.disabled = cr; } catch (e) {} }, 0); } catch (e) {} }
  var qaTypes = $('qaTypes'), qaHours = $('qaHours'), qaPanel = $('qaPanel'), qaForm = $('qaForm'), foot = qaPanel && qaPanel.querySelector('.qa-foot');

  // ---------- Quick Add: pop-down selectors for type and hour (phone) ----------
  var selType = null, selHour = null;
  function buildSelectors() {
    if (!qaTypes || !qaHours || $('r128QaSel')) return;
    var box = el('div', 'r128-qasel'); box.id = 'r128QaSel';
    selType = el('select'); selType.id = 'r128QaType'; selType.setAttribute('aria-label', 'What is it?');
    selHour = el('select'); selHour.id = 'r128QaHour'; selHour.setAttribute('aria-label', 'Hour');
    box.appendChild(selHour); box.appendChild(selType); qaTypes.parentNode.insertBefore(box, qaTypes);
    selType.addEventListener('change', function () { var b = qaTypes.querySelector('[data-type="' + selType.value + '"]'); if (b) b.click(); remember(); });
    selHour.addEventListener('change', function () { var b = qaHours.querySelector('[data-hk="' + selHour.value + '"]'); if (b) b.click(); remember(); });
    // holding the hour still jumps to that hour on the page (same shortcut as the chips)
    var hold = 0; selHour.addEventListener('pointerdown', function () { hold = setTimeout(function () { var a = qaHours.querySelector('[data-hk="' + selHour.value + '"]'); if (a) a.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 })); }, 10); });
    ['pointerup', 'pointercancel'].forEach(function (n) { selHour.addEventListener(n, function () { clearTimeout(hold); qaHours.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }); });
    syncSel();
  }
  function syncSel() {
    if (!selType || !selHour) return;
    var th = ''; qaTypes.querySelectorAll('[data-type]').forEach(function (b) { th += '<option value="' + b.dataset.type + '"' + (b.classList.contains('active') ? ' selected' : '') + '>' + esc(b.textContent.replace(/\d+$/, '').trim()) + (b.querySelector('em') ? ' (' + b.querySelector('em').textContent + ')' : '') + '</option>'; });
    var hh = ''; qaHours.querySelectorAll('[data-hk]').forEach(function (b) { hh += '<option value="' + b.dataset.hk + '"' + (b.classList.contains('active') ? ' selected' : '') + '>' + esc(b.firstChild ? b.firstChild.textContent : b.textContent) + (b.querySelector('i') ? ' · ' + b.querySelector('i').textContent : '') + (b.classList.contains('now') ? ' · now' : '') + '</option>'; });
    if (selType.__h !== th) { selType.__h = th; selType.innerHTML = th; } if (selHour.__h !== hh) { selHour.__h = hh; selHour.innerHTML = hh; }
  }
  // ---------- remember the last type + hour (55) ----------
  function remember() { try { var t = qaTypes.querySelector('.active'), h = qaHours.querySelector('.active'); localStorage.setItem('hub_r128_qa', JSON.stringify({ t: t && t.dataset.type, h: h && h.dataset.hk, d: (typeof state !== 'undefined' ? state.date : '') })); } catch (e) {} }
  function restoreLast() {
    try { var o = JSON.parse(localStorage.getItem('hub_r128_qa') || 'null'); if (!o) return;
      var t = o.t && qaTypes.querySelector('[data-type="' + o.t + '"]'); if (t && !t.classList.contains('active')) t.click();
      var h = o.h && o.d === state.date && qaHours.querySelector('[data-hk="' + o.h + '"]'); if (h && !h.classList.contains('active')) h.click(); } catch (e) {}
  }
  if (qaTypes && qaHours) {
    [qaTypes, qaHours].forEach(function (n) { n.addEventListener('click', function () { setTimeout(remember, 30); }, true); });
    var qt = $('qaTab'); if (qt) qt.addEventListener('click', function () { setTimeout(restoreLast, 60); });
    new MutationObserver(function () { syncSel(); }).observe(qaPanel, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    buildSelectors();
  }
  // ---------- recent deals bar + Undo / Redo at the bottom of Quick Add ----------
  var recent = null;
  function drawRecent() {
    if (!foot) return; if (!recent) { recent = el('div', 'r128-recent'); recent.id = 'r128Recent'; foot.appendChild(recent); }
    var L = deals().filter(function (d) { return d.name; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 10), h = L.map(function (d, i) { return '<button type="button" data-i="' + i + '" title="' + esc(d.name) + '">' + esc(d.name) + '</button>'; }).join('');
    if (recent.__h !== h) { recent.__h = h; recent.__L = L; recent.innerHTML = h || '<span class="r128-none">Recent deals show here</span>'; }
  }
  function setf(form, f, v) { var x = form.querySelector('[data-f="' + f + '"]'); if (x && v != null) { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); } }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#r128Recent button'); if (b && recent.__L) { var d = recent.__L[+b.dataset.i], f = qaForm; if (d && f) { setf(f, 'deal', d.name); if ((d.links || [])[0]) setf(f, 'number', d.links[0]); hap(8); } return; }
    var u = e.target.closest && e.target.closest('#r128Undo'), r = e.target.closest && e.target.closest('#r128Redo');
    if (u && P && P.hubR128) { P.hubR128.undo(); hap(8); upd(); } if (r && P && P.hubR128) { P.hubR128.redo(); }
  }, true);
  function addUR() {
    if (!foot || $('r128UR')) return; var w = el('div', 'r128-ur'); w.id = 'r128UR'; w.innerHTML = '<button type="button" id="r128Undo" aria-label="Undo last action">↶ Undo</button><button type="button" id="r128Redo" aria-label="Redo">↷ Redo</button>'; foot.appendChild(w);
  }
  function upd() { try { var u = $('r128Undo'), r = $('r128Redo'), cu = !(P && P.hubR128 && P.hubR128.canUndo()), cr = !(P && P.hubR128 && P.hubR128.canRedo()); if (u && u.disabled !== cu) u.disabled = cu; if (r && r.disabled !== cr) r.disabled = cr; } catch (e) {} }   // Round 143: these ran on a timer and rewrote the same value every second
  addUR(); drawRecent(); setInterval(function () { drawRecent(); upd(); }, 2000);
  // ---------- undo records for adding and deleting entries ----------
  function removeRef(ent) { try { Object.keys(state.hours).forEach(function (hk) { var s = state.hours[hk]; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (sk) { var a = s[sk] || [], i = a.indexOf(ent); if (i >= 0) { a.splice(i, 1); atDel(s, sk, i); } }); }); saveState(); renderBlocks(); renderReport(); } catch (e) {} }
  var prevLaunch = window.__r126Launch;
  window.__r126Launch = function (sk, btn) {   // the add hook (script-02 / script-04) – also records the Undo for the new entry
    try { var hk = (typeof lastAddedEntry !== 'undefined' && lastAddedEntry) ? lastAddedEntry.hk : null, arr = hk ? state.hours[hk][sk] : null, ent = arr && arr[arr.length - 1]; if (ent != null) rec('Entry added', function () { removeRef(ent); }, false); } catch (e) {}
    hap(10); if (prevLaunch) return prevLaunch.apply(this, arguments);
  };
  D.addEventListener('click', function (e) {   // delete: remember the entry so it can be put back
    var b = e.target.closest && e.target.closest('[data-del]'); if (!b) return; var hk = b.dataset.hk, sk = b.dataset.sk, i = parseInt(b.dataset.i, 10);
    try { var s = state.hours[hk], ent = s[sk][i], at = atGet(s, sk, i, ent); setTimeout(function () { rec('Entry deleted', function () { var s2 = ensureHourSlot(hk); s2[sk].splice(Math.min(i, s2[sk].length), 0, ent); if (at) atSet(s2, sk, Math.min(i, s2[sk].length - 1), at); saveState(); renderBlocks(); renderReport(); }, true); }, 0); } catch (x) {}
  }, true);
  // ---------- name suggestions while typing (59) + "[SIGNUP] Test" typed as "Test" ----------
  var sug = null;
  function bl(n) { return String(n || '').replace(/^\s*(\[[^\]]*\]\s*)+/, '').trim().toLowerCase(); }
  function showSug(inp) {
    var q = inp.value.trim().toLowerCase(); if (q.length < 2) return hideSug();
    var A = deals(); try { var nk = function (n) { return String(n).toLowerCase().replace(/[^a-z0-9]/g, ''); }, have = {}; A.forEach(function (x) { if (x.name) have[nk(x.name)] = 1; }); A = A.concat((P && P.hubPool ? P.hubPool.entries() : []).filter(function (e) { return e.name && !have[nk(e.name)]; })); } catch (x) {}   // R223: shared pool names too (every account sees them)
    var L = A.filter(function (d) { return d.name && (d.name.toLowerCase().indexOf(q) >= 0 || bl(d.name).indexOf(q) >= 0) && d.name.toLowerCase() !== q; }).slice(0, 8); if (!L.length) return hideSug();
    if (!sug) { sug = el('div', 'r128-sug'); sug.id = 'r128Sug'; D.body.appendChild(sug); }
    var r = inp.getBoundingClientRect(); sug.style.cssText = 'left:' + r.left + 'px;top:' + (r.bottom + 4) + 'px;width:' + Math.max(180, r.width) + 'px';
    sug.__inp = inp; sug.__L = L; sug.innerHTML = L.map(function (d, i) { return '<button type="button" data-i="' + i + '">' + esc(d.name) + (d.stage ? '<small>' + esc(d.stage) + '</small>' : '') + '</button>'; }).join(''); sug.style.display = 'block';
  }
  function hideSug() { if (sug) sug.style.display = 'none'; }
  D.addEventListener('input', function (e) { var t = e.target; if (e.isTrusted && t && t.matches && t.matches('[data-f="deal"]')) showSug(t); }, true);
  D.addEventListener('mousedown', function (e) { var b = e.target.closest && e.target.closest('#r128Sug button'); if (b && sug && sug.__L) { e.preventDefault(); var d = sug.__L[+b.dataset.i], inp = sug.__inp, f = inp.closest('[data-section],#qaForm'); inp.value = d.name; inp.dispatchEvent(new Event('input', { bubbles: true })); if (f && (d.links || [])[0]) { var nb = f.querySelector('[data-f="number"]'); if (nb && !nb.value) setf(f, 'number', d.links[0]); } hideSug(); hap(8); } else if (!(e.target.closest && e.target.closest('[data-f="deal"]'))) hideSug(); }, true);
  D.addEventListener('touchstart', function (e) { var b = e.target.closest && e.target.closest('#r128Sug button'); if (b) { var ev = new MouseEvent('mousedown', { bubbles: true }); b.dispatchEvent(ev); } }, { passive: true, capture: true });
  function fixName(form) {
    try { var inp = form && form.querySelector('[data-f="deal"]'); if (!inp) return; var v = inp.value.trim(); if (!v || /^\s*\[/.test(v)) return; var q = v.toLowerCase(), hit = deals().filter(function (d) { return /^\s*\[/.test(d.name || '') && bl(d.name) === q; });
      var names = {}; hit.forEach(function (d) { names[d.name] = 1; }); var k = Object.keys(names); if (k.length === 1) inp.value = k[0]; } catch (e) {}
  }
  function formOf(t) { return t.closest('[data-section="tasks"],[data-section="calls"],[data-section="whatsapp"],[data-section="tickets"],#qaForm'); }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.btn-add,#qaAdd,.qa-submit'); if (b) fixName(formOf(b) || (b.closest('.section'))); }, true);
  D.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.matches && e.target.matches('input[data-f]')) fixName(formOf(e.target)); }, true);
  // ---------- long-press an entry: move up / down / to another hour (63, 64) ----------
  var lp = 0, lx = 0, ly = 0, sheet = null;
  function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
  function openSheet(en) {
    var ed = en.querySelector('[data-edit]'); if (!ed) return; var hk = ed.dataset.hk, sk = ed.dataset.sk, i = parseInt(ed.dataset.i, 10), s = state.hours[hk], arr = s[sk], ent = arr[i]; if (ent == null) return;
    closeSheet(); sheet = el('div', 'r128-sheet-ov'); var hrs = generateHours();
    sheet.innerHTML = '<div class="r128-sheet" role="dialog" aria-label="Move entry"><i class="r128-grip"></i><b>Move this entry</b><div class="r128-sa"><button type="button" data-a="up"' + (i === 0 ? ' disabled' : '') + '>Move up</button><button type="button" data-a="down"' + (i >= arr.length - 1 ? ' disabled' : '') + '>Move down</button></div><label>To another hour<select id="r128MvHr">' + hrs.map(function (h) { return '<option value="' + h + '"' + (h === hk ? ' selected' : '') + '>' + fmt12(h) + '</option>'; }).join('') + '</select></label><div class="r128-sa"><button type="button" data-a="go">Move to this hour</button><button type="button" data-a="x">Cancel</button></div></div>';
    D.body.appendChild(sheet); hap(12);
    sheet.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'), a = b && b.dataset.a; if (!a && ev.target === sheet) return closeSheet(); if (!a) return;
      try {
        if (a === 'up' || a === 'down') { var j = a === 'up' ? i - 1 : i + 1; if (j >= 0 && j < arr.length) { var t = arr[j]; arr[j] = arr[i]; arr[i] = t; var at = s.at && s.at[sk]; if (at) { var u = at[j]; at[j] = at[i]; at[i] = u; } saveState(); renderBlocks(); renderReport(); rec('Entry moved', function () { var t2 = arr[j]; arr[j] = arr[i]; arr[i] = t2; if (at) { var u2 = at[j]; at[j] = at[i]; at[i] = u2; } saveState(); renderBlocks(); renderReport(); }, true); } }
        else if (a === 'go') { var to = $('r128MvHr').value; if (to && to !== hk) { var ms = atGet(s, sk, i, ent); arr.splice(i, 1); atDel(s, sk, i); var s2 = ensureHourSlot(to); s2[sk].push(ent); if (ms) atSet(s2, sk, s2[sk].length - 1, ms); saveState(); renderBlocks(); renderReport(); var blk = D.querySelector('.hour-block[data-hk="' + to + '"]'); if (blk) blk.classList.add('open'); rec('Entry moved to ' + fmt12(to), function () { var k = s2[sk].indexOf(ent); if (k >= 0) { s2[sk].splice(k, 1); atDel(s2, sk, k); } ensureHourSlot(hk)[sk].splice(Math.min(i, ensureHourSlot(hk)[sk].length), 0, ent); saveState(); renderBlocks(); renderReport(); }, true); } }
      } catch (x) {}
      closeSheet();
    });
  }
  D.addEventListener('pointerdown', function (e) {
    var en = e.target.closest && e.target.closest('.entry'); if (!en || (e.target.closest && e.target.closest('button,a,input,select,textarea,[data-edit],[data-del]')) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    lx = e.clientX; ly = e.clientY; clearTimeout(lp); lp = setTimeout(function () { lp = 0; en.__lp = 1; openSheet(en); }, 520);
  }, true);
  D.addEventListener('pointermove', function (e) { if (lp && (Math.abs(e.clientX - lx) > 10 || Math.abs(e.clientY - ly) > 10)) { clearTimeout(lp); lp = 0; } }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { D.addEventListener(n, function () { clearTimeout(lp); lp = 0; }, true); });
  D.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.entry') && (lp || sheet)) e.preventDefault(); }, true);
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); }, true);

  // ---------- phone: compact Today card (shift details fold), hour pager (Now card), finish-later chip, swipe delete, comfort ----------
  function phoneSetup() {
    if (!phone()) { if (D.documentElement.classList.contains('r128-ph')) D.documentElement.classList.remove('r128-ph'); return; } if (!D.documentElement.classList.contains('r128-ph')) D.documentElement.classList.add('r128-ph');   // (classList.add / remove always rewrite the class attribute, which page observers notice)
    var card = D.querySelector('.shift-card');
    if (card && !$('r128ShiftToggle')) { var tg = el('button', 'r128-fold', 'Shift details ▾'); tg.type = 'button'; tg.id = 'r128ShiftToggle'; tg.setAttribute('aria-expanded', 'false'); tg.addEventListener('click', function () { var on = card.classList.toggle('r128-open'); tg.setAttribute('aria-expanded', on ? 'true' : 'false'); tg.textContent = on ? 'Shift details ▴' : 'Shift details ▾'; hap(6); }); card.appendChild(tg); }
    // inputs: right keyboard, "next" key, 16 px (no zoom)
    D.querySelectorAll('input[data-f]').forEach(function (i) { if (!i.getAttribute('enterkeyhint')) i.setAttribute('enterkeyhint', i.dataset.f === 'notes' || i.dataset.f === 'reason' ? 'done' : 'next'); if (i.dataset.f === 'number' && !i.getAttribute('inputmode')) i.setAttribute('inputmode', 'url'); if ((i.dataset.f === 'price' || i.dataset.f === 'mvr') && !i.getAttribute('inputmode')) i.setAttribute('inputmode', 'decimal'); });
    // finish later: an entry without a stage gets a small "+ details" chip
    D.querySelectorAll('.entry').forEach(function (en) { if (en.querySelector('.r128-fl')) return; var ed = en.querySelector('[data-edit]'); if (!ed || ed.dataset.sk === 'other') return; var tags = en.querySelector('.entry-tags'); if (tags && tags.textContent.trim()) return; var b = el('button', 'r128-fl', '+ details'); b.type = 'button'; b.addEventListener('click', function (ev) { ev.stopPropagation(); ed.click(); }); (en.querySelector('.entry-text') || en).appendChild(b); });
  }
  var pager = null, cur = null, all = false, navigated = false;   // navigated: you chose an hour yourself (until then the page follows the clock)
  function hoursEls() { return Array.prototype.slice.call(D.querySelectorAll('#blocks .hour-block')); }
  function isNowHk(k) { var n = new Date(); return state.date === todayKey() && k === (n.getHours() < 10 ? '0' : '') + n.getHours() + ':00'; }
  function qopen(k, on) { var b = D.querySelector('.hour-block[data-hk="' + k + '"]'); if (!b) return; try { slotQuiet(function () { b.classList.toggle('open', on); }); } catch (e) { b.classList.toggle('open', on); } }
  function setCur(hk) { var prev = cur; cur = hk; hoursEls().forEach(function (b) { b.classList.toggle('r128-cur', b.dataset.hk === hk); }); try { if (prev && prev !== hk && slotManual(prev) === undefined && !isNowHk(prev)) qopen(prev, false); if (slotManual(hk) !== false) qopen(hk, true); } catch (e) {} drawPager(); }
  function drawPager() {
    if (!pager) return; var hs = hoursEls().map(function (b) { return b.dataset.hk; }), now = (function () { var n = new Date(); return (n.getHours() < 10 ? '0' : '') + n.getHours() + ':00'; })();
    var i = hs.indexOf(cur), h = hs.map(function (k) { var n = 0; try { var sl = state.hours[k] || {}; ['tasks', 'calls', 'whatsapp', 'tickets', 'other'].forEach(function (s) { n += (sl[s] || []).length; }); } catch (e) {} return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + fmt12(k) + (k === now && state.date === todayKey() ? ' · now' : '') + (n ? ' · ' + n : '') + '</option>'; }).join('');
    pager.innerHTML = '<button type="button" data-a="prev" aria-label="Previous hour"' + (i <= 0 ? ' disabled' : '') + '>‹</button><select id="r128HourSel" aria-label="Hour">' + h + '</select><button type="button" data-a="next" aria-label="Next hour"' + (i >= hs.length - 1 ? ' disabled' : '') + '>›</button><button type="button" data-a="all" aria-label="All hours" aria-pressed="' + (all ? 'true' : 'false') + '">☰</button>';
  }
  function pagerOn() {
    var host = $('blocks'); if (!host) return; var on = phone();
    if (!on) { if (pager) { pager.remove(); pager = null; } host.classList.remove('r128-pager'); return; }
    if (!pager) { pager = el('div', 'r128-pager-bar'); pager.id = 'r128Pager'; host.parentNode.insertBefore(pager, host); pager.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; navigated = true; var hs = hoursEls().map(function (x) { return x.dataset.hk; }), i = hs.indexOf(cur), a = b.dataset.a; if (a === 'prev' && i > 0) setCur(hs[i - 1]); else if (a === 'next' && i < hs.length - 1) setCur(hs[i + 1]); else if (a === 'all') { all = !all; host.classList.toggle('r128-pager', !all); drawPager(); } hap(6); }); pager.addEventListener('change', function (e) { if (e.target.id === 'r128HourSel') { navigated = true; setCur(e.target.value); } }); }
    host.classList.toggle('r128-pager', !all);
    var hs2 = hoursEls().map(function (b) { return b.dataset.hk; }), n = new Date(), nk = (n.getHours() < 10 ? '0' : '') + n.getHours() + ':00', same = state.date === todayKey() && hs2.indexOf(nk) >= 0, want = cur;
    if (!cur || hs2.indexOf(cur) < 0) want = same ? nk : hs2[0]; else if (!navigated && same) want = nk;
    if (want !== cur) { setCur(want); return; }
    hoursEls().forEach(function (b) { b.classList.toggle('r128-cur', b.dataset.hk === cur); }); if (!all && slotManual(cur) !== false) qopen(cur, true); drawPager();
  }
  // another script (Quick Add hold, search jump, adding) opens an hour -> the pager shows that hour
  new MutationObserver(function (ms) { if (!phone()) return; ms.forEach(function (m) { var b = m.target; if (b && b.classList && b.classList.contains('hour-block') && b.classList.contains('open') && !b.classList.contains('r128-cur') && /open/.test(' ' + (m.oldValue || '') + ' ') === false && !all) { navigated = true; setCur(b.dataset.hk); } }); }).observe($('blocks') || D.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
  // working in an hour (typing, opening it) makes it the page you are on – the page no longer follows the clock then
  D.addEventListener('focusin', function (e) { if (!phone()) return; var b = e.target.closest && e.target.closest('.hour-block'); if (b && !all) { navigated = true; if (b.dataset.hk !== cur) setCur(b.dataset.hk); } }, true);
  // swipe left / right on the hour page = next / previous hour; swipe left on an entry = delete (with Undo)
  var sx = 0, sy = 0, sEntry = null, sT = 0;
  D.addEventListener('touchstart', function (e) { if (!phone() || e.touches.length !== 1) return; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; sT = Date.now(); sEntry = e.target.closest && e.target.closest('.entry'); }, { passive: true });
  D.addEventListener('touchend', function (e) {
    if (!phone() || !sT) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy, dt = Date.now() - sT; sT = 0; if (Math.abs(dx) < 70 || Math.abs(dy) > 40 || dt > 700) return;
    if (e.target.closest && e.target.closest('input,select,textarea,.qa-panel,#r128Pager,.hour-head')) return;
    if (sEntry && dx < 0) { var del = sEntry.querySelector('[data-del]'); if (del) { hap(12); del.click(); } return; }
    var host = $('blocks'); if (!host || all || !host.classList.contains('r128-pager') || !e.target.closest('#blocks')) return;
    var hs = hoursEls().map(function (b) { return b.dataset.hk; }), i = hs.indexOf(cur); navigated = true; if (dx < 0 && i < hs.length - 1) setCur(hs[i + 1]); else if (dx > 0 && i > 0) setCur(hs[i - 1]); hap(6);
  }, { passive: true });
  var tmr = 0; function later() { clearTimeout(tmr); tmr = setTimeout(function () { try { phoneSetup(); pagerOn(); } catch (e) {} }, 120); }
  if ($('blocks')) new MutationObserver(later).observe($('blocks'), { childList: true });
  window.addEventListener('resize', later); later(); setInterval(later, 4000);
  (function () { var h = qaPanel && qaPanel.querySelector('.qa-head'); if (!h) return; var y0 = 0, on = false; h.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; on = true; }, { passive: true }); h.addEventListener('touchend', function (e) { if (!on) return; on = false; if (e.changedTouches[0].clientY - y0 > 70) { var x = $('qaClose'); if (x) x.click(); } }, { passive: true }); })();
  window.__r128day = { fixName: fixName, setCur: setCur, deals: deals };
})();

// ===== R168: tell the Day End page when the real window is wide (the page itself can be narrow because the side menu is docked) =====
(function () {
  'use strict';
  if (window.__r168w) return; window.__r168w = true;
  function sync() { var w = 0; try { w = window.top.innerWidth; } catch (e) { w = window.innerWidth; } document.documentElement.classList.toggle('r168w', w > 820); }
  sync(); window.addEventListener('resize', sync); setInterval(sync, 1000);
})();
