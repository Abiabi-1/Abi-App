  // ---- blood moon: your moon artwork, lit by phase (0 = new moon ... 1 = full moon, waxing: right side lights first) ----
  // No outline: the edge is only the moon itself, a soft terminator, limb darkening and a corona that grows with the phase.
  var MOON_IMG = null, MOON_READY = false, MOON_SRC = '', MOON_PENDING = [];
  function moonImg(cb) {
    var want = window.__moonURL || '@@MOON@@';
    if (MOON_IMG && MOON_SRC !== want) { var oq = MOON_IMG._q || []; MOON_READY = false; MOON_IMG = null; var nq = oq; MOON_PENDING = nq; }   // palette changed: reload the re-tinted artwork
    if (MOON_READY) return cb(MOON_IMG);
    if (!MOON_IMG) { var im = MOON_IMG = new Image(); MOON_SRC = want; im._q = MOON_PENDING; MOON_PENDING = []; im.onload = function () { if (MOON_IMG !== im) return; MOON_READY = true; im._q.forEach(function (f) { f(im); }); }; im.src = want; }
    MOON_IMG._q.push(cb);
  }
  // palette-aware glow colours: null palette = the original blood red literals
  function pcol(i, j, m, fb) { var P = window.__palRGB; if (!P) return fb; var a = P[i], b = P[j]; return [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * m); }).join(','); }
  function moonDraw(cv, f, over, soft) {
    var dpr = Math.min(2.5, window.devicePixelRatio || 1), css = cv.clientWidth || cv.width || 120, S = Math.round(css * dpr);
    if (cv.width !== S) { cv.width = S; cv.height = S; }
    moonImg(function (img) {
      var x = cv.getContext('2d'), c = S / 2, r = S / 2 * 0.62; f = Math.max(0, Math.min(1, f)); var sh = Math.pow(f, 1.4);
      x.clearRect(0, 0, S, S); x.globalCompositeOperation = 'source-over';
      // corona: wide soft haze + tight bloom, both grow with the phase (new moon barely glows, full moon blazes)
      if (soft) {
        // smooth, ringless glow: gaussian-like falloff that reaches exactly zero at the canvas edge
        x.globalCompositeOperation = 'lighter';
        var cH = pcol(3, 1, 0.45, '176,16,36'), cB = pcol(1, 2, 0.38, '236,52,64'), R = S / 2 - r, gh = x.createRadialGradient(c, c, r * 0.8, c, c, S / 2), gb = x.createRadialGradient(c, c, r * 0.8, c, c, S / 2), k, ex = over ? 0.06 : 0;
        for (k = 0; k <= 16; k++) {
          var t = k / 16, d = (r * 0.8 + t * (S / 2 - r * 0.8) - r) / r, u = Math.max(0, d), edge = Math.pow(1 - t, 2);
          gh.addColorStop(t, 'rgba(' + cH + ',' + ((0.05 + 0.24 * sh + ex) * Math.exp(-0.4 * u * u) * edge).toFixed(4) + ')');
          gb.addColorStop(t, 'rgba(' + cB + ',' + ((0.09 + 0.34 * sh + ex) * Math.exp(-4 * u * u) * edge).toFixed(4) + ')');
        }
        x.fillStyle = gh; x.fillRect(0, 0, S, S); x.fillStyle = gb; x.fillRect(0, 0, S, S);
        x.globalCompositeOperation = 'source-over';
      } else {
        var g1 = x.createRadialGradient(c, c, r * 0.9, c, c, S / 2), k1 = pcol(1, 1, 0, '205,22,40'), k3 = pcol(3, 3, 0, '150,10,28'), k0 = pcol(0, 0, 0, '120,0,16'), k2 = pcol(2, 2, 0, '255,70,84');
        g1.addColorStop(0, 'rgba(' + k1 + ',' + (0.05 + 0.55 * sh + (over ? 0.1 : 0)) + ')'); g1.addColorStop(0.35, 'rgba(' + k3 + ',' + (0.02 + 0.22 * sh) + ')'); g1.addColorStop(1, 'rgba(' + k0 + ',0)');
        x.fillStyle = g1; x.fillRect(0, 0, S, S);
        var g2 = x.createRadialGradient(c, c, r * 0.97, c, c, r * 1.22);
        g2.addColorStop(0, 'rgba(' + k2 + ',' + (0.10 + 0.5 * sh) + ')'); g2.addColorStop(1, 'rgba(' + k2 + ',0)'); x.fillStyle = g2; x.fillRect(0, 0, S, S);
      }
      // the moon
      x.save(); x.beginPath(); x.arc(c, c, r, 0, Math.PI * 2); x.clip();
      x.drawImage(img, c - r, c - r, 2 * r, 2 * r);
      var lb = x.createRadialGradient(c - r * 0.12, c - r * 0.1, r * 0.35, c, c, r * 1.02); lb.addColorStop(0, 'rgba(0,0,0,0)'); lb.addColorStop(0.72, 'rgba(10,0,2,0.18)'); lb.addColorStop(1, 'rgba(8,0,2,0.78)'); x.fillStyle = lb; x.fillRect(0, 0, S, S);
      // shadow with a soft terminator (several feathered passes keep it smooth on every browser)
      if (f < 0.995) {
        var a0 = r * Math.abs(1 - 2 * f), N = 7, fe = r * 0.07;
        for (var i = 0; i < N; i++) {
          var a = Math.max(0.01, a0 + (i - (N - 1) / 2) * fe / (N / 2));
          x.beginPath(); x.moveTo(c, c - r); x.arc(c, c, r, -Math.PI / 2, Math.PI / 2, true);
          x.ellipse(c, c, a, r, 0, Math.PI / 2, -Math.PI / 2, f >= 0.5 ? false : true);
          x.closePath(); x.fillStyle = 'rgba(2,0,1,' + (0.93 / N * 1.9) + ')'; x.fill();
        }
      }
      x.restore();
    });
  }
  function moonPhaseName(f) { return f < 0.04 ? 'New moon' : f < 0.46 ? 'Crescent' : f < 0.54 ? 'Half moon' : f < 0.96 ? 'Gibbous' : 'Full moon'; }
