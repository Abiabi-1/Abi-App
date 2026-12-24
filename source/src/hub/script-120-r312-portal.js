// ===== Round 312 (stage 4): portal gun. Orange + blue portals, a body that flies into one comes out of its partner. Right click = orange, Shift + right click = blue (PC); tap places alternately (phone). Third placement replaces the first. Skill nodes p1 (pairs 1 / 2 / 5) and p2 (asteroid / + moonlets / speed kept). =====
(function () {
  var W = window, D = document; if (W.hubR312po) return; var KE = 'hub_r312_pg', pairs = [], cv = null, cx = null, raf = 0, btn = null, nextC = 'o', cool = new WeakMap();
  function lv(i) { try { return W.hubR312tree ? W.hubR312tree.lv(i) : 0; } catch (e) { return 0; } }
  function maxPairs() { var l = lv('p1'); if (!l) return 0; var b = l >= 3 ? 5 : l >= 2 ? 2 : 1, st = lv('p6'); if (st) b = Math.max(b, st + 1); return Math.min(8, b + (lv('p7') ? 1 : 0) + (lv('p8') ? 1 : 0) + (lv('p9') ? 1 : 0)); }   // R337: Stable portals gives 2 / 3 / 4 pairs, every other portal skill adds one
  function on() { try { return localStorage.getItem(KE) === '1' && maxPairs() > 0; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(KE, v ? '1' : '0'); } catch (e) {} paint(); if (!v) nextC = 'o'; else start(); }
  function R(q) { return q && q.big ? 34 * 2.2 : 34; }
  // R343: a portal has a facing N (towards the gun that shot it, = opposite of the shot) and a tangent T; the opening is the segment of half length halfL along T. Portals without a saved angle keep the old round test.
  var kt = 0, closing = [], trav = { n: 0, last: null };
  function nrm(q) { return q && q.ang != null ? { x: -Math.cos(q.ang), y: -Math.sin(q.ang) } : null; }
  function halfL(q) { return R(q) * 0.9; }
  function alive(q) { return pairs.some(function (p) { return p.o === q || p.b === q; }); }
  function pairIdx(q) { for (var i = 0; i < pairs.length; i++) if (pairs[i].o === q || pairs[i].b === q) return i; return 0; }
  function gateOn() { try { return !!(W.hubR312 && W.hubR312.eqId('gate') === 'my_mirror'); } catch (e) { return false; } }
  function moonAt(x, y) {   // is the point on the big moon or a moonlet?
    try { var els = [].slice.call(D.querySelectorAll('#r191Moon,.r270-ml')), f = D.getElementById('fDay'), fr0 = f && f.getBoundingClientRect(), cw = f && f.contentDocument && f.contentDocument.getElementById('countdownWrap');
      if (cw) { var c = cw.getBoundingClientRect(); els.push({ getBoundingClientRect: function () { return { left: c.left + fr0.left, top: c.top + fr0.top, right: c.right + fr0.left, bottom: c.bottom + fr0.top, width: c.width, height: c.height }; } }); }
      return els.some(function (e) { var r = e.getBoundingClientRect(); return r.width > 4 && x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10; }); } catch (e) { return false; }
  }
  function bigFx(x, y) { pulse({ x: x, y: y }); if (lv('p8') >= 2) { try { W.hubR312mt && W.hubR312mt.shower(x, y - 30, 8, false); } catch (e) {} } }
  function sec() { try { var t = D.querySelector('#bar .tab.active'); return t ? t.getAttribute('data-t') || '' : ''; } catch (e) { return ''; } }
  function vis(q) { return !lv('p3') || !q.s || q.s === sec(); }
  function save() { try { if (lv('p3') >= 3 || lv('p6')) localStorage.setItem('hub_r312_pp', JSON.stringify(pairs.map(function (p) { var o = {}; ['o', 'b'].forEach(function (c) { if (p[c]) o[c] = { x: p[c].x, y: p[c].y, s: p[c].s || '', pend: p[c].pend | 0, ang: p[c].ang == null ? null : p[c].ang }; }); return o; }))); } catch (e) {} }
  function load() { try { if ((lv('p3') >= 3 || lv('p6')) && !pairs.length) { var a = JSON.parse(localStorage.getItem('hub_r312_pp') || '[]'); a.forEach(function (p) { ['o', 'b'].forEach(function (c) { if (p[c]) p[c].t = 0; }); }); pairs = a.filter(function (p) { return p.o || p.b; }); if (pairs.length) start(); } } catch (e) {} }
  function place(c, x, y, ang) {
    var P = maxPairs(); if (!P) return false; var p = null, i;
    try { p = W.hubR404pp ? W.hubR404pp.target(c, pairs) : null; } catch (e1) { p = null; } if (!p) for (i = 0; i < pairs.length; i++) if (!pairs[i][c]) { p = pairs[i]; break; }
    if (!p) { if (pairs.length < P) { p = {}; pairs.push(p); } else { var t0 = 1e18; pairs.forEach(function (q) { if (q[c] && q[c].t < t0) { t0 = q[c].t; p = q; } }); p = p || pairs[0]; } }   // R337: shooting a colour again moves that colour's oldest portal
    var big = lv('p8') && moonAt(x, y); if (p[c]) closing.push({ q: p[c], c: c, t: performance.now() }); p[c] = { x: x, y: y, t: performance.now(), s: sec(), big: big ? 1 : 0, ang: ang == null ? null : ang }; if (big) bigFx(x, y); save(); if (p === pairs[0] && pairs.length >= P && p.o && p.b && false) {}
    start(); return true;
  }
  function remove(x, y) { for (var i = 0; i < pairs.length; i++) ['o', 'b'].forEach(function (c) { var q = pairs[i][c]; if (q && Math.hypot(q.x - x, q.y - y) < R(q) + 6) { closing.push({ q: q, c: c, t: performance.now() }); delete pairs[i][c]; } }); pairs = pairs.filter(function (p) { return p.o || p.b; }); save(); start(); }
  function hitPortal(x, y) { return pairs.some(function (p) { return ['o', 'b'].some(function (c) { return p[c] && vis(p[c]) && Math.hypot(p[c].x - x, p[c].y - y) < R(p[c]) + 6; }); }); }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Po'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:8'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(); W.addEventListener('resize', sz); }
  function sz() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function start() { ensure(); if (!raf) raf = requestAnimationFrame(draw); }
  // R343 Event Horizon: a dark lens along the opening, a bright thin rim, slow plasma flowing along the edge, a few orbiting sparks, small flecks on both faces. Paired = continuous rim, alone = broken dim rim.
  function drawPortal(q, c, paired, now, open) {
    var rgb = gateOn() ? '215,225,255' : c === 'o' ? '255,140,40' : '70,160,255', age = Math.max(0, Math.min(1, (now - q.t) / 240)), e = (1 - Math.pow(1 - age, 3)) * Math.max(0, open), N = nrm(q), rot = N ? Math.atan2(N.x, -N.y) : Math.PI / 2;
    var L = halfL(q) * (0.12 + 0.88 * e), th = R(q) * 0.3 * (0.3 + 0.7 * e), i, al = paired ? 1 : 0.55, sd = q.x * 0.013 + q.y * 0.007;
    var SKG = W.hubR349 && W.hubR349.gateSkin ? W.hubR349.gateSkin() : null;   // R349: portal skin (Tidal / Shattered Horizon): same opening, direction and physics, new surface
    if (SKG) { try { var ag = Math.max(0, (now - (q.r349 || -1e9)) / 1000), rxg = Math.max(0, 1 - ag / 1.5); W.__r383side = ag < 1.6 ? (q.r349r || '') : ''; W.__r392c = c; cx.save(); cx.translate(q.x, q.y); cx.rotate(rot); W.hubR349.portal(cx, SKG, L, th, now / 1000, al, 1, sd, SKG === 'def_gate' ? (c === 'o' ? [255, 140, 40] : [70, 160, 255]) : null, rxg, [ag / 1.3, ag / 1.3 - 0.25], W.hubR269a && W.hubR269a.tier ? W.hubR269a.tier() : 0, passages430.get(q)); W.__r383side = ''; W.__r392c = ''; cx.restore(); pdots(); return; } catch (eg) { try { cx.restore(); } catch (e2) {} } }
    function pdots() { if (pairs.length > 1 && e > 0.6) { var pi = pairIdx(q); cx.save(); cx.fillStyle = 'rgba(' + rgb + ',.9)'; for (var i = 0; i <= pi; i++) { cx.beginPath(); cx.arc(q.x - pi * 4 + i * 8, q.y - R(q) - 8, 1.8, 0, 6.283); cx.fill(); } cx.restore(); } }
    cx.save(); cx.translate(q.x, q.y); cx.rotate(rot);
    cx.beginPath(); cx.ellipse(0, 0, L, th, 0, 0, 6.283); cx.save(); cx.clip();
    var g = cx.createRadialGradient(0, 0, 0, 0, 0, L); g.addColorStop(0, 'rgba(1,2,10,.96)'); g.addColorStop(0.7, 'rgba(3,5,16,.9)'); g.addColorStop(1, 'rgba(' + rgb + ',.28)'); cx.fillStyle = g; cx.fillRect(-L, -th, 2 * L, 2 * th);
    if (gateOn()) { cx.fillStyle = 'rgba(235,240,255,.85)'; for (i = 0; i < 12; i++) { cx.beginPath(); cx.arc(-L + ((i * 53 + sd * 97) % 100) / 100 * 2 * L, Math.sin(i * 2.7 + sd) * th * 0.7, 0.9 + (i % 3) * 0.4, 0, 6.283); cx.fill(); }
      var mx = L * 0.28, mr = th * 0.62; cx.fillStyle = 'rgba(232,236,250,.92)'; cx.beginPath(); cx.arc(mx, 0, mr, 0, 6.283); cx.fill(); cx.fillStyle = '#050712'; cx.beginPath(); cx.arc(mx + mr * 0.45, -mr * 0.1, mr * 0.9, 0, 6.283); cx.fill(); cx.fillStyle = 'rgba(232,236,250,.35)'; cx.beginPath(); cx.arc(-mx, 0, mr * 0.7, 0, 6.283); cx.fill(); }
    else { cx.fillStyle = 'rgba(255,255,255,.55)'; for (i = 0; i < 7; i++) { cx.beginPath(); cx.arc(((now * 0.012 * (1 + i % 3) + i * 41 + sd * 83) % (2 * L)) - L, Math.sin(i * 2.1 + now / 900) * th * 0.55, 0.8, 0, 6.283); cx.fill(); } }
    cx.restore();
    cx.lineCap = 'round'; cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 16 * al; cx.strokeStyle = 'rgba(' + rgb + ',' + (0.95 * al) + ')'; cx.lineWidth = 3;
    if (!paired) cx.setLineDash([L * 0.55, L * 0.3]); cx.beginPath(); cx.ellipse(0, 0, L, th, 0, 0, 6.283); cx.stroke(); cx.setLineDash([]); cx.shadowBlur = 0;
    cx.strokeStyle = 'rgba(' + rgb + ',' + (0.32 * al) + ')'; cx.lineWidth = 5; cx.setLineDash([16, 26]); cx.lineDashOffset = -now / 28; cx.beginPath(); cx.ellipse(0, 0, L * 1.05, th * 1.14, 0, 0, 6.283); cx.stroke(); cx.setLineDash([]);
    cx.strokeStyle = 'rgba(255,255,255,' + (0.7 * al) + ')'; cx.lineWidth = 1.1; cx.beginPath(); cx.ellipse(0, 0, L * 0.93, th * 0.78, 0, 0, 6.283); cx.stroke();
    if (e > 0.6) { cx.fillStyle = 'rgba(' + rgb + ',.95)'; for (i = 0; i < 3; i++) { var t = now / 700 + i * 2.09; cx.beginPath(); cx.arc(Math.cos(t) * L * 1.04, Math.sin(t) * th * 1.1, 1.7, 0, 6.283); cx.fill(); }
      if (paired) { var fl = 0.35 + 0.25 * Math.sin(now / 260); cx.fillStyle = 'rgba(' + rgb + ',' + fl + ')'; [-1, 1].forEach(function (sg) { cx.beginPath(); cx.moveTo(-5, sg * (th + 6)); cx.lineTo(5, sg * (th + 6)); cx.lineTo(0, sg * (th + 12)); cx.closePath(); cx.fill(); }); } }
    cx.restore();
    if (pairs.length > 1 && e > 0.6) { var pi = pairIdx(q); cx.save(); cx.fillStyle = 'rgba(' + rgb + ',.9)'; for (i = 0; i <= pi; i++) { cx.beginPath(); cx.arc(q.x - pi * 4 + i * 8, q.y - R(q) - 8, 1.8, 0, 6.283); cx.fill(); } cx.restore(); }
  }
  function draw(now) {
    raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); var n = 0; holeTick(now); drawHoles(now); n += holes.length;
    pairs.forEach(function (p) { ['o', 'b'].forEach(function (c) { var q = p[c]; if (!q || !vis(q)) return; n++; drawPortal(q, c, !!(p.o && p.b), now, 1); });});
    closing = closing.filter(function (x) { var f = Math.max(0, (now - x.t) / 200); if (f >= 1) return false; n++; drawPortal(x.q, x.c, true, now, 1 - f); return true; });
    pulses = pulses.filter(function (x) { var f = Math.max(0, (now - x.t) / 320); if (f >= 1) return false; n++; cx.save(); cx.strokeStyle = 'rgba(255,255,255,' + (0.5 * (1 - f)) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x.x, x.y, 10 + 46 * f, 0, 6.283); cx.stroke(); cx.restore(); return true; });
    n += drawGun(now);
    if (n) raf = requestAnimationFrame(draw); else cx.clearRect(0, 0, innerWidth, innerHeight);
  }
  // R341: the gun is visible while equipped: a small gun at the bottom centre, a dotted aim line to the pointer / finger and a bolt that flies to the aimed point, where the portal opens
  var aim = { x: 0, y: 0, vis: false, hideAt: 0 }, shots = [];
  function gunSaved() { try { var o = JSON.parse(localStorage.getItem('hub_r352_gun') || 'null'); return o && isFinite(o.fx) && isFinite(o.fy) ? o : null; } catch (e) { return null; } }   // R352 G3: position of the gun, per device (local only, not synced)
  function gunPos() { var ph = innerWidth <= 820, o = gunSaved(); if (o) return { x: Math.max(40, Math.min(innerWidth - 40, o.fx * innerWidth)), y: Math.max(40, Math.min(innerHeight - (ph ? 70 : 30), o.fy * innerHeight)) }; return { x: innerWidth / 2, y: innerHeight - (ph ? 96 : 52) }; }
  function gunSet(x, y) { try { localStorage.setItem('hub_r352_gun', JSON.stringify({ fx: x / innerWidth, fy: y / innerHeight })); } catch (e) {} start(); }
  // R343: the gun is original: a pitch-black curved shell with graphite bevels and a crescent engraving, a glowing chamber in the next colour, two colour lights (G5: the next one bright, the other dim) and a floating ring muzzle held by claw prongs. It turns on its pivot towards the aim; the muzzle is where the dotted line and the bolt start.
  function gsc() { return innerWidth <= 820 ? 0.85 : 1.15; }
  function muzzle(g, ang) { var m = 46 * gsc(); return { x: g.x + Math.cos(ang) * m, y: g.y + Math.sin(ang) * m }; }
  function gunHit(x, y) { var g = gunPos(); return Math.hypot(x - g.x, y - g.y) < 44 * gsc(); }
  function swapC() { nextC = nextC === 'o' ? 'b' : 'o'; paint(); start(); }
  function gunBody(now, rgb, rgb2, flash) {
    var k = Math.max(0, 1 - (now - kt) / 200), kick = 7 * k * k; cx.translate(-kick, 0);
    if (W.hubR352g) { W.hubR352g.body(cx, now, rgb.split(',').map(Number), flash, W.hubR352g.skin()); return; }   // R352: Crescent cannon + skins
    cx.shadowBlur = 0; cx.fillStyle = '#090a10'; cx.strokeStyle = '#252832'; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(-28, 0); cx.bezierCurveTo(-28, -17, -4, -24, 16, -17); cx.lineTo(32, -10); cx.lineTo(32, 10); cx.lineTo(16, 17); cx.bezierCurveTo(-4, 24, -28, 17, -28, 0); cx.closePath(); cx.fill(); cx.stroke();
    cx.strokeStyle = 'rgba(160,168,196,.28)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-22, -9); cx.bezierCurveTo(-14, -18, 4, -18, 16, -12); cx.stroke();
    cx.save(); cx.beginPath(); cx.arc(-12, 0, 9, 0, 6.283); cx.clip(); cx.fillStyle = 'rgba(205,210,232,.34)'; cx.fillRect(-22, -10, 20, 20); cx.fillStyle = '#090a10'; cx.beginPath(); cx.arc(-8.5, -1.4, 8, 0, 6.283); cx.fill(); cx.restore();
    cx.shadowColor = 'rgba(' + rgb + ',.95)'; cx.shadowBlur = 16; var cg = cx.createLinearGradient(6, 0, 28, 0); cg.addColorStop(0, 'rgba(' + rgb + ',.25)'); cg.addColorStop(1, 'rgba(' + rgb + ',.95)'); cx.fillStyle = cg;
    cx.beginPath(); cx.rect(6, -6, 22, 12); cx.fill(); cx.shadowBlur = 0; cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 1; cx.strokeRect(6.5, -5.5, 21, 11);
    [['255,140,40', 'o', -13], ['70,160,255', 'b', 13]].forEach(function (o) { var cur = nextC === o[1]; cx.shadowColor = 'rgba(' + o[0] + ',.95)'; cx.shadowBlur = cur ? 12 : 0; cx.fillStyle = 'rgba(' + o[0] + ',' + (cur ? 1 : 0.28) + ')'; cx.beginPath(); cx.arc(2, o[2], cur ? 3.4 : 2.6, 0, 6.283); cx.fill(); });
    cx.shadowBlur = 0; cx.strokeStyle = '#252832'; cx.lineWidth = 3.2; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(28, -9); cx.bezierCurveTo(40, -16, 50, -15, 56, -9); cx.stroke(); cx.beginPath(); cx.moveTo(28, 9); cx.bezierCurveTo(40, 16, 50, 15, 56, 9); cx.stroke(); cx.beginPath(); cx.moveTo(32, 0); cx.lineTo(44, 0); cx.stroke();
    cx.fillStyle = 'rgba(' + rgb + ',.95)'; cx.shadowColor = 'rgba(' + rgb + ',.95)'; cx.shadowBlur = 8; [[56, -9], [56, 9]].forEach(function (t) { cx.beginPath(); cx.arc(t[0], t[1], 1.8, 0, 6.283); cx.fill(); });
    cx.strokeStyle = 'rgba(' + rgb + ',.95)'; cx.lineWidth = 2.5; cx.shadowBlur = 14; var rr = 8 + 0.6 * Math.sin(now / 200); cx.beginPath(); cx.arc(46, 0, rr, 0, 6.283); cx.stroke();
    if (flash) { var f = flash; cx.shadowBlur = 0; var fg = cx.createRadialGradient(46, 0, 0, 46, 0, 30 * f); fg.addColorStop(0, 'rgba(255,255,255,' + f + ')'); fg.addColorStop(0.4, 'rgba(' + rgb + ',' + 0.7 * f + ')'); fg.addColorStop(1, 'rgba(' + rgb + ',0)'); cx.fillStyle = fg; cx.beginPath(); cx.arc(46, 0, 30 * f, 0, 6.283); cx.fill(); }
  }
  function drawGun(now) {
    if (!on()) { shots = []; return 0; }
    var g = gunPos(), s = gsc(), rgb = nextC === 'o' ? '255,140,40' : '70,160,255', tx = aim.vis ? aim.x : g.x, ty = aim.vis ? aim.y : g.y - 120, ang = Math.atan2(ty - g.y, tx - g.x);
    if (aim.hideAt && now > aim.hideAt) { aim.vis = false; aim.hideAt = 0; }
    if (aim.vis) {
      var mz = muzzle(g, ang), a2 = Math.atan2(ty - mz.y, tx - mz.x);
      if (aim.bad) { /* R406 G7: a shot is not allowed here: short red line, no ring */ cx.save(); cx.lineCap = 'round'; cx.setLineDash([1, 10]); cx.lineWidth = 3; cx.strokeStyle = 'rgba(255,60,60,.95)'; cx.beginPath(); cx.moveTo(mz.x, mz.y); cx.lineTo(mz.x + (tx - mz.x) * 0.4, mz.y + (ty - mz.y) * 0.4); cx.stroke(); cx.restore(); } else {
      cx.save(); cx.lineCap = 'round'; cx.setLineDash([1, 10]); cx.lineDashOffset = -now / 40; cx.lineWidth = 3; cx.strokeStyle = 'rgba(' + rgb + ',.9)'; cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 10;
      cx.beginPath(); cx.moveTo(mz.x, mz.y); cx.lineTo(tx, ty); cx.stroke(); cx.setLineDash([]); cx.shadowBlur = 0;
      cx.translate(tx, ty); cx.rotate(a2 - Math.PI / 2); cx.lineWidth = 2; cx.strokeStyle = 'rgba(' + rgb + ',.7)'; cx.beginPath(); cx.ellipse(0, 0, 30 * (0.95 + 0.05 * Math.sin(now / 120)), 9, 0, 0, 6.283); cx.stroke(); cx.fillStyle = 'rgba(' + rgb + ',.12)'; cx.fill(); cx.restore(); }
    }
    try { var P = maxPairs(), open = 0, half = 0; pairs.forEach(function (p) { if (p.o && p.b) open++; else if (p.o || p.b) half++; }); if (P) { cx.save(); for (var di = 0; di < P; di++) { var dx = g.x + (di - (P - 1) / 2) * 11, dy = g.y + 34 * s; cx.beginPath(); cx.arc(dx, dy, 3.2, 0, 6.283); if (di < open) { cx.fillStyle = 'rgba(210,225,255,.95)'; cx.shadowColor = 'rgba(160,190,255,.9)'; cx.shadowBlur = 8; cx.fill(); } else if (di < open + half) { cx.strokeStyle = 'rgba(210,225,255,.9)'; cx.lineWidth = 1.5; cx.stroke(); cx.fillStyle = 'rgba(210,225,255,.35)'; cx.fill(); } else { cx.strokeStyle = 'rgba(150,160,190,.45)'; cx.lineWidth = 1.2; cx.stroke(); } } cx.restore(); } } catch (e5) {}   // R352 G6: one dot per portal pair (filled = both ends open, half = one end)
    if (aim.vis) { try { var oc = nextC === 'o' ? 'b' : 'o', pr = null; for (var pi = 0; pi < pairs.length; pi++) if (pairs[pi][oc] && vis(pairs[pi][oc])) { pr = pairs[pi][oc]; break; } if (pr) { var nn = nrm(pr), ax = nn ? -nn.x : 0, ay = nn ? -nn.y : -1, ocr = oc === 'o' ? '255,140,40' : '70,160,255'; cx.save(); cx.strokeStyle = 'rgba(' + ocr + ',.85)'; cx.fillStyle = 'rgba(' + ocr + ',.85)'; cx.lineWidth = 2.4; cx.lineCap = 'round'; cx.shadowColor = 'rgba(' + ocr + ',.9)'; cx.shadowBlur = 8; var x0 = pr.x + ax * (R(pr) + 6), y0 = pr.y + ay * (R(pr) + 6), x1 = x0 + ax * 34, y1 = y0 + ay * 34; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); cx.beginPath(); cx.moveTo(x1 + ax * 8, y1 + ay * 8); cx.lineTo(x1 - ay * 6, y1 + ax * 6); cx.lineTo(x1 + ay * 6, y1 - ax * 6); cx.closePath(); cx.fill(); cx.restore(); } } catch (e6) {} }   // R352 G9: where the partner portal will send the body out
    cx.save(); cx.translate(g.x, g.y); cx.rotate(ang); cx.scale(s, s); gunBody(now, rgb, null, Math.max(0, 1 - (now - kt) / 85) * (kt ? 1 : 0)); cx.restore();
    var k = 0; shots = shots.filter(function (s) {
      var f = Math.min(1, (now - s.t) / s.dur), x = s.x0 + (s.x1 - s.x0) * f, y = s.y0 + (s.y1 - s.y0) * f, c2 = s.c === 'o' ? '255,140,40' : '70,160,255';
      cx.save(); cx.shadowColor = 'rgba(' + c2 + ',1)'; cx.shadowBlur = 20; cx.strokeStyle = 'rgba(' + c2 + ',.8)'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x - (s.x1 - s.x0) * 0.12 * Math.min(f, 0.3) / 0.3, y - (s.y1 - s.y0) * 0.12 * Math.min(f, 0.3) / 0.3); cx.lineTo(x, y); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, 4, 0, 6.283); cx.fill(); cx.restore();
      if (f >= 1) { place(s.c, s.x1, s.y1, Math.atan2(s.y1 - s.y0, s.x1 - s.x0)); pulse({ x: s.x1, y: s.y1 }); return false; } k++; return true;
    });
    return 1;
  }
  function fire(c, x, y) {
    if (!on()) return false; var g = gunPos(); if (bump(x, y)) return true; if (hitPortal(x, y)) { remove(x, y); return true; }
    var d = Math.hypot(x - g.x, y - g.y), mz = muzzle(g, Math.atan2(y - g.y, x - g.x)); kt = performance.now(); try { gunFx(); } catch (e7) {} shots.push({ c: c, x0: mz.x, y0: mz.y, x1: x, y1: y, t: kt, dur: Math.max(140, Math.min(380, d * 0.55)) }); start(); return true;
  }
  var __au = null; function gunFx() { var cfg = {}; try { cfg = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; } catch (e) {}   // R352 G4: soft sound (follows the sound setting) + a short haptic on phones
    if (cfg.sound !== false && cfg.sound !== 0) { try { var AC = W.AudioContext || W.webkitAudioContext; if (AC) { __au = __au || new AC(); if (__au.state === 'suspended') __au.resume(); var t0 = __au.currentTime, o = __au.createOscillator(), g2 = __au.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(190, t0 + 0.13); g2.gain.setValueAtTime(0.0001, t0); g2.gain.exponentialRampToValueAtTime(0.05, t0 + 0.012); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16); o.connect(g2); g2.connect(__au.destination); o.start(t0); o.stop(t0 + 0.18); } } catch (e) {} }
    try { if (W.matchMedia && W.matchMedia('(pointer:coarse)').matches && navigator.vibrate) navigator.vibrate(12); } catch (e) {} }
  function aimAt(x, y, hold) { aim.x = x; aim.y = y; aim.vis = true; aim.hideAt = hold ? performance.now() + hold : 0; if (on()) start(); }
  // body hook: called from script-115 after stepBody for the asteroid (and moonlets with p2 layer II)
  function stepOld(b, dt) {
    try {
      if (b.mode !== 'fly') return; if (holes.length) holeStep(b, performance.now()); if (!pairs.length) return; if (b.kind !== 'ast' && lv('p2') < 2) return; if (!lv('p2') && b.kind === 'ast') { /* p2 not learned: still lets the asteroid through the gun's own portals */ }
      var now = performance.now(), cd = cool.get(b); if (cd && now - cd < 450) return;
      if (lv('p11')) { for (var m = 0; m < pairs.length; m++) ['o', 'b'].forEach(function (c) { var q = pairs[m][c], other = pairs[m][c === 'o' ? 'b' : 'o']; if (!q || other || !vis(q) || b.__mir === q) return; var rr0 = (b.rr || 14) * 0.5; if (Math.hypot(b.x - q.x, b.y - q.y) < R(q) * 0.8 + rr0) { mirror(b, q); } }); }   // R341 Mirror: a portal end with no partner bounces bodies back
      for (var i = 0; i < pairs.length; i++) { var p = pairs[i]; if (!p.o || !p.b) continue;
        var ends = [[p.o, p.b], [p.b, p.o]];
        for (var k = 0; k < 2; k++) { var a = ends[k][0], z = ends[k][1], rr = (b.rr || 14) * 0.5; if (!vis(a)) continue; if (nrm(a) && nrm(z)) continue; if (Math.hypot(b.x - a.x, b.y - a.y) < R(a) * 0.8 + rr) {
          if (lv('p3') && z.s && z.s !== sec()) { if (lv('p3') < 2 && k === 1) continue; z.pend = Math.min(3, (z.pend | 0) + 1); cool.set(b, now); pulse(a); try { W.hubR312mt && W.hubR312mt.fx(a.x, a.y, 20, false); W.hubR269a.toReturn(b, 0.9); } catch (e1) {} save(); return; }
          var z0 = z; z = chainEnd(i, z, a); var sp = Math.hypot(b.vx, b.vy) || 1, keep = lv('p2') >= 3 ? 1 : 0.85, ux = b.vx / sp, uy = b.vy / sp, off = R(z) + rr + 6; if (z !== z0) pulse(z0);
          var rv = lv('p10'); if (rv) { ux = -ux; uy = -uy; b.vx = -b.vx; b.vy = -b.vy; if (rv >= 2) { keep *= 1.15; } if (rv >= 3) { try { W.hubR312mt && W.hubR312mt.fx(z.x, z.y, 12, false); } catch (e2) {} } }   // R341 Reverse flow: the body comes out flowing back the way it came
          b.x = z.x + ux * off; b.y = z.y + uy * off; b.vx *= keep; b.vy *= keep; if (b.qx != null) { b.qx = b.x; b.qy = b.y; } cool.set(b, now); passage430(a,z); try { if (b === W.hubR312u.ast() && W.hubR426) W.hubR426.reset(); W.hubR403 && W.hubR403.portalExit(b, z); } catch (e403) {} try { W.hubR312mt && W.hubR312mt.exit(z.x, z.y); } catch (e0) {} return; } } }
    } catch (e) {}
  }
  // R343: swept crossing. The body's path since the last step (px,py -> b.x,b.y) is tested against every portal opening, so a fast body can no longer jump over a portal between two frames. Either side works: the body leaves the partner on the side it entered
  // (front -> partner front, back -> partner back). Velocity is turned by the pair's facings: Vout = -vn * Nz - vt * Tz (speed is kept), the sideways offset is mirrored, the remaining part of the step is flown from the exit.
  function sweep(b, px, py, dt) {
    if (b.kind !== 'ast' && lv('p2') < 2) return false; if (!pairs.length) return false; if (Math.hypot(b.x - px, b.y - py) > 420) return false;
    var rr = (b.rr || 14) * 0.5, now = performance.now(), g = b.__pg, best = null, i, k;
    if (g && (!g.q || !alive(g.q) || Math.hypot(b.x - g.q.x, b.y - g.q.y) > R(g.q) * 1.3 + rr + 12 || now - g.t > 2500)) { b.__pg = g = null; }
    for (i = 0; i < pairs.length; i++) { var p = pairs[i]; if (!p.o || !p.b) continue;
      for (k = 0; k < 2; k++) { var a = k ? p.b : p.o, z = k ? p.o : p.b, N = nrm(a); if (!N || !nrm(z) || !vis(a) || (g && g.q === a)) continue;
        if (lv('p3') && z.s && z.s !== sec() && lv('p3') < 2 && k === 1) continue;
        var d0 = (px - a.x) * N.x + (py - a.y) * N.y, d1 = (b.x - a.x) * N.x + (b.y - a.y) * N.y; if (!((d0 > 0 && d1 <= 0) || (d0 < 0 && d1 >= 0))) continue;
        var f = d0 / (d0 - d1), hx = px + (b.x - px) * f, hy = py + (b.y - py) * f, u = (hx - a.x) * -N.y + (hy - a.y) * N.x; if (Math.abs(u) > halfL(a) + rr * 0.5) continue;
        if (!best || f < best.f) best = { i: i, k: k, a: a, z: z, f: f, u: u, side: d0 > 0 ? 1 : -1, N: N };
      } }
    if (!best) return false;
    var a2 = best.a, z = best.z, N2 = best.N, T2 = { x: -N2.y, y: N2.x };
    if (lv('p3') && z.s && z.s !== sec()) { z.pend = Math.min(3, (z.pend | 0) + 1); cool.set(b, now); pulse(a2); try { W.hubR312mt && W.hubR312mt.fx(a2.x, a2.y, 20, false); W.hubR269a.toReturn(b, 0.9); } catch (e1) {} save(); return true; }
    var z0 = z; z = chainEnd(best.i, z, a2); if (z !== z0) pulse(z0);
    var sp = Math.hypot(b.vx, b.vy) || 1, Nz = nrm(z) || { x: -b.vx / sp, y: -b.vy / sp }, Tz = { x: -Nz.y, y: Nz.x };
    var vn = b.vx * N2.x + b.vy * N2.y, vt = b.vx * T2.x + b.vy * T2.y, vox = -vn * Nz.x - vt * Tz.x, voy = -vn * Nz.y - vt * Tz.y, side = best.side, keep = lv('p2') >= 3 ? 1 : 0.85;
    var rv = lv('p10'); if (rv) { vox = -vox; voy = -voy; side = -side; if (rv >= 2) keep *= 1.15; if (rv >= 3) { try { W.hubR312mt && W.hubR312mt.fx(z.x, z.y, 12, false); } catch (e2) {} } }   // R341 Reverse flow: comes out flowing back the way it came
    var lim = Math.max(0, halfL(z) - rr * 0.5), uo = Math.max(-lim, Math.min(lim, -best.u)), ext = rr + 6, rem = (1 - best.f) * dt;
    b.x = z.x + uo * Tz.x + side * ext * Nz.x + vox * keep * rem; b.y = z.y + uo * Tz.y + side * ext * Nz.y + voy * keep * rem; b.vx = vox * keep; b.vy = voy * keep; if (b.qx != null) { b.qx = b.x; b.qy = b.y; }
    b.__pg = { q: z, t: now }; trav.n++; trav.last = { from: a2, to: z, vx: b.vx, vy: b.vy, f: best.f, side: best.side }; passage430(a2,z);   /* R383: which side of the crossing this portal is */ try { if (b === W.hubR312u.ast() && W.hubR426) W.hubR426.reset(); W.hubR403 && W.hubR403.portalExit(b, z); } catch (e403) {} try { W.hubR312mt && W.hubR312mt.exit(z.x, z.y); } catch (e0) {}
    return true;
  }
  function step(b, dt) {
    var px = b.__px, py = b.__py;
    try { if (b.mode === 'fly' && px != null && sweep(b, px, py, dt)) return; stepOld(b, dt); }
    finally { b.__px = b.mode === 'fly' ? b.x : null; b.__py = b.y; }
  }
  // R341 Mirror (p11): I = bounces straight back; II = the mirror takes the angle of the shot that made it; III = each bounce adds 10 % speed and a spark
  function mirror(b, q) {
    var l = lv('p11'), v = Math.hypot(b.vx, b.vy) || 1, nx, ny, d;
    if (l >= 2 && q.ang != null) { nx = Math.cos(q.ang); ny = Math.sin(q.ang); d = b.vx * nx + b.vy * ny; b.vx -= 2 * d * nx; b.vy -= 2 * d * ny; } else { b.vx = -b.vx; b.vy = -b.vy; }
    if (l >= 3) { b.vx *= 1.1; b.vy *= 1.1; try { W.hubR312mt && W.hubR312mt.fx(q.x, q.y, 10, false); } catch (e) {} }
    var sp = Math.hypot(b.vx, b.vy) || 1, off = R(q) * 0.8 + (b.rr || 14) * 0.5 + 4; b.x = q.x + b.vx / sp * off; b.y = q.y + b.vy / sp * off; if (b.qx != null) { b.qx = b.x; b.qy = b.y; } pulse(q); b.__mir = q; setTimeout(function () { if (b.__mir === q) b.__mir = null; }, 300);
  }
  // R337: portal chain (p7): the body goes on through the next pairs; level III closes the loop and it comes out where it began
  function chainEnd(i, z, a) {
    var l = lv('p7'); if (!l) return z; var full = []; pairs.forEach(function (p, k) { if (p.o && p.b) full.push(k); }); var pos = full.indexOf(i); if (full.length < 2 || pos < 0) return z;
    try { if (window.hubR367) full = window.hubR367.order(full, i, pairs); } catch (e0) {} pos = full.indexOf(i); var n = l >= 2 ? full.length - 1 : 1, cur = z; for (var h = 0; h < n; h++) { pos = (pos + 1) % full.length; cur = pairs[full[pos]].b; pulse(cur); }
    return l >= 3 ? a : cur;
  }
  // R337: collapse (p9): the same place 5 times = a mini black hole
  var holes = [], hit5 = { x: -999, y: -999, n: 0 }, hcool = new WeakMap();
  function bump(x, y) { if (Math.hypot(x - hit5.x, y - hit5.y) < 40) hit5.n++; else hit5 = { x: x, y: y, n: 1 }; if (lv('p9') && hit5.n >= 5) { hit5 = { x: -999, y: -999, n: 0 }; collapse(x, y); return true; } return false; }
  function collapse(x, y) {
    pairs.forEach(function (p) { ['o', 'b'].forEach(function (c) { if (p[c] && Math.hypot(p[c].x - x, p[c].y - y) < 60) delete p[c]; }); }); pairs = pairs.filter(function (p) { return p.o || p.b; }); save();
    var l = lv('p9'); holes.push({ x: x, y: y, t: performance.now(), dur: l >= 3 ? 12000 : 8000, reach: l >= 3 ? 420 : 280, l: l, done: false }); pulse({ x: x, y: y }); start();
  }
  function holeStep(b, now) {
    holes.forEach(function (h) {
      var dx = h.x - b.x, dy = h.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (h.done) { if (h.burstAt && now - h.burstAt < 900 && d < h.reach * 1.4 && !(hcool.get(b) === h)) { hcool.set(b, h); var sp = 1500; b.vx = -dx / d * sp; b.vy = -dy / d * sp; } return; }
      if (d < h.reach) { var k = 2600 * (1 - d / h.reach) + 400; b.vx += dx / d * k * 0.016; b.vy += dy / d * k * 0.016; var v = Math.hypot(b.vx, b.vy); if (v > 1100) { b.vx *= 1100 / v; b.vy *= 1100 / v; } }
    });
  }
  function holeTick(now) {
    holes.forEach(function (h) { if (!h.done && now - h.t > h.dur) { h.done = true; if (h.l >= 2) { h.burstAt = now; pulse(h); try { W.hubR312mt && W.hubR312mt.fx(h.x, h.y, 26, true); if (h.l >= 3) W.hubR312mt.shower(h.x, h.y - 30, 12, false); } catch (e) {} } else h.gone = true; } if (h.done && (!h.burstAt || now - h.burstAt > 1100)) h.gone = true; });
    holes = holes.filter(function (h) { return !h.gone; });
  }
  function drawHoles(now) {
    holes.forEach(function (h) { var age = Math.max(0, Math.min(1, (now - h.t) / 400)), r = (h.done ? 26 * Math.max(0, 1 - (now - (h.burstAt || now - 300)) / 300) : 26 * age) + 2;
      cx.save(); cx.translate(h.x, h.y); var g = cx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 3.2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.35, 'rgba(0,0,0,.9)'); g.addColorStop(0.4, 'rgba(255,170,90,.55)'); g.addColorStop(1, 'rgba(255,120,40,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r * 3.2, 0, 6.283); cx.fill();
      cx.rotate(now / 380); cx.strokeStyle = 'rgba(255,190,120,.75)'; cx.lineWidth = 2; cx.shadowColor = 'rgba(255,150,60,.9)'; cx.shadowBlur = 14; cx.beginPath(); cx.ellipse(0, 0, r * 1.9, r * 0.7, 0, 0, 6.283); cx.stroke(); cx.restore(); });
  }
  var pulses = [];
  // The two ends share one ephemeral token. Placement pulses never count as traversal.
  var passages430=new WeakMap(), serial430=0;
  function passage430(from,to){
    var token={id:++serial430,time:performance.now()};
    pulse(from);pulse(to);
    passages430.set(from,token);passages430.set(to,token);
    from.r349r='n';to.r349r='x';
  }
  function pulse(q) { passages430.delete(q);q.r349r='';q.r349 = performance.now(); pulses.push({ x: q.x, y: q.y, t: performance.now() }); start(); }
  // placing
  function inUi(t) { return t && t.closest && t.closest('#r312Shop,#r312Pg,#navDrawer,#bar,button,a,input,select,textarea,[role=dialog]'); }
  function ownBody(t) { return t && t.closest && t.closest('#r269Ast,.r270-ml,#r270Lay'); }
  function off(doc) { try { var f = doc.defaultView.frameElement; if (!f) return [0, 0]; var r = f.getBoundingClientRect(); return [r.left, r.top]; } catch (e) { return [0, 0]; } }
  function wire(doc) {
    if (doc.__r312po) return; doc.__r312po = 1; doc.addEventListener('keydown', keyH, true);
    // R352 G3: drag the gun to move it (mouse: press on it and move; touch: hold it 0.45 s, then drag). The new place is remembered on this device.
    doc.addEventListener('pointerdown', function (e) { if (!on()) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; if (!gunHit(x, y)) return; gd = { x: x, y: y, t: Date.now(), touch: e.pointerType !== 'mouse', moved: false, g: gunPos() }; }, true);
    doc.addEventListener('pointermove', function (e) { if (!gd) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1], d = Math.hypot(x - gd.x, y - gd.y); if (!gd.moved && d > 8 && (!gd.touch || Date.now() - gd.t >= 450)) gd.moved = true; if (gd.moved) { e.stopImmediatePropagation(); e.preventDefault(); gunSet(gd.g.x + x - gd.x, gd.g.y + y - gd.y); } }, true);
    doc.addEventListener('pointerup', function (e) { if (!gd) return; var m = gd.moved; gd = null; if (m) { gsw = Date.now() + 400; swallow = gsw; e.stopImmediatePropagation(); } }, true);
    // R352 G1: Alt + left click shoots on a computer even over a button or panel (plain left click already shoots)
    doc.addEventListener('click', function (e) { if (!on() || !e.altKey || e.button !== 0 || e.pointerType === 'touch') return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; if (gunHit(x, y)) return; e.preventDefault(); e.stopPropagation(); aimAt(x, y, 900); var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); paint(); }, true);
    doc.addEventListener('contextmenu', function (e) { if (!on() || inUi(e.target)) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; e.preventDefault(); e.stopPropagation(); aimAt(x, y, 900); aim.bad = false; fire(e.shiftKey ? 'b' : 'o', x, y); }, true);
    doc.addEventListener('pointerdown', function (e) { if (!on() || e.pointerType === 'mouse') { tp = null; return; } var o = off(doc); tp = { x: e.clientX + o[0], y: e.clientY + o[1], t: Date.now(), ok: !inUi(e.target) && !ownBody(e.target) }; aim.bad = false; if (tp.ok) aimAt(tp.x, tp.y, 1500); }, true);
    doc.addEventListener('pointerup', function (e) { if (!tp || !on() || e.pointerType === 'mouse') return; var q = tp; tp = null, o = off(doc); var x = e.clientX + o[0], y = e.clientY + o[1]; if (Math.hypot(x - q.x, y - q.y) <= 9 && Date.now() - q.t <= 320 && gunHit(x, y)) { swallow = Date.now() + 400; gsw = swallow; swapC(); return; } if (!q.ok || Math.hypot(x - q.x, y - q.y) > 9 || Date.now() - q.t > 320) return; swallow = Date.now() + 400; aimAt(x, y, 700); var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); }, true);
    doc.addEventListener('pointermove', function (e) { if (!on()) return; if (e.pointerType === 'mouse' || tp) { aim.bad = !!(inUi(e.target) || ownBody(e.target)); var o = off(doc); aimAt(e.clientX + o[0], e.clientY + o[1], e.pointerType === 'mouse' ? 0 : 1500); } }, true);
    doc.addEventListener('pointerdown', function (e) { if (!on() || e.pointerType !== 'mouse') return; var o = off(doc); aimAt(e.clientX + o[0], e.clientY + o[1], 0); }, true);
    doc.addEventListener('pointerup', function (e) { if (!on() || e.pointerType !== 'mouse' || e.button !== 0) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; if (gunHit(x, y)) { gsw = Date.now() + 400; swapC(); return; } if (inUi(e.target) || ownBody(e.target)) return; swallow = Date.now() + 300; var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); paint(); }, true);
    doc.addEventListener('wheel', function (e) { if (!on()) return; var o = off(doc); if (!gunHit(e.clientX + o[0], e.clientY + o[1])) return; e.preventDefault(); swapC(); }, { capture: true, passive: false });
    doc.addEventListener('keydown', function (e) { if (e.key !== 'q' && e.key !== 'Q' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !on()) return; var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return; swapC(); }, true);
    doc.addEventListener('click', function (e) { if (Date.now() < gsw || Date.now() < swallow && !inUi(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  var tp = null, swallow = 0, gsw = 0, o, gd = null;
  function wireAll() { wire(D); try { [].forEach.call(D.querySelectorAll('iframe'), function (f) { try { if (f.contentDocument && f.contentDocument.body) wire(f.contentDocument); } catch (e) {} }); } catch (e) {} }
  wireAll(); setInterval(wireAll, 2000);
  // R337: equip = Shift + 1 on a computer ("tool 1"), a Tool button in the side menu on the phone. The small icon only shows while the gun is equipped: tap it to switch the colour (orange / blue).
  function paint() {
    var m = maxPairs(), e = on(); if (!btn) { if (!m) return; btn = D.createElement('button'); btn.id = 'r312Pg'; btn.type = 'button'; btn.setAttribute('aria-label', 'Portal colour'); btn.title = 'Next portal colour'; btn.addEventListener('click', function () { nextC = nextC === 'o' ? 'b' : 'o'; paint(); }); D.body.appendChild(btn); }
    btn.style.display = m && e ? 'flex' : 'none'; btn.classList.toggle('on', e);
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.4"><ellipse cx="12" cy="12" rx="5" ry="9" stroke="' + (nextC === 'o' ? '#ff8c28' : '#46a0ff') + '"/></svg>';
    var dr = D.getElementById('navDrawer'), t = dr && dr.querySelector('.r337-tool');
    if (dr && m && !t) { t = D.createElement('button'); t.type = 'button'; t.className = 'nv-i r337-tool'; t.addEventListener('click', function (ev) { ev.stopPropagation(); setOn(!on()); paint(); }); var f = dr.querySelector('.nv-f'); if (f) f.parentNode.insertBefore(t, f); else dr.appendChild(t); }
    if (t) { t.style.display = m ? '' : 'none'; t.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2"><ellipse cx="8" cy="12" rx="3.2" ry="6" stroke="#ff8c28"/><ellipse cx="16" cy="12" rx="3.2" ry="6" stroke="#46a0ff"/></svg><span>Tool 1: Portal gun' + (e ? ' (on)' : '') + '</span>'; t.classList.toggle('on', e); }
  }
  function keyH(e) { if (!e.shiftKey || e.code !== 'Digit1' || !maxPairs()) return; var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t && t.isContentEditable) return; e.preventDefault(); setOn(!on()); paint(); }
  try { new MutationObserver(function () { if (maxPairs()) paint(); }).observe(D.body, { childList: true, subtree: false }); } catch (e) {}
  setInterval(paint, 1500); setTimeout(paint, 3000); W.addEventListener('storage', paint);
  var seen = sec(); setInterval(function () { var c = sec(); if (c === seen) return; seen = c; pairs.forEach(function (p) { ['o', 'b'].forEach(function (k) { var q = p[k]; if (q && q.pend && q.s === c) { var n = q.pend; q.pend = 0; try { W.hubR312mt && W.hubR312mt.exit(q.x, q.y); W.hubR312mt && W.hubR312mt.shower(q.x, q.y - 20, 4 + 2 * n, false); } catch (e) {} pulse(q); } }); }); start(); save(); }, 400); setTimeout(load, 1500);
  W.hubR312po = { swap: swapC, gunHit: gunHit, muzzle: muzzle, nrm: nrm, trav: function () { return trav; }, sweep: sweep, fire: fire, aim: function () { return aim; }, shots: function () { return shots; }, gun: gunPos, colour: function () { return nextC; }, holes: function () { return holes; }, collapse: collapse, bump: bump, moonAt: moonAt, hit: hitPortal, step: step, place: place, pairs: function () { return pairs; }, on: on, setOn: setOn, max: maxPairs, clear: function () { pairs = []; save(); }, sec: sec, seenSec: function () { return seen; }, repaint: paint };
})();
