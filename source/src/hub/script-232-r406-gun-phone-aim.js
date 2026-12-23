// ===== Round 406: portal gun G2 phone aiming. While the gun is equipped on a touch device an 'Aim' chip sits beside it. Tapping it starts an explicit aiming mode: a full-screen layer takes the next drag (so nothing on the page scrolls or is pressed by accident), a crosshair floats 70 px above the finger so the fingertip does not hide it, lifting the finger shoots there, Cancel (or Esc) leaves without shooting. Plain tapping, the colour switch and dragging the gun are unchanged. =====
(function () {
  var W = window, D = document; if (W.hubR406) return; var api = W.hubR406 = { off: false }, chip = null, layer = null, pt = null, OFF = 70;
  function po() { return W.hubR312po; }
  function touch() { try { return W.matchMedia('(pointer:coarse)').matches || localStorage.getItem('hub_phone_force') === '1'; } catch (e) { return false; } }
  api.point = function (x, y) { return { x: Math.max(8, Math.min(innerWidth - 8, x)), y: Math.max(8, y - OFF) }; };
  api.shoot = function (x, y) { var P = po(); if (!P || !P.on()) return false; var q = api.point(x, y), c = P.colour(); P.fire(c, q.x, q.y); P.swap(); return q; };
  api.stop = function () { if (!layer) return; layer.remove(); layer = null; pt = null; var P = po(); if (P) { var a = P.aim(); if (a) { a.vis = false; a.bad = false; } } };
  api.start = function () {
    var P = po(); if (!P || !P.on() || layer) return false;
    layer = D.createElement('div'); layer.id = 'r406Ly'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-label', 'Aim the portal gun'); layer.style.cssText = 'position:fixed;inset:0;z-index:2147483300;touch-action:none;background:transparent';
    var h = D.createElement('div'); h.textContent = 'Drag to aim, lift to shoot'; h.style.cssText = 'position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 56px);text-align:center;color:#fff;font:600 13px Sora,system-ui,sans-serif;text-shadow:0 0 8px #000,0 0 3px #000;pointer-events:none';
    var c = D.createElement('button'); c.type = 'button'; c.textContent = 'Cancel'; c.style.cssText = 'position:absolute;left:16px;bottom:calc(env(safe-area-inset-bottom) + 20px);min-width:96px;min-height:44px;border:0;border-radius:22px;background:#000;color:#fff;font:600 14px Sora,system-ui,sans-serif;box-shadow:0 0 14px rgba(255,255,255,.25)';
    c.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); c.addEventListener('click', function (e) { e.stopPropagation(); api.stop(); });
    function move(e) { var q = api.point(e.clientX, e.clientY), a = P.aim(); a.x = q.x; a.y = q.y; a.vis = true; a.bad = false; a.hideAt = 0; P.repaint(); }
    layer.addEventListener('pointerdown', function (e) { if (e.target === c) return; e.preventDefault(); e.stopPropagation(); pt = e.pointerId; try { layer.setPointerCapture(e.pointerId); } catch (x) {} move(e); });
    layer.addEventListener('pointermove', function (e) { if (pt === e.pointerId) { e.preventDefault(); move(e); } });
    layer.addEventListener('pointerup', function (e) { if (pt !== e.pointerId) return; e.preventDefault(); e.stopPropagation(); var x = e.clientX, y = e.clientY; api.stop(); api.shoot(x, y); });
    layer.addEventListener('pointercancel', api.stop); layer.appendChild(h); layer.appendChild(c); D.body.appendChild(layer); return true;
  };
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') api.stop(); }, true);
  api.sync = function () {
    var P = po(), want = !api.off && !!P && P.on() && touch();
    if (!want) { if (chip) { chip.remove(); chip = null; } api.stop(); return; }
    if (!chip) { chip = D.createElement('button'); chip.type = 'button'; chip.id = 'r406Aim'; chip.textContent = 'Aim'; chip.style.cssText = 'position:fixed;z-index:2147483200;min-width:52px;min-height:40px;border:0;border-radius:20px;background:#000;color:#fff;font:600 12px Sora,system-ui,sans-serif;box-shadow:0 0 12px rgba(255,255,255,.22);touch-action:none'; chip.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); api.start(); }); ['pointerdown', 'pointerup'].forEach(function (t) { chip.addEventListener(t, function (e) { e.stopPropagation(); }); }); D.body.appendChild(chip); }
    var g = P.gun(), left = g.x + 56 + 56 < innerWidth ? g.x + 52 : g.x - 108; chip.style.left = Math.round(left) + 'px'; chip.style.top = Math.round(g.y - 20) + 'px';
  };
  setInterval(function () { try { api.sync(); } catch (e) {} }, 700);
})();
