// R432: the phone shop has its own layout now (list first, details as a sheet), clicked through in r432.test.cjs
// R394: shop actions feedback (buy / equip / undo / wishlist), reasons next to locked actions, Wishlist + Daily marks, Show in Collection.
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const w of [1366]) {
    const ctx = await H.context(b, { viewport: { width: w, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const pts = n => p.evaluate(n => { const f = document.querySelector('#fDay').contentWindow; f.__r300.points = () => ({ total: n }); }, n);
    await pts(100000); await p.evaluate(() => hubR312.open()); await p.waitForTimeout(1500);
    const t = w + 'px: ';
    const click = async (sel, wait) => { await p.evaluate(() => { const o = document.querySelector('#r312Shop'); if (o) { o.classList.add('filters430'); o.querySelectorAll('details').forEach(d => { d.open = true; }); } }); const l = p.locator('#r312Shop ' + sel).first(); if (!await l.count()) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ force: true }); await p.waitForTimeout(wait || 500); return true; };
    const panel = () => p.evaluate(() => { const e = document.getElementById('r394Pn'); return e && !e.hidden ? e.textContent : ''; });
    const tab = x => click('.r312-tb[data-i="' + x + '"]', 700);
    await tab('looks'); await p.locator('#cat430').selectOption('ast'); await p.waitForTimeout(500);
    // 1 buy -> panel with Equip now / Keep browsing / Undo
    const own0 = await p.evaluate(() => Object.keys(hubR312.shop().own).length);
    ok(await click('[data-a="buy"]:not([disabled])', 700), t + 'buy button found'); const own1 = await p.evaluate(() => Object.keys(hubR312.shop().own).length);
    let tx = await panel(); ok(own1 === own0 + 1 && /Bought/.test(tx) && /Undo possible/.test(tx), t + 'buy success shows Bought + undo time', [own0, own1, tx]);
    ok((await p.locator('#r394Pn [data-r394]').count()) === 3, t + 'panel has Equip now / Keep browsing / Undo');
    // 2 equip now -> replaced the default look
    await p.locator('#r394Pn [data-r394="eq"]').click(); await p.waitForTimeout(700); tx = await panel(); const e1 = await p.evaluate(() => hubR312.shop().eq.ast);
    ok(!!e1 && /Equipped/.test(tx) && /default look/.test(tx), t + 'Equip now equips and says it replaced the default look', [e1, tx]);
    // 3 buy another, equip by card -> replaced <first>
    ok(await click('[data-a="buy"]:not([disabled])', 600), t + 'second buy button'); await p.locator('#r394Pn [data-r394="keep"]').click(); await p.waitForTimeout(300);
    const id2 = await p.evaluate(() => { const s = hubR312.shop(); return Object.keys(s.own).filter(k => hubR312.byId[k] && hubR312.byId[k].s === 'ast' && s.eq.ast !== k).pop(); });
    ok(await click('[data-a="eq"][data-i="' + id2 + '"]', 700), t + 'equip button of second item'); tx = await panel(); const nm1 = await p.evaluate(id => hubR312.byId[id].n, e1);
    ok(tx.indexOf('Replaced') >= 0 && tx.indexOf(nm1) >= 0, t + 'equip says which look was replaced', tx);
    // 4 unequip
    ok(await click('[data-a="un"]', 600), t + 'unequip button'); tx = await panel(); ok(/Unequipped/.test(tx), t + 'unequip message', tx);
    // 5 undo (second item is still inside the undo window)
    ok(await click('[data-a="undo"]', 600), t + 'undo button'); tx = await panel(); ok(/Undone/.test(tx), t + 'undo message', tx);
    // 6 wish
    ok(await click('[data-a="wish"]', 600), t + 'wish button'); tx = await panel(); ok(/Wishlist/.test(tx), t + 'wishlist message', tx);
    // 7 nothing changed -> no success message
    await p.evaluate(() => hubR394.hide()); await pts(1); await p.evaluate(() => hubR312.open()); await p.waitForTimeout(900);
    const dis = p.locator('#r312Shop [data-a="buy"][disabled]').first(); ok(await dis.count() > 0, t + 'a disabled buy button exists with 1 point');
    await dis.click({ force: true, timeout: 2000 }).catch(() => {}); await p.waitForTimeout(400); ok((await panel()) === '', t + 'clicking a disabled buy shows no success message');
    // 8 reasons
    ok(await p.evaluate(() => [...document.querySelectorAll('#r312Shop .r394-why')].some(e => /Needs [\d,]+ more pts/.test(e.textContent))), t + '"Needs N more pts" line next to a locked buy');
    await p.locator('#cat430').selectOption('ast'); await p.waitForTimeout(500); ok(await p.evaluate(() => { const c = document.querySelector('#r312Shop .r312-lock'); return !!c || !!document.querySelector('#r312Shop [data-crates430]'); }), t + 'a crate-only card exists');
    const crate = await p.evaluate(() => { const i = hubR312.items.filter(i => i.crate && !i.earn && i.s === 'ast')[0]; return i && i.id; });
    if (crate) { await p.locator('#cat430').selectOption('ast'); await p.waitForTimeout(500); await click('.r312-fc[data-i=""]', 400); ok(await p.evaluate(() => /Crate only/.test(document.querySelector('#r312Shop .r312-cg').textContent)), t + '"Crate only" on the card'); }
    // 9 wishlist marks
    await pts(100000); await tab('wish'); await p.waitForTimeout(500); const wl = await p.evaluate(() => [...document.querySelectorAll('#r312Shop .r394-wl')].map(e => e.textContent));
    ok(wl.length > 0 && wl.every(x => /Daily Shop/.test(x)), t + 'Wishlist cards show price / owned and Daily status', wl);
    // 10 Daily: owned card gets Show in Collection
    await tab('daily'); await click('[data-a="dl_item"]:not([disabled])', 800); tx = await panel(); ok(/Bought/.test(tx), t + 'Daily buy shows Bought', tx); await p.locator('#r394Pn [data-r394="keep"]').click();
    await p.waitForTimeout(400); ok((await p.locator('#r312Shop .r394-col').count()) > 0, t + 'owned Daily card has Show in Collection');
    await p.locator('#r312Shop .r394-col').first().click({ force: true }); await p.waitForTimeout(1200);
    ok(await p.evaluate(() => document.querySelector('#r312Shop .r312-tb.on').getAttribute('data-i')) === 'mine', t + 'Show in Collection opens the Collection tab');
    // 11 hide when shop closes
    await p.evaluate(() => { hubR394.say('x', '', 0); hubR312.close(); }); await p.waitForTimeout(300); ok((await panel()) === '', t + 'panel hides when the shop closes');
    const ov = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); ok(ov, t + 'no sideways overflow');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
