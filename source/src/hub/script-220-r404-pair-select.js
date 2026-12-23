// ===== Round 404s: Portal gun III pair selector (120, 170, 220). In the portal gun panel: choose which pair the next portal goes to (Auto = the old rule), see which end the next shot will replace, and a small sample of each pair's frame colours. On the page a dashed ring marks the end that will be replaced while the gun is on. Key hub_r404_pp (device-local). Hook: `hubR404pp.target(colour, pairs)` in script-120 place(); null = old rule. =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR404pp || !U) return; var K = 'hub_r404_pp', cv = null, cx = null, was = 0, api = W.hubR404pp = { off: false };
  function ensure() { if (!cv) { cv = U.canvas('r404Pp', 7); cx = cv.getContext('2d'); } }
  function sel() { try { var v = localStorage.getItem(K); return v === null || v === '' ? -1 : (parseInt(v, 10) | 0); } catch (e) { return -1; } }
  api.sel = sel; api.set = function (i) { try { if (i < 0) localStorage.removeItem(K); else localStorage.setItem(K, String(i)); } catch (e) {} };
  function lvp() { try { return W.hubR312tree.lv('p1') | 0; } catch (e) { return 0; } }
  api.target = function (c, pairs) { if (api.off || lvp() < 3) return null; var i = sel(); return i >= 0 && pairs[i] ? pairs[i] : null; };
  // the end the next shot of colour c will replace: {i, c, q} or null when it only adds
  api.willReplace = function (c, pairs, max) {
    var t = api.target(c, pairs), i; if (t) { i = pairs.indexOf(t); return t[c] ? { i: i, c: c, q: t[c] } : null; }
    for (i = 0; i < pairs.length; i++) if (!pairs[i][c]) return null; if (pairs.length < max) return null;
    var t0 = 1e18, k = -1; pairs.forEach(function (q, j) { if (q[c] && q[c].t < t0) { t0 = q[c].t; k = j; } }); return k < 0 ? null : { i: k, c: c, q: pairs[k][c] };
  };
  api.draw = function (c, w) { if (!w || !w.q) return 0; var r = 26; c.strokeStyle = w.c === 'o' ? 'rgba(255,140,40,.9)' : 'rgba(70,160,255,.9)'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.arc(w.q.x, w.q.y, r, 0, 6.2832); c.stroke(); c.setLineDash([]); c.fillStyle = c.strokeStyle; c.font = '600 10px system-ui'; c.textAlign = 'center'; c.fillText('replaced next', w.q.x, w.q.y - r - 6); return 1; };
  U.add(function () {
    var P = W.hubR312po, on = false, w = null; try { on = !api.off && lvp() >= 3 && P && P.on(); if (on) w = api.willReplace(P.colour(), P.pairs(), P.max()); } catch (e) {}
    if (!w) { if (was) { ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 0; } return true; }
    ensure(); cx.clearRect(0, 0, innerWidth, innerHeight); was = 1; api.draw(cx, w); return true;
  });
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), old = tp.querySelector('.r404-pps'), P = W.hubR312po;
    if (api.off || !nd || nd.getAttribute('data-i') !== 'p1' || lvp() < 3 || !P) { if (old) old.remove(); return; }
    var a = P.pairs(), s = sel(); if (s >= a.length) { api.set(-1); s = -1; } var w = null; try { w = api.willReplace(P.colour(), a, P.max()); } catch (e) {}
    var key = s + '|' + a.length + '|' + (w ? w.i + w.c : '-') + '|' + P.colour(); if (old && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var h = '<b>Pair for the next portal</b><p>' + (w ? 'The next ' + (w.c === 'o' ? 'orange' : 'blue') + ' shot replaces pair ' + (w.i + 1) + '\'s ' + (w.c === 'o' ? 'orange' : 'blue') + ' end.' : 'The next shot opens a new end without replacing one.') + '</p><div class="r404-pr"><button type="button" class="r404-pb' + (s < 0 ? ' on' : '') + '" data-pps="-1">Auto</button>';
    a.forEach(function (p, i) { h += '<button type="button" class="r404-pb' + (s === i ? ' on' : '') + '" data-pps="' + i + '"><span style="color:rgb(255,140,40)">' + (p.o ? '●' : '○') + '</span><span style="color:rgb(70,160,255)">' + (p.b ? '●' : '○') + '</span> ' + (i + 1) + '</button>'; });
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r404-pps'; el.setAttribute('data-k', key); el.innerHTML = h + '</div>';
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pps]'); if (!b) return; e.stopPropagation(); api.set(parseInt(b.getAttribute('data-pps'), 10)); decorate(); }); tp.appendChild(el);
  }
  var tm = 0; setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r404pp) { r.__r404pp = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 100); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }, 500);
  api.decorate = decorate;
})();
