// ===== Round 389: the three Legendary engine items. (1) Asteroid impact waves start at the REAL contact point (o.ca = contact angle from the runtime, o.age = seconds since the hit): Solar Reliquary circular wave, Abyssal Crown blue wave, Frozen Sentinel crystal ring, Crimson Foundry heat pulse (stage 3). (2) The Gilded Threshold answers the entry side and the exit side differently (side from W.__r383side, set by the portal engine). (3) The older Phoenix rocket (sr_phoenix) gets three stages. Cosmetic only. =====
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR389) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  function stOf(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  // ---------- (1) contact-point waves, (x, cx, cy, r, t, re, u, an) : re = reaction 0..1, u = wave progress 0..1, an = contact angle ----------
  var WAVE = {
    sr_solar: function (x, cx, cy, r, t, re, u, an) { var px = cx + C(an) * r, py = cy + S(an) * r, i; x.strokeStyle = 'rgba(255,225,140,' + (0.9 * re).toFixed(2) + ')'; x.lineWidth = MX(1, r * 0.07 * (1 - u)); x.beginPath(); x.arc(px, py, MX(1, r * (0.1 + 1.7 * u)), 0, TAU); x.stroke(); x.strokeStyle = 'rgba(255,160,60,' + (0.5 * re).toFixed(2) + ')'; x.beginPath(); x.arc(px, py, MX(1, r * (0.05 + 1.2 * u)), 0, TAU); x.stroke(); dot(x, px, py, r * 0.14 * (1 - u), 'rgba(255,250,210,' + (0.9 * re).toFixed(2) + ')'); },
    sr_abyss: function (x, cx, cy, r, t, re, u, an) { var px = cx + C(an) * r, py = cy + S(an) * r, i; for (i = 0; i < 2; i++) { var v = MX(0, MN(1, u * 1.3 - i * 0.18)); x.strokeStyle = 'rgba(90,160,255,' + (0.85 * re * (1 - v)).toFixed(2) + ')'; x.lineWidth = MX(1, r * 0.06); x.beginPath(); x.arc(px, py, MX(1, r * (0.1 + 1.8 * v)), 0, TAU); x.stroke(); } },
    sr_sentinel: function (x, cx, cy, r, t, re, u, an) { var px = cx + C(an) * r, py = cy + S(an) * r, i, n = lean() ? 6 : 10; for (i = 0; i < n; i++) { var b = i * TAU / n + an, d = r * (0.2 + 1.5 * u); x.save(); x.translate(px + C(b) * d, py + S(b) * d); x.rotate(b); x.fillStyle = 'rgba(205,238,255,' + (0.85 * re).toFixed(2) + ')'; x.beginPath(); x.moveTo(r * 0.14, 0); x.lineTo(0, r * 0.05); x.lineTo(-r * 0.1, 0); x.lineTo(0, -r * 0.05); x.closePath(); x.fill(); x.restore(); } },
    sr_foundry: function (x, cx, cy, r, t, re, u, an) { var px = cx + C(an) * r, py = cy + S(an) * r, i; x.strokeStyle = 'rgba(255,120,40,' + (0.8 * re).toFixed(2) + ')'; x.lineWidth = MX(1, r * 0.08 * (1 - u)); x.beginPath(); x.arc(cx, cy, r * (0.6 + 0.5 * u), an - 0.9, an + 0.9); x.stroke(); for (i = 0; i < 6; i++) { var b = an + (i - 2.5) * 0.35, d = r * (0.2 + 1.2 * u); dot(x, px + C(b) * d, py + S(b) * d, MX(0.7, r * 0.07 * (1 - u)), 'rgba(255,' + (170 - 80 * u | 0) + ',50,' + (0.9 * re).toFixed(2) + ')'); } }
  };
  // ---------- (3) Phoenix rocket stages (hull space 46 x 84) ----------
  var PHS = [
    'Whole phoenix: beating wings, feather tail, ember glow.',
    'Ember river: the tail streams longer feathers and sparks rise from the wings.',
    'Rebirth: a ring of fire opens behind it in flight; at the end it breaks into embers and fades.'
  ];
  function fin(o) { if (!o) return 0; if (o.fin != null) return MX(0, MN(1, o.fin)); return o.fl != null && o.fl < 0.5 ? MX(0, MN(1, (0.5 - o.fl) / 0.5)) : 0; }
  function phoenixX(x, t, o, st) {
    var i, fl = o && o.fl != null ? MX(0, MN(1, (o.fl - 0.35) / 0.4)) : 0.4, f = fin(o); x.globalCompositeOperation = 'lighter';
    if (st >= 2) { for (i = 0; i < 4; i++) { var u = (t * 0.9 + i / 4) % 1, sd = i % 2 ? 1 : -1; dot(x, 23 + sd * (8 + 16 * u), 36 - 18 * u, 1.3 * (1 - u * 0.5), 'rgba(255,' + (200 - 90 * u | 0) + ',80,' + (0.85 * (1 - u)).toFixed(2) + ')'); } for (i = -2; i <= 2; i++) { var L = 10 + 4 * (2 - Math.abs(i)) + 2 * S(t * 5 + i); ln(x, 23 + i * 3.5, 82, 23 + i * 5.5, 82 + L, 'rgba(255,170,70,.6)', 1.4); } }
    if (st >= 3) { var r0 = 6 + 14 * fl * (1 - f); x.strokeStyle = 'rgba(255,150,60,' + (0.25 + 0.55 * fl * (1 - f)).toFixed(2) + ')'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(23, 84 + 6 * fl, r0 * 1.3, r0 * 0.7, 0, 0, TAU); x.stroke(); if (f > 0.03) for (i = 0; i < 10; i++) { var a = i * 0.7 + 0.2, d = 6 + 28 * f; dot(x, 23 + C(a) * d * 1.2, 44 + S(a) * d, 1.4 * (1 - 0.5 * f), 'rgba(255,' + (190 - 100 * f | 0) + ',60,' + (0.9 * (1 - f)).toFixed(2) + ')'); } }
  }
  try { if (W.hubR387 && W.hubR387.rockets) W.hubR387.rockets.sr_phoenix = 1; } catch (e) {}   // card / showroom paint of the Phoenix rocket goes through the layered hull like the other Legendary rockets
  var H0 = A.hull;
  A.hull = function (x, id, t, o) { var r = H0.apply(this, arguments); if (id !== 'sr_phoenix' || W.hubR389.off) return r; var st = stOf(id, o); if (st < 2) return r; try { x.save(); phoenixX(x, t, o || {}, st); } catch (e) {} try { x.restore(); } catch (e2) {} return r; };
  (function () { var L = A.L, H = W.hubR351l; if (!H || !H.count) return; if (!H.count.sr_phoenix) { H.count.sr_phoenix = 3; if (H.stages) H.stages.sr_phoenix = PHS; } try { var T = W.hubR386 && W.hubR386.mythics; if (T && T.indexOf('sr_phoenix') < 0) T.push('sr_phoenix'); } catch (e) {} })();
  // ---------- (2) Gilded Threshold: entry side vs exit side ----------
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT0.apply(this, arguments);
    if (id !== 'lg_gilded' || W.hubR389.off) return r;
    var re = MX(0, MN(1, rx || 0)); if (re < 0.03 || stOf(id) < 3) return r; var u = 1 - re, side = W.__r383side || '', i;
    try {
      x.save(); x.globalAlpha *= al == null ? 1 : al; x.globalCompositeOperation = 'lighter';
      var ent = side !== 'x', sg = ent ? -1 : 1;   // entry = the side the body comes from (left of the gate), exit = the far side
      // lit arc on the active half: closing in on the entry side, opening out on the exit side
      var k = ent ? 1.08 - 0.55 * u : 0.5 + 0.6 * u;
      x.strokeStyle = 'rgba(255,215,120,' + (0.85 * re).toFixed(2) + ')'; x.lineWidth = MX(1, th * 0.08); x.beginPath(); x.ellipse(0, 0, MX(1, L0 * k), MX(1, th * k), 0, sg < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, sg < 0 ? Math.PI * 1.5 : Math.PI * 0.5); x.stroke();
      // segments on that half turn toward the crossing point, on the other half they stay still
      for (i = 0; i < 6; i++) { var a = (sg < 0 ? Math.PI * 0.5 : -Math.PI * 0.5) + (i + 0.5) * Math.PI / 6, px = C(a) * L0 * 1.02, py = S(a) * th * 1.02, d = ent ? re : MX(0, re - 0.25) * 0.6; ln(x, px, py, px - C(a) * L0 * 0.2 * d, py - S(a) * th * 0.2 * d, 'rgba(255,230,150,' + (0.8 * re).toFixed(2) + ')', MX(1, th * 0.07)); }
      if (!ent) for (i = 0; i < 6; i++) { var b = -Math.PI * 0.5 + (i + 0.5) * Math.PI / 6; dot(x, C(b) * L0 * (0.6 + 0.6 * u), S(b) * th * (0.6 + 0.6 * u), MX(0.8, th * 0.04) * re + 0.4, 'rgba(255,240,180,' + (0.8 * re).toFixed(2) + ')'); }
      x.restore();
    } catch (e1) { try { x.restore(); } catch (e2) {} }
    return r;
  };
  // ---------- paint: contact-point waves ----------
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P0.apply(this, arguments);
    if (!item || !o || W.hubR389.off) return; var f = WAVE[item.id]; if (!f) return; var re = MX(0, MN(1, o.react || 0)); if (re < 0.04 || stOf(item.id, o) < 3) return;
    var age = o.age != null ? o.age : (1 - re) * 1.4, u = MX(0, MN(1, age / 1.2)), an = o.ca != null ? o.ca : -0.8;
    try { x.save(); x.globalCompositeOperation = 'lighter'; f(x, cx, cy, size, t, re, u, an); } catch (e) {} try { x.restore(); } catch (e2) {}
  };
  W.hubR389 = { waves: Object.keys(WAVE), phoenixStages: PHS, off: false, version: 1 };
})();
