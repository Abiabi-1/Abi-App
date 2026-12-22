// ===== Round 404e: portal marks. Chain order numerals on both ends of every complete pair while Portal chain (p7) is learned (81, 126, 226); Collapse (p9) countdown ring + dashed reach circle round each black hole (83, 128, 178). Read-only, own canvas #r404Po. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404o || !U || !W.hubR312po) return;
  var cv = null, cx = null, api = W.hubR404o = { off: false }, was = 0;
  function ensure() { if (!cv) { cv = U.canvas('r404Po', 7); cx = cv.getContext('2d'); } }
  function chain(c, pairs) {
    if (api.off) return 0; var full = [], n = 0; pairs.forEach(function (p, k) { if (p && p.o && p.b) full.push(k); }); if (full.length < 2) return 0; var col = U.col();
    c.font = '700 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    full.forEach(function (k, i) { ['o', 'b'].forEach(function (s) { var q = pairs[k][s]; if (!q || !isFinite(q.x)) return; var y = q.y + 34; c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.arc(q.x, y, 8, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(' + col + ',.85)'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = 'rgba(255,240,225,.95)'; c.fillText(String(i + 1), q.x, y + .5); n++; }); });
    return n;
  }
  function holes(c, hs, now) {
    if (api.off) return 0; var n = 0, col = U.col(); hs.forEach(function (h) { if (!h || h.done) return; var f = Math.max(0, Math.min(1, 1 - (now - h.t) / (h.dur || 8000))); if (f <= 0) return;
      c.setLineDash([3, 9]); c.strokeStyle = 'rgba(' + col + ',.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(h.x, h.y, h.reach || 280, 0, 6.2832); c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(255,240,225,.85)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(h.x, h.y, 30, -1.5708, -1.5708 + 6.2832 * f); c.stroke(); n++; });
    return n;
  }
  api.chain = chain; api.holes = holes;
  U.add(function (dt, now) {
    var po = W.hubR312po, pairs = [], hs = []; try { pairs = po.pairs() || []; hs = po.holes() || []; } catch (e) {}
    var ch = !api.off && U.lv('p7') && pairs.filter(function (p) { return p && p.o && p.b; }).length >= 2, hh = !api.off && U.lv('p9') && hs.length;
    if (!ch && !hh) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; if (ch) chain(cx, pairs); if (hh) holes(cx, hs, performance.now()); return true;
  });
})();
