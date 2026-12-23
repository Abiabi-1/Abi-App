// ===== Round 312 (stage 6): crate ability items (slot "Ability"). One is worn at a time; it reacts to a rocket launch, a rocket landing or a hard asteroid bounce with a short effect. Effects use the shared overlay canvases, hard-capped, never block input. =====
(function () {
  var W = window; if (W.hubR312ab) return;
  var COLD = {}, ITEMS = [
    { id: 'ab_dust', s: 'abl', n: 'Gold dust', r: 'c', on: 'land', lore: 'A pinch of sparkle when a rocket lands.' },
    { id: 'ab_pop', s: 'abl', n: 'Pop', r: 'c', on: 'hit', lore: 'A small pop on every hard bounce.' },
    { id: 'ab_wake', s: 'abl', n: 'Wake', r: 'r', on: 'launch', lore: 'A spray of sparks as the rocket leaves.' },
    { id: 'ab_ring', s: 'abl', n: 'Echo ring', r: 'r', on: 'hit', lore: 'Sparks fan out wider on a hard bounce.' },
    { id: 'ab_rain', s: 'abl', n: 'Star rain', r: 'e', on: 'land', lore: 'A small meteor shower follows every landing.' },
    { id: 'ab_flare', s: 'abl', n: 'Launch flare', r: 'e', on: 'launch', lore: 'A big burst at the moon when a rocket launches.' },
    { id: 'ab_storm', s: 'abl', n: 'Hard hitter', r: 'l', on: 'hit', lore: 'A bounce becomes a shower of rocks.' },
    { id: 'ab_crown', s: 'abl', n: 'Crown fall', r: 'l', on: 'land', lore: 'Two showers, one after the other, on landing.' },
    { id: 'ab_aurora', s: 'abl', n: 'Aurora', r: 'm', on: 'land', lore: 'The whole screen glows softly after a landing.' }
  ];
  ITEMS.forEach(function (i) { i.crate = 1; i.t = i.n; });
  function reg() { if (W.hubR312 && W.hubR312crates) { W.hubR312.addItems(ITEMS); ITEMS.forEach(function (i) { if (W.hubR312crates.items.indexOf(i) < 0) W.hubR312crates.items.push(i); }); } else setTimeout(reg, 300); } reg();
  function worn() { try { return W.hubR312.eqAll('abl'); } catch (e) { return []; } }
  function glow() { var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at 50% 100%,rgba(var(--t2-rgb,255,200,205),.28),transparent 70%)'; document.body.appendChild(d); requestAnimationFrame(function () { d.style.opacity = 1; setTimeout(function () { d.style.opacity = 0; setTimeout(function () { d.remove(); }, 900); }, 1200); }); }
  function ev(kind, x, y) {
    worn().forEach(function (id) { one(id, kind, x, y); });
  }
  function one(id, kind, x, y) {
    var it = W.hubR312.byId[id]; if (!it || it.on !== kind) return; var m = W.hubR312mt; if (!m) return;
    var now = Date.now(); if (COLD[id] && now - COLD[id] < 1500) return; COLD[id] = now; x = x || innerWidth / 2; y = y || innerHeight / 3;
    if (id === 'ab_dust') m.fx(x, y, 18, false); else if (id === 'ab_pop') m.fx(x, y, 10, false); else if (id === 'ab_wake') m.fx(x, y, 24, false); else if (id === 'ab_ring') m.fx(x, y, 34, false); else if (id === 'ab_flare') m.fx(x, y, 48, true);
    else if (id === 'ab_rain') m.shower(x, y, 6, false); else if (id === 'ab_storm') m.shower(x, y, 10, false); else if (id === 'ab_crown') { m.shower(x, y, 8, false); setTimeout(function () { m.shower(x + 120, y, 8, false); }, 700); } else if (id === 'ab_aurora') W.hubMotion ? W.hubMotion.aurora() : glow();
  }
  W.hubR312ab = { ev: ev, items: ITEMS };
})();
