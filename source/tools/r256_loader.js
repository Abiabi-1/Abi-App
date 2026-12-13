(function () {
  // R256: opening screen = bigger moon, a rocket circles it and lands on top, the stars turn while it flies.
  // Only transform / opacity / filter animations (Web Animations API, compositor); no per-frame JS.
  if (location.protocol === 'file:' || window.__r256off) return;
  var d = document.documentElement;
  try {
    if (!d.animate || !d.insertBefore) return;
    var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
    var vw = innerWidth, vh = innerHeight;
    var S = Math.max(150, Math.min(280, 0.44 * Math.min(vw, vh)));
    var H = S * 0.27, Ro = S * 0.8, Rm = S / 2, dL = Rm + H / 2 - 2;
    d.style.setProperty('--S', S + 'px');
    var seed = 256;
    var rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    // ---- star layers (one element each, dots = box-shadows) ----
    var sk = document.createElement('div'); sk.id = 'r256s'; sk.setAttribute('aria-hidden', 'true');
    var Rmax = Math.sqrt(Math.pow(vw / 2, 2) + Math.pow(Math.max(vh * 0.46, vh * 0.54), 2)) + 30;
    var area = Math.PI * Rmax * Rmax;
    function layer(n, sz, al) {
      var u = document.createElement('div'), s = [];
      for (var i = 0; i < n; i++) {
        var a = rnd() * 6.2832, q = Rmax * Math.sqrt(rnd());
        s.push(Math.round(Math.cos(a) * q) + 'px ' + Math.round(Math.sin(a) * q) + 'px 0 0 rgba(' + (rnd() < 0.3 ? '255,170,180' : '255,255,255') + ',' + (al * (0.55 + rnd() * 0.45)).toFixed(2) + ')');
      }
      u.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;box-shadow:' + s.join(',');
      sk.appendChild(u); return u;
    }
    var far = layer(Math.min(600, Math.round(area / 5500)), 1.3, 0.6);
    var mid = layer(Math.min(260, Math.round(area / 12000)), 1.9, 0.85);
    var nr = document.getElementById('r170ld');
    if (nr) d.insertBefore(sk, nr); else d.appendChild(sk);
    // ---- rocket ----
    var w = document.createElement('div'); w.id = 'r256'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<div class="o"><i class="tr"></i><b class="d"></b><b class="d"></b><div class="r">' +
      '<svg viewBox="-10 0 66 84" width="100%" height="100%"><defs>' +
      '<linearGradient id="r256b" x1="0" x2="1"><stop offset="0" stop-color="#7d838f"/><stop offset=".38" stop-color="#fff"/><stop offset=".7" stop-color="#d4d7de"/><stop offset="1" stop-color="#6a707c"/></linearGradient>' +
      '<linearGradient id="r256n" x1="0" x2="1"><stop offset="0" stop-color="#a50f22"/><stop offset=".4" stop-color="#ff5468"/><stop offset="1" stop-color="#8e0c1c"/></linearGradient>' +
      '<radialGradient id="r256w" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe4e8"/><stop offset=".45" stop-color="#ff5a6c"/><stop offset="1" stop-color="#4a000d"/></radialGradient></defs>' +
      '<path d="M9 52Q-4 62-8 84L9 72Z" fill="url(#r256n)"/><path d="M37 52Q50 62 54 84L37 72Z" fill="url(#r256n)"/>' +
      '<path d="M14 72h18l-3 9H17z" fill="#3b3f48"/>' +
      '<path d="M23 1C34 15 38 35 38 57v15H8V57C8 35 12 15 23 1z" fill="url(#r256b)"/>' +
      '<path d="M23 1c5 6 9 14 11 23H12C14 15 18 7 23 1z" fill="url(#r256n)"/>' +
      '<rect x="8" y="60" width="30" height="4" fill="#d3162c"/>' +
      '<circle cx="23" cy="42" r="8" fill="#2a0008"/><circle class="w" cx="23" cy="42" r="6" fill="url(#r256w)"/></svg>' +
      '<div class="f"><i></i></div></div></div>';
    d.appendChild(w);
    d.classList.add('r256-on');
    // after the app is shown: remove everything again (no leftover animations or layers)
    try {
      var mo = new MutationObserver(function () {
        if (!d.classList.contains('r128-ready')) return;
        mo.disconnect();
        setTimeout(function () {
          try { [nr, sk, w].forEach(function (e) { if (e) { (e.getAnimations ? e.getAnimations({ subtree: true }) : []).forEach(function (a) { a.cancel(); }); } }); sk.remove(); w.remove(); if (nr) nr.remove(); } catch (e) {}
        }, 700);
      });
      mo.observe(d, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    var o = w.firstChild, tr = o.querySelector('.tr'), rk = o.querySelector('.r'), fl = o.querySelector('.f'), ds = o.querySelectorAll('.d');
    var tf = function (dd, rr, ex) { return 'translateY(' + (-dd).toFixed(1) + 'px) rotate(' + rr + 'deg)' + (ex || ''); };
    var now = Date.now(), t0 = now, quick = false;
    try { var lt = +localStorage.getItem('r256_t') || 0; quick = !!(lt && now - lt >= 0 && now - lt < 120000); } catch (e) {}
    var K = quick ? 0.6 : 1;
    function stamp() { try { localStorage.setItem('r256_t', String(Date.now())); } catch (e) {} }
    if (RM) {   // reduced motion: the rocket already stands on the moon, nothing moves
      rk.style.transform = tf(dL, 0); rk.style.opacity = 1; tr.style.display = 'none'; fl.style.display = 'none'; w.classList.add('lit');
      window.__r256Land = function (cb) { stamp(); setTimeout(cb, 450); };
      return;
    }
    var T = 1700, a0 = 200;
    var spin = function (el, sec) { return el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: sec * 1000, iterations: Infinity }); };
    var stars = [[far, spin(far, 70), 70], [mid, spin(mid, 34), 34]];
    if (nr) { nr.style.transformOrigin = '50% 46%'; stars.push([nr, spin(nr, 20), 20]); }
    var orb = o.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: T, iterations: Infinity, delay: -T * a0 / 360 });
    rk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' });
    tr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'forwards' });
    var started = 0;
    window.__r256Land = function (cb) {
      if (started) return; started = 1;
      var fin = function () { if (fin.d) return; fin.d = 1; stamp(); cb(); };
      if (document.hidden) { fin(); return; }
      d.addEventListener('pointerdown', fin, { once: true, capture: true });
      var wait = Math.max(0, (quick ? 250 : 1100) - (Date.now() - t0));
      setTimeout(function () { try { run(fin); } catch (e) { fin(); } }, wait);
    };
    function run(fin) {
      var p = orb.effect.getComputedTiming().progress || 0, a = p * 360, rem = 360 - a;
      var sweep = rem < 200 ? rem + 360 : rem;
      var D = Math.max(1300, Math.min(2300, sweep * T / 360 * 1.15)) * (quick ? 0.65 : 1);
      orb.pause(); o.style.transform = 'rotate(' + a.toFixed(2) + 'deg)'; orb.cancel();
      var la = o.animate([{ transform: 'rotate(' + a.toFixed(2) + 'deg)' }, { transform: 'rotate(' + (a + sweep).toFixed(2) + 'deg)' }], { duration: D, easing: 'cubic-bezier(.33,.4,.4,1)', fill: 'forwards' });
      rk.animate([
        { transform: tf(Ro, 90), offset: 0, easing: 'cubic-bezier(.45,0,.4,1)' },
        { transform: tf(Ro, 90), offset: 0.4, easing: 'cubic-bezier(.3,.5,.4,1)' },
        { transform: tf(dL + (Ro - dL) * 0.18, 28), offset: 0.78, easing: 'cubic-bezier(.2,.6,.3,1)' },
        { transform: tf(dL, 0), offset: 1 }
      ], { duration: D, fill: 'forwards' });
      fl.animate([{ transform: 'scaleY(1)', offset: 0 }, { transform: 'scaleY(1)', offset: 0.5 }, { transform: 'scaleY(1.5)', offset: 1 }], { duration: D, fill: 'forwards' });
      tr.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0, offset: 0.85 }, { opacity: 0, offset: 1 }], { duration: D, fill: 'forwards' });
      stars.forEach(function (s) {   // the sky slows down with the rocket and stops
        var ang = -(s[1].effect.getComputedTiming().progress || 0) * 360, om = 360 / s[2], dur = D + 500;
        s[1].pause(); s[0].style.transform = 'rotate(' + ang.toFixed(2) + 'deg)'; s[1].cancel();
        s[0].animate([{ transform: 'rotate(' + ang.toFixed(2) + 'deg)' }, { transform: 'rotate(' + (ang - om * dur / 1000 / 2).toFixed(2) + 'deg)' }], { duration: dur, easing: 'cubic-bezier(.25,.5,.4,1)', fill: 'forwards' });
      });
      var td = 0;
      var touch = function () {
        if (td) return; td = 1;
        rk.animate([{ transform: tf(dL, 0) }, { transform: tf(dL - H * 0.04, 0, ' scale(1.06,.92)'), offset: 0.4 }, { transform: tf(dL, 0) }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
        fl.animate([{ transform: 'scaleY(1.5)', opacity: 1 }, { transform: 'scaleY(0)', opacity: 0 }], { duration: 280, easing: 'ease-in', fill: 'forwards' });
        for (var i = 0; i < ds.length; i++) ds[i].animate([{ opacity: 0.9, transform: 'translateX(0) scale(.4)' }, { opacity: 0, transform: 'translateX(' + (i ? 1 : -1) * S * 0.17 + 'px) scale(2.6,1.3)' }], { duration: 750, easing: 'ease-out' });
        w.classList.add('lit'); d.classList.add('r256-td');
        setTimeout(fin, quick ? 380 : 800);
      };
      la.onfinish = touch; setTimeout(touch, D + 400);
    }
  } catch (e) { try { window.__r256Land = null; d.classList.remove('r256-on'); } catch (x) {} }
})();
