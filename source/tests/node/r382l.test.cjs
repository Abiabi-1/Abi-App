// R382: every Legendary shop card has its own moving effect (17 ids), all different, no page errors, no overflow.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; }
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [390, 1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => hubR312.open()); await p.waitForTimeout(1600);
    const ids = await p.evaluate(() => hubR382l.ids);
    const sig = {};
    for (const id of ids) {
      await p.evaluate(id => { const H = hubR312; const it = H.byId[id]; const ov = document.querySelector('#r312Shop'); const k = ov.querySelector('.r312-ct[data-i="' + it.s + '"]'); if (k) k.click(); }, id); await p.waitForTimeout(500);
      const s = await p.evaluate(id => { const c = document.querySelector('#r312Shop .r312-c[data-r349="' + id + '"]'); if (!c) return null; c.scrollIntoView(); const v = c.querySelector('.r312-v'); const g = (pe) => { const s = getComputedStyle(v, pe); return [s.animationName, s.animationDuration, s.width, s.backgroundImage.slice(0, 60), s.boxShadow.slice(0, 40)].join('|'); }; return { fx: v.getAttribute('data-fxid'), b: g('::before'), a: g('::after') }; }, id);
      ok(s && s.fx === id, w + 'px: ' + id + ' has data-fxid', s);
      if (s) sig[id] = s.b + '##' + s.a;
    }
    const uniq = new Set(Object.values(sig)).size;
    ok(uniq === ids.length, w + 'px: all ' + ids.length + ' effects differ', uniq);
    const bad = Object.keys(sig).filter(k => !/r381/.test(sig[k])); ok(bad.length === 0, w + 'px: each uses an r381 keyframes', bad.map(k => k + ' ' + sig[k]));
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); ok(!ov, w + 'px: no horizontal overflow');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
