// ===== Round 368: jointed parts (Harrier wings, Weaver legs, Sovereign arms, Forge arms, Garden branches, Clockwork gears) + Cosmos shards along the real exit direction. Drawn over the existing painters; lean mode draws fewer parts.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR368) return;
  var TAU = Math.PI * 2, lean = function () { return !!W.__r348lean; };
  function rr(o) { return Math.max(0, Math.min(1, (o && o.react) || 0)); }
  function sm(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, Math.max(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, col, w) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  // two-segment limb: shoulder (ox,oy), upper angle a0, elbow bend a1 (added to a0), lengths l0 l1; pivots drawn; returns the tip
  function limb(x, ox, oy, a0, a1, l0, l1, col, w, pr) {
    var ex = ox + Math.cos(a0) * l0, ey = oy + Math.sin(a0) * l0, tx = ex + Math.cos(a0 + a1) * l1, ty = ey + Math.sin(a0 + a1) * l1;
    x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ex, ey); x.lineTo(tx, ty); x.stroke();
    dot(x, ox, oy, pr, col); dot(x, ex, ey, pr * 0.9, 'rgba(255,255,255,.85)'); dot(x, tx, ty, pr * 0.8, col);
    return { x: tx, y: ty, ex: ex, ey: ey };
  }
  // ---- rockets (84 unit frame, centre x 23)
  function harrier(x, t) {
    var f = 0.5 + 0.5 * Math.sin(t * 1.4);
    [-1, 1].forEach(function (sg) {
      x.save(); x.translate(23, 0); x.scale(sg, 1);
      for (var i = 0; i < 2; i++) {
        var d = sm(f * 1.4 - i * 0.25), a0 = 0.15 + 0.75 * d + i * 0.18, a1 = -0.2 - 1.1 * d;
        limb(x, 5, 44 + i * 7, a0, a1, 9 + i * 2, 8, 'rgba(255,215,130,' + (0.45 + 0.35 * d) + ')', 1.1, 1.1);
      }
      x.restore();
    });
  }
  function weaver(x, t) {
    var n = lean() ? 2 : 3;
    [-1, 1].forEach(function (sg) {
      x.save(); x.translate(23, 0); x.scale(sg, 1);
      for (var i = 0; i < n; i++) {
        var ph = t * 1.6 + i * 2.1 + (sg > 0 ? 0 : Math.PI), a0 = 0.35 + i * 0.35 + 0.35 * Math.sin(ph), a1 = 0.9 + 0.5 * Math.cos(ph);
        var tp = limb(x, 5, 32 + i * 10, a0, a1, 8, 9, 'rgba(190,215,255,.7)', 1, 1);
        dot(x, tp.x, tp.y, 1.4, 'rgba(255,255,255,' + (0.4 + 0.4 * Math.max(0, Math.sin(ph))) + ')');
      }
      x.restore();
    });
  }
  function sovereign(x, t) {
    [-1, 1].forEach(function (sg) {
      x.save(); x.translate(23, 0); x.scale(sg, 1);
      var s = 0.5 + 0.5 * Math.sin(t * 0.9 + (sg > 0 ? 0 : 0.6)), tp = limb(x, 6, 52, 0.2 + 0.6 * s, -0.5 - 0.5 * s, 9, 8, 'rgba(220,200,255,.7)', 1.1, 1.1);
      x.strokeStyle = 'rgba(255,225,150,' + (0.5 + 0.4 * s) + ')'; x.lineWidth = 1; x.beginPath(); x.arc(tp.x, tp.y, 2.6, 0, TAU); x.stroke();
      x.restore();
    });
  }
  // ---- bodies (asteroid / moonlet), r = radius
  function forge(x, cx, cy, r, t, o) {
    var k = rr(o), n = lean() ? 1 : 2, i;
    for (i = 0; i < n; i++) {
      var sg = i ? -1 : 1, st = sm(k * 1.5 - i * 0.2), idle = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 2), ox = cx + sg * r * 1.0, oy = cy - r * 0.2;
      var a0 = (sg > 0 ? -2.3 : -0.84) + sg * (-0.9 * st) + sg * 0.25 * idle * (1 - st), a1 = sg * (1.8 * st - 0.5 * (1 - st));
      var tp = limb(x, ox, oy, a0, a1, r * 0.7, r * 0.55, 'rgba(255,150,70,' + (0.5 + 0.4 * st) + ')', Math.max(1, r * 0.1), r * 0.07);
      x.fillStyle = 'rgba(255,190,110,.9)'; x.fillRect(tp.x - r * 0.1, tp.y - r * 0.1, r * 0.2, r * 0.2);
      if (st > 0.85) for (var j = 0; j < 4; j++) { var a = j * 1.57 + t * 6; dot(x, tp.x + Math.cos(a) * r * 0.2, tp.y + Math.sin(a) * r * 0.2, r * 0.04, 'rgba(255,230,160,.9)'); }
    }
  }
  function garden(x, cx, cy, r, t, o) {
    var k = rr(o), nb = lean() ? 3 : 5, i, j;
    for (i = 0; i < nb; i++) {
      var a = i * TAU / nb + 0.4, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r, ang = a;
      x.strokeStyle = 'rgba(150,255,190,.65)'; x.lineWidth = Math.max(0.8, r * 0.07); x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py);
      var lit = 0;
      for (j = 0; j < 3; j++) { ang += 0.5 * Math.sin(t * 0.9 - j * 0.7 + i) * (0.6 + k); var L = r * (0.42 - j * 0.08); px += Math.cos(ang) * L; py += Math.sin(ang) * L; x.lineTo(px, py); lit = Math.max(0, Math.sin(t * 0.9 - j * 0.7 + i)); }
      x.stroke(); dot(x, px, py, r * 0.08, 'rgba(210,255,225,' + (0.4 + 0.5 * lit) + ')');
    }
  }
  function toothRing(x, cx, cy, rad, n, rot, col, w) {
    x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, rad, 0, TAU); x.stroke();
    for (var i = 0; i < n; i++) { var a = rot + i * TAU / n; ln(x, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, cx + Math.cos(a) * rad * 1.14, cy + Math.sin(a) * rad * 1.14, col, w * 1.3); }
  }
  function clock(x, cx, cy, r, t) {
    var N1 = 16, N2 = 7, w = t * 0.35, r1 = r * 0.52, r2 = r1 * N2 / N1, d = r1 + r2 * 1.07, ang = -0.6;   // exact mesh: radii in tooth ratio, opposite spin, small gear phase half a tooth
    toothRing(x, cx, cy, r1, N1, w, 'rgba(255,205,110,.7)', Math.max(0.8, r * 0.05));
    var sx = cx + Math.cos(ang) * d, sy = cy + Math.sin(ang) * d, w2 = -(w - ang) * N1 / N2 + ang + Math.PI / N2;
    toothRing(x, sx, sy, r2, N2, w2, 'rgba(255,225,150,.8)', Math.max(0.8, r * 0.05));
    dot(x, cx, cy, r * 0.06, 'rgba(255,240,190,.9)'); dot(x, sx, sy, r * 0.05, 'rgba(255,240,190,.9)');
  }
  // ---- Cosmos: shards leave along the real exit direction
  var EV = {};
  function key(q) { return Math.round((q.x * 0.013 + q.y * 0.007) * 1e4); }
  function localDir(q, vx, vy) { var po = W.hubR312po, N = po && po.nrm(q); if (!N) return { x: 0, y: 1 }; var rot = Math.atan2(N.x, -N.y), c = Math.cos(rot), s = Math.sin(rot), m = Math.hypot(vx, vy) || 1; return { x: (vx * c + vy * s) / m, y: (-vx * s + vy * c) / m }; }
  function hookExit() {
    var mt = W.hubR312mt; if (!mt || !mt.exit || mt.__r368) return; var e0 = mt.exit; mt.__r368 = 1;
    mt.exit = function (x, y) { try { var l = W.hubR312po.trav().last; if (l && l.to && Math.hypot(l.to.x - x, l.to.y - y) < 2) { EV[key(l.to)] = { t: performance.now(), d: localDir(l.to, l.vx, l.vy) }; if (l.from && l.side) EV[key(l.from)] = { t: performance.now(), d: { x: 0, y: l.side > 0 ? 1 : -1 }, inn: 1 }; } } catch (e) {} return e0.apply(this, arguments); };
  }
  hookExit();
  function cosmos(x, L0, th, t, rx, sd) {
    var ev = EV[Math.round(sd * 1e4)], age = ev ? (performance.now() - ev.t) / 1200 : (rx > 0.05 ? (1 - rx) : 9), d = ev ? ev.d : { x: 0, y: 1 };
    if (age >= 1) return; var n = lean() ? 4 : 8, e = ev && ev.inn ? -(1 - Math.pow(1 - age, 3)) : 1 - Math.pow(1 - age, 3), px = -d.y, py = d.x, i;
    for (i = 0; i < n; i++) {
      var u = (i / (n - 1) - 0.5) * 2, sp = u * 0.07, dx = d.x + px * sp, dy = d.y + py * sp, s0 = e * L0 * 1.7, ln0 = L0 * 0.28 * (1 - age);
      if (ev && ev.inn) s0 = (1 - age) * L0 * 1.2 * -1; var bx = px * u * L0 * 0.7 * (ev && ev.inn ? 1 - age : 1) + dx * s0, by = py * u * L0 * 0.7 + dy * s0 * (th / L0 + 0.4);
      ln(x, bx, by, bx - dx * ln0, by - dy * ln0, 'rgba(215,190,255,' + (1 - age) * 0.9 + ')', 1.6);
      dot(x, bx, by, 1.2, 'rgba(255,255,255,' + (1 - age) + ')');
    }
  }
  var P0 = A.paint, BODY = { sr_forge: forge, my_garden: garden, lg_clockwork: clock };
  A.paint = function (x, item, cx, cy, size, t, o) { P0.apply(this, arguments); var f = item && BODY[item.id]; if (f) { try { x.save(); f(x, cx, cy, size, t, o); } catch (e) {} try { x.restore(); } catch (e2) {} } };
  var H0 = A.hull, RK = { lg_harrier: harrier, my_weaver: weaver, my_sovereign: sovereign };
  A.hull = function (x, id, t, o) { var r = H0.apply(this, arguments); var f = RK[id]; if (f) { try { x.save(); f(x, t, o); } catch (e) {} try { x.restore(); } catch (e2) {} } return r; };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx) { var r = PT0.apply(this, arguments); if (id === 'my_cosmos') { try { hookExit(); x.save(); x.globalAlpha *= al == null ? 1 : al; cosmos(x, L0, th, t, Math.max(0, Math.min(1, rx || 0)), sd || 0); } catch (e1) {} try { x.restore(); } catch (e2) {} } return r; };
  W.hubR368 = { parts: Object.keys(BODY).concat(Object.keys(RK), ['my_cosmos']), events: function () { return EV; }, version: 1 };
})();
