// ===== Round 30: invisible hover scroll buttons for every horizontal bar (press = next section, hold = jump to the end) =====
(function () {
  'use strict';
  if (window.__hScrollBtns) return; window.__hScrollBtns = true;
  var R = document.createElement('button'), L = document.createElement('button'), cur = null, hideT = 0, holdT = 0, held = false, dir = 1;
  R.type = L.type = 'button'; R.className = L.className = 'hs-b'; R.id = 'hsR'; L.id = 'hsL';
  R.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  L.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  R.title = 'Next section (hold to jump to the end)'; L.title = 'Previous section (hold to jump to the start)'; R.setAttribute('aria-label', R.title); L.setAttribute('aria-label', L.title);
  var st = document.createElement('style'); st.id = 'hsStyle';
  st.textContent = '.hs-b{position:fixed;z-index:2147483600;display:none;width:26px;height:26px;padding:0;border-radius:50%;border:1px solid rgba(var(--accent-rgb,225,42,57),.5);background:#000;color:var(--accent2,#fe5968);cursor:pointer;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,.55);opacity:.92}' +
    '.hs-b.show{display:inline-flex}.hs-b:hover,.hs-b.hold{color:var(--on-t,#fff);background:linear-gradient(135deg,var(--btn1,#e12a39),var(--btn2,#8a1520));border-color:transparent}.hs-b.hold{transform:scale(1.12)}' +
    'html[data-theme=light] .hs-b{background:#fff}@media (hover:none){.hs-b{display:none!important}}@media print{.hs-b{display:none!important}}';
  (document.head || document.documentElement).appendChild(st);
  function body() { return document.body || document.documentElement; }
  function ok(el) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (el.scrollWidth <= el.clientWidth + 6 || el.clientWidth < 80) return false;
    var cs = getComputedStyle(el); if (cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') return false;
    if (/^(TEXTAREA|INPUT|SELECT|TABLE|TBODY|PRE|CODE)$/.test(el.tagName) || el.isContentEditable) return false;
    if (el.closest('.hr-tw, .tc-tbl, table, pre, .tp-cal')) { return el.matches('[data-hscroll]'); }
    var kids = el.children.length; return kids >= 3 || el.matches('[data-hscroll]');
  }
  function bar(t) { var el = t && t.closest ? t : null; while (el && el !== document.documentElement) { if (ok(el)) return el; el = el.parentElement; } return null; }
  function place() {
    if (!cur || !document.documentElement.contains(cur)) return hide();
    var r = cur.getBoundingClientRect(), vh = window.innerHeight, y = Math.max(2, Math.min(vh - 28, r.top + r.height / 2 - 13));
    if (r.width < 60 || r.bottom < 0 || r.top > vh) return hide();
    var more = cur.scrollLeft + cur.clientWidth < cur.scrollWidth - 3, less = cur.scrollLeft > 3;
    R.style.top = L.style.top = y + 'px'; R.style.left = Math.max(2, r.right - 30) + 'px'; L.style.left = Math.max(2, r.left + 4) + 'px';
    R.classList.toggle('show', more); L.classList.toggle('show', less);
  }
  function hide() { clearTimeout(hideT); cur = null; R.classList.remove('show', 'hold'); L.classList.remove('show', 'hold'); }
  function sched() { clearTimeout(hideT); hideT = setTimeout(hide, 220); }
  function step(d) {
    if (!cur) return; var kids = Array.prototype.slice.call(cur.children).filter(function (k) { return k.offsetWidth && getComputedStyle(k).display !== 'none'; }), cr = cur.getBoundingClientRect(), target = null, i;
    if (d > 0) { for (i = 0; i < kids.length; i++) if (kids[i].getBoundingClientRect().right > cr.right + 2) { target = kids[i]; break; } if (target) cur.scrollBy({ left: target.getBoundingClientRect().right - cr.right + 36, behavior: 'smooth' }); else cur.scrollBy({ left: 160, behavior: 'smooth' }); }
    else { for (i = kids.length - 1; i >= 0; i--) if (kids[i].getBoundingClientRect().left < cr.left - 2) { target = kids[i]; break; } if (target) cur.scrollBy({ left: target.getBoundingClientRect().left - cr.left - 36, behavior: 'smooth' }); else cur.scrollBy({ left: -160, behavior: 'smooth' }); }
    setTimeout(place, 380);
  }
  function wire(b, d) {
    b.addEventListener('pointerdown', function (e) { if (e.button) return; held = false; dir = d; b.classList.add('hold'); clearTimeout(holdT); holdT = setTimeout(function () { held = true; if (cur) cur.scrollTo({ left: d > 0 ? cur.scrollWidth : 0, behavior: 'smooth' }); setTimeout(place, 600); }, 480); });
    function up() { clearTimeout(holdT); b.classList.remove('hold'); }
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (held) { held = false; return; } step(d); });
    b.addEventListener('mouseenter', function () { clearTimeout(hideT); }); b.addEventListener('mouseleave', sched);
  }
  wire(R, 1); wire(L, -1);
  document.addEventListener('mouseover', function (e) {
    var t = e.target; if (t === R || t === L || (R.contains(t)) || (L.contains(t))) { clearTimeout(hideT); return; }
    var b = bar(t); if (b) { clearTimeout(hideT); cur = b; place(); } else if (cur) sched();
  }, true);
  document.addEventListener('scroll', function (e) { if (cur && (e.target === cur || e.target === document)) place(); }, true);
  window.addEventListener('resize', function () { if (cur) place(); });
  function mount() { body().appendChild(L); body().appendChild(R); } if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.hubHScroll = { bar: bar, step: step, current: function () { return cur; } };
})();
