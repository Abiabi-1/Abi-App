// R404z: pin choice in loadouts
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
  const r = await p.evaluate(async () => {
    const X = hubR404lp, P = hubR404pin, out = {}, w = ms => new Promise(r => setTimeout(r, ms)); localStorage.removeItem('hub_r404_lopin'); P.set([]);
    P.set([1, 3]); out.save = X.save(2); out.stored = JSON.stringify(X.get()); P.set([0]); out.wearMissing = X.wear(1); out.keep = JSON.stringify(P.get());
    out.wear = X.wear(2); out.back = JSON.stringify(P.get());
    const d = document.createElement('div'); d.innerHTML = '<button data-a="x_lo_save" data-i="1">s</button><button data-a="x_lo_load" data-i="1">l</button>'; document.body.appendChild(d);
    P.set([2]); d.children[0].click(); await w(30); out.viaClick = JSON.stringify(X.get()[1]); P.set([]); d.children[1].click(); await w(30); out.viaWear = JSON.stringify(P.get()); d.remove();
    X.off = true; P.set([]); localStorage.removeItem('hub_r404_lopin'); return out;
  });
  ok(r.save && r.stored === '{"2":[1,3]}', 'save stores the pick for the slot', r);
  ok(r.wearMissing === false && r.keep === '[0]', 'slot without a pick leaves the current one', r);
  ok(r.wear === true && r.back === '[1,3]', 'wear restores the pick', r);
  ok(r.viaClick === '[2]' && r.viaWear === '[2]', 'works through the real Save now / Wear buttons', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
