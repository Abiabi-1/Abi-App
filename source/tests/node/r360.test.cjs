const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const ctx = await H.context(b, {}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 800 }]) {
    await p.setViewportSize(vp); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500);
    const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(3000);
    const tag = vp.width + ' ';
    await p.evaluate(() => { const s = hubR312.shop(); ['c1', 'c2'].forEach(() => {}); const its = hubR312.items.filter(i => i.s === 'ast' || i.s === 'liv').slice(0, 6); its.forEach(i => s.own[i.id] = 1); hubR312.shopSave(s); localStorage.setItem('hub_r312_tree', JSON.stringify({ f2: 3 })); });
    await p.reload(); await p.waitForTimeout(3500); const sk2 = p.getByText('Use this device only for now'); if (await sk2.count()) await sk2.first().click().catch(() => {});
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => { hubR312.open(); await new Promise(s => setTimeout(s, 500)); hubR312.tab('mine'); await new Promise(s => setTimeout(s, 1800)); const q = s => document.querySelector('#r312Shop ' + s); const o = { map: !!q('.r360-sm'), cells: document.querySelectorAll('#r312Shop .r360-r span').length, sh: !!q('.r360-sh'), cap: hubR360.cap() };
      const add = document.querySelectorAll('#r312Shop [data-r360="a"]'); o.addBtns = add.length; if (add.length > 1) { add[0].click(); await new Promise(s => setTimeout(s, 300)); document.querySelector('#r312Shop [data-r360="a"]').click(); await new Promise(s => setTimeout(s, 300)); } o.shelf2 = hubR360.cfg().shelf.length; const f = hubR360.cfg().shelf[0]; const rb = document.querySelector('#r312Shop [data-r360="r"][data-i="0"]'); if (rb) { rb.click(); await new Promise(s => setTimeout(s, 300)); } o.moved = hubR360.cfg().shelf[1] === f; document.querySelector('#r312Shop [data-r360="bg"][data-i="2"]').click(); await new Promise(s => setTimeout(s, 200)); o.bg = hubR360.cfg().bg; const cv = hubR360.exportPng(); o.png = [cv.width, cv.height]; o.pix = Array.from(cv.getContext('2d').getImageData(300, 300, 1, 1).data).join(','); o.w = document.documentElement.scrollWidth <= innerWidth + 2; return o; });
    ok(r.map && r.cells === 48 + 0 || r.cells >= 40, tag + 'set map', r); ok(r.sh && r.cap === 9, tag + 'shelf box + capacity', r); ok(r.shelf2 >= 2 && r.moved && r.bg === 2, tag + 'add / move / background', r); ok(r.png[0] === 1200 && r.png[1] > 400, tag + 'showcase canvas', r);
    if (vp.width > 800) await p.screenshot({ path: '/tmp/r360.png' });
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
