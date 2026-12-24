// ===== Round 349: shop showroom. Wraps the existing shop screen (script-116) without changing its actions: starfield, big item view, real-item cards, compare, rotate, try effect, equip transition, collection markers. Everything is added after each render of #r312Shop. =====
(function () {
  var W = window, D = document; if (W.hubR349s) return;
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' }, RCOL = { c: '154,164,178', r: '90,169,255', e: '179,107,255', l: '255,180,58', m: '255,90,122' };
  var CN = { ast: 'Asteroid', liv: 'Rocket', mlt: 'Moonlet', gate: 'Portal skin', thm: 'Theme', ttl: 'Title', abl: 'Ability', gun: 'Gun skin' };
  var activeCards=new Set(), observer=null, hover=null, scrollUntil=0, zoom = 1, spd = 1, pz = 0, bt = 0, ZM = [1, 1.35, 1.8, 2.4];
  var FXD = { sr_basalt: 'Changes the asteroid. Dark rock with faint red cracks; the cracks warm when it hits the moon.', sr_froststone: 'Changes the asteroid. Pale mineral patches and cool dust; shows best while it turns.', sr_ironstone: 'Changes the asteroid. Metallic flecks that catch the light as it rotates.', sr_dusttrail: 'Changes the rocket. Matte hull with a soft glowing dust trail.', sr_surveyor: 'Changes the rocket. Slim survey hull with a steady engine light.', sr_quiet: 'Changes the moonlets. Smooth grey bodies with craters of different sizes.', sr_glacier: 'Changes the asteroid. Blue-white ice seams over dark rock with a cold glow.', sr_emberforge: 'Changes the asteroid. Molten cracks and rising embers; brighter on impact.', sr_verdant: 'Changes the asteroid. Branching green veins with small fragments near them.', sr_comet: 'Changes the rocket. Swept fins and a narrow comet streak that widens behind it.', sr_twinflare: 'Changes the rocket. Two separate engines with two twisting trails.', sr_halo: 'Changes the moonlets. A thin broken ring around each one.', sr_tidal: 'Changes the portal. Slow idle ripples; a stronger wave when something crosses.', sr_eclipse: 'Changes the asteroid. Dark core with arches around it; the arches light up on impact.', sr_storm: 'Changes the asteroid. Fragments around a bright core with arcs between them; it brightens on impact and the fragments lag when it speeds up.', sr_bloom: 'Changes the asteroid. Blades that open around the core on impact.', sr_cathedral: 'Changes the rocket. Gothic hull with rings around the engine.', sr_phantom: 'Changes the rocket. A translucent echo behind the hull that ends in a star trail.', sr_orrery: 'Changes the moonlets. Small rings turning at different angles and speeds.', sr_horizon: 'Changes the portal. Fragments drift around the opening and spread when something crosses.' };
  var ov = null, obs = null, busy = false, sel = null, cmp = false, rotOff = {}, tReact = 0, asmT0 = 0, trans = null, raf = 0, last = 0, sky = null, stars = null, skyAt = 0;
  function A() { return W.hubR349; } function H() { return W.hubR312; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lean() { return !!W.__r348lean || W.hubMotion?.quality()===2; }
  function item(id) { var h = H(); return h && h.byId ? h.byId[id] : null; }
  function drawable(i) { return !!i && A() && A().has(i); }
  function curTab() { var b = ov && ov.querySelector('.r312-tb.on'); return b ? b.getAttribute('data-i') : ''; }

  // ---------- starfield ----------
  function mkStars() { var r = 7, a = []; for (var i = 0; i < 170; i++) { r = (r * 1664525 + 1013904223) >>> 0; var x = r / 4294967296; r = (r * 1664525 + 1013904223) >>> 0; var y = r / 4294967296; r = (r * 1664525 + 1013904223) >>> 0; var z = r / 4294967296; a.push([x, y, 0.4 + z * 1.1, z, i % 7 === 0]); } return a; }
  var skyG = null;
  function drawSky(t) {
    if (!sky || !sky.isConnected) return; var nw = performance.now(); if (!skyG || skyG.e !== sky || nw - skyG.t > 1500) { skyG = { e: sky, t: nw, w: sky.clientWidth, h: sky.clientHeight, c: (getComputedStyle(ov).getPropertyValue('--t2-rgb') || '255,200,205').split(',').map(function (n) { return parseInt(n, 10) || 200; }) }; } var w = skyG.w, h = skyG.h; if (!w || !h) return; if (sky.width !== w || sky.height !== h) { sky.width = w; sky.height = h; }
    var x = sky.getContext('2d'); x.clearRect(0, 0, w, h); stars = stars || mkStars(); var tc = skyG.c;
    stars.forEach(function (s, i) { var tw = lean() ? 0.8 : 0.55 + 0.45 * Math.sin(t * (0.4 + s[3]) + i); x.fillStyle = s[4] ? 'rgba(' + tc.join(',') + ',' + (0.75 * tw) + ')' : 'rgba(235,238,255,' + (0.18 + 0.6 * s[3] * tw) + ')'; x.beginPath(); x.arc(s[0] * w, s[1] * h, s[2] * 0.8, 0, 6.2832); x.fill(); });
  }

  // ---------- painting ----------
  var CS = { gun: { c: 26, d: 90 }, ttl: { c: 24, d: 80 }, abl: { c: 24, d: 80 }, thm: { c: 24, d: 80 }, ast: { c: 22, d: 70 }, mlt: { c: 13, d: 40 }, liv: { c: 58, d: 230 }, gate: { c: 50, d: 120 } };
  function sizeFor(i, big) { var b = CS[i.s]; if (!b) return 20; var v = (big ? b.d : b.c) * (big ? zoom : 1); if (i.s === 'ast' && /sr_(eclipse|storm|bloom)/.test(i.id)) v *= big ? 0.74 : 0.8; if (i.s === 'mlt' && /sr_(halo|orrery)/.test(i.id)) v *= 0.82; return v; }
  function opts(i, t, big) {
    var o = { c: i.c, preview:true, big:big && i.id===sel, yaw:big && i.id===sel ? (rotOff[i.id]||0) : 0, pic:!big }, now = performance.now(), rx = tReact && i.id === sel ? Math.max(0, 1 - (now - tReact) / 1700) : 0; o.react = rx * (0.6 + 0.4 * Math.sin(rx * 3.1));
    if (big && i.id === sel) { o.rot = (rotOff[i.id] || 0); if (isNew(i)) o.asm = Math.min(1, (now - asmT0) / 820); if (tReact) { o.age = (now - tReact) / 1000; o.rp = [(now - tReact) / 1300, (now - tReact) / 1300 - 0.25]; } }
    if (A().L && (A().L.paint[i.id] || (W.hubR351l && W.hubR351l.count && W.hubR351l.count[i.id]))) {   /* R383: Pulsar / Seed / Mirror previews follow the chosen stage too */ o.stage = big && i.id === sel ? A().L.view(i.id) : A().L.cur(i.id); o.cut = big && i.id === sel && A().L.cut(); }
    if (i.s === 'ast') o.fv = big && i.id === sel ? (trans && trans.id === i.id ? Math.max(0, 1 - Math.min(1, (performance.now() - trans.t0) / 1300)) : 0.5 + 0.5 * Math.sin(t * 1.3)) : 0.55;   // R383: flight form (stage 4+) is shown in the showroom as a slow swell
    if (i.s==='liv' && big && i.id===sel) {
      const cycle=t%6;
      o.fin=cycle<4.6?0:Math.pow(Math.sin((cycle-4.6)*Math.PI/1.4),2);
      if(W.hubMotion.painters[i.id]){o.age=cycle;o.bank=.24*Math.sin(t*1.23);}
    }   // R384: flight-end fold swells slowly in the showroom
    if (i.s === 'liv') { o.fl = 0.62; if (big) o.rot = (rotOff[i.id] || 0) * 0.35; if (o.age == null) o.age = 99; }
    if (i.s === 'gate') o.rot = big ? -0.3 + (rotOff[i.id] || 0) * 0.3 : -0.25;
    if (i.s === 'mlt') o.align = rx * 1.2 + (rotOff[i.id] || 0) * 0.4;
    return o;
  }
  function isNew(i) { return !!(A() && A().isNew(i.id)); }
  function paintOne(cv, i, t, big, tr) {
    if (!cv.__r) { cv.__r = W.hubGL && W.hubGL.looks[i.id] && !lean() ? 2 : 1; if (cv.__r > 1) { cv.width *= 2; cv.height *= 2; } }   // R437: sharp on phones
    var x = cv.getContext('2d'), w = cv.width / cv.__r, h = cv.height / cv.__r; x.setTransform(cv.__r, 0, 0, cv.__r, 0, 0); x.clearRect(0, 0, w, h); var o = opts(i, t, big), s = sizeFor(i, big), cx = w / 2, cy = h / 2;
    if (big && sel===i.id) t=W.hubCatalog.pose(i,o,t);
    if (W.hubMotion.reduced()) {t=1.28;tr=null;o.asm=1;o.react=0;}
    if (!big && i.s==='liv')o.rot=-.38;
    if(!big && hover===cv && !W.hubMotion.reduced())o.rot=(o.rot||0)+Math.sin(t*1.4)*.22;
    if(!big && W.hubMotion.painters[i.id]) s*=({ast:1.27,mlt:1.39,liv:1.02,gate:.94,ttl:.95})[i.s]||1;
    if (i.id==='sr_phoenix') s*=big?.84:.89;
    var T54 = big && W.hubR354 ? W.hubR354.pvT() : 0; o.T = T54;
    if (big && T54 >= 0 && W.hubR354 && i.s === 'ast' && W.hubR354.state.cmp && W.hubR354.pvCompare(x, i, cx, cy, s, t, w, h)) return;
    if (tr && big && i.id === tr.id) { var u = Math.min(1, (performance.now() - tr.t0) / 1300), e = 1 - Math.pow(1 - u, 3);
      if (i.s === 'ast') { cx = w * 0.5 + (1 - e) * w * 0.55; cy = h * 0.5 - (1 - e) * h * 0.35; o.rot = (o.rot || 0) + (1 - e) * 3; }
      else if (i.s === 'liv') { o.fl = 0.5 + 0.9 * Math.sin(u * 3.1); o.age = u * 1.4; cy = h * 0.5 - Math.sin(u * 1.57) * h * 0.08 * (u > 0.6 ? 1 : 0) - (u > 0.55 ? (u - 0.55) * (u - 0.55) * h * 2.2 : 0); }
      else if (i.s === 'mlt') { cx = w * 0.5 + (1 - e) * w * 0.4; s *= 0.5 + 0.5 * e; }
      else if (i.s === 'gate') { o.open = e; }
      x.save(); x.globalAlpha = 1; var g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.5); g.addColorStop(0, 'rgba(' + RCOL[i.r] + ',' + (0.25 * (1 - u)) + ')'); g.addColorStop(1, 'rgba(' + RCOL[i.r] + ',0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore(); if (u >= 1) trans = null; }
    if(i.s==='liv' && !W.hubMotion.reduced()) {
      // Work backwards from the actual keel in the rotated model frame.
      // In a small card leave room for the hull instead of clipping a long wake.
      var pts=[], angle=o.rot||0, sn=Math.sin(angle), cs=Math.cos(angle);
      var length=big?24:9, base=i.id==='sr_phoenix'?.21:W.hubMotion.painters[i.id]?.24:.36;
      for(var k=0;k<length;k++){
        var distance=(base+.036*k)*s, bend=Math.sin(k*.28-t*2.2)*s*k*.002;
        pts.push({x:cx-sn*distance+cs*bend, y:cy+cs*distance+sn*bend});
      }
      x.save();
      try{
        x.globalAlpha*=big?.85:.58;
        A().trail(x,i.id,pts,t,s,{c:i.c,T:T54,stage:o.stage,preview:true});
      }finally{x.restore();}
    }
    if (o.open != null && i.s === 'gate' && !W.hubMotion.painters[i.id]) { x.save(); x.translate(cx, cy); x.rotate(o.rot); A().portal(x, i.id, s, s * 0.62, t, 1, o.open, 0, i.c, o.react, o.rp, T54); x.restore(); }
    else { A().paint(x, i, cx, cy, s, t, o); if (big && W.hubR354) W.hubR354.pv(x, i, cx, cy, s, t, w, h); }
  }

  // ---------- panel ----------
  function cardOf(id) { var q = ov.querySelectorAll('.r312-c[data-r349="' + id + '"]'); return q[0] || null; }
  function eqFor(i) { var h = H(); if (!h || !i) return null; try { var id = i.s === 'abl' ? (h.eqAll('abl')[0] || '') : h.eqId(i.s); return id ? item(id) : null; } catch (e) { return null; } }
  function summary(i) { var h = H(), s = h.shop(), all = h.items.filter(function (x) { return x.s === i.s; }), own = all.filter(function (x) { return s.own[x.id]; }).length; return 'Owned ' + own + ' of ' + all.length + ' ' + (CN[i.s] || 'items').toLowerCase() + ' looks'; }
  function status(i) { var h = H(), s = h.shop(), own = s.own[i.id], eq = i.s === 'abl' ? h.eqAll('abl').indexOf(i.id) >= 0 : s.eq[i.s] === i.id; return eq ? 'Equipped' : own ? 'Owned' : i.crate ? 'Crate only' : i.earn ? 'Earned: ' + i.txt : 'Not owned'; }
  function panel(i) {
    var card = cardOf(i.id), acts = card ? (card.querySelector('.r312-a') || {}).innerHTML || '' : '', e2 = cmp ? eqFor(i) : null, cd = drawable(i);
    var d = D.createElement('section'); d.className = 'r349-disp r118-box'; d.setAttribute('data-r349d', i.id); d.style.setProperty('--rc', RCOL[i.r] || '200,200,210');
    var stage = cd ? '<div class="r349-stage' + (cmp ? ' two' : '') + '"><div class="r349-pane"><canvas class="r349-big" tabindex="0" aria-label="Item view: arrow keys turn, plus and minus zoom, 0 resets" width="' + (cmp ? 260 : 340) + '" height="250"></canvas><small>' + (cmp ? 'Selected' : 'Drag to turn') + '</small></div>' + (cmp ? '<div class="r349-pane"><canvas class="r349-big2" width="260" height="250"></canvas><small>' + (e2 ? 'Equipped: ' + esc(e2.n) : 'Nothing equipped') + '</small></div>' : '') + '</div>' : '<div class="r349-stage flat">' + (card ? (card.querySelector('.r312-v') || {}).outerHTML || '' : '') + '</div>';
    d.innerHTML = stage + '<div class="r349-meta"><b>' + esc(i.n) + '</b><em>' + (RN[i.r] || '') + ' · ' + (CN[i.s] || '') + '</em><span class="r349-st">' + esc(status(i)) + '</span><p>' + esc(i.lore || '') + '</p>' + (W.hubR351l && W.hubR351l.count[i.id] ? W.hubR351l.gallery(i) : '') + (FXD[i.id] ? '<p class="r349-fx">' + esc(FXD[i.id]) + '</p>' : '') + (W.hubR354 ? W.hubR354.chips(i) : '') + '<p class="r349-sum">' + esc(summary(i)) + '</p></div><div class="r349-act">' + acts + (cd ? '<div class="r349-ctl"><button class="r312-b" data-a="r349_zout" aria-label="Zoom out">−</button><button class="r312-b" data-a="r349_zin" aria-label="Zoom in">+</button><button class="r312-b' + (pz ? ' on' : '') + '" data-a="r349_pause">' + (pz ? 'Resume' : 'Pause') + '</button><button class="r312-b' + (spd < 1 ? ' on' : '') + '" data-a="r349_slow">Slow</button><button class="r312-b" data-a="r349_reset">Reset view</button></div><button class="r312-b" data-a="r349_try">Try effect</button><button class="r312-b' + (cmp ? ' on' : '') + '" data-a="r349_cmp">Compare</button>' : '') + '</div>';
    W.hubCatalog.panel(d,i);
    // Fast interactions can replace a panel between scheduled frames. Seed it synchronously.
    var initial=d.querySelector('canvas.r349-big');
    if(initial)paintOne(initial,i,bt,true,null);
    return d;
  }
  function select(id, fresh) {
    var i = item(id); if (!i) return; if (sel && sel!==id) {W.hubR351l.clearView(sel);W.hubCatalog.reset();zoom=1; cmp=false;}
    if (fresh || sel !== id) { scrollUntil=0; sel = id; asmT0 = performance.now(); tReact = 0; }
    busy = true; try { var g = ov.querySelector('.r312-g'), old = ov.querySelector('.r349-disp'); if (!g) return; var p = panel(i); if (old) {var before=old.scrollTop;old.replaceWith(p);if(!fresh)p.scrollTop=before;} else g.insertBefore(p, g.firstChild); g.classList.add('r349-on');
      ov.querySelectorAll('.r312-c.r349-sel').forEach(function (c) { c.classList.remove('r349-sel'); }); var c2 = cardOf(id); if (c2) c2.classList.add('r349-sel'); } finally { busy = false; }
    kick();
  }

  // ---------- decorate after each render ----------
  function decorate() {
    if (!ov || ov.hidden || !H()) return; busy = true;
    try {
      if (!ov.querySelector('#r349Sky')) { sky = D.createElement('canvas'); sky.id = 'r349Sky'; ov.insertBefore(sky, ov.firstChild); } else sky = ov.querySelector('#r349Sky');
      var g = ov.querySelector('.r312-g'), cards = g ? g.querySelectorAll('.r312-c') : [], first = null, mine = null, h = H(), s = h.shop();
      Array.prototype.forEach.call(cards, function (c) {
        var b = c.querySelector('.r312-a [data-i]') || c.querySelector('[data-i]'), id = c.dataset.item || (b && b.getAttribute('data-i')), i = id && item(id); if (!i) return; c.setAttribute('data-r349', id); c.tabIndex=0; c.dataset.slot=i.s;
        c.style.setProperty('--ic',(i.c||[169,189,255]).join(',')); if (!first && (drawable(i) || true)) first = id;
        var eq = i.s === 'abl' ? h.eqAll('abl').indexOf(id) >= 0 : s.eq[i.s] === id; if (eq) c.classList.add('r349-eqm'); if (s.own[id]) c.classList.add('r349-own');
        if (isNew(i)) { var v = c.querySelector('.r312-v'); if (v && !v.querySelector('canvas')) { v.className = 'r312-v r349-v'; v.innerHTML = '<canvas class="r349-cv" width="150" height="64" data-r349c="' + id + '"></canvas>'; } }
        if (id === sel) mine = id;
      });
      activeCards.clear();hover=null;scrollUntil=0;
      if(g)g.onscroll=function(){scrollUntil=performance.now()+110;};
      if(observer)observer.disconnect();
      observer=new IntersectionObserver(function(entries){
        for (var entry of entries) {
          if (entry.isIntersecting) activeCards.add(entry.target);else activeCards.delete(entry.target);
        }
      },{root:g,rootMargin:'80px'});
      if(g)g.querySelectorAll('canvas.r349-cv').forEach(function(c){observer.observe(c);});
      if (g && cards.length) { var pick = mine || first; if (pick) { var i2 = item(pick); var old = ov.querySelector('.r349-disp'); if (old) old.remove(); if(sel && sel!==pick){W.hubR351l.clearView(sel);W.hubCatalog.reset();cmp=false;zoom=1;} var p = panel(i2); g.insertBefore(p, g.firstChild); g.classList.add('r349-on'); if (sel !== pick) { sel = pick; asmT0 = performance.now(); tReact = 0; } var c3 = cardOf(pick); if (c3) c3.classList.add('r349-sel'); } }
      else if (g) g.classList.remove('r349-on');
    } finally { busy = false; }
    drawSky(performance.now() / 1000); kick();
  }

  // ---------- loop ----------
  function visible(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < (W.innerHeight || 800) && r.width > 0; }
  function frame(now) {
    raf = 0; if (!ov || ov.hidden || D.hidden) return; var t = now / 1000, dt = now - last, step = lean() ? 120 : 33; W.hubMotion.sample(now); if (dt < step) { raf = requestAnimationFrame(frame); return; } last = now;
    try {
      if (now>=scrollUntil && !W.hubMotion.reduced() && !W.hubMotion.quality() && now - skyAt > (lean() ? 4000 : 500)) { skyAt = now; drawSky(t); }
      bt += Math.min(0.1, dt / 1000) * (pz ? 0 : spd); var i0 = sel && item(sel); var big = ov.querySelector('.r349-big'); var showing=big && i0 && visible(big); if(showing && now>=scrollUntil) paintOne(big, i0, bt, true, trans);
      try { if (showing && W.hubR354 && ov.querySelector('.tier430[open]')) W.hubR354.tick(ov, i0); } catch (e5) {} var b2 = ov.querySelector('.r349-big2'); if (b2 && showing && now>=scrollUntil) { var e = eqFor(i0); if (e) paintOne(b2, e, bt, true, null); else b2.getContext('2d').clearRect(0, 0, b2.width, b2.height); }
      // Draw newly visible cards once. Keep a single model in motion.
      var scrolling=now<scrollUntil;
      var budget=scrolling?1:W.hubMotion.quality()?2:4, first=hover||activeCards.values().next().value;
      for (var c of activeCards) {
        if(!c.isConnected){activeCards.delete(c);continue;}
        var id=c.dataset.r349c, it=item(id);
        if(!it || (c.__drawn && (scrolling || (showing && !hover) || c!==first || W.hubMotion.reduced() || pz)))continue;
        paintOne(c,it,bt,false,null);c.__drawn=true;
        if(--budget===0)break;
      }
    } catch (e3) {}
    raf = requestAnimationFrame(frame);
  }
  W.addEventListener('hubgl',function(){activeCards.forEach(function(c){if(c.__gl437===0)c.__drawn=false;});kick();});   // R437: a 3D look just became ready, replace the stand-in
  function kick() { if (!raf && ov && !ov.hidden) raf = requestAnimationFrame(frame); }

  // ---------- events ----------
  var drag = null;
  D.addEventListener('visibilitychange',function(){if(!D.hidden)kick();});
  function wire() {
    ov.addEventListener('pointerover',function(e){
      if(e.pointerType==='mouse')hover=e.target.closest('.r312-k')?.querySelector('canvas.r349-cv');
    });
    ov.addEventListener('pointerleave',function(){hover=null;});
    ov.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]');
      if (b && /^r3(49|51)_/.test(b.getAttribute('data-a'))) { e.stopPropagation(); var a = b.getAttribute('data-a'); if (a === 'r349_try') { tReact = performance.now(); } else if (a === 'r349_cmp') { cmp = !cmp; select(sel, false); } else if (a === 'r351_stage') { var L = W.hubR351l; if (L) { L.setView(b.getAttribute('data-i'), +b.getAttribute('data-n')); asmT0 = performance.now();
          scrollUntil=0;W.hubCatalog.changeStage(b.closest('.r349-disp'),item(sel)); } } else if (a === 'r351_cut') { if (W.hubR351l) { W.hubR351l.cut(); select(sel, false); } } else if (a === 'r351_use') { var L2 = W.hubR351l; if (L2) { L2.setStage(b.getAttribute('data-i'), +b.getAttribute('data-n')); select(sel, false); } } else if (a === 'r349_zin') { zoom = ZM[Math.min(ZM.length - 1, Math.max(0, ZM.indexOf(zoom)) + 1)]; } else if (a === 'r349_zout') { zoom = ZM[Math.max(0, ZM.indexOf(zoom) - 1)]; } else if (a === 'r349_pause') { pz = pz ? 0 : 1; b.classList.toggle('on', !!pz); b.textContent = pz ? 'Resume' : 'Pause'; } else if (a === 'r349_slow') { spd = spd < 1 ? 1 : 0.25; b.classList.toggle('on', spd < 1); } else if (a === 'r349_reset') { zoom = 1; spd = 1; pz = 0; if (sel) rotOff[sel] = 0; select(sel, false); } kick(); return; }
      if(e.target.closest('button') && !b)return;
      if (b) { var an = b.getAttribute('data-a'), id0 = b.getAttribute('data-i'), i0 = id0 && item(id0);
        if (an === 'eq' && i0 && drawable(i0)) setTimeout(function () { try { if (H().eqId(i0.s) === i0.id) { sel = i0.id; trans = { id: i0.id, t0: performance.now() }; kick(); } } catch (x) {} }, 0);
        return; }
      var c = e.target.closest && e.target.closest('.r312-c[data-r349]'); if (c && !e.target.closest('.r349-disp')) { select(c.getAttribute('data-r349'), true); W.hubCatalog.open(c); }
    }, true);
    ov.addEventListener('pointerdown', function (e) { var cv = e.target.closest && e.target.closest('canvas.r349-big'); if (!cv || !sel) return; drag = { x: e.clientX, id: sel, p: e.pointerId, cv: cv }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    ov.addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.p) return; var dx = e.clientX - drag.x; drag.x = e.clientX; rotOff[drag.id] = (rotOff[drag.id] || 0) + dx * 0.012; kick(); });
    function up(e) { if (drag && e.pointerId === drag.p) drag = null; } ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
    ov.addEventListener('keydown', function (e) { var cv = e.target.closest && e.target.closest('canvas.r349-big'); if (!cv || !sel) return; if (e.key === '+' || e.key === '=') { zoom = ZM[Math.min(ZM.length - 1, Math.max(0, ZM.indexOf(zoom)) + 1)]; e.preventDefault(); } else if (e.key === '-') { zoom = ZM[Math.max(0, ZM.indexOf(zoom) - 1)]; e.preventDefault(); } else if (e.key === '0') { zoom = 1; spd = 1; pz = 0; rotOff[sel] = 0; e.preventDefault(); } else if (e.key === 'ArrowLeft') { rotOff[sel] = (rotOff[sel] || 0) - 0.2; e.preventDefault(); } else if (e.key === 'ArrowRight') { rotOff[sel] = (rotOff[sel] || 0) + 0.2; e.preventDefault(); } });
    obs = new MutationObserver(function () { if (busy) return; busy = true; var done = function () { busy = false; decorate(); }; Promise.resolve().then(done); });
    obs.observe(ov, { childList: true });
    var hidObs = new MutationObserver(function () { if (!ov.hidden) { decorate(); kick(); } else { if(observer)observer.disconnect();activeCards.clear();hover=null;if (raf) { cancelAnimationFrame(raf); raf = 0; } } }); hidObs.observe(ov, { attributes: true, attributeFilter: ['hidden'] });
    decorate();
  }
  function find() { var o = D.getElementById('r312Shop'); if (o) { if (ov !== o) { ov = o; wire(); } } else setTimeout(find, 500); }
  find();
  W.hubR349s = { select: function (id) { if (ov) select(id, true); }, sel: function () { return sel; }, compare: function (on) { cmp = on == null ? !cmp : !!on; if (sel && ov) select(sel, false); }, tryFx: function () { tReact = performance.now(); kick(); }, decorate: decorate, paint: paintOne, turn: function (d) { if (sel) { rotOff[sel] = (rotOff[sel] || 0) + d; kick(); } }, view: function () { return { zoom: zoom, spd: spd, pz: pz, rot: sel ? (rotOff[sel] || 0) : 0, cmp: cmp }; } };
})();
