// ===== Round 191: Day End on the phone = a swipe pager (Tasks · Calls · WhatsApp · Tickets · Other · Breakdown) built on the real Quick Add boxes =====
// Phone only and only while the hub has the new phone look on (hubR191.on()). The old page stays: "Log" opens it, "+ Add" comes back.
(function () {
  'use strict';
  if (window.__r191day) return; window.__r191day = 1;
  var D = document, H = D.documentElement, P = null; try { P = window.parent !== window ? window.parent : null; } catch (e) {}
  var $ = function (i) { return D.getElementById(i); };
  function el(t, c, h) { var n = D.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function on() { try { return !!(P && P.hubR191 && P.hubR191.on()); } catch (e) { return false; } }
  function hap(p) { try { if (P && P.hubHaptic) P.hubHaptic(p); } catch (e) {} }
  var PG = [['tasks', 'Tasks'], ['calls', 'Calls'], ['whatsapp', 'WhatsApp'], ['tickets', 'Tickets'], ['other', 'Other'], ['bd', 'Deal breakdown'], ['hrs', 'Hours'], ['rep', 'Reports'], ['log', 'Log']];
  var pg = 0, lastAdd = 0, built = false, lastPg = -1, ui = {}, qaTypes = $('qaTypes'), qaHours = $('qaHours'), qaPanel = $('qaPanel'), qaTab = $('qaTab'), qaPick = $('qaPick');
  if (!qaPanel || !qaTypes || !qaHours) return;
  function mode() { return H.classList.contains('r191-log') ? 'log' : H.classList.contains('r191-rep') ? 'rep' : H.classList.contains('r191-bd') ? 'bd' : H.classList.contains('r191-hrs') ? 'hrs' : 'add'; }
  function typeBtn(k) { return qaTypes.querySelector('[data-type="' + k + '"]'); }
  // ---------- build ----------
  function build() {
    if (built) return; built = true;
    var bar = el('div', '', '<b id="r191T">Tasks</b>'); bar.id = 'r191Bar'; D.body.appendChild(bar);
    var ctl = el('div', '', '<button type="button" id="r191Prev" aria-label="Previous day">‹</button><span class="r191-dw"><span id="r191DateLb">Today</span></span><button type="button" id="r191Next" aria-label="Next day">›</button><button type="button" id="r191Today">Today</button><button type="button" id="r191Hour" aria-haspopup="listbox"><span id="r191HourLb">9am</span><i>▾</i></button>'); ctl.id = 'r191Ctl'; D.body.appendChild(ctl);
    var pop = el('div'); pop.id = 'r191Pop'; pop.setAttribute('role', 'listbox'); D.body.appendChild(pop);
    ui = { bar: bar, ctl: ctl, pop: pop, title: $('r191T'), dw: ctl.querySelector('.r191-dw'), dl: $('r191DateLb'), hl: $('r191HourLb'), hb: $('r191Hour') };
    if (qaPick && !qaPick.__r191) { qaPick.__r191 = 1; ui.dw.appendChild(qaPick); }   // the real date box sits invisibly over my date label, so its own picker opens
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; hap(6);
      if (b.id === 'r191Prev') { var p = $('qaPrev'); if (p) p.click(); }
      else if (b.id === 'r191Next') { var n = $('qaNext'); if (n) n.click(); }
      else if (b.id === 'r191Today') goToday();
      else if (b.id === 'r191Hour') togglePop();
    });
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-pg]'); if (b) { hap(6); setPage(+b.getAttribute('data-pg')); } });
    pop.addEventListener('click', function (e) { var b = e.target.closest('[data-hk]'); if (!b) return; var c = qaHours.querySelector('[data-hk="' + b.getAttribute('data-hk') + '"]'); if (c) c.click(); hap(6); closePop(); sync(); });
    // holding the hour = jump to that hour in the day log (same shortcut as the old chips)
    var hT = 0, held = false; ui.hb.addEventListener('pointerdown', function () { held = false; clearTimeout(hT); hT = setTimeout(function () { held = true; var a = qaHours.querySelector('.active'); goLog(a && a.getAttribute('data-hk')); hap(10); }, 450); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { ui.hb.addEventListener(n, function () { clearTimeout(hT); }); });
    ui.hb.addEventListener('click', function (e) { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    D.addEventListener('click', function (e) { if (ui.pop.classList.contains('open') && !e.target.closest('#r191Pop,#r191Hour')) closePop(); }, true);
  }
  function goToday() {
    var t = qaPanel.querySelector('#qaDays .now'); if (t) { t.click(); return; }
    if (qaPick) { var d = new Date(), k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); qaPick.value = k; qaPick.dispatchEvent(new Event('input', { bubbles: true })); qaPick.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function openPop() { var h = ''; qaHours.querySelectorAll('[data-hk]').forEach(function (c) { h += '<button type="button" role="option" data-hk="' + c.getAttribute('data-hk') + '" class="' + (c.classList.contains('active') ? 'on' : '') + '">' + (c.firstChild ? c.firstChild.textContent : c.textContent).trim() + '</button>'; }); ui.pop.innerHTML = h || '<span class="r191-np">No hours</span>'; ui.pop.classList.add('open'); ui.hb.setAttribute('aria-expanded', 'true'); }
  function closePop() { ui.pop.classList.remove('open'); ui.hb.setAttribute('aria-expanded', 'false'); }
  function togglePop() { if (ui.pop.classList.contains('open')) closePop(); else openPop(); }
  // ---------- pages ----------
  function setPage(i, dir) {
    i = ((i % PG.length) + PG.length) % PG.length; var prev = pg; pg = i; closePop(); var k = PG[i][0];
    H.classList.toggle('r191-bd', k === 'bd'); H.classList.toggle('r191-log', k === 'log'); H.classList.toggle('r191-rep', k === 'rep'); H.classList.toggle('r191-hrs', k === 'hrs');   // R269: Hours page (hour chart)
    if (k === 'hrs') { try { window.__r215tick && window.__r215tick(true); } catch (e) {} }
    if (k !== 'bd' && k !== 'log' && k !== 'rep' && k !== 'hrs') { lastAdd = i; var b = typeBtn(k); if (b && !b.classList.contains('active')) b.click(); }
    try { localStorage.setItem('hub_r191_pg', String(i)); } catch (e) {}
    if (prev !== i) animate(dir || (i > prev ? 'l' : 'r')); sync();
  }
  function animate(d) { var t = D.querySelector('.qa-body') || qaPanel; if (H.classList.contains('r191-bd')) t = $('statsCard') || t; else if (H.classList.contains('r191-hrs')) t = $('r215Chart') || t; else if (H.classList.contains('r191-log')) t = $('blocks') || t; else if (H.classList.contains('r191-rep')) t = D.querySelector('.wrap') || t; t.classList.remove('r191-sl-l', 'r191-sl-r'); void t.offsetWidth; t.classList.add('r191-sl-' + d); setTimeout(function () { t.classList.remove('r191-sl-l', 'r191-sl-r'); }, 260); }
  function goLog(hk) {
    setPage(PG.length - 1);
    if (hk) { var hb = qaHours.querySelector('[data-hk="' + hk + '"]'); if (hb) hb.click(); }
  }
  window.__r191pg = { go: function (i) { setPage(i); }, n: function () { return PG.length; }, cur: function () { return pg; }, key: function () { return PG[pg][0]; } };   // R269: used by tests
  function goAdd() { if (mode() !== 'add') setPage(lastAdd); }
  // ---------- keep the labels in step with Quick Add ----------
  var raf = 0;
  function sync() {
    if (!on()) return; var act = qaTypes.querySelector('.active'), m = mode();
    if (m === 'add' && act) { var k = act.getAttribute('data-type'), j = PG.findIndex(function (p) { return p[0] === k; }); if (j >= 0 && j !== pg) pg = j; }
    var bl = $('blocks'); if (bl) { var hk0 = ''; var ha0 = qaHours.querySelector('.active'); if (ha0 && H.classList.contains('r191-log')) hk0 = ha0.getAttribute('data-hk') || ''; if ((bl.getAttribute('data-r191hk') || '') !== hk0) { if (hk0) bl.setAttribute('data-r191hk', hk0); else bl.removeAttribute('data-r191hk'); } bl.querySelectorAll('.hour-block').forEach(function (b) { var o = !!hk0 && b.getAttribute('data-hk') === hk0; if (b.classList.contains('r191-hk-on') !== o) b.classList.toggle('r191-hk-on', o); if (o && !b.classList.contains('open')) b.classList.add('open'); if (o) b.querySelectorAll('.section').forEach(function (c) { var n = c.querySelector('.section-count'), z = !n || n.textContent.trim() === '0'; if (c.classList.contains('r191-empty') !== z) c.classList.toggle('r191-empty', z); }); }); }
    ['actWrap', 'statFoot'].forEach(function (id) { var e = $(id); if (e) { if (H.classList.contains('r191-bd')) e.style.setProperty('display', 'none', 'important'); else if (e.style.display === 'none') e.style.removeProperty('display'); } });
    if (ui.bar) { var k2 = PG[pg][0]; if (ui.bar.getAttribute('data-pg') !== k2) ui.bar.setAttribute('data-pg', k2); if (ui.title.textContent !== PG[pg][1]) ui.title.textContent = PG[pg][1]; ui.bar.querySelectorAll('.r191-dots button').forEach(function (b, i) { var o = i === pg; if (b.classList.contains('on') !== o) b.classList.toggle('on', o); }); }
    var lb = (qaPick && qaPick.value) || ''; if (lb && ui.dl) { var d = new Date(lb + 'T00:00:00'), t = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); if (ui.dl.textContent !== t) ui.dl.textContent = t; }
    var ha = qaHours.querySelector('.active'); if (ha && ui.hl) { var ht = (ha.firstChild ? ha.firstChild.textContent : ha.textContent).trim(); if (ui.hl.textContent !== ht) ui.hl.textContent = ht; }
    var td = qaPanel.querySelector('#qaDays .now'), isT = !!(td && td.classList.contains('active')); if (ui.ctl && ui.ctl.classList.contains('is-today') !== isT) ui.ctl.classList.toggle('is-today', isT);
  }
  function later() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; sync(); }); }
  // ---------- on / off ----------
  var wasOn = false, opened = false, mine = false;
  function apply() {
    var a = on(); if (a !== H.classList.contains('r191d')) H.classList.toggle('r191d', a);
    if (!a) { if (wasOn && opened && mine) { qaPanel.classList.remove('open'); D.body.classList.remove('qa-open'); qaPanel.setAttribute('aria-hidden', 'true'); } if (wasOn) { opened = false; mine = false; } wasOn = false; return; } build();
    if (!wasOn) { wasOn = true; startUp(); } sync();
  }
  function startUp() {
    if (!opened) { opened = true; mine = !qaPanel.classList.contains('open'); qaPanel.classList.add('open'); D.body.classList.add('qa-open'); qaPanel.setAttribute('aria-hidden', 'false'); }   // shown by the CSS; marked open like the real thing (nothing is saved)
    var i = 0; try { i = parseInt(localStorage.getItem('hub_r191_pg'), 10); } catch (e) {} if (!(i >= 0 && i < PG.length)) i = 0; if (i >= 5) i = 0; setPage(i, 'l');
  }
  // the old tab / close / Alt+Q must not close the pager on Day End (from another section the sheet works as before)
  D.addEventListener('click', function (e) {
    if (!on() || H.classList.contains('qa-only')) return; var t = e.target.closest && e.target.closest('#qaTab,#qaClose'); if (!t) return;
    e.stopImmediatePropagation(); e.preventDefault(); if (mode() !== 'add') goAdd();
  }, true);
  D.addEventListener('keydown', function (e) { if (on() && !H.classList.contains('qa-only') && e.altKey && (e.code === 'KeyQ' || /^q$/i.test(e.key))) { e.stopImmediatePropagation(); e.preventDefault(); goAdd(); } }, true);
  try { if (window.top) window.top.addEventListener('keydown', function (e) { if (on() && e.altKey && e.code === 'KeyQ') e.stopImmediatePropagation(); }, true); } catch (e) {}
  // ---------- swipe between pages ----------
  var sx = 0, sy = 0, st = 0, sOk = false;
  D.addEventListener('touchstart', function (e) {
    sOk = false; if (!on() || e.touches.length !== 1) return; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    if (sx < 18 || sx > (window.innerWidth || 390) - 4) return; if (e.target.closest && e.target.closest('input,textarea,select,.r128-recent,.qn-row,#r191Pop,.r191-names,.tt-ov,.r92-pop,.st-pop,.r128-sheet-ov,.qa-hours')) return; for (var n = e.target; n && n !== D.body; n = n.parentElement) { var c = getComputedStyle(n); if ((c.overflowX === 'auto' || c.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 4 && !n.classList.contains('qa-body')) return; }
    sOk = true;
  }, { passive: true });
  D.addEventListener('touchend', function (e) {
    if (!sOk) return; sOk = false; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 800 || Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    hap(8); setPage(dx < 0 ? pg + 1 : pg - 1, dx < 0 ? 'l' : 'r');
  }, { passive: true });
  // ---------- the Add glow + star burst ----------
  var prevL = window.__r126Launch;
  window.__r126Launch = function () {
    var r; try { r = typeof prevL === 'function' ? prevL.apply(this, arguments) : undefined; } catch (e) {}
    if (on()) { try { P.hubR191.burst(); } catch (e) {} var a = $('qaAdd'); if (a) { a.classList.remove('r191-fx'); void a.offsetWidth; a.classList.add('r191-fx'); setTimeout(function () { a.classList.remove('r191-fx'); }, 1500); } }
    return r;
  };
  // ---------- watchers (cheap: one frame-throttled observer on the panel, one slow check) ----------
  try { var blk = $('blocks'); if (blk) new MutationObserver(later).observe(blk, { childList: true }); } catch (e) {}
  try { new MutationObserver(later).observe(qaPanel, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  ['change', 'input'].forEach(function (n) { if (qaPick) qaPick.addEventListener(n, later); });
  window.addEventListener('resize', function () { setTimeout(apply, 80); });
  window.__r191go = { page: setPage, log: goLog, add: goAdd, pages: PG.map(function (p) { return p[0]; }), mode: mode, cur: function () { return pg; } };
  apply(); setTimeout(apply, 400); setTimeout(apply, 1500); setInterval(function () { if (!D.hidden) apply(); }, 2000);
})();
