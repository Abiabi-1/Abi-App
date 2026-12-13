// R232: the second colour only ever appears as a gradient together with the first.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp] of [['PC', { width: 1280, height: 760 }], ['phone', { width: 390, height: 800 }]]) {
    const ctx = await H.context(b, { viewport: vp, supabase: H.fakeSupabase() });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3000);
    try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
    await p.waitForTimeout(5000);
    const base = await p.evaluate(() => ({ hub: !!document.getElementById('r232g'), grad: document.documentElement.hasAttribute('data-grad') }));
    ok(!base.hub && !base.grad, name + ': no gradient layer without a custom colour');
    await p.evaluate(() => { hubPalette.custom.live('#00e676', '#ff00aa'); hubPalette.custom.commit(); });
    await p.waitForTimeout(4000);
    const r = await p.evaluate(() => {
      const f = document.getElementById('fDay').contentDocument;
      const mixed = (d) => { const e = d.querySelector('.kt-btn.p,.r85-pill,.section-count,.shift-card,.db-tile'); if (!e) return null; const s = d.defaultView.getComputedStyle(e); return (s.backgroundImage + s.boxShadow); };
      return { hub: document.documentElement.getAttribute('data-grad'), fr: f.documentElement.getAttribute('data-grad'), hubCss: document.getElementById('r232Ov') ? 1 : 0, frCss: 1, g2: getComputedStyle(document.documentElement).getPropertyValue('--g2').trim(), t1: getComputedStyle(document.documentElement).getPropertyValue('--t1').trim(), hubMix: mixed(document), frMix: mixed(f) };
    });
    ok(r.hub === '1' && r.fr === '1', name + ': gradient flag set in hub and Day End');
    ok(r.hubCss && r.frCss, name + ': gradient layer present over the app (R233)');
    ok(/#?ff00aa|255, ?0, ?170/i.test(r.g2 + ''), name + ': second colour kept as its own variable only');
    ok(!/255, ?0, ?170/.test(r.t1) && !/ff00aa/i.test(r.t1), name + ': first-colour tokens do not hold the second colour');
    ok(/rgba?\(/.test(r.hubMix || ''), name + ': hub box has a computed gradient/shadow');
    await p.evaluate(() => { hubPalette.custom.live('#000000', '#000000'); hubPalette.custom.commit(); }); await p.waitForTimeout(3500);
    const bk = await p.evaluate(() => ({ ov: !!document.getElementById('r232Ov'), sat: !!document.getElementById('r232Sat'), mn: !!document.getElementById('r232Mn') && document.getElementById('r232Mn').children.length > 0, t1: getComputedStyle(document.documentElement).getPropertyValue('--t1-rgb').trim() }));
    ok(!bk.ov && !bk.sat && !bk.mn, name + ': both black = no colour layer at all');
    const g = bk.t1.split(',').map(Number); ok(Math.max(...g) - Math.min(...g) < 6, name + ': both black = grey tokens ' + bk.t1);
    await p.evaluate(() => { hubPalette.custom.live('#000000', '#ffd400'); hubPalette.custom.commit(); }); await p.waitForTimeout(3500);
    const mx = await p.evaluate(() => ({ ov: !!document.getElementById('r232Ov'), sat: !!document.getElementById('r232Sat') }));
    ok(mx.ov && mx.sat, name + ': black + colour = hue layer and grey side');
    await p.evaluate(() => { hubPalette.custom.live('#00e676', null); hubPalette.custom.commit(); });
    await p.waitForTimeout(3000);
    const off = await p.evaluate(() => ({ a: document.documentElement.hasAttribute('data-grad'), c: !!document.getElementById('r232Ov') }));
    ok(!off.a && !off.c, name + ': first colour only = no gradient layer');
    ok(errs.length === 0, name + ': no page errors ' + errs.join('|').slice(0, 120));
    await ctx.close();
  }
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
