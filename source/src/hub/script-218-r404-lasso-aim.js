// ===== Round 404q: Lasso III aim (118, 218). After a loop at Lasso III the group stays marked for 6 s: tap a marked moonlet to take it out of the group (218), then drag anywhere to choose the fling direction (118; the group leaves along the drag, speed from the drag length). A plain tap on empty page sends the group the old way (asteroid / moon). Hook: `hubR404ls.hold(got, toward)` in script-130 endLasso. Own canvas #r404Ls. =====
(function () {
  var W = window, U = W.hubR312u; if (W.hubR404ls || !U) return;
  var cv = null, cx = null, was = 0, H = null, drag = null, api = W.hubR404ls = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Ls', 7); cx = cv.getContext('2d'); } }
  api.state = function () { return H ? { n: H.g.length, until: H.until } : null; };
  api.hold = function (got, toward) { if (api.off || !got || !got.length) return false; H = { g: got.slice(), toward: toward, until: performance.now() + 6000 }; drag = null; return true; };
  api.cancel = function () { H = null; drag = null; };
  // direction from the drag; returns how many moonlets were sent
  api.release = function (dx, dy) { if (!H) return 0; var h = H, L = Math.hypot(dx, dy), n = 0; H = null; drag = null; if (L < 18) { var a = U.ast(), d = U.disc(); h.g.forEach(function (m, i) { var t = a && a.mode === 'fly' ? a : d; if (t) { h.toward(m, t.x, t.y, 1000 + i * 100); n++; } }); return n; }
    var ux = dx / L, uy = dy / L, sp = Math.max(700, Math.min(1800, L * 6)); h.g.forEach(function (m, i) { h.toward(m, m.x + ux * 1000, m.y + uy * 1000, sp + i * 80); n++; }); return n; };
  api.toggle = function (x, y) { if (!H) return false; var best = -1, bd = 34; H.g.forEach(function (m, i) { var dd = Math.hypot(m.x - x, m.y - y); if (dd < bd) { bd = dd; best = i; } }); if (best < 0) return false; H.g.splice(best, 1); if (!H.g.length) H = null; return true; };
  api.draw = function (c, g, dr) { var col = U.col(), n = 0; c.lineWidth = 1.6; g.forEach(function (m) { c.strokeStyle = 'rgba(' + col + ',.85)'; c.beginPath(); c.arc(m.x, m.y, 20, 0, 6.2832); c.stroke(); c.fillStyle = 'rgba(' + col + ',.9)'; c.beginPath(); c.arc(m.x + 14, m.y - 14, 3, 0, 6.2832); c.fill(); n++; });
    if (dr) { c.strokeStyle = 'rgba(255,240,225,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(dr.x0, dr.y0); c.lineTo(dr.x1, dr.y1); c.stroke(); var an = Math.atan2(dr.y1 - dr.y0, dr.x1 - dr.x0); c.beginPath(); c.moveTo(dr.x1, dr.y1); c.lineTo(dr.x1 - Math.cos(an - .5) * 12, dr.y1 - Math.sin(an - .5) * 12); c.moveTo(dr.x1, dr.y1); c.lineTo(dr.x1 - Math.cos(an + .5) * 12, dr.y1 - Math.sin(an + .5) * 12); c.stroke(); n++; } return n; };
  U.wire(function (doc, ofs) {
    if (doc.__r404ls) return; doc.__r404ls = 1;
    doc.addEventListener('pointerdown', function (e) { if (!H || e.button > 0 || U.inUi(e.target)) return; var o = ofs(), x = e.clientX + o[0], y = e.clientY + o[1]; e.stopPropagation(); e.preventDefault(); if (api.toggle(x, y)) { drag = null; return; } drag = { x0: x, y0: y, x1: x, y1: y }; }, true);
    doc.addEventListener('pointermove', function (e) { if (!H || !drag) return; var o = ofs(); drag.x1 = e.clientX + o[0]; drag.y1 = e.clientY + o[1]; e.stopPropagation(); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { doc.addEventListener(n, function (e) { if (!H || !drag) return; e.stopPropagation(); var d = drag; api.release(d.x1 - d.x0, d.y1 - d.y0); }, true); });
  });
  U.add(function () {
    if (H && performance.now() > H.until) H = null;
    if (!H) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; api.draw(cx, H.g, drag); return true;
  });
})();
