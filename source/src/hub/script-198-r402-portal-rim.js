// ===== Round 402: shop effects brief 88 (portal rim stays visible against bright glows and the dark page): a thin dark outline just outside the opening plus a pale hairline on its edge, for every gate look. Only adds, drawn after the gate painter.
(function () {
  var W = window, A = W.hubR349; if (!A || !A.portal || W.hubR402p) return;
  var P0 = A.portal, api = { off: false };
  A.portal = function (x, id, L0, th, t, al, e) {
    var r = P0.apply(this, arguments);
    if (api.off) return r;
    try {
      var ee = e == null ? 1 : Math.max(0, Math.min(1, e)); x.save(); x.globalAlpha *= (al == null ? 1 : al) * ee;
      x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = Math.max(1.5, th * 0.07); x.beginPath(); x.ellipse(0, 0, L0 * 1.16, th * 1.16, 0, 0, Math.PI * 2); x.stroke();
      x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(235,240,255,0.32)'; x.lineWidth = Math.max(1, th * 0.03); x.beginPath(); x.ellipse(0, 0, L0 * 1.03, th * 1.03, 0, 0, Math.PI * 2); x.stroke();
      x.restore();
    } catch (e1) { try { x.restore(); } catch (e2) {} }
    return r;
  };
  W.hubR402p = api;
})();
