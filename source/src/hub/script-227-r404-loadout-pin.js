// ===== Round 404z: the Pin orbit choice travels with a loadout (214). 'Save now' on a Loadout slot also stores the current pinned-moonlet pick (key hub_r404_lopin, slot -> list, local); 'Wear' puts that pick back. Slots saved before this have no pick and leave the current one alone. No engine edit: listens to the existing x_lo_save / x_lo_load buttons after they ran. =====
(function () {
  var W = window, D = document; if (W.hubR404lp) return; var K = 'hub_r404_lopin', api = W.hubR404lp = { off: false };
  function rd() { try { var v = JSON.parse(localStorage.getItem(K)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function wr(v) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} }
  api.save = function (slot) { var P = W.hubR404pin; if (!P) return false; var m = rd(); m[slot] = P.get().slice(0, 12); if (W.hubR405p) m['a' + slot] = W.hubR405p.get(); wr(m); return true; };
  api.wear = function (slot) { var P = W.hubR404pin, m = rd(); if (!P || !Object.prototype.hasOwnProperty.call(m, slot) || !Array.isArray(m[slot])) return false; P.set(m[slot].filter(function (x) { return typeof x === 'number' && x >= 0 && x < 12; })); if (W.hubR405p && m['a' + slot]) W.hubR405p.set(m['a' + slot]); return true; };   // slots saved before R407 have no 'a' entry: dragged places stay as they are
  api.get = rd;
  D.addEventListener('click', function (e) { if (api.off) return; var b = e.target.closest && e.target.closest('[data-a="x_lo_save"],[data-a="x_lo_load"]'); if (!b) return; var i = b.getAttribute('data-i') | 0, save = b.getAttribute('data-a') === 'x_lo_save'; setTimeout(function () { try { if (save) api.save(i); else api.wear(i); } catch (x) {} }, 0); }, false);
})();
