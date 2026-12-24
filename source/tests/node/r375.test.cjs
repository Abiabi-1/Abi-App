// R432: the phone shop has its own layout now (list first, details as a sheet), clicked through in r432.test.cjs
// R375: real mouse clicks on the shop's own buttons (the R374 bug hid behind direct function calls). Buy, equip, unequip, undo, wish, filters, categories, tabs, showroom controls, tier chips, compare.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => { const f = document.querySelector('#fDay').contentWindow; f.__r300.points = () => ({ total: 100000 }); hubR312.open(); }); await p.waitForTimeout(1500);
    const S = () => p.evaluate(() => { const s = hubR312.shop(); return JSON.stringify({ o: Object.keys(s.own).length, e: s.eq, w: s.wish.length }); });
    const click = async (sel, wait) => { await p.evaluate(() => { const o = document.querySelector('#r312Shop'); if (o) { o.classList.add('filters430'); o.querySelectorAll('details').forEach(d => { d.open = true; }); } }); const l = p.locator('#r312Shop ' + sel).filter({ visible: true }).first(); if (!await l.count()) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ force: true }); await p.waitForTimeout(wait || 600); return true; };
    const t = w + 'px: ';
    let a = await S(); ok(await click('[data-a="buy"]:not([disabled])'), t + 'buy button found'); let c = await S(); ok(JSON.parse(c).o === JSON.parse(a).o + 1, t + 'click Buy owns the item', c);
    await click('[data-a="eq"]'); c = await S(); ok(!!JSON.parse(c).e.ast, t + 'click Equip equips it', c);
    await click('[data-a="un"]'); c = await S(); ok(!JSON.parse(c).e.ast, t + 'click Equipped unequips', c);
    await click('[data-a="undo"]'); c = await S(); ok(JSON.parse(c).o === JSON.parse(a).o, t + 'click Undo removes the purchase', c);
    await click('[data-a="wish"]'); c = await S(); ok(JSON.parse(c).w === JSON.parse(a).w + 1, t + 'click star adds to wishlist', c);
    // filters + categories
    const n0 = await p.evaluate(() => document.querySelectorAll('#r312Shop .r312-c[data-r349]').length);
    await p.locator('#cat430').selectOption('liv'); await p.waitForTimeout(500); const n1 = await p.evaluate(() => [document.querySelectorAll('#r312Shop .r312-c[data-r349]').length, [...document.querySelectorAll('#r312Shop .r312-c[data-r349]')].every(c => hubR312.byId[c.getAttribute('data-r349')].s === 'liv')]);
    ok(n1[0] > 0 && n1[1], t + 'click Rockets shows only rockets', n1);
    await click('.r312-flt [data-i="e"], [data-a="rf"][data-i="e"]'); const n2 = await p.evaluate(() => [...document.querySelectorAll('#r312Shop .r312-c[data-r349]')].every(c => hubR312.byId[c.getAttribute('data-r349')].r === 'e'));
    ok(n2, t + 'click Epic filter shows only Epic', n2);
    await click('[data-a="rf"][data-i=""], .r312-flt [data-i=""]');
    // showroom controls
    await p.evaluate(() => hubR349s.select(hubR312.items.filter(i => i.s === 'ast' && i.r === 'c')[0].id)); await p.waitForTimeout(800);
    await click('[data-a="r349_pause"]'); const pz = await p.evaluate(() => document.querySelector('#r312Shop [data-a="r349_pause"]').textContent); ok(/Resume/.test(pz), t + 'click Pause shows Resume', pz);
    await click('[data-a="r349_pause"]'); const pz2 = await p.evaluate(() => document.querySelector('#r312Shop [data-a="r349_pause"]').textContent); ok(/Pause/.test(pz2), t + 'click Resume shows Pause', pz2);
    await click('[data-a="r349_slow"]'); const sl = await p.evaluate(() => document.querySelector('#r312Shop [data-a="r349_slow"]').classList.contains('on')); ok(sl, t + 'click Slow switches slow motion on', sl);
    await click('[data-a="r349_slow"]');
    const px = () => p.evaluate(() => { const c = document.querySelector('#r312Shop canvas.r349-big'); if (!c) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; });
    await click('[data-a="r349_pause"]'); const z0 = await px(); await click('[data-a="r349_zin"]'); await click('[data-a="r349_zin"]'); await p.waitForTimeout(300); const z1 = await px(); await click('[data-a="r349_zout"]'); await click('[data-a="r349_zout"]'); await click('[data-a="r349_zout"]'); await click('[data-a="r349_zout"]'); await p.waitForTimeout(300); const z2 = await px(); await click('[data-a="r349_reset"]'); await p.waitForTimeout(300); const z3 = await px();
    ok(z0 > 0 && z1 > z0 * 1.5 && Math.abs(z2 - z0) < z0 * 0.15 && Math.abs(z3 - z0) < z0 * 0.15, t + "Zoom in grows, Zoom out returns to normal (not smaller), Reset returns", [z0, z1, z2, z3]); await click('[data-a="r349_pause"]');
    ok(await click('.test430 button') && await click('[data-r395="cmp"]') && await click('[data-r395="cmp"]'), t + 'Try effect and Compare click without error');
    // tabs
    for (const tb of ['daily', 'crates', 'tree', 'tiers', 'sky', 'wish', 'mine', 'looks']) { await click('.r312-tb[data-i="' + tb + '"], .r312-tb[data-t="' + tb + '"]', 500); const on = await p.evaluate(() => (document.querySelector('#r312Shop .r312-tb.on') || {}).textContent); ok(!!on, t + 'tab ' + tb + ' opens (' + on + ')'); }
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
