// R406: phone aiming (G2) and invalid-target line (G7)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  await p.evaluate(() => { localStorage.setItem('hub_phone_force', '1'); const o = hubR312tree.lv; hubR312tree.lv = id => (id === 'p1' ? 1 : o(id)); hubR312po.setOn(true); hubR406.sync(); });
  const chip = await p.locator('#r406Aim').count(); ok(chip === 1, 'Aim chip shows beside the equipped gun on touch', chip);
  if (chip) {
    await p.locator('#r406Aim').click(); ok(await p.locator('#r406Ly').count() === 1, 'chip opens aiming mode');
    await p.locator('#r406Ly button').click(); const n0 = await p.evaluate(() => hubR312po.shots().length); ok(await p.locator('#r406Ly').count() === 0 && n0 === 0, 'Cancel leaves without shooting', n0);
    await p.evaluate(() => hubR406.start()); await p.mouse.move(100, 400); await p.mouse.down(); await p.mouse.move(200, 420, { steps: 3 });
    const a = await p.evaluate(() => { const q = hubR312po.aim(); return [q.x, q.y, q.vis]; }); ok(a[0] === 200 && a[1] === 350 && a[2], 'crosshair floats 70 px above the finger', a);
    await p.mouse.up(); const n1 = await p.evaluate(() => hubR312po.shots().length + hubR312po.pairs().length); ok(n1 >= 1 && await p.locator('#r406Ly').count() === 0, 'lifting shoots and closes the mode', n1);
    await p.evaluate(() => { hubR312po.setOn(false); hubR406.sync(); }); ok(await p.locator('#r406Aim').count() === 0, 'no chip when the gun is put away');
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
