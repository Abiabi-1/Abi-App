// Round 39: hold the moon for 0.4 seconds -> open Day End Quick Add (hub moon, its tab, Day End moon)
(function () {
  'use strict';
  var HOLD_MS = 400; try { window.hubMoonHoldMs = HOLD_MS; } catch (e) {}
  if (window.__hubMoonHold) return; window.__hubMoonHold = true;
  var TOP = window; try { if (window.top && window.top.document) TOP = window.top; } catch (e) { TOP = window; }
  function openQA() {
    try { if (TOP.hubFeat && !TOP.hubFeat.on('moonhold')) return; } catch (e) {}
    if (TOP !== window && TOP.hubOpenDayQA) { TOP.hubOpenDayQA(); return; }
    if (window.hubOpenDayQA) window.hubOpenDayQA();
  }
  function bind(el, fire) {
    if (!el || el.__mnHold) return; el.__mnHold = true;
    var t = 0, sx = 0, sy = 0, fired = false;
    function stop() { clearTimeout(t); t = 0; el.classList.remove('mn-press'); }
    el.addEventListener('pointerdown', function (e) {
      if (e.button || (e.target.closest && e.target.closest('.mn-x'))) return; fired = false; sx = e.clientX; sy = e.clientY; clearTimeout(t); el.classList.add('mn-press');
      t = setTimeout(function () { t = 0; fired = true; el.classList.remove('mn-press'); el.classList.add('mn-held'); setTimeout(function () { el.classList.remove('mn-held'); }, 700); try { if (navigator.vibrate) navigator.vibrate(35); } catch (x) {} fire(); }, HOLD_MS);
    }, true);
    el.addEventListener('pointermove', function (e) { if (t && (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8)) stop(); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { stop(); }, true); });
    el.addEventListener('click', function (e) { if (fired) { fired = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    el.addEventListener('dblclick', function (e) { if (fired || el.classList.contains('mn-held')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    el.addEventListener('contextmenu', function (e) { if (t || fired || el.classList.contains('mn-held')) e.preventDefault(); });
  }
  function scan() {
    ['hbMoon', 'hbMoonTab', 'countdownWrap'].forEach(function (id) { bind(document.getElementById(id), openQA); });
  }
  scan(); setTimeout(scan, 600); setTimeout(scan, 2500);
  var st = document.createElement('style');
  st.textContent = '#hbMoon,#hbMoonTab,#countdownWrap{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}#hbMoon.mn-press,#countdownWrap.mn-press{filter:brightness(1.35) saturate(1.2);transition:filter .4s linear}#hbMoonTab.mn-press{filter:brightness(1.5);transition:filter .4s linear}#hbMoon.mn-held,#countdownWrap.mn-held,#hbMoonTab.mn-held{filter:brightness(1.6) drop-shadow(0 0 14px rgba(var(--accent-rgb,225,42,57),.85));transition:filter .15s}';
  (document.head || document.documentElement).appendChild(st);
  // Round 49: the Day End Quick Add opens as a sheet over whatever page you are on (Day End itself keeps its normal side panel)
  if (TOP === window && !window.hubOpenDayQA) window.hubOpenDayQA = function () {
    var f = document.getElementById('fDay'); if (!f) return;
    var onDay = false; try { onDay = window.current === 'day'; } catch (e) {}
    var n = 0; (function go() {
      var d = null; try { d = f.contentDocument; } catch (e) {}
      var tab = d && d.getElementById('qaTab'), panel = d && d.getElementById('qaPanel');
      if (tab && panel) {
        if (onDay) { if (panel.classList.contains('open')) { var cx = d.getElementById('qaClose'); if (cx) cx.click(); } else tab.click(); return; }   // Round 99: hold the moon again = close
        if (f.classList.contains('qa-sheet') && panel.classList.contains('open')) { var cl = d.getElementById('qaClose'); if (cl) cl.click(); return; }
        if (!d.getElementById('qaOnlyStyle')) {
          var cs = d.createElement('style'); cs.id = 'qaOnlyStyle';
          cs.textContent = 'html.qa-only,html.qa-only body{background:transparent!important}html.qa-only .wrap,html.qa-only #rcBar{display:none!important}html.qa-only #qaTab{display:none!important}@media(max-width:820px){html.qa-only #qaPanel{top:0!important;height:100%!important;width:100%!important;max-width:none!important}}';
          (d.head || d.documentElement).appendChild(cs);
        }
        d.documentElement.classList.add('qa-only'); f.classList.add('qa-sheet'); document.body.classList.add('qa-sheet-on'); f.style.display = '';
        var prev = null; try { prev = window.current; } catch (e) {}
        function leave() { try { d.documentElement.classList.remove('qa-only'); } catch (e) {} f.classList.remove('qa-sheet'); f.style.removeProperty('width'); document.body.classList.remove('qa-sheet-on'); try { f.style.display = window.current === 'day' ? '' : 'none'; } catch (e) {} if (mo) mo.disconnect(); d.removeEventListener('pointerdown', away, true); }
        function away(e) { if (!e.target.closest || !e.target.closest('#qaPanel')) { var x = d.getElementById('qaClose'); if (x) x.click(); } }
        var mo = null; try { mo = new MutationObserver(function () { if (!panel.classList.contains('open')) leave(); }); mo.observe(panel, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
        if (!panel.classList.contains('open')) tab.click();
        try { var pw = panel.offsetWidth; if (pw > 200 && innerWidth > 820) f.style.setProperty('width', Math.min(pw, innerWidth) + 'px', 'important'); } catch (e) {}   // Round 98: no click-outside-to-close; the page behind stays usable
        return;
      }
      if (n++ < 25) setTimeout(go, 150);
    })();
  };
  (function () { var hs = document.createElement('style'); hs.textContent = '#fDay.qa-sheet{display:block!important;position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;width:min(420px,100vw)!important;height:100%!important;z-index:2147483000!important;border:0!important;background:transparent!important}@media(max-width:820px){#fDay.qa-sheet{left:0!important;top:auto!important;bottom:var(--r99dock,0px)!important;width:100%!important;height:58vh!important}}'; (document.head || document.documentElement).appendChild(hs); })();
})();
