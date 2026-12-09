// ===== Round 167: docked side menu (PC) – the navigation drawer stays open on the left, can fold to an icon rail, switch in Tools =====
(function () {
  'use strict';
  if (window.__hubR167) return; window.__hubR167 = true;
  var KEY = 'hub_r167_side', MINW = 821;
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var cfg = Object.assign({ on: 1, rail: 0 }, load());
  function want() { return !!cfg.on && window.innerWidth >= MINW; }
  var tries = 0, docked = false;
  function apply() {
    var b = document.body, dr = document.getElementById('navDrawer'), root = document.documentElement;
    if (!b) return;
    if (want()) {
      if (!dr || !window.hubNav) { if (++tries < 80) setTimeout(apply, 150); return; }
      b.classList.add('r167-dock'); b.classList.toggle('r167-rail', !!cfg.rail); root.style.setProperty('--r167-w', cfg.rail ? '64px' : '236px');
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
  function toggle() { cfg.rail = cfg.rail ? 0 : 1; save(cfg); apply(); }
  function setOn(v) { cfg.on = v ? 1 : 0; save(cfg); apply(); }
  window.hubR167 = { toggle: toggle, on: setOn, state: function () { return { on: !!cfg.on, rail: !!cfg.rail, docked: docked }; }, dock: apply };
  window.hubToolsItems = window.hubToolsItems || [];
  window.hubToolsItems.push({ label: 'Side menu: ' + (cfg.on ? 'turn off' : 'turn on'), icon: '▤', fn: function () { setOn(!cfg.on); try { location.reload(); } catch (e) {} } });
  window.addEventListener('load', function () { setTimeout(apply, 700); setTimeout(apply, 1900); });
})();
