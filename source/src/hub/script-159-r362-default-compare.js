// ===== Round 362: Legendary / Mythic showroom: compare with the default look (brief 97), actual-size preview for every kind (91), replay idle -> action -> reaction -> idle (93). Cosmetic, draws only. =====
(function () {
  var W = window, D = document; if (W.hubR362) return;
  var st = { id: '', t0: 0, raf: 0 }, DEF = { ast: 'def_ast', liv: 'def_liv', mlt: 'def_mlt', gate: 'def_gate' };
  function A() { return W.hubR349; }
  function item(id) { var a = A(); return a && ((a.by && a.by[id]) || (W.hubR312 && W.hubR312.byId[id])); }
  function stageOf(id) { try { return W.hubR351l.view(id) || 1; } catch (e) { return 1; } }
  function isTop(id) { return /^(lg_|my_|sr_)/.test(id) || (W.hubR351l && W.hubR351l.count && W.hubR351l.count[id] > 1); }
  function react(u) { return u < 0.5 ? 0 : u < 0.8 ? (u - 0.5) / 0.3 : u < 2.2 ? Math.max(0, 1 - (u - 0.8) / 1.4) : 0; }   // idle 0.5 s, action 0.3 s, reaction fades 1.4 s, idle again
  function draw() {
    st.raf = 0; var cs = D.querySelectorAll('canvas[data-r362]'); if (!cs.length || !A()) return; if (!W.hubCatalog.visible(cs[0])) { if (W.hubCatalog.toolsOpen(cs[0])) st.raf = requestAnimationFrame(draw); return; }
    var it = item(st.id); if (!it) return; var df = item(DEF[it.s]), t = performance.now() / 1000, u = ((performance.now() - st.t0) / 1000) % 4, rx = react(u), sg = stageOf(st.id);
    [].forEach.call(cs, function (c) {
      var k = c.getAttribute('data-r362'), x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h); x.fillStyle = '#04040a'; x.fillRect(0, 0, w, h);
      var isDef = k.charAt(0) === 'd', target = isDef ? df : it, big = k.charAt(1) === 'b', sz = big ? (it.s==='liv'?104:it.s==='gate'?65:39) : (it.s === 'mlt' ? 14 : it.s === 'ast' ? 22 : it.s === 'liv' ? 20 : 34);
      if (target) { try { A().paint(x, target, w / 2, h / 2, sz, t, isDef ? { react: rx, rot: 0.4 } : { stage: sg, react: rx, rot: 0.4, ca: 0.6 }); } catch (e) {} }
      x.fillStyle = 'rgba(255,255,255,.65)'; x.font = '10px system-ui'; x.fillText((isDef ? 'Default' : 'This look') + (big ? '' : ' · actual size'), 6, 12);
    });
    if(!W.hubMotion.reduced()&&!W.hubR349s.view().pz)st.raf = requestAnimationFrame(draw);
  }
  function block(id) { var it = item(id); if (!it || !DEF[it.s]) return ''; return '<div class="r362-x r118-box" data-k="' + id + '|' + stageOf(id) + '"><b>Compare with the default</b><div class="r362-c"><canvas data-r362="db" width="190" height="130"></canvas><canvas data-r362="tb" width="190" height="130"></canvas></div><div class="r362-c"><canvas data-r362="da" width="120" height="70"></canvas><canvas data-r362="ta" width="120" height="70"></canvas></div><button class="r312-b" data-r362="rep">Replay idle · action · reaction</button></div>'; }
  function decorate() {
    var host = D.querySelector('#r312Shop .r351-stg'); var old = D.querySelector('#r312Shop .r362-x'); if (!host) { if (old) old.remove(); return; }
    var e = host.querySelector('[data-i]'), id = e ? e.getAttribute('data-i') : ''; if (!id || !isTop(id)) { if (old) old.remove(); return; }
    var key = id + '|' + stageOf(id); if (old && old.getAttribute('data-k') === key) { if (!st.raf) st.raf = requestAnimationFrame(draw); return; } if (old) old.remove();
    var h = block(id); if (!h) return; var w = D.createElement('div'); w.innerHTML = h; (host.closest('.r349-disp').querySelector('.tools430') || host.parentNode).appendChild(w.firstChild); st.id = id; st.t0 = performance.now(); if (!st.raf) st.raf = requestAnimationFrame(draw);
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r362="rep"]'); if (b) { st.t0 = performance.now(); e.stopPropagation(); } }, true);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r362) { r.__r362 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); } decorate(); } catch (e) {} }, 700);
  W.hubR362 = { kick: function () { if (!st.raf) st.raf = requestAnimationFrame(draw); }, block: block, react: react, version: 1 };
})();
