// ===== Round 402: shop effects brief 150-155 (per-look motion): Stormheart extra arcs that vary their destinations (150), Eclipse Citadel arches of different size / tilt (151), Astral Bloom blade edges lit in sequence (152), Glacier crystal dust (153), Twinflare engines kept apart (154), Comet Lance narrow start widening behind (155). Drawn after the existing painters; lean mode skips particles; `off` switches all.
(function () {
  var W = window, A = W.hubR349; if (!A || !A.paint || W.hubR402m) return;
  var TAU = Math.PI * 2, api = { off: false }, lean = function () { return !!W.__r348lean; };
  function sd(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  var BODY = {
    sr_storm: function (x, cx, cy, r, t, o, rot) { x.globalCompositeOperation = 'lighter'; for (var i = 0; i < 3; i++) { var ph = t * 0.6 + i * 2.1, k = Math.floor(ph / 1.7), u = (ph % 1.7) / 1.7, a0 = sd(i * 9 + k) * TAU, a1 = a0 + 0.8 + sd(i * 3 + k + 5) * 1.6, R = r * (1.15 + sd(i + k * 7) * 0.35), al = Math.sin(u * Math.PI) * 0.55; if (al < 0.03) continue; x.strokeStyle = 'rgba(170,200,255,' + al.toFixed(3) + ')'; x.lineWidth = Math.max(0.8, r * 0.035); x.beginPath(); x.moveTo(cx + Math.cos(a0) * r * 0.55, cy + Math.sin(a0) * r * 0.55); x.quadraticCurveTo(cx + Math.cos((a0 + a1) / 2) * R * 1.1, cy + Math.sin((a0 + a1) / 2) * R * 1.1, cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); x.stroke(); } },
    sr_eclipse: function (x, cx, cy, r, t, o, rot) { x.globalCompositeOperation = 'lighter'; var S = [[1.28, 0.2, 0.5, 0.9], [1.5, 0.3, -0.7, 0.55], [1.72, 0.14, 1.2, 0.35]]; for (var i = 0; i < 3; i++) { var s = S[i], a = rot * (0.3 + i * 0.12) * (i % 2 ? -1 : 1) + s[2]; x.strokeStyle = 'rgba(180,130,255,' + (0.2 + 0.1 * i).toFixed(2) + ')'; x.lineWidth = Math.max(1, r * s[1] * 0.18); x.beginPath(); x.ellipse(cx, cy, r * s[0], r * s[0] * (0.55 + 0.1 * i), a, 0.4 + i, 0.4 + i + s[3] * 2.4); x.stroke(); } },
    sr_bloom: function (x, cx, cy, r, t, o, rot) { x.globalCompositeOperation = 'lighter'; var N = 9, h = (t * 0.55) % N; for (var i = 0; i < N; i++) { var d = Math.min(Math.abs(i - h), N - Math.abs(i - h)), al = Math.max(0, 1 - d / 1.6) * 0.5; if (al < 0.04) continue; var a = rot * 0.3 + i * TAU / N; x.strokeStyle = 'rgba(240,200,255,' + al.toFixed(3) + ')'; x.lineWidth = Math.max(0.8, r * 0.04); x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7); x.lineTo(cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 1.15); x.stroke(); } },
    sr_glacier: function (x, cx, cy, r, t, o, rot) { if (lean()) return; x.globalCompositeOperation = 'lighter'; for (var i = 0; i < 7; i++) { var u = ((t * 0.25 + sd(i) * 3) % 1), a = sd(i + 4) * TAU + rot * 0.2, d = r * (0.7 + u * 0.7); x.fillStyle = 'rgba(200,235,255,' + (0.5 * (1 - u)).toFixed(3) + ')'; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, Math.max(0.5, r * 0.03 * (1 - u * 0.5)), 0, TAU); x.fill(); } }
  };
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) { P0.apply(this, arguments); if (api.off) return; var f = item && BODY[item.id]; if (f) { try { x.save(); f(x, cx, cy, size, t, o || {}, ((o && o.rot) || 0) + t * 0.42); } catch (e) {} try { x.restore(); } catch (e2) {} } };
  var F0 = A.flame;
  A.flame = function (x, id, fl, t, o) {
    var r = F0.apply(this, arguments); if (api.off) return r;
    try {
      if (id === 'sr_comet') { x.save(); x.globalCompositeOperation = 'lighter'; var L = fl * 1.1; var g = x.createLinearGradient(0, 74, 0, 74 + L); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(120,225,255,0)'); x.strokeStyle = g; x.lineWidth = 1.4; x.beginPath(); x.moveTo(23, 74); x.lineTo(23, 74 + L); x.stroke(); x.strokeStyle = 'rgba(120,225,255,.16)'; x.lineWidth = 5; x.beginPath(); x.moveTo(23, 76); x.lineTo(23, 76 + L * 0.85); x.stroke(); x.restore(); }
      else if (id === 'sr_twinflare') { x.save(); x.globalCompositeOperation = 'lighter'; [[15, 'rgba(255,150,80,.55)'], [31, 'rgba(80,225,255,.55)']].forEach(function (e) { x.strokeStyle = e[1]; x.lineWidth = 1.2; x.beginPath(); x.moveTo(e[0], 76); x.lineTo(e[0] + (e[0] < 20 ? -2 : 2), 76 + fl * 0.8); x.stroke(); }); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(22.2, 74, 1.6, fl * 0.5); x.restore(); }
    } catch (e3) { try { x.restore(); } catch (e4) {} }
    return r;
  };
  W.hubR402m = api;
})();
