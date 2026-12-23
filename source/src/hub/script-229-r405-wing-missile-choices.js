// ===== Round 405c: Missiles III tap-the-moon target + convergence / spread (112, 162, 212) and Wingmen III second in-flight formation (211). Key hub_r405_cfg (device-local). script-125 asks hubR405.form2(c0, i, n) for each wingman and hubR405.aim(target, i, n) for each missile; both return null when nothing is chosen, so the old flight stays the default. A target is set by arming 'Tap the moon' in the Missiles panel and then tapping the moon once (Esc, Cancel or a tap elsewhere cancels; nothing else is intercepted). =====
(function () {
  var W = window, D = document, U = W.hubR312u; if (W.hubR405 || !U) return;
  var K = 'hub_r405_cfg', armed = false, api = W.hubR405 = { off: false };
  var F2 = [['', 'Same as start'], ['line', 'Line'], ['vee', 'Wider V'], ['file', 'Single file'], ['wide', 'Wide line'], ['split', 'Split and reform']];
  function cfg() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function put(k, v) { var o = cfg(); if (v === '' || v == null) delete o[k]; else o[k] = v; try { if (Object.keys(o).length) localStorage.setItem(K, JSON.stringify(o)); else localStorage.removeItem(K); } catch (e) {} }
  function lv(id) { try { return W.hubR312tree.lv(id) | 0; } catch (e) { return 0; } }
  api.cfg = cfg; api.set = put; api.armed = function () { return armed; };
  api.moon = function () { try { if (W.hubR312rk && W.hubR312rk.moon) return W.hubR312rk.moon(); var f = D.getElementById('fDay'), d = f.contentDocument, e = d.getElementById('countdownWrap') || d.getElementById('moonCv'), r = e.getBoundingClientRect(), fr = f.getBoundingClientRect(); if (r.width < 5) return null; return { x: fr.left + r.left + r.width / 2, y: fr.top + r.top + r.height / 2, R: Math.min(r.width, r.height) / 2 }; } catch (e) { return null; } };
  // wingmen: sideways offset in the second formation (null = keep the start formation)
  api.form2 = function (c0, i, n) { if (api.off || lv('r4') < 3) return null; var f = cfg().form2; if (!f || f === 'split') return null; return f === 'file' ? 0 : f === 'wide' ? c0 * 68 : f === 'vee' ? c0 * 52 : c0 * 34; };
  // wingmen (161): extra sideways distance at the widest point of 'Split and reform' (0 = off); zero again at launch and arrival
  api.split = function (c0, i, n) { if (api.off || lv('r4') < 3 || cfg().form2 !== 'split') return 0; return (n > 1 ? c0 : 1) * 110; };
  // missiles: tapped point on the moon (stored as a fraction of the radius, so it follows moon size) + converge / spread
  api.aim = function (tg, i, n) {
    if (api.off || lv('r5') < 3) return null; var c = cfg(), mp = api.moon() || tg, x = tg.x, y = tg.y, R = tg.R, ch = false;
    if (c.mtx != null && c.tmode === 'pick' && !(W.hubR364 && W.hubR364.cfg().tgt === 'moonlets')) { x = mp.x + c.mtx * mp.R; y = mp.y + c.mty * mp.R; ch = true; }
    if (c.spread && n > 1) { var an = i / n * 6.2832, r = Math.max(10, (tg.R || 20) * .55); x += Math.cos(an) * r; y += Math.sin(an) * r; ch = true; }
    return ch ? { x: x, y: y, R: Math.max(8, (tg.R || 20) * (c.spread ? .3 : .5)) } : null;
  };
  // wingmen: the equipped rocket look (or the default look) drawn small, nose along the heading; false = caller draws the old arrowhead
  function worn(A) { var id = W.hubR312 && W.hubR312.eqId('liv'), it = id && (A.by && A.by[id] || W.hubR312.byId[id]); if (!it && W.hubR352 && W.hubR352.defSlot && W.hubR352.defSlot('liv')) it = A.by && A.by.def_liv; return it && it.s === 'liv' ? it : null; }
  // the equipped rocket's own trail behind a wingman; pts is the engine's flat [x, y, ...] history, oldest first; false = caller draws the plain trail
  api.trail = function (cx, pts, size, t) {
    if (api.off) return false; var A = W.hubR349; if (!A || !A.trail || lv('r4') < 1) return false;
    try { var it = worn(A); if (!it) return false; var h = [], k; for (k = pts.length - 2; k >= 0; k -= 2) h.push({ x: pts[k], y: pts[k + 1] }); if (h.length < 2) return false; cx.save(); A.trail(cx, it.id, h, t || 0, size, { T: 0 }); cx.restore(); api.tn = (api.tn || 0) + 1; return true; } catch (e) { try { cx.restore(); } catch (e2) {} return false; }
  };
  api.hull = function (cx, x, y, an, al, size, t) {
    if (api.off) return false; var A = W.hubR349; if (!A || !A.paint || lv('r4') < 1) return false;
    try { var it = worn(A); if (!it) return false;
      cx.save(); cx.globalAlpha = al; A.paint(cx, it, x, y, size, t || 0, { rot: an + 1.5708, fl: 0.7, age: 3 }); cx.restore(); api.n = (api.n || 0) + 1; return true; } catch (e) { try { cx.restore(); } catch (e2) {} return false; }
  };
  // missiles: with 'Arrive together' the later launches are pulled forward / earlier ones held back so all reach the target at about the same time
  api.sync = function (ms) { if (api.off || lv('r5') < 3 || !cfg().coord || !ms || ms.length < 2) return 0; var dm = 0, i; ms = ms.filter(function (m) { return m && m.k === 'm'; }); ms.forEach(function (m) { m.__d = Math.hypot(m.tx - m.x, m.ty - m.y); if (m.__d > dm) dm = m.__d; }); ms.forEach(function (m) { m.w = Math.max(0, (dm - m.__d) / 520); }); return ms.length; };
  api.pick = function (px, py) { var m = api.moon(); if (!m) return false; var dx = (px - m.x) / m.R, dy = (py - m.y) / m.R; if (Math.hypot(dx, dy) > 1) return false; put('mtx', Math.round(dx * 100) / 100); put('mty', Math.round(dy * 100) / 100); put('tmode', 'pick'); return true; };
  function disarm() { if (armed) { armed = false; decorate(true); } }
  try { U.wire(function (doc, ofs) {
    doc.addEventListener('pointerup', function (e) { if (!armed) return; var o = ofs ? ofs() : null, x = e.clientX + (o && o.x || 0), y = e.clientY + (o && o.y || 0); if (e.target && e.target.closest && e.target.closest('#r312Shop')) return; if (api.pick(x, y)) { e.stopPropagation(); e.preventDefault(); armed = false; decorate(true); } else disarm(); }, true);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') disarm(); }, true);
  }); } catch (e) {}
  function btns(attr, list, cur) { return list.map(function (f) { return '<button type="button" class="r404-pb' + (cur === f[0] ? ' on' : '') + '" ' + attr + '="' + f[0] + '">' + f[1] + '</button>'; }).join(''); }
  function decorate(force) {
    var r = D.getElementById('r312Shop'); if (!r) return; var tp = r.querySelector('.r312-tp'); if (!tp) return; var nd = r.querySelector('.r312-nd.sel'), sel = nd ? nd.getAttribute('data-i') : '', old = tp.querySelector('.r405-wm');
    if ((sel !== 'r4' && sel !== 'r5') || lv(sel) < 3) { if (old) old.remove(); return; }
    var c = cfg(), key = sel + '|' + (c.form2 || '') + '|' + c.tmode + '|' + c.mtx + '|' + c.mty + '|' + (c.spread ? 1 : 0) + (c.coord ? 'c' : '') + '|' + (armed ? 1 : 0); if (old && !force && old.getAttribute('data-k') === key) return; if (old) old.remove();
    var el = D.createElement('div'); el.className = 'r404-pin r118-box r405-wm'; el.setAttribute('data-k', key);
    if (sel === 'r4') el.innerHTML = '<b>In-flight formation</b><p>The wingmen change to this shape part-way to the moon.</p><div class="r404-pr">' + btns('data-w2', F2, c.form2 || '') + '</div>';
    else el.innerHTML = '<b>Missile target</b><p>' + (c.tmode === 'pick' ? 'Aimed at the point you tapped on the moon.' : 'Aimed at the middle of the moon (default).') + '</p><div class="r404-pr"><button type="button" class="r404-pb' + (armed ? ' on' : '') + '" data-mt="arm">' + (armed ? 'Tap the moon now (cancel)' : 'Tap the moon') + '</button><button type="button" class="r404-pb' + (c.tmode === 'pick' ? '' : ' on') + '" data-mt="centre">Moon centre</button></div><div class="r404-pr"><button type="button" class="r404-pb' + (c.spread ? '' : ' on') + '" data-mt="conv">All on one point</button><button type="button" class="r404-pb' + (c.coord ? ' on' : '') + '" data-mt="coord">Arrive together</button><button type="button" class="r404-pb' + (c.spread ? ' on' : '') + '" data-mt="spread">Spread round it</button></div>';
    el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.hasAttribute('data-w2')) put('form2', b.getAttribute('data-w2'));
      else { var m = b.getAttribute('data-mt'); if (m === 'arm') armed = !armed; else if (m === 'centre') { armed = false; put('tmode', ''); put('mtx', ''); put('mty', ''); } else if (m === 'coord') put('coord', cfg().coord ? '' : 1); else if (m === 'conv') put('spread', ''); else if (m === 'spread') put('spread', 1); }
      decorate(true); });
    tp.appendChild(el);
  }
  var tm = 0; api.decorate = decorate;
  setInterval(function () { var r = D.getElementById('r312Shop'); if (r && !r.__r405) { r.__r405 = 1; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { decorate(); } catch (e) {} }, 90); }).observe(r, { childList: true, subtree: true }); } }, 700);
})();
