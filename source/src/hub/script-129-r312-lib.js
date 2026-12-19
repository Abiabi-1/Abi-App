// ===== Round 312 shared helpers for the add-on scripts (own canvas, frame wiring, engine access). =====
(function () {
  var W = window, D = document; if (W.hubR312u) return;
  var U = {
    lv: function (i) { var n = performance.now(); if (n - U.lvAt > 400) { U.lvAt = n; U.lvC = {}; } if (U.lvC[i] === undefined) { try { U.lvC[i] = W.hubR312tree.lv(i); } catch (e) { U.lvC[i] = 0; } } return U.lvC[i]; }, lvAt: 0, lvC: {},
    col: function () { try { var l = (W.hubR312 && W.hubR312.livery && W.hubR312.livery()) || ''; if (l) return l; return getComputedStyle(D.documentElement).getPropertyValue('--t2-rgb').trim() || '255,170,120'; } catch (e) { return '255,170,120'; } },
    ast: function () { try { return W.hubR269a && W.hubR269a.b(); } catch (e) { return null; } },
    mls: function () { try { return (W.hubR269a && W.hubR269a.raw()) || []; } catch (e) { return []; } },
    disc: function () { try { return W.hubR269a && W.hubR269a.disc(); } catch (e) { return null; } },
    inUi: function (t) { return t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],#r312Shop,#r312Pg,#r312Fl,#r312Ls,#r269Ast,#r270Lay,.r270-ml,#r191Moon'); },
    moon: function () { try { var f = D.getElementById('fDay'), d = f.contentDocument, e = d.getElementById('countdownWrap') || d.getElementById('moonCv'), r = e.getBoundingClientRect(), fr = f.getBoundingClientRect(); if (r.width < 5) return null; var x = fr.left + r.left + r.width / 2, y = fr.top + r.top + r.height / 2; if (y < -50 || y > innerHeight + 50) return null; return { x: x, y: y, R: Math.min(r.width, r.height) / 2 }; } catch (e) { return null; } },
    canvas: function (id, z) { var c = D.getElementById(id); if (c) return c; c = D.createElement('canvas'); c.id = id; c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:' + (z || 7); D.body.appendChild(c); U.fit(c); W.addEventListener('resize', function () { U.fit(c); }); return c; },
    fit: function (c) { var d = Math.min(2, W.devicePixelRatio || 1); c.width = Math.round(innerWidth * d); c.height = Math.round(innerHeight * d); c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); },
    wire: function (fn) {   // fn(doc, offsetFn) once per document (hub + both frames)
      function all() { fn(D, function () { return [0, 0]; }); ['fDay', 'fDeals'].forEach(function (id) { try { var f = D.getElementById(id), d = f && f.contentDocument; if (d && d.body) fn(d, function () { var r = f.getBoundingClientRect(); return [r.left, r.top]; }); } catch (e) {} }); }
      all(); setInterval(all, 2000);
    },
    // one shared animation loop manager: add(fn) runs fn(dt, now) until it returns false
    loops: [], raf: 0, last: 0,
    add: function (fn) { U.loops.push(fn); if (!U.raf) { U.last = performance.now(); U.raf = requestAnimationFrame(U.step); } },
    step: function (now) { var dt = Math.min(.05, (now - U.last) / 1000); U.last = now; U.loops = U.loops.filter(function (f) { try { return f(dt, now) !== false; } catch (e) { return false; } }); U.raf = U.loops.length ? requestAnimationFrame(U.step) : 0; },
    on: function (name, fn) { (U.h[name] = U.h[name] || []).push(fn); }, h: {},
    emit: function (name, a, b, c) { (U.h[name] || []).forEach(function (f) { try { f(a, b, c); } catch (e) {} }); }
  };
  W.hubR312u = U;
})();
