const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 240))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6500);
  const tabs = await p.evaluate(() => [].map.call(document.querySelectorAll('[data-t]'), e => e.getAttribute('data-t')).join(','));
  await p.evaluate(() => { try { window.hubShow('analytics'); } catch (e) {} }); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const t = document.body.innerText; return { has: t.indexOf('Tier timeline') >= 0, cells: document.querySelectorAll('.in-tl i').length }; });
  ck('Analytics shows the tier timeline (30 cells)', r.has && r.cells === 30, [r, tabs]);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
