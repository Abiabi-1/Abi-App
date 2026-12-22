// ===== Round 399: shop effects brief 86: a subtle, brief mutual glow when the asteroid passes a moonlet (drawing only, no physics).
(function () {
  var W = window; if (W.hubR399) return; var A = W.hubR349; if (!A) return;
  var api = { off: false, last: 0 };
  A.post = function (cx, ast, ml, now, R) {
    if (api.off || !ast || !R || ast.op < 0.05 || ast.gone || !ml || !ml.size) return;
    ml.forEach(function (m, el) {
      if (m.op < 0.05 || (el.classList && el.classList.contains('more'))) return;
      var d = Math.hypot(m.x - ast.x, m.y - ast.y), reach = R * 2.8; if (d > reach || d < 1) return;
      var k = 1 - d / reach; k = k * k * 0.32; var c = (A.itm && A.itm(0)) || null;
      cx.save(); cx.globalCompositeOperation = 'lighter';
      [[ast.x, ast.y, R * 1.5], [m.x, m.y, 7.5 * m.sc * 2.4]].forEach(function (g) { var gr = cx.createRadialGradient(g[0], g[1], 0, g[0], g[1], g[2]); gr.addColorStop(0, 'rgba(255,225,200,' + k.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,225,200,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(g[0], g[1], g[2], 0, 6.2832); cx.fill(); });
      cx.restore(); api.last = now;
    });
  };
  W.hubR399 = api;
})();
