// ===== Round 366: exact per-part animations for five looks (Phoenix feather fins, Starbreaker nose layers, Eclipse reverse closing, Titan curled form, Broken Crown curved paths). Drawn on top of the existing painters; stage from hubR351l.cur(id). Lean mode draws fewer parts.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR366) return;
  var TAU = Math.PI * 2, lean = function () { return !!W.__r348lean; };
  function stg(id) { try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function rr(o) { return Math.max(0, Math.min(1, (o && o.react) || 0)); }
  function sm(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, Math.max(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, col, w) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  // ---- Phoenix: each feather is its own curved blade, opening in sequence from the root outwards, tip glow
  function phoenix(x, t, o) {
    var st = stg('lg_emberphoenix'), open = sm(0.5 + 0.5 * Math.sin(t * 0.9)), n = st >= 3 ? 5 : 4, i;
    if (o && o.show == null && st < 2) open *= 0.4;
    [-1, 1].forEach(function (sg) {
      for (i = 0; i < n; i++) {
        var d = sm(open * (n + 1) / n - i * 0.14), ang = (0.15 + 0.32 * i) * d, len = 18 + 5 * i + (st >= 3 ? 4 * d : 0);
        var bx = 23 + sg * 5, by = 46 + 5 * i, tx = bx + sg * Math.cos(ang) * len, ty = by + 4 + Math.sin(ang) * len * 0.55;
        x.strokeStyle = 'rgba(235,140,70,' + (0.35 + 0.4 * d) + ')'; x.lineWidth = 1.3 - i * 0.12;
        x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + sg * len * 0.55, by - 7 * d, tx, ty); x.stroke();
        if (d > 0.3) dot(x, tx, ty, 1 + 0.4 * Math.sin(t * 5 + i), 'rgba(255,200,120,' + d * 0.9 + ')');
      }
    });
  }
  // ---- Starbreaker: three nose plates slide apart one after another (outer first), then lock back in
  function starbreaker(x, t) {
    var st = stg('lg_starbreaker'); if (st < 2) return;
    var ph = (t * 0.45) % 2, k = ph < 1 ? ph : 2 - ph;
    for (var i = 0; i < 3; i++) {
      var d = sm(k * 1.6 - i * 0.3), y = 4 + i * 5 - d * (3 + i * 2.5), hw = 4 + i * 3 + d * 1.5;
      x.strokeStyle = 'rgba(' + (i ? '170,205,255' : '255,255,255') + ',' + (0.35 + 0.5 * d) + ')'; x.lineWidth = 0.9;
      x.beginPath(); x.moveTo(23, y); x.lineTo(23 + hw, y + 9); x.lineTo(23 - hw, y + 9); x.closePath(); x.stroke();
      if (d > 0.4 && !lean()) ln(x, 23 - hw, y + 9, 23 + hw, y + 9, 'rgba(120,190,255,' + d * 0.7 + ')', 1.2);
    }
  }
  // ---- Eclipse: sections open from the nose to the tail and close again in REVERSE order (tail first), seams light as they pass
  function eclipse(x, t) {
    var st = stg('my_eclipse'); if (st < 3) return;
    var ph = (t * 0.35) % 1, i, seam = [14, 28, 42, 56, 70];
    for (i = 0; i < 5; i++) {
      var on = ph < 0.5 ? sm(ph * 2 * 1.4 - i * 0.2) : sm((1 - ph) * 2 * 1.4 - (4 - i) * 0.2);
      var sp = 1 + 7 * on * (st >= 4 ? 1.2 : 1);
      ln(x, 23 - 9 * sp / 4, seam[i], 23 - 9 - sp, seam[i], 'rgba(205,215,240,' + (0.15 + 0.55 * on) + ')', 0.8);
      ln(x, 23 + 9 * sp / 4, seam[i], 23 + 9 + sp, seam[i], 'rgba(205,215,240,' + (0.15 + 0.55 * on) + ')', 0.8);
      if (on > 0.2 && on < 0.95) dot(x, 23, seam[i], 1.1, 'rgba(255,255,255,' + (1 - on) * 0.9 + ')');
    }
  }
  // ---- Titan: five plates curl round a core as a spiral; react lifts and widens them
  function titan(x, cx, cy, r, t, o) {
    var st = stg('sr_titan'), k = rr(o), i, b = 0.5 + 0.5 * Math.sin(t * 0.8), n = st >= 4 ? 6 : 5;
    for (i = 0; i < n; i++) {
      var rad = r * (1.02 - i * 0.12 + 0.08 * k + 0.03 * b), a0 = t * 0.12 * (1 + i * 0.1) + i * 1.1, sw = 1.9 - i * 0.12;
      x.strokeStyle = 'rgba(' + (st >= 3 ? '255,190,120' : '150,125,110') + ',' + (0.3 + 0.35 * (1 - i / n) + 0.3 * k) + ')'; x.lineWidth = Math.max(1, r * (0.13 - i * 0.012));
      x.beginPath(); x.arc(cx, cy, rad, a0, a0 + sw); x.stroke();
    }
    dot(x, cx, cy, r * (0.16 + 0.06 * b + 0.1 * k), 'rgba(255,205,140,' + (0.3 + 0.4 * b + 0.3 * k) + ')');
  }
  // ---- Crown: five points each travel a curved (figure-eight) path; on react they snap into the crown and light bottom to top
  var CR = {};
  function crown(x, cx, cy, r, t, o) {
    var st = stg('my_crown'), k = rr(o), g = CR.g || (CR.g = { s: 0, l: 0 }), nw = performance.now();
    if (k > 0.5 && nw - g.l > 2500) g.s = nw; g.l = k > 0.5 ? nw : g.l;
    var asm = k > 0.05 ? sm(k * 1.3) : 0, up = sm((nw - g.s) / 900), i;
    for (i = 0; i < 5; i++) {
      var u = t * 0.5 + i * TAU / 5, px = cx + Math.sin(u) * r * 1.3, py = cy + Math.sin(2 * u) * r * 0.6;
      var tx = cx + (i - 2) * r * 0.5, ty = cy - r * (0.7 + (i % 2 ? 0.05 : 0.3));
      var X = px + (tx - px) * asm, Y = py + (ty - py) * asm;
      if (!lean() && asm < 0.5) for (var j = 1; j <= 4; j++) { var v = u - j * 0.12; dot(x, cx + Math.sin(v) * r * 1.3, cy + Math.sin(2 * v) * r * 0.6, r * 0.05, 'rgba(255,220,140,' + 0.35 * (1 - j / 5) + ')'); }
      var lit = asm > 0.5 ? Math.max(0, Math.min(1, up * 1.6 - (1 - (ty - (cy - r)) / r) * 0.3)) : 0;
      x.fillStyle = lit > 0.1 ? 'rgba(255,235,170,' + (0.5 + 0.5 * lit) + ')' : 'rgba(255,205,120,.85)';
      x.beginPath(); x.moveTo(X, Y - r * 0.16); x.lineTo(X + r * 0.1, Y + r * 0.08); x.lineTo(X - r * 0.1, Y + r * 0.08); x.closePath(); x.fill();
    }
    if (asm > 0.6) ln(x, cx - r, cy - r * 0.55, cx + r, cy - r * 0.55, 'rgba(255,220,140,' + asm * 0.7 + ')', Math.max(1, r * 0.06));
  }
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) { P0.apply(this, arguments); var id = item && item.id, f = id === 'sr_titan' ? titan : id === 'my_crown' ? crown : null; if (f) { try { x.save(); f(x, cx, cy, size, t, o); } catch (e) {} try { x.restore(); } catch (e2) {} } };
  var H0 = A.hull, R = { lg_emberphoenix: phoenix, lg_starbreaker: starbreaker, my_eclipse: eclipse };
  A.hull = function (x, id, t, o) { var r = H0.apply(this, arguments); var f = R[id]; if (f) { try { x.save(); f(x, t, o); } catch (e) {} try { x.restore(); } catch (e2) {} } return r; };
  W.hubR366 = { parts: ['lg_emberphoenix', 'lg_starbreaker', 'my_eclipse', 'sr_titan', 'my_crown'], version: 1 };
})();
