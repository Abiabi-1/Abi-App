// R373: card state words, default-look line, full names on all cards, no overflow, no data change.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [390, 820, 1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const s0 = await p.evaluate(() => { const H = hubR312; H.wish('ast_moss'); return JSON.stringify(H.shop()); });
    await p.evaluate(() => hubR312.open()); await p.waitForTimeout(1600);
    const a = await p.evaluate(() => { const ov = document.querySelector('#r312Shop'), cs = [...ov.querySelectorAll('.r312-c[data-r349]')]; const o = { n: cs.length, miss: cs.filter(c => !c.querySelector('.r373-sv')).length, df: (ov.querySelector('.r373-df') || {}).innerText || '' };
      const m = ov.querySelector('.r312-c[data-r349="ast_moss"]'); o.moss = m && m.querySelector('.r373-sv').textContent; o.title = m && m.title; o.aria = m && m.getAttribute('aria-label'); o.over = document.documentElement.scrollWidth > innerWidth; o.data = JSON.stringify(hubR312.shop()); return o; });
    ok(a.n >= 10 && a.miss === 0, w + 'px: every Looks card has a state word', a);
    ok(/Default (looks? in use|\w+ equipped)/.test(a.df), w + 'px: default look line shown with nothing equipped', a.df);
    ok(/Not enough points|Available/.test(a.moss || ''), w + 'px: unowned card states buy state', a.moss);
    ok(/Moss rock/.test(a.title || '') && /Something grows/.test(a.title || '') && /Moss rock/.test(a.aria || ''), w + 'px: title keeps name and flavour', a.title);
    ok(!a.over, w + 'px: no horizontal overflow'); ok(a.data === s0, w + 'px: opening the shop changes no saved data');
    await p.evaluate(() => { const H = hubR312, s = H.shop(); s.own.ast_moss = { t: 1 }; H.shopSave(s); H.equip('ast_moss'); }); await p.waitForTimeout(900);
    const e = await p.evaluate(() => { const ov = document.querySelector('#r312Shop'); ov.querySelector('.r312-ct[data-i="ast"]').click(); return 1; }); await p.waitForFunction(() => { const m = document.querySelector('#r312Shop .r312-c[data-r349="ast_moss"] .r373-sv'); return m && /Equipped/.test(m.innerText); }, null, { timeout: 5000 }).catch(() => {});
    const e2 = await p.evaluate(() => { const ov = document.querySelector('#r312Shop'), m = ov.querySelector('.r312-c[data-r349="ast_moss"]'); return { st: m && m.querySelector('.r373-sv') && m.querySelector('.r373-sv').textContent, df: (ov.querySelector('.r373-df') || {}).innerText || '' }; });
    ok(/Equipped/.test(e2.st || ''), w + 'px: equipped card says Equipped', e2); ok(!/asteroid/i.test(e2.df), w + 'px: default line gone for the equipped kind', e2.df);
    for (const t of ['daily', 'wish']) { await p.evaluate(t => document.querySelector('#r312Shop [data-a="tab"][data-i="' + t + '"]').click(), t); await p.waitForTimeout(900);
      const d = await p.evaluate(() => { const cs = [...document.querySelectorAll('#r312Shop .r312-c[data-r349]')]; return { n: cs.length, miss: cs.filter(c => !c.querySelector('.r373-sv')).length }; });
      ok(d.n > 0 && d.miss === 0, w + 'px: ' + t + ' cards have a state word', d); }
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
