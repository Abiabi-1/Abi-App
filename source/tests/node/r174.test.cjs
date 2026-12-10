// R174: normal Quick Add at every width (no pop-down pair), borderless, full-height moon sheet, Won Deals boxes
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
let fails = 0; const ck = (n, ok, x) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ' :: ' + (typeof x === 'string' ? x : JSON.stringify(x)))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch(); const errs = [];
  for (const W of [1400, 700, 390]) {
    const ctx = await H.context(b, {}); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e)));
    await p.setViewportSize({ width: W, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
    await p.evaluate(() => window.hubOpenDayQA()); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => {
      const f = document.getElementById('fDay'), d = f.contentDocument, q = d.getElementById('qaPanel'), vis = e => e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 10;
      const bor = [...q.querySelectorAll('.qa-head,.qa-top,.qa-foot,button,select,input')].filter(e => { const c = getComputedStyle(e); return e.getBoundingClientRect().width > 10 && ['Top', 'Left', 'Right', 'Bottom'].some(s => c['border' + s + 'Width'] !== '0px' && c['border' + s + 'Style'] !== 'none'); }).map(e => e.tagName + '.' + e.className);
      return { hours: vis(d.getElementById('qaHours')), types: vis(d.getElementById('qaTypes')), pair: vis(d.getElementById('r128QaSel')), bor, h: f.getBoundingClientRect().height, add: vis(d.getElementById('qaAdd')) };
    });
    ck(W + ': hour grid + type row shown, no pop-down pair', r.hours && r.types && !r.pair, r);
    ck(W + ': Quick Add has no borders', r.bor.length === 0, r.bor);
    if (W < 821) ck(W + ': moon sheet is full height (details + Add visible)', r.h > 700 && r.add, r);
    const s = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; d.querySelectorAll('#qaHours .qa-chip')[5].click(); [...d.querySelectorAll('#qaTypes button')].find(x => /Call/.test(x.textContent)).click(); return d.querySelector('#qaHours .active').textContent + '|' + d.querySelector('#qaTypes .active').textContent; });
    ck(W + ': hour and type can be chosen', /2pm\|.*Call/.test(s), s);
    const tabHidden = await p.evaluate(() => { const d = document.getElementById('fDay').contentDocument; return getComputedStyle(d.getElementById('qaTab')).display === 'none' && getComputedStyle(d.getElementById('qaClose')).display !== 'none'; });
    ck(W + ': no long Close bar while open, the ✕ button is there', tabHidden);
    await ctx.close();
  }
  const ctx = await H.context(b, {}); const p = await ctx.newPage(); await p.setViewportSize({ width: 1400, height: 900 }); await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(7000);
  await p.evaluate(() => document.querySelector('#navDrawer .nv-i[data-nv="deals"]').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => [...document.querySelectorAll('#navDrawer .nv-i')].find(e => /Won Deals/.test(e.textContent)).click()); await p.waitForTimeout(2500);
  const w = await p.evaluate(() => { const d = document.getElementById('fDeals').contentDocument; return ['.deals-card', '.stat-tile', '.r86-chart', '.day-card'].map(s => { const e = d.querySelector(s), c = getComputedStyle(e); return s + ':' + c.borderTopWidth + ':' + (c.boxShadow === 'none' ? 'noglow' : 'glow'); }); });
  ck('Won Deals: boxes borderless with glow, top box without glow', w.join() === '.deals-card:0px:glow,.stat-tile:0px:glow,.r86-chart:0px:glow,.day-card:0px:noglow', w);
  ck('no page errors', errs.length === 0, errs);
  console.log('FAILS ' + fails); await b.close();
})();
