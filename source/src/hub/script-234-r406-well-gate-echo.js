// ===== Round 406: Gravity well (tree a9), Home gate (p12), Echo (p13). Chips appear only for learned skills. =====
(function () {
  var W = window, D = document; if (W.hubR406wg || !W.hubR312u) return; var U = W.hubR312u, KG = 'hub_r406_gate', wells = [], echoes = [], rec = [], lastTrav = 0, saved = null, cv = null, placing = false, on = false;
  var api = W.hubR406wg = { off: false, life: 30000, wells: function () { return wells; }, echoes: function () { return echoes; } };
  function lv(id) { return api.off ? 0 : U.lv(id); }
  function bodies() { var a = U.ast(); return (a ? [a] : []).concat(U.mls()); }
  // ---- gravity well
  api.drop = function (x, y) { var n = lv('a9'); if (!n) return false; while (wells.length >= (n >= 2 ? 2 : 1)) wells.shift(); wells.push({ x: x, y: y, t: performance.now() }); run(); return true; };
  api.pull = function (b, w, dt) { var dx = w.x - b.x, dy = w.y - b.y, d = Math.hypot(dx, dy) || 1; if (d > 240 || d < 8) return 0; var a = Math.min(1100, 9e6 / (d * d + 6000)), nx = dx / d, ny = dy / d; b.vx += (nx * a - ny * a * 0.35) * dt; b.vy += (ny * a + nx * a * 0.35) * dt; return a; };
  // ---- home gate
  function gates() { try { var g = JSON.parse(localStorage.getItem(KG) || 'null'); return g && typeof g === 'object' ? g : {}; } catch (e) { return {}; } }
  function save(g) { try { localStorage.setItem(KG, JSON.stringify(g)); } catch (e) {} }
  api.gate = function () { var g = gates(); if (!lv('p12') || g.off) return null; var f = lv('p12') >= 2 && g.p ? g.p : { fx: 0.08, fy: 0.82 }; return { x: f.fx * innerWidth, y: f.fy * innerHeight }; };
  api.place = function (x, y) { if (lv('p12') < 2) return false; var g = gates(), h = g.h || []; if (g.p) h.unshift(g.p); g.h = h.slice(0, 3); g.p = { fx: Math.max(.04, Math.min(.96, x / innerWidth)), fy: Math.max(.08, Math.min(.92, y / innerHeight)) }; g.off = 0; save(g); run(); return true; };
  api.back = function () { if (lv('p12') < 3) return false; var g = gates(), h = g.h || []; if (!h.length) return false; var q = h.shift(); if (g.p) h.push(g.p); g.p = q; g.h = h.slice(0, 3); save(g); return true; };
  api.toggle = function () { var g = gates(); g.off = g.off ? 0 : 1; save(g); run(); return !g.off; };
  // called by the engine for a body in 'return' mode: first leg to the gate, then it comes out at the moon
  api.leg = function (b, dt) {
    var g = api.gate(); if (!g) { b.gt = null; return false; }
    if (b.retT === 0 && !b.gt) b.gt = { t: 0, x: b.x0, y: b.y0 };
    if (!b.gt) return false; b.gt.t += dt / 0.45; var e = Math.min(1, b.gt.t); b.x = b.gt.x + (g.x - b.gt.x) * e * e; b.y = b.gt.y + (g.y - b.gt.y) * e * e; b.retT = 0.0001;
    if (b.gt.t >= 1) { var m = U.disc(); b.x0 = m ? m.x : g.x; b.y0 = m ? m.y : g.y; b.x = b.x0; b.y = b.y0; b.retT = 0; b.retD = 0.6; b.gt = null; b.gtDone = performance.now(); run(); return false; }
    return true;
  };
  // ---- echo of the last portal throw
  api.ghost = function (path) { if (!lv('p13') || !path || path.length < 4) return false; saved = path.slice(); echoes = [{ p: saved, t: performance.now() + 400 }]; if (lv('p13') >= 2) echoes.push({ p: saved, t: performance.now() + 900 }); run(); return true; };
  api.entry = function () { if (lv('p13') < 3 || !saved) return false; echoes.push({ p: saved, t: performance.now() }); run(); return true; };
  if (U.on) U.on('launch', function () { api.entry(); });
  var crossedAt = 0;
  setInterval(function () {
    var a = U.ast(); if (!a || !lv('p13')) { rec = []; return; }
    var tv = null; try { tv = W.hubR312po && W.hubR312po.trav().last; } catch (e) {} var id = tv ? (tv.t || tv.x + tv.y) : 0; if (id && id !== lastTrav) { lastTrav = id; crossedAt = performance.now(); }
    if (a.mode === 'fly' || a.mode === 'held') { rec.push([a.x, a.y]); if (rec.length > 90) rec.shift(); } else { if (crossedAt && performance.now() - crossedAt < 5000) api.ghost(rec); crossedAt = 0; rec = []; }
  }, 45);
  function ring(cx, x, y, r, col, rot) { cx.save(); cx.translate(x, y); cx.rotate(rot); cx.strokeStyle = 'rgba(' + col + ',.85)'; cx.lineWidth = 2; cx.shadowColor = 'rgba(' + col + ',.9)'; cx.shadowBlur = 12; cx.beginPath(); cx.ellipse(0, 0, r, r * 0.42, 0, 0, 6.283); cx.stroke(); cx.restore(); }
  function step(dt, now) {
    cv = cv || U.canvas('r406Wg', 8); var cx = cv.getContext('2d'); cx.clearRect(0, 0, innerWidth, innerHeight);
    wells = wells.filter(function (w) { return lv('a9') && (w.drag || now - w.t < api.life); });
    wells.forEach(function (w) { bodies().forEach(function (b) { if (b.mode === 'fly') api.pull(b, w, dt); }); var c = U.col(); ring(cx, w.x, w.y, 22, c, now / 500); ring(cx, w.x, w.y, 13, c, -now / 350); });
    var g = api.gate(); if (g) { ring(cx, g.x, g.y, 20, '120,190,255', 0.3 + Math.sin(now / 900) * 0.2); ring(cx, g.x, g.y, 12, '255,150,60', -0.3); }
    echoes = echoes.filter(function (e) { var i = Math.floor((now - e.t) / 45); if (i < 0) return true; if (i >= e.p.length) return false; for (var k = 0; k < 7 && i - k >= 0; k++) { var q = e.p[i - k]; cx.fillStyle = 'rgba(' + U.col() + ',' + (0.4 - k * 0.055) + ')'; cx.beginPath(); cx.arc(q[0], q[1], 11 - k, 0, 6.283); cx.fill(); } return true; });
    if (!wells.length && !g && !echoes.length) { on = false; return false; }
    return true;
  }
  function run() { if (!on) { on = true; U.add(step); } }
  // ---- chips + gestures
  var bar = null;
  function chip(txt, fn) { var c = D.createElement('button'); c.type = 'button'; c.textContent = txt; c.style.cssText = 'min-width:48px;min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 11px Sora,system-ui,sans-serif;box-shadow:0 0 10px rgba(255,255,255,.2)'; c.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(c); }); ['pointerdown', 'pointerup'].forEach(function (t) { c.addEventListener(t, function (e) { e.stopPropagation(); }); }); return c; }
  api.sync = function () {
    var w = lv('a9') > 0, h = lv('p12') > 0, key = (w ? 'w' : '') + (h ? 'g' : '');
    if (bar && bar.__k !== key) { bar.remove(); bar = null; }
    if (!bar && key) { bar = D.createElement('div'); bar.id = 'r406Bar'; bar.__k = key; bar.style.cssText = 'position:fixed;z-index:2147483100;display:flex;gap:8px;' + (innerWidth <= 820 ? 'left:8px;top:calc(env(safe-area-inset-top) + 56px)' : 'right:14px;bottom:96px'); if (w) bar.appendChild(chip('Well', function (c) { placing = !placing; c.style.boxShadow = placing ? '0 0 16px rgba(255,255,255,.7)' : '0 0 10px rgba(255,255,255,.2)'; })); if (h) bar.appendChild(chip('Gate', function () { api.toggle(); })); D.body.appendChild(bar); }
    if (bar) { var ae = D.activeElement; try { if (ae && ae.tagName === 'IFRAME') ae = ae.contentDocument.activeElement; } catch (e) {} bar.style.visibility = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) ? 'hidden' : ''; }   // never over a box being typed in
    if (h && api.gate()) run();
  };
  setInterval(function () { try { api.sync(); } catch (e) {} }, 1000);
  var mx = null, my = null, drag = null, lastTap = 0;
  function near(x, y, q) { return q && Math.hypot(q.x - x, q.y - y) < 30; }
  U.wire(function (doc, ofs) {
    if (doc.__r406wg) return; doc.__r406wg = 1;
    function pt(e) { var o = ofs(); return [e.clientX + o[0], e.clientY + o[1]]; }
    doc.addEventListener('pointerdown', function (e) {
      var q = pt(e), x = q[0], y = q[1];
      if (placing && !U.inUi(e.target)) { e.preventDefault(); e.stopPropagation(); api.drop(x, y); placing = false; if (bar && bar.firstChild) bar.firstChild.style.boxShadow = '0 0 10px rgba(255,255,255,.2)'; return; }
      var w = lv('a9') >= 3 && wells.filter(function (z) { return near(x, y, z); })[0]; if (w) { e.preventDefault(); e.stopPropagation(); w.drag = true; drag = { w: w, id: e.pointerId }; return; }
      if (near(x, y, api.gate())) { e.preventDefault(); e.stopPropagation(); if (performance.now() - lastTap < 350) api.back(); lastTap = performance.now(); if (lv('p12') >= 2) drag = { gate: true, id: e.pointerId, x: x, y: y }; }
    }, true);
    doc.addEventListener('pointermove', function (e) { var q = pt(e); mx = q[0]; my = q[1]; if (!drag || e.pointerId !== drag.id) return; e.preventDefault(); if (drag.w) { drag.w.x = mx; drag.w.y = my; } else drag.last = q; }, true);
    ['pointerup', 'pointercancel'].forEach(function (t) { doc.addEventListener(t, function (e) { if (!drag || e.pointerId !== drag.id) return; if (drag.w) { drag.w.drag = false; drag.w.t = performance.now(); } else if (drag.last && Math.hypot(drag.last[0] - drag.x, drag.last[1] - drag.y) > 8) api.place(drag.last[0], drag.last[1]); drag = null; }, true); });
    doc.addEventListener('touchmove', function (e) { if (drag || placing) e.preventDefault(); }, { capture: true, passive: false });
    doc.addEventListener('keydown', function (e) { if ((e.key !== 'w' && e.key !== 'W') || e.ctrlKey || e.metaKey || e.altKey || !lv('a9') || mx === null) return; var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return; api.drop(mx, my); }, true);
  });
})();
