// ticket start / finish times must survive closing and opening the app
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  const fr = async () => { await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500); for (const f of p.frames()) if (await f.$('#qaForm .input-row')) return f; };
  let F = await fr();
  await F.evaluate(() => { localStorage.setItem('hub_r266_tkask', '0'); state.shiftStart = '00:00'; state.shiftEnd = '23:59'; saveState(); renderBlocks(); document.querySelector('[data-type="tickets"]').click(); });
  await p.waitForTimeout(800);
  await F.evaluate(() => { const i = document.querySelector('#qaForm [data-f="deal"]'); i.value = 'Sample Shop'; i.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#qaForm [data-tta="start"]').click(); });
  await p.waitForTimeout(1500);
  await F.evaluate(() => document.querySelector('#qaForm [data-tta="finish"]').click()); await p.waitForTimeout(1500);
  const before = await F.evaluate(() => Object.values(window.__r181.all()).length);
  for (let n = 0; n < 2; n++) { await p.waitForTimeout(3000); await p.reload(); await p.waitForTimeout(8000); F = await fr(); }
  const r = await F.evaluate(() => ({ n: Object.values(window.__r181.all()).length, txt: document.getElementById('reportPreview').textContent }));
  H.check('timer ticket still known after two restarts', before === 1 && r.n === 1, before + ' ' + r.n);
  H.check('report still shows start, end and total', /Sample Shop — Closed\n   \d+:\d\d [AP]M – \d+:\d\d [AP]M · /.test(r.txt), r.txt.slice(-300));
  H.check('no page errors', !errs.length, errs.join());
  await b.close(); H.done();
})();
