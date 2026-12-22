// ===== Round 404b: Link lines extras (15, 70, 71, 115, 165). Direction chevrons on every link (same order as the cage in script-130), a sweep that lights the cage one link after another and then the complete shape. Own canvas #r404Lk, read-only. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404l || !U) return;
  var cv = null, cx = null, api = W.hubR404l = { off: false }, ph = 0, was = 0, lastAt = 0;
  function ensure() { if (!cv) { cv = U.canvas('r404Lk', 7); cx = cv.getContext('2d'); } }
  function lean() { return !!(W.__r348lean || document.documentElement.classList.contains('r348lean')); }
  function order(ms) { return ms.slice().sort(function (p, q) { return Math.atan2(p.y - ms[0].y, p.x - ms[0].x) - Math.atan2(q.y - ms[0].y, q.x - ms[0].x); }); }
  function chev(c, s, closed) {
    if (api.off || s.length < 2) return 0; var n = s.length, cnt = 0; c.strokeStyle = 'rgba(' + U.col() + ',' + (closed ? .7 : .5) + ')'; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round';
    for (var i = 0; i < n - (closed ? 0 : 1); i++) { var A = s[i], B = s[(i + 1) % n], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy); if (L < 40) continue; dx /= L; dy /= L; var mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      c.beginPath(); c.moveTo(mx - dx * 5 - dy * 4, my - dy * 5 + dx * 4); c.lineTo(mx + dx * 3, my + dy * 3); c.lineTo(mx - dx * 5 + dy * 4, my - dy * 5 - dx * 4); c.stroke(); cnt++; }
    return cnt;
  }
  // p = 0..1 along the whole perimeter: segments are lit in order, the head carries a soft dot
  function sweep(c, s, closed, p) {
    if (api.off || s.length < 2) return 0; var n = s.length, segs = n - (closed ? 0 : 1), tot = 0, L = [], i; for (i = 0; i < segs; i++) { var d = Math.hypot(s[(i + 1) % n].x - s[i].x, s[(i + 1) % n].y - s[i].y); L.push(d); tot += d; } if (tot < 1) return 0;
    var left = p * tot, lit = 0, hx = s[0].x, hy = s[0].y; c.strokeStyle = 'rgba(' + U.col() + ',.85)'; c.lineWidth = 2.2; c.lineCap = 'round';
    for (i = 0; i < segs && left > 0; i++) { var A = s[i], B = s[(i + 1) % n], f = Math.min(1, left / (L[i] || 1)); hx = A.x + (B.x - A.x) * f; hy = A.y + (B.y - A.y) * f; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(hx, hy); c.stroke(); left -= L[i]; lit++; }
    c.fillStyle = 'rgba(255,240,225,.95)'; c.beginPath(); c.arc(hx, hy, 3, 0, 6.2832); c.fill();
    if (closed && p >= .999 && n >= 3) { c.fillStyle = 'rgba(' + U.col() + ',.1)'; c.beginPath(); c.moveTo(s[0].x, s[0].y); for (i = 1; i < n; i++) c.lineTo(s[i].x, s[i].y); c.closePath(); c.fill(); }
    return lit;
  }
  api.chev = chev; api.sweep = sweep; api.order = order;
  U.add(function (dt, now) {
    var l2 = api.off ? 0 : U.lv('m2'); if (!l2) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    var ms = U.mls().filter(function (m) { return m && m.mode === 'orbit' && m.vis > .5 && isFinite(m.x) && isFinite(m.y); });
    if (ms.length < 2) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; var s = order(ms), closed = l2 >= 3;
    chev(cx, s, closed);
    if (!lean()) { ph += dt / 6; if (ph > 1) ph = 0; var p = Math.min(1, ph / .45); if (ph < .6) sweep(cx, s, closed, p); }   // sweep 2.7 s, rests until 6 s
    return true;
  });
})();
