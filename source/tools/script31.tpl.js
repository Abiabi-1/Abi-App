// ===== Round 21: colour palettes for the whole app (hub + Day End + Won Deals), artwork re-tint, calm mode =====
(function () {
  'use strict';
  var KP = 'hub_palette', KC = 'hub_calm';
  var ORIG = { fil: '@@FIL@@', gly: '@@GLY@@', moon: '@@MOON@@' };
  var DEF = @@DEFAULTS@@; // default (blood red) tokens t0..t4
  var PALS = [
    { id: 'red', name: 'Blood red', hue: null, sm: 1, ls: 0, on: '#fff' },
    { id: 'mono', name: 'Black', hue: 0, sm: 0, ls: 0, on: '#fff', mono: 1 },
    { id: 'grey', name: 'Deep grey', hue: 220, sm: 0.07, ls: 0.06, on: '#fff' },
    { id: 'blue', name: 'Deep blue', hue: 219, sm: 0.95, ls: -0.07, on: '#fff' },
    { id: 'purple', name: 'Deep purple', hue: 268, sm: 0.9, ls: -0.05, on: '#fff' },
    { id: 'green', name: 'Deep green', hue: 146, sm: 0.85, ls: -0.1, on: '#fff' },
    { id: 'yellow', name: 'Fluorescent yellow', hue: 63, sm: 1.4, ls: 0.1, on: '#101000' },
    { id: 'pink', name: 'Hot pink', hue: 328, sm: 1, ls: 0.02, on: '#fff' }
  ];
  function ls_(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ss_(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn; if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; function f(t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; } return s === 0 ? [l * 255, l * 255, l * 255].map(Math.round) : [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(function (x) { return Math.round(x * 255); }); }
  function mapC(c, P) { if (P.hue == null) return c.slice(); var a = rgb2hsl(c[0], c[1], c[2]); return hsl2rgb(P.hue, Math.min(1, a[1] * P.sm), Math.max(0, Math.min(1, a[2] * (1 + P.ls * 1.3) + (a[2] > 0.3 ? P.ls * 0.3 : 0)))); }
  function hex(c) { return '#' + c.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  var MONO = [[0, 0, 0], [12, 12, 14], [22, 22, 25], [34, 34, 38], [6, 6, 7]];   // two very dark blacks (t0/t4 near #000, t1/t2 a touch lighter) + edge greys
  function toks(P) { var o = {}; for (var i = 0; i < 5; i++) o[i] = P.mono ? MONO[i].slice() : mapC(DEF[i], P); return o; }
  var cache = {};
  function tint(src, P, cb) {
    if (P.hue == null) return cb(src);
    var key = src.length + P.id + src.slice(40, 60); if (cache[key]) return cb(cache[key]);
    var im = new Image(); im.onload = function () {
      var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var x = c.getContext('2d'); x.drawImage(im, 0, 0);
      var d = x.getImageData(0, 0, c.width, c.height), a = d.data;
      if (P.mono) {
        var isMoon = src === ORIG.moon, isFil = src === ORIG.fil, mx = 1, lus = [];
        for (var j = 0; j < a.length; j += 4) { var l0 = (a[j] * 0.3 + a[j + 1] * 0.59 + a[j + 2] * 0.11) / 255; lus.push(l0); }
        var srt = lus.slice().sort(function (p1, p2) { return p1 - p2; }); mx = Math.max(0.05, srt[Math.floor(srt.length * 0.985)] || 1);   // 98.5th percentile → full white
        for (var j2 = 0, q = 0; j2 < a.length; j2 += 4, q++) { var nv = Math.min(1, lus[q] / mx), v = isMoon ? Math.round(255 * Math.pow(nv, 0.75)) : isFil ? Math.round(255 * nv * 0.2) : Math.round(215 + 40 * nv); a[j2] = a[j2 + 1] = a[j2 + 2] = v; }
        x.putImageData(d, 0, 0); cache[key] = c.toDataURL('image/jpeg', 0.9); return cb(cache[key]);
      }
      for (var i = 0; i < a.length; i += 4) { var h = rgb2hsl(a[i], a[i + 1], a[i + 2]); var o = hsl2rgb(P.hue, Math.min(1, h[1] * P.sm), Math.max(0, Math.min(1, h[2] * (1 + P.ls * 1.2)))); a[i] = o[0]; a[i + 1] = o[1]; a[i + 2] = o[2]; }
      x.putImageData(d, 0, 0); cache[key] = c.toDataURL('image/jpeg', 0.88); cb(cache[key]);
    }; im.onerror = function () { cb(src); }; im.src = src;
  }
  var cur = ls_(KP) || 'red', last = {}, SEQ = 0;
  function pal(id) { return PALS.filter(function (p) { return p.id === id; })[0] || PALS[0]; }
  function roots() {
    var r = [document.documentElement];
    ['fDay', 'fDeals'].forEach(function (i) { try { var f = document.getElementById(i), d = f && f.contentDocument; if (d && d.documentElement) r.push(d.documentElement); } catch (e) {} });
    return r;
  }
  var VARS = ['--accent', '--accent-rgb', '--accent2', '--accent2-rgb', '--btn1', '--btn2', '--glow1', '--glow2', '--on-t', '--fil', '--gly', '--t0', '--t0-rgb', '--t1', '--t1-rgb', '--t2', '--t2-rgb', '--t3', '--t3-rgb', '--t4', '--t4-rgb'];
  function paint(root, P, T, urls) {
    var st = root.style;
    if (P.hue == null) { VARS.forEach(function (v) { st.removeProperty(v); }); root.removeAttribute('data-pal'); }
    else {
      root.setAttribute('data-pal', P.id);
      for (var i = 0; i < 5; i++) { st.setProperty('--t' + i, hex(T[i])); st.setProperty('--t' + i + '-rgb', T[i].join(',')); }
      st.setProperty('--accent', 'var(--t1)'); st.setProperty('--accent-rgb', T[1].join(',')); st.setProperty('--accent2', 'var(--t3)'); st.setProperty('--accent2-rgb', T[3].join(','));
      st.setProperty('--btn1', 'var(--t1)'); st.setProperty('--btn2', 'var(--t0)');
      if (P.mono) { st.setProperty('--accent', '#e4e4e8'); st.setProperty('--accent-rgb', '228,228,232'); st.setProperty('--accent2', '#f6f6f8'); st.setProperty('--accent2-rgb', '246,246,248'); st.setProperty('--btn1', '#2a2a2f'); st.setProperty('--btn2', '#0b0b0c'); }
      st.setProperty('--glow1', 'rgba(' + T[3].join(',') + ',.34)'); st.setProperty('--glow2', 'rgba(' + T[1].join(',') + ',.5)'); st.setProperty('--on-t', P.on);
      if (urls) { st.setProperty('--fil', 'url("' + urls.fil + '")'); st.setProperty('--gly', 'url("' + urls.gly + '")'); }
    }
    var w = root.ownerDocument.defaultView; if (w) {
      w.__palRGB = P.hue == null ? null : P.mono ? [[255, 255, 255], [245, 245, 248], [235, 235, 240], [220, 220, 228], [200, 200, 210]] : [0, 1, 2, 3, 4].map(function (i) { return T[i]; }); if (urls) w.__moonURL = urls.moon; else if (P.hue == null) w.__moonURL = ORIG.moon; else if (!w.__moonURL || w.__palId !== P.id) w.__moonURL = (last && last.pid === P.id) ? last.moon : (w.__moonURL || ORIG.moon); w.__palId = P.id;
      try { w.dispatchEvent(new w.Event('hubpal')); } catch (e) {}
    }
  }
  function apply(id, quiet) {
    var P = pal(id); cur = P.id; ss_(KP, cur); var T = toks(P), n = 3, urls = { fil: ORIG.fil, gly: ORIG.gly, moon: ORIG.moon, pid: P.id }, seq = ++SEQ;
    function done() { if (--n) return; if (seq !== SEQ) return; last = urls; roots().forEach(function (r) { paint(r, P, T, urls); }); sync(); }
    tint(ORIG.fil, P, function (u) { urls.fil = u; done(); }); tint(ORIG.gly, P, function (u) { urls.gly = u; done(); }); tint(ORIG.moon, P, function (u) { urls.moon = u; done(); });
    roots().forEach(function (r) { paint(r, P, T, null); }); // instant colours; artwork follows a moment later
  }
  // ---- calm mode (no stars / moon light / animations) ----
  function calm(on) { ss_(KC, on ? '1' : '0'); roots().forEach(function (r) { r.toggleAttribute('data-calm', !!on); }); sync(); }
  function isCalm() { var v = ls_(KC); return v === '1'; }
  // ---- UI ----
  var pop = null, btns = [];
  var ICON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="14.5" cy="7" r="1"/></svg>';
  function sw(P) { var T = toks(P); return 'background:radial-gradient(circle at 35% 30%,' + hex(T[2]) + ',' + hex(T[1]) + ' 55%,' + hex(T[3]) + ')'; }
  function build() {
    if (pop) return pop; pop = document.createElement('div'); pop.id = 'hbPalPop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Colour palette');
    document.body.appendChild(pop); pop.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('[data-pal]'); if (b) { apply(b.getAttribute('data-pal')); render(); } var c = e.target.closest('[data-calm]'); if (c) { calm(!isCalm()); render(); } }); return pop;
  }
  function render() {
    build(); pop.innerHTML = '<div class="pl-h">Colour palette</div><div class="pl-g">' + PALS.map(function (P) { return '<button type="button" class="pl-s' + (P.id === cur ? ' on' : '') + '" data-pal="' + P.id + '"><i style="' + sw(P) + '"></i><span>' + P.name + '</span></button>'; }).join('') + '</div><button type="button" class="pl-c' + (isCalm() ? ' on' : '') + '" data-calm="1"><b></b><span>Calm mode<small>No stars, moon light or animations</small></span></button>';
  }
  function place(btn) { var r = btn.getBoundingClientRect(); if (!r.width && !r.height) { btn = document.getElementById('hbTools') || btn; r = btn.getBoundingClientRect(); } var fr = btn.ownerDocument !== document ? btn.ownerDocument.defaultView.frameElement : null, ox = 0, oy = 0; if (fr) { var q = fr.getBoundingClientRect(); ox = q.left; oy = q.top; } var w = 250; pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, ox + r.right - w)) + 'px'; pop.style.top = (oy + r.bottom + 8) + 'px'; }
  function toggle(btn, e) { if (e) e.stopPropagation(); build(); if (pop.classList.contains('open')) { pop.classList.remove('open'); return; } render(); place(btn); pop.classList.add('open'); }
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#toolsMenu')) return; if (pop) pop.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) pop.classList.remove('open'); });
  function sync() { btns.forEach(function (b) { if (b && b.isConnected !== false) b.style.setProperty('--pl-dot', hex(toks(pal(cur))[1])); }); }
  function mountTop() {
    var right = document.getElementById('barRight'), tools = document.getElementById('hbTools'); if (!right || document.getElementById('hbPal')) return !!document.getElementById('hbPal');
    var b = document.createElement('button'); b.type = 'button'; b.id = 'hbPal'; b.className = 'hb-btn'; b.title = 'Colour palette'; b.setAttribute('aria-label', 'Colour palette'); b.innerHTML = '<span>' + ICON + '</span><span class="hb-lb">Colours</span>';
    b.addEventListener('click', function (e) { toggle(b, e); }); right.insertBefore(b, tools || null); btns.push(b); return true;
  }
  function mountFrame(id) {
    try {
      var f = document.getElementById(id), d = f && f.contentDocument; if (!d || !d.getElementById('themeToggle') || d.getElementById('hbPalF')) return !!(d && d.getElementById('hbPalF'));
      var t = d.getElementById('themeToggle'), b = d.createElement('button'); b.type = 'button'; b.id = 'hbPalF'; b.className = 'theme-toggle'; b.title = 'Colour palette'; b.setAttribute('aria-label', 'Colour palette'); b.innerHTML = ICON; b.style.marginRight = '8px';
      b.addEventListener('click', function (e) { toggle(b, e); }); d.addEventListener('click', function () { if (pop) pop.classList.remove('open'); });
      t.parentNode.insertBefore(b, t); btns.push(b); return true;
    } catch (e) { return false; }
  }
  var tries = 0;
  function boot() {
    var ok = mountTop(), a = mountFrame('fDay'), b = mountFrame('fDeals');
    roots().forEach(function (r) { r.toggleAttribute('data-calm', isCalm()); });
    if (cur !== 'red') apply(cur); else sync();
    if (!(ok && a && b) && ++tries < 60) setTimeout(boot, 250);
  }
  ['fDay', 'fDeals'].forEach(function (i) { var f = document.getElementById(i); if (f) f.addEventListener('load', function () { setTimeout(boot, 50); }); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 120); }); else setTimeout(boot, 120);
  window.hubPalette = { toggle: toggle, apply: apply, list: function () { return PALS.map(function (p) { return { id: p.id, name: p.name }; }); }, current: function () { return cur; }, calm: calm, isCalm: isCalm, tokens: function (id) { return toks(pal(id || cur)); } };
})();
