// Round 369: narrow PC window - bottom bar labels whole + sliding, Quick Add full width below 620 px. Usage: node r369.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2]; const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const w of [780, 440]) {
    const c = await H.context(b, { viewport: { width: w, height: 800 }, desktopNarrow: true }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1800);
    const bar = await p.evaluate(() => { const items = [...document.querySelectorAll('#dock49 .dk-sc .dk-s')], sc = document.querySelector('#dock49 .dk-sc'); return { n: items.length, cut: items.filter(i => { const s = i.querySelector('span,.dk-lb') || i; return s.scrollWidth > s.clientWidth + 1; }).length, minw: Math.min.apply(null, items.map(i => i.getBoundingClientRect().width)), sw: sc.scrollWidth, cw: sc.clientWidth, ov: getComputedStyle(sc).overflowX }; });
    check(w + ' px: no bar label is cut', bar.cut === 0 && bar.minw > 40, JSON.stringify(bar));
    check(w + ' px: bar slides when it does not fit', bar.sw <= bar.cw || bar.ov === 'auto', JSON.stringify(bar));
    await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaTab').click()); await p.waitForTimeout(1500);
    const q = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, r = d.getElementById('qaPanel').getBoundingClientRect(), t = d.getElementById('qaTab'); return { pw: Math.round(r.width), vw: innerWidth, tab: t ? getComputedStyle(t).display : 'none' }; });
    if (w < 620) check(w + ' px: Quick Add takes the full width, no overlapping Close tab', q.pw >= q.vw - 1 && q.tab === 'none', JSON.stringify(q));
    else check(w + ' px: Quick Add keeps 350 px', q.pw === 350, JSON.stringify(q));
    check(w + ' px: no page errors', errs.length === 0, errs[0]);
    await c.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
