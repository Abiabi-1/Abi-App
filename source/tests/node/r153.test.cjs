// Round 153: the "new version?" check at open is skipped when it was done in the last 10 minutes (saved on the device).
// Usage: node r153.test.cjs <build dir>
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, info) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !info ? '' : ' :: ' + String(info).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  let n = 0, tStart = 0; p.on('request', r => { if (/\/index\.html/.test(r.url()) && r.resourceType() === 'fetch') n++; });
  const ready = () => p.waitForFunction(() => document.documentElement.classList.contains('r128-ready'), null, { timeout: 60000 });
  await p.goto('http://legacy.local/index.html'); await ready();
  check('first open: the version check runs', n >= 1, n);
  const ts = await p.evaluate(() => localStorage.getItem('r153_chk')); check('the check time is saved on the device', !!ts && Date.now() - +ts < 60000, ts);
  n = 0; await p.reload(); await p.waitForTimeout(900);
  const early = n; await ready();
  check('second open within 10 min: no version check before the app shows', early === 0, early);
  await p.evaluate(() => localStorage.setItem('r153_chk', String(Date.now() - 700000)));
  n = 0; await p.reload(); await ready();
  check('after 10 min the check runs again', n >= 1, n);
  check('app started', await p.evaluate(() => typeof window.hubDeals === 'object'));
  check('no page errors', !errs.length, errs.join(' | '));
  await b.close(); console.log('FAILS ' + fails); process.exit(fails ? 1 : 0);
})();
