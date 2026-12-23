// ===== Round 404l: Meteor call III chained landing (154, 204). The second shower lands at a place you can see and choose: side (random / left / right) and distance (near 160 / far 260) in the Meteor call panel (key hub_r404_mc, device-local). A dashed ring shows where it will land, then a ring marks where it landed. Default = old behaviour (random side, 160 px). Engine hook: `hubR404mc.plan/rec` in script-123. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404mc || !U) return;
  var K = 'hub_r404_mc', cv = null, cx = null, was = 0, last = null, api = W.hubR404mc = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Mc', 7); cx = cv.getContext('2d'); } }
  function cfg() { try { var o = JSON.parse(localStorage.getItem(K) || '{}') || {}; return { side: o.side === 'l' || o.side === 'r' ? o.side : '', far: o.far ? 1 : 0 }; } catch (e) { return { side: '', far: 0 }; } }
  function save(o) { try { if (!o.side && !o.far) localStorage.removeItem(K); else localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  api.cfg = cfg; api.set = function (o) { var c = cfg(); if (o.side !== undefined) c.side = o.side; if (o.far !== undefined) c.far = o.far ? 1 : 0; save(c); };
  // landing point of the second shower; null = old random behaviour
  api.plan = function (x, y) { if (api.off) return null; var c = cfg(); if (!c.side && !c.far) return null; var d = c.far ? 260 : 160, sd = c.side === 'l' ? -1 : c.side === 'r' ? 1 : (Math.random() < .5 ? -1 : 1); return { x: x + sd * d, y: y - 40 }; };
  api.rec = function (x, y, nx, ny) { last = { a: [x, y], b: [nx, ny], t: performance.now() }; };
  api.last = function () { return last; };
  // marks: ring at the first point and a dashed arc + ring where the second lands, for 1.8 s
  api.draw = function (c, L, age) {
    if (!L) return 0; var a = Math.max(0, 1 - age / 1800), n = 0; if (a <= 0) return 0; var col = U.col();
    c.strokeStyle = 'rgba(' + col + ',' + (a * .8) + ')'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(L.a[0], L.a[1]); c.lineTo(L.b[0], L.b[1]); c.stroke(); c.setLineDash([]); n++;
    c.beginPath(); c.arc(L.a[0], L.a[1], 9, 0, 6.2832); c.stroke(); n++;
    var r = age < 900 ? 14 : 14 + (age - 900) / 40; c.beginPath(); c.arc(L.b[0], L.b[1], r, 0, 6.2832); c.stroke(); n++;
    c.fillStyle = 'rgba(' + col + ',' + a + ')'; c.font = '600 10px system-ui'; c.textAlign = 'center'; c.fillText('2', L.b[0], L.b[1] - 20); return n;
  };
  U.add(function (dt, now) {
    if (!last) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    var age = performance.now() - last.t; ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; if (age > 1800) { last = null; return true; } api.draw(cx, last, age); return true;
  });
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-mcp');
    if (!nd || nd.getAttribute('data-i') !== 'a4' || !W.hubR312tree || (W.hubR312tree.lv('a4') | 0) < 3) { if (old) old.remove(); return; }
    var c = cfg(), key = c.side + '|' + c.far; if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    function b(v, t, on) { return '<button type="button" class="r404-pb' + (on ? ' on' : '') + '" data-mc="' + v + '">' + t + '</button>'; }
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-mcp'; el.setAttribute('data-k', key);
    el.innerHTML = '<b>Second landing</b><p>Where the chained shower lands.</p><div class="r404-pr">' + b('s:', 'Random', !c.side) + b('s:l', 'Left', c.side === 'l') + b('s:r', 'Right', c.side === 'r') + '</div><div class="r404-pr" style="margin-top:6px">' + b('f:0', 'Near', !c.far) + b('f:1', 'Far', !!c.far) + '</div>';
    el.addEventListener('click', function (e) { var bt = e.target.closest && e.target.closest('[data-mc]'); if (!bt) return; e.stopPropagation(); var p = bt.getAttribute('data-mc').split(':'); if (p[0] === 's') api.set({ side: p[1] }); else api.set({ far: +p[1] }); decorate(); });
    tp.appendChild(el);
  }
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404mc) { r.__r404mc = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 90); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
