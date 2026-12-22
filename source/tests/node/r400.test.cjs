// R400: edge light (56) and moonlet pips (85) through A.post.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const px = x => { const d = x.getImageData(0, 0, 300, 200).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 6) n++; return n; };
    const mk = () => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; return c.getContext('2d'); };
    const ast = { x: 80, y: 100, S: 1, op: 1, at: 0 }, e1 = document.createElement('i'), e2 = document.createElement('i'), ml = new Map(); ml.set(e1, { x: 200, y: 60, sc: 1, op: 1, i: 0 }); ml.set(e2, { x: 240, y: 140, sc: 1, op: 1, i: 1 });
    const id = hubR312.items.filter(i => i.s === 'ast' && i.r === 'c')[0].id, mid = hubR312.items.filter(i => i.s === 'mlt')[0].id; const s = hubR312.shop(); s.own[id] = 1; s.own[mid] = 1; s.eq.ast = id; s.eq.mlt = mid; hubR312.shopSave(s);
    const a = mk(); hubR349.post(a, ast, new Map(), 1, 22); const edge = px(a);
    const b2 = mk(); hubR349.post(b2, null, ml, 1, 0); const pips = px(b2);
    hubR400.off = true; const c3 = mk(); hubR349.post(c3, ast, ml, 1, 22); const off = px(c3);
    return { edge, pips, off, eq: hubR312.eqId('ast') };
  });
  ok(r.edge > 40, 'edge light drawn around an equipped asteroid', r); ok(r.pips > 6, 'moonlet pips drawn when several moonlets', r); ok(r.off === 0, 'off flag stops both', r);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
