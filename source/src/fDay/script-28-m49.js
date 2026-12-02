// Round 49 (phone only): empty hours start folded so the page is short enough to use; tap an hour to open it. Nothing is removed.
(function () {
  'use strict';
  var mq; try { mq = window.matchMedia('(max-width:820px)'); } catch (e) { return; }
  var done = {};
  function fold() {
    if (!mq.matches) return;
    var day = (document.getElementById('dayPick') || {}).value || 'x';
    document.querySelectorAll('#blocks .hour-block').forEach(function (b) {
      var k = day + '|' + b.dataset.hk; if (done[k]) return; done[k] = 1;
      var chip = b.querySelector('.hour-meta .chip'), empty = chip && /^\s*empty\s*$/i.test(chip.textContent);
      if (typeof slotManual === 'function' && slotManual(b.dataset.hk) !== undefined) return;   // Round 128: an hour you opened or closed yourself is left alone
      if (empty && !b.classList.contains('is-now')) { var rm = function () { b.classList.remove('open'); }; if (typeof slotQuiet === 'function') slotQuiet(rm); else rm(); }
    });
  }
  setTimeout(fold, 700); setTimeout(fold, 1800);
  var host = document.getElementById('blocks');
  if (host && window.MutationObserver) new MutationObserver(function () { clearTimeout(fold._t); fold._t = setTimeout(fold, 250); }).observe(host, { childList: true });
})();
