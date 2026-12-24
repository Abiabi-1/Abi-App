// R432: the phone shop has its own layout now (list first, details as a sheet), clicked through in r432.test.cjs
// R376: real mouse clicks on Daily buy (item + crate), Crates buy / open / OK, tier chips, skill tree select / learn / respec.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => { const f = document.querySelector('#fDay').contentWindow; f.__r300.points = () => ({ total: 100000 }); hubR312.open(); }); await p.waitForTimeout(1500);
    const click = async (sel, wait) => { await p.evaluate(() => { const o = document.querySelector('#r312Shop'); if (o) { o.classList.add('filters430'); o.querySelectorAll('details').forEach(d => { d.open = true; }); } }); const l = p.locator('#r312Shop ' + sel).filter({ visible: true }).first(); if (!await l.count()) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ force: true }); await p.waitForTimeout(wait || 600); return true; };
    const tab = async t => click('.r312-tb[data-i="' + t + '"], .r312-tb[data-t="' + t + '"]', 700);
    const t = w + 'px: ';
    // Daily
    await tab('daily'); const own0 = await p.evaluate(() => Object.keys(hubR312.shop().own).length);
    ok(await click('[data-a="dl_item"]:not([disabled])'), t + 'Daily item buy button found'); const own1 = await p.evaluate(() => Object.keys(hubR312.shop().own).length);
    ok(own1 === own0 + 1, t + 'click Daily item buy owns it', [own0, own1]);
    const crInv = () => p.evaluate(() => JSON.stringify((JSON.parse(localStorage.getItem('hub_r312_pc2') || '{}').inv) || {}));
    const c0 = await crInv(); const hasCr = await click('[data-a="dl_crate"]:not([disabled])'); const c1 = await crInv();
    ok(!hasCr || c1 !== c0, t + 'click Daily crate buy adds a crate (or none on offer)', [hasCr, c0, c1]);
    // Crates
    await tab('crates'); const k0 = await crInv(); ok(await click('[data-a="cr_buy"]'), t + 'Crates buy button found'); const k1 = await crInv(); ok(k1 !== k0, t + 'click Crates buy adds a crate', [k0, k1]);
    ok(await click('[data-a="cr_open"]:not([disabled])', 900), t + 'Open button found'); const k2 = await crInv(); ok(k2 !== k1, t + 'click Open uses a crate', [k1, k2]);
    ok((await p.locator('#r312Shop .r312-crr').count()) === 1, t + 'result card shows after Open');
    await click('[data-a="cr_clear"]'); ok((await p.locator('#r312Shop .r312-crr').count()) === 0, t + 'click OK clears the result card');
    // Tier chips (showroom, a tiered item)
    await tab('looks'); await p.evaluate(() => hubR349s.select(hubR312.items.filter(i => i.s === 'ast' && i.r === 'c')[0].id)); await p.waitForTimeout(900);
    let tierOk = true; for (const k of [0, 3, 8]) { await click('[data-r354="' + k + '"]', 300); const on = await p.evaluate(k => { const e = document.querySelector('#r312Shop [data-r354="' + k + '"]'); return !!e && e.classList.contains('on'); }, k); if (!on) tierOk = false; }
    ok(tierOk, t + 'click tier chips T0 / T3 / T8 each turn on');
    await click('[data-r354="cmp"]', 300); ok(await p.evaluate(() => document.querySelector('#r312Shop [data-r354="cmp"]').classList.contains('on')), t + 'click Compare with next turns on');
    // Skill tree
    await tab('tree'); const sel0 = await p.evaluate(() => (document.querySelector('#r312Shop .r312-nd.sel') || {}).textContent || '');
    const nodes = p.locator('#r312Shop .r312-nd:not(.soon)'); const nn = await nodes.count(); ok(nn > 3, t + 'built skill nodes exist', nn);
    await nodes.nth(1).scrollIntoViewIfNeeded().catch(() => {}); await nodes.nth(1).click({ force: true }); await p.waitForTimeout(500);
    const sel1 = await p.evaluate(() => (document.querySelector('#r312Shop .r312-nd.sel') || {}).textContent || ''); ok(sel1 && sel1 !== sel0, t + 'click node selects it', [sel0, sel1]);
    // pick a node with an enabled Learn button: try the first nodes in turn
    let learned = false; const tr = () => p.evaluate(() => localStorage.getItem('hub_r312_tree') || '');
    const T0 = await tr();
    for (let i = 0; i < Math.min(nn, 8) && !learned; i++) { await nodes.nth(i).scrollIntoViewIfNeeded().catch(() => {}); await nodes.nth(i).click({ force: true }); await p.waitForTimeout(400); const bt = p.locator('#r312Shop [data-a="tr_buy"]:not([disabled])'); if (await bt.count()) { await bt.first().click({ force: true }); await p.waitForTimeout(500); learned = (await tr()) !== T0; } }
    ok(learned, t + 'click Learn layer saves the skill');
    const T1 = await tr(); await click('[data-a="tr_respec"]', 600); const T2 = await tr(); ok(T2 !== T1, t + 'click Free respec resets skills', [T1.length, T2.length]);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
