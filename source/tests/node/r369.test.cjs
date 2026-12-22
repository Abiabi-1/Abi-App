// Round 369 (revised): PC window <= 820 px: no bottom row of section names, Quick Add stays 350 px; wide PC and phone unchanged. Usage: node r369.test.cjs <build dir>
process.env.LEGACY_DIST = process.argv[2]; const H = require('./_h.cjs');
let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const w of [780, 560, 440]) {
    const c = await H.context(b, { viewport: { width: w, height: 800 }, desktopNarrow: true }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    try { await p.click('text=Use this device only for now', { timeout: 1500 }); } catch (e) {}
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(1800);
    const bar = await p.evaluate(() => { const s = document.querySelector('#dock49 .dk-sc'), pn = document.querySelector('#dock49 .dk-pn'); return { sc: s ? getComputedStyle(s).display : 'none', pn: pn ? getComputedStyle(pn).display : 'none' }; });
    check(w + ' px PC: section-name row removed, + / menu / search kept', bar.sc === 'none' && bar.pn !== 'none', JSON.stringify(bar));
    await p.evaluate(() => document.getElementById('fDay').contentDocument.getElementById('qaTab').click()); await p.waitForTimeout(1500);
    const q = await p.evaluate(() => Math.round(document.getElementById('fDay').contentDocument.getElementById('qaPanel').getBoundingClientRect().width));
    check(w + ' px PC: Quick Add is 350 px', q === 350, q);
    check(w + ' px: no page errors', errs.length === 0, errs[0]);
    await c.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
