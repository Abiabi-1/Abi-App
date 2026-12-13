// ===== Round 93: the shared glow CSS goes into both embedded pages; the moon digits pulse when the shift is about to end (under 15 minutes left) =====
(function () {
  'use strict';
  if (window.__r93) return; window.__r93 = true;
  var D = document;
  function frames() { return ['fDay', 'fDeals'].map(function (id) { try { var f = D.getElementById(id); return f && f.contentDocument && f.contentDocument.body ? f.contentDocument : null; } catch (e) { return null; } }).filter(Boolean); }
  function inject() { [['hubR93', 'r93Fr'], ['hubR233', 'r233Fr'], ['hubR96', 'r96Fr'], ['hubR97', 'r97Fr'], ['hubFocusKill', 'r98Fk'], ['hubR100', 'r100Fr'], ['hubR101', 'r101Fr'], ['hubR112', 'r112Fr'], ['hubR117', 'r117Fr'], ['hubR118', 'r118Fr'], ['hubR128d', 'r128dFr'], ['hubR135', 'r135Fr'], ['hubR140s', 'r140Fr'], ['hubR140c', 'r140cFr'], ['hubR143s', 'r143Fr']].forEach(function (x) { var src = D.getElementById(x[0]); if (!src) return; frames().forEach(function (d) { if (!d.getElementById(x[1])) { var s = d.createElement('style'); s.id = x[1]; s.textContent = src.textContent; (d.head || d.documentElement).appendChild(s); } }); }); }   // Round 96 adds the calmer filigree to both pages
  function soon() {
    var d = null; try { var f = D.getElementById('fDay'); d = f && f.contentDocument; } catch (e) {} if (!d) return;
    var card = d.querySelector('.shift-card'), t = d.getElementById('countdownTime'); if (!card || !t) return;
    var live = !!card.querySelector('.shift-phase.live'), m = /^(\d+):(\d\d):(\d\d)$/.exec((t.textContent || '').trim()), left = m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : 1e9;
    card.classList.toggle('r93-soon', live && left > 0 && left < 900);
  }
  ['fDay', 'fDeals'].forEach(function (id) { var f = D.getElementById(id); if (f) f.addEventListener('load', function () { setTimeout(inject, 80); setTimeout(inject, 800); }); });
  inject(); setTimeout(inject, 1500); setInterval(inject, 4000); setInterval(soon, 2000);
  window.hubR93 = { inject: inject, soon: soon };
})();
