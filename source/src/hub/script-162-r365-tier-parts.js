// ===== Round 365: tier parts (T1..T8) for the Legendary / Mythic rockets and portals. R356 wraps flame / portal after R354, so these ids skipped the R354 accents; this adds the same tier language (hubR354.lang) in their own colours. Moonlets already get theirs through A.paint (R354).
(function () {
  var W = window, A = W.hubR349, E = W.hubR354; if (!A || !E || W.hubR365) return;
  var TAU = Math.PI * 2, rgba = A.rgba, mix = A.mix, WH = [255, 255, 255];
  function mine(id) { return /^(lg_|my_)/.test(id || '') && A.by[id] && (A.by[id].s === 'liv' || A.by[id].s === 'gate'); }
  var FL0 = A.flame, PT0 = A.portal;
  A.flame = function (x, id, fl, t, o) {
    FL0.apply(this, arguments); var T = o && o.T | 0; if (T < 3 || !mine(id)) return;
    try { var L = E.lang(id); x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createRadialGradient(23, 72, 0, 23, 72, 14 + T); g.addColorStop(0, rgba(L.hi, 0.5)); g.addColorStop(1, rgba(L.col, 0)); x.fillStyle = g; x.beginPath(); x.arc(23, 72, 14 + T, 0, TAU); x.fill();
      if (T >= 5) { var pa = 0.5 + 0.5 * Math.sin(t * 5); [[4, 77], [42, 77]].forEach(function (p) { x.fillStyle = rgba(L.hi, 0.35 + 0.4 * pa); x.beginPath(); x.arc(p[0], p[1], 2.4, 0, TAU); x.fill(); }); }
      if (T >= 6) { var rp = (t * 0.9) % 1; x.strokeStyle = rgba(L.hi, 0.6 * (1 - rp)); x.lineWidth = 1.2; x.beginPath(); x.ellipse(23, 74, 6 + 10 * rp, 2 + 3 * rp, 0, 0, TAU); x.stroke(); }
      x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
  };
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT0.apply(this, arguments); T = T | 0; if (T < 1 || !mine(id)) return r;
    try { var L = E.lang(id), col = Array.isArray(c) ? c : L.col, hi = mix(col, WH, 0.55), n = W.__r348lean ? 4 : 7, i; x.save(); x.globalAlpha *= al == null ? 1 : al; x.globalCompositeOperation = 'lighter';
      if (T >= 2) for (i = 0; i < n; i++) { var a = t * 0.9 * L.dir + i / n * TAU; x.fillStyle = rgba(hi, 0.8); x.beginPath(); x.arc(Math.cos(a) * L0 * 1.04, Math.sin(a) * th * 1.1, 1.5 + (T >= 4 ? 0.5 : 0), 0, TAU); x.fill(); }
      if (T >= 4) { x.strokeStyle = rgba(col, 0.3); x.lineWidth = 1.2; x.beginPath(); x.ellipse(0, 0, L0 * 1.1, th * 1.22, 0, 0, TAU); x.stroke(); }
      if (T >= 6) [-1, 1].forEach(function (sg) { var g = x.createRadialGradient(sg * L0, 0, 0, sg * L0, 0, th * 1.4); g.addColorStop(0, rgba(hi, 0.6)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.beginPath(); x.arc(sg * L0, 0, th * 1.4, 0, TAU); x.fill(); });
      if (T >= 8) { x.strokeStyle = rgba(hi, 0.7 + 0.2 * Math.sin(t * 4)); x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, L0, th, 0, 0, TAU); x.stroke(); }
      x.restore(); } catch (e2) { try { x.restore(); } catch (e3) {} }
    return r;
  };
  W.hubR365 = { mine: mine, version: 1 };
})();
