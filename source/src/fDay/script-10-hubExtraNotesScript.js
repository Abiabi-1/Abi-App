
(function () {
  'use strict';
  if (window.__hubExtraNotes) return; window.__hubExtraNotes = true;

  // Copy / save with no extra number: main note first, then each additional note (same format as with numbers)
  var prevCombined = phCombined;
  phCombined = function (root, sep) {
    var base = prevCombined.apply(this, arguments);
    if (base || !root || root.querySelector('.phone-row .ph-row')) return base;
    var ad = Array.prototype.map.call(root.querySelectorAll('.ph-anote'), function (i) { return i.value.trim(); }).filter(Boolean);
    if (!ad.length) return base;
    var mt = root.querySelector('[data-f="notes"]');
    return [mt ? mt.value.trim() : ''].concat(ad).filter(Boolean).join(sep);
  };

  // "+ Note" (and Copy notes) bar under the number row, shown while there are no extra numbers
  function ensureBar(root) {
    var row = root && root.querySelector('.phone-row'); if (!row || root.querySelector('.ph-notebar')) return;
    var bar = document.createElement('div'); bar.className = 'ph-notebar';
    bar.append(phNoteTools(function () { return root; }));
    var nx = row.nextElementSibling;
    ((nx && nx.classList.contains('ph-addnotes')) ? nx : row).insertAdjacentElement('afterend', bar);
  }
  var queued = false;
  function scan() {
    queued = false;
    try {
      document.querySelectorAll('#blocks .section[data-section="tasks"]').forEach(ensureBar);
      var qf = document.getElementById('qaForm'); if (qf) ensureBar(qf);
    } catch (e) {}
  }
  function queue() { if (!queued) { queued = true; (window.requestAnimationFrame || setTimeout)(scan); } }
  scan();
  try {
    var mo = new MutationObserver(function () { scan(); });
    var be = document.getElementById('blocks'), qf0 = document.getElementById('qaForm');
    if (be) mo.observe(be, { childList: true, subtree: true });
    if (qf0) mo.observe(qf0, { childList: true });
  } catch (e) { setInterval(queue, 700); }
})();
