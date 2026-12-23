// ===== Round 412: Cargo bay (r7), Pilot (r8), Gravity assist (r9). Hooks __r258.go like script-125; bodies are only moved through launch and position while towed. =====
(function () {
  var W = window, D = document; if (W.hubR412 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR412 = { off: false }, KC = 'hub_r412_cargo';
  var TY = ['missile', 'meteors', 'blast'], fx = [], pilots = [], pt = { x: innerWidth / 2, y: innerHeight / 2 }, cv = null, on = false, bar = null;
  function lv(id) { return api.off ? 0 : U.lv(id); }
  function launch(b, vx, vy) { try { W.hubR269a.launch(b, vx, vy, 0, 1); } catch (e) {} }
  function moon() { return U.disc() || U.moon() || { x: innerWidth / 2, y: 120, R: 50 }; }
  api.sel = function () { var a; try { a = JSON.parse(localStorage.getItem(KC) || 'null'); } catch (e) {} a = (Array.isArray(a) ? a : ['missile']).filter(function (t) { return TY.indexOf(t) >= 0; }); return a.slice(0, lv('r7') >= 2 ? 2 : 1); };
  api.pick = function () {   // one payload: next type; two payloads: next pair
    var c = api.sel(), i = TY.indexOf(c[0]), n = [TY[(i + 1) % 3]]; if (lv('r7') >= 2) n.push(TY[(i + 2) % 3]); try { localStorage.setItem(KC, JSON.stringify(n)); } catch (e) {} return n;
  };
  api.fire = function (type) {
    var m = moon(), now = performance.now(), i;
    if (type === 'blast') { U.mls().concat(U.ast() ? [U.ast()] : []).forEach(function (b) { var dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1; launch(b, dx / d * 700, dy / d * 700); }); fx.push({ k: 'ring', x: m.x, y: m.y, t: now }); }
    else for (i = 0; i < (type === 'meteors' ? 7 : 1); i++) fx.push({ k: 'fall', x: type === 'meteors' ? m.x + (i - 3) * 60 : -20, y: type === 'meteors' ? -20 - i * 30 : innerHeight * 0.7, tx: m.x + (type === 'meteors' ? (i - 3) * 8 : 0), ty: m.y, t: now + i * 90 });
    run(); return true;
  };
  api.assist = function (step) {
    var a = U.ast(), l = lv('r9'); if (!a || !l) return false; var ms = U.mls(), t = l >= 2 && ms.length ? ms[(step | 0) % ms.length] : moon(), dx = t.x - a.x, dy = t.y - a.y, d = Math.hypot(dx, dy) || 1; launch(a, dx / d * 850, dy / d * 850); fx.push({ k: 'ring', x: a.x, y: a.y, t: performance.now() }); run();
    if (l >= 3 && (step | 0) < 2) setTimeout(function () { api.assist((step | 0) + 1); }, 900); return true;
  };
  function payload() { if (lv('r7')) api.sel().forEach(api.fire); }
  api.launched = function () { if (lv('r9')) setTimeout(function () { api.assist(0); }, 600); payload(); };
  api.landed = function () { if (lv('r7') >= 3) payload(); };
  api.pilot = function () {
    var l = lv('r8'); if (!l || pilots.length) return false; var t = performance.now(), m = moon();
    pilots = [0, 1].slice(0, l >= 3 ? 2 : 1).map(function (k) { return { x: m.x + (k ? 40 : -40), y: innerHeight - 60, t: t, k: k, tr: [] }; }); run(); return true;
  };
  api.pilots = function () { return pilots; }; api.fxn = function () { return fx.length; }; api.point = function (x, y) { pt = { x: x, y: y }; };
  api.stepPilot = function (p, dt, now) {
    var tx = pt.x + (p.k ? 44 : 0), dx = tx - p.x, dy = pt.y - p.y, d = Math.hypot(dx, dy), s = Math.min(d, 620 * dt); if (d > 2) { p.a = Math.atan2(dy, dx); p.x += dx / d * s; p.y += dy / d * s; } p.tr.push([p.x, p.y]); if (p.tr.length > 14) p.tr.shift();
    var a = lv('r8') >= 2 && p.k === 0 && U.ast(); if (a) { if (!p.tow && Math.hypot(a.x - p.x, a.y - p.y) < 40) p.tow = true; if (p.tow) { launch(a, (p.x - a.x) * 6, (p.y - a.y) * 6); } }
    return now - p.t < 5000;
  };
  function step(dt, now) {
    cv = cv || U.canvas('r412Fx', 9); var x = cv.getContext('2d'), c = U.col(); x.clearRect(0, 0, innerWidth, innerHeight);
    pilots = pilots.filter(function (p) { if (!lv('r8') || !api.stepPilot(p, dt, now)) return false; p.tr.forEach(function (q, i) { x.fillStyle = 'rgba(' + c + ',' + (i / 30).toFixed(2) + ')'; x.beginPath(); x.arc(q[0], q[1], 1 + i / 4, 0, 6.2832); x.fill(); });
      x.save(); x.translate(p.x, p.y); x.rotate((p.a === undefined ? -1.5708 : p.a)); x.fillStyle = 'rgb(30,26,30)'; x.strokeStyle = 'rgb(' + c + ')'; x.shadowColor = 'rgb(' + c + ')'; x.shadowBlur = 10; x.lineWidth = 1.5; x.beginPath(); x.moveTo(16, 0); x.lineTo(-9, 8); x.lineTo(-4, 0); x.lineTo(-9, -8); x.closePath(); x.fill(); x.stroke(); x.restore(); return true; });
    fx = fx.filter(function (f) {
      var u = (now - f.t) / (f.k === 'ring' ? 600 : 900); if (u >= 1) { if (f.k === 'fall') fx2.push({ k: 'ring', x: f.tx, y: f.ty, t: now, s: 0.35 }); return false; } if (u < 0) return true;
      if (f.k === 'ring') { x.strokeStyle = 'rgba(' + c + ',' + (1 - u).toFixed(2) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(f.x, f.y, 8 + u * 140 * (f.s || 1), 0, 6.2832); x.stroke(); }
      else { var px = f.x + (f.tx - f.x) * u * u, py = f.y + (f.ty - f.y) * u * u, qx = f.x + (f.tx - f.x) * Math.max(0, u - 0.08) * Math.max(0, u - 0.08), qy = f.y + (f.ty - f.y) * Math.max(0, u - 0.08) * Math.max(0, u - 0.08); x.strokeStyle = 'rgb(' + c + ')'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(qx, qy); x.lineTo(px, py); x.stroke(); }
      return true;
    }).concat(fx2.splice(0));
    if (!fx.length && !pilots.length) { x.clearRect(0, 0, innerWidth, innerHeight); on = false; return false; } return true;
  }
  var fx2 = [];
  function run() { if (!on) { on = true; U.add(step); } }
  function hook() {
    try { var f = D.getElementById('fDay'), r = f && f.contentWindow && f.contentWindow.__r258; if (!r || r.__r412) return; r.__r412 = 1; var g = r.go;
      r.go = function (o) { var ok = g.apply(this, arguments); if (ok && !(o && o.twin)) { try { api.launched(); setTimeout(api.landed, 2800); } catch (e) {} } return ok; }; } catch (e) {}
  }
  function chip(id, txt, top, bottom, fn) {
    var b = D.createElement('button'); b.id = id; b.type = 'button'; b.textContent = txt; b.style.cssText = 'position:fixed;z-index:2147483100;min-width:48px;min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 11px Sora,system-ui,sans-serif;padding:0 10px;box-shadow:0 0 10px rgba(255,255,255,.2);' + (innerWidth <= 820 ? 'left:8px;top:calc(env(safe-area-inset-top) + ' + top + 'px)' : 'right:14px;bottom:' + bottom + 'px');
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(b); }); ['pointerdown', 'pointerup'].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); }); }); D.body.appendChild(b); return b;
  }
  api.chips = function () {
    var ae = D.activeElement; try { if (ae && ae.tagName === 'IFRAME') ae = ae.contentDocument.activeElement; } catch (e) {} var typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
    [['r412Cargo', 'r7', 144, 184, function () { return 'Cargo: ' + api.sel().join(' + '); }, function (b) { api.pick(); b.textContent = 'Cargo: ' + api.sel().join(' + '); }], ['r412Pilot', 'r8', 188, 228, function () { return 'Pilot'; }, function () { api.pilot(); }]].forEach(function (q) {
      var el = D.getElementById(q[0]); if (!lv(q[1])) { if (el) el.remove(); return; } if (!el) el = chip(q[0], q[4](), q[2], q[3], q[5]); el.style.visibility = typing ? 'hidden' : '';
    });
  };
  setInterval(function () { try { hook(); api.chips(); } catch (e) {} }, 1000); hook();
  U.wire(function (doc, ofs) {
    if (doc.__r412) return; doc.__r412 = 1;
    ['pointerdown', 'pointermove'].forEach(function (t) { doc.addEventListener(t, function (e) { var o = ofs(); pt = { x: e.clientX + o[0], y: e.clientY + o[1] }; }, true); });
    doc.addEventListener('touchmove', function (e) { if (pilots.length) e.preventDefault(); }, { capture: true, passive: false });
  });
})();
