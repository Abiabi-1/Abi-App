// ===== Round 392: gate colour rim. In the real app the orange and the blue portal of a pair looked identical for every gate skin except the default one (the engine only told the default gate its colour), and the very dark Ashen Door nearly vanished on the black page. script-120 now sets W.__r392c = 'o' | 'b' while a gate skin is drawn; this thin additive rim in that colour (orange / blue) marks which portal is which and keeps dark gates visible. Only adds.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR392) return;
  var COL = { o: '255,140,40', b: '70,160,255' };
  var P0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = P0.apply(this, arguments);
    rim(x,id,L0,th,al,e);return r;
  };
  function rim(x,id,L0,th,al,e) {
    var k = W.__r392c;
    if (W.hubR392.off || !k || !COL[k] || id === 'def_gate') return;
    try {
      var ee = e == null ? 1 : MxMn(e); x.save(); x.globalAlpha *= (al == null ? 1 : al) * ee; x.globalCompositeOperation = 'lighter';
      x.strokeStyle = 'rgba(' + COL[k] + ',0.22)'; x.lineWidth = Math.max(2, th * 0.16); x.beginPath(); x.ellipse(0, 0, L0 * 1.1, th * 1.1, 0, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = 'rgba(' + COL[k] + ',0.7)'; x.lineWidth = Math.max(1, th * 0.05); x.beginPath(); x.ellipse(0, 0, L0 * 1.08, th * 1.08, 0, 0, Math.PI * 2); x.stroke();
      x.restore();
    } catch (e1) { try { x.restore(); } catch (e2) {} }
  }
  function MxMn(v) { return Math.max(0, Math.min(1, v)); }
  W.hubR392 = { rim:rim, off: false, version: 1 };
})();
