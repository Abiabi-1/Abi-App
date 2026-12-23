// ===== Round 405d: Pin orbit III (164): drag a pinned moonlet along its own orbit by hand; where you let go it stays (a stable arrangement) until freed. The engine (script-115) asks hubR405p.step(m, i, ln, A, B, PHI2) for every pinned moonlet and uses the returned angle; null = keep orbiting as before. Only pinned moonlets (m.pin) are touched; scrolling and every other moonlet stay as they are. Angles per moonlet index are saved in hub_r405_pins (device-local). =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR405p || !U) return;
  var K = 'hub_r405_pins', drag = null, ptr = { x: 0, y: 0 }, api = W.hubR405p = { off: false };
  function load() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  var pins = load();
  function save() { try { if (Object.keys(pins).length) localStorage.setItem(K, JSON.stringify(pins)); else localStorage.removeItem(K); } catch (e) {} }
  function lv() { try { return W.hubR312tree.lv('m1') | 0; } catch (e) { return 0; } }
  api.placed = function () { return Object.keys(pins).length; };
  api.get = function () { return JSON.parse(JSON.stringify(pins)); };
  api.set = function (o) { pins = {}; for (var k in o || {}) if (+k >= 0 && +k < 12 && typeof o[k] === 'number' && isFinite(o[k])) pins[k] = o[k]; save(); try { decorate(true); } catch (e) {} };
  api.free = function () { pins = {}; save(); try { decorate(true); } catch (e) {} };
  // angle on the (possibly rotated) orbit ellipse for a screen point
  api.angle = function (x, y, ln, A, B, PHI2) { var dx = x - ln.cx, dy = y - ln.cy, c = Math.cos(PHI2), s = Math.sin(PHI2), lx = ln.desk ? dx * c + dy * s : dx, ly = ln.desk ? -dx * s + dy * c : dy; return Math.atan2(ly / (B || 1), lx / (A || 1)); };
  api.step = function (m, i, ln, A, B, PHI2) {
    if (api.off || lv() < 3) return null;
    if (drag && drag.m === m) { var th = api.angle(ptr.x, ptr.y, ln, A, B, PHI2); pins[i] = Math.round(th * 1000) / 1000; drag.i = i; return th; }
    return pins[i] != null ? pins[i] : null;
  };
  function near(x, y) { var best = null, bd = 26; U.mls().forEach(function (m) { if (!m || !m.pin || m.mode !== 'orbit' || !(m.vis > .3) || !isFinite(m.x)) return; var d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } }); return best; }
  try { U.wire(function (doc, ofs) {
    function pt(e) { var o = ofs ? ofs() : null; return { x: e.clientX + (o && o.x || 0), y: e.clientY + (o && o.y || 0) }; }
    doc.addEventListener('pointerdown', function (e) { if (api.off || lv() < 3 || e.button) return; var p = pt(e), m = near(p.x, p.y); if (!m) return; drag = { m: m, id: e.pointerId, x0: p.x, y0: p.y, moved: 0 }; ptr = p; }, true);
    doc.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e); ptr = p; drag.moved = Math.max(drag.moved, Math.hypot(p.x - drag.x0, p.y - drag.y0)); if (drag.moved > 6) { e.stopPropagation(); } }, true);
    function end() { if (!drag) return; var d = drag; drag = null; if (d.moved <= 6) { /* a plain tap on a pinned moonlet: not a placement */ var k = d.i; if (k != null && pins[k] != null && !d.keep) { /* nothing placed by a tap */ } } else save(); try { decorate(true); } catch (e) {} }
    doc.addEventListener('pointerup', end, true); doc.addEventListener('pointercancel', end, true);
  }); } catch (e) {}
  function decorate(force) {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r405-pd');
    if (!nd || nd.getAttribute('data-i') !== 'm1' || lv() < 3) { if (old) old.remove(); return; }
    var n = api.placed(); if (old && !force && old.getAttribute('data-n') === String(n)) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r405-pd'; el.setAttribute('data-n', n);
    el.innerHTML = '<b>Place by hand</b><p>Drag a pinned moonlet along its orbit and let go: it stays there. ' + (n ? n + ' placed.' : 'None placed yet.') + '</p><div class="r404-pr"><button type="button" class="r404-pb" data-pd="free"' + (n ? '' : ' disabled') + '>Free all placed</button></div>';
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pd]'); if (!b || b.disabled) return; e.stopPropagation(); api.free(); });
    tp.appendChild(el);
  }
  api.decorate = decorate; var tm = 0;
  setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r405p) { r.__r405p = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 90); }).observe(r, { childList: true, subtree: true }); } }, 700);
})();
