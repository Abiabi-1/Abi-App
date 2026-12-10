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
  var PG = [['tasks', 'Tasks'], ['calls', 'Calls'], ['whatsapp', 'WhatsApp'], ['tickets', 'Tickets'], ['other', 'Other'], ['bd', 'Breakdown']];
  var pg = 0, built = false, lastPg = -1, ui = {}, qaTypes = $('qaTypes'), qaHours = $('qaHours'), qaPanel = $('qaPanel'), qaTab = $('qaTab'), qaPick = $('qaPick');
  if (!qaPanel || !qaTypes || !qaHours) return;
  function mode() { return H.classList.contains('r191-log') ? 'log' : H.classList.contains('r191-bd') ? 'bd' : 'add'; }
  function typeBtn(k) { return qaTypes.querySelector('[data-type="' + k + '"]'); }
  // ---------- build ----------
  function build() {
    if (built) return; built = true;
    var bar = el('div', '', '<div class="r191-names">' + PG.map(function (p, i) { return '<button type="button" data-pg="' + i + '">' + p[1] + '</button>'; }).join('') + '</div>'); bar.id = 'r191Bar'; D.body.appendChild(bar);
    var ctl = el('div', '', '<button type="button" id="r191Prev" aria-label="Previous day">‹</button><span class="r191-dw"><span id="r191DateLb">Today</span></span><button type="button" id="r191Next" aria-label="Next day">›</button><button type="button" id="r191Today">Today</button><button type="button" id="r191Hour" aria-haspopup="listbox"><span id="r191HourLb">9am</span><i>▾</i></button><button type="button" id="r191Log" aria-label="Open the day log">Log</button>'); ctl.id = 'r191Ctl'; D.body.appendChild(ctl);
    var pop = el('div'); pop.id = 'r191Pop'; pop.setAttribute('role', 'listbox'); D.body.appendChild(pop);
    var back = el('button', '', '＋ Add'); back.id = 'r191Back'; back.type = 'button'; D.body.appendChild(back);
    ui = { bar: bar, ctl: ctl, pop: pop, back: back, names: bar.querySelector('.r191-names'), dw: ctl.querySelector('.r191-dw'), dl: $('r191DateLb'), hl: $('r191HourLb'), hb: $('r191Hour') };
    if (qaPick && !qaPick.__r191) { qaPick.__r191 = 1; ui.dw.appendChild(qaPick); }   // the real date box sits invisibly over my date label, so its own picker opens
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; hap(6);
      if (b.id === 'r191Prev') { var p = $('qaPrev'); if (p) p.click(); }
      else if (b.id === 'r191Next') { var n = $('qaNext'); if (n) n.click(); }
      else if (b.id === 'r191Today') goToday();
      else if (b.id === 'r191Hour') togglePop();
      else if (b.id === 'r191Log') goLog();
    });
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-pg]'); if (b) { hap(6); setPage(+b.getAttribute('data-pg')); } });
    back.addEventListener('click', function () { hap(8); goAdd(); });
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
    i = Math.max(0, Math.min(PG.length - 1, i)); var prev = pg; pg = i; H.classList.remove('r191-log'); closePop();
    if (PG[i][0] === 'bd') H.classList.add('r191-bd'); else { H.classList.remove('r191-bd'); var b = typeBtn(PG[i][0]); if (b && !b.classList.contains('active')) b.click(); }
    try { localStorage.setItem('hub_r191_pg', String(i)); } catch (e) {}
    if (prev !== i) animate(dir || (i > prev ? 'l' : 'r')); sync();
  }
  function animate(d) { var t = D.querySelector('.qa-body') || qaPanel; if (H.classList.contains('r191-bd')) t = $('statsCard') || t; t.classList.remove('r191-sl-l', 'r191-sl-r'); void t.offsetWidth; t.classList.add('r191-sl-' + d); setTimeout(function () { t.classList.remove('r191-sl-l', 'r191-sl-r'); }, 260); }
  function goLog(hk) {
    H.classList.remove('r191-bd'); H.classList.add('r191-log'); closePop();
    if (hk) setTimeout(function () { var b = D.querySelector('.hour-block[data-hk="' + hk + '"]'); if (b) { b.classList.add('open'); b.scrollIntoView({ block: 'start' }); } }, 120);
  }
  function goAdd() { H.classList.remove('r191-log'); setPage(pg); try { var f = qaPanel.querySelector('[data-f]'); if (f && !window.matchMedia('(pointer:coarse)').matches) f.focus(); } catch (e) {} }
  // ---------- keep the labels in step with Quick Add ----------
  var raf = 0;
  function sync() {
    if (!on()) return; var act = qaTypes.querySelector('.active'), m = mode();
    if (m === 'add' && act) { var k = act.getAttribute('data-type'), j = PG.findIndex(function (p) { return p[0] === k; }); if (j >= 0 && j !== pg) pg = j; }
    if (ui.names) { ui.names.querySelectorAll('button').forEach(function (b, i) { var o = (m === 'bd' ? i === 5 : m === 'add' ? i === pg : false); if (b.classList.contains('on') !== o) b.classList.toggle('on', o); }); if (pg !== lastPg) { lastPg = pg; var a = ui.names.children[pg]; if (a) try { ui.names.scrollTo({ left: a.offsetLeft - ui.names.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } catch (e) {} } }
    var lb = (qaPick && qaPick.value) || ''; if (lb && ui.dl) { var d = new Date(lb + 'T00:00:00'), t = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); if (ui.dl.textContent !== t) ui.dl.textContent = t; }
    var ha = qaHours.querySelector('.active'); if (ha && ui.hl) { var ht = (ha.firstChild ? ha.firstChild.textContent : ha.textContent).trim(); if (ui.hl.textContent !== ht) ui.hl.textContent = ht; }
    var td = qaPanel.querySelector('#qaDays .now'), isT = !!(td && td.classList.contains('active')); if (ui.ctl && ui.ctl.classList.contains('is-today') !== isT) ui.ctl.classList.toggle('is-today', isT);
  }
  function later() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; sync(); }); }
  // ---------- on / off ----------
  var wasOn = false, opened = false;
  function apply() {
    var a = on(); if (a !== H.classList.contains('r191d')) H.classList.toggle('r191d', a);
    if (!a) { wasOn = false; return; } build();
    if (!wasOn) { wasOn = true; startUp(); } sync();
  }
  function startUp() {
    if (!opened) { opened = true; qaPanel.classList.add('open'); D.body.classList.add('qa-open'); qaPanel.setAttribute('aria-hidden', 'false'); }   // shown by the CSS; marked open like the real thing (nothing is saved)
    var i = 0; try { i = parseInt(localStorage.getItem('hub_r191_pg'), 10); } catch (e) {} if (!(i >= 0 && i < PG.length)) i = 0; if (i === 5) i = 0; setPage(i, 'l'); H.classList.remove('r191-log', 'r191-bd');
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
    sOk = false; if (!on() || e.touches.length !== 1 || mode() === 'log') return; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    if (sx < 18 || sx > (window.innerWidth || 390) - 4) return; if (e.target.closest && e.target.closest('input,textarea,select,.r128-recent,.qn-row,#r191Pop,.r191-names,.tt-ov,.r92-pop,.st-pop,.r128-sheet-ov,.qa-hours')) return; sOk = true;
  }, { passive: true });
  D.addEventListener('touchend', function (e) {
    if (!sOk) return; sOk = false; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 800 || Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var i = dx < 0 ? pg + 1 : pg - 1; if (i < 0 || i >= PG.length) return; hap(8); setPage(i, dx < 0 ? 'l' : 'r');
  }, { passive: true });
  // ---------- the Add glow + star burst ----------
  var prevL = window.__r126Launch;
  window.__r126Launch = function () {
    var r; try { r = typeof prevL === 'function' ? prevL.apply(this, arguments) : undefined; } catch (e) {}
    if (on()) { try { P.hubR191.burst(); } catch (e) {} var a = $('qaAdd'); if (a) { a.classList.remove('r191-fx'); void a.offsetWidth; a.classList.add('r191-fx'); setTimeout(function () { a.classList.remove('r191-fx'); }, 1500); } }
    return r;
  };
  // ---------- watchers (cheap: one frame-throttled observer on the panel, one slow check) ----------
  try { new MutationObserver(later).observe(qaPanel, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  ['change', 'input'].forEach(function (n) { if (qaPick) qaPick.addEventListener(n, later); });
  window.addEventListener('resize', function () { setTimeout(apply, 80); });
  window.__r191go = { page: setPage, log: goLog, add: goAdd, pages: PG.map(function (p) { return p[0]; }), mode: mode };
  apply(); setTimeout(apply, 400); setTimeout(apply, 1500); setInterval(function () { if (!D.hidden) apply(); }, 2000);
})();
