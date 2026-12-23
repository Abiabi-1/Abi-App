// ===== Round 404g: more skill marks, all read-only on one canvas #r404Wm. Cross-section labels (22, 77, 222), Mirror reflective bar (85, 130), Reverse flow in / out lines (84, 129, 229), Mothership ring marker (82, 227), Lasso selection rings (74, 168), Twin connection + meeting point (61, 157, 207). =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404w || !U || !W.hubR312po) return;
  var cv = null, cx = null, api = W.hubR404w = { off: false }, was = 0;
  function ensure() { if (!cv) { cv = U.canvas('r404Wm', 7); cx = cv.getContext('2d'); } }
  function lean() { return !!(W.__r348lean || document.documentElement.classList.contains('r348lean')); }
  function tan(q) { return { x: -Math.sin(q.ang), y: Math.cos(q.ang) }; }
  function nr(q) { return { x: -Math.cos(q.ang), y: -Math.sin(q.ang) }; }
  function arrow(c, x, y, ux, uy, L) { var ex = x + ux * L, ey = y + uy * L; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.moveTo(ex, ey); c.lineTo(ex - ux * 7 - uy * 4, ey - uy * 7 + ux * 4); c.moveTo(ex, ey); c.lineTo(ex - ux * 7 + uy * 4, ey - uy * 7 - ux * 4); c.stroke(); }
  function portals(c, pairs, lv) {
    if (api.off) return 0; var n = 0, col = U.col(); c.lineCap = 'round';
    pairs.forEach(function (p) { ['o', 'b'].forEach(function (s) { var q = p && p[s]; if (!q || !isFinite(q.x)) return; var other = p[s === 'o' ? 'b' : 'o'];
      if (lv.p3 && q.s) { c.font = '600 10px system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,240,225,.8)'; c.fillText(String(q.s), q.x, q.y - 40); n++; }
      if (lv.p8 && q.big) { c.setLineDash([2, 6]); c.strokeStyle = 'rgba(' + col + ',.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(q.x, q.y, 46, 0, 6.2832); c.stroke(); c.setLineDash([]); n++; }
      if (q.ang != null) {
        if (lv.p11 && !other) { var t = tan(q); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(q.x - t.x * 30, q.y - t.y * 30); c.lineTo(q.x + t.x * 30, q.y + t.y * 30); c.stroke(); var m = nr(q); c.strokeStyle = 'rgba(' + col + ',.55)'; c.lineWidth = 1.2; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(q.x + t.x * k * 11, q.y + t.y * k * 11); c.lineTo(q.x + t.x * k * 11 - m.x * 7, q.y + t.y * k * 11 - m.y * 7); c.stroke(); } n++; }
        if (lv.p10 && other) { var u = nr(q); c.strokeStyle = 'rgba(' + col + ',.5)'; c.lineWidth = 1.4; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(q.x - u.x * 52, q.y - u.y * 52); c.lineTo(q.x - u.x * 20, q.y - u.y * 20); c.stroke(); c.setLineDash([]); c.strokeStyle = 'rgba(255,240,225,.9)'; c.lineWidth = 2; arrow(c, q.x + u.x * 18, q.y + u.y * 18, u.x, u.y, 34); n++; }
      } }); });
    return n;
  }
  function lasso(c, pts, ms) {
    if (api.off || !pts || pts.length < 3) return 0; var n = 0;
    function inside(x, y) { var r = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { if (((pts[i].y > y) !== (pts[j].y > y)) && (x < (pts[j].x - pts[i].x) * (y - pts[i].y) / (pts[j].y - pts[i].y) + pts[i].x)) r = !r; } return r; }
    ms.forEach(function (m) { if (m && isFinite(m.x) && inside(m.x, m.y)) { c.strokeStyle = 'rgba(255,240,225,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, 18, 0, 6.2832); c.stroke(); n++; } });
    return n;
  }
  function twins(c, a, T) {
    if (api.off || !a || !T || !T.length) return 0; var n = 0; c.strokeStyle = 'rgba(' + U.col() + ',.45)'; c.lineWidth = 1.2; c.setLineDash([2, 5]);
    T.forEach(function (p) { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(p.x, p.y); c.stroke(); c.fillStyle = 'rgba(255,240,225,.85)'; c.beginPath(); c.arc((a.x + p.x) / 2, (a.y + p.y) / 2, 3, 0, 6.2832); c.fill(); n++; }); c.setLineDash([]); return n;
  }
  api.portals = portals; api.lasso = lasso; api.twins = twins;
  U.add(function () {
    var po = W.hubR312po, pairs = [], lv = { p3: U.lv('p3'), p8: U.lv('p8'), p10: U.lv('p10'), p11: U.lv('p11') }, lp = null, tw = null, a = null;
    if (api.off) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    try { pairs = po.pairs() || []; } catch (e) {} try { lp = W.hubR312mx && U.lv('m5') ? W.hubR312mx.lassoPts() : null; } catch (e) {} try { tw = U.lv('a7') && W.hubR312tw ? W.hubR312tw.list() : null; a = tw && tw.length ? U.ast() : null; } catch (e) {}
    var any = (pairs.length && (lv.p3 || lv.p8 || lv.p10 || lv.p11)) || lp || (tw && tw.length);
    if (!any) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1;
    if (pairs.length) portals(cx, pairs, lv); if (lp) lasso(cx, lp, U.mls().filter(function (m) { return m && m.mode === 'orbit'; })); if (a) twins(cx, a, tw);
    return true;
  });
})();
