// ===== Round 424 (R16): the first time a Mythic item is equipped it gets a 10 s opening scene, drawn with the item's own painter. Tap or Escape skips. =====
(function () {
  var W = window, D = document; if (W.hubR424) return; var api = W.hubR424 = { off: false, dur: 10000 }, KS = 'hub_r424_seen', ov = null, last = null;
  function seen() { try { var a = JSON.parse(localStorage.getItem(KS) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  api.seen = seen;
  api.close = function () { if (ov) { ov.remove(); ov = null; D.removeEventListener('keydown', esc, true); } };
  function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); api.close(); } }
  api.play = function (item) {
    if (api.off || !item || !W.hubR349) return false; api.close();
    ov = D.createElement('div'); ov.id = 'r424Scene'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', item.n + ' opening scene. Tap to skip.'); ov.style.cssText = 'position:fixed;inset:0;z-index:2147483250;background:#000';
    var cv = D.createElement('canvas'), dpr = Math.min(2, W.devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; cv.style.cssText = 'width:100%;height:100%'; ov.appendChild(cv); var x = cv.getContext('2d'); x.scale(dpr, dpr);
    ov.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); api.close(); }); D.addEventListener('keydown', esc, true); D.body.appendChild(ov);
    var t0 = performance.now(), me = ov, col = (item.c && typeof item.c[0] === 'number' ? item.c : [255, 200, 120]).join(','), size = Math.min(w, h) * (item.s === 'liv' ? 0.45 : item.s === 'gate' ? 0.28 : 0.2), stars = [], i;
    for (i = 0; i < 120; i++) stars.push({ a: i * 2.39996, d: 20 + (i * 37) % Math.max(w, h), s: 0.5 + (i % 3) * 0.6 });
    (function frame(now) {
      if (ov !== me) return; var u = Math.max(0, now - t0) / api.dur; if (u >= 1) { api.close(); return; } var t = now / 1000, cx = w / 2, cy = h * 0.45;
      x.clearRect(0, 0, w, h); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      var gather = Math.min(1, u / 0.3); stars.forEach(function (s) { var d = s.d * (1 - gather * 0.85) + size * 0.9 * gather, a = s.a + t * 0.3 * (1 + gather); x.fillStyle = 'rgba(' + col + ',' + (0.3 + 0.6 * gather * (u < 0.35 ? 1 : 0.35)).toFixed(2) + ')'; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s.s, 0, 6.2832); x.fill(); });
      if (u > 0.28 && u < 0.45) { var f = (u - 0.28) / 0.17; x.strokeStyle = 'rgba(' + col + ',' + (1 - f).toFixed(2) + ')'; x.lineWidth = 6 * (1 - f) + 1; x.beginPath(); x.arc(cx, cy, size * (0.5 + f * 3), 0, 6.2832); x.stroke(); }
      if (u >= 0) { x.save(); x.globalAlpha = Math.min(1, .3 + u * 10);
        var first = Math.max(0, 1-u*3), k = 1+first*(item.s==='liv'?.35:.55);
        if (item.s==='liv') {cy += first*h*.14; cx += Math.sin(u*6.28)*w*.05;}
        if (item.s==='mlt') {cx += first*w*.14; cy -= first*h*.06;}
        if (item.s==='gate') k = 1-.66*first;
         try { W.hubR349.paint(x, item, cx, cy, size * k, t, { stage: W.hubR351l.cur(item.id), asm:1-first*.6, age:u*10, bank:Math.sin(u*6.28)*.46, rot:item.s==="ast"?-.7*first:0, react:Math.max(0,1-Math.abs(.44-u)*10) }); } catch (e) {} x.restore(); }
      if (u > 0.55) { x.globalAlpha = Math.min(1, (u - 0.55) / 0.1); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 ' + Math.round(Math.min(30, w / 16)) + 'px Sora,system-ui,sans-serif'; x.fillText(item.n, cx, h * 0.8, w - 32); x.font = '500 14px Sora,system-ui,sans-serif'; x.fillStyle = 'rgb(' + col + ')'; x.fillText('Mythic', cx, h * 0.8 + 26); x.globalAlpha = 1; }
      requestAnimationFrame(frame);
    })(t0);
    return true;
  };
  api.check = function () {
    var H = W.hubR312; if (!H || api.off) return null; var eq = H.shop().eq, ids = Array.from(new Set(Object.keys(eq).filter(k=>!k.startsWith('abl')).concat('abl').flatMap(function (k) { return H.eqAll(k); }))), myth = ids.filter(function (id) { var i = H.byId[id]; return i && i.r === 'm'; });
    if (last === null) { last = myth; var v = seen(); myth.forEach(function (id) { if (v.indexOf(id) < 0) v.push(id); }); try { localStorage.setItem(KS, JSON.stringify(v)); } catch (e) {} return null; }   // already worn when the page opened: no scene
    var fresh = myth.filter(function (id) { return last.indexOf(id) < 0 && seen().indexOf(id) < 0; })[0]; last = myth; if (!fresh) return null;
    var s = seen(); s.push(fresh); try { localStorage.setItem(KS, JSON.stringify(s)); } catch (e) {} if(!W.hubMotion?.reduced()) api.play(H.byId[fresh]); return fresh;
  };
  setInterval(function () { try { if (!D.hidden) api.check(); } catch (e) {} }, 700);
})();
