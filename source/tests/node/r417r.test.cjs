// lost ticket times come back from a backup copy; without one the start time is still shown
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  const fr = async () => { await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500); for (const f of p.frames()) if (await f.$('#qaForm .input-row')) return f; };
  let F = await fr();
  const out = await F.evaluate(async () => {
    state.shiftStart = '00:00'; state.shiftEnd = '23:59';
    const t0 = new Date(); t0.setHours(9, 10, 0, 0); const a = t0.getTime();
    const s = ensureHourSlot('09:00');
    s.tickets.push({ deal: '[Demo] Back Shop', tid: 'tkA', tt: 1, at: a }); s.tickets.push({ deal: '[Demo] Gone Shop', tid: 'tkB', tt: 1, at: a });
    saveState();
    const copy = JSON.parse(localStorage.getItem('dayEndReport_v6'));
    copy.days[selDay].tt = { tkA: { id: 'tkA', name: '[Demo] Back Shop', home: selDay, st: 'closed', fin: a + 1800000, s: [{ s: a, e: a + 1800000 }] } };
    localStorage.setItem('hub_hourly_v1', JSON.stringify({ v: 1, data: { dayEndReport_v6: JSON.stringify(copy) } }));
    const r = await window.parent.hubR417.run(); renderReport();
    return { r, txt: document.getElementById('reportPreview').textContent };
  });
  H.check('one ticket recovered from the backup', out.r.found === 1 && /Back Shop — Closed\n   9:10 AM – 9:40 AM · 30m/.test(out.txt), JSON.stringify(out.r) + out.txt.slice(-400));
  H.check('the other shows its start time', /Gone Shop — Times lost\n   Started 9:10 AM · finish time lost/.test(out.txt), out.txt.slice(-400));
  await p.waitForTimeout(3000); await p.reload(); await p.waitForTimeout(8000); F = await fr();
  const t2 = await F.evaluate(() => document.getElementById('reportPreview').textContent);
  H.check('recovered times stay after a restart', /Back Shop — Closed\n   9:10 AM – 9:40 AM/.test(t2), t2.slice(-300));
  H.check('no page errors', !errs.length, errs.join());
  await b.close(); H.done();
})();
