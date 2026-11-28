// ===== Round 11: the countdown ring becomes the blood moon (phase follows shift progress; time stays in the middle) =====
(function () {
  'use strict';
@@CORE@@
  var wrap = document.getElementById('countdownWrap'); if (!wrap) return;
  var cv = document.createElement('canvas'); cv.id = 'moonCv'; cv.setAttribute('aria-hidden', 'true'); wrap.insertBefore(cv, wrap.firstChild);
  function frac() {
    try {
      var start = timeToMin(state.shiftStart), end = timeToMin(state.shiftEnd); if (end <= start) end = start + 60;
      if (state.date !== todayKey()) return { f: 0, o: false };
      var n = new Date(), m = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60;
      if (m < start) return { f: 0, o: false }; if (m >= end) return { f: 1, o: true }; return { f: (m - start) / (end - start), o: false };
    } catch (e) { return { f: 0, o: false }; }
  }
  var card = wrap.closest('.shift-card'), sky = null, STARS = [];
  if (card) {
    sky = document.createElement('div'); sky.className = 'ns-sky'; sky.setAttribute('aria-hidden', 'true'); card.insertBefore(sky, card.firstChild);
    var seed = 20261120, rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (var i = 0; i < 205; i++) { var st = document.createElement('i'), sz = rnd() < 0.82 ? 1.2 + rnd() * 1.2 : 2.4 + rnd() * 1.6; st.style.cssText = 'left:' + (rnd() * 100).toFixed(2) + '%;top:' + (rnd() * 100).toFixed(2) + '%;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;animation-delay:' + (rnd() * 4).toFixed(2) + 's;animation-duration:' + (i % 4 === 0 ? 1.3 + rnd() * 1.4 : 2.4 + rnd() * 3).toFixed(1) + 's'; sky.appendChild(st); STARS.push({ el: st, t: i < 55 ? 0 : rnd() }); }
  }
  function sync(f) {
    if (!card) return; var a = card.getBoundingClientRect(), b = wrap.getBoundingClientRect();
    card.style.setProperty('--moon-x', (b.left + b.width / 2 - a.left).toFixed(0) + 'px'); card.style.setProperty('--moon-y', (b.top + b.height / 2 - a.top).toFixed(0) + 'px');
    STARS.forEach(function (s) { s.el.classList.toggle('on', s.t <= f + 0.0001); });
  }
  function tick() { var r = frac(); moonDraw(cv, r.f, r.o, true); sync(r.f); document.documentElement.style.setProperty('--moon-lit', (0.1 + 0.9 * Math.pow(r.f, 1.3)).toFixed(3)); wrap.classList.toggle('moon-over', r.o); wrap.title = moonPhaseName(r.f) + ' · ' + Math.round(r.f * 100) + '% of shift'; }
  tick(); setInterval(tick, 1000); window.addEventListener('resize', tick);
})();
