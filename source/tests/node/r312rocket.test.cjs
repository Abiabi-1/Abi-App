const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 240))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6500);
  await p.evaluate(() => { window.hubShow('day'); document.getElementById('fDay').contentWindow.__r300.points = () => ({ total: 60000 }); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => { const t = window.hubR312tree, k = window.hubR312rk, o = {};
    o.buy = ['r4','r5','r6','r6','r6'].map(i => t.buy(i)).concat(['r4','r5','r5'].map(i => t.buy(i)));
    k.launched({ from: { x: 120, y: 500 } }); o.n = k.count(); await new Promise(r => setTimeout(r, 400)); o.n2 = k.count();
    k.landed(); o.flag = k.flag(); await new Promise(r => setTimeout(r, 4500)); o.n3 = k.count(); o.flagLater = k.flag(); return o; });
  ck('nodes bought', r.buy.slice(0, 3).every(Boolean), r);
  ck('wingmen + missiles spawn on launch (3 + 4)', r.n >= 7, r);
  ck('they end (no leftovers)', r.n3 === 0, r);
  ck('flag planted after landing and stays for the moment', r.flag && r.flagLater, r);
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
