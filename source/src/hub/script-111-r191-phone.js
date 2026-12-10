// ===== Round 191: phone remake shell – night sky, moon header (phase = shift, clock pill, clock pop-up), faint menu button, seamless bottom bar =====
// Phone only (<= 820 px). Class html.r191 turns it on; hubR191.set(false) (or ?r191=0) brings the old phone look back. Nothing else is changed.
(function () {
  'use strict';
  if (window.hubR191) return;
  var D = document, H = D.documentElement, KEY = 'hub_r191_on';
  function mq() { try { return matchMedia('(max-width:820px)').matches; } catch (e) { return false; } }
  try { var qs = /[?&]r191=([01])/.exec(location.search); if (qs) localStorage.setItem(KEY, qs[1]); } catch (e) {}
  function wanted() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function on() { return mq() && wanted(); }
  var $ = function (i) { return D.getElementById(i); };
  function el(t, c, h) { var n = D.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function hap(p) { try { if (window.hubHaptic) window.hubHaptic(p); } catch (e) {} }
  function still() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  var SRC = '@@MOONSRC@@', HM = 150, built = false, sky = null, moonBtn = null, cv = null, pill = null, menuBtn = null, lf = null, srBtn = null, secT = null, secN = '';
  // ---------- sky: ~48 stars, opacity-only animation (cheap) ----------
  function buildSky() {
    if (sky) return; sky = el('div'); sky.id = 'r191Sky'; sky.setAttribute('aria-hidden', 'true');
    var seed = 191191, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, h = '';
    for (var i = 0; i < 120; i++) {
      var big = rnd() < 0.14, s = big ? 2.4 + rnd() * 1.4 : 1 + rnd() * 1.3, acc = rnd() < 0.42;
      h += '<i class="' + (big ? 'b ' : '') + (acc ? 'a' : '') + '" style="left:' + (rnd() * 100).toFixed(2) + '%;top:' + (rnd() * 100).toFixed(2) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;animation-duration:' + (3 + rnd() * 6).toFixed(1) + 's;animation-delay:-' + (rnd() * 8).toFixed(1) + 's"></i>';
    }
    sky.innerHTML = h; D.body.insertBefore(sky, D.body.firstChild);
  }
  // ---------- moon (same artwork + lighting rule as the desktop Day End moon, cut off by the top edge) ----------
  var img = null, imgSrc = '', imgOk = false, lastF = -1, lastPal = '', lastW = 0;
  function pcol(i, j, m, fb) { var P = window.__palRGB; if (!P) return fb; var a = P[i], b = P[j]; return [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * m); }).join(','); }
  function loadImg(cb) {
    var want = window.__moonURL || SRC; if (!want || want.indexOf('@@') === 0) return;
    if (img && imgSrc === want) { if (imgOk) cb(img); else img.__q.push(cb); return; }
    var im = img = new Image(); imgSrc = want; imgOk = false; im.__q = [cb]; im.onload = function () { if (img !== im) return; imgOk = true; im.__q.splice(0).forEach(function (f) { f(im); }); }; im.src = want;
  }
  function geo() { var W = H.clientWidth || 390, R = Math.round(W * 0.74), top = parseFloat(getComputedStyle(H).getPropertyValue('--r191-safe')) || 0; return { W: W, R: R, hm: HM + top }; }
  function draw(f) {
    if (!cv) return; var g = geo(), dpr = Math.min(2.5, window.devicePixelRatio || 1), ch = g.hm;
    cv.style.width = g.W + 'px'; cv.style.height = ch + 'px'; var w = Math.round(g.W * dpr), h = Math.round(ch * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    loadImg(function (im) {
      var x = cv.getContext('2d'), R = g.R * dpr, cx = w / 2, cy = g.hm * dpr - R; f = Math.max(0, Math.min(1, f)); var sh = Math.pow(f, 1.4);
      x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
      var cH = pcol(3, 1, 0.45, '176,16,36'), cB = pcol(1, 2, 0.38, '236,52,64'), out = 54 * dpr, gh = x.createRadialGradient(cx, cy, R * 0.98, cx, cy, R + out), gb = x.createRadialGradient(cx, cy, R * 0.98, cx, cy, R + out);
      for (var k = 0; k <= 12; k++) { var t = k / 12, e = Math.pow(1 - t, 2); gh.addColorStop(t, 'rgba(' + cH + ',' + ((0.06 + 0.26 * sh) * e).toFixed(4) + ')'); gb.addColorStop(t, 'rgba(' + cB + ',' + ((0.1 + 0.4 * sh) * Math.exp(-4 * t * t) * e).toFixed(4) + ')'); }
      x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip(); x.fillStyle = gh; x.fillRect(0, 0, w, h); x.fillStyle = gb; x.fillRect(0, 0, w, h); x.restore(); x.globalCompositeOperation = 'source-over';
      x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip(); x.drawImage(im, cx - R, cy - R, 2 * R, 2 * R);
      var lb = x.createRadialGradient(cx - R * 0.12, cy - R * 0.1, R * 0.35, cx, cy, R * 1.02); lb.addColorStop(0, 'rgba(0,0,0,0)'); lb.addColorStop(0.72, 'rgba(10,0,2,0.18)'); lb.addColorStop(1, 'rgba(8,0,2,0.78)'); x.fillStyle = lb; x.fillRect(0, 0, w, h);
      if (f < 0.995) { var a0 = R * Math.abs(1 - 2 * f), N = 7, fe = R * 0.07; for (var i = 0; i < N; i++) { var a = Math.max(0.01, a0 + (i - (N - 1) / 2) * fe / (N / 2)); x.beginPath(); x.moveTo(cx, cy - R); x.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, true); x.ellipse(cx, cy, a, R, 0, Math.PI / 2, -Math.PI / 2, f >= 0.5 ? false : true); x.closePath(); x.fillStyle = 'rgba(2,0,1,' + (0.93 / N * 1.9) + ')'; x.fill(); } }
      x.restore();
    });
  }
  // how full the moon is: today's shift in Day End (start → end), like the desktop moon
  function shift() {
    try { var fw = $('fDay').contentWindow, s = fw.eval('[state.shiftStart,state.shiftEnd,state.date,todayKey()]'); return s; } catch (e) { return null; }
  }
  function mins(t) { var m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : 0; }
  function phase() {
    if (typeof window.__r191Phase === 'number') return window.__r191Phase;   // (test / preview: force a phase)
    var s = shift(), a = s ? mins(s[0]) : 540, b = s ? mins(s[1]) : 1020; if (b <= a) b = a + 60;
    var n = new Date(), m = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60; if (m < a) return 0; if (m >= b) return 1; return (m - a) / (b - a);
  }
  var lastT = 0, lastURL = '';
  function redraw(force) {
    var pal = getComputedStyle(H).getPropertyValue('--accent-rgb'), url = window.__moonURL || '', w = H.clientWidth, now = Date.now(), pc = pal !== lastPal || url !== lastURL || w !== lastW;
    if (!force && !pc && now - lastT < 15000) return;   // palette / width change = at once, the shift phase = every 15 s
    var f = phase(); if (!force && !pc && Math.abs(f - lastF) < 0.003) { lastT = now; return; }
    lastF = f; lastPal = pal; lastURL = url; lastW = w; lastT = now; draw(f); H.style.setProperty('--r191p', f.toFixed(3));
  }
  // ---------- clock pill ----------
  var lastTxt = '', lastSt = '';
  function pillTick() {
    if (!pill) return; var c = null; try { c = window.hubHR && window.hubHR.chip(); } catch (e) {} c = c || { text: 'Clock in', state: 'out' };
    var t = c.text || 'Clock in', st = c.state || 'out'; if (t !== lastTxt) { lastTxt = t; pill.querySelector('b').textContent = t; } if (st !== lastSt) { lastSt = st; moonBtn.setAttribute('data-clk', st); }
    leftTick();
  }
  // ---------- time left (read from the Day End moon text) ----------
  var lfT = '', lfL = '';
  function leftTick() {
    if (!lf) return; var t = '--:--:--', l = 'standby';
    try { var d = $('fDay').contentDocument, a = d.getElementById('countdownTime'), b = d.getElementById('countdownLabel'); if (a) t = a.textContent.trim() || t; if (b) l = b.textContent.trim() || l; } catch (e) {}
    if (t !== lfT) { lfT = t; lf.firstChild.textContent = t; } if (l !== lfL) { lfL = l; lf.lastChild.textContent = l; }
  }
  function secTick() {
    if (!secT) return; var t = null; try { t = D.querySelector('#tabScroll .tab.active, #bar .tab.active'); } catch (e) {} var n = '';
    if (t) { var k = t.getAttribute('data-t'); n = k === 'dealboard' ? 'Deals' : (t.textContent || '').replace(/\s*\d+\s*$/, '').trim(); }
    if (n !== secN) { secN = n; secT.textContent = n; }
  }
  // ---------- build the shell ----------
  function build() {
    if (built) return; built = true; buildSky();
    moonBtn = el('button', 'r191-moon'); moonBtn.id = 'r191Moon'; moonBtn.type = 'button'; moonBtn.setAttribute('aria-label', 'Time clock');
    cv = el('canvas'); cv.id = 'r191MoonCv'; pill = el('span', 'r191-pill', '<i></i><b>Clock in</b>'); lf = el('span', 'r191-left', '<b>--:--:--</b><small>standby</small>'); moonBtn.appendChild(cv); moonBtn.appendChild(lf); moonBtn.appendChild(pill);
    moonBtn.addEventListener('click', function () { hap(8); openClock(); });
    D.body.appendChild(moonBtn);
    menuBtn = el('button', 'r191-menu', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>'); menuBtn.id = 'r191Menu'; menuBtn.type = 'button'; menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.addEventListener('click', function () { hap(6); try { window.hubNav.open(); } catch (e) { var b = $('navBtn'); if (b) b.click(); } });
    D.body.appendChild(menuBtn);
    srBtn = el('button', 'r191-search', '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'); srBtn.id = 'r191Search'; srBtn.type = 'button'; srBtn.setAttribute('aria-label', 'Search');
    srBtn.addEventListener('click', function () { hap(6); try { window.hubSearch.open(); } catch (e) {} });
    D.body.appendChild(srBtn);
    secT = el('div', 'r191-sec'); secT.id = 'r191Sec'; secT.setAttribute('aria-hidden', 'true'); D.body.appendChild(secT);
    redraw(true); pillTick(); leftTick();
  }
  // ---------- clock pop-up (glass): clock in / break / back / clock out + the day's times, all editable ----------
  var ov = null, addKind = 'in', LB = { in: 'Clock in', bs: 'Break start', be: 'Break end', out: 'Clock out' };
  function hr() { return window.hubHR; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(ms) { var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function msOf(key, t) { var p = String(t || '').split(':'), d = new Date(key + 'T00:00:00'); d.setHours(+p[0] || 0, +p[1] || 0, 0, 0); return d.getTime(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shiftNow() { try { var d = $('fDay').contentDocument; return [d.getElementById('shiftStart').value || '09:00', d.getElementById('shiftEnd').value || '17:00']; } catch (e) { return ['09:00', '17:00']; } }
  function setShift(w, v) { if (!/^\d\d:\d\d$/.test(v)) return; try { var d = $('fDay').contentDocument, i = d.getElementById(w); if (!i) return; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} setTimeout(function () { leftTick(); redraw(true); }, 150); }
  function sheetHtml() {
    var Hh = hr(); if (!Hh) return '<div class="r191-sh-t">Clock is not ready yet</div>';
    var st = Hh.status(), k = st.key, S = Hh.state(), ps = (S.punches[k] || []).slice().sort(function (a, b) { return a.at - b.at; }), c = Hh.chip();
    var h = '<i class="r191-grip"></i><div class="r191-sh-h"><div><small>' + (st.state === 'out' ? 'Clocked out' : st.state === 'break' ? 'On break' : 'Clocked in') + '</small><b id="r191Big">' + esc(c.text || '') + '</b></div><button type="button" class="r191-x" data-r="x" aria-label="Close">✕</button></div>';
    h += '<div class="r191-acts">';
    if (st.state === 'out') h += '<button type="button" class="r191-b main" data-r="in">Clock in</button>';
    else if (st.state === 'work') h += '<button type="button" class="r191-b" data-r="bs" data-bt="meal">Meal break</button><button type="button" class="r191-b" data-r="bs" data-bt="prayer">Prayer break</button><button type="button" class="r191-b main" data-r="out">Clock out</button>';
    else h += '<button type="button" class="r191-b main" data-r="be">End break</button><button type="button" class="r191-b" data-r="out">Clock out</button>';
    var sh = shiftNow(); h += '</div><div class="r191-lb">Shift for the day</div><div class="r191-shift"><label>Start<input type="time" data-r="shift" data-w="shiftStart" value="' + esc(sh[0]) + '" aria-label="Shift start"></label><label>End<input type="time" data-r="shift" data-w="shiftEnd" value="' + esc(sh[1]) + '" aria-label="Shift end"></label></div><div class="r191-lb">Times for ' + esc(k) + ' · tap a time to change it</div><div class="r191-times">';
    if (!ps.length) h += '<div class="r191-none">No times yet</div>';
    ps.forEach(function (p) { h += '<div class="r191-t" data-id="' + esc(p.id) + '"><span>' + (LB[p.k] || p.k) + (p.bt ? ' · ' + esc(p.bt) : '') + '</span><input type="time" value="' + hhmm(p.at) + '" data-r="edit" data-id="' + esc(p.id) + '" aria-label="' + (LB[p.k] || p.k) + ' time"><button type="button" class="r191-d" data-r="del" data-id="' + esc(p.id) + '" aria-label="Delete (tap twice)">✕</button></div>'; });
    h += '</div><div class="r191-lb">Add a time</div><div class="r191-kinds">' + ['in', 'bs', 'be', 'out'].map(function (k) { return '<button type="button" data-r="kind" data-k="' + k + '" class="' + (k === addKind ? 'on' : '') + '">' + LB[k] + '</button>'; }).join('') + '</div><div class="r191-add"><input type="time" data-r="addt" value="' + hhmm(Date.now()) + '" aria-label="Time"><button type="button" class="r191-b main" data-r="add">Add ' + LB[addKind].toLowerCase() + '</button></div>';
    return h + '<div class="r191-msg" id="r191Msg" aria-live="polite"></div>';
  }
  function drawSheet() { if (!ov) return; var s = ov.firstChild, ae = D.activeElement; if (ae && s.contains(ae) && ae.tagName === 'INPUT') return; s.innerHTML = sheetHtml(); }
  function closeClock() { if (!ov) return; ov.classList.remove('in'); var o = ov; ov = null; setTimeout(function () { o.remove(); }, 200); }
  var armed = null, armT = 0;
  function openClock() {
    if (ov) return closeClock(); ov = el('div', 'r191-ov'); ov.id = 'r191Clk'; ov.innerHTML = '<div class="r191-sheet" role="dialog" aria-label="Time clock"></div>'; D.body.appendChild(ov); drawSheet(); requestAnimationFrame(function () { if (ov) ov.classList.add('in'); });
    ov.addEventListener('click', function (e) {
      if (e.target === ov) return closeClock(); var b = e.target.closest('[data-r]'); if (!b) return; var r = b.getAttribute('data-r'), Hh = hr(), msg = $('r191Msg');
      if (r === 'x') return closeClock();
      if (r === 'in' || r === 'out' || r === 'be') { Hh.act(r); hap(10); drawSheet(); pillTick(); return; }
      if (r === 'bs') { Hh.act('bs', { bt: b.getAttribute('data-bt') }); hap(10); drawSheet(); pillTick(); return; }
      if (r === 'del') { var id = b.getAttribute('data-id'); if (armed === b) { clearTimeout(armT); armed = null; Hh.delQuick(Hh.status().key, id); drawSheet(); pillTick(); hap(10); } else { if (armed) armed.classList.remove('arm'); armed = b; b.classList.add('arm'); armT = setTimeout(function () { if (armed) armed.classList.remove('arm'); armed = null; }, 2200); if (msg) msg.textContent = 'Tap ✕ again to delete this time'; } return; }
      if (r === 'kind') { addKind = b.getAttribute('data-k'); ov.firstChild.innerHTML = sheetHtml(); return; }
      if (r === 'add') { var k = addKind, t = ov.querySelector('[data-r=addt]').value, key = Hh.status().key, ms = msOf(key === Hh.today() || Hh.status().state !== 'out' ? key : Hh.today(), t); var p = Hh.actAt(k, ms, { why: 'Added on phone' }); if (p) { hap(10); ov.firstChild.innerHTML = sheetHtml(); pillTick(); } return; }
    });
    ov.addEventListener('change', function (e) { var i = e.target; if (i.getAttribute && i.getAttribute('data-r') === 'shift') { setShift(i.getAttribute('data-w'), i.value); return; } if (i.getAttribute && i.getAttribute('data-r') === 'edit') { var Hh = hr(), k = Hh.status().key, ok = Hh.adjust(k, i.getAttribute('data-id'), msOf(k, i.value), 'Edited on phone'); setTimeout(function () { if (ov) ov.firstChild.innerHTML = sheetHtml(); pillTick(); }, 60); hap(ok ? 10 : 12); } });
    var y0 = 0; ov.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); ov.addEventListener('touchend', function (e) { var s = ov && ov.firstChild; if (!s) return; var dy = e.changedTouches[0].clientY - y0, r = s.getBoundingClientRect(); if (dy > 90 && y0 - r.top < 70) closeClock(); }, { passive: true });
  }
  try { if (window.hubHR && window.hubHR.on) window.hubHR.on(function () { if (ov) drawSheet(); pillTick(); }); else setTimeout(function () { try { window.hubHR.on(function () { if (ov) drawSheet(); pillTick(); }); } catch (e) {} }, 3000); } catch (e) {}
  // ---------- twinkle burst after an Add (stars + moon pulse), ~2.4 s ----------
  var bT = 0;
  function burst() {
    if (!on() || still()) return; H.classList.add('r191-burst'); clearTimeout(bT); bT = setTimeout(function () { H.classList.remove('r191-burst'); }, 2400);
  }
  // ---------- state ----------
  function inDay() { try { var f = $('fDay'); return !!f && f.style.display !== 'none' && !f.classList.contains('qa-sheet') && !H.classList.contains('qa-only'); } catch (e) { return true; } }
  function mark() {
    var w = on(), a = w && inDay(); H.classList.toggle('r191w', w); if (w) build(); secTick(); H.classList.toggle('r191', a); if (w && !a) { try { var q = D.createElement('div'); q.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; D.body.appendChild(q); H.style.setProperty('--r191-safe', q.getBoundingClientRect().height + 'px'); q.remove(); } catch (e) {} } if (a) { build(); var sa = 0; try { var p = D.createElement('div'); p.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; D.body.appendChild(p); sa = p.getBoundingClientRect().height; p.remove(); } catch (e) {} H.style.setProperty('--r191-safe', sa + 'px'); H.style.setProperty('--r191-top', (HM + sa) + 'px'); redraw(true); }
    try { var f = $('fDay'); if (f && f.contentDocument && f.contentDocument.documentElement) f.contentDocument.documentElement.classList.toggle('r191d', a); } catch (e) {}
  }
  window.addEventListener('resize', function () { clearTimeout(mark.t); mark.t = setTimeout(mark, 120); });
  try { var fdE = $('fDay'); if (fdE) new MutationObserver(function () { clearTimeout(mark.t2); mark.t2 = setTimeout(mark, 30); }).observe(fdE, { attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
  // no old-style pop-up: Quick Add always means the Day End Tasks page on the phone
  (function () { var tries = 0, t = setInterval(function () { if (++tries > 40) clearInterval(t); var o = window.hubOpenDayQA; if (!o || o.__r191) return; clearInterval(t); var w = function () { if (!on() || window.innerWidth > 820) return o.apply(this, arguments); try { window.hubShow('day'); } catch (e) {} mark(); setTimeout(function () { try { $('fDay').contentWindow.__r191go.add(); } catch (e) {} }, 60); }; w.__r191 = 1; window.hubOpenDayQA = w; }, 250); })();
  window.hubR191 = { on: on, set: function (v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} mark(); }, burst: burst, phase: phase, redraw: function () { redraw(true); }, openClock: openClock };
  mark();
  // slow loop: pill text every second, moon every 20 s (only while the page is visible)
  var tk = 0; setInterval(function () { if (D.hidden || !H.classList.contains('r191')) return; pillTick(); secTick(); if (++tk % 2 === 0) redraw(false); }, 1000);
  setTimeout(function () { mark(); redraw(true); }, 2500); setTimeout(function () { redraw(true); }, 6000);
  D.addEventListener('visibilitychange', function () { if (!D.hidden) { pillTick(); redraw(false); } });

  // R197: error log for the phone. Five quick taps on the section title show the last errors + a few measurements; "Copy" puts them on the clipboard (no deal names, no contact data).
  (function () {
    var E = []; function add(m) { try { E.push(new Date().toISOString().slice(11, 19) + ' ' + String(m).slice(0, 220)); if (E.length > 25) E.shift(); } catch (e) {} }
    window.addEventListener('error', function (e) { add((e.message || 'error') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)); });
    window.addEventListener('unhandledrejection', function (e) { add('promise: ' + ((e.reason && (e.reason.message || e.reason)) || '')); });
    function report() {
      var L = [], g = function (id) { var x = D.getElementById(id); if (!x) return id + ': none'; var r = x.getBoundingClientRect(), c = getComputedStyle(x); return id + ': ' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' d=' + c.display + ' v=' + c.visibility + ' o=' + c.opacity + ' text=' + (x.innerText || '').length; };
      L.push('Report ' + new Date().toISOString()); L.push('UA ' + navigator.userAgent); L.push('screen ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio);
      L.push('html class: ' + H.className); L.push('safe: ' + H.style.getPropertyValue('--r191-safe') + ' current: ' + window.current);
      ['frames', 'analyticsView', 'anIns', 'tasksView', 'dealsView', 'r191Sec', 'r191Sky', 'r191Moon', 'cloudLogin'].forEach(function (i) { L.push(g(i)); });
      try { L.push('deals: ' + window.hubDeals.deals().list.length); } catch (e) { L.push('deals: error ' + e.message); }
      L.push('errors (' + E.length + '):'); E.forEach(function (x) { L.push(x); }); return L.join('\n');
    }
    function show() {
      var o = D.createElement('div'); o.id = 'r197Rep'; o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;color:#ddd;padding:16px;overflow:auto;font:12px/1.4 monospace;white-space:pre-wrap';
      var t = report(), b = D.createElement('button'), c = D.createElement('button'); b.textContent = 'Copy'; c.textContent = 'Close';
      [b, c].forEach(function (x) { x.style.cssText = 'margin:0 8px 12px 0;padding:10px 18px;font:600 14px sans-serif;background:#222;color:#fff;border:0;border-radius:10px'; });
      b.onclick = function () { try { navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select the text and copy'; }); } catch (e) { b.textContent = 'Select the text and copy'; } };
      c.onclick = function () { o.remove(); }; o.appendChild(b); o.appendChild(c); o.appendChild(D.createTextNode('\n' + t)); D.body.appendChild(o);
    }
    var n = 0, tm = 0; D.addEventListener('click', function (e) { var s = e.target && e.target.closest && e.target.closest('#r191Sec'); if (!s) return; n++; clearTimeout(tm); tm = setTimeout(function () { n = 0; }, 1500); if (n >= 5) { n = 0; show(); } }, true);
    window.hubR197 = { report: report, show: show };
  })();
})();
