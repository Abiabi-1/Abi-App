// R401: default-asteroid rock dust (80), badge / counter shadow (57, 58).
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  const ctx = await H.context(b, { viewport: { width: 1366, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    const px = () => { const c = document.getElementById('r401Fx'); if (!c) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 6) n++; return n; };
    const none = !hubR312.eqId('ast'); hubR349.hit('ast', 3, 0, 400, 300); await new Promise(r => setTimeout(r, 120)); const during = px(), cnt = hubR401.P();
    await new Promise(r => setTimeout(r, 1800)); const after = px(), left = hubR401.P();
    hubR349.hit('ast', 3, 1, 400, 300); const launch = hubR401.P();
    return { none, during, cnt, after, left, launch };
  });
  ok(r.none && r.during > 20 && r.cnt > 8, 'dust burst appears at the contact point for the default asteroid', r); ok(r.after === 0 && r.left === 0, 'dust is gone and the canvas cleared afterwards', r); ok(r.launch === 0, 'no dust on a launch', r);
  const sh = await p.evaluate(() => { const b = document.querySelector('#r269Ast b'), t = document.querySelector('#r269Ast .r282-tb'); return { b: b && getComputedStyle(b).textShadow, t: t && getComputedStyle(t).backgroundColor }; });
  ok(sh.b && sh.b !== 'none', 'counter has a dark text shadow', sh); ok(sh.t === null || /0, 0, 0/.test(sh.t), 'tier badge has a dark backing', sh);
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
