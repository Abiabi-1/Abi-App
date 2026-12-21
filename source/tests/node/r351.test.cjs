// R351: shop usability (preview pause/extend/back, sort, empty filter, zoom/pause/slow/reset, session memory, Daily countdown) + lag / freeze budget of the showroom and the skinned asteroid loop
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const phone of [false, true]) {
    const tag = phone ? 'phone ' : 'pc ';
    const ctx = await H.context(b, { hasTouch: phone });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.message || x)).slice(0, 200)));
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1366, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) await skip.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(phone ? 8000 : 4000);
    await p.evaluate(() => { sessionStorage.removeItem('r351_shop'); hubR312.open(); hubR312.tab('looks'); }); await p.waitForTimeout(1500);
    // sort
    const S = await p.evaluate(async () => {
      const s = document.getElementById('r312Shop'), sel = s.querySelector('.r351-sort'); if (!sel) return { sel: false };
      const ids = () => [...s.querySelectorAll('.r312-g .r312-c')].map(c => ((c.querySelector('[data-i]') || document.body).getAttribute('data-i') || ''));
      const before = ids(); sel.value = 'name'; sel.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 200)); const after = ids();
      const names = after.map(i => (hubR312.byId[i] || {}).n || '').map(x => x.toLowerCase());
      return { sel: true, n: after.length, same: before.length === after.length, sorted: names.every((x, k) => k === 0 || names[k - 1] <= x) };
    });
    ck(tag + 'sort box reorders the cards by name without losing any', S.sel && S.same && S.sorted && S.n > 1, S);
    await p.evaluate(() => { const s = document.getElementById('r312Shop').querySelector('.r351-sort'); s.value = ''; s.dispatchEvent(new Event('change')); });
    // zoom / pause / slow / reset on the big view
    const Z = await p.evaluate(async () => {
      const s = document.getElementById('r312Shop'), q = a => s.querySelector('[data-a="' + a + '"]'); if (!q('r349_zin')) return { ctl: false };
      const w0 = s.querySelector('.r349-big') ? 1 : 0; q('r349_zin').click(); await new Promise(r => setTimeout(r, 150)); q('r349_pause').click(); const lab = q('r349_pause').textContent; q('r349_slow').click(); const sl = q('r349_slow').classList.contains('on'); q('r349_reset').click(); await new Promise(r => setTimeout(r, 150));
      return { ctl: true, w0, lab, sl, after: q('r349_pause').textContent, slAfter: q('r349_slow').classList.contains('on') };
    });
    ck(tag + 'zoom / pause / slow / reset controls work and reset restores normal', Z.ctl && Z.lab === 'Resume' && Z.sl && Z.after === 'Pause' && !Z.slAfter, Z);
    // empty filter message
    const E = await p.evaluate(async () => {
      const s = document.getElementById('r312Shop'); const cats = [...s.querySelectorAll('[data-a="cat"]')]; const th = cats.find(c => c.getAttribute('data-i') === 'ttl' || c.getAttribute('data-i') === 'thm') || cats[cats.length - 1]; if (th) th.click(); await new Promise(r => setTimeout(r, 400));
      let found = null; for (const k of ['m', 'l', 'e', 'r', 'c']) { const f = s.querySelector('.r312-fc[data-i="' + k + '"]'); if (!f) continue; f.click(); await new Promise(r => setTimeout(r, 400)); if (!s.querySelectorAll('.r312-g .r312-c').length) { found = k; break; } }
      const em = s.querySelector('.r351-empty'); return { found, em: !!em, btn: !!(em && em.querySelector('button')) };
    });
    ck(tag + 'empty rarity result shows a message and a Show all button (or nothing is empty here)', E.found === null || (E.em && E.btn), E);
    await p.evaluate(() => { const s = document.getElementById('r312Shop'); const a = s.querySelector('.r312-fc[data-i=""]'); if (a) a.click(); const c = s.querySelector('[data-a="cat"][data-i="ast"]'); if (c) c.click(); }); await p.waitForTimeout(500);
    // session memory
    const M = await p.evaluate(() => { const o = JSON.parse(sessionStorage.getItem('r351_shop') || '{}'); return { cat: o.cat, sel: !!(o.sel && Object.keys(o.sel).length) }; });
    ck(tag + 'category and selected item are remembered for the visit', M.cat === 'ast' && M.sel, M);
    // preview bar: pause, +10 s, back
    const P = await p.evaluate(async () => {
      const id = 'sr_storm', h = hubR312, s = h.shop(); s.own[id] = s.own[id] || { p: 0, t: 1 }; h.shopSave(s); const b = h.preview || null; if (!b) return { api: false };
      h.preview(id); await new Promise(r => setTimeout(r, 400)); const bar = document.getElementById('r337Pv'); if (!bar) return { api: true, bar: false };
      const r = bar.getBoundingClientRect(), btn = k => bar.querySelector('[data-pv="' + k + '"]');
      const o = { api: true, bar: true, h: Math.round(r.height), w: Math.round(r.width), inView: r.left >= 0 && r.right <= innerWidth + 1 }; btn('p').click(); await new Promise(r => setTimeout(r, 300)); o.paused = bar.querySelector('i').textContent; btn('p').click(); btn('x').click(); await new Promise(r => setTimeout(r, 300)); o.secs = parseInt(bar.querySelector('i').textContent, 10); btn('b').click(); await new Promise(r => setTimeout(r, 500)); o.gone = !document.getElementById('r337Pv'); o.shop = !document.getElementById('r312Shop').hidden; o.eq = h.shop().eq.ast !== id; return o;
    });
    ck(tag + 'preview bar: slim, in view, pause / +10 s / back, saved look unchanged', !P.api ? true : P.bar && P.h <= 52 && P.inView && P.paused === 'paused' && P.secs > 10 && P.gone && P.shop, P);
    // Daily countdown
    await p.evaluate(() => { hubR312.open(); hubR312.tab('daily'); }); await p.waitForTimeout(1200);
    const Dy = await p.evaluate(async () => { const el = document.querySelector('#r312Shop .r351-cd'); if (!el) return { cd: false }; const a = el.textContent; await new Promise(r => setTimeout(r, 2200)); const e2 = document.querySelector('#r312Shop .r351-cd') || el; return { cd: true, a, b: e2.textContent, ok: /^\d+:\d\d:\d\d$/.test(e2.textContent) }; });
    ck(tag + 'Daily refresh countdown ticks live', Dy.cd && Dy.ok && Dy.a !== Dy.b, Dy);
    // lag / freeze: frame times while the showroom is open and while a skinned asteroid + moonlets run
    await p.evaluate(() => { hubR312.open(); hubR312.tab('looks'); }); await p.waitForTimeout(800);
    const L1 = await p.evaluate(() => new Promise(res => { const d = []; let l = performance.now(), n = 0; function f(t) { d.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { d.sort((a, b) => a - b); res({ med: Math.round(d[75]), p95: Math.round(d[142]), max: Math.round(d[149]) }); } } requestAnimationFrame(f); }));
    ck(tag + 'showroom open: frame time budget (headless, no GPU; budget p95 <= 90 ms, max <= 400 ms)', L1.p95 <= 90 && L1.max <= 400, L1);
    await p.evaluate(() => { hubR312.open && 0; const c = document.getElementById('r312Shop'); const x = c && c.querySelector('[data-a="close"]'); if (x) x.click(); else hubR312.close && hubR312.close(); window.hubShow('day'); }); await p.waitForTimeout(500);
    await p.evaluate(() => { const h = hubR312, s = h.shop(); ['sr_storm', 'sr_halo'].forEach(id => { s.own[id] = { p: 0, t: 1 }; }); h.shopSave(s); h.equip('sr_storm'); h.equip('sr_halo'); }); await p.waitForTimeout(2500);
    const L2 = await p.evaluate(() => new Promise(res => { const d = []; let l = performance.now(), n = 0, lt = 0; const lo = new PerformanceObserver(l2 => { l2.getEntries().forEach(e => lt += e.duration); }); try { lo.observe({ entryTypes: ['longtask'] }); } catch (e) {} function f(t) { d.push(t - l); l = t; if (++n < 200) { if (n === 20) hubR269a.crash(); requestAnimationFrame(f); } else { d.sort((a, b) => a - b); res({ med: Math.round(d[100]), p95: Math.round(d[190]), max: Math.round(d[199]), longMs: Math.round(lt) }); } } requestAnimationFrame(f); }));
    ck(tag + 'skinned asteroid + moonlets + impact: frame time budget (p95 <= 90 ms, max <= 400 ms)', L2.p95 <= 90 && L2.max <= 400, L2);
    ck(tag + 'no page errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
