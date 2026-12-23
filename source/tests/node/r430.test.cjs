// R430: economy / collection gaps from the 1-250 check
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    const r = await p.evaluate(async () => {
      const o = {}, A = hubR430, h = hubR312; const s = h.shop(), th = h.items.filter(i => i.s === 'thm' && i.p)[0], it = h.items.filter(i => i.s === 'ast' && i.p)[0];
      s.own[th.id] = { p: th.p - 50, t: Date.now() }; s.lay = { [it.id]: { p: 100, u: Date.now() + 3600000 } }; s.lo = [{ thm: th.id }]; s.eq = {}; h.shopSave(s); A.noteDeal();
      o.pity = /within 40 more/.test(A.lines('e1')[0]); o.saved = /: 50 points/.test(A.lines('e2')[0]); o.undo = A.lines('e3').length === 1; o.deal = A.lines('e5').length >= 1; o.lo = /would change/.test(A.lines('f4')[0]); o.near = A.near().length === 1;
      return o;
    });
    for (const k of Object.keys(r)) ok(r[k], t + k, r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
