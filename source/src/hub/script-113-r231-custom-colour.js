// ===== R231: custom colour picker (any colour / shade / gradient) – opens from the Colours pop-up, the phone Colour pop-up and Settings > Look =====
(function () {
  'use strict';
  var D = document, el = null, C, tgt = 'c', st = { c: [0, 0, 1], c2: [0, 0, 1] }, on2 = false;   // st = [hue 0..360, sat 0..1, val 0..1]
  function PAL() { return window.hubPalette; }
  function hex2hsv(h) { var r = PAL().custom.rgb(h); if (!r) return null; var R = r[0] / 255, G = r[1] / 255, B = r[2] / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn, hh = 0; if (d) { hh = mx === R ? ((G - B) / d + (G < B ? 6 : 0)) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; hh *= 60; } return [hh, mx ? d / mx : 0, mx]; }
  function hsv2hex(a) { var h = ((a[0] % 360) + 360) % 360 / 60, s = a[1], v = a[2], i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)), r, g, b;
    switch (i % 6) { case 0: r = v; g = t; b = p; break; case 1: r = q; g = v; b = p; break; case 2: r = p; g = v; b = t; break; case 3: r = p; g = q; b = v; break; case 4: r = t; g = p; b = v; break; default: r = v; g = p; b = q; }
    return '#' + [r, g, b].map(function (x) { return ('0' + Math.round(x * 255).toString(16)).slice(-2); }).join(''); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cur() { return tgt === 'c2' ? st.c2 : st.c; }
  function hexes() { return { c: hsv2hex(st.c), c2: on2 ? hsv2hex(st.c2) : '' }; }
  function push() { var x = hexes(); PAL().custom.live(x.c, x.c2); paintUi(); }
  function paintUi() {
    if (!el) return; var a = cur(), x = hexes(), q = el.querySelector.bind(el), fld = q('.r231-sv'), hb = q('.r231-hue');
    fld.style.backgroundColor = 'hsl(' + Math.round(a[0]) + ',100%,50%)'; q('.r231-sv i').style.left = (a[1] * 100) + '%'; q('.r231-sv i').style.top = ((1 - a[2]) * 100) + '%'; q('.r231-sv i').style.background = hsv2hex(a);
    q('.r231-hue i').style.left = (a[0] / 360 * 100) + '%'; q('.r231-hue i').style.background = 'hsl(' + Math.round(a[0]) + ',100%,50%)';
    var hx = q('.r231-hex'); if (D.activeElement !== hx) hx.value = hsv2hex(a).slice(1).toUpperCase();
    q('[data-r231t="c"] b').style.background = x.c; var t2 = q('[data-r231t="c2"] b'); t2.style.background = on2 ? x.c2 : 'transparent'; q('[data-r231t="c2"]').classList.toggle('off', !on2);
    q('[data-r231t="c"]').classList.toggle('on', tgt === 'c'); q('[data-r231t="c2"]').classList.toggle('on', tgt === 'c2'); q('.r231-rm').hidden = !on2;
    var T = PAL().tokens('custom'), g = q('.r231-prev'); g.style.background = 'linear-gradient(90deg,rgb(' + T[0].join(',') + '),rgb(' + T[1].join(',') + ') 30%,rgb(' + T[2].join(',') + ') 55%,rgb(' + T[3].join(',') + ') 80%,rgb(' + T[4].join(',') + '))';
    var u = q('.r231-used'); u.style.background = 'rgb(' + T[1].join(',') + ')'; u.title = 'Colour used by the app';
    q('.r231-rec').innerHTML = C.rec.map(function (h) { return '<button type="button" data-r231r="' + h + '" style="background:' + h + '" aria-label="' + h + '"></button>'; }).join('') || '<small>Your last colours show here</small>';
  }
  function drag(node, fn) {
    function mv(e) { var r = node.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1))), Math.max(0, Math.min(1, (e.clientY - r.top) / (r.height || 1)))); }
    node.addEventListener('pointerdown', function (e) { e.preventDefault(); try { node.setPointerCapture(e.pointerId); } catch (x) {} node.__d = 1; mv(e); });
    node.addEventListener('pointermove', function (e) { if (node.__d) mv(e); });
    function up() { node.__d = 0; } node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up); node.addEventListener('lostpointercapture', up);
  }
  function shut() { if (!el) return; try { PAL().custom.commit(); } catch (e) {} el.remove(); el = null; D.removeEventListener('keydown', kd, true); try { window.hubR191 && window.hubR191.redraw(); } catch (e) {} var d = D.getElementById('r117Look'); if (d && window.hubPalette) { try { d.dispatchEvent(new Event('r231done')); } catch (e) {} } }
  function kd(e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }
  function open() {
    if (el) return; var P = PAL(); if (!P || !P.custom) return; C = P.custom.get(); st.c = hex2hsv(C.c) || [220, 0.8, 1]; on2 = !!C.c2; st.c2 = (C.c2 && hex2hsv(C.c2)) || [(st.c[0] + 40) % 360, st.c[1], st.c[2]]; tgt = 'c';
    el = D.createElement('div'); el.id = 'r231Pick'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Custom colour');
    el.innerHTML = '<div class="r231-card r118-box"><div class="r231-h"><b>Custom colour</b><button type="button" class="r231-x" data-r231="x" aria-label="Close">✕</button></div>' +
      '<div class="r231-tg"><button type="button" class="r231-t on" data-r231t="c"><b></b>Main colour</button><button type="button" class="r231-t off" data-r231t="c2"><b></b>Second colour</button><button type="button" class="r231-rm" data-r231="rm" hidden>Remove</button></div>' +
      '<div class="r231-sv" role="slider" aria-label="Shade"><i></i></div><div class="r231-hue" role="slider" aria-label="Colour"><i></i></div>' +
      '<div class="r231-row"><label>#<input class="r231-hex" maxlength="7" spellcheck="false" autocomplete="off" inputmode="text" aria-label="Hex colour"></label><span class="r231-used"></span><small>colour in use</small></div>' +
      '<div class="r231-prev"></div><div class="r231-rec"></div>' +
      '<div class="r231-bt"><button type="button" data-r231="reset">Back to Blood red</button><button type="button" class="p" data-r231="x">Done</button></div></div>';
    D.body.appendChild(el); drag(el.querySelector('.r231-sv'), function (x, y) { var a = cur(); a[1] = x; a[2] = 1 - y; push(); }); drag(el.querySelector('.r231-hue'), function (x) { var a = cur(); a[0] = x * 360; if (a[1] < 0.02) a[1] = 0.6; if (a[2] < 0.1) a[2] = 0.8; push(); });
    el.addEventListener('click', function (e) {
      if (e.target === el) return shut(); var b = e.target.closest('[data-r231],[data-r231t],[data-r231r]'); if (!b) return;
      if (b.hasAttribute('data-r231t')) { tgt = b.getAttribute('data-r231t'); if (tgt === 'c2' && !on2) { on2 = true; push(); } else paintUi(); return; }
      if (b.hasAttribute('data-r231r')) { var h = hex2hsv(b.getAttribute('data-r231r')); if (h) { if (tgt === 'c2') { st.c2 = h; on2 = true; } else st.c = h; push(); } return; }
      var a = b.getAttribute('data-r231'); if (a === 'x') shut(); else if (a === 'rm') { on2 = false; tgt = 'c'; P.custom.clear2(); paintUi(); } else if (a === 'reset') { P.custom.reset(); el.remove(); el = null; D.removeEventListener('keydown', kd, true); try { window.hubR191 && window.hubR191.redraw(); } catch (x) {} }
    });
    el.querySelector('.r231-hex').addEventListener('input', function (e) { var h = P.custom.hex(e.target.value); if (!h) return; var v = hex2hsv(h), a = cur(); if (v[1] === 0) v[0] = a[0]; if (tgt === 'c2') st.c2 = v; else st.c = v; push(); });
    D.addEventListener('keydown', kd, true); paintUi(); P.custom.live(C.c, C.c2);
  }
  function wait() { if (window.hubPalette && window.hubPalette.custom) { window.hubPalette.openPicker = open; } else setTimeout(wait, 100); }
  wait();
})();
