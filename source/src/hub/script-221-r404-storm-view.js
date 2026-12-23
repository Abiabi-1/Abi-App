// ===== Round 404t: Portal storm III view (123, 173, 223). While a storm runs at Storm III: the chosen focus region is outlined (left / right half, ring round the nearest ends, ring round the last pair), a bar shows the time left and an "End storm" button stops it early. Read-only apart from the end button (hubR312fx.endStorm). Own canvas #r404St + button #r404StEnd. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404st || !U || !W.hubR312fx || !W.hubR312fx.stormInfo) return;
  var cv = null, cx = null, was = 0, btn = null, api = W.hubR404st = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404St', 7); cx = cv.getContext('2d'); } }
  function ends() { var o = []; try { W.hubR312po.pairs().forEach(function (p) { ['o', 'b'].forEach(function (k) { if (p[k]) o.push(p[k]); }); }); } catch (e) {} return o; }
  function focus() { try { return (W.hubR367 && W.hubR367.cfg().storm) || ''; } catch (e) { return ''; } }
  // draws the focus outline; returns number of shapes
  api.outline = function (c, f, es, moon, w, h) {
    var col = U.col(), n = 0; c.strokeStyle = 'rgba(' + col + ',.7)'; c.fillStyle = 'rgba(' + col + ',.05)'; c.lineWidth = 1.6; c.setLineDash([8, 6]);
    if (f === 'left' || f === 'right') { var x0 = f === 'left' ? 4 : w / 2, x1 = f === 'left' ? w / 2 : w - 4; c.fillRect(x0, 4, x1 - x0, h - 8); c.strokeRect(x0, 4, x1 - x0, h - 8); n++; }
    else if (f === 'near' && moon && es.length) { var o = es.slice().sort(function (a, b) { return Math.hypot(a.x - moon.x, a.y - moon.y) - Math.hypot(b.x - moon.x, b.y - moon.y); }).slice(0, Math.max(1, Math.ceil(es.length / 2))), r = 0; o.forEach(function (e) { r = Math.max(r, Math.hypot(e.x - moon.x, e.y - moon.y)); }); c.beginPath(); c.arc(moon.x, moon.y, r + 24, 0, 6.2832); c.stroke(); n++; }
    else if (f === 'last') { es.slice(-2).forEach(function (e) { c.beginPath(); c.arc(e.x, e.y, 32, 0, 6.2832); c.stroke(); n++; }); }
    c.setLineDash([]); return n;
  };
  // remaining-time bar at the bottom centre; frac 0..1
  api.bar = function (c, frac, w, h) { var bw = Math.min(220, w * .5), x = (w - bw) / 2, y = h - 28; c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, bw, 4); c.fillStyle = 'rgba(' + U.col() + ',.95)'; c.fillRect(x, y, bw * Math.max(0, Math.min(1, frac)), 4); return 1; };
  function button(show) {
    if (show && !btn) { btn = D.createElement('button'); btn.id = 'r404StEnd'; btn.type = 'button'; btn.textContent = 'End storm'; btn.className = 'r118-box'; btn.style.cssText = 'position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:60;padding:6px 14px;border:0;border-radius:14px;background:#050505;color:rgba(var(--t2-rgb,255,200,205),.95);font:600 12px system-ui;box-shadow:0 0 14px rgba(var(--t2-rgb,255,200,205),.35)'; btn.addEventListener('click', function (e) { e.stopPropagation(); try { W.hubR312fx.endStorm(); } catch (x) {} }); D.body.appendChild(btn); }
    else if (!show && btn) { btn.remove(); btn = null; }
  }
  U.add(function () {
    var st = null; try { st = !api.off && U.lv('p4') >= 3 ? W.hubR312fx.stormInfo() : null; } catch (e) {}
    if (!st) { button(false); if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; api.outline(cx, focus(), ends(), U.moon(), innerWidth, innerHeight); api.bar(cx, st.left / st.total, innerWidth, innerHeight); button(true); return true;
  });
})();
