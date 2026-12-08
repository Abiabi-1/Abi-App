// ===== Round 87: themed − / + pill for number boxes (hub, Day End page, Won Deals page, pop-ups) – replaces the browser's up/down arrows =====
// The pill is a separate floating element under (or above) the box, so it never covers it. Uses the box's own stepUp()/stepDown(): min, max and step are respected.
(function () {
  'use strict';
  if (window.__r87) return; window.__r87 = true;
  var COARSE = false; try { COARSE = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  var FR_CSS = 'input[type=number]{-moz-appearance:textfield;appearance:textfield}input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;appearance:none;margin:0;display:none}html{accent-color:var(--t1,#e12a39)}html[data-theme=light]{accent-color:var(--accent,#3b6fe0)}' +
    '#r87Step{position:fixed;z-index:2147483200;display:none;align-items:center;gap:2px;padding:3px;border-radius:999px;background:#0d0d10;border:1px solid rgba(var(--t1-rgb,225,42,57),.45);box-shadow:0 8px 22px rgba(0,0,0,.55),0 0 16px rgba(var(--t1-rgb,225,42,57),.3);-webkit-user-select:none;user-select:none;touch-action:manipulation}#r87Step.on{display:flex}' +
    '#r87Step button{width:34px;height:30px;min-width:0;min-height:0;padding:0;border:0;border-radius:999px;background:transparent;color:#f2f2f4;font:700 1.15rem/1 system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:none}' +
    '#r87Step button:hover,#r87Step button:active{background:radial-gradient(ellipse 62% 72% at 50% 50%,rgba(var(--t1-rgb,225,42,57),.4),rgba(var(--t1-rgb,225,42,57),0) 100%);color:#fff}#r87Step i{width:1px;height:16px;background:rgba(255,255,255,.14)}' +
    '@media (pointer:coarse){#r87Step button{width:46px;height:42px}}' +
    'html[data-theme=light] #r87Step{background:#fff;border-color:rgba(var(--accent-rgb,59,111,224),.4);box-shadow:0 8px 22px rgba(0,0,0,.16)}html[data-theme=light] #r87Step button{color:#17171a}html[data-theme=light] #r87Step i{background:rgba(0,0,0,.12)}';
  function isNum(el) { return !!el && el.tagName === 'INPUT' && el.type === 'number' && !el.readOnly && !el.disabled; }
  function hook(doc, isHub) {
    if (!doc || doc.__r87 || !doc.body) return; doc.__r87 = 1;
    if (!isHub && !doc.getElementById('r87Fr')) { var s = doc.createElement('style'); s.id = 'r87Fr'; s.textContent = FR_CSS; (doc.head || doc.documentElement).appendChild(s); }
    var win = doc.defaultView, st = doc.createElement('div'); st.id = 'r87Step'; st.setAttribute('role', 'group'); st.setAttribute('aria-label', 'Change the number');
    st.innerHTML = '<button type="button" data-d="-1" aria-label="Decrease">−</button><i></i><button type="button" data-d="1" aria-label="Increase">+</button>'; doc.body.appendChild(st);
    var cur = null, hideT = 0, rep = 0, hold = 0;
    var padEl = null, padOld = '';
    function unpad() { if (padEl) { try { if (padOld) padEl.style.setProperty('padding-right', padOld); else padEl.style.removeProperty('padding-right'); } catch (e) {} padEl = null; } }
    var follow = 0;   // Round 91: the page can shift under the box (a card loads above it): keep the pill glued to it
    function hide() { st.classList.remove('on'); cur = null; unpad(); clearInterval(follow); follow = 0; }
    function place() {   // Round 91: tiny pill INSIDE the box at its right end, centred – never above or below
      if (!cur || !doc.documentElement.contains(cur)) { hide(); return; }
      var r = cur.getBoundingClientRect(), vw = doc.documentElement.clientWidth, vh = doc.documentElement.clientHeight;
      if (r.width < 20 || r.height < 10 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) { hide(); return; }
      var h = Math.max(14, Math.min(26, Math.round(r.height - 8))); st.style.height = h + 'px'; st.classList.add('on'); var w = st.offsetWidth || 38, left, top = r.top + (r.height - h) / 2;
      if (r.width >= 70) { left = r.right - w - 4; if (padEl !== cur) { unpad(); padEl = cur; padOld = cur.style.getPropertyValue('padding-right'); cur.style.setProperty('padding-right', (w + 10) + 'px', 'important'); } }
      else { unpad(); left = r.right + 4 + w <= vw ? r.right + 4 : Math.max(2, r.left - w - 4); }   // very narrow box: right beside it, same height
      st.style.left = Math.round(left) + 'px'; st.style.top = Math.round(top) + 'px';
    }
    function show(el) { clearTimeout(hideT); cur = el; place(); if (!follow) follow = setInterval(function () { if (cur) place(); else { clearInterval(follow); follow = 0; } }, 120); }
    function later() { clearTimeout(hideT); hideT = setTimeout(function () { if (cur && doc.activeElement === cur) return; if (st.matches(':hover')) return; hide(); }, 240); }
    function fire(el, type) { try { el.dispatchEvent(new win.Event(type, { bubbles: true })); } catch (e) {} }
    var stepped = false;
    function refind(el, id) { setTimeout(function () { if (!doc.documentElement.contains(el) && id) { var n = doc.getElementById(id); if (isNum(n)) { try { n.focus(); } catch (e) {} show(n); } } else place(); }, 30); }   // some boxes are redrawn when the value changes: find the new box and keep the pill with it
    function step(d) { var el = cur; if (!el) return; try { if (d > 0) el.stepUp(); else el.stepDown(); } catch (e) {} fire(el, 'input'); stepped = true; }
    function stop() { clearTimeout(hold); clearInterval(rep); hold = rep = 0; }
    function end() { var was = stepped; stepped = false; stop(); if (was && cur) { var el = cur, id = el.id; fire(el, 'change'); refind(el, id); } }   // one "change" when the press ends (not on every repeat)
    st.addEventListener('mousedown', function (e) { e.preventDefault(); });   // keep the focus in the box
    st.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return; e.preventDefault(); var d = +b.getAttribute('data-d'); stop(); step(d);
      hold = setTimeout(function () { rep = setInterval(function () { step(d); }, 90); }, 380);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { st.addEventListener(n, end); });
    st.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    st.addEventListener('mouseenter', function () { clearTimeout(hideT); }); st.addEventListener('mouseleave', later);
    doc.addEventListener('focusin', function (e) { if (isNum(e.target)) show(e.target); }, true);
    doc.addEventListener('focusout', function (e) { if (isNum(e.target)) later(); }, true);
    doc.addEventListener('mouseover', function (e) { var t = e.target; if (isNum(t) && !COARSE) show(t); }, true);
    doc.addEventListener('mouseout', function (e) { if (isNum(e.target)) later(); }, true);
    doc.addEventListener('scroll', function () { if (cur) place(); }, true); win.addEventListener('resize', function () { if (cur) place(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) hide(); }, true);
    win.addEventListener('blur', hide);
  }
  function sweep() {
    hook(document, true);
    ['fDay', 'fDeals'].forEach(function (id) { try { var f = document.getElementById(id); if (f && f.contentDocument && f.contentDocument.body) hook(f.contentDocument, false); } catch (e) {} });
  }
  ['fDay', 'fDeals'].forEach(function (id) { var f = document.getElementById(id); if (f) f.addEventListener('load', function () { setTimeout(sweep, 80); setTimeout(sweep, 800); }); });
  sweep(); setTimeout(sweep, 1500); setInterval(sweep, 4000);
  window.hubR87 = { sweep: sweep };
})();
