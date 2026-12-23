// ===== Round 312 (stage 3d): Gravity touch (tree m3) and Magnet (tree a6, mouse only). Both pull the FREE asteroid (mode "fly") toward the pointer by adding speed each frame from outside the asteroid engine: m3 = hold a still finger / mouse on empty page area; a6 = hold Alt on a computer and move the mouse. =====
(function () {
  var W = window, D = document; if (W.hubR312pl) return;
  var P = { x: 0, y: 0, down: 0, alt: false, held: false, t0: 0, sx: 0, sy: 0 }, raf = 0, last = 0;
  function lv(i) { try { return W.hubR312tree.lv(i); } catch (e) { return 0; } }
  function B() { try { return W.hubR269a && W.hubR269a.b && W.hubR269a.b(); } catch (e) { return null; } }
  function inUi(t) { return t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],#r312Shop,#r312Pg,#r269Ast,#r270Lay,.r270-ml,#r191Moon'); }
  function loop(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now; var b = B(), g = lv('m3'), m = lv('a6'), act = (P.held && g) || (P.alt && m);
    if (b && b.mode === 'fly' && act) { var dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1, reach = P.held ? [0, 420, 520, 700][g] : 700, k = P.held ? [0, 1400, 2000, 2800][g] : [0, 900, 900, 900][m];
      var de = d; try { if (P.held && W.hubR404gs) de = W.hubR404gs.dist(-dx, -dy, d, P.x, P.y, g); } catch (e1) {} if (de < reach) { var f = k * (1 - de / reach) * dt; b.vx += dx / d * f; b.vy += dy / d * f; if (!P.held && m >= 2) { b.vx += -dy / d * 500 * dt; b.vy += dx / d * 500 * dt; } } }
    if (act || P.down) raf = requestAnimationFrame(loop); else raf = 0;
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function wire(doc, ofs) {
    if (doc.__r312pl) return; doc.__r312pl = 1; var tm = 0;
    doc.addEventListener('pointerdown', function (e) { if (e.button > 0 || inUi(e.target)) return; var o = ofs(); P.down = 1; P.x = e.clientX + o[0]; P.y = e.clientY + o[1]; P.sx = P.x; P.sy = P.y; P.held = false; clearTimeout(tm); if (lv('m3')) tm = setTimeout(function () { if (P.down && Math.hypot(P.x - P.sx, P.y - P.sy) < 14) { P.held = true; kick(); } }, 400); }, true);
    doc.addEventListener('pointermove', function (e) { var o = ofs(); P.x = e.clientX + o[0]; P.y = e.clientY + o[1]; if (e.pointerType === 'mouse') { var a = window.hubR355 ? window.hubR355.modOn(e, 'mag') : e.altKey; if (a !== P.alt) { P.alt = a; if (a) kick(); } } if (P.down && !P.held && Math.hypot(P.x - P.sx, P.y - P.sy) > 14) clearTimeout(tm); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { doc.addEventListener(n, function () { clearTimeout(tm); if (P.held && lv('m3') >= 2) { var b = B(); if (b && b.mode === 'fly') { var dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 300) { var s = 1100 * (1 - d / 300); b.vx += dx / d * s; b.vy += dy / d * s; } } } P.down = 0; P.held = false; }, true); });
    doc.addEventListener('keyup', function (e) { if (e.key === 'Alt') { if (P.alt && lv('a6') >= 3) { var b = B(); if (b && b.mode === 'fly') { var dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 400) { var s = 1300 * (1 - d / 400); b.vx += dx / d * s; b.vy += dy / d * s; } } } P.alt = false; } }, true);
  }
  function wireAll() { wire(D, function () { return [0, 0]; }); ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.body && !d.__r312pl) wire(d, function () { var r = f.getBoundingClientRect(); return [r.left, r.top]; }); } catch (e) {} }); }
  wireAll(); setInterval(wireAll, 2000);
  W.hubR312pl = { state: function () { return P; }, kick: kick };
})();
