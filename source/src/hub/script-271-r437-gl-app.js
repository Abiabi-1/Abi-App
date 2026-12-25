// ===== Round 437: 3D looks inside the app. Connects hubGL to the live sky (light from the moon's side, rolling, neighbours lighting each other), the shop (finished pictures on cards, stage slider), the unlock scene, matching pairs and the aurora. =====
(function (W) {
  'use strict';
  const G = W.hubGL, D = document, H = W.hubR312, L = W.hubR351l, C = W.hubCatalog; if (!G || W.hubGLfx) return;
  const ART = 'fa055a69bf';
  const eq = s => { try { return H.eqId(s) || ''; } catch (e) { return ''; } };
  // goal hours grow the Tree of Life, entries of the latest hour speed up the Pulsar
  G.en = id => { const m = W.hubR343m; return !m ? 0 : id === 'my_seed' ? m.goals() : id === 'my_pulsar' ? m.latest() : 0; };
  // ---- matching pairs: a short shared answer when both are worn
  const PAIRS = [['liv', 'sr_phoenix', 'ast', 'cg_m2'], ['liv', 'rk_eclipse', 'ast', 'sr_solar'], ['liv', 'my_eclipse', 'mlt', 'lg_clockwork'], ['gun', 'gn_void', 'ast', 'sr_void'], ['liv', 'rk_aurora', 'ast', 'ast_aurora'], ['liv', 'sr_aurora_rk', 'ast', 'ast_aurora'], ['abl', 'ab_aurora', 'ast', 'ast_aurora']];
  let mo = null, lastFly = 0;
  function moment(from) { const p = PAIRS.find(q => q[0] === from && eq(q[0]) === q[1] && eq(q[2]) === q[3]); if (p) mo = { s: p[2], t0: performance.now() }; return !!p; }
  function flown() { const n = performance.now(); if (n - lastFly > 2500) moment('liv'); lastFly = n; }
  function pulse(s, now) { if (!mo || mo.s !== s) return 0; const u = (now - mo.t0) / 2200; if (u >= 1) { mo = null; return 0; } return Math.sin(Math.PI * u); }
  function near(id, dx, dy, r) { const c = G.lightOf(id); if (!c) return null; const d = Math.hypot(dx, dy) || 1, k = Math.min(1, Math.pow(r * 2.2 / d, 1.4)); return k < .03 ? null : { pl: [dx / d * 2, -dy / d * 2, k], pc: c }; }
  const fx = W.hubGLfx = {
    ast(id, X, Y, a, ml, hist, now) {
      const o = { Q: G.rolls.get('ast') || null, lvx: a.lx * .88, lvy: -a.ly * .88 }, n = hist.length;
      if (n > 1) { const p = hist[Math.max(0, n - 4)], dt = Math.max(.012, (now - p.t) / 1000); o.vx = (X - p.x) / dt; o.vy = (Y - p.y) / dt; }
      const im = eq('mlt'); let best = null, bd = 160;
      if (im && G.lightOf(im)) ml.forEach(m => { const d = Math.hypot(m.x - X, m.y - Y); if (d < bd && m.op > .1) { bd = d; best = m; } });
      if (best) Object.assign(o, near(im, best.x - X, best.y - Y, 22) || {});
      if (W.hubR442 && W.hubR442.pose) W.hubR442.pose(id, o, X, Y, a.txt);
      return o;
    },
    mlt(id, m, a, ia, react, now) {
      const o = { fv: .3 }, mp = pulse('mlt', now); if (mp) o.react = Math.max(mp, 0);
      if (a) { o.lvx = a.lx * .88; o.lvy = -a.ly * .88; Object.assign(o, near(ia, a.x - m.x, a.y - m.y, 30) || {}); }
      return o;
    },
    react(s, v, now) { return Math.max(v, pulse(s, now)); },
    unlock(a, stage) { const e = a < .22 ? 0 : (a - .22) / .78; return stage - 1 + e * e * (3 - 2 * e); },
    moment, flown, pulse, pairs: PAIRS
  };
  // ---- finished pictures for cards and stage buttons: no 3D work while browsing
  const pics = new Map();
  function still(id) {
    let p = pics.get(id); if (p) return p.ok ? p : null;
    p = { ok: false, im: new Image() }; pics.set(id, p); p.im.onload = () => { p.ok = p.im.width > 1; W.dispatchEvent(new Event('hubgl')); }; p.im.src = 'art/' + id + '.webp?v=' + ART; return null;
  }
  G.still = function (x, id, cx, cy, size, o, slot, st) {
    const p = G.looks[id] && G.looks[id].n !== 0 && still(id); if (!p) return false;
    const k = G.looks[id], w = k.win || G.win(k.slot), n = k.n || 5, cw = p.im.width / n, s = Math.min(n, Math.max(1, st)) - 1;
    x.save(); x.translate(cx, cy); if (slot === 'liv') x.rotate(o.rot || 0); x.imageSmoothingQuality = 'high'; x.drawImage(p.im, s * cw, 0, cw, p.im.height, (w[0] - w[2]) * size, (-w[1] - w[3]) * size, 2 * w[2] * size, 2 * w[3] * size); x.restore(); return true;
  };
  // R455: phones show the PC picture as a 2D model: it breathes, glows and tilts, and by kind its wings beat, water sways, flames flicker or its face turns
  const ROLL = /^(cg_m1|cg_m2|ast_nova|cx_solar|sr_prism|my_twin|my_core)$/, WING = /^(lg_emberphoenix|ml_crown|ml_mirror|rk_eclipse|rk_aurora|cg_l1)$/, WAVE = /^(ml_tide|sr_abyss|my_weaver|ab_aurora)$/, SPIN = /^(my_mirror|lg_frost|my_timekeeper|my_infobs)$/;
  let rig = null;
  G.live = function (x, id, cx, cy, size, t, o, slot, st) {
    const k = G.looks[id], p = k && k.n !== 0 && still(id); if (!p) return false;
    const w = k.win || G.win(k.slot), n = k.n || 5, cw = p.im.width / n, ch = p.im.height, sx = (Math.min(n, Math.max(1, Math.round(st))) - 1) * cw;
    const wd = 2 * w[2] * size, ht = 2 * w[3] * size, L = (w[0] - w[2]) * size, T = (-w[1] - w[3]) * size, s = id.length * 1.7, hit = Math.max(0, Math.min(1, o.react || 0));
    // the moved picture is put together in its own canvas from whole-pixel strips (no seams), then drawn like one image
    const c = rig || (rig = D.createElement('canvas')), P = 24, fw = Math.round(cw), W2 = fw + 2 * P, H2 = ch + 2 * P; if (c.width !== W2 || c.height !== H2) { c.width = W2; c.height = H2; }
    const g = c.getContext('2d'); g.clearRect(0, 0, W2, H2); const part = (x0, y0, x1, y1, dx, dy, h) => g.drawImage(p.im, sx + x0, y0, x1 - x0, y1 - y0, P + x0 + dx, P + y0 + dy, x1 - x0, h || y1 - y0);
    if (WING.test(id)) for (let i = 0; i < 12; i++) { const u = (i + .5) / 6 - 1; part(Math.round(i * fw / 12), 0, Math.round((i + 1) * fw / 12), ch, 0, .07 * ch * Math.sin(t * 6 + s) * u * u); }
    else if (WAVE.test(id)) for (let j = 0; j < 12; j++) { const v = (j + .5) / 12; part(0, Math.round(j * ch / 12), fw, Math.round((j + 1) * ch / 12), .035 * fw * Math.sin(t * 2.4 + v * 5) * v, 0); }
    else if (slot === 'liv') { const y = Math.round(ch * .7); part(0, 0, fw, y, 0, 0); part(0, y, fw, ch, 0, 0, (ch - y) * (1 + .12 * Math.sin(t * 24) + .08 * Math.sin(t * 41))); }
    else part(0, 0, fw, ch, 0, 0);
    const body = () => x.drawImage(c, L - P / fw * wd, T - P / ch * ht, W2 / fw * wd, H2 / ch * ht);
    x.save(); try {
      x.translate(cx, cy); x.imageSmoothingQuality = 'high';
      if (slot === 'liv') x.rotate(o.rot || 0);
      else if (slot === 'ast' && ROLL.test(id)) x.rotate((o.rot || 0) + t * .25);
      else if (slot === 'ast' || slot === 'mlt') x.rotate(.1 * Math.sin(t * 1.1 + s) + .12 * Math.sin(o.rot || 0));
      if (slot === 'mlt') x.translate(0, size * .05 * Math.sin(t * 2.1 + s));
      const br = (1 + .025 * Math.sin(t * 1.8 + s) + .08 * hit) * (slot === 'gate' && Number.isFinite(o.open) ? .35 + .65 * o.open : 1); x.scale(br, br);
      body();
      if (SPIN.test(id)) { const mx = w[0] * size, my = -w[1] * size; x.save(); x.beginPath(); x.arc(mx, my, Math.min(wd, ht) * .22, 0, Math.PI * 2); x.clip(); x.translate(mx, my); x.rotate(t * .6); x.translate(-mx, -my); body(); x.restore(); }
      x.globalCompositeOperation = 'lighter'; x.globalAlpha *= Math.max(0, .035 + .035 * Math.sin(t * 2.3 + s)) + .3 * hit; body();
    } finally { x.restore(); }
    return true;
  };
  W.addEventListener('hubgl', () => D.querySelectorAll('#r312Shop .r351-stg canvas').forEach(c => { if (c.redraw && c.__gl437 === 0) c.redraw(); }));
  // ---- R450: a stage change lights the big moon and the moonlets, and Hati is heard
  let lit = null;
  G.onMorph = function (id, from, to, ms) { lit = { t0: performance.now(), ms: ms || 2400, c: id === 'sr_void' ? '170,110,255' : id === 'sr_world' ? '255,200,120' : '90,255,205' }; if (id === 'ast_aurora' && W.hubR442 && W.hubR442.stage) W.hubR442.stage(to); };
  const rt = W.hubR349;
  if (rt) { const p0 = rt.post; rt.post = function (cx, ast, ml) { if (p0) p0.apply(this, arguments); if (!lit) return; try { const u = (performance.now() - lit.t0) / lit.ms; if (u >= 1) { lit = null; return; } const k = Math.pow(Math.sin(Math.PI * Math.max(0, u)), 1.5), glow = (x, y, r, a) => { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + lit.c + ',' + (a * k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + lit.c + ',0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); };
    cx.save(); cx.globalCompositeOperation = 'lighter'; const d = W.hubR269a && W.hubR269a.disc && W.hubR269a.disc(); if (d && d.R) glow(d.x, d.y, d.R * 1.25, .30); (ml || []).forEach(m => { if (m.op > .1) glow(m.x, m.y, 30, .55 * Math.min(1, m.op)); }); cx.restore(); } catch (e) {} }; }
  fx.lit = () => lit;
  // ---- R440: what is worn is prepared at once (pictures first, then one 3D look after the other), and again after every change
  let worn = '', warm = 0;
  (function prep() {
    if ((G.on() || G.phone) && !W.__r348lean) { const L0 = ['ast', 'mlt', 'liv', 'gate', 'gun'].map(eq).filter(id => G.looks[id]), k = L0.join(); if (k !== worn) { worn = k; warm = 0; L0.forEach(still); } if (warm < L0.length && (G.ready(L0[warm]) || G.errors[L0[warm]])) warm++; }
    setTimeout(prep, worn && warm < worn.split(',').length ? 120 : 1500);
  })();
  // ---- stage slider: the look grows under the finger
  const panel = C && C.panel;
  if (panel) C.panel = function (d, i) {
    const r = panel.apply(this, arguments), stg = d.querySelector('.r351-stg'), n = L.count[i.id];
    if (stg && n > 1 && G.looks[i.id] && G.on() && !d.querySelector('.grow437')) {
      const l = D.createElement('label'), s = D.createElement('input'); l.className = 'grow437'; l.append('Grow through the stages', s);
      s.type = 'range'; s.min = 1; s.max = n; s.step = .01; s.value = L.view(i.id); s.setAttribute('aria-label', 'Grow through the stages');
      s.oninput = () => { G.grow = { id: i.id, v: +s.value }; s.setAttribute('aria-valuetext', 'Stage ' + Math.round(s.value)); };
      s.onchange = () => { const v = Math.round(s.value), b = d.querySelector('.r351-stg [data-n="' + v + '"]'); s.value = v; G.grow = null; if (b) b.click(); };
      stg.after(l);
    }
    return r;
  };
  const st = D.createElement('style'); st.id = 'grow437st'; st.textContent = '.grow437{display:grid;gap:6px;margin:8px 0;font-size:12px;opacity:.9}.grow437 input{width:100%;min-height:32px;accent-color:rgb(var(--t2-rgb,255,200,205))}'; D.head.appendChild(st);
  // ---- aurora ability: moving curtains instead of one still picture
  const M = W.hubMotion, old = M.aurora;
  M.aurora = function () {
    if (!G.ready('ab_aurora')) return old.apply(this, arguments);
    let c = D.getElementById('aurora430'); if (c) c.remove();
    c = D.createElement('canvas'); c.id = 'aurora430'; c.width = 300; c.height = 200; c.style.cssText = 'position:fixed;inset:0;width:100%;height:62%;z-index:6;pointer-events:none;opacity:0;-webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)';
    D.body.appendChild(c); const x = c.getContext('2d'), t0 = performance.now(), S = L.cur('ab_aurora'); let lf = 0;
    (function f(now) { const u = (now - t0) / 6000; if (u >= 1 || !c.isConnected) return c.remove(); requestAnimationFrame(f); if (now - lf < 40) return; lf = now; c.style.opacity = (.55 * Math.min(1, u * 6, (1 - u) * 3)).toFixed(3); x.clearRect(0, 0, 300, 200); const r = G.render('ab_aurora', S, 110, now / 1000, {}); if (r) x.drawImage(r.c, 0, r.sy, r.w, r.h * .9, 0, 0, 300, 200); })(t0);
  };
})(window);
