// ===== Round 423: Hyperjump (p15): a flying rocket that enters a portal comes out of the other end and carries on. Warp travel (p16): draw a path and fly to another section. =====
(function () {
  var W = window, D = document; if (W.hubR423 || !W.hubR312u) return; var U = W.hubR312u, api = W.hubR423 = { off: false }, KW = 'hub_r423_warp';
  var SECS = [['day', 'Day End'], ['dashboard', 'Dashboard'], ['dealboard', 'Deals'], ['deals', 'Won Deals'], ['lost', 'Lost Deals'], ['tickets', 'Tickets'], ['tasks', 'Tasks']];
  function lv(id) { return api.off ? 0 : U.lv(id); }
  function rd() { try { var v = JSON.parse(localStorage.getItem(KW) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function wr(v) { try { localStorage.setItem(KW, JSON.stringify(v)); } catch (e) {} }
  function sec() { var t = D.querySelector('#bar .tab.active'); return t ? t.getAttribute('data-t') || '' : ''; }
  // ---- hyperjump: the engine asks for an offset (in its own coordinates) for every rocket frame
  api.jump = function (x, y, canvas, a) {
    var n = lv('p15'); if (!n || !canvas || !a) return null; var j = a.hj || (a.hj = { dx: 0, dy: 0, n: 0, lock: null });
    var t = canvas.getContext('2d').getTransform(), rc = canvas.getBoundingClientRect(), k = rc.width / (canvas.width || 1), sx = t.a * k, sy = t.d * k; if (!sx || !sy) return j;
    var fr = canvas.ownerDocument !== D ? D.getElementById('fDay').getBoundingClientRect() : { left: 0, top: 0 };
    var px = (t.a * (x + j.dx) + t.e) * k + rc.left + fr.left, py = (t.d * (y + j.dy) + t.f) * k + rc.top + fr.top, now = performance.now();
    var pairs = []; try { pairs = W.hubR312po.pairs().filter(function (q) { return q.o && q.b && (!q.o.s || q.o.s === sec()) && (!q.b.s || q.b.s === sec()); }); } catch (e) {}
    var max = n >= 3 ? 2 : 1;
    for (var i = 0; i < pairs.length; i++) for (var c = 0; c < 2; c++) {
      var from = pairs[i][c ? 'b' : 'o'], to = pairs[i][c ? 'o' : 'b'], near = Math.hypot(px - from.x, py - from.y) < 34;
      if (j.lock && Math.hypot(px - j.lock.x, py - j.lock.y) > 70) j.lock = null;
      if (near && !j.lock && j.n < max) { j.n++; j.dx += (to.x - px) / sx; j.dy += (to.y - py) / sy; j.lock = { x: to.x, y: to.y }; api.last = { from: from, to: to, t: now }; if (n >= 2) { try { W.hubR312mt && W.hubR312mt.shower(to.x, to.y, 6, false); } catch (e1) {} } return j; }
    }
    return j;
  };
  // ---- warp travel
  var ov = null;
  api.pins = function () { return (rd().pins || []).filter(function (k) { return SECS.some(function (s) { return s[0] === k; }); }); };
  api.pin = function (k) { if (lv('p16') < 2) return false; var v = rd(), p = v.pins || [], i = p.indexOf(k); if (i >= 0) p.splice(i, 1); else p = p.concat([k]).slice(-3); v.pins = p; wr(v); return true; };
  api.isLoop = function (pts) {
    if (pts.length < 8) return false; var len = 0, i; for (i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    var a = pts[0], b = pts[pts.length - 1]; return len > 250 && Math.hypot(b.x - a.x, b.y - a.y) < len * 0.18;
  };
  api.travel = function (dest, pts) {
    var from = sec(); if (lv('p16') >= 3 && api.isLoop(pts) && rd().back) dest = rd().back; if (!lv('p16') || !dest) return null;
    var v = rd(); v.back = from; wr(v); W.hubShow(dest); return dest;
  };
  api.close = function () { if (ov) { ov.remove(); ov = null; D.removeEventListener('keydown', esc, true); } };
  function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); api.close(); } }
  function btn(t, fn) { var b = D.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'min-height:36px;border:0;border-radius:18px;background:#000;color:#fff;font:600 12px Sora,system-ui,sans-serif;padding:0 12px;box-shadow:0 0 10px rgba(255,255,255,.25)'; b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(b); }); b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); return b; }
  api.open = function () {
    if (!lv('p16')) return false; api.close(); var dest = api.pins()[0] || SECS.filter(function (s) { return s[0] !== sec(); })[0][0], pts = [], down = false;
    ov = D.createElement('div'); ov.id = 'r423Warp'; ov.style.cssText = 'position:fixed;inset:0;z-index:2147483200;background:rgba(0,0,0,.82);color:#fff;touch-action:none';
    var cv = D.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; ov.appendChild(cv); var x = cv.getContext('2d');
    var bar = D.createElement('div'); bar.style.cssText = 'position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top) + 8px);display:flex;flex-wrap:wrap;gap:6px;justify-content:center'; ov.appendChild(bar);
    function fill() {
      bar.textContent = ''; var pins = api.pins(), list = SECS.slice().sort(function (p, q) { return (pins.indexOf(q[0]) >= 0) - (pins.indexOf(p[0]) >= 0); });
      list.forEach(function (s) { var b = btn((pins.indexOf(s[0]) >= 0 ? '★ ' : '') + s[1], function () { dest = s[0]; fill(); }); if (s[0] === dest) b.style.boxShadow = '0 0 0 2px rgb(255,140,40)'; bar.appendChild(b); });
      if (lv('p16') >= 2) bar.appendChild(btn('Pin / unpin', function () { api.pin(dest); fill(); })); bar.appendChild(btn('Close', api.close));
      var h = D.createElement('div'); h.textContent = lv('p16') >= 3 ? 'Draw a path to fly. Draw a loop to go back.' : 'Draw a path to fly.'; h.style.cssText = 'width:100%;text-align:center;font:600 12px Sora,system-ui,sans-serif;opacity:.8'; bar.appendChild(h);
    }
    function fly() {
      var t0 = performance.now(), dur = 900, end = pts[pts.length - 1];
      (function f(now) { if (!ov) return; var u = Math.max(0, Math.min(1, (now - t0) / dur)), i = Math.floor(u * (pts.length - 1)), p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)];
        x.clearRect(0, 0, cv.width, cv.height); x.strokeStyle = 'rgba(' + U.col() + ',.6)'; x.lineWidth = 3; x.beginPath(); pts.forEach(function (r, k) { if (k <= i) { if (k) x.lineTo(r.x, r.y); else x.moveTo(r.x, r.y); } }); x.stroke();
        x.strokeStyle = 'rgb(255,140,40)'; x.lineWidth = 3; x.beginPath(); x.ellipse(end.x, end.y, 14, 28, 0, 0, 6.2832); x.stroke();
        x.save(); x.translate(p.x, p.y); x.rotate(Math.atan2(q.y - p.y, q.x - p.x)); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(14, 0); x.lineTo(-8, 7); x.lineTo(-4, 0); x.lineTo(-8, -7); x.closePath(); x.fill(); x.restore();
        if (u < 1) requestAnimationFrame(f); else { api.close(); api.travel(dest, pts); } })(t0);
    }
    cv.addEventListener('pointerdown', function (e) { down = true; pts = [{ x: e.clientX, y: e.clientY }]; });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pts[pts.length - 1]; if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8) return; pts.push({ x: e.clientX, y: e.clientY }); x.strokeStyle = 'rgb(' + U.col() + ')'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(e.clientX, e.clientY); x.stroke(); });
    cv.addEventListener('pointerup', function () { if (!down) return; down = false; if (pts.length > 3) fly(); });
    fill(); D.body.appendChild(ov); D.addEventListener('keydown', esc, true); return true;
  };
  setInterval(function () {
    var c = D.getElementById('r423Chip'); if (!lv('p16')) { if (c) c.remove(); api.close(); return; } if (c) return;
    c = btn('Warp', function () { api.open(); }); c.id = 'r423Chip'; c.style.cssText += ';position:fixed;z-index:2147483100;font-size:11px;' + (innerWidth <= 820 ? 'left:8px;top:calc(env(safe-area-inset-top) + 364px)' : 'right:14px;bottom:404px'); D.body.appendChild(c);
  }, 1000);
})();
