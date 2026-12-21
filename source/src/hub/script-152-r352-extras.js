// ===== Round 352: extras. (1) soft signature sounds on asteroid / moonlet hits (rarity family + material signature, follows the sound setting), (2) Phoenix rocket (Legendary, crate only), (3) Preview loadout: shows every equipped look together, changes nothing. =====
(function () {
  var W = window, D = document; if (W.hubR352x) return; var TAU = Math.PI * 2;
  function A() { return W.hubR349; } function H() { return W.hubR312; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  // ---- sounds
  var au = null, last = 0, FAM = { c: 170, r: 230, e: 300, l: 390, m: 480 };
  function soundOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.sound !== false && c.sound !== 0; } catch (e) { return true; } }
  function hsh(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function hitSound(id, strong) {
    var it = H() && H().byId[id]; if (!it || !it.r || it.r === 'c' && !it.id) return; var n = performance.now(); if (n - last < 140 || !soundOn()) return; last = n;
    try { var AC = W.AudioContext || W.webkitAudioContext; if (!AC) return; au = au || new AC(); if (au.state === 'suspended') au.resume(); var t0 = au.currentTime, base = (FAM[it.r] || 200) * (0.9 + (hsh(id) % 30) / 100), len = 0.16 + (it.r === 'm' ? 0.18 : it.r === 'l' ? 0.1 : 0);
      var buf = au.createBuffer(1, Math.floor(au.sampleRate * len), au.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      var src = au.createBufferSource(); src.buffer = buf; var f = au.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = base * 3; f.Q.value = 2.2; var g = au.createGain(); g.gain.value = 0.05 * (strong ? 1 : 0.6); src.connect(f); f.connect(g); g.connect(au.destination); src.start(t0);
      if (it.r !== 'c') { var o = au.createOscillator(), g2 = au.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(base, t0); o.frequency.exponentialRampToValueAtTime(base * (it.r === 'r' ? 1.1 : 1.5), t0 + len); g2.gain.setValueAtTime(0.0001, t0); g2.gain.exponentialRampToValueAtTime(0.018, t0 + 0.02); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + len + 0.1); o.connect(g2); g2.connect(au.destination); o.start(t0); o.stop(t0 + len + 0.12); } } catch (e) {}
  }
  // ---- Phoenix rocket (whole animated phoenix; local rocket coordinates 46 x 84, tip up)
  var PH = { id: 'sr_phoenix', s: 'liv', n: 'Phoenix', r: 'l', crate: 1, c: [255, 150, 50], lore: 'A whole phoenix in flight: wings beat, a feather tail streams ember light and the trail is a river of fire.', from: '2026-12-22', nofx: 1 };
  function phoenix(x, t, o) {
    var fl = Math.sin(t * 6), wing = 0.55 + 0.45 * fl, col = [255, 150, 50];
    x.save(); x.lineJoin = 'round';
    // tail feathers
    for (var k = -2; k <= 2; k++) { var L = 20 - Math.abs(k) * 2.5 + 3 * Math.sin(t * 5 + k), sw = k * 4.5 + 2 * Math.sin(t * 4 + k); var g = x.createLinearGradient(23, 62, 23 + sw, 62 + L); g.addColorStop(0, rgba([255, 210, 90], 0.95)); g.addColorStop(1, rgba([255, 70, 30], 0)); x.fillStyle = g; x.beginPath(); x.moveTo(21, 58); x.quadraticCurveTo(23 + sw * 0.6, 62 + L * 0.5, 23 + sw, 62 + L); x.quadraticCurveTo(25 + sw * 0.6, 62 + L * 0.5, 25, 58); x.closePath(); x.fill(); }
    // wings, mirrored, beating
    [-1, 1].forEach(function (sd) { x.save(); x.translate(23, 40); x.scale(sd, 1); x.rotate(-0.25 - 0.5 * wing); for (var f = 0; f < 5; f++) { var a = -0.2 + f * 0.2, len = 30 - f * 3; x.fillStyle = rgba(mix(f), 0.95); x.strokeStyle = 'rgba(255,230,160,.8)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(3, 0); x.quadraticCurveTo(3 + len * 0.55, -len * 0.45 - f * 2 + a * 10, 3 + len, -len * 0.25 + a * 14); x.quadraticCurveTo(3 + len * 0.55, len * 0.02, 3, 4); x.closePath(); x.fill(); x.stroke(); } x.restore(); });
    function mix(f) { var u = f / 4; return [255, Math.round(80 + 140 * (1 - u)), Math.round(30 + 40 * (1 - u))]; }
    // body, neck, head, crest, beak
    var bg = x.createLinearGradient(23, 14, 23, 66); bg.addColorStop(0, rgba([255, 190, 70], 1)); bg.addColorStop(1, rgba([200, 40, 20], 1)); x.fillStyle = bg; x.beginPath(); x.moveTo(23, 10); x.bezierCurveTo(31, 22, 30, 44, 26, 64); x.lineTo(20, 64); x.bezierCurveTo(16, 44, 15, 22, 23, 10); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,230,170,.7)'; x.lineWidth = 0.8; x.stroke();
    x.fillStyle = rgba([255, 225, 120], 1); x.beginPath(); x.arc(23, 12, 5, 0, TAU); x.fill(); x.fillStyle = rgba([255, 120, 40], 1); for (var c = -1; c <= 1; c++) { x.beginPath(); x.moveTo(23 + c * 2, 8); x.quadraticCurveTo(23 + c * 5, 1 - Math.abs(c) * 0, 23 + c * 3 + 2 * Math.sin(t * 6), -3); x.quadraticCurveTo(23 + c * 2.4, 4, 23 + c * 2, 8); x.fill(); }
    x.fillStyle = rgba([255, 255, 255], 1); x.beginPath(); x.arc(24.6, 11, 1, 0, TAU); x.fill(); x.fillStyle = 'rgb(70,30,10)'; x.beginPath(); x.moveTo(23, 14); x.lineTo(27, 17); x.lineTo(23, 17); x.closePath(); x.fill();
    x.globalCompositeOperation = 'lighter'; var gl = x.createRadialGradient(23, 36, 0, 23, 36, 30); gl.addColorStop(0, rgba(col, 0.35 + 0.15 * wing)); gl.addColorStop(1, rgba(col, 0)); x.fillStyle = gl; x.fillRect(-10, 0, 66, 84); x.restore();
  }
  function embers(x, pts, t, H2) { if (!pts || pts.length < 3) return; x.save(); x.globalCompositeOperation = 'lighter'; for (var i = 1; i < pts.length; i += 2) { var u = i / pts.length, a = Math.sin(i * 12.9898 + t) * 43758.5; a -= Math.floor(a); var px = pts[i].x + (a - 0.5) * H2 * 0.5 * (0.2 + u), py = pts[i].y + (((a * 9) % 1) - 0.5) * H2 * 0.3; var gr = x.createRadialGradient(px, py, 0, px, py, H2 * (0.07 + 0.05 * (1 - u))); gr.addColorStop(0, rgba([255, 220, 120], 0.9 * (1 - u))); gr.addColorStop(1, rgba([255, 80, 20], 0)); x.fillStyle = gr; x.beginPath(); x.arc(px, py, H2 * 0.12, 0, TAU); x.fill(); } x.restore(); }
  // ---- loadout preview
  function loadout() {
    var h = H(), a = A(); if (!h || !a) return; var old = D.getElementById('r352Lo'); if (old) old.remove();
    var slots = [['ast', 'Asteroid', 30], ['mlt', 'Moonlet', 22], ['liv', 'Rocket', 56], ['gate', 'Portal', 30], ['gun', 'Gun', 26]], el = D.createElement('div'); el.id = 'r352Lo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Loadout preview');
    el.innerHTML = '<div class="r352-lh"><b>Your loadout</b><button type="button" class="r312-b" data-lo="x" aria-label="Close">✕</button></div><div class="r352-lg">' + slots.map(function (s) { var id = h.eqId(s[0]); return '<figure><canvas width="150" height="' + (s[0] === 'liv' ? 150 : 110) + '" data-s="' + s[0] + '"></canvas><figcaption>' + s[1] + ': ' + (id && h.byId[id] ? h.byId[id].n : 'default') + '</figcaption></figure>'; }).join('') + '</div><p class="r352-ln">Preview only. Nothing is changed, bought or equipped.</p>';
    D.body.appendChild(el); var raf = 0, cvs = [].slice.call(el.querySelectorAll('canvas'));
    function fr(n) { var t = n / 1000; cvs.forEach(function (cv) { var s = cv.getAttribute('data-s'), x = cv.getContext('2d'), id = h.eqId(s), it = id && h.byId[id]; x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = '#02030a'; x.fillRect(0, 0, cv.width, cv.height); var sz = { ast: 30, mlt: 22, liv: 56, gate: 34, gun: 26 }[s];
      try { if (!it) it = s === 'ast' ? a.by.def_ast : s === 'mlt' ? a.by.def_mlt : s === 'liv' ? a.by.def_liv : s === 'gate' ? a.by.def_gate : null; if (it) a.paint(x, it, cv.width / 2, cv.height / 2, sz, t, { c: it.c, react: 0.15 * (1 + Math.sin(t * 2)), fl: 0.5 }); else if (W.hubR352g) W.hubR352g.paint(x, { id: 'gn_none' }, cv.width / 2, cv.height / 2, 26, t, {}); } catch (e) {} }); raf = requestAnimationFrame(fr); }
    raf = requestAnimationFrame(fr);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-lo=x]')) { cancelAnimationFrame(raf); el.remove(); } }); el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { cancelAnimationFrame(raf); el.remove(); } }); var b = el.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }
  function boot() {
    var a = A(), h = H(); if (!a || !a.L || !h || !h.addItems || !W.hubR352) return setTimeout(boot, 300);
    h.addItems([PH]); a.by[PH.id] = PH; var P0 = a.paint, N0 = a.isNew, H0 = a.has, HU = a.hull, FL = a.flame, TR = a.trail, HI = a.hit;
    a.paint = function (x, item, cx, cy, size, t, o) { if (item && item.id === PH.id) { o = o || {}; x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); var k = size / 84; x.scale(k, k); x.translate(-23, -42); phoenix(x, t, o); x.restore(); return; } return P0.apply(this, arguments); };
    a.isNew = function (id) { return id === PH.id || N0(id); }; a.has = function (i) { return !!i && (i.id === PH.id || H0(i)); };
    a.hull = function (x, id, t, o) { if (id === PH.id) return phoenix(x, t, o || {}); return HU.apply(this, arguments); };
    a.flame = function (x, id, fl, t, o) { if (id === PH.id) return; return FL.apply(this, arguments); };
    a.trail = function (x, id, pts, t, H2, o) { if (id === PH.id) { x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (var k = 1; k < Math.min(pts.length, 26); k++) { var u = k / 26; x.strokeStyle = rgba([255, 120 + 100 * (1 - u), 40], 0.7 * (1 - u)); x.lineWidth = Math.max(0.6, H2 * 0.16 * (1 - u)); x.beginPath(); x.moveTo(pts[k - 1].x, pts[k - 1].y); x.lineTo(pts[k].x, pts[k].y); x.stroke(); } x.restore(); embers(x, pts, t, H2); return; } return TR.apply(this, arguments); };
    a.hit = function (kind, tier, launch) { var r = HI.apply(this, arguments); try { if (!launch && (kind === 'ast' || kind === 'mlt')) { var id = h.eqId(kind); if (id) hitSound(id, tier >= 1); } } catch (e) {} return r; };
    // loadout button in the shop header
    setInterval(function () { var hd = D.querySelector('#r312Shop .r312-hd'); if (hd && !hd.querySelector('[data-a=r352_lo]')) { var b = D.createElement('button'); b.type = 'button'; b.className = 'r312-b'; b.setAttribute('data-a', 'r352_lo'); b.textContent = 'Preview loadout'; hd.appendChild(b); } }, 800);
    D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-a=r352_lo]'); if (b) { e.preventDefault(); loadout(); } }, true);
  }
  var st = D.createElement('style'); st.id = 'hubR352xst'; st.textContent = '#r352Lo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483200;width:min(94vw,560px);max-height:88vh;overflow:auto;padding:14px;border-radius:22px;background:#000;box-shadow:0 0 32px rgba(140,160,255,.35);color:#dfe5f5;font:13px/1.4 Sora,system-ui,sans-serif}.r352-lh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.r352-lg{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}#r352Lo figure{margin:0;text-align:center}#r352Lo canvas{width:100%;height:auto;border-radius:14px;display:block}#r352Lo figcaption{font-size:11px;opacity:.75;margin-top:4px}.r352-ln{opacity:.6;font-size:11px;margin:8px 0 0}';
  D.head.appendChild(st);
  W.hubR352x = { loadout: loadout, hitSound: hitSound, phoenix: PH };
  boot();
})();
