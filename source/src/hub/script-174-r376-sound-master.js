/* R376 item 244: one shared soft limiter for every sound that goes straight to the speakers (item sounds from script-152 / 155 / 167 each made their own AudioContext with no limiter, so several at once added up harshly). Sounds that already pass a compressor (the orbit engine) are left alone. */
(function () {
  'use strict'; var W = window; if (W.hubR376s) return;
  try {
    var AN = W.AudioNode, AD = W.AudioDestinationNode, DC = W.DynamicsCompressorNode; if (!AN || !AD || !DC) return;
    var M = new WeakMap(), oc = AN.prototype.connect, made = 0;
    function master(dest) { var c = dest.context, m = M.get(c); if (m) return m; try { var g = c.createGain(); g.gain.value = 0.5; var k = c.createDynamicsCompressor(); k.threshold.value = -14; k.knee.value = 12; k.ratio.value = 8; k.attack.value = 0.003; k.release.value = 0.2; var w = c.createWaveShaper(), cv = new Float32Array(2048); for (var i = 0; i < 2048; i++) cv[i] = Math.tanh((i / 1023.5 - 1) * 1.2) / Math.tanh(1.2) * 0.98; w.curve = cv; oc.call(g, k); oc.call(k, w); oc.call(w, dest); M.set(c, g); made++; return g; } catch (e) { return dest; } }
    AN.prototype.connect = function (t, a, b) { try { if (t instanceof AD && !(this instanceof DC) && this.__r376 !== 1) { var m = master(t); if (m !== t) return oc.call(this, m, a, b); } } catch (e) {} return oc.apply(this, arguments); };
    W.hubR376s = { masters: function () { return made; }, version: 1 };
  } catch (e) {}
})();
