// ===== Round 400: shop effects brief 56 (thin edge light so a shop asteroid stays readable over bright and dark moon areas, in its own colour) and 85 (small pips so several moonlets stay tell-apart-able). Drawing only, through the A.post hook.
(function () {
  var W = window; if (W.hubR400) return; var A = W.hubR349; if (!A) return; var api = { off: false }, prev = A.post;
  function eqc(slot) { try { var id = W.hubR312 && W.hubR312.eqId(slot), i = id && W.hubR312.byId[id]; return i && i.c || null; } catch (e) { return null; } }
  A.post = function (cx, ast, ml, now, R) {
    if (prev) prev(cx, ast, ml, now, R); if (api.off) return;
    if (ast && R > 2 && ast.op > 0.05 && !ast.gone) { var c = W.hubTierOwn && W.hubTierOwn[W.hubR312.eqId('ast')] ? null : eqc('ast'); /* R446: a bare circle cuts through a wolf or a black hole */ if (c) { cx.save(); cx.globalAlpha = Math.min(1, ast.op) * 0.4; cx.strokeStyle = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; cx.lineWidth = Math.max(1, R * 0.06); cx.beginPath(); cx.arc(ast.x, ast.y, R * 1.02, 0, 6.2832); cx.stroke(); cx.restore(); } }
    if (ml && ml.size > 1) { var cm = eqc('mlt'); ml.forEach(function (m, el) { if (m.op < 0.05 || (el.classList && el.classList.contains('more'))) return; var n = ((m.i | 0) % 3) + 1, r = 7.5 * m.sc, x0 = m.x - (n - 1) * 2.2; cx.save(); cx.globalAlpha = Math.min(1, m.op) * 0.7; cx.fillStyle = cm ? 'rgb(' + cm[0] + ',' + cm[1] + ',' + cm[2] + ')' : '#fff'; for (var k = 0; k < n; k++) { cx.beginPath(); cx.arc(x0 + k * 4.4, m.y + r + 4, 1.1, 0, 6.2832); cx.fill(); } cx.restore(); }); }
  };
  W.hubR400 = api;
})();
