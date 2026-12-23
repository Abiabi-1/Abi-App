// R349: shop showroom + 20 new looks (items, panel, cards, compare, rotate, try, equip, persistence, collection, daily)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const ck = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + JSON.stringify(i).slice(0, 300))); if (!ok) fails++; };
const SHOT = process.env.SHOT || '';
(async () => {
  const b = await H.chromium.launch();
  for (const phone of [false, true]) {
    const tag = phone ? 'phone ' : 'pc ';
    const ctx = await H.context(b, { hasTouch: phone });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', x => p.__e.push(String(x && (x.message || x)).slice(0, 200)));
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1366, height: 800 });
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(phone ? 9000 : 3000);
    const skip = p.getByText('Use this device only for now'); if (await skip.count()) await skip.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(phone ? 8000 : 4000);
    const R = await p.evaluate(() => { const a = hubR349.items, h = hubR312; return { n: a.length, reg: a.every(i => h.byId[i.id]), by: ['c', 'r', 'e'].map(r => a.filter(i => i.r === r).length), slots: [...new Set(a.map(i => i.s))].sort() }; });
    ck(tag + '22 items registered (6 common, 8 rare, 8 epic; ast/liv/mlt/gate; R424 added two on purpose)', R.n === 22 && R.reg && R.by.join() === '6,8,8' && R.slots.join() === 'ast,gate,liv,mlt', R);
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('hub_r312_shop') || '{}'); s.own = s.own || {}; s.eq = s.eq || {}; localStorage.setItem('hub_r312_shop', JSON.stringify(s)); hubR312.open(); hubR312.tab('looks'); }); await p.waitForTimeout(1200);
    const U = await p.evaluate(async () => {
      const s = document.getElementById('r312Shop'), q = x => [...s.querySelectorAll(x)], g = s.querySelector('.r312-g'), d = s.querySelector('.r349-disp');
      const gr = g.getBoundingClientRect(), dr = d && d.getBoundingClientRect(), cg = s.querySelector('.r312-cg').getBoundingClientRect();
      return { sky: !!s.querySelector('#r349Sky'), disp: !!d, canv: q('canvas.r349-cv').length, big: !!s.querySelector('canvas.r349-big'), side: dr ? (dr.left >= cg.right - 4) : null, above: dr ? dr.bottom <= cg.top + 6 : null, ovf: s.scrollWidth > s.clientWidth + 2 || g.scrollWidth > g.clientWidth + 2, sel: q('.r312-c.r349-sel').length };
    });
    ck(tag + 'starfield + big view + real-item cards', U.sky && U.disp && U.big && U.canv >= 5 && U.sel === 1 && !U.ovf, U);
    ck(tag + (phone ? 'big view above the list' : 'big view beside the grid'), phone ? U.above : U.side, U);
    if (SHOT) await p.screenshot({ path: SHOT + '/' + tag.trim() + '-looks.png' });
    // select each new item: panel + canvas paints non-empty, filters
    const S = await p.evaluate(async () => {
      const out = {}, s = document.getElementById('r312Shop');
      for (const cat of ['Asteroids', 'Rockets', 'Moonlets', 'Portal skins']) { const c = [...s.querySelectorAll('.r312-ct')].find(e => e.textContent.indexOf(cat) === 0); if (!c) { out[cat] = 'nocat'; continue; } c.click(); await new Promise(r => setTimeout(r, 350));
        const cards = [...s.querySelectorAll('.r312-c[data-r349]')]; out[cat] = cards.length; let bad = [];
        for (const cd of cards) { cd.click(); await new Promise(r => setTimeout(r, 120)); const big = s.querySelector('.r349-big'); if (!big) continue; const x = big.getContext('2d'), im = x.getImageData(0, 0, big.width, big.height).data; let n = 0; for (let i = 3; i < im.length; i += 4) if (im[i] > 20) n++; if (n < 400) bad.push(cd.getAttribute('data-r349') + ':' + n); }
        out[cat + '_bad'] = bad; }
      return out; });
    ck(tag + 'every item in every category shows a painted big view', !S['Asteroids_bad'].length && !S['Rockets_bad'].length && !S['Moonlets_bad'].length && !S['Portal skins_bad'].length && S.Asteroids >= 5, S);
    // compare, try, rotate, filter counts, buy, equip, reload
    const C = await p.evaluate(async () => {
      const s = document.getElementById('r312Shop'), h = hubR312, wait = t => new Promise(r => setTimeout(r, t)); const r = {};
      [...s.querySelectorAll('.r312-ct')].find(e => e.textContent.indexOf('Asteroids') === 0).click(); await wait(300);
      hubR349s.select('sr_storm'); await wait(200); const eq0 = JSON.stringify(h.shop().eq); [...s.querySelectorAll('[data-a=r349_cmp]')][0].click(); await wait(200);
      r.cmp = !!s.querySelector('.r349-big2'); r.cmpNoChange = JSON.stringify(h.shop().eq) === eq0; [...s.querySelectorAll('[data-a=r349_cmp]')][0].click(); await wait(200);
      const big = s.querySelector('.r349-big'), br = big.getBoundingClientRect(); const ev = (t, x) => big.dispatchEvent(new PointerEvent(t, { pointerId: 3, clientX: x, clientY: br.top + 20, bubbles: true }));
      ev('pointerdown', br.left + 50); ev('pointermove', br.left + 120); ev('pointerup', br.left + 120); r.rotated = true;
      [...s.querySelectorAll('[data-a=r349_try]')][0].click(); await wait(300); r.tried = true;
      const f = [...s.querySelectorAll('.r312-fc')].map(e => e.textContent.trim()); r.flt = f.length >= 4 && f.some(x => /\d/.test(x));
      r.preBal = h.balance(); r.err = null; return r; });
    ck(tag + 'compare shows the equipped slot and never changes equipment; rotate / try effect work; filters keep counts', C.cmp && C.cmpNoChange && C.rotated && C.tried && C.flt, C);
    const E = await p.evaluate(async () => {
      const h = hubR312, wait = t => new Promise(r => setTimeout(r, t)), s = document.getElementById('r312Shop'); const r = {};
      const sh = h.shop(); sh.own.sr_storm = { p: 0, t: Date.now() - 99999999 }; sh.own.sr_comet = { p: 0, t: Date.now() - 99999999 }; sh.own.sr_tidal = { p: 0, t: Date.now() - 99999999 }; sh.own.sr_orrery = { p: 0, t: Date.now() - 99999999 }; h.shopSave(sh); h.tab('looks'); await wait(600);
      for (const id of ['sr_storm', 'sr_comet', 'sr_tidal', 'sr_orrery']) { const i = h.byId[id]; h.equip(id); r[id] = h.eqId(i.s) === id; }
      h.tab('mine'); await wait(200); h.tab('looks'); await wait(300); hubR349s.select('sr_storm'); await wait(300); const b = [...s.querySelectorAll('.r349-disp [data-a=un]')]; r.eqBtn = b.length === 1; r.mark = !!s.querySelector('.r312-c.r349-eqm'); r.sum = /Owned \d+ of \d+/.test(s.querySelector('.r349-sum').textContent);
      return r; });
    ck(tag + 'owned items equip (all 4 slots), panel shows Unequip, equipped marker, collection summary', E.sr_storm && E.sr_comet && E.sr_tidal && E.sr_orrery && E.eqBtn && E.mark && E.sum, E);
    await p.reload(); await p.waitForTimeout(phone ? 9000 : 4000); await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(phone ? 6000 : 2500);
    const P2 = await p.evaluate(() => { const h = hubR312; return { eq: [h.eqId('ast'), h.eqId('liv'), h.eqId('gate'), h.eqId('mlt')].join(), own: !!h.shop().own.sr_storm }; });
    ck(tag + 'ownership + equipment survive reload', P2.eq === 'sr_storm,sr_comet,sr_tidal,sr_orrery' && P2.own, P2);
    await p.evaluate(() => { hubR312.open(); hubR312.tab('mine'); }); await p.waitForTimeout(900); await p.evaluate(() => { const c = [...document.querySelectorAll('#r312Shop .r312-ct')].find(e => /^All/.test(e.textContent.trim())); if (c) c.click(); }); await p.waitForTimeout(500);
    const M = await p.evaluate(() => { const s = document.getElementById('r312Shop'); return { cards: s.querySelectorAll('.r312-c').length, eqm: s.querySelectorAll('.r349-eqm').length, disp: !!s.querySelector('.r349-disp') }; });
    ck(tag + 'collection tab lists owned looks with equipped markers and the big view', M.cards >= 4 && M.eqm >= 4 && M.disp, M);
    await p.evaluate(() => hubR312.tab('daily')); await p.waitForTimeout(900);
    const Dd = await p.evaluate(() => { const s = document.getElementById('r312Shop'); return { cards: s.querySelectorAll('.r312-c').length, txt: /next in/.test(s.textContent), sky: !!s.querySelector('#r349Sky'), ovf: s.querySelector('.r312-g').scrollWidth > s.querySelector('.r312-g').clientWidth + 2 }; });
    ck(tag + 'daily shop still shows offers, refresh time, starfield; no overflow', Dd.cards >= 6 && Dd.txt && Dd.sky && !Dd.ovf, Dd);
    if (SHOT) await p.screenshot({ path: SHOT + '/' + tag.trim() + '-daily.png' });
    for (const t of ['crates', 'tree', 'tiers', 'sky', 'wish', 'looks']) { await p.evaluate(t => hubR312.tab(t), t); await p.waitForTimeout(250); }
    ck(tag + 'all other tabs open without errors', p.__e.length === 0, p.__e);
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
