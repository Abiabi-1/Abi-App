// Ticket time lists tickets with and without a timer
let H, h;
process.env.LEGACY_DIST = process.argv[2];
H = h = require('./_h.cjs');
const ck = (n, ok, x) => H.check(n, ok, JSON.stringify(x));
(async () => {
  const b = await h.chromium.launch(); const ctx = await h.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(1500);
  let F; for (const f of p.frames()) if (await f.$('#qaForm .input-row')) F = f;
  const txt = await F.evaluate(() => {
    state.shiftStart = '00:00'; state.shiftEnd = '23:59';
    const s = ensureHourSlot('10:00'); s.tickets.push('[Demo] Plain One'); s.at = { tickets: [new Date().setHours(10, 5, 0, 0)] };
    ensureHourSlot('11:00').tickets.push('[Demo] Plain One');
    s.tickets.push({ deal: '[Support] Timed', tid: 'x1', tt: 1, text: '[Support] Timed' });
    state.tt = { x1: { id: 'x1', name: '[Support] Timed', home: selDay, st: 'closed', s: [{ s: new Date().setHours(9, 0, 0, 0), e: new Date().setHours(9, 30, 0, 0) }] } };
    saveState(); renderReport(); return document.getElementById('reportPreview').textContent;
  });
  const sec = txt.split('Ticket Breakdown')[1] || '';
  ck('timer ticket shows start, end and total', /\[Support\] Timed — Closed\n   9:00 AM – 9:30 AM · 30m\n/.test(sec), sec);
  ck('plain ticket listed once with its logged time', /Plain One — No timer\n   Logged 10:05 AM\n/.test(sec) && (sec.match(/Plain One/g) || []).length === 1, sec);
  ck('summary line', /Tickets: 2 · Total time: 30m/.test(sec), sec);
  ck('report ends with the total entry count', /\nTotal Entries: 2\s*$/.test(txt), txt.slice(-200));
  ck('no page errors', !errs.length, errs);
  await b.close(); H.done();
})();
