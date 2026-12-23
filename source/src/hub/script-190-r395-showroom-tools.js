// ===== Round 395: shop effects brief 1-170, round 2: showroom and inspection. Decorates each .r349-disp panel (script-145) with a detail block (95, 128, 134), a prompt (12), named comparison panes + Compare chip (42, 159), backdrop chips and item light (72, 91, 157), replay buttons (89, 158), drag momentum (92) and a full screen view (126, 141). Adds only. =====
(function () {
  var W = window, D = document; if (W.hubR395) return;
  var ov = null, busy = false, off = false, bg = 'stars', fs = false, mo = 0, st = D.createElement('style'); st.id = 'hubR395st';
  try { bg = sessionStorage.getItem('r395_bg') || 'stars'; } catch (e) {}
  st.textContent = '.r349-disp .r349-pane{background:radial-gradient(circle at 50% 50%,rgba(var(--ic,200,200,210),.13),transparent 64%);border-radius:18px}' +
    '.r349-disp[data-r395bg="moon"] .r349-pane{background:radial-gradient(circle at 50% 46%,rgba(var(--t2-rgb,255,120,130),.5),rgba(var(--t2-rgb,255,120,130),.14) 56%,#000 100%)}' +
    '.r349-disp[data-r395bg="pal"] .r349-pane{background:linear-gradient(160deg,rgba(var(--t2-rgb,255,120,130),.26),#000 85%)}' +
    '.r395-bar{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:6px;align-items:center;margin:6px 0 0}.r395-bar::-webkit-scrollbar{display:none}.r395-c{white-space:nowrap;flex:none}.r395-bar .r395-l{font-size:11.5px;opacity:.7;margin-right:2px}' +
    '.r395-c{font:inherit;font-size:12px;color:#fff;background:#000;border:0;border-radius:11px;padding:4px 10px;min-height:28px;cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.14)}.r395-c.on{box-shadow:0 0 0 1px rgba(var(--rc,255,200,205),.9),0 0 12px rgba(var(--rc,255,200,205),.35)}.r395-c:hover{text-shadow:0 0 8px rgba(255,255,255,.7)}' +
    '.r395-hint{margin:6px 0 0;font-size:12px;opacity:.78}.r395-info{margin:8px 0 0;padding:9px 11px;border-radius:14px;background:rgba(255,255,255,.04);font-size:12.5px;line-height:1.45}.r395-info div+div{margin-top:4px}.r395-info b{font-weight:650}' +
    '#r312Shop .r349-disp.r395-fs{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;max-height:none!important;z-index:2147483450;background:#000;overflow:auto;padding:12px 12px 24px;border-radius:0;box-sizing:border-box}#r312Shop .r349-disp.r395-fs .r349-big,#r312Shop .r349-disp.r395-fs .r349-big2{width:min(94vw,calc((100vh - 260px)*1.36));height:auto;max-width:100%}#r312Shop .r349-disp.r395-fs .r349-pane{width:auto}' +
    '@media (orientation:landscape) and (max-height:520px){#r312Shop .r349-disp.r395-fs .r349-big,#r312Shop .r349-disp.r395-fs .r349-big2{width:min(60vw,calc((100vh - 90px)*1.36))}}';
  (D.head || D.documentElement).appendChild(st);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' };
  var CH = { ast: ['the asteroid in orbit', 'Press Try effect to watch how it reacts when it hits the moon.'], liv: ['the rocket that flies when you add an entry', 'Press Try effect to see the launch flame and trail.'], mlt: ['the moonlets that orbit the moon', 'Press Try effect to see how it reacts as the asteroid passes.'], gate: ['the skin of your portals', 'Press Try effect to see the portal react when something crosses.'], gun: ['the look of your portal gun', 'Equip it and shoot a portal to see it.'], thm: ['the colours and shapes of the app', 'Equip it to see the whole app change.'], ttl: ['the title shown under Shop', 'Equip it to see the title.'], abl: ['an ability that works while you play', 'It acts when its trigger happens in the app.'] };
  function H() { return W.hubR312; }
  function how(i) { var h = H(), s = h.shop(); if (s.own[i.id]) return 'Owned.'; if (i.crate) return 'Crate only: open crates to find it.'; if (i.earn) return 'Earned: ' + esc(i.txt || ''); if (i.p) return 'Price ' + i.p + ' pts.'; return 'Not for sale.'; }
  function eqItem(i) { var h = H(); try { var id = i.s === 'abl' ? (h.eqAll('abl')[0] || '') : h.eqId(i.s); return id ? h.byId[id] : null; } catch (e) { return null; } }
  function build(d) {
    var id = d.getAttribute('data-r349d'), h = H(), i = id && h && h.byId[id]; if (!i) return; var c = i.c || [200, 200, 210], T = CH[i.s] || ['this look', ''];
    d.style.setProperty('--ic', c.join(',')); d.setAttribute('data-r395bg', bg); if (fs) d.classList.add('r395-fs');
    var stage = d.querySelector('.r349-stage'), meta = d.querySelector('.r349-meta'), has = !!d.querySelector('canvas.r349-big');
    if (stage && has) {
      var bar = D.createElement('div'); bar.className = 'r395-bar'; var V = W.hubR349s && W.hubR349s.view ? W.hubR349s.view() : {};
      bar.innerHTML = '<button type="button" class="r395-c' + (V.cmp ? ' on' : '') + '" data-r395="cmp">Compare with equipped</button><button type="button" class="r395-c" data-r395="fx">Replay effect</button><button type="button" class="r395-c" data-r395="asm">Replay entrance</button><button type="button" class="r395-c" data-r395="fs">' + (fs ? 'Exit full screen' : 'Full screen') + '</button>' +
        '<span class="r395-l">Backdrop</span>' + [['stars', 'Stars'], ['moon', 'Moon glow'], ['pal', 'App colour']].map(function (b) { return '<button type="button" class="r395-c' + (bg === b[0] ? ' on' : '') + '" data-r395="bg" data-v="' + b[0] + '">' + b[1] + '</button>'; }).join('');
      bar.querySelector('[data-r395="cmp"]').textContent='Compare';
      bar.querySelector('[data-r395="fx"]').textContent='Replay';
      var tools = d.querySelector('.tools430');
      if(tools){var extra=D.createElement('div');extra.className='more430';while(bar.children.length>2)extra.appendChild(bar.children[2]);tools.appendChild(extra);}
      stage.parentNode.insertBefore(bar, stage.nextSibling);
      bar.title = T[1]; d.setAttribute('data-r395hint', T[1]);
    }
    if (meta) { var inf = D.createElement('details'); inf.className = 'r395-info'; inf.innerHTML = '<summary style="cursor:pointer">' + esc(T[1]) + ' (details)</summary><div><b>Changes:</b> ' + esc(T[0]) + '.</div><div><b>See it:</b> ' + esc(T[1]) + '</div><div><b>Rarity:</b> ' + (RN[i.r] || '') + ' · <b>Get it:</b> ' + how(i) + '</div>'; meta.appendChild(inf); }
    d.classList.add('r395-done');
  }
  function names(d) {
    var id = d.getAttribute('data-r349d'), h = H(), i = id && h.byId[id]; if (!i) return; var sm = d.querySelectorAll('.r349-pane small'); if (sm.length < 2) return;
    var t1 = 'Selected: ' + i.n + ' · ' + (RN[i.r] || ''), e = eqItem(i), t2 = e ? 'Equipped: ' + e.n + ' · ' + (RN[e.r] || '') : 'Default look: nothing equipped';
    if (sm[0].textContent !== t1) sm[0].textContent = t1; if (sm[1].textContent !== t2) sm[1].textContent = t2;
  }
  function run() {
    if (off || !ov || ov.hidden) return; var ds = ov.querySelectorAll('.r349-disp'), k;
    for (k = 0; k < ds.length; k++) { if (!ds[k].classList.contains('r395-done')) build(ds[k]); names(ds[k]); }
  }
  function momentum(v) { cancelAnimationFrame(mo); var f = function () { if (Math.abs(v) < 0.02 || !W.hubR349s || !ov || ov.hidden) return; W.hubR349s.turn(v * 16 * 0.012); v *= 0.92; mo = requestAnimationFrame(f); }; mo = requestAnimationFrame(f); }
  var smp = [];
  function find() {
    var o = D.getElementById('r312Shop'); if (!o) { setTimeout(find, 500); return; } if (ov === o) return; ov = o;
    new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; try { run(); } catch (e) {} }, 60); }).observe(ov, { childList: true, subtree: true });
    ov.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-r395]'); if (!b) return; e.stopPropagation(); var k = b.getAttribute('data-r395'), S = W.hubR349s, d = b.closest('.r349-disp');
      if (k === 'cmp') { S.compare(); } else if (k === 'fx') { S.tryFx(); } else if (k === 'asm') { var id = S.sel(); S.select(id); }
      else if (k === 'bg') { bg = b.getAttribute('data-v'); try { sessionStorage.setItem('r395_bg', bg); } catch (x) {} if (d) { d.setAttribute('data-r395bg', bg); d.querySelectorAll('[data-r395="bg"]').forEach(function (n) { n.classList.toggle('on', n === b); }); } }
      else if (k === 'fs') { fs = !fs; if (d) { d.classList.toggle('r395-fs', fs); b.textContent = fs ? 'Exit full screen' : 'Full screen'; } }
    }, true);
    ov.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('canvas.r349-big')) { cancelAnimationFrame(mo); smp = [{ x: e.clientX, t: performance.now() }]; } }, true);
    ov.addEventListener('pointermove', function (e) { if (smp.length) { smp.push({ x: e.clientX, t: performance.now() }); if (smp.length > 5) smp.shift(); } }, true);
    var up = function () { if (smp.length >= 2) { var a = smp[0], z = smp[smp.length - 1], dt = Math.max(z.t - a.t, 24); if (performance.now() - z.t < 250) momentum((z.x - a.x) / dt); } smp = []; };
    ov.addEventListener('pointerup', up, true); ov.addEventListener('pointercancel', up, true);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fs) { fs = false; var d = ov.querySelector('.r349-disp'); if (d) { d.classList.remove('r395-fs'); var b = d.querySelector('[data-r395="fs"]'); if (b) b.textContent = 'Full screen'; } e.stopImmediatePropagation(); } }, true);
    try { run(); } catch (e) {}
  }
  find();
  W.hubR395 = { run: run, get off() { return off; }, set off(v) { off = !!v; }, bg: function () { return bg; }, fs: function () { return fs; }, version: 1 };
})();
