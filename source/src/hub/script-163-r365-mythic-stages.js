// ===== Round 365: the three R343 mythics (Pulsar, Seed moonlet, Mirror gate) join the stage system (3 stages each, unlock by entries while equipped like all Legendary / Mythic items, `TH` in script-150). Stage parts are drawn as overlays on top of the existing art (card, showroom and app use the same painters through hubR349.paint / portal).
(function () {
  var W = window, A = W.hubR349, L = W.hubR351l; if (!A || !L || W.hubR365m) return;
  var TAU = Math.PI * 2, rgba = A.rgba;
  var ST = {
    my_pulsar: ['Heartbeat: the rock beats and sends a ring with every beat.', 'Double pulse: three sparks circle the rock and every beat sends two rings.', 'Cardiac storm: a wide outer ring breathes with the beat and the core glows hot.'],
    my_seed: ['Seed: a branch of light grows for every goal hour.', 'Budding: small buds open along the branch.', 'Bloom: a soft halo and a bloom at the tip.'],
    my_mirror: ['Mirror: portals show the reflected sky and moon.', 'Second reflection: a fainter mirrored ring follows the frame.', 'Silver sheen: a bright sheen runs round the frame and the reflection shimmers.']
  };
  Object.keys(ST).forEach(function (id) { L.count[id] = 3; L.stages[id] = ST[id]; });
  function stg(id, o) { try { return (o && o.stage) || L.cur(id) || 1; } catch (e) { return 1; } }
  var P0 = A.paint;
  A.paint = function (x, item, cx, cy, size, t, o) {
    P0.apply(this, arguments); if (!item || (item.id !== 'my_pulsar' && item.id !== 'my_seed')) return; var s = stg(item.id, o); if (s < 2) return;
    try { x.save(); x.globalCompositeOperation = 'lighter';
      if (item.id === 'my_pulsar') {
        for (var i = 0; i < 3; i++) { var a = t * 1.4 + i * TAU / 3; x.fillStyle = 'rgba(255,120,150,.85)'; x.beginPath(); x.arc(cx + Math.cos(a) * size * 1.35, cy + Math.sin(a) * size * 1.35, Math.max(1, size * 0.08), 0, TAU); x.fill(); }
        if (s >= 3) { var b = 0.5 + 0.5 * Math.sin(t * 4); x.strokeStyle = 'rgba(255,90,130,' + (0.25 + 0.3 * b) + ')'; x.lineWidth = Math.max(1, size * 0.07); x.beginPath(); x.arc(cx, cy, size * (1.7 + 0.15 * b), 0, TAU); x.stroke(); var g = x.createRadialGradient(cx, cy, 0, cx, cy, size * 0.9); g.addColorStop(0, 'rgba(255,200,210,' + (0.35 + 0.25 * b) + ')'); g.addColorStop(1, 'rgba(255,64,110,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, size * 0.9, 0, TAU); x.fill(); }
      } else {
        for (var j = 0; j < 4; j++) { var a2 = j * TAU / 4 + 0.6, r2 = size * 1.25; x.fillStyle = 'rgba(255,240,170,.8)'; x.beginPath(); x.arc(cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2, Math.max(1, size * 0.1), 0, TAU); x.fill(); }
        if (s >= 3) { var g2 = x.createRadialGradient(cx, cy, size * 0.5, cx, cy, size * 2.2); g2.addColorStop(0, 'rgba(255,236,150,.3)'); g2.addColorStop(1, 'rgba(255,236,150,0)'); x.fillStyle = g2; x.beginPath(); x.arc(cx, cy, size * 2.2, 0, TAU); x.fill(); }
      }
      x.restore(); } catch (e) { try { x.restore(); } catch (e2) {} }
  };
  var PT0 = A.portal;
  A.portal = function (x, id, L0, th, t, al, e, sd, c, rx, rp, T) {
    var r = PT0.apply(this, arguments); if (id !== 'my_mirror') return r; var s = stg(id); if (s < 2) return r;
    try { x.save(); x.globalAlpha *= al == null ? 1 : al; x.globalCompositeOperation = 'lighter'; var col = Array.isArray(c) ? c : [200, 220, 255];
      x.strokeStyle = rgba(col, 0.28); x.lineWidth = 1.4; x.beginPath(); x.ellipse(0, 0, L0 * 1.18, th * 1.3, 0, 0, TAU); x.stroke();
      if (s >= 3) { var a = t * 1.2; x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 0, L0, th, 0, a, a + 1.1); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(0, 0, L0, th, 0, a + Math.PI, a + Math.PI + 0.7); x.stroke(); }
      x.restore(); } catch (e2) { try { x.restore(); } catch (e3) {} }
    return r;
  };
  W.hubR365m = { stages: ST, version: 1 };
})();
