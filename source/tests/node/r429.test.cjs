// R429: older leftovers
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    const r = await p.evaluate(async () => {
      const o = {}, A = hubR429, sleep = n => new Promise(r => setTimeout(r, n));
      const s = hubR312.shop(), it = hubR312.items.filter(i => i.p && i.s === 'ast')[0]; s.wish = [it.id]; hubR312.shopSave(s);
      o.prog = A.progress().some(r => r.k === 'Asteroids' && r.all > 10); o.wish = A.wishes().length === 1;
      hubR312.open(); hubR312.tab('wish'); await sleep(1600); o.box = /Wishlist progress/.test((document.getElementById('r429Box') || {}).textContent || ''); hubR312.close();
      window.hubShow('analytics'); await sleep(1800); o.btn = !!document.getElementById('r429Wk'); o.card = A.view() && A.picture(A.week()).width === 900; const c = document.getElementById('r429Card'); if (c) c.remove();
      o.off = !A.travelOn() && !A.travel(1e7); o.sync = !window.hubCloud || typeof hubCloud.check === 'function';
      return o;
    });
    for (const k of Object.keys(r)) ok(r[k], t + k, r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
