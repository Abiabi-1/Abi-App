// R424: Shard asteroid, Origami rocket, Mythic opening scene
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, P = hubR312, A = hubR424;
      o.art = ['sr_shard', 'sr_origami'].every(id => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); hubR349.paint(x, P.byId[id], 80, 80, id === 'sr_origami' ? 120 : 50, 1, { fl: 0 }); return [...x.getImageData(0, 0, 160, 160).data].filter((v, k) => k % 4 === 3 && v > 40).length > 400; });
      const m = P.items.filter(i => i.r === 'm' && i.s === 'ast')[0]; P.grant(m.id); await sleep(900); o.quiet = !document.getElementById('r424Scene'); P.equip(m.id); await sleep(1500); o.scene = !!document.getElementById('r424Scene'); o.seen = A.seen().includes(m.id); return o;
    });
    ok(r.art, t + 'new items draw', r); ok(r.quiet && r.scene && r.seen, t + 'first equip of a Mythic plays the scene', r);
    await p.mouse.click(20, 20); await p.waitForTimeout(300); ok(await p.evaluate(() => !document.getElementById('r424Scene') && hubR424.check() === null), t + 'tap skips, no replay');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
