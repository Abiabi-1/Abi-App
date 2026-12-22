// ===== Round 390: the rest of the Legendary items get three stages. Nova / Solar / Pulsar / Archivist / Eternal pearl / Sovereign marble rocks, Violet livery, Solar cannon, Crown fall, Hard hitter, Gothic theme, Hour legend, Living legend. Stage 1 = the look the item already has (nothing changed); stage 2 = calm own motion layer; stage 3 = reaction layer from o.react / o.ca / o.age (flight end for the livery). Only adds; wraps A.paint and A.hull. Cosmetic only.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR390) return;
  var TAU = Math.PI * 2, S = Math.sin, C = Math.cos, MN = Math.min, MX = Math.max;
  var lean = function () { return !!W.__r348lean; };
  function stOf(id, o) { var s = o && (o.stage || o.st); if (s) return s; try { return (W.hubR351l && W.hubR351l.cur(id)) || 1; } catch (e) { return 1; } }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, MX(0.4, r), 0, TAU); x.fill(); }
  function ln(x, a, b, c, d, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  function ring(x, px, py, r, cl, w) { x.strokeStyle = cl; x.lineWidth = MX(0.4, w); x.beginPath(); x.arc(px, py, MX(0.5, r), 0, TAU); x.stroke(); }
  function rgb(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + MX(0, MN(1, a)).toFixed(2) + ')'; }
  function sn(i) { var v = S(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  // ---------- stage texts ----------
  var TXT = {
    ast_nova: ['A small star: warm white core.', 'Corona: thin rays turn around it and breathe.', 'Supernova: on impact a white flash and a ring leave the contact point.'],
    cx_solar: ['A solar disc with a bright rim.', 'Flares: three small flares circle the edge.', 'Prominence: on impact an arc of fire lifts from the contact point and falls back.'],
    cx_pulsar: ['A dark star with a pulse in the core.', 'Lighthouse: two beams turn slowly through the dark.', 'Lock-on: on impact both beams snap to the contact angle and pulse rings out.'],
    set_c: ['An archive stone with sequential marks.', 'Glyphs: small marks drift around the rock in order.', 'Index: on impact a row of glyph ticks lights on the contact side.'],
    cg_l1: ['A pearl rock with a soft sheen.', 'Sheen: a band of light slides over the surface.', 'Pearl ripple: on impact soft rings spread from the contact point.'],
    cg_l2: ['A dark marble with pale veins.', 'Gold veins: the veins fill with slow gold light.', 'Fracture: on impact cracks of light run from the contact point and close again.'],
    lv_violet: ['Violet livery: dark hull, violet panels.', 'Embers: violet sparks run along the hull in flight.', 'Afterglow: at flight end the livery lets go of violet shards and fades.'],
    gn_solar: ['Solar cannon: gold petal fins around the core.', 'Embers: sparks drift off the horns.', 'Solar bloom: the petals flare open when it fires.'],
    ab_crown: ['A crown that lands on the hit.', 'Crown light: light walks around the crown tips.', 'Crownfall: sparks drop from the crown and a ring spreads under it.'],
    ab_storm: ['A hard hit that hits harder.', 'Charge: thin lightning flickers inside the icon.', 'Storm: a shock ring and a bolt answer every hit.'],
    th_gothic: ['Gothic: tracery, dark glass, ember light.', 'Candlelight: the window tracery glows and flickers.', 'Rose window: a ring of light turns over the card.'],
    ttl_legend: ['The title Hour legend.', 'Shimmer: a band of light passes under the name.', 'Laurel: light motes rise around the name.'],
    ct_legend: ['The title Living legend.', 'Shimmer: a band of light passes under the name.', 'Laurel: light motes rise around the name.']
  };
  var COL = { ast_nova: [255, 238, 168], cx_solar: [255, 170, 60], cx_pulsar: [150, 190, 255], set_c: [200, 190, 150], cg_l1: [245, 240, 255], cg_l2: [235, 205, 120], lv_violet: [190, 130, 255], gn_solar: [255, 200, 90], ab_crown: [255, 215, 110], ab_storm: [160, 200, 255], th_gothic: [255, 160, 80], ttl_legend: [255, 225, 140], ct_legend: [255, 225, 140] };

  // ---------- asteroid layers (x, cx, cy, r, t, re, u, an) : re reaction 0..1, u wave progress 0..1, an contact angle ----------
  var AST = {
    ast_nova: { s2: function (x, cx, cy, r, t) { var i, n = lean() ? 6 : 10; for (i = 0; i < n; i++) { var a = t * 0.35 + i * TAU / n, l = r * (1.25 + 0.2 * S(t * 1.6 + i)); ln(x, cx + C(a) * r * 1.02, cy + S(a) * r * 1.02, cx + C(a) * l, cy + S(a) * l, 'rgba(255,238,168,0.5)', MX(0.6, r * 0.03)); } },
      s3: function (x, cx, cy, r, t, re, u, an) { var px = cx + C(an) * r, py = cy + S(an) * r; dot(x, px, py, r * 0.45 * re, 'rgba(255,255,255,' + (0.7 * re).toFixed(2) + ')'); ring(x, px, py, r * (0.2 + 1.6 * u), 'rgba(255,238,168,' + (0.85 * re).toFixed(2) + ')', MX(1, r * 0.07 * (1 - u))); } },
    cx_solar: { s2: function (x, cx, cy, r, t) { for (var i = 0; i < 3; i++) { var a = t * 0.8 + i * TAU / 3, px = cx + C(a) * r * 1.05, py = cy + S(a) * r * 1.05; dot(x, px, py, r * 0.12, 'rgba(255,190,80,0.85)'); ln(x, px, py, px - C(a + 0.5) * r * 0.3, py - S(a + 0.5) * r * 0.3, 'rgba(255,150,40,0.5)', MX(0.6, r * 0.04)); } },
      s3: function (x, cx, cy, r, t, re, u, an) { var h = S(u * Math.PI) * r * 0.7 * re; x.strokeStyle = 'rgba(255,170,60,' + (0.85 * re).toFixed(2) + ')'; x.lineWidth = MX(1, r * 0.07); x.beginPath(); x.moveTo(cx + C(an - 0.35) * r, cy + S(an - 0.35) * r); x.quadraticCurveTo(cx + C(an) * (r + h * 2), cy + S(an) * (r + h * 2), cx + C(an + 0.35) * r, cy + S(an + 0.35) * r); x.stroke(); } },
    cx_pulsar: { s2: function (x, cx, cy, r, t) { for (var i = 0; i < 2; i++) { var a = t * 0.9 + i * Math.PI; ln(x, cx, cy, cx + C(a) * r * 1.7, cy + S(a) * r * 1.7, 'rgba(160,200,255,0.55)', MX(0.8, r * 0.07)); } },
      s3: function (x, cx, cy, r, t, re, u, an) { for (var i = 0; i < 2; i++) { var a = an + i * Math.PI; ln(x, cx, cy, cx + C(a) * r * 1.9, cy + S(a) * r * 1.9, 'rgba(190,220,255,' + (0.85 * re).toFixed(2) + ')', MX(1, r * 0.1)); } ring(x, cx, cy, r * (1 + 0.8 * u), 'rgba(150,190,255,' + (0.7 * re).toFixed(2) + ')', MX(1, r * 0.05)); } },
    set_c: { s2: function (x, cx, cy, r, t) { for (var i = 0; i < 6; i++) { var a = t * 0.5 + i * TAU / 6, d = r * (1.2 + 0.08 * S(t + i)); x.save(); x.translate(cx + C(a) * d, cy + S(a) * d); x.rotate(a); x.fillStyle = 'rgba(210,200,160,' + (0.35 + 0.4 * ((S(t * 2 - i) + 1) / 2)).toFixed(2) + ')'; x.fillRect(-r * 0.07, -r * 0.03, r * 0.14, r * 0.06); x.restore(); } },
      s3: function (x, cx, cy, r, t, re, u, an) { for (var i = 0; i < 7; i++) { var a = an - 0.6 + i * 0.2, on = MX(0, MN(1, u * 7 - i * 0.6)); if (on <= 0) continue; ln(x, cx + C(a) * r * 1.02, cy + S(a) * r * 1.02, cx + C(a) * r * (1.1 + 0.25 * on), cy + S(a) * r * (1.1 + 0.25 * on), 'rgba(235,225,180,' + (0.85 * re * on).toFixed(2) + ')', MX(0.8, r * 0.05)); } } },
    cg_l1: { s2: function (x, cx, cy, r, t) { var p = ((t * 0.35) % 1) * 2.4 - 1.2, g = x.createLinearGradient(cx + (p - 0.3) * r, cy - r, cx + (p + 0.3) * r, cy + r); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,250,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.beginPath(); x.arc(cx, cy, r * 0.96, 0, TAU); x.clip(); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); },
      s3: function (x, cx, cy, r, t, re, u, an) { var px = cx + C(an) * r, py = cy + S(an) * r; for (var i = 0; i < 3; i++) { var v = MX(0, MN(1, u * 1.3 - i * 0.2)); if (v > 0) ring(x, px, py, r * (0.15 + 1.3 * v), 'rgba(245,235,255,' + (0.7 * re * (1 - v)).toFixed(2) + ')', MX(0.8, r * 0.05)); } } },
    cg_l2: { s2: function (x, cx, cy, r, t) { x.save(); x.beginPath(); x.arc(cx, cy, r * 0.94, 0, TAU); x.clip(); for (var i = 0; i < 5; i++) { var a = sn(i) * TAU, b = a + 0.9 + sn(i + 9); x.strokeStyle = 'rgba(235,205,120,' + (0.25 + 0.3 * ((S(t * 1.2 + i * 2) + 1) / 2)).toFixed(2) + ')'; x.lineWidth = MX(0.6, r * 0.04); x.beginPath(); x.moveTo(cx + C(a) * r * 0.9, cy + S(a) * r * 0.9); x.quadraticCurveTo(cx + C(a + 0.5) * r * 0.2, cy + S(a + 0.5) * r * 0.2, cx + C(b) * r * 0.9, cy + S(b) * r * 0.9); x.stroke(); } x.restore(); },
      s3: function (x, cx, cy, r, t, re, u, an) { var len = r * 1.6 * MN(1, u * 2) * (1 - MX(0, u - 0.6) * 2.2); for (var i = 0; i < 4; i++) { var a = an + Math.PI + (i - 1.5) * 0.35 + (sn(i + 3) - 0.5) * 0.2; ln(x, cx + C(an) * r, cy + S(an) * r, cx + C(an) * r + C(a) * len * 0.6, cy + S(an) * r + S(a) * len * 0.6, 'rgba(255,225,140,' + (0.85 * re).toFixed(2) + ')', MX(0.8, r * 0.05)); } } }
  };

  // ---------- card / icon layers for gun, ability, theme, title (x, cx, cy, size, t, re) ----------
  var CARD = {
    gn_solar: { s2: function (x, cx, cy, r, t) { for (var i = 0; i < 6; i++) { var u = (t * 0.7 + i / 6) % 1, sd = i % 2 ? 1 : -1; dot(x, cx + sd * r * (0.3 + 0.35 * u), cy - r * (0.2 + 0.7 * u), r * 0.05 * (1 - u * 0.5), 'rgba(255,' + (200 - 80 * u | 0) + ',80,' + (0.85 * (1 - u)).toFixed(2) + ')'); } },
      s3: function (x, cx, cy, r, t, re) { for (var i = 0; i < 8; i++) { var a = i * TAU / 8 + t * 0.5, k = 0.5 + 0.7 * re; ln(x, cx + C(a) * r * 0.25, cy + S(a) * r * 0.25, cx + C(a) * r * k, cy + S(a) * r * k, 'rgba(255,215,110,' + (0.7 * re + 0.15).toFixed(2) + ')', MX(0.8, r * 0.07)); } } },
    ab_crown: { s2: function (x, cx, cy, r, t) { for (var i = 0; i < 5; i++) { var on = (S(t * 2.2 - i * 1.1) + 1) / 2; dot(x, cx + (i - 2) * r * 0.32, cy - r * (0.35 + (i % 2 ? 0 : 0.12)), r * 0.07 + r * 0.05 * on, 'rgba(255,230,140,' + (0.3 + 0.6 * on).toFixed(2) + ')'); } },
      s3: function (x, cx, cy, r, t, re) { for (var i = 0; i < 6; i++) { var u = (t * 0.9 + i / 6) % 1; dot(x, cx + (i - 2.5) * r * 0.28, cy - r * 0.2 + r * 0.9 * u, r * 0.05, 'rgba(255,215,110,' + (0.85 * (1 - u)).toFixed(2) + ')'); } ring(x, cx, cy + r * 0.75, r * (0.3 + 0.6 * re), 'rgba(255,215,110,' + (0.6 * (0.3 + re)).toFixed(2) + ')', MX(0.8, r * 0.05)); } },
    ab_storm: { s2: function (x, cx, cy, r, t) { var a = sn(Math.floor(t * 4)) * TAU, f = 0.35 + 0.5 * ((S(t * 9) + 1) / 2); ln(x, cx + C(a) * r * 0.2, cy + S(a) * r * 0.2, cx + C(a + 0.4) * r * 0.7, cy + S(a + 0.4) * r * 0.7, 'rgba(180,215,255,' + f.toFixed(2) + ')', MX(0.8, r * 0.05)); ln(x, cx + C(a + 3) * r * 0.2, cy + S(a + 3) * r * 0.2, cx + C(a + 3.5) * r * 0.6, cy + S(a + 3.5) * r * 0.6, 'rgba(180,215,255,' + (f * 0.7).toFixed(2) + ')', MX(0.8, r * 0.04)); },
      s3: function (x, cx, cy, r, t, re) { ring(x, cx, cy, r * (0.4 + 0.8 * re), 'rgba(160,200,255,' + (0.75 * (0.3 + re)).toFixed(2) + ')', MX(1, r * 0.06)); ln(x, cx - r * 0.1, cy - r * 0.9, cx + r * 0.15, cy - r * 0.1, 'rgba(220,235,255,0.9)', MX(1, r * 0.07)); ln(x, cx + r * 0.15, cy - r * 0.1, cx - r * 0.05, cy + r * 0.8, 'rgba(220,235,255,0.9)', MX(1, r * 0.07)); } },
    th_gothic: { s2: function (x, cx, cy, r, t) { for (var i = 0; i < 3; i++) { var f = 0.5 + 0.5 * S(t * 3 + i * 2.1 + S(t * 7 + i)); x.fillStyle = 'rgba(255,150,70,' + (0.18 + 0.3 * f).toFixed(2) + ')'; x.beginPath(); x.ellipse(cx + (i - 1) * r * 0.5, cy, r * 0.12, r * 0.4, 0, 0, TAU); x.fill(); } },
      s3: function (x, cx, cy, r, t) { for (var i = 0; i < 8; i++) { var a = t * 0.6 + i * TAU / 8; ln(x, cx + C(a) * r * 0.55, cy + S(a) * r * 0.55, cx + C(a) * r * 0.85, cy + S(a) * r * 0.85, 'rgba(255,180,100,0.7)', MX(0.8, r * 0.05)); } ring(x, cx, cy, r * 0.7, 'rgba(255,170,90,0.6)', MX(0.8, r * 0.04)); } },
    ttl_legend: { s2: function (x, cx, cy, r, t) { var p = ((t * 0.5) % 1) * 2.6 - 1.3, g = x.createLinearGradient(cx + (p - 0.3) * r, cy, cx + (p + 0.3) * r, cy); g.addColorStop(0, 'rgba(255,230,150,0)'); g.addColorStop(0.5, 'rgba(255,235,170,0.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); x.fillStyle = g; x.fillRect(cx - r, cy + r * 0.25, r * 2, MX(1, r * 0.06)); },
      s3: function (x, cx, cy, r, t) { for (var i = 0; i < 8; i++) { var u = (t * 0.5 + i / 8) % 1, sd = i % 2 ? 1 : -1; dot(x, cx + sd * r * (0.7 + 0.15 * S(i * 3)), cy + r * 0.3 - r * 1.1 * u, MX(0.5, r * 0.04), 'rgba(255,230,150,' + (0.8 * (1 - u)).toFixed(2) + ')'); } } }
  };
  CARD.ct_legend = CARD.ttl_legend;

  function register() {
    var G = W.hubR351l; if (!G || !G.count) return false;
    Object.keys(TXT).forEach(function (id) { if (!G.count[id]) G.count[id] = 3; if (G.stages && !G.stages[id]) G.stages[id] = TXT[id]; });
    try { var T = W.hubR386 && W.hubR386.mythics; if (T) Object.keys(AST).concat(['lv_violet']).forEach(function (id) { if (T.indexOf(id) < 0) T.push(id); }); } catch (e) {}
    try { if (W.hubR387 && W.hubR387.rockets) W.hubR387.rockets.lv_violet = 1; } catch (e2) {}
    return true;
  }
  register();

  // ---------- violet livery: hull layers (hull space 46 x 84) ----------
  function fin(o) { if (!o) return 0; if (o.fin != null) return MX(0, MN(1, o.fin)); return o.fl != null && o.fl < 0.5 ? MX(0, MN(1, (0.5 - o.fl) / 0.5)) : 0; }
  var H0 = A.hull;
  A.hull = function (x, id, t, o) {
    var r = H0.apply(this, arguments); if (id !== 'lv_violet' || W.hubR390.off) return r; var st = stOf(id, o); if (st < 2) return r;
    try { x.save(); x.globalCompositeOperation = 'lighter'; var i, f = fin(o), fl = o && o.fl != null ? MX(0, MN(1, (o.fl - 0.3) / 0.5)) : 0.5;
      for (i = 0; i < 5; i++) { var u = (t * 0.8 + i / 5) % 1; dot(x, 23 + (i % 2 ? 1 : -1) * (5 + 2 * S(i)), 66 - 52 * u, 2 * (1 - u * 0.5), 'rgba(200,150,255,' + (0.8 * (1 - u) * (0.4 + 0.6 * fl)).toFixed(2) + ')'); }
      if (st >= 3 && f > 0.02) { for (i = 0; i < 6; i++) { var a = i * 1.05 + 0.4, d = 8 + 26 * f; x.save(); x.translate(23 + C(a) * d, 44 + S(a) * d * 1.2); x.rotate(a); x.fillStyle = 'rgba(190,130,255,' + (0.8 * (1 - f)).toFixed(2) + ')'; x.fillRect(-3.5, -1, 7, 2); x.restore(); } }
      x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
    return r;
  };

  // ---------- paint ----------
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P0.apply(this, arguments);
    if (!item || W.hubR390.off) return; var id = item.id, a = AST[id], c = CARD[id]; if (!a && !c) return;
    var st = stOf(id, o); if (st < 2) return; o = o || {}; var re = MX(0, MN(1, o.react || 0));
    try {
      x.save(); x.globalCompositeOperation = 'lighter';
      if (a) { a.s2(x, cx, cy, size, t); if (st >= 3 && re > 0.04) { var age = o.age != null ? o.age : (1 - re) * 1.4; a.s3(x, cx, cy, size, t, re, MX(0, MN(1, age / 1.2)), o.ca != null ? o.ca : -0.8); } }
      else { c.s2(x, cx, cy, size, t); if (st >= 3) c.s3(x, cx, cy, size, t, re); }
    } catch (e) {} try { x.restore(); } catch (e2) {}
  };
  setTimeout(register, 600);   // in case the stage module registers late
  W.hubR390 = { ids: Object.keys(TXT), text: TXT, off: false, version: 1 };
})();
