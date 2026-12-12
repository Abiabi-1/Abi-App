// R211: a narrow DESKTOP window keeps the desktop layout; the phone shell is only for phones. Usage: node r211.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + JSON.stringify(x))); if (!ok) fails++; };
async function probe(opts) {
  const b = await H.chromium.launch(); const ctx = await H.context(b, opts); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(8000);
  await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const h = document.documentElement, f = document.getElementById('fDay'), fh = f && f.contentDocument && f.contentDocument.documentElement; return { r191w: h.classList.contains('r191w'), ph: h.classList.contains('r128-ph'), moon: !!document.getElementById('r191Moon'), fr191d: fh ? fh.classList.contains('r191d') : null, fph: fh ? fh.classList.contains('r128-ph') : null, ov: h.scrollWidth - innerWidth }; });
  await p.screenshot({ path: '/tmp/r211_' + (opts.tag) + '.png' }); await b.close(); return { r, errs };
}
(async () => {
  const d = await probe({ tag: 'deskNarrow', viewport: { width: 560, height: 800 }, desktopNarrow: true });
  ck('narrow desktop: no phone shell classes', !d.r.r191w && !d.r.ph && !d.r.fr191d && !d.r.fph && !d.r.moon, d.r);
  ck('narrow desktop: no overflow, no errors', d.r.ov <= 2 && d.errs.length === 0, [d.r.ov, d.errs]);
  const ph = await probe({ tag: 'phone', viewport: { width: 390, height: 800 }, device: { hasTouch: true, isMobile: true } });
  ck('phone: phone shell on', ph.r.r191w && ph.r.fr191d && ph.r.moon, ph.r);
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
