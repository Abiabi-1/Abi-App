const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 220))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, { viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x.message || x).slice(0, 200)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(6500);
  await p.evaluate(() => { document.getElementById('fDay').contentWindow.__r300.points = () => ({ total: 12000 }); });
  const r = await p.evaluate(async () => { const h = window.hubR312, th = window.hubR312th, out = { reg: !!h.byId.th_gothic, none: th.current() }; const rad = () => { const d = document.getElementById('fDay').contentDocument.querySelector('.day-card,.shift-card'); return d ? getComputedStyle(d).borderTopLeftRadius : 'nobox'; }; out.r0 = rad(); out.bought = h.buy('th_gothic'); h.equip('th_gothic'); th.apply(); out.hub = document.documentElement.getAttribute('data-r312th'); out.fr = document.getElementById('fDay').contentDocument.documentElement.getAttribute('data-r312th'); out.r1 = rad(); h.unequip('thm'); th.apply(); out.back = document.documentElement.getAttribute('data-r312th'); out.r2 = rad(); h.preview('th_minimal'); th.apply(); out.pv = document.documentElement.getAttribute('data-r312th'); return out; });
  ck('themes registered, none by default', r.reg && !r.none, r);
  ck('buying + equipping sets the theme on hub and Day End frame', r.bought && r.hub === 'th_gothic' && r.fr === 'th_gothic', r);
  ck('Gothic changes the box corner (44 px arch), unequip restores', r.r1.indexOf('44') === 0 && r.r2 === r.r0 && !r.back, r);
  ck('10 s preview applies a theme you do not own', r.pv === 'th_minimal', r);
  await p.screenshot({ path: '/tmp/theme.png' });
  ck('no page errors', errs.length === 0, errs);
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
