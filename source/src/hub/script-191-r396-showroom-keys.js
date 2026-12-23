// ===== Round 396: shop effects brief round 3: showroom keys (139, 140), Reset all (165), phone selected strip (39, 40), rarity ring + label surface (142, 143, 167). Adds only. =====
(function () {
  var W = window, D = document; if (W.hubR396) return; var off = false, strip = null, io = null, watched = null;
  var st = D.createElement('style'); st.id = 'hubR396st';
  st.textContent = '#r312Shop .r349-pane{box-shadow:inset 0 0 0 1px rgba(var(--ic,200,200,210),.38)}#r312Shop .r349-pane small{background:#000;color:#fff;padding:2px 8px;border-radius:9px;display:inline-block}' +
    '#r396Strip{position:fixed;left:8px;right:8px;top:8px;z-index:2147483500;display:none;align-items:center;gap:8px;background:#000;border-radius:14px;padding:6px 10px;box-shadow:0 0 0 1px rgba(255,255,255,.16),0 6px 22px #000;font-size:12.5px}#r396Strip.on{display:flex}#r396Strip b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}';
  (D.head || D.documentElement).appendChild(st);
  var RN = { c: 'Common', r: 'Rare', e: 'Epic', l: 'Legendary', m: 'Mythic' };
  function ov() { return D.getElementById('r312Shop'); }
  function click(k) { var o = ov(), b = o && o.querySelector('[data-r395="' + k + '"]'); if (b) b.click(); }
  function disp() { var o = ov(); return o && o.querySelector('.r349-disp'); }
  function resetAll() { var o = ov(), d = disp(); if (!d) return; var S = W.hubR349s, V = S.view && S.view(); if (V && V.cmp) S.compare(); var f = o.querySelector('[data-a="r349_reset"]'); if (f) f.click(); setTimeout(function () { var d2 = disp(); if (!d2) return; var s = d2.querySelector('[data-r395="bg"][data-v="stars"]'); if (s) s.click(); if (d2.classList.contains('r395-fs')) click('fs'); }, 120); }
  function chip() { var d = disp(); if (!d || d.querySelector('[data-r396="reset"]')) return; var bar = d.querySelector('.r395-bar'); if (!bar) return; var b = D.createElement('button'); b.type = 'button'; b.className = 'r395-c'; b.setAttribute('data-r396', 'reset'); b.textContent = 'Reset all'; bar.appendChild(b); }
  function mkStrip() {
    if (strip) return; strip = D.createElement('div'); strip.id = 'r396Strip'; strip.innerHTML = '<b></b><button type="button" class="r395-c" data-r396="cmp">Compare</button><button type="button" class="r395-c" data-r396="back">Back to view</button>'; (D.body || D.documentElement).appendChild(strip);
    strip.addEventListener('click', function (e) { var b = e.target.closest('[data-r396]'); if (!b) return; var k = b.getAttribute('data-r396'); if (k === 'cmp') click('cmp'); if (k === 'back') { var d = disp(); if (d) d.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
  }
  function track() {
    if(W.hubCatalog) return; // the preview now has its own sticky header
    var d = disp(); if (!d || d === watched) return; watched = d; if (!W.IntersectionObserver) return; if (io) io.disconnect();
    io = new IntersectionObserver(function (en) { var vis = en[0].isIntersecting, ph = innerWidth <= 820, id = d.getAttribute('data-r349d'), i = id && W.hubR312 && W.hubR312.byId[id]; mkStrip(); if (i) strip.querySelector('b').textContent = i.n + ' · ' + (RN[i.r] || ''); strip.classList.toggle('on', !vis && ph && !!i && !!ov() && ov().getClientRects().length > 0); }, { threshold: 0.05 }); io.observe(d);
  }
  var tmo; function later() { clearTimeout(tmo); tmo = setTimeout(function () { if (off) return; try { chip(); track(); if (!disp() && strip) strip.classList.remove('on'); } catch (e) {} }, 120); }
  function boot() { var o = ov(); if (!o) { setTimeout(boot, 500); return; } new MutationObserver(later).observe(o, { childList: true, subtree: true }); o.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-r396="reset"]'); if (b) { e.stopPropagation(); resetAll(); } }, true); later(); }
  D.addEventListener('keydown', function (e) {
    if (off || e.ctrlKey || e.metaKey || e.altKey) return; var o = ov(), t = e.target; if (!o || innerWidth<=820 && !o.classList.contains('inspect430') || !o.getClientRects().length || !disp()) return; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    var k = (e.key || '').toLowerCase(), m = { r: 'fx', e: 'asm', c: 'cmp', f: 'fs' }[k]; if (m) { click(m); e.preventDefault(); return; }
    if (k === 'b') { var cur = W.hubR395 && W.hubR395.bg(), nx = { stars: 'moon', moon: 'pal', pal: 'stars' }[cur] || 'moon'; var bb = o.querySelector('[data-r395="bg"][data-v="' + nx + '"]'); if (bb) bb.click(); e.preventDefault(); }
  });
  boot();
  W.hubR396 = { reset: resetAll, get off() { return off; }, set off(v) { off = !!v; }, version: 1 };
})();
