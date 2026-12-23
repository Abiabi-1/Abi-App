// R432: the phone shop has its own layout now (list first, details as a sheet), clicked through in r432.test.cjs
// R398: long names fit, loading indicator, Collection inspection.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => { document.querySelector('#fDay').contentWindow.__r300.points = () => ({ total: 100000 }); hubR312.open(); }); await p.waitForTimeout(1500);
    const t = w + 'px: ';
    await p.evaluate(() => hubR349s.select(hubR312.items.filter(i => i.s === 'ast' && i.r === 'e')[0].id));
    await p.waitForTimeout(60);
    ok(await p.evaluate(() => !!document.querySelector('#r312Shop .r398-ld') || hubR398.shown() > 0), t + 'loading indicator appears with the view', await p.evaluate(() => hubR398.shown()));
    await p.waitForTimeout(900);
    ok(await p.evaluate(() => !document.querySelector('#r312Shop .r398-ld')), t + 'indicator goes away once painted');
    ok(await p.evaluate(() => { const c = document.querySelector('#r312Shop canvas.r349-big'); if (!c) return false; const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n > 200; }), t + 'big view painted');
    // Collection: owned item opens the same showroom
    { const bt = p.locator('#r312Shop [data-a="buy"]:not([disabled])').first(); if (await bt.count()) { await bt.click({ force: true }); await p.waitForTimeout(700); } }
    ok(await p.evaluate(() => Object.keys(hubR312.shop().own).length) > 0, t + 'an item is owned');
    await p.evaluate(() => { [...document.querySelectorAll('#r312Shop .r312-tb')].find(x => x.dataset.i === 'mine').click(); }); await p.waitForTimeout(1200);
    const col = await p.evaluate(() => ({ cards: document.querySelectorAll('#r312Shop .r312-g .r312-c').length, disp: !!document.querySelector('#r312Shop .r349-disp'), chips: document.querySelectorAll('#r312Shop .r349-disp [data-r396],#r312Shop .r349-disp .r395-c').length }));
    ok(col.cards > 0 && col.disp && col.chips > 0, t + 'Collection cards open the same showroom with its tools', col);
    // long name in the preview bar
    const nm = await p.evaluate(() => { const i = hubR312.items.filter(i => i.s === 'ast')[0]; const old = i.n; i.n = 'An extremely long look name that must fit a small screen without covering anything at all'; try { hubR312.preview(i.id); } catch (e) {} return old; });
    await p.waitForTimeout(500);
    const pv = await p.evaluate(() => { const e = document.getElementById('r337Pv'); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth }; });
    ok(!pv || (pv.l >= -1 && pv.r <= pv.w + 1), t + 'preview bar with a very long name stays on screen', pv);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), t + 'no sideways overflow');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
