// ===== Round 365: item detail layer for the Legendary / Mythic looks (brief refinements 99-186, first batch): one extra readable detail per item, drawn on top of the existing painters (same painters for card, showroom and app). Lean mode draws fewer particles.
(function () {
  var W = window, A = W.hubR349; if (!A || W.hubR365d) return;
  var TAU = Math.PI * 2, lean = function () { return !!W.__r348lean; };
  function hsl(h, a) { return 'hsla(' + Math.round(h % 360) + ',85%,65%,' + a + ')'; }
  function dot(x, px, py, r, c) { x.fillStyle = c; x.beginPath(); x.arc(px, py, Math.max(0.5, r), 0, TAU); x.fill(); }
  // asteroid / moonlet: (x, cx, cy, r, t)
  var BODY = {
    sr_solar: function (x, cx, cy, r, t) { for (var i = 0; i < 2; i++) { var a = t * 0.5 + i * Math.PI; x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = r * 0.22; x.beginPath(); x.arc(cx, cy, r * 0.7, a, a + 0.9); x.stroke(); } },
    sr_abyss: function (x, cx, cy, r, t) { for (var i = 0; i < 4; i++) { var a = i * 1.57 + 0.4, p = 0.5 + 0.5 * Math.sin(t * 1.3 + i); x.strokeStyle = 'rgba(90,150,255,' + (0.15 + 0.3 * p) + ')'; x.lineWidth = Math.max(0.8, r * 0.05); x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3); x.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); x.stroke(); } },
    sr_world: function (x, cx, cy, r) { x.strokeStyle = 'rgba(120,190,255,.35)'; x.lineWidth = Math.max(1, r * 0.06); x.beginPath(); x.arc(cx, cy, r * 1.04, 0, TAU); x.stroke(); },
    sr_void: function (x, cx, cy, r, t) { var p = 0.5 + 0.5 * Math.sin(t * 1.1 + Math.sin(t * 0.37)); x.strokeStyle = 'rgba(150,120,255,' + (0.2 + 0.25 * p) + ')'; x.lineWidth = Math.max(1, r * 0.06); x.beginPath(); x.arc(cx, cy, r * 0.98, 0, TAU); x.stroke(); for (var i = 0; i < 3; i++) { var f = ((t * 0.35 + i / 3) % 1), a = i * 2.1 + f * 1.4, rr = r * (1.6 - 1.2 * f); x.fillStyle = 'rgba(190,170,255,' + (0.6 * (1 - f)) + ')'; x.beginPath(); x.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, Math.max(0.6, r * 0.04), 0, TAU); x.fill(); } },
    sr_sentinel: function (x, cx, cy, r, t) { var n = lean() ? 3 : 5; for (var i = 0; i < n; i++) { var a = t * 0.6 + i * TAU / n; dot(x, cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * 1.25, r * 0.05, 'rgba(200,235,255,.85)'); } },
    sr_foundry: function (x, cx, cy, r, t) { var n = lean() ? 2 : 4; for (var i = 0; i < n; i++) { var f = (t * 0.7 + i / n) % 1; dot(x, cx + Math.sin(i * 3 + t) * r * 0.5, cy - r * (0.7 + f * 0.8), r * 0.05, 'rgba(255,170,70,' + (0.9 * (1 - f)) + ')'); } },
    sr_forge: function (x, cx, cy, r, t) { var f = 0.5 + 0.5 * Math.sin(t * 0.8); x.strokeStyle = 'rgba(255,140,50,' + (0.25 + 0.3 * f) + ')'; x.lineWidth = Math.max(1, r * 0.08); x.beginPath(); x.arc(cx, cy, r * 0.97, 0, TAU); x.stroke(); },
    sr_titan: function (x, cx, cy, r, t) { var a = t * 0.5; dot(x, cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85, r * 0.08, 'rgba(255,230,170,.9)'); },
    sr_prism: function (x, cx, cy, r, t) { for (var i = 0; i < 3; i++) { var a = -t * 0.9 + i * TAU / 3; dot(x, cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 1.3, r * 0.07, hsl(t * 40 + i * 120, 0.85)); } },
    lg_halo: function (x, cx, cy, r, t) { var g = x.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.2); g.addColorStop(0, hsl(t * 25, 0.22)); g.addColorStop(1, hsl(t * 25, 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.2, 0, TAU); x.fill(); },
    lg_clockwork: function (x, cx, cy, r, t) { var a = -t * 0.8; dot(x, cx + Math.cos(a) * r * 0.35, cy + Math.sin(a) * r * 0.35, r * 0.16, 'rgba(210,200,180,.85)'); },
    my_observatory: function (x, cx, cy, r, t) { for (var i = 0; i < 4; i++) { var a = i * 1.5 + 0.3; dot(x, cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, Math.max(0.6, r * 0.05), 'rgba(255,230,150,' + (0.5 + 0.4 * Math.sin(t * 2 + i * 2)) + ')'); } },
    my_garden: function (x, cx, cy, r, t) { var a = t * 1.1; dot(x, cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r * 0.9, r * 0.12, 'rgba(180,255,200,.95)'); },
    my_crown: function (x, cx, cy, r, t) { var p = 0.6 + 0.4 * Math.sin(t * 2); dot(x, cx, cy - r * 1.05, r * 0.14, 'rgba(255,90,140,' + p + ')'); }
  };
  // rocket hull frame (84 units tall, centre x 23)
  var ROCKET = {
    lg_harrier: function (x, t) { var p = 0.5 + 0.5 * Math.sin(t * 3); dot(x, 2, 58, 2, 'rgba(255,230,150,' + (0.4 + 0.5 * p) + ')'); dot(x, 44, 58, 2, 'rgba(255,230,150,' + (0.4 + 0.5 * p) + ')'); },
    lg_starbreaker: function (x, t) { var g = x.createRadialGradient(23, 68, 0, 23, 68, 9); g.addColorStop(0, 'rgba(255,200,120,.7)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(23, 68, 9, 0, TAU); x.fill(); },
    lg_emberphoenix: function (x, t) { for (var i = 0; i < 2; i++) { var f = (t * 1.2 + i * 0.5) % 1; dot(x, i ? 44 : 2, 60 + f * 8, 1.4, 'rgba(255,150,60,' + (0.9 * (1 - f)) + ')'); } },
    my_sovereign: function (x, t) { for (var i = 0; i < 4; i++) dot(x, 23, 50 + i * 6, 1.6, 'rgba(210,190,255,' + Math.max(0, Math.sin(t * 3 - i * 0.8)) + ')'); },
    my_weaver: function (x, t) { var p = 0.6 + 0.4 * Math.sin(t * 4); dot(x, 2, 56, 2.2, 'rgba(255,255,255,' + p + ')'); dot(x, 44, 56, 2.2, 'rgba(255,255,255,' + p + ')'); },
    my_eclipse: function (x, t) { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; x.beginPath(); x.ellipse(23, 44 + 4 * Math.sin(t), 12, 3, 0, 0, Math.PI); x.stroke(); }
  };
  // portal frame (origin = centre, semi axes L0 x th)
  var GATE = {
    lg_ashen: function (x, L0, th, t) { var n = lean() ? 3 : 6; for (var i = 0; i < n; i++) { var f = (t * 0.25 + i / n) % 1; dot(x, Math.cos(i * 2.4) * L0 * 0.9, -th * 0.9 + f * th * 2, 1.2, 'rgba(180,170,160,' + (0.7 * (1 - f)) + ')'); } },
    lg_frost: function (x, L0, th) { x.strokeStyle = 'rgba(220,240,255,.45)'; x.lineWidth = 4; x.beginPath(); x.ellipse(0, 0, L0 * 1.02, th * 1.02, 0, 0, TAU); x.stroke(); x.strokeStyle = 'rgba(220,240,255,.2)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(0, 0, L0 * 0.86, th * 0.86, 0, 0, TAU); x.stroke(); },
    lg_gilded: function (x, L0, th) { x.strokeStyle = 'rgba(255,225,140,.25)'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(0, 0, L0 * 0.9, th * 0.9, 0, 0, TAU); x.stroke(); },
    my_infobs: function (x, L0, th, t) { var a = (t * 0.1) % 1, px = (a - 0.5) * L0 * 1.2; x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(px, 0, th * 0.25, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,220,160,.5)'; x.lineWidth = 1; x.stroke(); },
    my_cosmos: function (x, L0, th) { x.strokeStyle = 'rgba(200,170,255,.5)'; x.lineWidth = 1; for (var i = 0; i < 5; i++) { var a = i * 1.3; x.beginPath(); x.moveTo(Math.cos(a) * L0 * 0.8, Math.sin(a) * th * 0.8); x.lineTo(Math.cos(a + 0.35) * L0 * 0.95, Math.sin(a + 0.35) * th * 0.95); x.stroke(); } },
    my_timekeeper: function (x, L0, th, t) { x.strokeStyle = 'rgba(255,230,170,.7)'; x.lineWidth = 1; for (var i = 0; i < 3; i++) { var a = t * (0.6 + i * 0.35); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * L0 * (0.5 + i * 0.12), Math.sin(a) * th * (0.5 + i * 0.12)); x.stroke(); } }
  };
  function safe(fn, x, args) { try { x.save(); fn.apply(null, args); } catch (e) {} try { x.restore(); } catch (e2) {} }
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P0.apply(this, arguments); var f = item && BODY[item.id]; if (f) safe(f, x, [x, cx, cy, size, t]);
  };
  var H0 = A.hull;
  A.hull = function (x, id, t, o) { var r = H0.apply(this, arguments); var f = ROCKET[id]; if (f) safe(f, x, [x, t]); return r; };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al) { var r = PT0.apply(this, arguments); var f = GATE[id]; if (f) { try { x.save(); x.globalAlpha *= al == null ? 1 : al; f(x, L0, th, t); } catch (e) {} try { x.restore(); } catch (e2) {} } return r; };
  W.hubR365d = { body: Object.keys(BODY), rocket: Object.keys(ROCKET), gate: Object.keys(GATE), version: 1 };
})();
