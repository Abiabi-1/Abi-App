// ===== Round 11: floating blood-moon timer for every section except Day End (drag, hover-hide, remembered) =====
(function () {
  'use strict';
@@CORE@@
  var KP = 'hub_moon_pos', KH = 'hub_moon_hide';
  function lsg(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var el = document.createElement('div'); el.id = 'hbMoon'; el.setAttribute('aria-label', 'Shift timer'); el.innerHTML = '<canvas></canvas><div class="mn-c"><b class="mn-t">--:--:--</b><i class="mn-l">shift</i><span class="mn-s"></span></div><button type="button" class="mn-x" aria-label="Hide moon timer" title="Hide">×</button>';
  var tab = document.createElement('button'); tab.id = 'hbMoonTab'; tab.type = 'button'; tab.setAttribute('aria-label', 'Show moon timer'); tab.title = 'Show the shift moon (Alt+M)'; tab.innerHTML = '<span class="mt-i">☾</span><span class="mt-l">Moon</span>';
  document.body.appendChild(el); document.body.appendChild(tab);
  var cv = el.querySelector('canvas'), tt = el.querySelector('.mn-t'), ll = el.querySelector('.mn-l'), ss = el.querySelector('.mn-s');
  function hm(ms) { var d = new Date(ms), h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + (m < 10 ? '0' : '') + m + ap; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dur(s) { s = Math.abs(Math.floor(s)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60); }
  function tm(t) { var m = /^(\d\d):(\d\d)$/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  var lt = document.createElement('div'); lt.id = 'hbMoonLight'; document.body.appendChild(lt);
  var curF = 0, litT = null, still = Date.now();
  // night sky: after 5 s without moving, the page around the moon dims a little and stars appear (more as the moon fills)
  var nt = document.createElement('div'); nt.id = 'hbNight'; nt.setAttribute('aria-hidden', 'true'); document.body.appendChild(nt);
  var NS = [], nseed = 777, nr = function () { nseed = (nseed * 1664525 + 1013904223) % 4294967296; return nseed / 4294967296; };
  for (var q = 0; q < 300; q++) { var ns = document.createElement('i'), nz = nr() < 0.85 ? 1.3 + nr() * 1.2 : 2.4 + nr() * 1.6; ns.style.cssText = 'left:' + (nr() * 100).toFixed(2) + '%;top:' + (nr() * 100).toFixed(2) + '%;width:' + nz.toFixed(1) + 'px;height:' + nz.toFixed(1) + 'px;animation-delay:' + (nr() * 4).toFixed(2) + 's;animation-duration:' + (q % 4 === 0 ? 1.4 + nr() * 1.4 : 2.6 + nr() * 3).toFixed(1) + 's'; nt.appendChild(ns); NS.push({ el: ns, t: q < 45 ? 0 : nr() }); }
  function night(on) {
    var r = el.getBoundingClientRect(); nt.style.setProperty('--mx', (r.left + r.width / 2) + 'px'); nt.style.setProperty('--my', (r.top + r.height / 2) + 'px');
    NS.forEach(function (n) { n.el.classList.toggle('on', n.t <= 0.05 + 0.95 * curF); });
    nt.classList.toggle('on', !!on);
  }
  function light(on) { var r = el.getBoundingClientRect(); lt.style.setProperty('--mx', (r.left + r.width / 2) + 'px'); lt.style.setProperty('--my', (r.top + r.height / 2) + 'px'); lt.style.setProperty('--ml', on ? (0.08 + 0.92 * Math.pow(curF, 1.3)).toFixed(3) : 0); }
  function shift() {
    var d = null; try { var days = readDays(), n0 = new Date(), k = n0.getFullYear() + '-' + pad(n0.getMonth() + 1) + '-' + pad(n0.getDate()); d = days[k]; if (!d) { var ks = Object.keys(days).sort(); d = days[ks[ks.length - 1]]; } } catch (e) {}
    var a = tm(d && d.shiftStart), b = tm(d && d.shiftEnd); if (a == null) a = 540; if (b == null) b = 1020; if (b <= a) b = a + 60; return [a, b];
  }
  function tick() {
    var cur = window.current || 'day', hid = lsg(KH) === true, show = cur !== 'day' || document.documentElement.classList.contains('hr-lock') || document.body.classList.contains('wf-open');   // full screens opened over Day End still get the moon + night sky
    el.classList.toggle('show', show && !hid); tab.classList.toggle('show', show && hid);
    if (!show || hid) { light(false); night(false); return; }
    var sh = shift(), now = new Date(), sec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds(), s0 = sh[0] * 60, s1 = sh[1] * 60, f, over = false;
    if (sec < s0) { f = 0; tt.textContent = dur(s0 - sec); ll.textContent = 'to start'; }
    else if (sec < s1) { f = (sec - s0) / (s1 - s0); tt.textContent = dur(s1 - sec); ll.textContent = 'left'; }
    else { f = 1; over = true; tt.textContent = '+' + dur(sec - s1); ll.textContent = 'overtime'; }
    var ck = window.__hrChip || {}, cs = ck.state === 'work' || ck.state === 'break' ? ck.state : '';   // clocked in / on break: the moon shows the live HR clock
    var sm = ''; if (cs) { try { var lb = window.hubHR.lastBy(window.hubHR.today()); sm = cs === 'break' ? 'on break' + (lb.bs ? ' · ' + hm(lb.bs.at) : '') : 'in · ' + (lb.in ? hm(lb.in.at) : ''); } catch (e) { sm = cs === 'break' ? 'on break' : 'clocked in'; } }
    ss.textContent = sm;   // big number = time left in the shift; the small line says clocked in (with the time) / on break
    if (cs) el.setAttribute('data-clk', cs); else el.removeAttribute('data-clk');
    el.classList.toggle('over', over); el.title = moonPhaseName(f) + ' · ' + Math.round(f * 100) + '% of shift';
    moonDraw(cv, f, over, true); curF = f; light(true); night(Date.now() - still >= 5000 && !el.classList.contains('drag') && (!window.matchMedia || !matchMedia('(prefers-reduced-motion:reduce)').matches || matchMedia('(pointer:coarse)').matches));
  }
  el.querySelector('.mn-x').addEventListener('click', function (e) { e.stopPropagation(); lss(KH, true); tick(); });
  tab.addEventListener('click', function () { lss(KH, false); tick(); });
  var pos = lsg(KP); if (pos && typeof pos.x === 'number') place(pos.x, pos.y, true);
  function place(x, y, moved) {
    var w = el.offsetWidth || 118, h = el.offsetHeight || 118; x = Math.max(4, Math.min(window.innerWidth - w - 4, x)); y = Math.max(4, Math.min(window.innerHeight - h - 4, y));
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.bottom = 'auto'; if (moved) { el.classList.add('moved'); still = Date.now(); nt.classList.remove('on'); } light(el.classList.contains('show'));
  }
  var sx, sy, ox, oy, dr = false;
  el.addEventListener('pointerdown', function (e) { if (e.target.closest('.mn-x')) return; dr = true; sx = e.clientX; sy = e.clientY; var r = el.getBoundingClientRect(); ox = r.left; oy = r.top; el.classList.add('drag'); try { el.setPointerCapture(e.pointerId); } catch (er) {} });
  el.addEventListener('pointermove', function (e) { if (!dr) return; place(ox + e.clientX - sx, oy + e.clientY - sy, true); });
  function end(e) { if (!dr) return; dr = false; el.classList.remove('drag'); var r = el.getBoundingClientRect(); lss(KP, { x: r.left, y: r.top }); }
  // Round 34: a real double tap / double click on the moon hides it (the X is gone on touch screens); the ☾ tab brings it back
  var lastTap = 0, lx = 0, ly = 0;
  el.addEventListener('pointerup', function (e) { if (e.target.closest('.mn-x')) return; var moved = Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8, now = Date.now(); if (moved) { lastTap = 0; return; } if (now - lastTap < 380 && Math.abs(e.clientX - lx) < 24 && Math.abs(e.clientY - ly) < 24) { lastTap = 0; lss(KH, true); tick(); try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) {} } else { lastTap = now; lx = e.clientX; ly = e.clientY; } });
  el.addEventListener('dblclick', function (e) { if (e.target.closest('.mn-x')) return; lss(KH, true); tick(); });
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  window.addEventListener('resize', function () { var p = lsg(KP); if (p) place(p.x, p.y, true); });
  // Round 56: the moon can always be found again – the restore tab is clearly visible, Alt+M toggles the moon, the position is re-fitted whenever the window is resized / restored / focused, and window.hubMoon gives other code the same switch
  function refit() { var p = lsg(KP); if (p && typeof p.x === 'number') place(p.x, p.y, true); }
  window.addEventListener('focus', refit); document.addEventListener('visibilitychange', function () { if (!document.hidden) refit(); }); setTimeout(refit, 800);
  document.addEventListener('keydown', function (e) { if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'm' || e.key === 'M' || e.code === 'KeyM')) { e.preventDefault(); lss(KH, lsg(KH) !== true); tick(); } });
  window.hubMoon = { hidden: function () { return lsg(KH) === true; }, show: function () { lss(KH, false); tick(); }, hide: function () { lss(KH, true); tick(); }, reset: function () { try { localStorage.removeItem(KP); } catch (e) {} el.style.left = ''; el.style.top = ''; el.style.bottom = ''; el.classList.remove('moved'); lss(KH, false); tick(); } };
  setInterval(tick, 1000); setTimeout(tick, 300);
  var hs = window.hubShow; if (typeof hs === 'function') { window.hubShow = function () { var r = hs.apply(this, arguments); setTimeout(tick, 30); return r; }; }
})();
