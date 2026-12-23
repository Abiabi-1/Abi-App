// ===== Round 404m: flight route preview + route library (62, 63, 108, 158, 208). In the Flight route panel (node r1): a small picture of the chosen path round the moon, and, at level III, the saved drawn routes can be renamed, deleted and previewed. Reads / writes the R367 route list (key hub_r367_routes, same format, max 6). =====
(function () {
  var W = window, D = document; if (W.hubR404rp) return; var KR = 'hub_r367_routes', api = W.hubR404rp = { off: false };
  function routes() { try { var a = JSON.parse(localStorage.getItem(KR) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function put(a) { try { localStorage.setItem(KR, JSON.stringify(a.slice(0, 6))); } catch (e) {} }
  // path in moon radii (moon centre 0,0 radius 1), same shapes as script-132
  api.unit = function (rt) {
    var o = [], i, t, d;
    if (!rt) { for (i = 0; i <= 60; i++) { t = i / 60 * 6.283 + 1.57; o.push([Math.cos(t) * 1.6, Math.sin(t) * 1.1]); } return o; }
    if (rt === 'loop') { for (i = 0; i <= 60; i++) { t = i / 60 * 6.283 + 1.57; o.push([Math.cos(t) * 1.6, Math.sin(t) * 1.1]); } return o; }
    if (rt === 'eight') { for (i = 0; i <= 80; i++) { t = i / 80 * 6.283; d = 1 + Math.sin(t) * Math.sin(t); o.push([2.1 * Math.cos(t) / d, 1.6 * Math.sin(t) * Math.cos(t) / d]); } return o; }
    if (rt === 'comet') { for (i = 0; i <= 50; i++) { t = i / 50; o.push([-3 + 6 * t, -2.4 * Math.sin(t * Math.PI) + (1 - t) * .6]); } return o; }
    if (rt.charAt(0) === 's') { var r = routes().filter(function (q) { return 's' + q.id === rt; })[0]; return r ? r.p.map(function (u) { return [u[0], u[1]]; }) : null; }
    return null;
  };
  // draw into any 2d context sized w x h; returns number of segments drawn
  api.draw = function (c, w, h, rt, col) {
    var p = api.unit(rt); if (!p || p.length < 2) return 0; var mnx = -1, mxx = 1, mny = -1, mxy = 1, i; p.forEach(function (q) { mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); mny = Math.min(mny, q[1]); mxy = Math.max(mxy, q[1]); });
    var s = Math.min((w - 12) / (mxx - mnx), (h - 12) / (mxy - mny)), ox = w / 2 - (mnx + mxx) / 2 * s, oy = h / 2 - (mny + mxy) / 2 * s;
    c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(ox, oy, s, 0, 6.2832); c.fill();
    c.strokeStyle = 'rgba(' + (col || '255,170,120') + ',.9)'; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.beginPath(); for (i = 0; i < p.length; i++) { var x = ox + p[i][0] * s, y = oy + p[i][1] * s; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
    var e = p[p.length - 1], b = p[0]; c.fillStyle = 'rgba(' + (col || '255,170,120') + ',1)'; c.beginPath(); c.arc(ox + b[0] * s, oy + b[1] * s, 3, 0, 6.2832); c.fill(); c.strokeStyle = c.fillStyle; c.beginPath(); c.arc(ox + e[0] * s, oy + e[1] * s, 5, 0, 6.2832); c.stroke();
    return p.length - 1;
  };
  api.rename = function (id, name) { var a = routes(), r = a.filter(function (q) { return q.id === id; })[0]; if (!r) return false; r.n = String(name || '').replace(/[^\w \-]/g, '').slice(0, 24) || r.n; put(a); return true; };
  api.remove = function (id) { var a = routes(), n = a.length; a = a.filter(function (q) { return q.id !== id; }); put(a); try { var c = JSON.parse(localStorage.getItem('hub_r367_cfg') || '{}'); if (c.route === 's' + id) { delete c.route; localStorage.setItem('hub_r367_cfg', JSON.stringify(c)); } } catch (e) {} return a.length < n; };
  function cur() { try { var c = JSON.parse(localStorage.getItem('hub_r367_cfg') || '{}'); return c.route || ''; } catch (e) { return ''; } }
  function col() { try { return W.hubR312u.col(); } catch (e) { return '255,170,120'; } }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-rp');
    if (api.off || !nd || nd.getAttribute('data-i') !== 'r1' || !W.hubR312tree || (W.hubR312tree.lv('r1') | 0) < 1) { if (old) old.remove(); return; }
    var rs = routes(), c = cur(), key = c + '|' + rs.map(function (q) { return q.id + q.n; }).join(',') + '|' + (W.hubR312tree.lv('r1') | 0); if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var L3 = (W.hubR312tree.lv('r1') | 0) >= 3, el = D.createElement('div'); el.className = 'r404-pin r118-box r404-rp'; el.setAttribute('data-k', key);
    el.innerHTML = '<b>Route preview</b><canvas width="220" height="110" style="display:block;margin:6px 0;width:220px;max-width:100%;height:110px"></canvas>' + (L3 && rs.length ? '<div class="r404-rl">' + rs.map(function (q) { return '<div class="r404-rr" data-id="' + q.id + '"><button type="button" class="r404-pb" data-rp="show">' + q.n.replace(/[<>&"]/g, '') + '</button><button type="button" class="r404-pb" data-rp="ren">Rename</button><button type="button" class="r404-pb" data-rp="del">Delete</button></div>'; }).join('') + '</div>' : '');
    var cv = el.querySelector('canvas'); api.draw(cv.getContext('2d'), 220, 110, c, col());
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-rp]'); if (!b) return; e.stopPropagation(); var row = b.closest('.r404-rr'), id = row && row.getAttribute('data-id'), a = b.getAttribute('data-rp');
      if (a === 'show') api.draw(cv.getContext('2d'), 220, 110, 's' + id, col());
      else if (a === 'del') { api.remove(id); decorate(); }
      else if (a === 'ren') { var inp = D.createElement('input'); inp.type = 'text'; inp.maxLength = 24; inp.className = 'r404-ri'; inp.style.cssText = 'background:#0b0b0e;color:#fff;border:0;border-radius:8px;padding:4px 8px;width:110px'; row.replaceChild(inp, row.firstChild); inp.focus(); var done = function () { api.rename(id, inp.value); decorate(); }; inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') done(); }); inp.addEventListener('blur', done); } });
    tp.appendChild(el);
  }
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404rp) { r.__r404rp = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 120); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
