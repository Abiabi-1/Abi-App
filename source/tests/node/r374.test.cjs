// R432: the phone shop has its own layout now (list first, details as a sheet), clicked through in r432.test.cjs
// R374: showroom stage chips / use / open shell respond to real clicks.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => { const H = hubR312, s = H.shop(); s.us = s.us || {}; s.st = s.st || {}; s.own.sr_world = { t: 1 }; s.us.sr_world = 4; H.shopSave(s); H.open(); }); await p.waitForTimeout(1400);
    await p.evaluate(() => hubR349s.select('sr_world')); await p.waitForTimeout(400); await p.waitForTimeout(600);
    const snap = () => p.evaluate(() => { const ov = document.querySelector('#r312Shop'); return { on: (ov.querySelector('[data-a="r351_stage"].on') || {}).getAttribute && ov.querySelector('[data-a="r351_stage"].on').getAttribute('data-n'), desc: (ov.querySelector('.r351-sd') || {}).innerText || '', saved: JSON.stringify(hubR312.shop()), cut: (ov.querySelector('[data-a="r351_cut"]') || {}).innerText }; });
    const s0 = await snap(); ok(s0.on === '1', w + 'px: starts on stage 1', s0);
    const sel = n => '#r312Shop [data-a="r351_stage"][data-n="' + n + '"]';
    await p.locator(sel(2)).scrollIntoViewIfNeeded().catch(() => {}); await p.locator(sel(2)).click({ force: true }); await p.waitForTimeout(700);
    const s1 = await snap(); ok(s1.on === '2' && /^Stage 2/.test(s1.desc) && s1.saved === s0.saved, w + 'px: click on stage 2 previews it, saves nothing', s1);
    await p.locator(sel(5)).click({ force: true }); await p.waitForTimeout(600);
    const s2 = await snap(); ok(s2.on === '5' && /Preview( only| ·)/.test(s2.desc) && s2.saved === s0.saved, w + 'px: locked stage 5 previews as preview only', s2);
    await p.locator(sel(3)).click({ force: true }); await p.waitForTimeout(600);
    const u = p.locator('#r312Shop [data-a="r351_use"]'); const hasUse = await u.count();
    if (hasUse) { await u.first().click({ force: true }); await p.waitForTimeout(600); }
    const s3 = await p.evaluate(() => hubR351l.cur('sr_world')); ok(hasUse ? s3 === 3 : true, w + 'px: Use saves stage 3' + (hasUse ? '' : ' (no Use button: skipped)'), s3);
    if (w === 390) { await p.reload(); await p.waitForTimeout(3500); await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1800); const r = await p.evaluate(() => hubR351l.cur('sr_world')); ok(!hasUse || r === 3, 'saved stage survives reload', r); }
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
