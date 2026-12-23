// R421: rare item rules
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, A = hubR421, P = hubR312, C = hubR312crates;
      o.off = !A.hit(1000) && !A.hit(1500) && !A.eclipse(performance.now());
      const eq = (slot, r) => { const i = P.items.filter(i => i.s === slot && i.r === r)[0]; if (i) { P.grant(i.id); P.equip(i.id); } return !!i && A.rar(slot) === r; };
      o.eqA = eq('ast', 'l'); const now = performance.now(); o.echo = !A.hit(now) && A.hit(now + 900);
      o.eqM = eq('mlt', 'm'); o.ecl = A.eclipse(performance.now()); await sleep(400); o.cv = !!document.getElementById('r421Fx');
      const n0 = P.items.filter(i => i.s === 'abl' && P.shop().own[i.id]).length; C.give('l'); P.open(); P.tab('crates'); await sleep(1200); const btn = [...document.querySelectorAll('#r312Shop [data-a="cr_open"]')].filter(e => e.dataset.i === 'l')[0]; if (btn) btn.click(); await sleep(500); o.abl = P.items.filter(i => i.s === 'abl' && P.shop().own[i.id]).length > n0; o.btn = !!btn; return o;
    });
    ok(r.off && r.eqA && r.echo, t + 'echo hit only with a Legendary asteroid, on the second hit', r); ok(r.eqM && r.ecl && r.cv, t + 'mythic moonlet eclipse draws', r); ok(r.btn && r.abl, t + 'Legendary crate also gives an ability', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
