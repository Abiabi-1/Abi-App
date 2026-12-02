// Round 122: box kinds, Day End stage colours, rings, pill. Usage: node r122.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const L = n => 'https://app.hubspot.com/contacts/1/deal/88800' + n;
const ST = ['Lead', 'Interested', 'Closed Won All', 'Closed Lost All'];
const seed = () => { const k = ymd(new Date()); return JSON.stringify({ v: 6, days: { [k]: { date: k, shiftStart: '00:00', shiftEnd: '23:00', hours: { '08:00': { tasks: ST.map((s, i) => ({ id: 't' + i, deal: 'Deal ' + s, number: L(i), notes: 'note ' + i, stage: s, plan: s === 'Closed Won All' ? 'Starter' : '' })), calls: [], whatsapp: [], tickets: [], other: [] } } } } }); };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 900 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined, init: { fn: a => { if (localStorage.getItem('__s')) return; localStorage.setItem('__s', '1'); localStorage.setItem('dayEndReport_v6', a.d); }, arg: { d: seed() } } });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    if (!touch) {
      // ---- Day End: container does not light, item does, only that item
      await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
      await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelectorAll('.hour-block').forEach(x => x.classList.remove('open')); const bl = [...d.querySelectorAll('.hour-block')].filter(x => x.querySelector('.entry'))[0]; bl.classList.add('open'); bl.querySelector('.entry').scrollIntoView({ block: 'center' }); });
      await p.waitForTimeout(600);
      const pos = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, f = document.getElementById('fDay').getBoundingClientRect(); const es = [...d.querySelectorAll('.hour-block.open .entry')]; const r = e => { const q = e.getBoundingClientRect(); return { x: f.x + q.x + q.width / 2, y: f.y + q.y + q.height / 2 }; }; const blk = d.querySelector('.hour-block.open').getBoundingClientRect(); return { n: es.length, e0: es[0] && r(es[0]), blk: { x: f.x + blk.x + 3, y: f.y + blk.y + 3 } }; });
      check('PC: Day End has entries to test', pos.n >= 2, JSON.stringify(pos));
      const ts = () => p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; const es = [...d.querySelectorAll('.hour-block.open .entry')]; const bl = d.querySelector('.hour-block.open'); return { blk: getComputedStyle(bl).textShadow, e0: getComputedStyle(es[0]).textShadow, e1: getComputedStyle(es[1]).textShadow, e0bg: getComputedStyle(es[0]).backgroundImage, e0sh: getComputedStyle(es[0]).boxShadow, e1sh: getComputedStyle(es[1]).boxShadow }; });
      await p.mouse.move(pos.blk.x, pos.blk.y); await p.waitForTimeout(500); let t = await ts();
      check('PC: hovering an hour block (container) does not light its writing', t.blk === 'none' && t.e0 === 'none' && t.e1 === 'none', JSON.stringify(t));
      await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; [...d.querySelectorAll('.hour-block.open .entry')][0].scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(900);
      const e0 = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument, f = document.getElementById('fDay').getBoundingClientRect(); const q = [...d.querySelectorAll('.hour-block.open .entry')][0].getBoundingClientRect(); return { x: f.x + q.x + q.width / 2, y: f.y + q.y + q.height / 2 }; }); await p.mouse.move(e0.x, e0.y); await p.waitForTimeout(500); t = await ts(); t.dbg = await p.evaluate(({ x, y }) => { const d = document.getElementById('fDay').contentDocument, f = document.getElementById('fDay').getBoundingClientRect(); const el = d.elementFromPoint(x - f.x, y - f.y); return { x, y, el: el && (el.tagName + '.' + el.className), hov: [...d.querySelectorAll(':hover')].map(e => e.tagName + '.' + e.className).slice(-3), iw: innerHeight }; }, e0);
      check('PC: hovering one entry makes only its writing glow (box stays as it is), siblings unchanged', t.e0 !== 'none' && t.e1 === 'none' && t.blk === 'none' && t.e0bg === 'none' && /rgba\(225|rgba\(254/.test(t.e0sh) === false, JSON.stringify(t));
    }
    // ---- hub: container vs interactive, lighter cursor glow
    const hb = await p.evaluate(async () => {
      const h = document.createElement('div'); h.id = 'r122h'; h.style.cssText = 'position:fixed;left:20px;top:80px;width:300px;z-index:99999;background:#000'; document.body.appendChild(h);
      h.innerHTML = '<div class="r86-card" data-c="cont" style="height:60px;margin:6px;color:#fff"><span class="r105-row" data-c="inner" style="display:block;height:30px">inner item</span></div><div class="r105-row" data-c="item" style="height:50px;margin:6px;color:#fff">item</div><div class="r105-row" data-c="item2" style="height:50px;margin:6px;color:#fff">item2</div>';
      return true;
    });
    if (!touch) {
      const at = async c => { const bx = await p.locator('#r122h [data-c="' + c + '"]').boundingBox(); await p.mouse.move(bx.x + 10, bx.y + 10); await p.mouse.move(bx.x + 20, bx.y + 12); await p.waitForTimeout(450); };
      const st = () => p.evaluate(() => { const g = c => document.querySelector('#r122h [data-c="' + c + '"]'); const ts = c => getComputedStyle(g(c)).textShadow; return { cont: ts('cont'), item: ts('item'), item2: ts('item2'), bg: getComputedStyle(g('item'), '::after').backgroundImage }; });
      await p.locator('#r122h [data-c="cont"]').scrollIntoViewIfNeeded(); const bc = await p.locator('#r122h [data-c="cont"]').boundingBox(); await p.mouse.move(bc.x + 250, bc.y + 50); await p.waitForTimeout(450);
      let s = await st(); check('PC: hub container box does not light its writing on hover', s.cont === 'none', JSON.stringify(s));
      await at('item'); s = await st(); check('PC: hub list item lights only itself', s.item !== 'none' && s.item2 === 'none' && s.cont === 'none', JSON.stringify(s));
      check('PC: interactive box has the much lighter cursor glow', /0\.04/.test(s.bg), s.bg);
    }
    // ---- deals section
    await p.evaluate(() => window.hubShow('dealboard')); await p.waitForTimeout(4500);
    const sc = await p.evaluate(() => { const o = {}; document.querySelectorAll('#dealsView .cm-pc[data-stage]').forEach(c => { o[c.dataset.stage] = getComputedStyle(c).getPropertyValue('--r117-st').trim(); }); return o; });
    check(name + ': Closed Won All is green, Lost is rose, Lead is grey (Day End colours)', sc['Closed Won All'] === 'rgb(74,222,128)' && sc['Closed Lost All'] === 'rgb(248,113,113)' && sc['Lead'] === 'rgb(150,150,165)' && /accent|rgb\(/.test(sc['Interested']), JSON.stringify(sc));
    const rg = await p.evaluate(() => { const r = [...document.querySelectorAll('#dealsView .r117-ring')].map(e => e.getBoundingClientRect()), h = document.querySelector('#dealsView .tc-head h1').getBoundingClientRect(); return { n: r.length, ys: r.map(q => Math.round(q.y)), dy: Math.round(Math.abs(r[0].y + r[0].height / 2 - (h.y + h.height / 2))), right: r.length ? r[0].x > h.x : false, sameRow: r.every(q => Math.abs(q.y - r[0].y) < 4), inView: r.every(q => q.right <= innerWidth + 1) }; });
    check(name + ': three rings in one row, beside the header, inside the screen', rg.n === 3 && rg.sameRow && rg.right && rg.inView && rg.dy < 60, JSON.stringify(rg));
    await p.waitForTimeout(800); const pl = await p.evaluate(() => { const e = [...document.querySelectorAll('.hl-sub')].filter(x => x.offsetParent)[0]; const pill = e.querySelector('.r85-pill'); return { bd: getComputedStyle(e).borderColor, bg: pill ? getComputedStyle(pill).backgroundImage : 'nopill', op: pill ? getComputedStyle(pill).opacity : '', sh: getComputedStyle(e).boxShadow }; });
    check(name + ': Deals | Tickets pill is themed (accent frame + sliding glow pill)', /radial-gradient/.test(pl.bg) && pl.op === '1' && pl.sh !== 'none' && !/255, 255, 255/.test(pl.bd), JSON.stringify(pl));
    check(name + ': no page errors', p.__e.length === 0, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? 'FAILS ' + fails : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
