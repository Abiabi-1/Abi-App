// ===== Round 258: orbit rocket (goal bar -> rocket, better Add rocket) + shooting stars in the Day End sky =====
// ===== Round 261: a goal-reached show first scrolls the page up to the moon when it is out of view =====
// ===== Round 260: more upgrades per goal hour (T1-T8): rocket upgrades, escorts, moon rings, orbit shapes, constellation, comet, colour wash, counter burst, finale, chords, tier bell =====
// ===== Round 259: light trail, shockwave, bar glow, sound, tiers (entries after the goal + goal hours of the day) =====
// API: window.__r258.go({ sk, col, from:{x,y}, pal, onLand(at) }) -> true when it took over (false = caller flies the old rocket).
(function () {
  'use strict';
  var D = document, W = window; if (W.__r258) return;
  var wrap = D.getElementById('countdownWrap'); if (!wrap) return;
  var COST = { n: 0, ms: 0, max: 0 }, cv = null, cx = null, dpr = 1, VW = 0, VH = 0, raf = 0, last = 0, acts = [], parts = [], rings = [], stars = [], starA = 0, omega = 0, hideSt = null, a258gone = 0, trails = [], waves = [], blooms = [], skyStars = [], aud = null, LOG = [], NB = 96, cons = [], comets = [], mets = [], lastMet = 0, hid = {}, rg = null, rgSig = '', rgN = 0;
  // ---------- R269: phone shell = the moon is the header cap of the hub (frame sits below it); everything below is guarded by PH() so the desktop is untouched ----------
  var P0 = null; try { P0 = W.parent !== W ? W.parent : null; } catch (e) {}
  var cvF = null, cvP = null, rgP = null, rgPSig = '';
  function PH() { try { return !!(P0 && D.documentElement.classList.contains('r191d') && P0.hubR191 && P0.hubR191.on && P0.hubR191.on() && P0.hubR191.lane); } catch (e) { return false; } }
  function OFF() { try { var r = W.frameElement.getBoundingClientRect(); return { x: r.left, y: r.top }; } catch (e) { return { x: 0, y: 0 }; } }
  function phoneGeo() {
    var o = OFF(), ln = P0.hubR191.lane(0);
    var vh = 800; try { vh = P0.innerHeight || 800; } catch (e) {}
    return { x: ln.cx - o.x, y: ln.cy - o.y, R: 62, ok: true, ph: true, pA: Math.min(ln.W * 0.46, 190), pB: Math.max(120, Math.min(vh * 0.33, vh - ln.cy - 60)), occ: { x: ln.disc.x - o.x, y: ln.disc.y - o.y, R: ln.disc.R }, o: o };
  }
  function ringGeo(g, i) {   // centre, half axes and tilt of ring number i (0 = first)
    if (g.ph) { return { x: g.x, y: g.y, A: g.pA * (0.58 + 0.04 * i), B: 30 + 5 * i, phi: 0 }; }   // R270: glints on the orbit of the new moonlet
    var A = g.R * (1.25 + 0.034 * i); return { x: g.x, y: g.y, A: A, B: A * 0.344, phi: PHI };
  }
  var TAU = Math.PI * 2, SKK = ['tasks', 'calls', 'whatsapp', 'tickets', 'other'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sm(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function io(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rgbA(c, a) { a = parseFloat(a); if (!(a === a)) a = 0; return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }   // R269: a NaN alpha (a pose that is momentarily undefined) draws nothing instead of throwing
  function parse(s, f) { var m = String(s || '').split(',').map(function (x) { return parseFloat(x); }); return m.length >= 3 && m.every(function (x) { return !isNaN(x); }) ? m.slice(0, 3).map(Math.round) : f; }
  function mix(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
  function pal() {
    var cs = getComputedStyle(D.documentElement), g = function (n, f) { return parse(cs.getPropertyValue(n), f); }, P = { t0: g('--t0-rgb', [110, 8, 20]), t1: g('--t1-rgb', [225, 42, 57]), t2: g('--t2-rgb', [254, 80, 94]), t3: g('--t3-rgb', [60, 4, 10]) };
    P.g2 = D.documentElement.hasAttribute('data-grad') ? g('--g2-rgb', null) : null;
    return P;
  }
  function still() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches && !matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } }

  // ---------- goal (same keys as the hour chart) ----------
  function getGoal() { try { var g = parseInt(localStorage.getItem('hub_r215_goal'), 10); g = isNaN(g) ? 1 : Math.max(0, Math.min(99, g)); return localStorage.getItem('hub_r215_mode') === 'tk' ? Math.max(1, g) : g; } catch (e) { return 1; } }   // R264: Tickets mode goal is at least 1
  function count(hk) {
    var n = 0; try { var h = state.hours[hk] || {}, tk = localStorage.getItem('hub_r215_mode') === 'tk'; (tk ? ['tickets'] : SKK).forEach(function (k) { n += (h[k] || []).length; }); if (tk && !n && window.__r181 && window.__r181.mins && window.__r181.mins(selDay, hk) >= 15) n = 1; } catch (e) {}
    return n;
  }

  // ---------- R259 tiers: over = entries after the goal in this hour, gh = hours of today that reached the goal ----------
  function tkHit(hk) { try { var h = state.hours[hk] || {}; return (h.tickets || []).length >= 1 || !!(window.__r181 && window.__r181.mins && window.__r181.mins(selDay, hk) >= 15); } catch (e) { return false; } }   // R265: a ticket hour counts as the goal
  function ghCount() { var goal = getGoal(), n = 0; try { Object.keys(state.hours).forEach(function (k) { if ((goal > 0 && count(k) >= goal) || tkHit(k)) n++; }); } catch (e) {} return n; }
  function tierOf(c, goal, g) { var over = c - goal; return { over: over, gh: g, T: Math.max(1, Math.min(8, g || 1)), hit: over === 0, shock: over === 0 || (over > 0 && over % 5 === 0) }; }
  // ---------- R259 sound (same switch as the rocket sound) ----------
  function sndOn() { try { var c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; return c.sound !== false; } catch (e) { return true; } }
  function ac() { try { if (!aud) { var A = W.AudioContext || W.webkitAudioContext; if (A) aud = new A(); } if (aud && aud.state === 'suspended') aud.resume(); } catch (e) {} return aud; }
  function note(a, f0, f1, t0, dur, vol, type) {
    var o = a.createOscillator(), gn = a.createGain(), t = a.currentTime + t0; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.06, dur * 0.3)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(gn); gn.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function rise(T) { try { if (!sndOn()) return; var a = ac(); if (!a) return; note(a, 200, 520 + 40 * T, 0, 0.95, 0.03, 'sine'); note(a, 400, 1040 + 60 * T, 0.05, 0.85, 0.01, 'triangle'); } catch (e) {} }
  var PENT = [880, 988, 1109, 1319, 1480, 1760, 1976, 2217];
  function chime(T, big) {   // quick rising run, one more note per tier (shockwave entries); 2 soft notes otherwise
    try { if (!sndOn()) return; var a = ac(); if (!a) return; var v = big ? 0.04 : 0.022, n = big ? Math.min(8, 1 + T) : 2; for (var i = 0; i < n; i++) note(a, PENT[i], PENT[i], i * 0.075, Math.max(0.35, 0.85 - i * 0.04), v * (1 - i * 0.06), 'sine'); } catch (e) {}
  }
  // ---------- R262 rocket sounds: noise roar, retro hiss, touch-down thud, shockwave boom, ring twinkle (all WebAudio, no files) ----------
  var SND = [], NB = null;
  function nbuf(a) { if (!NB || NB.sampleRate !== a.sampleRate) { var n = Math.floor(a.sampleRate * 2); NB = a.createBuffer(1, n, a.sampleRate); var d = NB.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return NB; }
  function out(a) { if (!a.__r262o) { var g = a.createGain(); g.gain.value = 0.9; try { var c = a.createDynamicsCompressor(); g.connect(c); c.connect(a.destination); } catch (e) { g.connect(a.destination); } a.__r262o = g; } return a.__r262o; }
  function nz(a, t0, dur, f0, f1, q, vol, type, att) {   // filtered noise with a swept filter and a swell-and-fade level
    var sr = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain(), t = a.currentTime + t0; sr.buffer = nbuf(a); sr.loop = true; f.type = type || 'lowpass'; f.Q.value = q || 0.7;
    f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    att = att || 0.05; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + Math.min(att, dur * 0.5)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    sr.connect(f); f.connect(gn); gn.connect(out(a)); sr.start(t); sr.stop(t + dur + 0.05);
  }
  function tn(a, f0, f1, t0, dur, vol, type, att) {
    var o = a.createOscillator(), gn = a.createGain(), t = a.currentTime + t0; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    att = att || 0.04; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + Math.min(att, dur * 0.5)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(gn); gn.connect(out(a)); o.start(t); o.stop(t + dur + 0.05);
  }
  function sLaunch(a, T, tOrb, tLand, dLand) {   // ignition roar, thrust, crackle; engine rumble through the orbit; retro burn while landing
    nz(a, 0, 1.4, 160, 1500, 0.8, 0.11 + 0.008 * T, 'lowpass', 0.3); nz(a, 0.05, 0.9, 2600, 2600, 1.2, 0.025, 'bandpass', 0.1); tn(a, 46, 98, 0, 1.5, 0.09, 'triangle', 0.25);
    if (T >= 3) nz(a, 0.1, 1.2, 600, 2000, 0.9, 0.04, 'bandpass', 0.35);
    if (tLand > 1.2) nz(a, 0.9, Math.max(0.6, tLand - 0.9), 520, 400, 0.7, 0.04, 'lowpass', 0.5);
    nz(a, tLand, dLand + 0.2, 1700, 280, 0.9, 0.075, 'lowpass', 0.18); tn(a, 95, 55, tLand, dLand + 0.1, 0.045, 'triangle', 0.2);
  }
  function sThud(a, T) { tn(a, 112, 38, 0, 0.38, 0.3, 'sine', 0.006); nz(a, 0, 0.28, 950, 140, 0.8, 0.12, 'lowpass', 0.004); nz(a, 0.06, 0.8, 1300, 300, 0.8, 0.028, 'lowpass', 0.08); }
  function sBoom(a, T) {
    tn(a, 78, 26, 0, 1.2, 0.2, 'sine', 0.01); nz(a, 0, 1.4, 720, 85, 0.9, 0.14 + 0.01 * T, 'lowpass', 0.01); nz(a, 0.12, 1.0, 3200, 700, 1, 0.022, 'bandpass', 0.03);
    if (T >= 5) { tn(a, 62, 24, 0.3, 1.1, 0.12, 'sine', 0.02); nz(a, 0.3, 1.2, 520, 80, 0.9, 0.08, 'lowpass', 0.02); }
  }
  function sTwinkle(a, n) { var k = 4 + Math.min(5, n); for (var i = 0; i < k; i++) { var t = i * 0.07 + Math.random() * 0.06, f = 900 + Math.random() * 2400; nz(a, t, 0.07 + Math.random() * 0.06, f, f * 0.4, 1.2, 0.035, 'bandpass', 0.001); if (i % 3 === 0) tn(a, 150 + Math.random() * 60, 60, t, 0.12, 0.06, 'sine', 0.002); } }   // R294: falling debris (was high tones that read as a bell)
  function sWhoosh(a, v, d) { v = clamp(v, 0, 1); nz(a, 0, 0.5 + 0.5 * v, d === 'down' ? 1800 + 1800 * v : 500 + 900 * v, d === 'down' ? 500 + 900 * v : 1800 + 1800 * v, 0.9, 0.025 + 0.05 * v, 'bandpass', 0.12); }   // R272: a flick: airy sweep, louder and brighter the faster it is
  function sHit(a, T, hard) { var k = Math.min(8, T); tn(a, 140 - 9 * k, 34 - 1.5 * k, 0, 0.45 + 0.07 * k, 0.12 + 0.012 * k, 'sine', 0.006); nz(a, 0.02, 0.5 + 0.09 * k, 1100 - 60 * k, 110, 0.8, 0.05 + 0.006 * k, 'lowpass', 0.01); if (k >= 4) tn(a, 70 - 3 * k, 30, 0.05, 0.9, 0.08, 'sine', 0.02); if (hard) nz(a, 0.1, 0.9, 700, 90, 0.9, 0.06, 'lowpass', 0.02); if (k >= 3 && k <= 5) nz(a, 0, 0.14, 3800, 420, 0.9, 0.07, 'bandpass', 0.001); if (k >= 6) tn(a, 52 - k, 24, 0, 1.3, 0.15, 'sine', 0.02); }   // R293: T0-2 dull knock, T3-5 sharper crack, T6-8 deep boom   // R282: asteroid tier hit layer: deeper and fuller with the tier
  function sHum(a, v) { var m = 1 + 0.5 * Math.max(0, Math.min(1, v || 0)); tn(a, 62 * m, 58 * m, 0, 0.9, 0.035, 'sine', 0.15); tn(a, 93 * m, 90 * m, 0.05, 0.8, 0.012, 'sine', 0.15); }   // R293: the pitch rises with the speed
  function sClink(a, v) { var q = Math.max(0.25, Math.min(1, v == null ? 0.6 : v)), f = 130 + Math.random() * 50; tn(a, f, 50, 0, 0.18, 0.17 * q, 'sine', 0.002); nz(a, 0, 0.1, 3400, 420, 0.8, 0.075 * q, 'lowpass', 0.001); nz(a, 0.02, 0.22, 1500, 160, 0.7, 0.04 * q, 'lowpass', 0.005); if (q > 0.7) nz(a, 0.06, 0.12, 2200, 300, 0.9, 0.03 * q, 'bandpass', 0.001); }   // R286: a rock impact (thump + crack + debris), no bell
  function sRing(a, v) { var q = Math.max(0.3, Math.min(1, v || 0.7)); tn(a, 105, 55, 0, 0.26, 0.1 * q, 'sine', 0.004); nz(a, 0, 0.09, 1700, 260, 0.8, 0.035 * q, 'lowpass', 0.002); }   // R286: moonlet springs back = a dull knock (was a bell ring)
  function sChord(a, n) { var k = n >= 4 ? 4 : 3; for (var i = 0; i < k; i++) { tn(a, 95 - 8 * i, 38, i * 0.11, 0.5, 0.11, 'sine', 0.003); nz(a, i * 0.11, 0.32, 1500 - 150 * i, 180, 0.8, 0.07, 'lowpass', 0.003); } nz(a, 0.1, 0.9, 700, 90, 0.7, 0.05, 'lowpass', 0.1); }   // R294: a low rolling crash (was a tone chord)
  function sCrash(a, T) {   // R294: the crash into the moon, builds with the tier
    var k = Math.max(0, Math.min(8, T | 0)); nz(a, 0, 0.5 + 0.12 * k, 900, 90, 0.8, 0.1 + 0.01 * k, 'lowpass', 0.004); tn(a, 120 - 5 * k, 32, 0, 0.35 + 0.03 * k, 0.2 + 0.015 * k, 'sine', 0.004);
    for (var i = 0; i < 4 + k * 2; i++) nz(a, 0.18 + Math.random() * (0.5 + 0.1 * k), 0.05 + Math.random() * 0.06, 1000 + Math.random() * 2600, 300, 1.1, 0.03 + 0.002 * k, 'bandpass', 0.001);
    if (k >= 3) nz(a, 0.01, 0.2, 4200, 600, 1, 0.07, 'bandpass', 0.001);
    if (k >= 6) { tn(a, 46, 22, 0.02, 1.2, 0.2, 'sine', 0.01); nz(a, 0.05, 1.2, 500, 60, 0.7, 0.07, 'lowpass', 0.05); }
    if (k >= 8) { tn(a, 70, 28, 0.5, 0.6, 0.16, 'sine', 0.004); nz(a, 0.5, 0.35, 1200, 120, 0.8, 0.09, 'lowpass', 0.004); }
  }
  function play(kind, T, x, y, z, w) { SND.push({ k: kind, T: T }); if (SND.length > 80) SND.shift(); try { if (!sndOn()) return; var a = ac(); if (!a) return; if (kind === 'launch') sLaunch(a, T, x, y, z); else if (kind === 'thud') sThud(a, T); else if (kind === 'boom') sBoom(a, T); else if (kind === 'whoosh') sWhoosh(a, T, x); else if (kind === 'hit' || kind === 'hitx') sHit(a, T, kind === 'hitx'); else if (kind === 'hum') sHum(a, x); else if (kind === 'clink') sClink(a, T); else if (kind === 'ring') sRing(a, T); else if (kind === 'chord') sChord(a, T); else if (kind === 'ms') sMs(a, T); else if (kind === 'crash') sCrash(a, T); else if (kind === 'crackle') sCrackle(a); else sTwinkle(a, T); } catch (e) {} }
  function launchSnd(a) { play('launch', a.T, a.ps[2] / 1000, a.ps[3] / 1000, a.d.land / 1000); }
  function landSnd(T, shock) { play('thud', T); if (shock) play('boom', T); }
  function ringFx(a, g, n) {   // a new ring has formed: twinkle + glints along it
    play('twinkle', n); var i = n - 1, rgo = ringGeo(g, i), A = rgo.A, B = rgo.B, cp = Math.cos(rgo.phi), sp = Math.sin(rgo.phi);
    for (var j = 0; j < 16; j++) { var t = rnd(0, TAU), ex = A * Math.cos(t), ey = B * Math.sin(t); parts.push({ x: rgo.x + ex * cp - ey * sp, y: rgo.y + ex * sp + ey * cp, vx: rnd(-4, 4), vy: rnd(-4, 4), age: 0, life: rnd(550, 1000), s: rnd(1.4, 2.8), col: Math.random() < 0.5 ? a.P.t2 : [255, 255, 255], front: true, tw: 1 }); }
  }
  function ymd() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function bellOn(T) {   // first time each tier is reached today
    try {
      var st = {}; try { st = JSON.parse(localStorage.getItem('hub_r260_bell') || '{}') || {}; } catch (e) {} var td = ymd(); if (st.d === td && st.T >= T) return false;
      localStorage.setItem('hub_r260_bell', JSON.stringify({ d: td, T: T })); if (!sndOn()) return true; var a = ac(); if (!a) return true;
      return true;   // R262: the bell sound is gone (the ring twinkle replaces it); the once-a-tier marker stays
    } catch (e) { return false; }
  }
  function finaleOk(inf) {   // T5+ and the first goal entry in the last hour of the shift (or after it), once a day
    try {
      if (!inf || inf.T < 5) return false; var td = ymd(); if (localStorage.getItem('hub_r260_fin') === td) return false;
      var n = new Date(), m = n.getHours() * 60 + n.getMinutes(), end = timeToMin(state.shiftEnd); try { end = r227End(end); } catch (e) {}
      if (!(m >= end - 60)) return false; localStorage.setItem('hub_r260_fin', td); return true;
    } catch (e) { return false; }
  }

  // ---------- canvas ----------
  function ensure() {
    var ph = PH(), WW = ph ? P0 : W;
    if (ph) {   // R269: the canvas lives in the hub (full screen, over the header moon and the frame)
      if (!cvP) { cvP = P0.document.createElement('canvas'); cvP.id = 'r269Cv'; cvP.setAttribute('aria-hidden', 'true'); cvP.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:6;display:none'; P0.document.body.appendChild(cvP); }
      if (cv !== cvP) { if (cv) cv.style.display = 'none'; cv = cvP; cx = cv.getContext('2d'); }
    } else {
      if (!cvF) { cvF = D.createElement('canvas'); cvF.id = 'r258Cv'; cvF.setAttribute('aria-hidden', 'true'); D.body.appendChild(cvF); }
      if (cv !== cvF) { if (cv) cv.style.display = 'none'; cv = cvF; cx = cv.getContext('2d'); }
    }
    var w = WW.innerWidth, h = WW.innerHeight, r = Math.min(2, WW.devicePixelRatio || 1);
    if (w !== VW || h !== VH || r !== dpr) { VW = w; VH = h; dpr = r; cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    cv.style.display = 'block';
  }
  function moonGeo() {
    if (PH()) return phoneGeo();
    var r = wrap.getBoundingClientRect(), R = r.width * 0.31, x = r.left + r.width / 2, y = r.top + r.height / 2, vh = W.innerHeight;
    return { x: x, y: y, R: R, ok: !!wrap.offsetParent && r.width > 60 && r.height > 60 && y > R * 1.1 && y < vh - R * 0.8 && x > R && x < W.innerWidth - R };
  }
  // tilted ellipse around the moon: local (A cos, B sin) turned by PHI; sin > 0 = in front of the moon. sh 8 = figure-eight, ph = tilt override
  var PHI = -0.24;
  function orb(g, th, rs, sh, ph) {
    var A = g.R * 1.8 * rs, By = g.R * 0.62 * rs, Bf = g.R * 0.8 * rs;
    if (g.ph) { A = g.pA * (0.9 + 0.1 * Math.min(rs, 1.4)); By = g.pB * Math.min(rs, 1.2); Bf = By * 1.29; }   // R270 phone: wide path, behind the header moon and then over the screen
    var lx = A * Math.cos(th), ly = (sh === 8 ? Bf * Math.sin(2 * th) : By * Math.sin(th)), f = ph == null ? (g.ph ? 0 : PHI) : ph, c = Math.cos(f), s = Math.sin(f);
    return { x: g.x + lx * c - ly * s, y: g.y + lx * s + ly * c };
  }
  function orbTan(g, th, sh, ph, rs) {
    var e = 0.02, p1 = orb(g, th - e, rs || 1, sh, ph), p2 = orb(g, th + e, rs || 1, sh, ph), tx = p2.x - p1.x, ty = p2.y - p1.y, m = Math.hypot(tx, ty) || 1;
    return { x: tx / m, y: ty / m };
  }
  function tiltOf(a, thTot) { return a.sh === 'd' ? (PH() ? 0 : PHI) + 0.85 * Math.sin(Math.PI * clamp((thTot - a.th0) / (TAU * a.laps), 0, 1)) : PHI; }
  function cubic(p0, p1, p2, p3, t) { var u = 1 - t; return { x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y }; }
  function angOf(v) { return Math.atan2(v.x, -v.y); }   // nose-up = 0
  function angMix(a, b, k) { var d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; }

  // ---------- the rocket (same paths as the loading screen) ----------
  var PF = ['M9 52Q-4 62-8 84L9 72Z', 'M37 52Q50 62 54 84L37 72Z'].map(function (d) { return new Path2D(d); }), PN = new Path2D('M14 72h18l-3 9H17z'), PB = new Path2D('M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z'), PT = new Path2D('M23 1c5 6 9 14 11 23H12C14 15 18 7 23 1z');
  var PF = ['M9 52Q-4 62-8 84L9 72Z', 'M37 52Q50 62 54 84L37 72Z'].map(function (d) { return new Path2D(d); }), PN = new Path2D('M14 72h18l-3 9H17z'), PB = new Path2D('M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z'), PT = new Path2D('M23 1c5 6 9 14 11 23H12C14 15 18 7 23 1z');   // R263: the original rocket shape
  var SPR = {};
  function sprite(P) {   // the static rocket (body, fins, window) is painted once per palette, then only stamped
    var key = [P.t0, P.t1, P.t2, P.g2].join('|'); if (SPR[key]) return SPR[key];
    var S = 3, c = D.createElement('canvas'); c.width = 66 * S; c.height = 84 * S; var x = c.getContext('2d'); x.scale(S, S); x.translate(10, 0);
    function lift(c) { var m = Math.max(c[0], c[1], c[2]); return m >= 110 ? c : (m < 1 ? [110, 110, 110] : c.map(function (v) { return Math.round(v * 110 / m); })); }   // very dark picks (Black) keep a visible glow
    var c0 = P.t0, c1 = lift(P.t1), c2 = lift(P.t2), e2 = P.g2 || null, K = [0, 0, 0];   // R263 on-theme hull: dark tinted stone, borderless, soft glow, blind tracery
    var tL = mix(c1, K, 0.52), tM = mix(c1, K, 0.8), tR = mix(e2 || c1, K, 0.9);
    function soft(path, x0, x1) {
      var g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, rgbA(tL, 1)); g.addColorStop(0.35, rgbA(tM, 1)); g.addColorStop(1, rgbA(tR, 1));
      x.save(); x.shadowColor = rgbA(c1, 1); x.shadowBlur = 9; x.fillStyle = g; x.fill(path); x.restore(); x.fillStyle = g; x.fill(path);
    }
    function shade(d, a) { x.fillStyle = 'rgba(0,0,0,' + a + ')'; x.fill(new Path2D(d)); }
    function tone(d, a) { x.fillStyle = rgbA(c1, a); x.fill(new Path2D(d)); }
    PF.forEach(function (q, i) { soft(q, i ? 54 : -8, i ? 37 : 9); });
    shade('M-2.6 80V73Q-2.6 69 -0.4 67.4Q1.8 69 1.8 73V79Z', 0.5); shade('M44 80V73Q44 69 46.4 67.4Q48.6 69 48.6 73V79Z', 0.5);
    soft(PB, 8, 38);
    x.save(); x.clip(PB);
    var rm = x.createLinearGradient(8, 0, 17, 0); rm.addColorStop(0, rgbA(c2, 0.55)); rm.addColorStop(1, rgbA(c2, 0)); x.fillStyle = rm; x.fillRect(8, 0, 10, 74);
    x.fillStyle = rgbA(mix(c0, K, 0.15), 0.32); x.fill(PT);
    shade('M17.5 64V42Q17.5 28 23 21Q28.5 28 28.5 42V64Z', 0.45); tone('M19.6 64V43Q19.6 32 23 26Q26.4 32 26.4 43V64Z', 0.14);
    tone('M22.3 58V34h1.4v24z', 0.32); tone('M20.2 44h5.6v1.3h-5.6z', 0.3); tone('M8 59.5h30v3H8z', 0.38);
    for (var ar = 0; ar < 4; ar++) { var ax = 10.5 + ar * 7; shade('M' + ax + ' 72V68Q' + ax + ' 64.4 ' + (ax + 3) + ' 63Q' + (ax + 6) + ' 64.4 ' + (ax + 6) + ' 68V72Z', 0.5); }
    x.globalCompositeOperation = 'lighter'; var lg = x.createLinearGradient(0, 84, 0, 50); lg.addColorStop(0, rgbA(c1, 0.3)); lg.addColorStop(1, rgbA(c1, 0)); x.fillStyle = lg; x.fillRect(0, 50, 46, 34); x.restore();
    x.fillStyle = rgbA(mix(c0, K, 0.6), 1); x.fill(PN);
    x.save(); x.globalCompositeOperation = 'lighter'; var ng = x.createRadialGradient(23, 80, 0, 23, 80, 7); ng.addColorStop(0, rgbA(mix(c2, [255, 255, 255], 0.3), 0.8)); ng.addColorStop(0.45, rgbA(c2, 0.6)); ng.addColorStop(1, rgbA(c1, 0)); x.fillStyle = ng; x.beginPath(); x.arc(23, 80, 7, 0, TAU); x.fill(); x.restore();
    return (SPR[key] = c);
  }
  function rkSkin() { try { var h = window.parent && window.parent.hubR349; return h && h.rkSkin ? h.rkSkin() : null; } catch (e) { return null; } }   // R349: equipped rocket skin id (or null)
  var moonDir = null;
  function drawRocket(x, y, ang, H, flame, alpha, P, sx, sy, T, bank, age, touch) {
    T = T || 1; var SK = rkSkin(), k = H / 84, fl = H * (0.34 + 0.2 * flame) * (0.82 + Math.random() * 0.36) * (T >= 4 ? 1.75 : T >= 3 ? 1.5 : T >= 2 ? 1.25 : 1);
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.scale(k * (sx || 1), k * (sy || 1)); cx.translate(-23, -42); cx.globalAlpha = alpha;
    { var bh = cx.createRadialGradient(23, 42, 6, 23, 42, 62); bh.addColorStop(0, rgbA(P.t2, 0.2)); bh.addColorStop(1, rgbA(P.t1, 0)); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = bh; cx.fillRect(-40, -22, 126, 128); cx.globalCompositeOperation = 'source-over'; }   // R295: soft halo so the dark hull always reads against the black sky
    if (SK && flame > 0.03) { try { window.parent.hubR349.flame(cx, SK, Math.max(8, fl / k), performance.now() / 1000, { age: window.__r349age, c: P.t1, T: T }); } catch (e) {} }
    if (flame > 0.03 && !SK) {
      var L = fl / k, fg = cx.createLinearGradient(0, 72, 0, 72 + L); fg.addColorStop(0, 'rgba(255,255,255,.95)'); fg.addColorStop(0.3, rgbA(P.t2, 0.95)); fg.addColorStop(0.7, rgbA(P.t1, 0.55)); fg.addColorStop(1, rgbA(P.t1, 0));
      cx.globalCompositeOperation = 'lighter'; cx.fillStyle = fg; cx.beginPath(); cx.moveTo(14, 72); cx.quadraticCurveTo(23 + (Math.random() - 0.5) * 3, 72 + L * 1.15, 32, 72); cx.closePath(); cx.fill();
      [-1, 1].forEach(function (sg) { var Ls = L * (0.42 + Math.random() * 0.28), jt = (Math.random() - 0.5) * 3; cx.beginPath(); cx.moveTo(23 + sg * 2, 72); cx.quadraticCurveTo(23 + sg * 11, 72 + Ls * 0.7, 23 + sg * 7 + jt, 72 + Ls); cx.quadraticCurveTo(23 + sg * 4, 72 + Ls * 0.45, 23 + sg * 9, 72); cx.closePath(); cx.fill(); });   // R262 ember flame: centre tongue + two flickering licks
      var hg = cx.createRadialGradient(23, 74, 0, 23, 74, 34); hg.addColorStop(0, rgbA(P.t2, 0.35 * flame)); hg.addColorStop(1, rgbA(P.t1, 0)); cx.fillStyle = hg; cx.fillRect(-12, 40, 70, 70); cx.globalCompositeOperation = 'source-over';
    }
    if (SK) { try { window.parent.hubR349.hull(cx, SK, performance.now() / 1000, { c: P.t1, fl: flame, bank:bank, age:age, fin:touch?1:undefined, T:T, lvx:moonDir&&moonDir[0], lvy:moonDir&&-moonDir[1] });   /* R384: flame fades at flight end = items fold back */ } catch (e) { cx.drawImage(sprite(P), -10, 0, 66, 84); } } else cx.drawImage(sprite(P), -10, 0, 66, 84);
    if (T >= 2 && flame > 0.03 && !SK) { cx.globalCompositeOperation = 'lighter'; var cg = cx.createRadialGradient(23, 74, 0, 23, 74, 10); cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = cg; cx.fillRect(13, 64, 20, 20);   // R292: T2 hot core
      if (T >= 3) [-1, 1].forEach(function (sg) { var sl = 9 + 6 * Math.random(); cx.strokeStyle = rgbA(P.t2, 0.85); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(23 + sg * 11, 58); cx.lineTo(23 + sg * (11 + sl), 62); cx.stroke(); }); cx.globalCompositeOperation = 'source-over'; }   // R292: T3 side jets
    if (!SK) { cx.strokeStyle = 'rgba(255,255,255,' + (0.18 + 0.04 * T) + ')'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(14, 66); cx.quadraticCurveTo(10, 30, 23, 1); cx.quadraticCurveTo(36, 30, 32, 66); cx.stroke(); }   // R295 11: thin rim light on the hull
    if (T >= 3) {   // two booster pods
      [-1, 1].forEach(function (sg) {
        var bx = 23 + sg * 23;   // R263 pod: dark tinted stone, soft glow, no outline
        var PL = (function (c) { var m = Math.max(c[0], c[1], c[2]); return m >= 110 ? c : (m < 1 ? [110, 110, 110] : c.map(function (v) { return Math.round(v * 110 / m); })); })(P.t1);
        cx.save(); cx.shadowColor = rgbA(PL, 0.9); cx.shadowBlur = 8; var pg = cx.createLinearGradient(bx - 4, 0, bx + 4, 0); pg.addColorStop(0, rgbA(mix(PL, [0, 0, 0], 0.52), 1)); pg.addColorStop(1, rgbA(mix(P.g2 || PL, [0, 0, 0], 0.85), 1)); cx.fillStyle = pg;
        cx.beginPath(); cx.moveTo(bx - 4, 68); cx.lineTo(bx - 4, 46); cx.quadraticCurveTo(bx, 32, bx + 4, 46); cx.lineTo(bx + 4, 68); cx.closePath(); cx.fill(); cx.restore();
        cx.fillStyle = rgbA(P.t1, 0.28); cx.fillRect(bx - 4, 56, 8, 3);
        if (flame > 0.03) { var bl = 14 + 10 * flame * (0.8 + Math.random() * 0.4), bg = cx.createLinearGradient(0, 68, 0, 68 + bl); bg.addColorStop(0, 'rgba(255,255,255,.9)'); bg.addColorStop(0.4, rgbA(P.t2, 0.8)); bg.addColorStop(1, rgbA(P.t1, 0)); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = bg; cx.beginPath(); cx.moveTo(bx - 3, 68); cx.quadraticCurveTo(bx, 68 + bl * 1.2, bx + 3, 68); cx.closePath(); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
      });
    }
    if (T >= 4) {   // two soft flying arches from the pods to the body (fills, no outline)
      cx.save(); cx.fillStyle = rgbA(P.t1, 0.3); cx.shadowColor = rgbA(P.t1, 0.6); cx.shadowBlur = 3;
      [[0, 1], [46, -1]].forEach(function (q) { var bx = q[0], sg = q[1]; cx.beginPath(); cx.moveTo(bx + sg * 4, 64); cx.quadraticCurveTo(bx + sg * 8, 52, bx + sg * 12, 58); cx.lineTo(bx + sg * 12, 61); cx.quadraticCurveTo(bx + sg * 8, 56, bx + sg * 4, 68); cx.closePath(); cx.fill(); });
      cx.restore();
    }
    cx.restore();
  }

  // ---------- sky: streaming stars around the moon, a slight turn of the whole sky, shooting stars ----------
  function mkStars(g) { stars = []; var dg = Math.hypot(VW, VH); for (var i = 0; i < 60; i++) { var z = Math.random(); stars.push({ a: rnd(0, TAU), r: g.R * 1.25 + Math.sqrt(Math.random()) * dg * 0.6, z: z, s: 0.5 + z * 1.1 }); } }
  var sky = D.querySelector('.ns-sky'), skyA = null;
  function skyTurn(on, ms, deg) {
    try {
      sky = sky || D.querySelector('.ns-sky'); if (!sky || !sky.animate) return;
      if (skyA) { try { skyA.cancel(); } catch (e) {} skyA = null; }
      if (!on) return;
      var a = sky.getBoundingClientRect(), g = moonGeo(); sky.style.transformOrigin = (g.x - a.left).toFixed(0) + 'px ' + (g.y - a.top).toFixed(0) + 'px';
      var sc = 1 + Math.min(0.16, deg * 0.04);
      skyA = sky.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(' + deg + 'deg) scale(' + sc + ')', offset: 0.35 }, { transform: 'rotate(' + deg + 'deg) scale(' + sc + ')', offset: 0.7 }, { transform: 'rotate(0deg) scale(1)' }], { duration: ms, easing: 'ease-in-out' });
      skyA.onfinish = function () { skyA = null; };
    } catch (e) {}
  }
  function shoot(n) {
    sky = sky || D.querySelector('.ns-sky'); if (!sky || !sky.animate || !sky.offsetParent || D.hidden || still()) return;
    var w = sky.clientWidth, h = sky.clientHeight; if (w < 120 || h < 60) return;
    for (var i = 0; i < (n || 1); i++) (function (i) {
      setTimeout(function () {
        var b = D.createElement('i'); b.className = 'r258ss'; var a = rnd(0.25, 0.7) * (Math.random() < 0.5 ? 1 : -1), dirx = a > 0 ? 1 : -1, ang = dirx > 0 ? a : Math.PI + a, dist = rnd(0.22, 0.4) * w, len = rnd(80, 130);
        b.style.cssText = 'left:' + rnd(8, 92).toFixed(1) + '%;top:' + rnd(3, 50).toFixed(1) + '%;width:' + len.toFixed(0) + 'px';
        sky.appendChild(b);
        var an = b.animate([{ transform: 'translate(0,0) rotate(' + ang + 'rad)', opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 0.9, offset: 0.7 }, { transform: 'translate(' + (Math.cos(ang) * dist).toFixed(0) + 'px,' + (Math.sin(ang) * dist).toFixed(0) + 'px) rotate(' + ang + 'rad)', opacity: 0 }], { duration: rnd(850, 1300), easing: 'cubic-bezier(.3,.1,.5,1)' });
        an.onfinish = function () { b.remove(); };
      }, i * rnd(260, 520));
    })(i);
  }
  (function loop() { setTimeout(function () { try { shoot(Math.random() < 0.2 ? 2 : 1); } catch (e) {} loop(); }, rnd(5000, 11000)); })();
  setTimeout(function () { try { shoot(1); } catch (e) {} }, 1800);

  // ---------- hide the real bar while its rocket is away ----------
  function hideBar(hk, on) {
    if (!hideSt) { hideSt = D.createElement('style'); hideSt.id = 'r258Hide'; D.head.appendChild(hideSt); }
    hid[hk] = Math.max(0, (hid[hk] || 0) + (on ? 1 : -1));
    var ks = Object.keys(hid).filter(function (h) { return hid[h] > 0; });
    hideSt.textContent = ks.length ? ks.map(function (h) { return '#r215Chart .r215-bar[data-hk="' + h + '"] .r215-stk'; }).join(',') + '{opacity:0!important;transition:none!important}' : '';
  }
  function rel(a) { if (a.hid) { a.hid = false; hideBar(a.hk, false); } }

  // ---------- start ----------
  function findBar(hk) {
    var s = D.querySelector('#r215Chart .r215-bar[data-hk="' + hk + '"] .r215-stk'); if (!s) return null;
    var r = s.getBoundingClientRect(); if (!r.width || !r.height || !s.offsetParent) return null;
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }
  function spawnEsc(m, bar) {   // the bars of earlier goal hours fly along as small rockets, then go home
    var goal = getGoal(), ks = [], want = Math.min(6, m.T - 2), RS = [1.22, 0.8, 1.4, 0.7, 1.55, 0.6], n = 0;
    try { ks = Object.keys(state.hours).filter(function (k) { return k !== m.hk && count(k) >= goal; }).sort().reverse(); } catch (e) {}
    for (var i = 0; i < ks.length && n < want; i++) {
      var b = findBar(ks[i]); if (!b) continue;
      var e = { esc: true, kind: 'esc', hk: ks[i], bar: b, from: { x: b.x + b.w / 2, y: b.y + b.h / 2 }, P: m.P, T: 1, inf: null, tb: null, landed: true, touched: false, laps: m.laps, dir: 1, rs: RS[n], th0: m.th0 + TAU * (n + 1) / (want + 1), ps: [], parts: 0, t0: m.t0, H: m.H * 0.5 };
      e.d = { morph: 460, launch: 950, orbit: m.laps * 1500, ret: 1000, fade: 260 };
      var c = 0; ['morph', 'launch', 'orbit', 'ret', 'fade'].forEach(function (k) { e.ps.push(c); c += e.d[k]; }); e.total = c;
      hideBar(e.hk, true); e.hid = true; acts.push(e); n++;
      (function (e) { setTimeout(function () { if (acts.indexOf(e) >= 0) finish(e); }, e.total + 2500); })(e);
    }
    return n;
  }
  function dayInfoEl() { try { return W.__r300.dayInfo(todayKey()).el | 0; } catch (e) { return 0; } }
  function go(o) {
    if (mets.length) abortMets();
    var g = moonGeo(); if (acts.filter(function (x) { return !x.esc; }).length >= 3) return false; revN = 0;
    var kind = 'entry', hk = null, inf = null, fin = false;
    try { var la = typeof lastAddedEntry !== 'undefined' ? lastAddedEntry : null; if (la && la.hk && getGoal() > 0 && count(la.hk) >= getGoal()) { kind = 'goal'; hk = la.hk; inf = tierOf(count(hk), getGoal(), ghCount()); fin = finaleOk(inf); }
      else if (la && la.hk && la.sk === 'tickets' && tkHit(la.hk)) { var tn = ((state.hours[la.hk] || {}).tickets || []).length; kind = 'goal'; hk = la.hk; inf = tierOf(Math.max(1, tn), 1, ghCount()); fin = finaleOk(inf); } } catch (e) {}
    try { var q6 = W.__r266Tier; if (q6) { W.__r266Tier = null; kind = 'goal'; hk = q6.hk; inf = { over: 0, gh: q6.tier, T: Math.max(1, Math.min(8, q6.tier)), hit: true, shock: true }; fin = finaleOk(inf); } } catch (e) {}   // R266: a finished ticket = one tier per ticket of the day
    var begin = function (bar) {
      var g2 = moonGeo(); if (!g2.ok) { o.onLand && o.onLand(null); return; }
      var from = bar ? { x: bar.x + bar.w / 2, y: bar.y + bar.h / 2 } : o.from, full = kind === 'goal' && (inf.hit || inf.shock), lp = 1;
      if (kind === 'goal') { lp = inf.hit ? (inf.T >= 7 ? 5 : inf.T >= 4 ? 4 : 3) : 2; if (fin) lp += 2; }
      var a = { twin: !!o.twin, kind: kind, hk: bar ? hk : null, bar: bar, from: from, P: o.pal || pal(), col: o.col, onLand: o.onLand, landed: false, t0: performance.now(), laps: lp, dir: 1, inf: inf, T: inf ? inf.T : 1, fin: fin, sh: full ? (inf.T >= 5 ? 'd' : inf.T >= 4 ? 8 : null) : null, tb: kind === 'goal' ? new Float32Array(NB * 3) : null, lastBin: -1, touched: false, th0: from.x >= g2.x ? 0.25 * Math.PI : 0.9 * Math.PI, ps: [], parts: 0 };
      a.H = clamp(g2.R * 0.7 * (a.T >= 8 ? 1.25 : a.T >= 5 ? 1.18 : 1), 34, 86);
      var dm = bar ? 460 : 0; a.d = { morph: dm, launch: 950, orbit: a.laps * 1500, land: 1050, desc: 520, hold: 650, fade: 320 };
      var c = 0; ['morph', 'launch', 'orbit', 'land', 'desc', 'hold', 'fade'].forEach(function (k) { a.ps.push(c); c += a.d[k]; }); a.total = c;
      if (bar) { hideBar(hk, true); a.hid = true; }
      ensure(); mkStars(g2); acts.push(a);
      var ne = 0; if (kind === 'goal' && bar && full && a.T >= 3) ne = spawnEsc(a, bar);
      try { if (o.snd) o.snd(); } catch (e) {} tierLaunch(a, g2);
      if (!o.twin && kind !== 'goal' && !PH()) { try { if (dayInfoEl() >= 1) setTimeout(function () { go({ twin: true, from: o.from, pal: o.pal, col: o.col }); }, 320); } catch (e) {} }   // R429 (E1): Elite day = a twin rocket
      if (kind === 'goal') { a.trEnd = a.t0 + a.ps[5] + 2300; trails.push(a); launchSnd(a); LOG.push({ hk: hk, over: inf.over, gh: inf.gh, T: inf.T, hit: inf.hit, shock: inf.shock, laps: a.laps, sh: a.sh, esc: ne, fin: fin }); if (LOG.length > 60) LOG.shift(); }
      skyTurn(true, a.total, kind === 'goal' ? 4 + (inf.hit ? 0.6 * (inf.T - 1) : 0) : 2.2); if (kind === 'goal') shoot(fin ? 8 : Math.min(8, inf.hit ? 1 + inf.T : 2));
      setTimeout(function () { if (!a.landed) land(a, null); if (acts.indexOf(a) >= 0) finish(a); }, a.total + 2500);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    var kick = function () {
      if (kind === 'goal') {   // the chart redraws a moment after the entry: wait for the bar (max ~0.7 s), else fly from the button
        var tries = 0; (function look() { var b = findBar(hk); if (b || tries++ > 9) begin(b); else setTimeout(look, 70); })();
      } else begin(null);
    };
    if (!g.ok) {   // moon scrolled out of view: a goal show brings the page up to it first, anything else keeps the old flight
      if (kind === 'goal' && revealable()) { reveal(function (ok) { if (ok) kick(); else if (o.onLand) o.onLand(null); }); return true; }
      return false;
    }
    kick(); return true;
  }
  var revN = 0, revT = 0;
  function blurIn() { try { var e = D.activeElement; if (e && e !== D.body && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) e.blur(); } catch (x) {} }   // the typing helper (script-20) scrolls the focused box back into view for ~0.7 s after focus: let go of it so the page stays at the moon
  function revealable() { try { var r = wrap.getBoundingClientRect(); return !!wrap.offsetParent && r.width > 60 && r.height > 60; } catch (e) { return false; } }
  function reveal(cb) {   // smooth scroll the moon to the middle; the page's own scrolling can cancel it, so ask again until the moon stays in view
    try { wrap.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
    var calls = 0, lc = performance.now();
    var t0 = performance.now(), ly = null, st = 0;
    (function wait() {
      var g = moonGeo(), r = wrap.getBoundingClientRect(); blurIn();
      if (!g.ok && calls < 6 && performance.now() - lc > 350) { calls++; lc = performance.now(); try { wrap.scrollIntoView({ block: 'center' }); } catch (e) {} }
      if (g.ok && ly !== null && Math.abs(r.top - ly) < 1) { if (++st >= 3) return setTimeout(function () { cb(true); }, 120); } else st = 0;
      ly = r.top; if (performance.now() - t0 > 2200) return cb(g.ok);
      setTimeout(wait, 90);
    })();
  }
  function land(a, at) { if (a.landed) return; a.landed = true; try { a.onLand && a.onLand(at); } catch (e) {} }
  function finish(a) { var i = acts.indexOf(a); if (i >= 0) acts.splice(i, 1); rel(a); }

  // ---------- one actor at time t: position, heading, size, flame, alpha, in front of the moon? ----------
  function pose(a, g, now) {
    if (a.esc) return poseEsc(a, g, now);
    var t = now - a.t0, ps = a.ps, d = a.d, H = a.H, r = { x: a.from.x, y: a.from.y, ang: 0, sc: 1, flame: 0, al: 1, front: true, pill: 0, spd: 0 };
    var P0 = a.from, E = orb(g, a.th0, 1, a.sh, PHI), tg0 = orbTan(g, a.th0, a.sh, PHI, 1);
    if (t < ps[1]) {   // bar -> rocket
      var u = sm(t / Math.max(1, d.morph)); r.pill = 1 - u; r.sc = 0.4 + 0.6 * u; r.al = u; r.ang = 0; r.flame = 0; r.y = P0.y - (a.bar ? a.bar.h / 2 - H * 0.5 : 0) * (1 - u) - 4 * u; return r;
    }
    if (t < ps[2]) {   // lift off, swing in to the orbit
      var u2 = clamp((t - ps[1]) / d.launch, 0, 1), dist = Math.hypot(E.x - P0.x, E.y - P0.y), S = { x: P0.x, y: P0.y - (a.bar ? H * 0.2 : 0) };
      var c1 = { x: S.x + (E.x - S.x) * 0.12, y: S.y - Math.max(60, dist * 0.45) }, c2 = { x: E.x - tg0.x * dist * 0.45, y: E.y - tg0.y * dist * 0.45 };
      var e = u2 * u2 * (3 - 2 * u2) * 0.55 + u2 * 0.45, p = cubic(S, c1, c2, E, e), p2 = cubic(S, c1, c2, E, Math.min(1, e + 0.01)), v = { x: p2.x - p.x, y: p2.y - p.y };
      r.x = p.x; r.y = p.y; r.ang = angOf(v); r.flame = 1; r.sc = 1; r.front = true; r.spd = 0.4 + 0.6 * u2; return r;
    }
    if (t < ps[3]) {   // laps
      var u3 = clamp((t - ps[2]) / d.orbit, 0, 1), ee = 0.3 * sm(u3) + 0.7 * u3, th = a.th0 + a.dir * TAU * a.laps * ee, rs = 1 - 0.07 * u3, ph = tiltOf(a, th), pp = orb(g, th, rs, a.sh, ph), tt = orbTan(g, th, a.sh, ph, rs);
      r.x = pp.x; r.y = pp.y; r.ang = angOf({ x: tt.x * a.dir, y: tt.y * a.dir }); r.flame = 1; var sn = Math.sin(th); r.sc = 1 + 0.15 * sn; r.front = sn >= 0; r.al = r.front ? 1 : 0.9; r.spd = 1; a.thEnd = th; a.rsEnd = rs; a.phEnd = ph; if (a.tb) markBin(a, th, rs, now, ph); return r;
    }
    var thE = a.thEnd == null ? a.th0 + a.dir * TAU * a.laps : a.thEnd, PE = orb(g, thE, a.rsEnd || 0.93, a.sh, a.phEnd == null ? PHI : a.phEnd), tE = orbTan(g, thE, a.sh, a.phEnd == null ? PHI : a.phEnd, a.rsEnd || 0.93), HV = { x: g.x, y: g.y - g.R - H * 0.82 };
    if (t < ps[4]) {   // swing up over the moon and hover above its top
      var u4 = clamp((t - ps[3]) / d.land, 0, 1), L = Math.hypot(HV.x - PE.x, HV.y - PE.y) * 0.5, q = cubic(PE, { x: PE.x + tE.x * a.dir * L, y: PE.y + tE.y * a.dir * L }, { x: HV.x + (PE.x < g.x ? -1 : 1) * H * 0.3, y: HV.y - H * 0.9 }, HV, sm(u4)), q2 = cubic(PE, { x: PE.x + tE.x * a.dir * L, y: PE.y + tE.y * a.dir * L }, { x: HV.x + (PE.x < g.x ? -1 : 1) * H * 0.3, y: HV.y - H * 0.9 }, HV, Math.min(1, sm(u4) + 0.01));
      var aH = angOf({ x: q2.x - q.x, y: q2.y - q.y }); r.x = q.x; r.y = q.y; r.ang = angMix(aH, 0, sm((u4 - 0.45) / 0.55)); r.flame = 1; r.sc = 1 + 0.15 * Math.sin(thE) * (1 - u4); r.front = !(u4 < 0.25 && Math.sin(thE) < 0); r.spd = 0.8 * (1 - u4) + 0.1; return r;
    }
    var FY = g.y - g.R * 0.99 - H * 0.4;   // standing on the moon
    if (t < ps[5]) {   // descend, touch down
      var u5 = clamp((t - ps[4]) / d.desc, 0, 1), bob = Math.sin(u5 * Math.PI * 2) * 2 * (1 - u5);
      r.x = g.x; r.y = HV.y + (FY - HV.y) * io(u5) + bob; r.ang = 0; r.flame = 1 - sm(u5) * 0.85; r.spd = 0; if (u5 >= 0.97) r.touch = true; return r;
    }
    var u6 = clamp((t - ps[5]) / d.hold, 0, 1); r.x = g.x; r.y = FY; r.ang = 0; r.flame = 0; r.touch = true; r.sq = u6 < 0.25 ? (0.9 + 0.1 * sm(u6 / 0.25)) : 1; r.hop = u6 < 0.3 ? Math.sin(u6 / 0.3 * Math.PI) * 3 : 0;
    r.y -= r.hop || 0; r.landedT = u6; if (t >= ps[6]) { r.al = 1 - clamp((t - ps[6]) / d.fade, 0, 1); }
    return r;
  }

  // ---------- R260: escort rocket (a bar of an earlier goal hour): morph, launch, own orbit, fly home ----------
  function poseEsc(a, g, now) {
    var t = now - a.t0, ps = a.ps, d = a.d, H = a.H, r = { x: a.from.x, y: a.from.y, ang: 0, sc: 1, flame: 0, al: 1, front: true, pill: 0, spd: 0 }, P0 = a.from, E = orb(g, a.th0, a.rs), tg0 = orbTan(g, a.th0, null, null, a.rs);
    if (t < ps[1]) { var u = sm(t / Math.max(1, d.morph)); r.pill = 1 - u; r.sc = 0.4 + 0.6 * u; r.al = u; r.y = P0.y - (a.bar ? a.bar.h / 2 - H * 0.5 : 0) * (1 - u) - 4 * u; return r; }
    if (t < ps[2]) {
      var u2 = clamp((t - ps[1]) / d.launch, 0, 1), dist = Math.hypot(E.x - P0.x, E.y - P0.y), S = { x: P0.x, y: P0.y - H * 0.2 };
      var c1 = { x: S.x + (E.x - S.x) * 0.12, y: S.y - Math.max(50, dist * 0.45) }, c2 = { x: E.x - tg0.x * dist * 0.45, y: E.y - tg0.y * dist * 0.45 }, e = u2 * u2 * (3 - 2 * u2) * 0.55 + u2 * 0.45, p = cubic(S, c1, c2, E, e), p2 = cubic(S, c1, c2, E, Math.min(1, e + 0.01));
      r.x = p.x; r.y = p.y; r.ang = angOf({ x: p2.x - p.x, y: p2.y - p.y }); r.flame = 1; r.spd = 0.3 + 0.5 * u2; return r;
    }
    if (t < ps[3]) {
      var u3 = clamp((t - ps[2]) / d.orbit, 0, 1), ee = 0.3 * sm(u3) + 0.7 * u3, th = a.th0 + TAU * a.laps * ee, pp = orb(g, th, a.rs), tt = orbTan(g, th, null, null, a.rs), sn = Math.sin(th);
      r.x = pp.x; r.y = pp.y; r.ang = angOf(tt); r.flame = 1; r.sc = 1 + 0.15 * sn; r.front = sn >= 0; r.al = r.front ? 1 : 0.9; r.spd = 0.6; a.thEnd = th; return r;
    }
    var tg = a.bar2 || a.bar, TC = { x: tg.x + tg.w / 2, y: tg.y + tg.h / 2 }, thE = a.thEnd == null ? a.th0 + TAU * a.laps : a.thEnd, PE = orb(g, thE, a.rs), tE = orbTan(g, thE, null, null, a.rs), L = Math.hypot(TC.x - PE.x, TC.y - PE.y) * 0.45;
    if (t < ps[4]) {
      var u4 = clamp((t - ps[3]) / d.ret, 0, 1), k4 = sm(u4), c3 = { x: PE.x + tE.x * L, y: PE.y + tE.y * L }, c4 = { x: TC.x, y: TC.y - Math.max(40, L) }, q = cubic(PE, c3, c4, TC, k4), q2 = cubic(PE, c3, c4, TC, Math.min(1, k4 + 0.01));
      r.x = q.x; r.y = q.y; r.ang = angOf({ x: q2.x - q.x, y: q2.y - q.y }); r.flame = 1 - 0.7 * u4; r.sc = 1 - 0.55 * k4; r.spd = 0.4 * (1 - u4); return r;
    }
    r.x = TC.x; r.y = TC.y; r.ang = 0; r.sc = 0.45; r.flame = 0; r.al = 1 - clamp((t - ps[4]) / d.fade, 0, 1); r.arr = true; return r;
  }

  // ---------- R259: light trail ring, bar slot glow, shockwave + star wave, bloom ----------
  function markBin(a, th, rs, now, ph) {
    var b = Math.floor((((th % TAU) + TAU) % TAU) / TAU * NB), s = a.lastBin < 0 ? (b + NB - 1) % NB : a.lastBin, n = 0;
    while (s !== b && n++ < NB) { s = (s + 1) % NB; a.tb[s * 3] = now; a.tb[s * 3 + 1] = rs; a.tb[s * 3 + 2] = ph; } a.lastBin = b;
  }
  function trailFade(a, now) { var f = a.t0 + a.ps[5]; return now <= f ? 1 : 1 - clamp((now - f) / 2300, 0, 1); }
  function drawTrail(a, g, now, front) {
    var fd = trailFade(a, now); if (fd <= 0) return; var P = a.P, T = a.T, lw = clamp(g.R / 75, 0.9, 2.3) * (1 + 0.12 * (T - 1)), fl = Math.min(0.46, 0.2 + 0.05 * T), tb = a.tb, st = TAU / NB;
    cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'butt';
    for (var b = 0; b < NB; b++) {
      var tv = tb[b * 3]; if (!tv) continue; var th = (b + 0.5) * st; if ((Math.sin(th) >= 0) !== front) continue;
      var rs = tb[b * 3 + 1], ph = tb[b * 3 + 2], p1 = orb(g, th - st * 0.5, rs, a.sh, ph), p2 = orb(g, th + st * 0.5, rs, a.sh, ph), fr = Math.exp(-(now - tv) / 650), al = fd * (fl + (0.85 - fl) * fr);
      var c = P.g2 ? mix(P.t2, P.g2, 0.5 + 0.5 * Math.cos(th)) : P.t2; c = mix(c, [255, 255, 255], 0.12 + 0.5 * fr);
      cx.strokeStyle = rgbA(c, (al * 0.2).toFixed(3)); cx.lineWidth = lw * 5; cx.beginPath(); cx.moveTo(p1.x, p1.y); cx.lineTo(p2.x, p2.y); cx.stroke();
      cx.strokeStyle = rgbA(c, al.toFixed(3)); cx.lineWidth = lw * (0.9 + 0.8 * fr); cx.beginPath(); cx.moveTo(p1.x, p1.y); cx.lineTo(p2.x, p2.y); cx.stroke();
      if (T >= 3) { var q1 = orb(g, th - st * 0.5, rs * 0.9, a.sh, ph), q2 = orb(g, th + st * 0.5, rs * 0.9, a.sh, ph), fr2 = Math.exp(-(now - tv + 140) / 650); cx.strokeStyle = rgbA(mix(c, [255, 255, 255], 0.7), (fd * (0.16 + 0.7 * fr2)).toFixed(3)); cx.lineWidth = lw * 0.7; cx.beginPath(); cx.moveTo(q1.x, q1.y); cx.lineTo(q2.x, q2.y); cx.stroke(); }
    }
    cx.globalCompositeOperation = 'source-over';
  }
  function slotGlow(a, now) {   // the bar's place keeps a soft pulse while its rocket is away
    var t = now - a.t0; if (!a.hk || a.touched || !a.bar || t < a.ps[1] - 100) return;
    if (now - (a.bt || 0) > 250) { a.bt = now; var nb = findBar(a.hk); if (nb) a.bar2 = nb; }
    var b = a.bar2 || a.bar, k = 0.5 + 0.5 * Math.sin(now / 230), al = Math.min(1, (t - a.ps[1] + 100) / 300) * (0.2 + 0.12 * k);
    cx.save(); cx.globalCompositeOperation = 'lighter'; var gr = cx.createLinearGradient(0, b.y, 0, b.y + b.h); gr.addColorStop(0, rgbA(a.P.t2, al.toFixed(3))); gr.addColorStop(1, rgbA(a.P.t1, (al * 0.5).toFixed(3)));
    cx.fillStyle = gr; cx.fillRect(b.x, b.y, b.w, b.h); cx.strokeStyle = rgbA(a.P.t2, Math.min(1, al * 2.2).toFixed(3)); cx.lineWidth = 1; cx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); cx.restore();
  }
  function pulseBar(hk) {
    try { var s = D.querySelector('#r215Chart .r215-bar[data-hk="' + hk + '"] .r215-stk'); if (s && s.animate) s.animate([{ filter: 'brightness(2.6) saturate(1.4)' }, { filter: 'brightness(1) saturate(1)' }], { duration: 900, easing: 'ease-out' }); } catch (e) {}
  }
  function readStars() {
    skyStars = []; try {
      sky = sky || D.querySelector('.ns-sky'); if (!sky) return; var els = sky.children;
      for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.className === 'r258ss') continue; var r = e.getBoundingClientRect(); if (r.width > 0 && r.width < 12 && r.right > 0 && r.left < VW && r.bottom > 0 && r.top < VH) skyStars.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.max(1, r.width) }); }
    } catch (e) {}
  }
  function addWaves(a, g, now) {
    var T = a.T, n = 1 + (T >= 2 ? 1 : 0) + (T >= 4 ? 1 : 0) + (T >= 6 ? 1 : 0) + (a.fin ? 1 : 0); readStars();
    for (var i = 0; i < n; i++) waves.push({ t0: now + i * 230, P: a.P, T: T });
    if (T >= 4) {
      blooms.push({ t0: now, dur: 1100, a: 0.16, R: 3.6, pulse: 0, P: a.P });
      blooms.push({ t0: now, dur: 1400, a: 0.5, wash: 1, P: a.P, c: a.P.g2 ? a.P.g2 : mix(a.P.t2, [255, 255, 255], 0.6) });   // two colours: the second colour; one colour: a white-hot tint of it
      addConstel(a, g, now, T >= 5 ? 'rocket' : 'star');
    }
    if (T >= 5) {
      blooms.push({ t0: now + 200, dur: 2800, a: 0.2, R: 2.1, pulse: 1, P: a.P });
      for (var j = 0; j < 36; j++) { var an = rnd(0, TAU), sp = rnd(70, 170); parts.push({ x: g.x, y: g.y - g.R * 0.96, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, age: 0, life: rnd(700, 1200), s: rnd(1, 2.4) * (a.H / 50), col: Math.random() < 0.6 ? a.P.t2 : [255, 255, 255], front: true }); }
      addComet(a, now);
    }
    if (a.fin) { blooms.push({ t0: now, dur: 1800, a: 0.3, R: 4.6, pulse: 0, P: a.P }); addConstel(a, g, now + 2300, T >= 5 && T % 2 ? 'star' : 'rocket'); addComet(a, now + 900); }
    LOG.push({ wave: n, T: T, stars: skyStars.length, cons: T >= 4, comet: T >= 5, wash: T >= 4, fin: !!a.fin });
  }
  // ---------- R260: constellation, comet, counter burst, moon rings ----------
  var STAR = [0, 1, 2, 3, 4].map(function (k) { var an = -Math.PI / 2 + k * 4 * Math.PI / 5; return [Math.cos(an), Math.sin(an)]; });
  var RKT = [[0, -1], [0.26, -0.4], [0.26, 0.5], [0.6, 0.9], [0.26, 0.78], [0.12, 0.95], [-0.12, 0.95], [-0.26, 0.78], [-0.6, 0.9], [-0.26, 0.5], [-0.26, -0.4]];
  function addConstel(a, g, now, kind) {
    var pts = kind === 'star' ? STAR : RKT, Rr = g.R * 1.9, yk = kind === 'star' ? 1 : 1.1;
    cons.push({ t0: now + 300, P: a.P, items: pts.map(function (q) { var tx = g.x + q[0] * Rr, ty = g.y + q[1] * Rr * yk, an = rnd(0, TAU), ds = rnd(120, 300); return { x0: tx + Math.cos(an) * ds, y0: ty + Math.sin(an) * ds, x1: tx, y1: ty }; }) });
  }
  function drawCons(now) {
    for (var j = cons.length - 1; j >= 0; j--) {
      var c = cons[j], t = now - c.t0; if (t < 0) continue; if (t > 2300) { cons.splice(j, 1); continue; }
      var gk = clamp(t / 600, 0, 1), ge = 1 - Math.pow(1 - gk, 3), fade = t > 1700 ? 1 - (t - 1700) / 600 : 1, n = c.items.length, pr = clamp((t - 600) / 700, 0, 1) * n, col = mix(c.P.t2, [255, 255, 255], 0.5);
      cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineWidth = 1.2; cx.lineCap = 'round';
      var pos = c.items.map(function (q) { return { x: q.x0 + (q.x1 - q.x0) * ge, y: q.y0 + (q.y1 - q.y0) * ge }; });
      for (var i = 0; i < n; i++) { var seg = clamp(pr - i, 0, 1); if (seg <= 0) break; var p1 = pos[i], p2 = pos[(i + 1) % n]; cx.strokeStyle = rgbA(col, (0.55 * fade).toFixed(3)); cx.beginPath(); cx.moveTo(p1.x, p1.y); cx.lineTo(p1.x + (p2.x - p1.x) * seg, p1.y + (p2.y - p1.y) * seg); cx.stroke(); }
      for (var k = 0; k < n; k++) { cx.fillStyle = rgbA([255, 255, 255], (0.9 * fade * gk).toFixed(3)); cx.beginPath(); cx.arc(pos[k].x, pos[k].y, 2.2, 0, TAU); cx.fill(); cx.fillStyle = rgbA(col, (0.25 * fade * gk).toFixed(3)); cx.beginPath(); cx.arc(pos[k].x, pos[k].y, 6, 0, TAU); cx.fill(); }
      cx.restore();
    }
  }
  function addComet(a, now, rev) {
    var dir = rev ? (Math.random() < 0.5 ? 1 : -1) * 1 : Math.random() < 0.5 ? 1 : -1, dummy = 0;
    if (rev && comets.length) dir = comets[comets.length - 1].x1 > comets[comets.length - 1].x0 ? -1 : 1;
    var sy = rnd(0.08, 0.35) * VH;
    comets.push({ t0: now + 150, x0: dir > 0 ? -80 : VW + 80, y0: sy, x1: dir > 0 ? VW + 80 : -80, y1: sy + rnd(0.15, 0.3) * VH, dur: 1700, P: a.P });
  }
  // ---------- R268: the moon counter turns into a meteor that circles the moon and crashes into it ----------
  function abortMets() { var l = mets.slice(); mets = []; l.forEach(function (m) { try { m.o.onHit && m.o.onHit(true); } catch (e) {} }); }
  function meteor(o) {
    try {
      var now = performance.now(); if (!o || acts.length || mets.length || now - lastMet < 3000 || still()) return false;
      var g = moonGeo(); if (!g.ok) return false;
      if (g.ph) o = { x: o.x - g.o.x, y: o.y - g.o.y, onHit: o.onHit };   // R269: the phone asteroid gives hub-window coordinates
      var dx = o.x - g.x, dy = (o.y - g.y) / 0.8, a0 = Math.atan2(dy, dx), S = ((Math.PI / 2 - a0) % TAU + TAU) % TAU + TAU;   // 1-2 laps, ends on the front (lower) face
      mets.push({ t0: now, a0: a0, S: S, r0: Math.max(g.R * 1.15, Math.hypot(dx, dy)), P: pal(), h: [], o: o, x: o.x, y: o.y, hit: 0 });
      lastMet = now; ensure(); if (!raf) { last = now; raf = requestAnimationFrame(frame); } LOG.push({ meteor: 1 }); return true;
    } catch (e) { return false; }
  }
  function drawMets(g, now) {
    for (var j = mets.length - 1; j >= 0; j--) {
      var m = mets[j], t = (now - m.t0) / 1600, P = m.P, hot = mix(P.t2, [255, 255, 255], 0.6);
      if (t < 1) {
        var e = t * t * 0.45 + t * 0.55, ang = m.a0 + m.S * e, r = m.r0 + (g.R * (g.ph ? 0.1 : 0.5) - m.r0) * e, x = g.x + Math.cos(ang) * r, y = g.y + Math.sin(ang) * r * 0.8, Om = g.occ || g, back = Math.sin(ang) < 0 && Math.hypot(x - Om.x, y - Om.y) < Om.R;
        m.x = x; m.y = y; m.h.push({ x: x, y: y, b: back }); if (m.h.length > 28) m.h.shift();
      } else {
        if (!m.hit) {
          m.hit = now; rings.push({ x: m.x, y: m.y, t0: now, P: P, R: g.R * 0.7 });
          for (var i = 0; i < 24; i++) { var an = rnd(0, TAU), sp = rnd(30, 120); parts.push({ x: m.x, y: m.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, age: 0, life: rnd(350, 750), s: rnd(1, 2.4), col: Math.random() < 0.6 ? P.t2 : [255, 255, 255], front: true }); }
          play('thud', 1); try { m.o.onHit && m.o.onHit(false); } catch (e2) {}
        }
        if (m.h.length) m.h.shift();
        var k = (now - m.hit) / 380; if (k >= 1) { mets.splice(j, 1); continue; }
        var Of = g.occ || g; cx.save(); cx.beginPath(); cx.arc(Of.x, Of.y, Of.R * 0.99, 0, TAU); cx.clip(); cx.globalCompositeOperation = 'lighter';
        var fg = cx.createRadialGradient(m.x, m.y, 0, m.x, m.y, g.R * (0.3 + 0.6 * k)); fg.addColorStop(0, rgbA([255, 255, 255], (0.75 * (1 - k)).toFixed(3))); fg.addColorStop(0.35, rgbA(hot, (0.4 * (1 - k)).toFixed(3))); fg.addColorStop(1, rgbA(P.t1, 0)); cx.fillStyle = fg; cx.fillRect(Of.x - Of.R, Of.y - Of.R, Of.R * 2, Of.R * 2); cx.restore();
      }
      cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
      for (var q = 1; q < m.h.length; q++) {
        var p0 = m.h[q - 1], p1 = m.h[q], f = q / m.h.length, al = f * f * (p1.b ? 0.18 : 0.8);
        cx.strokeStyle = rgbA(f > 0.7 ? hot : P.t1, al.toFixed(3)); cx.lineWidth = 0.6 + 3.2 * f; cx.beginPath(); cx.moveTo(p0.x, p0.y); cx.lineTo(p1.x, p1.y); cx.stroke();
      }
      if (t < 1) {
        var hb = m.h.length && m.h[m.h.length - 1].b, ha = hb ? 0.25 : 1, hg = cx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 13);
        hg.addColorStop(0, rgbA([255, 255, 255], 0.95 * ha)); hg.addColorStop(0.25, rgbA(hot, 0.65 * ha)); hg.addColorStop(1, rgbA(P.t1, 0)); cx.fillStyle = hg; cx.beginPath(); cx.arc(m.x, m.y, 13, 0, TAU); cx.fill();
      }
      cx.restore();
    }
  }
  function drawComets(now) {
    for (var j = comets.length - 1; j >= 0; j--) {
      var c = comets[j], t = (now - c.t0) / c.dur; if (t < 0) continue; if (t >= 1) { comets.splice(j, 1); continue; }
      var e = t * t * 0.35 + t * 0.65, x = c.x0 + (c.x1 - c.x0) * e, y = c.y0 + (c.y1 - c.y0) * e, dx = c.x1 - c.x0, dy = c.y1 - c.y0, m = Math.hypot(dx, dy), ux = dx / m, uy = dy / m, L = 300, tx = x - ux * L, ty = y - uy * L, nx = -uy, ny = ux, hot = mix(c.P.t2, [255, 255, 255], 0.6);
      cx.save(); cx.globalCompositeOperation = 'lighter';
      var tg = cx.createLinearGradient(x, y, tx, ty); tg.addColorStop(0, rgbA([255, 255, 255], 0.85)); tg.addColorStop(0.25, rgbA(hot, 0.45)); tg.addColorStop(1, rgbA(c.P.t1, 0));
      cx.fillStyle = tg; cx.beginPath(); cx.moveTo(x + nx * 3.5, y + ny * 3.5); cx.lineTo(tx, ty); cx.lineTo(x - nx * 3.5, y - ny * 3.5); cx.closePath(); cx.fill();
      var hg = cx.createRadialGradient(x, y, 0, x, y, 24); hg.addColorStop(0, rgbA([255, 255, 255], 0.95)); hg.addColorStop(0.2, rgbA(hot, 0.6)); hg.addColorStop(1, rgbA(c.P.t1, 0)); cx.fillStyle = hg; cx.beginPath(); cx.arc(x, y, 24, 0, TAU); cx.fill();
      cx.restore();
    }
  }
  function counterBurst(a, g) {   // the moon's entry counter pops and throws sparks
    try {
      var phc = PH(), el = phc ? P0.document.getElementById('r269Ast') : wrap.querySelector('.rk-count'); if (!el) return;
      if (el.animate) el.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.6)', filter: 'brightness(2.4)', offset: 0.35 }, { transform: 'scale(1)', filter: 'brightness(1)' }], { duration: 700, easing: 'ease-out' });
      var r = el.getBoundingClientRect(), of = phc ? OFF() : { x: 0, y: 0 }, x = r.left + r.width / 2 - of.x, y = r.top + r.height / 2 - of.y, n = 6 + 2 * a.T;
      for (var i = 0; i < n; i++) { var an = rnd(0, TAU), sp = rnd(30, 90); parts.push({ x: x, y: y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, age: 0, life: rnd(450, 800), s: rnd(1, 2), col: Math.random() < 0.6 ? a.P.t2 : [255, 255, 255], front: true }); }
    } catch (e) {}
  }
  // one thin ring around the Day End moon per goal hour of the shown day (max 10); back half hidden behind the moon
  var rgPon = false;
  function drawPhoneRings(force) {   // R270: no rings on the phone any more: one moonlet per goal hour (drawn by hub/script-115); this only keeps the count the moonlets wait for
    var fr = null; try { fr = W.frameElement; } catch (e) {} if (rgP) rgP.style.display = 'none';
    if (!fr || !fr.offsetParent) { rgPon = false; return; } rgN = Math.min(10, ghCount()); rgPon = rgN > 0;
  }
  function drawMoonRings(force) {
    if (PH()) return drawPhoneRings(force);
    if (rgP) rgP.style.display = 'none';
    var w = wrap.clientWidth, h = wrap.clientHeight; if (w < 60 || h < 60) return;
    var N = Math.min(10, ghCount()), P = pal(), gd = msHas(100), sig = [N, w, h, P.t2, P.g2, gd].join('|'); if (!force && sig === rgSig) return; rgSig = sig; rgN = N;
    if (!rg) { rg = D.createElement('canvas'); rg.id = 'r259Rg'; rg.setAttribute('aria-hidden', 'true'); rg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2'; wrap.appendChild(rg); }
    var r = Math.min(2, W.devicePixelRatio || 1); rg.width = Math.round(w * r); rg.height = Math.round(h * r); var x = rg.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
    if (!N && !gd) { rg.style.display = 'none'; return; } rg.style.display = 'block';
    var R = w * 0.31, mx = w / 2, my = h / 2;
    if (gd) { x.save(); x.strokeStyle = 'rgba(255,214,110,.75)'; x.lineWidth = 1.4; x.shadowColor = 'rgba(255,198,72,1)'; x.shadowBlur = 8; x.beginPath(); x.arc(mx, my, R * 1.05, 0, TAU); x.stroke(); x.restore(); }
    function half(front) {
      for (var i = 0; i < N; i++) {
        var A = R * (1.25 + 0.034 * i), B = A * 0.344, st = front ? 0 : Math.PI, en = front ? Math.PI : TAU, gr = x.createLinearGradient(mx - A, 0, mx + A, 0), al = 0.62 - 0.02 * i;
        gr.addColorStop(0, rgbA(P.t2, al)); gr.addColorStop(1, rgbA(P.g2 || P.t2, al));
        x.strokeStyle = gr; x.lineWidth = 1.1; x.beginPath(); x.ellipse(mx, my, A, B, PHI, st, en); x.stroke();
        x.globalAlpha = 0.14; x.lineWidth = 4; x.beginPath(); x.ellipse(mx, my, A, B, PHI, st, en); x.stroke(); x.globalAlpha = 1;
      }
    }
    half(false); x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.arc(mx, my, R * 1.0, 0, TAU); x.fill(); x.restore(); half(true);
  }
  setTimeout(function () { try { drawMoonRings(true); } catch (e) {} }, 1500);
  setInterval(function () { try { if (!acts.length && !D.hidden) drawMoonRings(false); } catch (e) {} }, 3000);
  function drawWaves(g, now) {
    var Dm = Math.hypot(VW, VH) * 0.8;
    for (var j = waves.length - 1; j >= 0; j--) {
      var w = waves[j], tt = (now - w.t0) / 1900; if (tt < 0) continue; if (tt >= 1) { waves.splice(j, 1); continue; }
      var e = 1 - Math.pow(1 - tt, 2.2), r = g.R * 1.05 + e * Dm, al = Math.pow(1 - tt, 1.3), c = w.P.g2 ? mix(w.P.t2, w.P.g2, 0.5) : w.P.t2; c = mix(c, [255, 255, 255], 0.3);
      cx.save(); cx.globalCompositeOperation = 'lighter';
      cx.strokeStyle = rgbA(c, (al * 0.14).toFixed(3)); cx.lineWidth = 14 * (1 - tt) + 3; cx.beginPath(); cx.ellipse(g.x, g.y, r, r * 0.82, 0, 0, TAU); cx.stroke();
      cx.strokeStyle = rgbA(c, (al * 0.75).toFixed(3)); cx.lineWidth = 2.6 * (1 - tt) + 0.6; cx.beginPath(); cx.ellipse(g.x, g.y, r, r * 0.82, 0, 0, TAU); cx.stroke();
      var band = 60 + 50 * tt, sb = 1 + 0.12 * (w.T - 1);
      for (var i = 0; i < skyStars.length; i++) {
        var s = skyStars[i], d = Math.hypot(s.x - g.x, (s.y - g.y) / 0.82), dd = Math.abs(d - r); if (dd > band) continue;
        var k = (1 - dd / band) * al; cx.fillStyle = rgbA(mix(c, [255, 255, 255], 0.5), Math.min(1, k * 0.9 * sb).toFixed(3)); cx.beginPath(); cx.arc(s.x, s.y, 1.1 + s.s * 0.5 + 2.2 * k * sb, 0, TAU); cx.fill();
      }
      cx.restore();
    }
  }
  function drawBlooms(g, now) {
    for (var j = blooms.length - 1; j >= 0; j--) {
      var b = blooms[j], tt = (now - b.t0) / b.dur; if (tt < 0) continue; if (tt >= 1) { blooms.splice(j, 1); continue; }
      if (b.wash) { var Ow = g.occ || g; cx.save(); cx.beginPath(); cx.arc(Ow.x, Ow.y, Ow.R * 0.99, 0, TAU); cx.clip(); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = rgbA(b.c, (b.a * Math.sin(Math.PI * tt)).toFixed(3)); cx.fillRect(Ow.x - Ow.R, Ow.y - Ow.R, Ow.R * 2, Ow.R * 2); cx.restore(); continue; }
      var k = b.pulse ? (1 - tt) * (0.75 + 0.25 * Math.sin(tt * Math.PI * 6)) : Math.pow(1 - tt, 2), rg = cx.createRadialGradient(g.x, g.y, g.R * 0.9, g.x, g.y, g.R * b.R);
      rg.addColorStop(0, rgbA(b.P.t2, (b.a * k).toFixed(3))); rg.addColorStop(1, rgbA(b.P.t1, 0));
      cx.save(); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = rg; cx.beginPath(); cx.arc(g.x, g.y, g.R * b.R, 0, TAU); cx.fill(); cx.restore();
    }
  }

  // ---------- frame ----------
  function frame(now) {
    raf = 0; var dt = Math.min(48, now - last), cT0 = performance.now(); last = now; ensure();
    var ph0 = PH(), of0 = ph0 ? OFF() : null; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(dpr, 0, 0, dpr, ph0 ? of0.x * dpr : 0, ph0 ? of0.y * dpr : 0);   // R269: phone canvas is the hub's; draw in frame coordinates
    var g = moonGeo(), live = acts.length > 0, wantOm = 0;
    if (mets.length && !g.ok) abortMets();
    if (live && !g.ok) { a258gone = a258gone || now; var canRev = revN < 3 && revealable(); if (canRev && now - revT > 400) { revN++; revT = now; try { wrap.scrollIntoView({ block: 'center' }); } catch (e) {} } if (now - a258gone > (canRev ? 1300 : 500)) { acts.slice().forEach(function (a) { a.trEnd = 0; land(a, null); finish(a); }); waves.length = 0; blooms.length = 0; cons.length = 0; comets.length = 0; } } else a258gone = 0;
    for (var ti = trails.length - 1; ti >= 0; ti--) if (now > trails[ti].trEnd) trails.splice(ti, 1);
    var poses = acts.map(function (a) { var p = pose(a, g, now); a.p = p; if (p.spd > wantOm) wantOm = p.spd; return p; });
    // sky streaks
    omega += (wantOm - omega) * Math.min(1, dt / (wantOm > omega ? 220 : 480)); var sa = omega;
    if (sa > 0.02 && !g.ph) {
      cx.lineCap = 'round'; var sw = 2.1 * sa;
      stars.forEach(function (s) {
        s.a -= sw * (0.3 + 0.9 * s.z) * dt / 1000 * (1 + 120 / (s.r + 60)); var sx = g.x + Math.cos(s.a) * s.r, sy = g.y + Math.sin(s.a) * s.r * 0.78;
        if (sx < -20 || sx > VW + 20 || sy < -20 || sy > VH + 20) return;
        var ln = (0.02 + 0.07 * s.z) * sa, ex = g.x + Math.cos(s.a + ln) * s.r, ey = g.y + Math.sin(s.a + ln) * s.r * 0.78;
        cx.strokeStyle = 'rgba(255,240,244,' + ((0.12 + 0.4 * s.z) * Math.min(1, sa * 1.3)).toFixed(3) + ')'; cx.lineWidth = s.s; cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(ex, ey); cx.stroke();
      });
    }
    // sparks: spawn at the tail
    acts.forEach(function (a) {
      var p = a.p; if (!p || p.flame < 0.1 || p.al < 0.2) return; var H = a.H * p.sc, tx = p.x - Math.sin(p.ang) * H * 0.5, ty = p.y + Math.cos(p.ang) * H * 0.5;
      a.parts += dt * 0.09 * p.flame; while (a.parts >= 1) { a.parts -= 1; parts.push({ x: tx + rnd(-2, 2), y: ty + rnd(-2, 2), vx: -Math.sin(p.ang) * rnd(10, 30) + rnd(-8, 8), vy: Math.cos(p.ang) * rnd(10, 30) + rnd(-8, 8), age: 0, life: rnd(380, 700), s: rnd(1, 2.3) * (H / 50), col: Math.random() < 0.7 ? a.P.t2 : [255, 255, 255], front: p.front, tw: Math.random() < 0.4 ? 1 : 0 }); }
    });
    for (var i = parts.length - 1; i >= 0; i--) { var q = parts[i]; q.age += dt; if (q.age >= q.life) { parts.splice(i, 1); continue; } q.x += q.vx * dt / 1000; q.y += q.vy * dt / 1000; }
    function drawParts(front) { cx.globalCompositeOperation = 'lighter'; parts.forEach(function (q) { if (q.front !== front) return; var k = 1 - q.age / q.life, tw = q.tw ? 0.4 + 0.6 * Math.abs(Math.sin(q.age / 55 + q.x)) : 1; cx.fillStyle = rgbA(q.col, (k * 0.8 * tw).toFixed(3)); cx.beginPath(); cx.arc(q.x, q.y, q.s * (0.4 + 0.6 * k), 0, TAU); cx.fill(); }); cx.globalCompositeOperation = 'source-over'; }
    function drawActs(front) {
      acts.forEach(function (a) {
        var p = a.p; if (!p) return;
        if (p.front !== front) { if (a.T >= 8 && !a.esc && p.flame > 0.3 && p.al > 0.2 && !p.touch) drawRocket(2 * g.x - p.x, 2 * g.y - p.y, p.ang + Math.PI, a.H * p.sc * 0.94, p.flame, p.al * 0.4, a.P, 1, 1, 2); return; }   // R262 tier 8: ghost twin on the far side of the moon
        if (p.pill > 0.01 && a.bar) { var bw = a.bar.w, bh = a.bar.h, k = p.pill; cx.save(); cx.globalAlpha = k; var gr = cx.createLinearGradient(0, a.bar.y, 0, a.bar.y + bh); gr.addColorStop(0, rgbA(a.P.t2, 0.85)); gr.addColorStop(1, rgbA(a.P.t1, 0.4)); cx.fillStyle = gr; cx.shadowColor = rgbA(a.P.t1, 0.8); cx.shadowBlur = 10; var w = bw * (0.45 + 0.55 * k), hh = bh * (0.3 + 0.7 * k), cxm = a.bar.x + bw / 2, cym = p.y; cx.beginPath(); (cx.roundRect ? cx.roundRect(cxm - w / 2, cym - hh / 2, w, hh, 6) : cx.rect(cxm - w / 2, cym - hh / 2, w, hh)); cx.fill(); cx.restore(); }
        var sx = 1, sy = 1; if (p.sq) { sy = p.sq; sx = 1 + (1 - p.sq) * 0.8; }
        var SK2 = rkSkin(); if (SK2) { var hh = a.h349 = a.h349 || [], l0 = hh[0], dn = a.H * 0.05, nowm = performance.now(); if (!a.t349) a.t349 = nowm; if (!l0 || Math.hypot(p.x - l0.x, p.y - l0.y) > dn) { hh.unshift({ x: p.x, y: p.y }); if (hh.length > 40) hh.pop(); } else if (hh.length > 3) hh.pop(); window.__r349age = (nowm - a.t349) / 1000; if (front && p.al > 0.05) { try { cx.save(); cx.globalAlpha = p.al; window.parent.hubR349.trail(cx, SK2, hh, nowm / 1000, a.H * p.sc, { c: a.P.t1, T: a.T || (window.parent.hubR269a && window.parent.hubR269a.tier ? window.parent.hubR269a.tier() : 0) }); cx.restore(); } catch (e) { try { cx.restore(); } catch (e2) {} } } }   // R349: skin trail from the position history
        var hj = null; try { var h23 = !a.esc && window.parent.hubR423; hj = h23 && h23.jump(p.x, p.y, cx.canvas, a); } catch (e23) {}   /* R423: hyperjump */
        if (hj) { p = Object.assign({}, p, { x: p.x + hj.dx, y: p.y + hj.dy }); }
        var delta = p.ang - (a.heading430 ?? p.ang);
        a.heading430=p.ang;
        a.bank430=(a.bank430||0)*.8+Math.max(-.13,Math.min(.13,Math.sin(delta)*1.5));
        { var mdx = g.x - p.x, mdy = g.y - p.y, mdl = Math.max(60, Math.hypot(mdx, mdy)); moonDir = [mdx / mdl, mdy / mdl]; }   // R437: looks are lit from the moon's side
        drawRocket(p.x, p.y, p.ang, a.H * p.sc * (front ? 1 : 0.94), p.flame, p.al, a.P, sx, sy, a.T, a.bank430, window.__r349age, p.touch);
        try { if (!a.esc && p.al > 0.2 && !p.touch) { var h22 = window.parent.hubR422; h22 && h22.pos(p.x, p.y, cx.canvas, a); } } catch (e22) {}   /* R422: rare rocket rules */
      });
    }
    // behind the moon: drawn first, then the moon disc cuts it away
    if (g.ok) acts.forEach(function (a) { slotGlow(a, now); });
    if (g.ok) trails.forEach(function (a) { drawTrail(a, g, now, false); });
    drawParts(false); drawActs(false);
    if ((live || trails.length) && g.R > 0 && (trails.length || acts.some(function (a) { return a.p && !a.p.front; }) || parts.some(function (q) { return !q.front; }))) { cx.save(); cx.globalCompositeOperation = 'destination-out'; var Om = g.occ || g, mg = cx.createRadialGradient(Om.x, Om.y, Om.R * (g.occ ? 0.985 : 0.9), Om.x, Om.y, Om.R * 1.0); mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = mg; cx.beginPath(); cx.arc(Om.x, Om.y, Om.R * 1.01, 0, TAU); cx.fill(); cx.restore(); }
    // light of the rocket on the moon face (clipped to the disc)
    acts.forEach(function (a) {
      var p = a.p; if (!p || p.al < 0.2) return; var dd = Math.hypot(p.x - g.x, p.y - g.y), k = clamp(1 - (dd - g.R * 0.5) / (g.R * 1.7), 0, 1) * (p.flame > 0.1 || p.touch ? 1 : 0.3); if (!(k > 0.02)) return;
      var Ol = g.occ || g; cx.save(); cx.beginPath(); cx.arc(Ol.x, Ol.y, Ol.R * 0.99, 0, TAU); cx.clip(); cx.globalCompositeOperation = 'lighter';
      var lg = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, g.R * 1.1); lg.addColorStop(0, rgbA(a.P.t2, (0.34 * k * p.al).toFixed(3))); lg.addColorStop(1, rgbA(a.P.t1, 0)); cx.fillStyle = lg; cx.fillRect(Ol.x - Ol.R, Ol.y - Ol.R, Ol.R * 2, Ol.R * 2); cx.restore();
    });
    if (g.ok) trails.forEach(function (a) { drawTrail(a, g, now, true); });
    drawParts(true); drawActs(true);
    // touch-down: ring on the moon top, moon pulse (R126 land), then the actor ends
    acts.slice().forEach(function (a) {
      var p = a.p; if (p && p.touch && !a.landed) {
        rings.push({ x: g.x, y: g.y - g.R * 0.96, t0: now, P: a.P, R: g.R }); land(a, { x: p.x, y: p.y });
        a.touched = true;
        if (a.hk) { rel(a); pulseBar(a.hk); }
        if (a.inf) { tierLand(a, g, now); landSnd(a.T, a.inf.shock); if (a.inf.shock) addWaves(a, g, now); if (a.T >= 3) counterBurst(a, g); try { var rb = rgN; drawMoonRings(true); if (rgN > rb) ringFx(a, g, rgN); } catch (e) {} if (bellOn(a.T)) LOG.push({ bell: a.T }); }
      }
      if (p && p.arr && !a.touched) { a.touched = true; rel(a); pulseBar(a.hk); }
      if (now - a.t0 >= a.total) finish(a);
    });
    if (g.ok) { drawBlooms(g, now); drawWaves(g, now); drawCons(now); drawMsFx(g, now); }
    if (g.ok && mets.length) drawMets(g, now);
    drawComets(now);
    for (var j = rings.length - 1; j >= 0; j--) {
      var rg = rings[j], tt = (now - rg.t0) / 800; if (tt < 0) continue; if (tt >= 1) { rings.splice(j, 1); continue; }
      cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = (1 - tt) * 0.85; cx.strokeStyle = rgbA(rg.P.t2, 1); cx.lineWidth = 1.6 * (1 - tt) + 0.5; cx.shadowColor = rgbA(rg.P.t1, 1); cx.shadowBlur = 8; cx.beginPath(); cx.ellipse(rg.x, rg.y, rg.R * (0.25 + 0.95 * tt), rg.R * (0.08 + 0.3 * tt), 0, 0, TAU); cx.stroke(); cx.restore();
    }
    COST.n++; COST.ms += performance.now() - cT0; if (performance.now() - cT0 > COST.max) COST.max = performance.now() - cT0;
    if (acts.length || parts.length || rings.length || trails.length || waves.length || blooms.length || cons.length || comets.length || msFx.length || mets.length || omega > 0.02) raf = requestAnimationFrame(frame);
    else { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none'; }
  }
  W.addEventListener('resize', function () { if (cv && cv.style.display === 'block') ensure(); });
  // R283: moonlet data. hitD = did this hour reach the goal (or hold a ticket hour) on any day; perfectOf = every hour of the shift did.
  function hitD(d, dk, hk) { try { var h = (d.hours || {})[hk] || {}, goal = getGoal(), tkm = localStorage.getItem('hub_r215_mode') === 'tk', n = 0; (tkm ? ['tickets'] : SKK).forEach(function (k) { n += (h[k] || []).length; }); var tm = (window.__r181 && window.__r181.mins) ? window.__r181.mins(dk, hk) : 0; if (tkm && !n && tm >= 15) n = 1; return (goal > 0 && n >= goal) || (h.tickets || []).length >= 1 || tm >= 15; } catch (e) { return false; } }
  function perfectOf(d, dk) { try { var a = parseInt(String(d.shiftStart || '09:00'), 10), b = String(d.shiftEnd || '17:00'), e = parseInt(b, 10) + (/:00$/.test(b) ? 0 : 1); if (!(e > a)) return false; for (var h = a; h < e; h++) if (!hitD(d, dk, (h < 10 ? '0' : '') + h + ':00')) return false; return true; } catch (e2) { return false; } }
  function goalHrInfo() { var o = [], goal = getGoal(); try { Object.keys(state.hours).sort().forEach(function (k) { var c = count(k), hit = (goal > 0 && c >= goal), tk = tkHit(k); if (hit || tk) o.push({ r: goal > 0 ? Math.max(1, c) / goal : 2, tk: tk }); }); } catch (e) {} try { o.perfect = o.length > 0 && perfectOf(state, selDay); } catch (e2) { o.perfect = false; } return o; }
  function moonDays() { var out = {}; try { Object.keys(days).forEach(function (k) { if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return; var d = days[k], n = 0; Object.keys(d.hours || {}).forEach(function (hk) { if (hitD(d, k, hk)) n++; }); if (n) out[k] = { n: n, perfect: perfectOf(d, k) }; }); } catch (e) {} return out; }
  // ===== R293: entry milestones (50, 100, then every 10 above 100) + extra tier effects for the goal rocket. Sounds are realistic tones only, no bell. =====
  var MSK = 'hub_r293_ms', msPrev = null, msPrevDay = null, msFx = [], GP = { t0: [120, 70, 4], t1: [255, 184, 50], t2: [255, 198, 72], t3: [200, 130, 20], g2: [255, 240, 190] }, twinAt = 0;
  function msIs(m) { return m === 50 || (m >= 100 && m % 10 === 0); }
  function msAll(upTo) { var o = []; if (upTo >= 50) o.push(50); for (var m = 100; m <= upTo; m += 10) o.push(m); return o; }
  function msLoad() { var o = null; try { o = JSON.parse(localStorage.getItem(MSK) || 'null'); } catch (e) {} if (!o || o.day !== selDay || !Array.isArray(o.list)) o = { day: selDay, list: [] }; return o; }
  function msSave(o) { try { localStorage.setItem(MSK, JSON.stringify(o)); } catch (e) {} }
  function msList() { return msLoad().list; }
  function msHas(n) { return msList().some(function (q) { return q.n === n; }); }
  function sMs(a, lv) { var big = lv >= 100, k = big ? 1 : 0.7; tn(a, 70, 230, 0, 0.9 * k + 0.2, 0.05, 'sine', 0.25); nz(a, 0, 0.9, 300, 1800, 0.8, 0.02, 'bandpass', 0.4); tn(a, 52, 26, 0.95, 1.1, 0.2 * k + 0.05, 'sine', 0.01); nz(a, 0.95, 0.5, 600, 80, 0.9, 0.08, 'lowpass', 0.005); for (var q = 0; q < (big ? 14 : 8); q++) nz(a, 1.05 + q * 0.09 + Math.random() * 0.05, 0.07, 900 + Math.random() * 2400, 300, 1.1, 0.03, 'bandpass', 0.001); }   // wind-up, deep thump, shimmer
  function sCrackle(a) { for (var i = 0; i < 5; i++) nz(a, i * 0.05 + Math.random() * 0.03, 0.04, 3200, 900, 0.9, 0.05, 'bandpass', 0.001); }
  function msStars(n, dur, col) { var g = moonGeo(); if (!g.ok) return; var T = performance.now(), it = []; for (var i = 0; i < n; i++) it.push({ a: i / n * TAU, r: 1.55 + 0.1 * Math.sin(i * 1.7), s: 1 + (i % 3) * 0.4 }); msFx.push({ k: 'ring', t0: T, dur: dur, it: it, col: col || [255, 226, 140] }); }
  function msText(txt, dur) {   // stars gather into the number, hold, fade
    var g = moonGeo(); if (!g.ok) return; var c = D.createElement('canvas'); c.width = 220; c.height = 80; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '700 70px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 110, 42);
    var d = x.getImageData(0, 0, 220, 80).data, pts = [], T = performance.now(); for (var yy = 0; yy < 80; yy += 4) for (var xx = 0; xx < 220; xx += 4) if (d[(yy * 220 + xx) * 4 + 3] > 128) pts.push([xx - 110, yy - 40]);
    var sc = Math.max(0.6, g.R / 60), it = pts.map(function (q) { var an = rnd(0, TAU), ds = rnd(140, 380); return { x1: g.x + q[0] * sc * 0.9, y1: g.y - g.R * 1.55 + q[1] * sc * 0.9, x0: g.x + Math.cos(an) * ds, y0: g.y + Math.sin(an) * ds }; });
    msFx.push({ k: 'txt', t0: T, dur: dur, it: it });
  }
  function drawMsFx(g, now) {
    for (var j = msFx.length - 1; j >= 0; j--) {
      var f = msFx[j], t = (now - f.t0) / f.dur; if (t >= 1) { msFx.splice(j, 1); continue; } if (t < 0) continue;
      cx.save(); cx.globalCompositeOperation = 'lighter';
      if (f.k === 'ring') { var al = Math.sin(Math.PI * Math.min(1, t * 1.05)), sp = TAU * 1.5 * t; f.it.forEach(function (q) { var an = q.a + sp, rr = g.R * q.r, px = g.x + Math.cos(an) * rr, py = g.y + Math.sin(an) * rr * 0.82; cx.fillStyle = rgbA(f.col, (0.9 * al).toFixed(3)); cx.shadowColor = rgbA(f.col, 1); cx.shadowBlur = 6; cx.beginPath(); cx.arc(px, py, q.s, 0, TAU); cx.fill(); }); }
      else if (f.k === 'txt') { var gk = Math.min(1, t / 0.4), ge = 1 - Math.pow(1 - gk, 3), fa = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1; f.it.forEach(function (q) { cx.fillStyle = rgbA([255, 226, 140], (0.9 * fa * (0.4 + 0.6 * gk)).toFixed(3)); cx.shadowColor = rgbA([255, 198, 72], 1); cx.shadowBlur = 5; cx.beginPath(); cx.arc(q.x0 + (q.x1 - q.x0) * ge, q.y0 + (q.y1 - q.y0) * ge, 1.9, 0, TAU); cx.fill(); }); }
      cx.restore();
    }
  }
  function msEdge() { try { if (PH()) return; var e = D.createElement('div'); e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99998;box-shadow:inset 0 0 90px 10px rgba(255,198,72,.0)'; D.body.appendChild(e); if (e.animate) e.animate([{ boxShadow: 'inset 0 0 0 0 rgba(255,198,72,0)' }, { boxShadow: 'inset 0 0 110px 14px rgba(255,198,72,.55)', offset: 0.3 }, { boxShadow: 'inset 0 0 0 0 rgba(255,198,72,0)' }], { duration: 1800, easing: 'ease-out' }); setTimeout(function () { e.remove(); }, 1900); } catch (e2) {} }
  function msFire(m, silent) {
    LOG.push({ ms: m }); if (silent) return; var g = moonGeo(), now = performance.now(); play('ms', m);
    try { badge0() && badge0().animate && badge0().animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0, offset: 0.4 }, { transform: 'translateY(60%)', opacity: 0, offset: 0.41 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 700, easing: 'ease-out' }); } catch (e) {}
    if (!g.ok) return; ensure(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    var P = pal();
    if (m === 50) { msStars(50, 6000); setTimeout(function () { go({ twin: true, from: { x: g.x - g.R * 2.4, y: g.y + g.R * 0.4 } }); }, 200); if (!PH()) setTimeout(function () { go({ twin: true, from: { x: -60, y: VH * 0.5 } }); }, 900); }
    else if (m === 100) {
      blooms.push({ t0: now, dur: 1500, a: 0.5, wash: 1, P: P, c: [255, 226, 140] }); blooms.push({ t0: now, dur: 1800, a: 0.3, R: 4, pulse: 0, P: P }); msStars(60, 7000); msText('100', 4200);
      [0, 260, 520].forEach(function (d, i) { setTimeout(function () { go({ twin: true, from: { x: g.x - g.R * (2.2 + i * 0.45), y: g.y + g.R * (0.9 - i * 0.45) } }); }, 150 + d); });
      if (!PH()) { setTimeout(function () { go({ twin: true, from: { x: -60, y: VH * 0.4 } }); }, 1200); msEdge(); }
    } else {
      var nc = Math.min(10, (m - 100) / 10); for (var i = 0; i < nc; i++) { var Pc = { t0: P.t0, t1: mix(P.t1, [255, 255, 255], 0.06 * i), t2: mix(P.t2, [255, 226, 140], 0.07 * i), t3: P.t3, g2: P.g2 }; addComet({ P: Pc }, now + i * 260, i % 2 === 1); }
      msStars(Math.min(40, m / 2), 4500); blooms.push({ t0: now, dur: 1300, a: 0.3, wash: 1, P: P, c: [255, 226, 140] });
    }
    try { if (m >= 100 && drawMoonRings) drawMoonRings(true); } catch (e2) {}
  }
  function badge0() { try { return wrap.querySelector('.rk-count'); } catch (e) { return null; } }
  function msPoll() {
    try {
      var n = (W.__r268 && W.__r268.total) ? W.__r268.total() : 0, o = msLoad(), tk = todayKey(), isT = selDay === tk, want = msAll(n);
      if (msPrev == null || msPrevDay !== selDay) { msPrev = n; msPrevDay = selDay; var ch0 = false; want.forEach(function (m) { if (!o.list.some(function (q) { return q.n === m; })) { o.list.push({ n: m, t: 0 }); ch0 = true; } }); if (ch0) msSave(o); }
      else {
        var ch = false; want.forEach(function (m) { if (!o.list.some(function (q) { return q.n === m; })) { var fresh = m > msPrev && isT; o.list.push({ n: m, t: fresh ? Date.now() : 0 }); ch = true; if (fresh) msFire(m, false); } }); if (ch) msSave(o); msPrev = n;
      }
      var b = badge0(); if (b) b.classList.toggle('rk-gold', o.list.length > 0);
    } catch (e) {}
  }
  setInterval(msPoll, 1200); setTimeout(msPoll, 800);
  function tierLaunch(a, g) {   // T1 smoke puff + flash, T2 crackle
    try { if (!a.inf) return; var T = a.T, x = a.from.x, y = a.from.y; if (T >= 1) { for (var i = 0; i < 10; i++) parts.push({ x: x + rnd(-6, 6), y: y + rnd(-4, 4), vx: rnd(-26, 26), vy: rnd(-40, -8), age: 0, life: rnd(500, 900), s: rnd(2.5, 5), col: i < 3 ? [255, 255, 255] : mix(a.P.t2, [180, 180, 180], 0.5), front: true }); rings.push({ x: x, y: y, t0: performance.now(), P: a.P, R: 24 }); } if (T >= 2) play('crackle', 1); } catch (e) {}
  }
  function tierLand(a, g, now) {   // T5 star-dust line stays 20 s + comet the other way, T6 rings spin once, T7 crown sparks, T8 gold ripple + chord + second flight
    try {
      var T = a.T; if (T >= 5) { a.trEnd = Math.max(a.trEnd, now + 20000); addComet(a, now + 500, true); }
      if (T >= 6 && rg && rg.animate) rg.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1700, easing: 'ease-in-out' });
      if (T >= 7) for (var j = 0; j < 7; j++) { var an = -Math.PI / 2 + (j - 3) * 0.35; parts.push({ x: g.x, y: g.y - g.R * 0.96, vx: Math.cos(an) * rnd(30, 90), vy: Math.sin(an) * rnd(30, 90) + 40, age: 0, life: rnd(700, 1100), s: rnd(1.4, 2.6), col: [255, 214, 110], front: true }); }
      if (T >= 8) { waves.push({ t0: now, P: GP, T: 8 }); waves.push({ t0: now + 260, P: GP, T: 8 }); play('chord', 5); if (now - twinAt > 9000 && !a.twin) { twinAt = now; setTimeout(function () { try { go({ twin: true, from: { x: g.x - g.R * 2.4, y: g.y - g.R * 0.2 } }); } catch (e) {} }, 1100); } }
    } catch (e) {}
  }
  W.__r293 = { ms: msList, has: msHas, fire: function (m) { msFire(m, false); }, poll: msPoll, fx: function () { return msFx.length; }, all: msAll };
  W.__r258 = { meteor: meteor, mets: function () { return mets.length; }, paint: function (c2d, x, y, ang, H, flame, alpha, T) { var sv = cx; cx = c2d; try { drawRocket(x, y, ang, H, flame, alpha, pal(), 1, 1, T); } finally { cx = sv; } }, snd: SND, sounds: { launch: sLaunch, thud: sThud, boom: sBoom, twinkle: sTwinkle }, cost: COST, log: LOG, rings: function () { return PH() ? (rgPon ? rgN : 0) : (rg && rg.style.display !== 'none' ? rgN : 0); }, redrawRings: function () { drawMoonRings(true); }, tierOf: tierOf, ghCount: ghCount, sfx: function (k, v, d) { play(k, v, d); }, goalInfo: function () {   // R272: how far the current hour is from the goal (0..1), for the asteroid heat
      try { var goal = getGoal(), t = new Date(), hk = (t.getHours() < 10 ? '0' : '') + t.getHours() + ':00', today = (function () { var p = function (n) { return n < 10 ? '0' + n : '' + n; }; return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()); })(); if (typeof selDay !== 'undefined' && selDay !== today) return { goal: goal, ratio: 0 };
        if (tkHit(hk)) return { goal: goal, ratio: 1 }; return { goal: goal, n: count(hk), ratio: goal > 0 ? Math.min(1, count(hk) / goal) : 0 }; } catch (e) { return { goal: 0, ratio: 0 }; } }, goalHrKeys: function () { var o = [], goal = getGoal(); try { Object.keys(state.hours).sort().forEach(function (k) { if ((goal > 0 && count(k) >= goal) || tkHit(k)) o.push(k); }); } catch (e) {} return o; }, goalHrInfo: goalHrInfo, hourTop: function () { var o = [], goal = getGoal(); try { Object.keys(state.hours).sort().forEach(function (k) { if ((goal > 0 && count(k) >= goal) || tkHit(k)) { var h = state.hours[k] || {}, best = 'tasks', n = -1; SKK.forEach(function (t) { var l = (h[t] || []).length; if (l > n) { n = l; best = t; } }); o.push(best); } }); } catch (e) {} return o; }, moonDays: moonDays, goalHrs: function () { var o = [], goal = getGoal(); try { Object.keys(state.hours).sort().forEach(function (k) { if ((goal > 0 && count(k) >= goal) || tkHit(k)) o.push(goal > 0 ? Math.max(1, count(k)) / goal : 2); }); } catch (e) {} return o; }, go: go, shoot: shoot, active: function () { return acts.length; }, goalKind: function (hk) { try { return getGoal() > 0 && count(hk) >= getGoal(); } catch (e) { return false; } } };
})();
