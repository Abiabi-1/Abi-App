// R432: the phone shop has its own layout now (list first, details as a sheet), clicked through in r432.test.cjs
// R395: showroom tools: detail block, prompt, named comparison, backdrop, replay, momentum, full screen, view survives live preview.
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
    await p.evaluate(() => hubR349s.select(hubR312.items.filter(i => i.s === 'ast' && i.r === 'e')[0].id)); await p.waitForTimeout(900);
    const q = s => p.evaluate(s => { const e = document.querySelector('#r312Shop ' + s); return e ? e.textContent : null; }, s);
    ok(/Changes:/.test(await q('.r395-info') || ''), t + 'detail block shows what it changes');
    ok(/Rarity: Epic/.test(await q('.r395-info') || '') && /Get it:/.test(await q('.r395-info') || ''), t + 'detail block shows rarity and how to get it', await q('.r395-info'));
    ok(/Try effect/.test(await q('.r395-info summary') || ''), t + 'prompt line under the view');
    ok((await p.locator('#r312Shop .r349-disp [data-r395]').count()) >= 7, t + 'compare / replay / full screen / backdrop chips');
    // compare: named panes, default look when nothing equipped
    await p.evaluate(() => hubR312.unequip && hubR312.unequip('ast')); await p.evaluate(() => hubR349s.select(hubR349s.sel())); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelectorAll('#r312Shop details').forEach(d => { d.open = true; })); await p.locator('#r312Shop [data-r395="cmp"]').click({ force: true }); await p.waitForTimeout(900);
    const sm = await p.evaluate(() => [...document.querySelectorAll('#r312Shop .r349-pane small')].map(e => e.textContent));
    ok(sm.length === 2 && /^Selected: .* · Epic/.test(sm[0]) && /Default look/.test(sm[1]), t + 'comparison names both panes, default look when nothing equipped', sm);
    ok(await p.evaluate(() => document.querySelector('#r312Shop [data-r395="cmp"]').classList.contains('on')), t + 'Compare chip shows it is on');
    // equip one -> Equipped name
    const eid = await p.evaluate(() => { const i = hubR312.items.filter(i => i.s === 'ast' && i.r === 'c')[0]; const s = hubR312.shop(); s.own[i.id] = { p: 0, t: 0 }; hubR312.shopSave(s); hubR312.equip(i.id); return i.id; });
    await p.evaluate(() => hubR349s.select(hubR349s.sel())); await p.waitForTimeout(800);
    const sm2 = await p.evaluate(() => [...document.querySelectorAll('#r312Shop .r349-pane small')].map(e => e.textContent)); ok(/^Equipped: .* · Common/.test(sm2[1] || ''), t + 'equipped pane shows name and rarity', sm2);
    await p.evaluate(() => document.querySelectorAll('#r312Shop details').forEach(d => { d.open = true; })); await p.locator('#r312Shop [data-r395="cmp"]').click({ force: true }); await p.waitForTimeout(600);
    // backdrop
    await p.evaluate(() => document.querySelectorAll('#r312Shop details').forEach(d => { d.open = true; })); await p.locator('#r312Shop [data-r395="bg"][data-v="moon"]').click({ force: true }); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelector('#r312Shop .r349-disp').getAttribute('data-r395bg')) === 'moon', t + 'backdrop switches to Moon glow');
    await p.evaluate(() => document.querySelectorAll('#r312Shop details').forEach(d => { d.open = true; })); await p.locator('#r312Shop [data-r395="bg"][data-v="stars"]').click({ force: true });
    // replay
    await p.evaluate(() => document.querySelectorAll('#r312Shop details').forEach(d => { d.open = true; })); ok(await p.locator('#r312Shop [data-r395="fx"]').click({ force: true }).then(() => true).catch(() => false), t + 'Replay effect clicks'); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelectorAll('#r312Shop details').forEach(d => { d.open = true; })); ok(await p.locator('#r312Shop [data-r395="asm"]').click({ force: true }).then(() => true).catch(() => false), t + 'Replay entrance clicks'); await p.waitForTimeout(500);
    // momentum
    const cv = p.locator('#r312Shop canvas.r349-big').first(); await cv.scrollIntoViewIfNeeded().catch(() => {}); const bx = await cv.boundingBox();
    const rot = () => p.evaluate(() => hubR349s.view().rot);
    await p.mouse.move(bx.x + bx.width * 0.3, bx.y + bx.height / 2); await p.mouse.down(); await p.mouse.move(bx.x + bx.width * 0.3 + 84, bx.y + bx.height / 2, { steps: 6 }); const r0 = await rot(); await p.mouse.up(); await p.waitForTimeout(80); const r1 = await rot(); await p.waitForTimeout(400); const r2 = await rot();
    ok(r1 > r0 && r2 > r1, t + 'drag keeps turning briefly after release (momentum)', [r0, r1, r2]); await p.waitForTimeout(1200); const r3 = await rot(); await p.waitForTimeout(500); ok(Math.abs((await rot()) - r3) < 0.01, t + 'momentum stops by itself', r3);
    // zoom survives a live preview
    await cv.focus().catch(() => {}); await p.keyboard.press('+'); await p.waitForTimeout(200); const z0 = await p.evaluate(() => hubR349s.view().zoom);
    ok(z0 > 1, t + 'zoom changed', z0);
    await p.evaluate(() => { const i = hubR312.items.filter(i => i.s === 'ast' && i.r === 'c')[1]; hubR312.preview(i.id); }); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#r337Pv [data-pv="b"]').click()); await p.waitForTimeout(900);
    ok((await p.evaluate(() => hubR349s.view().zoom)) === z0 && Math.abs((await rot()) - r3) < 0.01, t + 'zoom and angle survive a live preview');
    // full screen
    await p.evaluate(() => hubR349s.select(hubR349s.sel())); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelectorAll('#r312Shop details').forEach(d => { d.open = true; })); await p.locator('#r312Shop [data-r395="fs"]').click({ force: true }); await p.waitForTimeout(500);
    const fsr = await p.evaluate(() => { const d = document.querySelector('#r312Shop .r349-disp'), c = d.querySelector('canvas.r349-big').getBoundingClientRect(), r = d.getBoundingClientRect(); return { pos: getComputedStyle(d).position, w: r.width, W: innerWidth, cr: c.right, cl: c.left, ch: c.height }; });
    ok(fsr.pos === 'fixed' && fsr.w >= fsr.W - 2 && fsr.cl >= 0 && fsr.cr <= fsr.W + 1 && fsr.ch > 150, t + 'full screen fills the screen and keeps the view inside', fsr);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('#r312Shop .r349-disp')).position !== 'fixed' && !document.getElementById('r312Shop').hidden), t + 'Esc leaves full screen and keeps the shop open');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), t + 'no sideways overflow');
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
