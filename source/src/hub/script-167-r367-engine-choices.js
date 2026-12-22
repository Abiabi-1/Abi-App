// ===== Round 367: engine-level skill choices (flight route r1, dock side r3, storm focus p4, chain order p7) and item sounds timed to the animation. Key hub_r367_cfg (local). Defaults = old behaviour. Read by hooks in script-132 (route / dock / storm), script-120 (chain order) and script-155 (sound). =====
(function () {
  var W = window, D = document; if (W.hubR367) return;
  var KC = 'hub_r367_cfg';
  var OPT = {
    route: ['r1', 'Flight route', 'Which path the launched rocket flies round the moon.', [['', 'Default'], ['loop', 'Loop'], ['eight', 'Figure eight'], ['comet', 'Comet sweep']]],
    dock: ['r3', 'Dock side', 'Where on the moon rim the rocket docks.', [['', 'Random'], ['top', 'Top'], ['right', 'Right'], ['left', 'Left'], ['bottom', 'Bottom']]],
    storm: ['p4', 'Storm focus', 'Which portal ends the storm uses.', [['', 'All ends'], ['near', 'Nearest the moon'], ['last', 'Last placed pair'], ['left', 'Left half'], ['right', 'Right half']]],
    chain: ['p7', 'Chain order', 'The order a body travels through the pairs.', [['', 'Order placed'], ['rev', 'Reverse'], ['near', 'Nearest next']]]
  };
  function cfg() { try { var o = JSON.parse(localStorage.getItem(KC) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function set(k, v) { var o = cfg(); o[k] = v; try { localStorage.setItem(KC, JSON.stringify(o)); } catch (e) {} }
  function lv(i) { try { return W.hubR312tree.rawLv ? W.hubR312tree.rawLv(i) : W.hubR312tree.lv(i); } catch (e) { return 0; } }
  // ---- hooks ----
  // saved drawn routes (brief 108): up to 6, stored relative to the moon (x, y in moon radii), newest first; the drawn path is also kept when the same shape is drawn again
  var KR = 'hub_r367_routes';
  function routes() { try { var a = JSON.parse(localStorage.getItem(KR) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function putRoutes(a) { try { localStorage.setItem(KR, JSON.stringify(a.slice(0, 6))); } catch (e) {} }
  function saveRoute(pts, m) {
    if (!m || !pts || pts.length < 7 || !(m.R > 0)) return; var step = Math.max(1, Math.floor(pts.length / 60)), q = [];
    for (var i = 0; i < pts.length; i += step) q.push([Math.round((pts[i].x - m.x) / m.R * 100) / 100, Math.round((pts[i].y - m.y) / m.R * 100) / 100]);
    var a = routes(); a.unshift({ id: Date.now().toString(36), n: 'Route ' + (a.length + 1), p: q }); putRoutes(a); try { decorate(); } catch (e) {}
  }
  function routePts(rt, m) { var r = routes().filter(function (q) { return 's' + q.id === rt; })[0]; if (!r || !m) return null; return r.p.map(function (u) { return { x: m.x + u[0] * m.R, y: m.y + u[1] * m.R }; }); }
  function route() { return lv('r1') ? (cfg().route || '') : ''; }
  var DA = { top: -Math.PI / 2, right: 0, left: Math.PI, bottom: Math.PI / 2 };
  function dockA() { var d = lv('r3') ? cfg().dock : ''; return d && DA[d] != null ? DA[d] : null; }
  function pick(ends, moon) {
    var f = lv('p4') ? cfg().storm : ''; if (!f || !ends.length) return ends; var o;
    if (f === 'near' && moon) { o = ends.slice().sort(function (a, b) { return Math.hypot(a.x - moon.x, a.y - moon.y) - Math.hypot(b.x - moon.x, b.y - moon.y); }); return o.slice(0, Math.max(1, Math.ceil(o.length / 2))); }
    if (f === 'last') return ends.slice(-2);
    if (f === 'left' || f === 'right') { var half = innerWidth / 2; o = ends.filter(function (e) { return f === 'left' ? e.x < half : e.x >= half; }); return o.length ? o : ends; }
    return ends;
  }
  function order(full, i, pairs) {
    var m = lv('p7') ? cfg().chain : ''; if (!m || full.length < 3) return full;
    if (m === 'rev') return full.slice().reverse();
    if (m === 'near') {
      var left = full.filter(function (k) { return k !== i; }), out = [i], cur = pairs[i];
      while (left.length) { var best = 0, bd = 1e9; left.forEach(function (k, n) { var a = cur.b || cur.o, b = pairs[k].o || pairs[k].b, d = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 1e9; if (d < bd) { bd = d; best = n; } }); cur = pairs[left[best]]; out.push(left.splice(best, 1)[0]); }
      return out;
    }
    return full;
  }
  // ---- sound timed to the animation: the stage open ramp is 0.9 s, so a rising sweep ends on a soft peak at 0.9 s; a stage tick per stage reached ----
  var ac = null;
  function sndOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.sound !== false && cfg().snd !== '0'; } catch (e) { return true; } }
  function snd(id, kind) {
    if (!sndOn()) return false; var L = W.hubR351l, def = W.hubR356l && W.hubR356l.def && W.hubR356l.def.filter(function (q) { return q.id === id; })[0]; if (!def) return false;
    try {
      ac = ac || new (W.AudioContext || W.webkitAudioContext)(); var t0 = ac.currentTime, n = (L && L.count && L.count[id]) || 1, st = (L && L.cur && L.cur(id)) || 1;
      var base = 220 + (id.length * 37) % 180, mult = def.s === 'gate' ? 0.8 : def.s === 'liv' ? 1.3 : 1, f0 = base * mult, dur = kind === 'try' ? 0.55 : 0.9;
      var g = ac.createGain(), o = ac.createOscillator(); o.type = def.r === 'm' ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * (kind === 'use' ? 1.8 : 1.5), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.045, t0 + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.15);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.2);
      for (var k = 1; k <= Math.min(st, n); k++) { var tk = ac.createOscillator(), tg = ac.createGain(), at = t0 + dur * (k / Math.max(1, st)) * 0.85; tk.type = 'sine'; tk.frequency.setValueAtTime(f0 * 2 * (1 + k * 0.12), at); tg.gain.setValueAtTime(0.0001, at); tg.gain.exponentialRampToValueAtTime(0.03, at + 0.01); tg.gain.exponentialRampToValueAtTime(0.0001, at + 0.12); tk.connect(tg); tg.connect(ac.destination); tk.start(at); tk.stop(at + 0.14); }
      return true;
    } catch (e) { return false; }
  }
  // ---- panel ----
  function html(key) {
    var o = OPT[key], c = cfg(), L = lv(o[0]); if (!L) return '';
    var extra = ''; if (key === 'route' && L >= 3) { var rs = routes(); extra = rs.length ? '<div class="r361-b">' + rs.map(function (q) { return '<button class="r312-b' + ((c.route || '') === 's' + q.id ? ' on' : '') + '" data-r367="route" data-v="s' + q.id + '">' + q.n + '</button><button class="r312-b" data-r367="delroute" data-v="' + q.id + '" aria-label="Delete ' + q.n + '">x</button>'; }).join('') + '</div>' : '<span>Draw a path with layer III after a launch to save it here.</span>'; }
    return '<div class="r364-w r355-ov r118-box"><b>' + o[1] + '</b> <span>' + o[2] + '</span><div class="r361-b">' + o[3].map(function (f) { return '<button class="r312-b' + ((c[key] || '') === f[0] ? ' on' : '') + '" data-r367="' + key + '" data-v="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>' + extra + '</div>';
  }
  function decorate() {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), sel = nd ? nd.getAttribute('data-i') : '', old = tp.querySelector('.r367-w');
    var key = ''; Object.keys(OPT).forEach(function (k) { if (OPT[k][0] === sel) key = k; });
    var c = cfg(), kk = sel + '|' + lv(sel) + '|' + (key ? c[key] : '') + '|' + (key === 'route' ? routes().map(function (q) { return q.id; }).join() : ''); if (old && old.getAttribute('data-k') === kk) return; if (old) old.remove(); if (!key) return;
    var h = html(key); if (!h) return; var w = D.createElement('div'); w.innerHTML = h; var el = w.firstChild; el.setAttribute('data-k', kk); el.classList.add('r367-w'); tp.appendChild(el);
  }
  function sndBox() { var on = cfg().snd !== '0'; return '<div class="r364-ln r367-sn r355-ov r118-box" data-k="' + on + '"><b>Item sounds</b> <span>' + (on ? 'Timed to the stage animation.' : 'Short original blips.') + '</span> <button class="r312-b' + (on ? ' on' : '') + '" data-r367="snd" data-v="' + (on ? '0' : '1') + '">' + (on ? 'Timed: on' : 'Timed: off') + '</button></div>'; }
  function decSnd() { var r = D.getElementById('r312Shop'); if (!r) return; var old = r.querySelector('.r367-sn'), tr = r.querySelector('.r312-tp') || r.querySelector('.r312-sky, .r312-tree'); if (!tr) return; var want = String(cfg().snd !== '0'); if (old && old.getAttribute('data-k') === want) return; if (old) old.remove(); var w = D.createElement('div'); w.innerHTML = sndBox(); tr.parentNode.appendChild(w.firstChild); }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r367]'); if (!b) return; e.stopPropagation(); var t = b.getAttribute('data-r367'), v = b.getAttribute('data-v'); if (t === 'delroute') { putRoutes(routes().filter(function (q) { return q.id !== v; })); if (cfg().route === 's' + v) set('route', ''); } else set(t, v); decorate(); decSnd(); }, true);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r367) { r.__r367 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); decSnd(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); } decorate(); decSnd(); } catch (e) {} }, 700);
  W.hubR367 = { routes: routes, saveRoute: saveRoute, routePts: routePts, cfg: cfg, set: set, route: route, dockA: dockA, pick: pick, order: order, snd: snd, OPT: OPT, version: 1 };
})();
