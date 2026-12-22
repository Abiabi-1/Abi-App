// ===== Round 403: shop effects brief 55 / 84 (visible object and effects settle together: opacity eased on entering / leaving / returning to orbit and re-fading in after the page was hidden or the shop was open), 79 (impact debris in the equipped look's own colour from the real contact point), 87 / 109 / 110 / 156 (after a portal jump the old trail is never joined to the new spot: a fresh streak starts at the exit pointing along the outgoing direction, and a soft ring marks the crossing at the exit opening). Drawn through A.post / A.hit / A.feedAst chaining. `off` flag switches all.
(function () {
  var W = window, A = W.hubR349; if (!A || !A.feedAst || W.hubR403) return;
  var api = { off: false, jumps: 0, deb: 0 }, sm = null, lastT = 0, lastP = null, exit = null, deb = [];
  function eqc(slot) { try { var id = W.hubR312 && W.hubR312.eqId(slot), i = id && W.hubR312.byId[id]; return i && i.c || null; } catch (e) { return null; } }
  var F0 = A.feedAst;
  A.feedAst = function (o) {
    try {
      if (!api.off && o) {
        var n = performance.now(), gap = n - lastT; lastT = n;
        if (sm == null || gap > 300) sm = 0;   // 84: fade in again after a pause (shop open, section hidden)
        var tgt = o.op || 0; sm += (tgt - sm) * 0.3; if (Math.abs(tgt - sm) < 0.01) sm = tgt; o.op = sm;   // 55: effects follow the eased opacity
        if (lastP && gap < 300) { var dx = o.x - lastP.x, dy = o.y - lastP.y; if (Math.hypot(dx, dy) > 150) { exit = { x: o.x, y: o.y, t: n, dx: 0, dy: 0, got: 0, px: lastP.x, py: lastP.y, ox: lastP.dx || 0, oy: lastP.dy || 0 }; api.jumps++; } else if (exit && !exit.got && Math.hypot(dx, dy) > 0.5) { exit.dx = dx; exit.dy = dy; exit.got = 1; } }
        lastP = { x: o.x, y: o.y, dx: lastP ? o.x - lastP.x : 0, dy: lastP ? o.y - lastP.y : 0 };
      }
    } catch (e) {}
    return F0.apply(this, arguments);
  };
  var H0 = A.hit;
  A.hit = function (kind, tier, launch, px, py) {
    H0.apply(this, arguments);
    try { if (!api.off && kind === 'ast' && !launch && px != null && !W.__r348lean) { var c = eqc('ast'); if (c) { var n = performance.now(), k = 6 + (tier | 0) * 2; for (var i = 0; i < k; i++) { var a = Math.random() * 6.2832, v = 30 + Math.random() * (55 + tier * 14); deb.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: n, r: 1 + Math.random() * 1.6, c: c }); } if (deb.length > 60) deb.splice(0, deb.length - 60); api.deb += k; } } } catch (e) {}
  };
  var P0 = A.post;
  A.post = function (cx, ast, ml, now, R) {
    if (P0) P0(cx, ast, ml, now, R);
    if (api.off) return;
    try {
      var n = performance.now();
      if (deb.length) { cx.save(); cx.globalCompositeOperation = 'lighter'; for (var i = deb.length - 1; i >= 0; i--) { var p = deb[i], u = (n - p.t0) / 700; if (u >= 1) { deb.splice(i, 1); continue; } var s = u * 0.7; cx.fillStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + (0.8 * (1 - u)).toFixed(3) + ')'; cx.beginPath(); cx.arc(p.x + p.vx * s, p.y + p.vy * s + 18 * s * s, Math.max(0.4, p.r * (1 - u * 0.5)), 0, 6.2832); cx.fill(); } cx.restore(); }
      if (exit) { var u2 = (n - exit.t) / 450; if (u2 >= 1) exit = null; else { var L = Math.hypot(exit.dx, exit.dy) || 1, ux = exit.got ? exit.dx / L : 1, uy = exit.got ? exit.dy / L : 0, col = eqc('ast') || [255, 190, 120], len = (R || 20) * (2.6 - 1.6 * u2), al = 0.6 * (1 - u2);
        cx.save(); cx.globalCompositeOperation = 'lighter'; var g = cx.createLinearGradient(exit.x, exit.y, exit.x - ux * len, exit.y - uy * len); g.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + al.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0)'); cx.strokeStyle = g; cx.lineWidth = Math.max(1.5, (R || 20) * 0.35 * (1 - u2)); cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(exit.x, exit.y); cx.lineTo(exit.x - ux * len, exit.y - uy * len); cx.stroke();
        cx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (al * 0.7).toFixed(3) + ')'; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(exit.x, exit.y, (R || 20) * (0.8 + u2 * 1.4), (R || 20) * (0.8 + u2 * 1.4) * 0.6, Math.atan2(uy, ux) + 1.5708, 0, 6.2832); cx.stroke(); cx.restore(); } }
    } catch (e) { try { cx.restore(); } catch (e2) {} }
  };
  W.hubR403 = api;
})();
