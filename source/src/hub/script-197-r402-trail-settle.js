// ===== Round 402: shop effects brief 81 (the trail shortens smoothly while the asteroid returns to orbit), 82 (no trail / glow trail while it is held for aiming, so the aim path stays visible). Only trims the trail history of the equipped shop asteroid look; nothing else changes.
(function () {
  var W = window; if (W.hubR402) return; var A = W.hubR349; if (!A || !A.feedAst || !A.trim) return;
  var api = { off: false, n: 0 }, old = A.feedAst;
  A.feedAst = function (o) {
    old.apply(this, arguments);
    try { if (api.off || !o) return; if (o.md === 'return') { A.trim(140); api.n++; } else if (o.md === 'held') { A.trim(0); api.n++; } } catch (e) {}
  };
  W.hubR402 = api;
})();
