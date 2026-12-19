// ===== Round 312 (stage 4): portal gun. Orange + blue portals, a body that flies into one comes out of its partner. Right click = orange, Shift + right click = blue (PC); tap places alternately (phone). Third placement replaces the first. Skill nodes p1 (pairs 1 / 2 / 5) and p2 (asteroid / + moonlets / speed kept). =====
(function () {
  var W = window, D = document; if (W.hubR312po) return; var KE = 'hub_r312_pg', pairs = [], cv = null, cx = null, raf = 0, btn = null, nextC = 'o', cool = new WeakMap();
  function lv(i) { try { return W.hubR312tree ? W.hubR312tree.lv(i) : 0; } catch (e) { return 0; } }
  function maxPairs() { var l = lv('p1'); return l >= 3 ? 5 : l >= 2 ? 2 : l >= 1 ? 1 : 0; }
  function on() { try { return localStorage.getItem(KE) === '1' && maxPairs() > 0; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(KE, v ? '1' : '0'); } catch (e) {} paint(); if (!v) nextC = 'o'; }
  function R() { return 34; }
  function sec() { try { var t = D.querySelector('#bar .tab.active'); return t ? t.getAttribute('data-t') || '' : ''; } catch (e) { return ''; } }
  function vis(q) { return !lv('p3') || !q.s || q.s === sec(); }
  function save() { try { if (lv('p3') >= 3) localStorage.setItem('hub_r312_pp', JSON.stringify(pairs.map(function (p) { var o = {}; ['o', 'b'].forEach(function (c) { if (p[c]) o[c] = { x: p[c].x, y: p[c].y, s: p[c].s || '', pend: p[c].pend | 0 }; }); return o; }))); } catch (e) {} }
  function load() { try { if (lv('p3') >= 3 && !pairs.length) { var a = JSON.parse(localStorage.getItem('hub_r312_pp') || '[]'); a.forEach(function (p) { ['o', 'b'].forEach(function (c) { if (p[c]) p[c].t = 0; }); }); pairs = a.filter(function (p) { return p.o || p.b; }); if (pairs.length) start(); } } catch (e) {} }
  function place(c, x, y) {
    var P = maxPairs(); if (!P) return false; var p = null, i;
    for (i = 0; i < pairs.length; i++) if (!pairs[i][c]) { p = pairs[i]; break; }
    if (!p) { if (pairs.length < P) { p = {}; pairs.push(p); } else p = pairs[0]; }
    p[c] = { x: x, y: y, t: performance.now(), s: sec() }; save(); if (p === pairs[0] && pairs.length >= P && p.o && p.b && false) {}
    start(); return true;
  }
  function remove(x, y) { for (var i = 0; i < pairs.length; i++) ['o', 'b'].forEach(function (c) { var q = pairs[i][c]; if (q && Math.hypot(q.x - x, q.y - y) < R() + 6) { delete pairs[i][c]; } }); pairs = pairs.filter(function (p) { return p.o || p.b; }); save(); start(); }
  function hitPortal(x, y) { return pairs.some(function (p) { return ['o', 'b'].some(function (c) { return p[c] && vis(p[c]) && Math.hypot(p[c].x - x, p[c].y - y) < R() + 6; }); }); }
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r312Po'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:8'; D.body.appendChild(cv); cx = cv.getContext('2d'); sz(); W.addEventListener('resize', sz); }
  function sz() { if (!cv) return; var d = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  function start() { ensure(); if (!raf) raf = requestAnimationFrame(draw); }
  function draw(now) {
    raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); var n = 0;
    pairs.forEach(function (p) { ['o', 'b'].forEach(function (c) { var q = p[c]; if (!q || !vis(q)) return; n++; var rgb = c === 'o' ? '255,140,40' : '70,160,255', age = Math.min(1, (now - q.t) / 260), r = R() * (0.4 + 0.6 * age), w = 0.88 + 0.06 * Math.sin(now / 160 + q.x);
      cx.save(); cx.translate(q.x, q.y); cx.shadowColor = 'rgba(' + rgb + ',.9)'; cx.shadowBlur = 18; cx.strokeStyle = 'rgba(' + rgb + ',.95)'; cx.lineWidth = 4; cx.beginPath(); cx.ellipse(0, 0, r * 0.62 * w, r, 0, 0, 6.283); cx.stroke(); cx.shadowBlur = 0; cx.fillStyle = 'rgba(' + rgb + ',.16)'; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.beginPath(); cx.ellipse(0, 0, r * 0.4 * w, r * 0.7, 0, 0, 6.283); cx.stroke(); cx.restore(); }); });
    if (n) raf = requestAnimationFrame(draw); else cx.clearRect(0, 0, innerWidth, innerHeight);
  }
  // body hook: called from script-115 after stepBody for the asteroid (and moonlets with p2 layer II)
  function step(b, dt) {
    try {
      if (!pairs.length || b.mode !== 'fly') return; if (b.kind !== 'ast' && lv('p2') < 2) return; if (!lv('p2') && b.kind === 'ast') { /* p2 not learned: still lets the asteroid through the gun's own portals */ }
      var now = performance.now(), cd = cool.get(b); if (cd && now - cd < 450) return;
      for (var i = 0; i < pairs.length; i++) { var p = pairs[i]; if (!p.o || !p.b) continue;
        var ends = [[p.o, p.b], [p.b, p.o]];
        for (var k = 0; k < 2; k++) { var a = ends[k][0], z = ends[k][1], rr = (b.rr || 14) * 0.5; if (!vis(a)) continue; if (Math.hypot(b.x - a.x, b.y - a.y) < R() * 0.8 + rr) {
          if (lv('p3') && z.s && z.s !== sec()) { if (lv('p3') < 2 && k === 1) continue; z.pend = Math.min(3, (z.pend | 0) + 1); cool.set(b, now); pulse(a); try { W.hubR312mt && W.hubR312mt.fx(a.x, a.y, 20, false); W.hubR269a.toReturn(b, 0.9); } catch (e1) {} save(); return; }
          var sp = Math.hypot(b.vx, b.vy) || 1, keep = lv('p2') >= 3 ? 1 : 0.85, ux = b.vx / sp, uy = b.vy / sp, off = R() + rr + 6;
          b.x = z.x + ux * off; b.y = z.y + uy * off; b.vx *= keep; b.vy *= keep; if (b.qx != null) { b.qx = b.x; b.qy = b.y; } cool.set(b, now); pulse(a); pulse(z); try { W.hubR312mt && W.hubR312mt.exit(z.x, z.y); } catch (e0) {} return; } } }
    } catch (e) {}
  }
  var pulses = [];
  function pulse(q) { pulses.push({ x: q.x, y: q.y, t: performance.now() }); start(); }
  // placing
  function inUi(t) { return t && t.closest && t.closest('#r312Shop,#r312Pg,#navDrawer,#bar,button,a,input,select,textarea,[role=dialog]'); }
  function ownBody(t) { return t && t.closest && t.closest('#r269Ast,.r270-ml,#r270Lay'); }
  function off(doc) { try { var f = doc.defaultView.frameElement; if (!f) return [0, 0]; var r = f.getBoundingClientRect(); return [r.left, r.top]; } catch (e) { return [0, 0]; } }
  function wire(doc) {
    if (doc.__r312po) return; doc.__r312po = 1;
    doc.addEventListener('contextmenu', function (e) { if (!on() || inUi(e.target)) return; var o = off(doc), x = e.clientX + o[0], y = e.clientY + o[1]; e.preventDefault(); e.stopPropagation(); if (hitPortal(x, y)) remove(x, y); else place(e.shiftKey ? 'b' : 'o', x, y); }, true);
    doc.addEventListener('pointerdown', function (e) { if (!on() || e.pointerType === 'mouse') { tp = null; return; } var o = off(doc); tp = { x: e.clientX + o[0], y: e.clientY + o[1], t: Date.now(), ok: !inUi(e.target) && !ownBody(e.target) }; }, true);
    doc.addEventListener('pointerup', function (e) { if (!tp || !on() || e.pointerType === 'mouse') return; var q = tp; tp = null, o = off(doc); var x = e.clientX + o[0], y = e.clientY + o[1]; if (!q.ok || Math.hypot(x - q.x, y - q.y) > 9 || Date.now() - q.t > 320) return; swallow = Date.now() + 400; if (hitPortal(x, y)) remove(x, y); else { place(nextC, x, y); nextC = nextC === 'o' ? 'b' : 'o'; } }, true);
    doc.addEventListener('click', function (e) { if (Date.now() < swallow && !inUi(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  var tp = null, swallow = 0, o;
  function wireAll() { wire(D); try { [].forEach.call(D.querySelectorAll('iframe'), function (f) { try { if (f.contentDocument && f.contentDocument.body) wire(f.contentDocument); } catch (e) {} }); } catch (e) {} }
  wireAll(); setInterval(wireAll, 2000);
  // equip icon
  function paint() {
    var m = maxPairs(); if (!btn) { if (!m) return; btn = D.createElement('button'); btn.id = 'r312Pg'; btn.type = 'button'; btn.setAttribute('aria-label', 'Portal gun'); btn.title = 'Portal gun: equip / unequip'; btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2"><ellipse cx="8" cy="12" rx="3.2" ry="6" stroke="#ff8c28"/><ellipse cx="16" cy="12" rx="3.2" ry="6" stroke="#46a0ff"/></svg>'; btn.addEventListener('click', function () { setOn(!on()); }); D.body.appendChild(btn); }
    btn.style.display = m ? 'flex' : 'none'; btn.classList.toggle('on', on());
  }
  setInterval(paint, 1500); setTimeout(paint, 3000); W.addEventListener('storage', paint);
  var seen = sec(); setInterval(function () { var c = sec(); if (c === seen) return; seen = c; pairs.forEach(function (p) { ['o', 'b'].forEach(function (k) { var q = p[k]; if (q && q.pend && q.s === c) { var n = q.pend; q.pend = 0; try { W.hubR312mt && W.hubR312mt.exit(q.x, q.y); W.hubR312mt && W.hubR312mt.shower(q.x, q.y - 20, 4 + 2 * n, false); } catch (e) {} pulse(q); } }); }); start(); save(); }, 400); setTimeout(load, 1500);
  W.hubR312po = { hit: hitPortal, step: step, place: place, pairs: function () { return pairs; }, on: on, setOn: setOn, max: maxPairs, clear: function () { pairs = []; save(); }, sec: sec, seenSec: function () { return seen; }, repaint: paint };
})();
