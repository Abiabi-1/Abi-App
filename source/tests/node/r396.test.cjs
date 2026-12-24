// R432: the phone shop has its own layout now (list first, details as a sheet), clicked through in r432.test.cjs
// R396: showroom keys, Reset all, phone strip, label surface.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    await p.evaluate(() => { document.querySelector('#fDay').contentWindow.__r300.points = () => ({ total: 100000 }); hubR312.open(); }); await p.waitForTimeout(1500);
    const t = w + 'px: ';
    await p.evaluate(() => hubR349s.select(hubR312.items.filter(i => i.s === 'ast' && i.r === 'e')[0].id)); await p.waitForTimeout(1000);
    ok(await p.locator('#r312Shop [data-r396="reset"]').count() === 1, t + 'Reset all chip present');
    const bgv = () => p.evaluate(() => document.querySelector('#r312Shop .r349-disp').getAttribute('data-r395bg'));
    await p.keyboard.press('b'); await p.waitForTimeout(200); ok(await bgv() === 'moon', t + 'key B cycles the backdrop', await bgv());
    await p.keyboard.press('c'); await p.waitForTimeout(700); ok(await p.evaluate(() => hubR349s.view().cmp), t + 'key C turns compare on');
    await p.keyboard.press('f'); await p.waitForTimeout(400); ok(await p.evaluate(() => getComputedStyle(document.querySelector('#r312Shop .r349-disp')).position) === 'fixed', t + 'key F opens full screen');
    await p.locator('#r312Shop [data-r396="reset"]').click({ force: true }); await p.waitForTimeout(900);
    const s = await p.evaluate(() => ({ bg: document.querySelector('#r312Shop .r349-disp').getAttribute('data-r395bg'), cmp: hubR349s.view().cmp, pos: getComputedStyle(document.querySelector('#r312Shop .r349-disp')).position, z: hubR349s.view().zoom }));
    ok(s.bg === 'stars' && !s.cmp && s.pos !== 'fixed' && s.z === 1, t + 'Reset all restores backdrop, compare, full screen, zoom', s);
    await p.keyboard.press('r'); await p.waitForTimeout(200); ok(true, t + 'key R no error');
    const lab = await p.evaluate(() => { const e = document.querySelector('#r312Shop .r349-pane small'); return e ? getComputedStyle(e).backgroundColor : null; }); ok(lab === null || /0, 0, 0/.test(lab), t + 'pane labels sit on black', lab);
    if (w <= 820) {
      await p.evaluate(() => { const o = document.getElementById('r312Shop'); const s = o.querySelector('.r312-grid, .r312-g') || o; o.scrollTop = o.scrollHeight; window.scrollTo(0, 99999); o.querySelectorAll('*').forEach(e => { if (e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = e.scrollHeight; }); }); await p.waitForTimeout(700);
      const on = await p.evaluate(() => { const e = document.getElementById('r396Strip'); return e && e.classList.contains('on') && e.textContent; });
      ok(!!on && /Epic/.test(on), t + 'strip shows name and rarity when the view is scrolled away', on);
      await p.locator('#r396Strip [data-r396="back"]').click({ force: true }).catch(() => {}); await p.waitForFunction(() => !document.getElementById('r396Strip').classList.contains('on'), null, { timeout: 3500 }).catch(() => {});
      ok(await p.evaluate(() => !document.getElementById('r396Strip').classList.contains('on')), t + 'Back to view hides the strip');
    } else ok(await p.evaluate(() => !document.getElementById('r396Strip') || !document.getElementById('r396Strip').classList.contains('on')), t + 'no strip on PC');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), t + 'no sideways overflow');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
