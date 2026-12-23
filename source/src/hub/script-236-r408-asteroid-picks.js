// ===== Round 408: owner picks R277 65, 66, 71, 72, 74, 75. Wraps hubR349.feedAst (position, every frame) and hubR349.hit (impacts and throws); draws on its own canvas #r408Fx. `off` flag switches it all. =====
(function () {
  var W = window, D = document, A = W.hubR349; if (W.hubR408 || !A || !A.feedAst || !A.hit) return;
  var api = W.hubR408 = { off: false, rand: Math.random }, cv = null, cx = null, sp = [], lastSp = 0, drawnAt = 0;
  var S = api.state = { streak: 0, hotTo: 0, moonAt: 0, hitAt: performance.now(), wobAt: 0, rare: '', rareTo: 0, boosts: 0, shakes: 0, wobbles: 0 };
  function shake() { S.shakes++; try { var f = D.getElementById('frames') || D.body; f.animate([{ translate: '0 0' }, { translate: '2px -1px' }, { translate: '-2px 1px' }, { translate: '1px 0' }, { translate: '0 0' }], { duration: 220 }); } catch (e) {} }
  api.hit = function (kind, tier, launch, now) {
    if (kind === 'ast' && !launch) { S.hitAt = now; if (tier >= 1) S.moonAt = now; if (tier >= 2) { shake(); if (++S.streak >= 3) { S.streak = 0; S.hotTo = now + 4000; } } else S.streak = 0; }
    else if (kind === 'ast') { S.hitAt = now; if (api.rand() < 1 / 12) { S.rare = api.rand() < 0.5 ? 'gold' : 'ice'; S.rareTo = now + 3500; } }
    else if (launch && S.moonAt && now - S.moonAt < 1200) { S.moonAt = 0; try { if (W.hubR269a && W.hubR269a.boost && W.hubR269a.boost(1.25)) S.boosts++; } catch (e) {} }
  };
  function ensure() { if (cv) return; cv = D.createElement('canvas'); cv.id = 'r408Fx'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:7'; D.body.appendChild(cv); cx = cv.getContext('2d'); }
  function size() { var w = W.innerWidth, h = W.innerHeight; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function clear() { if (cx) cx.clearRect(0, 0, cv.width, cv.height); }
  function glow(x, y, r, rgb, a) { var g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill(); }
  api.tick = function (o, now) {
    ensure(); size(); clear(); drawnAt = now;
    if (!o || o.gone || !(o.op > 0.05)) { sp.length = 0; return; }
    var R = Math.max(5, 22 * (o.S || 1)), lean = !!W.__r348lean, col = now < S.rareTo ? (S.rare === 'ice' ? '150,220,255' : '255,205,90') : '255,190,140';
    if (!lean && now - lastSp > 120) { lastSp = now; sp.push({ x: o.x + (api.rand() - 0.5) * R, y: o.y + (api.rand() - 0.5) * R, t: now, c: col }); if (sp.length > 14) sp.shift(); }
    cx.save(); cx.globalCompositeOperation = 'lighter';
    for (var i = sp.length - 1; i >= 0; i--) { var u = (now - sp[i].t) / 900; if (u >= 1) { sp.splice(i, 1); continue; } cx.fillStyle = 'rgba(' + sp[i].c + ',' + (0.35 * (1 - u)).toFixed(3) + ')'; cx.beginPath(); cx.arc(sp[i].x, sp[i].y + 6 * u, 1.3 * (1 - u) + 0.4, 0, 6.2832); cx.fill(); }
    if (now < S.hotTo) { var k = Math.min(1, (S.hotTo - now) / 800) * o.op; glow(o.x, o.y, R * 2.1, '255,200,80', 0.55 * k); glow(o.x, o.y, R * 1.1, '255,255,240', 0.75 * k); }
    if (now < S.rareTo) glow(o.x, o.y, R * 1.7, col, 0.6 * o.op);
    cx.restore();
    if (now - S.hitAt > 20000 && now - S.wobAt > 20000) { S.wobAt = now; S.wobbles++; try { D.getElementById('r269Ast').animate([{ rotate: '0deg' }, { rotate: '16deg' }, { rotate: '-12deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: 1600, easing: 'ease-in-out' }); } catch (e) {} }
  };
  var feed = A.feedAst, hit = A.hit;
  A.feedAst = function (o) { feed.apply(this, arguments); if (api.off) { clear(); return; } try { api.tick(o, performance.now()); } catch (e) {} };
  A.hit = function (kind, tier, launch) { var r = hit.apply(this, arguments); if (!api.off) try { api.hit(kind, tier, launch, performance.now()); } catch (e) {} return r; };
  setInterval(function () { if (performance.now() - drawnAt > 500) { clear(); sp.length = 0; } }, 600);   // section changed: nothing feeds, leave no pixels behind
})();
