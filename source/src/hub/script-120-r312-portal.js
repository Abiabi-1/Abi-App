// ===== Round 312 (stage 4): portal gun. Orange + blue portals, a body that flies into one comes out of its partner. Right click = orange, Shift + right click = blue (PC); tap places alternately (phone). Third placement replaces the first. Skill nodes p1 (pairs 1 / 2 / 5) and p2 (asteroid / + moonlets / speed kept). =====
(function () {
  var W = window, D = document; if (W.hubR312po) return; var KE = 'hub_r312_pg', pairs = [], cv = null, cx = null, raf = 0, btn = null, nextC = 'o', cool = new WeakMap();
  function lv(i) { try { return W.hubR312tree ? W.hubR312tree.lv(i) : 0; } catch (e) { return 0; } }
  function maxPairs() { var l = lv('p1'); if (!l) return 0; var b = l >= 3 ? 5 : l >= 2 ? 2 : 1, st = lv('p6'); if (st) b = Math.max(b, st + 1); return Math.min(8, b + (lv('p7') ? 1 : 0) + (lv('p8') ? 1 : 0) + (lv('p9') ? 1 : 0)); }   // R337: Stable portals gives 2 / 3 / 4 pairs, every other portal skill adds one
  function on() { try { return localStorage.getItem(KE) === '1' && maxPairs() > 0; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(KE, v ? '1' : '0'); } catch (e) {} paint(); if (!v) nextC = 'o'; else start(); }
  function R(q) { return q && q.big ? 34 * 2.2 : 34; }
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
    for (i = 0; i < pairs.length; i++) if (!pairs[i][c]) { p = pairs[i]; break; }
    if (!p) { if (pairs.length < P) { p = {}; pairs.push(p); } else { var t0 = 1e18; pairs.forEach(function (q) { if (q[c] && q[c].t < t0) { t0 = q[c].t; p = q; } }); p = p || pairs[0]; } }   // R337: shooting a colour again moves that colour's oldest portal
    var big = lv('p8') && moonAt(x, y); p[c] = { x: x, y: y, t: performance.now(), s: sec(), big: big ? 1 : 0, ang: ang == null ? null : ang }; if (big) bigFx(x, y); save(); if (p === pairs[0] && pairs.length >= P && p.o && p.b && false) {}
    start(); return true;
  }
  function remove(x, y) { for (var i = 0; i < pairs.length; i++) ['o', 'b'].forEach(function (c) { var q = pairs[i][c]; if (q && Math.hypot(q.x - x, q.y - y) < R(q) + 6) { delete pairs[i][c]; } }); pairs = pairs.filter(function (p) { return p.o || p.b; }); save(); start(); }
  function hitPortal(x, y) { return pairs.some(function (p) { return ['o', 'b'].some(function (c) { return p[c] && vis(p[c]) && Math.hypot(p[c].x - x, p[c].y - y) < R(p[c]) + 6; }); }); }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Po'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:8'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(); W.addEventListener('resize', sz); }
  function sz() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function start() { ensure(); if (!raf) raf = requestAnimationFrame(draw); }
  function draw(now) {
    raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); var n = 0; holeTick(now); drawHoles(now); n += holes.length;
    pairs.forEach(function (p) { ['o', 'b'].forEach(function (c) { var q = p[c]; if (!q || !vis(q)) return; n++; var rgb = c === 'o' ? '255,140,40' : '70,160,255', age = Math.min(1, (now - q.t) / 260), r = R(q) * (0.4 + 0.6 * age), w = 0.88 + 0.06 * Math.sin(now / 160 + q.x);
      cx.save(); cx.translate(q.x, q.y); cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 18; cx.strokeStyle = 'rgba(' + rgb + ',.95)'; cx.lineWidth = 4; cx.beginPath(); cx.ellipse(0, 0, r * 0.62 * w, r, 0, 0, 6.283); cx.stroke(); cx.shadowBlur = 0; cx.fillStyle = 'rgba(' + rgb + ',.16)'; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.beginPath(); cx.ellipse(0, 0, r * 0.4 * w, r * 0.7, 0, 0, 6.283); cx.stroke(); cx.restore(); }); });
    n += drawGun(now);
    if (n) raf = requestAnimationFrame(draw); else cx.clearRect(0, 0, innerWidth, innerHeight);
  }
  // R341: the gun is visible while equipped: a small gun at the bottom centre, a dotted aim line to the pointer / finger and a bolt that flies to the aimed point, where the portal opens
  var aim = { x: 0, y: 0, vis: false, hideAt: 0 }, shots = [];
  function gunPos() { var ph = innerWidth <= 820; return { x: innerWidth / 2, y: innerHeight - (ph ? 96 : 52) }; }
  function drawGun(now) {
    if (!on()) { shots = []; return 0; }
    var g = gunPos(), rgb = nextC === 'o' ? '255,140,40' : '70,160,255', tx = aim.vis ? aim.x : g.x, ty = aim.vis ? aim.y : g.y - 120, ang = Math.atan2(ty - g.y, tx - g.x);
    if (aim.hideAt && now > aim.hideAt) { aim.vis = false; aim.hideAt = 0; }
    if (aim.vis) {
      var mx = g.x + Math.cos(ang) * 34, my = g.y + Math.sin(ang) * 34;
      cx.save(); cx.lineCap = 'round'; cx.setLineDash([1, 10]); cx.lineDashOffset = -now / 40; cx.lineWidth = 3; cx.strokeStyle = 'rgba(' + rgb + ',.9)'; cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 10;
      cx.beginPath(); cx.moveTo(mx, my); cx.lineTo(tx, ty); cx.stroke(); cx.setLineDash([]); cx.shadowBlur = 0;
      cx.translate(tx, ty); cx.lineWidth = 2; cx.strokeStyle = 'rgba(' + rgb + ',.7)'; cx.beginPath(); cx.ellipse(0, 0, 11 * (0.9 + 0.1 * Math.sin(now / 120)), 18, 0, 0, 6.283); cx.stroke(); cx.fillStyle = 'rgba(' + rgb + ',.12)'; cx.fill(); cx.restore();
    }
    cx.save(); cx.translate(g.x, g.y); cx.rotate(ang); cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 16;
    cx.fillStyle = '#0b0b0b'; cx.strokeStyle = 'rgba(' + rgb + ',.95)'; cx.lineWidth = 2.5;
    cx.beginPath(); cx.moveTo(-14, -9); cx.lineTo(18, -6); cx.lineTo(34, -6); cx.lineTo(34, 6); cx.lineTo(18, 6); cx.lineTo(-14, 9); cx.closePath(); cx.fill(); cx.stroke();
    cx.beginPath(); cx.arc(34, 0, 4, 0, 6.283); cx.fillStyle = 'rgba(' + rgb + ',.95)'; cx.fill(); cx.shadowBlur = 0; cx.strokeStyle = 'rgba(255,255,255,.45)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-6, 0); cx.lineTo(16, 0); cx.stroke(); cx.restore();
    cx.beginPath(); cx.arc(g.x, g.y + 14, 5, 0, 6.283); cx.fillStyle = 'rgba(' + rgb + ',.35)'; cx.fill();
    var k = 0; shots = shots.filter(function (s) {
      var f = Math.min(1, (now - s.t) / s.dur), x = s.x0 + (s.x1 - s.x0) * f, y = s.y0 + (s.y1 - s.y0) * f, c2 = s.c === 'o' ? '255,140,40' : '70,160,255';
      cx.save(); cx.shadowColor = 'rgba(' + c2 + ',1)'; cx.shadowBlur = 20; cx.strokeStyle = 'rgba(' + c2 + ',.8)'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x - (s.x1 - s.x0) * 0.12 * Math.min(f, 0.3) / 0.3, y - (s.y1 - s.y0) * 0.12 * Math.min(f, 0.3) / 0.3); cx.lineTo(x, y); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, 4, 0, 6.283); cx.fill(); cx.restore();
      if (f >= 1) { place(s.c, s.x1, s.y1, Math.atan2(s.y1 - s.y0, s.x1 - s.x0)); pulse({ x: s.x1, y: s.y1 }); return false; } k++; return true;
    });
    return 1;
  }
  function fire(c, x, y) {
    if (!on()) return false; var g = gunPos(); if (bump(x, y)) return true; if (hitPortal(x, y)) { remove(x, y); return true; }
    var d = Math.hypot(x - g.x, y - g.y); shots.push({ c: c, x0: g.x + 30, y0: g.y, x1: x, y1: y, t: performance.now(), dur: Math.max(140, Math.min(380, d * 0.55)) }); start(); return true;
  }
  function aimAt(x, y, hold) { aim.x = x; aim.y = y; aim.vis = true; aim.hideAt = hold ? performance.now() + hold : 0; if (on()) start(); }
  // body hook: called from script-115 after stepBody for the asteroid (and moonlets with p2 layer II)
  function step(b, dt) {
    try {
      if (b.mode !== 'fly') return; if (holes.length) holeStep(b, performance.now()); if (!pairs.length) return; if (b.kind !== 'ast' && lv('p2') < 2) return; if (!lv('p2') && b.kind === 'ast') { /* p2 not learned: still lets the asteroid through the gun's own portals */ }
      var now = performance.now(), cd = cool.get(b); if (cd && now - cd < 450) return;
      if (lv('p11')) { for (var m = 0; m < pairs.length; m++) ['o', 'b'].forEach(function (c) { var q = pairs[m][c], other = pairs[m][c === 'o' ? 'b' : 'o']; if (!q || other || !vis(q) || b.__mir === q) return; var rr0 = (b.rr || 14) * 0.5; if (Math.hypot(b.x - q.x, b.y - q.y) < R(q) * 0.8 + rr0) { mirror(b, q); } }); }   // R341 Mirror: a portal end with no partner bounces bodies back
      for (var i = 0; i < pairs.length; i++) { var p = pairs[i]; if (!p.o || !p.b) continue;
        var ends = [[p.o, p.b], [p.b, p.o]];
        for (var k = 0; k < 2; k++) { var a = ends[k][0], z = ends[k][1], rr = (b.rr || 14) * 0.5; if (!vis(a)) continue; if (Math.hypot(b.x - a.x, b.y - a.y) < R(a) * 0.8 + rr) {
          if (lv('p3') && z.s && z.s !== sec()) { if (lv('p3') < 2 && k === 1) continue; z.pend = Math.min(3, (z.pend | 0) + 1); cool.set(b, now); pulse(a); try { W.hubR312mt && W.hubR312mt.fx(a.x, a.y, 20, false); W.hubR269a.toReturn(b, 0.9); } catch (e1) {} save(); return; }
          var z0 = z; z = chainEnd(i, z, a); var sp = Math.hypot(b.vx, b.vy) || 1, keep = lv('p2') >= 3 ? 1 : 0.85, ux = b.vx / sp, uy = b.vy / sp, off = R(z) + rr + 6; if (z !== z0) pulse(z0);
          var rv = lv('p10'); if (rv) { ux = -ux; uy = -uy; b.vx = -b.vx; b.vy = -b.vy; if (rv >= 2) { keep *= 1.15; } if (rv >= 3) { try { W.hubR312mt && W.hubR312mt.fx(z.x, z.y, 12, false); } catch (e2) {} } }   // R341 Reverse flow: the body comes out flowing back the way it came
          b.x = z.x + ux * off; b.y = z.y + uy * off; b.vx *= keep; b.vy *= keep; if (b.qx != null) { b.qx = b.x; b.qy = b.y; } cool.set(b, now); pulse(a); pulse(z); try { W.hubR312mt && W.hubR312mt.exit(z.x, z.y); } catch (e0) {} return; } } }
    } catch (e) {}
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
    var n = l >= 2 ? full.length - 1 : 1, cur = z; for (var h = 0; h < n; h++) { pos = (pos + 1) % full.length; cur = pairs[full[pos]].b; pulse(cur); }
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
  function pulse(q) { pulses.push({ x: q.x, y: q.y, t: performance.now() }); start(); }
  // placing
  function inUi(t) { return t && t.closest && t.closest('#r312Shop,#r312Pg,#navDrawer,#bar,button,a,input,select,textarea,[role=dialog]'); }
  function ownBody(t) { return t && t.closest && t.closest('#r269Ast,.r270-ml,#r270Lay'); }
  function off(doc) { try { var f = doc.defaultView.frameElement; if (!f) return [0, 0]; var r = f.getBoundingClientRect(); return [r.left, r.top]; } catch (e) { return [0, 0]; } }
  function wire(doc) {
    if (doc.__r312po) return; doc.__r312po = 1; doc.addEventListener('keydown', keyH, true);
    doc.addEventListener('contextmenu', function (e) { if (!on() || inUi(e.target)) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; e.preventDefault(); e.stopPropagation(); aimAt(x, y, 900); fire(e.shiftKey ? 'b' : 'o', x, y); }, true);
    doc.addEventListener('pointerdown', function (e) { if (!on() || e.pointerType === 'mouse') { tp = null; return; } var o = off(doc); tp = { x: e.clientX + o[0], y: e.clientY + o[1], t: Date.now(), ok: !inUi(e.target) && !ownBody(e.target) }; if (tp.ok) aimAt(tp.x, tp.y, 1500); }, true);
    doc.addEventListener('pointerup', function (e) { if (!tp || !on() || e.pointerType === 'mouse') return; var q = tp; tp = null, o = off(doc); var x = e.clientX + o[0], y = e.clientY + o[1]; if (!q.ok || Math.hypot(x - q.x, y - q.y) > 9 || Date.now() - q.t > 320) return; swallow = Date.now() + 400; aimAt(x, y, 700); var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); }, true);
    doc.addEventListener('pointermove', function (e) { if (!on()) return; if (e.pointerType === 'mouse' || tp) { var o = off(doc); aimAt(e.clientX + o[0], e.clientY + o[1], e.pointerType === 'mouse' ? 0 : 1500); } }, true);
    doc.addEventListener('pointerdown', function (e) { if (!on() || e.pointerType !== 'mouse') return; var o = off(doc); aimAt(e.clientX + o[0], e.clientY + o[1], 0); }, true);
    doc.addEventListener('pointerup', function (e) { if (!on() || e.pointerType !== 'mouse' || e.button !== 0 || inUi(e.target) || ownBody(e.target)) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; swallow = Date.now() + 300; var c0 = nextC; nextC = nextC === 'o' ? 'b' : 'o'; fire(c0, x, y); paint(); }, true);
    doc.addEventListener('click', function (e) { if (Date.now() < swallow && !inUi(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  var tp = null, swallow = 0, o;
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
  W.hubR312po = { fire: fire, aim: function () { return aim; }, shots: function () { return shots; }, gun: gunPos, colour: function () { return nextC; }, holes: function () { return holes; }, collapse: collapse, bump: bump, moonAt: moonAt, hit: hitPortal, step: step, place: place, pairs: function () { return pairs; }, on: on, setOn: setOn, max: maxPairs, clear: function () { pairs = []; save(); }, sec: sec, seenSec: function () { return seen; }, repaint: paint };
})();
