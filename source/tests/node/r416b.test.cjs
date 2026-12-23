// the breakdown must be in the preview right after opening the app (no manual re-render)
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  const fr = async () => { await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500); for (const f of p.frames()) if (await f.$('#qaForm .input-row')) return f; };
  let F = await fr();
  await F.evaluate(() => { state.shiftStart = '00:00'; state.shiftEnd = '23:59'; ensureHourSlot('10:00').tickets.push('[Demo] Plain One'); saveState(); });
  await p.waitForTimeout(3000); await p.reload(); await p.waitForTimeout(8000); F = await fr();
  const txt = await F.evaluate(() => document.getElementById('reportPreview').textContent);
  H.check('preview has the Ticket Breakdown after a reload', /Ticket Breakdown[\s\S]*Plain One/.test(txt), txt.slice(-300));
  H.check('no page errors', !errs.length, errs.join());
  await b.close(); H.done();
})();
