// ===== Round 419: Tether sling (r10), Well orbit (r11), Portal relay (r12), Moonlet assist (r13) extend Gravity assist; Singularity (m10); Orbit lanes (m11). =====
(function () {
  var W = window, D = document; if (W.hubR419 || !W.hubR312u || !W.hubR412) return; var U = W.hubR312u, api = W.hubR419 = { off: false }, KS = 'hub_r419_sing', KL = 'hub_r419_lane';
  function lv(id) { return api.off ? 0 : U.lv(id); }
  function launch(b, vx, vy) { try { W.hubR269a.launch(b, vx, vy, 0, 1); } catch (e) {} }
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toward(b, t, sp) { var dx = t.x - b.x, dy = t.y - b.y, d = Math.hypot(dx, dy) || 1; launch(b, dx / d * sp, dy / d * sp); }
  // ---- gravity assist add-ons: wrap the R412 assist (first step only)
  var base = W.hubR412.assist;
  api.extras = function () {
    var a = U.ast(), done = [], n, i; if (!a) return done; var m = U.disc() || U.moon() || { x: innerWidth / 2, y: 120, R: 50 };
    if ((n = lv('r10'))) { var te = W.hubR406te, rp = te ? te.ropes() : [], k = rp.map(function (r) { return r.b; }).indexOf(a); if (k >= 0) { te.cut(k); toward(a, m, 700 + 300 * n); done.push('sling'); } }
    if ((n = lv('r11'))) { var wg = W.hubR406wg, w = wg && wg.wells()[0]; if (w) { var dx = w.x - a.x, dy = w.y - a.y, d = Math.hypot(dx, dy) || 1, sp = 800 + 250 * n; launch(a, (dx / d * 0.6 - dy / d * 0.8) * sp, (dy / d * 0.6 + dx / d * 0.8) * sp); done.push('well'); } }
    if ((n = lv('r12'))) { var p = null; try { p = W.hubR312po.pairs().filter(function (q) { return q.o && q.b; })[0]; } catch (e) {} if (p) { toward(a, p.o, 700 + 250 * n); done.push('portal'); } }
    if ((n = lv('r13'))) { var ms = U.mls().slice(0, n >= 3 ? 99 : n); for (i = 0; i < ms.length; i++) toward(ms[i], { x: ms[i].x * 2 - m.x, y: ms[i].y * 2 - m.y }, 750); if (ms.length) done.push('moonlets'); }
    return done;
  };
  W.hubR412.assist = function (step) { var ok = base.apply(this, arguments); if (ok && !step) { try { api.extras(); } catch (e) {} } return ok; };
  // ---- orbit lanes: the engine asks whether two bodies are in different lanes
  api.shift = function () { var v = rd(KL, {}); wr(KL, { n: ((v.n | 0) + 1) % api.count() }); api.flash = performance.now(); return api.laneOf; };
  api.count = function () { return lv('m11') >= 3 ? 3 : 2; };
  api.laneOf = function (b) { if (b.kind !== 'ml') return (rd(KL, {}).n | 0) % api.count(); var i = U.mls().indexOf(b); return i < 0 ? 0 : (i + (lv('m11') >= 2 ? rd(KL, {}).n | 0 : 0)) % api.count(); };
  var lc = { t: 0, on: false };
  api.apart = function (a, b) { var now = performance.now(); if (now - lc.t > 400) { lc.t = now; lc.on = !!lv('m11'); } return lc.on && api.laneOf(a) !== api.laneOf(b); };
  // ---- singularity: today's well becomes a permanent black hole
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  api.days = function () { return rd(KS, {}).days || []; };
  api.here = function () { var v = rd(KS, {}); return lv('m10') && v.at && v.at.d === today() ? v.at : null; };
  api.make = function () {
    if (!lv('m10')) return false; var wg = W.hubR406wg, w = wg && wg.wells()[0], at = w ? { fx: w.x / innerWidth, fy: w.y / innerHeight } : { fx: 0.5, fy: 0.55 };
    var days = api.days().filter(function (d) { return d !== today(); }).concat([today()]).slice(-30); wr(KS, { days: days, at: { d: today(), fx: at.fx, fy: at.fy } }); run(); return true;
  };
  var on = false, cv = null, ray = 0;
  api.stepHole = function (dt, now) {
    var at = api.here(), n = lv('m10'); if (!at) return false; var h = { x: at.fx * innerWidth, y: at.fy * innerHeight };
    U.mls().concat(U.ast() ? [U.ast()] : []).forEach(function (b) {
      if (b.mode !== 'fly') return; var dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy) || 1, pull = (n >= 2 ? 2.2 : 1.2) * Math.min(1100, 9e6 / (d * d + 6000));
      if (d < 320) { b.vx += (dx / d * pull - dy / d * pull * 0.4) * dt; b.vy += (dy / d * pull + dx / d * pull * 0.4) * dt; b.t = Math.min(b.t || 0, 1.5); }
      if (n >= 3 && d < 22 && now - (b.r419 || 0) > 1500) { b.r419 = now; var a = now / 97; launch(b, Math.cos(a) * 950, Math.sin(a) * 950); }
    });
    if (cv) { var x = cv.getContext('2d'), c = U.col(); x.clearRect(0, 0, innerWidth, innerHeight); x.save(); x.translate(h.x, h.y); x.fillStyle = '#000'; x.shadowColor = 'rgb(' + c + ')'; x.shadowBlur = 24; x.beginPath(); x.arc(0, 0, 18, 0, 6.2832); x.fill(); x.rotate(now / 600); x.strokeStyle = 'rgba(' + c + ',.9)'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 0, 34, 12, 0, 0, 6.2832); x.stroke(); x.restore(); }
    return true;
  };
  function run() { if (on || !api.here()) return; on = true; cv = U.canvas('r419Sg', 8); U.add(function (dt, now) { var k = api.stepHole(dt, now); if (!k) { on = false; cv.getContext('2d').clearRect(0, 0, innerWidth, innerHeight); } return k; }); }
  // ---- chips
  function chip(id, txt, top, bottom, fn) {
    var b = D.createElement('button'); b.id = id; b.type = 'button'; b.textContent = txt; b.style.cssText = 'position:fixed;z-index:2147483100;min-width:48px;min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 11px Sora,system-ui,sans-serif;padding:0 10px;box-shadow:0 0 10px rgba(255,255,255,.2);' + (innerWidth <= 820 ? 'left:8px;top:calc(env(safe-area-inset-top) + ' + top + 'px)' : 'right:14px;bottom:' + bottom + 'px');
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(b); }); ['pointerdown', 'pointerup'].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); }); }); D.body.appendChild(b); return b;
  }
  api.chips = function () {
    var ae = D.activeElement; try { if (ae && ae.tagName === 'IFRAME') ae = ae.contentDocument.activeElement; } catch (e) {} var typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
    [['r419Sing', 'm10', 232, 272, 'Singularity', function () { api.make(); }], ['r419Lane', 'm11', 276, 316, 'Shift lanes', function () { api.shift(); }]].forEach(function (q) {
      var el = D.getElementById(q[0]); if (!lv(q[1])) { if (el) el.remove(); return; } if (!el) el = chip(q[0], q[4], q[2], q[3], q[5]); el.style.visibility = typing ? 'hidden' : '';
    });
  };
  setInterval(function () { try { api.chips(); run(); } catch (e) {} }, 1000);
})();
