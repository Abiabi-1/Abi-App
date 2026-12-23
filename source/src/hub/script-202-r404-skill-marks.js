// ===== Round 404: skill-tree batch 1 markers. Ricochet bounce markers 1 / 2 / 3 + endpoint (5, 59, 155), Pin orbit brackets on the pinned moonlets (14, 69), Meteor call hold ring + landing mark (4, 58, 154). Read-only overlay on its own canvas #r404Ov; nothing here changes game state. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404 || !U) return;
  var cv = null, cx = null, dirty = false, hold = null, marks = [], HOLD = 700;
  var api = W.hubR404 = { off: false, hold: 0 };
  function ensure() { if (!cv) { cv = U.canvas('r404Ov', 7); cx = cv.getContext('2d'); } }
  function lean() { return !!(W.__r348lean || D.documentElement.classList.contains('r348lean')); }
  function ring(c, x, y, r, a, w) { c.strokeStyle = 'rgba(' + U.col() + ',' + a + ')'; c.lineWidth = w || 1.5; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke(); }
  function dot(c, x, y, r, a) { c.fillStyle = 'rgba(' + U.col() + ',' + a + ')'; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
  // 5 / 59 / 155: origin at the real asteroid centre, bounce k carries k pips, endpoint = double ring + cross
  function drawRic(c, held, nb) {
    if (api.off || !held || !nb) return 0; var pts = W.hubR312tw && W.hubR312tw.path ? W.hubR312tw.path(held, nb) : null; if (!pts || pts.length < 2) return 0; var n = 0, i;
    dot(c, held.x, held.y, 3.2, .9); ring(c, held.x, held.y, 9, .5, 1.2); n++;
    for (i = 1; i < pts.length - 1; i++) { var p = pts[i], r = 5 + i * 1.6; ring(c, p.x, p.y, r, .85, 1.6); n++; for (var k = 0; k < i; k++) dot(c, p.x + (k - (i - 1) / 2) * 4.2, p.y, 1.3, .95); }
    var e = pts[pts.length - 1]; ring(c, e.x, e.y, 11, .9, 1.6); ring(c, e.x, e.y, 5, .6, 1.2);
    c.strokeStyle = 'rgba(' + U.col() + ',.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(e.x - 15, e.y); c.lineTo(e.x - 7, e.y); c.moveTo(e.x + 7, e.y); c.lineTo(e.x + 15, e.y); c.moveTo(e.x, e.y - 15); c.lineTo(e.x, e.y - 7); c.moveTo(e.x, e.y + 7); c.lineTo(e.x, e.y + 15); c.stroke(); n++;
    return n;
  }
  // 14 / 69: four corner brackets round each pinned moonlet (first N of the real moonlet list, as the engine pins them)
  function drawPin(c, ms, n, now) {
    if (api.off || !n) return 0; var cnt = 0; for (var i = 0; i < ms.length; i++) { var m = ms[i]; if (!(W.hubR404pin ? W.hubR404pin.is(i, n) : i < n)) continue; if (!m || m.mode !== 'orbit' || !(m.vis > .5) || !isFinite(m.x) || !isFinite(m.y)) continue;
      var r = 15 + (lean() ? 0 : Math.sin((now || 0) / 700 + i) * 1.2), s = 5; c.strokeStyle = 'rgba(' + U.col() + ',.7)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var x = m.x + q[0] * r, y = m.y + q[1] * r; c.moveTo(x, y - q[1] * s); c.lineTo(x, y); c.lineTo(x - q[0] * s, y); }); c.stroke(); cnt++; }
    return cnt;
  }
  // 4 / 58 / 154: ring fills while the finger / cursor is held; after the call an X mark fades at the landing spot
  function drawHold(c, x, y, p) { if (api.off) return 0; ring(c, x, y, 26, .25, 1.2); c.strokeStyle = 'rgba(' + U.col() + ',.9)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, 26, -1.5708, -1.5708 + 6.2832 * Math.min(1, p)); c.stroke(); dot(c, x, y, 2.4, .8); return 1; }
  function drawMark(c, x, y, a, order) { if (api.off) return 0; ring(c, x, y, 20 + (1 - a) * 14, a * .8, 1.6); c.strokeStyle = 'rgba(' + U.col() + ',' + a + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 8, y - 8); c.lineTo(x + 8, y + 8); c.moveTo(x + 8, y - 8); c.lineTo(x - 8, y + 8); c.stroke(); if (order) { c.fillStyle = 'rgba(' + U.col() + ',' + a + ')'; c.font = '600 11px system-ui'; c.textAlign = 'center'; c.fillText(String(order), x, y - 26); } return 1; }
  api.drawRic = drawRic; api.drawPin = drawPin; api.drawHold = drawHold; api.drawMark = drawMark;
  function wire(doc, ofs) {
    if (doc.__r404) return; doc.__r404 = 1;
    function inUi(t) { return t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],#r312Shop,#r312Pg,#r269Ast,#r270Lay,.r270-ml,#r191Moon,.entry,.hour-head'); }
    function end() { hold = null; }
    doc.addEventListener('pointerdown', function (e) { hold = null; if (api.off || !U.lv('a4') || e.button > 0 || inUi(e.target)) return; var o = ofs(); hold = { x: e.clientX + o[0], y: e.clientY + o[1], cx: e.clientX, cy: e.clientY, t: performance.now() }; }, true);
    doc.addEventListener('pointermove', function (e) { if (hold && Math.hypot(e.clientX - hold.cx, e.clientY - hold.cy) > 12) end(); }, true);
    ['pointerup', 'pointercancel', 'scroll'].forEach(function (n) { doc.addEventListener(n, end, true); });
  }
  U.wire(wire);
  var was = 0;
  U.add(function (dt, now) {
    var held = null, a5 = U.lv('a5'), m1 = U.lv('m1'), pn = [0, 1, 3, 99][m1] || 0, ms = null, act = false;
    if (api.off) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    try { held = a5 && W.hubR269a.aimv(); } catch (e) {}
    if (pn) ms = U.mls();
    var holdOn = hold && now ? (performance.now() - hold.t) : -1; if (hold && holdOn >= HOLD + 40) { marks.push({ x: hold.x, y: hold.y, t: performance.now(), n: U.lv('a4') >= 3 ? 1 : 0 }); hold = null; holdOn = -1; }
    marks = marks.filter(function (k) { return performance.now() - k.t < 1000; });
    act = !!(held || pn || holdOn >= 0 || marks.length);
    if (!act) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; api.hold = holdOn >= 0 ? 1 : 0;
    if (held) drawRic(cx, held, a5); if (pn && ms) drawPin(cx, ms, pn, now);
    if (holdOn >= 0) drawHold(cx, hold.x, hold.y, holdOn / HOLD);
    marks.forEach(function (k) { drawMark(cx, k.x, k.y, 1 - (performance.now() - k.t) / 1000, k.n ? 1 : 0); });
    return true;
  });
})();
