// ===== Round 404p: Gravity III field shape (216). At Gravity touch III the held field can be round (as before) or long and narrow: reach x1.4 along the line from the finger to the moon, x0.55 across it. The reach outline (ellipse) is drawn while the touch is held. Choice in the tree panel (key hub_r404_gs, device-local). Hook: `hubR404gs.dist` in script-128 (returns the distance the pull law uses). =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404gs || !U) return; var K = 'hub_r404_gs', cv = null, cx = null, was = 0, api = W.hubR404gs = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Gs', 7); cx = cv.getContext('2d'); } }
  api.shape = function () { try { return localStorage.getItem(K) === 'long' ? 'long' : 'round'; } catch (e) { return 'round'; } };
  api.set = function (v) { try { if (v === 'long') localStorage.setItem(K, 'long'); else localStorage.removeItem(K); } catch (e) {} };
  function axis(px, py) { var m = U.moon(); if (!m) return { x: 0, y: -1 }; var dx = m.x - px, dy = m.y - py, L = Math.hypot(dx, dy) || 1; return { x: dx / L, y: dy / L }; }
  // dx,dy = offset from the finger to the asteroid, d = its length; effective distance (same unit as reach)
  api.dist = function (dx, dy, d, px, py, g) { if (api.off || g < 3 || api.shape() !== 'long') return d; var a = axis(px, py), al = dx * a.x + dy * a.y, ac = -dx * a.y + dy * a.x; return Math.hypot(al / 1.4, ac / .55); };
  // ellipse outline for reach r at (px,py)
  api.draw = function (c, px, py, reach) { var a = axis(px, py), ang = Math.atan2(a.y, a.x); c.strokeStyle = 'rgba(' + U.col() + ',.55)'; c.lineWidth = 1.4; c.setLineDash([6, 5]); c.beginPath(); c.ellipse(px, py, reach * 1.4, reach * .55, ang, 0, 6.2832); c.stroke(); c.setLineDash([]); return 1; };
  U.add(function () {
    var st = null, g = 0; try { st = W.hubR312pl.state(); g = U.lv('m3'); } catch (e) {}
    if (api.off || !st || !st.held || g < 3 || api.shape() !== 'long') { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; api.draw(cx, st.x, st.y, [0, 420, 520, 700][g]); return true;
  });
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-gs');
    if (api.off || !nd || nd.getAttribute('data-i') !== 'm3' || !W.hubR312tree || (W.hubR312tree.lv('m3') | 0) < 3) { if (old) old.remove(); return; }
    var s = api.shape(); if (old && old.getAttribute('data-k') === s) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-gs'; el.setAttribute('data-k', s);
    el.innerHTML = '<b>Field shape</b><p>Round, or long and narrow towards the moon. The outline shows the reach.</p><div class="r404-pr"><button type="button" class="r404-pb' + (s === 'round' ? ' on' : '') + '" data-gs="round">Round</button><button type="button" class="r404-pb' + (s === 'long' ? ' on' : '') + '" data-gs="long">Long</button></div>';
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-gs]'); if (!b) return; e.stopPropagation(); api.set(b.getAttribute('data-gs')); decorate(); }); tp.appendChild(el);
  }
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404gs) { r.__r404gs = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
