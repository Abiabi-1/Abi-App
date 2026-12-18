// R312 stage 1: shop, balance, skill points, asteroid look. Fake cloud only.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 200))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 780 }]) {
    const ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(String(x && (x.message || x)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(500); }
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(5000);
    const tag = vp.width + 'px ';
    const a = await p.evaluate(() => ({ api: !!window.hubR312, btn: !!document.getElementById('r312Btn'), dark: getComputedStyle(document.getElementById('hbDark') || document.body).display }));
    ck(tag + 'api + top button', a.api, a);
    if (vp.width > 820) ck(tag + 'dark button hidden', a.dark === 'none', a);
    await p.evaluate(() => window.hubR312.open()); await p.waitForTimeout(400);
    const o = await p.evaluate(() => { const s = document.getElementById('r312Shop'); const r = s.getBoundingClientRect(); return { vis: !s.hidden, cards: s.querySelectorAll('.r312-c').length, w: r.width, h: r.height, ov: s.scrollWidth > s.clientWidth + 1 }; });
    ck(tag + 'shop opens, cards, no horizontal overflow', o.vis && o.cards > 5 && !o.ov, o);
    // give points via the cached total
    await p.evaluate(() => { localStorage.setItem('hub_r312_pc', JSON.stringify({ total: 5000, at: Date.now() })); const w = document.getElementById('fDay').contentWindow; w.__r300.points = () => ({ total: 5000 }); });
    const r = await p.evaluate(() => { const h = window.hubR312; const b0 = h.balance(); const ok = h.buy('ast_iron'); const b1 = h.balance(); h.equip('ast_iron'); const eq = h.shop().eq.ast; const t = h.tint({ t2: [1, 2, 3], t3: [1, 1, 1], t4: [1, 1, 1], g2: [1, 1, 1] }); const u = h.undo('ast_iron'); return { b0, ok, b1, eq, t2: t.t2, u, b2: h.balance(), eq2: h.shop().eq.ast || null, sk: h.skillTotal() }; });
    ck(tag + 'buy lowers balance by price (150)', r.ok && r.b0 - r.b1 === 150, r);
    ck(tag + 'equipped look tints the asteroid colours', JSON.stringify(r.eq) === '"ast_iron"' && r.t2[0] === 150, r);
    ck(tag + 'undo within 10 min refunds and unequips', r.u && r.b2 === r.b0 && r.eq2 === null, r);
    ck(tag + 'skill points = floor(5000/300)=16 + tiers', r.sk >= 16, r);
    // locked earn item cannot be bought
    const l = await p.evaluate(() => window.hubR312.buy('ast_nova') );
    ck(tag + 'earn-only item cannot be bought', l === false);
    await p.evaluate(() => { window.hubR312.tab('looks'); document.querySelector('#r312Shop [data-a=buy]:not([disabled])').click(); }); await p.waitForTimeout(200);
    const own = await p.evaluate(() => Object.keys(window.hubR312.shop().own).length);
    ck(tag + 'buy button works from the UI', own === 1, own);
    await p.evaluate(() => window.hubR312.preview('ast_ice')); await p.waitForTimeout(150);
    const pv = await p.evaluate(() => window.hubR312.eqId('ast'));
    ck(tag + '10 s preview shows the item without owning it', pv === 'ast_ice');
    await p.screenshot({ path: '/tmp/r312_' + vp.width + '.png' });
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ck(tag + 'Escape closes', await p.evaluate(() => document.getElementById('r312Shop').hidden));
    ck(tag + 'no page errors', errs.length === 0, errs);
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
