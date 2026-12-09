// ===== Round 167: docked side menu (PC) – the navigation drawer stays open on the left, can fold to an icon rail, switch in Tools =====
(function () {
  'use strict';
  if (window.__hubR167) return; window.__hubR167 = true;
  var KEY = 'hub_r167_side', MINW = 821;
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var cfg = Object.assign({ on: 1, rail: 0 }, load());
  function want() { return !!cfg.on && window.innerWidth >= MINW; }
  var tries = 0, docked = false, auto = 0, hold = 0;
  function railNow() { return !!(cfg.rail || auto); }
  function apply() {
    var b = document.body, dr = document.getElementById('navDrawer'), root = document.documentElement;
    if (!b) return;
    if (want()) {
      if (!dr || !window.hubNav) { if (++tries < 80) setTimeout(apply, 150); return; }
      b.classList.add('r167-dock'); b.classList.toggle('r167-rail', railNow()); root.style.setProperty('--r167-w', railNow() ? '64px' : '236px');
      dr.classList.add('open'); docked = true;
      try { window.hubNav.refresh(); } catch (e) {}
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    } else if (docked || b.classList.contains('r167-dock')) {
      b.classList.remove('r167-dock', 'r167-rail'); root.style.removeProperty('--r167-w'); docked = false;
      if (dr) dr.classList.remove('open');
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var w = want(); if (w !== docked) apply(); }, 120); });
  function toggle() { if (auto) { auto = 0; hold = 1; apply(); return; } cfg.rail = cfg.rail ? 0 : 1; save(cfg); apply(); }
  // R168: a Quick Add panel opening on a half-width window folds the menu to the icon rail so the page keeps room, and opens it again afterwards
  function qaOpen() {
    try { if (document.querySelector('.ld-qa.open')) return true; var f = document.getElementById('fDay'), d = f && f.contentDocument, p = d && d.getElementById('qaPanel'); if (p && p.classList.contains('open')) return true; if (f && f.classList.contains('qa-sheet')) return true; } catch (e) {}
    return false;
  }
  setInterval(function () {
    if (!docked || cfg.rail) { if (auto) { auto = 0; apply(); } return; }
    var o = qaOpen(); if (!o) hold = 0;
    var a = o && !hold && window.innerWidth < 1400 ? 1 : 0;
    if (a !== auto) { auto = a; apply(); }
  }, 250);
  function setOn(v) { cfg.on = v ? 1 : 0; save(cfg); apply(); }
  window.hubR167 = { toggle: toggle, on: setOn, state: function () { return { on: !!cfg.on, rail: railNow(), docked: docked, auto: !!auto }; }, dock: apply };
  window.hubToolsItems = window.hubToolsItems || [];
  window.hubToolsItems.push({ label: 'Side menu: ' + (cfg.on ? 'turn off' : 'turn on'), icon: '▤', fn: function () { setOn(!cfg.on); try { location.reload(); } catch (e) {} } });
  window.addEventListener('load', function () { setTimeout(apply, 700); setTimeout(apply, 1900); });
})();
