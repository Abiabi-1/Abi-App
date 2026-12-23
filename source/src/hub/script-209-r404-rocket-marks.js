// ===== Round 404h: rocket-side marks, read-only on #r404Rk. Dock (10, 65, 110, 160, 210): arc round the docked rocket showing the time left + a line to the moon centre. Landing flag (13, 68, 113, 163): base ring on the moon surface and an outgoing-direction tick. Missiles (12, 67, 112, 162): crosshair on each live missile's target. Wingmen (11, 66, 111, 161): dotted line from the launch point to the target. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404r || !U || !W.hubR312rk || !W.hubR312fx) return;
  var cv = null, cx = null, api = W.hubR404r = { off: false }, was = 0, DW = 12000;
  function ensure() { if (!cv) { cv = U.canvas('r404Rk', 7); cx = cv.getContext('2d'); } }
  function dockMark(c, d, m, now) {
    if (api.off || !d || !isFinite(d.x) || !isFinite(d.y)) return 0; var f = Math.max(0, Math.min(1, (d.until - now) / DW)), n = 1; c.lineCap = 'round';
    c.strokeStyle = 'rgba(' + U.col() + ',.25)'; c.lineWidth = 1.2; c.beginPath(); c.arc(d.x, d.y, 24, 0, 6.2832); c.stroke();
    c.strokeStyle = 'rgba(255,240,225,.85)'; c.lineWidth = 2.2; c.beginPath(); c.arc(d.x, d.y, 24, -1.5708, -1.5708 + 6.2832 * f); c.stroke();
    if (m && isFinite(m.x)) { c.setLineDash([3, 6]); c.strokeStyle = 'rgba(' + U.col() + ',.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(m.x, m.y); c.stroke(); c.setLineDash([]); n++; }
    return n;
  }
  function flagMark(c, f, now) {
    if (api.off || !f || !isFinite(f.x)) return 0; var p = .5 + .5 * Math.sin((now || 0) / 400), n = 1; c.strokeStyle = 'rgba(' + U.col() + ',' + (.5 + .3 * p) + ')'; c.lineWidth = 1.6; c.beginPath(); c.arc(f.x, f.y, 9 + p * 2, 0, 6.2832); c.stroke();
    c.strokeStyle = 'rgba(255,240,225,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x + Math.cos(f.a) * 12, f.y + Math.sin(f.a) * 12); c.lineTo(f.x + Math.cos(f.a) * 30, f.y + Math.sin(f.a) * 30); c.stroke(); return n;
  }
  function bodies(c, A) {
    if (api.off || !A) return 0; var n = 0, seen = {}; c.lineWidth = 1.4;
    A.forEach(function (b) {
      if (!b) return; if (b.k === 'm' && isFinite(b.tx) && isFinite(b.ty)) { var key = Math.round(b.tx / 6) + ',' + Math.round(b.ty / 6); if (seen[key]) return; seen[key] = 1; c.strokeStyle = 'rgba(255,240,225,.8)'; c.beginPath(); c.arc(b.tx, b.ty, 11, 0, 6.2832); c.moveTo(b.tx - 17, b.ty); c.lineTo(b.tx - 7, b.ty); c.moveTo(b.tx + 7, b.ty); c.lineTo(b.tx + 17, b.ty); c.moveTo(b.tx, b.ty - 17); c.lineTo(b.tx, b.ty - 7); c.moveTo(b.tx, b.ty + 7); c.lineTo(b.tx, b.ty + 17); c.stroke(); n++; }
      else if (b.k === 'w' && isFinite(b.x0) && isFinite(b.tx)) { c.setLineDash([2, 6]); c.strokeStyle = 'rgba(' + U.col() + ',.4)'; c.beginPath(); c.moveTo(b.x0, b.y0); c.lineTo(b.tx, b.ty); c.stroke(); c.setLineDash([]); n++; }
    });
    return n;
  }
  api.dock = dockMark; api.flag = flagMark; api.bodies = bodies;
  U.add(function (dt, now) {
    var d = null, f = null, A = null; if (api.off) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    try { d = U.lv('r3') ? W.hubR312fx.dockOn() : null; f = U.lv('r6') ? W.hubR312rk.flagAt() : null; A = (U.lv('r4') || U.lv('r5')) ? W.hubR312rk.bodies() : null; } catch (e) {}
    if (A && !A.length) A = null; if (!d && !f && !A) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; var t = performance.now(); if (d) dockMark(cx, d, U.moon(), t); if (f) flagMark(cx, f, t); if (A) bodies(cx, A); return true;
  });
})();
