// ===== Round 386: Mythic showroom tools (brief 142, 193, 194, 195, 198, 199, 200, 147) + Sleeping Titan plate lift (124). A block under the stage gallery for the 17 Mythics: replay single moments, spotlights, progression strip, showcase, normal-lighting switch, sound preview. Draws only; changes no stage, item or setting except the local scene flag. =====
(function () {
  var W = window, D = document; if (W.hubR386) return;
  var MY = ['sr_world', 'sr_void', 'my_sovereign', 'my_observatory', 'my_infobs', 'sr_forge', 'sr_titan', 'sr_prism', 'my_weaver', 'my_eclipse', 'my_garden', 'my_crown', 'my_cosmos', 'my_timekeeper', 'my_pulsar', 'my_seed', 'my_mirror'];
  var st = { id: '', mom: 'idle', spot: 'whole', t0: 0, raf: 0 }, SP = { whole: [1, 0, 0], core: [2.4, 0, 0], parts: [1.7, 0, -14], detail: [3.4, 10, 8] };
  try { if (!D.getElementById('hubR386st')) { var sy = D.createElement('style'); sy.id = 'hubR386st'; sy.textContent = '.r386-x{margin:10px 0;padding:10px;display:grid;gap:8px}.r386-x canvas[data-r386=mom]{width:100%;max-width:300px;border-radius:12px;background:#04040a}.r386-mm{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.r386-sp{display:flex;gap:6px;overflow-x:auto}.r386-sp figure{margin:0;text-align:center;font-size:10px;color:#9aa}.r386-sp canvas{width:90px;height:70px;border-radius:8px;background:#04040a}'; D.head.appendChild(sy); } } catch (e0) {}
  function A() { return W.hubR349; }
  function item(id) { var a = A(); return a && ((a.by && a.by[id]) || (W.hubR312 && W.hubR312.byId[id])); }
  function sm(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function maxSt(id) { try { return W.hubR351l.count[id] || 1; } catch (e) { return 1; } }
  function unl(id) { try { return W.hubR351l.unlocked(id); } catch (e) { return 1; } }
  function viewSt(id) { try { return W.hubR351l.view(id) || 1; } catch (e) { return 1; } }
  function impact(u) { return u < 0.5 ? 0 : u < 0.8 ? (u - 0.5) / 0.3 : u < 2.2 ? Math.max(0, 1 - (u - 0.8) / 1.4) : 0; }
  function moms(it) { var m = [['idle', 'Idle'], ['flight', 'Flight']]; if (it.s !== 'liv') m.push(['impact', 'Impact']); if (it.s === 'gate') m.push(['trav', 'Traversal']); if (it.s === 'mlt' || it.s === 'gate') m.push(['align', 'Alignment']); m.push(['ret', 'Return']); return m; }
  // options for a moment at time u (seconds, loops every 3 s; the showcase runs 10 s)
  function opts(it, mom, u) {
    var o = { rot: 0.4, fl: 0.62, ca: 0.6 }, loop = u % 3;
    if (mom === 'show') { var p = u % 10; if (p < 1.5) { o.asm = sm(p / 1.5); return o; } if (p < 3.5) return o; if (p < 5.5) { o.fv = 0.6 + 0.4 * Math.sin(p * 2); o.fl = 0.95; o.fin = 0; return o; } if (p < 8) { o.react = impact(p - 5.5 + 0.5); o.fl = 0.95; return o; } o.fin = sm((p - 8) / 2); o.react = 0; return o; }
    if (mom === 'flight') { o.fv = 0.65 + 0.35 * Math.sin(u * 2); o.fl = 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(u * 2)); }
    else if (mom === 'impact') o.react = impact(loop);
    else if (mom === 'trav') { o.react = impact(loop); o.side = loop < 1.5 ? 'n' : 'x'; }
    else if (mom === 'align') o.react = 0.6 + 0.4 * Math.sin(u * 2.2);
    else if (mom === 'ret') { o.fin = sm(loop / 2.4); o.react = Math.max(0, 1 - loop / 2.4); }
    return o;
  }
  function paintTo(c, it, sg, o, spot, light, t) {
    var x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h); x.fillStyle = '#04040a'; x.fillRect(0, 0, w, h);
    var s = it.s === 'mlt' ? 30 : it.s === 'ast' ? 40 : it.s === 'liv' ? Math.min(142,h*.8) : it.s==='gate'?Math.min(100,h*.55):Math.min(56,h*.38), S = SP[spot] || SP.whole; x.save(); x.translate(w / 2, h / 2); x.scale(S[0], S[0]); x.translate(-w / 2 + S[1], -h / 2 + S[2]);
    o.stage = sg; var side = o.side; if (side) W.__r383side = side;
    try { A().paint(x, it, w / 2, h / 2, s, t, o); } catch (e) {} if (side) W.__r383side = '';
    x.restore();
    if (light && W.hubR385 && W.hubR385.scene && W.hubR385.drawScene) { try { W.hubR385.drawScene(x, it.id, w, h, t); } catch (e2) {} }
  }
  function draw() {
    st.raf = 0; var mc = D.querySelector('canvas[data-r386="mom"]'), strip = D.querySelectorAll('canvas[data-r386="st"]'); if (!A() || (!mc && !strip.length)) return; if (!W.hubCatalog.visible(mc)) { if (W.hubCatalog.toolsOpen(mc)) st.raf = requestAnimationFrame(draw); return; }
    var it = item(st.id); if (!it) return;
    var t = performance.now() / 1000, u = (performance.now() - st.t0) / 1000, sg = viewSt(st.id);
    if (mc) paintTo(mc, it, sg, opts(it, st.mom, u), st.spot, true, t);
    [].forEach.call(strip, function (c) { if(c.__still)return;c.__still=true; var n = +c.getAttribute('data-n'); paintTo(c, it, n, { rot: 0.4, fl: 0.62 }, 'whole', false, t); });
    if(!W.hubMotion.reduced()&&!W.hubR349s.view().pz)st.raf = requestAnimationFrame(draw);
  }
  function block(id) {
    var it = item(id); if (!it) return ''; var n = maxSt(id), u = unl(id), h = '<div class="r386-x r118-box" data-k="' + id + '|' + viewSt(id) + '"><b>' + (it.r === 'l' ? 'Legendary' : 'Mythic') + ' tools</b><div class="r386-mm">';
    moms(it).forEach(function (m) { h += '<button type="button" class="r312-b' + (st.mom === m[0] ? ' on' : '') + '" data-r386="mom" data-v="' + m[0] + '">' + m[1] + '</button>'; });
    h += '<button type="button" class="r312-b" data-r386="mom" data-v="show">Play showcase</button></div><div class="r386-mm">';
    [['whole', 'Whole'], ['core', 'Core'], ['parts', 'Outer parts'], ['detail', 'Detail']].forEach(function (s) { h += '<button type="button" class="r312-b' + (st.spot === s[0] ? ' on' : '') + '" data-r386="spot" data-v="' + s[0] + '">' + s[1] + '</button>'; });
    h += '</div><canvas data-r386="mom" width="300" height="190" aria-label="Moment preview"></canvas><div class="r386-sp">';
    for (var i = 1; i <= n; i++) h += '<figure style="opacity:' + (i <= u ? 1 : 0.45) + '"><canvas data-r386="st" data-n="' + i + '" width="90" height="70"></canvas><figcaption>Stage ' + i + (i > u ? ' · locked' : '') + '</figcaption></figure>';
    h += '</div><div class="r386-mm">' + (W.hubR385 && W.hubR385.themes && W.hubR385.themes.indexOf(id) < 0 ? '' : '<label><input type="checkbox" data-r386="light"' + (W.hubR385 && W.hubR385.scene === false ? '' : ' checked') + '> Themed lighting</label>') + '<button type="button" class="r312-b" data-r386="snd">Hear it</button></div></div>';
    return h;
  }
  function decorate() {
    var host = D.querySelector('#r312Shop .r351-stg'), old = D.querySelector('#r312Shop .r386-x'); if (!host) { if (old) old.remove(); return; }
    var e = host.querySelector('[data-i]'), id = e ? e.getAttribute('data-i') : ''; if (!id || MY.indexOf(id) < 0) { if (old) old.remove(); return; }
    var key = id + '|' + viewSt(id); if (old && old.getAttribute('data-k') === key) { if (!st.raf) st.raf = requestAnimationFrame(draw); return; } if (old) old.remove();
    if (st.id !== id) { st.mom = 'idle'; st.spot = 'whole'; } st.id = id; st.t0 = performance.now(); var w = D.createElement('div'); w.innerHTML = block(id); (host.closest('.r349-disp').querySelector('.tools430') || host.parentNode).appendChild(w.firstChild); if (!st.raf) st.raf = requestAnimationFrame(draw);
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-r386]'); if (!b) return; var k = b.getAttribute('data-r386'), v = b.getAttribute('data-v');
    if (k === 'mom') { st.mom = v; st.t0 = performance.now(); } else if (k === 'spot') st.spot = v; else if (k === 'snd') { try { W.hubR356l && W.hubR356l.sfx(st.id, 'try'); } catch (e1) {} e.stopPropagation(); return; } else return;
    var x = D.querySelector('#r312Shop .r386-x'); if (x) { [].forEach.call(x.querySelectorAll('[data-r386="' + k + '"]'), function (q) { q.classList.toggle('on', q.getAttribute('data-v') === v); }); } e.stopPropagation();
  }, true);
  D.addEventListener('change', function (e) { var b = e.target; if (b && b.getAttribute && b.getAttribute('data-r386') === 'light' && W.hubR385) W.hubR385.scene = !!b.checked; }, true);
  setInterval(function () { try { var r = D.getElementById('r312Shop'); if (r && !r.__r386) { r.__r386 = 1; var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 80); }).observe(r, { childList: true, subtree: true }); decorate(); } } catch (e) {} }, 700);
  // 124 Sleeping Titan: plates lift one after another before the impact ring (stage 4+)
  var A0 = null;
  function hook() { var a = A(); if (!a || A0) return; A0 = a.paint; a.paint = function (x, item2, cx, cy, size, t, o) { A0.apply(this, arguments); if (!item2 || item2.id !== 'sr_titan') return; var rx = o && o.react ? Math.max(0, Math.min(1, o.react)) : 0, sg = (o && (o.stage || o.st)) || (W.hubR351l && W.hubR351l.cur('sr_titan')) || 1; if (sg < 4 || rx < 0.03) return; try { x.save(); for (var i = 0; i < 5; i++) { var q = sm((1 - rx) * 0 + rx * 2.6 - i * 0.35); if (q <= 0.02) continue; var a2 = i * 1.2566 + 0.4, d = size * (0.98 + 0.22 * q); x.strokeStyle = 'rgba(60,45,40,' + (0.85 * q).toFixed(3) + ')'; x.lineWidth = Math.max(1, size * 0.11); x.beginPath(); x.arc(cx, cy, d, a2 - 0.35, a2 + 0.35); x.stroke(); x.strokeStyle = 'rgba(255,200,130,' + (0.7 * q).toFixed(3) + ')'; x.lineWidth = Math.max(0.6, size * 0.03); x.beginPath(); x.arc(cx, cy, d + size * 0.06, a2 - 0.3, a2 + 0.3); x.stroke(); } x.restore(); } catch (e) {} }; }
  hook();
  W.hubR386 = { kick: function () { if (!st.raf) st.raf = requestAnimationFrame(draw); }, mythics: MY, opts: opts, block: block, state: st, version: 1 };
})();
