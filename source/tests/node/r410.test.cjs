// R410: Supernova, Observatory, Museum, Rarity market
const dist = process.argv[2]; process.env.LEGACY_DIST = dist; const H = require('./_h.cjs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' :: ' + JSON.stringify(x))); if (!c) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const vp of [{ width: 1366, height: 800 }, { width: 390, height: 800 }]) {
    const t = vp.width + 'px ', ctx = await H.context(b, { viewport: vp }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 240)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(3500); const sk = p.getByText('Use this device only for now'); if (await sk.count()) await sk.first().click().catch(() => {})
    await p.evaluate(() => window.hubShow('day')); await p.waitForTimeout(2000);
    const r = await p.evaluate(async () => {
      const sleep = n => new Promise(r => setTimeout(r, n)), o = {}, P = hubR312, A = hubR410; let L = 0; hubR312tree.lv = id => (['m7', 'f9', 'f10', 'e13'].includes(id) ? L : 0);
      const i = P.items.filter(x => x.p && !x.seas && !P.shop().own[x.id])[1]; o.off = A.factor(i) === 1 && !A.sell(i.id);
      L = 3; const fs = P.items.filter(x => x.p).map(x => A.factor(x)); o.range = fs.every(v => v >= 0.8 && v <= 1.2) && new Set(fs).size > 5 && A.history(i.id).length === 14;
      P.spend(-9000); P.wish(i.id); const b0 = P.balance(); P.buy(i.id); const paid = P.shop().own[i.id].p; o.buy = P.balance() === b0 - paid; o.sell = A.sell(i.id) === Math.floor(paid / 2) && P.balance() === b0 - paid + Math.floor(paid / 2) && !P.shop().own[i.id];
      const w = document.getElementById('fDay').contentWindow; let n = 25; w.__r300.dayInfo = () => ({ n, tk: 0, gh: 0 });
      o.nova = A.charge().need === 10 && A.release() && A.release() && !A.release() && !!document.getElementById('r410Nova'); n = 30; o.again = A.release();
      P.buy(i.id); P.equip(i.id); o.museum = A.exhibit().includes(i.id) && A.save() && P.shop().mu.length === 1 && A.yearIds().includes(i.id);
      P.open(); const seen = {}; for (const tab of ['sky', 'wish', 'mine']) { P.tab(tab); await sleep(1300); const bx = document.querySelector('#r410Box'); seen[tab] = bx ? bx.textContent : ''; const s = document.getElementById('r312Shop'); if (s.scrollWidth > s.clientWidth + 2) o.ov = tab; }
      const cv = document.getElementById('r410Sky'); o.drawn = !!cv && cv.getContext('2d').getImageData(160, 100, 40, 40).data.some((v, k) => k % 4 === 3 && v); o.seen = [/Supernova/.test(seen.sky), /market/.test(seen.wish), /Observatory/.test(seen.mine) && /Museum/.test(seen.mine) && /Sell back/.test(seen.mine)];
      await sleep(1500); o.gone = !document.getElementById('r410Nova'); return o;
    });
    ok(r.off && r.range && r.buy && r.sell, t + 'market: off until learned, 80-120 %, sell back half', r); ok(r.nova && r.again && r.gone, t + 'supernova: charges, releases, clears', r); ok(r.museum && r.drawn && r.seen.every(Boolean) && !r.ov, t + 'museum and observatory shown, no overflow', r);
    await ctx.close();
  }
  ok(errs.length === 0, 'no page errors', errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAIL' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
