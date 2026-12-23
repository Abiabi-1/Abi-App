// ===== Round 343: three mythic items (crate only, also in the shop list). R9 Pulsar (asteroid look): the asteroid beats like a heart, faster with more entries in the latest hour, every beat sends a shock ring. R14 Seed moonlet: the first moonlet carries a seed that grows one branch of light per goal hour today. R15 Mirror gate: portals show the mirrored sky and moon inside the ring (drawn in script-120, flag = equipped item in slot gate). =====
(function () {
  var W = window, D = document; if (W.hubR343m) return;
  var ITEMS = [
    { id: 'my_pulsar', s: 'ast', n: 'Pulsar', r: 'm', crate: 1, c: [255, 64, 110], lore: 'A heartbeat in rock. The more you add, the faster it beats.' },
    { id: 'my_seed', s: 'mlt', n: 'Seed moonlet', r: 'm', crate: 1, t: 'Seed moonlet', lore: 'It starts as a seed and grows a branch of light for every goal hour.' },
    { id: 'my_mirror', s: 'gate', n: 'Mirror gate', r: 'm', crate: 1, t: 'Mirror gate', lore: 'Portals show the reflected sky and moon.' }];
  function H() { return W.hubR312; }
  function reg() { var h = H(), cr = W.hubR312crates; if (!h || !cr || !cr.items) return setTimeout(reg, 400); try { h.addItems(ITEMS); } catch (e) {} ITEMS.forEach(function (i) { if (!cr.items.some(function (q) { return q.id === i.id; })) cr.items.push(h.byId[i.id] || i); }); }
  reg();
  function eq(slot) { try { return H() ? H().eqId(slot) : null; } catch (e) { return null; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fw() { try { var f = D.getElementById('fDay'); return f && f.contentWindow; } catch (e) { return null; } }
  function info() { try { var w = fw(); return w && w.__r300 ? w.__r300.dayInfo(today()) : null; } catch (e) { return null; } }
  function latestN() { var i = info(), best = '', n = 0; if (!i || !i.hours) return 0; Object.keys(i.hours).forEach(function (hk) { var h = i.hours[hk]; if (h && h.n > 0 && hk >= best) { best = hk; n = h.n; } }); return n; }
  function bpm() { return Math.max(40, Math.min(150, 40 + 8 * latestN())); }
  function goals() { var i = info(); return i && i.goal ? Math.min(12, i.goal | 0) : 0; }
  function rects(sel, one) {
    var out = [], docs = [[D, 0, 0]]; try { var f = D.getElementById('fDay'), r = f.getBoundingClientRect(); if (f.contentDocument) docs.push([f.contentDocument, r.left, r.top]); } catch (e) {}
    docs.forEach(function (d) { if (one && out.length) return; try { [].forEach.call(d[0].querySelectorAll(sel), function (el) { if (one && out.length) return; var q = el.getBoundingClientRect(); if (q.width > 4 && q.height > 4) out.push({ x: d[1] + q.left + q.width / 2, y: d[2] + q.top + q.height / 2, r: Math.min(q.width, q.height) / 2 }); }); } catch (e) {} });
    return out;
  }
  var cv = null, cx = null, raf = 0, rings = [], lastBeat = -1;
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r343Fx'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(); W.addEventListener('resize', sz); }
  function sz() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function frame(now) {
    raf = 0; if (W.hubMotion) { cx.clearRect(0,0,innerWidth,innerHeight); return; } var pu = eq('ast') === 'my_pulsar', sd = eq('mlt') === 'my_seed'; if (!pu && !sd) { if (cx) cx.clearRect(0, 0, innerWidth, innerHeight); return; }
    cx.clearRect(0, 0, innerWidth, innerHeight);
    if (pu) { var a = rects('#r269Ast', 1)[0]; if (a) {
      var n = latestN(), per = 60000 / bpm(), beat = Math.floor(now / per), ph = (now % per) / per; var sgp = 1; try { sgp = W.hubR351l.cur('my_pulsar') || 1; } catch (e) {} if (beat !== lastBeat) { lastBeat = beat; if (sgp >= 2) rings.push({ t: now + 300, w: 38 + n * 2 }); rings.push({ t: now, w: 46 + n * 3 }, { t: now + 150, w: 30 + n * 2 }); if (rings.length > 8) rings.splice(0, rings.length - 8); }
      var p1 = Math.max(0, 1 - ph * 3), p2 = Math.max(0, 1 - Math.abs(ph - 0.22) * 9), pl = Math.max(p1, p2 * 0.7), r0 = Math.max(12, a.r * 0.6), g = cx.createRadialGradient(a.x, a.y, 0, a.x, a.y, r0 * (2 + pl * 1.2)); g.addColorStop(0, 'rgba(255,64,110,' + (0.25 + 0.5 * pl) + ')'); g.addColorStop(1, 'rgba(255,64,110,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(a.x, a.y, r0 * (2 + pl * 1.2), 0, 6.283); cx.fill();
      rings = rings.filter(function (q) { var f = (now - q.t) / 900; if (f < 0) return true; if (f >= 1) return false; cx.strokeStyle = 'rgba(255,90,130,' + 0.6 * (1 - f) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(a.x, a.y, r0 + q.w * f, 0, 6.283); cx.stroke(); return true; }); } }
    if (sd) { var m = rects('.r270-ml', 1)[0]; if (m) { var n2 = goals(), sgs = 1; try { sgs = W.hubR351l.cur('my_seed') || 1; } catch (e) {} var tl = (10 + 3 * n2) * (1 + 0.15 * (sgs - 1)), gl = 0.75 + 0.25 * Math.sin(now / 500);
      cx.save(); cx.translate(m.x, m.y - m.r * 0.2); cx.lineCap = 'round'; cx.strokeStyle = 'rgba(255,236,150,' + 0.9 * gl + ')'; cx.shadowColor = 'rgba(255,236,150,.9)'; cx.shadowBlur = 8; cx.lineWidth = 1.6;
      if (n2) { cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -tl); cx.stroke(); }
      for (var j = 0; j < n2; j++) { var t = (j + 1) / (n2 + 1), y = -tl * t, sg = j % 2 ? 1 : -1, L = 8 + (n2 - j) * 0.4; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(sg * L * 0.77, y - L * 0.64); cx.stroke(); cx.fillStyle = 'rgba(255,248,200,' + gl + ')'; cx.beginPath(); cx.arc(sg * L * 0.77, y - L * 0.64, 1.6, 0, 6.283); cx.fill(); }
      cx.fillStyle = 'rgba(255,248,200,' + gl + ')'; cx.beginPath(); cx.arc(0, 0, 3 + (n2 ? 0 : 1), 0, 6.283); cx.fill(); cx.restore(); } }
    try { if (W.hubR383) { if (pu) { var a3 = rects('#r269Ast', 1)[0]; if (a3) W.hubR383.pulsar(cx, a3.x, a3.y, Math.max(12, a3.r * 0.6), now / 1000, W.hubR351l.cur('my_pulsar') || 1); } if (sd) { var m3 = rects('.r270-ml', 1)[0]; if (m3) W.hubR383.seed(cx, m3.x, m3.y, m3.r, now / 1000, W.hubR351l.cur('my_seed') || 1); } } } catch (e3) {}   /* R383: stages 4 and 5 */
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (W.hubMotion) return; if ((eq('ast') === 'my_pulsar' || eq('mlt') === 'my_seed') && !raf) { ensure(); raf = requestAnimationFrame(frame); } }
  setInterval(kick, 1200); setTimeout(kick, 2500);
  W.hubR343m = { items: ITEMS, bpm: bpm, latest: latestN, goals: goals, kick: kick, rings: function () { return rings; }, seedAt: function () { return rects('.r270-ml', 1)[0] || null; }, astAt: function () { return rects('#r269Ast', 1)[0] || null; }, running: function () { return !!raf; } };
})();
