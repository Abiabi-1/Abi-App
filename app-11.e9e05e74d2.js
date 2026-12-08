// ===== Round 91: glow look helpers – the shared CSS goes into both embedded pages, glowing dots on nav tabs, press-and-hold ripple, scroll bar glow at the end of a list =====
(function () {
  'use strict';
  if (window.__r91) return; window.__r91 = true;
  var D = document, $ = function (i) { return D.getElementById(i); };
  function jg(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function today() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }

  // 22 + 25 on every document (hub + both pages)
  var CARDS = '.tk-card,.cm-card,.dl-card,.ld-card,.tc-card,.entry,.hour-block .section';
  function hook(doc) {
    if (!doc || doc.__r91 || !doc.body) return; doc.__r91 = 1;
    var src = $('hubR91');
    if (doc !== D && src && !doc.getElementById('r91Fr')) { var s = doc.createElement('style'); s.id = 'r91Fr'; s.textContent = src.textContent; (doc.head || doc.documentElement).appendChild(s); }
    // scroll bar glows once when the end is reached
    doc.addEventListener('scroll', function (e) {
      var el = e.target === doc ? doc.documentElement : e.target; if (!el || el.nodeType !== 1) return;
      var vEnd = el.scrollHeight > el.clientHeight + 4 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2, hEnd = el.scrollWidth > el.clientWidth + 4 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 2, at = vEnd || hEnd;
      if (at && !el.__r91e) { el.__r91e = 1; el.classList.add('r91-end'); setTimeout(function () { el.classList.remove('r91-end'); }, 900); } else if (!at) el.__r91e = 0;
    }, true);
    // press and hold a card: soft glow ripple (visual only – the existing long-press actions are untouched)
    var t = 0, x0 = 0, y0 = 0;
    function stop() { clearTimeout(t); t = 0; }
    doc.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || !e.target.closest || !e.target.closest(CARDS)) return; x0 = e.clientX; y0 = e.clientY; stop();
      t = setTimeout(function () { var r = doc.createElement('div'); r.className = 'r91-rip'; r.style.left = x0 + 'px'; r.style.top = y0 + 'px'; doc.body.appendChild(r); setTimeout(function () { r.remove(); }, 700); }, 450);
    }, true);
    doc.addEventListener('pointermove', function (e) { if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop(); }, true);
    ['pointerup', 'pointercancel', 'scroll'].forEach(function (n) { doc.addEventListener(n, stop, true); });
  }
  function sweep() { hook(D); ['fDay', 'fDeals'].forEach(function (id) { try { var f = $(id); if (f && f.contentDocument && f.contentDocument.body) hook(f.contentDocument); } catch (e) {} }); }
  ['fDay', 'fDeals'].forEach(function (id) { var f = $(id); if (f) f.addEventListener('load', function () { setTimeout(sweep, 80); setTimeout(sweep, 800); }); });
  sweep(); setTimeout(sweep, 1500); setInterval(sweep, 4000);

  // 24. glowing dot on a nav tab when something is overdue
  function overdue() {
    var t = today(), o = { tasks: 0, tickets: 0, dealboard: 0 };
    try { ((jg('followTasks_v1', {}) || {}).tasks || []).forEach(function (x) { if (x && !x.done && x.due && x.due < t) o.tasks++; }); } catch (e) {}
    try { ((jg('tickets_v1', {}) || {}).tickets || []).forEach(function (x) { if (x && !x.closed && x.due && x.due < t) o.tickets++; }); } catch (e) {}
    try { window.hubDeals.deals().list.forEach(function (d) { if (d.meta && d.meta.follow && d.meta.follow < t && ['Closed Won All', 'Closed Lost All', 'Churn'].indexOf(d.stage || '') < 0) o.dealboard++; }); } catch (e) {}
    return o;
  }
  function dots() {
    var o = overdue(); Array.prototype.forEach.call(D.querySelectorAll('.tab[data-t]'), function (b) {
      var n = o[b.getAttribute('data-t')] || 0, i = b.querySelector(':scope>.r91-dot');
      if (n && !i) { i = D.createElement('i'); i.className = 'r91-dot'; i.setAttribute('aria-hidden', 'true'); b.appendChild(i); } else if (!n && i) i.remove();
      if (i) i.title = n + ' overdue';
    });
  }
  setTimeout(dots, 2500); setInterval(dots, 15000); window.addEventListener('storage', function () { setTimeout(dots, 200); }); D.addEventListener('click', function () { setTimeout(dots, 500); }, true);
  window.hubR91 = { dots: dots, overdue: overdue, sweep: sweep };
})();
