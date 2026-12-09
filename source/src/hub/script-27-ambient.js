// ===== Blackout design: ambient glow layer, section entrance, pointer spotlight (visual only) =====
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var SECS = ['day', 'dashboard', 'analytics', 'reports', 'deals', 'dealboard', 'lost', 'tickets', 'crm', 'tasks'];
  var VIEW = { dashboard: 'dashView', analytics: 'analyticsView', reports: 'reportsView', dealboard: 'dealsView', lost: 'lostView', tickets: 'ticketsView', crm: 'crmView', tasks: 'tasksView' };
  var amb;
  function build() {
    if ($('hbAmb')) { amb = $('hbAmb'); return; }
    amb = document.createElement('div'); amb.id = 'hbAmb'; amb.setAttribute('aria-hidden', 'true');
    amb.innerHTML = SECS.map(function (s) { return '<div class="hb-a" data-s="' + s + '"></div>'; }).join('');
    document.body.insertBefore(amb, document.body.firstChild);
  }
  function show(cur) {
    if (!amb) return;
    Array.prototype.forEach.call(amb.children, function (c) { c.classList.toggle('on', c.getAttribute('data-s') === cur); });
    document.body.setAttribute('data-sec', cur);
    var v = $(VIEW[cur]);
    if (v && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) { v.classList.remove('hb-enter'); void v.offsetWidth; v.classList.add('hb-enter'); setTimeout(function () { v.classList.remove('hb-enter'); }, 900); }
  }
  function init() {
    build();
    var prev = window.hubShow;
    if (typeof prev === 'function') window.hubShow = function (w) { var r = prev.apply(this, arguments); try { show(window.current || w); } catch (e) {} return r; };
    show(window.current || 'day');
    var SEL = '.db-tile,.db-card,.an-c,.an-k,.ld-tile,.ld-card,.cm-pc,.cm-stat,.cm-card', raf = 0;
    document.addEventListener('pointermove', function (e) {
      if (raf || e.pointerType === 'touch') return;
      var t = e.target.closest && e.target.closest(SEL); if (!t) return;
      raf = requestAnimationFrame(function () { raf = 0; var r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    }, { passive: true });
  }
  build();
  window.addEventListener('load', function () { setTimeout(init, 900); });
})();
