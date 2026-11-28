
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var IDS = { day: 'fDay', deals: 'fDeals', crm: 'crmView', tasks: 'tasksView' }, ORDER = ['day', 'deals', 'crm', 'tasks'];
  var EASE = 'cubic-bezier(.22,1,.36,1)', reduce = false, pend = null;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // ----- sliding pill behind the active tab -----
  var bar = $('bar'), ind = $('tabInd');
  function placeInd(instant) {
    try {
      var a = bar && bar.querySelector('.tab.active'); if (!a || !ind) return;
      if (instant) ind.style.transition = 'none';
      ind.style.width = a.offsetWidth + 'px'; ind.style.height = a.offsetHeight + 'px';
      ind.style.transform = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)';
      if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
      bar.classList.add('ind-on');
    } catch (e) {}
  }

  // Round 30: the pill follows the tab when its count grows (9 → 10 → 100) so the number never leaks out of it
  try {
    var ro = new ResizeObserver(function () { placeInd(true); });
    var obsAll = function () { if (bar) bar.querySelectorAll('.tab').forEach(function (t) { ro.observe(t); }); };
    obsAll(); if (bar) { new MutationObserver(function () { obsAll(); placeInd(true); }).observe(bar, { childList: true, subtree: true, characterData: true }); window.addEventListener('resize', function () { placeInd(true); }); }
  } catch (e) {}

  // ----- helpers -----
  function panels() { return ORDER.map(function (k) { return $(IDS[k]); }).filter(Boolean); }
  function visible() {
    var l = panels();
    for (var i = 0; i < l.length; i++) { if (getComputedStyle(l[i]).display !== 'none') return l[i]; }
    return null;
  }
  function keyOf(el) { for (var k in IDS) { if (IDS[k] === el.id) return k; } return 'day'; }
  function settle() {
    if (!pend) return; var p = pend; pend = null;
    p.anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    [p.from, p.to].forEach(function (el) { el.style.zIndex = ''; el.style.pointerEvents = ''; });
    p.from.style.display = 'none';
  }
  function transition(from, to) {
    if (reduce || !from || !to || from === to || !to.animate) return;
    var dir = ORDER.indexOf(keyOf(to)) >= ORDER.indexOf(keyOf(from)) ? 1 : -1;
    // keep the old panel on screen underneath while the new one fades and slides in
    from.style.display = from.tagName === 'IFRAME' ? '' : 'block';
    from.style.zIndex = '1'; from.style.pointerEvents = 'none'; to.style.zIndex = '2';
    var anims = [];
    var inn = to.animate([{ opacity: 0, transform: 'translateX(' + (dir * 36) + 'px) scale(.992)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE, fill: 'backwards' });
    anims.push(inn);
    anims.push(from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-dir * 36) + 'px) scale(.992)' }], { duration: 300, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }));
    // the page's own blocks rise in one after another
    var kids = [];
    if (to.id === 'crmView') kids = Array.prototype.slice.call(to.querySelectorAll('.dv-head, #crmMain > *'));
    else if (to.id === 'tasksView') kids = Array.prototype.slice.call(to.querySelectorAll('.tk-wrap > *'));
    kids.slice(0, 8).forEach(function (k, i) {
      anims.push(k.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 80 + i * 55, easing: EASE, fill: 'backwards' }));
    });
    var token = pend = { from: from, to: to, anims: anims };
    inn.onfinish = function () { if (pend === token) settle(); };
  }

  function setup() {
    // header for Customers (Tasks gets its logo from CSS)
    var cv = $('crmView');
    if (cv && !cv.querySelector('.dv-head')) {
      var h = document.createElement('div'); h.className = 'dv-head';
      h.innerHTML = '<div class="dv-logo crm"></div><div><div class="dv-title">Contacts</div><div class="dv-sub">Contacts · Deals · Activities · Notes · Tasks</div></div>';
      cv.insertBefore(h, cv.firstChild);
    }
    if (bar && !ind) { ind = document.createElement('span'); ind.id = 'tabInd'; ind.setAttribute('aria-hidden', 'true'); bar.insertBefore(ind, bar.firstChild); }
    var base = window.hubShow;
    if (typeof base === 'function') {
      window.hubShow = function () {
        settle();
        var from = visible(), r;
        try { r = base.apply(this, arguments); } finally {
          try { transition(from, visible()); } catch (e) { settle(); }
          placeInd();
        }
        return r;
      };
    }
    placeInd(true);
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeInd(true); }); } catch (e) {}
    window.addEventListener('resize', function () { placeInd(true); });
    window.addEventListener('load', function () { placeInd(true); });
    try { var ro = new ResizeObserver(function () { placeInd(true); }); ro.observe(bar); Array.prototype.forEach.call(bar.querySelectorAll('.tab'), function (t) { ro.observe(t); }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
