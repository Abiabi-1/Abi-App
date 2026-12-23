// ===== Round 404o: Split III / Multiply III patterns (152, 201, 202). Split III (four pieces): fan (as before), cross (four directions at right angles) or same path / different angle (narrow fan). Multiply III: spread (as before) or converge (pieces aim at the moon). Choice in the tree panel, key hub_r404_pat (device-local). Hook: `hubR404pat.angle(...)` in script-118; null = old angle. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404pat || !U) return; var K = 'hub_r404_pat', api = W.hubR404pat = { off: false };
  function cfg() { try { var o = JSON.parse(localStorage.getItem(K) || '{}') || {}; return { sp: ['cross', 'same'].indexOf(o.sp) >= 0 ? o.sp : '', mu: o.mu === 'conv' ? 'conv' : '' }; } catch (e) { return { sp: '', mu: '' }; } }
  function save(c) { try { if (!c.sp && !c.mu) localStorage.removeItem(K); else localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} }
  api.cfg = cfg; api.set = function (o) { var c = cfg(); if (o.sp !== undefined) c.sp = o.sp; if (o.mu !== undefined) c.mu = o.mu; save(c); };
  // i = piece index, n = piece count, a0 = old centre angle, px,py = impact point, s = Split level, m = Multiply level; returns an angle or null
  api.angle = function (i, n, a0, px, py, s, m) {
    if (api.off) return null; var c = cfg();
    if (m >= 3 && c.mu === 'conv') { var d = U.disc(); if (d) { var base = Math.atan2(d.y - py, d.x - px); return base + (i - (n - 1) / 2) * 0.18; } }
    if (s >= 3 && c.sp === 'cross') return a0 + i * 1.5708;
    if (s >= 3 && c.sp === 'same') return a0 + (i - (n - 1) / 2) * 0.14;
    return null;
  };
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-sp'), id = nd && nd.getAttribute('data-i'), T = W.hubR312tree;
    if (api.off || !T || (id !== 'a1' && id !== 'a2') || (T.lv(id) | 0) < 3) { if (old) old.remove(); return; }
    var c = cfg(), key = id + c.sp + c.mu; if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    function b(v, t, on) { return '<button type="button" class="r404-pb' + (on ? ' on' : '') + '" data-sp="' + v + '">' + t + '</button>'; }
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-sp'; el.setAttribute('data-k', key);
    el.innerHTML = id === 'a1' ? '<b>Split pattern</b><p>How the four pieces leave.</p><div class="r404-pr">' + b('sp:', 'Fan', !c.sp) + b('sp:cross', 'Cross', c.sp === 'cross') + b('sp:same', 'Same path', c.sp === 'same') + '</div>' : '<b>Multiply pattern</b><p>Where the copies head.</p><div class="r404-pr">' + b('mu:', 'Spread', !c.mu) + b('mu:conv', 'Converge on the moon', c.mu === 'conv') + '</div>';
    el.addEventListener('click', function (e) { var bt = e.target.closest && e.target.closest('[data-sp]'); if (!bt) return; e.stopPropagation(); var p = bt.getAttribute('data-sp').split(':'), o = {}; o[p[0]] = p[1]; api.set(o); decorate(); });
    tp.appendChild(el);
  }
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404sp) { r.__r404sp = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
